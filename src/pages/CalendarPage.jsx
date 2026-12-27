import React from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  JAN_2027_DAYS,
  formatReadableDate,
  getDayNumber,
  getTodayISO,
} from '../utils/dateUtils';
import {
  getDailyHabitCompletionPct,
  getDailyTaskCompletionPct,
  getTasksForDate,
} from '../utils/statsUtils';
import { CheckBox, ProgressBar } from '../components/UI';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// Jan 1, 2027 is Friday (index 5) -> 5 leading empty cells
const LEADING_BLANKS = 5;

export default function CalendarPage() {
  const { state, activeDate, setActiveDate, toggleTaskComplete } = useApp();
  const todayISO = getTodayISO();

  const tasks = getTasksForDate(state, activeDate);
  const completedTasks = tasks.filter((t) => t.completed);
  const incompleteTasks = tasks.filter((t) => !t.completed);
  const dailyPct = getDailyTaskCompletionPct(state, activeDate);

  const currentIdx = JAN_2027_DAYS.indexOf(activeDate);
  const navigateDay = (delta) => {
    const next = currentIdx + delta;
    if (next >= 0 && next < JAN_2027_DAYS.length) {
      setActiveDate(JAN_2027_DAYS[next]);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">January 2027 Calendar</h1>
          <p className="page-subtitle">
            Click any date to inspect completed tasks, pending tasks, and daily activity
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => navigateDay(-1)}
            disabled={currentIdx <= 0}
          >
            <ChevronLeft size={16} /> Prev Day
          </button>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => navigateDay(1)}
            disabled={currentIdx >= JAN_2027_DAYS.length - 1}
          >
            Next Day <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)' }}>
        {/* Calendar Grid */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.25rem' }}>January 2027</h2>
            <div style={{ display: 'flex', gap: 10, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--pink)' }} /> Tasks
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--lavender)' }} /> Habits
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--sage)' }} /> Yoga
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8, marginBottom: 8 }}>
            {WEEKDAYS.map((w) => (
              <div key={w} style={{ textAlign: 'center', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                {w}
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8 }}>
            {Array.from({ length: LEADING_BLANKS }).map((_, i) => (
              <div key={`blank-${i}`} />
            ))}
            {JAN_2027_DAYS.map((dateStr) => {
              const dayNum = getDayNumber(dateStr);
              const taskPct = getDailyTaskCompletionPct(state, dateStr);
              const habitPct = getDailyHabitCompletionPct(state, dateStr);
              const hasYoga = Boolean(
                state.yogaLogs[dateStr] &&
                  (state.yogaLogs[dateStr].actualMinutes > 0 ||
                    Object.values(state.yogaLogs[dateStr].activities || {}).some(Boolean))
              );
              const isSelected = dateStr === activeDate;
              const isToday = dateStr === todayISO;

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setActiveDate(dateStr)}
                  style={{
                    padding: '10px 6px',
                    borderRadius: 14,
                    background: isSelected ? 'var(--pink-bg)' : 'var(--bg-subtle)',
                    border: isSelected
                      ? '2px solid var(--pink)'
                      : isToday
                      ? '2px solid var(--lavender)'
                      : '1px solid transparent',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                    minHeight: 74,
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{dayNum}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{taskPct}%</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {taskPct > 0 && (
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--pink)' }} />
                    )}
                    {habitPct > 0 && (
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--lavender)' }} />
                    )}
                    {hasYoga && (
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sage)' }} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Details */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h2 style={{ fontSize: '1.25rem' }}>{formatReadableDate(activeDate)}</h2>
              <span className="pill pill-sage">{dailyPct}% Done</span>
            </div>
            <ProgressBar value={dailyPct} color="var(--sage)" />
          </div>

          <div>
            <h3 style={{ fontSize: '0.95rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Circle size={15} color="var(--pink-text)" /> Incomplete Tasks ({incompleteTasks.length})
            </h3>
            {incompleteTasks.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>No incomplete tasks.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                {incompleteTasks.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: 'var(--bg-subtle)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <CheckBox
                      checked={false}
                      onClick={() => toggleTaskComplete(activeDate, t.id)}
                    />
                    <span style={{ flex: 1 }}>{t.title}</span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t.displayTime}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 style={{ fontSize: '0.95rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={15} color="var(--sage-text)" /> Completed Tasks ({completedTasks.length})
            </h3>
            {completedTasks.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>No completed tasks yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                {completedTasks.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: 'var(--sage-bg)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <CheckBox
                      checked={true}
                      onClick={() => toggleTaskComplete(activeDate, t.id)}
                    />
                    <span style={{ flex: 1, textDecoration: 'line-through' }}>{t.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
