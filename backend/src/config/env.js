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
      // Validate origin syntax without logging secrets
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

  // Store ONLY boolean readiness flags in exported config — never export raw API key strings!
  const sarvamKeyPresent = isRealSecretConfigured(process.env.SARVAM_API_KEY);
  const geminiKeyPresent = isRealSecretConfigured(process.env.GEMINI_API_KEY);

  return Object.freeze({
    nodeEnv,
    isProduction: nodeEnv === 'production',
    port,
    allowedOrigins,
    jsonLimit,
    providerKeysPresent: Object.freeze({
      sarvam: sarvamKeyPresent,
      gemini: geminiKeyPresent,
    }),
  });
}
