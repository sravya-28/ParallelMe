import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createGeminiService, GEMINI_MODEL } from './geminiService.js';
import { createApp } from './index.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`,
      });
    });
  });
}

test('rejects missing GEMINI_API_KEY without returning sample/hardcoded scenarios', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const svc = createGeminiService();
    await assert.rejects(
      () => svc.analyzeDecision({ title: 'Should I relocate for a new role?' }),
      (err) => err.statusCode === 503 && err.message.includes('GEMINI_API_KEY')
    );
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});

test('validates empty decision title with 400 error', async () => {
  const svc = createGeminiService(() => ({
    interactions: {
      create: async () => {
        throw new Error('Should not be called');
      },
    },
  }));

  await assert.rejects(
    () => svc.analyzeDecision({ title: '   ' }),
    (err) => err.statusCode === 400
  );
});

test('uses gemini-3.8-flash Interactions API for clarification and follow-up scenario generation', async () => {
  const recordedCalls = [];

  const mockAiClient = {
    interactions: {
      create: async (params) => {
        recordedCalls.push(params);
        if (recordedCalls.length === 1) {
          return {
            id: 'int_analyze_1',
            output_text: JSON.stringify({
              needsClarification: true,
              analysisSummary: 'Decision hinges on runway and timeline.',
              clarificationQuestions: [
                { question: 'What is your monthly financial runway?', reason: 'Determines risk capacity.' },
                { question: 'Can you relocate within 6 months?', reason: 'Filters location-bound options.' },
              ],
            }),
          };
        }
        if (recordedCalls.length === 2) {
          return {
            id: 'int_scenarios_2',
            output_text: JSON.stringify({
              scenarios: [
                {
                  title: 'Remote Transition First',
                  investment: 'Low',
                  timeHorizon: '3–6 Months',
                  risk: 'Low',
                  growthPotential: 'Medium',
                  summary: 'Secure a remote role before moving.',
                  reasoning: 'Preserves runway while testing market demand.',
                  assumptions: ['Remote roles exist in target domain'],
                  advantages: ['Low upfront cost'],
                  disadvantages: ['Fewer local network ties'],
                  challenges: ['Competitive remote hiring'],
                },
                {
                  title: 'Direct Relocation With Offer',
                  investment: 'Medium',
                  timeHorizon: '6–12 Months',
                  risk: 'Medium',
                  growthPotential: 'High',
                  summary: 'Relocate only after signing an employment contract.',
                  reasoning: 'Balances relocation cost with guaranteed income.',
                  assumptions: ['Employer offers relocation stipend'],
                  advantages: ['Immediate income on arrival'],
                  disadvantages: ['Higher moving expenses'],
                  challenges: ['Interview timeline coordination'],
                },
                {
                  title: 'Short Trial Sabbatical',
                  investment: 'Medium',
                  timeHorizon: '2–3 Months',
                  risk: 'High',
                  growthPotential: 'High',
                  summary: 'Spend two months testing the target city.',
                  reasoning: 'Validates lifestyle fit before long-term commitment.',
                  assumptions: ['Two months of savings available'],
                  advantages: ['High clarity on city fit'],
                  disadvantages: ['Temporary housing costs'],
                  challenges: ['Short window to build traction'],
                },
              ],
            }),
          };
        }
        return {
          id: 'int_regen_3',
          output_text: JSON.stringify({
            scenario: {
              title: 'Hybrid Consulting Bridge',
              investment: 'Low',
              timeHorizon: '4–8 Months',
              risk: 'Medium',
              growthPotential: 'High',
              summary: 'Consult part-time while interviewing in target market.',
              reasoning: 'Generates cash flow while building regional clients.',
              assumptions: ['Existing network supports consulting'],
              advantages: ['Sustains income'],
              disadvantages: ['Split focus'],
              challenges: ['Client acquisition'],
            },
          }),
        };
      },
    },
  };

  const svc = createGeminiService(() => mockAiClient);
  const decision = {
    title: 'Should I relocate for a product role?',
    category: 'Career',
    timeHorizon: '6 months',
    context: 'Have moderate savings and prefer steady growth.',
  };

  const analysis = await svc.analyzeDecision(decision);
  assert.equal(recordedCalls[0].model, 'gemini-3.8-flash');
  assert.equal(analysis.interactionId, 'int_analyze_1');
  assert.equal(analysis.needsClarification, true);
  assert.equal(analysis.clarificationQuestions.length, 2);

  const answers = [
    { question: analysis.clarificationQuestions[0].question, answer: '6 months savings' },
    { question: analysis.clarificationQuestions[1].question, answer: 'Yes, flexible' },
  ];
  const generated = await svc.generateScenarios(decision, answers, analysis.interactionId);
  assert.equal(recordedCalls[1].model, GEMINI_MODEL);
  assert.equal(recordedCalls[1].previous_interaction_id, 'int_analyze_1');
  assert.ok(recordedCalls[1].input.includes('6 months savings'));
  assert.equal(generated.scenarios.length, 3);

  const regen = await svc.regenerateScenario(
    decision,
    answers,
    generated.scenarios.slice(0, 2),
    generated.scenarios[2].title,
    generated.interactionId
  );
  assert.equal(recordedCalls[2].model, 'gemini-3.8-flash');
  assert.equal(recordedCalls[2].previous_interaction_id, 'int_scenarios_2');
  assert.equal(regen.scenario.title, 'Hybrid Consulting Bridge');
});

test('Express endpoints return clean status, validation, missing-key, and mocked AI responses', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  const unconfiguredApp = createApp(createGeminiService());
  const { server: s1, baseUrl: url1 } = await startTestServer(unconfiguredApp);
  try {
    const statusRes = await fetch(`${url1}/api/ai/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = await statusRes.json();
    assert.equal(statusJson.configured, false);
    assert.equal(statusJson.model, 'gemini-3.8-flash');
    assert.equal(statusJson.api, 'interactions');

    const analyzeMissingKey = await fetch(`${url1}/api/ai/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision: { title: 'Test decision' } }),
    });
    assert.equal(analyzeMissingKey.status, 503);
    const errJson = await analyzeMissingKey.json();
    assert.match(errJson.error, /GEMINI_API_KEY/);
  } finally {
    s1.close();
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }

  // Test upstream rate limit error translation (429)
  const failingSvc = createGeminiService(() => ({
    interactions: {
      create: async () => {
        const err = new Error('quota exceeded');
        err.status = 429;
        throw err;
      },
    },
  }));
  const failingApp = createApp(failingSvc);
  const { server: s2, baseUrl: url2 } = await startTestServer(failingApp);
  try {
    const res = await fetch(`${url2}/api/ai/scenarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision: { title: 'Test decision' } }),
    });
    assert.equal(res.status, 429);
    const body = await res.json();
    assert.match(body.error, /rate limit or quota/i);
  } finally {
    s2.close();
  }
});

test('fails over from 503 high-demand model to healthy Gemini 3.x model', async () => {
  const attempted = [];
  const svc = createGeminiService(() => ({
    interactions: {
      create: async (params) => {
        attempted.push(params.model);
        if (params.model === 'gemini-3.8-flash' || params.model === 'gemini-3.7-flash') {
          const err = new Error('503 experiencing high demand');
          err.status = 503;
          throw err;
        }
        return {
          id: 'int_fallback_ok',
          output_text: JSON.stringify({
            needsClarification: false,
            analysisSummary: 'Clear context.',
            clarificationQuestions: [],
          }),
        };
      },
    },
  }));

  const res = await svc.analyzeDecision({ title: 'Should I switch teams?' });
  assert.deepEqual(attempted, ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.5-flash-lite']);
  assert.equal(res.modelUsed, 'gemini-3.5-flash-lite');
  assert.equal(res.interactionId, 'int_fallback_ok');
});
