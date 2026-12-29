export const WEEKLY_PERFORMANCE_DATA = [
  { day: 'Mon', sales: 1450, expenses: 620, profit: 830 },
  { day: 'Tue', sales: 1820, expenses: 780, profit: 1040 },
  { day: 'Wed', sales: 1640, expenses: 590, profit: 1050 },
  { day: 'Thu', sales: 2150, expenses: 880, profit: 1270 },
  { day: 'Fri', sales: 2480, expenses: 960, profit: 1520 },
  { day: 'Sat', sales: 2920, expenses: 1120, profit: 1800 },
  { day: 'Sun', sales: 2310, expenses: 840, profit: 1470 },
];

export const MONTHLY_TREND_DATA = [
  { week: 'Week 1', revenue: 9400, expenses: 4200 },
  { week: 'Week 2', revenue: 11200, expenses: 4800 },
  { week: 'Week 3', revenue: 12650, expenses: 5100 },
  { week: 'Week 4', revenue: 14770, expenses: 5790 },
];

export const CATEGORY_SPLIT_DATA = [
  { name: 'Avakaya Pickles', share: 48, amount: 7090, color: '#C96B4B' },
  { name: 'Gongura & Spice Mix', share: 29, amount: 4280, color: '#6E9B8F' },
  { name: 'Festival Snack Boxes', share: 23, amount: 3400, color: '#D8A14A' },
];

export const RECENT_ACTIVITIES = [
  {
    id: 1,
    type: 'sale',
    title: 'Sold 6 jars of Mango Avakaya (500g)',
    telugu: '6 మామిడి ఆవకాయ జాడీల విక్రయం',
    time: 'Today, 11:20 AM',
    amount: '+₹1,800',
    status: 'Received via UPI',
  },
  {
    id: 2,
    type: 'expense',
    title: 'Bought raw mangoes & gingelly oil',
    telugu: 'పచ్చి మామిడి, నువ్వుల నూనె కొనుగోలు',
    time: 'Today, 8:45 AM',
    amount: '-₹840',
    status: 'Cash paid',
  },
  {
    id: 3,
    type: 'pending',
    title: 'Order confirmed for Lakshmi Tailoring group',
    telugu: 'లక్ష్మి టైలరింగ్ బృందం ఆర్డర్',
    time: 'Yesterday, 6:10 PM',
    amount: '₹1,200',
    status: 'Payment due Friday',
  },
  {
    id: 4,
    type: 'sale',
    title: 'Packed 14 pouches of Murukku & Chegodilu',
    telugu: '14 మురుకులు, చేగోడీల ప్యాకెట్లు',
    time: 'Yesterday, 3:30 PM',
    amount: '+₹980',
    status: 'Received in cash',
  },
];

export const DAILY_ENTRIES = [
  {
    id: 101,
    date: '29 Dec 2026',
    item: 'Avakaya Pickle (1 kg x 3 jars)',
    category: 'Pickles',
    sales: 1650,
    received: 1650,
    expense: 0,
    mode: 'UPI',
  },
  {
    id: 102,
    date: '29 Dec 2026',
    item: 'Sesame Oil & Mustard Seeds',
    category: 'Supplies',
    sales: 0,
    received: 0,
    expense: 620,
    mode: 'Cash',
  },
  {
    id: 103,
    date: '29 Dec 2026',
    item: 'Gongura Pickle (250g x 5 jars)',
    category: 'Pickles',
    sales: 850,
    received: 550,
    expense: 0,
    mode: 'Partial',
  },
  {
    id: 104,
    date: '28 Dec 2026',
    item: 'Glass Jars & Kraft Pouches (20 pcs)',
    category: 'Packaging',
    sales: 0,
    received: 0,
    expense: 410,
    mode: 'UPI',
  },
  {
    id: 105,
    date: '28 Dec 2026',
    item: 'Karapusa & Chegodilu Combo Packs',
    category: 'Snacks',
    sales: 1480,
    received: 1480,
    expense: 0,
    mode: 'Cash',
  },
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
    title: 'Saturday pickle sales average 38% higher than weekdays',
    summary:
      'Based on your sample weekly records, preparing 4 extra jars before Friday evening helps avoid missed weekend orders.',
    metric: '+38%',
    accent: 'peach',
  },
  {
    id: 2,
    tag: 'Cost Awareness',
    telugu: 'ఖర్చు నియంత్రణ',
    title: 'Packaging represents 14% of your monthly expenses',
    summary:
      'Grouping jar and pouch purchases with nearby women entrepreneurs can reduce unit packaging costs significantly.',
    metric: '14%',
    accent: 'sage',
  },
  {
    id: 3,
    tag: 'Repeat Buyers',
    telugu: 'మళ్లీ కొనుగోలు',
    title: 'Combo snack + pickle packs show stronger basket value',
    summary:
      'Customers ordering 500g avakaya often add small crisp snack packs during festive weeks and family visits.',
    metric: '₹490 avg',
    accent: 'ochre',
  },
];

export const REPORT_SUMMARIES = [
  {
    id: 'dec-2026',
    period: 'December 2026',
    telugu: 'డిసెంబర్ 2026',
    sales: '₹14,770',
    expenses: '₹5,790',
    netProfit: '₹8,980',
    orders: 42,
    status: 'Ready to preview',
  },
  {
    id: 'nov-2026',
    period: 'November 2026',
    telugu: 'నవంబర్ 2026',
    sales: '₹12,420',
    expenses: '₹4,960',
    netProfit: '₹7,460',
    orders: 35,
    status: 'Sample archived',
  },
  {
    id: 'oct-2026',
    period: 'October 2026 (Festive)',
    telugu: 'అక్టోబర్ 2026',
    sales: '₹16,890',
    expenses: '₹6,450',
    netProfit: '₹10,440',
    orders: 51,
    status: 'Sample archived',
  },
];

export const LANGUAGE_OPTIONS = [
  {
    id: 'te',
    label: 'తెలుగు (Telugu)',
    subtitle: 'Natural spoken Telugu guidance and labels',
    sample: '“ఈరోజు మీ వ్యాపారంలో ₹2,500 అమ్మకాలు నమోదయ్యాయి.”',
  },
  {
    id: 'en',
    label: 'English',
    subtitle: 'Clean English menus, summaries, and reports',
    sample: '“Today your business recorded ₹2,500 in sales.”',
  },
  {
    id: 'tenglish',
    label: 'Tenglish (Telugu + English)',
    subtitle: 'Everyday Telugu words typed in English script',
    sample: '“Eeroju mee business lo ₹2,500 sales record ayyayi.”',
  },
];
