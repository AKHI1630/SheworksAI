import { createClient } from '@supabase/supabase-js';
import { getServerApiKey } from '../config/env.js';

/**
 * Create a per-request Supabase client bound to the caller's verified Bearer JWT.
 * PostgreSQL Row Level Security (auth.uid() = user_id) enforces data isolation on
 * EVERY query without needing a privileged service-role key on user routes.
 */
export function createUserScopedSupabaseClient(supabaseUrl, anonKey, accessToken) {
  return createClient(supabaseUrl, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

/**
 * Strict authentication middleware for /api/memory/* routes.
 * - Never trusts user_id passed in request body or query params.
 * - Returns honest 503 if Supabase is not configured.
 * - Returns 401 if token is missing or invalid.
 */
export function createRequireAuth(config, { clientFactory = createUserScopedSupabaseClient } = {}) {
  return async function requireAuth(req, res, next) {
    if (!config.supabase?.configured) {
      return res.status(503).json({
        status: 'error',
        code: 'SUPABASE_NOT_CONFIGURED',
        message:
          'Persistent memory backend (Supabase) is not configured yet. Add SUPABASE_URL and SUPABASE_ANON_KEY to backend/.env.',
      });
    }

    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        status: 'error',
        code: 'UNAUTHORIZED',
        message: 'Authentication required. Please sign in to access saved business memory.',
      });
    }

    const anonKey = getServerApiKey('supabase_anon');
    const supabase = clientFactory(config.supabase.url, anonKey, token);

    try {
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data?.user?.id) {
        return res.status(401).json({
          status: 'error',
          code: 'INVALID_SESSION',
          message: 'Your session is invalid or expired. Please sign in again.',
        });
      }

      req.authUser = { id: data.user.id, email: data.user.email || null };
      req.supabase = supabase;
      return next();
    } catch {
      return res.status(503).json({
        status: 'error',
        code: 'AUTH_VERIFICATION_FAILED',
        message: 'Could not verify your session right now. Please try again.',
      });
    }
  };
}

/**
 * Optional authentication middleware for /api/assistant/chat so guest users
 * keep working seamlessly while signed-in users get persistent memory.
 */
export function createOptionalAuth(config, { clientFactory = createUserScopedSupabaseClient } = {}) {
  return async function optionalAuth(req, _res, next) {
    req.authUser = null;
    req.supabase = null;

    if (!config.supabase?.configured) return next();
    const token = extractBearerToken(req);
    if (!token) return next();

    const anonKey = getServerApiKey('supabase_anon');
    const supabase = clientFactory(config.supabase.url, anonKey, token);

    try {
      const { data, error } = await supabase.auth.getUser(token);
      if (!error && data?.user?.id) {
        req.authUser = { id: data.user.id, email: data.user.email || null };
        req.supabase = supabase;
      }
    } catch {
      // Guest fallback safely if token check times out
    }
    return next();
  };
}
