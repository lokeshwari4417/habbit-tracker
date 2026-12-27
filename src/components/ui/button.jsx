import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold text-sm transition-all duration-150 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[var(--accent-strong)] text-white shadow-[0_6px_16px_var(--accent-glow)] hover:opacity-95 hover:-translate-y-0.5',
        soft: 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--border-color)] hover:-translate-y-0.5',
        pink: 'bg-[var(--pink-bg)] text-[var(--pink-text)] hover:-translate-y-0.5',
        lavender: 'bg-[var(--lavender-bg)] text-[var(--lavender-text)] hover:-translate-y-0.5',
        sage: 'bg-[var(--sage-bg)] text-[var(--sage-text)] hover:-translate-y-0.5',
        peach: 'bg-[var(--peach-bg)] text-[var(--peach-text)] hover:-translate-y-0.5',
        danger: 'bg-[var(--danger-bg)] text-[var(--danger-text)] hover:-translate-y-0.5',
        ghost: 'hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
      },
      size: {
        default: 'px-4 py-2.5',
        sm: 'px-3 py-1.5 text-xs rounded-lg',
        lg: 'px-6 py-3 text-base rounded-2xl',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
