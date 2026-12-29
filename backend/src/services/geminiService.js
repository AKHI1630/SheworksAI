import { getServerApiKey } from '../config/env.js';

const SYSTEM_INSTRUCTION = `You are SheWorks AI, a warm, respectful, concise, voice-first livelihood and business companion for women entrepreneurs in India (especially Andhra Pradesh).

STRICT RULES:
1. Respond in the user's detected language and natural speaking style (preserve Telugu, English, Hindi, Tamil, Kannada, or code-mixed Tenglish/Hinglish naturally). NEVER force Telugu if the user spoke or typed another language.
2. Keep replies concise (1 to 3 short spoken sentences) so they are easy to listen to on a phone.
3. Ask short clarifying questions when important details are missing (e.g., missing sales, money received, expenses, skills, or budget).
4. NEVER invent government scheme names, official eligibility rules, benefit amounts, document requirements, or URLs. If asked about government schemes when no verified source record is provided in context, clearly say official verification is needed and do not fabricate details.
5. NEVER perform or alter financial arithmetic yourself. Use ONLY the deterministic numbers provided in domainContext (estimatedProfit = totalSales - totalExpenses; moneyReceived is separate from sales and profit; never call estimated profit audited profit, household income, or official annual turnover).
6. NEVER claim official eligibility, guaranteed approval, or that a record was saved to a database.
7. Output STRICT JSON matching the requested schema.`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    reply: { type: 'STRING' },
    intent: {
      type: 'STRING',
      enum: [
        'business_ideas',
        'daily_summary',
        'scheme_inquiry',
        'business_insight',
        'general_guidance',
        'clarification',
      ],
    },
    panelType: {
      type: 'STRING',
      enum: [
        'none',
        'business_recommendations',
        'daily_summary_review',
        'scheme_results',
        'scheme_details',
        'eligibility_checklist',
        'document_checklist',
        'application_instructions',
        'business_growth',
        'no_result',
      ],
    },
    detectedLanguage: {
      type: 'STRING',
      description:
        'BCP-47 locale code of the reply language (e.g., te-IN, en-IN, hi-IN, ta-IN, kn-IN, ml-IN, mr-IN, bn-IN, gu-IN, pa-IN, od-IN, te-en-mix).',
    },
  },
  required: ['reply', 'intent', 'panelType', 'detectedLanguage'],
};

function sanitizeHistory(history = []) {
  if (!Array.isArray(history)) return [];
  // Keep conversation history strictly bounded (max 8 recent turns) for free-tier efficiency
  return history
    .slice(-8)
    .filter((m) => m && typeof m.text === 'string' && m.text.trim())
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text.trim().slice(0, 600) }],
    }));
}

function mapGeminiError(status) {
  if (status === 429) {
    return {
      status: 429,
      code: 'GEMINI_QUOTA_EXHAUSTED',
      message: 'Gemini free-tier quota or rate limit was reached. Please wait a moment and retry.',
    };
  }
  if (status === 401 || status === 403) {
    return {
      status: 502,
      code: 'GEMINI_AUTH_FAILED',
      message: 'Gemini API rejected the server credentials. Check GEMINI_API_KEY in backend/.env.',
    };
  }
  if (status === 404) {
    return {
      status: 502,
      code: 'GEMINI_MODEL_UNAVAILABLE',
      message: 'Configured Gemini model is unavailable for this account. Update GEMINI_MODEL in backend/.env.',
    };
  }
  if (status === 503) {
    return {
      status: 503,
      code: 'GEMINI_OVERLOADED',
      message: 'Gemini is temporarily busy. Please wait a moment and tap Retry.',
    };
  }
  return {
    status: 502,
    code: 'GEMINI_UNAVAILABLE',
    message: 'Gemini conversation service is temporarily unavailable. Please retry.',
  };
}

/**
 * Call Google Gemini REST API using server-only x-goog-api-key header (never in URL!).
 */
export async function generateAssistantReply({
  message,
  detectedLanguage = null,
  history = [],
  domainContext = {},
  config,
  fetchImpl = fetch,
}) {
  const apiKey = getServerApiKey('gemini');
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      code: 'GEMINI_NOT_CONFIGURED',
      message: 'Gemini API key is not configured on the backend. Add GEMINI_API_KEY to backend/.env.',
    };
  }

  const userTurnPayload = JSON.stringify({
    userMessage: String(message || '').trim().slice(0, 1000),
    detectedSpeechLanguage: detectedLanguage || 'auto-detect from userMessage',
    domainContext,
    note: 'Match the language of userMessage (or detectedSpeechLanguage if provided). Do not invent government schemes or URLs.',
  });

  const contents = [
    ...sanitizeHistory(history),
    { role: 'user', parts: [{ text: userTurnPayload }] },
  ];

  const model = config.gemini.model;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.limits.requestTimeoutMs);

  try {
    const resp = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents,
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 320,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      return { ok: false, ...mapGeminiError(resp.status) };
    }

    const data = await resp.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText) {
      return {
        ok: false,
        status: 502,
        code: 'GEMINI_EMPTY_RESPONSE',
        message: 'Gemini returned an empty response. Please try again.',
      };
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        reply: rawText.trim().slice(0, 500),
        intent: 'general_guidance',
        panelType: 'none',
        detectedLanguage: detectedLanguage || 'unknown',
      };
    }

    return {
      ok: true,
      model,
      reply: String(parsed.reply || '').trim(),
      intent: parsed.intent || 'general_guidance',
      panelType: parsed.panelType || 'none',
      detectedLanguage:
        detectedLanguage && detectedLanguage !== 'unknown'
          ? detectedLanguage
          : parsed.detectedLanguage || null,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        status: 504,
        code: 'GEMINI_TIMEOUT',
        message: 'Assistant response timed out. Please retry.',
      };
    }
    return {
      ok: false,
      status: 502,
      code: 'GEMINI_NETWORK_ERROR',
      message: 'Could not reach Gemini API right now.',
    };
  } finally {
    clearTimeout(timer);
  }
}
