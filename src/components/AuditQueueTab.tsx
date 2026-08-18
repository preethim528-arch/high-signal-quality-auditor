import React, { useState } from 'react';
import {
  Search,
  Download,
  Eye,
  AlertTriangle,
  Zap,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  X,
  PlayCircle,
} from 'lucide-react';
import {
  ModerationLogItem,
  SamplingAuditResult,
  AuditReason,
  CreatorTier,
} from '../types';

interface AuditQueueTabProps {
  logs: ModerationLogItem[];
  auditResult: SamplingAuditResult;
  onSelectForReview: (log: ModerationLogItem) => void;
  onNavigateToReview: () => void;
}

export const AuditQueueTab: React.FC<AuditQueueTabProps> = ({
  logs,
  auditResult,
  onSelectForReview,
  onNavigateToReview,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReason, setSelectedReason] = useState<string>('all');
  const [selectedPolicy, setSelectedPolicy] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [showOnlySampled, setShowOnlySampled] = useState(true);
  const [sortBy, setSortBy] = useState<'risk' | 'confidence' | 'views'>('risk');
  const [inspectModalItem, setInspectModalItem] = useState<ModerationLogItem | null>(null);

  // Filter logs
  const filteredLogs = logs.filter((item) => {
    if (showOnlySampled && !item.classification?.is_in_stratified_sample) {
      return false;
    }
    if (selectedReason !== 'all') {
      if (!item.classification?.audit_reasons.includes(selectedReason as AuditReason)) {
        return false;
      }
    }
    if (selectedPolicy !== 'all' && item.top_flag !== selectedPolicy) {
      return false;
    }
    if (selectedTier !== 'all' && item.creator_tier !== selectedTier) {
      return false;
    }
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        item.video_id.toLowerCase().includes(q) ||
        item.video_title.toLowerCase().includes(q) ||
        item.channel_name.toLowerCase().includes(q) ||
        item.top_flag.toLowerCase().includes(q) ||
        item.content_snippet.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Sort logs
  filteredLogs.sort((a, b) => {
    if (sortBy === 'risk') {
      return (
        (b.classification?.weighted_risk_score || 0) -
        (a.classification?.weighted_risk_score || 0)
      );
    }
    if (sortBy === 'confidence') {
      return a.confidence_score - b.confidence_score;
    }
    if (sortBy === 'views') {
      return b.views_at_flag - a.views_at_flag;
    }
    return 0;
  });

  const exportVendorAuditCSV = () => {
    const sampled = logs.filter((l) => l.classification?.is_in_stratified_sample);
    const headers = [
      'video_id',
      'video_title',
      'channel_name',
      'creator_tier',
      'top_flag_ai',
      'confidence_score',
      'runner_up_flag',
      'runner_up_score',
      'confidence_delta',
      'audit_reasons',
      'weighted_risk_score',
    ];

    const rows = sampled.map((l) => [
      `"${l.video_id}"`,
      `"${l.video_title.replace(/"/g, '""')}"`,
      `"${l.channel_name.replace(/"/g, '""')}"`,
      `"${l.creator_tier}"`,
      `"${l.top_flag}"`,
      l.confidence_score,
      `"${l.second_flag}"`,
      l.second_score,
      l.classification?.confidence_delta ?? '',
      `"${(l.classification?.audit_reasons || []).join('; ')}"`,
      l.classification?.weighted_risk_score ?? '',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `YouTube_Audit_Sample_Request_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getReasonBadge = (reason: AuditReason) => {
    switch (reason) {
      case 'Risk Threshold Violated':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
            Below Cutoff
          </span>
        );
      case 'Label Competition (Torn AI)':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200">
            <Zap className="w-2.5 h-2.5" />
            Label Competition
          </span>
        );
      case 'High-Priority Partner Guardrail':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200">
            Partner Guardrail
          </span>
        );
      case 'Anchor Control Sample':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-green-50 text-green-700 border border-green-200">
            Anchor Baseline
          </span>
        );
    }
  };

  const getTierBadge = (tier: CreatorTier) => {
    switch (tier) {
      case 'High-Priority Partner':
        return 'bg-blue-50 text-blue-700 font-bold border-blue-100';
      case 'Monetized Partner':
        return 'bg-gray-100 text-gray-800 font-medium border-gray-200';
      case 'Standard Creator':
        return 'bg-gray-50 text-gray-600 font-normal border-gray-200';
      case 'Emerging / New Creator':
        return 'bg-gray-50 text-gray-400 font-normal border-gray-200';
    }
  };

  return (
    <div className="space-y-5" id="audit-queue-tab">
      
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-gray-900">
                High-Signal Stratified Sample Request
              </h2>
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded uppercase tracking-wider">
                Statistically Significant
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Extracted via proportional allocation $s = (S/N) \times n$ across low-confidence policy strata and label competitions.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={exportVendorAuditCSV}
              className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-medium bg-white hover:bg-gray-50 text-gray-700 transition-colors cursor-pointer"
            >
              Export Audit Request
            </button>

            <button
              onClick={onNavigateToReview}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              Open Review Console
            </button>
          </div>
        </div>

        {/* Reason breakdown pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-gray-100 text-xs">
          <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-200">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Below Cutoff:</span>
            <span className="text-sm font-bold text-gray-900 font-mono">
              {auditResult.byReason.riskThreshold}
            </span>
          </div>
          <div className="p-2.5 bg-orange-50/50 rounded-lg border border-orange-200/80">
            <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider block">Label Competition:</span>
            <span className="text-sm font-bold text-orange-600 font-mono">
              {auditResult.byReason.labelCompetition}
            </span>
          </div>
          <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-200">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Partner Guardrails:</span>
            <span className="text-sm font-bold text-gray-900 font-mono">
              {auditResult.byReason.partnerGuardrail}
            </span>
          </div>
          <div className="p-2.5 bg-green-50/50 rounded-lg border border-green-200">
            <span className="text-[10px] font-bold text-green-700 uppercase tracking-wider block">Anchor Controls:</span>
            <span className="text-sm font-bold text-green-800 font-mono">
              {auditResult.byReason.anchorControl}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Controls Toolbar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          
          <div className="lg:col-span-4 relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search title, channel, video ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-blue-500 text-gray-800"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by audit trigger reason"
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value)}
              className="w-full py-1.5 px-2.5 text-xs bg-gray-50 border border-gray-200 rounded-lg font-medium text-gray-700"
            >
              <option value="all">All Anomaly Triggers</option>
              <option value="Risk Threshold Violated">Below Risk Cutoff</option>
              <option value="Label Competition (Torn AI)">Label Competition (Δ &lt; 0.10)</option>
              <option value="High-Priority Partner Guardrail">Partner Guardrail</option>
              <option value="Anchor Control Sample">Anchor Control Drift</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by policy domain"
              value={selectedPolicy}
              onChange={(e) => setSelectedPolicy(e.target.value)}
              className="w-full py-1.5 px-2.5 text-xs bg-gray-50 border border-gray-200 rounded-lg font-medium text-gray-700"
            >
              <option value="all">All Policy Domains</option>
              <option value="Violent Extremism">Violent Extremism</option>
              <option value="Hate Speech">Hate Speech</option>
              <option value="Harassment & Cyberbullying">Harassment & Cyberbullying</option>
              <option value="Child Safety & Protection">Child Safety</option>
              <option value="Misinformation">Misinformation</option>
              <option value="Regulated Goods & Services">Regulated Goods</option>
              <option value="Graphic Violence & Gore">Graphic Violence</option>
              <option value="Self-Harm & Eating Disorders">Self-Harm</option>
              <option value="Misleading Metadata & Clickbait">Misleading Metadata</option>
              <option value="Spam & Deceptive Practices">Spam</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Sort queue by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full py-1.5 px-2.5 text-xs bg-gray-50 border border-gray-200 rounded-lg font-medium text-gray-700"
            >
              <option value="risk">Risk Score</option>
              <option value="confidence">Confidence</option>
              <option value="views">Views</option>
            </select>
          </div>

        </div>

        {/* Toggles & Match Count */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-gray-700 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={showOnlySampled}
                onChange={(e) => setShowOnlySampled(e.target.checked)}
                className="accent-blue-600 rounded"
              />
              Show Sampled Only ({auditResult.totalAuditBatchSize})
            </label>
            <span className="text-gray-300">|</span>
            <span className="text-gray-400">
              Showing <strong>{filteredLogs.length}</strong> matching records
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by creator tier"
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value)}
              className="text-xs bg-gray-50 border border-gray-200 rounded-md px-2 py-1 text-gray-700"
            >
              <option value="all">All Creator Tiers</option>
              <option value="High-Priority Partner">Partner</option>
              <option value="Monetized Partner">Monetized</option>
              <option value="Standard Creator">Standard</option>
              <option value="Emerging / New Creator">Emerging</option>
            </select>
          </div>
        </div>
      </div>

      {/* Clean Minimalism Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 sticky top-0 border-b border-gray-100">
              <tr>
                <th className="p-4 text-[11px] font-bold uppercase text-gray-400">Video ID</th>
                <th className="p-4 text-[11px] font-bold uppercase text-gray-400">Top Flag (Conf)</th>
                <th className="p-4 text-[11px] font-bold uppercase text-gray-400">Anomaly Reason</th>
                <th className="p-4 text-[11px] font-bold uppercase text-gray-400">Creator Tier</th>
                <th className="p-4 text-[11px] font-bold uppercase text-gray-400">Review Status</th>
                <th className="p-4 text-[11px] font-bold uppercase text-gray-400 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400 text-xs">
                    No moderation records match the selected filter parameters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((item) => {
                  const confPct = Math.round(item.confidence_score * 100);
                  const isReviewed = item.review?.is_reviewed;
                  const isOverturned = item.review?.is_overturned;
                  const isTorn =
                    item.classification?.audit_reasons.includes('Label Competition (Torn AI)');

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-gray-50 transition-colors ${
                        isTorn ? 'bg-orange-50/10' : item.creator_tier === 'High-Priority Partner' ? 'bg-blue-50/10' : ''
                      }`}
                    >
                      {/* Video ID & Title */}
                      <td className="p-4 text-xs font-mono">
                        <div className="font-bold text-gray-900">{item.video_id}</div>
                        <div className="text-[11px] text-gray-400 font-sans truncate max-w-[200px]" title={item.video_title}>
                          {item.video_title}
                        </div>
                      </td>

                      {/* Top Flag (Conf) */}
                      <td className="p-4 text-xs font-medium">
                        <div className="text-gray-900">
                          {item.top_flag}{' '}
                          <span
                            className={
                              confPct < 60
                                ? 'text-orange-500 font-bold'
                                : confPct < 80
                                ? 'text-blue-600 font-bold'
                                : 'text-gray-900 font-bold'
                            }
                          >
                            ({confPct}%)
                          </span>
                        </div>
                        {item.second_flag !== 'None' && (
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            Runner-Up: {item.second_flag} ({Math.round(item.second_score * 100)}%)
                          </div>
                        )}
                      </td>

                      {/* Anomaly Reason */}
                      <td className="p-4 text-xs">
                        <div className="flex flex-wrap gap-1">
                          {item.classification?.audit_reasons.map((r) => (
                            <React.Fragment key={r}>{getReasonBadge(r)}</React.Fragment>
                          ))}
                        </div>
                      </td>

                      {/* Creator Tier */}
                      <td className="p-4 text-xs font-medium">
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${getTierBadge(item.creator_tier)}`}>
                          {item.creator_tier.split(' ')[0]}
                        </span>
                      </td>

                      {/* Review Status */}
                      <td className="p-4 text-xs">
                        {isReviewed ? (
                          isOverturned ? (
                            <span className="text-orange-600 font-semibold text-xs">
                              Overturned
                            </span>
                          ) : (
                            <span className="text-green-600 font-semibold text-xs">
                              Confirmed AI
                            </span>
                          )
                        ) : (
                          <span className="text-gray-400 text-xs">
                            Pending
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setInspectModalItem(item)}
                            title="Inspect Details"
                            className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onSelectForReview(item)}
                            className="text-blue-600 text-[11px] font-bold uppercase hover:underline cursor-pointer"
                          >
                            Review
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Modal in Clean Minimal style */}
      {inspectModalItem && (
        <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-gray-200 max-w-xl w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[11px] font-mono font-bold text-blue-600">
                  {inspectModalItem.video_id}
                </span>
                <h3 className="text-sm font-bold text-gray-900 mt-0.5">
                  {inspectModalItem.video_title}
                </h3>
              </div>
              <button
                onClick={() => setInspectModalItem(null)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-gray-50 p-3 rounded-lg border border-gray-200">
              <div>
                <span className="text-gray-400 text-[10px] uppercase font-bold block">Primary AI Flag</span>
                <span className="font-bold text-gray-900">{inspectModalItem.top_flag}</span>
                <div className="text-blue-600 font-mono font-bold mt-0.5">
                  {Math.round(inspectModalItem.confidence_score * 100)}%
                </div>
              </div>
              <div>
                <span className="text-gray-400 text-[10px] uppercase font-bold block">Runner-Up Label</span>
                <span className="font-bold text-gray-900">{inspectModalItem.second_flag}</span>
                <div className="text-gray-600 font-mono mt-0.5">
                  {Math.round(inspectModalItem.second_score * 100)}% (Δ {(inspectModalItem.confidence_score - inspectModalItem.second_score).toFixed(2)})
                </div>
              </div>
            </div>

            <div>
              <span className="text-gray-400 text-[10px] uppercase font-bold block mb-1">Transcript Snippet</span>
              <div className="p-3 bg-gray-50 rounded-lg text-xs font-mono text-gray-800 border border-gray-200 leading-relaxed">
                "{inspectModalItem.content_snippet}"
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => setInspectModalItem(null)}
                className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Close
              </button>
              <button
                onClick={() => {
                  onSelectForReview(inspectModalItem);
                  setInspectModalItem(null);
                }}
                className="px-4 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700"
              >
                Review Item
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
