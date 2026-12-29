import express from 'express';
import {
  buildBoundedBusinessSnapshot,
  extractConversationContextHints,
  extractDailySummaryDeterministic,
  matchStarterBusinessCategories,
} from '../services/domainLogic.js';
import {
  BROAD_SCHEME_QUERY_PATTERN,
  buildSourceMeta,
  getSchemeById,
  isSafeOfficialUrl,
  searchVerifiedSchemes,
  toSchemeCardPayload,
  toSchemeDetailPayload,
} from '../services/schemeService.js';
import { evaluateSchemeEligibility } from '../services/eligibilityEngine.js';
import { generateAssistantReply } from '../services/geminiService.js';
import { isTtsLanguageSupported } from '../services/sarvamService.js';
import { createOptionalAuth } from '../middleware/auth.js';
import { buildBoundedAssistantMemory } from '../services/memoryService.js';

export function detectSchemeSubIntent(message) {
  const lower = String(message || '').toLowerCase();

  // Explicit "give me links / all schemes" -> always return scheme_results with clickable links
  if (
    /\b(links?|websites?|portals?|urls?)\b|లింక్|లింక్స్|వెబ్‌సైట్|పోర్టల్|ఏవేవి|అన్ని\s*(స్కీమ్|పథక)|link\s*ivva|links\s*ivva|लिंक/.test(
      lower
    ) &&
    !/\b(how to apply|steps|procedure)\b|ఎలా అప్లై|దరఖాస్తు ఎలా/.test(lower)
  ) {
    return 'find';
  }

  // Document checklist
  if (
    /\b(document|documents|doc|docs|papers|certificate|certificates|aadhaar|ration)\b|పత్రాలు|డాక్యుమెంట్|డాక్యుమెంట్లు|డాక్యుమెంట్స్|కాగితాలు|దస్తావేజు|दस्तावेज|कागजात|documents\s*kavali/.test(
      lower
    )
  ) {
    return 'documents';
  }

  // Eligibility (do NOT hijack broad loan/scheme discovery questions like "Can I get a loan?")
  if (
    /\b(eligib|qualify|check my|missing|am i eligible|eligible for)\b|అర్హత|అర్హురాలినా|అర్హత ఉందా|పాత్రత|eligible\s*ah|arhatha|पात्रता|पात्र/.test(
      lower
    ) ||
    (/\bcan i get\b/.test(lower) && !/\b(a loan|loans|any scheme|a scheme|schemes|funding|subsidy|help)\b/.test(lower))
  ) {
    return 'eligibility';
  }

  // Application steps
  if (
    /\b(apply|application|register|how to apply|steps|procedure)\b|దరఖాస్తు|అప్లై|అప్లై ఎలా|ఎలా అప్లై|రిజిస్ట్రేషన్|apply\s*ela|आवेदन|अप्लाई|कैसे करें|कैसे आवेदन/.test(
      lower
    )
  ) {
    return 'apply';
  }

  // Scheme details
  if (
    /\b(explain|details|tell me about|more about|benefits of)\b|వివరాలు|గురించి|ప్రయోజనాలు|వివరించండి|विवरण|लाभ/.test(
      lower
    )
  ) {
    return 'details';
  }

  // Broad discovery: Telugu, Telugu-script English loanwords, English, Hindi, Tenglish, Hinglish
  if (
    BROAD_SCHEME_QUERY_PATTERN.test(lower) ||
    /\b(pm\s*mudra|mudra|pmmy|vishwakarma|svanidhi|serp|govt\s*schemes?|gov\s*schemes?)\b|ముద్ర|విశ్వకర్మ|స్వనిధి|సెర్ప్|ముద్రా|విశ్వకర్మా|పథకాలు ఏవైనా|స్కీమ్స్ ఏమైనా|వస్తుందా|డబ్బు సహాయం|सरकारी योजना|मुद्रा|विश्वकर्मा|स्वनिधि/.test(
      lower
    )
  ) {
    return 'find';
  }

  return null;
}

/**
 * Detect explicit document possession statements (e.g. "నా దగ్గర ఆధార్ ఉంది", "I have Aadhaar").
 * IMPORTANT: Never infers eligibility criteria (age, trade, loan history) from having a document!
 */
export function extractDocumentMentions(message) {
  const lower = String(message || '').toLowerCase();
  const hasPossessionCue =
    /\b(i have|have|got|ready)\b|ఉంది|ఉన్నాయి|నా దగ్గర|daggara undi|मेरे पास|है/.test(lower);
  if (!hasPossessionCue) return [];

  const updates = [];
  if (/\baadhaar|aadhar\b|ఆధార్|आधार/.test(lower)) {
    updates.push({ documentKey: 'aadhaar', status: 'have' });
  }
  if (/\bration\s*card|ration\b|రేషన్|राशन/.test(lower)) {
    updates.push({ documentKey: 'ration_card', status: 'have' });
  }
  if (/\bbank\s*(account|passbook)|passbook\b|బ్యాంక్|बैंक/.test(lower)) {
    updates.push({ documentKey: 'bank_details', status: 'have' });
  }
  return updates;
}

export function isGrowthQuery(message) {
  const lower = String(message || '').toLowerCase();
  return (
    /\b(growth|trend|trends|profit trend|sales trend|how is my business|expense trend|progress)\b|ట్రెండ్|వృద్ధి|లాభం ఎలా|వ్యాపారం ఎలా|అమ్మకాలు ఎలా|प्रगति|ग्रोथ/.test(
      lower
    )
  );
}

export function isRemainingInfoQuery(message) {
  const lower = String(message || '').toLowerCase();
  return (
    /\b(what else|what is missing|still need|remaining)\b|ఇంకా ఏమి కావాలి|ఇంకా ఏం కావాలి|ఇంకా ఏవి కావాలి|inka emi kavali|और क्या चाहिए/.test(
      lower
    )
  );
}

/** Resolve ordinal follow-up phrases like "first one", "second one", "మొదటిది". */
export function resolveOrdinalScheme(message, lastSchemeIds = []) {
  if (!Array.isArray(lastSchemeIds) || lastSchemeIds.length === 0) return null;
  const lower = String(message || '').toLowerCase();
  if (/\b(first|1st|one)\b|మొదటి|modati|पहला|पहली/.test(lower)) {
    return getSchemeById(lastSchemeIds[0]);
  }
  if (/\b(second|2nd)\b|రెండవ|రెండో|rendava|rendo|दूसरा|दूसरी/.test(lower) && lastSchemeIds[1]) {
    return getSchemeById(lastSchemeIds[1]);
  }
  if (/\b(third|3rd)\b|మూడవ|మూడో|moodava|तीसरा|तीसरी/.test(lower) && lastSchemeIds[2]) {
    return getSchemeById(lastSchemeIds[2]);
  }
  return null;
}

export function createAssistantRouter(config) {
  const router = express.Router();
  const optionalAuth = createOptionalAuth(config);

  // POST /api/assistant/chat — Domain logic + verified schemes + optional persistent memory
  router.post('/chat', optionalAuth, async (req, res) => {
    const {
      message,
      detectedLanguage = null,
      languageProbability = null,
      manualOverride = null,
      history = [],
      context = {},
    } = req.body || {};

    const cleanMessage = String(message || '').trim();
    if (!cleanMessage) {
      return res.status(400).json({
        status: 'error',
        code: 'EMPTY_MESSAGE',
        message: 'A message or transcript is required.',
      });
    }

    if (cleanMessage.length > 1200) {
      return res.status(400).json({
        status: 'error',
        code: 'MESSAGE_TOO_LONG',
        message: 'Please keep your message under 1,200 characters.',
      });
    }

    // 0. Load bounded persistent Business Growth Memory when authenticated
    let persistentMemory = null;
    if (req.authUser && req.supabase) {
      try {
        persistentMemory = await buildBoundedAssistantMemory(req.supabase, req.authUser.id);
      } catch {
        persistentMemory = null;
      }
    }

    // 1. Run deterministic SheWorks domain logic + retain conversation context hints
    const extractedSummary = extractDailySummaryDeterministic(cleanMessage);
    const contextHints = extractConversationContextHints({
      history,
      currentMessage: cleanMessage,
      existingContext: context,
    });
    const matchedCategories = matchStarterBusinessCategories(
      `${cleanMessage} ${contextHints.businessTopic || ''}`
    );
    const businessSnapshot = buildBoundedBusinessSnapshot(
      persistentMemory
        ? {
            totals: persistentMemory.growthInsights?.totals,
            existingDates: persistentMemory.recentSummaries.map((r) => r.date),
          }
        : context
    );
    const schemeSubIntent = detectSchemeSubIntent(cleanMessage);
    const growthRequested = isGrowthQuery(cleanMessage);
    const remainingInfoRequested = isRemainingInfoQuery(cleanMessage);
    const docMentions = extractDocumentMentions(cleanMessage);

    // Resolve active scheme if user is asking follow-up questions ("first one", "this scheme", "what documents?")
    const activeSchemeId = context?.activeSchemeId || null;
    const lastSchemeIds = Array.isArray(context?.lastSchemeIds) ? context.lastSchemeIds : [];
    const ordinalScheme = resolveOrdinalScheme(cleanMessage, lastSchemeIds);
    const activeScheme = activeSchemeId ? getSchemeById(activeSchemeId) : null;

    // Map mentioned document possessions ONLY to matching document IDs (never to eligibility criteria!)
    const documentUpdates = [];
    const targetDocScheme = ordinalScheme || activeScheme || getSchemeById(lastSchemeIds[0]);
    if (docMentions.length > 0 && targetDocScheme) {
      for (const dm of docMentions) {
        const matchedDoc = (targetDocScheme.requiredDocuments || []).find((d) =>
          d.id.toLowerCase().includes(dm.documentKey) ||
          d.name.toLowerCase().includes(dm.documentKey.replace('_', ' '))
        );
        if (matchedDoc) {
          documentUpdates.push({
            schemeId: targetDocScheme.id,
            documentId: matchedDoc.id,
            documentName: matchedDoc.name,
            status: 'have',
          });
        }
      }
    }

    const verifiedMatches = schemeSubIntent
      ? searchVerifiedSchemes(cleanMessage, {
          includeNeedsReview: false,
          topicHint: contextHints.businessTopic,
        })
      : [];
    const reviewMatches =
      schemeSubIntent && verifiedMatches.length === 0
        ? searchVerifiedSchemes(cleanMessage, {
            includeNeedsReview: true,
            topicHint: contextHints.businessTopic,
          }).filter((s) => s.verificationStatus === 'needs_review')
        : [];

    // Resolve exact scheme name match vs ordinal vs active scheme vs multiple-scheme disambiguation
    const lowerClean = cleanMessage.toLowerCase();
    const exactSchemeMatch = verifiedMatches.find(
      (s) =>
        lowerClean.includes(s.id.toLowerCase()) ||
        lowerClean.includes(s.officialName.toLowerCase()) ||
        (s.id === 'pm-vishwakarma' && /vishwakarma|విశ్వకర్మ|विश्वकर्मा/.test(lowerClean)) ||
        (s.id === 'pmmy-mudra' && /mudra|pmmy|ముద్ర|ముద్రా|मुद्रा/.test(lowerClean)) ||
        (s.id === 'pm-svanidhi' && /svanidhi|స్వనిధి|स्वनिधि/.test(lowerClean))
    );

    const multipleCandidatesShown =
      !activeScheme &&
      !ordinalScheme &&
      !exactSchemeMatch &&
      lastSchemeIds.length > 1;

    const needsSchemeSelection =
      multipleCandidatesShown &&
      schemeSubIntent &&
      ['eligibility', 'documents', 'apply', 'details'].includes(schemeSubIntent);

    const primaryScheme =
      ordinalScheme ||
      exactSchemeMatch ||
      (needsSchemeSelection
        ? null
        : verifiedMatches.length === 1
        ? verifiedMatches[0]
        : (schemeSubIntent && ['documents', 'apply', 'eligibility', 'details'].includes(schemeSubIntent)) ||
          remainingInfoRequested ||
          documentUpdates.length > 0
        ? activeScheme || verifiedMatches[0] || getSchemeById(lastSchemeIds[0])
        : null);

    const disambiguationSchemes = needsSchemeSelection
      ? lastSchemeIds.map((id) => getSchemeById(id)).filter(Boolean)
      : [];

    // Deterministic eligibility check (NEVER delegated to Gemini)
    let eligibilityEvaluation = null;
    if ((schemeSubIntent === 'eligibility' || remainingInfoRequested) && primaryScheme) {
      const providedAnswers =
        context?.eligibilityAnswers && typeof context.eligibilityAnswers === 'object'
          ? context.eligibilityAnswers
          : {};
      eligibilityEvaluation = evaluateSchemeEligibility(primaryScheme, providedAnswers);
    }

    const domainContext = {
      businessSnapshot,
      businessMemory: persistentMemory
        ? {
            authenticated: true,
            profile: persistentMemory.profile,
            activeBusiness: persistentMemory.activeBusiness,
            recentSummaries: persistentMemory.recentSummaries.slice(-7),
            growthInsights: persistentMemory.growthInsights,
            incompleteDocuments: persistentMemory.incompleteDocuments,
            pendingActions: persistentMemory.pendingActions,
            exploredSchemes: persistentMemory.exploredSchemes,
          }
        : { authenticated: false, mode: 'guest' },
      conversationContext: contextHints,
      extractedDailySummary: extractedSummary.hasAnyAmount ? extractedSummary : null,
      matchedStarterCategories: matchedCategories.map((c) => ({
        id: c.id,
        title: c.title,
        budgetRange: c.budgetRange,
        timeNeeded: c.timeNeeded,
      })),
      verifiedSchemes: verifiedMatches.map((s) => ({
        id: s.id,
        officialName: s.officialName,
        department: s.department,
        purpose: s.purpose,
        benefits: s.benefits,
        officialApplicationUrl: s.officialApplicationUrl,
        officialSourceUrl: s.officialSourceUrl,
        lastVerified: s.lastVerified,
      })),
      needsReviewSchemes: reviewMatches.map((s) => ({
        id: s.id,
        officialName: s.officialName,
        officialSourceUrl: s.officialSourceUrl,
        verificationStatus: s.verificationStatus,
      })),
      eligibilityEvaluation: eligibilityEvaluation
        ? {
            schemeId: eligibilityEvaluation.schemeId,
            overallStatus: eligibilityEvaluation.overallStatus,
            missingQuestions: eligibilityEvaluation.missingQuestions.map((q) => q.label),
          }
        : null,
      documentUpdatesApplied: documentUpdates.length > 0 ? documentUpdates : null,
      needsSchemeSelection: needsSchemeSelection
        ? disambiguationSchemes.map((s) => ({ id: s.id, officialName: s.officialName }))
        : null,
      groundingRule:
        'When needsSchemeSelection is non-null, ask the user clearly which of those listed schemes they want to check (do not assume one). When verifiedSchemes is non-empty, summarize those verified schemes and explicitly mention their official links — NEVER say scheme links are unavailable! Distinguish clearly between repayable loans, subsidies/grants, toolkit incentives, and training support. Never claim a loan is a grant. Never guarantee approval or money. Use deterministic eligibilityEvaluation as ground truth. If documentUpdatesApplied is non-empty, acknowledge ONLY those document items — NEVER assume any eligibility criterion (age, trade, loan history, government service) is met from owning a document. Support direct non-linear entry: answer what the user actually asked without forcing unrelated onboarding questions.',
    };

    const effectiveLangHint =
      manualOverride ||
      (detectedLanguage && detectedLanguage !== 'unknown' ? detectedLanguage : null);

    if (!config.providerKeysPresent?.gemini) {
      return res.status(503).json({
        status: 'error',
        code: 'GEMINI_NOT_CONFIGURED',
        message: 'Assistant AI is not configured on this server.',
      });
    }

    // 2. Call Gemini to explain grounded facts naturally in the user's detected language
    const aiResult = await generateAssistantReply({
      message: cleanMessage,
      detectedLanguage: effectiveLangHint,
      history,
      domainContext,
      config,
    });

    if (!aiResult.ok) {
      return res.status(aiResult.status || 502).json({
        status: 'error',
        code: aiResult.code,
        message: aiResult.message,
      });
    }

    // 3. Determine Dynamic Answer Panel deterministically (never trusting ungrounded LLM data)
    let panelType = 'none';
    let panelData = null;

    if (extractedSummary.hasAnyAmount && !schemeSubIntent) {
      panelType = 'daily_summary_review';
      panelData = {
        dailySummaryDraft: {
          date: extractedSummary.date,
          totalSales: extractedSummary.totalSales ?? '',
          moneyReceived: extractedSummary.moneyReceived ?? '',
          totalExpenses: extractedSummary.totalExpenses ?? '',
          notes: '',
        },
        deterministicMeta: {
          estimatedProfit: extractedSummary.estimatedProfit,
          missingFields: extractedSummary.missingFields,
          negativeFound: extractedSummary.negativeFound,
          ambiguousAmounts: extractedSummary.ambiguousAmounts,
        },
        sourceLabel:
          'Extracted deterministically by SheWorks domain logic — please review & confirm before saving',
      };
    } else if (documentUpdates.length > 0 && primaryScheme) {
      panelType = 'document_checklist';
      const updatedMap = new Map(documentUpdates.map((u) => [u.documentId, u.status]));
      const existingDocs = Array.isArray(context?.documentStatuses) ? context.documentStatuses : [];
      panelData = {
        schemeId: primaryScheme.id,
        schemeName: primaryScheme.officialName,
        source: buildSourceMeta(primaryScheme),
        documents: (primaryScheme.requiredDocuments || []).map((doc) => {
          const prev = existingDocs.find((e) => e.id === doc.id);
          return {
            ...doc,
            status: updatedMap.get(doc.id) || prev?.status || 'unclear',
          };
        }),
      };
    } else if (needsSchemeSelection && disambiguationSchemes.length > 0) {
      panelType = 'scheme_results';
      panelData = {
        heading: 'Choose a Scheme to Check',
        promptMessage:
          'Multiple schemes were discussed. Select the scheme you want to check eligibility, documents, or application steps for.',
        schemes: disambiguationSchemes.map(toSchemeCardPayload),
      };
    } else if ((schemeSubIntent === 'eligibility' || remainingInfoRequested) && primaryScheme && eligibilityEvaluation) {
      panelType = 'eligibility_checklist';
      panelData = {
        schemeId: primaryScheme.id,
        schemeName: primaryScheme.officialName,
        source: eligibilityEvaluation.source,
        evaluation: eligibilityEvaluation,
        criteria: eligibilityEvaluation.criteriaResults,
      };
    } else if (growthRequested) {
      panelType = 'business_growth';
      panelData = {
        sourceLabel: 'Confirmed / sample daily summaries',
      };
    } else if (schemeSubIntent === 'documents' && primaryScheme) {
      panelType = 'document_checklist';
      panelData = {
        schemeId: primaryScheme.id,
        schemeName: primaryScheme.officialName,
        source: buildSourceMeta(primaryScheme),
        documents: (primaryScheme.requiredDocuments || []).map((doc) => ({
          ...doc,
          status: 'unclear',
        })),
      };
    } else if (schemeSubIntent === 'apply' && primaryScheme) {
      panelType = 'application_instructions';
      panelData = {
        schemeId: primaryScheme.id,
        schemeName: primaryScheme.officialName,
        source: buildSourceMeta(primaryScheme),
        steps: (primaryScheme.applicationProcedure || []).map((step) => ({
          ...step,
          officialUrl: isSafeOfficialUrl(step.officialUrl) ? step.officialUrl : '',
        })),
      };
    } else if (schemeSubIntent === 'details' && primaryScheme) {
      panelType = 'scheme_details';
      panelData = {
        selectedScheme: toSchemeDetailPayload(primaryScheme),
      };
    } else if (schemeSubIntent && verifiedMatches.length > 0) {
      panelType = 'scheme_results';
      panelData = {
        heading: 'Verified Government Schemes',
        schemes: verifiedMatches.map(toSchemeCardPayload),
      };
    } else if (schemeSubIntent && reviewMatches.length > 0) {
      const rev = reviewMatches[0];
      panelType = 'no_result';
      panelData = {
        title: `${rev.officialName} — verification required`,
        message: `${rev.eligibilityOverview} Official portal: ${rev.officialSourceUrl}`,
      };
    } else if (schemeSubIntent) {
      panelType = 'no_result';
      panelData = {
        title: 'No verified matching scheme found',
        message:
          'We do not have a verified official record matching that exact query yet, so no scheme details or URLs were invented.',
      };
    } else if (
      matchedCategories.length > 0 &&
      !extractedSummary.startupBudgetDetected &&
      (aiResult.intent === 'business_ideas' ||
        aiResult.panelType === 'business_recommendations' ||
        (matchedCategories.length === 1 && contextHints.budget !== null))
    ) {
      panelType = 'business_recommendations';
      panelData = {
        recommendations: matchedCategories.map(({ keywords, ...rest }) => ({
          ...rest,
          matchReasons: [
            contextHints.budget
              ? `Matches your skill/interest with noted budget ₹${contextHints.budget}`
              : 'Matches your question using curated SheWorks starter categories',
          ],
        })),
        queryLabel: cleanMessage,
      };
    }

    const finalLanguage = effectiveLangHint || aiResult.detectedLanguage || null;
    const ttsSupported = isTtsLanguageSupported(finalLanguage);

    return res.status(200).json({
      status: 'ok',
      reply: aiResult.reply,
      intent: aiResult.intent,
      panelType,
      panelData,
      activeSchemeId: primaryScheme?.id || activeSchemeId || null,
      displayedSchemeIds:
        panelType === 'scheme_results'
          ? (panelData?.schemes || []).map((s) => s.id)
          : primaryScheme
          ? [primaryScheme.id]
          : lastSchemeIds,
      conversationHints: contextHints,
      documentUpdates,
      needsSchemeSelection: Boolean(needsSchemeSelection),
      detectedLanguage: finalLanguage,
      languageProbability,
      memoryAuthenticated: Boolean(req.authUser),
      ttsSupported,
      ttsReason: ttsSupported
        ? null
        : `TTS playback is unavailable for language "${finalLanguage || 'unknown'}". Text response shown instead.`,
      model: aiResult.model,
    });
  });

  return router;
}
