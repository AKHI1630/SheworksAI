import { getServerApiKey } from '../config/env.js';

/**
 * Official Sarvam AI Bulbul v4 Flash supported BCP-47 language codes (11 languages).
 * Source: https://docs.sarvam.ai/api-reference-docs/text-to-speech/convert
 */
export const SUPPORTED_TTS_LANGUAGES = Object.freeze([
  'en-IN',
  'hi-IN',
  'bn-IN',
  'ta-IN',
  'te-IN',
  'kn-IN',
  'ml-IN',
  'mr-IN',
  'gu-IN',
  'pa-IN',
  'od-IN',
]);

const SUPPORTED_TTS_SET = new Set(SUPPORTED_TTS_LANGUAGES);

export const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/ogg',
  'audio/wav',
  'audio/wave',
  'audio/x-wav',
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/aac',
  'audio/flac',
  'audio/m4a',
  'audio/x-m4a',
]);

const LANGUAGE_NAME_TO_BCP47 = {
  english: 'en-IN',
  en: 'en-IN',
  telugu: 'te-IN',
  te: 'te-IN',
  tenglish: 'te-IN',
  'te-en-mix': 'te-IN',
  hindi: 'hi-IN',
  hi: 'hi-IN',
  hinglish: 'hi-IN',
  tamil: 'ta-IN',
  ta: 'ta-IN',
  kannada: 'kn-IN',
  kn: 'kn-IN',
  malayalam: 'ml-IN',
  ml: 'ml-IN',
  marathi: 'mr-IN',
  mr: 'mr-IN',
  bengali: 'bn-IN',
  bn: 'bn-IN',
  gujarati: 'gu-IN',
  gu: 'gu-IN',
  punjabi: 'pa-IN',
  pa: 'pa-IN',
  odia: 'od-IN',
  oriya: 'od-IN',
  or: 'od-IN',
  'or-in': 'od-IN',
};

/** Normalize language names/ISO aliases to official Sarvam BCP-47 codes without guessing unsupported ones. */
export function normalizeTtsLanguageCode(rawCode) {
  const code = String(rawCode || '').trim();
  if (!code || code === 'unknown') return null;
  if (SUPPORTED_TTS_SET.has(code)) return code;
  const lower = code.toLowerCase();
  if (LANGUAGE_NAME_TO_BCP47[lower]) return LANGUAGE_NAME_TO_BCP47[lower];
  return code;
}

export function isTtsLanguageSupported(rawCode) {
  const normalized = normalizeTtsLanguageCode(rawCode);
  return Boolean(normalized && SUPPORTED_TTS_SET.has(normalized));
}

function mapSarvamError(status) {
  if (status === 429) {
    return {
      status: 429,
      code: 'PROVIDER_QUOTA_EXHAUSTED',
      message: 'Sarvam AI free-tier limit or rate limit reached. You can continue using text input.',
    };
  }
  if (status === 402) {
    return {
      status: 402,
      code: 'INSUFFICIENT_CREDITS',
      message: 'Sarvam AI credits appear exhausted. Please continue using text input.',
    };
  }
  if (status === 401 || status === 403) {
    return {
      status: 502,
      code: 'SARVAM_AUTH_FAILED',
      message: 'Sarvam AI rejected the server API credentials. Check backend/.env configuration.',
    };
  }
  if (status === 400) {
    return {
      status: 400,
      code: 'SARVAM_BAD_REQUEST',
      message: 'Sarvam AI could not process the provided audio or text request.',
    };
  }
  return {
    status: 502,
    code: 'SARVAM_UNAVAILABLE',
    message: 'Sarvam AI is temporarily unavailable. Please retry or use text input.',
  };
}

/**
 * Transcribe audio using Sarvam Saaras v4 REST API with automatic language detection.
 * Defaults language_code to "unknown" so Sarvam detects the spoken language automatically.
 */
export async function transcribeWithSarvam({
  buffer,
  mimeType,
  filename = 'recording.webm',
  languageCode = 'unknown',
  config,
  fetchImpl = fetch,
}) {
  const apiKey = getServerApiKey('sarvam');
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      code: 'SARVAM_NOT_CONFIGURED',
      message: 'Sarvam AI API key is not configured on the backend. Add SARVAM_API_KEY to backend/.env.',
    };
  }

  const cleanMime = String(mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
  if (!ALLOWED_AUDIO_MIME_TYPES.has(cleanMime)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_AUDIO_TYPE',
      message: `Unsupported audio format (${cleanMime}).`,
    };
  }

  if (!buffer || buffer.length < 200) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_AUDIO',
      message: 'Recording is empty or too short. Please speak clearly and try again.',
    };
  }

  const formData = new FormData();
  const blob = new Blob([buffer], { type: cleanMime });
  formData.append('file', blob, filename);
  formData.append('model', config.sarvam.sttModel);
  formData.append('mode', 'transcribe');
  // Automatic detection unless caller explicitly provided a non-empty manual override
  const effectiveLang =
    languageCode && languageCode !== 'unknown' && languageCode !== 'auto'
      ? languageCode
      : 'unknown';
  formData.append('language_code', effectiveLang);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.limits.requestTimeoutMs);

  try {
    const resp = await fetchImpl('https://api.sarvam.ai/speech-to-text', {
      method: 'POST',
      headers: { 'api-subscription-key': apiKey },
      body: formData,
      signal: controller.signal,
    });

    if (!resp.ok) {
      const mapped = mapSarvamError(resp.status);
      return { ok: false, ...mapped };
    }

    const data = await resp.json();
    const transcript = String(data?.transcript || '').trim();
    if (!transcript) {
      return {
        ok: false,
        status: 422,
        code: 'NO_SPEECH_DETECTED',
        message: 'No clear speech was detected. Please speak closer to the microphone or type below.',
      };
    }

    return {
      ok: true,
      requestId: data?.request_id || null,
      transcript,
      detectedLanguage: data?.language_code || (effectiveLang !== 'unknown' ? effectiveLang : null),
      languageProbability:
        typeof data?.language_probability === 'number' ? data.language_probability : null,
      model: config.sarvam.sttModel,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        status: 504,
        code: 'SARVAM_TIMEOUT',
        message: 'Speech transcription timed out. Please try a shorter recording or type instead.',
      };
    }
    return {
      ok: false,
      status: 502,
      code: 'SARVAM_NETWORK_ERROR',
      message: 'Could not reach Sarvam AI speech-to-text service.',
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Synthesize speech using Sarvam Bulbul v4 Flash REST API.
 * Strictly validates supported language codes and NEVER silently switches to Telugu.
 */
export async function synthesizeWithSarvam({
  text,
  languageCode,
  config,
  fetchImpl = fetch,
}) {
  const apiKey = getServerApiKey('sarvam');
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      code: 'SARVAM_NOT_CONFIGURED',
      message: 'Sarvam AI API key is not configured on the backend.',
    };
  }

  const cleanText = String(text || '').trim();
  if (!cleanText) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_TEXT',
      message: 'Text is required for speech synthesis.',
    };
  }

  const normalizedLang = normalizeTtsLanguageCode(languageCode);
  if (!normalizedLang || !SUPPORTED_TTS_SET.has(normalizedLang)) {
    return {
      ok: false,
      status: 422,
      code: 'TTS_LANGUAGE_UNSUPPORTED',
      message: `Text-to-speech is not supported or verified for language "${languageCode || 'unknown'}". Showing text response instead.`,
      supportedLanguages: SUPPORTED_TTS_LANGUAGES,
    };
  }

  // Protect free-tier credits by bounding spoken text length
  const clippedText = cleanText.slice(0, config.limits.maxTtsChars);
  const wasTruncated = cleanText.length > clippedText.length;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.limits.requestTimeoutMs);

  try {
    const resp = await fetchImpl('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: clippedText,
        language_code: normalizedLang,
        model: config.sarvam.ttsModel,
        speaker: config.sarvam.ttsSpeaker,
        pace: 1.0,
        speech_sample_rate: 22050,
      }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      const mapped = mapSarvamError(resp.status);
      return { ok: false, ...mapped };
    }

    const data = await resp.json();
    const audioBase64 = Array.isArray(data?.audios) ? data.audios[0] : '';
    if (!audioBase64) {
      return {
        ok: false,
        status: 502,
        code: 'EMPTY_TTS_AUDIO',
        message: 'Sarvam TTS returned empty audio. Showing text response instead.',
      };
    }

    return {
      ok: true,
      audioBase64,
      mimeType: 'audio/wav',
      languageCode: normalizedLang,
      model: config.sarvam.ttsModel,
      speaker: config.sarvam.ttsSpeaker,
      truncated: wasTruncated,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        status: 504,
        code: 'SARVAM_TIMEOUT',
        message: 'Speech generation timed out. Showing text response instead.',
      };
    }
    return {
      ok: false,
      status: 502,
      code: 'SARVAM_NETWORK_ERROR',
      message: 'Could not reach Sarvam AI text-to-speech service.',
    };
  } finally {
    clearTimeout(timer);
  }
}
