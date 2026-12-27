import { JAN_2027_DAYS } from './dateUtils.js';

export function getTasksForDate(state, dateStr) {
  if (state.timetableByDate[dateStr]) {
    return state.timetableByDate[dateStr];
  }
  return state.defaultTimetable.map((t) => ({ ...t, completed: false }));
}

export function getDailyTaskCompletionPct(state, dateStr) {
  const tasks = getTasksForDate(state, dateStr);
  if (!tasks.length) return 0;
  const done = tasks.filter((t) => t.completed).length;
  return Math.round((done / tasks.length) * 100);
}

export function getDailyHabitCompletionPct(state, dateStr) {
  const habits = state.habits;
  if (!habits.length) return 0;
  const dayMap = state.habitCompletions[dateStr] || {};
  const done = habits.filter((h) => dayMap[h.id]).length;
  return Math.round((done / habits.length) * 100);
}

export function getHabitStreaks(state) {
  const habits = state.habits;
  if (!habits.length) return { current: 0, best: 0 };

  let best = 0;
  let running = 0;

  // A day counts toward overall streak if >= 50% of habits (or >=1 when 1 habit) are completed
  const dayActive = JAN_2027_DAYS.map((dateStr) => {
    const dayMap = state.habitCompletions[dateStr] || {};
    const count = habits.filter((h) => dayMap[h.id]).length;
    return count > 0 && count >= Math.ceil(habits.length * 0.5);
  });

  for (const active of dayActive) {
    if (active) {
      running += 1;
      if (running > best) best = running;
    } else {
      running = 0;
    }
  }

  // Current streak: count backwards from the last active day in Jan 2027
  let lastActiveIdx = -1;
  for (let i = dayActive.length - 1; i >= 0; i--) {
    if (dayActive[i]) {
      lastActiveIdx = i;
      break;
    }
  }

  let current = 0;
  if (lastActiveIdx !== -1) {
    for (let i = lastActiveIdx; i >= 0; i--) {
      if (dayActive[i]) current += 1;
      else break;
    }
  }

  return { current, best };
}

export function getSingleHabitStreaks(state, habitId) {
  let best = 0;
  let running = 0;
  const dayFlags = JAN_2027_DAYS.map((d) => Boolean(state.habitCompletions[d]?.[habitId]));

  for (const flag of dayFlags) {
    if (flag) {
      running += 1;
      if (running > best) best = running;
    } else {
      running = 0;
    }
  }

  let lastIdx = -1;
  for (let i = dayFlags.length - 1; i >= 0; i--) {
    if (dayFlags[i]) {
      lastIdx = i;
      break;
    }
  }
  let current = 0;
  if (lastIdx !== -1) {
    for (let i = lastIdx; i >= 0; i--) {
      if (dayFlags[i]) current += 1;
      else break;
    }
  }
  return { current, best };
}

export function getTotalCompletedHabits(state) {
  let total = 0;
  for (const dateStr of JAN_2027_DAYS) {
    const dayMap = state.habitCompletions[dateStr] || {};
    for (const h of state.habits) {
      if (dayMap[h.id]) total += 1;
    }
  }
  return total;
}

export function getJanuaryProgressPct(state) {
  // Average daily completion across all 31 days (combining timetable + habits where any activity exists, or over 31 days)
  let totalScore = 0;
  for (const dateStr of JAN_2027_DAYS) {
    const taskPct = getDailyTaskCompletionPct(state, dateStr);
    const habitPct = getDailyHabitCompletionPct(state, dateStr);
    totalScore += (taskPct + habitPct) / 2;
  }
  return Math.round(totalScore / 31);
}

export function getOverallMetrics(state) {
  const solvedDsa = state.dsaProblems.filter(
    (p) => p.status === 'Solved' || p.status === 'Revised'
  );
  const aptitudeQuestions = state.aptitudeLogs.reduce(
    (sum, log) => sum + (Number(log.totalQuestions) || 0),
    0
  );
  const aptitudeCorrect = state.aptitudeLogs.reduce(
    (sum, log) => sum + (Number(log.correct) || 0),
    0
  );
  const aptitudeAccuracy =
    aptitudeQuestions > 0 ? Math.round((aptitudeCorrect / aptitudeQuestions) * 100) : 0;

  const yogaEntries = Object.values(state.yogaLogs);
  const yogaSessions = yogaEntries.filter(
    (y) =>
      (Number(y.actualMinutes) || 0) > 0 ||
      Object.values(y.activities || {}).some(Boolean)
  ).length;
  const yogaMinutes = yogaEntries.reduce(
    (sum, y) => sum + (Number(y.actualMinutes) || 0),
    0
  );

  const englishEntries = Object.values(state.englishLogs);
  const englishSessions = englishEntries.filter(
    (e) =>
      (Number(e.actualMinutes) || 0) > 0 ||
      Object.values(e.activities || {}).some(Boolean)
  ).length;
  const englishMinutes = englishEntries.reduce(
    (sum, e) => sum + (Number(e.actualMinutes) || 0),
    0
  );

  const aptitudeMinutes = state.aptitudeLogs.reduce(
    (sum, log) => sum + (Number(log.durationMinutes) || 0),
    0
  );
  // Estimate 30 mins per solved/revised DSA problem + aptitude + yoga + english
  const totalStudyMinutes =
    solvedDsa.length * 30 + aptitudeMinutes + yogaMinutes + englishMinutes;

  const streaks = getHabitStreaks(state);

  return {
    solvedDsaCount: solvedDsa.length,
    totalDsaCount: state.dsaProblems.length,
    aptitudeQuestions,
    aptitudeCorrect,
    aptitudeAccuracy,
    yogaSessions,
    yogaMinutes,
    englishSessions,
    englishMinutes,
    totalStudyHours: Number((totalStudyMinutes / 60).toFixed(1)),
    totalCompletedHabits: getTotalCompletedHabits(state),
    currentStreak: streaks.current,
    bestStreak: streaks.best,
    januaryProgressPct: getJanuaryProgressPct(state),
  };
}
