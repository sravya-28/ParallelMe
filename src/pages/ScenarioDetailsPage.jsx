import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Trash2,
  Plus,
  CheckCircle2,
  Circle,
  GitCompareArrows,
  Lightbulb,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import {
  getDecisionById,
  getScenarioById,
  updateScenario,
  deleteScenario,
} from '../services/decisionService';

const LEVEL_OPTIONS = ['Low', 'Medium', 'High', 'Very High'];

export function ScenarioDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [scenario, setScenario] = useState(() => getScenarioById(id));
  const parentDecision = scenario ? getDecisionById(scenario.decisionId) : null;

  const [newMilestone, setNewMilestone] = useState('');
  const [titleDraft, setTitleDraft] = useState(scenario?.title || '');
  const [investmentDraft, setInvestmentDraft] = useState(scenario?.investment || '');
  const [timeHorizonDraft, setTimeHorizonDraft] = useState(scenario?.timeHorizon || '');
  const [riskDraft, setRiskDraft] = useState(scenario?.risk || '');
  const [growthDraft, setGrowthDraft] = useState(scenario?.growthPotential || '');
  const [notesDraft, setNotesDraft] = useState(scenario?.summary || '');
  const [reasoningDraft, setReasoningDraft] = useState(scenario?.reasoning || '');
  const [savedNotice, setSavedNotice] = useState('');

  if (!scenario) {
    return (
      <DashboardLayout
        title="Scenario Details"
        subtitle="Inspect individual path assumptions, reasoning, and milestones."
      >
        <EmptyState
          title="Scenario not found"
          description="This scenario does not exist or belongs to a different account."
          actionLabel="Back to My Scenarios"
          onAction={() => navigate('/scenarios')}
        />
      </DashboardLayout>
    );
  }

  const advantages = scenario.advantages?.length
    ? scenario.advantages
    : scenario.upsides || [];
  const disadvantages = scenario.disadvantages?.length
    ? scenario.disadvantages
    : scenario.considerations || [];

  const handleToggleBookmark = () => {
    const updated = updateScenario(scenario.id, { saved: !scenario.saved });
    setScenario(updated);
  };

  const handleSaveDetails = (e) => {
    e.preventDefault();
    const updated = updateScenario(scenario.id, {
      title: titleDraft.trim() || scenario.title,
      investment: investmentDraft,
      timeHorizon: timeHorizonDraft.trim(),
      risk: riskDraft,
      growthPotential: growthDraft,
      summary: notesDraft.trim(),
      reasoning: reasoningDraft.trim(),
    });
    setScenario(updated);
    setSavedNotice('Scenario details updated.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleAddMilestone = (e) => {
    e.preventDefault();
    if (!newMilestone.trim()) return;
    const nextMilestones = [
      ...(scenario.milestones || []),
      { id: `ms_${Date.now()}`, text: newMilestone.trim(), done: false },
    ];
    const updated = updateScenario(scenario.id, { milestones: nextMilestones });
    setScenario(updated);
    setNewMilestone('');
  };

  const handleToggleMilestone = (milestoneId) => {
    const nextMilestones = (scenario.milestones || []).map((m) =>
      m.id === milestoneId ? { ...m, done: !m.done } : m
    );
    const updated = updateScenario(scenario.id, { milestones: nextMilestones });
    setScenario(updated);
  };

  const handleDelete = () => {
    deleteScenario(scenario.id);
    navigate('/scenarios', { replace: true });
  };

  return (
    <DashboardLayout
      title={scenario.title}
      subtitle={
        parentDecision
          ? `Decision: ${parentDecision.title}`
          : 'Scenario Details'
      }
      action={
        <Button variant="secondary" size="sm" onClick={() => navigate('/scenarios')}>
          <ArrowLeft className="w-4 h-4" />
          All Scenarios
        </Button>
      }
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Card */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {parentDecision && (
                  <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-medium bg-[#E9E4D8] text-[#292C27]">
                    {parentDecision.title}
                  </span>
                )}
                {scenario.source === 'ai' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#687653]/12 text-[#566445]">
                    <Sparkles className="w-3 h-3" />
                    AI Generated
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#292C27]">
                {scenario.title}
              </h2>
              <p className="text-xs text-[#77796F]">
                Created on {new Date(scenario.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant={scenario.saved ? 'primary' : 'secondary'}
                size="sm"
                onClick={handleToggleBookmark}
              >
                <Bookmark className="w-4 h-4" />
                {scenario.saved ? 'Shortlisted' : 'Shortlist'}
              </Button>

              {parentDecision && (
                <Link to={`/comparison/${parentDecision.id}`}>
                  <Button variant="secondary" size="sm">
                    <GitCompareArrows className="w-4 h-4" />
                    Compare
                  </Button>
                </Link>
              )}

              <Button
                variant="secondary"
                size="sm"
                onClick={handleDelete}
                className="text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-3.5">
              <p className="text-xs text-[#77796F]">Investment</p>
              <p className="mt-1 text-sm font-semibold text-[#292C27]">
                {scenario.investment || 'Not specified'}
              </p>
            </div>
            <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-3.5">
              <p className="text-xs text-[#77796F]">Time Horizon</p>
              <p className="mt-1 text-sm font-semibold text-[#292C27]">
                {scenario.timeHorizon || 'Not specified'}
              </p>
            </div>
            <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-3.5">
              <p className="text-xs text-[#77796F]">Risk Level</p>
              <p className="mt-1 text-sm font-semibold text-[#292C27]">
                {scenario.risk || 'Not specified'}
              </p>
            </div>
            <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-3.5">
              <p className="text-xs text-[#77796F]">Growth Potential</p>
              <p className="mt-1 text-sm font-semibold text-[#687653]">
                {scenario.growthPotential || 'Not specified'}
              </p>
            </div>
          </div>
        </section>

        {/* Reasoning & Analysis Breakdown */}
        {(scenario.reasoning ||
          scenario.assumptions?.length > 0 ||
          advantages.length > 0 ||
          disadvantages.length > 0 ||
          scenario.challenges?.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scenario.reasoning && (
              <div className="md:col-span-2 bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs space-y-2">
                <h3 className="font-display text-base font-bold text-[#292C27] flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[#687653]" />
                  Strategic Reasoning
                </h3>
                <p className="text-sm text-[#292C27] leading-relaxed">{scenario.reasoning}</p>
              </div>
            )}

            {scenario.assumptions?.length > 0 && (
              <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs">
                <h3 className="font-display text-base font-bold text-[#292C27] mb-3">
                  Key Assumptions
                </h3>
                <ul className="space-y-2 text-sm text-[#292C27] list-disc pl-4">
                  {scenario.assumptions.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {advantages.length > 0 && (
              <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs">
                <h3 className="font-display text-base font-bold text-[#292C27] mb-3">
                  Advantages
                </h3>
                <ul className="space-y-2 text-sm text-[#292C27]">
                  {advantages.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#687653] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {disadvantages.length > 0 && (
              <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs">
                <h3 className="font-display text-base font-bold text-[#292C27] mb-3">
                  Disadvantages
                </h3>
                <ul className="space-y-2 text-sm text-[#77796F] list-disc pl-4">
                  {disadvantages.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {scenario.challenges?.length > 0 && (
              <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs">
                <h3 className="font-display text-base font-bold text-[#292C27] mb-3 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#687653]" />
                  Potential Challenges
                </h3>
                <ul className="space-y-2 text-sm text-[#77796F] list-disc pl-4">
                  {scenario.challenges.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Editable Scenario Attributes & Notes */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs">
          <h3 className="font-display text-lg font-bold text-[#292C27]">
            Edit Scenario Details
          </h3>
          <form onSubmit={handleSaveDetails} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#292C27] mb-1">
                Scenario Title
              </label>
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#292C27] mb-1">
                  Investment
                </label>
                <select
                  value={investmentDraft}
                  onChange={(e) => setInvestmentDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm"
                >
                  <option value="">Not specified</option>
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
                  value={timeHorizonDraft}
                  onChange={(e) => setTimeHorizonDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292C27] mb-1">
                  Risk Level
                </label>
                <select
                  value={riskDraft}
                  onChange={(e) => setRiskDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm"
                >
                  <option value="">Not specified</option>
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
                  value={growthDraft}
                  onChange={(e) => setGrowthDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm"
                >
                  <option value="">Not specified</option>
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#292C27] mb-1">
                Summary & Outcome Notes
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Write your assumptions or expected outcomes for this path..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#292C27] mb-1">
                Reasoning
              </label>
              <textarea
                rows={3}
                value={reasoningDraft}
                onChange={(e) => setReasoningDraft(e.target.value)}
                placeholder="Document why this option makes sense..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#687653] font-medium">{savedNotice}</span>
              <Button type="submit" variant="primary" size="sm">
                Save Changes
              </Button>
            </div>
          </form>
        </section>

        {/* Action Milestones */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-display text-lg font-bold text-[#292C27]">
            Path Milestones
          </h3>

          <form onSubmit={handleAddMilestone} className="flex gap-2.5">
            <input
              type="text"
              value={newMilestone}
              onChange={(e) => setNewMilestone(e.target.value)}
              placeholder="Add a concrete milestone for this scenario..."
              className="flex-1 min-w-0 px-4 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
            />
            <Button type="submit" variant="secondary" size="sm" disabled={!newMilestone.trim()}>
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </form>

          {(scenario.milestones || []).length === 0 ? (
            <p className="text-sm text-[#77796F]">
              No milestones added for this scenario yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {scenario.milestones.map((ms) => (
                <li key={ms.id}>
                  <button
                    type="button"
                    onClick={() => handleToggleMilestone(ms.id)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#F3EFE5]/70 border border-[#DDD7C9] hover:border-[#A8B395] text-left cursor-pointer"
                  >
                    {ms.done ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-[#687653] shrink-0" />
                    ) : (
                      <Circle className="w-4.5 h-4.5 text-[#77796F] shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        ms.done ? 'line-through text-[#77796F]' : 'text-[#292C27]'
                      }`}
                    >
                      {ms.text}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

export default ScenarioDetailsPage;
