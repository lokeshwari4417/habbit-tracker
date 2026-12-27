import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Lock, Sparkles, Target, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getGamificationSummary, STREAK_REWARDS } from '@/utils/gamificationUtils';
import {
  AnimatedCounter,
  FloatingDecor,
  LottieBadge,
  ProgressRing,
} from '@/components/MotionPrimitives';
import { ProgressBar } from '@/components/UI';
import { flameStreakLottie, trophyCelebrateLottie } from '@/assets/lottieAnimations';

const COLOR_MAP = {
  pink: { bg: 'var(--pink-bg)', text: 'var(--pink-text)', border: 'var(--pink)' },
  lavender: { bg: 'var(--lavender-bg)', text: 'var(--lavender-text)', border: 'var(--lavender)' },
  sage: { bg: 'var(--sage-bg)', text: 'var(--sage-text)', border: 'var(--sage)' },
  peach: { bg: 'var(--peach-bg)', text: 'var(--peach-text)', border: 'var(--peach)' },
  butter: { bg: 'var(--butter-bg)', text: 'var(--butter-text)', border: 'var(--butter)' },
};

export default function Gamification() {
  const { state, activeDate, setActiveTab } = useApp();
  const summary = getGamificationSummary(state, activeDate);
  const { levelInfo, badges, missions } = summary;

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Achievements &amp; Rewards</h1>
          <p className="page-subtitle">
            Every XP point, level, and badge is earned exclusively from your real saved progress
          </p>
        </div>
      </div>

      {/* Level Hero Banner */}
      <div
        className="card relative overflow-hidden border-none p-7"
        style={{ background: 'var(--hero-gradient)' }}
      >
        <FloatingDecor />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <ProgressRing
              value={levelInfo.progressPct}
              size={104}
              strokeWidth={10}
              color="var(--accent-strong)"
              trackColor="rgba(255,255,255,0.6)"
            >
              <div className="text-center">
                <div className="text-[0.68rem] uppercase font-bold text-[var(--text-muted)]">Lv</div>
                <div className="font-serif text-3xl font-bold leading-none">{levelInfo.level}</div>
              </div>
            </ProgressRing>
            <div>
              <span className="pill bg-[var(--bg-card)] text-[var(--accent-strong)] mb-2">
                <Sparkles size={13} /> {levelInfo.title}
              </span>
              <h2 className="text-3xl font-bold font-serif">
                <AnimatedCounter value={levelInfo.currentXP} suffix=" XP" />
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                {levelInfo.xpToNext} XP to reach Level {levelInfo.level + 1}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-[var(--bg-card)]/90 backdrop-blur-md px-5 py-3.5 rounded-2xl shadow-soft">
            <LottieBadge animationData={trophyCelebrateLottie} size={58} />
            <div>
              <div className="text-xs uppercase font-semibold text-[var(--text-muted)]">
                Badges Unlocked
              </div>
              <div className="font-serif text-2xl font-bold">
                {summary.unlockedBadgesCount} / {badges.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Missions */}
      <div className="card">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Target size={19} className="text-[var(--accent-strong)]" />
              Daily Missions ({activeDate})
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Complete today’s quests to keep earning XP and building unstoppable momentum
            </p>
          </div>
          <span className="pill pill-sage">
            {summary.completedMissionsCount} / {missions.length} complete
          </span>
        </div>

        <div className="grid-3">
          {missions.map((m) => (
            <motion.button
              key={m.id}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(m.targetTab)}
              className="text-left p-4 rounded-2xl border transition-colors flex flex-col gap-2.5 cursor-pointer"
              style={{
                background: m.done ? 'var(--sage-bg)' : 'var(--bg-subtle)',
                borderColor: m.done ? 'var(--sage)' : 'transparent',
              }}
            >
              <div className="flex justify-between items-start gap-2">
                <span className={`font-semibold text-sm ${m.done ? 'line-through opacity-80' : ''}`}>
                  {m.title}
                </span>
                <span className={`pill ${m.done ? 'pill-sage' : 'pill-butter'} text-[0.72rem]`}>
                  {m.done ? <CheckCircle2 size={12} /> : `+${m.xp} XP`}
                </span>
              </div>
              <ProgressBar value={m.pct} color={m.done ? 'var(--sage)' : m.color} height={6} />
              <div className="flex justify-between items-center text-xs text-[var(--text-secondary)]">
                <span>Progress: {m.progress}</span>
                <ArrowRight size={13} />
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Streak Rewards Track */}
      <div className="card">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div>
            <h2 className="text-xl font-semibold">Streak Rewards Roadmap</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Current streak: <strong>{summary.currentStreak} days</strong> · Best streak:{' '}
              <strong>{summary.bestStreak} days</strong>
            </p>
          </div>
          <LottieBadge animationData={flameStreakLottie} size={50} />
        </div>

        <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))' }}>
          {STREAK_REWARDS.map((r) => {
            const unlocked = summary.bestStreak >= r.days;
            const c = COLOR_MAP[r.color];
            return (
              <div
                key={r.days}
                className="p-4 rounded-2xl border flex flex-col gap-1.5"
                style={{
                  background: unlocked ? c.bg : 'var(--bg-subtle)',
                  borderColor: unlocked ? c.border : 'transparent',
                  opacity: unlocked ? 1 : 0.72,
                }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-serif font-bold text-lg">{r.days} Days</span>
                  {unlocked ? (
                    <Trophy size={16} style={{ color: c.text }} />
                  ) : (
                    <Lock size={14} className="text-[var(--text-muted)]" />
                  )}
                </div>
                <div className="font-semibold text-sm">{r.label}</div>
                <div className="text-xs text-[var(--text-secondary)]">{r.reward}</div>
                <ProgressBar
                  value={Math.min(100, Math.round((summary.bestStreak / r.days) * 100))}
                  color={c.border}
                  height={5}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievement Badges Grid */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Achievement Badges</h2>
        <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}>
          {badges.map((b) => {
            const c = COLOR_MAP[b.color] || COLOR_MAP.pink;
            return (
              <motion.div
                key={b.id}
                whileHover={{ y: -3, scale: 1.01 }}
                className="p-4 rounded-2xl border flex flex-col gap-2"
                style={{
                  background: b.unlocked ? c.bg : 'var(--bg-subtle)',
                  borderColor: b.unlocked ? c.border : 'var(--border-color)',
                  opacity: b.unlocked ? 1 : 0.68,
                }}
              >
                <div className="flex justify-between items-center">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background: b.unlocked ? 'var(--bg-card)' : 'var(--border-color)',
                      color: b.unlocked ? c.text : 'var(--text-muted)',
                    }}
                  >
                    {b.unlocked ? <Trophy size={19} /> : <Lock size={16} />}
                  </div>
                  <span className="pill bg-[var(--bg-card)] text-xs">{b.progress}</span>
                </div>
                <div className="font-semibold text-base">{b.name}</div>
                <div className="text-xs text-[var(--text-secondary)]">{b.desc}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
