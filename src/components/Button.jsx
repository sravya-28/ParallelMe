import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#687653] text-white hover:bg-[#566445] active:bg-[#4b583c] border border-transparent shadow-sm',
  secondary:
    'bg-white text-[#292C27] hover:bg-[#E9E4D8] border border-[#DDD7C9] shadow-xs',
  beige:
    'bg-[#E9E4D8] text-[#292C27] hover:bg-[#DDD7C9] border border-[#DDD7C9]',
  dark:
    'bg-[#292C27] text-[#F3EFE5] hover:bg-[#383c35] border border-transparent shadow-sm',
  ghost:
    'bg-transparent text-[#292C27] hover:bg-[#E9E4D8]/70 border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs font-medium rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-sm font-semibold rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-sm sm:text-base font-semibold rounded-xl gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  onClick,
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#687653] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFE5] disabled:opacity-60 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}

export default Button;
