import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_FOCUS_SETTINGS, INITIAL_STATE, STORAGE_KEY } from '../data/defaults';
import { getDefaultActiveDate, formatRangeDisplay } from '../utils/dateUtils';
import { fireCelebrationConfetti, fireGrandCelebration } from '../utils/confetti';
import { getOverallMetrics } from '../utils/statsUtils';
import { getGamificationSummary } from '../utils/gamificationUtils';

const AppContext = createContext(null);
const NavContext = createContext(null);
const ToastContext = createContext(null);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL_STATE,
      ...parsed,
      targets: { ...INITIAL_STATE.targets, ...(parsed.targets || {}) },
      focusSettings: { ...DEFAULT_FOCUS_SETTINGS, ...(parsed.focusSettings || {}) },
      focusSessions: Array.isArray(parsed.focusSessions) ? parsed.focusSessions : [],
      accent: parsed.accent || 'pink',
      reducedMotion: Boolean(parsed.reducedMotion),
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [activeDate, setActiveDate] = useState(getDefaultActiveDate);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const latestStateRef = useRef(state);
  latestStateRef.current = state;

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((message, sub = '', type = 'celebration') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const id = Date.now() + Math.random();
    setToast({ id, message, sub, type });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3600);
  }, []);

  // Debounced localStorage persistence + flush on page unload so rapid clicks stay silky
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        console.error('Failed to persist state:', err);
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const flush = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(latestStateRef.current));
      } catch {
        // ignore quota errors during unload
      }
    };
    window.addEventListener('beforeunload', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', state.accent || 'pink');
  }, [state.accent]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const apply = () => {
      document.documentElement.setAttribute(
        'data-reduced-motion',
        state.reducedMotion || mq?.matches ? 'true' : 'false'
      );
    };
    apply();
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [state.reducedMotion]);

  // Precompute metrics & gamification once per state/date change
  const overallMetrics = useMemo(() => getOverallMetrics(state), [state]);
  const gamificationSummary = useMemo(
    () => getGamificationSummary(state, activeDate, overallMetrics),
    [state, activeDate, overallMetrics]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setAccent = useCallback((accent) => {
    setState((prev) => ({ ...prev, accent }));
  }, []);

  const setReducedMotion = useCallback((reducedMotion) => {
    setState((prev) => ({ ...prev, reducedMotion: Boolean(reducedMotion) }));
  }, []);

  // --- Timetable Actions ---
  const ensureDayTasks = (prev, dateStr) => {
    if (prev.timetableByDate[dateStr]) return prev.timetableByDate[dateStr];
    return prev.defaultTimetable.map((t) => ({ ...t, completed: false }));
  };

  const toggleTaskComplete = useCallback(
    (dateStr, taskId) => {
      setState((prev) => {
        const currentTasks = ensureDayTasks(prev, dateStr);
        const target = currentTasks.find((t) => t.id === taskId);
        const tasks = currentTasks.map((t) =>
          t.id === taskId ? { ...t, completed: !t.completed } : t
        );
        if (target && !target.completed && tasks.every((t) => t.completed)) {
          setTimeout(() => {
            fireGrandCelebration();
            showToast('All timetable tasks completed!', 'Amazing consistency today (+10 XP)');
          }, 60);
        }
        return {
          ...prev,
          timetableByDate: { ...prev.timetableByDate, [dateStr]: tasks },
        };
      });
    },
    [showToast]
  );

  const addTaskToDate = useCallback((dateStr, { startTime, endTime, title, category }) => {
    setState((prev) => {
      const tasks = ensureDayTasks(prev, dateStr);
      const newTask = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        startTime,
        endTime: endTime || startTime,
        displayTime: formatRangeDisplay(startTime, endTime || startTime),
        title: title.trim(),
        category: category || 'Personal',
        completed: false,
      };
      const updated = [...tasks, newTask].sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      );
      return {
        ...prev,
        timetableByDate: { ...prev.timetableByDate, [dateStr]: updated },
      };
    });
  }, []);

  const updateTaskOnDate = useCallback((dateStr, taskId, updates) => {
    setState((prev) => {
      const tasks = ensureDayTasks(prev, dateStr)
        .map((t) => {
          if (t.id !== taskId) return t;
          const nextStart = updates.startTime ?? t.startTime;
          const nextEnd = updates.endTime ?? t.endTime;
          return {
            ...t,
            ...updates,
            displayTime: formatRangeDisplay(nextStart, nextEnd),
          };
        })
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
      return {
        ...prev,
        timetableByDate: { ...prev.timetableByDate, [dateStr]: tasks },
      };
    });
  }, []);

  const deleteTaskFromDate = useCallback((dateStr, taskId) => {
    setState((prev) => {
      const tasks = ensureDayTasks(prev, dateStr).filter((t) => t.id !== taskId);
      return {
        ...prev,
        timetableByDate: { ...prev.timetableByDate, [dateStr]: tasks },
      };
    });
  }, []);

  const updateDefaultTimetable = useCallback((newDefaultList) => {
    const sorted = [...newDefaultList].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
    setState((prev) => ({
      ...prev,
      defaultTimetable: sorted,
    }));
  }, []);

  // --- DSA Actions ---
  const addDsaProblem = useCallback(
    (problem) => {
      setState((prev) => {
        const nextProblems = [{ id: `dsa-${Date.now()}`, ...problem }, ...prev.dsaProblems];
        const isSolvedNow = problem.status === 'Solved' || problem.status === 'Revised';
        if (isSolvedNow) {
          const solvedToday = nextProblems.filter(
            (p) =>
              p.dateSolved === problem.dateSolved &&
              (p.status === 'Solved' || p.status === 'Revised')
          ).length;
          if (solvedToday === Number(prev.targets.leetcodeDaily)) {
            setTimeout(() => {
              fireGrandCelebration();
              showToast('Daily DSA Target Reached!', `${solvedToday} problems solved today!`);
            }, 80);
          } else {
            setTimeout(() => {
              fireCelebrationConfetti({ particleCount: 45 });
              showToast('Problem logged!', `+${problem.status === 'Revised' ? 75 : 50} XP earned`);
            }, 80);
          }
        }
        return { ...prev, dsaProblems: nextProblems };
      });
    },
    [showToast]
  );

  const updateDsaProblem = useCallback(
    (id, updates) => {
      setState((prev) => {
        const old = prev.dsaProblems.find((p) => p.id === id);
        const nextProblems = prev.dsaProblems.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        );
        if (
          old &&
          old.status !== updates.status &&
          (updates.status === 'Solved' || updates.status === 'Revised')
        ) {
          setTimeout(() => {
            fireCelebrationConfetti({ particleCount: 45 });
            showToast(`Marked as ${updates.status}!`, 'Keep up the DSA momentum');
          }, 80);
        }
        return { ...prev, dsaProblems: nextProblems };
      });
    },
    [showToast]
  );

  const deleteDsaProblem = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      dsaProblems: prev.dsaProblems.filter((p) => p.id !== id),
    }));
  }, []);

  // --- Aptitude Actions ---
  const addAptitudeLog = useCallback(
    (log) => {
      setState((prev) => ({
        ...prev,
        aptitudeLogs: [{ id: `apt-${Date.now()}`, ...log }, ...prev.aptitudeLogs],
      }));
      showToast('Aptitude practice saved!', `${log.correct}/${log.totalQuestions} correct`);
    },
    [showToast]
  );

  const deleteAptitudeLog = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      aptitudeLogs: prev.aptitudeLogs.filter((l) => l.id !== id),
    }));
  }, []);

  const addAptitudeMock = useCallback(
    (mock) => {
      setState((prev) => ({
        ...prev,
        aptitudeMocks: [{ id: `mock-${Date.now()}`, ...mock }, ...prev.aptitudeMocks],
      }));
      fireCelebrationConfetti({ particleCount: 55 });
      showToast('Mock test recorded!', '+60 XP earned');
    },
    [showToast]
  );

  const deleteAptitudeMock = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      aptitudeMocks: prev.aptitudeMocks.filter((m) => m.id !== id),
    }));
  }, []);

  const setAptitudeTopicNote = useCallback((topic, note) => {
    setState((prev) => ({
      ...prev,
      aptitudeTopicNotes: { ...prev.aptitudeTopicNotes, [topic]: note },
    }));
  }, []);

  // --- Yoga Actions ---
  const updateYogaLog = useCallback(
    (dateStr, updates) => {
      setState((prev) => {
        const existing = prev.yogaLogs[dateStr] || {
          activities: { surya: false, stretching: false, poses: false, meditation: false },
          actualMinutes: 0,
          notes: '',
        };
        const nextActivities = {
          ...existing.activities,
          ...(updates.activities || {}),
        };
        const wasAllDone = Object.values(existing.activities).every(Boolean);
        const isNowAllDone = Object.values(nextActivities).every(Boolean);
        if (!wasAllDone && isNowAllDone) {
          setTimeout(() => {
            fireCelebrationConfetti({
              particleCount: 65,
              colors: ['#9EC5AB', '#C3B1E1', '#F7C59F'],
            });
            showToast('Daily Yoga complete!', 'Peaceful mind, strong body (+30 XP)');
          }, 60);
        }
        return {
          ...prev,
          yogaLogs: {
            ...prev.yogaLogs,
            [dateStr]: {
              ...existing,
              ...updates,
              activities: nextActivities,
            },
          },
        };
      });
    },
    [showToast]
  );

  // --- English Actions ---
  const updateEnglishLog = useCallback(
    (dateStr, updates) => {
      setState((prev) => {
        const existing = prev.englishLogs[dateStr] || {
          activities: { grammar: false, vocabulary: false, reading: false, speaking: false },
          actualMinutes: 0,
          grammarTopic: '',
          speakingTopic: '',
          confidence: 3,
        };
        const nextActivities = {
          ...existing.activities,
          ...(updates.activities || {}),
        };
        const wasAllDone = Object.values(existing.activities).every(Boolean);
        const isNowAllDone = Object.values(nextActivities).every(Boolean);
        if (!wasAllDone && isNowAllDone) {
          setTimeout(() => {
            fireCelebrationConfetti({
              particleCount: 65,
              colors: ['#F7C59F', '#F4A9B8', '#EED68A'],
            });
            showToast('Daily English practice complete!', 'Fluency grows every day (+30 XP)');
          }, 60);
        }
        return {
          ...prev,
          englishLogs: {
            ...prev.englishLogs,
            [dateStr]: {
              ...existing,
              ...updates,
              activities: nextActivities,
            },
          },
        };
      });
    },
    [showToast]
  );

  const addVocabWord = useCallback(
    (entry) => {
      setState((prev) => ({
        ...prev,
        vocabWords: [{ id: `voc-${Date.now()}`, ...entry }, ...prev.vocabWords],
      }));
      showToast('Vocabulary saved!', '+10 XP earned');
    },
    [showToast]
  );

  const deleteVocabWord = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      vocabWords: prev.vocabWords.filter((w) => w.id !== id),
    }));
  }, []);

  const addJournalEntry = useCallback(
    (entry) => {
      setState((prev) => ({
        ...prev,
        englishJournal: [{ id: `jrn-${Date.now()}`, ...entry }, ...prev.englishJournal],
      }));
      showToast('Journal entry saved!', '+20 XP earned');
    },
    [showToast]
  );

  const deleteJournalEntry = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      englishJournal: prev.englishJournal.filter((j) => j.id !== id),
    }));
  }, []);

  // --- Habit Actions ---
  const toggleHabitCompletion = useCallback(
    (dateStr, habitId) => {
      setState((prev) => {
        const dayMap = prev.habitCompletions[dateStr] || {};
        const nextVal = !dayMap[habitId];
        const nextDayMap = { ...dayMap, [habitId]: nextVal };

        if (nextVal && prev.habits.length > 0) {
          const allDone = prev.habits.every((h) => nextDayMap[h.id]);
          if (allDone) {
            setTimeout(() => {
              fireGrandCelebration();
              showToast('All Daily Habits Completed!', `You crushed ${dateStr}! Keep the flame alive.`);
            }, 60);
          }
        }

        return {
          ...prev,
          habitCompletions: {
            ...prev.habitCompletions,
            [dateStr]: nextDayMap,
          },
        };
      });
    },
    [showToast]
  );

  const addHabit = useCallback((name, color) => {
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        { id: `hab-${Date.now()}`, name: name.trim(), color: color || 'pink' },
      ],
    }));
  }, []);

  const updateHabit = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
    }));
  }, []);

  const deleteHabit = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  }, []);

  // --- Focus / Pomodoro Actions ---
  const addFocusSession = useCallback(
    (session) => {
      setState((prev) => ({
        ...prev,
        focusSessions: [
          { id: `foc-${Date.now()}`, ...session },
          ...(prev.focusSessions || []),
        ],
      }));
      fireGrandCelebration();
      showToast('Focus session complete!', `+40 XP · ${session.durationMinutes} min deep work logged`);
    },
    [showToast]
  );

  const updateFocusSettings = useCallback((settings) => {
    setState((prev) => ({
      ...prev,
      focusSettings: { ...prev.focusSettings, ...settings },
    }));
  }, []);

  const deleteFocusSession = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      focusSessions: (prev.focusSessions || []).filter((f) => f.id !== id),
    }));
  }, []);

  // --- Settings / Backup ---
  const updateTargets = useCallback((newTargets) => {
    setState((prev) => ({
      ...prev,
      targets: { ...prev.targets, ...newTargets },
    }));
  }, []);

  const importState = useCallback((importedData) => {
    if (!importedData || typeof importedData !== 'object') {
      throw new Error('Invalid JSON backup structure');
    }
    setState({
      ...INITIAL_STATE,
      ...importedData,
      targets: { ...INITIAL_STATE.targets, ...(importedData.targets || {}) },
      focusSettings: {
        ...DEFAULT_FOCUS_SETTINGS,
        ...(importedData.focusSettings || {}),
      },
      focusSessions: Array.isArray(importedData.focusSessions)
        ? importedData.focusSessions
        : [],
      accent: importedData.accent || 'pink',
      reducedMotion: Boolean(importedData.reducedMotion),
    });
  }, []);

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  }, []);

  const navValue = useMemo(
    () => ({ activeTab, setActiveTab, activeDate, setActiveDate }),
    [activeTab, activeDate]
  );

  const toastValue = useMemo(
    () => ({ toast, showToast, dismissToast }),
    [toast, showToast, dismissToast]
  );

  const appValue = useMemo(
    () => ({
      state,
      overallMetrics,
      gamificationSummary,
      activeDate,
      setActiveDate,
      activeTab,
      setActiveTab,
      toast,
      dismissToast,
      showToast,
      toggleTheme,
      setAccent,
      setReducedMotion,
      toggleTaskComplete,
      addTaskToDate,
      updateTaskOnDate,
      deleteTaskFromDate,
      updateDefaultTimetable,
      addDsaProblem,
      updateDsaProblem,
      deleteDsaProblem,
      addAptitudeLog,
      deleteAptitudeLog,
      addAptitudeMock,
      deleteAptitudeMock,
      setAptitudeTopicNote,
      updateYogaLog,
      updateEnglishLog,
      addVocabWord,
      deleteVocabWord,
      addJournalEntry,
      deleteJournalEntry,
      toggleHabitCompletion,
      addHabit,
      updateHabit,
      deleteHabit,
      addFocusSession,
      updateFocusSettings,
      deleteFocusSession,
      updateTargets,
      importState,
      resetAllData,
    }),
    [
      state,
      overallMetrics,
      gamificationSummary,
      activeDate,
      activeTab,
      toast,
      dismissToast,
      showToast,
      toggleTheme,
      setAccent,
      setReducedMotion,
      toggleTaskComplete,
      addTaskToDate,
      updateTaskOnDate,
      deleteTaskFromDate,
      updateDefaultTimetable,
      addDsaProblem,
      updateDsaProblem,
      deleteDsaProblem,
      addAptitudeLog,
      deleteAptitudeLog,
      addAptitudeMock,
      deleteAptitudeMock,
      setAptitudeTopicNote,
      updateYogaLog,
      updateEnglishLog,
      addVocabWord,
      deleteVocabWord,
      addJournalEntry,
      deleteJournalEntry,
      toggleHabitCompletion,
      addHabit,
      updateHabit,
      deleteHabit,
      addFocusSession,
      updateFocusSettings,
      deleteFocusSession,
      updateTargets,
      importState,
      resetAllData,
    ]
  );

  return (
    <AppContext.Provider value={appValue}>
      <NavContext.Provider value={navValue}>
        <ToastContext.Provider value={toastValue}>{children}</ToastContext.Provider>
      </NavContext.Provider>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function useNav() {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error('useNav must be used inside AppProvider');
  return ctx;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside AppProvider');
  return ctx;
}
