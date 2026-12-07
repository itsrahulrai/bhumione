import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24569A] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#F28C00] text-white shadow-xs hover:bg-[#d97d00]',
        teal: 'bg-[#24569A] text-white shadow-xs hover:bg-[#1d4680]',
        navy: 'bg-[#142746] text-white shadow-xs hover:bg-[#0f1e36]',
        secondary: 'bg-[#F5F7FB] text-[#142746] border border-border hover:bg-slate-200/70 dark:bg-muted dark:text-foreground',
        outline: 'border border-input bg-card hover:bg-[#F5F7FB] dark:hover:bg-muted text-foreground',
        destructive: 'bg-rose-600 text-white shadow-xs hover:bg-rose-700',
        ghost: 'hover:bg-muted text-foreground',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-5',
        icon: 'h-8 w-8 p-0 rounded-md',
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
