import React from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  ArrowRight,
  IndianRupee,
  TrendingUp,
  Wallet,
  ShoppingBag,
  Sparkles,
  ClipboardList,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { WEEKLY_PERFORMANCE_DATA, RECENT_ACTIVITIES } from '../data/mockData';
import heroEntrepreneur from '../assets/hero-entrepreneur.png';
import womanPickles from '../assets/woman-pickles.png';
import womanTailoring from '../assets/woman-tailoring.png';
import womanGrowing from '../assets/woman-growing.png';

const QUICK_PILLARS = [
  {
    key: 'START',
    telugu: 'మొదలుపెట్టండి',
    title: 'Start a Business',
    description: 'Browse pickle, tailoring, and snack starter plans with estimated budgets.',
    to: '/start',
    image: womanPickles,
    wrap: 'bg-peach-50 border-peach-200 hover:border-peach-300',
    badge: 'bg-peach-100 text-peach-600',
  },
  {
    key: 'RUN',
    telugu: 'నడపండి',
    title: 'Manage Daily Business',
    description: 'Review today’s sales, money received, and supply expenses at a glance.',
    to: '/run',
    image: womanTailoring,
    wrap: 'bg-sage-50 border-sage-200 hover:border-sage-300',
    badge: 'bg-sage-100 text-sage-700',
  },
  {
    key: 'GROW',
    telugu: 'ఎదగండి',
    title: 'Grow With Insights',
    description: 'Explore weekly patterns, guidance placeholders, and progress milestones.',
    to: '/grow',
    image: womanGrowing,
    wrap: 'bg-ochre-50 border-ochre-200 hover:border-ochre-300',
    badge: 'bg-ochre-100 text-ochre-500',
  },
];

function CustomChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-2xl border border-cream-300 bg-white/98 px-4 py-3 shadow-lift text-xs">
      <p className="font-bold text-ink mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="inline-flex items-center gap-1.5 text-ink-soft capitalize">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-ink">₹{entry.value.toLocaleString('en-IN')}</span>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Welcome Banner */}
      <PageHeader
        badge="Sample Business Overview • Phase 1"
        badgeClass="bg-sage-100 text-sage-700"
        title="Namaskaram, Lakshmi!"
        telugu="నమస్కారం లక్ష్మి గారు — ఈరోజు మీ వ్యాపార స్థితి"
        description="Here is a calm summary of your sample home-based pickle & snacks business for this week. All figures shown here are sample data for the frontend prototype."
        illustration={heroEntrepreneur}
        illustrationAlt="Smiling Indian woman entrepreneur holding her smartphone"
        actions={
          <>
            <Link to="/run" className="btn-primary">
              <ClipboardList className="h-4 w-4" />
              <span>Daily Summary</span>
            </Link>
            <Link to="/reports" className="btn-secondary">
              <span>View Reports</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />

      {/* START • RUN • GROW Quick Cards */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl font-bold text-ink">Your Business Pillars</h2>
            <p className="text-xs text-ink-muted">Jump quickly into planning, daily operations, or growth guidance.</p>
          </div>
          <Link to="/start" className="text-xs font-semibold text-sage-600 hover:underline">
            Explore all categories →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {QUICK_PILLARS.map((card) => (
            <Link
              key={card.key}
              to={card.to}
              className={`group flex items-center gap-4 rounded-3xl border p-5 shadow-card transition-all duration-300 hover:shadow-lift hover:-translate-y-0.5 ${card.wrap}`}
            >
              <div className="flex-1 min-w-0">
                <span className={`pill-badge ${card.badge} mb-2`}>{card.key}</span>
                <h3 className="text-lg font-bold text-ink">{card.title}</h3>
                <p className="font-telugu text-[11px] font-medium text-ink-muted">{card.telugu}</p>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">{card.description}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-ink group-hover:text-sage-600">
                  Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
              <img
                src={card.image}
                alt={card.title}
                className="h-24 w-24 shrink-0 object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Sample Sales & Expense Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Weekly Sales"
          telugu="వారపు అమ్మకాలు"
          value="₹14,770"
          note="42 sample orders logged"
          badge="+12% vs last wk"
          icon={IndianRupee}
          tone="sage"
        />
        <StatCard
          label="Money Received"
          telugu="వచ్చిన మొత్తం"
          value="₹13,570"
          note="UPI & cash collections"
          badge="91.8% collected"
          icon={Wallet}
          tone="ochre"
        />
        <StatCard
          label="Weekly Expenses"
          telugu="వారపు ఖర్చులు"
          value="₹5,790"
          note="Supplies, oil & jars"
          badge="Sample cost"
          icon={ShoppingBag}
          tone="peach"
        />
        <StatCard
          label="Estimated Net"
          telugu="అంచనా లాభం"
          value="₹8,980"
          note="Sales minus expenses"
          badge="Healthy margin"
          icon={TrendingUp}
          tone="slateb"
        />
      </section>

      {/* Weekly Performance Chart + Recent Activity */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Chart */}
        <div className="cream-card p-6 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold text-ink">Weekly Performance</h2>
              <p className="text-xs text-ink-muted">
                Sample daily sales vs expenses across the last 7 days (in ₹)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-ink-soft">
                <span className="h-2.5 w-2.5 rounded-full bg-sage-500" />
                Sales
              </span>
              <span className="inline-flex items-center gap-1.5 text-ink-soft">
                <span className="h-2.5 w-2.5 rounded-full bg-peach-400" />
                Expenses
              </span>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_PERFORMANCE_DATA} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6E9B8F" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6E9B8F" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D9855C" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#D9855C" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" stroke="#EAE0CE" vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#61717E', fontSize: 12, fontWeight: 500 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#61717E', fontSize: 12 }}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="sales"
                  name="Sales"
                  stroke="#497A6E"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#salesGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#C96B4B"
                  strokeWidth={2.2}
                  fillOpacity={1}
                  fill="url(#expGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="cream-card p-6 sm:p-7 lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-xl font-bold text-ink">Recent Activity</h2>
              <p className="text-xs text-ink-muted">Latest sample entries from your business</p>
            </div>
            <Sparkles className="h-4 w-4 text-peach-400" />
          </div>

          <div className="space-y-3 flex-1">
            {RECENT_ACTIVITIES.map((item) => {
              const isSale = item.type === 'sale';
              const isExpense = item.type === 'expense';
              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3.5 rounded-2xl border border-cream-200 bg-cream-50/75 p-3.5 transition-colors hover:bg-white hover:border-cream-300"
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isSale
                        ? 'bg-sage-100 text-sage-600'
                        : isExpense
                        ? 'bg-peach-100 text-peach-600'
                        : 'bg-ochre-100 text-ochre-500'
                    }`}
                  >
                    {isSale ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : isExpense ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <Clock className="h-4 w-4" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink leading-snug">{item.title}</p>
                    <p className="font-telugu text-[11px] text-ink-muted mt-0.5">{item.telugu}</p>
                    <p className="text-[11px] text-ink-subtle mt-1">
                      {item.time} • {item.status}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 text-sm font-bold ${
                      isSale
                        ? 'text-sage-600'
                        : isExpense
                        ? 'text-peach-600'
                        : 'text-ochre-500'
                    }`}
                  >
                    {item.amount}
                  </span>
                </div>
              );
            })}
          </div>

          <Link
            to="/run"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl border border-cream-300 bg-white py-2.5 text-xs font-bold text-ink hover:bg-peach-50 hover:border-peach-200 transition-colors"
          >
            View all daily entries <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
