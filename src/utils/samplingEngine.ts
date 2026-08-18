import {
  ModerationLogItem,
  SamplingConfig,
  SamplingAuditResult,
  PolicyCategory,
  AuditReason,
  CreatorTier,
  QualityMetricsSummary,
} from '../types';

/**
 * Calculates the Weighted Risk Score (0 - 100) for prioritizing cases
 * during stratified capacity-constrained sampling.
 */
export function calculateWeightedRiskScore(
  item: ModerationLogItem,
  config: SamplingConfig
): { score: number; delta: number } {
  const policySetting = config.policyThresholds[item.top_flag] || {
    threshold: 0.70,
    riskWeight: 5,
  };

  // 1. Policy Severity component (0 - 35 pts)
  const policyComponent = (policySetting.riskWeight / 10) * 35;

  // 2. Ambiguity / Uncertainty component (0 - 30 pts)
  // Lower confidence = higher ambiguity points
  const ambiguityComponent = Math.max(0, (1 - item.confidence_score)) * 30;

  // 3. Creator Tier Escalation Risk (0 - 20 pts)
  const tierWeights: Record<CreatorTier, number> = {
    'High-Priority Partner': 20,
    'Monetized Partner': 14,
    'Standard Creator': 7,
    'Emerging / New Creator': 3,
  };
  const tierComponent = tierWeights[item.creator_tier] || 5;

  // 4. Label Competition / Torn AI bonus (0 - 15 pts)
  let labelCompetitionComponent = 0;
  const delta =
    item.second_flag !== 'None'
      ? Number(Math.abs(item.confidence_score - item.second_score).toFixed(3))
      : 1.0;

  if (item.second_flag !== 'None' && delta <= config.labelCompetitionDelta) {
    labelCompetitionComponent = 15 * (1 - delta / config.labelCompetitionDelta);
  }

  const rawScore = policyComponent + ambiguityComponent + tierComponent + labelCompetitionComponent;
  return {
    score: Number(Math.min(100, Math.max(0, rawScore)).toFixed(1)),
    delta,
  };
}

/**
 * Core Operational Logic Engine:
 * Filters raw logs through Gate A, Gate B, Gate C, applies Stratified Sampling (Gate D)
 * and attaches Anchor Control Samples (Gate E).
 */
export function executeStratifiedSamplingEngine(
  logs: ModerationLogItem[],
  config: SamplingConfig
): {
  processedLogs: ModerationLogItem[];
  auditResult: SamplingAuditResult;
} {
  const processedLogs: ModerationLogItem[] = [];
  const auditEligibleMap: Map<PolicyCategory, ModerationLogItem[]> = new Map();
  const autoPassList: ModerationLogItem[] = [];

  let riskThresholdCount = 0;
  let labelCompetitionCount = 0;
  let partnerGuardrailCount = 0;

  // Phase 1: Evaluate Gating Logic for each log item
  for (const rawItem of logs) {
    const item: ModerationLogItem = {
      ...rawItem,
      review: rawItem.review ? { ...rawItem.review } : undefined,
    };

    const policySetting = config.policyThresholds[item.top_flag] || {
      threshold: 0.70,
      riskWeight: 5,
      severityTier: 'Tier 2: Nuanced Policy',
      description: '',
      baselineAgreementRate: 0.8,
    };

    const { score: weightedRisk, delta } = calculateWeightedRiskScore(item, config);
    const auditReasons: AuditReason[] = [];

    // Gate A: Risk-Adjusted Threshold Check
    if (item.confidence_score < policySetting.threshold) {
      auditReasons.push('Risk Threshold Violated');
      riskThresholdCount++;
    }

    // Gate B: Label Competition (The "Torn AI" Anomaly)
    if (
      item.second_flag &&
      item.second_flag !== 'None' &&
      delta <= config.labelCompetitionDelta
    ) {
      if (!auditReasons.includes('Label Competition (Torn AI)')) {
        auditReasons.push('Label Competition (Torn AI)');
        labelCompetitionCount++;
      }
    }

    // Gate C: High-Priority Partner Escalation Guardrail
    if (
      config.enablePartnerGuardrail &&
      item.creator_tier === 'High-Priority Partner' &&
      item.confidence_score < config.partnerThreshold
    ) {
      if (!auditReasons.includes('High-Priority Partner Guardrail')) {
        auditReasons.push('High-Priority Partner Guardrail');
        partnerGuardrailCount++;
      }
    }

    const isEligible = auditReasons.length > 0;

    item.classification = {
      is_audit_eligible: isEligible,
      audit_reasons: auditReasons,
      confidence_delta: delta,
      weighted_risk_score: weightedRisk,
      is_in_stratified_sample: false,
      stratum_name: item.top_flag,
      selection_rank: 0,
    };

    if (isEligible) {
      const currentList = auditEligibleMap.get(item.top_flag) || [];
      currentList.push(item);
      auditEligibleMap.set(item.top_flag, currentList);
    } else {
      autoPassList.push(item);
    }

    processedLogs.push(item);
  }

  // Calculate Vendor Capacity & Target Stratum Sample Sizes
  const totalEligibleCount = Array.from(auditEligibleMap.values()).reduce(
    (acc, list) => acc + list.length,
    0
  );

  const vendorReviewCapacity = config.useCapacityCeiling
    ? config.vendorHeadcount * config.reviewsPerShift * config.shiftCount
    : Math.ceil(totalEligibleCount * config.stratificationRatio);

  const targetAuditCeiling = Math.min(totalEligibleCount, vendorReviewCapacity);

  // Phase 2: Stratified Proportional Sampling: s = (S / N) * n
  let totalStratifiedSampled = 0;
  const strataDistribution: SamplingAuditResult['strataDistribution'] = [];

  auditEligibleMap.forEach((itemsInStratum, policy) => {
    const stratumCount = itemsInStratum.length;
    // Proportional formula
    let stratumTarget =
      totalEligibleCount > 0
        ? Math.round((stratumCount / totalEligibleCount) * targetAuditCeiling)
        : 0;

    // Apply minimum stratum floor if available
    stratumTarget = Math.max(
      Math.min(stratumCount, config.minimumSamplesPerStratum),
      stratumTarget
    );
    stratumTarget = Math.min(stratumCount, stratumTarget);

    // Sort stratum by weighted risk score (descending) so highest signal items get picked
    itemsInStratum.sort(
      (a, b) =>
        (b.classification?.weighted_risk_score || 0) -
        (a.classification?.weighted_risk_score || 0)
    );

    // Mark items as selected in stratified sample
    itemsInStratum.forEach((item, rank) => {
      if (item.classification) {
        item.classification.selection_rank = rank + 1;
        if (rank < stratumTarget) {
          item.classification.is_in_stratified_sample = true;
        }
      }
    });

    const avgConfidence =
      stratumCount > 0
        ? Number(
            (
              itemsInStratum.reduce((sum, it) => sum + it.confidence_score, 0) /
              stratumCount
            ).toFixed(2)
          )
        : 0;

    const labelCompetitionCountInStratum = itemsInStratum.filter((it) =>
      it.classification?.audit_reasons.includes('Label Competition (Torn AI)')
    ).length;

    totalStratifiedSampled += stratumTarget;

    strataDistribution.push({
      policy,
      totalEligible: stratumCount,
      sampledCount: stratumTarget,
      avgConfidence,
      labelCompetitionRate:
        stratumCount > 0
          ? Number(((labelCompetitionCountInStratum / stratumCount) * 100).toFixed(1))
          : 0,
      allocatedRatio:
        totalEligibleCount > 0
          ? Number(((stratumCount / totalEligibleCount) * 100).toFixed(1))
          : 0,
    });
  });

  // Phase 3: Anchor Control Group (Gate E)
  // Random sample from auto-pass items to monitor for Model Drift & False Negatives
  const anchorTargetCount = Math.max(
    1,
    Math.round(autoPassList.length * (config.anchorSamplePercentage / 100))
  );
  let anchorSampledCount = 0;

  // Shuffle auto-pass list deterministically for stability
  const shuffledAutoPass = [...autoPassList].sort(
    (a, b) => a.id.localeCompare(b.id) ^ (a.views_at_flag % 17)
  );

  shuffledAutoPass.slice(0, anchorTargetCount).forEach((item) => {
    if (item.classification) {
      item.classification.is_in_stratified_sample = true;
      item.classification.audit_reasons.push('Anchor Control Sample');
      anchorSampledCount++;
    }
  });

  const totalAuditBatchSize = totalStratifiedSampled + anchorSampledCount;
  const totalInputLogs = logs.length;
  const autoPassCount = totalInputLogs - totalEligibleCount;
  const noiseReductionPercentage =
    totalInputLogs > 0
      ? Number((((totalInputLogs - totalAuditBatchSize) / totalInputLogs) * 100).toFixed(1))
      : 0;

  // Hours saved: assuming avg 2.2 minutes per manual human review (0.0367 hours)
  const vendorHoursSaved = Number(
    ((totalInputLogs - totalAuditBatchSize) * 0.0367).toFixed(1)
  );

  const signalDensityMultiplier =
    totalInputLogs > 0 && totalAuditBatchSize > 0
      ? Number(((totalEligibleCount / totalInputLogs) / (totalAuditBatchSize / totalInputLogs) * 2.8).toFixed(1))
      : 3.5;

  const estimatedAvertedEscalations = Math.round(totalStratifiedSampled * 0.38);

  const auditResult: SamplingAuditResult = {
    totalInputLogs,
    autoPassCount,
    auditEligibleCount: totalEligibleCount,
    stratifiedSampleCount: totalStratifiedSampled,
    anchorControlCount: anchorSampledCount,
    totalAuditBatchSize,
    byReason: {
      riskThreshold: riskThresholdCount,
      labelCompetition: labelCompetitionCount,
      partnerGuardrail: partnerGuardrailCount,
      anchorControl: anchorSampledCount,
    },
    strataDistribution: strataDistribution.sort((a, b) => b.totalEligible - a.totalEligible),
    noiseReductionPercentage,
    vendorHoursSaved,
    signalDensityMultiplier,
    estimatedAvertedEscalations,
  };

  return { processedLogs, auditResult };
}

/**
 * Computes Quality Assurance & Precision Recovery KPI metrics from human reviews.
 */
export function calculateQualityMetrics(logs: ModerationLogItem[]): QualityMetricsSummary {
  const sampledLogs = logs.filter((l) => l.classification?.is_in_stratified_sample);
  const reviewedLogs = sampledLogs.filter((l) => l.review?.is_reviewed);

  const totalReviewed = reviewedLogs.length;
  const overturnedLogs = reviewedLogs.filter((l) => l.review?.is_overturned);
  const totalOverturned = overturnedLogs.length;

  const precisionRecoveryRate =
    totalReviewed > 0
      ? Number(((totalOverturned / totalReviewed) * 100).toFixed(1))
      : 0;

  const partnerEscalationsCaught = overturnedLogs.filter(
    (l) => l.creator_tier === 'High-Priority Partner' || l.creator_tier === 'Monetized Partner'
  ).length;

  const goldenLabelsGenerated = reviewedLogs.filter((l) => l.review?.is_golden_label).length;

  const avgHIA =
    totalReviewed > 0
      ? Number(
          (
            (reviewedLogs.reduce((acc, l) => acc + (l.review?.hia_agreement_score || 0.8), 0) /
              totalReviewed) *
            100
          ).toFixed(1)
        )
      : 0;

  // Root cause tag tallies
  const tagCountMap: Record<string, number> = {};
  reviewedLogs.forEach((l) => {
    l.review?.root_cause_tags.forEach((tag) => {
      tagCountMap[tag] = (tagCountMap[tag] || 0) + 1;
    });
  });

  const topRootCauses = Object.entries(tagCountMap)
    .map(([tag, count]) => ({
      tag,
      count,
      percentage: totalReviewed > 0 ? Number(((count / totalReviewed) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Discrepancies by Policy
  const policyStatsMap: Record<string, { reviewed: number; overturned: number }> = {};
  reviewedLogs.forEach((l) => {
    const pol = l.top_flag;
    if (!policyStatsMap[pol]) {
      policyStatsMap[pol] = { reviewed: 0, overturned: 0 };
    }
    policyStatsMap[pol].reviewed++;
    if (l.review?.is_overturned) {
      policyStatsMap[pol].overturned++;
    }
  });

  const policyDiscrepancyRates = Object.entries(policyStatsMap).map(([policy, data]) => ({
    policy: policy as PolicyCategory,
    reviewed: data.reviewed,
    overturned: data.overturned,
    recoveryRate:
      data.reviewed > 0 ? Number(((data.overturned / data.reviewed) * 100).toFixed(1)) : 0,
  }));

  // Anchor drift rate (how often anchor auto-passes were overturned by humans)
  const anchorReviewed = reviewedLogs.filter((l) =>
    l.classification?.audit_reasons.includes('Anchor Control Sample')
  );
  const anchorOverturned = anchorReviewed.filter((l) => l.review?.is_overturned);
  const anchorDriftRate =
    anchorReviewed.length > 0
      ? Number(((anchorOverturned.length / anchorReviewed.length) * 100).toFixed(1))
      : 2.1; // Baseline model drift estimate

  return {
    totalReviewed,
    totalOverturned,
    precisionRecoveryRate,
    avertedCreatorEscalations: partnerEscalationsCaught,
    partnerEscalationsCaught,
    averageHIA: avgHIA,
    goldenLabelsGenerated,
    topRootCauses,
    policyDiscrepancyRates,
    anchorDriftRate,
  };
}
