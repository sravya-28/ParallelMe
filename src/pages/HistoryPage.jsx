import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { History, Trash2, ArrowRight, Clock } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import {
  getUserDecisions,
  getUserScenarios,
  getUserActivity,
  deleteDecision,
} from '../services/decisionService';

export function HistoryPage() {
  const navigate = useNavigate();
  const [decisions, setDecisions] = useState(() => getUserDecisions());
  const [scenarios, setScenarios] = useState(() => getUserScenarios());
  const [activity, setActivity] = useState(() => getUserActivity());

  const handleDeleteDecision = (decisionId) => {
    deleteDecision(decisionId);
    setDecisions(getUserDecisions());
    setScenarios(getUserScenarios());
    setActivity(getUserActivity());
  };

  return (
    <DashboardLayout
      title="Decision History"
      subtitle="Chronological archive of the decisions and activity you have recorded."
    >
      <div className="space-y-6">
        {decisions.length === 0 && activity.length === 0 ? (
          <EmptyState
            icon={History}
            title="Your decision history will appear here."
            description="Every decision you create and every scenario or progress update you log is preserved here for future replay."
            actionLabel="Create New Decision"
            onAction={() => navigate('/decisions/new')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Decisions Archive */}
            <section className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#292C27]">
                Recorded Decisions ({decisions.length})
              </h2>

              {decisions.length === 0 ? (
                <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 text-sm text-[#77796F]">
                  No active decisions remain in your archive.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {decisions.map((decision) => {
                    const count = scenarios.filter((s) => s.decisionId === decision.id).length;
                    return (
                      <article
                        key={decision.id}
                        className="bg-white border border-[#DDD7C9] rounded-2xl p-5 shadow-xs space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              {decision.category && (
                                <span className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-[#E9E4D8] text-[#292C27]">
                                  {decision.category}
                                </span>
                              )}
                              <span className="text-xs text-[#77796F]">
                                Created {new Date(decision.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <h3 className="mt-2 font-display text-lg font-bold text-[#292C27]">
                              {decision.title}
                            </h3>
                            {decision.context && (
                              <p className="mt-1 text-sm text-[#77796F]">{decision.context}</p>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#DDD7C9]/70 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs text-[#77796F]">
                            {count} scenario{count === 1 ? '' : 's'}
                            {decision.timeHorizon ? ` • Horizon: ${decision.timeHorizon}` : ''}
                          </span>

                          <div className="flex items-center gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleDeleteDecision(decision.id)}
                              className="text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove
                            </Button>
                            <Link to={`/comparison/${decision.id}`}>
                              <Button variant="primary" size="sm">
                                Open Comparison
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Chronological Activity Log */}
            <section className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#292C27]">
                  Activity Timeline
                </h2>
                <Clock className="w-4 h-4 text-[#687653]" />
              </div>

              <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs">
                <ol className="relative border-l-2 border-[#DDD7C9] ml-2 space-y-5">
                  {activity.map((event) => (
                    <li key={event.id} className="pl-5 relative">
                      <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-[#687653] border-2 border-white" />
                      <p className="text-sm font-medium text-[#292C27]">{event.title}</p>
                      <p className="mt-0.5 text-xs text-[#77796F]">
                        {new Date(event.createdAt).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default HistoryPage;
