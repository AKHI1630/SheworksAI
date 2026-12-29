/**
 * Frontend client for SheWorks AI Express backend.
 * Supports caller-provided AbortSignal to cancel stale in-flight requests
 * immediately when the user interrupts or changes topic.
 *
 * ZERO API keys live in frontend code or VITE_* variables.
 */

const BACKEND_BASE = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000').replace(
  /\/$/,
  ''
);

const DEFAULT_TIMEOUT_MS = 25_000;

async function requestWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const externalSignal = options.signal;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      const err = new Error('Request aborted.');
      err.name = 'AbortError';
      throw err;
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
  try {
    const resp = await fetch(url, { ...options, signal: controller.signal });
    const data = await resp.json().catch(() => ({}));
    return { resp, data };
  } finally {
    clearTimeout(timer);
    if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
  }
}

export async function getVoiceCapabilities() {
  try {
    const { resp, data } = await requestWithTimeout(`${BACKEND_BASE}/api/voice/capabilities`);
    if (!resp.ok || data?.status !== 'ok') {
      return { ok: false, reachable: true, ...data };
    }
    return { ok: true, reachable: true, ...data };
  } catch {
    return { ok: false, reachable: false, code: 'BACKEND_UNREACHABLE' };
  }
}

export async function transcribeSpeech({ blob, durationSeconds, languageOverride = null, signal }) {
  const ext = (blob.type || 'audio/webm').split('/')[1]?.replace('mpeg', 'mp3') || 'webm';
  const formData = new FormData();
  formData.append('audio', blob, `utterance.${ext}`);
  formData.append('durationSeconds', String(durationSeconds));
  formData.append('languageCode', languageOverride || 'unknown');

  try {
    const { resp, data } = await requestWithTimeout(`${BACKEND_BASE}/api/voice/transcribe`, {
      method: 'POST',
      body: formData,
      signal,
    });

    if (!resp.ok || data?.status !== 'ok') {
      return {
        ok: false,
        code: data?.code || 'TRANSCRIBE_FAILED',
        message: data?.message || 'Speech recognition failed. Please retry or type below.',
      };
    }

    return {
      ok: true,
      transcript: data.transcript,
      detectedLanguage: data.detectedLanguage,
      languageProbability: data.languageProbability,
      model: data.model,
      ttsSupported: Boolean(data.ttsSupported),
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, aborted: true, code: 'ABORTED', message: 'Request cancelled.' };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Could not reach the SheWorks backend server on port 5000.',
    };
  }
}

export async function sendAssistantMessage({
  message,
  detectedLanguage = null,
  languageProbability = null,
  manualOverride = null,
  history = [],
  context = {},
  accessToken = '',
  signal,
}) {
  const headers = { 'Content-Type': 'application/json' };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  try {
    const { resp, data } = await requestWithTimeout(`${BACKEND_BASE}/api/assistant/chat`, {
      method: 'POST',
      headers,
      signal,
      body: JSON.stringify({
        message,
        detectedLanguage,
        languageProbability,
        manualOverride,
        history,
        context,
      }),
    });

    if (!resp.ok || data?.status !== 'ok') {
      return {
        ok: false,
        code: data?.code || 'CHAT_FAILED',
        message: data?.message || 'Could not get a response from the assistant.',
      };
    }

    return { ok: true, ...data };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, aborted: true, code: 'ABORTED', message: 'Request cancelled.' };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Could not reach the SheWorks backend server on port 5000.',
    };
  }
}

export async function synthesizeReplyAudio({ text, languageCode, signal }) {
  try {
    const { resp, data } = await requestWithTimeout(`${BACKEND_BASE}/api/voice/speak`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({ text, languageCode }),
    });

    if (!resp.ok || data?.status !== 'ok' || !data?.audioBase64) {
      return {
        ok: false,
        code: data?.code || 'TTS_FAILED',
        message: data?.message || 'Voice playback is unavailable. Showing text response.',
      };
    }

    return {
      ok: true,
      audioBase64: data.audioBase64,
      mimeType: data.mimeType || 'audio/wav',
      languageCode: data.languageCode,
      model: data.model,
      speaker: data.speaker,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, aborted: true, code: 'ABORTED', message: 'Audio cancelled.' };
    }
    return {
      ok: false,
      code: 'TTS_NETWORK_ERROR',
      message: 'Could not fetch audio playback. Text response is shown above.',
    };
  }
}

export async function fetchSchemeDetails(schemeId) {
  try {
    const { resp, data } = await requestWithTimeout(
      `${BACKEND_BASE}/api/schemes/${encodeURIComponent(schemeId)}`
    );
    if (!resp.ok || data?.status !== 'ok') {
      return { ok: false, message: data?.message || 'Could not load scheme details.' };
    }
    return { ok: true, scheme: data.scheme };
  } catch {
    return { ok: false, message: 'Could not reach the backend server.' };
  }
}

export async function evaluateSchemeEligibilityApi(schemeId, answers = {}) {
  try {
    const { resp, data } = await requestWithTimeout(
      `${BACKEND_BASE}/api/schemes/${encodeURIComponent(schemeId)}/eligibility`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      }
    );
    if (!resp.ok || data?.status !== 'ok') {
      return { ok: false, message: data?.message || 'Could not evaluate eligibility.' };
    }
    return { ok: true, evaluation: data.evaluation };
  } catch {
    return { ok: false, message: 'Could not reach the backend server.' };
  }
}

export async function fetchSchemeDocuments(schemeId) {
  try {
    const { resp, data } = await requestWithTimeout(
      `${BACKEND_BASE}/api/schemes/${encodeURIComponent(schemeId)}/documents`
    );
    if (!resp.ok || data?.status !== 'ok') {
      return { ok: false, message: data?.message || 'Could not load required documents.' };
    }
    return { ok: true, ...data };
  } catch {
    return { ok: false, message: 'Could not reach the backend server.' };
  }
}

export async function fetchSchemeSteps(schemeId) {
  try {
    const { resp, data } = await requestWithTimeout(
      `${BACKEND_BASE}/api/schemes/${encodeURIComponent(schemeId)}/steps`
    );
    if (!resp.ok || data?.status !== 'ok') {
      return { ok: false, message: data?.message || 'Could not load application steps.' };
    }
    return { ok: true, ...data };
  } catch {
    return { ok: false, message: 'Could not reach the backend server.' };
  }
}
