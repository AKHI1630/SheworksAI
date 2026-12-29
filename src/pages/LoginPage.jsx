import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Info, ArrowRight, LogOut } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import heroEntrepreneur from '../assets/hero-entrepreneur.png';

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, isSupabaseConfigured, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSubmitting(true);
    try {
      const res =
        mode === 'signin'
          ? await signIn(email.trim(), password)
          : await signUp(email.trim(), password);

      if (!res.ok) {
        setMessage({ type: 'error', text: res.error });
        return;
      }

      if (mode === 'signup' && !res.session) {
        setMessage({
          type: 'success',
          text: 'Account created! Please check your email to confirm, then sign in.',
        });
        setMode('signin');
        return;
      }

      navigate('/assistant', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        badge="ACCOUNT • MEMORY SYNC"
        badgeClass="bg-sage-100 text-sage-700"
        title={user ? 'Account Connected' : 'Sign In to Save Your Journey'}
        description="Sign in with Supabase Auth to keep your profile, business context, confirmed daily summaries, scheme checks, documents, and growth actions across sessions."
        illustration={heroEntrepreneur}
        illustrationAlt="Smiling Indian woman entrepreneur holding her smartphone"
      />

      {!isSupabaseConfigured && (
        <div className="flex items-start gap-3 rounded-3xl border border-peach-200 bg-peach-50 p-5 text-sm text-ink-soft">
          <Info className="h-5 w-5 shrink-0 text-peach-600 mt-0.5" />
          <div>
            <p className="font-bold text-ink">Supabase Auth is not configured yet</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your root{' '}
              <code>.env</code> (and matching server values in <code>backend/.env</code>), then run{' '}
              <code>backend/supabase/migrations/001_business_growth_memory.sql</code>. Guest mode
              remains fully usable right now.
            </p>
          </div>
        </div>
      )}

      {user ? (
        <div className="cream-card p-6 sm:p-8 space-y-5">
          <p className="text-sm text-ink-soft">
            Signed in as <strong>{user.email}</strong>
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/assistant" className="btn-primary">
              <span>Open Voice Assistant</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/settings" className="btn-secondary">
              Manage Profile &amp; Data
            </Link>
            <button type="button" onClick={signOut} className="btn-secondary">
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="cream-card p-6 sm:p-8 space-y-5">
          <div className="inline-flex rounded-full bg-cream-100 p-1 border border-cream-300">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setMessage({ type: '', text: '' });
              }}
              className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
                mode === 'signin' ? 'bg-sage-600 text-white shadow-sm' : 'text-ink-soft'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setMessage({ type: '', text: '' });
              }}
              className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
                mode === 'signup' ? 'bg-sage-600 text-white shadow-sm' : 'text-ink-soft'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="login-email" className="block text-xs font-bold text-ink-muted mb-1.5">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-xs font-bold text-ink-muted mb-1.5">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {mode === 'signin' ? (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
                </>
              )}
            </button>
            <Link to="/assistant" className="btn-secondary">
              Continue as Guest
            </Link>
          </div>

          {message.text && (
            <div
              className={`rounded-2xl border p-3.5 text-xs ${
                message.type === 'error'
                  ? 'border-peach-300 bg-peach-50 text-peach-600'
                  : 'border-sage-200 bg-sage-50 text-sage-700'
              }`}
            >
              {message.text}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
