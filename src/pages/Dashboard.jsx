import React, { useEffect, useState } from 'react';
import {
  Flame,
  Trophy,
  CheckCircle2,
  Code2,
  Calculator,
  Flower2,
  BookOpen,
  Sparkles,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAILY_QUOTES } from '../data/defaults';
import {
  JAN_2027_DAYS,
  formatReadableDate,
  getDayNumber,
  getTimeMinutes,
} from '../utils/dateUtils';
import {
  getDailyTaskCompletionPct,
  getOverallMetrics,
  getTasksForDate,
} from '../utils/statsUtils';
import { CheckBox, MiniBarChart, ProgressBar } from '../components/UI';

export default function Dashboard() {
  const { state, activeDate, setActiveDate, setActiveTab, toggleTaskComplete } = useApp();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const metrics = getOverallMetrics(state);
  const dailyPct = getDailyTaskCompletionPct(state, activeDate);
  const todayTasks = getTasksForDate(state, activeDate);
  const pendingTasks = todayTasks.filter((t) => !t.completed);

  // Daily quote based on day of month/year
  const dayOfYear = Math.floor(
    (now - new Date(now.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  );
  const quote = DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];

  // Current time in minutes to highlight active/upcoming slot
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const upcomingTaskId = todayTasks.find(
    (t) => !t.completed && getTimeMinutes(t.endTime || t.startTime) >= nowMinutes
  )?.id;

  const monthlyChartData = JAN_2027_DAYS.map((dateStr) => {
    const pct = getDailyTaskCompletionPct(state, dateStr);
    const dayNum = getDayNumber(dateStr);
    return {
      label: `Jan ${dayNum}`,
      shortLabel: dayNum % 5 === 1 || dayNum === 31 ? `${dayNum}` : '',
      value: pct,
      displayValue: `${pct}%`,
      color:
        pct >= 80
          ? 'var(--sage)'
          : pct >= 40
          ? 'var(--lavender)'
          : 'var(--pink)',
    };
  });

  const moduleCards = [
    {
      id: 'dsa',
      title: 'DSA / LeetCode',
      icon: Code2,
      value: `${metrics.solvedDsaCount} solved`,
      sub: `${metrics.totalDsaCount} total tracked`,
      pct: Math.min(100, Math.round((metrics.solvedDsaCount / Math.max(1, state.targets.leetcodeDaily * 31)) * 100)),
      bg: 'var(--pink-bg)',
      color: 'var(--pink-text)',
      bar: 'var(--pink)',
    },
    {
      id: 'aptitude',
      title: 'Aptitude',
      icon: Calculator,
      value: `${metrics.aptitudeQuestions} Qs`,
      sub: `${metrics.aptitudeAccuracy}% accuracy`,
      pct: Math.min(100, Math.round((metrics.aptitudeQuestions / Math.max(1, state.targets.aptitudeDaily * 31)) * 100)),
      bg: 'var(--lavender-bg)',
      color: 'var(--lavender-text)',
      bar: 'var(--lavender)',
    },
    {
      id: 'yoga',
      title: 'Yoga',
      icon: Flower2,
      value: `${metrics.yogaSessions} sessions`,
      sub: `${metrics.yogaMinutes} total mins`,
      pct: Math.min(100, Math.round((metrics.yogaSessions / 31) * 100)),
      bg: 'var(--sage-bg)',
      color: 'var(--sage-text)',
      bar: 'var(--sage)',
    },
    {
      id: 'english',
      title: 'English',
      icon: BookOpen,
      value: `${metrics.englishSessions} sessions`,
      sub: `${metrics.englishMinutes} total mins`,
      pct: Math.min(100, Math.round((metrics.englishSessions / 31) * 100)),
      bg: 'var(--peach-bg)',
      color: 'var(--peach-text)',
      bar: 'var(--peach)',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Hero Greeting Banner */}
      <div
        className="card"
        style={{
          background:
            'linear-gradient(135deg, var(--pink-bg) 0%, var(--lavender-bg) 52%, var(--peach-bg) 100%)',
          border: 'none',
          padding: '28px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 20,
          }}
        >
          <div style={{ maxWidth: 640 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="pill" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>
                <Sparkles size={14} /> MY 2027 Command Center
              </span>
              <span className="pill" style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)' }}>
                Planner Day: {formatReadableDate(activeDate)}
              </span>
            </div>
            <h1 style={{ fontSize: '2.2rem', marginBottom: 8 }}>Good Morning!</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.02rem', fontStyle: 'italic' }}>
              “{quote.text}” — <strong style={{ fontStyle: 'normal' }}>{quote.author}</strong>
            </p>
          </div>

          <div
            style={{
              background: 'var(--bg-card)',
              padding: '16px 22px',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-sm)',
              textAlign: 'right',
              minWidth: 210,
            }}
          >
            <div style={{ fontSize: '1.7rem', fontWeight: 700, fontFamily: 'var(--font-serif)' }}>
              {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {now.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics Strip */}
      <div className="grid-4">
        <div className="card card-hover">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
            January 2027 Progress
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginBottom: 10 }}>
            {metrics.januaryProgressPct}%
          </div>
          <ProgressBar value={metrics.januaryProgressPct} color="var(--pink)" />
        </div>

        <div className="card card-hover">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
            Daily Completion ({formatReadableDate(activeDate).split(',')[0]})
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginBottom: 10 }}>
            {dailyPct}%
          </div>
          <ProgressBar value={dailyPct} color="var(--sage)" />
        </div>

        <div className="card card-hover">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                Current / Best Streak
              </div>
              <div style={{ fontSize: '1.7rem', fontWeight: 700, fontFamily: 'var(--font-serif)' }}>
                {metrics.currentStreak}d <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {metrics.bestStreak}d</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <span className="pill pill-peach"><Flame size={15} /></span>
              <span className="pill pill-butter"><Trophy size={15} /></span>
            </div>
          </div>
        </div>

        <div className="card card-hover">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                Completed Habits
              </div>
              <div style={{ fontSize: '1.7rem', fontWeight: 700, fontFamily: 'var(--font-serif)' }}>
                {metrics.totalCompletedHabits}
              </div>
            </div>
            <span className="pill pill-sage">
              <CheckCircle2 size={18} />
            </span>
          </div>
        </div>
      </div>

      {/* 4 Module Progress Cards */}
      <div className="grid-4">
        {moduleCards.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveTab(m.id)}
              className="card card-hover"
              style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: m.bg,
                    color: m.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={20} />
                </div>
                <ArrowRight size={16} color="var(--text-muted)" />
              </div>
              <div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {m.title}
                </div>
                <div style={{ fontSize: '1.45rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginTop: 2 }}>
                  {m.value}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {m.sub}
                </div>
              </div>
              <ProgressBar value={m.pct} color={m.bar} height={8} />
            </button>
          );
        })}
      </div>

      {/* Monthly Progress Chart */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>January 2027 Monthly Progress</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Daily timetable completion percentage across Jan 1–31, 2027
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Active Day:</label>
            <select
              className="select"
              style={{ width: 'auto', padding: '6px 12px' }}
              value={activeDate}
              onChange={(e) => setActiveDate(e.target.value)}
            >
              {JAN_2027_DAYS.map((d) => (
                <option key={d} value={d}>
                  {formatReadableDate(d)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <MiniBarChart data={monthlyChartData} height={150} />
      </div>

      {/* Today's Schedule & Pending Tasks */}
      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Today’s Schedule</h2>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => setActiveTab('timetable')}
            >
              Full Timetable <ArrowRight size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 360, overflowY: 'auto', paddingRight: 4 }}>
            {todayTasks.map((task) => {
              const isUpcoming = task.id === upcomingTaskId;
              return (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: isUpcoming ? 'var(--lavender-bg)' : 'var(--bg-subtle)',
                    border: isUpcoming ? '1px solid var(--lavender)' : '1px solid transparent',
                    opacity: task.completed ? 0.65 : 1,
                  }}
                >
                  <CheckBox
                    checked={task.completed}
                    onClick={() => toggleTaskComplete(activeDate, task.id)}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: '0.94rem',
                        textDecoration: task.completed ? 'line-through' : 'none',
                      }}
                    >
                      {task.title}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={12} /> {task.displayTime}
                      {isUpcoming && <span className="pill pill-lavender" style={{ padding: '1px 8px', fontSize: '0.72rem' }}>Up Next</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Today’s Pending Tasks</h2>
            <span className="pill pill-pink">{pendingTasks.length} remaining</span>
          </div>
          {pendingTasks.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--sage-text)', background: 'var(--sage-bg)', borderRadius: 14 }}>
              <strong>All tasks completed for {formatReadableDate(activeDate)}!</strong>
              <p style={{ fontSize: '0.88rem', marginTop: 4 }}>Amazing consistency today.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 360, overflowY: 'auto', paddingRight: 4 }}>
              {pendingTasks.map((task) => (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'var(--bg-subtle)',
                  }}
                >
                  <CheckBox
                    checked={false}
                    onClick={() => toggleTaskComplete(activeDate, task.id)}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{task.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {task.displayTime} · {task.category}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
