/**
 * Deterministic Growth Intelligence Engine (pure JavaScript — zero Gemini math).
 *
 * Rules:
 * - Quantifies changes before describing them.
 * - Never invents historical data.
 * - Asks about possible causes instead of assuming them.
 * - Keeps totalSales, moneyReceived, and estimatedProfit strictly distinct.
 * - Never promises business growth or loan approval.
 */

function sumField(records, key) {
  return records.reduce((acc, r) => acc + (Number(r[key]) || 0), 0);
}

function pctChange(prev, curr) {
  if (!Number.isFinite(prev) || prev === 0) return null;
  return Math.round(((curr - prev) / prev) * 100);
}

function sortAsc(records = []) {
  return [...records].sort((a, b) =>
    String(a.summary_date || a.date || '').localeCompare(String(b.summary_date || b.date || ''))
  );
}

export function computeGrowthInsights({
  summaries = [],
  pendingActions = [],
  incompleteDocuments = [],
  activeBusiness = null,
} = {}) {
  const ordered = sortAsc(summaries);
  const daysCount = ordered.length;

  const totalSales = sumField(ordered, 'total_sales' in (ordered[0] || {}) ? 'total_sales' : 'totalSales');
  const totalMoneyReceived = sumField(
    ordered,
    'money_received' in (ordered[0] || {}) ? 'money_received' : 'moneyReceived'
  );
  const totalExpenses = sumField(
    ordered,
    'total_expenses' in (ordered[0] || {}) ? 'total_expenses' : 'totalExpenses'
  );
  const estimatedProfit = totalSales - totalExpenses;

  const normalized = ordered.map((r) => {
    const s = Number(r.total_sales ?? r.totalSales) || 0;
    const rec = Number(r.money_received ?? r.moneyReceived) || 0;
    const exp = Number(r.total_expenses ?? r.totalExpenses) || 0;
    return {
      date: r.summary_date || r.date,
      totalSales: s,
      moneyReceived: rec,
      totalExpenses: exp,
      estimatedProfit: s - exp,
    };
  });

  const insights = [];
  const reflectionPrompts = [];

  // Week-over-week comparison ONLY when at least 14 confirmed records exist
  let weekOverWeek = null;
  if (normalized.length >= 14) {
    const last7 = normalized.slice(-7);
    const prev7 = normalized.slice(-14, -7);
    const currSales = sumField(last7, 'totalSales');
    const prevSales = sumField(prev7, 'totalSales');
    const currExp = sumField(last7, 'totalExpenses');
    const prevExp = sumField(prev7, 'totalExpenses');
    const currProfit = currSales - currExp;
    const prevProfit = prevSales - prevExp;

    weekOverWeek = {
      salesChangePct: pctChange(prevSales, currSales),
      expensesChangePct: pctChange(prevExp, currExp),
      profitChangePct: pctChange(prevProfit, currProfit),
      recentWeek: { totalSales: currSales, totalExpenses: currExp, estimatedProfit: currProfit },
      previousWeek: { totalSales: prevSales, totalExpenses: prevExp, estimatedProfit: prevProfit },
    };

    if (weekOverWeek.salesChangePct !== null) {
      insights.push({
        type: 'sales_wow',
        metric: `${weekOverWeek.salesChangePct >= 0 ? '+' : ''}${weekOverWeek.salesChangePct}%`,
        message: `Last 7 recorded days sales were ₹${currSales.toLocaleString('en-IN')} vs ₹${prevSales.toLocaleString('en-IN')} in the prior 7 days (${weekOverWeek.salesChangePct >= 0 ? '+' : ''}${weekOverWeek.salesChangePct}%).`,
      });
      if (weekOverWeek.salesChangePct < 0) {
        reflectionPrompts.push('What might have caused lower sales in the most recent 7 days?');
      }
    }
    if (weekOverWeek.expensesChangePct !== null && weekOverWeek.expensesChangePct > 10) {
      insights.push({
        type: 'expenses_wow',
        metric: `+${weekOverWeek.expensesChangePct}%`,
        message: `Expenses rose from ₹${prevExp.toLocaleString('en-IN')} to ₹${currExp.toLocaleString('en-IN')} (+${weekOverWeek.expensesChangePct}%).`,
      });
      reflectionPrompts.push('Did you purchase bulk stock, packaging, or face higher ingredient prices?');
    }
  }

  // Consecutive-day sales decline detector (needs >= 3 recorded days)
  let consecutiveSalesDecline = 0;
  for (let i = normalized.length - 1; i >= 1; i -= 1) {
    if (normalized[i].totalSales < normalized[i - 1].totalSales) {
      consecutiveSalesDecline += 1;
    } else {
      break;
    }
  }
  if (consecutiveSalesDecline >= 2 && normalized.length >= 3) {
    const startRec = normalized[normalized.length - 1 - consecutiveSalesDecline];
    const endRec = normalized[normalized.length - 1];
    insights.push({
      type: 'consecutive_decline',
      metric: `${consecutiveSalesDecline + 1} days`,
      message: `Sales declined across ${consecutiveSalesDecline + 1} consecutive recorded days from ₹${startRec.totalSales.toLocaleString('en-IN')} (${startRec.date}) to ₹${endRec.totalSales.toLocaleString('en-IN')} (${endRec.date}).`,
    });
    reflectionPrompts.push('Was footfall slower, or were fewer orders taken during those days?');
  }

  // Cash-flow distinction note when money received differs from recorded sales
  if (daysCount > 0 && totalMoneyReceived !== totalSales) {
    const diff = totalSales - totalMoneyReceived;
    insights.push({
      type: 'cashflow_note',
      metric: `₹${Math.abs(diff).toLocaleString('en-IN')}`,
      message:
        diff > 0
          ? `Recorded sales (₹${totalSales.toLocaleString('en-IN')}) exceed money received (₹${totalMoneyReceived.toLocaleString('en-IN')}) by ₹${diff.toLocaleString('en-IN')}.`
          : `Money received (₹${totalMoneyReceived.toLocaleString('en-IN')}) exceeds recorded sales (₹${totalSales.toLocaleString('en-IN')}) by ₹${Math.abs(diff).toLocaleString('en-IN')}.`,
    });
  }

  return {
    daysCount,
    totals: {
      totalSales,
      totalMoneyReceived,
      totalExpenses,
      estimatedProfit,
    },
    weekOverWeek,
    consecutiveSalesDeclineDays: consecutiveSalesDecline >= 2 ? consecutiveSalesDecline + 1 : 0,
    insights,
    reflectionPrompts,
    pendingActionsCount: pendingActions.length,
    incompleteDocumentsCount: incompleteDocuments.length,
    activeBusinessName: activeBusiness?.name || activeBusiness?.category || null,
    disclaimer:
      'Insights are deterministic estimates from confirmed daily summaries only. Estimated profit (sales − expenses) is distinct from money received and is not an audited accounting figure.',
  };
}
