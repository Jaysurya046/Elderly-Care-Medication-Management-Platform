import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from './utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'senior';
  size?: 'default' | 'sm' | 'lg' | 'senior-xl';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'default', asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';

    const baseStyles =
      'inline-flex items-center justify-center rounded-[4px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none';

    const variantStyles = {
      primary: 'bg-[#1B4332] text-[#FBF8F1] border border-[#143326] hover:bg-[#143326] focus-visible:ring-[#1B4332]',
      secondary: 'bg-[#EFE8D7] text-[#1E1B18] border border-[#C6BBA5] hover:bg-[#E5DCC7] focus-visible:ring-[#575046]',
      outline: 'border border-[#2C2621] bg-[#FBF8F1] text-[#1E1B18] hover:bg-[#F2ECE0] focus-visible:ring-[#2C2621]',
      danger: 'bg-[#A63A1E] text-[#FBF8F1] border border-[#822B14] hover:bg-[#8C2F17] focus-visible:ring-[#A63A1E]',
      ghost: 'hover:bg-[#EFE8D7] text-[#1E1B18] focus-visible:ring-[#575046]',
      // High contrast senior mode: 48px+ touch targets, crisp ink border
      senior:
        'bg-[#1B4332] text-[#FBF8F1] hover:bg-[#143326] text-xl font-bold border-2 border-[#0F291E] focus-visible:ring-[#1B4332] active:scale-[0.99]',
    };

    const sizeStyles = {
      default: 'h-11 px-4 py-2 text-base min-h-[44px] min-w-[44px]',
      sm: 'h-9 px-3 text-sm min-h-[40px]',
      lg: 'h-13 px-6 text-lg min-h-[48px] min-w-[48px]',
      // Senior Mode sizing: massive 60px height, 20px+ font
      'senior-xl': 'h-16 px-8 text-xl min-h-[60px] min-w-[60px] gap-3',
    };

    return (
      <Comp
        ref={ref}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
