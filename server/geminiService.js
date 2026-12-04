import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-3.8-flash';
export const FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
];

const VALID_LEVELS = ['Low', 'Medium', 'High', 'Very High'];
const MODEL_ATTEMPT_TIMEOUT_MS = 12000;

function normalizeLevel(value) {
  if (VALID_LEVELS.includes(value)) return value;
  const lowered = String(value || '').toLowerCase();
  if (lowered.includes('very')) return 'Very High';
  if (lowered.includes('high')) return 'High';
  if (lowered.includes('med')) return 'Medium';
  if (lowered.includes('low')) return 'Low';
  return 'Medium';
}

function normalizeStringList(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map((item) => String(item || '').trim()).filter(Boolean);
}

function normalizeScenarioPayload(item) {
  const advantages = normalizeStringList(item.advantages || item.upsides);
  const disadvantages = normalizeStringList(item.disadvantages || item.considerations);
  return {
    title: String(item.title || '').trim(),
    investment: normalizeLevel(item.investment),
    timeHorizon: String(item.timeHorizon || '').trim() || 'Medium-term',
    risk: normalizeLevel(item.risk),
    growthPotential: normalizeLevel(item.growthPotential),
    summary: String(item.summary || '').trim(),
    reasoning: String(item.reasoning || '').trim(),
    assumptions: normalizeStringList(item.assumptions),
    advantages,
    disadvantages,
    challenges: normalizeStringList(item.challenges),
    upsides: advantages,
    considerations: disadvantages,
    source: 'ai',
  };
}

const SCENARIO_ITEM_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    investment: {
      type: 'string',
      enum: ['Low', 'Medium', 'High', 'Very High'],
    },
    timeHorizon: { type: 'string' },
    risk: {
      type: 'string',
      enum: ['Low', 'Medium', 'High', 'Very High'],
    },
    growthPotential: {
      type: 'string',
      enum: ['Low', 'Medium', 'High', 'Very High'],
    },
    summary: { type: 'string' },
    reasoning: { type: 'string' },
    assumptions: {
      type: 'array',
      items: { type: 'string' },
    },
    advantages: {
      type: 'array',
      items: { type: 'string' },
    },
    disadvantages: {
      type: 'array',
      items: { type: 'string' },
    },
    challenges: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'title',
    'investment',
    'timeHorizon',
    'risk',
    'growthPotential',
    'summary',
    'reasoning',
    'assumptions',
    'advantages',
    'disadvantages',
    'challenges',
  ],
};

function formatDecisionContextBlock(decision, clarificationQA = []) {
  const lines = [
    `Decision Question: ${decision.title}`,
    `Category: ${decision.category || 'Not specified'}`,
    `Target Time Horizon: ${decision.timeHorizon || 'Not specified'}`,
    `Personal Context & Constraints: ${decision.context || 'Not provided'}`,
  ];

  const answered = (clarificationQA || []).filter((q) => q.answer && q.answer.trim());
  if (answered.length > 0) {
    lines.push('', 'User Clarification Answers:');
    answered.forEach((item, idx) => {
      lines.push(`${idx + 1}. Q: ${item.question}`);
      lines.push(`   A: ${item.answer.trim()}`);
    });
  }

  return lines.join('\n');
}

function extractInteractionText(interaction) {
  if (typeof interaction?.output_text === 'string' && interaction.output_text.trim()) {
    return interaction.output_text;
  }
  if (Array.isArray(interaction?.outputs)) {
    const textParts = interaction.outputs
      .filter((o) => o?.type === 'text' && typeof o.text === 'string')
      .map((o) => o.text);
    if (textParts.length > 0) {
      return textParts.join('');
    }
  }
  return '';
}

function formatGeminiError(err) {
  const raw = err?.message || 'Gemini API request failed.';
  if (raw.includes('API key') || err?.status === 401 || err?.status === 403) {
    return 'Gemini API authentication failed. Verify GEMINI_API_KEY on the backend server.';
  }
  if (
    err?.status === 429 ||
    raw.toLowerCase().includes('quota') ||
    /\brate\s*limit\b/i.test(raw)
  ) {
    return `Gemini API rate limit or quota exceeded: ${raw}`;
  }
  if (err?.status === 503 || raw.includes('503') || raw.toLowerCase().includes('high demand')) {
    return 'All Gemini 3.x Flash models are temporarily experiencing high demand. Please retry shortly.';
  }
  if (raw.includes('fetch failed') || raw.includes('Unable to make request') || err?.name === 'APIConnectionTimeoutError') {
    return 'Unable to reach Google Gemini API due to a transient network or timeout error. Please try again.';
  }
  return raw;
}

function isRetryableModelError(err) {
  const msg = String(err?.message || '').toLowerCase();
  return (
    err?.status === 503 ||
    err?.status === 404 ||
    err?.name === 'APIConnectionTimeoutError' ||
    msg.includes('high demand') ||
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    msg.includes('fetch failed') ||
    msg.includes('not found')
  );
}

export function getConfiguredGeminiApiKey() {
  const netlifyEnvKey =
    typeof globalThis.Netlify?.env?.get === 'function'
      ? globalThis.Netlify.env.get('GEMINI_API_KEY')
      : '';
  return String(netlifyEnvKey || process.env.GEMINI_API_KEY || '').trim();
}

export function createGeminiService(clientFactory = null, modelList = FALLBACK_MODELS) {
  function getClient() {
    if (typeof clientFactory === 'function') {
      return clientFactory();
    }
    const apiKey = getConfiguredGeminiApiKey();
    if (!apiKey) {
      const error = new Error(
        'GEMINI_API_KEY is not configured on the backend server. Add GEMINI_API_KEY to your .env file.'
      );
      error.statusCode = 503;
      throw error;
    }
    return new GoogleGenAI({ apiKey });
  }

  function buildCandidateOrder(preferredModel) {
    if (!preferredModel || !modelList.includes(preferredModel)) {
      return [...modelList];
    }
    return [preferredModel, ...modelList.filter((m) => m !== preferredModel)];
  }

  async function executeInteractionWithFailover(baseParams, preferredModel = null) {
    const ai = getClient();
    const candidates = buildCandidateOrder(preferredModel);
    let lastError = null;

    for (let i = 0; i < candidates.length; i += 1) {
      const model = candidates[i];
      const params = { ...baseParams, model };

      // Only pass previous_interaction_id if staying on the same model that issued it
      if (params.previous_interaction_id && preferredModel && model !== preferredModel) {
        delete params.previous_interaction_id;
      }

      try {
        const interaction = await ai.interactions.create(params, {
          maxRetries: 0,
          timeout: MODEL_ATTEMPT_TIMEOUT_MS,
        });
        return { interaction, modelUsed: model };
      } catch (err) {
        lastError = err;

        // If a cross-model previous_interaction_id was rejected, retry same model without it
        if (params.previous_interaction_id && err?.status === 400) {
          try {
            const retryParams = { ...params };
            delete retryParams.previous_interaction_id;
            const interaction = await ai.interactions.create(retryParams, {
              maxRetries: 0,
              timeout: MODEL_ATTEMPT_TIMEOUT_MS,
            });
            return { interaction, modelUsed: model };
          } catch (innerErr) {
            lastError = innerErr;
          }
        }

        if (!isRetryableModelError(lastError) || i === candidates.length - 1) {
          break;
        }
      }
    }

    const wrapped = new Error(formatGeminiError(lastError));
    wrapped.statusCode = lastError?.status && lastError.status >= 400 ? lastError.status : 502;
    throw wrapped;
  }

  async function runStructuredInteraction({
    systemInstruction,
    input,
    schema,
    previousInteractionId = null,
    preferredModel = null,
    temperature = 0.65,
  }) {
    const baseParams = {
      system_instruction: systemInstruction,
      input,
      generation_config: {
        temperature,
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    };

    if (previousInteractionId) {
      baseParams.previous_interaction_id = previousInteractionId;
    }

    const { interaction, modelUsed } = await executeInteractionWithFailover(
      baseParams,
      preferredModel
    );

    const rawText = extractInteractionText(interaction);
    if (!rawText) {
      const error = new Error('Gemini Interactions API returned an empty response.');
      error.statusCode = 502;
      throw error;
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const error = new Error('Unable to parse structured JSON from Gemini Interactions API.');
      error.statusCode = 502;
      throw error;
    }

    return {
      interactionId: interaction.id || null,
      modelUsed,
      data: parsed,
    };
  }

  async function analyzeDecision(decision) {
    if (!decision?.title?.trim()) {
      const error = new Error('Decision title is required for analysis.');
      error.statusCode = 400;
      throw error;
    }

    const schema = {
      type: 'object',
      properties: {
        needsClarification: { type: 'boolean' },
        analysisSummary: { type: 'string' },
        clarificationQuestions: {
          type: 'array',
          maxItems: 4,
          items: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              reason: { type: 'string' },
            },
            required: ['question', 'reason'],
          },
        },
      },
      required: ['needsClarification', 'analysisSummary', 'clarificationQuestions'],
    };

    const input = [
      'Analyze the user decision below and determine whether key personal context is missing',
      '(such as budget/runway, risk tolerance, location/family constraints, timeline urgency, or primary goal).',
      '',
      formatDecisionContextBlock(decision),
      '',
      'Instructions:',
      '- Provide `analysisSummary`: 1–2 clear sentences summarizing what is at stake.',
      '- Set `needsClarification` to true if asking 2–3 focused questions will meaningfully tailor the scenarios.',
      '- Set `needsClarification` to false ONLY if rich constraints, budget, timeline, and priorities were already provided.',
      '- When `needsClarification` is true, return 2–3 concise, practical `clarificationQuestions`.',
      '- When `needsClarification` is false, return an empty `clarificationQuestions` array.',
    ].join('\n');

    const { interactionId, modelUsed, data } = await runStructuredInteraction({
      systemInstruction:
        'You are an empathetic, analytical decision-intelligence advisor in ParallelMe. Help users who may feel unsure clarify what matters before exploring options.',
      input,
      schema,
      temperature: 0.4,
    });

    const questions = Array.isArray(data.clarificationQuestions)
      ? data.clarificationQuestions
          .map((q, idx) => ({
            id: `cq_${idx + 1}`,
            question: String(q.question || '').trim(),
            reason: String(q.reason || '').trim(),
            answer: '',
          }))
          .filter((q) => q.question)
      : [];

    return {
      interactionId,
      modelUsed,
      needsClarification: Boolean(data.needsClarification) && questions.length > 0,
      analysisSummary: String(data.analysisSummary || '').trim(),
      clarificationQuestions: questions,
    };
  }

  async function generateScenarios(
    decision,
    clarificationQA = [],
    previousInteractionId = null,
    preferredModel = null
  ) {
    if (!decision?.title?.trim()) {
      const error = new Error('Decision title is required to generate scenarios.');
      error.statusCode = 400;
      throw error;
    }

    const schema = {
      type: 'object',
      properties: {
        scenarios: {
          type: 'array',
          minItems: 3,
          maxItems: 4,
          items: SCENARIO_ITEM_SCHEMA,
        },
      },
      required: ['scenarios'],
    };

    const input = [
      'Based strictly on the user decision and context below, generate 3 to 4 distinct, meaningful alternative scenarios (including hybrid or staged options where helpful).',
      '',
      formatDecisionContextBlock(decision, clarificationQA),
      '',
      'For EACH scenario, provide:',
      '- title: clear, distinct path name',
      '- investment: "Low", "Medium", "High", or "Very High"',
      '- timeHorizon: realistic timeframe string',
      '- risk: "Low", "Medium", "High", or "Very High"',
      '- growthPotential: "Low", "Medium", "High", or "Very High"',
      '- summary: 2 concise sentences describing how this path unfolds',
      '- reasoning: why this path fits the user situation and trade-offs',
      '- assumptions: 2–3 key assumptions that must hold true',
      '- advantages: 2–3 concrete advantages',
      '- disadvantages: 2–3 concrete disadvantages or opportunity costs',
      '- challenges: 2–3 realistic obstacles or challenges',
    ].join('\n');

    const { interactionId, modelUsed, data } = await runStructuredInteraction({
      systemInstruction:
        'You are an expert decision-intelligence strategist for ParallelMe. Produce non-overlapping, realistic, actionable scenarios tailored to the user context.',
      input,
      schema,
      previousInteractionId,
      preferredModel,
      temperature: 0.7,
    });

    const list = Array.isArray(data?.scenarios) ? data.scenarios : [];
    const normalized = list
      .slice(0, 4)
      .map(normalizeScenarioPayload)
      .filter((s) => s.title);

    if (normalized.length < 3) {
      const error = new Error('Gemini Interactions API returned fewer than 3 valid scenarios.');
      error.statusCode = 502;
      throw error;
    }

    return {
      interactionId,
      modelUsed,
      scenarios: normalized,
    };
  }

  async function regenerateScenario(
    decision,
    clarificationQA = [],
    existingScenarios = [],
    rejectedTitle = '',
    previousInteractionId = null,
    preferredModel = null
  ) {
    if (!decision?.title?.trim()) {
      const error = new Error('Decision title is required.');
      error.statusCode = 400;
      throw error;
    }

    const avoidTitles = [
      ...existingScenarios.map((s) => s?.title).filter(Boolean),
      rejectedTitle,
    ].filter(Boolean);

    const schema = {
      type: 'object',
      properties: {
        scenario: SCENARIO_ITEM_SCHEMA,
      },
      required: ['scenario'],
    };

    const input = [
      'Generate ONE fresh, distinct alternative scenario for the decision below.',
      avoidTitles.length > 0
        ? `It MUST be meaningfully different from these existing/rejected options: ${avoidTitles.join(' | ')}.`
        : '',
      '',
      formatDecisionContextBlock(decision, clarificationQA),
    ]
      .filter(Boolean)
      .join('\n');

    const { interactionId, modelUsed, data } = await runStructuredInteraction({
      systemInstruction:
        'You are an expert decision-intelligence strategist for ParallelMe. Propose a distinct, high-value alternative path.',
      input,
      schema,
      previousInteractionId,
      preferredModel,
      temperature: 0.8,
    });

    const normalized = data?.scenario ? normalizeScenarioPayload(data.scenario) : null;
    if (!normalized?.title) {
      const error = new Error('Gemini Interactions API did not return a valid replacement scenario.');
      error.statusCode = 502;
      throw error;
    }

    return {
      interactionId,
      modelUsed,
      scenario: normalized,
    };
  }

  async function askAssistant({
    decision,
    scenarios = [],
    question,
    previousInteractionId = null,
    preferredModel = null,
  }) {
    if (!question?.trim()) {
      const error = new Error('Question is required.');
      error.statusCode = 400;
      throw error;
    }

    const contextLines = [];
    if (decision?.title) {
      contextLines.push(formatDecisionContextBlock(decision, decision.clarifications || []));
    }
    if (Array.isArray(scenarios) && scenarios.length > 0) {
      contextLines.push('', 'User Scenarios:');
      scenarios.forEach((scn, idx) => {
        contextLines.push(
          `${idx + 1}. ${scn.title} (Investment: ${scn.investment || 'N/A'}, Horizon: ${
            scn.timeHorizon || 'N/A'
          }, Risk: ${scn.risk || 'N/A'}, Growth: ${scn.growthPotential || 'N/A'})`
        );
        if (scn.summary) contextLines.push(`   Summary: ${scn.summary}`);
      });
    }

    const input = [
      contextLines.length > 0 ? contextLines.join('\n') : '',
      '',
      `User Question: ${question.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    const baseParams = {
      system_instruction:
        'You are the ParallelMe AI Decision Assistant. Give concise, practical, balanced guidance grounded strictly in the user decision and scenarios provided.',
      input,
      generation_config: {
        temperature: 0.6,
        thinking_level: 'low',
      },
    };
    if (previousInteractionId) {
      baseParams.previous_interaction_id = previousInteractionId;
    }

    const { interaction, modelUsed } = await executeInteractionWithFailover(
      baseParams,
      preferredModel
    );

    const answer = extractInteractionText(interaction).trim();
    if (!answer) {
      const error = new Error('Gemini Interactions API returned an empty response.');
      error.statusCode = 502;
      throw error;
    }

    return {
      interactionId: interaction.id || null,
      modelUsed,
      answer,
    };
  }

  return {
    analyzeDecision,
    generateScenarios,
    regenerateScenario,
    askAssistant,
  };
}
