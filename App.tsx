
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import TodayView from './components/TodayView';
import SubjectsView from './components/SubjectsView';
import TasksView from './components/TasksView';
import CalendarView from './components/CalendarView';
import AuthPage from './components/AuthPage';
import { Loader2 } from 'lucide-react';

type View = 'today' | 'subjects' | 'tasks' | 'calendar';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [activeView, setActiveView] = useState<View>('today');

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-base)' }}
      >
        <Loader2 size={32} className="animate-spin" style={{ color: 'var(--accent)' }} />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'today': return <TodayView />;
      case 'subjects': return <SubjectsView />;
      case 'tasks': return <TasksView />;
      case 'calendar': return <CalendarView />;
      default: return <TodayView />;
    }
  };

  return (
    <Layout activeView={activeView} onViewChange={(view) => setActiveView(view as View)}>
      {renderView()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
