import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs sm:text-[13px] font-bold tracking-tight transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142746]/40 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#142746] text-white shadow-sm hover:bg-[#1E3A63]',
        teal: 'bg-[#0F766E] text-white shadow-sm hover:bg-[#0D5F59]',
        navy: 'bg-[#1D4ED8] text-white shadow-sm hover:bg-[#1E40AF]',
        amber: 'bg-amber-600 text-white shadow-sm hover:bg-amber-700',
        secondary:
          'bg-slate-100 text-[#0F172A] border border-slate-200 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-white dark:border-slate-700',
        outline:
          'border border-slate-300 bg-white text-[#142746] shadow-2xs hover:bg-slate-50 hover:border-[#142746]/40 dark:border-border dark:bg-card dark:text-slate-100 dark:hover:bg-muted',
        destructive: 'bg-rose-600 text-white shadow-sm hover:bg-rose-700',
        ghost: 'text-[#1E293B] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-lg px-3 text-xs',
        lg: 'h-10 rounded-lg px-5 text-sm',
        icon: 'h-8 w-8 p-0 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  )
);
Button.displayName = 'Button';
