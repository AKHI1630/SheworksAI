import React, { useState } from 'react';
import {
  IndianRupee,
  Wallet,
  ShoppingBag,
  TrendingUp,
  PlusCircle,
  Pencil,
  X,
  Info,
  Mic,
  CheckCircle2,
  Calendar,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { useDailySummaries } from '../context/DailySummaryContext';
import {
  formatCurrency,
  formatFullDate,
  getRecordEstimatedProfit,
  getTodayLocalISO,
} from '../utils/dailySummary';
import womanTailoring from '../assets/woman-tailoring.png';

function createEmptyForm() {
  return {
    date: getTodayLocalISO(),
    totalSales: '',
    moneyReceived: '',
    totalExpenses: '',
    notes: '',
  };
}

export default function ManageBusinessPage() {
  const { historyDesc, totals, storageMode, syncError, addOrUpdateSummary, retryConnection } =
    useDailySummaries();

  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => createEmptyForm());
  const [notice, setNotice] = useState({ type: '', text: '' });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (notice.text) setNotice({ type: '', text: '' });
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    setForm({
      date: record.date,
      totalSales: String(record.totalSales),
      moneyReceived: String(record.moneyReceived),
      totalExpenses: String(record.totalExpenses),
      notes: record.notes || '',
    });
    setNotice({
      type: 'info',
      text: `Editing daily summary for ${formatFullDate(record.date)}. Update fields and save.`,
    });
    document.getElementById('daily-summary-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setNotice({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.date) {
      setNotice({ type: 'error', text: 'Please select a date for the daily summary.' });
      return;
    }

    const salesVal = Number(form.totalSales);
    const receivedVal = Number(form.moneyReceived);
    const expenseVal = Number(form.totalExpenses);

    if (
      form.totalSales === '' ||
      form.moneyReceived === '' ||
      form.totalExpenses === '' ||
      !Number.isFinite(salesVal) ||
      !Number.isFinite(receivedVal) ||
      !Number.isFinite(expenseVal) ||
      salesVal < 0 ||
      receivedVal < 0 ||
      expenseVal < 0
    ) {
      setNotice({
        type: 'error',
        text: 'Please enter valid non-negative numbers for sales, money received, and expenses.',
      });
      return;
    }

    setSaving(true);
    try {
      const result = await addOrUpdateSummary({
        id: editingId,
        date: form.date,
        totalSales: salesVal,
        moneyReceived: receivedVal,
        totalExpenses: expenseVal,
        notes: form.notes,
      });

      if (!result.ok) {
        // Keep form input intact on failure so nothing is lost
        setNotice({ type: 'error', text: result.error });
        return;
      }

      setNotice({
        type: 'success',
        text:
          result.mode === 'updated'
            ? `Updated daily summary for ${formatFullDate(form.date)} in your guest database session.`
            : `Saved daily summary for ${formatFullDate(form.date)} in your guest database session.`,
      });

      setEditingId(null);
      setForm(createEmptyForm());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="MANAGE • నడపండి"
        badgeClass="bg-sage-100 text-sage-700"
        title="Manage Daily Business"
        telugu="రోజువారీ మొత్తం అమ్మకాలు, వచ్చిన డబ్బు మరియు ఖర్చులు"
        description="Log one confirmed summary per day. Money received is tracked separately from total sales and estimated profit."
        illustration={womanTailoring}
        illustrationAlt="Indian woman tailor working on a vintage sewing machine"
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

      {/* Financial Summary Totals (Only when real records exist) */}
      {totals.daysCount > 0 && (
        <section className="space-y-2.5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Sales"
              telugu="మొత్తం అమ్మకాలు"
              value={formatCurrency(totals.totalSales)}
              note={`Sum across ${totals.daysCount} saved ${totals.daysCount === 1 ? 'day' : 'days'}`}
              badge="Recorded"
              icon={IndianRupee}
              tone="sage"
            />
            <StatCard
              label="Money Received"
              telugu="వచ్చిన మొత్తం"
              value={formatCurrency(totals.totalMoneyReceived)}
              note="Recorded separately from sales"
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
            Estimated profit is calculated strictly as{' '}
            <strong>Total Sales − Total Expenses</strong>.
          </p>
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Daily Summary Form */}
        <div
          id="daily-summary-form"
          className="cream-card p-6 sm:p-7 lg:col-span-5 scroll-mt-24"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-xl font-bold text-ink">
              {editingId ? 'Edit Daily Summary' : 'Add Daily Summary'}
            </h2>
            <span
              className={`pill-badge ${
                editingId ? 'bg-ochre-100 text-ochre-500' : 'bg-peach-100 text-peach-600'
              }`}
            >
              {editingId ? 'Editing Day' : 'One Entry / Day'}
            </span>
          </div>
          <p className="text-xs text-ink-muted mb-5">
            Enter the day&apos;s combined totals and confirm to save.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="summary-date"
                className="block text-xs font-bold text-ink-muted mb-1.5"
              >
                Date
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle" />
                <input
                  id="summary-date"
                  type="date"
                  value={form.date}
                  onChange={handleChange('date')}
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 pl-10 pr-4 py-3 text-sm font-medium text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="summary-sales"
                  className="block text-xs font-bold text-ink-muted mb-1.5"
                >
                  Total Sales for Day (₹)
                </label>
                <input
                  id="summary-sales"
                  type="number"
                  min="0"
                  step="1"
                  value={form.totalSales}
                  onChange={handleChange('totalSales')}
                  placeholder="Enter amount"
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
                />
              </div>

              <div>
                <label
                  htmlFor="summary-received"
                  className="block text-xs font-bold text-ink-muted mb-1.5"
                >
                  Money Received (₹)
                </label>
                <input
                  id="summary-received"
                  type="number"
                  min="0"
                  step="1"
                  value={form.moneyReceived}
                  onChange={handleChange('moneyReceived')}
                  placeholder="Enter amount"
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="summary-expenses"
                className="block text-xs font-bold text-ink-muted mb-1.5"
              >
                Total Expenses for Day (₹)
              </label>
              <input
                id="summary-expenses"
                type="number"
                min="0"
                step="1"
                value={form.totalExpenses}
                onChange={handleChange('totalExpenses')}
                placeholder="Enter amount"
                className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>

            <div>
              <label
                htmlFor="summary-notes"
                className="block text-xs font-bold text-ink-muted mb-1.5"
              >
                Optional Notes
              </label>
              <textarea
                id="summary-notes"
                rows={2}
                value={form.notes}
                onChange={handleChange('notes')}
                placeholder="Optional note for this day"
                className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200 resize-none"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex-1 justify-center py-3 disabled:opacity-50"
              >
                {editingId ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" />
                    <span>{saving ? 'Saving...' : 'Confirm & Save'}</span>
                  </>
                )}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="btn-secondary py-3 px-4"
                >
                  <X className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <Link
              to="/assistant"
              className="flex items-start gap-2.5 rounded-2xl bg-cream-50 p-3.5 text-xs text-ink-muted hover:bg-cream-100 transition-colors"
            >
              <Mic className="h-4 w-4 shrink-0 text-sage-600 mt-0.5" />
              <p>
                Prefer speaking? Open the <strong>Voice Assistant</strong> to dictate your daily
                totals in Telugu, English, or Hindi.
              </p>
            </Link>

            {notice.text && (
              <div
                role="alert"
                className={`flex items-start gap-2 rounded-2xl p-3 text-xs animate-fade-up ${
                  notice.type === 'error'
                    ? 'bg-peach-50 text-peach-600'
                    : notice.type === 'info'
                    ? 'bg-ochre-50 text-ochre-500'
                    : 'bg-sage-50 text-sage-700'
                }`}
              >
                {notice.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>{notice.text}</span>
              </div>
            )}
          </form>
        </div>

        {/* Daily History Table */}
        <div className="cream-card p-6 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-ink">Daily Summary History</h2>
              <p className="text-xs text-ink-muted">
                {totals.daysCount} saved {totals.daysCount === 1 ? 'record' : 'records'}
              </p>
            </div>
            {storageMode === 'persistent' && (
              <span className="pill-badge bg-sage-100 text-sage-700">
                Supabase Guest Session
              </span>
            )}
          </div>

          {historyDesc.length === 0 ? (
            <div className="rounded-2xl bg-cream-50 px-6 py-12 text-center space-y-2">
              <p className="text-sm font-semibold text-ink">No daily summaries saved yet</p>
              <p className="text-xs text-ink-muted">
                Save your first day&apos;s totals using the form. Saved records persist across page
                refreshes in your private guest database session.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-cream-200 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    <th className="pb-3 pr-3">Date &amp; Notes</th>
                    <th className="pb-3 px-2 text-right">Sales</th>
                    <th className="pb-3 px-2 text-right">Received</th>
                    <th className="pb-3 px-2 text-right">Expenses</th>
                    <th className="pb-3 px-2 text-right">Est. Profit</th>
                    <th className="pb-3 pl-2 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {historyDesc.map((row) => {
                    const estProfit = getRecordEstimatedProfit(row);
                    const isEditing = editingId === row.id;
                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors ${
                          isEditing ? 'bg-ochre-50/70' : 'hover:bg-cream-50/70'
                        }`}
                      >
                        <td className="py-3.5 pr-3 align-top">
                          <p className="font-semibold text-ink whitespace-nowrap">
                            {formatFullDate(row.date)}
                          </p>
                          {row.notes ? (
                            <p className="mt-0.5 text-[11px] leading-snug text-ink-muted max-w-[200px]">
                              {row.notes}
                            </p>
                          ) : (
                            <p className="mt-0.5 text-[11px] italic text-ink-subtle">No notes</p>
                          )}
                        </td>
                        <td className="py-3.5 px-2 text-right font-semibold text-sage-600 whitespace-nowrap align-top">
                          {formatCurrency(row.totalSales)}
                        </td>
                        <td className="py-3.5 px-2 text-right font-semibold text-ochre-500 whitespace-nowrap align-top">
                          {formatCurrency(row.moneyReceived)}
                        </td>
                        <td className="py-3.5 px-2 text-right font-semibold text-peach-600 whitespace-nowrap align-top">
                          {formatCurrency(row.totalExpenses)}
                        </td>
                        <td
                          className={`py-3.5 px-2 text-right font-bold whitespace-nowrap align-top ${
                            estProfit >= 0 ? 'text-ink' : 'text-peach-600'
                          }`}
                        >
                          {formatCurrency(estProfit)}
                        </td>
                        <td className="py-3.5 pl-2 text-right align-top">
                          <button
                            type="button"
                            onClick={() => handleEdit(row)}
                            className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-ink-soft hover:bg-sage-100 hover:text-sage-700 transition-colors"
                            aria-label={`Edit summary for ${formatFullDate(row.date)}`}
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
