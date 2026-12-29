/**
 * Deterministic SheWorks AI domain logic (kept strictly separate from Gemini).
 *
 * Handles:
 * - Financial field extraction (digits + basic Telugu/English/Hindi/Tenglish cues)
 * - Deterministic daily-summary calculations (Estimated Profit = Sales - Expenses)
 * - Strict non-negative & duplicate-date validation helpers
 * - Starter business category matching (no invented profits or guaranteed returns)
 * - Clear separation of money received, sales, expenses, and household income
 */

export const STARTER_BUSINESS_CATEGORIES = Object.freeze([
  {
    id: 'pickles',
    title: 'Homemade Pickles',
    telugu: 'ఇంట్లో తయారుచేసిన పచ్చళ్ళు',
    description:
      'Start with classic Andhra avakaya, gongura, tomato, or lemon pickles packed cleanly for local homes and nearby towns.',
    budgetRange: '₹3,000 – ₹8,000',
    timeNeeded: '2–3 hrs / day',
    marginNote: '35% – 45% typical margin',
    badge: 'Seasonal Favourite',
    accent: 'peach',
    highlights: ['Glass jar sourcing', 'Batch pricing template', 'Festival pre-orders'],
    keywords: ['pickle', 'pickles', 'avakaya', 'gongura', 'cooking', 'food', 'masala', 'spice', 'పచ్చడి', 'పచ్చళ్ళు', 'వంట', 'పికిల్స్', 'అचार', 'अचार'],
  },
  {
    id: 'tailoring',
    title: 'Tailoring & Alterations',
    telugu: 'టైలరింగ్ మరియు దుస్తుల కుట్టు',
    description:
      'Build steady village and town demand with saree falls, blouse stitching, school uniform alterations, and custom festive wear.',
    budgetRange: '₹5,000 – ₹18,000',
    timeNeeded: '3–5 hrs / day',
    marginNote: '50% – 65% service margin',
    badge: 'Year-Round Demand',
    accent: 'ochre',
    highlights: ['Customer measurement log', 'Delivery date reminders', 'Rate card builder'],
    keywords: ['tailor', 'tailoring', 'stitch', 'stitching', 'sewing', 'blouse', 'saree', 'clothes', 'టైలరింగ్', 'కుట్టుపని', 'కుట్టు', 'దుస్తులు', 'సెలవు', 'सिलाई', 'दर्जी'],
  },
  {
    id: 'snacks',
    title: 'Traditional Snacks',
    telugu: 'సంప్రదాయ పిండివంటలు',
    description:
      'Prepare crisp murukku, chegodilu, mixture, and millet laddus in sealed kraft pouches for kirana stores and family events.',
    budgetRange: '₹2,500 – ₹7,000',
    timeNeeded: '2–4 hrs / day',
    marginNote: '30% – 42% typical margin',
    badge: 'Low Entry Cost',
    accent: 'slateb',
    highlights: ['Pouch weight calculator', 'Local shop supply list', 'Weekly freshness cycle'],
    keywords: ['snack', 'snacks', 'murukku', 'chegodilu', 'laddu', 'mixture', 'baking', 'పిండివంటలు', 'స్నాక్స్', 'नाश्ता'],
  },
]);

const FIELD_CUES = {
  totalSales: [
    'total sales', 'sales', 'sale', 'sold', 'sell', 'turnover', 'revenue',
    'ammakalu', 'ammakam', 'ammanu', 'అమ్మకాలు', 'అమ్మకం', 'అమ్మాను', 'సేల్స్',
    'बिक्री', 'सेल',
  ],
  moneyReceived: [
    'money received', 'cash received', 'amount received', 'received', 'got', 'collected',
    'vachindi', 'vachina', 'andindi', 'అందింది', 'వచ్చింది', 'వచ్చిన డబ్బు',
    'मिला', 'मिले', 'प्राप्त',
  ],
  totalExpenses: [
    'total expenses', 'expenses', 'expense', 'spent', 'spend', 'cost', 'bought',
    'kharchu', 'kharchulu', 'karchu', 'ఖర్చులు', 'ఖర్చు', 'ఖర్చయింది', 'పెట్టాను',
    'खर्च', 'खर्चा',
  ],
};

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function extractDateFromText(rawText) {
  const text = String(rawText || '').toLowerCase();
  const iso = text.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

  if (text.includes('yesterday') || text.includes('నిన్న') || text.includes('ninna') || text.includes('कल')) {
    const dt = new Date();
    dt.setDate(dt.getDate() - 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }
  return getTodayISO();
}

/**
 * Detect whether the user is talking about startup budget ("I have 5000", "నా దగ్గర 5000 ఉంది")
 * rather than recording a daily sales/expense summary.
 */
export function isStartupBudgetStatement(rawText) {
  const lower = String(rawText || '').toLowerCase();
  const hasBudgetCue =
    /\b(i have|my budget|budget|startup|capital|invest|to start|can i start|start a business)\b|నా దగ్గర|నా వద్ద|నాకు\s+.*(?:రూపాయలు|రుపాయలు|రూ|₹|డబ్బు).*ఉన్నాయ|నాకు\s+.*ఉంది|బడ్జెట్|పెట్టుబడి|బిజినెస్ స్టార్ట్|స్టార్ట్ చేయగలనా|ప్రారంభించ|मेरे पास|बजट|शुरू/.test(
      lower
    );
  const hasDailyLedgerCue =
    /\b(sales|sold|expense|expenses|received|spent|cost)\b|అమ్మకాలు|అమ్మాను|ఖర్చులు|ఖర్చు|వచ్చింది|అందింది|बिक्री|खर्च/.test(
      lower
    );
  return hasBudgetCue && !hasDailyLedgerCue;
}

export function extractStartupBudget(rawText) {
  if (!isStartupBudgetStatement(rawText)) return null;
  const normalized = String(rawText || '').replace(/(\d),(\d{3})/g, '$1$2').replace(/(\d),(\d{2})/g, '$1$2');
  const m = normalized.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)/i);
  if (!m) return null;
  const val = Number(m[1]);
  return Number.isFinite(val) && val > 0 ? val : null;
}

/**
 * Extract retained conversation context (business topic + startup budget) from recent turns
 * so follow-up questions ("Are there schemes for this?", "Give me links") do not lose context.
 */
export function extractConversationContextHints({ history = [], currentMessage = '', existingContext = {} } = {}) {
  const userTexts = [
    ...history.filter((m) => m && m.role === 'user' && typeof m.text === 'string').map((m) => m.text),
    currentMessage,
  ];

  let inferredBudget = Number.isFinite(Number(existingContext?.budget))
    ? Number(existingContext.budget)
    : null;
  let inferredTopic = existingContext?.businessTopic || null;

  for (const txt of userTexts) {
    const b = extractStartupBudget(txt);
    if (b !== null) inferredBudget = b;

    const cats = matchStarterBusinessCategories(txt);
    if (cats.length === 1) {
      inferredTopic = cats[0].id;
    } else if (/కుట్టుపని|టైలరింగ్|tailor|sewing|stitch|सिलाई|दर्जी/i.test(txt)) {
      inferredTopic = 'tailoring';
    } else if (/పచ్చడి|పచ్చళ్ళు|pickle|avakaya|अचार/i.test(txt)) {
      inferredTopic = 'pickles';
    } else if (/పిండివంటలు|స్నాక్స్|snack|murukku|नाश्ता/i.test(txt)) {
      inferredTopic = 'snacks';
    }
  }

  return {
    businessTopic: inferredTopic,
    budget: inferredBudget,
  };
}

/**
 * Deterministic clause-based financial extraction (never assigns numbers purely by order).
 */
export function extractDailySummaryDeterministic(rawText) {
  const normalized = String(rawText || '').replace(/(\d),(\d{3})/g, '$1$2').replace(/(\d),(\d{2})/g, '$1$2');

  // Guard: never misclassify "I have ₹5000, can I start a business?" as daily sales/expenses!
  if (isStartupBudgetStatement(normalized)) {
    return {
      date: extractDateFromText(normalized),
      totalSales: null,
      moneyReceived: null,
      totalExpenses: null,
      estimatedProfit: null,
      missingFields: ['totalSales', 'moneyReceived', 'totalExpenses'],
      negativeFound: [],
      ambiguousAmounts: [],
      hasAnyAmount: false,
      startupBudgetDetected: extractStartupBudget(normalized),
    };
  }

  const clauses = normalized.split(/[,;.\n|]+|\b(?:and|but|mariyu|మరియు|और)\b/i);

  const fields = {
    totalSales: null,
    moneyReceived: null,
    totalExpenses: null,
  };
  const negativeFound = [];
  const ambiguous = [];

  for (const clause of clauses) {
    const lower = clause.toLowerCase();
    const numMatches = [...clause.matchAll(/(?:(minus|మైనస్|-)\s*)?(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)/gi)];
    if (numMatches.length === 0) continue;

    // Identify matching field cues inside this clause
    const matchedFields = Object.entries(FIELD_CUES)
      .filter(([, cues]) => cues.some((cue) => lower.includes(cue.toLowerCase())))
      .map(([field]) => field);

    for (const m of numMatches) {
      const hasNeg = Boolean(m[1]);
      const val = Number(m[2]);
      if (!Number.isFinite(val)) continue;
      if (hasNeg) {
        negativeFound.push(-Math.abs(val));
        continue;
      }
      if (matchedFields.length === 1) {
        const f = matchedFields[0];
        if (fields[f] !== null && fields[f] !== val) {
          ambiguous.push(val);
        } else {
          fields[f] = val;
        }
      } else {
        ambiguous.push(val);
      }
    }
  }

  const missingFields = Object.entries(fields)
    .filter(([, v]) => v === null)
    .map(([k]) => k);

  const estimatedProfit =
    fields.totalSales !== null && fields.totalExpenses !== null
      ? fields.totalSales - fields.totalExpenses
      : null;

  return {
    date: extractDateFromText(normalized),
    ...fields,
    estimatedProfit,
    missingFields,
    negativeFound,
    ambiguousAmounts: ambiguous,
    hasAnyAmount:
      fields.totalSales !== null ||
      fields.moneyReceived !== null ||
      fields.totalExpenses !== null ||
      ambiguous.length > 0,
  };
}

/** Deterministic daily-summary validation & arithmetic. */
export function validateDailySummary(summary, existingDates = []) {
  const errors = [];
  const { date, totalSales, moneyReceived, totalExpenses } = summary || {};

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.push('A valid YYYY-MM-DD date is required.');
  } else if (existingDates.includes(date)) {
    errors.push(`A daily summary already exists for ${date}. Please edit that record instead.`);
  }

  for (const [label, val] of [
    ['totalSales', totalSales],
    ['moneyReceived', moneyReceived],
    ['totalExpenses', totalExpenses],
  ]) {
    if (val === null || val === undefined || !Number.isFinite(Number(val))) {
      errors.push(`${label} is missing.`);
    } else if (Number(val) < 0) {
      errors.push(`${label} cannot be negative.`);
    }
  }

  const estimatedProfit =
    errors.length === 0 || (Number.isFinite(Number(totalSales)) && Number.isFinite(Number(totalExpenses)))
      ? Number(totalSales) - Number(totalExpenses)
      : null;

  return {
    valid: errors.length === 0,
    errors,
    estimatedProfit,
  };
}

/** Match starter business categories without inventing new costs or guaranteed profits. */
export function matchStarterBusinessCategories(queryText = '') {
  const lower = String(queryText || '').toLowerCase();
  const specific = STARTER_BUSINESS_CATEGORIES.filter((cat) =>
    cat.keywords.some((kw) => lower.includes(kw.toLowerCase()))
  );
  if (specific.length > 0) return specific;
  if (
    /business|idea|start|option|suggest|బిజినెస్|వ్యాపారం|మొదలు|స్టార్ట్|ప్రారంభించ|व्यापार|व्यवसाय|शुरू/.test(
      lower
    )
  ) {
    return STARTER_BUSINESS_CATEGORIES;
  }
  return [];
}

/** Keep context bounded so free-tier tokens are never wasted sending entire history. */
export function buildBoundedBusinessSnapshot(context = {}) {
  const totals = context?.totals || null;
  return {
    todayDate: getTodayISO(),
    existingDatesCount: Array.isArray(context?.existingDates) ? context.existingDates.length : 0,
    summaryTotals: totals
      ? {
          totalSales: Number(totals.totalSales) || 0,
          totalMoneyReceived: Number(totals.totalMoneyReceived) || 0,
          totalExpenses: Number(totals.totalExpenses) || 0,
          estimatedProfit: Number(totals.estimatedProfit) || 0,
          daysCount: Number(totals.daysCount) || 0,
        }
      : null,
  };
}
