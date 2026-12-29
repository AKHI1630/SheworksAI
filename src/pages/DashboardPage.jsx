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
  Calendar,
  AlertCircle,
  Mic,
  RotateCcw,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { useDailySummaries } from '../context/DailySummaryContext';
import {
  formatCurrency,
  formatFullDate,
  getRecordEstimatedProfit,
} from '../utils/dailySummary';
import heroEntrepreneur from '../assets/hero-entrepreneur.png';
import womanPickles from '../assets/woman-pickles.png';
import womanTailoring from '../assets/woman-tailoring.png';
import womanGrowing from '../assets/woman-growing.png';

const QUICK_PILLARS = [
  {
    key: 'DISCOVER',
    telugu: 'మొదలుపెట్టండి',
    title: 'Discover Opportunities',
    description: 'Explore starter business ideas, verified government schemes, and eligibility.',
    to: '/start',
    image: womanPickles,
    wrap: 'bg-peach-50 hover:bg-peach-100/70',
    badge: 'bg-peach-100 text-peach-600',
  },
  {
    key: 'MANAGE',
    telugu: 'నడపండి',
    title: 'Manage Daily Business',
    description: 'Add or edit confirmed daily summaries with sales, money received, and expenses.',
    to: '/run',
    image: womanTailoring,
    wrap: 'bg-sage-50 hover:bg-sage-100/70',
    badge: 'bg-sage-100 text-sage-700',
  },
  {
    key: 'GROW',
    telugu: 'ఎదగండి',
    title: 'Grow With Insights',
    description: 'Review trends derived from your saved records and plan practical next steps.',
    to: '/grow',
    image: womanGrowing,
    wrap: 'bg-ochre-50 hover:bg-ochre-100/70',
    badge: 'bg-ochre-100 text-ochre-500',
  },
];

function CustomChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-2xl bg-white px-4 py-3 shadow-lift text-xs">
      <p className="font-bold text-ink mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="inline-flex items-center gap-1.5 text-ink-soft">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-ink">
            ₹{Number(entry.value).toLocaleString('en-IN')}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { summaries, storageMode, syncError, totals, trendSeries, historyDesc, retryConnection } =
    useDailySummaries();
  const recentDays = historyDesc.slice(0, 4);
  const hasRecords = summaries.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="Business Overview"
        badgeClass="bg-sage-100 text-sage-700"
        title="Welcome to SheWorks AI"
        telugu="రోజువారీ వ్యాపార సారాంశం — మీ నిజమైన రికార్డుల ఆధారంగా"
        description="Track your daily sales, money received, and expenses directly from confirmed records saved in your guest session."
        illustration={heroEntrepreneur}
        illustrationAlt="Smiling Indian woman entrepreneur holding her smartphone"
        actions={
          <>
            <Link to="/run" className="btn-primary">
              <ClipboardList className="h-4 w-4" />
              <span>{hasRecords ? 'Manage Daily Records' : 'Record First Day'}</span>
            </Link>
            <Link to="/assistant" className="btn-secondary">
              <Mic className="h-4 w-4" />
              <span>Voice Assistant</span>
            </Link>
          </>
        }
      />

      {storageMode === 'error' && syncError && (
        <div
          role="alert"
          className="flex flex-wrap items-start justify-between gap-3 rounded-2xl bg-peach-50 px-5 py-4 text-xs text-peach-600"
        >
          <span className="inline-flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{syncError}</span>
          </span>
          <button
            type="button"
            onClick={retryConnection}
            className="inline-flex items-center gap-1 font-bold underline shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      )}

      {/* DISCOVER • MANAGE • GROW Quick Cards */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl font-bold text-ink">Your Business Workspace</h2>
            <p className="text-xs text-ink-muted">
              Jump directly into any phase — no required order.
            </p>
          </div>
          <Link to="/start" className="text-xs font-semibold text-sage-600 hover:underline">
            Explore opportunities →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {QUICK_PILLARS.map((card) => (
            <Link
              key={card.key}
              to={card.to}
              className={`group flex items-center gap-4 rounded-3xl p-5 transition-colors ${card.wrap}`}
            >
              <div className="flex-1 min-w-0">
                <span className={`pill-badge ${card.badge} mb-2`}>{card.key}</span>
                <h3 className="text-lg font-bold text-ink">{card.title}</h3>
                <p className="font-telugu text-[11px] font-medium text-ink-muted">{card.telugu}</p>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">{card.description}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-ink group-hover:text-sage-600">
                  Open{' '}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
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

      {/* Real Empty State OR Live Financial Overview */}
      {!hasRecords ? (
        <section className="rounded-3xl bg-white p-8 sm:p-12 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold text-ink">No business records yet</h2>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-ink-muted">
            Your dashboard stays completely empty until you save your first daily summary. Record
            one day&apos;s total sales, money received, and expenses to see real totals and trends
            here.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/run" className="btn-primary">
              <span>Add First Daily Summary</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/assistant" className="btn-secondary">
              <span>Tell Voice Assistant</span>
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section className="space-y-2.5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Total Sales"
                telugu="మొత్తం అమ్మకాలు"
                value={formatCurrency(totals.totalSales)}
                note={`Across ${totals.daysCount} recorded ${totals.daysCount === 1 ? 'day' : 'days'}`}
                badge={`Avg ${formatCurrency(totals.avgDailySales)}/day`}
                icon={IndianRupee}
                tone="sage"
              />
              <StatCard
                label="Money Received"
                telugu="వచ్చిన మొత్తం"
                value={formatCurrency(totals.totalMoneyReceived)}
                note="Tracked separately from sales"
                badge="Recorded"
                icon={Wallet}
                tone="ochre"
              />
              <StatCard
                label="Total Expenses"
                telugu="మొత్తం ఖర్చులు"
                value={formatCurrency(totals.totalExpenses)}
                note="Sum of daily expenses"
                badge="Recorded"
                icon={ShoppingBag}
                tone="peach"
              />
              <StatCard
                label="Estimated Profit"
                telugu="అంచనా లాభం"
                value={formatCurrency(totals.estimatedProfit)}
                note="Total sales minus expenses"
                badge="Estimated"
                icon={TrendingUp}
                tone="slateb"
              />
            </div>
            <p className="text-xs text-ink-muted px-1">
              Calculated from your saved daily summaries. <strong>Money received</strong> is kept
              separate from <strong>total sales</strong> and <strong>estimated profit</strong>.
            </p>
          </section>

          <section className="grid gap-6 lg:grid-cols-12">
            {/* Daily Sales Trend Chart */}
            <div className="cream-card p-6 sm:p-7 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-ink">Daily Sales Trend</h2>
                  <p className="text-xs text-ink-muted">
                    Saved daily sales vs expenses (in ₹)
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-ink-soft">
                    <span className="h-2.5 w-2.5 rounded-full bg-sage-500" />
                    Total Sales
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-ink-soft">
                    <span className="h-2.5 w-2.5 rounded-full bg-peach-400" />
                    Expenses
                  </span>
                </div>
              </div>

              {trendSeries.length < 2 ? (
                <div className="flex h-[240px] items-center justify-center rounded-2xl bg-cream-50 px-6 text-center text-sm text-ink-muted">
                  Add at least 2 days of records to plot your sales and expense trend.
                </div>
              ) : (
                <div className="h-[290px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={trendSeries}
                      margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
                    >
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
                        dataKey="label"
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
                        dataKey="totalSales"
                        name="Total Sales"
                        stroke="#497A6E"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#salesGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="totalExpenses"
                        name="Total Expenses"
                        stroke="#C96B4B"
                        strokeWidth={2.2}
                        fillOpacity={1}
                        fill="url(#expGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Recent Daily Summaries */}
            <div className="cream-card p-6 sm:p-7 lg:col-span-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-xl font-bold text-ink">Recent Daily Summaries</h2>
                  <p className="text-xs text-ink-muted">Latest saved records</p>
                </div>
                <Sparkles className="h-4 w-4 text-peach-400" />
              </div>

              <div className="space-y-3 flex-1">
                {recentDays.map((day) => {
                  const estProfit = getRecordEstimatedProfit(day);
                  return (
                    <div
                      key={day.id}
                      className="flex items-start gap-3.5 rounded-2xl bg-cream-50 p-3.5"
                    >
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-100 text-sage-600">
                        <Calendar className="h-4 w-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink leading-snug">
                          {formatFullDate(day.date)}
                        </p>
                        <p className="text-[11px] text-ink-muted mt-0.5 truncate">
                          {day.notes || 'Daily business summary'}
                        </p>
                        <p className="text-[11px] text-ink-subtle mt-1">
                          Received {formatCurrency(day.moneyReceived)} • Exp{' '}
                          {formatCurrency(day.totalExpenses)}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-sage-600">
                          {formatCurrency(day.totalSales)}
                        </p>
                        <p className="text-[11px] font-medium text-ink-muted">
                          Est. {formatCurrency(estProfit)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Link
                to="/run"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-cream-100 py-2.5 text-xs font-bold text-ink hover:bg-cream-200 transition-colors"
              >
                Add or edit daily summaries <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
