import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VOICE_STATES,
  VALID_TRANSITIONS,
  createInitialVoiceSessionState,
  voiceSessionReducer,
  evaluateVadSample,
} from '../../src/utils/voiceSessionMachine.js';
import { getWorkspaceStrings } from '../../src/utils/workspaceStrings.js';
import {
  detectSchemeSubIntent,
  extractDocumentMentions,
  isGrowthQuery,
  isRemainingInfoQuery,
  resolveOrdinalScheme,
} from '../src/routes/assistantRoutes.js';
import {
  extractConversationContextHints,
  extractDailySummaryDeterministic,
  matchStarterBusinessCategories,
} from '../src/services/domainLogic.js';
import { searchVerifiedSchemes } from '../src/services/schemeService.js';
import { evaluateSchemeEligibility } from '../src/services/eligibilityEngine.js';
import { createApp } from '../src/app.js';

function startGuestServer() {
  const app = createApp({
    port: 0,
    nodeEnv: 'test',
    isProduction: false,
    allowedOrigins: ['http://localhost:5173'],
    jsonLimit: '1mb',
    sarvam: {
      sttModel: 'saaras:v4',
      ttsModel: 'bulbul:v4-flash',
      ttsSpeaker: 'shubh_enhi_ads',
    },
    gemini: { model: 'gemini-3.5-flash-lite' },
    supabase: { configured: false, url: '' },
    limits: {
      maxAudioBytes: 5 * 1024 * 1024,
      maxDurationSeconds: 30,
      maxTtsChars: 500,
      rateLimitPerMinute: 12,
      requestTimeoutMs: 20000,
    },
    providerKeysPresent: {
      sarvam: false,
      gemini: false,
      supabase: false,
    },
  });
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

// 1. Voice session state transitions (all 10 required states)
test('1. Voice session machine covers all 10 required states and transitions', () => {
  const expectedStates = [
    'idle',
    'requesting_permission',
    'connecting',
    'listening',
    'speech_detected',
    'processing',
    'assistant_speaking',
    'interrupted',
    'reconnecting',
    'error',
  ];
  for (const s of expectedStates) {
    assert.ok(Object.values(VOICE_STATES).includes(s), `Missing state: ${s}`);
    assert.ok(Array.isArray(VALID_TRANSITIONS[s]), `Missing transitions for: ${s}`);
  }

  let st = createInitialVoiceSessionState();
  assert.equal(st.state, VOICE_STATES.IDLE);

  st = voiceSessionReducer(st, { type: 'START_REQUEST' });
  assert.equal(st.state, VOICE_STATES.REQUESTING_PERMISSION);
  assert.equal(st.active, true);

  st = voiceSessionReducer(st, { type: 'PERMISSION_GRANTED' });
  assert.equal(st.state, VOICE_STATES.CONNECTING);

  st = voiceSessionReducer(st, { type: 'READY_TO_LISTEN' });
  assert.equal(st.state, VOICE_STATES.LISTENING);

  st = voiceSessionReducer(st, { type: 'SPEECH_START' });
  assert.equal(st.state, VOICE_STATES.SPEECH_DETECTED);

  st = voiceSessionReducer(st, { type: 'SPEECH_END' });
  assert.equal(st.state, VOICE_STATES.PROCESSING);
  assert.equal(st.turnCount, 1);

  st = voiceSessionReducer(st, { type: 'SPEAKING_START' });
  assert.equal(st.state, VOICE_STATES.ASSISTANT_SPEAKING);

  st = voiceSessionReducer(st, { type: 'END_SESSION' });
  assert.equal(st.state, VOICE_STATES.IDLE);
  assert.equal(st.active, false);
});

// 2. Interruption while assistant speaks
test('2. Interruption transitions assistant_speaking -> interrupted -> listening', () => {
  let st = { ...createInitialVoiceSessionState(), active: true, state: VOICE_STATES.ASSISTANT_SPEAKING };
  st = voiceSessionReducer(st, { type: 'INTERRUPT' });
  assert.equal(st.state, VOICE_STATES.INTERRUPTED);
  assert.equal(st.active, true);

  st = voiceSessionReducer(st, { type: 'READY_TO_LISTEN' });
  assert.equal(st.state, VOICE_STATES.LISTENING);
});

// 3. Automatic return to listening after playback
test('3. SPEAKING_END returns to listening when active and idle when inactive', () => {
  const activeState = { ...createInitialVoiceSessionState(), active: true, state: VOICE_STATES.ASSISTANT_SPEAKING };
  const afterActive = voiceSessionReducer(activeState, { type: 'SPEAKING_END' });
  assert.equal(afterActive.state, VOICE_STATES.LISTENING);

  const inactiveState = { ...createInitialVoiceSessionState(), active: false, state: VOICE_STATES.ASSISTANT_SPEAKING };
  const afterInactive = voiceSessionReducer(inactiveState, { type: 'SPEAKING_END' });
  assert.equal(afterInactive.state, VOICE_STATES.IDLE);
});

// 4. Silence detection and end-of-turn handling
test('4. VAD detects speech start, rejects short noise, and triggers end-of-turn after 1250ms silence', () => {
  let vad = { speaking: false, speechStartedAt: 0, lastLoudAt: 0 };

  // Short noise burst (100ms) followed by silence
  let r = evaluateVadSample({ rms: 0.05, nowMs: 1000, vadState: vad });
  assert.equal(r.event, 'SPEECH_START');
  vad = r.nextState;

  r = evaluateVadSample({ rms: 0.005, nowMs: 2400, vadState: vad });
  assert.equal(r.event, 'SPEECH_TOO_SHORT');
  vad = r.nextState;

  // Sustained speech (600ms) followed by >=1250ms silence
  r = evaluateVadSample({ rms: 0.04, nowMs: 3000, vadState: vad });
  assert.equal(r.event, 'SPEECH_START');
  vad = r.nextState;

  r = evaluateVadSample({ rms: 0.045, nowMs: 3600, vadState: vad });
  assert.equal(r.event, null);
  vad = r.nextState;

  // Silence too brief (800ms) -> still waiting
  r = evaluateVadSample({ rms: 0.005, nowMs: 4400, vadState: vad });
  assert.equal(r.event, null);
  vad = r.nextState;

  // Silence reaches 1250ms -> SPEECH_END
  r = evaluateVadSample({ rms: 0.005, nowMs: 4850, vadState: vad });
  assert.equal(r.event, 'SPEECH_END');
});

// 5. Microphone permission denial
test('5. Microphone permission denial moves session to error and deactivates session', () => {
  let st = voiceSessionReducer(createInitialVoiceSessionState(), { type: 'START_REQUEST' });
  st = voiceSessionReducer(st, {
    type: 'ERROR',
    code: 'MIC_DENIED',
    message: 'Microphone permission denied.',
  });
  assert.equal(st.state, VOICE_STATES.ERROR);
  assert.equal(st.active, false);
  assert.equal(st.errorCode, 'MIC_DENIED');
});

// 6. Network interruption and reconnection
test('6. Network interruption enters reconnecting and recovers to listening', () => {
  let st = { ...createInitialVoiceSessionState(), active: true, state: VOICE_STATES.PROCESSING };
  st = voiceSessionReducer(st, { type: 'RECONNECTING', message: 'Network lost' });
  assert.equal(st.state, VOICE_STATES.RECONNECTING);
  assert.equal(st.reconnectAttempts, 1);

  st = voiceSessionReducer(st, { type: 'READY_TO_LISTEN' });
  assert.equal(st.state, VOICE_STATES.LISTENING);
  assert.equal(st.reconnectAttempts, 0);
});

// 7. Telugu government scheme intent
test('7. Telugu government scheme intents route to verified scheme engine', () => {
  assert.equal(detectSchemeSubIntent('ప్రభుత్వ పథకాలు ఏమైనా ఉన్నాయా?'), 'find');
  assert.equal(detectSchemeSubIntent('గవర్నమెంట్ స్కీమ్స్ లింక్స్ ఇవ్వండి.'), 'find');
  assert.equal(detectSchemeSubIntent('నా కుట్టుపని బిజినెస్‌కు ఏమైనా సహాయం ఉందా?'), 'find');
  assert.equal(detectSchemeSubIntent('నాకు లోన్ లేదా సబ్సిడీ వస్తుందా?'), 'find');
  assert.equal(detectSchemeSubIntent('ఏ స్కీమ్‌కు అర్హత ఉంది?'), 'eligibility');
  assert.equal(detectSchemeSubIntent('అప్లై ఎలా చేయాలి?'), 'apply');
  assert.equal(detectSchemeSubIntent('డాక్యుమెంట్లు ఏవి కావాలి?'), 'documents');
});

// 8. Tenglish government scheme intent
test('8. Tenglish government scheme intents route accurately', () => {
  assert.equal(detectSchemeSubIntent('Naku tailoring vachu, government schemes links ivvava?'), 'find');
  assert.equal(detectSchemeSubIntent('ee scheme ki apply ela cheyali?'), 'apply');
  assert.equal(detectSchemeSubIntent('documents kavali ee scheme ki'), 'documents');
});

// 9. Conversation context preservation (6-turn Telugu flow budget + tailoring)
test('9. Conversation context preserves ₹5000 startup budget and tailoring without daily-ledger false positive', () => {
  const turn1 = 'నాకు 5000 రూపాయలు ఉన్నాయి.';
  const daily1 = extractDailySummaryDeterministic(turn1);
  assert.equal(daily1.hasAnyAmount, false, 'Turn 1 must not trigger daily_summary_review');
  assert.equal(daily1.startupBudgetDetected, 5000);
  assert.equal(matchStarterBusinessCategories(turn1).length, 0);

  const turn2 = 'నాకు కుట్టుపని వచ్చు.';
  const cats = matchStarterBusinessCategories(turn2);
  assert.equal(cats.length, 1);
  assert.equal(cats[0].id, 'tailoring');

  const hints = extractConversationContextHints({
    history: [
      { role: 'user', text: turn1 },
      { role: 'user', text: turn2 },
    ],
    currentMessage: 'దీనికి గవర్నమెంట్ స్కీమ్స్ ఏమైనా ఉన్నాయా?',
  });
  assert.equal(hints.budget, 5000);
  assert.equal(hints.businessTopic, 'tailoring');

  const schemes = searchVerifiedSchemes('దీనికి గవర్నమెంట్ స్కీమ్స్ ఏమైనా ఉన్నాయా?', {
    includeNeedsReview: false,
    topicHint: hints.businessTopic,
  });
  assert.ok(schemes.some((s) => s.id === 'pm-vishwakarma'));
});

// 10. Scheme selection follow-up ("మొదటి స్కీమ్‌కు నేను అర్హురాలినా?")
test('10. Ordinal follow-up resolves first displayed scheme and triggers eligibility', () => {
  const query = 'మొదటి స్కీమ్‌కు నేను అర్హురాలినా?';
  assert.equal(detectSchemeSubIntent(query), 'eligibility');
  const resolved = resolveOrdinalScheme(query, ['pm-vishwakarma', 'pmmy-mudra']);
  assert.ok(resolved);
  assert.equal(resolved.id, 'pm-vishwakarma');
});

// 11. Eligibility checklist language localization
test('11. Workspace labels localize properly for te-IN, hi-IN, and en-IN without forcing Telugu', () => {
  const te = getWorkspaceStrings('te-IN');
  const hi = getWorkspaceStrings('hi-IN');
  const en = getWorkspaceStrings('en-IN');
  const unknown = getWorkspaceStrings('fr-FR');

  assert.equal(te.headings.eligibility, 'అర్హత తనిఖీ జాబితా');
  assert.equal(hi.headings.eligibility, 'पात्रता जाँच सूची');
  assert.equal(en.headings.eligibility, 'Eligibility Checklist');
  assert.equal(unknown.headings.eligibility, 'Eligibility Checklist');
  assert.equal(te.docProgress(1, 4), '4 లో 1 డాక్యుమెంట్లు సిద్ధంగా ఉన్నాయి');
});

// 12. Document checklist updates (never assumes eligibility criteria!)
test('12. Aadhaar statement updates only document item and keeps eligibility criteria unknown', () => {
  const mentions = extractDocumentMentions('నా దగ్గర ఆధార్ ఉంది.');
  assert.deepEqual(mentions, [{ documentKey: 'aadhaar', status: 'have' }]);

  const scheme = resolveOrdinalScheme('first one', ['pm-vishwakarma']);
  const evaluation = evaluateSchemeEligibility(scheme, {});
  assert.equal(evaluation.overallStatus, 'insufficient_information');
  assert.ok(evaluation.counts.unknown > 0);
  assert.equal(evaluation.counts.met, 0);
  assert.equal(isRemainingInfoQuery('ఇంకా ఏమి కావాలి?'), true);
});

// 13. Visual workspace panel routing helpers
test('13. Growth and remaining-info queries route to expected panel intents', () => {
  assert.equal(isGrowthQuery('How is my business sales trend?'), true);
  assert.equal(isGrowthQuery('నా వ్యాపారం వృద్ధి ఎలా ఉంది?'), true);
  assert.equal(isRemainingInfoQuery('ఇంకా ఏమి కావాలి?'), true);
  assert.equal(isRemainingInfoQuery('What else is missing?'), true);
});

// 14. Guest-mode operation without Supabase
test('14. Backend serves health and verified schemes in guest mode without Supabase credentials', async () => {
  const { server, baseUrl } = await startGuestServer();
  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');

    const schemesRes = await fetch(`${baseUrl}/api/schemes?q=tailoring`);
    assert.equal(schemesRes.status, 200);
    const schemesJson = await schemesRes.json();
    assert.equal(schemesJson.status, 'ok');
    assert.ok(schemesJson.schemes.some((s) => s.id === 'pm-vishwakarma'));

    const capRes = await fetch(`${baseUrl}/api/voice/capabilities`);
    assert.equal(capRes.status, 200);
    const cap = await capRes.json();
    assert.equal(cap.sarvamConfigured, false);
    assert.equal(cap.geminiConfigured, false);
  } finally {
    server.close();
  }
});
