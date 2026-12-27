import confetti from 'canvas-confetti';

const PASTEL_PALETTE = ['#F4A9B8', '#C3B1E1', '#9EC5AB', '#F7C59F', '#EED68A', '#E2A3B7'];

export function fireCelebrationConfetti(options = {}) {
  if (typeof window === 'undefined') return;
  const reduced =
    document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  confetti({
    particleCount: options.particleCount ?? 75,
    spread: options.spread ?? 72,
    origin: options.origin ?? { y: 0.65 },
    colors: options.colors ?? PASTEL_PALETTE,
    ticks: 180,
    gravity: 0.9,
    scalar: 0.95,
    zIndex: 120,
  });
}

export function fireGrandCelebration() {
  if (typeof window === 'undefined') return;
  const reduced =
    document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  fireCelebrationConfetti({ particleCount: 55, spread: 60, origin: { x: 0.25, y: 0.65 } });
  setTimeout(() => {
    fireCelebrationConfetti({ particleCount: 55, spread: 60, origin: { x: 0.75, y: 0.65 } });
  }, 160);
  setTimeout(() => {
    fireCelebrationConfetti({ particleCount: 65, spread: 90, origin: { x: 0.5, y: 0.5 } });
  }, 320);
}
