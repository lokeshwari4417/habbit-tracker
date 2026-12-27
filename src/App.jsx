import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Timetable from './pages/Timetable';
import FocusMode from './pages/FocusMode';
import DsaTracker from './pages/DsaTracker';
import AptitudeTracker from './pages/AptitudeTracker';
import YogaTracker from './pages/YogaTracker';
import EnglishTracker from './pages/EnglishTracker';
import HabitTracker from './pages/HabitTracker';
import Analytics from './pages/Analytics';
import CalendarPage from './pages/CalendarPage';
import Gamification from './pages/Gamification';
import Settings from './pages/Settings';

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
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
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
