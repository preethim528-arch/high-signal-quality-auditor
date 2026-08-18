import React from 'react';
import {
  BookOpen,
  Scale,
  Zap,
  Users,
  CheckCircle2,
  TrendingUp,
  Award,
  Layers,
  FileCheck,
} from 'lucide-react';

export const RoleInterviewPlaybookTab: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto" id="interview-playbook-tab">
      
      {/* Playbook Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-gray-900">
                Quality Lead, YouTube Global Vendor Operations
              </h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                Strategic Playbook
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Operational quality strategy for AI content moderation and human vendor calibration.
            </p>
          </div>
        </div>
      </div>

      {/* Strategic Architecture Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Pillar 1 */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
            <Scale className="w-4 h-4" />
            <span>Pillar 1: Risk-Adjusted Confidence Sensitivity (Gate A)</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Universal cutoffs fail because legal and brand risks are asymmetric. HSQA implements a dynamic <strong>Policy Sensitivity Matrix</strong> where Tier 1 high-stakes policies (Violent Extremism: &lt; 0.80, CSAM: &lt; 0.90) trigger broad human oversight, while Tier 3 routine policies (Spam: &lt; 0.40) maintain high auto-pass thresholds.
          </p>
          <div className="p-2.5 bg-gray-50 rounded-lg text-[11px] font-mono text-gray-700 border border-gray-200">
            Talk Track: "We scale human oversight proportionally with regulatory severity and brand impact rather than applying blunt flat cutoffs."
          </div>
        </div>

        {/* Pillar 2 */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-orange-500 font-bold text-sm">
            <Zap className="w-4 h-4" />
            <span>Pillar 2: Label Competition Anomaly Detection (Gate B)</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            When the AI's top confidence and runner-up score are within delta &lt; 0.10 (e.g. Hate Speech 45% vs Harassment 44%), the model is "torn." These label competitions expose blurred policy definitions, regional slang ambiguities, or sarcastic counter-speech that require human golden ground truth.
          </p>
          <div className="p-2.5 bg-gray-50 rounded-lg text-[11px] font-mono text-gray-700 border border-gray-200">
            Talk Track: "Torn AI predictions have 4x the active learning value because they pinpoint exactly where policy definitions blur."
          </div>
        </div>

        {/* Pillar 3 */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
            <Users className="w-4 h-4" />
            <span>Pillar 3: Capacity-Led Stratified Allocation (Gate D)</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Vendor operations has finite budgets and shift capacities (Capacity = Headcount × Reviews per Shift). HSQA applies proportional stratified sampling s = (S / N) × Capacity prioritized by a <strong>Weighted Risk Index</strong>, ensuring balanced representation across all 10 policy domains without overwhelming vendors.
          </p>
          <div className="p-2.5 bg-gray-50 rounded-lg text-[11px] font-mono text-gray-700 border border-gray-200">
            Talk Track: "Operations Quality Leads design capacity-bounded sampling that respects vendor shift realities."
          </div>
        </div>

        {/* Pillar 4 */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-green-600 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>Pillar 4: Anchor Control Group & Drift Monitoring (Gate E)</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            A small 1.5% randomized baseline anchor sample of high-confidence passes is audited in parallel. This establishes an objective statistical control group to verify false-negative escape rates and detect model drift over time.
          </p>
          <div className="p-2.5 bg-gray-50 rounded-lg text-[11px] font-mono text-gray-700 border border-gray-200">
            Talk Track: "Without an anchor control sample, quality assurance is blind to silent AI model drift in auto-approved content."
          </div>
        </div>

      </div>

      {/* Core Operational KPI Framework */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
        <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
          <Award className="w-4 h-4 text-blue-600" />
          <span>Core Operational KPI Framework</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
            <span className="text-[10px] uppercase font-bold text-blue-600 block">
              1. Precision Recovery Rate
            </span>
            <p className="text-gray-600 leading-relaxed">
              Ratio of overturned false-positive strikes recovered from stratified samples (Overturns / Total Audited). Directly measures error mitigation before creator escalations occur.
            </p>
          </div>

          <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
            <span className="text-[10px] uppercase font-bold text-orange-500 block">
              2. Human Inter-Rater Agreement (HIA)
            </span>
            <p className="text-gray-600 leading-relaxed">
              Consensus score across multiple vendor reviewers evaluating identical edge cases. Flags vendor training gaps vs genuine policy wording ambiguity.
            </p>
          </div>

          <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
            <span className="text-[10px] uppercase font-bold text-green-600 block">
              3. Noise Reduction Efficiency
            </span>
            <p className="text-gray-600 leading-relaxed">
              Percentage of high-confidence obvious passes filtered out (85% to 90%). Maximizes human vendor ROI by concentrating on high-uncertainty content.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
