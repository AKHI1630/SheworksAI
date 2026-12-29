import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const AuthContext = createContext(null);
const GUEST_SESSION_KEY = 'sheworks_guest_session_v1';
const BACKEND_BASE = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000').replace(
  /\/$/,
  ''
);

function readStoredGuestSession() {
  try {
    const raw = localStorage.getItem(GUEST_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.access_token || !parsed?.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredGuestSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(GUEST_SESSION_KEY);
    } else {
      localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota / privacy mode issues
  }
}

function isNearExpiry(session) {
  if (!session?.expires_at) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  return session.expires_at - nowSec < 120;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [guestError, setGuestError] = useState('');

  const ensureGuestSession = useCallback(async () => {
    setLoading(true);
    setGuestError('');

    const stored = readStoredGuestSession();
    if (stored && !isNearExpiry(stored)) {
      setSession(stored);
      setLoading(false);
      return stored;
    }

    // Attempt refresh if we have an expiring stored guest session
    if (stored?.refresh_token) {
      try {
        const resp = await fetch(`${BACKEND_BASE}/api/guest/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: stored.refresh_token }),
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data?.session?.access_token) {
          writeStoredGuestSession(data.session);
          setSession(data.session);
          setLoading(false);
          return data.session;
        }
      } catch {
        // Fall through to create-session error handling
      }
    }

    // Automatically provision a unique anonymous Supabase guest session via backend
    // (keeps SUPABASE_ANON_KEY strictly server-side; zero login/signup UI required)
    try {
      const resp = await fetch(`${BACKEND_BASE}/api/guest/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.session?.access_token) {
        setSession(null);
        setGuestError(
          data?.message ||
            'Could not connect to database for guest persistence. Please check backend & Supabase.'
        );
        setLoading(false);
        return null;
      }

      writeStoredGuestSession(data.session);
      setSession(data.session);
      setLoading(false);
      return data.session;
    } catch {
      setSession(null);
      setGuestError(
        'Database backend is unreachable at http://localhost:5000. Saved records cannot be loaded until it is running.'
      );
      setLoading(false);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    ensureGuestSession().then(() => {
      if (!active) return;
    });

    // Optional dormant Supabase client auth listener if VITE_* ever configured later
    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        if (nextSession) setSession(nextSession);
      });
      return () => {
        active = false;
        listener?.subscription?.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, [ensureGuestSession]);

  // Dormant auth helpers kept intact for end-stage login milestone
  const signIn = async (email, password) => {
    if (!supabase) {
      return { ok: false, error: 'Login is deferred in this version of SheWorks AI.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    return { ok: true, user: data.user };
  };

  const signUp = async (email, password) => {
    if (!supabase) {
      return { ok: false, error: 'Sign up is deferred in this version of SheWorks AI.' };
    }
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { ok: false, error: error.message };
    return { ok: true, user: data.user, session: data.session };
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    writeStoredGuestSession(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user: session?.user || null,
        session,
        accessToken: session?.access_token || '',
        loading,
        guestError,
        retryGuestSession: ensureGuestSession,
        isSupabaseConfigured,
        signIn,
        signUp,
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
