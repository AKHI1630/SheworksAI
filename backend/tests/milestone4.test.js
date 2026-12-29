import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractDailySummaryDeterministic,
  validateDailySummary,
  matchStarterBusinessCategories,
} from '../src/services/domainLogic.js';
import {
  isTtsLanguageSupported,
  synthesizeWithSarvam,
  transcribeWithSarvam,
} from '../src/services/sarvamService.js';
import { generateAssistantReply } from '../src/services/geminiService.js';

const FAKE_CFG = {
  sarvam: { sttModel: 'saaras:v4', ttsModel: 'bulbul:v4-flash', ttsSpeaker: 'shubh_enhi_ads' },
  gemini: { model: 'gemini-3.5-flash-lite' },
  limits: { maxTtsChars: 500, requestTimeoutMs: 5000 },
};

test('deterministic extractor parses sales & expenses accurately without order bias', () => {
  const res = extractDailySummaryDeterministic('500 expenses, 1500 sales');
  assert.equal(res.totalSales, 1500);
  assert.equal(res.totalExpenses, 500);
  assert.equal(res.moneyReceived, null);
  assert.equal(res.estimatedProfit, 1000);
  assert.deepEqual(res.missingFields, ['moneyReceived']);
});

test('deterministic extractor rejects negative amounts and flags ambiguity', () => {
  const neg = extractDailySummaryDeterministic('sales -500');
  assert.equal(neg.negativeFound.length, 1);

  const amb = extractDailySummaryDeterministic('1500 rupees today');
  assert.equal(amb.ambiguousAmounts.length, 1);
  assert.equal(amb.totalSales, null);
});

test('daily summary validation catches duplicates and negative numbers', () => {
  const dup = validateDailySummary(
    { date: '2026-12-29', totalSales: 1000, moneyReceived: 900, totalExpenses: 400 },
    ['2026-12-29']
  );
  assert.equal(dup.valid, false);

  const valid = validateDailySummary(
    { date: '2026-12-30', totalSales: 1500, moneyReceived: 1200, totalExpenses: 500 },
    ['2026-12-29']
  );
  assert.equal(valid.valid, true);
  assert.equal(valid.estimatedProfit, 1000);
});

test('starter business category matcher works cleanly', () => {
  assert.deepEqual(
    matchStarterBusinessCategories('pickles').map((c) => c.id),
    ['pickles']
  );
  assert.equal(matchStarterBusinessCategories('unrelated weather query').length, 0);
});

test('TTS language validator rejects unsupported language codes without switching to Telugu', async () => {
  assert.equal(isTtsLanguageSupported('te-IN'), true);
  assert.equal(isTtsLanguageSupported('en-IN'), true);
  assert.equal(isTtsLanguageSupported('hi-IN'), true);
  assert.equal(isTtsLanguageSupported('fr-FR'), false);
  assert.equal(isTtsLanguageSupported('unknown'), false);

  const prevKey = process.env.SARVAM_API_KEY;
  process.env.SARVAM_API_KEY = 'test-mock-key';
  try {
    const res = await synthesizeWithSarvam({
      text: 'Bonjour',
      languageCode: 'fr-FR',
      config: FAKE_CFG,
      fetchImpl: async () => {
        throw new Error('Should not call fetch for unsupported language');
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.code, 'TTS_LANGUAGE_UNSUPPORTED');
  } finally {
    if (prevKey === undefined) delete process.env.SARVAM_API_KEY;
    else process.env.SARVAM_API_KEY = prevKey;
  }
});

test('mocked Sarvam quota error returns clean 429 PROVIDER_QUOTA_EXHAUSTED', async () => {
  const prevKey = process.env.SARVAM_API_KEY;
  process.env.SARVAM_API_KEY = 'test-mock-key';
  try {
    const res = await transcribeWithSarvam({
      buffer: Buffer.alloc(400, 1),
      mimeType: 'audio/wav',
      config: FAKE_CFG,
      fetchImpl: async () => new Response('{}', { status: 429 }),
    });
    assert.equal(res.ok, false);
    assert.equal(res.code, 'PROVIDER_QUOTA_EXHAUSTED');
  } finally {
    if (prevKey === undefined) delete process.env.SARVAM_API_KEY;
    else process.env.SARVAM_API_KEY = prevKey;
  }
});

test('missing API credentials return honest 503 errors', async () => {
  const prevSarvam = process.env.SARVAM_API_KEY;
  const prevGemini = process.env.GEMINI_API_KEY;
  delete process.env.SARVAM_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const stt = await transcribeWithSarvam({
      buffer: Buffer.alloc(400, 1),
      mimeType: 'audio/wav',
      config: FAKE_CFG,
    });
    assert.equal(stt.status, 503);
    assert.equal(stt.code, 'SARVAM_NOT_CONFIGURED');

    const chat = await generateAssistantReply({
      message: 'Hello',
      config: FAKE_CFG,
    });
    assert.equal(chat.status, 503);
    assert.equal(chat.code, 'GEMINI_NOT_CONFIGURED');
  } finally {
    if (prevSarvam !== undefined) process.env.SARVAM_API_KEY = prevSarvam;
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
  }
});

test('mocked Gemini quota error returns clean 429 GEMINI_QUOTA_EXHAUSTED', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'test-mock-key';
  try {
    const res = await generateAssistantReply({
      message: 'Hello',
      config: FAKE_CFG,
      fetchImpl: async () => new Response('{}', { status: 429 }),
    });
    assert.equal(res.ok, false);
    assert.equal(res.code, 'GEMINI_QUOTA_EXHAUSTED');
  } finally {
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
  }
});
