import React, { memo, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Trophy,
  CheckCircle2,
  Code2,
  Calculator,
  Flower2,
  BookOpen,
  Sparkles,
  ArrowRight,
  Clock,
  Timer,
  Target,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { DAILY_QUOTES } from '@/data/defaults';
import {
  JAN_2027_DAYS,
  formatReadableDate,
  getDayNumber,
  getTimeMinutes,
} from '@/utils/dateUtils';
import { getDailyTaskCompletionPct, getTasksForDate } from '@/utils/statsUtils';
import { CheckBox, ProgressBar } from '@/components/UI';
import {
  AnimatedCounter,
  FloatingDecor,
  LottieBadge,
  ProgressRing,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '@/components/MotionPrimitives';
import { MotionSelect } from '@/components/MotionSelect';
import { flameStreakLottie, sparkleBloomLottie } from '@/assets/lottieAnimations';

const DAY_OPTIONS = JAN_2027_DAYS.map((d) => ({
  value: d,
  label: formatReadableDate(d),
}));

const TOOLTIP_STYLE = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 12,
  fontSize: 13,
  boxShadow: 'var(--shadow-md)',
};

// Isolated 1-second clock component so Dashboard charts & lists never re-render every second
const LiveClockCard = memo(function LiveClockCard() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-[var(--bg-card)] px-5 py-4 rounded-2xl shadow-soft text-right min-w-[215px]">
      <div className="text-[1.75rem] font-bold font-serif tabular-nums">
        {now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })}
      </div>
      <div className="text-sm text-[var(--text-secondary)]">
        {now.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })}
      </div>
    </div>
  );
});

export default function Dashboard() {
  const {
    state,
    overallMetrics: metrics,
    gamificationSummary: gamification,
    activeDate,
    setActiveDate,
    setActiveTab,
    toggleTaskComplete,
  } = useApp();

  // Compute daily quote & current minute without re-rendering every second
  const [nowMinutes, setNowMinutes] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setNowMinutes(d.getHours() * 60 + d.getMinutes());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const quote = useMemo(() => {
    const now = new Date();
    const dayOfYear = Math.floor(
      (now - new Date(now.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
    );
    return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
  }, []);

  const dailyPct = useMemo(
    () => getDailyTaskCompletionPct(state, activeDate),
    [state.timetableByDate, state.defaultTimetable, activeDate]
  );
  const todayTasks = useMemo(
    () => getTasksForDate(state, activeDate),
    [state.timetableByDate, state.defaultTimetable, activeDate]
  );
  const pendingTasks = useMemo(
    () => todayTasks.filter((t) => !t.completed),
    [todayTasks]
  );

  const upcomingTaskId = useMemo(
    () =>
      todayTasks.find(
        (t) => !t.completed && getTimeMinutes(t.endTime || t.startTime) >= nowMinutes
      )?.id,
    [todayTasks, nowMinutes]
  );

  const monthlyChartData = useMemo(
    () =>
      JAN_2027_DAYS.map((dateStr) => {
        const pct = getDailyTaskCompletionPct(state, dateStr);
        const dayNum = getDayNumber(dateStr);
        return {
          day: `${dayNum}`,
          label: `Jan ${dayNum}`,
          pct,
        };
      }),
    [state.timetableByDate, state.defaultTimetable]
  );

  const moduleCards = useMemo(
    () => [
      {
        id: 'dsa',
        title: 'DSA / LeetCode',
        icon: Code2,
        valueNum: metrics.solvedDsaCount,
        valueSuffix: ' solved',
        sub: `${metrics.totalDsaCount} total tracked`,
        pct: Math.min(
          100,
          Math.round((metrics.solvedDsaCount / Math.max(1, state.targets.leetcodeDaily * 31)) * 100)
        ),
        bg: 'var(--pink-bg)',
        color: 'var(--pink-text)',
        bar: 'var(--pink)',
      },
      {
        id: 'aptitude',
        title: 'Aptitude',
        icon: Calculator,
        valueNum: metrics.aptitudeQuestions,
        valueSuffix: ' Qs',
        sub: `${metrics.aptitudeAccuracy}% accuracy`,
        pct: Math.min(
          100,
          Math.round((metrics.aptitudeQuestions / Math.max(1, state.targets.aptitudeDaily * 31)) * 100)
        ),
        bg: 'var(--lavender-bg)',
        color: 'var(--lavender-text)',
        bar: 'var(--lavender)',
      },
      {
        id: 'yoga',
        title: 'Yoga',
        icon: Flower2,
        valueNum: metrics.yogaSessions,
        valueSuffix: ' sessions',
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
        valueNum: metrics.englishSessions,
        valueSuffix: ' sessions',
        sub: `${metrics.englishMinutes} total mins`,
        pct: Math.min(100, Math.round((metrics.englishSessions / 31) * 100)),
        bg: 'var(--peach-bg)',
        color: 'var(--peach-text)',
        bar: 'var(--peach)',
      },
    ],
    [metrics, state.targets.leetcodeDaily, state.targets.aptitudeDaily]
  );

  return (
    <motion.div
      variants={STAGGER_CONTAINER}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6"
    >
      {/* Hero Greeting Banner */}
      <motion.div
        variants={STAGGER_ITEM}
        className="card relative overflow-hidden border-none p-7"
        style={{ background: 'var(--hero-gradient)' }}
      >
        <FloatingDecor />
        <div className="relative z-10 flex flex-wrap justify-between items-start gap-5">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="pill bg-[var(--bg-card)] text-[var(--text-primary)] shadow-soft">
                <Sparkles size={13} className="text-[var(--accent-strong)]" />
                MY 2027 Command Center
              </span>
              <span className="pill bg-[var(--bg-card)] text-[var(--text-secondary)]">
                Planner Day: {formatReadableDate(activeDate)}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('gamification')}
                className="pill bg-[var(--bg-card)] text-[var(--accent-strong)] cursor-pointer hover:opacity-90"
              >
                <Trophy size={13} />
                Lv.{gamification.levelInfo.level} · {gamification.totalXP} XP
              </button>
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-4xl md:text-[2.45rem] leading-tight">Good Morning!</h1>
              <LottieBadge animationData={sparkleBloomLottie} size={46} />
            </div>

            <p className="text-[var(--text-secondary)] text-base md:text-[1.03rem] italic mt-2">
              “{quote.text}” —{' '}
              <strong className="not-italic text-[var(--text-primary)]">{quote.author}</strong>
            </p>

            <div className="flex flex-wrap gap-2.5 mt-5">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setActiveTab('focus')}
              >
                <Timer size={15} /> Start Focus Session
              </button>
              <button
                type="button"
                className="btn bg-[var(--bg-card)] text-[var(--text-primary)] btn-sm shadow-soft"
                onClick={() => setActiveTab('timetable')}
              >
                Open Timetable <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <LiveClockCard />
        </div>
      </motion.div>

      {/* Animated Progress Rings & Streak KPI Strip */}
      <motion.div variants={STAGGER_ITEM} className="grid-4">
        <div className="card card-hover flex items-center gap-4">
          <ProgressRing
            value={metrics.januaryProgressPct}
            size={78}
            strokeWidth={8}
            color="var(--pink)"
          >
            <span className="font-serif font-bold text-base">
              <AnimatedCounter value={metrics.januaryProgressPct} suffix="%" />
            </span>
          </ProgressRing>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              January 2027
            </div>
            <div className="font-serif text-lg font-semibold leading-snug">Monthly Progress</div>
            <div className="text-xs text-[var(--text-secondary)]">31-day combined avg</div>
          </div>
        </div>

        <div className="card card-hover flex items-center gap-4">
          <ProgressRing value={dailyPct} size={78} strokeWidth={8} color="var(--sage)">
            <span className="font-serif font-bold text-base">
              <AnimatedCounter value={dailyPct} suffix="%" />
            </span>
          </ProgressRing>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {formatReadableDate(activeDate).split(',')[0]}
            </div>
            <div className="font-serif text-lg font-semibold leading-snug">Daily Completion</div>
            <div className="text-xs text-[var(--text-secondary)]">
              {todayTasks.length - pendingTasks.length}/{todayTasks.length} tasks done
            </div>
          </div>
        </div>

        <div className="card card-hover flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Current / Best Streak
            </div>
            <div className="text-3xl font-bold font-serif mt-1">
              <AnimatedCounter value={metrics.currentStreak} suffix="d" />
              <span className="text-base text-[var(--text-muted)] font-normal">
                {' '}
                / {metrics.bestStreak}d
              </span>
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">50%+ daily habits</div>
          </div>
          <LottieBadge animationData={flameStreakLottie} size={58} />
        </div>

        <div className="card card-hover flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Completed Habits
            </div>
            <div className="text-3xl font-bold font-serif mt-1">
              <AnimatedCounter value={metrics.totalCompletedHabits} />
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">
              {gamification.totalXP} total XP earned
            </div>
          </div>
          <span className="w-12 h-12 rounded-2xl bg-[var(--sage-bg)] text-[var(--sage-text)] inline-flex items-center justify-center">
            <CheckCircle2 size={22} />
          </span>
        </div>
      </motion.div>

      {/* 4 Module Progress Cards */}
      <motion.div variants={STAGGER_ITEM} className="grid-4">
        {moduleCards.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveTab(m.id)}
              className="card card-hover text-left flex flex-col gap-3 cursor-pointer"
            >
              <div className="flex justify-between items-center w-full">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{ background: m.bg, color: m.color }}
                >
                  <Icon size={20} />
                </div>
                <ArrowRight size={16} className="text-[var(--text-muted)]" />
              </div>
              <div>
                <div className="text-sm text-[var(--text-secondary)] font-semibold">{m.title}</div>
                <div className="text-2xl font-bold font-serif mt-0.5">
                  <AnimatedCounter value={m.valueNum} suffix={m.valueSuffix} />
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">{m.sub}</div>
              </div>
              <ProgressBar value={m.pct} color={m.bar} height={8} />
            </button>
          );
        })}
      </motion.div>

      {/* Monthly Progress Area Chart (Recharts) + Daily Missions */}
      <motion.div
        variants={STAGGER_ITEM}
        className="grid-2"
        style={{ gridTemplateColumns: 'minmax(0, 1.45fr) minmax(0, 1fr)' }}
      >
        <div className="card">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <div>
              <h2 className="text-xl font-semibold">January 2027 Progress Curve</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Daily timetable completion percentage across Jan 1–31
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Active Day:
              </label>
              <MotionSelect
                value={activeDate}
                onChange={setActiveDate}
                options={DAY_OPTIONS}
                ariaLabel="Select active day"
                style={{ minWidth: 170 }}
              />
            </div>
          </div>

          <div style={{ width: '100%', height: 225 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F4A9B8" stopOpacity={0.65} />
                    <stop offset="95%" stopColor="#C3B1E1" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v) => [`${v}%`, 'Completion']}
                  labelFormatter={(l) => `Jan ${l}, 2027`}
                />
                <Area
                  type="monotone"
                  dataKey="pct"
                  stroke="#E0899D"
                  strokeWidth={2.5}
                  fill="url(#dashAreaGrad)"
                  animationDuration={350}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Missions Preview */}
        <div className="card flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Target size={19} className="text-[var(--accent-strong)]" />
              Daily Missions
            </h2>
            <span className="pill pill-accent">
              {gamification.completedMissionsCount}/{gamification.missions.length} done
            </span>
          </div>

          <div className="flex flex-col gap-2.5 flex-1">
            {gamification.missions.slice(0, 5).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveTab(m.targetTab)}
                className="text-left p-2.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--accent-bg)] transition-colors flex flex-col gap-1.5 cursor-pointer"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className={`font-semibold ${m.done ? 'line-through opacity-70' : ''}`}>
                    {m.title}
                  </span>
                  <span className={`pill ${m.done ? 'pill-sage' : 'pill-butter'} text-[0.7rem]`}>
                    {m.done ? 'Done' : `+${m.xp} XP`}
                  </span>
                </div>
                <ProgressBar value={m.pct} color={m.done ? 'var(--sage)' : m.color} height={5} />
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Today's Schedule & Pending Tasks */}
      <motion.div variants={STAGGER_ITEM} className="grid-2">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Today’s Schedule</h2>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => setActiveTab('timetable')}
            >
              Full Timetable <ArrowRight size={14} />
            </button>
          </div>
          <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
            {todayTasks.map((task) => {
              const isUpcoming = task.id === upcomingTaskId;
              return (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-xl transition-opacity"
                  style={{
                    background: isUpcoming ? 'var(--lavender-bg)' : 'var(--bg-subtle)',
                    border: isUpcoming ? '1px solid var(--lavender)' : '1px solid transparent',
                    opacity: task.completed ? 0.65 : 1,
                  }}
                >
                  <CheckBox
                    checked={task.completed}
                    onClick={() => toggleTaskComplete(activeDate, task.id)}
                  />
                  <div className="flex-1 min-w-0">
                    <div
                      className={`font-semibold text-[0.94rem] ${
                        task.completed ? 'line-through' : ''
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                      <Clock size={12} /> {task.displayTime}
                      {isUpcoming && (
                        <span className="pill pill-lavender py-0 px-2 text-[0.7rem]">
                          Up Next
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Today’s Pending Tasks</h2>
            <span className="pill pill-pink">{pendingTasks.length} remaining</span>
          </div>
          {pendingTasks.length === 0 ? (
            <div className="p-8 text-center text-[var(--sage-text)] bg-[var(--sage-bg)] rounded-2xl">
              <strong>All tasks completed for {formatReadableDate(activeDate)}!</strong>
              <p className="text-sm mt-1">Amazing consistency today.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
              {pendingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-subtle)]"
                >
                  <CheckBox
                    checked={false}
                    onClick={() => toggleTaskComplete(activeDate, task.id)}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[0.94rem] truncate">{task.title}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {task.displayTime} · {task.category}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
