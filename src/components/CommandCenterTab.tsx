import React, { useState } from 'react';
import {
  Sliders,
  Users,
  ShieldCheck,
  Zap,
  Upload,
  FileSpreadsheet,
  RotateCcw,
  Sparkles,
  Check,
} from 'lucide-react';
import {
  PolicyCategory,
  SamplingConfig,
  SamplingAuditResult,
  ModerationLogItem,
} from '../types';
import { DEFAULT_SAMPLING_CONFIG } from '../data/policyDefaults';

interface CommandCenterTabProps {
  config: SamplingConfig;
  setConfig: React.Dispatch<React.SetStateAction<SamplingConfig>>;
  auditResult: SamplingAuditResult;
  onUploadLogs: (newLogs: ModerationLogItem[]) => void;
  onGenerateBatch: (count: number, preset: any) => void;
  onTriggerRecalculate: () => void;
}

export const CommandCenterTab: React.FC<CommandCenterTabProps> = ({
  config,
  setConfig,
  auditResult,
  onUploadLogs,
  onGenerateBatch,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>('balanced');
  const [customBatchCount, setCustomBatchCount] = useState<number>(300);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  const policyKeys = Object.keys(config.policyThresholds) as PolicyCategory[];

  const handleThresholdChange = (policy: PolicyCategory, newThreshold: number) => {
    setConfig((prev) => ({
      ...prev,
      policyThresholds: {
        ...prev.policyThresholds,
        [policy]: {
          ...prev.policyThresholds[policy],
          threshold: Number(newThreshold.toFixed(2)),
        },
      },
    }));
  };

  const handleResetToDefaults = () => {
    setConfig(DEFAULT_SAMPLING_CONFIG);
  };

  const computedCapacityCeiling =
    config.vendorHeadcount * config.reviewsPerShift * config.shiftCount;

  // CSV Parser
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            onUploadLogs(parsed);
            setUploadStatus(`Ingested ${parsed.length} JSON logs.`);
          }
        } else {
          const lines = text.split('\n').filter((l) => l.trim().length > 0);
          const logs: ModerationLogItem[] = [];

          for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
            if (cols.length >= 4) {
              const videoId = cols[0] || `VID_${99000 + i}`;
              const topFlag = (cols[1] as PolicyCategory) || 'Hate Speech';
              const conf = parseFloat(cols[2]) || 0.65;
              const secFlag = (cols[3] as PolicyCategory) || 'None';
              const secScore = parseFloat(cols[4]) || 0.0;
              const tier = (cols[5] as any) || 'Standard Creator';

              logs.push({
                id: `CSV_${i}`,
                video_id: videoId,
                video_title: cols[6] || `Uploaded Item ${videoId}`,
                channel_name: cols[7] || 'Channel',
                channel_subscribers: 50000,
                creator_tier: tier,
                top_flag: topFlag,
                confidence_score: conf,
                second_flag: secFlag,
                second_score: secScore,
                flag_source: 'Proactive AI Audio/NLP',
                content_category: 'Commentary & Satire',
                timestamp: new Date().toISOString(),
                video_duration_seconds: 480,
                views_at_flag: 12000,
                region: 'US-CA',
                language: 'en-US',
                content_snippet: 'Moderation log record.',
                policy_context: 'Ingested via CSV.',
              });
            }
          }
          if (logs.length > 0) {
            onUploadLogs(logs);
            setUploadStatus(`Loaded ${logs.length} CSV rows.`);
          }
        }
      } catch (err: any) {
        setUploadStatus(`Error: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  const getTierBadge = (tier: string) => {
    if (tier.includes('Tier 1')) return 'bg-red-50 text-red-700 border-red-200';
    if (tier.includes('Tier 2')) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-blue-50 text-blue-700 border-blue-200';
  };

  return (
    <div className="space-y-6" id="command-center-tab">
      
      {/* 4 Metric Summary Cards in Clean Minimalism */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Audit Eligibility
          </p>
          <h2 className="text-2xl font-bold text-gray-900 font-mono">
            {((auditResult.totalAuditBatchSize / (auditResult.totalInputLogs || 1)) * 100).toFixed(1)}%
          </h2>
          <p className="text-[10px] text-green-600 font-bold mt-1">
            -{auditResult.noiseReductionPercentage}% Reduction vs Random
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Label Competitions
          </p>
          <h2 className="text-2xl font-bold text-orange-500 font-mono">
            {auditResult.byReason.labelCompetition}
          </h2>
          <p className="text-[10px] text-gray-400 mt-1">
            Delta &lt; {config.labelCompetitionDelta.toFixed(2)} Confidence
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Vendor Capacity
          </p>
          <h2 className="text-2xl font-bold text-gray-900 font-mono">
            {auditResult.totalAuditBatchSize} / {computedCapacityCeiling}
          </h2>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-tight font-semibold">
            {config.vendorHeadcount} Vendors Allocated
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Hours Saved
          </p>
          <h2 className="text-2xl font-bold text-blue-600 font-mono">
            +{auditResult.vendorHoursSaved}h
          </h2>
          <p className="text-[10px] text-gray-400 mt-1">
            Operational Capital Protected
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Sensitivity Matrix (7 cols) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <div>
                <h3 className="font-bold text-sm text-gray-900">
                  Sensitivity Matrix
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Policy-specific confidence cutoff thresholds (Gate A)
                </p>
              </div>
              <button
                onClick={handleResetToDefaults}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Baselines
              </button>
            </div>

            <div className="space-y-4">
              {policyKeys.map((policy) => {
                const setting = config.policyThresholds[policy];
                const pct = Math.round(setting.threshold * 100);
                return (
                  <div key={policy} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800">{policy}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${getTierBadge(setting.severityTier)}`}>
                          {setting.severityTier.split(':')[0]}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {pct}% ({setting.threshold.toFixed(2)})
                      </span>
                    </div>

                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden flex items-center">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-0.5">
                      <input
                        type="range"
                        aria-label={`Audit threshold for ${policy}`}
                        min="0.20"
                        max="0.95"
                        step="0.05"
                        value={setting.threshold}
                        onChange={(e) => handleThresholdChange(policy, parseFloat(e.target.value))}
                        className="w-full accent-blue-600 h-1 bg-gray-200 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Gate B, Gate C/E, Capacity, & Ingest (5 cols) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          
          {/* Gate B: Label Competition (Torn AI) */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-orange-500" />
                <h3 className="font-bold text-sm text-gray-900">
                  Label Competition Gating
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                Δ &lt; {config.labelCompetitionDelta.toFixed(2)}
              </span>
            </div>

            <p className="text-xs text-gray-500 mb-3 leading-relaxed">
              Extracts borderline cases where top confidence and runner-up are within delta margin.
            </p>

            <div className="p-3 bg-orange-50/50 rounded-lg border border-orange-200/70">
              <input
                type="range"
                aria-label="Label competition delta threshold"
                min="0.02"
                max="0.25"
                step="0.01"
                value={config.labelCompetitionDelta}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, labelCompetitionDelta: parseFloat(e.target.value) }))
                }
                className="w-full accent-orange-500 h-1.5 bg-orange-200 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-orange-800 mt-1 font-semibold">
                <span>Tight (0.02)</span>
                <span>Standard (0.10)</span>
                <span>Broad (0.25)</span>
              </div>
            </div>
          </div>

          {/* Gate C & E: Partner Guardrail & Anchor Drift */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-3.5">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-sm text-gray-900">
                Partner Guardrail & Anchor Drift
              </h3>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-gray-800 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.enablePartnerGuardrail}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, enablePartnerGuardrail: e.target.checked }))
                    }
                    className="accent-blue-600 rounded"
                  />
                  Partner Escalation Net
                </label>
                <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-100">
                  &lt; {Math.round(config.partnerThreshold * 100)}%
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-800">Anchor Control Drift Group</span>
                <span className="font-mono text-[11px] font-bold text-green-700 bg-green-50 px-1.5 py-0.2 rounded border border-green-200">
                  {config.anchorSamplePercentage}%
                </span>
              </div>
              <input
                type="range"
                aria-label="Anchor control sample percentage"
                min="0.5"
                max="5.0"
                step="0.5"
                value={config.anchorSamplePercentage}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, anchorSamplePercentage: parseFloat(e.target.value) }))
                }
                className="w-full accent-green-600 h-1 bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Gate D: Vendor Capacity Guardrails */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <Users className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-sm text-gray-900">
                Vendor Capacity Guardrail
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-gray-500 font-medium block mb-1">Vendor Headcount</label>
                <input
                  type="number"
                  min="5"
                  max="500"
                  value={config.vendorHeadcount}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, vendorHeadcount: parseInt(e.target.value) || 10 }))
                  }
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold text-gray-800"
                />
              </div>

              <div>
                <label className="text-gray-500 font-medium block mb-1">Reviews / Shift</label>
                <input
                  type="number"
                  min="10"
                  max="120"
                  value={config.reviewsPerShift}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, reviewsPerShift: parseInt(e.target.value) || 20 }))
                  }
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold text-gray-800"
                />
              </div>
            </div>
          </div>

          {/* Ingest & Generate */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <Upload className="w-4 h-4 text-gray-700" />
              <h3 className="font-bold text-sm text-gray-900">
                Data Ingest & Batch Engine
              </h3>
            </div>

            <label className="flex items-center justify-center gap-2 w-full p-2.5 border border-dashed border-gray-300 rounded-lg hover:border-gray-400 bg-gray-50/50 hover:bg-gray-50 cursor-pointer transition-colors text-xs font-medium text-gray-600">
              <FileSpreadsheet className="w-4 h-4 text-gray-400" />
              <span>Ingest CSV / JSON dataset</span>
              <input
                type="file"
                accept=".csv,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            {uploadStatus && (
              <p className="text-[11px] font-medium text-green-600 flex items-center gap-1">
                <Check className="w-3 h-3" />
                {uploadStatus}
              </p>
            )}

            <div className="pt-2 border-t border-gray-100 space-y-2">
              <div className="flex items-center gap-2">
                <select
                  aria-label="Simulation scenario preset"
                  value={selectedPreset}
                  onChange={(e) => setSelectedPreset(e.target.value)}
                  className="w-2/3 text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 font-medium text-gray-700"
                >
                  <option value="balanced">Balanced Mix</option>
                  <option value="election_surge">Election Misinfo Surge</option>
                  <option value="label_confusion">Hate / Harass Blurs</option>
                  <option value="partner_escalations">Partner Escalations</option>
                </select>

                <input
                  type="number"
                  aria-label="Number of logs to generate"
                  min="50"
                  max="5000"
                  step="50"
                  value={customBatchCount}
                  onChange={(e) => setCustomBatchCount(parseInt(e.target.value) || 200)}
                  className="w-1/3 text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 font-mono font-bold text-gray-800"
                />
              </div>

              <button
                onClick={() => onGenerateBatch(customBatchCount, selectedPreset as any)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Generate {customBatchCount.toLocaleString()} Logs
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
