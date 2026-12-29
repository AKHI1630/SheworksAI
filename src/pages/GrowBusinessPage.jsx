import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  TrendingUp,
  Lightbulb,
  Info,
  ArrowRight,
  ClipboardList,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useDailySummaries } from '../context/DailySummaryContext';
import { formatCurrency, formatFullDate } from '../utils/dailySummary';
import womanGrowing from '../assets/woman-growing.png';

export default function GrowBusinessPage() {
  const { summaries, totals } = useDailySummaries();

  const insights = useMemo(() => {
    if (summaries.length < 3) return [];

    const peakDay = summaries.reduce(
      (best, cur) => (cur.totalSales > best.totalSales ? cur : best),
      summaries[0]
    );
    const expenseRatio =
      totals.totalSales > 0 ? Math.round((totals.totalExpenses / totals.totalSales) * 100) : 0;

    let trailingDecline = 0;
    for (let i = summaries.length - 1; i > 0; i -= 1) {
      if (summaries[i].totalSales < summaries[i - 1].totalSales) trailingDecline += 1;
      else break;
    }

    return [
      {
        id: 'peak',
        tag: 'Peak Sales Day',
        metric: formatCurrency(peakDay.totalSales),
        title: `Highest recorded sales occurred on ${formatFullDate(peakDay.date)}`,
        summary: `Average daily sales across your ${summaries.length} saved days is ${formatCurrency(totals.avgDailySales)}.`,
        bg: 'bg-peach-50',
        badge: 'bg-peach-100 text-peach-600',
      },
      {
        id: 'expense-ratio',
        tag: 'Expense Ratio',
        metric: `${expenseRatio}%`,
        title: 'Expenses relative to recorded total sales',
        summary: `Total expenses (${formatCurrency(totals.totalExpenses)}) compared against total sales (${formatCurrency(totals.totalSales)}).`,
        bg: 'bg-sage-50',
        badge: 'bg-sage-100 text-sage-700',
      },
      {
        id: 'trend',
        tag: 'Recent Trend',
        metric: trailingDecline >= 2 ? `${trailingDecline}-day dip` : 'Stable / varied',
        title:
          trailingDecline >= 2
            ? `Sales declined for ${trailingDecline} consecutive recorded days`
            : 'No multi-day consecutive sales decline detected',
        summary:
          trailingDecline >= 2
            ? 'Consider reviewing demand, pricing, or stock availability on recent days.'
            : 'Keep saving daily summaries to surface multi-day changes early.',
        bg: 'bg-ochre-50',
        badge: 'bg-ochre-100 text-ochre-500',
      },
    ];
  }, [summaries, totals]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="GROW • ఎదగండి"
        badgeClass="bg-ochre-100 text-ochre-500"
        title="Grow Your Business"
        telugu="మీ నిజమైన వ్యాపార రికార్డుల ఆధారంగా వృద్ధి సూచనలు"
        description="Deterministic business insights computed strictly from your saved daily summaries — never fabricated trends or invented scores."
        illustration={womanGrowing}
        illustrationAlt="Smiling Indian woman entrepreneur holding a notebook and smartphone next to a small potted sprout"
        actions={
          <div className="flex flex-wrap gap-3">
            <Link to="/run" className="btn-primary">
              <ClipboardList className="h-4 w-4" />
              <span>Track in Manage</span>
            </Link>
            <Link to="/assistant" className="btn-secondary">
              <Sparkles className="h-4 w-4" />
              <span>Ask Voice Assistant</span>
            </Link>
          </div>
        }
      />

      {/* Real Insights OR Honest Empty State */}
      {insights.length === 0 ? (
        <section className="rounded-3xl bg-white p-8 sm:p-12 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ochre-100 text-ochre-500">
            <TrendingUp className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold text-ink">Not enough data for insights yet</h2>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-ink-muted">
            You currently have <strong>{summaries.length}</strong> saved daily{' '}
            {summaries.length === 1 ? 'record' : 'records'}. Save at least <strong>3 days</strong> of
            actual sales and expenses in Manage Business so real peak-day, expense-ratio, and trend
            insights can be calculated.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/run" className="btn-primary">
              <span>Record Daily Summaries</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/reports" className="btn-secondary">
              <span>View Reports</span>
            </Link>
          </div>
        </section>
      ) : (
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-ink">Computed Business Insights</h2>
              <p className="text-sm text-ink-muted">
                Derived directly from your {summaries.length} saved daily records.
              </p>
            </div>
            <span className="pill-badge bg-sage-100 text-sage-700">Live Calculations</span>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {insights.map((insight) => (
              <article key={insight.id} className={`rounded-3xl p-6 flex flex-col justify-between ${insight.bg}`}>
                <div>
                  <span className={`pill-badge ${insight.badge}`}>{insight.tag}</span>
                  <p className="mt-5 font-display text-3xl font-bold text-ink">{insight.metric}</p>
                  <h3 className="mt-2 text-lg font-bold leading-snug text-ink">{insight.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{insight.summary}</p>
                </div>
                <div className="mt-5 pt-3 border-t border-cream-200 flex items-center gap-1.5 text-xs font-semibold text-sage-700">
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Calculated from saved records</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl bg-cream-50 px-5 py-4 text-xs text-ink-muted">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-ink-subtle" />
        <span>
          Actual business history is kept strictly separate from hypothetical planning or startup
          budget estimates. Simulations never enter your saved financial records.
        </span>
      </div>
    </div>
  );
}
