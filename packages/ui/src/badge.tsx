import * as React from 'react';
import { cn } from './utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'critical' | 'outline';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const styles = {
    default: 'bg-[#EFE9DA] text-[#2C2621] border-[#C9BFA9]',
    success: 'bg-[#E7F0EA] text-[#1B4332] border-[#9BB9A7]',
    warning: 'bg-[#FAF0DC] text-[#7D4A10] border-[#D8B982]',
    danger: 'bg-[#F9E6E0] text-[#9E3219] border-[#DDA696]',
    critical: 'bg-[#9E3219] text-[#FBF8F1] font-bold border-[#73210E]',
    outline: 'border border-[#575046] text-[#1E1B18] bg-transparent',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[3px] text-xs font-semibold tracking-wide border select-none',
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
