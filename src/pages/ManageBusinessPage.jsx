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
} from 'lucide-react';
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
  const { historyDesc, totals, addOrUpdateSummary } = useDailySummaries();

  const [editingId, setEditingId] = useState(null);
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

    const result = await addOrUpdateSummary({
      id: editingId,
      date: form.date,
      totalSales: salesVal,
      moneyReceived: receivedVal,
      totalExpenses: expenseVal,
      notes: form.notes,
    });

    if (!result.ok) {
      setNotice({
        type: 'error',
        text: result.error,
      });
      return;
    }

    const where =
      result.storageMode === 'persistent'
        ? 'saved to your account'
        : 'guest local state only';

    setNotice({
      type: 'success',
      text:
        result.mode === 'updated'
          ? `Updated daily summary for ${formatFullDate(form.date)} (${where}).`
          : `Saved daily summary for ${formatFullDate(form.date)} (${where}).`,
    });

    setEditingId(null);
    setForm(createEmptyForm());
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="RUN • నడపండి"
        badgeClass="bg-sage-100 text-sage-700"
        title="Manage Daily Business"
        telugu="రోజువారీ మొత్తం అమ్మకాలు, వచ్చిన డబ్బు మరియు ఖర్చులు"
        description="Log one calm summary per day instead of individual customer transactions. Money received is tracked separately from total sales so you always see the full picture."
        illustration={womanTailoring}
        illustrationAlt="Indian woman tailor working on a vintage sewing machine"
      />

      {/* Financial Summary Totals (Derived from daily summaries) */}
      <section className="space-y-2.5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Sales"
            telugu="మొత్తం అమ్మకాలు"
            value={formatCurrency(totals.totalSales)}
            note={`Sum across ${totals.daysCount} daily records`}
            badge="Sample data"
            icon={IndianRupee}
            tone="sage"
          />
          <StatCard
            label="Money Received"
            telugu="వచ్చిన మొత్తం"
            value={formatCurrency(totals.totalMoneyReceived)}
            note="Recorded separately from sales"
            badge="Sample total"
            icon={Wallet}
            tone="ochre"
          />
          <StatCard
            label="Total Expenses"
            telugu="మొత్తం ఖర్చులు"
            value={formatCurrency(totals.totalExpenses)}
            note="Sum of daily expenses"
            badge="Sample data"
            icon={ShoppingBag}
            tone="peach"
          />
          <StatCard
            label="Estimated Profit"
            telugu="అంచనా లాభం"
            value={formatCurrency(totals.estimatedProfit)}
            note="Total sales minus total expenses"
            badge="Estimated"
            icon={TrendingUp}
            tone="slateb"
          />
        </div>
        <p className="text-xs text-ink-muted px-1">
          Note: All totals shown here are calculated from sample / locally entered Phase 1 daily
          summaries. Estimated profit is calculated strictly as <strong>Total Sales − Total Expenses</strong>.
        </p>
      </section>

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
                editingId
                  ? 'bg-ochre-100 text-ochre-500'
                  : 'bg-peach-100 text-peach-600'
              }`}
            >
              {editingId ? 'Editing Day' : 'One Entry / Day'}
            </span>
          </div>
          <p className="text-xs text-ink-muted mb-5">
            Enter the day&apos;s combined totals. No need to record separate customer entries.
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
                  placeholder="2000"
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
                  placeholder="1850"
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
                placeholder="700"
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
                placeholder="e.g., Restocked glass jars; strong afternoon sales"
                className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200 resize-none"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button type="submit" className="btn-primary flex-1 justify-center py-3">
                {editingId ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Save Changes</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" />
                    <span>Save Daily Summary</span>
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

            <div className="flex items-start gap-2.5 rounded-2xl border border-dashed border-cream-400 bg-cream-50 p-3.5 text-xs text-ink-muted">
              <Mic className="h-4 w-4 shrink-0 text-sage-600 mt-0.5" />
              <p>
                <strong>Voice Input Placeholder:</strong> In a future phase, speaking your daily
                totals in Telugu will pre-fill these exact fields.
              </p>
            </div>

            {notice.text && (
              <div
                className={`flex items-start gap-2 rounded-2xl border p-3 text-xs animate-fade-up ${
                  notice.type === 'error'
                    ? 'bg-peach-50 border-peach-300 text-peach-600'
                    : notice.type === 'info'
                    ? 'bg-ochre-50 border-ochre-200 text-ochre-500'
                    : 'bg-sage-50 border-sage-200 text-sage-700'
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
                {totals.daysCount} daily records • Click edit to update any day&apos;s figures
              </p>
            </div>
            <span className="pill-badge bg-cream-200 text-ink-soft">
              AI-Ready Chronological Data
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-cream-300 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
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
                          className="inline-flex items-center gap-1 rounded-full border border-cream-300 bg-white px-3 py-1 text-xs font-semibold text-ink-soft hover:border-sage-400 hover:text-sage-700 transition-colors"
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

          <div className="mt-5 flex items-start gap-2 text-xs text-ink-muted bg-cream-50 rounded-2xl p-3.5 border border-cream-200">
            <Info className="h-4 w-4 shrink-0 text-ink-subtle mt-0.5" />
            <span>
              Changes update the Dashboard totals and trend chart immediately using local React
              state. Refreshing the page restores the sample Phase 1 dataset.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
