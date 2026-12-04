import { createGeminiService } from '../../../server/geminiService.js';
import { withJsonPost } from '../../../server/vercelHandler.js';

const geminiService = createGeminiService();

export const POST = withJsonPost('api/ai/scenarios/regenerate', (body) =>
  geminiService.regenerateScenario(
    body?.decision,
    body?.clarifications || [],
    body?.existingScenarios || [],
    body?.rejectedTitle || '',
    body?.previousInteractionId || null,
    body?.preferredModel || null
  )
);
