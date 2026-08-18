import React from 'react';
import {
  ShieldCheck,
  Sliders,
  ListFilter,
  CheckCircle2,
  BarChart3,
  Sparkles,
  BookOpen,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { SamplingAuditResult, QualityMetricsSummary } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  auditResult: SamplingAuditResult;
  qualityMetrics: QualityMetricsSummary;
  onResetDataset: () => void;
  onGeneratePreset: (preset: 'balanced' | 'election_surge' | 'label_confusion' | 'partner_escalations') => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  auditResult,
  qualityMetrics,
  onResetDataset,
  onGeneratePreset,
}) => {
  const tabs = [
    { id: 'command_center', label: 'Command Center', icon: Sliders },
    { id: 'audit_queue', label: 'Stratified Queue', icon: ListFilter, badge: auditResult.totalAuditBatchSize },
    { id: 'review_workbench', label: 'Review Console', icon: CheckCircle2, badge: qualityMetrics.totalReviewed > 0 ? `${qualityMetrics.totalReviewed}` : undefined },
    { id: 'quality_insights', label: 'Precision & ROI', icon: BarChart3 },
    { id: 'golden_retraining', label: 'Active Learning', icon: Sparkles },
    { id: 'interview_playbook', label: 'Ops Playbook', icon: BookOpen },
  ];

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-40" id="app-header">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Operational Title in Clean Minimalism */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-xs shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-gray-900">
                  HSQA<span className="text-blue-600">.</span>
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-600 border border-gray-200">
                  YouTube Global Ops
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                  Quality Lead Console
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-medium tracking-wide mt-0.5">
                Stratified Sampling • Label Competition • Active Learning
              </p>
            </div>
          </div>

          {/* Quick Metrics Pills */}
          <div className="flex items-center flex-wrap gap-2 text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 flex items-center gap-1.5">
              <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Raw Ingest</span>
              <span className="font-bold text-gray-800 font-mono">{auditResult.totalInputLogs.toLocaleString()}</span>
            </div>

            <div className="px-3 py-1.5 rounded-lg bg-orange-50/70 border border-orange-200 flex items-center gap-1.5 text-orange-800">
              <span className="text-orange-600 text-[10px] uppercase font-bold tracking-wider">Audit Queue</span>
              <span className="font-bold font-mono text-orange-950">{auditResult.totalAuditBatchSize}</span>
              <span className="text-[10px] bg-orange-200/70 px-1.5 py-0.2 rounded font-semibold text-orange-900">
                -{auditResult.noiseReductionPercentage}% Noise
              </span>
            </div>

            <div className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 flex items-center gap-1.5 text-blue-800">
              <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-blue-600 text-[10px] uppercase font-bold tracking-wider">Precision Recovery</span>
              <span className="font-bold font-mono text-blue-900">+{qualityMetrics.precisionRecoveryRate}%</span>
            </div>

            {/* Dataset Preset Selector */}
            <div className="relative inline-flex items-center">
              <select
                aria-label="Select live simulation scenario preset"
                onChange={(e) => onGeneratePreset(e.target.value as any)}
                defaultValue="balanced"
                className="text-xs bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 font-medium text-gray-700 hover:border-gray-300 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer shadow-2xs"
              >
                <option value="balanced">Dataset: Balanced (250)</option>
                <option value="election_surge">Dataset: Election Misinfo (500)</option>
                <option value="label_confusion">Dataset: Hate/Harass Blur (350)</option>
                <option value="partner_escalations">Dataset: Partner Spike (300)</option>
              </select>
            </div>

            <button
              onClick={onResetDataset}
              title="Reset dataset"
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1.5 mt-3.5 overflow-x-auto pb-0.5 scrollbar-none" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold shadow-2xs'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
