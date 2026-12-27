# MY 2027 – Personal Growth & Placement Preparation Tracker

A warm, Pinterest + Notion-inspired animated personal productivity web application built with **React**, **Tailwind CSS**, **Motion (motion.dev)**, **GSAP**, **Lottie**, **shadcn/ui (Radix)**, **Recharts**, and **Lucide Icons**. All data is persisted locally in the browser via `localStorage`—zero backend, zero API keys, deployable directly on Vercel.

## Features

- **Dashboard**: `Good Morning!` greeting with floating pastel accents, Lottie sparkle bloom & streak flame, GSAP staggered card entrances, live clock, daily quote, animated progress rings, counting KPIs, Recharts monthly progress curve, 4 module cards, live Daily Missions, and interactive today's schedule.
- **Daily Timetable (Jan 1–31, 2027)**: Daily, Weekly, and Monthly views with your 18-slot default schedule, animated checkboxes, inline editing, custom task CRUD, and current/upcoming slot highlights.
- **Focus Mode (Pomodoro)**: Animated circular countdown timer with breathing Lottie halo, customizable Focus / Short Break / Long Break durations, subject tag picker, gentle Web Audio completion chime, confetti, +40 XP rewards, and session history.
- **LeetCode / DSA Tracker**: 11 DSA categories, problem CRUD with URL/notes/revision dates, Easy/Medium/Hard breakdown bar, animated daily progress ring, daily target achievement banner, topic progress bars, filters, and 5-week January DSA roadmap.
- **Aptitude Tracker**: 4-week January roadmap, daily targets, accuracy calculator, topic-wise formula notes, mock test score log, and animated Recharts weekly accuracy bar chart.
- **Yoga & English Trackers**: 30-minute daily Yoga checklist with breathing Lottie, streak flame & calendar history; 45-minute daily English checklist, 5-word/day vocabulary builder, suggested speaking prompts, confidence scores, and personal journal.
- **Habit Tracker**: 31-day January 2027 pastel matrix with spring-animated checkboxes, streak flame Lottie, and confetti celebration when all daily habits are completed.
- **Analytics & Calendar**: Interactive Recharts Area, grouped Bar, Habit Bar, and DSA Difficulty Donut charts computed strictly from saved data; smooth month-transition calendar with color-coded activity indicators (Tasks, Habits, Yoga, Focus).
- **Achievements & Gamification**: Real XP engine, level progression ring, 13 unlockable badges, daily missions, and streak reward milestones (never fake progress!).
- **Personalization & Backups**: Light/dark mode, 4 pastel accent themes (Rose Blush, Soft Lavender, Matcha Sage, Warm Peach), Reduced-Motion accessibility toggle (plus `prefers-reduced-motion` support), daily target editor, default timetable template editor, JSON export/import, and reset with confirmation.

## Local Development

```bash
npm install
npm run dev
npm run build
```

## Deploying on Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import into [Vercel](https://vercel.com) — Vercel auto-detects **Vite** (`npm run build` → `dist`).
3. Click **Deploy**. No environment variables or API keys are required.
