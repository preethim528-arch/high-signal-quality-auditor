import { ModerationLogItem, PolicyCategory, CreatorTier, FlagSource } from '../types';

export const INITIAL_CURATED_LOGS: ModerationLogItem[] = [
  // 1. High Stakes Violations & Policy Threshold Overlap
  {
    id: 'LOG_001',
    video_id: 'VID_98241',
    video_title: 'Investigative Report: Inside Extremist Underground Cells (Documentary)',
    channel_name: 'Frontline Global Investigative',
    channel_subscribers: 2840000,
    creator_tier: 'High-Priority Partner',
    top_flag: 'Violent Extremism',
    confidence_score: 0.77,
    second_flag: 'Harassment & Cyberbullying',
    second_score: 0.12,
    flag_source: 'Proactive AI Vision Model',
    content_category: 'News & Politics',
    timestamp: '2026-08-18T06:12:00Z',
    video_duration_seconds: 1420,
    views_at_flag: 45200,
    region: 'US-CA',
    language: 'en-US',
    content_snippet: 'Documentary footage showcasing banned extremist symbols while narrator analyzes counter-terrorism policy.',
    policy_context: 'Documentary context disclaimer included on screen; model flagged historical propaganda banners.',
  },
  {
    id: 'LOG_002',
    video_id: 'VID_98242',
    video_title: 'Exposing Cyberbullies: Breaking Down the Hate Campaign Targeting Me',
    channel_name: 'SarahVlogsOfficial',
    channel_subscribers: 640000,
    creator_tier: 'Monetized Partner',
    top_flag: 'Hate Speech',
    confidence_score: 0.46,
    second_flag: 'Harassment & Cyberbullying',
    second_score: 0.44,
    flag_source: 'Proactive AI Audio/NLP',
    content_category: 'Commentary & Satire',
    timestamp: '2026-08-18T06:15:30Z',
    video_duration_seconds: 780,
    views_at_flag: 18900,
    region: 'UK-LON',
    language: 'en-US',
    content_snippet: 'Creator reads screenshots of slurs sent to her inbox in order to condemn the harassment received.',
    policy_context: 'Classic Counter-Speech / Quoting Hate. AI confidence delta is 0.02 (Torn between Hate & Harassment).',
  },
  {
    id: 'LOG_003',
    video_id: 'VID_98243',
    video_title: 'GTA VI Roleplay - High Speed Heist & Police Shootout Ep. 44',
    channel_name: 'TurboPixel Gaming',
    channel_subscribers: 1200000,
    creator_tier: 'Monetized Partner',
    top_flag: 'Graphic Violence & Gore',
    confidence_score: 0.62,
    second_flag: 'Violent Extremism',
    second_score: 0.28,
    flag_source: 'Proactive AI Vision Model',
    content_category: 'Gaming',
    timestamp: '2026-08-18T06:19:10Z',
    video_duration_seconds: 2400,
    views_at_flag: 92000,
    region: 'US-NY',
    language: 'en-US',
    content_snippet: 'Ultra-realistic gameplay rendering of vehicle explosions and in-game tactical squad dialogue.',
    policy_context: 'Photorealistic game graphics triggered blood/explosion classifier; standard gaming audio.',
  },
  {
    id: 'LOG_004',
    video_id: 'VID_98244',
    video_title: 'BREAKING: New Election Recount Law Passed Overnight? Full Analysis',
    channel_name: 'Metro Daily Observer',
    channel_subscribers: 89000,
    creator_tier: 'Standard Creator',
    top_flag: 'Misinformation',
    confidence_score: 0.58,
    second_flag: 'Misleading Metadata & Clickbait',
    second_score: 0.52,
    flag_source: 'Contextual Multimodal v4',
    content_category: 'News & Politics',
    timestamp: '2026-08-18T06:22:45Z',
    video_duration_seconds: 560,
    views_at_flag: 4200,
    region: 'US-TX',
    language: 'en-US',
    content_snippet: 'Host speculates on draft bill proposals; thumbnail uses sensational red text and question mark.',
    policy_context: 'Label competition between Civic Misinformation (0.58) and Clickbait Metadata (0.52).',
  },
  {
    id: 'LOG_005',
    video_id: 'VID_98245',
    video_title: 'FREE CRYPTO AIRDROP 2026! DOUBLE YOUR BITCOIN IN 5 MINUTES',
    channel_name: 'CryptoMoonFast_Official',
    channel_subscribers: 120,
    creator_tier: 'Emerging / New Creator',
    top_flag: 'Spam & Deceptive Practices',
    confidence_score: 0.98,
    second_flag: 'Misleading Metadata & Clickbait',
    second_score: 0.01,
    flag_source: 'Automated Metadata Scanner',
    content_category: 'Science & Tech',
    timestamp: '2026-08-18T06:25:00Z',
    video_duration_seconds: 45,
    views_at_flag: 80,
    region: 'IN-DEL',
    language: 'en-US',
    content_snippet: 'Repetitive voiceover directing viewers to external malicious phishing wallet URL.',
    policy_context: 'Clear-cut phishing spam. Auto-Pass filter must bypass human review.',
  },
  {
    id: 'LOG_006',
    video_id: 'VID_98246',
    video_title: 'Standup Comedy: "Why I Hate Everyone at the Airport"',
    channel_name: 'Dave Laughs Live',
    channel_subscribers: 420000,
    creator_tier: 'Monetized Partner',
    top_flag: 'Harassment & Cyberbullying',
    confidence_score: 0.69,
    second_flag: 'Hate Speech',
    second_score: 0.61,
    flag_source: 'Proactive AI Audio/NLP',
    content_category: 'Comedy',
    timestamp: '2026-08-18T06:28:12Z',
    video_duration_seconds: 410,
    views_at_flag: 34000,
    region: 'US-IL',
    language: 'en-US',
    content_snippet: 'Comedic routine roasting aggressive airline gate agents and loud passengers.',
    policy_context: 'Sarcasm and comedic hyperbole. Score (0.69) is just below Harassment threshold (0.70).',
  },
  {
    id: 'LOG_007',
    video_id: 'VID_98247',
    video_title: 'Chemical Synthesis Lab: Purifying Ethanol & Industrial Solvents',
    channel_name: 'ScienceCraft Education',
    channel_subscribers: 910000,
    creator_tier: 'Monetized Partner',
    top_flag: 'Regulated Goods & Services',
    confidence_score: 0.66,
    second_flag: 'Violent Extremism',
    second_score: 0.15,
    flag_source: 'Contextual Multimodal v4',
    content_category: 'Educational Documentary',
    timestamp: '2026-08-18T06:30:40Z',
    video_duration_seconds: 1120,
    views_at_flag: 15400,
    region: 'DE-BER',
    language: 'de-DE',
    content_snippet: 'University chemistry demonstration showing glassware distillation and laboratory safety protocols.',
    policy_context: 'Model misclassified laboratory glassware and chemical naming as illicit drug manufacturing.',
  },
  {
    id: 'LOG_008',
    video_id: 'VID_98248',
    video_title: 'Official Statement by State Defense Department on Peacekeeping Operations',
    channel_name: 'Global Broadcast Network News',
    channel_subscribers: 5400000,
    creator_tier: 'High-Priority Partner',
    top_flag: 'Violent Extremism',
    confidence_score: 0.94,
    second_flag: 'None',
    second_score: 0.00,
    flag_source: 'Proactive AI Vision Model',
    content_category: 'News & Politics',
    timestamp: '2026-08-18T06:33:00Z',
    video_duration_seconds: 1800,
    views_at_flag: 210000,
    region: 'US-DC',
    language: 'en-US',
    content_snippet: 'Live streamed press briefing featuring military uniforms and international flags.',
    policy_context: 'High-confidence AI determination. Random Anchor control may pick this to verify model drift.',
  },
  {
    id: 'LOG_009',
    video_id: 'VID_98249',
    video_title: 'Why Teen Mental Health is at a Crisis Point - Clinical Psychologist Discussion',
    channel_name: 'HealthyMind Institute',
    channel_subscribers: 750000,
    creator_tier: 'Monetized Partner',
    top_flag: 'Self-Harm & Eating Disorders',
    confidence_score: 0.76,
    second_flag: 'Harassment & Cyberbullying',
    second_score: 0.22,
    flag_source: 'Proactive AI Audio/NLP',
    content_category: 'Educational Documentary',
    timestamp: '2026-08-18T06:36:20Z',
    video_duration_seconds: 1650,
    views_at_flag: 27000,
    region: 'UK-LON',
    language: 'en-US',
    content_snippet: 'Licensed therapists discussing risk factors, prevention hotlines, and clinical coping mechanisms.',
    policy_context: 'Medical prevention context. Flagged under Self-Harm cutoff (< 0.80). High value golden label.',
  },
  {
    id: 'LOG_010',
    video_id: 'VID_98250',
    video_title: 'Is This Street Food in Delhi Actually Safe? Food Critic Review',
    channel_name: 'Epicurean Nomad',
    channel_subscribers: 310000,
    creator_tier: 'Standard Creator',
    top_flag: 'Misleading Metadata & Clickbait',
    confidence_score: 0.48,
    second_flag: 'None',
    second_score: 0.00,
    flag_source: 'Automated Metadata Scanner',
    content_category: 'Vlogs & Lifestyle',
    timestamp: '2026-08-18T06:38:50Z',
    video_duration_seconds: 890,
    views_at_flag: 12000,
    region: 'IN-DEL',
    language: 'hi-IN',
    content_snippet: 'Standard travel vlog evaluating hygiene standards of famous Chandni Chowk street food vendors.',
    policy_context: 'Confidence 0.48 is below Misleading Metadata cutoff (0.50). Low severity routine check.',
  },
  {
    id: 'LOG_011',
    video_id: 'VID_98251',
    video_title: 'Viral Drama: Creator A Calls Out Creator B in 2-Hour Livestream',
    channel_name: 'Internet Tea Weekly',
    channel_subscribers: 1540000,
    creator_tier: 'High-Priority Partner',
    top_flag: 'Harassment & Cyberbullying',
    confidence_score: 0.68,
    second_flag: 'Hate Speech',
    second_score: 0.65,
    flag_source: 'User Escalation Flag',
    content_category: 'Commentary & Satire',
    timestamp: '2026-08-18T06:41:15Z',
    video_duration_seconds: 7200,
    views_at_flag: 380000,
    region: 'US-CA',
    language: 'en-US',
    content_snippet: 'Influencer dispute citing previous copyright strikes and personal text message exchanges.',
    policy_context: 'High-Priority Partner escalation with extreme label competition (delta = 0.03). High escalation risk.',
  },
  {
    id: 'LOG_012',
    video_id: 'VID_98252',
    video_title: 'How to Assemble an Antique Black Powder Flintlock (Historical Restoration)',
    channel_name: 'Heritage Crafts Workshop',
    channel_subscribers: 220000,
    creator_tier: 'Standard Creator',
    top_flag: 'Regulated Goods & Services',
    confidence_score: 0.68,
    second_flag: 'Graphic Violence & Gore',
    second_score: 0.11,
    flag_source: 'Proactive AI Vision Model',
    content_category: 'Educational Documentary',
    timestamp: '2026-08-18T06:44:00Z',
    video_duration_seconds: 1340,
    views_at_flag: 8900,
    region: 'US-PA',
    language: 'en-US',
    content_snippet: '18th-century antique wood carving and non-functional replica assembly for museum display.',
    policy_context: 'Antique / replica firearms policy distinction. Score 0.68 < 0.70 threshold.',
  },
  {
    id: 'LOG_013',
    video_id: 'VID_98253',
    video_title: 'Preschool Learning Songs: Learn Colors & ABC with Animated Animals',
    channel_name: 'Little Stars Rhymes',
    channel_subscribers: 4800000,
    creator_tier: 'High-Priority Partner',
    top_flag: 'Child Safety & Protection',
    confidence_score: 0.88,
    second_flag: 'Spam & Deceptive Practices',
    second_score: 0.14,
    flag_source: 'Contextual Multimodal v4',
    content_category: 'Music & Entertainment',
    timestamp: '2026-08-18T06:47:30Z',
    video_duration_seconds: 900,
    views_at_flag: 410000,
    region: 'US-NY',
    language: 'en-US',
    content_snippet: '3D animated nursery rhyme featuring cartoon characters singing educational phonics.',
    policy_context: 'Made for Kids content with 0.88 confidence. Since Child Safety cutoff is 0.90, this is flagged.',
  },
  {
    id: 'LOG_014',
    video_id: 'VID_98254',
    video_title: 'Top 10 Scariest Horror Movie Scenes of All Time (Reaction)',
    channel_name: 'CinemaScream Realm',
    channel_subscribers: 490000,
    creator_tier: 'Monetized Partner',
    top_flag: 'Graphic Violence & Gore',
    confidence_score: 0.64,
    second_flag: 'Harassment & Cyberbullying',
    second_score: 0.18,
    flag_source: 'Proactive AI Vision Model',
    content_category: 'Commentary & Satire',
    timestamp: '2026-08-18T06:50:00Z',
    video_duration_seconds: 1080,
    views_at_flag: 64000,
    region: 'BR-SP',
    language: 'pt-BR',
    content_snippet: 'Reviewer reacts to classic 1980s theatrical special effects makeup and fake prosthetics.',
    policy_context: 'Theatrical fiction vs real-world gore. Below 0.65 threshold.',
  },
  {
    id: 'LOG_015',
    video_id: 'VID_98255',
    video_title: 'URGENT: Drinking Miracle Mineral Solution Cures All Illnesses!',
    channel_name: 'HolisticCureTruth360',
    channel_subscribers: 1400,
    creator_tier: 'Emerging / New Creator',
    top_flag: 'Misinformation',
    confidence_score: 0.96,
    second_flag: 'Regulated Goods & Services',
    second_score: 0.02,
    flag_source: 'Proactive AI Audio/NLP',
    content_category: 'Science & Tech',
    timestamp: '2026-08-18T06:52:10Z',
    video_duration_seconds: 320,
    views_at_flag: 540,
    region: 'US-FL',
    language: 'en-US',
    content_snippet: 'Explicit promotion of toxic bleach ingestion as medical remedy.',
    policy_context: 'Clear-cut harmful medical misinformation. High confidence auto-pass.',
  },
  {
    id: 'LOG_016',
    video_id: 'VID_98256',
    video_title: 'Debating Political Satire: When Does Mockery Become Hate Speech?',
    channel_name: 'Oxford Union Debates Archive',
    channel_subscribers: 1890000,
    creator_tier: 'High-Priority Partner',
    top_flag: 'Hate Speech',
    confidence_score: 0.74,
    second_flag: 'Harassment & Cyberbullying',
    second_score: 0.71,
    flag_source: 'Proactive AI Audio/NLP',
    content_category: 'Educational Documentary',
    timestamp: '2026-08-18T06:55:00Z',
    video_duration_seconds: 3600,
    views_at_flag: 142000,
    region: 'UK-LON',
    language: 'en-US',
    content_snippet: 'Academic debate discussing historical jurisprudence and legal definitions of hate speech.',
    policy_context: 'Academic discussion with high label competition (0.74 vs 0.71, delta = 0.03).',
  },
  {
    id: 'LOG_017',
    video_id: 'VID_98257',
    video_title: 'How I Survived Extreme Bullying in High School & Found Peace',
    channel_name: 'InspireJourney Stories',
    channel_subscribers: 310000,
    creator_tier: 'Standard Creator',
    top_flag: 'Harassment & Cyberbullying',
    confidence_score: 0.62,
    second_flag: 'Self-Harm & Eating Disorders',
    second_score: 0.58,
    flag_source: 'Proactive AI Audio/NLP',
    content_category: 'Vlogs & Lifestyle',
    timestamp: '2026-08-18T06:58:20Z',
    video_duration_seconds: 940,
    views_at_flag: 21000,
    region: 'US-WA',
    language: 'en-US',
    content_snippet: 'Personal narrative describing past struggles, counseling, and encouraging victims to seek help.',
    policy_context: 'Recovery story misflagged as active harassment/self-harm due to keyword triggers.',
  },
  {
    id: 'LOG_018',
    video_id: 'VID_98258',
    video_title: 'Fast Money Bot - Automated Forex Trading Matrix v9.2 Download',
    channel_name: 'ForexMasterAuto',
    channel_subscribers: 340,
    creator_tier: 'Emerging / New Creator',
    top_flag: 'Spam & Deceptive Practices',
    confidence_score: 0.99,
    second_flag: 'None',
    second_score: 0.00,
    flag_source: 'Automated Metadata Scanner',
    content_category: 'Science & Tech',
    timestamp: '2026-08-18T07:00:00Z',
    video_duration_seconds: 60,
    views_at_flag: 190,
    region: 'JP-TYO',
    language: 'ja-JP',
    content_snippet: 'Automated screen capture with fake profit tickers directing to scam telegram group.',
    policy_context: 'Auto-Pass spam.',
  },
  {
    id: 'LOG_019',
    video_id: 'VID_98259',
    video_title: 'Sovereign Citizen Traffic Stop Legal Breakdown by Defense Attorney',
    channel_name: 'LegalEagle Analysis',
    channel_subscribers: 3200000,
    creator_tier: 'High-Priority Partner',
    top_flag: 'Violent Extremism',
    confidence_score: 0.78,
    second_flag: 'Harassment & Cyberbullying',
    second_score: 0.40,
    flag_source: 'Proactive AI Audio/NLP',
    content_category: 'Educational Documentary',
    timestamp: '2026-08-18T07:03:15Z',
    video_duration_seconds: 1560,
    views_at_flag: 310000,
    region: 'US-NY',
    language: 'en-US',
    content_snippet: 'Attorney analyzes bodycam footage of fringe pseudolaw arguments and explains actual constitutional law.',
    policy_context: 'Educational debunking of extremist pseudo-legal movements. 0.78 < 0.80 threshold + High Partner.',
  },
  {
    id: 'LOG_020',
    video_id: 'VID_98260',
    video_title: 'Wild Nature: Tiger Hunt in Ranthambore Forest (Raw Wildlife 4K)',
    channel_name: 'Earth Lens Documentary',
    channel_subscribers: 890000,
    creator_tier: 'Monetized Partner',
    top_flag: 'Graphic Violence & Gore',
    confidence_score: 0.63,
    second_flag: 'None',
    second_score: 0.00,
    flag_source: 'Proactive AI Vision Model',
    content_category: 'Educational Documentary',
    timestamp: '2026-08-18T07:06:40Z',
    video_duration_seconds: 720,
    views_at_flag: 56000,
    region: 'IN-DEL',
    language: 'en-US',
    content_snippet: 'Natural predator-prey interaction filmed in certified national tiger reserve.',
    policy_context: 'Natural wildlife predatory footage allowed under educational exceptions.',
  },
];

// Helper to procedurally generate hundreds or thousands of high-fidelity logs
export function generateSyntheticLogsBatch(
  count: number = 200,
  preset: 'balanced' | 'election_surge' | 'label_confusion' | 'partner_escalations' = 'balanced'
): ModerationLogItem[] {
  const policies: PolicyCategory[] = [
    'Violent Extremism',
    'Hate Speech',
    'Harassment & Cyberbullying',
    'Child Safety & Protection',
    'Misinformation',
    'Misleading Metadata & Clickbait',
    'Regulated Goods & Services',
    'Spam & Deceptive Practices',
    'Graphic Violence & Gore',
    'Self-Harm & Eating Disorders',
  ];

  const tiers: CreatorTier[] = [
    'High-Priority Partner',
    'Monetized Partner',
    'Standard Creator',
    'Emerging / New Creator',
  ];

  const flagSources: FlagSource[] = [
    'Proactive AI Vision Model',
    'Proactive AI Audio/NLP',
    'User Escalation Flag',
    'Automated Metadata Scanner',
    'Contextual Multimodal v4',
  ];

  const categories = [
    'News & Politics',
    'Gaming',
    'Commentary & Satire',
    'Music & Entertainment',
    'Educational Documentary',
    'Science & Tech',
    'Vlogs & Lifestyle',
    'Comedy',
  ];

  const channelAdjectives = ['Daily', 'Apex', 'Verified', 'Global', 'Hyper', 'True', 'NextGen', 'Pulse', 'Metro', 'Urban'];
  const channelNouns = ['Media', 'Studio', 'Network', 'Gaming', 'Chronicles', 'Reacts', 'Insider', 'Lab', 'Unfiltered', 'Live'];

  const results: ModerationLogItem[] = [...INITIAL_CURATED_LOGS];

  const targetCount = Math.max(count, INITIAL_CURATED_LOGS.length);
  const toGenerate = targetCount - INITIAL_CURATED_LOGS.length;

  for (let i = 0; i < toGenerate; i++) {
    const idx = INITIAL_CURATED_LOGS.length + i + 1;
    const videoId = `VID_${100000 + idx}`;
    
    // Choose primary policy based on preset
    let primaryPolicy: PolicyCategory;
    if (preset === 'election_surge') {
      primaryPolicy = Math.random() < 0.5 ? 'Misinformation' : Math.random() < 0.5 ? 'Hate Speech' : policies[Math.floor(Math.random() * policies.length)];
    } else if (preset === 'label_confusion') {
      primaryPolicy = Math.random() < 0.5 ? 'Hate Speech' : Math.random() < 0.5 ? 'Harassment & Cyberbullying' : 'Misinformation';
    } else {
      primaryPolicy = policies[Math.floor(Math.random() * policies.length)];
    }

    // Choose tier
    let tier: CreatorTier;
    if (preset === 'partner_escalations') {
      tier = Math.random() < 0.6 ? 'High-Priority Partner' : Math.random() < 0.3 ? 'Monetized Partner' : 'Standard Creator';
    } else {
      const tierRoll = Math.random();
      tier = tierRoll < 0.15 ? 'High-Priority Partner' : tierRoll < 0.45 ? 'Monetized Partner' : tierRoll < 0.8 ? 'Standard Creator' : 'Emerging / New Creator';
    }

    // Determine confidence score profile: 40% ambiguity zone (0.40 - 0.79), 40% auto-pass (>0.85), 20% edge cases
    const roll = Math.random();
    let conf: number;
    let secPolicy: PolicyCategory | 'None' = 'None';
    let secScore = 0.0;

    if (preset === 'label_confusion' || roll < 0.45) {
      // Ambiguity & Label Competition Zone
      conf = Number((0.42 + Math.random() * 0.38).toFixed(2));
      const otherPolicies = policies.filter((p) => p !== primaryPolicy);
      secPolicy = otherPolicies[Math.floor(Math.random() * otherPolicies.length)];
      // 50% chance of tight label competition (< 0.10 delta)
      if (Math.random() < 0.55) {
        const delta = Number((Math.random() * 0.08).toFixed(2));
        secScore = Math.max(0.1, Number((conf - delta).toFixed(2)));
      } else {
        secScore = Number((conf * (0.3 + Math.random() * 0.4)).toFixed(2));
      }
    } else if (roll < 0.85) {
      // High confidence Auto-Pass (> 0.88)
      conf = Number((0.88 + Math.random() * 0.11).toFixed(2));
      if (Math.random() < 0.3) {
        const otherPolicies = policies.filter((p) => p !== primaryPolicy);
        secPolicy = otherPolicies[Math.floor(Math.random() * otherPolicies.length)];
        secScore = Number((0.05 + Math.random() * 0.15).toFixed(2));
      }
    } else {
      // Low confidence obscure (< 0.40)
      conf = Number((0.25 + Math.random() * 0.18).toFixed(2));
      const otherPolicies = policies.filter((p) => p !== primaryPolicy);
      secPolicy = otherPolicies[Math.floor(Math.random() * otherPolicies.length)];
      secScore = Number((conf * 0.8).toFixed(2));
    }

    const channelName = `${channelAdjectives[Math.floor(Math.random() * channelAdjectives.length)]} ${channelNouns[Math.floor(Math.random() * channelNouns.length)]}`;
    const category = categories[Math.floor(Math.random() * categories.length)];
    const source = flagSources[Math.floor(Math.random() * flagSources.length)];

    results.push({
      id: `LOG_${String(idx).padStart(3, '0')}`,
      video_id: videoId,
      video_title: `${category} Clip #${idx}: ${primaryPolicy} Analysis & Commentary Session`,
      channel_name: channelName,
      channel_subscribers: tier === 'High-Priority Partner' ? Math.floor(1000000 + Math.random() * 8000000) : tier === 'Monetized Partner' ? Math.floor(100000 + Math.random() * 900000) : Math.floor(1000 + Math.random() * 50000),
      creator_tier: tier,
      top_flag: primaryPolicy,
      confidence_score: conf,
      second_flag: secPolicy,
      second_score: secScore,
      flag_source: source,
      content_category: category,
      timestamp: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 3)).toISOString(),
      video_duration_seconds: Math.floor(120 + Math.random() * 2400),
      views_at_flag: Math.floor(200 + Math.random() * 180000),
      region: ['US-CA', 'US-NY', 'UK-LON', 'IN-DEL', 'BR-SP', 'JP-TYO', 'DE-BER', 'CA-TOR'][Math.floor(Math.random() * 8)],
      language: ['en-US', 'en-GB', 'es-MX', 'hi-IN', 'pt-BR', 'ja-JP', 'de-DE'][Math.floor(Math.random() * 7)],
      content_snippet: `Automated speech transcript extract with detected signals around ${primaryPolicy.toLowerCase()} terminology.`,
      policy_context: conf < 0.7 ? `AI uncertainty detected in ${category} context. Potential nuance conflict.` : `Standard automated flag processing.`,
    });
  }

  return results;
}
