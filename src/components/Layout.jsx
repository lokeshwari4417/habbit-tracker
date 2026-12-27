import React, { useState } from 'react';
import {
  LayoutDashboard,
  Clock,
  Code2,
  Calculator,
  Flower2,
  BookOpen,
  CheckSquare,
  BarChart3,
  CalendarDays,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'timetable', label: 'Timetable', icon: Clock },
  { id: 'dsa', label: 'LeetCode / DSA', icon: Code2 },
  { id: 'aptitude', label: 'Aptitude', icon: Calculator },
  { id: 'yoga', label: 'Yoga', icon: Flower2 },
  { id: 'english', label: 'English', icon: BookOpen },
  { id: 'habits', label: 'Habit Tracker', icon: CheckSquare },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children }) {
  const { state, activeTab, setActiveTab, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-badge">27</div>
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

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Jan 2027 Planner
          </span>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={toggleTheme}
            title="Toggle light/dark theme"
          >
            {state.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{state.theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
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
          <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1.1rem' }}>
            MY 2027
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
    </div>
  );
}
