import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Timetable from './pages/Timetable';
import DsaTracker from './pages/DsaTracker';
import AptitudeTracker from './pages/AptitudeTracker';
import YogaTracker from './pages/YogaTracker';
import EnglishTracker from './pages/EnglishTracker';
import HabitTracker from './pages/HabitTracker';
import Analytics from './pages/Analytics';
import CalendarPage from './pages/CalendarPage';
import Settings from './pages/Settings';

function MainView() {
  const { activeTab } = useApp();

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'timetable':
        return <Timetable />;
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
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
}

export default function App() {
  return (
    <AppProvider>
      <MainView />
    </AppProvider>
  );
}
