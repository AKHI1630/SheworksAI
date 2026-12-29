/**
 * Authenticated API client for persistent Business Growth Memory (/api/memory/*).
 * Always sends the verified Supabase session JWT via Authorization header.
 * Never embeds database keys or user IDs for ownership proof.
 */

const BACKEND_BASE = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000').replace(
  /\/$/,
  ''
);

async function authedFetch(path, accessToken, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  try {
    const resp = await fetch(`${BACKEND_BASE}${path}`, {
      ...options,
      headers,
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || data?.status === 'error') {
      return {
        ok: false,
        status: resp.status,
        code: data?.code || 'REQUEST_FAILED',
        message: data?.message || 'Memory request failed.',
      };
    }
    return { ok: true, ...data };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Could not reach the backend server.',
    };
  }
}

export const getMemoryContext = (token) => authedFetch('/api/memory/context', token);
export const getMemoryProfile = (token) => authedFetch('/api/memory/profile', token);
export const saveMemoryProfile = (token, payload) =>
  authedFetch('/api/memory/profile', token, { method: 'PUT', body: JSON.stringify(payload) });

export const getMemoryBusinesses = (token) => authedFetch('/api/memory/businesses', token);
export const createMemoryBusiness = (token, payload) =>
  authedFetch('/api/memory/businesses', token, { method: 'POST', body: JSON.stringify(payload) });

export const getMemoryDailySummaries = (token, businessId) =>
  authedFetch(
    businessId
      ? `/api/memory/daily-summaries?businessId=${encodeURIComponent(businessId)}`
      : '/api/memory/daily-summaries',
    token
  );

export const saveMemoryDailySummary = (token, payload) =>
  authedFetch('/api/memory/daily-summaries', token, {
    method: 'POST',
    body: JSON.stringify({ ...payload, confirmed: true }),
  });

export const updateMemoryDailySummary = (token, id, payload) =>
  authedFetch(`/api/memory/daily-summaries/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify({ ...payload, confirmed: true }),
  });

export const saveSchemeProgressApi = (token, schemeId, payload) =>
  authedFetch(`/api/memory/schemes/${encodeURIComponent(schemeId)}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const saveDocumentProgressApi = (token, payload) =>
  authedFetch('/api/memory/documents', token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const getGrowthActionsApi = (token) => authedFetch('/api/memory/growth-actions', token);
export const createGrowthActionApi = (token, payload) =>
  authedFetch('/api/memory/growth-actions', token, {
    method: 'POST',
    body: JSON.stringify({ ...payload, userConfirmed: true }),
  });
export const updateGrowthActionApi = (token, id, payload) =>
  authedFetch(`/api/memory/growth-actions/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const importGuestSummariesApi = (token, summaries) =>
  authedFetch('/api/memory/import-guest', token, {
    method: 'POST',
    body: JSON.stringify({ confirmed: true, summaries }),
  });

export const exportAccountDataApi = (token) => authedFetch('/api/memory/export', token);
export const deleteAccountDataApi = (token) =>
  authedFetch('/api/memory/account-data', token, {
    method: 'DELETE',
    body: JSON.stringify({ confirmDelete: true }),
  });
