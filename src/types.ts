export type PolicyCategory =
  | 'Violent Extremism'
  | 'Hate Speech'
  | 'Harassment & Cyberbullying'
  | 'Child Safety & Protection'
  | 'Misinformation'
  | 'Misleading Metadata & Clickbait'
  | 'Regulated Goods & Services'
  | 'Spam & Deceptive Practices'
  | 'Graphic Violence & Gore'
  | 'Self-Harm & Eating Disorders';

export type CreatorTier =
  | 'High-Priority Partner'
  | 'Monetized Partner'
  | 'Standard Creator'
  | 'Emerging / New Creator';

export type FlagSource =
  | 'Proactive AI Vision Model'
  | 'Proactive AI Audio/NLP'
  | 'User Escalation Flag'
  | 'Automated Metadata Scanner'
  | 'Contextual Multimodal v4';

export type AuditReason =
  | 'Risk Threshold Violated'
  | 'Label Competition (Torn AI)'
  | 'High-Priority Partner Guardrail'
  | 'Anchor Control Sample';

export type HumanVerdict =
  | 'Violation - Confirmed'
  | 'Violation - Alternate Policy'
  | 'False Positive - Allowed Content'
  | 'Allowed with Age-Gate / Warning'
  | 'Borderline - Policy Exception';

export type DiscrepancyType =
  | 'None'
  | 'False Positive Strike'
  | 'False Negative Miss'
  | 'Policy Misclassification'
  | 'Nuance / Satire Miss';

export interface ModerationLogItem {
  id: string;
  video_id: string;
  video_title: string;
  channel_name: string;
  channel_subscribers: number;
  creator_tier: CreatorTier;
  top_flag: PolicyCategory;
  confidence_score: number; // 0.00 - 1.00
  second_flag: PolicyCategory | 'None';
  second_score: number; // 0.00 - 1.00
  flag_source: FlagSource;
  content_category: string;
  timestamp: string;
  video_duration_seconds: number;
  views_at_flag: number;
  region: string;
  language: string;
  content_snippet: string;
  policy_context?: string;
  
  // Classification calculated by the sampling engine
  classification?: {
    is_audit_eligible: boolean;
    audit_reasons: AuditReason[];
    confidence_delta: number; // top - second
    weighted_risk_score: number; // 0 - 100
    is_in_stratified_sample: boolean;
    stratum_name: string;
    selection_rank: number;
  };

  // Human Review & Golden Label data
  review?: {
    is_reviewed: boolean;
    verdict: HumanVerdict;
    true_policy: PolicyCategory | 'Safe / Clean';
    discrepancy: DiscrepancyType;
    is_overturned: boolean;
    root_cause_tags: string[];
    reviewer_notes: string;
    reviewer_name: string;
    reviewer_confidence: number;
    reviewed_at: string;
    hia_agreement_score: number; // 0.0 - 1.0 (vendor consensus)
    is_golden_label: boolean;
    escalation_prevented: boolean;
  };
}

export interface PolicySetting {
  threshold: number; // Confidence cutoff below which item triggers audit (0.00 - 1.00)
  riskWeight: number; // Severity weight (1 - 10)
  severityTier: 'Tier 1: Critical / Regulated' | 'Tier 2: Nuanced Policy' | 'Tier 3: Routine / Standard';
  description: string;
  baselineAgreementRate: number; // expected HIA agreement benchmark
}

export type PolicyConfigMap = Record<PolicyCategory, PolicySetting>;

export interface SamplingConfig {
  policyThresholds: PolicyConfigMap;
  labelCompetitionDelta: number; // e.g. 0.10 (confidence gap)
  enablePartnerGuardrail: boolean; // pull partner content if conf < 0.85
  partnerThreshold: number;
  vendorHeadcount: number; // e.g. 50 vendors
  reviewsPerShift: number; // e.g. 40 reviews/vendor
  shiftCount: number; // e.g. 1 shift
  anchorSamplePercentage: number; // e.g. 1.5% of high-confidence passes
  stratificationRatio: number; // target percentage when not capacity bound
  useCapacityCeiling: boolean; // enforce max N cases
  minimumSamplesPerStratum: number; // e.g. 15 to ensure representation
}

export interface SamplingAuditResult {
  totalInputLogs: number;
  autoPassCount: number;
  auditEligibleCount: number;
  stratifiedSampleCount: number;
  anchorControlCount: number;
  totalAuditBatchSize: number;
  
  // Breakdown by audit trigger
  byReason: {
    riskThreshold: number;
    labelCompetition: number;
    partnerGuardrail: number;
    anchorControl: number;
  };
  
  // Strata stats
  strataDistribution: {
    policy: PolicyCategory;
    totalEligible: number;
    sampledCount: number;
    avgConfidence: number;
    labelCompetitionRate: number;
    allocatedRatio: number;
  }[];

  // Return on Capital & Efficiency metrics
  noiseReductionPercentage: number;
  vendorHoursSaved: number;
  signalDensityMultiplier: number;
  estimatedAvertedEscalations: number;
}

export interface QualityMetricsSummary {
  totalReviewed: number;
  totalOverturned: number;
  precisionRecoveryRate: number; // % of AI flags overturned as false positives or misclassifications
  avertedCreatorEscalations: number;
  partnerEscalationsCaught: number;
  averageHIA: number; // Human Inter-rater Agreement (0 - 100%)
  goldenLabelsGenerated: number;
  topRootCauses: { tag: string; count: number; percentage: number }[];
  policyDiscrepancyRates: { policy: PolicyCategory; reviewed: number; overturned: number; recoveryRate: number }[];
  anchorDriftRate: number; // % of anchor samples where AI made an error
}
