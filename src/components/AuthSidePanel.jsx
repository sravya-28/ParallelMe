import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Compass } from 'lucide-react';
import Logo from './Logo';

/**
 * Calm editorial side panel for Login and Registration pages.
 */
export function AuthSidePanel({ mode = 'login' }) {
  return (
    <div className="hidden lg:flex lg:flex-col lg:justify-between bg-[#292C27] text-[#F3EFE5] p-10 xl:p-12 rounded-2xl relative overflow-hidden">
      <svg
        viewBox="0 0 360 360"
        fill="none"
        aria-hidden="true"
        className="absolute -right-14 -bottom-14 w-80 h-80 opacity-20 pointer-events-none"
      >
        <circle cx="180" cy="180" r="140" stroke="#A8B395" strokeWidth="1.5" strokeDasharray="6 6" />
        <circle cx="180" cy="180" r="92" stroke="#687653" strokeWidth="1.5" />
        <path d="M60 220 C140 220, 140 120, 240 120" stroke="#A8B395" strokeWidth="2" />
        <path d="M60 220 C150 220, 170 250, 270 250" stroke="#687653" strokeWidth="2" />
        <circle cx="240" cy="120" r="6" fill="#A8B395" />
        <circle cx="270" cy="250" r="6" fill="#687653" />
      </svg>

      <div>
        <Link to="/" className="inline-block">
          <Logo variant="light" showTagline />
        </Link>

        <div className="mt-12 max-w-md">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-[#A8B395]">
            <Compass className="w-3.5 h-3.5" />
            Decision Intelligence Workspace
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-[#F3EFE5]">
            {mode === 'login'
              ? 'Sign in to your decision workspace.'
              : 'Create your account to get started.'}
          </h2>
          <p className="mt-4 text-sm text-[#E9E4D8]/80 leading-relaxed">
            Organize your real decisions, structure alternative scenarios, compare outcomes,
            and track progress across dedicated modules.
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-10 flex items-center gap-2.5 text-xs text-[#A8B395]">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>
          Protected workspace • Only data you create is displayed in your account.
        </span>
      </div>
    </div>
  );
}

export default AuthSidePanel;
