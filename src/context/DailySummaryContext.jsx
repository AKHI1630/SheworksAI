import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_DAILY_SUMMARIES } from '../data/mockData';
import {
  calculateDailyTotals,
  createDailySummaryRecord,
  formatFullDate,
  sortSummariesAscending,
  sortSummariesDescending,
  toDailyTrendSeries,
} from '../utils/dailySummary';
import { useAuth } from './AuthContext';
import {
  getMemoryDailySummaries,
  saveMemoryDailySummary,
  updateMemoryDailySummary,
} from '../services/memoryApi';

const DailySummaryContext = createContext(null);

function mapDbSummary(row) {
  return createDailySummaryRecord({
    id: row.id,
    date: row.summary_date,
    totalSales: Number(row.total_sales),
    moneyReceived: Number(row.money_received),
    totalExpenses: Number(row.total_expenses),
    notes: row.notes || '',
  });
}

export function DailySummaryProvider({ children }) {
  const { user, accessToken } = useAuth();
  const [summaries, setSummaries] = useState(() =>
    sortSummariesAscending(INITIAL_DAILY_SUMMARIES)
  );
  const [storageMode, setStorageMode] = useState('guest'); // 'persistent' | 'guest'
  const [syncError, setSyncError] = useState('');

  const refreshSummaries = useCallback(async () => {
    if (!user || !accessToken) {
      setStorageMode('guest');
      setSyncError('');
      setSummaries(sortSummariesAscending(INITIAL_DAILY_SUMMARIES));
      return;
    }

    const res = await getMemoryDailySummaries(accessToken);
    if (!res.ok) {
      setStorageMode('guest');
      setSyncError(res.message || 'Could not load saved daily summaries.');
      return;
    }

    setStorageMode('persistent');
    setSyncError('');
    setSummaries(sortSummariesAscending((res.summaries || []).map(mapDbSummary)));
  }, [user, accessToken]);

  useEffect(() => {
    refreshSummaries();
  }, [refreshSummaries]);

  /**
   * Enforce strictly one daily summary per date on BOTH add and edit.
   * Uses persistent Supabase-backed /api/memory/daily-summaries when signed in,
   * and preserves guest/demo local React state when not signed in.
   */
  const addOrUpdateSummary = async ({ id, date, totalSales, moneyReceived, totalExpenses, notes }) => {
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
          storageMode,
          error: `Another daily summary already exists for ${formatFullDate(
            normalized.date
          )}. Choose a different date or edit that record directly.`,
        };
      }
    } else {
      const existingSameDate = summaries.find((item) => item.date === normalized.date);
      if (existingSameDate) {
        return {
          ok: false,
          storageMode,
          error: `A daily summary already exists for ${formatFullDate(
            normalized.date
          )}. Only one summary is allowed per date — please edit the existing record instead.`,
        };
      }
    }

    // Persistent backend save when authenticated
    if (user && accessToken && storageMode === 'persistent') {
      const apiRes = id
        ? await updateMemoryDailySummary(accessToken, id, normalized)
        : await saveMemoryDailySummary(accessToken, normalized);

      if (!apiRes.ok) {
        return {
          ok: false,
          storageMode: 'persistent',
          code: apiRes.code,
          error: apiRes.message,
        };
      }

      const saved = mapDbSummary(apiRes.summary);
      setSummaries((prev) =>
        id
          ? sortSummariesAscending(prev.map((item) => (item.id === id ? saved : item)))
          : sortSummariesAscending([...prev, saved])
      );
      return { ok: true, mode: id ? 'updated' : 'added', storageMode: 'persistent', record: saved };
    }

    // Guest/demo local-only fallback
    if (id) {
      setSummaries((prev) =>
        sortSummariesAscending(
          prev.map((item) => (item.id === id ? { ...normalized, id } : item))
        )
      );
      return { ok: true, mode: 'updated', storageMode: 'guest' };
    }

    setSummaries((prev) => sortSummariesAscending([...prev, normalized]));
    return { ok: true, mode: 'added', storageMode: 'guest' };
  };

  const value = useMemo(
    () => ({
      summaries,
      storageMode,
      syncError,
      historyDesc: sortSummariesDescending(summaries),
      trendSeries: toDailyTrendSeries(summaries),
      totals: calculateDailyTotals(summaries),
      addOrUpdateSummary,
      refreshSummaries,
    }),
    [summaries, storageMode, syncError, refreshSummaries]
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
