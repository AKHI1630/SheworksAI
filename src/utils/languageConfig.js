/**
 * Language-state architecture for SheWorks AI automatic multilingual detection.
 *
 * Designed for future backend integration with:
 * - Sarvam Saaras v4 (speech-to-text + automatic language detection)
 * - Gemini (receiving detected locale + speaking style + code-mix metadata)
 * - Sarvam Bulbul TTS (gated behind explicit model/speaker support verification)
 *
 * Frontend-only rules:
 * - Default mode is ALWAYS automatic detection ('auto'), never hardcoded Telugu.
 * - Never performs fake client-side language detection or claims live Sarvam calls.
 * - Never exposes API keys.
 * - Never claims TTS supports a language/speaker unless verified by the backend.
 */

export const LANGUAGE_MODES = {
  AUTO: 'auto',
  MANUAL: 'manual',
};

export const DEFAULT_LANGUAGE_PREFERENCE = {
  mode: LANGUAGE_MODES.AUTO,
  overrideLocale: null,
};

/**
 * Reference locale metadata for display and override options.
 * `ttsVerified` stays false until confirmed at runtime by the backend against
 * the configured Sarvam Bulbul model and speaker.
 */
export const LOCALE_METADATA = {
  'te-IN': {
    code: 'te-IN',
    label: 'Telugu',
    nativeLabel: 'తెలుగు',
    ttsVerified: false,
  },
  'en-IN': {
    code: 'en-IN',
    label: 'English',
    nativeLabel: 'English',
    ttsVerified: false,
  },
  'te-en-mix': {
    code: 'te-en-mix',
    label: 'Tenglish (Telugu + English)',
    nativeLabel: 'Tenglish',
    baseBcp47: 'te-IN',
    isCodeMixed: true,
    ttsVerified: false,
  },
  'hi-IN': {
    code: 'hi-IN',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    ttsVerified: false,
  },
  'ta-IN': {
    code: 'ta-IN',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    ttsVerified: false,
  },
  'kn-IN': {
    code: 'kn-IN',
    label: 'Kannada',
    nativeLabel: 'ಕನ್ನಡ',
    ttsVerified: false,
  },
  'ml-IN': {
    code: 'ml-IN',
    label: 'Malayalam',
    nativeLabel: 'മലയാളം',
    ttsVerified: false,
  },
  'mr-IN': {
    code: 'mr-IN',
    label: 'Marathi',
    nativeLabel: 'मराठी',
    ttsVerified: false,
  },
  'bn-IN': {
    code: 'bn-IN',
    label: 'Bengali',
    nativeLabel: 'বাংলা',
    ttsVerified: false,
  },
  'gu-IN': {
    code: 'gu-IN',
    label: 'Gujarati',
    nativeLabel: 'ગુજરાતી',
    ttsVerified: false,
  },
  'pa-IN': {
    code: 'pa-IN',
    label: 'Punjabi',
    nativeLabel: 'ਪੰਜਾਬੀ',
    ttsVerified: false,
  },
  'od-IN': {
    code: 'od-IN',
    label: 'Odia',
    nativeLabel: 'ଓଡ଼ିଆ',
    ttsVerified: false,
  },
};

export const MANUAL_OVERRIDE_OPTIONS = [
  {
    id: 'te-IN',
    label: 'తెలుగు (Telugu)',
    subtitle: 'Force Telugu responses instead of automatic detection',
  },
  {
    id: 'en-IN',
    label: 'English',
    subtitle: 'Force English responses instead of automatic detection',
  },
  {
    id: 'te-en-mix',
    label: 'Tenglish (Telugu + English)',
    subtitle: 'Force everyday Telugu + English code-mixed style',
  },
];

export function getLocaleLabel(localeCode) {
  if (!localeCode) return 'Auto-detect';
  return LOCALE_METADATA[localeCode]?.label || localeCode;
}

/**
 * Empty conversation-level language context.
 * activeLocale starts strictly null (never hardcoded to Telugu).
 */
export function createEmptyLanguageContext() {
  return {
    activeLocale: null,
    speakingStyle: null, // e.g., 'conversational' | 'formal' | 'codemix'
    isCodeMixed: false,
    source: null, // 'saaras_v4_speech' | 'text_detection' | 'manual_override' | null
    detectionStatus: 'idle', // 'idle' | 'pending_backend' | 'detected' | 'override' | 'unknown'
    turnCount: 0,
    changedThisTurn: false,
    history: [],
  };
}

/**
 * Re-evaluate the conversation language on EVERY new user turn.
 *
 * When a real backend response (`providerResult`) is connected later, pass:
 * { locale, isCodeMixed, speakingStyle, source: 'saaras_v4_speech' | 'text_detection', confidence }
 *
 * When no backend detection result is available in this frontend-only preview,
 * activeLocale remains null (or retains the explicit manual override) — never fabricated.
 */
export function reEvaluateTurnLanguage({
  currentContext = createEmptyLanguageContext(),
  preference = DEFAULT_LANGUAGE_PREFERENCE,
  providerResult = null,
} = {}) {
  const nextTurn = (currentContext.turnCount || 0) + 1;

  // 1. Optional manual override from Settings always wins when explicitly enabled
  if (preference?.mode === LANGUAGE_MODES.MANUAL && preference?.overrideLocale) {
    const meta = LOCALE_METADATA[preference.overrideLocale];
    return {
      ...currentContext,
      activeLocale: preference.overrideLocale,
      speakingStyle: meta?.isCodeMixed ? 'codemix' : 'conversational',
      isCodeMixed: Boolean(meta?.isCodeMixed),
      source: 'manual_override',
      detectionStatus: 'override',
      turnCount: nextTurn,
      changedThisTurn: currentContext.activeLocale !== preference.overrideLocale,
      history: [
        ...currentContext.history,
        { turn: nextTurn, locale: preference.overrideLocale, source: 'manual_override' },
      ],
    };
  }

  // 2. Real backend-detected language (future Saaras v4 / text detector)
  if (providerResult?.locale) {
    const prevLocale = currentContext.activeLocale;
    const changed = Boolean(prevLocale && prevLocale !== providerResult.locale);
    return {
      ...currentContext,
      activeLocale: providerResult.locale,
      speakingStyle: providerResult.speakingStyle || (providerResult.isCodeMixed ? 'codemix' : 'conversational'),
      isCodeMixed: Boolean(providerResult.isCodeMixed),
      source: providerResult.source || 'saaras_v4_speech',
      detectionStatus: 'detected',
      turnCount: nextTurn,
      changedThisTurn: changed,
      history: [
        ...currentContext.history,
        {
          turn: nextTurn,
          locale: providerResult.locale,
          source: providerResult.source || 'saaras_v4_speech',
          isCodeMixed: Boolean(providerResult.isCodeMixed),
        },
      ],
    };
  }

  // 3. Frontend-only milestone: NO fake detection! Clearly mark pending backend.
  return {
    ...currentContext,
    activeLocale: currentContext.activeLocale,
    source: currentContext.source,
    detectionStatus: 'pending_backend',
    turnCount: nextTurn,
    changedThisTurn: false,
    history: [
      ...currentContext.history,
      { turn: nextTurn, locale: null, source: 'pending_backend' },
    ],
  };
}

/**
 * Build the structured language contract to pass downstream to Gemini and
 * Sarvam Bulbul TTS once the backend is connected.
 */
export function buildDownstreamLanguagePayload({ languageContext, preference }) {
  const isManual =
    preference?.mode === LANGUAGE_MODES.MANUAL && Boolean(preference?.overrideLocale);
  const rawLocale = isManual ? preference.overrideLocale : languageContext?.activeLocale || null;
  const meta = rawLocale ? LOCALE_METADATA[rawLocale] : null;

  return {
    mode: isManual ? LANGUAGE_MODES.MANUAL : LANGUAGE_MODES.AUTO,
    detectedLocale: rawLocale,
    bcp47: meta?.baseBcp47 || rawLocale || null, // null signals Saaras v4 auto-detect ('unknown')
    isCodeMixed: Boolean(languageContext?.isCodeMixed || meta?.isCodeMixed),
    speakingStyle: languageContext?.speakingStyle || null,
    detectionSource: isManual ? 'manual_override' : languageContext?.source || null,
    requiresTtsSupportCheck: true,
  };
}

/**
 * Strictly verify whether Sarvam Bulbul TTS supports playback for the given
 * locale + configured model + speaker. Never pretends an unverified language works.
 *
 * `verifiedLocales` must come from the live backend capability check.
 */
export function verifyTtsPlaybackSupport({
  locale,
  configuredModel = null,
  configuredSpeaker = null,
  verifiedLocales = [],
} = {}) {
  if (!locale) {
    return {
      supported: false,
      reason: 'No language detected yet. Reply will be shown as text.',
      fallback: 'text',
    };
  }

  const normalized = LOCALE_METADATA[locale]?.baseBcp47 || locale;

  if (!configuredModel || !configuredSpeaker || !Array.isArray(verifiedLocales) || verifiedLocales.length === 0) {
    return {
      supported: false,
      reason:
        'Sarvam Bulbul model and speaker support for this language have not been verified by the backend yet.',
      fallback: 'text',
    };
  }

  if (!verifiedLocales.includes(normalized)) {
    return {
      supported: false,
      reason: `Configured TTS voice (${configuredSpeaker}) does not list verified support for ${getLocaleLabel(normalized)}.`,
      fallback: 'text',
    };
  }

  return {
    supported: true,
    locale: normalized,
    model: configuredModel,
    speaker: configuredSpeaker,
    fallback: null,
  };
}
