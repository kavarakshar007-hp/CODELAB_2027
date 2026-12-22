import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Health check for backend integration readiness
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'SkillBridge AI API Bridge',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
  });
});

// Server-side Gemini endpoint strictly for explanatory curriculum rationale.
// Numeric scores and gap metrics are always computed deterministically in the analytics engine.
app.post('/api/explain-recommendation', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'AI rationale generation requires a configured GEMINI_API_KEY in Settings > Secrets. All factual scores and recommendations remain available through deterministic analysis.',
    });
    return;
  }

  const {
    subjectName,
    proposedTopics,
    targetRole,
    coverageStatus,
    evidenceSummary,
    learningOutcome,
  } = req.body ?? {};

  if (!subjectName || !proposedTopics) {
    res.status(400).json({ error: 'subjectName and proposedTopics are required.' });
    return;
  }

  const safeSubject = String(subjectName).slice(0, 120);
  const safeTopics = String(proposedTopics).slice(0, 300);
  const safeRole = String(targetRole || 'Software Development Engineer').slice(0, 100);
  const safeStatus = String(coverageStatus || 'Not yet verified').slice(0, 60);
  const safeEvidence = String(evidenceSummary || 'Preliminary reference postings').slice(0, 500);
  const safeOutcome = String(learningOutcome || '').slice(0, 400);

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are an academic curriculum advisor writing concise, evidence-grounded rationales for a university Board of Studies. Never invent statistics, placement rates, or percentages. Clearly treat preliminary curriculum topics as pending official syllabus verification. Respond in 3-4 crisp plain-text sentences covering pedagogical benefit, practical lab fit, and faculty verification steps.',
      input: [
        `Academic Subject: ${safeSubject}`,
        `Proposed Enhancements: ${safeTopics}`,
        `Target Industry Role: ${safeRole}`,
        `Current Verification Status: ${safeStatus}`,
        `Industry Reference Evidence: ${safeEvidence}`,
        safeOutcome ? `Proposed Learning Outcome: ${safeOutcome}` : '',
        'Write a concise institutional rationale explaining why this curriculum enhancement warrants Board of Studies review, without fabricating any numerical statistics.',
      ]
        .filter(Boolean)
        .join('\n'),
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
    });

    const rationale = interaction.output_text?.trim();
    if (!rationale) {
      res.status(502).json({ error: 'The model returned an empty response. Please try again.' });
      return;
    }

    res.json({ rationale, model: 'gemini-helium' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
      res.status(403).json({
        error: 'The configured API key was rejected. Please verify your key in Settings > Secrets.',
      });
      return;
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      res.status(429).json({
        error: 'API quota reached. Please check your quota in Settings > Secrets or try again shortly.',
      });
      return;
    }
    res.status(502).json({
      error: `Unable to generate AI rationale: ${message}`,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillBridge AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
