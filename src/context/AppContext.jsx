import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_STATE, STORAGE_KEY } from '../data/defaults';
import { getDefaultActiveDate, formatRangeDisplay } from '../utils/dateUtils';

const AppContext = createContext(null);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL_STATE,
      ...parsed,
      targets: { ...INITIAL_STATE.targets, ...(parsed.targets || {}) },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [activeDate, setActiveDate] = useState(getDefaultActiveDate);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist state:', err);
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
  }, [state.theme]);

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  // --- Timetable Actions ---
  const ensureDayTasks = (prev, dateStr) => {
    if (prev.timetableByDate[dateStr]) return prev.timetableByDate[dateStr];
    return prev.defaultTimetable.map((t) => ({ ...t, completed: false }));
  };

  const toggleTaskComplete = (dateStr, taskId) => {
    setState((prev) => {
      const tasks = ensureDayTasks(prev, dateStr).map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      return {
        ...prev,
        timetableByDate: { ...prev.timetableByDate, [dateStr]: tasks },
      };
    });
  };

  const addTaskToDate = (dateStr, { startTime, endTime, title, category }) => {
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
  };

  const updateTaskOnDate = (dateStr, taskId, updates) => {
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
  };

  const deleteTaskFromDate = (dateStr, taskId) => {
    setState((prev) => {
      const tasks = ensureDayTasks(prev, dateStr).filter((t) => t.id !== taskId);
      return {
        ...prev,
        timetableByDate: { ...prev.timetableByDate, [dateStr]: tasks },
      };
    });
  };

  const updateDefaultTimetable = (newDefaultList) => {
    const sorted = [...newDefaultList].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
    setState((prev) => ({
      ...prev,
      defaultTimetable: sorted,
    }));
  };

  // --- DSA Actions ---
  const addDsaProblem = (problem) => {
    setState((prev) => ({
      ...prev,
      dsaProblems: [
        {
          id: `dsa-${Date.now()}`,
          ...problem,
        },
        ...prev.dsaProblems,
      ],
    }));
  };

  const updateDsaProblem = (id, updates) => {
    setState((prev) => ({
      ...prev,
      dsaProblems: prev.dsaProblems.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    }));
  };

  const deleteDsaProblem = (id) => {
    setState((prev) => ({
      ...prev,
      dsaProblems: prev.dsaProblems.filter((p) => p.id !== id),
    }));
  };

  // --- Aptitude Actions ---
  const addAptitudeLog = (log) => {
    setState((prev) => ({
      ...prev,
      aptitudeLogs: [{ id: `apt-${Date.now()}`, ...log }, ...prev.aptitudeLogs],
    }));
  };

  const deleteAptitudeLog = (id) => {
    setState((prev) => ({
      ...prev,
      aptitudeLogs: prev.aptitudeLogs.filter((l) => l.id !== id),
    }));
  };

  const addAptitudeMock = (mock) => {
    setState((prev) => ({
      ...prev,
      aptitudeMocks: [{ id: `mock-${Date.now()}`, ...mock }, ...prev.aptitudeMocks],
    }));
  };

  const deleteAptitudeMock = (id) => {
    setState((prev) => ({
      ...prev,
      aptitudeMocks: prev.aptitudeMocks.filter((m) => m.id !== id),
    }));
  };

  const setAptitudeTopicNote = (topic, note) => {
    setState((prev) => ({
      ...prev,
      aptitudeTopicNotes: { ...prev.aptitudeTopicNotes, [topic]: note },
    }));
  };

  // --- Yoga Actions ---
  const updateYogaLog = (dateStr, updates) => {
    setState((prev) => {
      const existing = prev.yogaLogs[dateStr] || {
        activities: { surya: false, stretching: false, poses: false, meditation: false },
        actualMinutes: 0,
        notes: '',
      };
      return {
        ...prev,
        yogaLogs: {
          ...prev.yogaLogs,
          [dateStr]: {
            ...existing,
            ...updates,
            activities: {
              ...existing.activities,
              ...(updates.activities || {}),
            },
          },
        },
      };
    });
  };

  // --- English Actions ---
  const updateEnglishLog = (dateStr, updates) => {
    setState((prev) => {
      const existing = prev.englishLogs[dateStr] || {
        activities: { grammar: false, vocabulary: false, reading: false, speaking: false },
        actualMinutes: 0,
        grammarTopic: '',
        speakingTopic: '',
        confidence: 3,
      };
      return {
        ...prev,
        englishLogs: {
          ...prev.englishLogs,
          [dateStr]: {
            ...existing,
            ...updates,
            activities: {
              ...existing.activities,
              ...(updates.activities || {}),
            },
          },
        },
      };
    });
  };

  const addVocabWord = (entry) => {
    setState((prev) => ({
      ...prev,
      vocabWords: [{ id: `voc-${Date.now()}`, ...entry }, ...prev.vocabWords],
    }));
  };

  const deleteVocabWord = (id) => {
    setState((prev) => ({
      ...prev,
      vocabWords: prev.vocabWords.filter((w) => w.id !== id),
    }));
  };

  const addJournalEntry = (entry) => {
    setState((prev) => ({
      ...prev,
      englishJournal: [{ id: `jrn-${Date.now()}`, ...entry }, ...prev.englishJournal],
    }));
  };

  const deleteJournalEntry = (id) => {
    setState((prev) => ({
      ...prev,
      englishJournal: prev.englishJournal.filter((j) => j.id !== id),
    }));
  };

  // --- Habit Actions ---
  const toggleHabitCompletion = (dateStr, habitId) => {
    setState((prev) => {
      const dayMap = prev.habitCompletions[dateStr] || {};
      return {
        ...prev,
        habitCompletions: {
          ...prev.habitCompletions,
          [dateStr]: { ...dayMap, [habitId]: !dayMap[habitId] },
        },
      };
    });
  };

  const addHabit = (name, color) => {
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        { id: `hab-${Date.now()}`, name: name.trim(), color: color || 'pink' },
      ],
    }));
  };

  const updateHabit = (id, updates) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
    }));
  };

  const deleteHabit = (id) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  };

  // --- Settings / Backup ---
  const updateTargets = (newTargets) => {
    setState((prev) => ({
      ...prev,
      targets: { ...prev.targets, ...newTargets },
    }));
  };

  const importState = (importedData) => {
    if (!importedData || typeof importedData !== 'object') {
      throw new Error('Invalid JSON backup structure');
    }
    setState({
      ...INITIAL_STATE,
      ...importedData,
      targets: { ...INITIAL_STATE.targets, ...(importedData.targets || {}) },
    });
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  };

  return (
    <AppContext.Provider
      value={{
        state,
        activeDate,
        setActiveDate,
        activeTab,
        setActiveTab,
        toggleTheme,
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
        updateTargets,
        importState,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
