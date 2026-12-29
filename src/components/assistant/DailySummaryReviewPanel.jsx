import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Info, Calendar, ArrowRight } from 'lucide-react';
import { useDailySummaries } from '../../context/DailySummaryContext';
import {
  formatCurrency,
  formatFullDate,
  getTodayLocalISO,
} from '../../utils/dailySummary';

/**
 * Reusable Daily Summary Review Card for future voice-extracted entries.
 *
 * Accepts extracted values ({ date, totalSales, moneyReceived, totalExpenses, notes })
 * and lets the user review/edit EVERY field before explicitly saving through the
 * existing DailySummaryContext (preserving duplicate-date validation and
 * deterministic Estimated Profit = Total Sales - Total Expenses).
 */
export function DailySummaryReviewPanel({
  initialValues = null,
  sourceLabel = 'Draft values for review (not from live speech recognition)',
  onSaved,
  onCancel,
}) {
  const { addOrUpdateSummary } = useDailySummaries();

  const [draft, setDraft] = useState(() => ({
    date: initialValues?.date || getTodayLocalISO(),
    totalSales: initialValues?.totalSales ?? '',
    moneyReceived: initialValues?.moneyReceived ?? '',
    totalExpenses: initialValues?.totalExpenses ?? '',
    notes: initialValues?.notes || '',
  }));
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!initialValues) return;
    setDraft({
      date: initialValues.date || getTodayLocalISO(),
      totalSales: initialValues.totalSales ?? '',
      moneyReceived: initialValues.moneyReceived ?? '',
      totalExpenses: initialValues.totalExpenses ?? '',
      notes: initialValues.notes || '',
    });
    setFeedback({ type: '', text: '' });
  }, [initialValues]);

  const salesNum = draft.totalSales === '' ? null : Number(draft.totalSales);
  const expNum = draft.totalExpenses === '' ? null : Number(draft.totalExpenses);
  const estimatedProfit =
    salesNum !== null &&
    expNum !== null &&
    Number.isFinite(salesNum) &&
    Number.isFinite(expNum)
      ? salesNum - expNum
      : null;

  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();

    const s = Number(draft.totalSales);
    const r = Number(draft.moneyReceived);
    const x = Number(draft.totalExpenses);

    if (!draft.date) {
      setFeedback({ type: 'error', text: 'Please select a date.' });
      return;
    }

    if (
      draft.totalSales === '' ||
      draft.moneyReceived === '' ||
      draft.totalExpenses === '' ||
      !Number.isFinite(s) ||
      !Number.isFinite(r) ||
      !Number.isFinite(x) ||
      s < 0 ||
      r < 0 ||
      x < 0
    ) {
      setFeedback({
        type: 'error',
        text: 'Enter valid non-negative amounts for total sales, money received, and total expenses before saving.',
      });
      return;
    }

    setSaving(true);
    try {
      const result = await addOrUpdateSummary({
        date: draft.date,
        totalSales: s,
        moneyReceived: r,
        totalExpenses: x,
        notes: draft.notes,
      });

      if (!result.ok) {
        // Preserve draft cleanly so user can fix or retry
        setFeedback({ type: 'error', text: result.error });
        return;
      }

      setFeedback({
        type: 'success',
        text:
          result.storageMode === 'persistent'
            ? `Saved daily summary for ${formatFullDate(draft.date)} to your account database.`
            : `Saved daily summary for ${formatFullDate(draft.date)} in local application state only — changes may not survive a page refresh.`,
      });
      onSaved?.(result);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-bold text-ink">Review Daily Summary</h3>
          <p className="text-xs text-ink-muted">{sourceLabel}</p>
        </div>
        <Link
          to="/run"
          className="inline-flex items-center gap-1 text-xs font-bold text-sage-700 hover:underline"
        >
          Open Manage Business <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="review-date" className="block text-[11px] font-bold text-ink-muted mb-1">
            Date
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-subtle" />
            <input
              id="review-date"
              type="date"
              value={draft.date}
              onChange={(e) => setDraft((p) => ({ ...p, date: e.target.value }))}
              className="w-full rounded-xl border border-cream-300 bg-white pl-9 pr-3 py-2.5 text-xs font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>
        </div>

        <div>
          <label htmlFor="review-sales" className="block text-[11px] font-bold text-ink-muted mb-1">
            Total Sales (₹)
          </label>
          <input
            id="review-sales"
            type="number"
            min="0"
            value={draft.totalSales}
            onChange={(e) => setDraft((p) => ({ ...p, totalSales: e.target.value }))}
            placeholder="0"
            className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-xs font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>

        <div>
          <label htmlFor="review-received" className="block text-[11px] font-bold text-ink-muted mb-1">
            Money Received (₹)
          </label>
          <input
            id="review-received"
            type="number"
            min="0"
            value={draft.moneyReceived}
            onChange={(e) => setDraft((p) => ({ ...p, moneyReceived: e.target.value }))}
            placeholder="0"
            className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-xs font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>

        <div>
          <label htmlFor="review-expenses" className="block text-[11px] font-bold text-ink-muted mb-1">
            Total Expenses (₹)
          </label>
          <input
            id="review-expenses"
            type="number"
            min="0"
            value={draft.totalExpenses}
            onChange={(e) => setDraft((p) => ({ ...p, totalExpenses: e.target.value }))}
            placeholder="0"
            className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-xs font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-12 items-end">
        <div className="sm:col-span-8">
          <label htmlFor="review-notes" className="block text-[11px] font-bold text-ink-muted mb-1">
            Optional Notes
          </label>
          <input
            id="review-notes"
            type="text"
            value={draft.notes}
            onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
            placeholder="Optional context note for the day"
            className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-xs text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>

        <div className="sm:col-span-4 rounded-xl bg-sage-50 border border-sage-200 px-3.5 py-2 text-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sage-700">
            Estimated Profit
          </p>
          <p className="font-display text-lg font-bold text-ink">
            {estimatedProfit !== null ? formatCurrency(estimatedProfit) : '—'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button type="submit" className="btn-primary py-2.5 px-5 text-xs">
          <CheckCircle2 className="h-4 w-4" />
          <span>Confirm &amp; Save (Local State)</span>
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary py-2.5 px-4 text-xs">
            Clear Draft
          </button>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-2xl bg-cream-50 border border-cream-200 px-3.5 py-2.5 text-[11px] text-ink-muted">
        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-ink-subtle" />
        <span>
          Estimated profit (Total Sales − Total Expenses) is distinct from money received and must
          never be treated as household income or official annual turnover.
        </span>
      </div>

      {feedback.text && (
        <div
          className={`rounded-2xl border px-3.5 py-2.5 text-xs ${
            feedback.type === 'error'
              ? 'border-peach-300 bg-peach-50 text-peach-600'
              : 'border-sage-200 bg-sage-50 text-sage-700'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </form>
  );
}
