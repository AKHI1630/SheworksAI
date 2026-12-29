import { loadConfig } from './config/env.js';
import { createApp } from './app.js';

let config;
try {
  config = loadConfig();
} catch (err) {
  console.error(`[startup-config-error] ${err.message}`);
  process.exit(1);
}

const app = createApp(config);

const server = app.listen(config.port, () => {
  console.log(
    `SheWorks AI backend listening on http://localhost:${config.port} (${config.nodeEnv})`
  );
  console.log(`CORS allowed origin(s): ${config.allowedOrigins.join(', ')}`);
  console.log(
    `Provider status: SARVAM=${config.providerKeysPresent.sarvam}, GEMINI=${config.providerKeysPresent.gemini}, SUPABASE=${config.providerKeysPresent.supabase}`
  );
});

function shutdown(signal) {
  console.log(`Received ${signal}; shutting down gracefully...`);
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
