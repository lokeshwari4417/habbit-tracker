import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  ExternalLink,
  Pencil,
  Trash2,
  Code2,
  Search,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DSA_CATEGORIES,
  DSA_DIFFICULTIES,
  DSA_JANUARY_ROADMAP,
  DSA_STATUSES,
} from '../data/defaults';
import { EmptyState, Modal, ProgressBar } from '../components/UI';
import { AnimatedCounter, LottieBadge, ProgressRing } from '@/components/MotionPrimitives';
import { MotionSelect } from '@/components/MotionSelect';
import { trophyCelebrateLottie } from '@/assets/lottieAnimations';

const STATUS_PILL = {
  'Not Started': 'pill-neutral',
  Attempted: 'pill-butter',
  Solved: 'pill-sage',
  Revised: 'pill-lavender',
};

const DIFF_PILL = {
  Easy: 'pill-sage',
  Medium: 'pill-peach',
  Hard: 'pill-pink',
};

export default function DsaTracker() {
  const { state, activeDate, addDsaProblem, updateDsaProblem, deleteDsaProblem } = useApp();

  const [filterTopic, setFilterTopic] = useState('All');
  const [filterDifficulty, setFilterDifficulty] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    number: '',
    title: '',
    topic: 'Arrays',
    difficulty: 'Easy',
    status: 'Solved',
    url: '',
    notes: '',
    dateSolved: activeDate,
    revisionDate: '',
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      number: '',
      title: '',
      topic: 'Arrays',
      difficulty: 'Easy',
      status: 'Solved',
      url: '',
      notes: '',
      dateSolved: activeDate,
      revisionDate: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      number: p.number || '',
      title: p.title || '',
      topic: p.topic || 'Arrays',
      difficulty: p.difficulty || 'Easy',
      status: p.status || 'Not Started',
      url: p.url || '',
      notes: p.notes || '',
      dateSolved: p.dateSolved || '',
      revisionDate: p.revisionDate || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Please enter the problem title.');
      return;
    }
    if (editing) {
      updateDsaProblem(editing.id, form);
    } else {
      addDsaProblem(form);
    }
    setModalOpen(false);
  };

  const solvedProblems = useMemo(
    () =>
      state.dsaProblems.filter(
        (p) => p.status === 'Solved' || p.status === 'Revised'
      ),
    [state.dsaProblems]
  );

  const dailySolved = solvedProblems.filter((p) => p.dateSolved === activeDate).length;
  const monthlySolved = solvedProblems.filter(
    (p) => p.dateSolved && p.dateSolved.startsWith('2027-01')
  ).length;

  const diffStats = {
    Easy: solvedProblems.filter((p) => p.difficulty === 'Easy').length,
    Medium: solvedProblems.filter((p) => p.difficulty === 'Medium').length,
    Hard: solvedProblems.filter((p) => p.difficulty === 'Hard').length,
  };

  const filtered = useMemo(() => {
    return state.dsaProblems.filter((p) => {
      if (filterTopic !== 'All' && p.topic !== filterTopic) return false;
      if (filterDifficulty !== 'All' && p.difficulty !== filterDifficulty) return false;
      if (filterStatus !== 'All' && p.status !== filterStatus) return false;
      if (
        search.trim() &&
        !`${p.number} ${p.title} ${p.topic}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.dsaProblems, filterTopic, filterDifficulty, filterStatus, search]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">LeetCode / DSA Tracker</h1>
          <p className="page-subtitle">
            Track problems, revision dates, difficulty breakdown, and your January 2027 roadmap
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Problem
        </button>
      </div>

      {/* Daily Target Achievement Banner */}
      <AnimatePresence>
        {dailySolved >= state.targets.leetcodeDaily && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="card"
            style={{
              background: 'linear-gradient(135deg, var(--sage-bg), var(--butter-bg))',
              border: '1px solid var(--sage)',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '14px 20px',
            }}
          >
            <LottieBadge animationData={trophyCelebrateLottie} size={52} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={15} color="var(--sage-text)" /> Daily LeetCode Target Unlocked!
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                You solved {dailySolved} problem(s) on {activeDate} (Target: {state.targets.leetcodeDaily}). Incredible momentum!
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Stats */}
      <div className="grid-4">
        <motion.div whileHover={{ y: -2 }} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <ProgressRing
            value={Math.round((dailySolved / Math.max(1, state.targets.leetcodeDaily)) * 100)}
            size={66}
            strokeWidth={7}
            color="var(--pink)"
          >
            <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
              {dailySolved}/{state.targets.leetcodeDaily}
            </span>
          </ProgressRing>
          <div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Daily Solved</div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-serif)', fontSize: '1.25rem' }}>
              {activeDate.slice(5)}
            </div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>January 2027 Solved</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            <AnimatedCounter value={monthlySolved} />
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Total solved all-time: {solvedProblems.length}
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
            Difficulty Breakdown (Solved)
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            <span className="pill pill-sage">Easy: {diffStats.Easy}</span>
            <span className="pill pill-peach">Med: {diffStats.Medium}</span>
            <span className="pill pill-pink">Hard: {diffStats.Hard}</span>
          </div>
          <div style={{ display: 'flex', height: 8, borderRadius: 999, overflow: 'hidden', background: 'var(--bg-subtle)' }}>
            {solvedProblems.length > 0 && (
              <>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(diffStats.Easy / solvedProblems.length) * 100}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  style={{ background: 'var(--sage)' }}
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(diffStats.Medium / solvedProblems.length) * 100}%` }}
                  transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                  style={{ background: 'var(--peach)' }}
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(diffStats.Hard / solvedProblems.length) * 100}%` }}
                  transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  style={{ background: 'var(--pink)' }}
                />
              </>
            )}
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Revised Problems</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            <AnimatedCounter value={state.dsaProblems.filter((p) => p.status === 'Revised').length} />
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Attempted: {state.dsaProblems.filter((p) => p.status === 'Attempted').length}
          </div>
        </motion.div>
      </div>

      {/* January DSA Roadmap */}
      <div className="card">
        <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>January 2027 DSA Roadmap</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {DSA_JANUARY_ROADMAP.map((wk) => {
            const count = solvedProblems.filter(
              (p) =>
                (p.dateSolved >= wk.startDate && p.dateSolved <= wk.endDate) ||
                (wk.id !== 'week-4' && wk.id !== 'week-5' && wk.topics.includes(p.topic))
            ).length;
            const pct = Math.min(100, Math.round((count / wk.targetCount) * 100));
            return (
              <div
                key={wk.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--bg-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <span className="pill pill-lavender" style={{ marginRight: 8 }}>{wk.label}</span>
                    <strong>{wk.title}</strong>
                  </div>
                  <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {count} / {wk.targetCount} problems ({pct}%)
                  </span>
                </div>
                <ProgressBar value={pct} color="var(--lavender)" height={8} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Topic-wise Progress */}
      <div className="card">
        <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Topic-Wise Progress</h2>
        <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))' }}>
          {DSA_CATEGORIES.map((topic) => {
            const total = state.dsaProblems.filter((p) => p.topic === topic).length;
            const done = solvedProblems.filter((p) => p.topic === topic).length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <div
                key={topic}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--bg-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600 }}>
                  <span>{topic}</span>
                  <span>{done}/{total}</span>
                </div>
                <ProgressBar value={pct} color="var(--sage)" height={6} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters + Problem List */}
      <div className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              placeholder="Search problem # or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <MotionSelect
            value={filterTopic}
            onChange={setFilterTopic}
            ariaLabel="Filter by topic"
            style={{ minWidth: 155 }}
            options={[
              { value: 'All', label: 'All Topics' },
              ...DSA_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />
          <MotionSelect
            value={filterDifficulty}
            onChange={setFilterDifficulty}
            ariaLabel="Filter by difficulty"
            style={{ minWidth: 140 }}
            options={[
              { value: 'All', label: 'All Difficulties' },
              ...DSA_DIFFICULTIES.map((d) => ({ value: d, label: d })),
            ]}
          />
          <MotionSelect
            value={filterStatus}
            onChange={setFilterStatus}
            ariaLabel="Filter by status"
            style={{ minWidth: 140 }}
            options={[
              { value: 'All', label: 'All Statuses' },
              ...DSA_STATUSES.map((s) => ({ value: s, label: s })),
            ]}
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Code2}
            title="No LeetCode problems logged yet"
            description="Add your first DSA problem to start tracking topics, difficulty, and revision dates."
            action={
              <button type="button" className="btn btn-primary" onClick={openAdd}>
                <Plus size={16} /> Add First Problem
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Problem</th>
                  <th>Topic</th>
                  <th>Difficulty</th>
                  <th>Status</th>
                  <th>Solved / Revision</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {filtered.map((p) => (
                    <motion.tr
                      key={p.id}
                      layout="position"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.18 }}
                    >
                    <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>
                      {p.number || '—'}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                        {p.title}
                        {p.url && (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noreferrer"
                            title="Open problem link"
                            style={{ color: 'var(--pink-text)' }}
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                      {p.notes && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                          {p.notes}
                        </div>
                      )}
                    </td>
                    <td><span className="pill pill-neutral">{p.topic}</span></td>
                    <td><span className={`pill ${DIFF_PILL[p.difficulty] || 'pill-neutral'}`}>{p.difficulty}</span></td>
                    <td>
                      <select
                        className="select"
                        style={{ padding: '4px 8px', width: 'auto', fontSize: '0.82rem' }}
                        value={p.status}
                        onChange={(e) => updateDsaProblem(p.id, { status: e.target.value })}
                      >
                        {DSA_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <div>Solved: {p.dateSolved || '—'}</div>
                      {p.revisionDate && <div>Revise: {p.revisionDate}</div>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-soft btn-sm" onClick={() => openEdit(p)}>
                          <Pencil size={13} />
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteDsaProblem(p.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit LeetCode Problem' : 'Add LeetCode Problem'}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {formError && <div className="pill pill-pink">{formError}</div>}
          <div className="grid-2">
            <div>
              <label className="form-label">Problem #</label>
              <input
                className="input"
                placeholder="e.g. 206"
                value={form.number}
                onChange={(e) => setForm({ ...form, number: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Topic</label>
              <select
                className="select"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
              >
                {DSA_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Problem Title *</label>
            <input
              className="input"
              placeholder="e.g. Reverse Linked List"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="grid-2">
            <div>
              <label className="form-label">Difficulty</label>
              <select
                className="select"
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              >
                {DSA_DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Status</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {DSA_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Problem URL</label>
            <input
              className="input"
              placeholder="https://leetcode.com/problems/..."
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
            />
          </div>

          <div className="grid-2">
            <div>
              <label className="form-label">Date Solved</label>
              <input
                type="date"
                className="input"
                value={form.dateSolved}
                onChange={(e) => setForm({ ...form, dateSolved: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Revision Date</label>
              <input
                type="date"
                className="input"
                value={form.revisionDate}
                onChange={(e) => setForm({ ...form, revisionDate: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="form-label">Personal Notes</label>
            <textarea
              className="textarea"
              rows={3}
              placeholder="Key approach, time/space complexity, edge cases..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-soft" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Save Problem' : 'Add Problem'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
