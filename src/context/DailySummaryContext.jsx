import React, { createContext, useContext, useMemo, useState } from 'react';
import { INITIAL_DAILY_SUMMARIES } from '../data/mockData';
import {
  calculateDailyTotals,
  createDailySummaryRecord,
  sortSummariesAscending,
  sortSummariesDescending,
  toDailyTrendSeries,
} from '../utils/dailySummary';

const DailySummaryContext = createContext(null);

export function DailySummaryProvider({ children }) {
  const [summaries, setSummaries] = useState(() =>
    sortSummariesAscending(INITIAL_DAILY_SUMMARIES)
  );

  const addOrUpdateSummary = ({ id, date, totalSales, moneyReceived, totalExpenses, notes }) => {
    const normalized = createDailySummaryRecord({
      id,
      date,
      totalSales,
      moneyReceived,
      totalExpenses,
      notes,
    });

    setSummaries((prev) => {
      // Editing an existing record by id
      if (id) {
        return sortSummariesAscending(
          prev.map((item) => (item.id === id ? { ...normalized, id } : item))
        );
      }

      // If a record already exists for the same date, replace it cleanly
      const existingByDate = prev.find((item) => item.date === normalized.date);
      if (existingByDate) {
        return sortSummariesAscending(
          prev.map((item) =>
            item.date === normalized.date ? { ...normalized, id: existingByDate.id } : item
          )
        );
      }

      return sortSummariesAscending([...prev, normalized]);
    });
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
