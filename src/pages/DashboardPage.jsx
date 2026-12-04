import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  GitBranch,
  PlusCircle,
  GitFork,
  Sparkles,
  History,
  TrendingUp,
  Clock,
  FolderOpen,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import SummaryCard from '../components/SummaryCard';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import { getCurrentUser } from '../services/authService';
import {
  getUserDecisions,
  getUserScenarios,
  getUserGoals,
  getUserActivity,
} from '../services/decisionService';

const QUICK_MODULES = [
  {
    title: 'My Scenarios',
    description: 'Inspect and organize all parallel paths across your decisions.',
    to: '/scenarios',
    icon: GitFork,
  },
  {
    title: 'AI Decision Assistant',
    description: 'Prepare prompts and review considerations for your active decisions.',
    to: '/assistant',
    icon: Sparkles,
  },
  {
    title: 'Decision History',
    description: 'Review your chronological decision log and past evaluations.',
    to: '/history',
    icon: History,
  },
  {
    title: 'Progress Tracking',
    description: 'Track measurable goals tied to your chosen future paths.',
    to: '/progress',
    icon: TrendingUp,
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const decisions = getUserDecisions();
  const scenarios = getUserScenarios();
  const goals = getUserGoals();
  const activity = getUserActivity();

  const savedScenariosCount = scenarios.filter((s) => s.saved).length;
  const firstName = user?.fullName?.split(' ')[0] || '';

  return (
    <DashboardLayout
      title={firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
      subtitle="Overview of your decisions, scenarios, and recent activity."
    >
      <div className="space-y-7">
        {/* Welcome / Quick Action Banner */}
        <section className="bg-[#292C27] text-[#F3EFE5] rounded-2xl p-6 sm:p-8 border border-[#3a3e37] shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A8B395]">
                Your Decisions. Multiple Futures.
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {decisions.length === 0
                  ? 'Begin your first decision evaluation'
                  : `You have ${decisions.length} active decision${decisions.length === 1 ? '' : 's'}`}
              </h2>
              <p className="text-sm sm:text-base text-[#E9E4D8]/85">
                {decisions.length === 0
                  ? 'Create a decision to start organizing parallel paths, comparing outcomes, and tracking progress.'
                  : 'Review your decision overview below or open a dedicated module from the sidebar.'}
              </p>
            </div>

            <div className="shrink-0">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/decisions/new')}
              >
                <PlusCircle className="w-4 h-4" />
                Create New Decision
              </Button>
            </div>
          </div>
        </section>

        {/* Real User Summary Counts */}
        <section aria-label="Workspace Summary">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
            <SummaryCard
              label="Total Decisions"
              value={decisions.length}
              meta={decisions.length === 0 ? 'No decisions yet' : 'Created by you'}
              iconName="GitBranch"
            />
            <SummaryCard
              label="Total Scenarios"
              value={scenarios.length}
              meta={scenarios.length === 0 ? 'No scenarios yet' : 'Across your decisions'}
              iconName="Layers"
            />
            <SummaryCard
              label="Saved Scenarios"
              value={savedScenariosCount}
              meta={savedScenariosCount === 0 ? 'None shortlisted' : 'Bookmarked paths'}
              iconName="BookmarkCheck"
            />
            <SummaryCard
              label="Active Goals"
              value={goals.length}
              meta={goals.length === 0 ? 'No goals tracked' : 'In progress tracking'}
              iconName="Target"
            />
          </div>
        </section>

        {/* User's Decisions Overview + Recent Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#292C27]">
                Your Decisions
              </h2>
              {decisions.length > 0 && (
                <Link
                  to="/history"
                  className="text-xs font-semibold text-[#687653] hover:text-[#566445]"
                >
                  View Full History
                </Link>
              )}
            </div>

            {decisions.length === 0 ? (
              <EmptyState
                icon={FolderOpen}
                title="You haven't created any decisions yet."
                description="Start by defining a real decision you are evaluating. You can attach parallel options and compare them side by side."
                actionLabel="Create First Decision"
                onAction={() => navigate('/decisions/new')}
              />
            ) : (
              <div className="space-y-3.5">
                {decisions.slice(0, 4).map((decision) => {
                  const count = scenarios.filter((s) => s.decisionId === decision.id).length;
                  return (
                    <article
                      key={decision.id}
                      className="bg-white border border-[#DDD7C9] rounded-2xl p-5 shadow-xs hover:border-[#A8B395] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {decision.category && (
                            <span className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-[#E9E4D8] text-[#292C27]">
                              {decision.category}
                            </span>
                          )}
                          <span className="text-xs text-[#77796F]">
                            {new Date(decision.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#292C27] truncate">
                          {decision.title}
                        </h3>
                        <p className="text-xs text-[#77796F]">
                          {count} scenario{count === 1 ? '' : 's'} attached
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <Link to={`/comparison/${decision.id}`}>
                          <Button variant="secondary" size="sm">
                            Compare
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#292C27]">
              Recent Activity
            </h2>

            {activity.length === 0 ? (
              <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 text-center shadow-xs">
                <Clock className="w-8 h-8 text-[#A8B395] mx-auto" />
                <p className="mt-3 text-sm font-semibold text-[#292C27]">
                  No activity recorded yet
                </p>
                <p className="mt-1 text-xs text-[#77796F]">
                  Actions you take—such as creating decisions, adding scenarios, or updating goals—will appear here.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-[#DDD7C9] rounded-2xl p-5 shadow-xs">
                <ul className="divide-y divide-[#DDD7C9]">
                  {activity.slice(0, 6).map((item) => (
                    <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-sm font-medium text-[#292C27]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#77796F]">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Navigation to Separate Modules */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#292C27]">
              Explore Workspace Modules
            </h2>
            <p className="text-sm text-[#77796F]">
              Each module lives on its own dedicated page for focused work.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {QUICK_MODULES.map(({ title, description, to, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="bg-white border border-[#DDD7C9] rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-[#A8B395] transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] text-[#687653] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#292C27] flex items-center justify-between gap-2">
                    <span>{title}</span>
                    <ArrowRight className="w-4 h-4 text-[#77796F] group-hover:text-[#687653] group-hover:translate-x-0.5 transition-all" />
                  </h3>
                  <p className="mt-1.5 text-xs text-[#77796F] leading-relaxed">
                    {description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default DashboardPage;
