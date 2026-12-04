import React from 'react';

/**
 * ParallelMe brand mark with an infinity-inspired branching path icon.
 */
export function Logo({ variant = 'dark', size = 'md', showTagline = false }) {
  const isLight = variant === 'light';
  const textColor = isLight ? 'text-[#F3EFE5]' : 'text-[#292C27]';
  const subColor = isLight ? 'text-[#A8B395]' : 'text-[#77796F]';
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-10 w-10' : 'h-9 w-9';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          isLight
            ? 'bg-[#687653] text-[#FFFFFF] shadow-sm'
            : 'bg-[#292C27] text-[#F3EFE5] shadow-sm'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="w-5 h-5"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Infinity-inspired continuous parallel loop */}
          <path
            d="M11.2 11C8.328 11 6 13.239 6 16C6 18.761 8.328 21 11.2 21C14.5 21 17.5 11 20.8 11C23.672 11 26 13.239 26 16C26 18.761 23.672 21 20.8 21C17.5 21 14.5 11 11.2 11Z"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="11.2" cy="16" r="1.4" fill="#A8B395" />
          <circle cx="20.8" cy="16" r="1.4" fill="#A8B395" />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-tight text-lg ${textColor}`}>
          Parallel<span className={isLight ? 'text-[#A8B395]' : 'text-[#687653]'}>Me</span>
        </span>
        {showTagline && (
          <span className={`text-[11px] font-medium mt-0.5 ${subColor}`}>
            Your Decisions. Multiple Futures.
          </span>
        )}
      </div>
    </div>
  );
}

export default Logo;
