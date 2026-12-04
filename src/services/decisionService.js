import { getCurrentUser } from './authService';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

/**
 * User-scoped Decision, Scenario, Goal, and History Persistence Service.
 *
 * Strictly returns ONLY records created by the currently authenticated user.
 * Zero sample, demo, or pre-populated data is ever injected.
 * Schema mirrors future Supabase Postgres tables:
 * - decisions
 * - scenarios
 * - goals
 * - activity_logs
 * - user_settings
 */

const STORAGE_PREFIX = 'parallelme_user_data_v1';

const makeId = (prefix) =>
  crypto.randomUUID ? `${prefix}_${crypto.randomUUID()}` : `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

function getUserStorageKey(userId) {
  return `${STORAGE_PREFIX}_${userId}`;
}

function createEmptyStore() {
  return {
    decisions: [],
    scenarios: [],
    goals: [],
    activity: [],
    settings: {
      defaultTimeHorizon: '',
      emailDigest: false,
      compactCards: false,
    },
  };
}

function readStore() {
  const user = getCurrentUser();
  if (!user?.id) return createEmptyStore();

  try {
    const raw = window.localStorage.getItem(getUserStorageKey(user.id));
    if (!raw) return createEmptyStore();
    const parsed = JSON.parse(raw);
    return {
      ...createEmptyStore(),
      ...parsed,
      settings: {
        ...createEmptyStore().settings,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return createEmptyStore();
  }
}

function writeStore(store) {
  const user = getCurrentUser();
  if (!user?.id) return;
  window.localStorage.setItem(getUserStorageKey(user.id), JSON.stringify(store));
}

function appendActivity(store, { type, title, entityId = null }) {
  const entry = {
    id: makeId('act'),
    type,
    title,
    entityId,
    createdAt: new Date().toISOString(),
  };
  return [entry, ...store.activity];
}

// --- Decisions ---

export function getUserDecisions() {
  return readStore().decisions;
}

export function getDecisionById(decisionId) {
  return readStore().decisions.find((d) => d.id === decisionId) || null;
}

export function createDecision({ title, category, context, timeHorizon, initialScenarios = [] }) {
  const user = getCurrentUser();
  if (!user?.id) throw new Error('Authentication required.');
  if (!title?.trim()) throw new Error('Decision title is required.');

  const store = readStore();
  const now = new Date().toISOString();
  const decisionId = makeId('dec');

  const newDecision = {
    id: decisionId,
    userId: user.id,
    title: title.trim(),
    category: category?.trim() || '',
    context: context?.trim() || '',
    timeHorizon: timeHorizon?.trim() || '',
    status: 'Active',
    createdAt: now,
    updatedAt: now,
  };

  const createdScenarios = initialScenarios
    .filter((s) => s.title && s.title.trim())
    .map((s) => ({
      id: makeId('scn'),
      userId: user.id,
      decisionId,
      title: s.title.trim(),
      investment: s.investment || '',
      timeHorizon: s.timeHorizon?.trim() || '',
      risk: s.risk || '',
      growthPotential: s.growthPotential || '',
      summary: s.summary?.trim() || '',
      upsides: s.upsides || [],
      considerations: s.considerations || [],
      milestones: [],
      saved: false,
      createdAt: now,
    }));

  let nextActivity = appendActivity(store, {
    type: 'decision_created',
    title: `Created decision: ${newDecision.title}`,
    entityId: decisionId,
  });

  if (createdScenarios.length > 0) {
    nextActivity = [
      {
        id: makeId('act'),
        type: 'scenarios_added',
        title: `Added ${createdScenarios.length} scenario${createdScenarios.length > 1 ? 's' : ''} to ${newDecision.title}`,
        entityId: decisionId,
        createdAt: now,
      },
      ...nextActivity,
    ];
  }

  writeStore({
    ...store,
    decisions: [newDecision, ...store.decisions],
    scenarios: [...createdScenarios, ...store.scenarios],
    activity: nextActivity,
  });

  return { decision: newDecision, scenarios: createdScenarios };
}

function toSupabaseScenarioRow(scn) {
  return {
    id: scn.id,
    user_id: scn.userId,
    decision_id: scn.decisionId,
    title: scn.title,
    investment: scn.investment || '',
    time_horizon: scn.timeHorizon || '',
    risk: scn.risk || '',
    growth_potential: scn.growthPotential || '',
    summary: scn.summary || '',
    reasoning: scn.reasoning || '',
    assumptions: scn.assumptions || [],
    advantages: scn.advantages || scn.upsides || [],
    disadvantages: scn.disadvantages || scn.considerations || [],
    challenges: scn.challenges || [],
    upsides: scn.upsides || scn.advantages || [],
    considerations: scn.considerations || scn.disadvantages || [],
    milestones: scn.milestones || [],
    saved: Boolean(scn.saved),
    source: scn.source || 'manual',
    created_at: scn.createdAt,
  };
}

/**
 * Saves clarification Q&A context onto an existing decision record.
 */
export async function updateDecisionClarifications(decisionId, clarifications = []) {
  const store = readStore();
  const nextDecisions = store.decisions.map((d) =>
    d.id === decisionId
      ? { ...d, clarifications, updatedAt: new Date().toISOString() }
      : d
  );

  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase
      .from('decisions')
      .update({ clarifications, updated_at: new Date().toISOString() })
      .eq('id', decisionId);
    if (error) {
      throw new Error(`Failed to save clarifications to Supabase: ${error.message}`);
    }
  }

  writeStore({
    ...store,
    decisions: nextDecisions,
  });
}

/**
 * Saves a decision (and any optional scenarios) to user storage and
 * syncs to Supabase when configured.
 */
export async function saveDecisionRecord(payload) {
  const result = createDecision(payload);

  if (supabase && isSupabaseConfigured()) {
    const { decision, scenarios } = result;
    const { error: decErr } = await supabase.from('decisions').insert({
      id: decision.id,
      user_id: decision.userId,
      title: decision.title,
      category: decision.category,
      context: decision.context,
      time_horizon: decision.timeHorizon,
      clarifications: decision.clarifications || [],
      status: decision.status,
      created_at: decision.createdAt,
      updated_at: decision.updatedAt,
    });
    if (decErr) {
      throw new Error(`Supabase decision save failed: ${decErr.message}`);
    }

    if (scenarios.length > 0) {
      const { error: scnErr } = await supabase
        .from('scenarios')
        .insert(scenarios.map(toSupabaseScenarioRow));
      if (scnErr) {
        throw new Error(`Supabase scenario save failed: ${scnErr.message}`);
      }
    }
  }

  return {
    ...result,
    persistedToSupabase: Boolean(supabase && isSupabaseConfigured()),
  };
}

/**
 * Persists AI-generated scenarios for an existing decision to user storage
 * and Supabase (when configured).
 */
export async function saveGeneratedScenarios({ decisionId, scenarios }) {
  const user = getCurrentUser();
  if (!user?.id) throw new Error('Authentication required.');
  if (!decisionId) throw new Error('Decision ID is required.');
  if (!Array.isArray(scenarios) || scenarios.length === 0) {
    throw new Error('No generated scenarios to save.');
  }

  const store = readStore();
  const parentDecision = store.decisions.find((d) => d.id === decisionId);
  if (!parentDecision) throw new Error('Parent decision not found.');

  const now = new Date().toISOString();
  const createdScenarios = scenarios.map((item) => {
    const advantages = Array.isArray(item.advantages)
      ? item.advantages
      : Array.isArray(item.upsides)
        ? item.upsides
        : [];
    const disadvantages = Array.isArray(item.disadvantages)
      ? item.disadvantages
      : Array.isArray(item.considerations)
        ? item.considerations
        : [];

    return {
      id: makeId('scn'),
      userId: user.id,
      decisionId,
      title: item.title.trim(),
      investment: item.investment || '',
      timeHorizon: item.timeHorizon?.trim() || '',
      risk: item.risk || '',
      growthPotential: item.growthPotential || '',
      summary: item.summary?.trim() || '',
      reasoning: item.reasoning?.trim() || '',
      assumptions: Array.isArray(item.assumptions) ? item.assumptions : [],
      advantages,
      disadvantages,
      challenges: Array.isArray(item.challenges) ? item.challenges : [],
      upsides: advantages,
      considerations: disadvantages,
      milestones: [],
      saved: Boolean(item.accepted),
      source: item.source || 'ai',
      createdAt: now,
    };
  });

  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase
      .from('scenarios')
      .insert(createdScenarios.map(toSupabaseScenarioRow));
    if (error) {
      throw new Error(`Failed to save AI scenarios to Supabase: ${error.message}`);
    }
  }

  const nextActivity = appendActivity(store, {
    type: 'ai_scenarios_generated',
    title: `Generated ${createdScenarios.length} AI scenarios for "${parentDecision.title}"`,
    entityId: decisionId,
  });

  writeStore({
    ...store,
    scenarios: [...createdScenarios, ...store.scenarios],
    activity: nextActivity,
  });

  return {
    scenarios: createdScenarios,
    persistedToSupabase: Boolean(supabase && isSupabaseConfigured()),
  };
}

export async function fetchDecisionComparisonData(decisionId) {
  const localDecision = getDecisionById(decisionId);
  const localScenarios = getScenariosByDecisionId(decisionId);

  if (!supabase || !isSupabaseConfigured()) {
    return {
      decision: localDecision,
      scenarios: localScenarios,
      fromSupabase: false,
    };
  }

  const [{ data: decRow }, { data: scnRows }] = await Promise.all([
    supabase.from('decisions').select('*').eq('id', decisionId).maybeSingle(),
    supabase
      .from('scenarios')
      .select('*')
      .eq('decision_id', decisionId)
      .order('created_at', { ascending: true }),
  ]);

  if (!decRow) {
    return {
      decision: localDecision,
      scenarios: localScenarios,
      fromSupabase: false,
    };
  }

  const mappedDecision = {
    id: decRow.id,
    userId: decRow.user_id,
    title: decRow.title,
    category: decRow.category || '',
    context: decRow.context || '',
    timeHorizon: decRow.time_horizon || '',
    clarifications: decRow.clarifications || [],
    status: decRow.status || 'Active',
    createdAt: decRow.created_at,
    updatedAt: decRow.updated_at,
  };

  const mappedScenarios = (scnRows || []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    decisionId: row.decision_id,
    title: row.title,
    investment: row.investment || '',
    timeHorizon: row.time_horizon || '',
    risk: row.risk || '',
    growthPotential: row.growth_potential || '',
    summary: row.summary || '',
    reasoning: row.reasoning || '',
    assumptions: row.assumptions || [],
    advantages: row.advantages || row.upsides || [],
    disadvantages: row.disadvantages || row.considerations || [],
    challenges: row.challenges || [],
    upsides: row.upsides || row.advantages || [],
    considerations: row.considerations || row.disadvantages || [],
    milestones: row.milestones || [],
    saved: Boolean(row.saved),
    source: row.source || 'manual',
    createdAt: row.created_at,
  }));

  return {
    decision: mappedDecision,
    scenarios: mappedScenarios,
    fromSupabase: true,
  };
}

export function deleteDecision(decisionId) {
  const store = readStore();
  const target = store.decisions.find((d) => d.id === decisionId);
  if (!target) return;

  const nextActivity = appendActivity(store, {
    type: 'decision_deleted',
    title: `Removed decision: ${target.title}`,
  });

  writeStore({
    ...store,
    decisions: store.decisions.filter((d) => d.id !== decisionId),
    scenarios: store.scenarios.filter((s) => s.decisionId !== decisionId),
    goals: store.goals.map((g) =>
      g.decisionId === decisionId ? { ...g, decisionId: '' } : g
    ),
    activity: nextActivity,
  });
}

// --- Scenarios ---

export function getUserScenarios() {
  return readStore().scenarios;
}

export function getScenariosByDecisionId(decisionId) {
  return readStore().scenarios.filter((s) => s.decisionId === decisionId);
}

export function getScenarioById(scenarioId) {
  return readStore().scenarios.find((s) => s.id === scenarioId) || null;
}

export function createScenario({
  decisionId,
  title,
  investment,
  timeHorizon,
  risk,
  growthPotential,
  summary,
  upsides = [],
  considerations = [],
}) {
  const user = getCurrentUser();
  if (!user?.id) throw new Error('Authentication required.');
  if (!decisionId) throw new Error('Please select a parent decision.');
  if (!title?.trim()) throw new Error('Scenario title is required.');

  const store = readStore();
  const parentDecision = store.decisions.find((d) => d.id === decisionId);
  if (!parentDecision) throw new Error('Selected decision was not found.');

  const newScenario = {
    id: makeId('scn'),
    userId: user.id,
    decisionId,
    title: title.trim(),
    investment: investment || '',
    timeHorizon: timeHorizon?.trim() || '',
    risk: risk || '',
    growthPotential: growthPotential || '',
    summary: summary?.trim() || '',
    upsides: upsides.filter(Boolean),
    considerations: considerations.filter(Boolean),
    milestones: [],
    saved: false,
    createdAt: new Date().toISOString(),
  };

  const nextActivity = appendActivity(store, {
    type: 'scenario_created',
    title: `Added scenario "${newScenario.title}" under "${parentDecision.title}"`,
    entityId: newScenario.id,
  });

  writeStore({
    ...store,
    scenarios: [newScenario, ...store.scenarios],
    activity: nextActivity,
  });

  return newScenario;
}

export function updateScenario(scenarioId, updates) {
  const store = readStore();
  let updatedItem = null;

  const nextScenarios = store.scenarios.map((scn) => {
    if (scn.id !== scenarioId) return scn;
    updatedItem = {
      ...scn,
      ...updates,
    };
    return updatedItem;
  });

  if (!updatedItem) return null;

  writeStore({
    ...store,
    scenarios: nextScenarios,
  });

  if (supabase && isSupabaseConfigured()) {
    supabase
      .from('scenarios')
      .update(toSupabaseScenarioRow(updatedItem))
      .eq('id', scenarioId)
      .then(() => {});
  }

  return updatedItem;
}

export function deleteScenario(scenarioId) {
  const store = readStore();
  const target = store.scenarios.find((s) => s.id === scenarioId);
  if (!target) return;

  const nextActivity = appendActivity(store, {
    type: 'scenario_deleted',
    title: `Removed scenario: ${target.title}`,
  });

  writeStore({
    ...store,
    scenarios: store.scenarios.filter((s) => s.id !== scenarioId),
    activity: nextActivity,
  });

  if (supabase && isSupabaseConfigured()) {
    supabase.from('scenarios').delete().eq('id', scenarioId).then(() => {});
  }
}

// --- Goals & Progress ---

export function getUserGoals() {
  return readStore().goals;
}

export function createGoal({ title, decisionId = '', targetDate = '', progress = 0, notes = '' }) {
  const user = getCurrentUser();
  if (!user?.id) throw new Error('Authentication required.');
  if (!title?.trim()) throw new Error('Goal title is required.');

  const store = readStore();
  const numericProgress = Math.min(100, Math.max(0, Number(progress) || 0));

  const newGoal = {
    id: makeId('goal'),
    userId: user.id,
    title: title.trim(),
    decisionId,
    targetDate,
    progress: numericProgress,
    notes: notes.trim(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const nextActivity = appendActivity(store, {
    type: 'goal_created',
    title: `Started goal: ${newGoal.title}`,
    entityId: newGoal.id,
  });

  writeStore({
    ...store,
    goals: [newGoal, ...store.goals],
    activity: nextActivity,
  });

  return newGoal;
}

export function updateGoalProgress(goalId, progress) {
  const store = readStore();
  const clamped = Math.min(100, Math.max(0, Number(progress) || 0));
  let targetTitle = '';

  const nextGoals = store.goals.map((g) => {
    if (g.id !== goalId) return g;
    targetTitle = g.title;
    return {
      ...g,
      progress: clamped,
      updatedAt: new Date().toISOString(),
    };
  });

  if (!targetTitle) return;

  const nextActivity = appendActivity(store, {
    type: 'progress_updated',
    title: `Updated "${targetTitle}" progress to ${clamped}%`,
    entityId: goalId,
  });

  writeStore({
    ...store,
    goals: nextGoals,
    activity: nextActivity,
  });
}

export function deleteGoal(goalId) {
  const store = readStore();
  writeStore({
    ...store,
    goals: store.goals.filter((g) => g.id !== goalId),
  });
}

// --- Activity & Settings ---

export function getUserActivity() {
  return readStore().activity;
}

export function getUserSettings() {
  return readStore().settings;
}

export function updateUserSettings(nextSettings) {
  const store = readStore();
  const merged = {
    ...store.settings,
    ...nextSettings,
  };
  writeStore({
    ...store,
    settings: merged,
  });
  return merged;
}

export function clearUserWorkspaceData() {
  const user = getCurrentUser();
  if (!user?.id) return;
  window.localStorage.removeItem(getUserStorageKey(user.id));
}
