import express from 'express';
import {
  buildSourceMeta,
  getSchemeById,
  isSafeOfficialUrl,
  listSchemes,
  searchVerifiedSchemes,
  toSchemeCardPayload,
  toSchemeDetailPayload,
} from '../services/schemeService.js';
import { evaluateSchemeEligibility } from '../services/eligibilityEngine.js';

export function createSchemeRouter() {
  const router = express.Router();

  // GET /api/schemes — Defaults strictly to verified schemes only
  router.get('/', (req, res) => {
    const query = String(req.query.q || '').trim();
    const includeNeedsReview = req.query.includeNeedsReview === 'true';

    const matches = query
      ? searchVerifiedSchemes(query, { includeNeedsReview })
      : listSchemes({ includeNeedsReview, includeInactive: false });

    res.status(200).json({
      status: 'ok',
      count: matches.length,
      schemes: matches.map(toSchemeCardPayload),
    });
  });

  // GET /api/schemes/:id — Full structured scheme details
  router.get('/:id', (req, res) => {
    const scheme = getSchemeById(req.params.id);
    if (!scheme || scheme.verificationStatus === 'inactive') {
      return res.status(404).json({
        status: 'error',
        code: 'SCHEME_NOT_FOUND',
        message: 'Scheme not found or no longer active.',
      });
    }

    return res.status(200).json({
      status: 'ok',
      scheme: toSchemeDetailPayload(scheme),
    });
  });

  // POST /api/schemes/:id/eligibility — Deterministic JavaScript evaluation
  router.post('/:id/eligibility', (req, res) => {
    const scheme = getSchemeById(req.params.id);
    if (!scheme) {
      return res.status(404).json({
        status: 'error',
        code: 'SCHEME_NOT_FOUND',
        message: 'Scheme not found.',
      });
    }

    const answers = req.body?.answers && typeof req.body.answers === 'object'
      ? req.body.answers
      : {};

    const evaluation = evaluateSchemeEligibility(scheme, answers);
    return res.status(200).json({
      status: 'ok',
      evaluation,
    });
  });

  // GET /api/schemes/:id/documents — Required document checklist
  router.get('/:id/documents', (req, res) => {
    const scheme = getSchemeById(req.params.id);
    if (!scheme || scheme.verificationStatus === 'inactive') {
      return res.status(404).json({
        status: 'error',
        code: 'SCHEME_NOT_FOUND',
        message: 'Scheme not found or no longer active.',
      });
    }

    return res.status(200).json({
      status: 'ok',
      schemeId: scheme.id,
      schemeName: scheme.officialName,
      source: buildSourceMeta(scheme),
      documents: (scheme.requiredDocuments || []).map((doc) => ({
        ...doc,
        status: 'unclear',
      })),
    });
  });

  // GET /api/schemes/:id/steps — Ordered official application instructions
  router.get('/:id/steps', (req, res) => {
    const scheme = getSchemeById(req.params.id);
    if (!scheme || scheme.verificationStatus === 'inactive') {
      return res.status(404).json({
        status: 'error',
        code: 'SCHEME_NOT_FOUND',
        message: 'Scheme not found or no longer active.',
      });
    }

    return res.status(200).json({
      status: 'ok',
      schemeId: scheme.id,
      schemeName: scheme.officialName,
      source: buildSourceMeta(scheme),
      steps: (scheme.applicationProcedure || []).map((step) => ({
        ...step,
        officialUrl: isSafeOfficialUrl(step.officialUrl) ? step.officialUrl : '',
      })),
    });
  });

  return router;
}
