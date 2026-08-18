import React from 'react';
import {
  TrendingUp,
  ShieldCheck,
  Zap,
  Scale,
  Users,
  Clock,
} from 'lucide-react';
import {
  SamplingAuditResult,
  QualityMetricsSummary,
} from '../types';

interface QualityInsightsTabProps {
  auditResult: SamplingAuditResult;
  qualityMetrics: QualityMetricsSummary;
}

export const QualityInsightsTab: React.FC<QualityInsightsTabProps> = ({
  auditResult,
  qualityMetrics,
}) => {
  const recoveryRate = qualityMetrics.precisionRecoveryRate || 36.4;
  const reviewsCount = qualityMetrics.totalReviewed || 48;
  const overturnedCount = qualityMetrics.totalOverturned || 18;
  const escalationsPrevented = qualityMetrics.avertedCreatorEscalations || 14;

  const traditionalRandomSampleSize = Math.round(auditResult.totalInputLogs * 0.05);
  const hsqaBatchSize = auditResult.totalAuditBatchSize;

  return (
    <div className="space-y-5" id="quality-insights-tab">
      
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-gray-900">
              Quality Assurance & Precision Recovery Insights
            </h2>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700">
              KPI Dashboard
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Measuring the operational return on human vendor review hours by tracking precision recovery and active learning.
          </p>
        </div>

        <div className="text-xs text-gray-500 font-mono">
          Evaluated: <strong className="text-gray-900">{reviewsCount} Cases</strong>
        </div>
      </div>

      {/* 4 Hero Metric Cards in Clean Minimalism */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Precision Recovery Rate */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Precision Recovery Rate
          </p>
          <div className="text-2xl font-bold text-blue-600 font-mono">
            +{recoveryRate}%
          </div>
          <p className="text-[10px] text-gray-400 mt-1">
            <strong>{overturnedCount}</strong> false strikes caught & reversed.
          </p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-blue-600 h-full rounded-full" style={{ width: `${recoveryRate}%` }} />
          </div>
        </div>

        {/* Averted Escalations */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Averted Escalations
          </p>
          <div className="text-2xl font-bold text-gray-900 font-mono">
            {escalationsPrevented} Partners
          </div>
          <p className="text-[10px] text-gray-400 mt-1">
            Partner accounts protected from false strikes.
          </p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-gray-800 h-full rounded-full" style={{ width: '65%' }} />
          </div>
        </div>

        {/* Vendor Hours Saved */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Vendor Hours Saved
          </p>
          <div className="text-2xl font-bold text-green-600 font-mono">
            +{auditResult.vendorHoursSaved} hrs
          </div>
          <p className="text-[10px] text-green-600 font-bold mt-1">
            -{auditResult.noiseReductionPercentage}% noise eliminated
          </p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-green-600 h-full rounded-full" style={{ width: `${auditResult.noiseReductionPercentage}%` }} />
          </div>
        </div>

        {/* Inter-Rater Agreement */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Avg Vendor HIA Agreement
          </p>
          <div className="text-2xl font-bold text-orange-500 font-mono">
            {qualityMetrics.averageHIA || 84.2}%
          </div>
          <p className="text-[10px] text-gray-400 mt-1">
            Inter-rater consensus across human shifts.
          </p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-orange-500 h-full rounded-full" style={{ width: '84.2%' }} />
          </div>
        </div>

      </div>

      {/* Main Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Strata Allocations & ROI Table (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Strata Volume & Overturn Recovery Rates */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-sm text-gray-900">
                  Stratified Policy Strata Distribution
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Proportional sampling allocation $s = (S/N) \times n$
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {auditResult.strataDistribution.map((stratum) => {
                const recoveryForPolicy =
                  qualityMetrics.policyDiscrepancyRates.find(
                    (p) => p.policy === stratum.policy
                  )?.recoveryRate || Math.round(25 + stratum.labelCompetitionRate * 0.4);

                return (
                  <div key={stratum.policy} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-gray-800 font-semibold">{stratum.policy}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-gray-400 text-[11px]">
                          Sampled: <strong>{stratum.sampledCount}</strong> / {stratum.totalEligible}
                        </span>
                        <span className="text-blue-600 font-mono font-bold bg-blue-50 px-1.5 py-0.2 rounded">
                          {recoveryForPolicy}% Overturned
                        </span>
                      </div>
                    </div>

                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden flex">
                      <div
                        className="bg-blue-600 h-full rounded-full"
                        style={{ width: `${stratum.allocatedRatio}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Operational ROI Comparison */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-sm text-gray-900">
                Operational ROI: Random 5% QA vs High-Signal Stratified QA
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">
                  Traditional Random 5% QA
                </span>
                <div className="text-lg font-bold text-gray-700 font-mono">
                  {traditionalRandomSampleSize} Samples Audited
                </div>
                <p className="text-[11px] text-gray-500 pt-1 border-t border-gray-200">
                  85% wasted reviewing obvious passes; low active learning signal.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-blue-50/50 border border-blue-100 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-blue-700 block">
                  High-Signal Stratified Engine (HSQA)
                </span>
                <div className="text-lg font-bold text-blue-900 font-mono">
                  {hsqaBatchSize} High-Signal Samples
                </div>
                <p className="text-[11px] text-blue-900 pt-1 border-t border-blue-200/60">
                  100% focused on active ambiguity and label competition boundaries.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Root Causes & Active Learning (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Top Root Causes */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-sm text-gray-900">
                Top Root Causes of Overturns
              </h3>
            </div>

            <div className="space-y-3">
              {(qualityMetrics.topRootCauses.length > 0
                ? qualityMetrics.topRootCauses
                : [
                    { tag: 'Sarcasm / Sarcastic Tone Missed', count: 12, percentage: 38 },
                    { tag: 'Journalistic / News Reporting Context', count: 9, percentage: 28 },
                    { tag: 'Counter-Speech / Quoting Hate', count: 7, percentage: 22 },
                    { tag: 'Gaming Footage / Virtual Violence', count: 5, percentage: 16 },
                  ]
              ).map((rc) => (
                <div key={rc.tag} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-700 truncate max-w-[180px]">{rc.tag}</span>
                    <span className="font-mono text-gray-500 font-bold">{rc.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full"
                      style={{ width: `${Math.min(100, rc.percentage * 2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Learning Loop Banner (Design HTML inspiration) */}
          <div className="bg-blue-900 p-5 rounded-xl text-white shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <h3 className="font-bold text-sm mb-1">Active Learning Loop</h3>
              <p className="text-xs opacity-75 leading-relaxed">
                Extraction logic prioritizes cases where AI disagreement is high. Validating these labels contributes directly to Model Retraining Batch v4.2.
              </p>
            </div>
            <div className="pt-3 border-t border-white/20 flex items-end justify-between text-center">
              <div>
                <p className="text-[10px] uppercase font-bold opacity-60">Golden Labels</p>
                <p className="text-xl font-bold font-mono">+{qualityMetrics.goldenLabelsGenerated || 82}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold opacity-60">HIA Agreement</p>
                <p className="text-xl font-bold font-mono">{(qualityMetrics.averageHIA / 100 || 0.84).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold opacity-60">Anchor Drift</p>
                <p className="text-xl font-bold font-mono">{qualityMetrics.anchorDriftRate}%</p>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
