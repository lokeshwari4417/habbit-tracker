import { JAN_2027_DAYS } from './dateUtils.js';
import { getOverallMetrics, getTasksForDate } from './statsUtils.js';

const LEVEL_THRESHOLDS = [
  { level: 1, title: 'Seedling', minXP: 0 },
  { level: 2, title: 'Sprout', minXP: 200 },
  { level: 3, title: 'Momentum Builder', minXP: 450 },
  { level: 4, title: 'Consistency Star', minXP: 800 },
  { level: 5, title: 'Focused Scholar', minXP: 1250 },
  { level: 6, title: 'Placement Pro', minXP: 1800 },
  { level: 7, title: '2027 Trailblazer', minXP: 2500 },
  { level: 8, title: 'Elite Achiever', minXP: 3400 },
];

export function computeXP(state, precomputedMetrics) {
  let xp = 0;

  // Completed timetable tasks (+10 XP each)
  let completedTasks = 0;
  Object.values(state.timetableByDate || {}).forEach((tasks) => {
    if (Array.isArray(tasks)) {
      completedTasks += tasks.filter((t) => t.completed).length;
    }
  });
  xp += completedTasks * 10;

  // Completed habits (+15 XP each)
  let completedHabits = 0;
  JAN_2027_DAYS.forEach((d) => {
    const map = state.habitCompletions?.[d] || {};
    (state.habits || []).forEach((h) => {
      if (map[h.id]) completedHabits += 1;
    });
  });
  xp += completedHabits * 15;

  // DSA problems
  (state.dsaProblems || []).forEach((p) => {
    if (p.status === 'Attempted') xp += 20;
    else if (p.status === 'Solved') xp += 50;
    else if (p.status === 'Revised') xp += 75;

    if (p.status === 'Solved' || p.status === 'Revised') {
      if (p.difficulty === 'Medium') xp += 15;
      if (p.difficulty === 'Hard') xp += 35;
    }
  });

  // Aptitude logs & mocks
  (state.aptitudeLogs || []).forEach((l) => {
    xp += (Number(l.totalQuestions) || 0) * 2 + (Number(l.correct) || 0) * 3;
  });
  xp += (state.aptitudeMocks || []).length * 60;

  // Yoga & English active days
  const metrics = precomputedMetrics || getOverallMetrics(state);
  xp += metrics.yogaSessions * 30;
  xp += metrics.englishSessions * 30;
  xp += (state.vocabWords || []).length * 10;
  xp += (state.englishJournal || []).length * 20;

  // Completed Focus (Pomodoro) sessions
  xp += (state.focusSessions || []).length * 40;

  return {
    totalXP: xp,
    completedTasks,
    completedHabits,
    focusCount: (state.focusSessions || []).length,
  };
}

export function getLevelInfo(totalXP) {
  let current = LEVEL_THRESHOLDS[0];
  let next = LEVEL_THRESHOLDS[1];

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (totalXP >= LEVEL_THRESHOLDS[i].minXP) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] || null;
    }
  }

  if (!next) {
    const extraLevels = Math.floor((totalXP - current.minXP) / 1000);
    const level = current.level + extraLevels;
    const base = current.minXP + extraLevels * 1000;
    const nextXP = base + 1000;
    return {
      level,
      title: current.title,
      currentXP: totalXP,
      levelStartXP: base,
      nextLevelXP: nextXP,
      progressPct: Math.min(100, Math.round(((totalXP - base) / 1000) * 100)),
      xpToNext: nextXP - totalXP,
    };
  }

  const span = next.minXP - current.minXP;
  return {
    level: current.level,
    title: current.title,
    currentXP: totalXP,
    levelStartXP: current.minXP,
    nextLevelXP: next.minXP,
    progressPct: Math.min(100, Math.round(((totalXP - current.minXP) / span) * 100)),
    xpToNext: next.minXP - totalXP,
  };
}

export function getBadges(state, precomputedMetrics, precomputedXpData) {
  const metrics = precomputedMetrics || getOverallMetrics(state);
  const xpData = precomputedXpData || computeXP(state, metrics);

  const hasPerfectHabitDay =
    (state.habits || []).length > 0 &&
    JAN_2027_DAYS.some((d) => {
      const map = state.habitCompletions?.[d] || {};
      return state.habits.every((h) => map[h.id]);
    });

  return [
    {
      id: 'first-task',
      name: 'First Step',
      desc: 'Complete your first timetable task',
      color: 'pink',
      unlocked: xpData.completedTasks >= 1,
      progress: `${Math.min(1, xpData.completedTasks)}/1`,
    },
    {
      id: 'habit-starter',
      name: 'Habit Spark',
      desc: 'Check off your first daily habit',
      color: 'lavender',
      unlocked: xpData.completedHabits >= 1,
      progress: `${Math.min(1, xpData.completedHabits)}/1`,
    },
    {
      id: 'perfect-day',
      name: 'Perfect Day',
      desc: 'Complete 100% of habits in a day',
      color: 'sage',
      unlocked: hasPerfectHabitDay,
      progress: hasPerfectHabitDay ? '1/1' : '0/1',
    },
    {
      id: 'streak-3',
      name: '3-Day Glow',
      desc: 'Reach a 3-day habit streak',
      color: 'peach',
      unlocked: metrics.bestStreak >= 3,
      progress: `${Math.min(3, metrics.bestStreak)}/3d`,
    },
    {
      id: 'streak-7',
      name: 'Unstoppable Week',
      desc: 'Reach a 7-day habit streak',
      color: 'butter',
      unlocked: metrics.bestStreak >= 7,
      progress: `${Math.min(7, metrics.bestStreak)}/7d`,
    },
    {
      id: 'dsa-1',
      name: 'Code Warmup',
      desc: 'Solve your first LeetCode problem',
      color: 'pink',
      unlocked: metrics.solvedDsaCount >= 1,
      progress: `${Math.min(1, metrics.solvedDsaCount)}/1`,
    },
    {
      id: 'dsa-10',
      name: 'DSA Decathlon',
      desc: 'Solve 10 LeetCode problems',
      color: 'lavender',
      unlocked: metrics.solvedDsaCount >= 10,
      progress: `${Math.min(10, metrics.solvedDsaCount)}/10`,
    },
    {
      id: 'apt-50',
      name: 'Quant Sprinter',
      desc: 'Attempt 50 aptitude questions',
      color: 'lavender',
      unlocked: metrics.aptitudeQuestions >= 50,
      progress: `${Math.min(50, metrics.aptitudeQuestions)}/50`,
    },
    {
      id: 'apt-acc',
      name: 'Accuracy Ace',
      desc: '80%+ accuracy on 20+ aptitude Qs',
      color: 'sage',
      unlocked: metrics.aptitudeQuestions >= 20 && metrics.aptitudeAccuracy >= 80,
      progress: `${metrics.aptitudeAccuracy}%`,
    },
    {
      id: 'yoga-3',
      name: 'Mindful Mover',
      desc: 'Log 3 yoga sessions',
      color: 'sage',
      unlocked: metrics.yogaSessions >= 3,
      progress: `${Math.min(3, metrics.yogaSessions)}/3`,
    },
    {
      id: 'vocab-10',
      name: 'Word Collector',
      desc: 'Save 10 English vocabulary words',
      color: 'peach',
      unlocked: (state.vocabWords || []).length >= 10,
      progress: `${Math.min(10, (state.vocabWords || []).length)}/10`,
    },
    {
      id: 'focus-1',
      name: 'Deep Focus',
      desc: 'Complete 1 Pomodoro session',
      color: 'lavender',
      unlocked: xpData.focusCount >= 1,
      progress: `${Math.min(1, xpData.focusCount)}/1`,
    },
    {
      id: 'focus-5',
      name: 'Flow Master',
      desc: 'Complete 5 Pomodoro sessions',
      color: 'butter',
      unlocked: xpData.focusCount >= 5,
      progress: `${Math.min(5, xpData.focusCount)}/5`,
    },
  ];
}

export function getDailyMissions(state, dateStr) {
  const tasksDone = getTasksForDate(state, dateStr).filter((t) => t.completed).length;
  const dsaToday = (state.dsaProblems || []).filter(
    (p) => p.dateSolved === dateStr && (p.status === 'Solved' || p.status === 'Revised')
  ).length;
  const yogaLog = state.yogaLogs?.[dateStr];
  const yogaToday = Boolean(
    yogaLog &&
      ((Number(yogaLog.actualMinutes) || 0) > 0 ||
        Object.values(yogaLog.activities || {}).some(Boolean))
  );
  const engLog = state.englishLogs?.[dateStr];
  const vocabToday = (state.vocabWords || []).filter((w) => w.date === dateStr).length;
  const englishToday = Boolean(
    vocabToday > 0 ||
      (engLog &&
        ((Number(engLog.actualMinutes) || 0) > 0 ||
          Object.values(engLog.activities || {}).some(Boolean)))
  );
  const focusToday = (state.focusSessions || []).filter((s) => s.date === dateStr).length;
  const habitCount = (state.habits || []).length;
  const habitsDoneToday = (state.habits || []).filter(
    (h) => state.habitCompletions?.[dateStr]?.[h.id]
  ).length;

  return [
    {
      id: 'm-tasks',
      title: 'Complete 3 scheduled tasks',
      xp: 30,
      done: tasksDone >= 3,
      progress: `${Math.min(3, tasksDone)}/3`,
      pct: Math.min(100, Math.round((tasksDone / 3) * 100)),
      targetTab: 'timetable',
      color: 'var(--pink)',
    },
    {
      id: 'm-dsa',
      title: 'Solve 1 LeetCode problem',
      xp: 50,
      done: dsaToday >= 1,
      progress: `${Math.min(1, dsaToday)}/1`,
      pct: dsaToday >= 1 ? 100 : 0,
      targetTab: 'dsa',
      color: 'var(--lavender)',
    },
    {
      id: 'm-yoga',
      title: 'Finish Yoga session',
      xp: 30,
      done: yogaToday,
      progress: yogaToday ? 'Done' : '0/1',
      pct: yogaToday ? 100 : 0,
      targetTab: 'yoga',
      color: 'var(--sage)',
    },
    {
      id: 'm-english',
      title: 'Practice English or save a word',
      xp: 30,
      done: englishToday,
      progress: englishToday ? 'Done' : '0/1',
      pct: englishToday ? 100 : 0,
      targetTab: 'english',
      color: 'var(--peach)',
    },
    {
      id: 'm-focus',
      title: 'Complete 1 Focus Pomodoro',
      xp: 40,
      done: focusToday >= 1,
      progress: `${Math.min(1, focusToday)}/1`,
      pct: focusToday >= 1 ? 100 : 0,
      targetTab: 'focus',
      color: 'var(--lavender)',
    },
    {
      id: 'm-habits',
      title: 'Complete all daily habits',
      xp: 50,
      done: habitCount > 0 && habitsDoneToday === habitCount,
      progress: `${habitsDoneToday}/${habitCount}`,
      pct: habitCount > 0 ? Math.round((habitsDoneToday / habitCount) * 100) : 0,
      targetTab: 'habits',
      color: 'var(--butter)',
    },
  ];
}

export const STREAK_REWARDS = [
  { days: 3, label: 'Spark Starter', reward: '+100 Bonus Vibe', color: 'peach' },
  { days: 7, label: 'Weekly Warrior', reward: 'Golden Flame Badge', color: 'butter' },
  { days: 14, label: 'Fortnight Flow', reward: 'Sage Zen Title', color: 'sage' },
  { days: 21, label: 'Habit Architect', reward: 'Lavender Star Badge', color: 'lavender' },
  { days: 30, label: 'January Legend', reward: 'MY 2027 Crown', color: 'pink' },
];

export function getGamificationSummary(state, activeDate, precomputedMetrics) {
  const metrics = precomputedMetrics || getOverallMetrics(state);
  const xpData = computeXP(state, metrics);
  const levelInfo = getLevelInfo(xpData.totalXP);
  const badges = getBadges(state, metrics, xpData);
  const missions = getDailyMissions(state, activeDate);

  return {
    ...xpData,
    levelInfo,
    badges,
    unlockedBadgesCount: badges.filter((b) => b.unlocked).length,
    missions,
    completedMissionsCount: missions.filter((m) => m.done).length,
    currentStreak: metrics.currentStreak,
    bestStreak: metrics.bestStreak,
  };
}
