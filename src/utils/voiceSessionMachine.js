/**
 * Pure 10-state Live Voice Session state machine for SheWorks AI.
 *
 * Required states:
 * idle | requesting_permission | connecting | listening | speech_detected |
 * processing | assistant_speaking | interrupted | reconnecting | error
 */

export const VOICE_STATES = Object.freeze({
  IDLE: 'idle',
  REQUESTING_PERMISSION: 'requesting_permission',
  CONNECTING: 'connecting',
  LISTENING: 'listening',
  SPEECH_DETECTED: 'speech_detected',
  PROCESSING: 'processing',
  ASSISTANT_SPEAKING: 'assistant_speaking',
  INTERRUPTED: 'interrupted',
  RECONNECTING: 'reconnecting',
  ERROR: 'error',
});

export const VALID_TRANSITIONS = Object.freeze({
  idle: ['requesting_permission', 'processing', 'error'],
  requesting_permission: ['connecting', 'listening', 'idle', 'error'],
  connecting: ['listening', 'reconnecting', 'idle', 'error'],
  listening: ['speech_detected', 'processing', 'reconnecting', 'idle', 'error'],
  speech_detected: ['processing', 'listening', 'interrupted', 'idle', 'error'],
  processing: ['assistant_speaking', 'listening', 'interrupted', 'reconnecting', 'idle', 'error'],
  assistant_speaking: ['listening', 'interrupted', 'idle', 'error'],
  interrupted: ['listening', 'speech_detected', 'idle'],
  reconnecting: ['listening', 'idle', 'error'],
  error: ['requesting_permission', 'connecting', 'listening', 'processing', 'idle'],
});

export function transitionVoiceState(currentState, nextState) {
  const allowed = VALID_TRANSITIONS[currentState] || [];
  if (currentState === nextState) return currentState;
  if (allowed.includes(nextState)) return nextState;
  return currentState;
}

export function createInitialVoiceSessionState() {
  return {
    state: VOICE_STATES.IDLE,
    active: false,
    errorCode: null,
    errorMessage: '',
    turnCount: 0,
    reconnectAttempts: 0,
  };
}

export function voiceSessionReducer(session, event) {
  switch (event.type) {
    case 'START_REQUEST':
      return {
        ...session,
        state: transitionVoiceState(session.state, VOICE_STATES.REQUESTING_PERMISSION),
        active: true,
        errorCode: null,
        errorMessage: '',
      };
    case 'PERMISSION_GRANTED':
      return {
        ...session,
        state: transitionVoiceState(session.state, VOICE_STATES.CONNECTING),
        active: true,
      };
    case 'READY_TO_LISTEN':
      return {
        ...session,
        state: transitionVoiceState(session.state, VOICE_STATES.LISTENING),
        active: true,
        reconnectAttempts: 0,
        errorCode: null,
        errorMessage: '',
      };
    case 'SPEECH_START':
      return {
        ...session,
        state: transitionVoiceState(session.state, VOICE_STATES.SPEECH_DETECTED),
      };
    case 'SPEECH_END':
      return {
        ...session,
        state: transitionVoiceState(session.state, VOICE_STATES.PROCESSING),
        turnCount: session.turnCount + 1,
      };
    case 'SPEAKING_START':
      return {
        ...session,
        state: transitionVoiceState(session.state, VOICE_STATES.ASSISTANT_SPEAKING),
      };
    case 'SPEAKING_END':
      return {
        ...session,
        state: session.active
          ? transitionVoiceState(session.state, VOICE_STATES.LISTENING)
          : VOICE_STATES.IDLE,
      };
    case 'INTERRUPT':
      return {
        ...session,
        state: transitionVoiceState(session.state, VOICE_STATES.INTERRUPTED),
      };
    case 'RECONNECTING':
      return {
        ...session,
        state: transitionVoiceState(session.state, VOICE_STATES.RECONNECTING),
        reconnectAttempts: session.reconnectAttempts + 1,
        errorMessage: event.message || '',
      };
    case 'ERROR':
      return {
        ...session,
        state: VOICE_STATES.ERROR,
        active: event.keepActive ? session.active : false,
        errorCode: event.code || 'UNKNOWN',
        errorMessage: event.message || 'Voice session encountered an error.',
      };
    case 'END_SESSION':
      return createInitialVoiceSessionState();
    default:
      return session;
  }
}

/**
 * Pure STT error policy classifier.
 * Guarantees non-retryable provider errors and temporary network/provider
 * errors immediately pause automatic microphone listening (zero uncontrolled retry loops).
 */
export function classifySttErrorPolicy(code) {
  switch (code) {
    case 'PROVIDER_QUOTA_EXHAUSTED':
      return { action: 'pause_session', retryable: false, errorKey: 'quotaExceeded' };
    case 'INSUFFICIENT_CREDITS':
      return { action: 'pause_session', retryable: false, errorKey: 'insufficientCredits' };
    case 'SARVAM_AUTH_FAILED':
      return { action: 'pause_session', retryable: false, errorKey: 'authFailed' };
    case 'SARVAM_NOT_CONFIGURED':
      return { action: 'pause_session', retryable: false, errorKey: 'notConfigured' };
    case 'SARVAM_BAD_REQUEST':
    case 'INVALID_AUDIO_TYPE':
    case 'AUDIO_TOO_LONG':
    case 'AUDIO_TOO_LARGE':
      return { action: 'pause_session', retryable: false, errorKey: 'generic' };
    case 'NETWORK_ERROR':
    case 'SARVAM_NETWORK_ERROR':
      return { action: 'pause_with_retry', retryable: true, errorKey: 'networkError' };
    case 'SARVAM_TIMEOUT':
    case 'SARVAM_UNAVAILABLE':
      return { action: 'pause_with_retry', retryable: true, errorKey: 'providerUnavailable' };
    case 'NO_SPEECH_DETECTED':
    case 'EMPTY_AUDIO':
      return { action: 'resume_listening', retryable: true, errorKey: 'noSpeech' };
    default:
      return { action: 'pause_session', retryable: false, errorKey: 'generic' };
  }
}

/**
 * Pure silence-based end-of-turn VAD evaluator (unit-testable outside the browser).
 */
export function evaluateVadSample({
  rms,
  nowMs,
  threshold = 0.022,
  silenceEndMs = 1250,
  minSpeechMs = 350,
  vadState,
}) {
  const isLoud = rms >= threshold;

  if (!vadState.speaking) {
    if (isLoud) {
      return {
        nextState: { speaking: true, speechStartedAt: nowMs, lastLoudAt: nowMs },
        event: 'SPEECH_START',
      };
    }
    return { nextState: vadState, event: null };
  }

  // Already speaking
  if (isLoud) {
    return {
      nextState: { ...vadState, lastLoudAt: nowMs },
      event: null,
    };
  }

  const silenceFor = nowMs - vadState.lastLoudAt;
  const spokeFor = vadState.lastLoudAt - vadState.speechStartedAt;
  if (silenceFor >= silenceEndMs) {
    return {
      nextState: { speaking: false, speechStartedAt: 0, lastLoudAt: 0 },
      event: spokeFor >= minSpeechMs ? 'SPEECH_END' : 'SPEECH_TOO_SHORT',
    };
  }

  return { nextState: vadState, event: null };
}
