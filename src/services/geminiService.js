/**
 * ParallelMe Frontend AI Client
 *
 * Delegates all Gemini AI operations to the secure backend Express endpoints
 * (/api/ai/*), which invoke the Gemini 3.x Interactions API using @google/genai.
 */

async function postJson(path, payload) {
  let response;
  try {
    response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Unable to reach the ParallelMe AI backend server. Ensure the backend server is running.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON error response
  }

  if (!response.ok) {
    throw new Error(
      data?.error || `AI service request failed with status ${response.status}.`
    );
  }

  return data;
}

export async function fetchAiStatus() {
  try {
    const response = await fetch('/api/ai/status');
    if (!response.ok) {
      return { configured: false, model: 'gemini-3.8-flash', reachable: false };
    }
    const data = await response.json();
    return { ...data, reachable: true };
  } catch {
    return { configured: false, model: 'gemini-3.8-flash', reachable: false };
  }
}

export async function analyzeDecisionWithGemini(decision) {
  return postJson('/api/ai/analyze', { decision });
}

export async function generateScenariosWithGemini(
  decision,
  clarificationQA = [],
  previousInteractionId = null,
  preferredModel = null
) {
  return postJson('/api/ai/scenarios', {
    decision,
    clarifications: clarificationQA,
    previousInteractionId,
    preferredModel,
  });
}

export async function regenerateSingleScenarioWithGemini(
  decision,
  clarificationQA = [],
  existingScenarios = [],
  rejectedTitle = '',
  previousInteractionId = null,
  preferredModel = null
) {
  return postJson('/api/ai/scenarios/regenerate', {
    decision,
    clarifications: clarificationQA,
    existingScenarios,
    rejectedTitle,
    previousInteractionId,
    preferredModel,
  });
}

export async function askAssistantWithGemini({
  decision = null,
  scenarios = [],
  question,
  previousInteractionId = null,
  preferredModel = null,
}) {
  return postJson('/api/ai/assistant', {
    decision,
    scenarios,
    question,
    previousInteractionId,
    preferredModel,
  });
}
