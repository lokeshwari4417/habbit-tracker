import React, { memo, useEffect, useRef } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'motion/react';
import { Lottie } from 'lottie-react';
import { Sparkles, X } from 'lucide-react';
import { useApp, useToast } from '@/context/AppContext';

export const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0,
    },
  },
};

export const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const ProgressRing = memo(function ProgressRing({
  value = 0,
  size = 86,
  strokeWidth = 8,
  color = 'var(--accent-pastel)',
  trackColor = 'var(--bg-subtle)',
  children,
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
});

export const AnimatedCounter = memo(function AnimatedCounter({
  value = 0,
  decimals = 0,
  suffix = '',
  prefix = '',
}) {
  const { state } = useApp();
  const nodeRef = useRef(null);
  const count = useMotionValue(0);
  const prevValueRef = useRef(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const reduced =
      state.reducedMotion ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const format = (v) =>
      `${prefix}${decimals > 0 ? Number(v).toFixed(decimals) : Math.round(v)}${suffix}`;

    if (reduced) {
      prevValueRef.current = target;
      if (nodeRef.current) nodeRef.current.textContent = format(target);
      return;
    }

    count.set(prevValueRef.current);
    const controls = animate(count, target, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (nodeRef.current) {
          nodeRef.current.textContent = format(latest);
        }
      },
      onComplete: () => {
        prevValueRef.current = target;
        if (nodeRef.current) {
          nodeRef.current.textContent = format(target);
        }
      },
    });

    return () => controls.stop();
  }, [value, decimals, suffix, prefix, state.reducedMotion, count]);

  const initialText = `${prefix}${
    decimals > 0 ? (Number(value) || 0).toFixed(decimals) : Math.round(Number(value) || 0)
  }${suffix}`;

  return <span ref={nodeRef}>{initialText}</span>;
});

export const LottieBadge = memo(function LottieBadge({
  animationData,
  size = 48,
  loop = true,
  className = '',
}) {
  const { state } = useApp();
  const reduced =
    state.reducedMotion ||
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  return (
    <div
      className={className}
      style={{ width: size, height: size, pointerEvents: 'none', flexShrink: 0 }}
      aria-hidden="true"
    >
      <Lottie
        src={animationData}
        loop={!reduced && loop}
        autoplay={!reduced}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
});

export function ToastBanner() {
  const { toast, dismissToast } = useToast();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          className="fixed bottom-6 right-6 z-[100] flex items-center gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 shadow-[var(--shadow-hover)] max-w-sm"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-bg)] text-[var(--accent-strong)]">
            <Sparkles size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm text-[var(--text-primary)]">{toast.message}</div>
            {toast.sub && (
              <div className="text-xs text-[var(--text-secondary)] truncate">{toast.sub}</div>
            )}
          </div>
          <button
            type="button"
            onClick={dismissToast}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1"
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const FloatingDecor = memo(function FloatingDecor() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]"
      aria-hidden="true"
    >
      <div
        className="absolute -right-10 -top-10 h-56 w-56 rounded-full opacity-45"
        style={{ background: 'radial-gradient(circle, var(--pink) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-8 left-1/3 h-48 w-48 rounded-full opacity-35"
        style={{ background: 'radial-gradient(circle, var(--lavender) 0%, transparent 70%)' }}
      />
      <div
        className="absolute right-1/4 top-1/2 h-36 w-36 rounded-full opacity-30"
        style={{ background: 'radial-gradient(circle, var(--butter) 0%, transparent 70%)' }}
      />
    </div>
  );
});
