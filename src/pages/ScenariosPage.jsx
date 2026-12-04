import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GitFork, Plus, Search, X, AlertCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ScenarioCard from '../components/ScenarioCard';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import {
  getUserDecisions,
  getUserScenarios,
  createScenario,
  updateScenario,
} from '../services/decisionService';

const LEVEL_OPTIONS = ['Low', 'Medium', 'High', 'Very High'];

export function ScenariosPage() {
  const navigate = useNavigate();
  const [decisions] = useState(() => getUserDecisions());
  const [scenarios, setScenarios] = useState(() => getUserScenarios());

  const [searchQuery, setSearchQuery] = useState('');
  const [decisionFilter, setDecisionFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Add Scenario form state (starts completely empty)
  const [decisionId, setDecisionId] = useState('');
  const [title, setTitle] = useState('');
  const [investment, setInvestment] = useState('');
  const [timeHorizon, setTimeHorizon] = useState('');
  const [risk, setRisk] = useState('');
  const [growthPotential, setGrowthPotential] = useState('');
  const [summary, setSummary] = useState('');
  const [formError, setFormError] = useState('');

  const decisionMap = useMemo(() => {
    const map = {};
    decisions.forEach((d) => {
      map[d.id] = d;
    });
    return map;
  }, [decisions]);

  const filteredScenarios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scenarios.filter((item) => {
      if (decisionFilter && item.decisionId !== decisionFilter) return false;
      if (!q) return true;
      const parentTitle = decisionMap[item.decisionId]?.title?.toLowerCase() || '';
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        parentTitle.includes(q)
      );
    });
  }, [scenarios, searchQuery, decisionFilter, decisionMap]);

  const handleToggleSave = (scenario) => {
    updateScenario(scenario.id, { saved: !scenario.saved });
    setScenarios(getUserScenarios());
  };

  const resetForm = () => {
    setDecisionId('');
    setTitle('');
    setInvestment('');
    setTimeHorizon('');
    setRisk('');
    setGrowthPotential('');
    setSummary('');
    setFormError('');
  };

  const handleCreateScenario = (e) => {
    e.preventDefault();
    setFormError('');

    if (!decisionId) {
      setFormError('Please select a parent decision.');
      return;
    }
    if (!title.trim()) {
      setFormError('Please enter a scenario title.');
      return;
    }

    try {
      createScenario({
        decisionId,
        title,
        investment,
        timeHorizon,
        risk,
        growthPotential,
        summary,
      });
      setScenarios(getUserScenarios());
      resetForm();
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Unable to create scenario.');
    }
  };

  return (
    <DashboardLayout
      title="My Scenarios"
      subtitle="View, shortlist, and inspect all scenarios created across your decisions."
      action={
        decisions.length > 0 ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            Add Scenario
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-6">
        {scenarios.length === 0 ? (
          <EmptyState
            icon={GitFork}
            title="No scenarios generated yet."
            description={
              decisions.length === 0
                ? 'Create a decision first, then add parallel scenarios to compare your options.'
                : 'You have created a decision, but no scenarios are attached yet. Add your first scenario option to begin comparing.'
            }
            actionLabel={decisions.length === 0 ? 'Create New Decision' : 'Add First Scenario'}
            onAction={() => {
              if (decisions.length === 0) {
                navigate('/decisions/new');
              } else {
                resetForm();
                setModalOpen(true);
              }
            }}
          />
        ) : (
          <>
            {/* Filter Controls */}
            <div className="bg-white border border-[#DDD7C9] rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#77796F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your scenarios..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                />
              </div>

              <select
                value={decisionFilter}
                onChange={(e) => setDecisionFilter(e.target.value)}
                aria-label="Filter by decision"
                className="px-3.5 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
              >
                <option value="">All Decisions</option>
                {decisions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>

            {filteredScenarios.length === 0 ? (
              <div className="bg-white border border-[#DDD7C9] rounded-2xl p-8 text-center">
                <p className="text-sm font-medium text-[#292C27]">
                  No scenarios match your current filter.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    setSearchQuery('');
                    setDecisionFilter('');
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredScenarios.map((scenario) => (
                  <ScenarioCard
                    key={scenario.id}
                    scenario={scenario}
                    decisionTitle={decisionMap[scenario.decisionId]?.title}
                    onToggleSave={handleToggleSave}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Scenario Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#292C27]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white border border-[#DDD7C9] rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#DDD7C9]">
              <h2 className="font-display text-xl font-bold text-[#292C27]">
                Add Scenario Option
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-2 rounded-xl text-[#77796F] hover:text-[#292C27] hover:bg-[#F3EFE5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateScenario} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#292C27] mb-1">
                  Parent Decision <span className="text-red-600">*</span>
                </label>
                <select
                  value={decisionId}
                  onChange={(e) => setDecisionId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                >
                  <option value="">Select a decision</option>
                  {decisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#292C27] mb-1">
                  Scenario Title <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter scenario title..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#292C27] mb-1">
                    Investment
                  </label>
                  <select
                    value={investment}
                    onChange={(e) => setInvestment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                  >
                    <option value="">Select</option>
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
                    value={timeHorizon}
                    onChange={(e) => setTimeHorizon(e.target.value)}
                    placeholder="Enter timeframe..."
                    className="w-full px-3 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#292C27] mb-1">
                    Risk Level
                  </label>
                  <select
                    value={risk}
                    onChange={(e) => setRisk(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                  >
                    <option value="">Select</option>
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
                    value={growthPotential}
                    onChange={(e) => setGrowthPotential(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                  >
                    <option value="">Select</option>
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
                  Notes / Expected Outcome
                </label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Describe assumptions or expected results..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Scenario
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ScenariosPage;
