
import React from 'react';
import { Home, BookOpen, CheckSquare, LogOut, Sparkles, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  onViewChange: (view: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange }) => {
  const { signOut, user } = useAuth();

  const navItems = [
    { id: 'today', label: 'Today', icon: Home },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ background: '#030712' }}>
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-[600px] h-[600px] rounded-full animate-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
            top: '-200px',
            right: '-200px',
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full animate-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)',
            bottom: '-150px',
            left: '-150px',
            animationDelay: '1s'
          }}
        />
      </div>

      {/* Mobile Header */}
      <header
        className="lg:hidden px-5 py-4 flex justify-between items-center sticky top-0 z-30"
        style={{
          background: 'rgba(3, 7, 18, 0.8)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)' }}
          >
            <Sparkles size={18} color="#fff" />
          </div>
          <span className="font-semibold text-white">AttendanceAI</span>
        </div>
        <button
          onClick={() => signOut()}
          className="p-2 -mr-2 text-slate-400 active:text-white"
        >
          <LogOut size={20} />
        </button>
      </header>

      {/* Sidebar Desktop */}
      <aside
        className="hidden lg:flex flex-col h-screen sticky top-0 z-20"
        style={{
          width: '280px',
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        {/* Logo */}
        <div className="p-6 pb-8">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                boxShadow: '0 8px 24px rgba(59, 130, 246, 0.35)'
              }}
            >
              <Sparkles size={22} color="#fff" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">AttendanceAI</h1>
              <p className="text-xs text-slate-500">Stay above 75%</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-6 py-6">
          <div className="space-y-3">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all relative overflow-hidden group"
                  style={{
                    background: isActive
                      ? 'linear-gradient(90deg, rgba(59, 130, 246, 0.2) 0%, transparent 100%)'
                      : 'transparent',
                    color: isActive ? '#60a5fa' : '#94a3b8',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                      e.currentTarget.style.color = '#f8fafc';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#94a3b8';
                    }
                  }}
                >
                  {isActive && (
                    <div
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-10 rounded-r-full"
                      style={{ background: 'linear-gradient(180deg, #3b82f6 0%, #8b5cf6 100%)' }}
                    />
                  )}
                  <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} className="shrink-0" />
                  <span className="font-semibold text-base">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* User Section */}
        <div className="p-6" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {user && (
            <div
              className="flex items-center gap-4 px-5 py-4 rounded-2xl mb-4"
              style={{ background: 'rgba(255,255,255,0.05)' }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                  color: 'white'
                }}
              >
                {user.email.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base font-semibold text-white truncate">
                  {user.email.split('@')[0]}
                </p>
                <p className="text-sm text-slate-400 truncate opacity-80">{user.email}</p>
              </div>
            </div>
          )}

          <button
            onClick={() => signOut()}
            className="flex items-center justify-center gap-3 px-5 py-4 rounded-2xl w-full transition-all text-slate-400 font-medium hover:text-white border border-transparent hover:border-white/10"
            style={{ background: 'transparent' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
              e.currentTarget.style.color = '#f87171';
              e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#94a3b8';
              e.currentTarget.style.borderColor = 'transparent';
            }}
          >
            <LogOut size={22} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 lg:p-10 pb-28 lg:pb-10 relative z-10">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Nav Mobile */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 flex justify-around items-center h-20 px-6 z-30"
        style={{
          background: 'rgba(3, 7, 18, 0.9)',
          backdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className="flex flex-col items-center justify-center py-2 px-5 rounded-2xl transition-all"
              style={{
                color: isActive ? '#60a5fa' : '#64748b',
                background: isActive ? 'rgba(59, 130, 246, 0.15)' : 'transparent'
              }}
            >
              <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-xs font-medium mt-1">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;
