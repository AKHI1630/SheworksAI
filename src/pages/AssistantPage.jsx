import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Mic,
  Send,
  RotateCcw,
  Menu,
  X,
  Home,
  LayoutDashboard,
  Sparkles,
  ClipboardList,
  TrendingUp,
  FileBarChart2,
  Settings,
  Volume2,
  AlertCircle,
  Loader2,
  Eye,
  Languages,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { AudioWave } from '../components/AudioWave';
import { MugguCorner } from '../components/MugguDecor';
import { DynamicAnswerPanel } from '../components/assistant/DynamicAnswerPanel';
import { useLanguagePreference } from '../context/LanguageContext';
import {
  buildDownstreamLanguagePayload,
  createEmptyLanguageContext,
  getLocaleLabel,
  reEvaluateTurnLanguage,
  verifyTtsPlaybackSupport,
} from '../utils/languageConfig';
import { getStarterBusinessRecommendations } from '../utils/businessRecommendations';
import { getTodayLocalISO } from '../utils/dailySummary';

const MENU_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/start', label: 'Start a Business', icon: Sparkles },
  { to: '/run', label: 'Manage Business', icon: ClipboardList },
  { to: '/grow', label: 'Grow Business', icon: TrendingUp },
  { to: '/reports', label: 'Business Reports', icon: FileBarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const STATUS_META = {
  idle: { label: 'Ready', dot: 'bg-sage-500', pill: 'bg-sage-100 text-sage-700' },
  listening: { label: 'Listening', dot: 'bg-peach-500 animate-ping', pill: 'bg-peach-100 text-peach-600' },
  processing: { label: 'Processing', dot: 'bg-ochre-400 animate-pulse', pill: 'bg-ochre-100 text-ochre-500' },
  speaking: { label: 'Speaking', dot: 'bg-sage-600 animate-pulse', pill: 'bg-sage-100 text-sage-700' },
  error: { label: 'Unavailable', dot: 'bg-peach-600', pill: 'bg-peach-100 text-peach-600' },
};

// Strictly placeholder DEMO DATA used ONLY when the user explicitly clicks a layout preview button.
// Contains NO real government scheme names, NO invented benefits, NO fake URLs.
const DEMO_SCHEME = {
  id: 'demo-placeholder-scheme',
  title: '[DEMO] Sample Scheme Placeholder',
  summary:
    'Placeholder card for testing layout only. Real government scheme details will come from verified source records.',
  description:
    'This DEMO DATA placeholder shows how verified scheme details will appear inside the Dynamic Answer Panel once the curated official knowledge base is connected.',
  isDemo: true,
  source: {
    isDemo: true,
    verificationStatus: 'unverified',
    authority: '[Demo Authority Placeholder]',
    lastVerified: 'Not verified (layout preview)',
    officialUrl: '',
  },
};

const DEMO_CRITERIA = [
  {
    id: 'demo-crit-1',
    label: '[DEMO] Sample yes/no published condition',
    publishedRule: 'Placeholder demonstrating an editable criterion with saved-profile provenance.',
    inputType: 'boolean',
    value: true,
    status: 'matches',
    provenance: 'From your saved profile (DEMO)',
  },
  {
    id: 'demo-crit-2',
    label: '[DEMO] Sample condition requiring confirmation',
    publishedRule: 'Placeholder demonstrating an item that cannot be inferred from business records.',
    inputType: 'boolean',
    value: null,
    status: 'needs_confirmation',
    provenance: 'Not yet confirmed',
    caution:
      'Reminder: Estimated business profit, sales, and money received are never used as household income or official annual turnover.',
  },
  {
    id: 'demo-crit-3',
    label: '[DEMO] Sample unprovided detail',
    publishedRule: 'Placeholder demonstrating how missing data remains explicitly Unknown.',
    inputType: 'text',
    value: '',
    status: 'unknown',
    provenance: 'Not yet provided',
  },
  {
    id: 'demo-crit-4',
    label: '[DEMO] Sample non-matching condition',
    publishedRule: 'Placeholder demonstrating the "Does not match" state.',
    inputType: 'boolean',
    value: false,
    status: 'does_not_match',
    provenance: 'Edited by you (DEMO)',
  },
];

const DEMO_DOCUMENTS = [
  {
    id: 'demo-doc-1',
    name: '[DEMO] Sample identity document placeholder',
    notes: 'Document possession is never assumed from profile fields.',
    status: 'have',
  },
  {
    id: 'demo-doc-2',
    name: '[DEMO] Sample certificate placeholder',
    notes: 'Mark honestly whether you have this document or still need it.',
    status: 'need',
  },
  {
    id: 'demo-doc-3',
    name: '[DEMO] Sample optional/unclear document placeholder',
    notes: 'Shown when the official source requirement needs confirmation.',
    status: 'unclear',
  },
];

const DEMO_STEPS = [
  {
    id: 'demo-step-1',
    title: '[DEMO] Review official portal instructions',
    detail: 'Placeholder ordered step showing an online destination channel.',
    channel: 'online',
    officialUrl: '',
  },
  {
    id: 'demo-step-2',
    title: '[DEMO] Visit authorised local service centre if specified',
    detail: 'Displayed only when the official source lists an in-person option.',
    channel: 'service_centre',
    officialUrl: '',
  },
  {
    id: 'demo-step-3',
    title: '[DEMO] Submit directly on the official portal or office',
    detail: 'SheWorks AI does not submit applications on your behalf.',
    channel: 'office',
    officialUrl: '',
  },
];

function getPromptPlaceholder() {
  return 'Type in any language (business ideas, schemes, eligibility, or daily summary)...';
}

export default function AssistantPage() {
  const { languagePreference, isManualOverride, setAutoMode } = useLanguagePreference();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDemoControls, setShowDemoControls] = useState(false);
  const [languageContext, setLanguageContext] = useState(() => createEmptyLanguageContext());
  const [voiceState, setVoiceState] = useState('idle'); // idle | listening | processing | speaking | error
  const [textInput, setTextInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [panelState, setPanelState] = useState('empty');
  const [panelPayload, setPanelPayload] = useState({});
  const [criteria, setCriteria] = useState(DEMO_CRITERIA);
  const [documents, setDocuments] = useState(DEMO_DOCUMENTS);
  const [voiceNotice, setVoiceNotice] = useState('');

  const menuRef = useRef(null);

  // Close simple menu on Escape or outside click for clean keyboard UX
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleNewConversation = () => {
    setMessages([]);
    setPanelState('empty');
    setPanelPayload({});
    setLanguageContext(createEmptyLanguageContext());
    setVoiceState('idle');
    setVoiceNotice('');
    setTextInput('');
  };

  // Transparent frontend-only mic interaction — NEVER fakes speech recognition or language detection!
  const handleMicClick = () => {
    const ttsCheck = verifyTtsPlaybackSupport({
      locale: isManualOverride ? languagePreference.overrideLocale : languageContext.activeLocale,
    });
    setVoiceState('error');
    setVoiceNotice(
      `Live Sarvam Saaras v4 automatic language detection and speech transcription are not connected yet in this frontend preview. ${ttsCheck.reason} Please type your question below.`
    );
  };

  const handleSendText = (e) => {
    e.preventDefault();
    const query = textInput.trim();
    if (!query) return;

    setTextInput('');
    setVoiceNotice('');
    setVoiceState('idle');

    // Re-evaluate language context on EVERY turn (no fake client detection; awaits backend result)
    const nextLangCtx = reEvaluateTurnLanguage({
      currentContext: languageContext,
      preference: languagePreference,
      providerResult: null,
    });
    const downstreamLang = buildDownstreamLanguagePayload({
      languageContext: nextLangCtx,
      preference: languagePreference,
    });
    setLanguageContext(nextLangCtx);

    const turnMeta = isManualOverride
      ? `Override: ${getLocaleLabel(downstreamLang.detectedLocale)}`
      : 'Language detection awaits backend';

    const lower = query.toLowerCase();
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: query, meta: turnMeta },
    ]);

    // 1. Daily summary review workflow trigger (no fake speech extraction)
    if (/daily summary|sales|expense|received|అమ్మకాలు|ఖర్చులు|సారాంశం/.test(lower)) {
      const reply =
        'Opened the daily summary review form below. Please review or enter your figures before saving (local React state only).';
      setMessages((prev) => [...prev, { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply }]);
      setPanelState('daily_summary_review');
      setPanelPayload({
        dailySummaryDraft: {
          date: getTodayLocalISO(),
          totalSales: '',
          moneyReceived: '',
          totalExpenses: '',
          notes: '',
        },
      });
      return;
    }

    // 2. Starter business ideas -> reuse existing Start categories cleanly
    const recs = getStarterBusinessRecommendations({ query });
    if (recs.length > 0) {
      const reply = `Showing ${recs.length} existing starter business ${
        recs.length === 1 ? 'category' : 'categories'
      } from SheWorks AI below.`;
      setMessages((prev) => [...prev, { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply }]);
      setPanelState('business_recommendations');
      setPanelPayload({ recommendations: recs, queryLabel: query });
      return;
    }

    // 3. Government schemes / eligibility / docs / application -> honest no_result (NEVER fabricate!)
    if (/scheme|eligib|document|apply|government|loan|subsidy|పథకం|అర్హత|పత్రాలు|దరఖాస్తు/.test(lower)) {
      const reply =
        'Verified government scheme records are not connected yet in this frontend preview, so I cannot display real scheme names, eligibility, documents, or official URLs.';
      setMessages((prev) => [...prev, { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply }]);
      setPanelState('no_result');
      setPanelPayload({
        title: 'No verified scheme source connected yet',
        message:
          'SheWorks AI only shows government schemes, eligibility rules, documents, and official links from verified source records. Use the optional DEMO DATA layout preview below if you want to inspect the panel UI states.',
      });
      return;
    }

    // 4. Fallback honest no_result
    const reply =
      'I can currently preview existing starter business categories, the daily summary review form, or empty/state layouts. Try asking about "business ideas", "pickles", "tailoring", "snacks", or "daily summary".';
    setMessages((prev) => [...prev, { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply }]);
    setPanelState('no_result');
    setPanelPayload({
      title: 'No matching preview content',
      message:
        'Try asking about business ideas, pickles, tailoring, snacks, or daily summary — or ask about government schemes to see the honest empty/no-result handling.',
    });
  };

  // Optional DEMO DATA state switcher for layout testing only
  const openDemoState = (state) => {
    setVoiceNotice('');
    if (state === 'empty') {
      setPanelState('empty');
      setPanelPayload({});
      return;
    }
    if (state === 'loading') {
      setPanelState('loading');
      setPanelPayload({ isDemo: true, message: 'Previewing loading state...' });
      return;
    }
    if (state === 'no_result') {
      setPanelState('no_result');
      setPanelPayload({ isDemo: true });
      return;
    }
    if (state === 'error') {
      setPanelState('error');
      setPanelPayload({
        isDemo: true,
        title: 'Preview error state',
        message: 'Example of how connection or source errors are presented safely.',
      });
      return;
    }
    if (state === 'business_recommendations') {
      setPanelState('business_recommendations');
      setPanelPayload({
        recommendations: getStarterBusinessRecommendations({ query: 'business ideas' }),
        queryLabel: 'Demo preview',
      });
      return;
    }
    if (state === 'scheme_results') {
      setPanelState('scheme_results');
      setPanelPayload({ isDemo: true, schemes: [DEMO_SCHEME] });
      return;
    }
    if (state === 'scheme_details') {
      setPanelState('scheme_details');
      setPanelPayload({ isDemo: true, selectedScheme: DEMO_SCHEME });
      return;
    }
    if (state === 'eligibility_checklist') {
      setPanelState('eligibility_checklist');
      setPanelPayload({ isDemo: true, source: DEMO_SCHEME.source, criteria });
      return;
    }
    if (state === 'document_checklist') {
      setPanelState('document_checklist');
      setPanelPayload({ isDemo: true, source: DEMO_SCHEME.source, documents });
      return;
    }
    if (state === 'application_instructions') {
      setPanelState('application_instructions');
      setPanelPayload({ isDemo: true, source: DEMO_SCHEME.source, steps: DEMO_STEPS });
    }
  };

  const handleCriterionChange = (id, updated) => {
    setCriteria((prev) => {
      const next = prev.map((c) => (c.id === id ? updated : c));
      if (panelState === 'eligibility_checklist') {
        setPanelPayload((p) => ({ ...p, criteria: next }));
      }
      return next;
    });
  };

  const handleDocumentStatusChange = (id, status) => {
    setDocuments((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, status } : d));
      if (panelState === 'document_checklist') {
        setPanelPayload((p) => ({ ...p, documents: next }));
      }
      return next;
    });
  };

  const meta = STATUS_META[voiceState] || STATUS_META.idle;

  return (
    <div className="min-h-screen bg-cream-100 paper-grain text-ink flex flex-col">
      {/* Minimal Top Bar (replaces full global Navbar & Footer on /assistant) */}
      <header className="sticky top-0 z-30 border-b border-cream-300/70 bg-cream-100/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="focus:outline-none focus:ring-2 focus:ring-sage-400 rounded-xl"
            aria-label="SheWorks AI Home"
          >
            <BrandMark size="sm" />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNewConversation}
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft shadow-sm hover:bg-peach-50 hover:text-ink transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New conversation</span>
              <span className="sm:hidden">New</span>
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Open navigation menu"
                className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-sm hover:bg-sage-50 transition-colors"
              >
                {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                <span>Menu</span>
              </button>

              {menuOpen && (
                <nav
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-cream-300 bg-cream-50/98 backdrop-blur-md p-2 shadow-lift animate-fade-up"
                >
                  {MENU_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-ink-soft hover:bg-white hover:text-sage-700 transition-colors"
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Voice-First Focus Column */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-10 space-y-6">
        {/* Voice Stage Card */}
        <section className="relative overflow-hidden rounded-[2rem] border border-cream-300/90 bg-gradient-to-b from-cream-50 via-[#FCF8EF] to-[#F7F1E5] shadow-soft px-5 py-8 sm:px-8 sm:py-10 text-center">
          <MugguCorner className="pointer-events-none absolute top-1 left-1 w-16 h-16 sm:w-24 sm:h-24 opacity-60" />
          <MugguCorner
            flipX
            className="pointer-events-none absolute top-1 right-1 w-16 h-16 sm:w-24 sm:h-24 opacity-60"
          />

          <div className="relative z-10 flex flex-col items-center">
            <BrandMark size="md" showTagline className="items-center" />

            {/* Automatic Multilingual Detection Status (no manual selection required) */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {isManualOverride ? (
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-peach-200 bg-peach-50/90 px-4 py-1.5 text-xs font-semibold text-peach-600 shadow-sm">
                  <Languages className="h-3.5 w-3.5 shrink-0" />
                  <span>Manual override: {getLocaleLabel(languagePreference.overrideLocale)}</span>
                  <button
                    type="button"
                    onClick={setAutoMode}
                    className="underline hover:text-ink transition-colors"
                  >
                    Use Auto
                  </button>
                </div>
              ) : (
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-sage-200 bg-white/90 px-4 py-1.5 text-xs font-semibold text-sage-700 shadow-sm">
                  <Languages className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {languageContext.activeLocale
                      ? `Detected: ${getLocaleLabel(languageContext.activeLocale)}`
                      : 'Automatic language detection (default)'}
                  </span>
                  <span className="text-ink-subtle font-normal">•</span>
                  <Link to="/settings" className="text-ink-muted hover:text-sage-700 underline">
                    Override in Settings
                  </Link>
                </div>
              )}
            </div>

            {/* Voice State Pill */}
            <div className="mt-6">
              <span className={`pill-badge ${meta.pill}`}>
                <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                <span>{meta.label}</span>
              </span>
            </div>

            {/* Central Mic + Waveform */}
            <div className="mt-4 flex items-center justify-center gap-5 sm:gap-8">
              <div
                className={
                  voiceState === 'listening' || voiceState === 'speaking'
                    ? 'opacity-100 transition-opacity'
                    : 'opacity-40 transition-opacity'
                }
              >
                <AudioWave variant="sage" compact barWidth={4} />
              </div>

              <button
                type="button"
                onClick={handleMicClick}
                aria-label="Voice microphone control (frontend preview)"
                className={`relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full text-white shadow-lift transition-all focus:outline-none focus:ring-4 focus:ring-sage-200 ${
                  voiceState === 'listening'
                    ? 'bg-peach-500 hover:bg-peach-600'
                    : 'bg-sage-600 hover:bg-sage-700 hover:scale-105'
                }`}
              >
                {voiceState === 'processing' ? (
                  <Loader2 className="h-10 w-10 animate-spin" />
                ) : voiceState === 'speaking' ? (
                  <Volume2 className="h-10 w-10" />
                ) : (
                  <Mic className="h-10 w-10" />
                )}
              </button>

              <div
                className={
                  voiceState === 'listening' || voiceState === 'speaking'
                    ? 'opacity-100 transition-opacity'
                    : 'opacity-40 transition-opacity'
                }
              >
                <AudioWave variant="peach" compact barWidth={4} />
              </div>
            </div>

            <p className="mt-4 text-xs text-ink-muted max-w-md">
              Just speak or type naturally in your preferred language — no manual selection needed.
              Live Sarvam Saaras v4 detection and verified Bulbul TTS playback connect with the
              backend in the next milestone.
            </p>

            {voiceNotice && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-2xl border border-peach-200 bg-peach-50 px-4 py-3 text-left text-xs text-peach-600 max-w-lg"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{voiceNotice}</span>
              </div>
            )}

            {/* Conversation Transcript (shown once user starts a turn) */}
            {messages.length > 0 && (
              <div className="mt-6 w-full max-w-2xl space-y-2.5 text-left border-t border-cream-300/70 pt-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Conversation Transcript
                </p>
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <p
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm font-telugu ${
                          m.role === 'user'
                            ? 'bg-sage-600 text-white rounded-br-sm'
                            : 'bg-white border border-cream-300 text-ink rounded-bl-sm'
                        }`}
                      >
                        {m.text}
                      </p>
                      {m.meta && (
                        <span className="mt-1 px-1 text-[10px] font-medium text-ink-subtle">
                          {m.meta}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Text Input Fallback */}
            <form
              onSubmit={handleSendText}
              className="mt-6 flex w-full max-w-2xl gap-2"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Type a question for SheWorks AI
              </label>
              <input
                id="assistant-input"
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={getPromptPlaceholder()}
                className="flex-1 rounded-2xl border border-cream-300 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-subtle shadow-sm focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200 font-telugu"
              />
              <button
                type="submit"
                disabled={!textInput.trim()}
                aria-label="Send question"
                className="btn-primary px-5 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>

        {/* Dynamic Answer Panel (STRICTLY EMPTY on initial load) */}
        <DynamicAnswerPanel
          panelState={panelState}
          payload={panelPayload}
          onSelectScheme={() => openDemoState('scheme_details')}
          onBackToSchemes={() => openDemoState('scheme_results')}
          onOpenEligibility={() => openDemoState('eligibility_checklist')}
          onOpenDocuments={() => openDemoState('document_checklist')}
          onOpenSteps={() => openDemoState('application_instructions')}
          onCriterionChange={handleCriterionChange}
          onDocumentStatusChange={handleDocumentStatusChange}
          onClearDraft={() => {
            setPanelState('empty');
            setPanelPayload({});
          }}
          onRetry={() => openDemoState('empty')}
        />

        {/* Subtle Developer / Reviewer Layout State Preview Toggle */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setShowDemoControls((v) => !v)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted hover:text-ink transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>
              {showDemoControls
                ? 'Hide panel state preview controls'
                : 'Preview Dynamic Answer Panel states (DEMO DATA)'}
            </span>
          </button>

          {showDemoControls && (
            <div className="mt-3 rounded-2xl border border-dashed border-cream-400 bg-white/75 p-4 space-y-2.5 animate-fade-up">
              <p className="text-[11px] text-ink-muted">
                <strong>DEMO DATA layout checks only</strong> — switches panel UI states without
                displaying real government schemes or faking AI responses.
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {[
                  ['empty', 'Empty'],
                  ['business_recommendations', 'Business Ideas'],
                  ['scheme_results', 'Scheme Results (Demo)'],
                  ['scheme_details', 'Scheme Details (Demo)'],
                  ['eligibility_checklist', 'Eligibility (Demo)'],
                  ['document_checklist', 'Documents (Demo)'],
                  ['application_instructions', 'App Steps (Demo)'],
                  ['loading', 'Loading'],
                  ['no_result', 'No Result'],
                  ['error', 'Error'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => openDemoState(key)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                      panelState === key
                        ? 'border-sage-600 bg-sage-600 text-white'
                        : 'border-cream-300 bg-cream-50 text-ink-soft hover:bg-peach-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 pt-2 border-t border-cream-200">
                <span className="text-[11px] text-ink-muted self-center mr-1">Mic indicator:</span>
                {['idle', 'listening', 'processing', 'speaking', 'error'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setVoiceState(st)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                      voiceState === st
                        ? 'border-peach-400 bg-peach-100 text-peach-600'
                        : 'border-cream-300 bg-white text-ink-muted'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
