import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export function Progress({ value = 0, color = 'var(--accent-pastel)', height = 10, className }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={cn('progress-track', className)} style={{ height }}>
      <motion.div
        className="h-full rounded-full"
        initial={false}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ backgroundColor: color }}
      />
    </div>
  );
}
