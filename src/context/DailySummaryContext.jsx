import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  const { user, accessToken, loading: authLoading, guestError, retryGuestSession } = useAuth();
  const [summaries, setSummaries] = useState([]);
  const [storageMode, setStorageMode] = useState('loading'); // 'loading' | 'persistent' | 'error'
  const [syncError, setSyncError] = useState('');

  const refreshSummaries = useCallback(async () => {
    if (authLoading) {
      setStorageMode('loading');
      return;
    }

    if (!user || !accessToken) {
      setStorageMode('error');
      setSyncError(
        guestError ||
          'Database session is unavailable. Saved records cannot be loaded until connection succeeds.'
      );
      setSummaries([]);
      return;
    }

    setStorageMode('loading');
    const res = await getMemoryDailySummaries(accessToken);
    if (!res.ok) {
      setStorageMode('error');
      setSyncError(res.message || 'Could not load saved daily summaries from Supabase.');
      setSummaries([]);
      return;
    }

    setStorageMode('persistent');
    setSyncError('');
    setSummaries(sortSummariesAscending((res.summaries || []).map(mapDbSummary)));
  }, [user, accessToken, authLoading, guestError]);

  useEffect(() => {
    refreshSummaries();
  }, [refreshSummaries]);

  /**
   * Persist confirmed daily summaries strictly through Supabase RLS-protected endpoints.
   * NEVER substitutes mock data and NEVER silently falls back to local React state!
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
      const conflict = summaries.find((item) => item.date === normalized.date && item.id !== id);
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

    if (!user || !accessToken) {
      return {
        ok: false,
        storageMode: 'error',
        error:
          guestError ||
          'Could not save because no active database guest session is connected. Please retry.',
      };
    }

    const apiRes = id
      ? await updateMemoryDailySummary(accessToken, id, normalized)
      : await saveMemoryDailySummary(accessToken, normalized);

    if (!apiRes.ok) {
      return {
        ok: false,
        storageMode: 'error',
        code: apiRes.code,
        error: apiRes.message || 'Could not save daily summary to Supabase. Nothing was overwritten.',
      };
    }

    const saved = mapDbSummary(apiRes.summary);
    setStorageMode('persistent');
    setSyncError('');
    setSummaries((prev) =>
      id
        ? sortSummariesAscending(prev.map((item) => (item.id === id ? saved : item)))
        : sortSummariesAscending([...prev, saved])
    );

    return {
      ok: true,
      mode: id ? 'updated' : 'added',
      storageMode: 'persistent',
      record: saved,
    };
  };

  const retryConnection = useCallback(async () => {
    const next = await retryGuestSession();
    if (next?.access_token) {
      await refreshSummaries();
    }
  }, [retryGuestSession, refreshSummaries]);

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
      retryConnection,
    }),
    [summaries, storageMode, syncError, refreshSummaries, retryConnection]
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
