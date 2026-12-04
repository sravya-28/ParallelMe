import { createGeminiService } from '../../server/geminiService.js';
import { withJsonPost } from '../../server/vercelHandler.js';

const geminiService = createGeminiService();

export const POST = withJsonPost('api/ai/scenarios', (body) =>
  geminiService.generateScenarios(
    body?.decision,
    body?.clarifications || [],
    body?.previousInteractionId || null,
    body?.preferredModel || null
  )
);
