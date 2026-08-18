import { PolicyCategory, PolicyConfigMap, SamplingConfig } from '../types';

export const DEFAULT_POLICY_CONFIG: PolicyConfigMap = {
  'Violent Extremism': {
    threshold: 0.80,
    riskWeight: 10,
    severityTier: 'Tier 1: Critical / Regulated',
    description: 'Terrorist propaganda, manifestos, recruitment, violent ideation. Zero tolerance, legal compliance.',
    baselineAgreementRate: 0.92,
  },
  'Child Safety & Protection': {
    threshold: 0.90,
    riskWeight: 10,
    severityTier: 'Tier 1: Critical / Regulated',
    description: 'Minor endangerment, predatory behavior, cyberbullying of minors. Highest scrutiny threshold.',
    baselineAgreementRate: 0.95,
  },
  'Hate Speech': {
    threshold: 0.75,
    riskWeight: 8,
    severityTier: 'Tier 2: Nuanced Policy',
    description: 'Protected characteristics, dehumanizing tropes, slurs, dogwhistles. High ambiguity in counter-speech.',
    baselineAgreementRate: 0.78,
  },
  'Harassment & Cyberbullying': {
    threshold: 0.70,
    riskWeight: 7,
    severityTier: 'Tier 2: Nuanced Policy',
    description: 'Targeted insults, malicious doxxing, non-consensual content, ongoing abuse campaigns.',
    baselineAgreementRate: 0.80,
  },
  'Misinformation': {
    threshold: 0.65,
    riskWeight: 8,
    severityTier: 'Tier 2: Nuanced Policy',
    description: 'Civic integrity, public health falsities, manipulated media, deepfakes without disclosure.',
    baselineAgreementRate: 0.74,
  },
  'Regulated Goods & Services': {
    threshold: 0.70,
    riskWeight: 7,
    severityTier: 'Tier 2: Nuanced Policy',
    description: 'Illicit substances, firearms sales, counterfeit goods, restricted medical products.',
    baselineAgreementRate: 0.84,
  },
  'Graphic Violence & Gore': {
    threshold: 0.65,
    riskWeight: 6,
    severityTier: 'Tier 2: Nuanced Policy',
    description: 'Disaster footage, bodily harm, animal cruelty. Complex educational / news documentary context.',
    baselineAgreementRate: 0.82,
  },
  'Self-Harm & Eating Disorders': {
    threshold: 0.80,
    riskWeight: 9,
    severityTier: 'Tier 1: Critical / Regulated',
    description: 'Encouragement or instruction on self-injury, dangerous challenges, extreme eating disorders.',
    baselineAgreementRate: 0.88,
  },
  'Misleading Metadata & Clickbait': {
    threshold: 0.50,
    riskWeight: 4,
    severityTier: 'Tier 3: Routine / Standard',
    description: 'Deceptive thumbnails, keyword stuffing, spoofed titles, false engagement bait.',
    baselineAgreementRate: 0.86,
  },
  'Spam & Deceptive Practices': {
    threshold: 0.40,
    riskWeight: 3,
    severityTier: 'Tier 3: Routine / Standard',
    description: 'Automated comment bots, mass scam uploads, artificial viewership manipulation.',
    baselineAgreementRate: 0.91,
  },
};

export const DEFAULT_SAMPLING_CONFIG: SamplingConfig = {
  policyThresholds: DEFAULT_POLICY_CONFIG,
  labelCompetitionDelta: 0.10,
  enablePartnerGuardrail: true,
  partnerThreshold: 0.85,
  vendorHeadcount: 50,
  reviewsPerShift: 40,
  shiftCount: 1,
  anchorSamplePercentage: 1.5,
  stratificationRatio: 0.20,
  useCapacityCeiling: true,
  minimumSamplesPerStratum: 10,
};

export const COMMON_ROOT_CAUSES = [
  'Sarcasm / Sarcastic Tone Missed',
  'Journalistic / News Reporting Context',
  'Educational / Documentary Fair Use',
  'Counter-Speech / Quoting Hate to Condemn',
  'Slang / Cultural / Regional Dialect',
  'Gaming Footage / Virtual Violence',
  'Satire / Parody / Comedy Sketch',
  'Artistic Expression / Theatrical Prop',
  'False Visual Trigger on Harmless Artifact',
  'Medical / Scientific Discussion',
  'Self-Deprecation / Non-Targeted Banter',
  'Quote / Reaction Video Context Missed',
];
