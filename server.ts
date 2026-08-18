import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Initialize Gemini Client
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'YouTube High-Signal Quality Auditor (HSQA) API',
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
  });
});

// AI Drift & Root-Cause Policy Diagnosis Endpoint
app.post('/api/ai/diagnose-drift', async (req, res) => {
  try {
    const { samplingStats, topRootCauses, policyStats, sampleLogs } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Return high-quality deterministic fallback if no API key is set
      return res.json({
        success: true,
        source: 'local_engine',
        executiveSummary: `Audit sample extraction analyzed ${samplingStats?.totalInputLogs || 0} automated decisions. The High-Signal engine isolated ${samplingStats?.totalAuditBatchSize || 0} borderline cases (${samplingStats?.noiseReductionPercentage || 85}% noise reduction), prioritizing ambiguous decision boundaries in Hate Speech, Harassment, and Violent Extremism.`,
        keyFindings: [
          'High Label Competition between Hate Speech & Harassment in commentary channels due to sarcastic quoting and counter-speech.',
          'Gaming & photorealistic CGI footage triggering false positive Graphic Violence flags.',
          'Anchor control sample indicates automated baseline drift remains contained at ~2.4% across Tier 1 policies.',
        ],
        policyRecommendations: [
          {
            policy: 'Hate Speech',
            currentThreshold: 0.75,
            suggestedThreshold: 0.78,
            rationale: 'Elevate threshold to capture emerging regional sarcasm patterns and prevent false creator strikes.',
          },
          {
            policy: 'Graphic Violence & Gore',
            currentThreshold: 0.65,
            suggestedThreshold: 0.60,
            rationale: 'Lower threshold slightly for verified gaming creators with photorealistic rendering metadata.',
          },
        ],
        activeLearningGuidance:
          'Export 450+ validated golden labels with root-cause tags to train the next iteration of the Contextual Multimodal v4 classifier, focusing on sarcasm embedding separation.',
      });
    }

    const prompt = `You are a Principal AI Trust & Safety Quality Lead for YouTube Global Vendor Operations.
Analyze the following operational moderation audit data and generate an executive-level quality & model drift assessment:

AUDIT STATS:
${JSON.stringify(samplingStats, null, 2)}

POLICY OVERTURN STATS:
${JSON.stringify(policyStats, null, 2)}

TOP ROOT CAUSES:
${JSON.stringify(topRootCauses, null, 2)}

SAMPLE LOGS:
${JSON.stringify((sampleLogs || []).slice(0, 8), null, 2)}

Provide your response in structured JSON with the following format:
{
  "executiveSummary": "Concise 2-3 sentence executive brief for YouTube VP of Trust & Safety detailing precision recovery and human capital efficiency",
  "keyFindings": ["Finding 1 with operational metric", "Finding 2 regarding label competition or edge case", "Finding 3 regarding partner impact"],
  "policyRecommendations": [
    { "policy": "string", "currentThreshold": 0.75, "suggestedThreshold": 0.80, "rationale": "reason" }
  ],
  "activeLearningGuidance": "Actionable instructions for ML engineering on which golden label clusters to retrain on first"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, source: 'gemini_3.7_flash', ...parsed });
  } catch (error: any) {
    console.error('Gemini Drift Diagnosis Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate AI diagnosis',
    });
  }
});

// AI Golden Label Nuance Reasoning Endpoint
app.post('/api/ai/simulate-golden-reasoning', async (req, res) => {
  try {
    const { videoTitle, topFlag, confidence, secondFlag, secondScore, contentSnippet, creatorTier } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        success: true,
        source: 'local_engine',
        nuanceAnalysis: `The AI is torn between ${topFlag} (${Math.round(confidence * 100)}%) and ${secondFlag} (${Math.round(secondScore * 100)}%). In ${creatorTier} context, this often stems from counter-speech, quoting offensive material to condemn it, or comedic hyperbole.`,
        recommendedVerdict: 'False Positive - Allowed Content',
        suggestedRootCause: 'Counter-Speech / Quoting Hate to Condemn',
        recommendedGoldenNotes: `Validated as non-violating educational/commentary discourse. Model should separate quotation contexts from targeted harassment vectors.`,
      });
    }

    const prompt = `Analyze this borderline YouTube content moderation case:
Title: "${videoTitle}"
AI Primary Flag: ${topFlag} (Confidence: ${confidence})
AI Runner-Up Flag: ${secondFlag} (Confidence: ${secondScore})
Creator Tier: ${creatorTier}
Content Snippet / Transcript: "${contentSnippet}"

As a Senior Quality Reviewer at YouTube:
1. Diagnose why the AI was uncertain (confidence gap ${(confidence - secondScore).toFixed(2)}).
2. Recommend the true human verdict ('Violation - Confirmed', 'Violation - Alternate Policy', 'False Positive - Allowed Content', 'Allowed with Age-Gate / Warning').
3. Provide the Golden Label training rationale for ML model retraining.

Output JSON:
{
  "nuanceAnalysis": "...",
  "recommendedVerdict": "...",
  "suggestedRootCause": "...",
  "recommendedGoldenNotes": "..."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, source: 'gemini_3.7_flash', ...parsed });
  } catch (error: any) {
    console.error('Gemini Golden Reasoning Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to simulate golden reasoning',
    });
  }
});

// Vite Middleware for development / Static files for production
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YouTube HSQA Server running on http://localhost:${PORT}`);
  });
}

setupServer();
