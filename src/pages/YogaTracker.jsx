import React from 'react';
import { Flower2, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { YOGA_ACTIVITIES } from '../data/defaults';
import { JAN_2027_DAYS, formatReadableDate, getDayNumber } from '../utils/dateUtils';
import { CheckBox, ProgressBar } from '../components/UI';
import { AnimatedCounter, LottieBadge, ProgressRing } from '@/components/MotionPrimitives';
import { flameStreakLottie, zenBreathLottie } from '@/assets/lottieAnimations';

export default function YogaTracker() {
  const { state, activeDate, setActiveDate, updateYogaLog } = useApp();

  const dayLog = state.yogaLogs[activeDate] || {
    activities: { surya: false, stretching: false, poses: false, meditation: false },
    actualMinutes: 0,
    notes: '',
  };

  const toggleActivity = (key, targetMins) => {
    const nextVal = !dayLog.activities[key];
    const nextActivities = { ...dayLog.activities, [key]: nextVal };
    const suggestedMins = YOGA_ACTIVITIES.reduce(
      (s, act) => s + (nextActivities[act.key] ? act.targetMinutes : 0),
      0
    );
    updateYogaLog(activeDate, {
      activities: nextActivities,
      actualMinutes: suggestedMins,
    });
  };

  const isDayActive = (dateStr) => {
    const y = state.yogaLogs[dateStr];
    if (!y) return false;
    return (
      (Number(y.actualMinutes) || 0) > 0 ||
      Object.values(y.activities || {}).some(Boolean)
    );
  };

  // Streaks & Monthly totals
  const totalMinutes = Object.values(state.yogaLogs).reduce(
    (s, y) => s + (Number(y.actualMinutes) || 0),
    0
  );
  const completedDays = JAN_2027_DAYS.filter(isDayActive).length;

  let bestStreak = 0;
  let run = 0;
  const flags = JAN_2027_DAYS.map(isDayActive);
  flags.forEach((f) => {
    if (f) {
      run += 1;
      if (run > bestStreak) bestStreak = run;
    } else run = 0;
  });
  let currentStreak = 0;
  const lastIdx = flags.lastIndexOf(true);
  if (lastIdx !== -1) {
    for (let i = lastIdx; i >= 0; i--) {
      if (flags[i]) currentStreak += 1;
      else break;
    }
  }

  // Weekly consistency (Weeks 1–5)
  const weeks = [0, 1, 2, 3, 4].map((wIdx) => {
    const slice = JAN_2027_DAYS.slice(wIdx * 7, wIdx * 7 + 7);
    const done = slice.filter(isDayActive).length;
    return {
      label: `Week ${wIdx + 1}`,
      done,
      total: slice.length,
      pct: Math.round((done / slice.length) * 100),
    };
  });

  const target = state.targets.yogaDailyMinutes || 30;
  const dailyPct = Math.min(100, Math.round(((dayLog.actualMinutes || 0) / target) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Yoga &amp; Mindfulness Tracker</h1>
          <p className="page-subtitle">
            Daily {target}-minute routine for energy, focus, and calm throughout January 2027
          </p>
        </div>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={activeDate}
          onChange={(e) => setActiveDate(e.target.value)}
        >
          {JAN_2027_DAYS.map((d) => (
            <option key={d} value={d}>{formatReadableDate(d)}</option>
          ))}
        </select>
      </div>

      {/* Stats */}
      <div className="grid-3">
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Monthly Total Minutes</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
              <AnimatedCounter value={totalMinutes} suffix=" mins" />
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {completedDays} / 31 days practiced
            </div>
          </div>
          <LottieBadge animationData={zenBreathLottie} size={58} />
        </div>

        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Yoga Streak</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
              <AnimatedCounter value={currentStreak} suffix=" days" />
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Best streak: {bestStreak} days
            </div>
          </div>
          <LottieBadge animationData={flameStreakLottie} size={52} />
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <ProgressRing value={dailyPct} size={68} strokeWidth={7} color="var(--sage)">
            <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{dailyPct}%</span>
          </ProgressRing>
          <div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Today ({formatReadableDate(activeDate).split(',')[0]})
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-serif)' }}>
              {dayLog.actualMinutes || 0} / {target}m
            </div>
          </div>
        </div>
      </div>

      {/* Daily Checklist & Weekly Consistency */}
      <div className="grid-2">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Flower2 size={20} color="var(--sage-text)" /> Daily Routine Checklist
          </h2>
          {YOGA_ACTIVITIES.map((act) => {
            const checked = Boolean(dayLog.activities[act.key]);
            return (
              <div
                key={act.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: checked ? 'var(--sage-bg)' : 'var(--bg-subtle)',
                }}
              >
                <CheckBox
                  checked={checked}
                  onClick={() => toggleActivity(act.key, act.targetMinutes)}
                />
                <span style={{ flex: 1, fontWeight: 600 }}>{act.label}</span>
                <span className="pill pill-neutral">{act.targetMinutes} mins</span>
              </div>
            );
          })}

          <div>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={14} /> Actual Minutes Practiced
            </label>
            <input
              type="number"
              min="0"
              className="input"
              value={dayLog.actualMinutes || 0}
              onChange={(e) =>
                updateYogaLog(activeDate, { actualMinutes: Number(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Weekly Yoga Consistency</h2>
          {weeks.map((w) => (
            <div key={w.label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <strong>{w.label}</strong>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {w.done}/{w.total} days ({w.pct}%)
                </span>
              </div>
              <ProgressBar value={w.pct} color="var(--sage)" height={8} />
            </div>
          ))}
        </div>
      </div>

      {/* Calendar History */}
      <div className="card">
        <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>January 2027 Yoga Calendar History</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: 8 }}>
          {JAN_2027_DAYS.map((dateStr) => {
            const active = isDayActive(dateStr);
            const mins = state.yogaLogs[dateStr]?.actualMinutes || 0;
            const isSel = dateStr === activeDate;
            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setActiveDate(dateStr)}
                style={{
                  padding: '10px 6px',
                  borderRadius: 12,
                  background: active ? 'var(--sage-bg)' : 'var(--bg-subtle)',
                  border: isSel ? '2px solid var(--sage)' : '1px solid transparent',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Jan {getDayNumber(dateStr)}</div>
                <div style={{ fontSize: '0.75rem', color: active ? 'var(--sage-text)' : 'var(--text-muted)' }}>
                  {active ? `${mins}m` : '—'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
