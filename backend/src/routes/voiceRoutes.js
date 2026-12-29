import express from 'express';
import multer from 'multer';
import {
  ALLOWED_AUDIO_MIME_TYPES,
  SUPPORTED_TTS_LANGUAGES,
  isTtsLanguageSupported,
  synthesizeWithSarvam,
  transcribeWithSarvam,
} from '../services/sarvamService.js';

export function createVoiceRouter(config) {
  const router = express.Router();

  // Memory storage ONLY — raw voice recordings are never persisted to disk
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: config.limits.maxAudioBytes,
      files: 1,
    },
    fileFilter(_req, file, cb) {
      const cleanMime = String(file.mimetype || '').split(';')[0].trim().toLowerCase();
      if (!ALLOWED_AUDIO_MIME_TYPES.has(cleanMime)) {
        const err = new Error(`Unsupported audio type: ${cleanMime}`);
        err.status = 400;
        err.code = 'INVALID_AUDIO_TYPE';
        return cb(err, false);
      }
      return cb(null, true);
    },
  });

  // Safe capabilities metadata (zero secrets)
  router.get('/capabilities', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      sarvamConfigured: config.providerKeysPresent.sarvam,
      geminiConfigured: config.providerKeysPresent.gemini,
      sttModel: config.sarvam.sttModel,
      ttsModel: config.sarvam.ttsModel,
      ttsSpeaker: config.sarvam.ttsSpeaker,
      geminiModel: config.gemini.model,
      maxDurationSeconds: config.limits.maxDurationSeconds,
      maxAudioBytes: config.limits.maxAudioBytes,
      maxTtsChars: config.limits.maxTtsChars,
      supportedTtsLanguages: SUPPORTED_TTS_LANGUAGES,
    });
  });

  // POST /api/voice/transcribe — Multipart audio upload -> Sarvam Saaras v4
  router.post(
    '/transcribe',
    (req, res, next) => {
      upload.single('audio')(req, res, (err) => {
        if (err) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({
              status: 'error',
              code: 'AUDIO_TOO_LARGE',
              message: `Recording exceeds the ${Math.round(
                config.limits.maxAudioBytes / (1024 * 1024)
              )} MB size limit.`,
            });
          }
          return res.status(err.status || 400).json({
            status: 'error',
            code: err.code || 'INVALID_UPLOAD',
            message: err.message || 'Invalid audio upload.',
          });
        }
        return next();
      });
    },
    async (req, res) => {
      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          code: 'MISSING_AUDIO',
          message: 'Please attach an audio recording using form field "audio".',
        });
      }

      // Enforce documented Saaras REST API 30-second duration limit
      const durationSec = Number(req.body?.durationSeconds);
      if (Number.isFinite(durationSec) && durationSec > config.limits.maxDurationSeconds) {
        return res.status(400).json({
          status: 'error',
          code: 'AUDIO_TOO_LONG',
          message: `Recordings must be ${config.limits.maxDurationSeconds} seconds or shorter for real-time transcription.`,
        });
      }

      if (!config.providerKeysPresent?.sarvam) {
        return res.status(503).json({
          status: 'error',
          code: 'SARVAM_NOT_CONFIGURED',
          message: 'Speech recognition is not configured on this server.',
        });
      }

      // Default to "unknown" for automatic language detection — NEVER force Telugu
      const requestedLang = String(req.body?.languageCode || 'unknown').trim();

      const result = await transcribeWithSarvam({
        buffer: req.file.buffer,
        mimeType: req.file.mimetype,
        filename: req.file.originalname || 'recording.webm',
        languageCode: requestedLang === 'auto' ? 'unknown' : requestedLang,
        config,
      });

      if (!result.ok) {
        return res.status(result.status || 502).json({
          status: 'error',
          code: result.code,
          message: result.message,
        });
      }

      return res.status(200).json({
        status: 'ok',
        requestId: result.requestId,
        transcript: result.transcript,
        detectedLanguage: result.detectedLanguage,
        languageProbability: result.languageProbability,
        model: result.model,
        ttsSupported: isTtsLanguageSupported(result.detectedLanguage),
      });
    }
  );

  // POST /api/voice/speak — Sarvam Bulbul v4 Flash TTS
  router.post('/speak', async (req, res) => {
    const { text, languageCode } = req.body || {};

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        status: 'error',
        code: 'EMPTY_TEXT',
        message: 'Text is required for speech generation.',
      });
    }

    if (text.length > 2000) {
      return res.status(400).json({
        status: 'error',
        code: 'TEXT_TOO_LONG',
        message: 'Text payload is too long for voice synthesis.',
      });
    }

    if (!config.providerKeysPresent?.sarvam) {
      return res.status(503).json({
        status: 'error',
        code: 'SARVAM_NOT_CONFIGURED',
        message: 'Text-to-speech is not configured on this server.',
      });
    }

    const result = await synthesizeWithSarvam({
      text,
      languageCode,
      config,
    });

    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code,
        message: result.message,
        supportedLanguages: result.supportedLanguages,
      });
    }

    return res.status(200).json({
      status: 'ok',
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      languageCode: result.languageCode,
      model: result.model,
      speaker: result.speaker,
      truncated: result.truncated,
    });
  });

  return router;
}
