import express from 'express';
import { getServerApiKey } from '../config/env.js';

/**
 * Anonymous Guest Session routes backed by Supabase Anonymous Sign-Ins.
 * - Keeps SUPABASE_URL and SUPABASE_ANON_KEY strictly on the backend.
 * - Issues a unique, cryptographically signed, expiring JWT per guest
 *   (role = `authenticated`, unique `auth.uid()`, `is_anonymous = true`).
 * - Never exposes API keys or shared identities.
 */
export function createGuestRouter(config) {
  const router = express.Router();

  // POST /api/guest/session — create a unique anonymous Supabase guest session
  router.post('/session', async (_req, res) => {
    if (!config.supabase?.configured) {
      return res.status(503).json({
        status: 'error',
        code: 'SUPABASE_NOT_CONFIGURED',
        message: 'Database is not configured on the backend.',
      });
    }

    const anonKey = getServerApiKey('supabase_anon');
    if (!anonKey) {
      return res.status(503).json({
        status: 'error',
        code: 'SUPABASE_NOT_CONFIGURED',
        message: 'Database credentials are missing on the backend.',
      });
    }

    try {
      const resp = await fetch(`${config.supabase.url}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          apikey: anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.access_token || !data?.user?.id) {
        const msg =
          resp.status === 422
            ? 'Anonymous guest sign-in is disabled in Supabase Auth settings.'
            : 'Could not initialize a guest database session.';
        return res.status(resp.status >= 400 && resp.status < 500 ? 503 : 502).json({
          status: 'error',
          code: 'GUEST_AUTH_FAILED',
          message: msg,
        });
      }

      return res.status(201).json({
        status: 'ok',
        session: {
          access_token: data.access_token,
          refresh_token: data.refresh_token || '',
          expires_at: data.expires_at || null,
          expires_in: data.expires_in || 3600,
          user: {
            id: data.user.id,
            is_anonymous: Boolean(data.user.is_anonymous),
          },
        },
      });
    } catch {
      return res.status(502).json({
        status: 'error',
        code: 'SUPABASE_UNREACHABLE',
        message: 'Could not reach Supabase to create a guest session.',
      });
    }
  });

  // POST /api/guest/refresh — refresh an expiring guest session
  router.post('/refresh', async (req, res) => {
    if (!config.supabase?.configured) {
      return res.status(503).json({
        status: 'error',
        code: 'SUPABASE_NOT_CONFIGURED',
        message: 'Database is not configured on the backend.',
      });
    }

    const refreshToken = String(req.body?.refreshToken || '').trim();
    if (!refreshToken) {
      return res.status(400).json({
        status: 'error',
        code: 'MISSING_REFRESH_TOKEN',
        message: 'A refresh token is required.',
      });
    }

    const anonKey = getServerApiKey('supabase_anon');
    try {
      const resp = await fetch(
        `${config.supabase.url}/auth/v1/token?grant_type=refresh_token`,
        {
          method: 'POST',
          headers: {
            apikey: anonKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refresh_token: refreshToken }),
        }
      );

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.access_token || !data?.user?.id) {
        return res.status(401).json({
          status: 'error',
          code: 'REFRESH_FAILED',
          message: 'Guest session expired and could not be refreshed.',
        });
      }

      return res.status(200).json({
        status: 'ok',
        session: {
          access_token: data.access_token,
          refresh_token: data.refresh_token || refreshToken,
          expires_at: data.expires_at || null,
          expires_in: data.expires_in || 3600,
          user: {
            id: data.user.id,
            is_anonymous: Boolean(data.user.is_anonymous),
          },
        },
      });
    } catch {
      return res.status(502).json({
        status: 'error',
        code: 'SUPABASE_UNREACHABLE',
        message: 'Could not reach Supabase to refresh the guest session.',
      });
    }
  });

  return router;
}
