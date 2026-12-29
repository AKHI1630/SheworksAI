import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);
const SESSION_STORAGE_KEY = 'sheworks_guest_session_v1';
const BACKEND_BASE = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000').replace(
  /\/$/,
  ''
);

// Prevent duplicate anonymous guest creation during React StrictMode double-mounts
let inFlightGuestPromise = null;

function readStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.access_token || !parsed?.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore privacy-mode storage errors
  }
}

function isNearExpiry(session) {
  if (!session?.expires_at) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  return session.expires_at - nowSec < 120;
}

async function fetchOrCreateGuestSession() {
  const stored = readStoredSession();
  if (stored && !isNearExpiry(stored)) {
    return { ok: true, session: stored };
  }

  if (stored?.refresh_token) {
    try {
      const resp = await fetch(`${BACKEND_BASE}/api/guest/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: stored.refresh_token }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data?.session?.access_token) {
        writeStoredSession(data.session);
        return { ok: true, session: data.session };
      }
    } catch {
      // Fall through to new session attempt
    }
  }

  try {
    const resp = await fetch(`${BACKEND_BASE}/api/guest/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data?.session?.access_token) {
      return {
        ok: false,
        error:
          data?.message ||
          'Could not connect to database for guest persistence. Please check backend & Supabase.',
      };
    }
    writeStoredSession(data.session);
    return { ok: true, session: data.session };
  } catch {
    return {
      ok: false,
      error:
        'Database backend is unreachable at http://localhost:5000. Saved records cannot be loaded until it is running.',
    };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [guestError, setGuestError] = useState('');

  const ensureGuestSession = useCallback(async () => {
    setLoading(true);
    setGuestError('');

    if (!inFlightGuestPromise) {
      inFlightGuestPromise = fetchOrCreateGuestSession().finally(() => {
        inFlightGuestPromise = null;
      });
    }

    const res = await inFlightGuestPromise;
    if (res.ok) {
      setSession(res.session);
      setGuestError('');
      setLoading(false);
      return res.session;
    }

    setSession(null);
    setGuestError(res.error);
    setLoading(false);
    return null;
  }, []);

  useEffect(() => {
    ensureGuestSession();
  }, [ensureGuestSession]);

  const signIn = async (email, password) => {
    try {
      const resp = await fetch(`${BACKEND_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.session?.access_token) {
        return { ok: false, code: data?.code, error: data?.message || 'Login failed.' };
      }
      writeStoredSession(data.session);
      setSession(data.session);
      setGuestError('');
      return { ok: true, user: data.session.user, session: data.session };
    } catch {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Network error while connecting to the server. Please try again.',
      };
    }
  };

  const signUp = async ({ name, email, password }) => {
    try {
      const resp = await fetch(`${BACKEND_BASE}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return { ok: false, code: data?.code, error: data?.message || 'Sign up failed.' };
      }
      if (data.session?.access_token) {
        writeStoredSession(data.session);
        setSession(data.session);
        setGuestError('');
      }
      return {
        ok: true,
        user: data.user,
        session: data.session,
        emailVerificationRequired: Boolean(data.emailVerificationRequired),
      };
    } catch {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Network error while creating your account. Please try again.',
      };
    }
  };

  /**
   * Convert the active anonymous guest account to a permanent email/password account
   * using Supabase identity linking (`PUT /auth/v1/user`), preserving the exact user.id
   * and EVERY existing row across all 7 RLS-protected tables.
   */
  const convertGuestToPermanent = async ({ name, email, password }) => {
    const token = session?.access_token;
    if (!token) {
      return {
        ok: false,
        code: 'NO_GUEST_SESSION',
        error: 'No active guest session found to upgrade.',
      };
    }
    try {
      const resp = await fetch(`${BACKEND_BASE}/api/auth/convert-guest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return {
          ok: false,
          code: data?.code,
          error: data?.message || 'Could not upgrade guest account. Your guest data is safely untouched.',
        };
      }

      // Refresh local session object while keeping the preserved user.id & token
      const updatedSession = {
        ...session,
        user: {
          ...session.user,
          id: data.preservedUserId || session.user.id,
          email: data.user?.email || email,
          full_name: data.user?.full_name || name,
          is_anonymous: Boolean(data.user?.is_anonymous),
        },
      };
      writeStoredSession(updatedSession);
      setSession(updatedSession);

      return {
        ok: true,
        preservedUserId: updatedSession.user.id,
        emailVerificationRequired: Boolean(data.emailVerificationRequired),
        user: updatedSession.user,
      };
    } catch {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Network error while linking your guest account. Your guest records remain intact.',
      };
    }
  };

  const forgotPassword = async (email) => {
    try {
      const resp = await fetch(`${BACKEND_BASE}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return { ok: false, error: data?.message || 'Could not request password reset.' };
      }
      return { ok: true, message: data.message };
    } catch {
      return { ok: false, error: 'Network error while requesting password reset.' };
    }
  };

  const signOut = async () => {
    const token = session?.access_token;
    if (token) {
      try {
        await fetch(`${BACKEND_BASE}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Proceed with local sign-out cleanly
      }
    }
    writeStoredSession(null);
    setSession(null);
    // Return cleanly to a fresh guest session so user is never trapped on /login
    await ensureGuestSession();
  };

  const user = session?.user || null;
  const isGuest = Boolean(user?.is_anonymous);

  return (
    <AuthContext.Provider
      value={{
        user,
        isGuest,
        session,
        accessToken: session?.access_token || '',
        loading,
        guestError,
        retryGuestSession: ensureGuestSession,
        signIn,
        signUp,
        convertGuestToPermanent,
        forgotPassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
