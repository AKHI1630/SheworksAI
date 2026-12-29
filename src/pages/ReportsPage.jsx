import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { FileDown, FileText, Info, CheckCircle2, ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useDailySummaries } from '../context/DailySummaryContext';
import { formatCurrency } from '../utils/dailySummary';
import womanSnacks from '../assets/woman-snacks.png';

function ReportTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-2xl bg-white px-4 py-3 shadow-lift text-xs">
      <p className="font-bold text-ink mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="inline-flex items-center gap-1.5 text-ink-soft">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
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

function formatMonthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export default function ReportsPage() {
  const { summaries, trendSeries } = useDailySummaries();
  const [pdfMessage, setPdfMessage] = useState(false);

  const monthlyReports = useMemo(() => {
    const groups = new Map();
    for (const row of summaries) {
      const ym = String(row.date || '').slice(0, 7);
      if (!ym) continue;
      if (!groups.has(ym)) {
        groups.set(ym, { ym, sales: 0, received: 0, expenses: 0, days: 0 });
      }
      const g = groups.get(ym);
      g.sales += Number(row.totalSales) || 0;
      g.received += Number(row.moneyReceived) || 0;
      g.expenses += Number(row.totalExpenses) || 0;
      g.days += 1;
    }

    return [...groups.values()]
      .sort((a, b) => b.ym.localeCompare(a.ym))
      .map((g) => ({
        id: g.ym,
        period: formatMonthLabel(g.ym),
        sales: g.sales,
        received: g.received,
        expenses: g.expenses,
        estimatedProfit: g.sales - g.expenses,
        detailedRecords: g.days,
      }));
  }, [summaries]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="REPORTS • వ్యాపార నివేదికలు"
        badgeClass="bg-slateb-100 text-slateb-600"
        title="Business Reports"
        telugu="నెలవారీ అమ్మకాలు మరియు ఖర్చుల స్పష్టమైన నివేదికలు"
        description="Monthly summaries generated strictly from your saved daily business records."
        illustration={womanSnacks}
        illustrationAlt="Indian woman entrepreneur packing traditional snacks into pouches"
        actions={
          summaries.length > 0 ? (
            <button
              type="button"
              onClick={() => setPdfMessage(true)}
              className="btn-primary"
            >
              <FileDown className="h-4 w-4" />
              <span>Export PDF (Planned)</span>
            </button>
          ) : (
            <Link to="/run" className="btn-primary">
              <span>Add First Daily Summary</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )
        }
      />

      {pdfMessage && (
        <div className="flex items-start justify-between gap-4 rounded-3xl bg-peach-50 p-5 text-sm text-ink-soft animate-fade-up">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 shrink-0 text-peach-600 mt-0.5" />
            <div>
              <p className="font-bold text-ink">PDF export is not connected yet</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                All numbers shown below are calculated live from your saved Supabase daily
                summaries. Bilingual PDF download will connect in a later update.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPdfMessage(false)}
            className="text-xs font-bold text-peach-600 hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {summaries.length === 0 ? (
        <section className="rounded-3xl bg-white p-8 sm:p-12 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-200 text-ink-soft">
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold text-ink">No reports available yet</h2>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-ink-muted">
            Reports are created automatically from your actual saved daily summaries. Record your
            first day in Manage Business to generate a monthly summary.
          </p>
          <div className="pt-2">
            <Link to="/run" className="btn-primary">
              <span>Go to Manage Business</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section className="cream-card p-6 sm:p-7">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-ink">Recorded Sales vs Expenses</h2>
                <p className="text-xs text-ink-muted">
                  From your {summaries.length} saved daily{' '}
                  {summaries.length === 1 ? 'record' : 'records'} (₹)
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

            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendSeries} barGap={6} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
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
                  <Tooltip content={<ReportTooltip />} />
                  <Bar dataKey="totalSales" name="Sales" fill="#6E9B8F" radius={[10, 10, 4, 4]} />
                  <Bar dataKey="totalExpenses" name="Expenses" fill="#D9855C" radius={[10, 10, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-ink mb-4">Monthly Summaries</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {monthlyReports.map((rep) => (
                <article key={rep.id} className="cream-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold text-ink">{rep.period}</h3>
                      <CheckCircle2 className="h-4 w-4 text-sage-500 shrink-0" />
                    </div>

                    <div className="mt-5 space-y-2.5 text-sm border-t border-cream-200 pt-4">
                      <div className="flex justify-between">
                        <span className="text-ink-muted">Total Sales</span>
                        <span className="font-bold text-ink">{formatCurrency(rep.sales)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink-muted">Money Received</span>
                        <span className="font-semibold text-ochre-500">
                          {formatCurrency(rep.received)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink-muted">Total Expenses</span>
                        <span className="font-semibold text-peach-600">
                          {formatCurrency(rep.expenses)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-cream-200">
                        <span className="font-semibold text-ink">Estimated Profit</span>
                        <span className="font-bold text-sage-600">
                          {formatCurrency(rep.estimatedProfit)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-xs text-ink-muted">
                    Detailed daily records saved: {rep.detailedRecords}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
