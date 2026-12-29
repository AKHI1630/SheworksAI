import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  ArrowRight,
  Info,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const { user, isGuest, signIn, signUp, convertGuestToPermanent, forgotPassword } = useAuth();

  const [mode, setMode] = useState(initialMode); // 'login' | 'signup' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    if (mode === 'forgot') {
      if (!email.trim()) {
        setFeedback({ type: 'error', text: 'Please enter your email address.' });
        return;
      }
      setSubmitting(true);
      try {
        const res = await forgotPassword(email.trim());
        setFeedback({
          type: res.ok ? 'success' : 'error',
          text: res.ok ? res.message : res.error,
        });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setFeedback({ type: 'error', text: 'Please enter your name.' });
        return;
      }
      if (password.length < 6) {
        setFeedback({ type: 'error', text: 'Password must be at least 6 characters long.' });
        return;
      }
      if (password !== confirmPassword) {
        setFeedback({ type: 'error', text: 'Passwords do not match.' });
        return;
      }

      setSubmitting(true);
      try {
        // CRITICAL: If user is currently a guest, preserve their exact user.id & saved data!
        const res = isGuest
          ? await convertGuestToPermanent({ name: name.trim(), email: email.trim(), password })
          : await signUp({ name: name.trim(), email: email.trim(), password });

        if (!res.ok) {
          setFeedback({ type: 'error', text: res.error });
          return;
        }

        if (res.emailVerificationRequired) {
          setFeedback({
            type: 'success',
            text: isGuest
              ? 'Your guest records are linked! Please verify your email using the link sent to your inbox to finish securing your account.'
              : 'Account created! Please check your email to verify your address, then log in.',
          });
          return;
        }

        setFeedback({
          type: 'success',
          text: isGuest
            ? 'Your guest account is now permanent — all your existing records were preserved.'
            : 'Account created! Redirecting to your workspace...',
        });
        setTimeout(() => navigate('/dashboard', { replace: true }), 600);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Login mode
    setSubmitting(true);
    try {
      const res = await signIn(email.trim(), password);
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error });
        return;
      }
      navigate('/dashboard', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  // Already signed into a permanent account
  if (user && !isGuest) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-ink">You are logged in</h1>
          <p className="text-sm text-ink-muted">
            Signed in as <strong>{user.email}</strong>
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/dashboard" className="btn-primary">
              <span>Go to Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/settings" className="btn-secondary">
              Account Settings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-ink">Welcome to SheWorks AI</h1>
        <p className="text-sm text-ink-muted">
          Explore freely as a guest, or sign in to keep your business records permanently.
        </p>
      </div>

      {/* Prominent Guest-First Option */}
      <div className="rounded-3xl bg-sage-50 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5 min-w-0">
          <p className="text-sm font-bold text-ink">
            {isGuest ? 'Active Guest Session' : 'No account required'}
          </p>
          <p className="text-xs text-ink-muted">
            {isGuest
              ? 'Signing up below converts your guest session and preserves all your existing saved data.'
              : 'Use voice assistance, schemes, eligibility, and daily tracking immediately.'}
          </p>
        </div>
        <Link to="/assistant" className="btn-primary py-2.5 px-5 text-xs shrink-0">
          <span>Continue as Guest</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Auth Form Card */}
      <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm space-y-5">
        {/* Mode Switcher */}
        <div className="flex gap-1 rounded-full bg-cream-100 p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition-colors ${
              mode === 'login' ? 'bg-sage-600 text-white' : 'text-ink-soft hover:text-ink'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition-colors ${
              mode === 'signup' ? 'bg-sage-600 text-white' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {isGuest ? 'Save Guest Account' : 'Sign Up'}
          </button>
        </div>

        {mode === 'forgot' && (
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
            <KeyRound className="h-4 w-4 text-sage-600" />
            <span>Reset your password</span>
          </div>
        )}

        <div className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-bold text-ink-muted mb-1.5">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-bold text-ink-muted mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <label htmlFor="auth-password" className="block text-xs font-bold text-ink-muted mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 pl-4 pr-11 py-3 text-sm text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-subtle hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="block text-xs font-bold text-ink-muted mb-1.5"
              >
                Confirm Password
              </label>
              <input
                id="auth-confirm-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>
          )}
        </div>

        {mode === 'login' && (
          <div className="text-right">
            <button
              type="button"
              onClick={() => switchMode('forgot')}
              className="text-xs font-semibold text-sage-700 hover:underline"
            >
              Forgot password?
            </button>
          </div>
        )}

        {feedback.text && (
          <div
            role="alert"
            className={`flex items-start gap-2 rounded-2xl p-3.5 text-xs ${
              feedback.type === 'error'
                ? 'bg-peach-50 text-peach-600'
                : 'bg-sage-50 text-sage-700'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center py-3 disabled:opacity-60">
            {mode === 'login' ? (
              <>
                <LogIn className="h-4 w-4" />
                <span>{submitting ? 'Logging in...' : 'Login'}</span>
              </>
            ) : mode === 'signup' ? (
              <>
                <UserPlus className="h-4 w-4" />
                <span>
                  {submitting
                    ? 'Saving account...'
                    : isGuest
                    ? 'Upgrade Guest Account'
                    : 'Sign Up'}
                </span>
              </>
            ) : (
              <span>{submitting ? 'Sending...' : 'Send Reset Link'}</span>
            )}
          </button>

          {mode === 'forgot' && (
            <button type="button" onClick={() => switchMode('login')} className="btn-secondary py-3 px-4 text-xs">
              Back to Login
            </button>
          )}
        </div>

        <p className="text-center text-[11px] text-ink-muted">
          Your guest data is never discarded automatically if registration fails.
        </p>
      </form>
    </div>
  );
}
