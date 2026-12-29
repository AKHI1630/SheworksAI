import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { FileDown, FileText, Info, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  MONTHLY_TREND_DATA,
  CATEGORY_SPLIT_DATA,
  REPORT_SUMMARIES,
} from '../data/mockData';
import womanSnacks from '../assets/woman-snacks.png';

function ReportTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-2xl border border-cream-300 bg-white/98 px-4 py-3 shadow-lift text-xs">
      <p className="font-bold text-ink mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="inline-flex items-center gap-1.5 text-ink-soft">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-semibold text-ink">₹{entry.value.toLocaleString('en-IN')}</span>
        </div>
      ))}
    </div>
  );
}

export default function ReportsPage() {
  const [pdfMessage, setPdfMessage] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="REPORTS • వ్యాపార నివేదికలు"
        badgeClass="bg-slateb-100 text-slateb-600"
        title="Business Reports"
        telugu="నెలవారీ అమ్మకాలు మరియు ఖర్చుల స్పష్టమైన నివేదికలు"
        description="Review sample monthly performance summaries prepared for easy reading by women entrepreneurs and their families."
        illustration={womanSnacks}
        illustrationAlt="Indian woman entrepreneur packing traditional snacks into pouches"
        actions={
          <button
            type="button"
            onClick={() => setPdfMessage(true)}
            className="btn-primary"
          >
            <FileDown className="h-4 w-4" />
            <span>Generate PDF (Placeholder)</span>
          </button>
        }
      />

      {pdfMessage && (
        <div className="flex items-start justify-between gap-4 rounded-3xl border border-peach-200 bg-peach-50 p-5 text-sm text-ink-soft animate-fade-up">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 shrink-0 text-peach-600 mt-0.5" />
            <div>
              <p className="font-bold text-ink">PDF generation is scheduled for Phase 2</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                This button demonstrates where bilingual Telugu + English monthly PDF exports will
                be triggered once backend reporting is integrated.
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

      {/* Charts Row */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="cream-card p-6 sm:p-7 lg:col-span-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-ink">December Weekly Comparison</h2>
              <p className="text-xs text-ink-muted">Sample revenue vs expenses by week (₹)</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-ink-soft">
                <span className="h-2.5 w-2.5 rounded-full bg-sage-500" />
                Revenue
              </span>
              <span className="inline-flex items-center gap-1.5 text-ink-soft">
                <span className="h-2.5 w-2.5 rounded-full bg-peach-400" />
                Expenses
              </span>
            </div>
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_TREND_DATA} barGap={6} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 4" stroke="#EAE0CE" vertical={false} />
                <XAxis
                  dataKey="week"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#61717E', fontSize: 12, fontWeight: 500 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#61717E', fontSize: 12 }}
                  tickFormatter={(v) => `₹${v / 1000}k`}
                />
                <Tooltip content={<ReportTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#6E9B8F" radius={[10, 10, 4, 4]} />
                <Bar dataKey="expenses" name="Expenses" fill="#D9855C" radius={[10, 10, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Contribution Breakdown */}
        <div className="cream-card p-6 sm:p-7 lg:col-span-5 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-ink">Sample Product Mix</h2>
            <p className="text-xs text-ink-muted mb-6">
              Share of December sample sales (₹47,200) by product line
            </p>

            <div className="space-y-5">
              {CATEGORY_SPLIT_DATA.map((cat) => (
                <div key={cat.name}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-semibold text-ink">{cat.name}</span>
                    <span className="font-bold text-ink-soft">
                      ₹{cat.amount.toLocaleString('en-IN')} ({cat.share}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-cream-200">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${cat.share}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-dashed border-cream-400 bg-cream-50 p-4 text-xs text-ink-muted">
            <div className="flex items-center gap-2 font-bold text-ink mb-1">
              <FileText className="h-4 w-4 text-sage-600" />
              <span>PDF Export Layout Preview</span>
            </div>
            <p>
              Future PDF reports will include your business name, monthly Telugu/English totals,
              category chart, and estimated profit summary.
            </p>
          </div>
        </div>
      </section>

      {/* Monthly Performance Summary Cards */}
      <section>
        <h2 className="text-xl font-bold text-ink mb-4">Monthly Summary Archive (Sample)</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {REPORT_SUMMARIES.map((rep) => (
            <article key={rep.id} className="cream-card-hover p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-ink">{rep.period}</h3>
                  <CheckCircle2 className="h-4 w-4 text-sage-500 shrink-0" />
                </div>
                <p className="font-telugu text-xs text-ink-muted mt-0.5">{rep.telugu}</p>

                <div className="mt-5 space-y-2.5 text-sm border-t border-cream-200 pt-4">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Sample Sales</span>
                    <span className="font-bold text-ink">{rep.sales}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Money Received</span>
                    <span className="font-semibold text-ochre-500">{rep.received}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Sample Expenses</span>
                    <span className="font-semibold text-peach-600">{rep.expenses}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-cream-200">
                    <span className="font-semibold text-ink">Estimated Profit</span>
                    <span className="font-bold text-sage-600">{rep.estimatedProfit}</span>
                  </div>
                </div>
                {rep.note && (
                  <p className="mt-3 text-[11px] leading-snug text-ink-muted bg-cream-50 border border-cream-200 rounded-xl px-3 py-2">
                    {rep.note}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-end justify-between gap-2 text-xs">
                <div className="space-y-0.5 text-ink-muted">
                  {rep.reportingPeriodDays != null ? (
                    <>
                      <p>Reporting period: {rep.reportingPeriodDays} days</p>
                      <p>Detailed daily records: {rep.detailedRecords}</p>
                    </>
                  ) : (
                    <p>{rep.daysLogged} days logged</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPdfMessage(true)}
                  className="font-bold text-sage-600 hover:underline shrink-0"
                >
                  PDF placeholder →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
