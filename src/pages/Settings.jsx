import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Sun,
  Moon,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRangeDisplay } from '../utils/dateUtils';
import { Modal } from '../components/UI';

export default function Settings() {
  const {
    state,
    toggleTheme,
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings &amp; Backups</h1>
          <p className="page-subtitle">
            Customize daily targets, default timetable, theme, and JSON export/import
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="pill pill-sage" style={{ padding: '10px 16px', borderRadius: 12 }}>
          <CheckCircle2 size={16} /> {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="pill pill-pink" style={{ padding: '10px 16px', borderRadius: 12 }}>
          {errorMsg}
        </div>
      )}

      <div className="grid-2">
        {/* Daily Targets */}
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Daily Targets</h2>
          <form onSubmit={handleSaveTargets} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
              <button type="submit" className="btn btn-primary">Save Targets</button>
            </div>
          </form>
        </div>

        {/* Appearance, Habits & Backup */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Appearance &amp; Data Management</h2>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: 12, background: 'var(--bg-subtle)' }}>
            <div>
              <div style={{ fontWeight: 600 }}>Theme Mode</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Currently using {state.theme === 'dark' ? 'Dark' : 'Light'} mode
              </div>
            </div>
            <button type="button" className="btn btn-soft" onClick={toggleTheme}>
              {state.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              Switch to {state.theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: 12, background: 'var(--bg-subtle)' }}>
            <div>
              <div style={{ fontWeight: 600 }}>Manage Habits</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {state.habits.length} active habits
              </div>
            </div>
            <button type="button" className="btn btn-pastel-lavender" onClick={() => setActiveTab('habits')}>
              Open Habit Tracker
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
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
        <h2 style={{ fontSize: '1.2rem', marginBottom: 6 }}>Default Daily Timetable Template</h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
          Used for any January 2027 day you haven’t customized individually yet.
        </p>

        <form onSubmit={handleAddDefaultSlot} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
          <input
            type="time"
            className="input"
            style={{ width: 'auto' }}
            value={newSlot.startTime}
            onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
          />
          <input
            type="time"
            className="input"
            style={{ width: 'auto' }}
            value={newSlot.endTime}
            onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
          />
          <input
            className="input"
            style={{ flex: '1 1 220px' }}
            placeholder="Add default schedule task..."
            value={newSlot.title}
            onChange={(e) => setNewSlot({ ...newSlot, title: e.target.value })}
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> Add Slot
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 340, overflowY: 'auto' }}>
          {state.defaultTimetable.map((slot) => (
            <div
              key={slot.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '10px 14px',
                borderRadius: 12,
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-secondary)', minWidth: 145 }}>
                  {slot.displayTime}
                </span>
                <span style={{ fontWeight: 600 }}>{slot.title}</span>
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
        <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>
          This will permanently erase all saved LeetCode problems, aptitude logs, yoga &amp; English entries, habit completions, and custom timetable edits from this browser. Export a JSON backup first if you want to keep a copy.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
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
