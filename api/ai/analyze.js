import { createGeminiService } from '../../server/geminiService.js';
import { withJsonPost } from '../../server/vercelHandler.js';

const geminiService = createGeminiService();

export const POST = withJsonPost('api/ai/analyze', (body) =>
  geminiService.analyzeDecision(body?.decision)
);
