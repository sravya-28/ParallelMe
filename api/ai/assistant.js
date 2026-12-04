import { createGeminiService } from '../../server/geminiService.js';
import { withJsonPost } from '../../server/vercelHandler.js';

const geminiService = createGeminiService();

export const POST = withJsonPost('api/ai/assistant', (body) =>
  geminiService.askAssistant({
    decision: body?.decision || null,
    scenarios: body?.scenarios || [],
    question: body?.question,
    previousInteractionId: body?.previousInteractionId || null,
    preferredModel: body?.preferredModel || null,
  })
);
