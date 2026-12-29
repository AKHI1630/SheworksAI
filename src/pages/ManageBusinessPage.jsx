import React, { useState, useMemo } from 'react';
import {
  IndianRupee,
  Wallet,
  ShoppingBag,
  PlusCircle,
  Info,
  Mic,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { DAILY_ENTRIES } from '../data/mockData';
import womanTailoring from '../assets/woman-tailoring.png';

export default function ManageBusinessPage() {
  const [entries, setEntries] = useState(DAILY_ENTRIES);
  const [filter, setFilter] = useState('All');
  const [item, setItem] = useState('');
  const [type, setType] = useState('sale');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('UPI');
  const [notice, setNotice] = useState('');

  const totals = useMemo(() => {
    return entries.reduce(
      (acc, row) => ({
        sales: acc.sales + row.sales,
        received: acc.received + row.received,
        expense: acc.expense + row.expense,
      }),
      { sales: 0, received: 0, expense: 0 }
    );
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (filter === 'All') return entries;
    if (filter === 'Sales') return entries.filter((e) => e.sales > 0);
    if (filter === 'Expenses') return entries.filter((e) => e.expense > 0);
    return entries;
  }, [entries, filter]);

  const handleAddPreview = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!item.trim() || !num || num <= 0) {
      setNotice('Please enter an item description and valid amount to preview adding a summary.');
      return;
    }

    const newRow = {
      id: Date.now(),
      date: '29 Dec 2026',
      item: item.trim(),
      category: type === 'sale' ? 'Sample Sale' : 'Sample Expense',
      sales: type === 'sale' ? num : 0,
      received: type === 'sale' ? num : 0,
      expense: type === 'expense' ? num : 0,
      mode,
    };

    setEntries((prev) => [newRow, ...prev]);
    setItem('');
    setAmount('');
    setNotice('Added to local Phase 1 preview list (resets when page refreshes).');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="RUN • నడపండి"
        badgeClass="bg-sage-100 text-sage-700"
        title="Manage Daily Business"
        telugu="రోజువారీ అమ్మకాలు, వచ్చిన డబ్బు మరియు ఖర్చుల వివరాలు"
        description="A calm everyday record space to track sales, money received via cash or UPI, and daily supply purchases without complex spreadsheets."
        illustration={womanTailoring}
        illustrationAlt="Indian woman tailor working on a vintage sewing machine"
      />

      {/* Daily Summary Totals */}
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Sales (Sample)"
          telugu="మొత్తం అమ్మకాలు"
          value={`₹${totals.sales.toLocaleString('en-IN')}`}
          note="From displayed entries"
          badge="Sample ledger"
          icon={IndianRupee}
          tone="sage"
        />
        <StatCard
          label="Money Received"
          telugu="చేతికి వచ్చిన మొత్తం"
          value={`₹${totals.received.toLocaleString('en-IN')}`}
          note="Cash & UPI collections"
          badge={`₹${Math.max(0, totals.sales - totals.received).toLocaleString('en-IN')} pending`}
          icon={Wallet}
          tone="ochre"
        />
        <StatCard
          label="Expenses Recorded"
          telugu="ఖర్చు చేసిన మొత్తం"
          value={`₹${totals.expense.toLocaleString('en-IN')}`}
          note="Oil, packaging & supplies"
          badge="Sample cost"
          icon={ShoppingBag}
          tone="peach"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Placeholder Form for Adding Daily Summaries */}
        <div className="cream-card p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-xl font-bold text-ink">Add Daily Summary</h2>
            <span className="pill-badge bg-peach-100 text-peach-600">Preview Form</span>
          </div>
          <p className="text-xs text-ink-muted mb-5">
            Placeholder for quick daily entry. In Phase 2, speaking in Telugu will fill this
            automatically.
          </p>

          <form onSubmit={handleAddPreview} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-cream-100 p-1 border border-cream-300">
              <button
                type="button"
                onClick={() => setType('sale')}
                className={`rounded-xl py-2 text-xs font-bold transition-all ${
                  type === 'sale'
                    ? 'bg-sage-600 text-white shadow-sm'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                Sale Entry
              </button>
              <button
                type="button"
                onClick={() => setType('expense')}
                className={`rounded-xl py-2 text-xs font-bold transition-all ${
                  type === 'expense'
                    ? 'bg-peach-500 text-white shadow-sm'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                Expense Entry
              </button>
            </div>

            <div>
              <label htmlFor="entry-item" className="block text-xs font-bold text-ink-muted mb-1.5">
                Item or Note
              </label>
              <input
                id="entry-item"
                type="text"
                value={item}
                onChange={(e) => setItem(e.target.value)}
                placeholder="e.g., 2 jars of Lemon Pickle"
                className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="entry-amount" className="block text-xs font-bold text-ink-muted mb-1.5">
                  Amount (₹)
                </label>
                <input
                  id="entry-amount"
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="450"
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
                />
              </div>

              <div>
                <label htmlFor="entry-mode" className="block text-xs font-bold text-ink-muted mb-1.5">
                  Payment Mode
                </label>
                <select
                  id="entry-mode"
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-ink focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
                >
                  <option>UPI</option>
                  <option>Cash</option>
                  <option>Partial</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full justify-center py-3">
              <PlusCircle className="h-4 w-4" />
              <span>Add to Preview List</span>
            </button>

            <div className="flex items-start gap-2.5 rounded-2xl border border-dashed border-cream-400 bg-cream-50 p-3.5 text-xs text-ink-muted">
              <Mic className="h-4 w-4 shrink-0 text-sage-600 mt-0.5" />
              <p>
                <strong>Voice Capture Placeholder:</strong> Telugu speech-to-entry will be enabled
                when backend AI services connect in a later phase.
              </p>
            </div>

            {notice && (
              <div className="flex items-start gap-2 rounded-2xl bg-sage-50 border border-sage-200 p-3 text-xs text-sage-700 animate-fade-up">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
            )}
          </form>
        </div>

        {/* Sample Entries Table */}
        <div className="cream-card p-6 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-ink">Recent Daily Summaries</h2>
              <p className="text-xs text-ink-muted">Sample entries stored in browser memory only</p>
            </div>

            <div className="inline-flex rounded-full bg-cream-100 p-1 border border-cream-300">
              {['All', 'Sales', 'Expenses'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    filter === tab
                      ? 'bg-white text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[500px]">
              <thead>
                <tr className="border-b border-cream-300 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="pb-3 pr-3">Item / Summary</th>
                  <th className="pb-3 px-3">Date</th>
                  <th className="pb-3 px-3">Mode</th>
                  <th className="pb-3 pl-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {filteredEntries.map((row) => {
                  const isSale = row.sales > 0;
                  return (
                    <tr key={row.id} className="hover:bg-cream-50/70 transition-colors">
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold text-ink">{row.item}</p>
                        <p className="text-[11px] text-ink-muted">{row.category}</p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-ink-muted whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            row.mode === 'UPI'
                              ? 'bg-sage-100 text-sage-700'
                              : row.mode === 'Partial'
                              ? 'bg-ochre-100 text-ochre-500'
                              : 'bg-cream-200 text-ink-soft'
                          }`}
                        >
                          {row.mode}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 pl-3 text-right font-bold whitespace-nowrap ${
                          isSale ? 'text-sage-600' : 'text-peach-600'
                        }`}
                      >
                        {isSale
                          ? `+₹${row.sales.toLocaleString('en-IN')}`
                          : `-₹${row.expense.toLocaleString('en-IN')}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs text-ink-muted bg-cream-50 rounded-2xl p-3.5 border border-cream-200">
            <Info className="h-4 w-4 shrink-0 text-ink-subtle" />
            <span>
              Database persistence is not part of Phase 1. Refreshing the page restores the initial
              sample entries.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
