import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { calculateDailyTotals } from '../../src/utils/dailySummary.js';
import { getStarterBusinessRecommendations } from '../../src/utils/businessRecommendations.js';

test('mockData.js is completely deleted and no production file imports it', () => {
  const mockPath = path.resolve(process.cwd(), 'src/data/mockData.js');
  assert.equal(fs.existsSync(mockPath), false, 'src/data/mockData.js must be deleted');

  const offenders = [];
  const banned = /mockData|INITIAL_DAILY_SUMMARIES|MONTHLY_TREND_DATA|CATEGORY_SPLIT_DATA|GROWTH_INSIGHTS|REPORT_SUMMARIES|Sample Business Overview|Sample Product Mix|Sample total|Sample cost|Static Sample Data|Confirm & Save \(Local State\)|Namaskaram, Lakshmi/i;

  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(js|jsx|mjs|cjs)$/.test(entry.name)) {
        const text = fs.readFileSync(full, 'utf8');
        if (banned.test(text)) offenders.push(full);
      }
    }
  }

  walk(path.resolve(process.cwd(), 'src'));
  assert.deepEqual(offenders, [], `Found leftover mock references: ${offenders.join(', ')}`);
});

test('New user with empty records has zero totals and zero fabricated history', () => {
  const totals = calculateDailyTotals([]);
  assert.equal(totals.totalSales, 0);
  assert.equal(totals.totalMoneyReceived, 0);
  assert.equal(totals.totalExpenses, 0);
  assert.equal(totals.estimatedProfit, 0);
  assert.equal(totals.daysCount, 0);
});

test('Starter business recommendations continue working from starterBusinesses.js', () => {
  const matches = getStarterBusinessRecommendations({
    query: 'I know tailoring',
    budgetRange: '₹5,000 – ₹18,000',
  });
  assert.ok(matches.length >= 1);
  assert.equal(matches[0].id, 'tailoring');
});

test('Guest session endpoints return honest 503 when Supabase is unconfigured', async () => {
  const app = createApp({
    port: 0,
    nodeEnv: 'test',
    isProduction: false,
    allowedOrigins: ['http://localhost:5173'],
    jsonLimit: '1mb',
    sarvam: { sttModel: 'saaras:v4', ttsModel: 'bulbul:v4-flash', ttsSpeaker: 'shubh_enhi_ads' },
    gemini: { model: 'gemini-3.5-flash-lite' },
    supabase: { configured: false, url: '' },
    limits: {
      maxAudioBytes: 5 * 1024 * 1024,
      maxDurationSeconds: 30,
      maxTtsChars: 500,
      rateLimitPerMinute: 20,
      requestTimeoutMs: 10000,
    },
    providerKeysPresent: { sarvam: false, gemini: false, supabase: false },
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const sRes = await fetch(`${baseUrl}/api/guest/session`, { method: 'POST' });
    assert.equal(sRes.status, 503);
    assert.equal((await sRes.json()).code, 'SUPABASE_NOT_CONFIGURED');

    const rRes = await fetch(`${baseUrl}/api/guest/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: 'abc' }),
    });
    assert.equal(rRes.status, 503);
  } finally {
    server.close();
  }
});
