import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Clock, Star, TrendingUp, Timer } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { PASTEL_COLORS } from '@/data/defaults';
import { JAN_2027_DAYS, formatReadableDate, getDayNumber } from '@/utils/dateUtils';
import {
  getDailyHabitCompletionPct,
  getDailyTaskCompletionPct,
  getOverallMetrics,
} from '@/utils/statsUtils';
import { EmptyState, ProgressBar } from '@/components/UI';
import { AnimatedCounter, LottieBadge, ProgressRing } from '@/components/MotionPrimitives';
import { flameStreakLottie } from '@/assets/lottieAnimations';

const TOOLTIP_STYLE = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 12,
  fontSize: 13,
  boxShadow: 'var(--shadow-md)',
};

export default function Analytics() {
  const { state } = useApp();
  const metrics = getOverallMetrics(state);

  const dailyData = JAN_2027_DAYS.map((d) => {
    const taskPct = getDailyTaskCompletionPct(state, d);
    const habitPct = getDailyHabitCompletionPct(state, d);
    const avg = Math.round((taskPct + habitPct) / 2);
    const dayNum = getDayNumber(d);
    return {
      date: d,
      day: `${dayNum}`,
      label: `Jan ${dayNum}`,
      tasks: taskPct,
      habits: habitPct,
      overall: avg,
    };
  });

  const bestDayObj = dailyData.reduce(
    (best, cur) => (cur.overall > best.overall ? cur : best),
    { date: null, overall: 0 }
  );

  // Weekly comparison: Tasks vs Habits vs Combined
  const weeklyData = [0, 1, 2, 3, 4].map((wIdx) => {
    const slice = dailyData.slice(wIdx * 7, wIdx * 7 + 7);
    const len = Math.max(1, slice.length);
    return {
      week: `Week ${wIdx + 1}`,
      Tasks: Math.round(slice.reduce((s, d) => s + d.tasks, 0) / len),
      Habits: Math.round(slice.reduce((s, d) => s + d.habits, 0) / len),
      Overall: Math.round(slice.reduce((s, d) => s + d.overall, 0) / len),
    };
  });

  // Habit completion chart
  const habitData = state.habits.map((h) => {
    const done = JAN_2027_DAYS.filter((d) => state.habitCompletions[d]?.[h.id]).length;
    const pct = Math.round((done / 31) * 100);
    const colorObj = PASTEL_COLORS.find((c) => c.id === h.color) || PASTEL_COLORS[0];
    return {
      name: h.name.split(' ')[0],
      fullName: h.name,
      pct,
      color: colorObj.hex,
    };
  });

  // DSA Difficulty pie
  const solvedDsa = state.dsaProblems.filter(
    (p) => p.status === 'Solved' || p.status === 'Revised'
  );
  const diffPieData = [
    { name: 'Easy', value: solvedDsa.filter((p) => p.difficulty === 'Easy').length, color: '#9EC5AB' },
    { name: 'Medium', value: solvedDsa.filter((p) => p.difficulty === 'Medium').length, color: '#F7C59F' },
    { name: 'Hard', value: solvedDsa.filter((p) => p.difficulty === 'Hard').length, color: '#F4A9B8' },
  ].filter((d) => d.value > 0);

  const focusMinutes = (state.focusSessions || []).reduce(
    (s, f) => s + (Number(f.durationMinutes) || 0),
    0
  );
  const totalStudyHours = Number((metrics.totalStudyHours + focusMinutes / 60).toFixed(1));
  const yogaConsistency = Math.round((metrics.yogaSessions / 31) * 100);

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics &amp; Progress</h1>
          <p className="page-subtitle">
            Interactive Recharts visualizations powered strictly by your saved data
          </p>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid-4">
        <div className="card card-hover">
          <div className="flex justify-between items-center text-sm text-[var(--text-secondary)]">
            <span>Total Study Hours</span>
            <Clock size={17} className="text-[var(--pink-text)]" />
          </div>
          <div className="text-3xl font-bold font-serif mt-2">
            <AnimatedCounter value={totalStudyHours} decimals={1} suffix=" hrs" />
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            DSA, Aptitude, Yoga, English &amp; Focus
          </div>
        </div>

        <div className="card card-hover">
          <div className="flex justify-between items-center text-sm text-[var(--text-secondary)]">
            <span>Best Productive Day</span>
            <Star size={17} className="text-[var(--butter-text)]" />
          </div>
          <div className="text-xl font-bold font-serif mt-2.5">
            {bestDayObj.overall > 0 ? formatReadableDate(bestDayObj.date) : 'No data yet'}
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {bestDayObj.overall > 0 ? `${bestDayObj.overall}% combined score` : 'Complete tasks to track'}
          </div>
        </div>

        <div className="card card-hover flex justify-between items-center">
          <div>
            <div className="text-sm text-[var(--text-secondary)]">Current Streak</div>
            <div className="text-3xl font-bold font-serif mt-1.5">
              <AnimatedCounter value={metrics.currentStreak} suffix="d" />
            </div>
            <div className="text-xs text-[var(--text-muted)]">Best: {metrics.bestStreak} days</div>
          </div>
          <LottieBadge animationData={flameStreakLottie} size={50} />
        </div>

        <div className="card card-hover">
          <div className="flex justify-between items-center text-sm text-[var(--text-secondary)]">
            <span>Aptitude Accuracy</span>
            <TrendingUp size={17} className="text-[var(--lavender-text)]" />
          </div>
          <div className="text-3xl font-bold font-serif mt-2">
            <AnimatedCounter value={metrics.aptitudeAccuracy} suffix="%" />
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {metrics.aptitudeQuestions} questions attempted
          </div>
        </div>
      </div>

      {/* Daily Productivity Area Chart (Tasks vs Habits) */}
      <div className="card">
        <h2 className="text-xl font-semibold">Daily Productivity Comparison (Jan 1–31)</h2>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          Timetable completion vs Habit consistency across the month
        </p>
        <div style={{ width: '100%', height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="taskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F4A9B8" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#F4A9B8" stopOpacity={0.04} />
                </linearGradient>
                <linearGradient id="habitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C3B1E1" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#C3B1E1" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                interval={2}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(l) => `Jan ${l}, 2027`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area
                type="monotone"
                dataKey="tasks"
                name="Timetable %"
                stroke="#E589A0"
                strokeWidth={2.5}
                fill="url(#taskGrad)"
                animationDuration={850}
              />
              <Area
                type="monotone"
                dataKey="habits"
                name="Habits %"
                stroke="#A78FD4"
                strokeWidth={2.5}
                fill="url(#habitGrad)"
                animationDuration={950}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekly Comparison & Monthly Habit Completion */}
      <div className="grid-2">
        <div className="card">
          <h2 className="text-xl font-semibold">Weekly Comparison</h2>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Tasks, Habits, and Overall average across Weeks 1–5
          </p>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Tasks" fill="#F4A9B8" radius={[6, 6, 2, 2]} animationDuration={750} />
                <Bar dataKey="Habits" fill="#C3B1E1" radius={[6, 6, 2, 2]} animationDuration={850} />
                <Bar dataKey="Overall" fill="#9EC5AB" radius={[6, 6, 2, 2]} animationDuration={950} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold">Monthly Habit Completion</h2>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Percentage of 31 days completed per habit
          </p>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={habitData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v, _n, item) => [`${v}%`, item.payload.fullName]}
                />
                <Bar dataKey="pct" radius={[8, 8, 3, 3]} animationDuration={800}>
                  {habitData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* DSA Difficulty Breakdown + Domain Progress */}
      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.35fr)' }}>
        <div className="card flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-semibold">LeetCode Difficulty Mix</h2>
            <p className="text-sm text-[var(--text-secondary)] mb-3">
              Solved &amp; revised problems by difficulty
            </p>
          </div>
          {diffPieData.length === 0 ? (
            <EmptyState
              lottie
              title="No solved problems yet"
              description="Solve and log LeetCode problems to visualize your Easy / Medium / Hard ratio."
            />
          ) : (
            <div style={{ width: '100%', height: 210 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={diffPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                    dataKey="value"
                    animationDuration={850}
                  >
                    {diffPieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="grid-2">
          <div className="card flex flex-col justify-between gap-3">
            <h3 className="text-base font-semibold">LeetCode Progress</h3>
            <div className="flex items-center gap-4">
              <ProgressRing
                value={
                  metrics.totalDsaCount > 0
                    ? Math.round((metrics.solvedDsaCount / metrics.totalDsaCount) * 100)
                    : 0
                }
                size={68}
                strokeWidth={7}
                color="var(--pink)"
              >
                <span className="font-bold text-sm">{metrics.solvedDsaCount}</span>
              </ProgressRing>
              <div className="text-sm text-[var(--text-secondary)]">
                of {metrics.totalDsaCount} tracked problems solved
              </div>
            </div>
          </div>

          <div className="card flex flex-col justify-between gap-3">
            <h3 className="text-base font-semibold">Yoga Consistency</h3>
            <div className="text-2xl font-bold font-serif">
              {yogaConsistency}% <span className="text-sm font-normal text-[var(--text-muted)]">({metrics.yogaMinutes}m)</span>
            </div>
            <ProgressBar value={yogaConsistency} color="var(--sage)" />
          </div>

          <div className="card flex flex-col justify-between gap-3">
            <h3 className="text-base font-semibold">English Practice</h3>
            <div className="text-2xl font-bold font-serif">
              {metrics.englishMinutes} mins
            </div>
            <ProgressBar
              value={Math.min(100, Math.round((metrics.englishSessions / 31) * 100))}
              color="var(--peach)"
            />
          </div>

          <div className="card flex flex-col justify-between gap-3">
            <h3 className="text-base font-semibold flex items-center gap-1.5">
              <Timer size={16} className="text-[var(--lavender-text)]" /> Focus Time
            </h3>
            <div className="text-2xl font-bold font-serif">
              {focusMinutes} mins
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              {(state.focusSessions || []).length} Pomodoro session(s)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
