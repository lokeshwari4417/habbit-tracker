import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva('pill', {
  variants: {
    variant: {
      accent: 'pill-accent',
      pink: 'pill-pink',
      lavender: 'pill-lavender',
      sage: 'pill-sage',
      peach: 'pill-peach',
      butter: 'pill-butter',
      neutral: 'pill-neutral',
    },
  },
  defaultVariants: {
    variant: 'neutral',
  },
});

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
