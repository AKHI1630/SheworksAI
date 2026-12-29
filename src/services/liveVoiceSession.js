import { evaluateVadSample } from '../utils/voiceSessionMachine';

/**
 * Continuous browser microphone session with client-side Voice Activity Detection (VAD).
 *
 * - Requests mic with echoCancellation, noiseSuppression, and autoGainControl enabled.
 * - Detects speech start and ~1.25s silence end-of-turn automatically.
 * - Pauses capture while assistant audio plays to prevent speaker echo feedback.
 * - Guarantees max 28s utterance safety cap (within Sarvam Saaras v4 30s REST limit).
 * - Cleans up ALL MediaStream tracks and AudioContext resources on stop/end.
 */

const MAX_UTTERANCE_MS = 28_000;

function pickMimeType() {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  for (const t of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) return t;
  }
  return '';
}

export async function createLiveMicSession({
  onSpeechStart,
  onUtteranceReady,
  onError,
} = {}) {
  if (
    typeof window === 'undefined' ||
    !navigator?.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === 'undefined'
  ) {
    const err = new Error(
      'Microphone recording is not supported in this browser. Please use text input.'
    );
    err.code = 'MIC_UNSUPPORTED';
    throw err;
  }

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (e) {
    const denied = e?.name === 'NotAllowedError' || e?.name === 'PermissionDeniedError';
    const err = new Error(
      denied
        ? 'Microphone permission was denied. Allow access in browser settings or type below.'
        : 'Microphone is unavailable or busy. Please check your device or type below.'
    );
    err.code = denied ? 'MIC_DENIED' : 'MIC_UNAVAILABLE';
    throw err;
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const audioCtx = AudioCtx ? new AudioCtx() : null;
  const analyser = audioCtx ? audioCtx.createAnalyser() : null;
  if (audioCtx && analyser) {
    const source = audioCtx.createMediaStreamSource(stream);
    analyser.fftSize = 1024;
    source.connect(analyser);
  }

  const mimeType = pickMimeType();
  const dataArray = analyser ? new Uint8Array(analyser.fftSize) : null;

  let active = true;
  let paused = false; // True while assistant is speaking / processing (echo protection)
  let currentRecorder = null;
  let chunks = [];
  let utteranceStartedAt = 0;
  let maxTimer = null;
  let rafTimer = null;
  let vadState = { speaking: false, speechStartedAt: 0, lastLoudAt: 0 };

  function stopRecorderDiscard() {
    clearTimeout(maxTimer);
    maxTimer = null;
    if (currentRecorder) {
      const rec = currentRecorder;
      currentRecorder = null;
      try {
        rec.onstop = null;
        if (rec.state !== 'inactive') rec.stop();
      } catch {
        // ignore
      }
    }
    chunks = [];
    vadState = { speaking: false, speechStartedAt: 0, lastLoudAt: 0 };
  }

  function startRecorderSegment() {
    if (!active || paused || currentRecorder) return;
    chunks = [];
    utteranceStartedAt = Date.now();
    const rec = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    rec.onerror = () => {
      stopRecorderDiscard();
      onError?.(new Error('Audio capture failed. Please restart voice session.'));
    };

    currentRecorder = rec;
    rec.start(200);
    maxTimer = setTimeout(() => {
      finishUtterance();
    }, MAX_UTTERANCE_MS);
  }

  function finishUtterance() {
    clearTimeout(maxTimer);
    maxTimer = null;
    const rec = currentRecorder;
    if (!rec) return;
    currentRecorder = null;

    const capturedChunks = chunks;
    const durationSeconds = Math.max(0.2, (Date.now() - utteranceStartedAt) / 1000);
    chunks = [];
    vadState = { speaking: false, speechStartedAt: 0, lastLoudAt: 0 };

    const finalize = () => {
      if (!active || paused) return;
      const blob = new Blob(capturedChunks, {
        type: (rec.mimeType || 'audio/webm').split(';')[0],
      });
      if (blob.size >= 350) {
        onUtteranceReady?.({ blob, durationSeconds });
      }
    };

    if (rec.state === 'inactive') {
      finalize();
      return;
    }

    rec.onstop = finalize;
    try {
      rec.stop();
    } catch {
      // ignore
    }
  }

  function tickVad() {
    if (!active) return;
    if (!paused && analyser && dataArray) {
      analyser.getByteTimeDomainData(dataArray);
      let sumSq = 0;
      for (let i = 0; i < dataArray.length; i += 1) {
        const norm = (dataArray[i] - 128) / 128;
        sumSq += norm * norm;
      }
      const rms = Math.sqrt(sumSq / dataArray.length);
      const { nextState, event } = evaluateVadSample({
        rms,
        nowMs: Date.now(),
        vadState,
      });
      vadState = nextState;

      if (event === 'SPEECH_START') {
        startRecorderSegment();
        onSpeechStart?.();
      } else if (event === 'SPEECH_END') {
        finishUtterance();
      } else if (event === 'SPEECH_TOO_SHORT') {
        stopRecorderDiscard();
      }
    }
    rafTimer = setTimeout(tickVad, 110);
  }

  tickVad();

  return {
    pauseListening() {
      paused = true;
      stopRecorderDiscard();
    },
    resumeListening() {
      if (!active) return;
      paused = false;
      vadState = { speaking: false, speechStartedAt: 0, lastLoudAt: 0 };
      if (audioCtx?.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    },
    forceSubmitUtterance() {
      if (currentRecorder) finishUtterance();
    },
    destroy() {
      active = false;
      paused = true;
      clearTimeout(rafTimer);
      stopRecorderDiscard();
      stream.getTracks().forEach((track) => track.stop());
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
    },
  };
}
