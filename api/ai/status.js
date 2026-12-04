import {
  GEMINI_MODEL,
  FALLBACK_MODELS,
  getConfiguredGeminiApiKey,
} from '../../server/geminiService.js';

export async function GET() {
  const configured = Boolean(getConfiguredGeminiApiKey());
  return Response.json({
    configured,
    model: GEMINI_MODEL,
    fallbackModels: FALLBACK_MODELS,
    api: 'interactions',
    sdk: '@google/genai',
  });
}
