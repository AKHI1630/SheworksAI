import express from 'express';
import cors from 'cors';

export function createApp(config) {
  const app = express();

  // Basic hardening: remove framework fingerprint header
  app.disable('x-powered-by');

  // Restrict CORS strictly to configured frontend origin(s)
  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser clients (curl, server health probes) with no Origin header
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

  // Request body size limits
  app.use(express.json({ limit: config.jsonLimit }));
  app.use(express.urlencoded({ extended: false, limit: config.jsonLimit }));

  // Minimal health check (never returns API keys or sensitive environment details)
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'sheworks-ai-backend',
      environment: config.nodeEnv,
      timestamp: new Date().toISOString(),
      integrations: {
        sarvam: 'not_connected',
        gemini: 'not_connected',
      },
    });
  });

  // 404 handler for unknown routes
  app.use((_req, res) => {
    res.status(404).json({
      status: 'error',
      code: 'NOT_FOUND',
      message: 'Endpoint not found.',
    });
  });

  // Centralized error handler (never leaks secrets or stack traces in responses)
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

    // Log safe error metadata only (no request body, headers, or env secrets)
    if (status >= 500) {
      console.error(`[backend-error] ${code} (HTTP ${status}): ${err?.name || 'Error'}`);
    }

    return res.status(status).json({ status: 'error', code, message });
  });

  return app;
}
