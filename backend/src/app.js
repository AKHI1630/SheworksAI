import express from 'express';
import cors from 'cors';
import { createRateLimiter } from './middleware/rateLimit.js';
import { createVoiceRouter } from './routes/voiceRoutes.js';
import { createAssistantRouter } from './routes/assistantRoutes.js';
import { createSchemeRouter } from './routes/schemeRoutes.js';
import { createMemoryRouter } from './routes/memoryRoutes.js';
import { createGuestRouter } from './routes/guestRoutes.js';
import { createAuthRouter } from './routes/authRoutes.js';

export function createApp(config) {
  const app = express();

  app.disable('x-powered-by');

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (config.allowedOrigins.includes(origin)) return callback(null, true);

        const err = new Error('Origin not allowed by CORS policy.');
        err.status = 403;
        err.code = 'CORS_ORIGIN_DENIED';
        return callback(err);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: false,
      maxAge: 600,
    })
  );

  app.use(express.json({ limit: config.jsonLimit }));
  app.use(express.urlencoded({ extended: false, limit: config.jsonLimit }));

  // Health endpoint (never exposes secrets)
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'sheworks-ai-backend',
      environment: config.nodeEnv,
      timestamp: new Date().toISOString(),
      integrations: {
        sarvam: config.providerKeysPresent.sarvam ? 'configured' : 'not_configured',
        gemini: config.providerKeysPresent.gemini ? 'configured' : 'not_configured',
        supabase: config.providerKeysPresent.supabase ? 'configured' : 'not_configured',
      },
      models: {
        stt: config.sarvam.sttModel,
        tts: config.sarvam.ttsModel,
        gemini: config.gemini.model,
      },
    });
  });

  // Rate-limited API routes for free-tier protection
  const apiRateLimit = createRateLimiter({
    maxPerMinute: config.limits.rateLimitPerMinute,
    keyPrefix: 'ai',
  });
  app.use('/api/voice', apiRateLimit, createVoiceRouter(config));
  app.use('/api/assistant', apiRateLimit, createAssistantRouter(config));
  app.use('/api/schemes', apiRateLimit, createSchemeRouter());
  app.use('/api/guest', apiRateLimit, createGuestRouter(config));
  app.use('/api/auth', apiRateLimit, createAuthRouter(config));
  app.use('/api/memory', apiRateLimit, createMemoryRouter(config));

  // 404 fallback
  app.use((_req, res) => {
    res.status(404).json({
      status: 'error',
      code: 'NOT_FOUND',
      message: 'Endpoint not found.',
    });
  });

  // Centralized safe error handler
  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({
        status: 'error',
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request body exceeds the configured size limit.',
      });
    }

    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({
        status: 'error',
        code: 'INVALID_JSON',
        message: 'Malformed JSON request body.',
      });
    }

    const status = Number.isInteger(err?.status) ? err.status : 500;
    const code = err?.code || (status === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');
    const message =
      status >= 500
        ? 'An unexpected server error occurred.'
        : err?.message || 'Request could not be processed.';

    if (status >= 500) {
      console.error(`[backend-error] ${code} (HTTP ${status}): ${err?.name || 'Error'}`);
    }

    return res.status(status).json({ status: 'error', code, message });
  });

  return app;
}
