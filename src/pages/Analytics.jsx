import React from 'react';
import { Clock, Flame, Star, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PASTEL_COLORS } from '../data/defaults';
import { JAN_2027_DAYS, formatReadableDate, getDayNumber } from '../utils/dateUtils';
import {
  getDailyHabitCompletionPct,
  getDailyTaskCompletionPct,
  getOverallMetrics,
} from '../utils/statsUtils';
import { MiniBarChart, ProgressBar } from '../components/UI';

export default function Analytics() {
  const { state } = useApp();
  const metrics = getOverallMetrics(state);

  // Daily productivity chart (tasks + habits average)
  const dailyData = JAN_2027_DAYS.map((d) => {
    const taskPct = getDailyTaskCompletionPct(state, d);
    const habitPct = getDailyHabitCompletionPct(state, d);
    const avg = Math.round((taskPct + habitPct) / 2);
    const dayNum = getDayNumber(d);
    return {
      date: d,
      label: `Jan ${dayNum}`,
      shortLabel: dayNum % 5 === 1 || dayNum === 31 ? `${dayNum}` : '',
      value: avg,
      displayValue: `${avg}%`,
      color: avg >= 75 ? 'var(--sage)' : avg >= 40 ? 'var(--lavender)' : 'var(--pink)',
    };
  });

  // Best productive day from actual data
  const bestDayObj = dailyData.reduce(
    (best, cur) => (cur.value > best.value ? cur : best),
    { date: null, value: 0 }
  );

  // Weekly completion chart
  const weeklyData = [0, 1, 2, 3, 4].map((wIdx) => {
    const slice = dailyData.slice(wIdx * 7, wIdx * 7 + 7);
    const avg =
      slice.length > 0
        ? Math.round(slice.reduce((s, d) => s + d.value, 0) / slice.length)
        : 0;
    return {
      label: `Week ${wIdx + 1}`,
      shortLabel: `W${wIdx + 1}`,
      value: avg,
      displayValue: `${avg}%`,
      color: 'var(--peach)',
    };
  });

  // Habit completion chart
  const habitData = state.habits.map((h) => {
    const done = JAN_2027_DAYS.filter((d) => state.habitCompletions[d]?.[h.id]).length;
    const pct = Math.round((done / 31) * 100);
    const colorObj = PASTEL_COLORS.find((c) => c.id === h.color) || PASTEL_COLORS[0];
    return {
      label: h.name,
      shortLabel: h.name.split(' ')[0],
      value: pct,
      displayValue: `${pct}%`,
      color: colorObj.hex,
    };
  });

  const yogaConsistency = Math.round((metrics.yogaSessions / 31) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics &amp; Progress</h1>
          <p className="page-subtitle">
            Real-time statistics calculated directly from your saved January 2027 logs
          </p>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid-4">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Study Hours</span>
            <Clock size={17} color="var(--pink-text)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginTop: 6 }}>
            {metrics.totalStudyHours} hrs
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            DSA + Aptitude + Yoga + English
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Best Productive Day</span>
            <Star size={17} color="var(--butter-text)" />
          </div>
          <div style={{ fontSize: '1.35rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginTop: 8 }}>
            {bestDayObj.value > 0 ? formatReadableDate(bestDayObj.date) : 'No data yet'}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {bestDayObj.value > 0 ? `${bestDayObj.value}% overall score` : 'Complete tasks to track'}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Current Streak</span>
            <Flame size={17} color="var(--peach-text)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginTop: 6 }}>
            {metrics.currentStreak} days
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Best streak: {metrics.bestStreak} days
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Aptitude Accuracy</span>
            <TrendingUp size={17} color="var(--lavender-text)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginTop: 6 }}>
            {metrics.aptitudeAccuracy}%
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {metrics.aptitudeQuestions} questions attempted
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="card">
        <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>Daily Productivity Chart (Jan 1–31)</h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
          Combined daily timetable and habit completion score
        </p>
        <MiniBarChart data={dailyData} height={170} />
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>Weekly Completion Chart</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            Average productivity across Weeks 1–5
          </p>
          <MiniBarChart data={weeklyData} height={160} />
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>Monthly Habit Completion</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            Percentage of 31 days completed per habit
          </p>
          <MiniBarChart data={habitData} height={160} />
        </div>
      </div>

      {/* Domain Breakdown */}
      <div className="grid-3">
        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: 10 }}>LeetCode Progress</h3>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginBottom: 8 }}>
            {metrics.solvedDsaCount} / {metrics.totalDsaCount} solved
          </div>
          <ProgressBar
            value={
              metrics.totalDsaCount > 0
                ? Math.round((metrics.solvedDsaCount / metrics.totalDsaCount) * 100)
                : 0
            }
            color="var(--pink)"
          />
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: 10 }}>Yoga Consistency</h3>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginBottom: 8 }}>
            {yogaConsistency}% ({metrics.yogaMinutes} mins)
          </div>
          <ProgressBar value={yogaConsistency} color="var(--sage)" />
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: 10 }}>English Practice Time</h3>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginBottom: 8 }}>
            {metrics.englishMinutes} mins ({metrics.englishSessions} days)
          </div>
          <ProgressBar
            value={Math.min(100, Math.round((metrics.englishSessions / 31) * 100))}
            color="var(--peach)"
          />
        </div>
      </div>
    </div>
  );
}
