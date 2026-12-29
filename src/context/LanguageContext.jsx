import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  DEFAULT_LANGUAGE_PREFERENCE,
  LANGUAGE_MODES,
} from '../utils/languageConfig';

const LanguageContext = createContext(null);

/**
 * Holds the user's optional manual language override.
 * Default is ALWAYS automatic multilingual detection (mode: 'auto').
 * Stored in local React memory only (no persistence claimed in frontend milestone).
 */
export function LanguageProvider({ children }) {
  const [preference, setPreference] = useState(DEFAULT_LANGUAGE_PREFERENCE);

  const setAutoMode = () => {
    setPreference({ mode: LANGUAGE_MODES.AUTO, overrideLocale: null });
  };

  const setManualOverride = (localeCode) => {
    if (!localeCode) {
      setAutoMode();
      return;
    }
    setPreference({ mode: LANGUAGE_MODES.MANUAL, overrideLocale: localeCode });
  };

  const value = useMemo(
    () => ({
      languagePreference: preference,
      isManualOverride:
        preference.mode === LANGUAGE_MODES.MANUAL && Boolean(preference.overrideLocale),
      setAutoMode,
      setManualOverride,
    }),
    [preference]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguagePreference() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguagePreference must be used within a LanguageProvider');
  }
  return ctx;
}
