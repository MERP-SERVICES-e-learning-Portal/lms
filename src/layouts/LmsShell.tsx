import React, { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  Terminal,
  ClipboardCheck,
  Award,
  MessageSquare,
  Search,
  LogOut,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { useAuth } from '@/store/authStore';
import { ThemeMode, useTheme } from '@/store/themeStore';
import { Avatar } from '@/components/ui/Avatar';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { CommunicationsDrawer } from '@/components/communications/CommunicationsDrawer';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '@/lib/api';

export const LmsShell: React.FC = () => {
  const { user, logout } = useAuth();
  const { mode, setMode } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [commsOpen, setCommsOpen] = useState(false);

  const { data: enrollments = [] } = useQuery({
    queryKey: ['student', 'enrollments'],
    queryFn: studentApi.getEnrollments,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const cycleTheme = () => {
    const order: ThemeMode[] = ['system', 'light', 'dark'];
    setMode(order[(order.indexOf(mode) + 1) % order.length]);
  };

  const navItems = [
    { to: '/', label: 'My Learning', icon: BookOpen, end: true },
    { to: '/sandbox', label: 'Assignment Sandbox', icon: Terminal },
    { to: '/assessments', label: 'Assessments', icon: ClipboardCheck },
    { to: '/certificates', label: 'Certificates', icon: Award },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-app text-fg">
      <header className="sticky top-0 z-30 h-14 bg-surface/90 backdrop-blur-md border-b border-line px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <NavLink to="/" className="flex items-center gap-2.5 font-display font-bold text-title-lg text-fg">
            <img src="/brand/merp-logo.svg" alt="MERP Academy" className="h-7 w-auto" />
            <span>LMS</span>
          </NavLink>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-1.5 rounded-md text-label-md transition-colors ${
                    isActive
                      ? 'bg-brand-subtle text-fg-brand'
                      : 'text-fg-secondary hover:text-fg hover:bg-surface-hover'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden sm:flex items-center gap-2 h-8 px-3 rounded-md bg-subtle border border-line text-caption text-fg-secondary hover:border-line-strong transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search...</span>
            <kbd className="ml-2 px-1 py-0.5 text-[10px] font-mono bg-surface rounded border border-line">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={() => setCommsOpen(true)}
            className="relative flex items-center gap-1.5 h-8 px-3 rounded-md bg-subtle border border-line text-label-sm text-fg hover:bg-surface-hover transition-colors"
            title="Open Communications Hub"
          >
            <MessageSquare className="w-3.5 h-3.5 text-fg-brand" />
            <span className="hidden sm:inline">Comms</span>
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Theme: ${mode}`}
            title={`Theme: ${mode} (click to switch)`}
            className="w-8 h-8 rounded-md flex items-center justify-center text-fg-secondary hover:text-fg hover:bg-surface-hover transition-colors"
          >
            {mode === 'system' ? (
              <Monitor className="w-4 h-4" />
            ) : mode === 'dark' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>

          <div className="flex items-center gap-2.5 pl-2 border-l border-line">
            <Avatar name={user?.fullName} src={user?.avatarUrl} size="sm" />
            <div className="hidden lg:block text-right">
              <p className="text-label-sm text-fg leading-tight">{user?.fullName || 'Student'}</p>
              <p className="text-[11px] text-fg-tertiary leading-tight">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              title="Sign out"
              className="w-8 h-8 rounded-md flex items-center justify-center text-fg-secondary hover:text-fg-danger hover:bg-tint-danger transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-md border-t border-line pb-safe px-2 py-1.5 grid grid-cols-4 gap-1"
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                isActive ? 'text-fg-brand bg-brand-subtle' : 'text-fg-secondary hover:text-fg'
              }`
            }
          >
            <item.icon className="w-4 h-4" />
            <span className="truncate max-w-full px-1">{item.label.split(' ')[0]}</span>
          </NavLink>
        ))}
      </nav>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        courses={enrollments.map((e) => ({ id: e.courseId, title: e.title }))}
        onOpenComms={() => setCommsOpen(true)}
      />

      <CommunicationsDrawer open={commsOpen} onClose={() => setCommsOpen(false)} />
    </div>
  );
};
