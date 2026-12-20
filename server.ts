import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_MODES: Record<string, { label: string; instruction: string }> = {
  summarize: {
    label: 'Summarize Official Report',
    instruction:
      'Produce a clear, structured executive summary of the submitted public governance text. Separate key verified facts, institutional targets, reported outcomes, and stated source caveats. Use neutral, non-partisan language.',
  },
  compare_targets: {
    label: 'Compare Targets vs. Results',
    instruction:
      'Compare stated official targets against published results. Organize the response with: (1) Targets Met or Exceeded, (2) Partially Met / In Progress, (3) Delayed or Below Target, (4) External Factors or Context Noted, and (5) Distinction Between Personal Mandate and Institutional Performance.',
  },
  missing_data: {
    label: 'Identify Missing Data & Gaps',
    instruction:
      'Audit the provided public report or dataset description to identify missing data fields, absent verification records, outdated reporting periods, unclear institutional ownership, and indicators lacking baselines or audit citations. Present prioritized data-collection requests.',
  },
  expenditure_patterns: {
    label: 'Screen Expenditure Patterns',
    instruction:
      'Review the provided budget and expenditure figures strictly as an analytical indicator screening. Highlight execution variances, under-spent or over-spent lines, procurement concentration questions, or reporting lags worthy of independent human audit review. Never accuse any person or entity of corruption, guilt, or fraud.',
  },
  annual_report: {
    label: 'Draft Annual Leadership Report',
    instruction:
      'Draft a formal, neutral Annual Leadership Responsibility Brief with sections: Executive Overview, Constitutional & Legal Mandate Scope, Verified Objectives & Service Delivery, Budget Execution Overview, Independent Audit & Oversight Notes, Right of Response & Data Limitations, and Recommended Next-Period Priorities.',
  },
  translate_citizen: {
    label: 'Translate & Citizen Explanation',
    instruction:
      'Rewrite the provided governance material into clear, plain, accessible citizen-friendly language translated into the requested target language. Avoid bureaucratic jargon, preserve exact numbers and caveats, and keep a respectful, impartial civic tone.',
  },
  country_summary: {
    label: 'Country Governance Summary',
    instruction:
      'Produce a structured country-level governance overview covering key accountability institutions, priority development sectors, reporting transparency strengths, known data coverage gaps, and comparable oversight indicators based strictly on the provided material.',
  },
};

const ALLOWED_LANGUAGES = new Set([
  'English',
  'Français',
  'Kinyarwanda',
  'Kiswahili',
  'Español',
  'Português',
  'العربية',
  'Deutsch',
]);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Basic health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'GGLRR Governance Reporting API',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Server-side AI Government Reporting Assistant
  app.post('/api/ai/analyze', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error:
            'The Gemini API key is not configured on the server. Please check Settings > Secrets to enable AI-assisted governance analysis.',
        });
        return;
      }

      const rawMode = typeof req.body?.mode === 'string' ? req.body.mode : 'summarize';
      const rawLang = typeof req.body?.language === 'string' ? req.body.language : 'English';
      const rawContext = typeof req.body?.contextTitle === 'string' ? req.body.contextTitle.trim() : '';
      const rawContent = typeof req.body?.content === 'string' ? req.body.content.trim() : '';

      const modeConfig = ALLOWED_MODES[rawMode];
      if (!modeConfig) {
        res.status(400).json({ error: 'Invalid analysis mode selected.' });
        return;
      }

      const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'English';

      if (!rawContent || rawContent.length < 15) {
        res.status(400).json({
          error: 'Please provide at least 15 characters of report text or select a reference dataset to analyze.',
        });
        return;
      }

      if (rawContent.length > 24000) {
        res.status(400).json({
          error: 'Input exceeds the 24,000-character limit per analysis request.',
        });
        return;
      }

      const contextTitle = rawContext.slice(0, 180) || 'Public Governance Record';

      const systemInstruction = [
        'You are the analytical reporting engine for GGLRR (Global Government Leaders Responsibility Report), an independent, politically neutral public accountability platform headquartered in Rwanda.',
        'STRICT SAFEGUARDS:',
        '- Never declare any government leader, official, or institution guilty, corrupt, or incompetent.',
        '- Explicitly distinguish verified findings, published targets, self-reported data, allegations, opinions, and incomplete data.',
        '- Distinguish an individual officeholder’s personal legal mandate from the broader performance of the institution they oversee, and acknowledge external macroeconomic or situational factors.',
        '- Frame anomalies strictly as analytical indicators requiring human verification against official gazettes and independent audit reports.',
        '- Format output cleanly using crisp plain text headings, numbered sections, and concise bullet lines (avoid excessive markdown clutter or sensational phrasing).',
        `- Output language: ${language}.`,
        `- Task focus: ${modeConfig.instruction}`,
      ].join('\n');

      const prompt = `Reference Record: ${contextTitle}\nRequested Analysis: ${modeConfig.label}\nOutput Language: ${language}\n\nSubmitted Public Governance Material:\n"""\n${rawContent}\n"""\n\nGenerate the structured neutral analytical report now. Conclude with a brief one-sentence "Verification Notice" reminding readers that human review against official sources is required.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        res.status(502).json({
          error: 'The AI analysis service returned an empty response. Please refine your input and try again.',
        });
        return;
      }

      res.json({
        mode: rawMode,
        modeLabel: modeConfig.label,
        language,
        contextTitle,
        analysis: outputText,
        generatedAt: new Date().toISOString(),
        modelUsed: 'gemini-helium',
        disclaimer:
          'AI-generated output is an analytical indicator only and does not constitute proof of misconduct, guilt, or verified audit findings. Independent human verification is required.',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('[GGLRR AI Analyze Error]', message);

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
        res.status(403).json({
          error:
            'Unable to authenticate with the Gemini API. Please verify your API key in Settings > Secrets.',
        });
        return;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error:
            'AI analysis rate limit reached. Please wait a moment before submitting another request.',
        });
        return;
      }

      res.status(500).json({
        error: `Analysis failed: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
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
    console.log(`GGLRR server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start GGLRR server:', err);
  process.exit(1);
});
