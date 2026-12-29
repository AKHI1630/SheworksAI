import React, { useState } from 'react';
import { User, Languages, MapPin, CheckCircle2, Info, Sparkles, Download, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useLanguagePreference } from '../context/LanguageContext';
import {
  deleteAccountDataApi,
  exportAccountDataApi,
  saveMemoryProfile,
} from '../services/memoryApi';
import {
  LANGUAGE_MODES,
  MANUAL_OVERRIDE_OPTIONS,
  getLocaleLabel,
} from '../utils/languageConfig';
import heroEntrepreneur from '../assets/hero-entrepreneur.png';

export default function SettingsPage() {
  const { user, accessToken } = useAuth();
  const { languagePreference, setAutoMode, setManualOverride } = useLanguagePreference();
  const [name, setName] = useState('Lakshmi Devi');
  const [village, setVillage] = useState('Tenali, Guntur District');
  const [business, setBusiness] = useState('Lakshmi Homemade Pickles & Snacks');
  const [saved, setSaved] = useState(false);
  const [privacyNotice, setPrivacyNotice] = useState('');

  const selectedLabel =
    languagePreference.mode === LANGUAGE_MODES.AUTO
      ? 'Automatic detection (default)'
      : `Manual override: ${getLocaleLabel(languagePreference.overrideLocale)}`;

  const handleSave = async (e) => {
    e.preventDefault();
    if (user && accessToken) {
      const res = await saveMemoryProfile(accessToken, {
        preferredName: name,
        location: village,
        languagePreference:
          languagePreference.mode === LANGUAGE_MODES.AUTO
            ? 'auto'
            : languagePreference.overrideLocale,
        businessGoals: business,
      });
      setPrivacyNotice(res.ok ? 'Profile saved to your account.' : res.message);
    }
    setSaved(true);
  };

  const handleExport = async () => {
    if (!user || !accessToken) {
      setPrivacyNotice(
        'Currently running in guest mode: your data lives only in local application state and is not stored in a cloud database yet.'
      );
      return;
    }
    const res = await exportAccountDataApi(accessToken);
    if (!res.ok) {
      setPrivacyNotice(res.message);
      return;
    }
    const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sheworks-ai-my-data.json';
    a.click();
    URL.revokeObjectURL(url);
    setPrivacyNotice('Exported your saved Business Growth Memory as JSON.');
  };

  const handleDeleteData = async () => {
    if (!user || !accessToken) {
      setPrivacyNotice(
        'Currently running in guest mode: refreshing the page automatically clears local session changes.'
      );
      return;
    }
    const confirmed = window.confirm(
      'Permanently delete ALL saved SheWorks AI profiles, daily summaries, scheme progress, document statuses, and growth actions for your account?'
    );
    if (!confirmed) return;
    const res = await deleteAccountDataApi(accessToken);
    setPrivacyNotice(
      res.ok ? 'All saved business memory has been deleted.' : res.message
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="SETTINGS • సెట్టింగ్స్"
        badgeClass="bg-peach-100 text-peach-600"
        title="Profile & Language Settings"
        telugu="మీ వివరాలు మరియు భాష ఎంపికను మార్చుకోండి"
        description="Choose your preferred language style — Telugu, English, or Tenglish — and update your basic entrepreneur profile for the Phase 1 prototype."
        illustration={heroEntrepreneur}
        illustrationAlt="Indian woman entrepreneur speaking on her smartphone"
      />

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Profile Card */}
        <section className="cream-card p-6 sm:p-8 lg:col-span-5 space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-100 text-sage-600">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-ink">Entrepreneur Profile</h2>
              <p className="text-xs text-ink-muted">Basic local details (sample only)</p>
            </div>
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-xs font-bold text-ink-muted mb-1.5">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSaved(false);
              }}
              className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm font-medium text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>

          <div>
            <label
              htmlFor="profile-business"
              className="block text-xs font-bold text-ink-muted mb-1.5"
            >
              Business Name
            </label>
            <input
              id="profile-business"
              type="text"
              value={business}
              onChange={(e) => {
                setBusiness(e.target.value);
                setSaved(false);
              }}
              className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm font-medium text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>

          <div>
            <label
              htmlFor="profile-village"
              className="block text-xs font-bold text-ink-muted mb-1.5"
            >
              Village / Town &amp; District
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle" />
              <input
                id="profile-village"
                type="text"
                value={village}
                onChange={(e) => {
                  setVillage(e.target.value);
                  setSaved(false);
                }}
                className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 pl-10 pr-4 py-3 text-sm font-medium text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>
          </div>
        </section>

        {/* Language Preference Card */}
        <section className="cream-card p-6 sm:p-8 lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-peach-100 text-peach-600">
              <Languages className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-ink">Language Detection &amp; Override</h2>
              <p className="text-xs text-ink-muted">
                Automatic detection is the default; manual override is optional
              </p>
            </div>
          </div>

          {/* Default: Automatic Multilingual Detection */}
          <button
            type="button"
            onClick={() => {
              setAutoMode();
              setSaved(false);
            }}
            className={`w-full text-left rounded-3xl border p-5 transition-all duration-200 ${
              languagePreference.mode === LANGUAGE_MODES.AUTO
                ? 'border-sage-500 bg-sage-50/90 shadow-card ring-2 ring-sage-200'
                : 'border-cream-300 bg-cream-50/60 hover:bg-white hover:border-peach-200'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-bold text-ink">Automatic Detection</p>
                  <span className="pill-badge bg-sage-100 text-sage-700 text-[10px]">
                    <Sparkles className="h-3 w-3" /> Default
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-1">
                  Speak or type in any supported language. Once connected to Sarvam Saaras v4, each
                  turn&apos;s language and code-mixing style are detected automatically and
                  re-evaluated on every message.
                </p>
              </div>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  languagePreference.mode === LANGUAGE_MODES.AUTO
                    ? 'border-sage-600 bg-sage-600 text-white'
                    : 'border-cream-400 bg-white'
                }`}
              >
                {languagePreference.mode === LANGUAGE_MODES.AUTO && (
                  <CheckCircle2 className="h-4 w-4" />
                )}
              </span>
            </div>
          </button>

          {/* Optional Manual Override */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Optional Manual Override
            </p>
            {MANUAL_OVERRIDE_OPTIONS.map((opt) => {
              const active =
                languagePreference.mode === LANGUAGE_MODES.MANUAL &&
                languagePreference.overrideLocale === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setManualOverride(opt.id);
                    setSaved(false);
                  }}
                  className={`w-full text-left rounded-3xl border p-4 transition-all duration-200 ${
                    active
                      ? 'border-peach-400 bg-peach-50/90 shadow-card ring-2 ring-peach-200'
                      : 'border-cream-300 bg-cream-50/60 hover:bg-white hover:border-peach-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-ink">{opt.label}</p>
                      <p className="text-xs text-ink-muted mt-0.5">{opt.subtitle}</p>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        active
                          ? 'border-peach-500 bg-peach-500 text-white'
                          : 'border-cream-400 bg-white'
                      }`}
                    >
                      {active && <CheckCircle2 className="h-4 w-4" />}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button type="submit" className="btn-primary px-7 py-3">
              Save Preferences (Preview)
            </button>
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Info className="h-4 w-4 shrink-0" />
              <span>Stored in local React state only — no backend persistence yet.</span>
            </div>
          </div>

          {saved && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-sage-200 bg-sage-50 p-4 text-xs text-sage-700 animate-fade-up">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Preferences updated for <strong>{name}</strong> ({selectedLabel}).
                {user
                  ? ' Synced with your account.'
                  : ' Stored in local application state only and may not survive a page refresh.'}
              </span>
            </div>
          )}

          {/* Privacy Controls: Export & Delete Saved Memory */}
          <div className="pt-4 border-t border-cream-200 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Privacy &amp; Data Controls
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={handleExport} className="btn-secondary py-2 px-4 text-xs">
                <Download className="h-3.5 w-3.5" />
                <span>Export My Data</span>
              </button>
              <button
                type="button"
                onClick={handleDeleteData}
                className="inline-flex items-center gap-1.5 rounded-full border border-peach-300 bg-peach-50 px-4 py-2 text-xs font-semibold text-peach-600 hover:bg-peach-100 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Saved Data</span>
              </button>
            </div>
            {privacyNotice && (
              <p className="text-xs text-ink-soft">{privacyNotice}</p>
            )}
          </div>
        </section>
      </form>
    </div>
  );
}
