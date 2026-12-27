import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Timer, Sparkles, Trash2, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LottieBadge, FloatingDecor } from '@/components/MotionPrimitives';
import { trophyCelebrateLottie, zenBreathLottie } from '@/assets/lottieAnimations';
import { EmptyState } from '@/components/UI';

const FOCUS_LABELS = ['DSA / LeetCode', 'Aptitude Practice', 'English Speaking', 'DSA Revision', 'Mock Test Prep'];

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.18); // E5
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.9);
  } catch {
    // Audio playback optional
  }
}

export default function FocusMode() {
  const {
    state,
    activeDate,
    addFocusSession,
    updateFocusSettings,
    deleteFocusSession,
  } = useApp();

  const settings = state.focusSettings || { workMins: 25, breakMins: 5, longBreakMins: 15 };
  const [mode, setMode] = useState('work'); // work | break | long
  const [focusLabel, setFocusLabel] = useState(FOCUS_LABELS[0]);
  const [running, setRunning] = useState(false);
  const [completedFlash, setCompletedFlash] = useState(false);
  const [resetSpin, setResetSpin] = useState(0);

  const getModeDuration = (m) => {
    if (m === 'break') return (settings.breakMins || 5) * 60;
    if (m === 'long') return (settings.longBreakMins || 15) * 60;
    return (settings.workMins || 25) * 60;
  };

  const [totalSeconds, setTotalSeconds] = useState(() => getModeDuration('work'));
  const [secondsLeft, setSecondsLeft] = useState(() => getModeDuration('work'));
  const endTimeRef = useRef(null);

  // Sync duration when user changes mode or idle duration setting
  const switchMode = (nextMode) => {
    setRunning(false);
    setCompletedFlash(false);
    endTimeRef.current = null;
    setMode(nextMode);
    const dur = getModeDuration(nextMode);
    setTotalSeconds(dur);
    setSecondsLeft(dur);
  };

  useEffect(() => {
    if (!running) return;
    endTimeRef.current = Date.now() + secondsLeft * 1000;

    const id = setInterval(() => {
      const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        clearInterval(id);
        setRunning(false);
        endTimeRef.current = null;
        setCompletedFlash(true);
        playSoftChime();
        if (mode === 'work') {
          addFocusSession({
            date: activeDate,
            label: focusLabel,
            durationMinutes: Math.max(1, Math.round(totalSeconds / 60)),
            completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
        }
      }
    }, 250);

    return () => clearInterval(id);
  }, [running, mode, activeDate, focusLabel, totalSeconds]);

  const handleReset = () => {
    setResetSpin((c) => c + 1);
    setRunning(false);
    setCompletedFlash(false);
    endTimeRef.current = null;
    const dur = getModeDuration(mode);
    setTotalSeconds(dur);
    setSecondsLeft(dur);
  };

  const updateMinutesSetting = (key, value) => {
    const mins = Math.max(1, Math.min(120, Number(value) || 1));
    updateFocusSettings({ [key]: mins });
    if (
      !running &&
      ((key === 'workMins' && mode === 'work') ||
        (key === 'breakMins' && mode === 'break') ||
        (key === 'longBreakMins' && mode === 'long'))
    ) {
      setTotalSeconds(mins * 60);
      setSecondsLeft(mins * 60);
    }
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const pctDone = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;

  // SVG countdown ring geometry
  const ringSize = 270;
  const stroke = 14;
  const radius = (ringSize - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pctDone / 100) * circumference;

  const ringColor =
    mode === 'work' ? 'var(--accent-pastel)' : mode === 'break' ? 'var(--sage)' : 'var(--lavender)';

  const sessions = state.focusSessions || [];
  const todayMinutes = sessions
    .filter((s) => s.date === activeDate)
    .reduce((sum, s) => sum + (Number(s.durationMinutes) || 0), 0);
  const totalMinutes = sessions.reduce((sum, s) => sum + (Number(s.durationMinutes) || 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Focus Mode</h1>
          <p className="page-subtitle">
            Calm Pomodoro deep-work timer with XP rewards and session history
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="pill pill-accent">Today: {todayMinutes} mins</span>
          <span className="pill pill-lavender">All-time: {totalMinutes} mins</span>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)' }}>
        {/* Main Timer Card */}
        <div
          className="card relative overflow-hidden flex flex-col items-center justify-center py-9 px-6 gap-6"
          style={{ background: 'var(--hero-gradient)', border: 'none' }}
        >
          <FloatingDecor />

          {/* Mode Tabs */}
          <div className="relative z-10 tab-bar bg-[var(--bg-card)]/75 backdrop-blur-md">
            {[
              { id: 'work', label: `Focus (${settings.workMins}m)` },
              { id: 'break', label: `Short Break (${settings.breakMins}m)` },
              { id: 'long', label: `Long Break (${settings.longBreakMins}m)` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMode(tab.id)}
                className={`tab-btn ${mode === tab.id ? 'active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Animated Circular Countdown */}
          <motion.div
            animate={running ? { scale: [1, 1.022, 1] } : { scale: 1 }}
            transition={
              running
                ? { duration: 4, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.25 }
            }
            className="relative z-10 flex items-center justify-center"
            style={{ width: ringSize, height: ringSize }}
          >
            <div className="absolute inset-0 flex items-center justify-center opacity-50 pointer-events-none">
              <LottieBadge
                animationData={completedFlash ? trophyCelebrateLottie : zenBreathLottie}
                size={210}
              />
            </div>

            <svg width={ringSize} height={ringSize} className="-rotate-90 relative z-10">
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke="var(--bg-card)"
                strokeOpacity="0.65"
                strokeWidth={stroke}
              />
              <motion.circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke={ringColor}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)] mb-1">
                {completedFlash ? 'Completed!' : mode === 'work' ? focusLabel : 'Rest & Recharge'}
              </div>
              <div className="font-serif text-6xl font-bold tabular-nums tracking-tight">
                {mm}:{ss}
              </div>
              <AnimatePresence>
                {completedFlash && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="pill pill-sage mt-2"
                  >
                    <Sparkles size={13} /> {mode === 'work' ? '+40 XP earned!' : 'Break done!'}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Focus Subject Picker */}
          {mode === 'work' && (
            <div className="relative z-10 flex flex-wrap justify-center gap-2 max-w-md">
              {FOCUS_LABELS.map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setFocusLabel(lbl)}
                  className={`pill cursor-pointer border-none ${
                    focusLabel === lbl
                      ? 'bg-[var(--accent-strong)] text-white'
                      : 'bg-[var(--bg-card)]/85 text-[var(--text-secondary)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}

          {/* Controls */}
          <div className="relative z-10 flex items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              className="btn btn-primary px-7 py-3 text-base rounded-2xl min-w-[168px]"
              onClick={() => {
                if (secondsLeft === 0) {
                  handleReset();
                  return;
                }
                setCompletedFlash(false);
                setRunning((prev) => !prev);
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {running ? (
                  <motion.span
                    key="pause"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-2"
                  >
                    <Pause size={18} /> Pause
                  </motion.span>
                ) : (
                  <motion.span
                    key="play"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-2"
                  >
                    <Play size={18} />{' '}
                    {secondsLeft < totalSeconds && secondsLeft > 0 ? 'Resume' : 'Start Focus'}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              className="btn bg-[var(--bg-card)] text-[var(--text-primary)] py-3 px-4 rounded-2xl shadow-soft"
              onClick={handleReset}
              aria-label="Reset timer"
            >
              <motion.span
                key={resetSpin}
                initial={{ rotate: 0 }}
                animate={{ rotate: resetSpin > 0 ? -360 : 0 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex"
              >
                <RotateCcw size={18} />
              </motion.span>
            </motion.button>
          </div>
        </div>

        {/* Settings + History Column */}
        <div className="flex flex-col gap-5">
          <div className="card">
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Timer size={18} className="text-[var(--accent-strong)]" />
              Timer Preferences (Minutes)
            </h2>
            <div className="grid-3">
              <div>
                <label className="form-label">Focus</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  className="input"
                  value={settings.workMins}
                  onChange={(e) => updateMinutesSetting('workMins', e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">Short Break</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  className="input"
                  value={settings.breakMins}
                  onChange={(e) => updateMinutesSetting('breakMins', e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">Long Break</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  className="input"
                  value={settings.longBreakMins}
                  onChange={(e) => updateMinutesSetting('longBreakMins', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="card flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold">Completed Focus Sessions</h2>
              <span className="pill pill-sage">{sessions.length} logged</span>
            </div>

            {sessions.length === 0 ? (
              <EmptyState
                lottie
                title="Ready for deep work"
                description="Finish a Pomodoro focus block to log your session, earn +40 XP, and unlock badges."
              />
            ) : (
              <div className="flex flex-col gap-2 max-h-[290px] overflow-y-auto pr-1">
                {sessions.map((s) => (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-subtle)]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 size={16} className="text-[var(--sage-text)] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate">{s.label}</div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {s.date} · {s.completedAt} · {s.durationMinutes}m
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteFocusSession(s.id)}
                      aria-label="Delete session"
                    >
                      <Trash2 size={13} />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
