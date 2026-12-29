import React, { createContext, useContext, useMemo, useState } from 'react';
import { INITIAL_DAILY_SUMMARIES } from '../data/mockData';
import {
  calculateDailyTotals,
  createDailySummaryRecord,
  formatFullDate,
  sortSummariesAscending,
  sortSummariesDescending,
  toDailyTrendSeries,
} from '../utils/dailySummary';

const DailySummaryContext = createContext(null);

export function DailySummaryProvider({ children }) {
  const [summaries, setSummaries] = useState(() =>
    sortSummariesAscending(INITIAL_DAILY_SUMMARIES)
  );

  /**
   * Enforce strictly one daily summary per date on BOTH add and edit.
   * Returns { ok: boolean, error?: string, mode?: 'added' | 'updated' }.
   */
  const addOrUpdateSummary = ({ id, date, totalSales, moneyReceived, totalExpenses, notes }) => {
    const normalized = createDailySummaryRecord({
      id,
      date,
      totalSales,
      moneyReceived,
      totalExpenses,
      notes,
    });

    if (id) {
      const conflict = summaries.find(
        (item) => item.date === normalized.date && item.id !== id
      );
      if (conflict) {
        return {
          ok: false,
          error: `Another daily summary already exists for ${formatFullDate(
            normalized.date
          )}. Choose a different date or edit that record directly.`,
        };
      }

      setSummaries((prev) =>
        sortSummariesAscending(
          prev.map((item) => (item.id === id ? { ...normalized, id } : item))
        )
      );
      return { ok: true, mode: 'updated' };
    }

    const existingSameDate = summaries.find((item) => item.date === normalized.date);
    if (existingSameDate) {
      return {
        ok: false,
        error: `A daily summary already exists for ${formatFullDate(
          normalized.date
        )}. Only one summary is allowed per date — please edit the existing record instead.`,
      };
    }

    setSummaries((prev) => sortSummariesAscending([...prev, normalized]));
    return { ok: true, mode: 'added' };
  };

  const value = useMemo(
    () => ({
      summaries,
      historyDesc: sortSummariesDescending(summaries),
      trendSeries: toDailyTrendSeries(summaries),
      totals: calculateDailyTotals(summaries),
      addOrUpdateSummary,
    }),
    [summaries]
  );

  return (
    <DailySummaryContext.Provider value={value}>
      {children}
    </DailySummaryContext.Provider>
  );
}

export function useDailySummaries() {
  const ctx = useContext(DailySummaryContext);
  if (!ctx) {
    throw new Error('useDailySummaries must be used within a DailySummaryProvider');
  }
  return ctx;
}
