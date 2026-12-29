import React, { useState } from 'react';
import { User, Languages, MapPin, CheckCircle2, Info } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { LANGUAGE_OPTIONS } from '../data/mockData';
import heroEntrepreneur from '../assets/hero-entrepreneur.png';

export default function SettingsPage() {
  const [name, setName] = useState('Lakshmi Devi');
  const [village, setVillage] = useState('Tenali, Guntur District');
  const [business, setBusiness] = useState('Lakshmi Homemade Pickles & Snacks');
  const [language, setLanguage] = useState('te');
  const [saved, setSaved] = useState(false);

  const selectedLangObj = LANGUAGE_OPTIONS.find((l) => l.id === language) || LANGUAGE_OPTIONS[0];

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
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
              <h2 className="text-xl font-bold text-ink">Language Preference</h2>
              <p className="text-xs text-ink-muted">
                Choose how SheWorks AI greets and guides you
              </p>
            </div>
          </div>

          <div className="grid gap-3.5">
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setLanguage(opt.id);
                    setSaved(false);
                  }}
                  className={`w-full text-left rounded-3xl border p-5 transition-all duration-200 ${
                    active
                      ? 'border-sage-500 bg-sage-50/90 shadow-card ring-2 ring-sage-200'
                      : 'border-cream-300 bg-cream-50/60 hover:bg-white hover:border-peach-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-base font-bold text-ink">{opt.label}</p>
                      <p className="text-xs text-ink-muted mt-0.5">{opt.subtitle}</p>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        active
                          ? 'border-sage-600 bg-sage-600 text-white'
                          : 'border-cream-400 bg-white'
                      }`}
                    >
                      {active && <CheckCircle2 className="h-4 w-4" />}
                    </span>
                  </div>
                  <p className="mt-3 rounded-2xl bg-white/90 border border-cream-200 px-3.5 py-2.5 text-xs font-medium text-ink-soft font-telugu">
                    {opt.sample}
                  </p>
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
              <span>Phase 1 stores preferences in UI preview state only.</span>
            </div>
          </div>

          {saved && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-sage-200 bg-sage-50 p-4 text-xs text-sage-700 animate-fade-up">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Preview updated for <strong>{name}</strong> with preferred language{' '}
                <strong>{selectedLangObj.label}</strong>. Full multi-language translation and
                account persistence will arrive in a future phase.
              </span>
            </div>
          )}
        </section>
      </form>
    </div>
  );
}
