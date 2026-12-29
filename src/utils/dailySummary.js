/**
 * Pure utilities for SheWorks AI daily summary records.
 *
 * Standardized record shape (AI-ready for future trend / anomaly analysis):
 * {
 *   id: string,
 *   date: 'YYYY-MM-DD',     // ISO date for reliable chronological sorting
 *   totalSales: number,     // Gross sales recorded for the day
 *   moneyReceived: number,  // Actual cash/UPI money received that day (distinct from sales)
 *   totalExpenses: number,  // Business expenses for the day
 *   notes: string,          // Optional short note for the day
 * }
 *
 * No AI / Gemini integrations are invoked here in Phase 1.
 */

export function normalizeAmount(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100) / 100;
}

/** Current local calendar date in ISO YYYY-MM-DD format (no UTC shift). */
export function getTodayLocalISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDailySummaryRecord({
  id,
  date,
  totalSales,
  moneyReceived,
  totalExpenses,
  notes = '',
}) {
  return {
    id: id || `day-${date}-${Date.now()}`,
    date,
    totalSales: normalizeAmount(totalSales),
    moneyReceived: normalizeAmount(moneyReceived),
    totalExpenses: normalizeAmount(totalExpenses),
    notes: String(notes || '').trim(),
  };
}

export function getRecordEstimatedProfit(record) {
  return normalizeAmount(record.totalSales) - normalizeAmount(record.totalExpenses);
}

/** Sort oldest -> newest for trend charts and future consecutive-day analysis. */
export function sortSummariesAscending(records = []) {
  return [...records].sort((a, b) => a.date.localeCompare(b.date));
}

/** Sort newest -> oldest for human history tables. */
export function sortSummariesDescending(records = []) {
  return [...records].sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Exact Phase 1 financial calculations across daily summary records:
 * - Total sales = sum of daily sales
 * - Total money received = sum of daily received amounts
 * - Total expenses = sum of daily expenses
 * - Estimated profit = total sales minus total expenses
 */
export function calculateDailyTotals(records = []) {
  const totals = records.reduce(
    (acc, record) => ({
      totalSales: acc.totalSales + normalizeAmount(record.totalSales),
      totalMoneyReceived: acc.totalMoneyReceived + normalizeAmount(record.moneyReceived),
      totalExpenses: acc.totalExpenses + normalizeAmount(record.totalExpenses),
    }),
    { totalSales: 0, totalMoneyReceived: 0, totalExpenses: 0 }
  );

  const estimatedProfit = totals.totalSales - totals.totalExpenses;
  const daysCount = records.length;

  return {
    ...totals,
    estimatedProfit,
    daysCount,
    avgDailySales: daysCount > 0 ? Math.round(totals.totalSales / daysCount) : 0,
  };
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dt = new Date(year, month - 1, day);
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function formatFullDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dt = new Date(year, month - 1, day);
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  const abs = Math.abs(num).toLocaleString('en-IN');
  return num < 0 ? `-₹${abs}` : `₹${abs}`;
}

/**
 * Prepare chronological time-series data for charts and future business
 * intelligence engines (sales trend, expense changes, estimated profit).
 */
export function toDailyTrendSeries(records = []) {
  return sortSummariesAscending(records).map((record) => ({
    id: record.id,
    date: record.date,
    label: formatShortDate(record.date),
    totalSales: normalizeAmount(record.totalSales),
    moneyReceived: normalizeAmount(record.moneyReceived),
    totalExpenses: normalizeAmount(record.totalExpenses),
    estimatedProfit: getRecordEstimatedProfit(record),
    notes: record.notes || '',
  }));
}
