import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  JAN_2027_DAYS,
  formatReadableDate,
  getDayNumber,
  getTimeMinutes,
} from '../utils/dateUtils';
import { getDailyTaskCompletionPct, getTasksForDate } from '../utils/statsUtils';
import { CheckBox, Modal, ProgressBar } from '../components/UI';

const CATEGORIES = ['DSA', 'Aptitude', 'Yoga', 'English', 'Routine', 'Break', 'Personal'];

export default function Timetable() {
  const {
    state,
    activeDate,
    setActiveDate,
    toggleTaskComplete,
    addTaskToDate,
    updateTaskOnDate,
    deleteTaskFromDate,
  } = useApp();

  const [viewMode, setViewMode] = useState('daily'); // daily | weekly | monthly
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({
    startTime: '10:00',
    endTime: '11:00',
    title: '',
    category: 'DSA',
  });
  const [formError, setFormError] = useState('');

  const tasks = getTasksForDate(state, activeDate);
  const completionPct = getDailyTaskCompletionPct(state, activeDate);

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const currentTaskId = tasks.find(
    (t) =>
      getTimeMinutes(t.startTime) <= nowMinutes &&
      nowMinutes <= getTimeMinutes(t.endTime || t.startTime)
  )?.id;
  const upcomingTaskId = tasks.find(
    (t) => !t.completed && getTimeMinutes(t.startTime) > nowMinutes
  )?.id;

  const currentIdx = JAN_2027_DAYS.indexOf(activeDate);

  const shiftDay = (delta) => {
    const nextIdx = currentIdx + delta;
    if (nextIdx >= 0 && nextIdx < JAN_2027_DAYS.length) {
      setActiveDate(JAN_2027_DAYS[nextIdx]);
    }
  };

  const openAddModal = () => {
    setEditingTask(null);
    setForm({ startTime: '06:30', endTime: '07:30', title: '', category: 'Personal' });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setForm({
      startTime: task.startTime,
      endTime: task.endTime || task.startTime,
      title: task.title,
      category: task.category || 'Personal',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Please enter a task title.');
      return;
    }
    if (!form.startTime) {
      setFormError('Please choose a start time.');
      return;
    }
    if (editingTask) {
      updateTaskOnDate(activeDate, editingTask.id, form);
    } else {
      addTaskToDate(activeDate, form);
    }
    setModalOpen(false);
  };

  // Weekly grouping: chunks of 7 days starting from activeDate's week
  const weekStartIdx = Math.floor(currentIdx / 7) * 7;
  const weekDays = JAN_2027_DAYS.slice(weekStartIdx, weekStartIdx + 7);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily Timetable</h1>
          <p className="page-subtitle">
            Editable January 1–31, 2027 schedule with automatic completion tracking
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="tab-bar">
            {['daily', 'weekly', 'monthly'].map((mode) => (
              <button
                key={mode}
                type="button"
                className={`tab-btn ${viewMode === mode ? 'active' : ''}`}
                onClick={() => setViewMode(mode)}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <Plus size={16} /> Add Task
          </button>
        </div>
      </div>

      {/* Day Navigator & Progress */}
      <div className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => shiftDay(-1)}
              disabled={currentIdx <= 0}
            >
              <ChevronLeft size={16} />
            </button>
            <select
              className="select"
              style={{ width: 'auto', fontWeight: 600 }}
              value={activeDate}
              onChange={(e) => setActiveDate(e.target.value)}
            >
              {JAN_2027_DAYS.map((d) => (
                <option key={d} value={d}>
                  {formatReadableDate(d)}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => shiftDay(1)}
              disabled={currentIdx >= JAN_2027_DAYS.length - 1}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div style={{ minWidth: 240, flex: '1 1 240px', maxWidth: 360 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 6 }}>
              <span style={{ color: 'var(--text-secondary)' }}>
                {tasks.filter((t) => t.completed).length} of {tasks.length} tasks done
              </span>
              <strong>{completionPct}%</strong>
            </div>
            <ProgressBar value={completionPct} color="var(--sage)" />
          </div>
        </div>
      </div>

      {/* DAILY VIEW */}
      {viewMode === 'daily' && (
        <div className="card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {tasks.map((task) => {
              const isCurrent = task.id === currentTaskId;
              const isUpcoming = !isCurrent && task.id === upcomingTaskId;
              return (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '13px 16px',
                    borderRadius: 14,
                    background: isCurrent
                      ? 'var(--pink-bg)'
                      : isUpcoming
                      ? 'var(--lavender-bg)'
                      : 'var(--bg-subtle)',
                    border: isCurrent
                      ? '1px solid var(--pink)'
                      : isUpcoming
                      ? '1px solid var(--lavender)'
                      : '1px solid transparent',
                    opacity: task.completed ? 0.65 : 1,
                    transition: 'all 0.18s ease',
                  }}
                >
                  <CheckBox
                    checked={task.completed}
                    onClick={() => toggleTaskComplete(activeDate, task.id)}
                  />
                  <div style={{ minWidth: 155, fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={14} />
                    {task.displayTime}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: '1rem',
                        textDecoration: task.completed ? 'line-through' : 'none',
                      }}
                    >
                      {task.title}
                    </div>
                  </div>
                  <span className="pill pill-neutral">{task.category}</span>
                  {isCurrent && <span className="pill pill-pink">Current</span>}
                  {isUpcoming && <span className="pill pill-lavender">Upcoming</span>}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => openEditModal(task)}
                      aria-label="Edit task"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteTaskFromDate(activeDate, task.id)}
                      aria-label="Delete task"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEKLY VIEW */}
      {viewMode === 'weekly' && (
        <div className="grid-auto">
          {weekDays.map((dateStr) => {
            const dayTasks = getTasksForDate(state, dateStr);
            const pct = getDailyTaskCompletionPct(state, dateStr);
            const isSelected = dateStr === activeDate;
            return (
              <div
                key={dateStr}
                className="card"
                style={{
                  borderColor: isSelected ? 'var(--pink)' : 'var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDate(dateStr);
                      setViewMode('daily');
                    }}
                    style={{ fontWeight: 700, fontFamily: 'var(--font-serif)', fontSize: '1.05rem', textAlign: 'left' }}
                  >
                    {formatReadableDate(dateStr)}
                  </button>
                  <span className="pill pill-sage">{pct}%</span>
                </div>
                <ProgressBar value={pct} color="var(--sage)" height={6} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
                  {dayTasks.map((t) => (
                    <div
                      key={t.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: '0.84rem',
                        padding: '6px 8px',
                        borderRadius: 8,
                        background: 'var(--bg-subtle)',
                        opacity: t.completed ? 0.6 : 1,
                      }}
                    >
                      <CheckBox
                        checked={t.completed}
                        onClick={() => toggleTaskComplete(dateStr, t.id)}
                      />
                      <span style={{ textDecoration: t.completed ? 'line-through' : 'none', flex: 1 }}>
                        {t.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MONTHLY VIEW */}
      {viewMode === 'monthly' && (
        <div className="card">
          <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
            {JAN_2027_DAYS.map((dateStr) => {
              const pct = getDailyTaskCompletionPct(state, dateStr);
              const isSelected = dateStr === activeDate;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => {
                    setActiveDate(dateStr);
                    setViewMode('daily');
                  }}
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    textAlign: 'left',
                    background: isSelected ? 'var(--pink-bg)' : 'var(--bg-subtle)',
                    border: isSelected ? '1px solid var(--pink)' : '1px solid transparent',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700 }}>Jan {getDayNumber(dateStr)}</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{pct}%</span>
                  </div>
                  <ProgressBar value={pct} color={pct >= 75 ? 'var(--sage)' : 'var(--lavender)'} height={6} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Timetable Task' : 'Add Custom Task'}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {formError && (
            <div className="pill pill-pink" style={{ borderRadius: 10, padding: '8px 12px' }}>
              {formError}
            </div>
          )}
          <div>
            <label className="form-label">Task Title</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Solve 2 Graph Medium problems"
            />
          </div>
          <div className="grid-2">
            <div>
              <label className="form-label">Start Time</label>
              <input
                type="time"
                className="input"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">End Time</label>
              <input
                type="time"
                className="input"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="form-label">Category</label>
            <select
              className="select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-soft" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
