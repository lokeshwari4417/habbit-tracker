import React from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { ShadcnDialog } from '@/components/ui/dialog';
import { LottieBadge } from '@/components/MotionPrimitives';
import { sparkleBloomLottie } from '@/assets/lottieAnimations';

export function ProgressBar({ value = 0, color = 'var(--accent-pastel)', height = 10 }) {
  return <Progress value={value} color={color} height={height} />;
}

export function CheckBox({ checked, onClick, label, color }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.82 }}
      whileHover={{ scale: 1.08 }}
      aria-label={label || 'Toggle completion'}
      className={`check-btn ${checked ? 'checked' : ''}`}
      style={
        checked && color
          ? {
              backgroundColor: color,
              borderColor: color,
              boxShadow: `0 3px 10px color-mix(in srgb, ${color} 55%, transparent)`,
            }
          : undefined
      }
    >
      {checked && (
        <motion.span
          initial={{ scale: 0, rotate: -25 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 520, damping: 22 }}
          className="inline-flex"
        >
          <Check size={14} strokeWidth={3} />
        </motion.span>
      )}
    </motion.button>
  );
}

export function EmptyState({ icon: Icon, title, description, action, lottie }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="text-center py-9 px-5 rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-subtle)]"
    >
      <div className="flex justify-center mb-2">
        {lottie ? (
          <LottieBadge animationData={sparkleBloomLottie} size={64} />
        ) : Icon ? (
          <div className="w-12 h-12 rounded-2xl bg-[var(--bg-card)] inline-flex items-center justify-center text-[var(--text-secondary)] shadow-soft">
            <Icon size={22} />
          </div>
        ) : null}
      </div>
      <h4 className="font-serif text-lg font-semibold mb-1">{title}</h4>
      <p className="text-[var(--text-secondary)] text-sm max-w-sm mx-auto">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}

export function Modal({ open, onClose, title, children }) {
  return (
    <ShadcnDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose?.();
      }}
      title={title}
    >
      {children}
    </ShadcnDialog>
  );
}

export function MiniBarChart({ data, height = 160, barColor = 'var(--lavender)' }) {
  if (!data || data.length === 0) return null;
  const maxVal = Math.max(100, ...data.map((d) => d.value));

  return (
    <div className="w-full">
      <div
        className="flex items-end pt-3 border-b border-[var(--border-color)]"
        style={{ gap: data.length > 15 ? 4 : 10, height }}
      >
        {data.map((item, idx) => {
          const pct = Math.round((item.value / maxVal) * 100);
          return (
            <div
              key={idx}
              title={`${item.label}: ${item.displayValue ?? item.value}`}
              className="flex-1 flex flex-col items-center h-full justify-end"
            >
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(4, pct)}%` }}
                transition={{ duration: 0.55, delay: Math.min(idx * 0.015, 0.3), ease: [0.22, 1, 0.36, 1] }}
                style={{
                  width: '100%',
                  maxWidth: 32,
                  background: item.color || barColor,
                  borderRadius: '8px 8px 3px 3px',
                  opacity: item.value === 0 ? 0.25 : 0.92,
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex mt-1.5" style={{ gap: data.length > 15 ? 4 : 10 }}>
        {data.map((item, idx) => (
          <div
            key={idx}
            className="flex-1 text-center text-[var(--text-muted)] truncate"
            style={{ fontSize: data.length > 15 ? '0.68rem' : '0.76rem' }}
          >
            {item.shortLabel ?? item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
