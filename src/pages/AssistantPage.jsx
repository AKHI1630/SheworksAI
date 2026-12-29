import React, { useState, useRef, useEffect, useReducer, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Mic,
  PhoneOff,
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
  VolumeX,
  AlertCircle,
  Loader2,
  Languages,
  LogIn,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { AudioWave } from '../components/AudioWave';
import { DynamicAnswerPanel } from '../components/assistant/DynamicAnswerPanel';
import { useAuth } from '../context/AuthContext';
import { useLanguagePreference } from '../context/LanguageContext';
import { useDailySummaries } from '../context/DailySummaryContext';
import {
  createEmptyLanguageContext,
  getLocaleLabel,
  reEvaluateTurnLanguage,
  verifyTtsPlaybackSupport,
} from '../utils/languageConfig';
import {
  VOICE_STATES,
  classifySttErrorPolicy,
  createInitialVoiceSessionState,
  voiceSessionReducer,
} from '../utils/voiceSessionMachine';
import { getWorkspaceStrings } from '../utils/workspaceStrings';
import { createLiveMicSession } from '../services/liveVoiceSession';
import {
  evaluateSchemeEligibilityApi,
  fetchSchemeDetails,
  fetchSchemeDocuments,
  fetchSchemeSteps,
  getVoiceCapabilities,
  sendAssistantMessage,
  synthesizeReplyAudio,
  transcribeSpeech,
} from '../services/assistantApi';
import {
  saveDocumentProgressApi,
  saveSchemeProgressApi,
} from '../services/memoryApi';

const MENU_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/start', label: 'Start a Business', icon: Sparkles },
  { to: '/run', label: 'Manage Business', icon: ClipboardList },
  { to: '/grow', label: 'Grow Business', icon: TrendingUp },
  { to: '/reports', label: 'Business Reports', icon: FileBarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AssistantPage() {
  const { user, isGuest, accessToken } = useAuth();
  const { languagePreference, isManualOverride, setAutoMode } = useLanguagePreference();
  const { totals, summaries } = useDailySummaries();

  const [session, dispatch] = useReducer(voiceSessionReducer, undefined, createInitialVoiceSessionState);
  const [menuOpen, setMenuOpen] = useState(false);
  const [capabilities, setCapabilities] = useState({
    checked: false,
    reachable: false,
    sarvamConfigured: false,
    geminiConfigured: false,
    ttsModel: null,
    ttsSpeaker: null,
    supportedTtsLanguages: [],
  });
  const [languageContext, setLanguageContext] = useState(() => createEmptyLanguageContext());
  const [textInput, setTextInput] = useState('');
  const [history, setHistory] = useState([]);
  const [lastUserTranscript, setLastUserTranscript] = useState('');
  const [lastAssistantReply, setLastAssistantReply] = useState('');
  const [panelState, setPanelState] = useState('empty');
  const [panelPayload, setPanelPayload] = useState({});
  const [activeSchemeId, setActiveSchemeId] = useState(null);
  const [lastSchemeIds, setLastSchemeIds] = useState([]);
  const [conversationHints, setConversationHints] = useState({ businessTopic: null, budget: null });
  const [eligibilityAnswers, setEligibilityAnswers] = useState({});
  const [docStatusesByScheme, setDocStatusesByScheme] = useState({});
  const [notice, setNotice] = useState('');
  const [lastFailedTurn, setLastFailedTurn] = useState(null);
  const [lastFailedAudio, setLastFailedAudio] = useState(null);
  const [sttRetryable, setSttRetryable] = useState(true);

  const menuRef = useRef(null);
  const liveMicRef = useRef(null);
  const audioRef = useRef(null);
  const abortRef = useRef(null);
  const sessionActiveRef = useRef(false);
  const voicePausedRef = useRef(false);
  const stateRef = useRef(session.state);

  useEffect(() => {
    sessionActiveRef.current = session.active;
    stateRef.current = session.state;
  }, [session.active, session.state]);

  // Keep latest values accessible inside async VAD callbacks
  const latestRef = useRef({});
  latestRef.current = {
    languageContext,
    languagePreference,
    isManualOverride,
    capabilities,
    totals,
    summaries,
    history,
    activeSchemeId,
    lastSchemeIds,
    conversationHints,
    eligibilityAnswers,
    docStatusesByScheme,
    accessToken,
    user,
  };

  useEffect(() => {
    let active = true;
    getVoiceCapabilities().then((caps) => {
      if (active) setCapabilities({ checked: true, ...caps });
    });
    return () => {
      active = false;
      liveMicRef.current?.destroy();
      liveMicRef.current = null;
      abortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const activeLanguage =
    (isManualOverride && languagePreference.overrideLocale) ||
    languageContext.activeLocale ||
    'en-IN';
  const t = getWorkspaceStrings(activeLanguage);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, []);

  const cancelInFlight = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const resumeLiveListeningIfActive = useCallback(() => {
    if (sessionActiveRef.current && liveMicRef.current && !voicePausedRef.current) {
      liveMicRef.current.resumeListening();
      dispatch({ type: 'READY_TO_LISTEN' });
    } else if (!voicePausedRef.current) {
      dispatch({ type: 'SPEAKING_END' });
    }
  }, []);

  const playSpeech = useCallback(
    async (text, languageCode, signal) => {
      const caps = latestRef.current.capabilities;
      const check = verifyTtsPlaybackSupport({
        locale: languageCode,
        configuredModel: caps.ttsModel,
        configuredSpeaker: caps.ttsSpeaker,
        verifiedLocales: caps.supportedTtsLanguages,
      });

      if (!check.supported) {
        setNotice(check.reason);
        resumeLiveListeningIfActive();
        return;
      }

      stopAudio();
      // Echo protection: pause VAD mic capture while speaker plays assistant voice
      liveMicRef.current?.pauseListening();
      dispatch({ type: 'SPEAKING_START' });

      const ttsRes = await synthesizeReplyAudio({ text, languageCode: check.locale, signal });
      if (ttsRes.aborted) return;

      if (!ttsRes.ok) {
        setNotice(ttsRes.message);
        resumeLiveListeningIfActive();
        return;
      }

      try {
        const audio = new Audio(`data:${ttsRes.mimeType};base64,${ttsRes.audioBase64}`);
        audioRef.current = audio;
        audio.onended = () => {
          audioRef.current = null;
          resumeLiveListeningIfActive();
        };
        audio.onerror = () => {
          audioRef.current = null;
          resumeLiveListeningIfActive();
        };
        await audio.play();
      } catch {
        audioRef.current = null;
        setNotice('Audio playback was blocked by the browser. Tap Listen to play.');
        resumeLiveListeningIfActive();
      }
    },
    [resumeLiveListeningIfActive, stopAudio]
  );

  const executeChatTurn = useCallback(
    async ({ userText, detectedLanguage = null, languageProbability = null, speakReply = false }) => {
      cancelInFlight();
      const controller = new AbortController();
      abortRef.current = controller;

      const cur = latestRef.current;
      const keepVoicePaused = !speakReply && voicePausedRef.current;
      if (!keepVoicePaused) {
        dispatch({ type: 'SPEECH_END' });
      }
      setLastFailedTurn(null);

      const schemeDocs =
        cur.activeSchemeId && cur.docStatusesByScheme[cur.activeSchemeId]
          ? Object.entries(cur.docStatusesByScheme[cur.activeSchemeId]).map(([id, status]) => ({
              id,
              status,
            }))
          : [];

      const res = await sendAssistantMessage({
        message: userText,
        detectedLanguage,
        languageProbability,
        manualOverride: cur.isManualOverride ? cur.languagePreference.overrideLocale : null,
        history: cur.history.slice(-8),
        accessToken: cur.accessToken,
        signal: controller.signal,
        context: {
          totals: cur.totals,
          existingDates: cur.summaries.map((s) => s.date),
          activeSchemeId: cur.activeSchemeId,
          lastSchemeIds: cur.lastSchemeIds,
          businessTopic: cur.conversationHints.businessTopic,
          budget: cur.conversationHints.budget,
          eligibilityAnswers: cur.eligibilityAnswers,
          documentStatuses: schemeDocs,
        },
      });

      if (res.aborted) return;

      if (!res.ok) {
        setNotice(res.message);
        setLastFailedTurn({ userText, detectedLanguage, languageProbability, speakReply });
        if (sessionActiveRef.current) {
          dispatch({ type: 'ERROR', code: res.code, message: res.message, keepActive: true });
        } else {
          dispatch({ type: 'ERROR', code: res.code, message: res.message, keepActive: false });
        }
        return;
      }

      const nextCtx = reEvaluateTurnLanguage({
        currentContext: cur.languageContext,
        preference: cur.languagePreference,
        providerResult: res.detectedLanguage
          ? {
              locale: res.detectedLanguage,
              source: detectedLanguage ? 'saaras_v4_speech' : 'text_detection',
            }
          : null,
      });
      setLanguageContext(nextCtx);
      setLastAssistantReply(res.reply);
      setHistory((prev) => [
        ...prev.slice(-7),
        { role: 'user', text: userText },
        { role: 'assistant', text: res.reply },
      ]);

      if (res.activeSchemeId) setActiveSchemeId(res.activeSchemeId);
      if (Array.isArray(res.displayedSchemeIds) && res.displayedSchemeIds.length > 0) {
        setLastSchemeIds(res.displayedSchemeIds);
      }
      if (res.conversationHints) setConversationHints(res.conversationHints);

      // Persist explicit document updates (never mutates eligibility criteria!)
      if (Array.isArray(res.documentUpdates) && res.documentUpdates.length > 0) {
        setDocStatusesByScheme((prev) => {
          const next = { ...prev };
          for (const upd of res.documentUpdates) {
            next[upd.schemeId] = {
              ...(next[upd.schemeId] || {}),
              [upd.documentId]: upd.status,
            };
          }
          return next;
        });
      }

      // Update Dynamic Visual Workspace directly from backend domain result
      if (res.panelType && res.panelType !== 'none' && res.panelData) {
        setPanelState(res.panelType);
        setPanelPayload(res.panelData);
      } else if (res.panelType === 'business_growth') {
        setPanelState('business_growth');
        setPanelPayload({});
      }

      const replyLang = res.detectedLanguage || nextCtx.activeLocale || null;
      if (speakReply && res.ttsSupported && replyLang) {
        await playSpeech(res.reply, replyLang, controller.signal);
      } else {
        if (speakReply && !res.ttsSupported && res.ttsReason) {
          setNotice(res.ttsReason);
        }
        if (!keepVoicePaused) {
          resumeLiveListeningIfActive();
        }
      }
    },
    [cancelInFlight, playSpeech, resumeLiveListeningIfActive]
  );

  const handleUtteranceReady = useCallback(
    async ({ blob, durationSeconds }) => {
      if (!sessionActiveRef.current) return;
      liveMicRef.current?.pauseListening();
      cancelInFlight();

      const controller = new AbortController();
      abortRef.current = controller;
      dispatch({ type: 'SPEECH_END' });
      setNotice('');

      const cur = latestRef.current;
      const sttRes = await transcribeSpeech({
        blob,
        durationSeconds,
        languageOverride: cur.isManualOverride ? cur.languagePreference.overrideLocale : null,
        signal: controller.signal,
      });

      if (sttRes.aborted) return;

      if (!sttRes.ok) {
        const policy = classifySttErrorPolicy(sttRes.code);
        const activeLoc =
          (cur.isManualOverride && cur.languagePreference.overrideLocale) ||
          cur.languageContext.activeLocale ||
          'en-IN';
        const locStrings = getWorkspaceStrings(activeLoc);
        const friendlyMessage =
          locStrings.sttErrors?.[policy.errorKey] || sttRes.message;

        setNotice(friendlyMessage);

        if (policy.action === 'resume_listening') {
          setLastFailedAudio(null);
          resumeLiveListeningIfActive();
          return;
        }

        // Immediately keep microphone listening paused — NEVER auto-retry or auto-submit!
        voicePausedRef.current = true;
        liveMicRef.current?.pauseListening();
        setSttRetryable(policy.retryable);
        setLastFailedAudio(policy.retryable ? { blob, durationSeconds } : null);
        dispatch({
          type: 'ERROR',
          code: sttRes.code,
          message: friendlyMessage,
          keepActive: true,
        });
        return;
      }

      voicePausedRef.current = false;
      setLastFailedAudio(null);
      setSttRetryable(true);
      setLastUserTranscript(sttRes.transcript);
      await executeChatTurn({
        userText: sttRes.transcript,
        detectedLanguage: sttRes.detectedLanguage,
        languageProbability: sttRes.languageProbability,
        speakReply: true,
      });
    },
    [cancelInFlight, executeChatTurn, resumeLiveListeningIfActive]
  );

  const handleRetryVoice = useCallback(async () => {
    setNotice('');
    voicePausedRef.current = false;
    if (lastFailedAudio && sttRetryable && sessionActiveRef.current) {
      const pending = lastFailedAudio;
      setLastFailedAudio(null);
      await handleUtteranceReady(pending);
      return;
    }
    if (sessionActiveRef.current && liveMicRef.current) {
      liveMicRef.current.resumeListening();
      dispatch({ type: 'READY_TO_LISTEN' });
    } else {
      startLiveSession();
    }
  }, [handleUtteranceReady, lastFailedAudio, sttRetryable]);

  const startLiveSession = async () => {
    stopAudio();
    cancelInFlight();
    voicePausedRef.current = false;
    setNotice('');
    dispatch({ type: 'START_REQUEST' });

    try {
      const mic = await createLiveMicSession({
        onSpeechStart: () => {
          dispatch({ type: 'SPEECH_START' });
        },
        onUtteranceReady: handleUtteranceReady,
        onError: (err) => {
          setNotice(err?.message || 'Microphone error occurred.');
          dispatch({ type: 'ERROR', code: 'MIC_ERROR', message: err?.message });
        },
      });
      dispatch({ type: 'PERMISSION_GRANTED' });
      liveMicRef.current = mic;
      dispatch({ type: 'READY_TO_LISTEN' });
    } catch (err) {
      setNotice(err?.message || 'Microphone unavailable.');
      dispatch({ type: 'ERROR', code: err?.code || 'MIC_DENIED', message: err?.message });
    }
  };

  const endLiveSession = () => {
    cancelInFlight();
    stopAudio();
    liveMicRef.current?.destroy();
    liveMicRef.current = null;
    voicePausedRef.current = false;
    setLastFailedAudio(null);
    setSttRetryable(true);
    dispatch({ type: 'END_SESSION' });
  };

  const handleInterrupt = () => {
    stopAudio();
    cancelInFlight();
    dispatch({ type: 'INTERRUPT' });
    if (sessionActiveRef.current && liveMicRef.current) {
      liveMicRef.current.resumeListening();
      setTimeout(() => {
        if (sessionActiveRef.current && stateRef.current === VOICE_STATES.INTERRUPTED) {
          dispatch({ type: 'READY_TO_LISTEN' });
        }
      }, 200);
    }
  };

  const handleNewConversation = () => {
    endLiveSession();
    setHistory([]);
    setLastUserTranscript('');
    setLastAssistantReply('');
    setPanelState('empty');
    setPanelPayload({});
    setActiveSchemeId(null);
    setLastSchemeIds([]);
    setConversationHints({ businessTopic: null, budget: null });
    setEligibilityAnswers({});
    setDocStatusesByScheme({});
    setLanguageContext(createEmptyLanguageContext());
    setNotice('');
    setLastFailedTurn(null);
    setLastFailedAudio(null);
    setSttRetryable(true);
    setTextInput('');
  };

  const handleMainOrbClick = () => {
    if (session.state === VOICE_STATES.ASSISTANT_SPEAKING) {
      handleInterrupt();
      return;
    }
    if (session.state === VOICE_STATES.SPEECH_DETECTED) {
      liveMicRef.current?.forceSubmitUtterance();
      return;
    }
    if (session.state === VOICE_STATES.ERROR && session.active) {
      handleRetryVoice();
      return;
    }
    if (session.active) {
      endLiveSession();
      return;
    }
    startLiveSession();
  };

  const handleSendText = async (e) => {
    e.preventDefault();
    const query = textInput.trim();
    if (!query) return;
    setTextInput('');
    setNotice('');
    stopAudio();
    setLastUserTranscript(query);
    await executeChatTurn({ userText: query, speakReply: false });
  };

  const handleSelectScheme = async (scheme) => {
    if (!scheme) return;
    const res = await fetchSchemeDetails(scheme.id);
    if (!res.ok) {
      setNotice(res.message);
      return;
    }
    setActiveSchemeId(scheme.id);
    setPanelState('scheme_details');
    setPanelPayload({ selectedScheme: res.scheme });
  };

  const handleOpenEligibility = async () => {
    const schemeId = panelPayload?.selectedScheme?.id || activeSchemeId;
    if (!schemeId) return;
    const res = await evaluateSchemeEligibilityApi(schemeId, eligibilityAnswers);
    if (!res.ok) {
      setNotice(res.message);
      return;
    }
    setPanelState('eligibility_checklist');
    setPanelPayload({
      schemeId,
      schemeName: res.evaluation.schemeName,
      source: res.evaluation.source,
      evaluation: res.evaluation,
      criteria: res.evaluation.criteriaResults,
    });
  };

  const handleOpenDocuments = async () => {
    const schemeId = panelPayload?.selectedScheme?.id || activeSchemeId;
    if (!schemeId) return;
    const res = await fetchSchemeDocuments(schemeId);
    if (!res.ok) {
      setNotice(res.message);
      return;
    }
    const savedMap = docStatusesByScheme[schemeId] || {};
    setPanelState('document_checklist');
    setPanelPayload({
      schemeId,
      schemeName: res.schemeName,
      source: res.source,
      documents: res.documents.map((d) => ({ ...d, status: savedMap[d.id] || d.status })),
    });
  };

  const handleOpenSteps = async () => {
    const schemeId = panelPayload?.selectedScheme?.id || activeSchemeId;
    if (!schemeId) return;
    const res = await fetchSchemeSteps(schemeId);
    if (!res.ok) {
      setNotice(res.message);
      return;
    }
    setPanelState('application_instructions');
    setPanelPayload({
      schemeId,
      schemeName: res.schemeName,
      source: res.source,
      steps: res.steps,
    });
  };

  const handleCheckSchemeEligibility = async (scheme) => {
    if (!scheme?.id) return;
    setActiveSchemeId(scheme.id);
    const res = await evaluateSchemeEligibilityApi(scheme.id, eligibilityAnswers);
    if (!res.ok) {
      setNotice(res.message);
      return;
    }
    setPanelState('eligibility_checklist');
    setPanelPayload({
      schemeId: scheme.id,
      schemeName: res.evaluation.schemeName,
      source: res.evaluation.source,
      evaluation: res.evaluation,
      criteria: res.evaluation.criteriaResults,
    });
  };

  const handleEvaluateEligibility = async () => {
    const schemeId = panelPayload?.schemeId || activeSchemeId;
    if (!schemeId) return;
    const res = await evaluateSchemeEligibilityApi(schemeId, eligibilityAnswers);
    if (!res.ok) {
      setNotice(res.message);
      return;
    }
    setPanelPayload((p) => ({
      ...p,
      evaluation: res.evaluation,
      criteria: res.evaluation.criteriaResults,
    }));
  };

  const handleCriterionChange = async (id, updated) => {
    const schemeId = panelPayload?.schemeId || activeSchemeId;
    if (!schemeId) return;
    const nextAnswers = { ...eligibilityAnswers, [id]: updated.value };
    setEligibilityAnswers(nextAnswers);
    const res = await evaluateSchemeEligibilityApi(schemeId, nextAnswers);
    if (!res.ok) {
      setNotice(res.message);
      return;
    }
    setPanelPayload((p) => ({
      ...p,
      evaluation: res.evaluation,
      criteria: res.evaluation.criteriaResults,
    }));
    if (user && accessToken) {
      saveSchemeProgressApi(accessToken, schemeId, {
        activeStatus: 'checking_eligibility',
        eligibilityAnswers: nextAnswers,
      }).catch(() => {});
    }
  };

  const handleDocumentStatusChange = (id, status) => {
    const schemeId = panelPayload?.schemeId || activeSchemeId;
    setPanelPayload((p) => ({
      ...p,
      documents: (p.documents || []).map((d) => (d.id === id ? { ...d, status } : d)),
    }));
    if (schemeId) {
      setDocStatusesByScheme((prev) => ({
        ...prev,
        [schemeId]: { ...(prev[schemeId] || {}), [id]: status },
      }));
      if (user && accessToken) {
        saveDocumentProgressApi(accessToken, { schemeId, documentId: id, status }).catch(() => {});
      }
    }
  };

  const statusPillColor = {
    idle: 'bg-sage-100 text-sage-700',
    requesting_permission: 'bg-ochre-100 text-ochre-500',
    connecting: 'bg-ochre-100 text-ochre-500',
    listening: 'bg-sage-100 text-sage-700',
    speech_detected: 'bg-peach-100 text-peach-600',
    processing: 'bg-ochre-100 text-ochre-500',
    assistant_speaking: 'bg-sage-600 text-white',
    interrupted: 'bg-peach-100 text-peach-600',
    reconnecting: 'bg-ochre-100 text-ochre-500',
    error: 'bg-peach-100 text-peach-600',
  }[session.state];

  const isWaveActive =
    session.state === VOICE_STATES.LISTENING ||
    session.state === VOICE_STATES.SPEECH_DETECTED ||
    session.state === VOICE_STATES.ASSISTANT_SPEAKING;

  return (
    <div className="min-h-screen bg-cream-100 text-ink flex flex-col">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-cream-200 bg-cream-100/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="SheWorks AI Home" className="rounded-xl focus:outline-none focus:ring-2 focus:ring-sage-400">
            <BrandMark size="sm" />
          </Link>

          <nav aria-label="Business phases" className="hidden sm:flex items-center gap-1 rounded-full bg-cream-200/60 p-1">
            <Link to="/start" className="rounded-full px-3.5 py-1 text-xs font-semibold text-ink-soft hover:bg-white hover:text-ink transition-colors">
              Discover
            </Link>
            <Link to="/run" className="rounded-full px-3.5 py-1 text-xs font-semibold text-ink-soft hover:bg-white hover:text-ink transition-colors">
              Manage
            </Link>
            <Link to="/grow" className="rounded-full px-3.5 py-1 text-xs font-semibold text-ink-soft hover:bg-white hover:text-ink transition-colors">
              Grow
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNewConversation}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft hover:bg-cream-50 transition-colors"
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
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-sage-50 transition-colors"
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
                  {isGuest && (
                    <Link
                      to="/login"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl border-t border-cream-200 px-3.5 py-2.5 text-xs font-bold text-sage-700 hover:bg-white transition-colors"
                    >
                      <LogIn className="h-4 w-4 shrink-0" />
                      <span>Login / Save Account</span>
                    </Link>
                  )}
                </nav>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Live Voice Hero + Dynamic Visual Workspace */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-10 space-y-8">
        <section className="rounded-3xl bg-white/95 shadow-sm px-5 py-8 sm:px-10 sm:py-12 text-center">
          <div className="flex flex-col items-center">
            <BrandMark size="md" showTagline className="items-center" />

            {/* Subtle non-linear phase links on mobile */}
            <nav aria-label="Quick business phases" className="mt-4 flex sm:hidden items-center gap-2 text-xs font-semibold">
              <Link to="/start" className="rounded-full bg-cream-100 px-3 py-1 text-ink-soft">Discover</Link>
              <Link to="/run" className="rounded-full bg-cream-100 px-3 py-1 text-ink-soft">Manage</Link>
              <Link to="/grow" className="rounded-full bg-cream-100 px-3 py-1 text-ink-soft">Grow</Link>
            </nav>

            {/* Subtle Language Status Pill */}
            <div className="mt-4">
              {isManualOverride ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-peach-50 px-3.5 py-1 text-xs font-semibold text-peach-600">
                  <Languages className="h-3.5 w-3.5" />
                  <span>{getLocaleLabel(languagePreference.overrideLocale)}</span>
                  <button type="button" onClick={setAutoMode} className="underline">
                    Auto
                  </button>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3.5 py-1 text-xs font-medium text-sage-700">
                  <Languages className="h-3.5 w-3.5" />
                  <span>
                    {languageContext.activeLocale
                      ? getLocaleLabel(languageContext.activeLocale)
                      : 'Auto-detect language'}
                  </span>
                </span>
              )}
            </div>

            {/* Live State Pill */}
            <div className="mt-5">
              <span className={`pill-badge ${statusPillColor} font-telugu`}>
                {t.statusLabels[session.state] || session.state}
              </span>
            </div>

            {/* Central Live Voice Orb */}
            <div className="mt-4 flex items-center justify-center gap-5 sm:gap-9">
              <div className={isWaveActive ? 'opacity-100 transition-opacity' : 'opacity-30 transition-opacity'}>
                <AudioWave variant="sage" compact barWidth={4} />
              </div>

              <button
                type="button"
                onClick={handleMainOrbClick}
                aria-label={session.active ? t.endSession : t.startLive}
                className={`relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full text-white shadow-lift transition-all focus:outline-none focus:ring-4 focus:ring-sage-200 ${
                  session.state === VOICE_STATES.SPEECH_DETECTED
                    ? 'bg-peach-500 scale-105'
                    : session.active
                    ? 'bg-sage-600 hover:bg-sage-700'
                    : 'bg-sage-600 hover:bg-sage-700 hover:scale-105'
                }`}
              >
                {(session.state === VOICE_STATES.LISTENING ||
                  session.state === VOICE_STATES.SPEECH_DETECTED) && (
                  <span className="absolute inset-0 rounded-full border-4 border-sage-300/70 animate-ping opacity-45" />
                )}
                {session.state === VOICE_STATES.PROCESSING ||
                session.state === VOICE_STATES.CONNECTING ||
                session.state === VOICE_STATES.REQUESTING_PERMISSION ? (
                  <Loader2 className="h-10 w-10 animate-spin" />
                ) : session.state === VOICE_STATES.ASSISTANT_SPEAKING ? (
                  <VolumeX className="h-10 w-10" />
                ) : (
                  <Mic className="h-10 w-10" />
                )}
              </button>

              <div className={isWaveActive ? 'opacity-100 transition-opacity' : 'opacity-30 transition-opacity'}>
                <AudioWave variant="peach" compact barWidth={4} />
              </div>
            </div>

            {/* Minimal Session Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {session.active && (
                <>
                  {session.state === VOICE_STATES.ASSISTANT_SPEAKING && (
                    <button
                      type="button"
                      onClick={handleInterrupt}
                      className="btn-secondary py-2 px-4 text-xs"
                    >
                      <VolumeX className="h-3.5 w-3.5" />
                      <span>{t.interrupt}</span>
                    </button>
                  )}
                  {session.state === VOICE_STATES.ERROR && (
                    <button
                      type="button"
                      onClick={handleRetryVoice}
                      className="btn-secondary py-2 px-4 text-xs"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{lastFailedAudio && sttRetryable ? t.retry : t.resumeVoice}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={endLiveSession}
                    className="inline-flex items-center gap-1.5 rounded-full border border-peach-300 bg-peach-50 px-4 py-2 text-xs font-bold text-peach-600 hover:bg-peach-100 transition-colors"
                  >
                    <PhoneOff className="h-3.5 w-3.5" />
                    <span>{t.endSession}</span>
                  </button>
                </>
              )}
              {!session.active && lastFailedTurn && (
                <button
                  type="button"
                  onClick={() => executeChatTurn(lastFailedTurn)}
                  className="btn-secondary py-2 px-4 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> {t.retry}
                </button>
              )}
            </div>

            {/* Subtle secondary transcript & spoken response line (NOT chat bubbles!) */}
            {(lastUserTranscript || lastAssistantReply) && (
              <div className="mt-5 w-full max-w-2xl rounded-2xl bg-white/75 border border-cream-200 px-4 py-3 text-left space-y-1.5">
                {lastUserTranscript && (
                  <p className="text-xs text-ink-muted font-telugu">
                    <span className="font-semibold text-ink-soft">You:</span> {lastUserTranscript}
                  </p>
                )}
                {lastAssistantReply && (
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs sm:text-sm text-ink font-telugu leading-relaxed">
                      {lastAssistantReply}
                    </p>
                    {languageContext.activeLocale && capabilities.sarvamConfigured && (
                      <button
                        type="button"
                        onClick={() => {
                          const c = new AbortController();
                          abortRef.current = c;
                          playSpeech(lastAssistantReply, languageContext.activeLocale, c.signal);
                        }}
                        className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-sage-700 hover:underline"
                        aria-label="Replay spoken answer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {capabilities.checked && !capabilities.reachable && !notice && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-2xl bg-peach-50 px-4 py-2.5 text-left text-xs text-peach-600 max-w-lg"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Backend server is not reachable at http://localhost:5000. Start it with{' '}
                  <code>cd backend; npm run dev</code> to use voice AI and verified schemes.
                </span>
              </div>
            )}

            {notice && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-2xl bg-peach-50 px-4 py-2.5 text-left text-xs text-peach-600 max-w-lg"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
            )}

            {/* Text Input Fallback */}
            <form onSubmit={handleSendText} className="mt-5 flex w-full max-w-2xl gap-2">
              <label htmlFor="assistant-input" className="sr-only">
                Type a message
              </label>
              <input
                id="assistant-input"
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={t.textPlaceholder}
                className="flex-1 rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle shadow-sm focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200 font-telugu"
              />
              <button
                type="submit"
                disabled={!textInput.trim()}
                aria-label="Send message"
                className="btn-primary px-4 py-2.5 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>

        {/* Dynamic Visual Workspace (starts empty; updates automatically with voice/text) */}
        <DynamicAnswerPanel
          panelState={panelState}
          payload={panelPayload}
          activeLanguage={activeLanguage}
          onSelectScheme={handleSelectScheme}
          onCheckSchemeEligibility={handleCheckSchemeEligibility}
          onEvaluateEligibility={handleEvaluateEligibility}
          onBackToSchemes={() => setPanelState('empty')}
          onOpenEligibility={handleOpenEligibility}
          onOpenDocuments={handleOpenDocuments}
          onOpenSteps={handleOpenSteps}
          onCriterionChange={handleCriterionChange}
          onDocumentStatusChange={handleDocumentStatusChange}
          onClearDraft={() => {
            setPanelState('empty');
            setPanelPayload({});
          }}
          onRetry={lastFailedTurn ? () => executeChatTurn(lastFailedTurn) : undefined}
        />
      </main>
    </div>
  );
}
