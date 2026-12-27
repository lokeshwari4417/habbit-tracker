import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  Clock,
  Timer,
  Code2,
  Calculator,
  Flower2,
  BookOpen,
  CheckSquare,
  BarChart3,
  CalendarDays,
  Trophy,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getGamificationSummary } from '@/utils/gamificationUtils';
import { ToastBanner, ProgressRing } from '@/components/MotionPrimitives';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'timetable', label: 'Timetable', icon: Clock },
  { id: 'focus', label: 'Focus Mode', icon: Timer },
  { id: 'dsa', label: 'LeetCode / DSA', icon: Code2 },
  { id: 'aptitude', label: 'Aptitude', icon: Calculator },
  { id: 'yoga', label: 'Yoga', icon: Flower2 },
  { id: 'english', label: 'English', icon: BookOpen },
  { id: 'habits', label: 'Habit Tracker', icon: CheckSquare },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'gamification', label: 'Achievements', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children }) {
  const { state, activeDate, activeTab, setActiveTab, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const summary = getGamificationSummary(state, activeDate);
  const { levelInfo } = summary;

  const handleNav = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <div className="app-shell ambient-bg">
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="sidebar-overlay open"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <motion.div
            className="brand-badge"
            whileHover={{ rotate: [0, -8, 8, 0], scale: 1.06 }}
            transition={{ duration: 0.45 }}
          >
            27
          </motion.div>
          <div style={{ flex: 1 }}>
            <div className="brand-title">MY 2027</div>
            <div className="brand-sub">Growth &amp; Placement</div>
          </div>
          {mobileOpen && (
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.97 }}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-active-pill"
                    className="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon size={17} />
                <span className="flex-1 truncate">{item.label}</span>
                {item.id === 'gamification' && summary.unlockedBadgesCount > 0 && (
                  <span className="pill pill-butter text-[0.7rem] px-1.5 py-0.5">
                    {summary.unlockedBadgesCount}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            onClick={() => handleNav('gamification')}
            className="flex items-center gap-2.5 w-full p-2.5 rounded-2xl bg-[var(--bg-subtle)] hover:bg-[var(--accent-bg)] transition-colors text-left"
          >
            <ProgressRing
              value={levelInfo.progressPct}
              size={38}
              strokeWidth={4}
              color="var(--accent-pastel)"
            >
              <span className="text-[0.72rem] font-bold">{levelInfo.level}</span>
            </ProgressRing>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold truncate flex items-center gap-1">
                <Sparkles size={11} className="text-[var(--accent-strong)]" />
                {levelInfo.title}
              </div>
              <div className="text-[0.72rem] text-[var(--text-muted)]">
                {levelInfo.currentXP} XP
              </div>
            </div>
          </button>

          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-[var(--text-muted)]">Jan 2027 Planner</span>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={toggleTheme}
              title="Toggle light/dark theme"
            >
              {state.theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              <span>{state.theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
          <div className="font-serif font-bold text-lg flex items-center gap-1.5">
            <span>MY 2027</span>
            <span className="pill pill-accent text-[0.7rem] px-2 py-0.5">
              Lv.{levelInfo.level}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {state.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </header>

        <main className="content-wrap">{children}</main>
      </div>

      <ToastBanner />
    </div>
  );
}
