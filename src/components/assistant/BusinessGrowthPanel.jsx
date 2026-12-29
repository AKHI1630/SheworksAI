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
import { ArrowRight, TrendingUp } from 'lucide-react';
import { useDailySummaries } from '../../context/DailySummaryContext';
import { formatCurrency } from '../../utils/dailySummary';
import { getWorkspaceStrings } from '../../utils/workspaceStrings';

function GrowthTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs shadow-card">
      <p className="font-bold text-ink mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="flex justify-between gap-4">
          <span style={{ color: entry.color }}>{entry.name}</span>
          <span className="font-semibold text-ink">
            ₹{Number(entry.value).toLocaleString('en-IN')}
          </span>
        </p>
      ))}
    </div>
  );
}

/**
 * Panel G — Business Growth visual workspace.
 * Uses only confirmed / sample DailySummaryContext records — never invents trends.
 */
export function BusinessGrowthPanel({ activeLanguage = 'en-IN' }) {
  const { totals, trendSeries } = useDailySummaries();
  const t = getWorkspaceStrings(activeLanguage);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-sage-600" />
          <h3 className="text-xl font-bold text-ink">{t.headings.growth}</h3>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/run"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink-soft hover:text-sage-700"
          >
            Track in Manage
          </Link>
          <Link
            to="/grow"
            className="inline-flex items-center gap-1 text-xs font-bold text-sage-700 hover:underline"
          >
            Open Grow <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl bg-sage-50 p-4">
          <p className="text-[10px] font-bold uppercase text-sage-700">Total Sales</p>
          <p className="font-display text-xl font-bold text-ink mt-1">
            {formatCurrency(totals.totalSales)}
          </p>
        </div>
        <div className="rounded-2xl bg-ochre-50 p-4">
          <p className="text-[10px] font-bold uppercase text-ochre-500">Money Received</p>
          <p className="font-display text-xl font-bold text-ink mt-1">
            {formatCurrency(totals.totalMoneyReceived)}
          </p>
        </div>
        <div className="rounded-2xl bg-peach-50 p-4">
          <p className="text-[10px] font-bold uppercase text-peach-600">Expenses</p>
          <p className="font-display text-xl font-bold text-ink mt-1">
            {formatCurrency(totals.totalExpenses)}
          </p>
        </div>
        <div className="rounded-2xl bg-cream-100 p-4">
          <p className="text-[10px] font-bold uppercase text-ink-muted">Est. Profit</p>
          <p className="font-display text-xl font-bold text-ink mt-1">
            {formatCurrency(totals.estimatedProfit)}
          </p>
        </div>
      </div>

      {trendSeries.length >= 2 && (
        <div className="h-[220px] w-full rounded-2xl bg-cream-50/70 p-3">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 4" stroke="#EAE0CE" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: '#61717E', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#61717E', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<GrowthTooltip />} />
              <Area type="monotone" dataKey="totalSales" name="Sales" stroke="#497A6E" fill="#6E9B8F" fillOpacity={0.22} />
              <Area type="monotone" dataKey="totalExpenses" name="Expenses" stroke="#C96B4B" fill="#D9855C" fillOpacity={0.18} />
              <Area type="monotone" dataKey="estimatedProfit" name="Est. Profit" stroke="#B48228" fill="#D8A14A" fillOpacity={0.12} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="text-[11px] text-ink-muted">
        Showing sample / confirmed local daily summaries. Estimated profit = Total Sales − Total Expenses (distinct from money received).
      </p>
    </div>
  );
}
