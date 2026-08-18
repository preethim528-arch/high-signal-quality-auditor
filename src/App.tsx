/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  SamplingConfig,
  ModerationLogItem,
  HumanVerdict,
  PolicyCategory,
  DiscrepancyType,
} from './types';
import { DEFAULT_SAMPLING_CONFIG } from './data/policyDefaults';
import { generateSyntheticLogsBatch } from './data/mockModerationLogs';
import {
  executeStratifiedSamplingEngine,
  calculateQualityMetrics,
} from './utils/samplingEngine';
import { Header } from './components/Header';
import { CommandCenterTab } from './components/CommandCenterTab';
import { AuditQueueTab } from './components/AuditQueueTab';
import { ReviewWorkbenchTab } from './components/ReviewWorkbenchTab';
import { QualityInsightsTab } from './components/QualityInsightsTab';
import { GoldenRetrainingTab } from './components/GoldenRetrainingTab';
import { RoleInterviewPlaybookTab } from './components/RoleInterviewPlaybookTab';

export default function App() {
  // Main State
  const [activeTab, setActiveTab] = useState<string>('command_center');
  const [config, setConfig] = useState<SamplingConfig>(DEFAULT_SAMPLING_CONFIG);
  const [rawLogs, setRawLogs] = useState<ModerationLogItem[]>(() =>
    generateSyntheticLogsBatch(250, 'balanced')
  );
  const [selectedReviewItem, setSelectedReviewItem] = useState<ModerationLogItem | null>(null);

  // Execute Core Stratified Sampling Logic Engine
  const { processedLogs, auditResult } = useMemo(() => {
    return executeStratifiedSamplingEngine(rawLogs, config);
  }, [rawLogs, config]);

  // Calculate Quality Metrics & Precision Recovery Rate
  const qualityMetrics = useMemo(() => {
    return calculateQualityMetrics(processedLogs);
  }, [processedLogs]);

  // If selected item becomes invalid or is null, default to first sampled item
  useEffect(() => {
    const sampled = processedLogs.filter((l) => l.classification?.is_in_stratified_sample);
    if (!selectedReviewItem && sampled.length > 0) {
      setSelectedReviewItem(sampled[0]);
    }
  }, [processedLogs, selectedReviewItem]);

  // Handlers
  const handleResetDataset = () => {
    const fresh = generateSyntheticLogsBatch(250, 'balanced');
    setRawLogs(fresh);
    setConfig(DEFAULT_SAMPLING_CONFIG);
    setSelectedReviewItem(null);
  };

  const handleGeneratePreset = (
    preset: 'balanced' | 'election_surge' | 'label_confusion' | 'partner_escalations'
  ) => {
    const count = preset === 'election_surge' ? 500 : preset === 'label_confusion' ? 350 : 300;
    const fresh = generateSyntheticLogsBatch(count, preset);
    setRawLogs(fresh);
    setSelectedReviewItem(null);
  };

  const handleGenerateBatch = (count: number, preset: any) => {
    const fresh = generateSyntheticLogsBatch(count, preset);
    setRawLogs(fresh);
    setSelectedReviewItem(null);
  };

  const handleUploadLogs = (newLogs: ModerationLogItem[]) => {
    setRawLogs(newLogs);
    setSelectedReviewItem(null);
  };

  const handleSelectForReview = (item: ModerationLogItem) => {
    setSelectedReviewItem(item);
    setActiveTab('review_workbench');
  };

  // Commit single human review
  const handleSaveReview = (
    itemId: string,
    verdict: HumanVerdict,
    truePolicy: PolicyCategory | 'Safe / Clean',
    discrepancy: DiscrepancyType,
    rootCauses: string[],
    notes: string,
    isOverturned: boolean
  ) => {
    setRawLogs((prev) =>
      prev.map((log) => {
        if (log.id === itemId) {
          return {
            ...log,
            review: {
              is_reviewed: true,
              verdict,
              true_policy: truePolicy,
              discrepancy,
              root_cause_tags: rootCauses,
              reviewer_notes: notes,
              reviewed_at: new Date().toISOString(),
              reviewer_id: 'VEND_OPS_LEAD_804',
              hia_agreement_score: 0.88,
              is_golden_label: isOverturned || log.confidence_score < 0.7,
              is_overturned: isOverturned,
            },
          };
        }
        return log;
      })
    );
  };

  // Auto-simulate batch of vendor shift reviews with realistic distributions
  const handleAutoSimulateShift = (count: number = 50) => {
    setRawLogs((prev) => {
      // Find sampled items that are not yet reviewed
      const currentProcessed = executeStratifiedSamplingEngine(prev, config).processedLogs;
      const unreviewedSampled = currentProcessed.filter(
        (l) => l.classification?.is_in_stratified_sample && !l.review?.is_reviewed
      );

      const itemsToReview = unreviewedSampled.slice(0, count);
      const itemsToReviewIds = new Set(itemsToReview.map((i) => i.id));

      return prev.map((log) => {
        if (itemsToReviewIds.has(log.id)) {
          // Determine realistic verdict based on confidence and delta
          const isTorn =
            log.classification?.audit_reasons.includes('Label Competition (Torn AI)') ||
            (log.second_flag !== 'None' &&
              log.confidence_score - log.second_score <= config.labelCompetitionDelta);

          const roll = Math.random();
          let verdict: HumanVerdict;
          let isOverturned = false;
          let truePolicy: PolicyCategory | 'Safe / Clean' = log.top_flag;
          let discrepancy: DiscrepancyType = 'None';
          const tags: string[] = [];

          if (isTorn) {
            // High chance of reclassification or nuance overturn
            if (roll < 0.45) {
              verdict = 'Violation - Alternate Policy';
              isOverturned = true;
              truePolicy = log.second_flag as PolicyCategory;
              discrepancy = 'Policy Misclassification';
              tags.push('Sarcasm / Sarcastic Tone Missed', 'Slang / Cultural Dialect Nuance');
            } else if (roll < 0.75) {
              verdict = 'False Positive - Allowed Content';
              isOverturned = true;
              truePolicy = 'Safe / Clean';
              discrepancy = 'False Positive Strike';
              tags.push('Counter-Speech / Quoting Hate to Condemn', 'Journalistic / News Reporting Context');
            } else {
              verdict = 'Violation - Confirmed';
              isOverturned = false;
              truePolicy = log.top_flag;
              discrepancy = 'None';
              tags.push('Borderline Severity Threshold');
            }
          } else if (log.confidence_score < 0.6) {
            // Low confidence: ~50% overturn rate
            if (roll < 0.52) {
              verdict = 'False Positive - Allowed Content';
              isOverturned = true;
              truePolicy = 'Safe / Clean';
              discrepancy = 'False Positive Strike';
              tags.push('Journalistic / News Reporting Context', 'Fair Use / Transformative Commentary');
            } else {
              verdict = 'Violation - Confirmed';
              isOverturned = false;
              tags.push('Low Audio Clarity / Dialect Noise');
            }
          } else {
            // Moderate confidence (0.6 - 0.8)
            if (roll < 0.28) {
              verdict = 'Allowed with Age-Gate / Warning';
              isOverturned = true;
              truePolicy = 'Safe / Clean';
              discrepancy = 'Nuance / Satire Miss';
              tags.push('Gaming Footage / Virtual Violence');
            } else {
              verdict = 'Violation - Confirmed';
              isOverturned = false;
            }
          }

          return {
            ...log,
            review: {
              is_reviewed: true,
              verdict,
              true_policy: truePolicy,
              discrepancy,
              root_cause_tags: tags.length > 0 ? tags : ['Educational / Documentary Context'],
              reviewer_notes: `Batch shift review simulation. Overturned: ${isOverturned}. Context verified by 3-vendor consensus.`,
              reviewed_at: new Date().toISOString(),
              reviewer_id: `VEND_POD_${Math.floor(1 + Math.random() * 4)}`,
              hia_agreement_score: Number((0.78 + Math.random() * 0.2).toFixed(2)),
              is_golden_label: true,
              is_overturned: isOverturned,
            },
          };
        }
        return log;
      });
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex flex-col antialiased selection:bg-blue-600 selection:text-white">
      {/* Top Application Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        auditResult={auditResult}
        qualityMetrics={qualityMetrics}
        onResetDataset={handleResetDataset}
        onGeneratePreset={handleGeneratePreset}
      />

      {/* Main Tab Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'command_center' && (
          <CommandCenterTab
            config={config}
            setConfig={setConfig}
            auditResult={auditResult}
            onUploadLogs={handleUploadLogs}
            onGenerateBatch={handleGenerateBatch}
            onTriggerRecalculate={() => {}}
          />
        )}

        {activeTab === 'audit_queue' && (
          <AuditQueueTab
            logs={processedLogs}
            auditResult={auditResult}
            onSelectForReview={handleSelectForReview}
            onNavigateToReview={() => setActiveTab('review_workbench')}
          />
        )}

        {activeTab === 'review_workbench' && (
          <ReviewWorkbenchTab
            logs={processedLogs}
            selectedItem={selectedReviewItem}
            onSelectItem={setSelectedReviewItem}
            onSaveReview={handleSaveReview}
            onAutoSimulateShift={handleAutoSimulateShift}
            qualityMetrics={qualityMetrics}
          />
        )}

        {activeTab === 'quality_insights' && (
          <QualityInsightsTab
            auditResult={auditResult}
            qualityMetrics={qualityMetrics}
          />
        )}

        {activeTab === 'golden_retraining' && (
          <GoldenRetrainingTab
            logs={processedLogs}
            auditResult={auditResult}
            qualityMetrics={qualityMetrics}
          />
        )}

        {activeTab === 'interview_playbook' && <RoleInterviewPlaybookTab />}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <div>
            <strong className="text-gray-800">HSQA.</strong> Quality Operations • Stratified Sampling Engine
          </div>
          <div className="flex items-center gap-3">
            <span>Candidate Project: Quality Lead, YouTube Global Vendor Operations</span>
            <span>•</span>
            <span className="font-mono text-gray-700">v3.2 Production</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
