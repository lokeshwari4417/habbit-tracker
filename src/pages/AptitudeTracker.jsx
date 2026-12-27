import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Calculator, Award } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { APTITUDE_ROADMAP } from '../data/defaults';
import { EmptyState, Modal, ProgressBar } from '../components/UI';

const ALL_TOPICS = APTITUDE_ROADMAP.flatMap((w) => w.topics);

export default function AptitudeTracker() {
  const {
    state,
    activeDate,
    addAptitudeLog,
    deleteAptitudeLog,
    addAptitudeMock,
    deleteAptitudeMock,
    setAptitudeTopicNote,
  } = useApp();

  const [logModal, setLogModal] = useState(false);
  const [mockModal, setMockModal] = useState(false);
  const [selectedNoteTopic, setSelectedNoteTopic] = useState(ALL_TOPICS[0]);
  const [formError, setFormError] = useState('');

  const [logForm, setLogForm] = useState({
    date: activeDate,
    topic: ALL_TOPICS[0],
    totalQuestions: 20,
    correct: 16,
    incorrect: 4,
    durationMinutes: 45,
    notes: '',
  });

  const [mockForm, setMockForm] = useState({
    date: activeDate,
    title: '',
    score: 25,
    totalMarks: 30,
    durationMinutes: 30,
    notes: '',
  });

  const totalQuestions = state.aptitudeLogs.reduce((s, l) => s + Number(l.totalQuestions || 0), 0);
  const totalCorrect = state.aptitudeLogs.reduce((s, l) => s + Number(l.correct || 0), 0);
  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const todayQuestions = state.aptitudeLogs
    .filter((l) => l.date === activeDate)
    .reduce((s, l) => s + Number(l.totalQuestions || 0), 0);

  const weeklyChartData = useMemo(() => {
    return APTITUDE_ROADMAP.map((wk) => {
      const logs = state.aptitudeLogs.filter((l) => wk.topics.includes(l.topic));
      const qs = logs.reduce((s, l) => s + Number(l.totalQuestions || 0), 0);
      const corr = logs.reduce((s, l) => s + Number(l.correct || 0), 0);
      const acc = qs > 0 ? Math.round((corr / qs) * 100) : 0;
      return {
        label: `Week ${wk.week} (${qs} Qs)`,
        shortLabel: `W${wk.week}`,
        value: acc,
        displayValue: `${acc}% (${qs} Qs)`,
        color: 'var(--lavender)',
      };
    });
  }, [state.aptitudeLogs]);

  const handleSaveLog = (e) => {
    e.preventDefault();
    const total = Number(logForm.totalQuestions);
    const corr = Number(logForm.correct);
    const incorr = Number(logForm.incorrect);
    if (total <= 0) {
      setFormError('Total questions must be greater than 0.');
      return;
    }
    if (corr + incorr > total) {
      setFormError('Correct + Incorrect cannot exceed Total Questions.');
      return;
    }
    const weekObj = APTITUDE_ROADMAP.find((w) => w.topics.includes(logForm.topic));
    addAptitudeLog({
      ...logForm,
      week: weekObj ? weekObj.week : 1,
      totalQuestions: total,
      correct: corr,
      incorrect: incorr,
      durationMinutes: Number(logForm.durationMinutes) || 0,
    });
    setLogModal(false);
    setFormError('');
  };

  const handleSaveMock = (e) => {
    e.preventDefault();
    if (!mockForm.title.trim()) {
      setFormError('Please enter a mock test title.');
      return;
    }
    addAptitudeMock({
      ...mockForm,
      score: Number(mockForm.score) || 0,
      totalMarks: Number(mockForm.totalMarks) || 1,
      durationMinutes: Number(mockForm.durationMinutes) || 0,
    });
    setMockModal(false);
    setFormError('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Aptitude Tracker</h1>
          <p className="page-subtitle">
            Quantitative &amp; Logical Reasoning roadmap, accuracy tracking, and mock test scores
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-pastel-lavender"
            onClick={() => {
              setFormError('');
              setMockModal(true);
            }}
          >
            <Award size={16} /> Add Mock Score
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setFormError('');
              setLogModal(true);
            }}
          >
            <Plus size={16} /> Log Practice
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid-3">
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Daily Target ({activeDate})
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            {todayQuestions} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>/ {state.targets.aptitudeDaily} Qs</span>
          </div>
          <ProgressBar
            value={Math.round((todayQuestions / Math.max(1, state.targets.aptitudeDaily)) * 100)}
            color="var(--lavender)"
          />
        </div>

        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Overall Accuracy</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            {accuracy}%
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            {totalCorrect} correct out of {totalQuestions} questions
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Mock Tests Logged</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            {state.aptitudeMocks.length}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Total practice sessions: {state.aptitudeLogs.length}
          </div>
        </div>
      </div>

      {/* Roadmap & Weekly Performance Chart */}
      <div className="grid-2">
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>January Aptitude Roadmap</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {APTITUDE_ROADMAP.map((wk) => (
              <div
                key={wk.week}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--bg-subtle)',
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6 }}>{wk.label}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {wk.topics.map((t) => {
                    const count = state.aptitudeLogs
                      .filter((l) => l.topic === t)
                      .reduce((s, l) => s + Number(l.totalQuestions || 0), 0);
                    return (
                      <span key={t} className="pill pill-lavender">
                        {t} ({count} Qs)
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 6 }}>Weekly Accuracy Performance</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              Accuracy percentage across Week 1–4 topics
            </p>
          </div>
          <div style={{ width: '100%', height: 195 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="shortLabel" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 12,
                  }}
                  formatter={(v) => [`${v}%`, 'Accuracy']}
                />
                <Bar dataKey="value" fill="#C3B1E1" radius={[10, 10, 4, 4]} animationDuration={750} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Topic-wise Notes */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Topic-Wise Formula &amp; Shortcut Notes</h2>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 220 }}
            value={selectedNoteTopic}
            onChange={(e) => setSelectedNoteTopic(e.target.value)}
          >
            {ALL_TOPICS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <textarea
          className="textarea"
          rows={3}
          placeholder={`Write key formulas, tricks, and mistakes to avoid for ${selectedNoteTopic}...`}
          value={state.aptitudeTopicNotes[selectedNoteTopic] || ''}
          onChange={(e) => setAptitudeTopicNote(selectedNoteTopic, e.target.value)}
        />
      </div>

      {/* Practice Logs & Mock Tests */}
      <div className="grid-2">
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Practice History</h2>
          {state.aptitudeLogs.length === 0 ? (
            <EmptyState
              icon={Calculator}
              title="No practice sessions logged"
              description="Log your daily 15–20 aptitude questions to track accuracy and speed."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {state.aptitudeLogs.map((log) => {
                const acc = log.totalQuestions > 0 ? Math.round((log.correct / log.totalQuestions) * 100) : 0;
                return (
                  <div
                    key={log.id}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'var(--bg-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{log.topic}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {log.date} · {log.correct}/{log.totalQuestions} correct ({acc}%) · {log.durationMinutes}m
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteAptitudeLog(log.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Mock Test Scores</h2>
          {state.aptitudeMocks.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No mock tests recorded"
              description="Record timed aptitude mock tests to monitor your placement readiness."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {state.aptitudeMocks.map((m) => {
                const pct = Math.round((m.score / Math.max(1, m.totalMarks)) * 100);
                return (
                  <div
                    key={m.id}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'var(--bg-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{m.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {m.date} · Score: {m.score}/{m.totalMarks} ({pct}%) · {m.durationMinutes}m
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteAptitudeMock(m.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Practice Log Modal */}
      <Modal open={logModal} onClose={() => setLogModal(false)} title="Log Aptitude Practice">
        <form onSubmit={handleSaveLog} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {formError && <div className="pill pill-pink">{formError}</div>}
          <div className="grid-2">
            <div>
              <label className="form-label">Date</label>
              <input
                type="date"
                className="input"
                value={logForm.date}
                onChange={(e) => setLogForm({ ...logForm, date: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Topic</label>
              <select
                className="select"
                value={logForm.topic}
                onChange={(e) => setLogForm({ ...logForm, topic: e.target.value })}
              >
                {ALL_TOPICS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid-3">
            <div>
              <label className="form-label">Total Qs</label>
              <input
                type="number"
                min="1"
                className="input"
                value={logForm.totalQuestions}
                onChange={(e) => setLogForm({ ...logForm, totalQuestions: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Correct</label>
              <input
                type="number"
                min="0"
                className="input"
                value={logForm.correct}
                onChange={(e) => setLogForm({ ...logForm, correct: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Incorrect</label>
              <input
                type="number"
                min="0"
                className="input"
                value={logForm.incorrect}
                onChange={(e) => setLogForm({ ...logForm, incorrect: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="form-label">Duration (minutes)</label>
            <input
              type="number"
              min="1"
              className="input"
              value={logForm.durationMinutes}
              onChange={(e) => setLogForm({ ...logForm, durationMinutes: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-soft" onClick={() => setLogModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Log</button>
          </div>
        </form>
      </Modal>

      {/* Mock Test Modal */}
      <Modal open={mockModal} onClose={() => setMockModal(false)} title="Add Mock Test Score">
        <form onSubmit={handleSaveMock} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {formError && <div className="pill pill-pink">{formError}</div>}
          <div>
            <label className="form-label">Mock Test Title *</label>
            <input
              className="input"
              placeholder="e.g., TCS NQT Mock #1"
              value={mockForm.title}
              onChange={(e) => setMockForm({ ...mockForm, title: e.target.value })}
            />
          </div>
          <div className="grid-3">
            <div>
              <label className="form-label">Date</label>
              <input
                type="date"
                className="input"
                value={mockForm.date}
                onChange={(e) => setMockForm({ ...mockForm, date: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Score</label>
              <input
                type="number"
                min="0"
                className="input"
                value={mockForm.score}
                onChange={(e) => setMockForm({ ...mockForm, score: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Total Marks</label>
              <input
                type="number"
                min="1"
                className="input"
                value={mockForm.totalMarks}
                onChange={(e) => setMockForm({ ...mockForm, totalMarks: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="form-label">Duration (minutes)</label>
            <input
              type="number"
              min="1"
              className="input"
              value={mockForm.durationMinutes}
              onChange={(e) => setMockForm({ ...mockForm, durationMinutes: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-soft" onClick={() => setMockModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Mock</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
