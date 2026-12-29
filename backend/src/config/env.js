import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Always load backend/.env relative to the backend package (independent of cwd)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const PLACEHOLDER_PATTERNS = [
  /^your_.*_here$/i,
  /^replace_me$/i,
  /^changeme$/i,
  /^placeholder$/i,
];

function isRealSecretConfigured(rawValue) {
  const value = String(rawValue || '').trim();
  if (!value) return false;
  return !PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(value));
}

function parsePort(rawPort) {
  const port = Number(rawPort ?? 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value "${rawPort}". Expected an integer between 1 and 65535.`);
  }
  return port;
}

function parsePositiveInt(rawValue, fallback, label) {
  if (rawValue === undefined || rawValue === '') return fallback;
  const num = Number(rawValue);
  if (!Number.isInteger(num) || num < 1) {
    throw new Error(`Invalid ${label} value "${rawValue}". Expected a positive integer.`);
  }
  return num;
}

function parseOrigins(rawOrigin) {
  const fallback = 'http://localhost:5173';
  const list = String(rawOrigin || fallback)
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (list.length === 0) {
    throw new Error('FRONTEND_ORIGIN must include at least one valid origin.');
  }

  for (const origin of list) {
    if (origin === '*') {
      throw new Error('Wildcard "*" is not allowed for FRONTEND_ORIGIN. Specify explicit origin(s).');
    }
    try {
      new URL(origin);
    } catch {
      throw new Error(`Invalid FRONTEND_ORIGIN URL: "${origin}".`);
    }
  }

  return list;
}

function parseJsonLimit(rawLimit) {
  const value = String(rawLimit || '1mb').trim();
  if (!/^\d+(b|kb|mb)$/i.test(value)) {
    throw new Error(`Invalid JSON_LIMIT value "${value}". Example values: 256kb, 1mb, 5mb.`);
  }
  return value;
}

export function loadConfig() {
  const nodeEnv = String(process.env.NODE_ENV || 'development').trim();
  const port = parsePort(process.env.PORT);
  const allowedOrigins = parseOrigins(process.env.FRONTEND_ORIGIN);
  const jsonLimit = parseJsonLimit(process.env.JSON_LIMIT);

  const sarvamKeyPresent = isRealSecretConfigured(process.env.SARVAM_API_KEY);
  const geminiKeyPresent = isRealSecretConfigured(process.env.GEMINI_API_KEY);
  const supabaseUrl = String(process.env.SUPABASE_URL || '').trim();
  const supabaseAnonKey = String(process.env.SUPABASE_ANON_KEY || '').trim();
  const supabaseConfigured =
    isRealSecretConfigured(supabaseUrl) &&
    /^https:\/\//i.test(supabaseUrl) &&
    !/your-project-ref/i.test(supabaseUrl) &&
    isRealSecretConfigured(supabaseAnonKey);

  // Never include raw API key values in exported config (only safe metadata & booleans)
  return Object.freeze({
    nodeEnv,
    isProduction: nodeEnv === 'production',
    port,
    allowedOrigins,
    jsonLimit,
    sarvam: Object.freeze({
      sttModel: String(process.env.SARVAM_STT_MODEL || 'saaras:v4').trim(),
      ttsModel: String(process.env.SARVAM_TTS_MODEL || 'bulbul:v4-flash').trim(),
      ttsSpeaker: String(process.env.SARVAM_TTS_SPEAKER || 'shubh_enhi_ads').trim(),
    }),
    gemini: Object.freeze({
      model: String(process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim(),
    }),
    supabase: Object.freeze({
      configured: supabaseConfigured,
      url: supabaseConfigured ? supabaseUrl.replace(/\/$/, '') : '',
    }),
    limits: Object.freeze({
      maxAudioBytes: parsePositiveInt(process.env.VOICE_MAX_AUDIO_BYTES, 5 * 1024 * 1024, 'VOICE_MAX_AUDIO_BYTES'),
      maxDurationSeconds: parsePositiveInt(process.env.VOICE_MAX_DURATION_SECONDS, 30, 'VOICE_MAX_DURATION_SECONDS'),
      maxTtsChars: parsePositiveInt(process.env.VOICE_MAX_TTS_CHARS, 500, 'VOICE_MAX_TTS_CHARS'),
      rateLimitPerMinute: parsePositiveInt(process.env.VOICE_RATE_LIMIT_PER_MINUTE, 12, 'VOICE_RATE_LIMIT_PER_MINUTE'),
      requestTimeoutMs: parsePositiveInt(process.env.VOICE_REQUEST_TIMEOUT_MS, 20000, 'VOICE_REQUEST_TIMEOUT_MS'),
    }),
    providerKeysPresent: Object.freeze({
      sarvam: sarvamKeyPresent,
      gemini: geminiKeyPresent,
      supabase: supabaseConfigured,
    }),
  });
}

/** Internal server-only accessor for provider credentials. Never serialize or log return values. */
export function getServerApiKey(provider) {
  const raw =
    provider === 'sarvam'
      ? process.env.SARVAM_API_KEY
      : provider === 'gemini'
      ? process.env.GEMINI_API_KEY
      : provider === 'supabase_anon'
      ? process.env.SUPABASE_ANON_KEY
      : '';
  return isRealSecretConfigured(raw) ? String(raw).trim() : '';
}
