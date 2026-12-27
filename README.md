# MY 2027 – Personal Growth & Placement Preparation Tracker

A warm, Pinterest + Notion-inspired personal productivity web application built with React and Vite for managing your January 2027 timetable, daily habits, LeetCode/DSA preparation, aptitude practice, yoga routine, and English communication skills.

## Features

- **Dashboard**: Live clock, daily motivational quote, January 2027 & daily completion percentages, streaks, 4 module progress cards, today's schedule & pending tasks, and a 31-day monthly progress chart.
- **Daily Timetable (Jan 1–31, 2027)**: Daily, Weekly, and Monthly views with your full 18-slot default schedule, task completion checkboxes, inline editing, custom task creation, deletion, and current/upcoming slot highlights.
- **LeetCode / DSA Tracker**: Track problems across 11 core topics with difficulty/status filters, personal notes, revision dates, Easy/Medium/Hard breakdown, topic-wise progress, and the 5-week January DSA roadmap.
- **Aptitude Tracker**: 4-week January roadmap, daily question targets, accuracy calculation, topic-wise formula notes, mock test score log, and weekly performance chart.
- **Yoga Tracker**: 30-minute daily routine checklist (Surya Namaskar, Stretching, Yoga poses, Meditation), actual minutes tracking, weekly consistency, streaks, and 31-day calendar history.
- **English Practice Tracker**: 45-minute daily checklist, 5-word/day vocabulary builder, grammar & speaking topic tracker with suggested interview prompts, confidence ratings, and personal journal.
- **Habit Tracker**: 31-day January 2027 pastel matrix with streaks, weekly/monthly completion stats, and full habit CRUD.
- **Analytics & Calendar**: Real-time statistics computed exclusively from your saved data, plus an interactive January 2027 calendar with color-coded activity indicators.
- **Settings & Backups**: Light/dark mode, editable daily targets, default timetable editor, JSON export/import, and reset with confirmation.

## Local Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build
```

## Deploying on Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket (or use the Vercel CLI).
2. Import the project in [Vercel](https://vercel.com).
3. Vercel automatically detects **Vite**:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. No environment variables or API keys are required—all user data is stored locally in the browser via `localStorage` and can be backed up anytime via JSON export.
