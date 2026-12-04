import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  GitCompareArrows,
  Plus,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lightbulb,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import {
  fetchDecisionComparisonData,
  saveGeneratedScenarios,
  deleteScenario,
} from '../services/decisionService';
import { generateScenariosWithGemini } from '../services/geminiService';

const LEVEL_SCORE = {
  Low: 1,
  Medium: 2,
  High: 3,
  'Very High': 4,
};

export function ComparisonPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [decision, setDecision] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState('');

  const loadComparison = async () => {
    setLoading(true);
    try {
      const res = await fetchDecisionComparisonData(id);
      setDecision(res.decision);
      setScenarios(res.scenarios || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComparison();
  }, [id]);

  const handleGenerateNow = async () => {
    if (!decision) return;
    setAiError('');
    setGenerating(true);
    try {
      const { scenarios: generated } = await generateScenariosWithGemini(
        decision,
        decision.clarifications || []
      );
      await saveGeneratedScenarios({
        decisionId: decision.id,
        scenarios: generated,
      });
      await loadComparison();
    } catch (err) {
      setAiError(err.message || 'Could not generate scenarios with Gemini.');
    } finally {
      setGenerating(false);
    }
  };

  const handleRejectSavedScenario = async (scenarioId) => {
    deleteScenario(scenarioId);
    setScenarios((prev) => prev.filter((s) => s.id !== scenarioId));
  };

  if (loading) {
    return (
      <DashboardLayout
        title="Scenario Comparison"
        subtitle="Loading decision comparison..."
      >
        <div className="bg-white border border-[#DDD7C9] rounded-2xl p-10 flex items-center justify-center gap-3 text-sm text-[#77796F]">
          <Loader2 className="w-4 h-4 animate-spin text-[#687653]" />
          <span>Loading comparison...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (!decision) {
    return (
      <DashboardLayout
        title="Scenario Comparison"
        subtitle="Compare your alternative scenarios side by side."
      >
        <EmptyState
          icon={GitCompareArrows}
          title="Decision not found"
          description="Select one of your created decisions to compare its scenarios."
          actionLabel="View Dashboard"
          onAction={() => navigate('/dashboard')}
        />
      </DashboardLayout>
    );
  }

  const chartData = scenarios.map((scn) => ({
    name: scn.title.length > 18 ? `${scn.title.slice(0, 18)}…` : scn.title,
    Investment: LEVEL_SCORE[scn.investment] || 0,
    Risk: LEVEL_SCORE[scn.risk] || 0,
    Growth: LEVEL_SCORE[scn.growthPotential] || 0,
  }));

  const hasChartValues = chartData.some(
    (d) => d.Investment > 0 || d.Risk > 0 || d.Growth > 0
  );

  return (
    <DashboardLayout
      title="Scenario Comparison"
      subtitle={decision.title}
      action={
        <Button variant="secondary" size="sm" onClick={() => navigate('/scenarios')}>
          <ArrowLeft className="w-4 h-4" />
          My Scenarios
        </Button>
      }
    >
      <div className="space-y-6">
        {aiError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        {/* Decision Overview Header */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {decision.category && (
                  <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-medium bg-[#E9E4D8] text-[#292C27]">
                    {decision.category}
                  </span>
                )}
                {decision.timeHorizon && (
                  <span className="text-xs text-[#77796F]">
                    Horizon: {decision.timeHorizon}
                  </span>
                )}
              </div>
              <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#292C27]">
                {decision.title}
              </h2>
              {decision.context && (
                <p className="mt-1.5 text-sm text-[#77796F]">{decision.context}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button
                variant="primary"
                size="sm"
                loading={generating}
                onClick={handleGenerateNow}
              >
                <Sparkles className="w-4 h-4" />
                {generating ? 'Generating...' : 'Generate AI Scenarios'}
              </Button>
              <Link to="/scenarios">
                <Button variant="secondary" size="sm">
                  <Plus className="w-4 h-4" />
                  Manage Scenarios
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {scenarios.length === 0 ? (
          <EmptyState
            icon={GitCompareArrows}
            title="No scenarios attached to this decision yet."
            description="Click Generate AI Scenarios above to let Gemini explore 3–4 paths for this decision, or add an optional manual scenario under My Scenarios."
            actionLabel="Generate AI Scenarios"
            onAction={handleGenerateNow}
            secondaryLabel="Go to My Scenarios"
            onSecondaryAction={() => navigate('/scenarios')}
          />
        ) : (
          <>
            {/* Scenario Cards Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {scenarios.map((scn) => {
                const advantages = scn.advantages?.length ? scn.advantages : scn.upsides || [];
                const disadvantages = scn.disadvantages?.length
                  ? scn.disadvantages
                  : scn.considerations || [];

                return (
                  <article
                    key={scn.id}
                    className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[#E9E4D8] text-[#292C27]">
                          {scn.source === 'ai' ? (
                            <>
                              <Sparkles className="w-3 h-3 text-[#687653]" />
                              AI Generated
                            </>
                          ) : (
                            'Custom Option'
                          )}
                        </span>

                        <div className="flex items-center gap-3">
                          <Link
                            to={`/scenarios/${scn.id}`}
                            className="text-xs font-semibold text-[#687653] hover:text-[#566445]"
                          >
                            Edit / Details
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRejectSavedScenario(scn.id)}
                            aria-label={`Remove ${scn.title}`}
                            className="text-xs text-[#77796F] hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>

                      <h3 className="font-display text-lg font-bold text-[#292C27]">
                        {scn.title}
                      </h3>

                      {scn.summary && (
                        <p className="text-sm text-[#77796F] leading-relaxed">
                          {scn.summary}
                        </p>
                      )}

                      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-2.5">
                          <dt className="text-[#77796F]">Investment</dt>
                          <dd className="mt-0.5 font-semibold text-[#292C27]">
                            {scn.investment || '—'}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-2.5">
                          <dt className="text-[#77796F]">Time Horizon</dt>
                          <dd className="mt-0.5 font-semibold text-[#292C27]">
                            {scn.timeHorizon || '—'}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-2.5">
                          <dt className="text-[#77796F]">Risk</dt>
                          <dd className="mt-0.5 font-semibold text-[#292C27]">
                            {scn.risk || '—'}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-2.5">
                          <dt className="text-[#77796F]">Growth</dt>
                          <dd className="mt-0.5 font-semibold text-[#687653]">
                            {scn.growthPotential || '—'}
                          </dd>
                        </div>
                      </dl>

                      {scn.reasoning && (
                        <div className="rounded-xl bg-[#F3EFE5]/80 border border-[#DDD7C9] p-3.5 space-y-1">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#687653] flex items-center gap-1">
                            <Lightbulb className="w-3.5 h-3.5" />
                            Reasoning
                          </p>
                          <p className="text-xs sm:text-sm text-[#292C27] leading-relaxed">
                            {scn.reasoning}
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {advantages.length > 0 && (
                          <div>
                            <p className="font-semibold uppercase tracking-wider text-[#687653] mb-1">
                              Advantages
                            </p>
                            <ul className="space-y-1 text-[#292C27]">
                              {advantages.map((item, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#687653] shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {disadvantages.length > 0 && (
                          <div>
                            <p className="font-semibold uppercase tracking-wider text-[#77796F] mb-1">
                              Disadvantages
                            </p>
                            <ul className="space-y-1 text-[#77796F] list-disc pl-4">
                              {disadvantages.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {scn.challenges?.length > 0 && (
                        <div className="text-xs">
                          <p className="font-semibold uppercase tracking-wider text-[#77796F] mb-1 flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            Potential Challenges
                          </p>
                          <ul className="space-y-1 text-[#77796F] list-disc pl-4">
                            {scn.challenges.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Side-by-Side Comparison Matrix */}
            <section className="bg-white border border-[#DDD7C9] rounded-2xl overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-[#DDD7C9]">
                <h3 className="font-display text-lg font-bold text-[#292C27]">
                  Comparison Matrix ({scenarios.length} Scenario{scenarios.length === 1 ? '' : 's'})
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F3EFE5] border-b border-[#DDD7C9]">
                      <th className="py-3.5 px-5 font-semibold text-[#77796F] w-44">
                        Dimension
                      </th>
                      {scenarios.map((scn) => (
                        <th key={scn.id} className="py-3.5 px-5 font-display font-bold text-[#292C27]">
                          <Link
                            to={`/scenarios/${scn.id}`}
                            className="hover:text-[#687653] transition-colors"
                          >
                            {scn.title}
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDD7C9]">
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#77796F]">Investment</td>
                      {scenarios.map((scn) => (
                        <td key={scn.id} className="py-3.5 px-5 text-[#292C27] font-medium">
                          {scn.investment || '—'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#77796F]">Time Horizon</td>
                      {scenarios.map((scn) => (
                        <td key={scn.id} className="py-3.5 px-5 text-[#292C27] font-medium">
                          {scn.timeHorizon || '—'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#77796F]">Risk Level</td>
                      {scenarios.map((scn) => (
                        <td key={scn.id} className="py-3.5 px-5 text-[#292C27] font-medium">
                          {scn.risk || '—'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#77796F]">Growth Potential</td>
                      {scenarios.map((scn) => (
                        <td key={scn.id} className="py-3.5 px-5 text-[#687653] font-semibold">
                          {scn.growthPotential || '—'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#77796F] align-top">Assumptions</td>
                      {scenarios.map((scn) => (
                        <td key={scn.id} className="py-3.5 px-5 text-[#77796F] align-top text-xs">
                          {scn.assumptions?.length > 0
                            ? scn.assumptions.join(' • ')
                            : '—'}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recharts Visualization */}
            {hasChartValues && (
              <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs">
                <div className="mb-4">
                  <h3 className="font-display text-lg font-bold text-[#292C27]">
                    Attribute Profile (1 = Low, 4 = Very High)
                  </h3>
                  <p className="text-xs text-[#77796F]">
                    Visualizing estimated investment, risk, and growth potential across your scenarios.
                  </p>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DDD7C9" />
                      <XAxis dataKey="name" tick={{ fill: '#292C27', fontSize: 12 }} />
                      <YAxis domain={[0, 4]} ticks={[1, 2, 3, 4]} tick={{ fill: '#77796F', fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#DDD7C9',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="Investment" fill="#A8B395" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Risk" fill="#292C27" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Growth" fill="#687653" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default ComparisonPage;
