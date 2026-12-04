import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, ShieldAlert, TrendingUp, Wallet, Bookmark } from 'lucide-react';
import Button from './Button';

export function ScenarioCard({
  scenario,
  decisionTitle,
  onToggleSave,
}) {
  const metrics = [
    { label: 'Investment', value: scenario.investment || 'Not set', icon: Wallet },
    { label: 'Time Horizon', value: scenario.timeHorizon || 'Not set', icon: Clock },
    { label: 'Risk', value: scenario.risk || 'Not set', icon: ShieldAlert },
    { label: 'Growth Potential', value: scenario.growthPotential || 'Not set', icon: TrendingUp },
  ];

  return (
    <article className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs hover:shadow-md hover:border-[#A8B395] transition-all duration-200 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          {decisionTitle ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#E9E4D8] text-[#292C27] truncate max-w-[80%]">
              {decisionTitle}
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#E9E4D8] text-[#292C27]">
              Scenario
            </span>
          )}

          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(scenario)}
              aria-label={scenario.saved ? 'Remove bookmark' : 'Bookmark scenario'}
              title={scenario.saved ? 'Shortlisted' : 'Shortlist scenario'}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                scenario.saved
                  ? 'bg-[#687653] text-white border-[#687653]'
                  : 'bg-[#F3EFE5] text-[#77796F] border-[#DDD7C9] hover:text-[#292C27]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <h3 className="font-display text-lg font-bold text-[#292C27]">
          {scenario.title}
        </h3>

        {scenario.summary && (
          <p className="mt-2 text-sm text-[#77796F] leading-relaxed line-clamp-3">
            {scenario.summary}
          </p>
        )}

        <dl className="mt-5 grid grid-cols-2 gap-2.5">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-xl border border-[#DDD7C9] bg-[#F3EFE5] px-3 py-2.5"
            >
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-[#77796F]">
                <Icon className="w-3.5 h-3.5 text-[#687653] shrink-0" />
                <span className="truncate">{label}</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#292C27] truncate">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-5 pt-4 border-t border-[#DDD7C9]/70 flex items-center justify-between gap-3">
        <Link
          to={`/comparison/${scenario.decisionId}`}
          className="text-xs font-medium text-[#687653] hover:text-[#566445] transition-colors"
        >
          Compare Path
        </Link>
        <Link to={`/scenarios/${scenario.id}`}>
          <Button variant="secondary" size="sm">
            View Details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>
    </article>
  );
}

export default ScenarioCard;
