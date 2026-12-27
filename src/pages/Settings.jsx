import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  Palette,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ACCENT_THEMES } from '@/data/defaults';
import { formatRangeDisplay } from '@/utils/dateUtils';
import { Modal } from '@/components/UI';
import { Switch } from '@/components/ui/switch';

export default function Settings() {
  const {
    state,
    toggleTheme,
    setAccent,
    setReducedMotion,
    updateTargets,
    updateDefaultTimetable,
    importState,
    resetAllData,
    setActiveTab,
  } = useApp();

  const fileInputRef = useRef(null);
  const [targetsForm, setTargetsForm] = useState(state.targets);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const [newSlot, setNewSlot] = useState({
    startTime: '07:00',
    endTime: '08:00',
    title: '',
    category: 'Personal',
  });

  const handleSaveTargets = (e) => {
    e.preventDefault();
    updateTargets({
      leetcodeDaily: Math.max(1, Number(targetsForm.leetcodeDaily) || 1),
      aptitudeDaily: Math.max(1, Number(targetsForm.aptitudeDaily) || 1),
      yogaDailyMinutes: Math.max(5, Number(targetsForm.yogaDailyMinutes) || 30),
      englishDailyMinutes: Math.max(5, Number(targetsForm.englishDailyMinutes) || 45),
    });
    setStatusMsg('Daily targets updated!');
    setErrorMsg('');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `my-2027-backup-${dateTag}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('JSON backup exported successfully.');
    setErrorMsg('');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        importState(parsed);
        setTargetsForm(parsed.targets || state.targets);
        setStatusMsg('Backup imported and restored!');
        setErrorMsg('');
      } catch {
        setErrorMsg('Invalid JSON backup file. Please choose a valid MY 2027 backup.');
        setStatusMsg('');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddDefaultSlot = (e) => {
    e.preventDefault();
    if (!newSlot.title.trim()) return;
    const item = {
      id: `tt-${Date.now()}`,
      startTime: newSlot.startTime,
      endTime: newSlot.endTime || newSlot.startTime,
      displayTime: formatRangeDisplay(newSlot.startTime, newSlot.endTime || newSlot.startTime),
      title: newSlot.title.trim(),
      category: newSlot.category,
    };
    updateDefaultTimetable([...state.defaultTimetable, item]);
    setNewSlot({ startTime: '07:00', endTime: '08:00', title: '', category: 'Personal' });
    setStatusMsg('Default timetable template updated.');
  };

  const handleDeleteDefaultSlot = (id) => {
    updateDefaultTimetable(state.defaultTimetable.filter((t) => t.id !== id));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings &amp; Personalization</h1>
          <p className="page-subtitle">
            Customize theme, accent palette, motion accessibility, daily targets, and backups
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="pill pill-sage py-2.5 px-4 rounded-xl">
          <CheckCircle2 size={16} /> {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="pill pill-pink py-2.5 px-4 rounded-xl">{errorMsg}</div>
      )}

      {/* Personalization Card */}
      <div className="card flex flex-col gap-5">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Palette size={19} className="text-[var(--accent-strong)]" />
          Personalization &amp; Accessibility
        </h2>

        <div className="grid-2">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-subtle)]">
            <div>
              <div className="font-semibold">Dark Mode</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Cozy warm dark palette for night study
              </div>
            </div>
            <Switch
              checked={state.theme === 'dark'}
              onCheckedChange={() => toggleTheme()}
              aria-label="Toggle dark mode"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-subtle)]">
            <div>
              <div className="font-semibold flex items-center gap-1.5">
                <Sparkles size={14} /> Reduced Motion
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Disable floating animations, GSAP staggers &amp; confetti
              </div>
            </div>
            <Switch
              checked={Boolean(state.reducedMotion)}
              onCheckedChange={(v) => setReducedMotion(v)}
              aria-label="Toggle reduced motion"
            />
          </div>
        </div>

        <div>
          <label className="form-label mb-2.5">Accent Color Theme</label>
          <div className="flex flex-wrap gap-3">
            {ACCENT_THEMES.map((t) => {
              const active = (state.accent || 'pink') === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAccent(t.id)}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border-2 transition-all cursor-pointer"
                  style={{
                    background: t.soft,
                    color: t.strong,
                    borderColor: active ? t.strong : 'transparent',
                    transform: active ? 'scale(1.03)' : 'scale(1)',
                  }}
                >
                  <span
                    className="w-5 h-5 rounded-full border border-white shadow-sm"
                    style={{ background: t.swatch }}
                  />
                  <span className="font-semibold text-sm">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Daily Targets */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Daily Targets</h2>
          <form onSubmit={handleSaveTargets} className="flex flex-col gap-3">
            <div className="grid-2">
              <div>
                <label className="form-label">LeetCode Problems / Day</label>
                <input
                  type="number"
                  min="1"
                  className="input"
                  value={targetsForm.leetcodeDaily}
                  onChange={(e) => setTargetsForm({ ...targetsForm, leetcodeDaily: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Aptitude Questions / Day</label>
                <input
                  type="number"
                  min="1"
                  className="input"
                  value={targetsForm.aptitudeDaily}
                  onChange={(e) => setTargetsForm({ ...targetsForm, aptitudeDaily: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Yoga Minutes / Day</label>
                <input
                  type="number"
                  min="5"
                  className="input"
                  value={targetsForm.yogaDailyMinutes}
                  onChange={(e) => setTargetsForm({ ...targetsForm, yogaDailyMinutes: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">English Minutes / Day</label>
                <input
                  type="number"
                  min="5"
                  className="input"
                  value={targetsForm.englishDailyMinutes}
                  onChange={(e) => setTargetsForm({ ...targetsForm, englishDailyMinutes: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end mt-1">
              <button type="submit" className="btn btn-primary">Save Targets</button>
            </div>
          </form>
        </div>

        {/* Habits & Data Backup */}
        <div className="card flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Data &amp; Backups</h2>

          <div className="flex justify-between items-center p-3.5 rounded-2xl bg-[var(--bg-subtle)]">
            <div>
              <div className="font-semibold">Manage Habits</div>
              <div className="text-xs text-[var(--text-secondary)]">
                {state.habits.length} active habits
              </div>
            </div>
            <button type="button" className="btn btn-pastel-lavender btn-sm" onClick={() => setActiveTab('habits')}>
              Open Habit Tracker
            </button>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button type="button" className="btn btn-pastel-sage" onClick={handleExport}>
              <Download size={16} /> Export JSON Backup
            </button>
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} /> Import JSON Backup
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setResetModalOpen(true)}
            >
              <RotateCcw size={16} /> Reset All Progress
            </button>
          </div>
        </div>
      </div>

      {/* Default Timetable Template Editor */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-1">Default Daily Timetable Template</h2>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          Used for any January 2027 day you haven’t customized individually yet.
        </p>

        <form onSubmit={handleAddDefaultSlot} className="flex flex-wrap gap-2.5 mb-4">
          <input
            type="time"
            className="input w-auto"
            value={newSlot.startTime}
            onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
          />
          <input
            type="time"
            className="input w-auto"
            value={newSlot.endTime}
            onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
          />
          <input
            className="input flex-1 min-w-[220px]"
            placeholder="Add default schedule task..."
            value={newSlot.title}
            onChange={(e) => setNewSlot({ ...newSlot, title: e.target.value })}
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> Add Slot
          </button>
        </form>

        <div className="flex flex-col gap-2 max-h-[340px] overflow-y-auto">
          {state.defaultTimetable.map((slot) => (
            <div
              key={slot.id}
              className="flex items-center justify-between gap-3 py-2.5 px-3.5 rounded-xl bg-[var(--bg-subtle)]"
            >
              <div className="flex gap-3.5 items-center flex-wrap">
                <span className="font-semibold text-xs text-[var(--text-secondary)] min-w-[140px]">
                  {slot.displayTime}
                </span>
                <span className="font-semibold text-sm">{slot.title}</span>
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => handleDeleteDefaultSlot(slot.id)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset All Progress?"
      >
        <p className="text-sm text-[var(--text-secondary)] mb-5">
          This will permanently erase all saved LeetCode problems, aptitude logs, yoga &amp; English entries, focus sessions, habit completions, and custom timetable edits from this browser. Export a JSON backup first if you want to keep a copy.
        </p>
        <div className="flex justify-end gap-2.5">
          <button type="button" className="btn btn-soft" onClick={() => setResetModalOpen(false)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              resetAllData();
              setResetModalOpen(false);
              setStatusMsg('All progress has been reset to defaults.');
            }}
          >
            Yes, Reset Everything
          </button>
        </div>
      </Modal>
    </div>
  );
}
