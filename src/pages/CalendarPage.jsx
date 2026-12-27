import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatReadableDate, getTodayISO } from '@/utils/dateUtils';
import {
  getDailyHabitCompletionPct,
  getDailyTaskCompletionPct,
  getTasksForDate,
} from '@/utils/statsUtils';
import { CheckBox, ProgressBar } from '@/components/UI';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getMonthMeta(year, monthIdx) {
  const firstDay = new Date(year, monthIdx, 1);
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const leadingBlanks = firstDay.getDay();
  const label = firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const m = String(monthIdx + 1).padStart(2, '0');
    const d = String(i + 1).padStart(2, '0');
    return `${year}-${m}-${d}`;
  });
  return { leadingBlanks, label, days };
}

export default function CalendarPage() {
  const { state, activeDate, setActiveDate, toggleTaskComplete } = useApp();
  const todayISO = getTodayISO();

  const [viewMonth, setViewMonth] = useState({ year: 2027, month: 0 }); // Jan 2027
  const [direction, setDirection] = useState(1);

  const meta = useMemo(
    () => getMonthMeta(viewMonth.year, viewMonth.month),
    [viewMonth]
  );

  const shiftMonth = (delta) => {
    setDirection(delta);
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const tasks = getTasksForDate(state, activeDate);
  const completedTasks = tasks.filter((t) => t.completed);
  const incompleteTasks = tasks.filter((t) => !t.completed);
  const dailyPct = getDailyTaskCompletionPct(state, activeDate);

  const shiftDay = (delta) => {
    const [y, m, d] = activeDate.split('-').map(Number);
    const next = new Date(y, m - 1, d + delta);
    const nextStr = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(
      next.getDate()
    ).padStart(2, '0')}`;
    setActiveDate(nextStr);
    if (next.getMonth() !== viewMonth.month || next.getFullYear() !== viewMonth.year) {
      setDirection(delta > 0 ? 1 : -1);
      setViewMonth({ year: next.getFullYear(), month: next.getMonth() });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-subtitle">
            Explore your months, click any date to review tasks and color-coded activity
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-soft btn-sm" onClick={() => shiftDay(-1)}>
            <ChevronLeft size={16} /> Prev Day
          </button>
          <button
            type="button"
            className="btn btn-pastel-pink btn-sm"
            onClick={() => {
              setDirection(0);
              setViewMonth({ year: 2027, month: 0 });
              setActiveDate('2027-01-01');
            }}
          >
            Jan 2027
          </button>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => shiftDay(1)}>
            Next Day <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)' }}>
        {/* Animated Month Calendar */}
        <div className="card overflow-hidden">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={15} />
              </button>
              <h2 className="text-xl font-semibold min-w-[165px] text-center">{meta.label}</h2>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[var(--pink)]" /> Tasks
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[var(--lavender)]" /> Habits
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[var(--sage)]" /> Yoga
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[var(--peach)]" /> Focus
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-2">
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                className="text-center text-xs font-semibold text-[var(--text-muted)]"
              >
                {w}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${viewMonth.year}-${viewMonth.month}`}
              initial={{ opacity: 0, x: direction * 26 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -26 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-7 gap-2"
            >
              {Array.from({ length: meta.leadingBlanks }).map((_, i) => (
                <div key={`blank-${i}`} />
              ))}
              {meta.days.map((dateStr) => {
                const dayNum = Number(dateStr.split('-')[2]);
                const taskPct = getDailyTaskCompletionPct(state, dateStr);
                const habitPct = getDailyHabitCompletionPct(state, dateStr);
                const hasYoga = Boolean(
                  state.yogaLogs[dateStr] &&
                    (state.yogaLogs[dateStr].actualMinutes > 0 ||
                      Object.values(state.yogaLogs[dateStr].activities || {}).some(Boolean))
                );
                const hasFocus = (state.focusSessions || []).some((s) => s.date === dateStr);
                const isSelected = dateStr === activeDate;
                const isToday = dateStr === todayISO;

                return (
                  <motion.button
                    key={dateStr}
                    type="button"
                    whileHover={{ scale: 1.06, y: -2 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setActiveDate(dateStr)}
                    className="relative p-2 rounded-2xl flex flex-col items-center justify-center gap-1.5 min-h-[74px] transition-colors cursor-pointer"
                    style={{
                      background: isSelected ? 'transparent' : 'var(--bg-subtle)',
                      border:
                        !isSelected && isToday
                          ? '2px solid var(--lavender)'
                          : '1px solid transparent',
                    }}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="calendar-selected-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        className="absolute inset-0 rounded-2xl pointer-events-none"
                        style={{
                          background: 'var(--accent-bg)',
                          border: '2px solid var(--accent-pastel)',
                          boxShadow: '0 6px 14px var(--accent-glow)',
                        }}
                      />
                    )}
                    <span className="relative z-10 font-bold text-sm">{dayNum}</span>
                    <span className="relative z-10 text-[0.7rem] text-[var(--text-secondary)]">
                      {taskPct}%
                    </span>
                    <div className="relative z-10 flex gap-1 h-1.5">
                      {taskPct > 0 && <span className="w-1.5 h-1.5 rounded-full bg-[var(--pink)]" />}
                      {habitPct > 0 && <span className="w-1.5 h-1.5 rounded-full bg-[var(--lavender)]" />}
                      {hasYoga && <span className="w-1.5 h-1.5 rounded-full bg-[var(--sage)]" />}
                      {hasFocus && <span className="w-1.5 h-1.5 rounded-full bg-[var(--peach)]" />}
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Selected Date Details */}
        <motion.div
          key={activeDate}
          initial={{ opacity: 0.6, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="card flex flex-col gap-4"
        >
          <div>
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-xl font-semibold">{formatReadableDate(activeDate)}</h2>
              <span className="pill pill-sage">{dailyPct}% Done</span>
            </div>
            <ProgressBar value={dailyPct} color="var(--sage)" />
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
              <Circle size={14} className="text-[var(--pink-text)]" />
              Incomplete Tasks ({incompleteTasks.length})
            </h3>
            {incompleteTasks.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No incomplete tasks.</p>
            ) : (
              <div className="flex flex-col gap-1.5 max-h-[210px] overflow-y-auto pr-1">
                {incompleteTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-sm"
                  >
                    <CheckBox
                      checked={false}
                      onClick={() => toggleTaskComplete(activeDate, t.id)}
                    />
                    <span className="flex-1">{t.title}</span>
                    <span className="text-xs text-[var(--text-muted)]">{t.displayTime}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-[var(--sage-text)]" />
              Completed Tasks ({completedTasks.length})
            </h3>
            {completedTasks.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No completed tasks yet.</p>
            ) : (
              <div className="flex flex-col gap-1.5 max-h-[210px] overflow-y-auto pr-1">
                {completedTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[var(--sage-bg)] text-sm"
                  >
                    <CheckBox
                      checked={true}
                      onClick={() => toggleTaskComplete(activeDate, t.id)}
                    />
                    <span className="flex-1 line-through">{t.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
