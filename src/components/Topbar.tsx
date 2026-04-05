'use client';
import React from 'react';
import { Menu, Moon, Sun, Eye, ShieldCheck, Contrast } from 'lucide-react';
import { useFintrackStore } from '@/store/fintrackStore';
import AppLogo from '@/components/ui/AppLogo';

interface TopbarProps {
  onMenuClick: () => void;
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const { role, setRole, darkMode, setDarkMode, highContrast, setHighContrast } = useFintrackStore();

  return (
    <header
      className="h-16 flex items-center justify-between px-4 sm:px-6 border-b border-border flex-shrink-0"
      style={{ backgroundColor: 'rgb(var(--card))' }}
      role="banner"
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          className="p-2 rounded-lg hover:bg-secondary transition-colors lg:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="hidden lg:flex items-center gap-2">
          <AppLogo size={28} />
          <span className="font-semibold text-sm text-muted-foreground hidden xl:block">FinTrack</span>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2" role="toolbar" aria-label="Toolbar">
        {/* Role switcher */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-secondary">
          <label htmlFor="role-select" className="text-xs font-medium text-muted-foreground hidden sm:block">
            Role:
          </label>
          <select
            id="role-select"
            value={role}
            onChange={(e) => setRole(e.target.value as 'admin' | 'viewer')}
            className="text-xs font-semibold bg-transparent text-foreground outline-none cursor-pointer pr-1"
            aria-label="Switch user role"
          >
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
          {role === 'admin' ? (
            <ShieldCheck size={14} className="text-primary" aria-hidden="true" />
          ) : (
            <Eye size={14} className="text-muted-foreground" aria-hidden="true" />
          )}
        </div>

        {/* High contrast */}
        <button
          onClick={() => setHighContrast(!highContrast)}
          className={`p-2 rounded-lg transition-colors ${highContrast ? 'bg-primary/10 text-primary' : 'hover:bg-secondary text-muted-foreground'}`}
          aria-label={highContrast ? 'Disable high contrast mode' : 'Enable high contrast mode'}
          aria-pressed={highContrast}
          title="Toggle high contrast"
        >
          <Contrast size={18} aria-hidden="true" />
        </button>

        {/* Dark mode */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-pressed={darkMode}
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>

        {/* Role badge */}
        <div
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
            role === 'admin' ?'bg-primary/10 text-primary' :'bg-secondary text-muted-foreground'
          }`}
          aria-live="polite"
          aria-atomic="true"
        >
          {role === 'admin' ? <ShieldCheck size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}
          {role === 'admin' ? 'Admin' : 'Viewer'}
        </div>
      </div>
    </header>
  );
}