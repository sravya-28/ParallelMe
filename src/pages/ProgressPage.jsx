import React, { useState } from 'react';
import { TrendingUp, Plus, Trash2, X, AlertCircle, Calendar } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import {
  getUserDecisions,
  getUserGoals,
  createGoal,
  updateGoalProgress,
  deleteGoal,
} from '../services/decisionService';

export function ProgressPage() {
  const decisions = getUserDecisions();
  const [goals, setGoals] = useState(() => getUserGoals());
  const [modalOpen, setModalOpen] = useState(false);

  // Completely empty initial form fields
  const [title, setTitle] = useState('');
  const [decisionId, setDecisionId] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const decisionTitleMap = decisions.reduce((acc, d) => {
    acc[d.id] = d.title;
    return acc;
  }, {});

  const resetForm = () => {
    setTitle('');
    setDecisionId('');
    setTargetDate('');
    setNotes('');
    setFormError('');
  };

  const handleCreateGoal = (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter a goal title.');
      return;
    }

    try {
      createGoal({
        title,
        decisionId,
        targetDate,
        progress: 0,
        notes,
      });
      setGoals(getUserGoals());
      resetForm();
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Unable to create goal.');
    }
  };

  const handleProgressChange = (goalId, nextValue) => {
    updateGoalProgress(goalId, nextValue);
    setGoals(getUserGoals());
  };

  const handleDeleteGoal = (goalId) => {
    deleteGoal(goalId);
    setGoals(getUserGoals());
  };

  return (
    <DashboardLayout
      title="Progress Tracking"
      subtitle="Monitor real milestones tied to your decisions and chosen paths."
      action={
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
        >
          <Plus className="w-4 h-4" />
          New Goal
        </Button>
      }
    >
      <div className="space-y-6">
        {goals.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="Start tracking your first goal."
            description="Turn your chosen direction into a measurable goal and update your progress as you hit real-world milestones."
            actionLabel="Add First Goal"
            onAction={() => {
              resetForm();
              setModalOpen(true);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {goals.map((goal) => (
              <article
                key={goal.id}
                className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {goal.decisionId && decisionTitleMap[goal.decisionId] && (
                      <span className="inline-flex px-2.5 py-0.5 rounded-lg text-xs font-medium bg-[#E9E4D8] text-[#292C27] mb-2">
                        {decisionTitleMap[goal.decisionId]}
                      </span>
                    )}
                    <h2 className="font-display text-lg font-bold text-[#292C27]">
                      {goal.title}
                    </h2>
                    {goal.targetDate && (
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#77796F]">
                        <Calendar className="w-3.5 h-3.5 text-[#687653]" />
                        Target: {goal.targetDate}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteGoal(goal.id)}
                    aria-label="Delete goal"
                    className="p-2 rounded-xl text-[#77796F] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {goal.notes && (
                  <p className="text-sm text-[#77796F] leading-relaxed">{goal.notes}</p>
                )}

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="text-[#77796F]">Completion</span>
                    <span className="text-[#687653]">{goal.progress}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-[#E9E4D8] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#687653] transition-all duration-200"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <label className="text-xs text-[#77796F] shrink-0" htmlFor={`slider-${goal.id}`}>
                    Update:
                  </label>
                  <input
                    id={`slider-${goal.id}`}
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={goal.progress}
                    onChange={(e) => handleProgressChange(goal.id, Number(e.target.value))}
                    className="flex-1 accent-[#687653] cursor-pointer"
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Add Goal Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#292C27]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white border border-[#DDD7C9] rounded-2xl max-w-md w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#DDD7C9]">
              <h2 className="font-display text-xl font-bold text-[#292C27]">
                Create Progress Goal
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

            <form onSubmit={handleCreateGoal} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#292C27] mb-1">
                  Goal Title <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter goal title..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                />
              </div>

              {decisions.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-[#292C27] mb-1">
                    Linked Decision (Optional)
                  </label>
                  <select
                    value={decisionId}
                    onChange={(e) => setDecisionId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                  >
                    <option value="">None</option>
                    {decisions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#292C27] mb-1">
                  Target Date (Optional)
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#292C27] mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Define success criteria..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Goal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ProgressPage;
