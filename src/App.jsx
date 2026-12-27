import React, { Suspense, lazy } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import { Skeleton } from './components/ui/skeleton';

// Lazy-load secondary views so initial load and tab switching stay fast
const Timetable = lazy(() => import('./pages/Timetable'));
const FocusMode = lazy(() => import('./pages/FocusMode'));
const DsaTracker = lazy(() => import('./pages/DsaTracker'));
const AptitudeTracker = lazy(() => import('./pages/AptitudeTracker'));
const YogaTracker = lazy(() => import('./pages/YogaTracker'));
const EnglishTracker = lazy(() => import('./pages/EnglishTracker'));
const HabitTracker = lazy(() => import('./pages/HabitTracker'));
const Analytics = lazy(() => import('./pages/Analytics'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const Gamification = lazy(() => import('./pages/Gamification'));
const Settings = lazy(() => import('./pages/Settings'));

function PageFallback() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-56 rounded-xl" />
        <Skeleton className="h-4 w-80 rounded-lg" />
      </div>
      <div className="grid-4">
        <Skeleton className="h-28 rounded-[22px]" />
        <Skeleton className="h-28 rounded-[22px]" />
        <Skeleton className="h-28 rounded-[22px]" />
        <Skeleton className="h-28 rounded-[22px]" />
      </div>
      <Skeleton className="h-72 rounded-[22px]" />
    </div>
  );
}

const PAGE_TRANSITION = { duration: 0.16, ease: [0.22, 1, 0.36, 1] };

function MainView() {
  const { state, activeTab } = useApp();

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'timetable':
        return <Timetable />;
      case 'focus':
        return <FocusMode />;
      case 'dsa':
        return <DsaTracker />;
      case 'aptitude':
        return <AptitudeTracker />;
      case 'yoga':
        return <YogaTracker />;
      case 'english':
        return <EnglishTracker />;
      case 'habits':
        return <HabitTracker />;
      case 'analytics':
        return <Analytics />;
      case 'calendar':
        return <CalendarPage />;
      case 'gamification':
        return <Gamification />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <MotionConfig reducedMotion={state.reducedMotion ? 'always' : 'user'}>
      <Layout>
        <Suspense fallback={<PageFallback />}>
          {/* Instant non-blocking mount transition — zero 220ms dead-time waiting for exit */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={PAGE_TRANSITION}
          >
            {renderPage()}
          </motion.div>
        </Suspense>
      </Layout>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainView />
    </AppProvider>
  );
}
