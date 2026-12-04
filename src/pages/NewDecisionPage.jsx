import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Check,
  X,
  Pencil,
  RefreshCw,
  HelpCircle,
  Settings,
  CheckCircle2,
  ShieldAlert,
  Lightbulb,
  Compass,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import {
  saveDecisionRecord,
  saveGeneratedScenarios,
  updateDecisionClarifications,
} from '../services/decisionService';
import {
  analyzeDecisionWithGemini,
  generateScenariosWithGemini,
  regenerateSingleScenarioWithGemini,
  fetchAiStatus,
} from '../services/geminiService';

const CATEGORIES = [
  'Career',
  'Education',
  'Finance',
  'Business & Startup',
  'Personal Life',
  'Other',
];

const LEVEL_OPTIONS = ['Low', 'Medium', 'High', 'Very High'];

export function NewDecisionPage() {
  const navigate = useNavigate();

  // Decision inputs (always start empty)
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [timeHorizon, setTimeHorizon] = useState('');
  const [context, setContext] = useState('');

  // Workflow stage: 'input' | 'clarify' | 'review'
  const [stage, setStage] = useState('input');
  const [savedDecision, setSavedDecision] = useState(null);

  // Stage 2: Clarification state
  const [analysisSummary, setAnalysisSummary] = useState('');
  const [clarifications, setClarifications] = useState([]);
  const [interactionId, setInteractionId] = useState(null);
  const [activeModel, setActiveModel] = useState(null);

  // Stage 3: Generated scenario drafts with accept/reject/edit state
  const [draftScenarios, setDraftScenarios] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [regeneratingIndex, setRegeneratingIndex] = useState(null);

  const [busyMessage, setBusyMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [geminiReady, setGeminiReady] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAiStatus().then((status) => {
      if (active) setGeminiReady(Boolean(status.configured));
    });
    return () => {
      active = false;
    };
  }, []);

  const acceptedCount = draftScenarios.filter((s) => s.status === 'accepted').length;

  const prepareDrafts = (scenarios) =>
    scenarios.map((scn, idx) => ({
      ...scn,
      localKey: `draft_${Date.now()}_${idx}`,
      status: 'accepted',
    }));

  // Step 1 -> Analyze decision via Gemini (or skip to scenarios if no clarification needed)
  const handleAnalyzeDecision = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please enter the decision or dilemma you are facing.');
      return;
    }

    setLoading(true);
    try {
      let activeDecision = savedDecision;
      if (!activeDecision) {
        setBusyMessage('Saving your decision...');
        const saved = await saveDecisionRecord({
          title,
          category,
          context,
          timeHorizon,
        });
        activeDecision = saved.decision;
        setSavedDecision(activeDecision);
      }

      setBusyMessage('Analyzing your decision with Gemini AI...');
      const analysis = await analyzeDecisionWithGemini(activeDecision);
      setAnalysisSummary(analysis.analysisSummary);
      setInteractionId(analysis.interactionId || null);
      setActiveModel(analysis.modelUsed || null);

      if (analysis.needsClarification && analysis.clarificationQuestions.length > 0) {
        setClarifications(analysis.clarificationQuestions);
        setStage('clarify');
      } else {
        setBusyMessage('Generating 3–4 distinct scenarios with Gemini AI...');
        const genResult = await generateScenariosWithGemini(
          activeDecision,
          [],
          analysis.interactionId || null,
          analysis.modelUsed || null
        );
        setInteractionId(genResult.interactionId || analysis.interactionId || null);
        setActiveModel(genResult.modelUsed || analysis.modelUsed || null);
        setDraftScenarios(prepareDrafts(genResult.scenarios));
        setStage('review');
      }
    } catch (err) {
      setError(err.message || 'Unable to analyze your decision right now.');
    } finally {
      setLoading(false);
      setBusyMessage('');
    }
  };

  // Optional Advanced Bypass: Save decision without running AI immediately
  const handleSaveWithoutAI = async () => {
    setError('');
    if (!title.trim()) {
      setError('Please enter a decision title first.');
      return;
    }

    setLoading(true);
    setBusyMessage('Saving decision...');
    try {
      const saved = savedDecision
        ? { decision: savedDecision }
        : await saveDecisionRecord({
            title,
            category,
            context,
            timeHorizon,
          });
      navigate(`/comparison/${saved.decision.id}`);
    } catch (err) {
      setError(err.message || 'Could not save decision.');
    } finally {
      setLoading(false);
      setBusyMessage('');
    }
  };

  // Step 2 -> Generate 3-4 scenarios using clarification answers (or skipped)
  const handleGenerateAfterClarification = async (skipAnswers = false) => {
    if (!savedDecision) return;
    setError('');
    setLoading(true);

    try {
      const activeQA = skipAnswers ? [] : clarifications;
      if (!skipAnswers && activeQA.some((q) => q.answer.trim())) {
        setBusyMessage('Saving your context...');
        await updateDecisionClarifications(savedDecision.id, activeQA);
      }

      setBusyMessage('Generating 3–4 meaningful scenarios with Gemini AI...');
      const genResult = await generateScenariosWithGemini(
        savedDecision,
        activeQA,
        interactionId,
        activeModel
      );
      setInteractionId(genResult.interactionId || interactionId);
      setActiveModel(genResult.modelUsed || activeModel);
      setDraftScenarios(prepareDrafts(genResult.scenarios));
      setEditingIndex(null);
      setStage('review');
    } catch (err) {
      setError(err.message || 'Failed to generate scenarios.');
    } finally {
      setLoading(false);
      setBusyMessage('');
    }
  };

  // Step 3 -> Accept / Reject / Edit / Regenerate controls
  const toggleScenarioStatus = (idx) => {
    setDraftScenarios((prev) =>
      prev.map((item, i) =>
        i === idx
          ? { ...item, status: item.status === 'accepted' ? 'rejected' : 'accepted' }
          : item
      )
    );
  };

  const updateDraftField = (idx, field, value) => {
    setDraftScenarios((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleRegenerateOne = async (idx) => {
    if (!savedDecision) return;
    setError('');
    setRegeneratingIndex(idx);
    try {
      const rejected = draftScenarios[idx]?.title || '';
      const others = draftScenarios.filter((_, i) => i !== idx);
      const regenResult = await regenerateSingleScenarioWithGemini(
        savedDecision,
        clarifications,
        others,
        rejected,
        interactionId,
        activeModel
      );
      if (regenResult.interactionId) {
        setInteractionId(regenResult.interactionId);
      }
      if (regenResult.modelUsed) {
        setActiveModel(regenResult.modelUsed);
      }

      setDraftScenarios((prev) =>
        prev.map((item, i) =>
          i === idx
            ? {
                ...regenResult.scenario,
                localKey: `draft_${Date.now()}_${idx}`,
                status: 'accepted',
              }
            : item
        )
      );
      if (editingIndex === idx) setEditingIndex(null);
    } catch (err) {
      setError(err.message || 'Unable to regenerate scenario.');
    } finally {
      setRegeneratingIndex(null);
    }
  };

  const handleRegenerateAll = async () => {
    if (!savedDecision) return;
    setError('');
    setLoading(true);
    setBusyMessage('Regenerating fresh scenarios with Gemini AI...');
    try {
      const genResult = await generateScenariosWithGemini(
        savedDecision,
        clarifications,
        interactionId,
        activeModel
      );
      if (genResult.interactionId) {
        setInteractionId(genResult.interactionId);
      }
      if (genResult.modelUsed) {
        setActiveModel(genResult.modelUsed);
      }
      setDraftScenarios(prepareDrafts(genResult.scenarios));
      setEditingIndex(null);
    } catch (err) {
      setError(err.message || 'Unable to regenerate scenarios.');
    } finally {
      setLoading(false);
      setBusyMessage('');
    }
  };

  // Final Save Accepted Scenarios to Supabase -> Navigate to Comparison Page
  const handleFinalizeAndCompare = async () => {
    if (!savedDecision) return;
    const accepted = draftScenarios.filter((s) => s.status === 'accepted');
    if (accepted.length === 0) {
      setError('Accept at least one scenario (or regenerate) before opening the comparison page.');
      return;
    }

    setError('');
    setLoading(true);
    setBusyMessage('Saving accepted scenarios to Supabase...');
    try {
      await saveGeneratedScenarios({
        decisionId: savedDecision.id,
        scenarios: accepted.map((s) => ({ ...s, accepted: true })),
      });
      navigate(`/comparison/${savedDecision.id}`);
    } catch (err) {
      setError(err.message || 'Failed to save scenarios.');
    } finally {
      setLoading(false);
      setBusyMessage('');
    }
  };

  return (
    <DashboardLayout
      title="New Decision"
      subtitle="Describe your dilemma—ParallelMe AI will analyze it and generate tailored scenarios."
      action={
        <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="w-4 h-4" />
          Dashboard
        </Button>
      }
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Progress Stepper */}
        <nav
          aria-label="Decision workflow steps"
          className="bg-white border border-[#DDD7C9] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold"
        >
          <div className="flex items-center gap-2">
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                stage === 'input'
                  ? 'bg-[#687653] text-white'
                  : 'bg-[#E9E4D8] text-[#292C27]'
              }`}
            >
              1
            </span>
            <span className={stage === 'input' ? 'text-[#292C27]' : 'text-[#77796F]'}>
              Describe Decision
            </span>
          </div>

          <div className="h-px flex-1 bg-[#DDD7C9] hidden sm:block" />

          <div className="flex items-center gap-2">
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                stage === 'clarify'
                  ? 'bg-[#687653] text-white'
                  : 'bg-[#E9E4D8] text-[#77796F]'
              }`}
            >
              2
            </span>
            <span className={stage === 'clarify' ? 'text-[#292C27]' : 'text-[#77796F]'}>
              AI Clarification
            </span>
          </div>

          <div className="h-px flex-1 bg-[#DDD7C9] hidden sm:block" />

          <div className="flex items-center gap-2">
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                stage === 'review'
                  ? 'bg-[#687653] text-white'
                  : 'bg-[#E9E4D8] text-[#77796F]'
              }`}
            >
              3
            </span>
            <span className={stage === 'review' ? 'text-[#292C27]' : 'text-[#77796F]'}>
              Review & Compare
            </span>
          </div>
        </nav>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm space-y-2"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {!geminiReady && (
              <div className="pl-6 text-xs">
                <Link
                  to="/settings"
                  className="inline-flex items-center gap-1 font-semibold underline text-[#292C27]"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Configure Gemini API key in Settings
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Busy Status */}
        {busyMessage && (
          <div className="p-4 rounded-xl bg-[#292C27] text-[#F3EFE5] text-sm flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-[#A8B395] animate-pulse shrink-0" />
            <span>{busyMessage}</span>
          </div>
        )}

        {/* STAGE 1: DECISION INPUT */}
        {stage === 'input' && (
          <form onSubmit={handleAnalyzeDecision} noValidate className="space-y-6">
            <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#292C27]">
                    What decision are you trying to make?
                  </h2>
                  <p className="mt-1 text-sm text-[#77796F]">
                    You don&apos;t need to know your options yet—share your situation and Gemini AI
                    will explore 3–4 realistic paths for you.
                  </p>
                </div>

                {!geminiReady && (
                  <Link
                    to="/settings"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] text-xs font-semibold text-[#687653] hover:bg-[#E9E4D8] shrink-0"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Add Gemini Key
                  </Link>
                )}
              </div>

              <div>
                <label
                  htmlFor="decision-title"
                  className="block text-sm font-medium text-[#292C27] mb-1.5"
                >
                  Decision Question or Dilemma <span className="text-red-600">*</span>
                </label>
                <input
                  id="decision-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Describe the decision you are weighing..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border border-[#DDD7C9] text-sm text-[#292C27] placeholder:text-[#77796F]/70 focus:outline-none focus:ring-2 focus:ring-[#687653]/30 focus:border-[#687653]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="decision-category"
                    className="block text-sm font-medium text-[#292C27] mb-1.5"
                  >
                    Category (Optional)
                  </label>
                  <select
                    id="decision-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:ring-2 focus:ring-[#687653]/30 focus:border-[#687653]"
                  >
                    <option value="">Select a category</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="decision-horizon"
                    className="block text-sm font-medium text-[#292C27] mb-1.5"
                  >
                    Target Timeframe (Optional)
                  </label>
                  <input
                    id="decision-horizon"
                    type="text"
                    value={timeHorizon}
                    onChange={(e) => setTimeHorizon(e.target.value)}
                    placeholder="Enter timeframe if known..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border border-[#DDD7C9] text-sm text-[#292C27] placeholder:text-[#77796F]/70 focus:outline-none focus:ring-2 focus:ring-[#687653]/30 focus:border-[#687653]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="decision-context"
                  className="block text-sm font-medium text-[#292C27] mb-1.5"
                >
                  Personal Context, Constraints & Priorities
                </label>
                <textarea
                  id="decision-context"
                  rows={5}
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Share what matters most, financial or time constraints, fears, or goals..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border border-[#DDD7C9] text-sm text-[#292C27] placeholder:text-[#77796F]/70 focus:outline-none focus:ring-2 focus:ring-[#687653]/30 focus:border-[#687653]"
                />
              </div>
            </section>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSaveWithoutAI}
                disabled={loading}
                className="text-xs font-medium text-[#77796F] hover:text-[#292C27] underline text-left cursor-pointer disabled:opacity-50"
              >
                Advanced: Save decision without AI generation
              </button>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => navigate('/dashboard')}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="lg" loading={loading}>
                  <Sparkles className="w-4 h-4" />
                  {loading ? 'Analyzing...' : 'Analyze Decision with AI'}
                </Button>
              </div>
            </div>
          </form>
        )}

        {/* STAGE 2: AI CLARIFICATION QUESTIONS */}
        {stage === 'clarify' && (
          <section className="space-y-6">
            <div className="bg-[#292C27] text-[#F3EFE5] rounded-2xl p-6 shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A8B395]">
                <Compass className="w-4 h-4" />
                AI Analysis Summary
              </div>
              <p className="text-sm sm:text-base leading-relaxed">
                {analysisSummary || 'Sharing a few details will help tailor your scenarios.'}
              </p>
            </div>

            <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] flex items-center justify-center text-[#687653] shrink-0">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#292C27]">
                    Quick Clarification Questions
                  </h2>
                  <p className="text-xs sm:text-sm text-[#77796F]">
                    Answer what you can so Gemini generates sharper, realistic scenarios for your exact situation.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {clarifications.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#DDD7C9] bg-[#F3EFE5]/45 p-4 space-y-2"
                  >
                    <label
                      htmlFor={`cq-${item.id}`}
                      className="block text-sm font-semibold text-[#292C27]"
                    >
                      {idx + 1}. {item.question}
                    </label>
                    {item.reason && (
                      <p className="text-xs text-[#77796F]">{item.reason}</p>
                    )}
                    <textarea
                      id={`cq-${item.id}`}
                      rows={2}
                      value={item.answer}
                      onChange={(e) =>
                        setClarifications((prev) =>
                          prev.map((q, i) =>
                            i === idx ? { ...q, answer: e.target.value } : q
                          )
                        )
                      }
                      placeholder="Write your answer (optional)..."
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                    />
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  disabled={loading}
                  onClick={() => handleGenerateAfterClarification(true)}
                >
                  Skip & Generate Scenarios Now
                </Button>

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  loading={loading}
                  onClick={() => handleGenerateAfterClarification(false)}
                >
                  <Sparkles className="w-4 h-4" />
                  Generate 3–4 Scenarios
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* STAGE 3: REVIEW, EDIT, ACCEPT, REJECT, OR REGENERATE */}
        {stage === 'review' && (
          <section className="space-y-6">
            <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#687653]">
                  AI-Generated Scenarios ({draftScenarios.length})
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#292C27]">
                  {savedDecision?.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#77796F]">
                  Edit, accept, reject, or regenerate any path before saving to Supabase and opening Comparison.
                </p>
              </div>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={loading}
                onClick={handleRegenerateAll}
              >
                <RefreshCw className="w-4 h-4" />
                Regenerate All
              </Button>
            </div>

            <div className="space-y-5">
              {draftScenarios.map((scn, idx) => {
                const isAccepted = scn.status === 'accepted';
                const isEditing = editingIndex === idx;
                const isRegenerating = regeneratingIndex === idx;

                return (
                  <article
                    key={scn.localKey}
                    className={`bg-white border rounded-2xl p-6 shadow-xs transition-all space-y-5 ${
                      isAccepted
                        ? 'border-[#687653]'
                        : 'border-[#DDD7C9] opacity-65'
                    }`}
                  >
                    {/* Card Header & Controls */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#DDD7C9]">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                              isAccepted
                                ? 'bg-[#687653] text-white'
                                : 'bg-[#E9E4D8] text-[#77796F]'
                            }`}
                          >
                            {isAccepted ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Accepted
                              </>
                            ) : (
                              'Rejected'
                            )}
                          </span>
                          <span className="text-xs font-medium text-[#77796F]">
                            Option {idx + 1} • AI Generated
                          </span>
                        </div>
                        <h3 className="font-display text-lg sm:text-xl font-bold text-[#292C27]">
                          {scn.title}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          type="button"
                          variant={isAccepted ? 'secondary' : 'primary'}
                          size="sm"
                          onClick={() => toggleScenarioStatus(idx)}
                        >
                          {isAccepted ? (
                            <>
                              <X className="w-3.5 h-3.5" />
                              Reject
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Accept
                            </>
                          )}
                        </Button>

                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setEditingIndex(isEditing ? null : idx)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          {isEditing ? 'Done Editing' : 'Edit'}
                        </Button>

                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          loading={isRegenerating}
                          onClick={() => handleRegenerateOne(idx)}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Regenerate
                        </Button>
                      </div>
                    </div>

                    {/* Inline Edit Mode */}
                    {isEditing ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F3EFE5]/50 border border-[#DDD7C9] rounded-xl p-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-[#292C27] mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={scn.title}
                            onChange={(e) => updateDraftField(idx, 'title', e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD7C9] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#292C27] mb-1">
                            Investment
                          </label>
                          <select
                            value={scn.investment}
                            onChange={(e) => updateDraftField(idx, 'investment', e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD7C9] text-sm"
                          >
                            {LEVEL_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#292C27] mb-1">
                            Time Horizon
                          </label>
                          <input
                            type="text"
                            value={scn.timeHorizon}
                            onChange={(e) => updateDraftField(idx, 'timeHorizon', e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD7C9] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#292C27] mb-1">
                            Risk Level
                          </label>
                          <select
                            value={scn.risk}
                            onChange={(e) => updateDraftField(idx, 'risk', e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD7C9] text-sm"
                          >
                            {LEVEL_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#292C27] mb-1">
                            Growth Potential
                          </label>
                          <select
                            value={scn.growthPotential}
                            onChange={(e) =>
                              updateDraftField(idx, 'growthPotential', e.target.value)
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD7C9] text-sm"
                          >
                            {LEVEL_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-[#292C27] mb-1">
                            Summary
                          </label>
                          <textarea
                            rows={2}
                            value={scn.summary}
                            onChange={(e) => updateDraftField(idx, 'summary', e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD7C9] text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-[#292C27] mb-1">
                            AI Reasoning
                          </label>
                          <textarea
                            rows={2}
                            value={scn.reasoning}
                            onChange={(e) => updateDraftField(idx, 'reasoning', e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD7C9] text-sm"
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Estimated Metrics */}
                        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                          <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-3">
                            <dt className="text-[#77796F]">Investment</dt>
                            <dd className="mt-1 text-sm font-semibold text-[#292C27]">
                              {scn.investment}
                            </dd>
                          </div>
                          <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-3">
                            <dt className="text-[#77796F]">Time Horizon</dt>
                            <dd className="mt-1 text-sm font-semibold text-[#292C27]">
                              {scn.timeHorizon}
                            </dd>
                          </div>
                          <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-3">
                            <dt className="text-[#77796F]">Risk Level</dt>
                            <dd className="mt-1 text-sm font-semibold text-[#292C27]">
                              {scn.risk}
                            </dd>
                          </div>
                          <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-3">
                            <dt className="text-[#77796F]">Growth Potential</dt>
                            <dd className="mt-1 text-sm font-semibold text-[#687653]">
                              {scn.growthPotential}
                            </dd>
                          </div>
                        </dl>

                        {scn.summary && (
                          <p className="text-sm text-[#292C27] leading-relaxed">
                            {scn.summary}
                          </p>
                        )}

                        {scn.reasoning && (
                          <div className="rounded-xl bg-[#F3EFE5]/80 border border-[#DDD7C9] p-4 space-y-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#687653] flex items-center gap-1.5">
                              <Lightbulb className="w-3.5 h-3.5" />
                              Reasoning
                            </p>
                            <p className="text-sm text-[#292C27] leading-relaxed">
                              {scn.reasoning}
                            </p>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                          {scn.assumptions?.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#77796F]">
                                Key Assumptions
                              </p>
                              <ul className="space-y-1 text-[#292C27] list-disc pl-4">
                                {scn.assumptions.map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {scn.advantages?.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#687653]">
                                Advantages
                              </p>
                              <ul className="space-y-1 text-[#292C27] list-disc pl-4">
                                {scn.advantages.map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {scn.disadvantages?.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#77796F]">
                                Disadvantages
                              </p>
                              <ul className="space-y-1 text-[#77796F] list-disc pl-4">
                                {scn.disadvantages.map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {scn.challenges?.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#77796F] flex items-center gap-1">
                                <ShieldAlert className="w-3.5 h-3.5" />
                                Potential Challenges
                              </p>
                              <ul className="space-y-1 text-[#77796F] list-disc pl-4">
                                {scn.challenges.map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="bg-white border border-[#DDD7C9] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#77796F]">
                <strong className="text-[#292C27]">{acceptedCount}</strong> of{' '}
                {draftScenarios.length} scenario{draftScenarios.length === 1 ? '' : 's'} accepted for saving.
              </p>

              <Button
                type="button"
                variant="primary"
                size="lg"
                loading={loading}
                disabled={acceptedCount === 0}
                onClick={handleFinalizeAndCompare}
              >
                Save {acceptedCount} Scenario{acceptedCount === 1 ? '' : 's'} & Open Comparison
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}

export default NewDecisionPage;
