import React from 'react';
import { ArrowRight } from 'lucide-react';
import Button from './Button';

/**
 * Reusable warm-beige/white empty state card with icon, message, and CTA action.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}) {
  return (
    <div className="bg-white border border-[#DDD7C9] rounded-2xl p-8 sm:p-10 text-center shadow-xs">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#F3EFE5] border border-[#DDD7C9] text-[#687653] flex items-center justify-center mx-auto">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h2 className="mt-4 font-display text-lg sm:text-xl font-bold text-[#292C27]">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm text-[#77796F] max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {(actionLabel || secondaryLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <Button variant="primary" size="md" onClick={onAction}>
              {actionLabel}
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <Button variant="secondary" size="md" onClick={onSecondaryAction}>
              {secondaryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
