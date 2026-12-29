import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Languages,
  MapPin,
  CheckCircle2,
  Sparkles,
  Download,
  Trash2,
  LogOut,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useLanguagePreference } from '../context/LanguageContext';
import {
  deleteAccountDataApi,
  exportAccountDataApi,
  getMemoryProfile,
  saveMemoryProfile,
} from '../services/memoryApi';
import {
  LANGUAGE_MODES,
  MANUAL_OVERRIDE_OPTIONS,
  getLocaleLabel,
} from '../utils/languageConfig';
import heroEntrepreneur from '../assets/hero-entrepreneur.png';

export default function SettingsPage() {
  const { user, isGuest, accessToken, signOut } = useAuth();
  const { languagePreference, setAutoMode, setManualOverride } = useLanguagePreference();
  const [name, setName] = useState('');
  const [village, setVillage] = useState('');
  const [business, setBusiness] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    getMemoryProfile(accessToken).then((res) => {
      if (!active || !res.ok || !res.profile) return;
      setName(res.profile.preferred_name || user?.full_name || '');
      setVillage(res.profile.location || '');
      setBusiness(res.profile.business_goals || '');
      setDirty(false);
    });
    return () => {
      active = false;
    };
  }, [accessToken, user?.full_name]);

  const selectedLabel =
    languagePreference.mode === LANGUAGE_MODES.AUTO
      ? 'Automatic detection (default)'
      : `Manual override: ${getLocaleLabel(languagePreference.overrideLocale)}`;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user || !accessToken) {
      setNotice({ type: 'error', text: 'No active database session available to save profile.' });
      return;
    }
    setSaving(true);
    try {
      const res = await saveMemoryProfile(accessToken, {
        preferredName: name,
        location: village,
        languagePreference:
          languagePreference.mode === LANGUAGE_MODES.AUTO
            ? 'auto'
            : languagePreference.overrideLocale,
        businessGoals: business,
      });
      if (!res.ok) {
        setNotice({ type: 'error', text: res.message || 'Could not save profile.' });
        return;
      }
      setDirty(false);
      setNotice({ type: 'success', text: `Profile & preferences saved (${selectedLabel}).` });
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    if (!user || !accessToken) {
      setNotice({ type: 'error', text: 'No active database session available to export data.' });
      return;
    }
    const res = await exportAccountDataApi(accessToken);
    if (!res.ok) {
      setNotice({ type: 'error', text: res.message });
      return;
    }
    const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sheworks-ai-my-data.json';
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ type: 'success', text: 'Exported your saved Business Growth Memory as JSON.' });
  };

  const handleDeleteData = async () => {
    if (!user || !accessToken) return;
    const confirmed = window.confirm(
      'Permanently delete ALL saved SheWorks AI profiles, daily summaries, scheme progress, document statuses, and growth actions for your current session?'
    );
    if (!confirmed) return;
    const res = await deleteAccountDataApi(accessToken);
    setNotice({
      type: res.ok ? 'success' : 'error',
      text: res.ok ? 'All saved business memory has been deleted.' : res.message,
    });
  };

  const handleLogout = async () => {
    const promptText = dirty
      ? 'You have unsaved profile edits. Log out anyway?'
      : isGuest
      ? 'Resetting this guest session will create a new blank guest session. Consider upgrading to a permanent account first to keep your records. Continue?'
      : 'Log out of your account and continue as a guest?';
    if (!window.confirm(promptText)) return;
    await signOut();
    setDirty(false);
    setNotice({ type: 'success', text: 'Logged out. You are now browsing in a fresh guest session.' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="SETTINGS • సెట్టింగ్స్"
        badgeClass="bg-peach-100 text-peach-600"
        title="Profile & Account Settings"
        telugu="మీ ఖాతా, వివరాలు మరియు భాష ఎంపిక"
        description="Manage your guest or permanent account, language preferences, and saved business memory."
        illustration={heroEntrepreneur}
        illustrationAlt="Indian woman entrepreneur speaking on her smartphone"
      />

      {/* Account Status Card */}
      <section className="rounded-3xl bg-white p-6 sm:p-7 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-base font-bold text-ink">
              {user && !isGuest ? user.email || 'Permanent Account' : 'Guest Session'}
            </p>
            <p className="text-xs text-ink-muted mt-0.5">
              {user && !isGuest
                ? 'Your saved records are permanently tied to your account.'
                : 'Upgrade your guest session to a permanent email/password account without losing any saved records.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {isGuest && (
            <Link to="/signup" className="btn-primary py-2.5 px-5 text-xs">
              <UserPlus className="h-4 w-4" />
              <span>Save Guest Account</span>
            </Link>
          )}
          <button type="button" onClick={handleLogout} className="btn-secondary py-2.5 px-5 text-xs">
            <LogOut className="h-4 w-4" />
            <span>{isGuest ? 'Reset Guest Session' : 'Logout'}</span>
          </button>
        </div>
      </section>

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Profile Card */}
        <section className="cream-card p-6 sm:p-8 lg:col-span-5 space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-100 text-sage-600">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-ink">Entrepreneur Profile</h2>
              <p className="text-xs text-ink-muted">Saved to your private Supabase profile</p>
            </div>
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-xs font-bold text-ink-muted mb-1.5">
              Preferred Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setDirty(true);
              }}
              placeholder="Enter your name"
              className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm font-medium text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>

          <div>
            <label
              htmlFor="profile-business"
              className="block text-xs font-bold text-ink-muted mb-1.5"
            >
              Business Name or Goal
            </label>
            <input
              id="profile-business"
              type="text"
              value={business}
              onChange={(e) => {
                setBusiness(e.target.value);
                setDirty(true);
              }}
              placeholder="Optional business name or goal"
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
                  setDirty(true);
                }}
                placeholder="Optional location"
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

          <button
            type="button"
            onClick={() => {
              setAutoMode();
              setDirty(true);
            }}
            className={`w-full text-left rounded-3xl p-5 transition-colors ${
              languagePreference.mode === LANGUAGE_MODES.AUTO
                ? 'bg-sage-50 ring-2 ring-sage-300'
                : 'bg-cream-50 hover:bg-cream-100'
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
                  Speak or type in any supported language. Each turn is detected automatically via
                  Sarvam Saaras v4.
                </p>
              </div>
              {languagePreference.mode === LANGUAGE_MODES.AUTO && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-sage-600" />
              )}
            </div>
          </button>

          <div className="space-y-2.5">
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
                    setDirty(true);
                  }}
                  className={`w-full text-left rounded-2xl p-4 transition-colors ${
                    active ? 'bg-peach-50 ring-2 ring-peach-300' : 'bg-cream-50 hover:bg-cream-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-ink">{opt.label}</p>
                      <p className="text-xs text-ink-muted mt-0.5">{opt.subtitle}</p>
                    </div>
                    {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-peach-500" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button type="submit" disabled={saving} className="btn-primary px-7 py-3 disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>

          {notice.text && (
            <div
              role="alert"
              className={`rounded-2xl p-4 text-xs ${
                notice.type === 'error'
                  ? 'bg-peach-50 text-peach-600'
                  : 'bg-sage-50 text-sage-700'
              }`}
            >
              {notice.text}
            </div>
          )}

          {/* Privacy Controls */}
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
                className="inline-flex items-center gap-1.5 rounded-full bg-peach-50 px-4 py-2 text-xs font-semibold text-peach-600 hover:bg-peach-100 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Saved Data</span>
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
