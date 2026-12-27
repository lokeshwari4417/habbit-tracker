import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Pencil, Trash2, Trophy, CheckSquare, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PASTEL_COLORS } from '../data/defaults';
import { JAN_2027_DAYS, formatReadableDate, getDayNumber } from '../utils/dateUtils';
import {
  getHabitStreaks,
  getSingleHabitStreaks,
  getTotalCompletedHabits,
} from '../utils/statsUtils';
import { CheckBox, EmptyState, Modal, ProgressBar } from '../components/UI';
import { AnimatedCounter, LottieBadge } from '@/components/MotionPrimitives';
import { flameStreakLottie, trophyCelebrateLottie } from '@/assets/lottieAnimations';

export default function HabitTracker() {
  const { state, activeDate, toggleHabitCompletion, addHabit, updateHabit, deleteHabit } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [habitName, setHabitName] = useState('');
  const [habitColor, setHabitColor] = useState('pink');
  const [formError, setFormError] = useState('');

  const allDoneToday =
    state.habits.length > 0 &&
    state.habits.every((h) => state.habitCompletions[activeDate]?.[h.id]);

  const streaks = getHabitStreaks(state);
  const totalCompleted = getTotalCompletedHabits(state);
  const totalPossible = state.habits.length * 31;
  const totalMissed = Math.max(0, totalPossible - totalCompleted);
  const monthlyPct = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  const openAdd = () => {
    setEditingHabit(null);
    setHabitName('');
    setHabitColor('pink');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (h) => {
    setEditingHabit(h);
    setHabitName(h.name);
    setHabitColor(h.color || 'pink');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!habitName.trim()) {
      setFormError('Please enter a habit name.');
      return;
    }
    if (editingHabit) {
      updateHabit(editingHabit.id, { name: habitName.trim(), color: habitColor });
    } else {
      addHabit(habitName.trim(), habitColor);
    }
    setModalOpen(false);
  };

  const getColorObj = (colorId) =>
    PASTEL_COLORS.find((c) => c.id === colorId) || PASTEL_COLORS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">January 2027 Habit Tracker</h1>
          <p className="page-subtitle">
            31-day consistency grid with pastel habit badges, streaks, and completion analytics
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Habit
        </button>
      </div>

      {/* Celebration Banner when all daily habits completed */}
      <AnimatePresence>
        {allDoneToday && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="card"
            style={{
              background: 'linear-gradient(135deg, var(--sage-bg), var(--pink-bg), var(--butter-bg))',
              border: '1px solid var(--sage)',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '14px 20px',
            }}
          >
            <LottieBadge animationData={trophyCelebrateLottie} size={52} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={16} color="var(--sage-text)" /> All Daily Habits Completed!
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                You checked off every single habit for {formatReadableDate(activeDate)}. Keep your streak glowing!
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats */}
      <div className="grid-4">
        <motion.div whileHover={{ y: -2 }} className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Monthly Completion</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            <AnimatedCounter value={monthlyPct} suffix="%" />
          </div>
          <ProgressBar value={monthlyPct} color="var(--pink)" />
        </motion.div>

        <motion.div whileHover={{ y: -2 }} className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Completed / Missed</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            <AnimatedCounter value={totalCompleted} />{' '}
            <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>/ {totalMissed}</span>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Out of {totalPossible} slots</div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Current Streak</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
              <AnimatedCounter value={streaks.current} suffix=" days" />
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>50%+ daily habits</div>
          </div>
          <LottieBadge animationData={flameStreakLottie} size={52} />
        </motion.div>

        <motion.div whileHover={{ y: -2 }} className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Longest Streak</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Trophy size={20} color="var(--butter-text)" /> <AnimatedCounter value={streaks.best} suffix=" days" />
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Sparkles size={12} /> Complete all daily for confetti!
          </div>
        </motion.div>
      </div>

      {/* 31-Day Habit Grid */}
      <div className="card">
        {state.habits.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No habits configured"
            description="Add your daily habits to start tracking your 31-day January 2027 streaks."
            action={
              <button type="button" className="btn btn-primary" onClick={openAdd}>
                <Plus size={16} /> Add Habit
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ minWidth: 210, position: 'sticky', left: 0, background: 'var(--bg-card)', zIndex: 2 }}>
                    Habit
                  </th>
                  {JAN_2027_DAYS.map((d) => (
                    <th key={d} style={{ textAlign: 'center', padding: '10px 4px', minWidth: 32 }}>
                      {getDayNumber(d)}
                    </th>
                  ))}
                  <th style={{ textAlign: 'right', minWidth: 90 }}>Rate / Streak</th>
                  <th style={{ textAlign: 'right', minWidth: 80 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {state.habits.map((h) => {
                  const colorObj = getColorObj(h.color);
                  const count = JAN_2027_DAYS.filter((d) => state.habitCompletions[d]?.[h.id]).length;
                  const pct = Math.round((count / 31) * 100);
                  const hStreak = getSingleHabitStreaks(state, h.id);

                  return (
                    <tr key={h.id}>
                      <td style={{ position: 'sticky', left: 0, background: 'var(--bg-card)', zIndex: 1 }}>
                        <span
                          className="pill"
                          style={{ background: colorObj.bg, color: colorObj.text }}
                        >
                          {h.name}
                        </span>
                      </td>
                      {JAN_2027_DAYS.map((d) => {
                        const checked = Boolean(state.habitCompletions[d]?.[h.id]);
                        return (
                          <td key={d} style={{ textAlign: 'center', padding: '8px 3px' }}>
                            <CheckBox
                              checked={checked}
                              color={colorObj.hex}
                              onClick={() => toggleHabitCompletion(d, h.id)}
                              label={`${h.name} on ${d}`}
                            />
                          </td>
                        );
                      })}
                      <td style={{ textAlign: 'right', fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
                        <strong>{pct}%</strong> · {hStreak.best}d best
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 4 }}>
                          <button type="button" className="btn btn-soft btn-sm" onClick={() => openEdit(h)}>
                            <Pencil size={13} />
                          </button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteHabit(h.id)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Weekly Habit Summary */}
      <div className="card">
        <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Weekly Habit Completion</h2>
        <div className="grid-auto">
          {[0, 1, 2, 3, 4].map((wIdx) => {
            const slice = JAN_2027_DAYS.slice(wIdx * 7, wIdx * 7 + 7);
            const possible = slice.length * state.habits.length;
            let done = 0;
            slice.forEach((d) => {
              state.habits.forEach((h) => {
                if (state.habitCompletions[d]?.[h.id]) done += 1;
              });
            });
            const pct = possible > 0 ? Math.round((done / possible) * 100) : 0;
            return (
              <div key={wIdx} style={{ padding: 14, borderRadius: 12, background: 'var(--bg-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong>Week {wIdx + 1}</strong>
                  <span>{pct}%</span>
                </div>
                <ProgressBar value={pct} color="var(--lavender)" height={8} />
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 }}>
                  {done} / {possible} habits completed
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHabit ? 'Edit Habit' : 'Add New Habit'}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {formError && <div className="pill pill-pink">{formError}</div>}
          <div>
            <label className="form-label">Habit Name</label>
            <input
              className="input"
              placeholder="e.g., Drink 3L Water"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Pastel Color</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {PASTEL_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setHabitColor(c.id)}
                  className="pill"
                  style={{
                    background: c.bg,
                    color: c.text,
                    border: habitColor === c.id ? `2px solid ${c.text}` : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-soft" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingHabit ? 'Save Habit' : 'Add Habit'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
