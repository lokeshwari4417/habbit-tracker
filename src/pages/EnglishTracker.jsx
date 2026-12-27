import React, { useState } from 'react';
import { BookOpen, Plus, Trash2, MessageSquare, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ENGLISH_ACTIVITIES, SUGGESTED_SPEAKING_TOPICS } from '../data/defaults';
import { JAN_2027_DAYS, formatReadableDate } from '../utils/dateUtils';
import { CheckBox, EmptyState, ProgressBar } from '../components/UI';

export default function EnglishTracker() {
  const {
    state,
    activeDate,
    setActiveDate,
    updateEnglishLog,
    addVocabWord,
    deleteVocabWord,
    addJournalEntry,
    deleteJournalEntry,
  } = useApp();

  const [wordForm, setWordForm] = useState({ word: '', meaning: '', example: '' });
  const [wordError, setWordError] = useState('');
  const [journalForm, setJournalForm] = useState({ title: '', content: '' });
  const [journalError, setJournalError] = useState('');

  const dayLog = state.englishLogs[activeDate] || {
    activities: { grammar: false, vocabulary: false, reading: false, speaking: false },
    actualMinutes: 0,
    grammarTopic: '',
    speakingTopic: '',
    confidence: 3,
  };

  const toggleActivity = (key) => {
    const nextActivities = { ...dayLog.activities, [key]: !dayLog.activities[key] };
    const suggested = ENGLISH_ACTIVITIES.reduce(
      (s, act) => s + (nextActivities[act.key] ? act.targetMinutes : 0),
      0
    );
    updateEnglishLog(activeDate, {
      activities: nextActivities,
      actualMinutes: suggested,
    });
  };

  const totalMinutes = Object.values(state.englishLogs).reduce(
    (s, e) => s + (Number(e.actualMinutes) || 0),
    0
  );

  const todayVocab = state.vocabWords.filter((w) => w.date === activeDate);
  const target = state.targets.englishDailyMinutes || 45;
  const dailyPct = Math.min(100, Math.round(((dayLog.actualMinutes || 0) / target) * 100));

  const handleAddWord = (e) => {
    e.preventDefault();
    if (!wordForm.word.trim() || !wordForm.meaning.trim()) {
      setWordError('Please provide both word and meaning.');
      return;
    }
    addVocabWord({ ...wordForm, date: activeDate });
    setWordForm({ word: '', meaning: '', example: '' });
    setWordError('');
  };

  const handleAddJournal = (e) => {
    e.preventDefault();
    if (!journalForm.content.trim()) {
      setJournalError('Please write something in your journal entry.');
      return;
    }
    addJournalEntry({
      date: activeDate,
      title: journalForm.title.trim() || `Reflection (${activeDate})`,
      content: journalForm.content.trim(),
    });
    setJournalForm({ title: '', content: '' });
    setJournalError('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">English Practice Tracker</h1>
          <p className="page-subtitle">
            Daily {target}-minute communication routine, vocabulary builder, speaking topics &amp; journal
          </p>
        </div>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={activeDate}
          onChange={(e) => setActiveDate(e.target.value)}
        >
          {JAN_2027_DAYS.map((d) => (
            <option key={d} value={d}>{formatReadableDate(d)}</option>
          ))}
        </select>
      </div>

      {/* Top Metrics */}
      <div className="grid-3">
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Daily Practice ({formatReadableDate(activeDate).split(',')[0]})
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            {dayLog.actualMinutes || 0} / {target}m
          </div>
          <ProgressBar value={dailyPct} color="var(--peach)" />
        </div>

        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Total Practice Minutes</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            {totalMinutes} mins
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Across January 2027
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Daily Vocabulary Goal</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '4px 0' }}>
            {todayVocab.length} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>/ 5 words</span>
          </div>
          <ProgressBar value={Math.min(100, Math.round((todayVocab.length / 5) * 100))} color="var(--pink)" />
        </div>
      </div>

      {/* Daily Checklist + Speaking & Grammar */}
      <div className="grid-2">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Daily English Checklist</h2>
          {ENGLISH_ACTIVITIES.map((act) => {
            const checked = Boolean(dayLog.activities[act.key]);
            return (
              <div
                key={act.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '11px 14px',
                  borderRadius: 12,
                  background: checked ? 'var(--peach-bg)' : 'var(--bg-subtle)',
                }}
              >
                <CheckBox checked={checked} onClick={() => toggleActivity(act.key)} />
                <span style={{ flex: 1, fontWeight: 600 }}>{act.label}</span>
                <span className="pill pill-neutral">{act.targetMinutes} mins</span>
              </div>
            );
          })}
          <div>
            <label className="form-label">Actual Practice Minutes</label>
            <input
              type="number"
              min="0"
              className="input"
              value={dayLog.actualMinutes || 0}
              onChange={(e) =>
                updateEnglishLog(activeDate, { actualMinutes: Number(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageSquare size={18} color="var(--peach-text)" /> Speaking &amp; Grammar Focus
          </h2>

          <div>
            <label className="form-label">Grammar Topic Completed</label>
            <input
              className="input"
              placeholder="e.g., Conditionals, Tenses, Prepositions..."
              value={dayLog.grammarTopic || ''}
              onChange={(e) => updateEnglishLog(activeDate, { grammarTopic: e.target.value })}
            />
          </div>

          <div>
            <label className="form-label">Speaking Practice Topic</label>
            <input
              className="input"
              placeholder="Pick a suggested topic below or write your own"
              value={dayLog.speakingTopic || ''}
              onChange={(e) => updateEnglishLog(activeDate, { speakingTopic: e.target.value })}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {SUGGESTED_SPEAKING_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className="pill pill-peach"
                  style={{ cursor: 'pointer', border: 'none' }}
                  onClick={() => updateEnglishLog(activeDate, { speakingTopic: topic })}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="form-label">Self-Assessed Confidence Score ({dayLog.confidence || 3}/5)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => updateEnglishLog(activeDate, { confidence: score })}
                  className={`btn btn-sm ${
                    (dayLog.confidence || 3) === score ? 'btn-primary' : 'btn-soft'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Vocabulary Builder & Personal Journal */}
      <div className="grid-2">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Vocabulary Builder (5 Words/Day)</h2>
          <form onSubmit={handleAddWord} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {wordError && <div className="pill pill-pink">{wordError}</div>}
            <div className="grid-2">
              <input
                className="input"
                placeholder="New word *"
                value={wordForm.word}
                onChange={(e) => setWordForm({ ...wordForm, word: e.target.value })}
              />
              <input
                className="input"
                placeholder="Meaning *"
                value={wordForm.meaning}
                onChange={(e) => setWordForm({ ...wordForm, meaning: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                placeholder="Example sentence..."
                value={wordForm.example}
                onChange={(e) => setWordForm({ ...wordForm, example: e.target.value })}
              />
              <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                <Plus size={16} /> Add
              </button>
            </div>
          </form>

          {state.vocabWords.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No vocabulary words saved"
              description="Save 5 new words daily with meanings and example sentences."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
              {state.vocabWords.map((w) => (
                <div
                  key={w.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div>
                    <div>
                      <strong>{w.word}</strong> — <span style={{ color: 'var(--text-secondary)' }}>{w.meaning}</span>
                    </div>
                    {w.example && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        “{w.example}”
                      </div>
                    )}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{w.date}</div>
                  </div>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteVocabWord(w.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Personal English Journal</h2>
          <form onSubmit={handleAddJournal} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {journalError && <div className="pill pill-pink">{journalError}</div>}
            <input
              className="input"
              placeholder="Entry title (optional)"
              value={journalForm.title}
              onChange={(e) => setJournalForm({ ...journalForm, title: e.target.value })}
            />
            <textarea
              className="textarea"
              rows={3}
              placeholder="Write about your day, a technical concept, or practice your interview answers..."
              value={journalForm.content}
              onChange={(e) => setJournalForm({ ...journalForm, content: e.target.value })}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                <Plus size={16} /> Save Entry
              </button>
            </div>
          </form>

          {state.englishJournal.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Your journal is empty"
              description="Write short daily reflections in English to build fluency."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 240, overflowY: 'auto' }}>
              {state.englishJournal.map((j) => (
                <div
                  key={j.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{j.title}</div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {j.content}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{j.date}</div>
                  </div>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteJournalEntry(j.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
