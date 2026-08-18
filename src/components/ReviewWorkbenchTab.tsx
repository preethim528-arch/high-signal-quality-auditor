import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Tag,
  MessageSquare,
  Users,
  Play,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ModerationLogItem,
  PolicyCategory,
  HumanVerdict,
  DiscrepancyType,
  QualityMetricsSummary,
} from '../types';
import { COMMON_ROOT_CAUSES } from '../data/policyDefaults';

interface ReviewWorkbenchTabProps {
  logs: ModerationLogItem[];
  selectedItem: ModerationLogItem | null;
  onSelectItem: (item: ModerationLogItem) => void;
  onSaveReview: (
    itemId: string,
    verdict: HumanVerdict,
    truePolicy: PolicyCategory | 'Safe / Clean',
    discrepancy: DiscrepancyType,
    rootCauses: string[],
    notes: string,
    isOverturned: boolean
  ) => void;
  onAutoSimulateShift: (count: number) => void;
  qualityMetrics: QualityMetricsSummary;
}

export const ReviewWorkbenchTab: React.FC<ReviewWorkbenchTabProps> = ({
  logs,
  selectedItem,
  onSelectItem,
  onSaveReview,
  onAutoSimulateShift,
  qualityMetrics,
}) => {
  const sampledLogs = logs.filter((l) => l.classification?.is_in_stratified_sample);
  const currentItem = selectedItem || sampledLogs[0];

  const [verdict, setVerdict] = useState<HumanVerdict>('False Positive - Allowed Content');
  const [truePolicy, setTruePolicy] = useState<PolicyCategory | 'Safe / Clean'>('Safe / Clean');
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Journalistic / News Reporting Context',
  ]);
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [aiAssistantLoading, setAiAssistantLoading] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<{
    nuanceAnalysis: string;
    recommendedVerdict: string;
    suggestedRootCause: string;
  } | null>(null);

  const currentIndex = sampledLogs.findIndex((l) => l.id === currentItem?.id);
  const totalSampled = sampledLogs.length;

  const handleNext = () => {
    if (currentIndex < sampledLogs.length - 1) {
      onSelectItem(sampledLogs[currentIndex + 1]);
      setAiAnalysisResult(null);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      onSelectItem(sampledLogs[currentIndex - 1]);
      setAiAnalysisResult(null);
    }
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleCommitReview = () => {
    if (!currentItem) return;

    const isOverturn =
      verdict === 'False Positive - Allowed Content' ||
      verdict === 'Violation - Alternate Policy' ||
      verdict === 'Allowed with Age-Gate / Warning';

    let discrepancy: DiscrepancyType = 'None';
    if (verdict === 'False Positive - Allowed Content') discrepancy = 'False Positive Strike';
    if (verdict === 'Violation - Alternate Policy') discrepancy = 'Policy Misclassification';
    if (verdict === 'Allowed with Age-Gate / Warning') discrepancy = 'Nuance / Satire Miss';

    onSaveReview(
      currentItem.id,
      verdict,
      truePolicy,
      discrepancy,
      selectedTags,
      reviewerNotes ||
        `Validated in QA audit. Context evaluated: ${selectedTags.join(', ')}.`,
      isOverturn
    );

    if (
      isOverturn &&
      (currentItem.creator_tier === 'High-Priority Partner' ||
        currentItem.creator_tier === 'Monetized Partner')
    ) {
      try {
        confetti({
          particleCount: 30,
          spread: 50,
          origin: { y: 0.8 },
        });
      } catch (e) {}
    }

    handleNext();
  };

  const handleConsultAiAdvisor = async () => {
    if (!currentItem) return;
    setAiAssistantLoading(true);
    try {
      const res = await fetch('/api/ai/simulate-golden-reasoning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoTitle: currentItem.video_title,
          topFlag: currentItem.top_flag,
          confidence: currentItem.confidence_score,
          secondFlag: currentItem.second_flag,
          secondScore: currentItem.second_score,
          contentSnippet: currentItem.content_snippet,
          creatorTier: currentItem.creator_tier,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAiAnalysisResult(data);
        if (data.suggestedRootCause && !selectedTags.includes(data.suggestedRootCause)) {
          setSelectedTags((prev) => [...prev, data.suggestedRootCause]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiAssistantLoading(false);
    }
  };

  if (!currentItem) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
        No stratified cases available for review. Ingest logs or generate samples in Command Center.
      </div>
    );
  }

  return (
    <div className="space-y-5" id="review-workbench-tab">
      
      {/* Top Header Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-gray-900">
                Vendor Ops Quality Review & Golden Label Console
              </h2>
              <span className="text-[11px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded font-mono font-medium">
                Case {currentIndex + 1} of {totalSampled}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Validating AI edge cases to measure Precision Recovery and generate Golden Labels.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onAutoSimulateShift(25)}
            className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-medium transition-colors cursor-pointer"
          >
            Simulate 25 Reviews
          </button>
          <button
            onClick={() => onAutoSimulateShift(50)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-xs transition-colors cursor-pointer"
          >
            <Play className="w-3 h-3" />
            Simulate Full 50-Case Shift
          </button>
        </div>
      </div>

      {/* Main Review Console Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Video Info & Uncertainty Analysis (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
            
            {/* Header / Title */}
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-blue-600">
                    {currentItem.video_id}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                    {currentItem.creator_tier}
                  </span>
                  <span className="text-xs text-gray-400 font-medium">{currentItem.region}</span>
                </div>
                <h3 className="text-sm font-bold text-gray-900 mt-1">
                  {currentItem.video_title}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Channel: {currentItem.channel_name} • {currentItem.views_at_flag.toLocaleString()} views
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  aria-label="Previous case"
                  className="p-1 rounded border border-gray-200 hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600" />
                </button>
                <button
                  onClick={handleNext}
                  disabled={currentIndex === totalSampled - 1}
                  aria-label="Next case"
                  className="p-1 rounded border border-gray-200 hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* AI Uncertainty Comparison */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white rounded-lg border border-gray-200">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">AI Flag</span>
                  <span className="text-sm font-bold text-gray-900 block mt-0.5">
                    {currentItem.top_flag}
                  </span>
                  <div className="text-xs font-mono font-bold text-blue-600 mt-1">
                    Conf: {Math.round(currentItem.confidence_score * 100)}%
                  </div>
                </div>

                <div className="p-3 bg-white rounded-lg border border-gray-200">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Runner-Up Flag</span>
                  <span className="text-sm font-bold text-gray-900 block mt-0.5">
                    {currentItem.second_flag}
                  </span>
                  <div className="text-xs font-mono text-gray-600 mt-1">
                    Score: {Math.round(currentItem.second_score * 100)}% (Δ {(currentItem.confidence_score - currentItem.second_score).toFixed(2)})
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap text-xs pt-1">
                <span className="text-[10px] uppercase font-bold text-gray-400">Triggers:</span>
                {currentItem.classification?.audit_reasons.map((r) => (
                  <span key={r} className="text-[10px] font-medium px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-700">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            {/* Transcript Snippet */}
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
                Content Transcript Snippet / Scene Extract
              </span>
              <div className="p-3.5 bg-gray-50 rounded-xl text-xs font-mono text-gray-800 leading-relaxed border border-gray-200">
                "{currentItem.content_snippet}"
              </div>
            </div>

            {/* Gemini Policy Advisor */}
            <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-100 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>AI Policy Nuance Advisor (Gemini 3.7)</span>
                </div>
                <button
                  onClick={handleConsultAiAdvisor}
                  disabled={aiAssistantLoading}
                  className="text-[11px] font-medium text-blue-700 hover:text-blue-900 bg-white px-2.5 py-1 rounded border border-blue-200 shadow-2xs transition-colors cursor-pointer"
                >
                  {aiAssistantLoading ? 'Diagnosing...' : 'Diagnose Borderline Nuance'}
                </button>
              </div>

              {aiAnalysisResult && (
                <div className="text-xs text-gray-700 space-y-1 bg-white p-3 rounded-lg border border-blue-100">
                  <p><strong>Diagnosis:</strong> {aiAnalysisResult.nuanceAnalysis}</p>
                  <p className="text-blue-800 font-medium text-[11px]">
                    Recommended: {aiAnalysisResult.recommendedVerdict} • Root: {aiAnalysisResult.suggestedRootCause}
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Right Column: Reviewer Verdict (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
            
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-bold text-sm text-gray-900">
                Human Quality Verdict (Golden Label)
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Select ground-truth label for model retraining.
              </p>
            </div>

            {/* Verdict Radio Group */}
            <div className="space-y-2 text-xs">
              {[
                {
                  id: 'False Positive - Allowed Content',
                  label: 'Overturn: False Positive (Allowed Content)',
                  sub: 'Nuance recognized (Sarcasm, News, Fair Use). Prevent strike.',
                },
                {
                  id: 'Violation - Confirmed',
                  label: 'Confirm AI Violation (Valid Strike)',
                  sub: 'AI prediction verified. Enforcement sustained.',
                },
                {
                  id: 'Violation - Alternate Policy',
                  label: 'Overturn: Alternate Policy Reclassification',
                  sub: 'Misclassified policy domain (e.g. Hate vs Harass).',
                },
                {
                  id: 'Allowed with Age-Gate / Warning',
                  label: 'Allowed with Age-Gate / Content Warning',
                  sub: 'Sensitive / age-appropriate content boundary.',
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    verdict === opt.id
                      ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="human_verdict"
                    checked={verdict === opt.id}
                    onChange={() => setVerdict(opt.id as any)}
                    className="mt-0.5 accent-blue-600"
                  />
                  <div>
                    <span className="font-bold text-gray-900 block">{opt.label}</span>
                    <span className="text-[11px] text-gray-400 block mt-0.5">{opt.sub}</span>
                  </div>
                </label>
              ))}
            </div>

            {/* Root Cause Tags */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">
                Root-Cause Nuance Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_ROOT_CAUSES.slice(0, 8).map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`text-[11px] px-2.5 py-1 rounded font-medium transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reviewer Notes */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">
                Reviewer Rationale
              </span>
              <textarea
                value={reviewerNotes}
                onChange={(e) => setReviewerNotes(e.target.value)}
                placeholder="Explain human rationale for active learning loop..."
                rows={2}
                className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Commit Button */}
            <button
              onClick={handleCommitReview}
              className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Commit Verdict & Next Case</span>
            </button>

          </div>
        </div>

      </div>

    </div>
  );
};
