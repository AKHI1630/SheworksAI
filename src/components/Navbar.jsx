import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Mic,
  Home,
  LayoutDashboard,
  Sparkles,
  ClipboardList,
  TrendingUp,
  FileBarChart2,
  Settings,
  LogIn,
  User,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useAuth } from '../context/AuthContext';

export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/start', label: 'Start', fullLabel: 'Start a Business', icon: Sparkles },
  { to: '/run', label: 'Run', fullLabel: 'Manage Business', icon: ClipboardList },
  { to: '/grow', label: 'Grow', fullLabel: 'Grow Business', icon: TrendingUp },
  { to: '/reports', label: 'Reports', fullLabel: 'Business Reports', icon: FileBarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Navbar() {
  const { user, isGuest } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-cream-50/92 backdrop-blur-md border-b border-cream-300/80 shadow-soft'
          : 'bg-cream-100/85 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="focus:outline-none focus:ring-2 focus:ring-sage-400 rounded-xl"
          aria-label="SheWorks AI Home"
        >
          <BrandMark size="md" />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-1 rounded-full bg-cream-200/55 p-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-sage-600 text-white shadow-sm'
                    : 'text-ink-soft hover:text-ink hover:bg-cream-200/70'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          {user && !isGuest ? (
            <Link
              to="/settings"
              className="inline-flex items-center gap-1.5 rounded-full bg-cream-200/70 px-3.5 py-2 text-xs font-semibold text-ink hover:bg-cream-200 transition-colors"
            >
              <User className="h-3.5 w-3.5 text-sage-700" />
              <span>{user.full_name || user.email?.split('@')[0] || 'Account'}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-ink-soft hover:bg-cream-200/60 hover:text-ink transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Login</span>
            </Link>
          )}
          <Link to="/assistant" className="btn-primary py-2.5 px-5 text-[13px]">
            <Mic className="h-3.5 w-3.5" />
            <span>Voice Assistant</span>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex lg:hidden items-center justify-center rounded-2xl border border-cream-300 bg-white p-2.5 text-ink shadow-card hover:bg-peach-50 transition-colors"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile slide-down drawer */}
      {open && (
        <div className="lg:hidden border-b border-cream-300 bg-cream-50/98 backdrop-blur-md px-4 pb-5 pt-2 shadow-lift animate-fade-up">
          <nav className="grid gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-sage-600 text-white shadow-sm'
                        : 'text-ink-soft bg-white/80 border border-cream-300/70 hover:bg-peach-50 hover:text-ink'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.fullLabel || item.label}</span>
                </NavLink>
              );
            })}
          </nav>
          <div className="mt-4 space-y-2">
            <Link to="/assistant" className="btn-primary w-full justify-center">
              <Mic className="h-4 w-4" />
              <span>Voice Assistant</span>
            </Link>
            {user && !isGuest ? (
              <Link to="/settings" className="btn-secondary w-full justify-center">
                <User className="h-4 w-4" />
                <span>Account Settings</span>
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" className="btn-secondary justify-center py-2.5 text-xs">
                  Login
                </Link>
                <Link to="/signup" className="btn-secondary justify-center py-2.5 text-xs">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
