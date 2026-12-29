import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { classifyAssistanceTypes, searchVerifiedSchemes, toSchemeCardPayload, getSchemeById } from '../src/services/schemeService.js';
import { evaluateSchemeEligibility } from '../src/services/eligibilityEngine.js';
import { detectSchemeSubIntent } from '../src/routes/assistantRoutes.js';

function createTestConfig(overrides = {}) {
  return {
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
      rateLimitPerMinute: 30,
      requestTimeoutMs: 10000,
    },
    providerKeysPresent: { sarvam: false, gemini: false, supabase: false },
    ...overrides,
  };
}

function startServer(config) {
  const app = createApp(config);
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

test('Assistance type classification labels loans accurately and never mislabels as grant', () => {
  const pmmy = getSchemeById('pmmy-mudra');
  const pmmyTypes = classifyAssistanceTypes(pmmy);
  assert.ok(pmmyTypes.some((t) => t.key === 'loan'), 'PMMY must be classified as loan');
  assert.ok(!pmmyTypes.some((t) => t.key === 'grant'), 'PMMY must never be mislabeled as grant');

  const pmv = getSchemeById('pm-vishwakarma');
  const card = toSchemeCardPayload(pmv);
  assert.ok(card.assistanceTypes.some((t) => t.key === 'loan'));
  assert.ok(card.assistanceTypes.some((t) => t.key === 'toolkit'));
  assert.ok(card.assistanceTypes.some((t) => t.key === 'training'));
});

test('Direct non-linear queries across tailoring, food loan, and Telugu/English/Tenglish route properly', () => {
  assert.equal(detectSchemeSubIntent('I know tailoring. What schemes are available?'), 'find');
  assert.equal(detectSchemeSubIntent('I already run a food business. Can I get a loan?'), 'find');
  assert.equal(detectSchemeSubIntent('Am I eligible for PM Vishwakarma?'), 'eligibility');
  assert.equal(detectSchemeSubIntent('Show me the official application process.'), 'apply');
  assert.equal(detectSchemeSubIntent('నా కుట్టుపని బిజినెస్‌కు గవర్నమెంట్ స్కీమ్స్ ఉన్నాయా?'), 'find');
  assert.equal(detectSchemeSubIntent('Naku loan vachuda?'), 'find');

  const tailoringSchemes = searchVerifiedSchemes('I know tailoring. What schemes are available?');
  assert.ok(tailoringSchemes.some((s) => s.id === 'pm-vishwakarma'));
  assert.ok(tailoringSchemes.every((s) => s.verificationStatus === 'verified'));
});

test('Eligibility engine supports numeric ranges as well as boolean criteria', () => {
  const mockNumericScheme = {
    id: 'mock-numeric-test',
    officialName: 'Test Numeric Scheme',
    verificationStatus: 'verified',
    officialSourceTitle: 'Official Test',
    officialSourceUrl: 'https://example.gov.in',
    eligibilityCriteria: [
      {
        id: 'applicant_age',
        label: 'Age (18 to 60)',
        inputType: 'number',
        minValue: 18,
        maxValue: 60,
        sourceUrl: 'https://example.gov.in',
      },
    ],
  };

  assert.equal(evaluateSchemeEligibility(mockNumericScheme, {}).overallStatus, 'insufficient_information');
  assert.equal(evaluateSchemeEligibility(mockNumericScheme, { applicant_age: 16 }).overallStatus, 'not_eligible');
  assert.equal(evaluateSchemeEligibility(mockNumericScheme, { applicant_age: 28 }).overallStatus, 'potentially_eligible');
  assert.equal(evaluateSchemeEligibility(mockNumericScheme, { applicant_age: 65 }).overallStatus, 'not_eligible');
});

test('Full HTTP endpoint smoke test across health, voice, schemes, eligibility, documents, steps, and CORS', async () => {
  const { server, baseUrl } = await startServer(createTestConfig());
  try {
    // 1. GET /api/health
    const h = await fetch(`${baseUrl}/api/health`, { headers: { Origin: 'http://localhost:5173' } });
    assert.equal(h.status, 200);
    assert.equal(h.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    const hJson = await h.json();
    assert.equal(hJson.status, 'ok');
    assert.equal(hJson.integrations.supabase, 'not_configured');

    // 2. GET /api/voice/capabilities
    const cap = await fetch(`${baseUrl}/api/voice/capabilities`);
    assert.equal(cap.status, 200);
    const capJson = await cap.json();
    assert.equal(capJson.status, 'ok');
    assert.ok(Array.isArray(capJson.supportedTtsLanguages));

    // 3. POST /api/voice/transcribe (honest 503 without key, never fake transcript)
    const fd = new FormData();
    fd.append('audio', new Blob([new Uint8Array(200)], { type: 'audio/webm' }), 'test.webm');
    const tr = await fetch(`${baseUrl}/api/voice/transcribe`, { method: 'POST', body: fd });
    assert.equal(tr.status, 503);
    const trJson = await tr.json();
    assert.equal(trJson.status, 'error');

    // 4. POST /api/assistant/chat (honest 503 without key)
    const ch = await fetch(`${baseUrl}/api/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'I know tailoring. What schemes are available?' }),
    });
    assert.equal(ch.status, 503);

    // 5. POST /api/voice/speak (honest 503 without key)
    const sp = await fetch(`${baseUrl}/api/voice/speak`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello', languageCode: 'en-IN' }),
    });
    assert.equal(sp.status, 503);

    // 6. GET /api/schemes
    const sc = await fetch(`${baseUrl}/api/schemes?q=tailoring`);
    assert.equal(sc.status, 200);
    const scJson = await sc.json();
    assert.ok(scJson.schemes.some((s) => s.id === 'pm-vishwakarma'));
    assert.ok(scJson.schemes.every((s) => Array.isArray(s.assistanceTypes)));

    // 7. GET /api/schemes/:id
    const det = await fetch(`${baseUrl}/api/schemes/pm-vishwakarma`);
    assert.equal(det.status, 200);
    const detJson = await det.json();
    assert.equal(detJson.scheme.id, 'pm-vishwakarma');
    assert.ok(detJson.scheme.officialApplicationUrl.startsWith('https://'));

    // 8. POST /api/schemes/:id/eligibility — incomplete, not_eligible, potentially_eligible
    const elIncomplete = await fetch(`${baseUrl}/api/schemes/pm-vishwakarma/eligibility`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: {} }),
    });
    assert.equal(elIncomplete.status, 200);
    assert.equal((await elIncomplete.json()).evaluation.overallStatus, 'insufficient_information');

    const elNot = await fetch(`${baseUrl}/api/schemes/pm-vishwakarma/eligibility`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: { age_18_plus: false } }),
    });
    assert.equal((await elNot.json()).evaluation.overallStatus, 'not_eligible');

    const elPot = await fetch(`${baseUrl}/api/schemes/pm-vishwakarma/eligibility`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        answers: {
          age_18_plus: true,
          traditional_trade: true,
          no_govt_service_family: true,
          no_recent_govt_loan: true,
          one_per_family: true,
        },
      }),
    });
    assert.equal((await elPot.json()).evaluation.overallStatus, 'potentially_eligible');

    // 9. GET /api/schemes/:id/documents
    const docs = await fetch(`${baseUrl}/api/schemes/pm-vishwakarma/documents`);
    assert.equal(docs.status, 200);
    const docsJson = await docs.json();
    assert.ok(docsJson.documents.some((d) => d.id === 'aadhaar'));

    // 10. GET /api/schemes/:id/steps
    const steps = await fetch(`${baseUrl}/api/schemes/pm-vishwakarma/steps`);
    assert.equal(steps.status, 200);
    const stepsJson = await steps.json();
    assert.ok(stepsJson.steps.length > 0);
  } finally {
    server.close();
  }
});

test('Multiple-scheme disambiguation returns scheme_results asking user to pick when ambiguous', async () => {
  const originalFetch = global.fetch;
  global.fetch = async (url, opts) => {
    if (String(url).includes('generativelanguage.googleapis.com')) {
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      reply: 'Which scheme would you like to check: PM Vishwakarma or PMMY MUDRA?',
                      intent: 'scheme_inquiry',
                      panelType: 'scheme_results',
                      detectedLanguage: 'en-IN',
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return originalFetch(url, opts);
  };

  process.env.GEMINI_API_KEY = 'mock_test_key_never_real';
  const { server, baseUrl } = await startServer(
    createTestConfig({ providerKeysPresent: { sarvam: false, gemini: true, supabase: false } })
  );
  try {
    const res = await originalFetch(`${baseUrl}/api/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Am I eligible for this scheme?',
        detectedLanguage: 'en-IN',
        context: { lastSchemeIds: ['pm-vishwakarma', 'pmmy-mudra'] },
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.needsSchemeSelection, true);
    assert.equal(data.panelType, 'scheme_results');
    assert.equal(data.panelData.schemes.length, 2);
  } finally {
    global.fetch = originalFetch;
    delete process.env.GEMINI_API_KEY;
    server.close();
  }
});

test('No active page or layout imports decorative Muggu border components', () => {
  const srcRoot = path.resolve(process.cwd(), 'src');
  const offenders = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(js|jsx)$/.test(entry.name) && !full.endsWith('MugguDecor.jsx')) {
        const text = fs.readFileSync(full, 'utf8');
        if (/MugguDecor|MugguCorner|MugguDivider|MugguSideOrnament/.test(text)) {
          offenders.push(full);
        }
      }
    }
  }
  walk(srcRoot);
  assert.deepEqual(offenders, []);
});
