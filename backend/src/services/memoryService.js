import { getSchemeById } from './schemeService.js';
import { evaluateSchemeEligibility } from './eligibilityEngine.js';
import { computeGrowthInsights } from './growthInsights.js';

/**
 * User-scoped persistence layer over Supabase PostgreSQL.
 * Every query runs using the caller's verified JWT so Row Level Security
 * (`auth.uid() = user_id`) enforces strict multi-tenant data isolation.
 */

export async function recordMemoryEvent(supabase, userId, { eventType, entityType, entityId, summary }) {
  try {
    await supabase.from('memory_events').insert({
      user_id: userId,
      event_type: eventType,
      entity_type: entityType,
      entity_id: entityId ? String(entityId) : null,
      summary: String(summary || '').slice(0, 240),
    });
  } catch {
    // Audit logging must never corrupt primary user action
  }
}

export async function getUserProfile(supabase, userId) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  return { ok: true, profile: data || null };
}

export async function upsertUserProfile(supabase, userId, payload) {
  const skills = Array.isArray(payload.skills)
    ? payload.skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 20)
    : [];
  const interests = Array.isArray(payload.interests)
    ? payload.interests.map((s) => String(s).trim()).filter(Boolean).slice(0, 20)
    : [];
  const availableBudget =
    payload.availableBudget === '' || payload.availableBudget === null || payload.availableBudget === undefined
      ? null
      : Number(payload.availableBudget);

  if (availableBudget !== null && (!Number.isFinite(availableBudget) || availableBudget < 0)) {
    return { ok: false, status: 400, code: 'INVALID_BUDGET', error: 'Available budget must be non-negative.' };
  }

  const preferredName = String(payload.preferredName ?? '').trim().slice(0, 100);
  const location = String(payload.location ?? '').trim().slice(0, 160);
  const businessGoals = String(payload.businessGoals ?? '').trim().slice(0, 500);
  const languagePreference = String(payload.languagePreference || 'auto').trim().slice(0, 24);
  const profileCompleted = Boolean(preferredName || location || skills.length > 0 || businessGoals);

  const row = {
    user_id: userId,
    preferred_name: preferredName,
    language_preference: languagePreference,
    location,
    skills,
    interests,
    available_budget: availableBudget,
    business_goals: businessGoals,
    profile_completed: profileCompleted,
  };

  const { data, error } = await supabase
    .from('user_profiles')
    .upsert(row, { onConflict: 'user_id' })
    .select('*')
    .single();

  if (error) return { ok: false, error: error.message };

  await recordMemoryEvent(supabase, userId, {
    eventType: 'profile_updated',
    entityType: 'user_profile',
    entityId: userId,
    summary: 'User updated business owner profile preferences.',
  });

  return { ok: true, profile: data };
}

export async function listBusinesses(supabase, userId) {
  const { data, error } = await supabase
    .from('business_profiles')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) return { ok: false, error: error.message };
  return { ok: true, businesses: data || [] };
}

export async function createBusiness(supabase, userId, payload) {
  const startupBudget =
    payload.startupBudget === '' || payload.startupBudget === null || payload.startupBudget === undefined
      ? null
      : Number(payload.startupBudget);

  if (startupBudget !== null && (!Number.isFinite(startupBudget) || startupBudget < 0)) {
    return { ok: false, status: 400, code: 'INVALID_BUDGET', error: 'Startup budget must be non-negative.' };
  }

  const allowedStages = new Set(['exploring', 'starting', 'running', 'growing']);
  const stage = allowedStages.has(payload.stage) ? payload.stage : 'exploring';

  const row = {
    user_id: userId,
    name: String(payload.name || '').trim().slice(0, 140),
    category: String(payload.category || 'general').trim().slice(0, 80),
    stage,
    products_or_services: String(payload.productsOrServices || '').trim().slice(0, 300),
    startup_budget: startupBudget,
    location: String(payload.location || '').trim().slice(0, 160),
    goals: String(payload.goals || '').trim().slice(0, 500),
    is_active: payload.isActive !== false,
  };

  const { data, error } = await supabase
    .from('business_profiles')
    .insert(row)
    .select('*')
    .single();

  if (error) return { ok: false, error: error.message };

  await recordMemoryEvent(supabase, userId, {
    eventType: 'business_created',
    entityType: 'business_profile',
    entityId: data.id,
    summary: `Created business profile (${data.category}).`,
  });

  return { ok: true, business: data };
}

export async function updateBusiness(supabase, userId, businessId, payload) {
  const patch = {};
  if (payload.name !== undefined) patch.name = String(payload.name).trim().slice(0, 140);
  if (payload.category !== undefined) patch.category = String(payload.category).trim().slice(0, 80);
  if (payload.stage !== undefined) {
    if (!['exploring', 'starting', 'running', 'growing'].includes(payload.stage)) {
      return { ok: false, status: 400, code: 'INVALID_STAGE', error: 'Invalid business stage.' };
    }
    patch.stage = payload.stage;
  }
  if (payload.productsOrServices !== undefined) {
    patch.products_or_services = String(payload.productsOrServices).trim().slice(0, 300);
  }
  if (payload.startupBudget !== undefined) {
    const val = payload.startupBudget === null || payload.startupBudget === '' ? null : Number(payload.startupBudget);
    if (val !== null && (!Number.isFinite(val) || val < 0)) {
      return { ok: false, status: 400, code: 'INVALID_BUDGET', error: 'Startup budget must be non-negative.' };
    }
    patch.startup_budget = val;
  }
  if (payload.location !== undefined) patch.location = String(payload.location).trim().slice(0, 160);
  if (payload.goals !== undefined) patch.goals = String(payload.goals).trim().slice(0, 500);
  if (payload.isActive !== undefined) patch.is_active = Boolean(payload.isActive);

  const { data, error } = await supabase
    .from('business_profiles')
    .update(patch)
    .eq('id', businessId)
    .eq('user_id', userId)
    .select('*')
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, status: 404, code: 'NOT_FOUND', error: 'Business profile not found.' };

  return { ok: true, business: data };
}

export async function ensureActiveBusiness(supabase, userId) {
  const res = await listBusinesses(supabase, userId);
  if (!res.ok) return res;
  if (res.businesses.length > 0) {
    const active = res.businesses.find((b) => b.is_active) || res.businesses[0];
    return { ok: true, business: active };
  }
  return createBusiness(supabase, userId, {
    name: '',
    category: 'general',
    stage: 'exploring',
  });
}

function validateSummaryFields(payload) {
  const date = String(payload.date || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { ok: false, code: 'INVALID_DATE', error: 'Valid YYYY-MM-DD date is required.' };
  }
  const totalSales = Number(payload.totalSales);
  const moneyReceived = Number(payload.moneyReceived);
  const totalExpenses = Number(payload.totalExpenses);

  for (const [name, val] of [
    ['totalSales', totalSales],
    ['moneyReceived', moneyReceived],
    ['totalExpenses', totalExpenses],
  ]) {
    if (!Number.isFinite(val) || val < 0) {
      return { ok: false, code: 'INVALID_AMOUNT', error: `${name} must be a non-negative number.` };
    }
  }

  return {
    ok: true,
    values: {
      summary_date: date,
      total_sales: Math.round(totalSales * 100) / 100,
      money_received: Math.round(moneyReceived * 100) / 100,
      total_expenses: Math.round(totalExpenses * 100) / 100,
      notes: String(payload.notes || '').trim().slice(0, 500),
      confirmation_status: 'confirmed',
    },
  };
}

export async function listDailySummaries(supabase, userId, businessId = null) {
  let query = supabase
    .from('daily_summaries')
    .select('*')
    .eq('user_id', userId)
    .order('summary_date', { ascending: true });

  if (businessId) query = query.eq('business_id', businessId);

  const { data, error } = await query;
  if (error) return { ok: false, error: error.message };
  return { ok: true, summaries: data || [] };
}

export async function createDailySummary(supabase, userId, payload) {
  // Never store unconfirmed AI guesses
  if (payload.confirmed !== true) {
    return {
      ok: false,
      status: 400,
      code: 'CONFIRMATION_REQUIRED',
      error: 'Daily summaries can only be saved after explicit user confirmation.',
    };
  }

  const check = validateSummaryFields(payload);
  if (!check.ok) return { ok: false, status: 400, code: check.code, error: check.error };

  let businessId = payload.businessId || null;
  if (!businessId) {
    const biz = await ensureActiveBusiness(supabase, userId);
    if (!biz.ok) return biz;
    businessId = biz.business.id;
  }

  const { data, error } = await supabase
    .from('daily_summaries')
    .insert({
      user_id: userId,
      business_id: businessId,
      ...check.values,
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      return {
        ok: false,
        status: 409,
        code: 'DUPLICATE_DATE',
        error: `A daily summary already exists for ${check.values.summary_date}. Please edit the existing record with confirmation instead.`,
      };
    }
    return { ok: false, error: error.message };
  }

  await recordMemoryEvent(supabase, userId, {
    eventType: 'daily_summary_created',
    entityType: 'daily_summary',
    entityId: data.id,
    summary: `Confirmed daily summary for ${data.summary_date}.`,
  });

  return { ok: true, summary: data };
}

export async function updateDailySummary(supabase, userId, summaryId, payload) {
  if (payload.confirmed !== true) {
    return {
      ok: false,
      status: 400,
      code: 'CONFIRMATION_REQUIRED',
      error: 'Editing a saved daily summary requires explicit user confirmation.',
    };
  }

  const check = validateSummaryFields(payload);
  if (!check.ok) return { ok: false, status: 400, code: check.code, error: check.error };

  const { data, error } = await supabase
    .from('daily_summaries')
    .update(check.values)
    .eq('id', summaryId)
    .eq('user_id', userId)
    .select('*')
    .maybeSingle();

  if (error) {
    if (error.code === '23505') {
      return {
        ok: false,
        status: 409,
        code: 'DUPLICATE_DATE',
        error: `Another daily summary already exists for ${check.values.summary_date}.`,
      };
    }
    return { ok: false, error: error.message };
  }
  if (!data) {
    return { ok: false, status: 404, code: 'NOT_FOUND', error: 'Daily summary not found.' };
  }

  await recordMemoryEvent(supabase, userId, {
    eventType: 'daily_summary_updated',
    entityType: 'daily_summary',
    entityId: data.id,
    summary: `Updated confirmed daily summary for ${data.summary_date}.`,
  });

  return { ok: true, summary: data };
}

export async function listSchemeProgress(supabase, userId) {
  const { data, error } = await supabase
    .from('scheme_progress')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) return { ok: false, error: error.message };

  const { data: docs, error: docErr } = await supabase
    .from('document_checklist_progress')
    .select('*')
    .eq('user_id', userId);

  if (docErr) return { ok: false, error: docErr.message };

  return { ok: true, schemes: data || [], documents: docs || [] };
}

export async function upsertSchemeProgress(supabase, userId, schemeId, payload) {
  const scheme = getSchemeById(schemeId);
  if (!scheme) {
    return { ok: false, status: 404, code: 'SCHEME_NOT_FOUND', error: 'Scheme ID not found in verified registry.' };
  }

  const eligibilityAnswers =
    payload.eligibilityAnswers && typeof payload.eligibilityAnswers === 'object'
      ? payload.eligibilityAnswers
      : {};

  // Always compute latest assessment deterministically from Milestone 5 verified rules
  const latestAssessment = evaluateSchemeEligibility(scheme, eligibilityAnswers);

  const allowedStatuses = new Set([
    'exploring',
    'checking_eligibility',
    'preparing_documents',
    'ready_to_apply',
    'archived',
  ]);
  const activeStatus = allowedStatuses.has(payload.activeStatus)
    ? payload.activeStatus
    : 'checking_eligibility';

  const row = {
    user_id: userId,
    scheme_id: schemeId,
    active_status: activeStatus,
    eligibility_answers: eligibilityAnswers,
    latest_assessment: latestAssessment,
    last_assessed_at: new Date().toISOString(),
    user_notes: String(payload.userNotes || '').trim().slice(0, 500),
  };

  const { data, error } = await supabase
    .from('scheme_progress')
    .upsert(row, { onConflict: 'user_id,scheme_id' })
    .select('*')
    .single();

  if (error) return { ok: false, error: error.message };

  return { ok: true, progress: data, assessment: latestAssessment };
}

export async function upsertDocumentProgress(supabase, userId, payload) {
  const schemeId = String(payload.schemeId || '').trim();
  const documentId = String(payload.documentId || '').trim();
  const status = payload.status;

  if (!schemeId || !documentId || !['have', 'need', 'unclear'].includes(status)) {
    return { ok: false, status: 400, code: 'INVALID_DOCUMENT_STATUS', error: 'Valid schemeId, documentId, and status (have/need/unclear) required.' };
  }

  const { data, error } = await supabase
    .from('document_checklist_progress')
    .upsert(
      { user_id: userId, scheme_id: schemeId, document_id: documentId, status },
      { onConflict: 'user_id,scheme_id,document_id' }
    )
    .select('*')
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, document: data };
}

export async function listGrowthActions(supabase, userId) {
  const { data, error } = await supabase
    .from('growth_actions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { ok: false, error: error.message };
  return { ok: true, actions: data || [] };
}

export async function createGrowthAction(supabase, userId, payload) {
  const actionText = String(payload.actionText || '').trim().slice(0, 300);
  if (!actionText) {
    return { ok: false, status: 400, code: 'EMPTY_ACTION', error: 'Agreed next action text is required.' };
  }
  if (payload.userConfirmed !== true) {
    return { ok: false, status: 400, code: 'CONFIRMATION_REQUIRED', error: 'Growth actions require user confirmation before saving.' };
  }

  const targetDate = payload.targetDate && /^\d{4}-\d{2}-\d{2}$/.test(payload.targetDate)
    ? payload.targetDate
    : null;

  const { data, error } = await supabase
    .from('growth_actions')
    .insert({
      user_id: userId,
      business_id: payload.businessId || null,
      action_text: actionText,
      target_date: targetDate,
      status: 'pending',
      user_confirmed: true,
    })
    .select('*')
    .single();

  if (error) return { ok: false, error: error.message };

  await recordMemoryEvent(supabase, userId, {
    eventType: 'growth_action_created',
    entityType: 'growth_action',
    entityId: data.id,
    summary: 'User saved a confirmed growth action.',
  });

  return { ok: true, action: data };
}

export async function updateGrowthAction(supabase, userId, actionId, payload) {
  const patch = {};
  if (payload.status && ['pending', 'completed', 'dismissed'].includes(payload.status)) {
    patch.status = payload.status;
  }
  if (payload.actionText !== undefined) {
    patch.action_text = String(payload.actionText).trim().slice(0, 300);
  }
  if (payload.targetDate !== undefined) {
    patch.target_date =
      payload.targetDate && /^\d{4}-\d{2}-\d{2}$/.test(payload.targetDate)
        ? payload.targetDate
        : null;
  }

  const { data, error } = await supabase
    .from('growth_actions')
    .update(patch)
    .eq('id', actionId)
    .eq('user_id', userId)
    .select('*')
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, status: 404, code: 'NOT_FOUND', error: 'Growth action not found.' };
  return { ok: true, action: data };
}

/**
 * Load compact, bounded Business Growth Memory context for Voice Assistant startup.
 * Never returns unlimited conversation history or sensitive credentials.
 */
export async function buildBoundedAssistantMemory(supabase, userId) {
  const [profRes, bizRes, sumRes, schemeRes, actRes] = await Promise.all([
    getUserProfile(supabase, userId),
    listBusinesses(supabase, userId),
    listDailySummaries(supabase, userId),
    listSchemeProgress(supabase, userId),
    listGrowthActions(supabase, userId),
  ]);

  const activeBusiness = bizRes.ok
    ? bizRes.businesses.find((b) => b.is_active) || bizRes.businesses[0] || null
    : null;

  const allSummaries = sumRes.ok ? sumRes.summaries : [];
  const recentSummaries = allSummaries.slice(-14); // Bounded recent window
  const pendingActions = (actRes.ok ? actRes.actions : []).filter((a) => a.status === 'pending');
  const incompleteDocuments = (schemeRes.ok ? schemeRes.documents : []).filter(
    (d) => d.status !== 'have'
  );

  const growthInsights = computeGrowthInsights({
    summaries: allSummaries,
    pendingActions,
    incompleteDocuments,
    activeBusiness,
  });

  return {
    profile: profRes.ok && profRes.profile
      ? {
          preferredName: profRes.profile.preferred_name,
          languagePreference: profRes.profile.language_preference,
          location: profRes.profile.location,
          skills: profRes.profile.skills,
          availableBudget: profRes.profile.available_budget,
          businessGoals: profRes.profile.business_goals,
          profileCompleted: profRes.profile.profile_completed,
        }
      : null,
    activeBusiness: activeBusiness
      ? {
          id: activeBusiness.id,
          name: activeBusiness.name,
          category: activeBusiness.category,
          stage: activeBusiness.stage,
          productsOrServices: activeBusiness.products_or_services,
          startupBudget: activeBusiness.startup_budget,
          goals: activeBusiness.goals,
        }
      : null,
    recentSummaries: recentSummaries.map((r) => ({
      date: r.summary_date,
      totalSales: Number(r.total_sales),
      moneyReceived: Number(r.money_received),
      totalExpenses: Number(r.total_expenses),
      estimatedProfit: Number(r.total_sales) - Number(r.total_expenses),
    })),
    growthInsights,
    exploredSchemes: (schemeRes.ok ? schemeRes.schemes : []).map((s) => ({
      schemeId: s.scheme_id,
      activeStatus: s.active_status,
      overallEligibility: s.latest_assessment?.overallStatus || null,
    })),
    incompleteDocuments: incompleteDocuments.slice(0, 15).map((d) => ({
      schemeId: d.scheme_id,
      documentId: d.document_id,
      status: d.status,
    })),
    pendingActions: pendingActions.slice(0, 10).map((a) => ({
      id: a.id,
      actionText: a.action_text,
      targetDate: a.target_date,
    })),
  };
}

export async function exportUserData(supabase, userId) {
  const [prof, biz, sums, schemes, actions, events] = await Promise.all([
    getUserProfile(supabase, userId),
    listBusinesses(supabase, userId),
    listDailySummaries(supabase, userId),
    listSchemeProgress(supabase, userId),
    listGrowthActions(supabase, userId),
    supabase.from('memory_events').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
  ]);

  return {
    ok: true,
    exportedAt: new Date().toISOString(),
    data: {
      profile: prof.profile || null,
      businesses: biz.businesses || [],
      dailySummaries: sums.summaries || [],
      schemeProgress: schemes.schemes || [],
      documentChecklistProgress: schemes.documents || [],
      growthActions: actions.actions || [],
      memoryEvents: events.data || [],
    },
  };
}

export async function deleteAllUserAccountData(supabase, userId) {
  // Delete in child-to-parent order under strict user RLS
  const tables = [
    'memory_events',
    'growth_actions',
    'document_checklist_progress',
    'scheme_progress',
    'daily_summaries',
    'business_profiles',
    'user_profiles',
  ];

  for (const table of tables) {
    const { error } = await supabase.from(table).delete().eq('user_id', userId);
    if (error) {
      return { ok: false, error: `Failed clearing ${table}: ${error.message}` };
    }
  }

  return { ok: true, deletedTables: tables };
}
