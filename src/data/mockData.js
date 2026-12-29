/**
 * Sample daily summary records (AI-ready chronological format).
 *
 * Notice how each record represents one full day's totals rather than
 * individual customer transactions:
 * - date: ISO YYYY-MM-DD
 * - totalSales: Total sales for the day (₹)
 * - moneyReceived: Actual money received that day (₹) — distinct from sales
 * - totalExpenses: Total business expenses for the day (₹)
 * - notes: Optional short context note
 *
 * These sample records intentionally include day-to-day variation so a future
 * business intelligence engine can detect sales trends, consecutive declines,
 * expense spikes, and estimated profit shifts.
 */
export const INITIAL_DAILY_SUMMARIES = [
  {
    id: 'sum-2026-12-23',
    date: '2026-12-23',
    totalSales: 1450,
    moneyReceived: 1300,
    totalExpenses: 620,
    notes: 'Regular weekday pickle and spice orders',
  },
  {
    id: 'sum-2026-12-24',
    date: '2026-12-24',
    totalSales: 1820,
    moneyReceived: 1650,
    totalExpenses: 780,
    notes: 'Bought fresh gingelly oil and mustard seeds',
  },
  {
    id: 'sum-2026-12-25',
    date: '2026-12-25',
    totalSales: 2150,
    moneyReceived: 1980,
    totalExpenses: 840,
    notes: 'Holiday family packs for pickles and snacks',
  },
  {
    id: 'sum-2026-12-26',
    date: '2026-12-26',
    totalSales: 2480,
    moneyReceived: 2260,
    totalExpenses: 960,
    notes: 'Strong Saturday demand; packed extra glass jars',
  },
  {
    id: 'sum-2026-12-27',
    date: '2026-12-27',
    totalSales: 2310,
    moneyReceived: 2140,
    totalExpenses: 810,
    notes: 'Steady Sunday snack pouches and repeat jar orders',
  },
  {
    id: 'sum-2026-12-28',
    date: '2026-12-28',
    totalSales: 1980,
    moneyReceived: 1820,
    totalExpenses: 740,
    notes: 'Lighter Monday sales; restocked kraft pouches',
  },
  {
    id: 'sum-2026-12-29',
    date: '2026-12-29',
    totalSales: 1760,
    moneyReceived: 1620,
    totalExpenses: 650,
    notes: 'Quiet mid-week day; focused on mango prep',
  },
];

export const MONTHLY_TREND_DATA = [
  { week: 'Week 1', revenue: 9400, expenses: 4200 },
  { week: 'Week 2', revenue: 11200, expenses: 4800 },
  { week: 'Week 3', revenue: 12650, expenses: 5100 },
  { week: 'Week 4', revenue: 13950, expenses: 5400 },
];

// Derive December totals directly from MONTHLY_TREND_DATA so chart & summary match exactly.
const DEC_TOTAL_SALES = MONTHLY_TREND_DATA.reduce((sum, w) => sum + w.revenue, 0); // 47,200
const DEC_TOTAL_EXPENSES = MONTHLY_TREND_DATA.reduce((sum, w) => sum + w.expenses, 0); // 19,500
const DEC_ESTIMATED_PROFIT = DEC_TOTAL_SALES - DEC_TOTAL_EXPENSES; // 27,700
const DEC_WEEK4_RECEIVED = INITIAL_DAILY_SUMMARIES.reduce((sum, d) => sum + d.moneyReceived, 0); // 12,770

const AVAKAYA_AMOUNT = Math.round(DEC_TOTAL_SALES * 0.48); // 22,656
const GONGURA_AMOUNT = Math.round(DEC_TOTAL_SALES * 0.29); // 13,688
const SNACKS_AMOUNT = DEC_TOTAL_SALES - AVAKAYA_AMOUNT - GONGURA_AMOUNT; // 10,856 (23%)

export const CATEGORY_SPLIT_DATA = [
  { name: 'Avakaya Pickles', share: 48, amount: AVAKAYA_AMOUNT, color: '#C96B4B' },
  { name: 'Gongura & Spice Mix', share: 29, amount: GONGURA_AMOUNT, color: '#6E9B8F' },
  { name: 'Festival Snack Boxes', share: 23, amount: SNACKS_AMOUNT, color: '#D8A14A' },
];

export const BUSINESS_CATEGORIES = [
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
  },
];

export const GROWTH_INSIGHTS = [
  {
    id: 1,
    tag: 'Peak Demand',
    telugu: 'అధిక డిమాండ్',
    title: 'Weekend daily sales peak noticeably higher than mid-week',
    summary:
      'In the sample daily summary records, Saturday sales reach ₹2,480 compared with weekday averages near ₹1,830.',
    metric: '₹2,480 peak',
    accent: 'peach',
  },
  {
    id: 2,
    tag: 'Cost Awareness',
    telugu: 'ఖర్చు నియంత్రణ',
    title: 'Daily expenses stay balanced around 38%–43% of sales',
    summary:
      'Tracking total daily expenses alongside daily sales helps spot sudden ingredient or packaging cost increases early.',
    metric: '39% ratio',
    accent: 'sage',
  },
  {
    id: 3,
    tag: 'Trend Readiness',
    telugu: 'ధోరణి పరిశీలన',
    title: 'Chronological daily records support trend checks',
    summary:
      'Structured daily dates, sales, money received, and expenses make it easy for future AI guidance to flag consecutive-day dips.',
    metric: '7 days sample',
    accent: 'ochre',
  },
];

export const REPORT_SUMMARIES = [
  {
    id: 'dec-2026',
    period: 'December 2026',
    telugu: 'డిసెంబర్ 2026',
    sales: `₹${DEC_TOTAL_SALES.toLocaleString('en-IN')}`,
    received: `₹${DEC_WEEK4_RECEIVED.toLocaleString('en-IN')} (Wk 4 sample)`,
    expenses: `₹${DEC_TOTAL_EXPENSES.toLocaleString('en-IN')}`,
    estimatedProfit: `₹${DEC_ESTIMATED_PROFIT.toLocaleString('en-IN')}`,
    reportingPeriodDays: 28,
    detailedRecords: INITIAL_DAILY_SUMMARIES.length,
    status: 'Sample estimate',
    note: 'Sales & expenses equal Weeks 1–4 above; money received reflects the 7 detailed Week 4 daily summaries (23–29 Dec).',
  },
  {
    id: 'nov-2026',
    period: 'November 2026',
    telugu: 'నవంబర్ 2026',
    sales: '₹12,420',
    received: '₹11,900',
    expenses: '₹4,960',
    estimatedProfit: '₹7,460',
    daysLogged: 24,
    status: 'Sample archived',
  },
  {
    id: 'oct-2026',
    period: 'October 2026 (Festive)',
    telugu: 'అక్టోబర్ 2026',
    sales: '₹16,890',
    received: '₹16,120',
    expenses: '₹6,450',
    estimatedProfit: '₹10,440',
    daysLogged: 27,
    status: 'Sample archived',
  },
];

export const LANGUAGE_OPTIONS = [
  {
    id: 'te',
    label: 'తెలుగు (Telugu)',
    subtitle: 'Natural spoken Telugu guidance and labels',
    sample: '“ఈరోజు మొత్తం అమ్మకాలు ₹1,760, వచ్చిన మొత్తం ₹1,620, ఖర్చులు ₹650.”',
  },
  {
    id: 'en',
    label: 'English',
    subtitle: 'Clean English menus, summaries, and reports',
    sample: '“Today total sales are ₹1,760, money received is ₹1,620, and expenses are ₹650.”',
  },
  {
    id: 'tenglish',
    label: 'Tenglish (Telugu + English)',
    subtitle: 'Everyday Telugu words typed in English script',
    sample: '“Eeroju total sales ₹1,760, money received ₹1,620, expenses ₹650.”',
  },
];
