import React from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, children, hover = false, ...props }) {
  return (
    <div
      className={cn('card', hover && 'card-hover', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }) {
  return (
    <div className={cn('flex items-center justify-between gap-3 mb-4', className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }) {
  return (
    <h3 className={cn('font-serif font-semibold text-lg leading-tight', className)} {...props}>
      {children}
    </h3>
  );
}
