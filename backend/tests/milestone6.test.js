import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequireAuth } from '../src/middleware/auth.js';
import {
  createBusiness,
  createDailySummary,
  createGrowthAction,
  deleteAllUserAccountData,
  exportUserData,
  upsertDocumentProgress,
  upsertSchemeProgress,
  upsertUserProfile,
} from '../src/services/memoryService.js';
import { computeGrowthInsights } from '../src/services/growthInsights.js';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';

/** Minimal in-memory mock mimicking Supabase PostgREST chain + RLS per-user isolation. */
function makeMockSupabase(activeUserId, { failTable = null, duplicateDate = false } = {}) {
  const store = {
    user_profiles: [],
    business_profiles: [],
    daily_summaries: [],
    scheme_progress: [],
    document_checklist_progress: [],
    growth_actions: [],
    memory_events: [],
  };
  let seq = 1;

  function makeBuilder(table) {
    let op = 'select';
    let payload = null;
    let filters = [];

    const matches = (row) => filters.every(([k, v]) => row[k] === v);

    const execute = async () => {
      if (failTable === table) return { data: null, error: { message: 'Simulated DB outage' } };
      // Enforce RLS: caller sees/writes only their own user_id
      const rows = store[table].filter((r) => r.user_id === activeUserId);

      if (op === 'select') {
        const res = rows.filter(matches);
        return { data: res, error: null };
      }
      if (op === 'insert') {
        if (table === 'daily_summaries' && duplicateDate) {
          return { data: null, error: { code: '23505', message: 'duplicate key value' } };
        }
        if (payload.user_id !== activeUserId) {
          return { data: null, error: { code: '42501', message: 'RLS violation' } };
        }
        const rec = { id: `${table}-${seq++}`, ...payload };
        store[table].push(rec);
        return { data: rec, error: null };
      }
      if (op === 'upsert') {
        const rec = { id: `${table}-${seq++}`, ...payload };
        const idx = store[table].findIndex((r) => r.user_id === activeUserId && (r.scheme_id === payload.scheme_id || r.document_id === payload.document_id || table === 'user_profiles'));
        if (idx >= 0) store[table][idx] = { ...store[table][idx], ...payload };
        else store[table].push(rec);
        return { data: rec, error: null };
      }
      if (op === 'update') {
        const target = rows.find(matches);
        if (!target) return { data: null, error: null };
        Object.assign(target, payload);
        return { data: target, error: null };
      }
      if (op === 'delete') {
        store[table] = store[table].filter((r) => !(r.user_id === activeUserId && matches(r)));
        return { data: [], error: null };
      }
      return { data: null, error: null };
    };

    const builder = {
      select: () => builder,
      insert: (p) => { op = 'insert'; payload = p; return builder; },
      upsert: (p) => { op = 'upsert'; payload = p; return builder; },
      update: (p) => { op = 'update'; payload = p; return builder; },
      delete: () => { op = 'delete'; return builder; },
      eq: (k, v) => { filters.push([k, v]); return builder; },
      order: () => builder,
      limit: () => builder,
      single: async () => execute(),
      maybeSingle: async () => {
        const r = await execute();
        if (Array.isArray(r.data)) return { data: r.data[0] || null, error: r.error };
        return r;
      },
      then: (resolve, reject) => execute().then(resolve, reject),
    };
    return builder;
  }

  return {
    store,
    from: (table) => makeBuilder(table),
    auth: {
      getUser: async (token) =>
        token === 'valid-jwt'
          ? { data: { user: { id: activeUserId, email: 'user@example.com' } }, error: null }
          : { data: { user: null }, error: { message: 'invalid' } },
    },
  };
}

function makeRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
  return res;
}

test('requireAuth returns 503 when Supabase is not configured', async () => {
  const mw = createRequireAuth({ supabase: { configured: false, url: '' } });
  const res = makeRes();
  await mw({ headers: {} }, res, () => { throw new Error('Should not call next'); });
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.code, 'SUPABASE_NOT_CONFIGURED');
});

test('requireAuth rejects missing and invalid tokens with 401', async () => {
  const mockDb = makeMockSupabase('user-a');
  const mw = createRequireAuth(
    { supabase: { configured: true, url: 'https://test.supabase.co' } },
    { clientFactory: () => mockDb }
  );

  const res1 = makeRes();
  await mw({ headers: {} }, res1, () => { throw new Error('Should not pass'); });
  assert.equal(res1.statusCode, 401);

  const res2 = makeRes();
  await mw({ headers: { authorization: 'Bearer bad-token' } }, res2, () => { throw new Error('Should not pass'); });
  assert.equal(res2.statusCode, 401);

  let passed = false;
  await mw({ headers: { authorization: 'Bearer valid-jwt' } }, makeRes(), () => { passed = true; });
  assert.equal(passed, true);
});

test('profile & business persistence validate inputs and enforce user scoping', async () => {
  const db = makeMockSupabase('user-a');
  const badBudget = await upsertUserProfile(db, 'user-a', { availableBudget: -100 });
  assert.equal(badBudget.ok, false);

  const okProf = await upsertUserProfile(db, 'user-a', {
    preferredName: 'Lakshmi',
    location: 'Tenali',
    skills: ['pickles'],
    availableBudget: 5000,
  });
  assert.equal(okProf.ok, true);
  assert.equal(okProf.profile.user_id, 'user-a');

  const okBiz = await createBusiness(db, 'user-a', {
    name: 'Lakshmi Pickles',
    category: 'pickles',
    stage: 'running',
  });
  assert.equal(okBiz.ok, true);

  const badStage = await createBusiness(db, 'user-a', { stage: 'invalid_stage' });
  assert.equal(badStage.ok, true); // defaults safely to 'exploring'
});

test('daily summary enforces explicit confirmation, non-negatives, and duplicate-date 409', async () => {
  const db = makeMockSupabase('user-a');
  const unconfirmed = await createDailySummary(db, 'user-a', {
    date: '2026-12-29',
    totalSales: 1500,
    moneyReceived: 1200,
    totalExpenses: 500,
    confirmed: false,
  });
  assert.equal(unconfirmed.ok, false);
  assert.equal(unconfirmed.code, 'CONFIRMATION_REQUIRED');

  const neg = await createDailySummary(db, 'user-a', {
    date: '2026-12-29',
    totalSales: -10,
    moneyReceived: 0,
    totalExpenses: 0,
    confirmed: true,
  });
  assert.equal(neg.ok, false);

  const saved = await createDailySummary(db, 'user-a', {
    date: '2026-12-29',
    totalSales: 1500,
    moneyReceived: 1200,
    totalExpenses: 500,
    confirmed: true,
  });
  assert.equal(saved.ok, true);

  const dupDb = makeMockSupabase('user-a', { duplicateDate: true });
  const dup = await createDailySummary(dupDb, 'user-a', {
    date: '2026-12-29',
    totalSales: 1500,
    moneyReceived: 1200,
    totalExpenses: 500,
    confirmed: true,
    businessId: 'biz-1',
  });
  assert.equal(dup.ok, false);
  assert.equal(dup.status, 409);
  assert.equal(dup.code, 'DUPLICATE_DATE');
});

test('scheme progress, document checklist, and growth action persistence work accurately', async () => {
  const db = makeMockSupabase('user-a');
  const sp = await upsertSchemeProgress(db, 'user-a', 'pm-svanidhi', {
    eligibilityAnswers: { street_vendor_ulb: true },
  });
  assert.equal(sp.ok, true);
  assert.equal(sp.assessment.overallStatus, 'insufficient_information');

  const badDoc = await upsertDocumentProgress(db, 'user-a', {
    schemeId: 'pm-svanidhi',
    documentId: 'svanidhi_aadhaar',
    status: 'uploaded_file',
  });
  assert.equal(badDoc.ok, false);

  const okDoc = await upsertDocumentProgress(db, 'user-a', {
    schemeId: 'pm-svanidhi',
    documentId: 'svanidhi_aadhaar',
    status: 'have',
  });
  assert.equal(okDoc.ok, true);

  const unconfAct = await createGrowthAction(db, 'user-a', {
    actionText: 'Prepare festival combo packs',
    userConfirmed: false,
  });
  assert.equal(unconfAct.ok, false);

  const okAct = await createGrowthAction(db, 'user-a', {
    actionText: 'Prepare festival combo packs',
    userConfirmed: true,
  });
  assert.equal(okAct.ok, true);
});

test('growth insights compute deterministic week-over-week trends and consecutive declines', () => {
  const summaries = [];
  for (let i = 1; i <= 14; i += 1) {
    const day = String(i).padStart(2, '0');
    summaries.push({
      summary_date: `2026-12-${day}`,
      total_sales: i <= 7 ? 1000 : 1200 - (i - 8) * 50,
      money_received: i <= 7 ? 900 : 1000,
      total_expenses: i <= 7 ? 400 : 500,
    });
  }
  const insights = computeGrowthInsights({ summaries, pendingActions: [{ id: 1 }] });
  assert.equal(insights.daysCount, 14);
  assert.ok(insights.weekOverWeek !== null);
  assert.ok(insights.consecutiveSalesDeclineDays >= 3);
  assert.ok(insights.reflectionPrompts.length > 0);
  assert.equal(insights.totals.estimatedProfit, insights.totals.totalSales - insights.totals.totalExpenses);
});

test('export and delete isolate data and handle DB failures honestly', async () => {
  const db = makeMockSupabase('user-a');
  await upsertUserProfile(db, 'user-a', { preferredName: 'Lakshmi' });
  db.store.user_profiles.push({ user_id: 'user-b', preferred_name: 'Other User' });

  const exported = await exportUserData(db, 'user-a');
  assert.equal(exported.data.profile.preferred_name, 'Lakshmi');

  const del = await deleteAllUserAccountData(db, 'user-a');
  assert.equal(del.ok, true);
  // Ensure user-b data is completely untouched!
  assert.equal(db.store.user_profiles.length, 1);
  assert.equal(db.store.user_profiles[0].user_id, 'user-b');

  const failingDb = makeMockSupabase('user-a', { failTable: 'daily_summaries' });
  const failRes = await createDailySummary(failingDb, 'user-a', {
    date: '2026-12-29',
    totalSales: 500,
    moneyReceived: 500,
    totalExpenses: 200,
    confirmed: true,
    businessId: 'biz-1',
  });
  assert.equal(failRes.ok, false);
});

test('unconfigured /api/memory routes return honest 503 via Express (and 401 when configured without token)', async () => {
  const unconfiguredCfg = {
    ...loadConfig(),
    supabase: { configured: false, url: '' },
  };
  const appUnconf = createApp(unconfiguredCfg);
  const srv1 = appUnconf.listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${srv1.address().port}/api/memory/profile`);
    assert.equal(res.status, 503);
    assert.equal((await res.json()).code, 'SUPABASE_NOT_CONFIGURED');
  } finally {
    srv1.close();
  }

  const configuredCfg = {
    ...loadConfig(),
    supabase: { configured: true, url: 'https://example.supabase.co' },
  };
  const appConf = createApp(configuredCfg);
  const srv2 = appConf.listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${srv2.address().port}/api/memory/profile`);
    assert.equal(res.status, 401);
    assert.equal((await res.json()).code, 'UNAUTHORIZED');
  } finally {
    srv2.close();
  }
});
