import 'dotenv/config';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import express from 'express';
import {
  createGeminiService,
  GEMINI_MODEL,
  FALLBACK_MODELS,
  getConfiguredGeminiApiKey,
} from './geminiService.js';

export function createApp(geminiService = createGeminiService()) {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/ai/status', (_req, res) => {
    const configured = Boolean(getConfiguredGeminiApiKey());
    res.json({
      configured,
      model: GEMINI_MODEL,
      fallbackModels: FALLBACK_MODELS,
      api: 'interactions',
      sdk: '@google/genai',
    });
  });

  app.post('/api/ai/analyze', async (req, res) => {
    try {
      const { decision } = req.body || {};
      const result = await geminiService.analyzeDecision(decision);
      res.json(result);
    } catch (err) {
      const status = err?.statusCode || 500;
      res.status(status).json({ error: err.message || 'Decision analysis failed.' });
    }
  });

  app.post('/api/ai/scenarios', async (req, res) => {
    try {
      const {
        decision,
        clarifications = [],
        previousInteractionId = null,
        preferredModel = null,
      } = req.body || {};
      const result = await geminiService.generateScenarios(
        decision,
        clarifications,
        previousInteractionId,
        preferredModel
      );
      res.json(result);
    } catch (err) {
      const status = err?.statusCode || 500;
      res.status(status).json({ error: err.message || 'Scenario generation failed.' });
    }
  });

  app.post('/api/ai/scenarios/regenerate', async (req, res) => {
    try {
      const {
        decision,
        clarifications = [],
        existingScenarios = [],
        rejectedTitle = '',
        previousInteractionId = null,
        preferredModel = null,
      } = req.body || {};
      const result = await geminiService.regenerateScenario(
        decision,
        clarifications,
        existingScenarios,
        rejectedTitle,
        previousInteractionId,
        preferredModel
      );
      res.json(result);
    } catch (err) {
      const status = err?.statusCode || 500;
      res.status(status).json({ error: err.message || 'Scenario regeneration failed.' });
    }
  });

  app.post('/api/ai/assistant', async (req, res) => {
    try {
      const {
        decision = null,
        scenarios = [],
        question,
        previousInteractionId = null,
        preferredModel = null,
      } = req.body || {};
      const result = await geminiService.askAssistant({
        decision,
        scenarios,
        question,
        previousInteractionId,
        preferredModel,
      });
      res.json(result);
    } catch (err) {
      const status = err?.statusCode || 500;
      res.status(status).json({ error: err.message || 'Assistant request failed.' });
    }
  });

  return app;
}

const isMainModule =
  Boolean(process.argv[1]) &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isMainModule) {
  const port = Number(process.env.PORT) || 3001;
  const app = createApp();
  app.listen(port, () => {
    console.log(
      `ParallelMe AI backend listening on http://localhost:${port} (primary: ${GEMINI_MODEL}, failover: ${FALLBACK_MODELS.join(' -> ')})`
    );
  });
}
