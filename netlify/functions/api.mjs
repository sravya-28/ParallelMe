import {
  createGeminiService,
  GEMINI_MODEL,
  FALLBACK_MODELS,
  getConfiguredGeminiApiKey,
} from '../../server/geminiService.js';

const geminiService = createGeminiService();

export default async (req) => {
  const { pathname } = new URL(req.url);

  if (pathname === '/api/ai/status' && req.method === 'GET') {
    const configured = Boolean(getConfiguredGeminiApiKey());
    return Response.json({
      configured,
      model: GEMINI_MODEL,
      fallbackModels: FALLBACK_MODELS,
      api: 'interactions',
      sdk: '@google/genai',
    });
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405 });
  }

  let body = {};
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  try {
    if (pathname === '/api/ai/analyze') {
      const result = await geminiService.analyzeDecision(body?.decision);
      return Response.json(result);
    }

    if (pathname === '/api/ai/scenarios') {
      const result = await geminiService.generateScenarios(
        body?.decision,
        body?.clarifications || [],
        body?.previousInteractionId || null,
        body?.preferredModel || null
      );
      return Response.json(result);
    }

    if (pathname === '/api/ai/scenarios/regenerate') {
      const result = await geminiService.regenerateScenario(
        body?.decision,
        body?.clarifications || [],
        body?.existingScenarios || [],
        body?.rejectedTitle || '',
        body?.previousInteractionId || null,
        body?.preferredModel || null
      );
      return Response.json(result);
    }

    if (pathname === '/api/ai/assistant') {
      const result = await geminiService.askAssistant({
        decision: body?.decision || null,
        scenarios: body?.scenarios || [],
        question: body?.question,
        previousInteractionId: body?.previousInteractionId || null,
        preferredModel: body?.preferredModel || null,
      });
      return Response.json(result);
    }

    return Response.json({ error: 'Not found.' }, { status: 404 });
  } catch (err) {
    const status = err?.statusCode || 500;
    return Response.json(
      { error: err?.message || 'AI service request failed.' },
      { status }
    );
  }
};

export const config = {
  path: '/api/ai/*',
};
