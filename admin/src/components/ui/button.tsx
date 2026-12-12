import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24569A] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[var(--theme-accent,#8C6B38)] text-white shadow-xs hover:opacity-90',
        teal: 'bg-[var(--theme-primary,#1E2A32)] text-white shadow-xs hover:opacity-90',
        navy: 'bg-[var(--theme-primary,#1E2A32)] text-white shadow-xs hover:opacity-90',
        secondary: 'bg-[var(--theme-bg,#FAF8F4)] text-[var(--theme-primary,#1E2A32)] border border-border hover:opacity-90 dark:bg-muted dark:text-foreground',
        outline: 'border border-input bg-card hover:bg-[var(--theme-bg,#FAF8F4)] dark:hover:bg-muted text-foreground',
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
