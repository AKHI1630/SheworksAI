import express from 'express';
import { getServerApiKey } from '../config/env.js';

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function sanitizeSession(data) {
  if (!data?.access_token || !data?.user?.id) return null;
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token || '',
    expires_at: data.expires_at || null,
    expires_in: data.expires_in || 3600,
    user: {
      id: data.user.id,
      email: data.user.email || null,
      full_name: data.user.user_metadata?.full_name || '',
      is_anonymous: Boolean(data.user.is_anonymous),
    },
  };
}

function extractBearer(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

/**
 * Server-side Supabase Auth proxy keeping SUPABASE_URL & SUPABASE_ANON_KEY
 * strictly in backend/.env. Supports email/password signup, login, forgot password,
 * logout, and safe anonymous-guest-to-permanent-account identity linking.
 */
export function createAuthRouter(config) {
  const router = express.Router();

  function requireSupabase(res) {
    if (!config.supabase?.configured) {
      res.status(503).json({
        status: 'error',
        code: 'SUPABASE_NOT_CONFIGURED',
        message: 'Authentication service is not configured on the backend.',
      });
      return null;
    }
    const anonKey = getServerApiKey('supabase_anon');
    if (!anonKey) {
      res.status(503).json({
        status: 'error',
        code: 'SUPABASE_NOT_CONFIGURED',
        message: 'Authentication credentials are missing on the backend.',
      });
      return null;
    }
    return anonKey;
  }

  // POST /api/auth/signup — permanent email/password registration
  router.post('/signup', async (req, res) => {
    const anonKey = requireSupabase(res);
    if (!anonKey) return;

    const name = String(req.body?.name || '').trim().slice(0, 100);
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name) {
      return res.status(400).json({ status: 'error', code: 'MISSING_NAME', message: 'Please enter your name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ status: 'error', code: 'INVALID_EMAIL', message: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ status: 'error', code: 'WEAK_PASSWORD', message: 'Password must be at least 6 characters long.' });
    }

    try {
      const resp = await fetch(`${config.supabase.url}/auth/v1/signup`, {
        method: 'POST',
        headers: { apikey: anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          data: { full_name: name },
        }),
      });
      const data = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        const rawMsg = String(data?.msg || data?.error_description || data?.message || '');
        const alreadyExists = /already registered|already exists/i.test(rawMsg);
        return res.status(alreadyExists ? 409 : 400).json({
          status: 'error',
          code: alreadyExists ? 'EMAIL_ALREADY_EXISTS' : 'SIGNUP_FAILED',
          message: alreadyExists
            ? 'An account with this email already exists. Try logging in instead.'
            : rawMsg || 'Could not create account. Please check your details and retry.',
        });
      }

      const session = sanitizeSession(data);
      const userObj = data?.user
        ? {
            id: data.user.id,
            email: data.user.email || email,
            full_name: data.user.user_metadata?.full_name || name,
            is_anonymous: Boolean(data.user.is_anonymous),
          }
        : session?.user || null;

      return res.status(201).json({
        status: 'ok',
        emailVerificationRequired: !session,
        session,
        user: userObj,
      });
    } catch {
      return res.status(502).json({
        status: 'error',
        code: 'SUPABASE_UNREACHABLE',
        message: 'Network error while creating your account. Please try again.',
      });
    }
  });

  // POST /api/auth/login — email/password login
  router.post('/login', async (req, res) => {
    const anonKey = requireSupabase(res);
    if (!anonKey) return;

    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({
        status: 'error',
        code: 'INVALID_CREDENTIALS',
        message: 'Please enter both your email address and password.',
      });
    }

    try {
      const resp = await fetch(
        `${config.supabase.url}/auth/v1/token?grant_type=password`,
        {
          method: 'POST',
          headers: { apikey: anonKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        }
      );
      const data = await resp.json().catch(() => ({}));

      if (!resp.ok || !data?.access_token) {
        const rawMsg = String(data?.error_description || data?.msg || data?.message || '');
        const unconfirmed = /email not confirmed/i.test(rawMsg);
        return res.status(401).json({
          status: 'error',
          code: unconfirmed ? 'EMAIL_NOT_CONFIRMED' : 'INVALID_CREDENTIALS',
          message: unconfirmed
            ? 'Please verify your email address using the link we sent before logging in.'
            : 'Invalid email or password. Please check your details and try again.',
        });
      }

      return res.status(200).json({
        status: 'ok',
        session: sanitizeSession(data),
      });
    } catch {
      return res.status(502).json({
        status: 'error',
        code: 'SUPABASE_UNREACHABLE',
        message: 'Network error while logging in. Please try again.',
      });
    }
  });

  // POST /api/auth/convert-guest — native Supabase identity link preserving exact guest user.id!
  router.post('/convert-guest', async (req, res) => {
    const anonKey = requireSupabase(res);
    if (!anonKey) return;

    const token = extractBearer(req);
    if (!token) {
      return res.status(401).json({
        status: 'error',
        code: 'UNAUTHORIZED',
        message: 'Active guest session token is required to upgrade your guest account.',
      });
    }

    const name = String(req.body?.name || '').trim().slice(0, 100);
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name) {
      return res.status(400).json({ status: 'error', code: 'MISSING_NAME', message: 'Please enter your name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ status: 'error', code: 'INVALID_EMAIL', message: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ status: 'error', code: 'WEAK_PASSWORD', message: 'Password must be at least 6 characters long.' });
    }

    try {
      // 1. Verify current caller identity strictly via Supabase Auth
      const whoResp = await fetch(`${config.supabase.url}/auth/v1/user`, {
        headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
      });
      const currentUser = await whoResp.json().catch(() => ({}));
      if (!whoResp.ok || !currentUser?.id) {
        return res.status(401).json({
          status: 'error',
          code: 'INVALID_SESSION',
          message: 'Your guest session could not be verified. Your data has not been discarded.',
        });
      }

      if (!currentUser.is_anonymous) {
        return res.status(409).json({
          status: 'error',
          code: 'ALREADY_PERMANENT',
          message: 'This session is already linked to a permanent account.',
        });
      }

      // 2. Link email + password directly onto the EXISTING anonymous user.id!
      // Preserves EVERY row in business_profiles, daily_summaries, scheme_progress, etc.
      const linkResp = await fetch(`${config.supabase.url}/auth/v1/user`, {
        method: 'PUT',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          data: { full_name: name },
        }),
      });
      const linkData = await linkResp.json().catch(() => ({}));

      if (!linkResp.ok) {
        const rawMsg = String(linkData?.msg || linkData?.error_description || linkData?.message || '');
        const alreadyExists = /already|registered|exists/i.test(rawMsg);
        return res.status(alreadyExists ? 409 : 400).json({
          status: 'error',
          code: alreadyExists ? 'EMAIL_ALREADY_EXISTS' : 'CONVERSION_FAILED',
          message: alreadyExists
            ? 'That email is already registered to another account. Your guest records are safely untouched — use a different email, or log in separately.'
            : rawMsg || 'Could not link email to your guest account. Your guest records remain safely preserved.',
        });
      }

      // 3. Best-effort check: if email confirmation is disabled, Supabase may immediately allow login / session refresh
      const emailPending = Boolean(linkData?.new_email && !linkData?.email_confirmed_at);
      return res.status(200).json({
        status: 'ok',
        preservedUserId: linkData?.id || currentUser.id,
        emailVerificationRequired: emailPending,
        user: {
          id: linkData?.id || currentUser.id,
          email: linkData?.new_email || linkData?.email || email,
          full_name: linkData?.user_metadata?.full_name || name,
          is_anonymous: Boolean(linkData?.is_anonymous),
        },
      });
    } catch {
      return res.status(502).json({
        status: 'error',
        code: 'SUPABASE_UNREACHABLE',
        message: 'Network error while converting guest account. Your guest records remain intact.',
      });
    }
  });

  // POST /api/auth/forgot-password — sends recovery link email via Supabase Auth
  router.post('/forgot-password', async (req, res) => {
    const anonKey = requireSupabase(res);
    if (!anonKey) return;

    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!isValidEmail(email)) {
      return res.status(400).json({
        status: 'error',
        code: 'INVALID_EMAIL',
        message: 'Please enter a valid email address.',
      });
    }

    try {
      const resp = await fetch(`${config.supabase.url}/auth/v1/recover`, {
        method: 'POST',
        headers: { apikey: anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!resp.ok && resp.status >= 500) {
        return res.status(502).json({
          status: 'error',
          code: 'RECOVERY_FAILED',
          message: 'Could not send reset email right now. Please try again shortly.',
        });
      }

      return res.status(200).json({
        status: 'ok',
        message:
          'If an account exists for that email, a password reset link has been sent. Please check your inbox.',
      });
    } catch {
      return res.status(502).json({
        status: 'error',
        code: 'SUPABASE_UNREACHABLE',
        message: 'Network error while requesting password reset.',
      });
    }
  });

  // POST /api/auth/logout — safely revoke active session token
  router.post('/logout', async (req, res) => {
    const anonKey = requireSupabase(res);
    if (!anonKey) return;

    const token = extractBearer(req);
    if (token) {
      try {
        await fetch(`${config.supabase.url}/auth/v1/logout`, {
          method: 'POST',
          headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
        });
      } catch {
        // Safe to complete client logout even if remote revoke timed out
      }
    }
    return res.status(200).json({ status: 'ok' });
  });

  return router;
}
