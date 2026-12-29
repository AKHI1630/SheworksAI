/**
 * Browser MediaRecorder helper for SheWorks AI.
 *
 * - Requests microphone permission cleanly with friendly error messages.
 * - Enforces max 28s safety auto-stop to stay within Saaras v4 30s REST limit.
 * - Always releases all microphone tracks on stop, cancel, or error.
 * - Rejects empty/too-short recordings before upload.
 */

export const MAX_RECORDING_SECONDS = 28;

export function isMicrophoneSupported() {
  return Boolean(
    typeof window !== 'undefined' &&
      navigator?.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== 'undefined'
  );
}

function selectMimeType() {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

export async function startAudioRecording({ onAutoStop } = {}) {
  if (!isMicrophoneSupported()) {
    const err = new Error(
      'Microphone recording is not supported in this browser. Please type your message below.'
    );
    err.code = 'MIC_UNSUPPORTED';
    throw err;
  }

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    const denied =
      e?.name === 'NotAllowedError' || e?.name === 'PermissionDeniedError';
    const err = new Error(
      denied
        ? 'Microphone permission was denied. Allow microphone access or type your message below.'
        : 'Microphone is unavailable or busy. Please check your device or type below.'
    );
    err.code = denied ? 'MIC_DENIED' : 'MIC_UNAVAILABLE';
    throw err;
  }

  const mimeType = selectMimeType();
  const recorder = mimeType
    ? new MediaRecorder(stream, { mimeType })
    : new MediaRecorder(stream);

  const chunks = [];
  const startedAt = Date.now();
  let stopped = false;

  const releaseTracks = () => {
    stream.getTracks().forEach((track) => track.stop());
  };

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  const timer = setTimeout(() => {
    if (!stopped && typeof onAutoStop === 'function') {
      onAutoStop();
    }
  }, MAX_RECORDING_SECONDS * 1000);

  const stop = () =>
    new Promise((resolve, reject) => {
      if (stopped) {
        releaseTracks();
        return reject(new Error('Recording already stopped.'));
      }
      stopped = true;
      clearTimeout(timer);

      const durationSeconds = Math.max(0.1, (Date.now() - startedAt) / 1000);
      const finalize = () => {
        releaseTracks();
        const blob = new Blob(chunks, {
          type: (recorder.mimeType || 'audio/webm').split(';')[0],
        });
        if (blob.size < 250) {
          const err = new Error(
            'Recording was empty or too short. Please speak clearly and try again.'
          );
          err.code = 'EMPTY_AUDIO';
          return reject(err);
        }
        return resolve({ blob, durationSeconds });
      };

      if (recorder.state === 'inactive') {
        finalize();
        return;
      }

      recorder.onstop = finalize;
      recorder.onerror = () => {
        releaseTracks();
        reject(new Error('Audio recording failed. Please retry or type below.'));
      };
      recorder.stop();
    });

  const cancel = () => {
    stopped = true;
    clearTimeout(timer);
    try {
      if (recorder.state !== 'inactive') recorder.stop();
    } catch {
      // ignore
    }
    releaseTracks();
  };

  recorder.start(250);
  return { stop, cancel };
}
