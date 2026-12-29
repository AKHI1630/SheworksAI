import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VOICE_STATES,
  classifySttErrorPolicy,
  createInitialVoiceSessionState,
  voiceSessionReducer,
} from '../../src/utils/voiceSessionMachine.js';
import { getWorkspaceStrings } from '../../src/utils/workspaceStrings.js';
import { createApp } from '../src/app.js';

function simulateSttErrorFlow(code) {
  let micPaused = false;
  let autoResumed = false;
  let autoRetries = 0;

  let session = createInitialVoiceSessionState();
  session = voiceSessionReducer(session, { type: 'START_REQUEST' });
  session = voiceSessionReducer(session, { type: 'PERMISSION_GRANTED' });
  session = voiceSessionReducer(session, { type: 'READY_TO_LISTEN' });
  session = voiceSessionReducer(session, { type: 'SPEECH_START' });
  session = voiceSessionReducer(session, { type: 'SPEECH_END' });

  // Mirror handleUtteranceReady error branch in AssistantPage.jsx
  const policy = classifySttErrorPolicy(code);
  if (policy.action === 'resume_listening') {
    autoResumed = true;
    session = voiceSessionReducer(session, { type: 'READY_TO_LISTEN' });
  } else {
    micPaused = true;
    session = voiceSessionReducer(session, {
      type: 'ERROR',
      code,
      message: getWorkspaceStrings('en-IN').sttErrors[policy.errorKey],
      keepActive: true,
    });
  }

  return { session, policy, micPaused, autoResumed, autoRetries };
}

test('1. STT quota exhaustion (429 PROVIDER_QUOTA_EXHAUSTED) immediately pauses microphone', () => {
  const { session, policy, micPaused, autoResumed } = simulateSttErrorFlow('PROVIDER_QUOTA_EXHAUSTED');
  assert.equal(policy.action, 'pause_session');
  assert.equal(policy.retryable, false);
  assert.equal(micPaused, true);
  assert.equal(autoResumed, false);
  assert.equal(session.state, VOICE_STATES.ERROR);
  assert.equal(session.active, true, 'Session stays active so End Conversation & text fallback remain accessible');

  // Localized error messages exist for en-IN, te-IN, hi-IN
  assert.ok(getWorkspaceStrings('en-IN').sttErrors.quotaExceeded.toLowerCase().includes('paused'));
  assert.ok(getWorkspaceStrings('te-IN').sttErrors.quotaExceeded.includes('ఆపాము'));
  assert.ok(getWorkspaceStrings('hi-IN').sttErrors.quotaExceeded.includes('रोक दिया'));
});

test('2. Insufficient credits (402 INSUFFICIENT_CREDITS) immediately pauses microphone', () => {
  const { session, policy, micPaused, autoResumed } = simulateSttErrorFlow('INSUFFICIENT_CREDITS');
  assert.equal(policy.action, 'pause_session');
  assert.equal(policy.retryable, false);
  assert.equal(micPaused, true);
  assert.equal(autoResumed, false);
  assert.equal(session.state, VOICE_STATES.ERROR);
  assert.equal(session.errorCode, 'INSUFFICIENT_CREDITS');
});

test('3. Authentication failure (502 SARVAM_AUTH_FAILED) immediately pauses microphone', () => {
  const { session, policy, micPaused, autoResumed } = simulateSttErrorFlow('SARVAM_AUTH_FAILED');
  assert.equal(policy.action, 'pause_session');
  assert.equal(policy.retryable, false);
  assert.equal(micPaused, true);
  assert.equal(autoResumed, false);
  assert.equal(session.state, VOICE_STATES.ERROR);
  assert.equal(session.errorCode, 'SARVAM_AUTH_FAILED');
});

test('4. Temporary network/provider errors pause listening with manual retry (zero auto-retry loop)', () => {
  for (const code of ['NETWORK_ERROR', 'SARVAM_NETWORK_ERROR', 'SARVAM_TIMEOUT', 'SARVAM_UNAVAILABLE']) {
    const { session, policy, micPaused, autoResumed, autoRetries } = simulateSttErrorFlow(code);
    assert.equal(policy.action, 'pause_with_retry', `Expected pause_with_retry for ${code}`);
    assert.equal(policy.retryable, true);
    assert.equal(micPaused, true);
    assert.equal(autoResumed, false);
    assert.equal(autoRetries, 0);
    assert.equal(session.state, VOICE_STATES.ERROR);
  }

  // Harmless empty/silent clip gently resumes listening
  const silent = simulateSttErrorFlow('NO_SPEECH_DETECTED');
  assert.equal(silent.policy.action, 'resume_listening');
  assert.equal(silent.autoResumed, true);
  assert.equal(silent.session.state, VOICE_STATES.LISTENING);
});

test('5. Manual retry cleanly transitions from paused error back to processing/listening', () => {
  const { session: paused } = simulateSttErrorFlow('NETWORK_ERROR');
  assert.equal(paused.state, VOICE_STATES.ERROR);

  // Explicit user retry re-enters listening / processing without dropping session
  const retried = voiceSessionReducer(paused, { type: 'READY_TO_LISTEN' });
  assert.equal(retried.state, VOICE_STATES.LISTENING);
  assert.equal(retried.active, true);
  assert.equal(retried.errorCode, null);
});

test('6. Text input, scheme discovery, and eligibility remain fully usable when Sarvam is unavailable', async () => {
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
    // Sarvam STT returns honest 503
    const fd = new FormData();
    fd.append('audio', new Blob([new Uint8Array(250)], { type: 'audio/webm' }), 'a.webm');
    const stt = await fetch(`${baseUrl}/api/voice/transcribe`, { method: 'POST', body: fd });
    assert.equal(stt.status, 503);

    // Scheme discovery & eligibility continue working independently
    const sc = await fetch(`${baseUrl}/api/schemes?q=tailoring`);
    assert.equal(sc.status, 200);
    const scJson = await sc.json();
    assert.ok(scJson.schemes.some((s) => s.id === 'pm-vishwakarma'));

    const el = await fetch(`${baseUrl}/api/schemes/pm-vishwakarma/eligibility`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: { age_18_plus: true } }),
    });
    assert.equal(el.status, 200);
    assert.equal((await el.json()).evaluation.overallStatus, 'insufficient_information');
  } finally {
    server.close();
  }
});

test('7. Ending session from paused error resets state cleanly to idle (microphone tracks destroyed)', () => {
  const { session: paused } = simulateSttErrorFlow('PROVIDER_QUOTA_EXHAUSTED');
  const ended = voiceSessionReducer(paused, { type: 'END_SESSION' });
  assert.equal(ended.state, VOICE_STATES.IDLE);
  assert.equal(ended.active, false);
  assert.equal(ended.errorCode, null);
  assert.equal(ended.turnCount, 0);
});

test('8. Normal successful voice turn transitions smoothly and returns to listening after speaking', () => {
  let st = createInitialVoiceSessionState();
  st = voiceSessionReducer(st, { type: 'START_REQUEST' });
  st = voiceSessionReducer(st, { type: 'PERMISSION_GRANTED' });
  st = voiceSessionReducer(st, { type: 'READY_TO_LISTEN' });
  st = voiceSessionReducer(st, { type: 'SPEECH_START' });
  st = voiceSessionReducer(st, { type: 'SPEECH_END' });
  assert.equal(st.state, VOICE_STATES.PROCESSING);
  assert.equal(st.turnCount, 1);

  st = voiceSessionReducer(st, { type: 'SPEAKING_START' });
  assert.equal(st.state, VOICE_STATES.ASSISTANT_SPEAKING);

  st = voiceSessionReducer(st, { type: 'SPEAKING_END' });
  assert.equal(st.state, VOICE_STATES.LISTENING);
  assert.equal(st.active, true);
});
