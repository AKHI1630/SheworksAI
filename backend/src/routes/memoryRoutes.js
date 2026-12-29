import express from 'express';
import { createRequireAuth } from '../middleware/auth.js';
import {
  buildBoundedAssistantMemory,
  createBusiness,
  createDailySummary,
  createGrowthAction,
  deleteAllUserAccountData,
  exportUserData,
  getUserProfile,
  listBusinesses,
  listDailySummaries,
  listGrowthActions,
  listSchemeProgress,
  updateBusiness,
  updateDailySummary,
  updateGrowthAction,
  upsertDocumentProgress,
  upsertSchemeProgress,
  upsertUserProfile,
} from '../services/memoryService.js';
import { computeGrowthInsights } from '../services/growthInsights.js';

export function createMemoryRouter(config) {
  const router = express.Router();
  const requireAuth = createRequireAuth(config);

  // Protect EVERY memory endpoint with verified Supabase JWT + RLS client
  router.use(requireAuth);

  // Bounded context loader for Voice Assistant startup
  router.get('/context', async (req, res) => {
    const memory = await buildBoundedAssistantMemory(req.supabase, req.authUser.id);
    return res.status(200).json({ status: 'ok', memory });
  });

  // Profile
  router.get('/profile', async (req, res) => {
    const result = await getUserProfile(req.supabase, req.authUser.id);
    if (!result.ok) return res.status(502).json({ status: 'error', message: result.error });
    return res.status(200).json({ status: 'ok', profile: result.profile });
  });

  router.put('/profile', async (req, res) => {
    const result = await upsertUserProfile(req.supabase, req.authUser.id, req.body || {});
    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code || 'PROFILE_SAVE_FAILED',
        message: result.error,
      });
    }
    return res.status(200).json({ status: 'ok', profile: result.profile });
  });

  // Businesses
  router.get('/businesses', async (req, res) => {
    const result = await listBusinesses(req.supabase, req.authUser.id);
    if (!result.ok) return res.status(502).json({ status: 'error', message: result.error });
    return res.status(200).json({ status: 'ok', businesses: result.businesses });
  });

  router.post('/businesses', async (req, res) => {
    const result = await createBusiness(req.supabase, req.authUser.id, req.body || {});
    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code || 'BUSINESS_SAVE_FAILED',
        message: result.error,
      });
    }
    return res.status(201).json({ status: 'ok', business: result.business });
  });

  router.put('/businesses/:id', async (req, res) => {
    const result = await updateBusiness(
      req.supabase,
      req.authUser.id,
      req.params.id,
      req.body || {}
    );
    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code || 'BUSINESS_UPDATE_FAILED',
        message: result.error,
      });
    }
    return res.status(200).json({ status: 'ok', business: result.business });
  });

  // Daily Summaries (strict duplicate-date 409 & explicit confirmation required)
  router.get('/daily-summaries', async (req, res) => {
    const businessId = req.query.businessId || null;
    const result = await listDailySummaries(req.supabase, req.authUser.id, businessId);
    if (!result.ok) return res.status(502).json({ status: 'error', message: result.error });
    return res.status(200).json({ status: 'ok', summaries: result.summaries });
  });

  router.post('/daily-summaries', async (req, res) => {
    const result = await createDailySummary(req.supabase, req.authUser.id, req.body || {});
    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code || 'SUMMARY_SAVE_FAILED',
        message: result.error,
      });
    }
    return res.status(201).json({ status: 'ok', summary: result.summary });
  });

  router.put('/daily-summaries/:id', async (req, res) => {
    const result = await updateDailySummary(
      req.supabase,
      req.authUser.id,
      req.params.id,
      req.body || {}
    );
    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code || 'SUMMARY_UPDATE_FAILED',
        message: result.error,
      });
    }
    return res.status(200).json({ status: 'ok', summary: result.summary });
  });

  // Schemes & Document Checklist Progress
  router.get('/schemes', async (req, res) => {
    const result = await listSchemeProgress(req.supabase, req.authUser.id);
    if (!result.ok) return res.status(502).json({ status: 'error', message: result.error });
    return res.status(200).json({
      status: 'ok',
      schemes: result.schemes,
      documents: result.documents,
    });
  });

  router.put('/schemes/:id', async (req, res) => {
    const result = await upsertSchemeProgress(
      req.supabase,
      req.authUser.id,
      req.params.id,
      req.body || {}
    );
    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code || 'SCHEME_SAVE_FAILED',
        message: result.error,
      });
    }
    return res.status(200).json({
      status: 'ok',
      progress: result.progress,
      assessment: result.assessment,
    });
  });

  router.put('/documents', async (req, res) => {
    const result = await upsertDocumentProgress(req.supabase, req.authUser.id, req.body || {});
    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code || 'DOCUMENT_SAVE_FAILED',
        message: result.error,
      });
    }
    return res.status(200).json({ status: 'ok', document: result.document });
  });

  // Growth Actions
  router.get('/growth-actions', async (req, res) => {
    const result = await listGrowthActions(req.supabase, req.authUser.id);
    if (!result.ok) return res.status(502).json({ status: 'error', message: result.error });
    return res.status(200).json({ status: 'ok', actions: result.actions });
  });

  router.post('/growth-actions', async (req, res) => {
    const result = await createGrowthAction(req.supabase, req.authUser.id, req.body || {});
    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code || 'ACTION_SAVE_FAILED',
        message: result.error,
      });
    }
    return res.status(201).json({ status: 'ok', action: result.action });
  });

  router.put('/growth-actions/:id', async (req, res) => {
    const result = await updateGrowthAction(
      req.supabase,
      req.authUser.id,
      req.params.id,
      req.body || {}
    );
    if (!result.ok) {
      return res.status(result.status || 502).json({
        status: 'error',
        code: result.code || 'ACTION_UPDATE_FAILED',
        message: result.error,
      });
    }
    return res.status(200).json({ status: 'ok', action: result.action });
  });

  // Deterministic Growth Insights
  router.get('/insights', async (req, res) => {
    const [sumRes, actRes, schemeRes, bizRes] = await Promise.all([
      listDailySummaries(req.supabase, req.authUser.id),
      listGrowthActions(req.supabase, req.authUser.id),
      listSchemeProgress(req.supabase, req.authUser.id),
      listBusinesses(req.supabase, req.authUser.id),
    ]);

    const insights = computeGrowthInsights({
      summaries: sumRes.ok ? sumRes.summaries : [],
      pendingActions: (actRes.ok ? actRes.actions : []).filter((a) => a.status === 'pending'),
      incompleteDocuments: (schemeRes.ok ? schemeRes.documents : []).filter((d) => d.status !== 'have'),
      activeBusiness: bizRes.ok ? bizRes.businesses.find((b) => b.is_active) || bizRes.businesses[0] : null,
    });
    return res.status(200).json({ status: 'ok', insights });
  });

  // Explicit Guest Data Import (only after explicit user confirmation)
  router.post('/import-guest', async (req, res) => {
    if (req.body?.confirmed !== true) {
      return res.status(400).json({
        status: 'error',
        code: 'CONFIRMATION_REQUIRED',
        message: 'Explicit confirmation is required before importing guest summaries.',
      });
    }
    const items = Array.isArray(req.body?.summaries) ? req.body.summaries.slice(0, 60) : [];
    const results = { imported: 0, skippedDuplicates: 0, failed: 0 };

    for (const item of items) {
      const r = await createDailySummary(req.supabase, req.authUser.id, {
        ...item,
        confirmed: true,
      });
      if (r.ok) results.imported += 1;
      else if (r.code === 'DUPLICATE_DATE') results.skippedDuplicates += 1;
      else results.failed += 1;
    }

    return res.status(200).json({ status: 'ok', results });
  });

  // Data Export (privacy transparency)
  router.get('/export', async (req, res) => {
    const exported = await exportUserData(req.supabase, req.authUser.id);
    return res.status(200).json({ status: 'ok', ...exported });
  });

  // Account-data Deletion (requires explicit confirmation)
  router.delete('/account-data', async (req, res) => {
    if (req.body?.confirmDelete !== true) {
      return res.status(400).json({
        status: 'error',
        code: 'CONFIRMATION_REQUIRED',
        message: 'Pass { "confirmDelete": true } to permanently delete all saved business memory.',
      });
    }

    const del = await deleteAllUserAccountData(req.supabase, req.authUser.id);
    if (!del.ok) {
      return res.status(502).json({ status: 'error', message: del.error });
    }
    return res.status(200).json({ status: 'ok', deleted: true, deletedTables: del.deletedTables });
  });

  return router;
}
