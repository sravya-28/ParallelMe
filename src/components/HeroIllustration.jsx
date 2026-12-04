import React from 'react';
import { GitBranch, Compass, ShieldCheck, TrendingUp } from 'lucide-react';

/**
 * Abstract visual illustration showing how a single decision branches into
 * structured evaluation paths without relying on fake user or scenario data.
 */
export function HeroIllustration() {
  return (
    <div className="relative bg-white border border-[#DDD7C9] rounded-2xl p-5 sm:p-7 shadow-sm">
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#DDD7C9]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#292C27] text-[#F3EFE5] flex items-center justify-center">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#292C27]">Multi-Path Architecture</p>
            <p className="text-[11px] text-[#77796F]">Structured scenario workspace</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F3EFE5] text-[#687653] border border-[#DDD7C9]">
          Parallel Evaluation
        </span>
      </div>

      {/* Origin Node */}
      <div className="mt-5 flex justify-center">
        <div className="bg-[#292C27] text-[#F3EFE5] rounded-xl px-5 py-3 text-center max-w-xs w-full shadow-xs">
          <p className="text-[10px] uppercase tracking-wider text-[#A8B395] font-semibold">
            Your Decision Input
          </p>
          <p className="mt-1 text-sm font-semibold">
            Define Context, Constraints & Horizon
          </p>
        </div>
      </div>

      {/* Branching SVG Connectors */}
      <div className="w-full overflow-hidden my-1" aria-hidden="true">
        <svg
          viewBox="0 0 420 56"
          className="w-full h-12 sm:h-14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <path d="M210 0 C210 26, 70 22, 70 56" stroke="#DDD7C9" strokeWidth="2" />
          <path
            d="M210 0 L210 56"
            stroke="#687653"
            strokeWidth="2.5"
            strokeDasharray="4 4"
          />
          <path d="M210 0 C210 26, 350 22, 350 56" stroke="#DDD7C9" strokeWidth="2" />
          <circle cx="210" cy="4" r="3.5" fill="#687653" />
          <circle cx="70" cy="52" r="3" fill="#A8B395" />
          <circle cx="210" cy="52" r="3.5" fill="#687653" />
          <circle cx="350" cy="52" r="3" fill="#A8B395" />
        </svg>
      </div>

      {/* Abstract Evaluation Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#DDD7C9] bg-[#F3EFE5]/60 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#77796F]">Branch 01</span>
            <Compass className="w-4 h-4 text-[#687653]" />
          </div>
          <p className="mt-2 font-display font-bold text-sm text-[#292C27]">Scenario Modeling</p>
          <p className="mt-1 text-xs text-[#77796F]">Structure custom options & assumptions</p>
        </div>

        <div className="rounded-xl border border-[#687653] bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#687653]">Branch 02</span>
            <ShieldCheck className="w-4 h-4 text-[#687653]" />
          </div>
          <p className="mt-2 font-display font-bold text-sm text-[#292C27]">Trade-Off Matrix</p>
          <p className="mt-1 text-xs text-[#77796F]">Weigh investment, time & risk side by side</p>
        </div>

        <div className="rounded-xl border border-[#DDD7C9] bg-[#F3EFE5]/60 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#77796F]">Branch 03</span>
            <TrendingUp className="w-4 h-4 text-[#687653]" />
          </div>
          <p className="mt-2 font-display font-bold text-sm text-[#292C27]">Goal Execution</p>
          <p className="mt-1 text-xs text-[#77796F]">Track real progress after you commit</p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[#DDD7C9] flex items-center justify-between text-xs text-[#77796F]">
        <span>Built around your real decisions and goals</span>
        <span className="font-semibold text-[#292C27]">ParallelMe</span>
      </div>
    </div>
  );
}

export default HeroIllustration;
