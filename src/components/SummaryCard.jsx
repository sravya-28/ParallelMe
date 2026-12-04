import React from 'react';
import { GitBranch, Layers, BookmarkCheck, Target } from 'lucide-react';

const ICON_MAP = {
  GitBranch,
  Layers,
  BookmarkCheck,
  Target,
};

export function SummaryCard({ label, value, meta, iconName = 'GitBranch' }) {
  const Icon = ICON_MAP[iconName] || GitBranch;

  return (
    <div className="bg-white border border-[#DDD7C9] rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-[#A8B395] transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#77796F]">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-[#292C27]">
            {value}
          </p>
          {meta && (
            <p className="mt-1.5 text-xs text-[#77796F]">{meta}</p>
          )}
        </div>
        <div className="w-10 h-10 rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] flex items-center justify-center text-[#687653] shrink-0">
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default SummaryCard;
