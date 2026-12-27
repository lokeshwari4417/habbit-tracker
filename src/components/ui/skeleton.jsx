import React from 'react';
import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }) {
  return <div className={cn('skeleton-shimmer h-4 w-full', className)} {...props} />;
}
