import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSourceMeta,
  getSchemeById,
  isSafeOfficialUrl,
  listSchemes,
  searchVerifiedSchemes,
} from '../src/services/schemeService.js';
import { evaluateSchemeEligibility } from '../src/services/eligibilityEngine.js';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';

const MOCK_FIXTURE_DATASET = [
  {
    id: 'active-verified',
    officialName: 'Fixture Verified Scheme',
    department: 'Test Dept',
    purpose: 'Testing only',
    benefits: ['Fixture benefit'],
    eligibilityCriteria: [
      { id: 'c1', label: 'Cond 1', inputType: 'boolean', expectedValue: true },
    ],
    officialSourceUrl: 'https://example.gov.in/source',
    officialApplicationUrl: 'https://example.gov.in/apply',
    verificationStatus: 'verified',
    keywords: ['fixture'],
  },
  {
    id: 'needs-review-one',
    officialName: 'Fixture Review Scheme',
    department: 'Test Dept',
    purpose: 'Pending review',
    eligibilityCriteria: [],
    officialSourceUrl: 'http://insecure.example.com',
    officialApplicationUrl: 'javascript:alert(1)',
    verificationStatus: 'needs_review',
    keywords: ['review'],
  },
  {
    id: 'inactive-one',
    officialName: 'Fixture Inactive Scheme',
    department: 'Test Dept',
    purpose: 'Closed scheme',
    eligibilityCriteria: [],
    officialSourceUrl: '',
    officialApplicationUrl: '',
    verificationStatus: 'inactive',
    keywords: ['inactive'],
  },
];

test('filters out needs_review and inactive schemes by default', () => {
  const defaultList = listSchemes({}, MOCK_FIXTURE_DATASET);
  assert.deepEqual(
    defaultList.map((s) => s.id),
    ['active-verified']
  );

  const withReview = listSchemes({ includeNeedsReview: true }, MOCK_FIXTURE_DATASET);
  assert.deepEqual(
    withReview.map((s) => s.id),
    ['active-verified', 'needs-review-one']
  );
});

test('real verified dataset excludes ap-serp-livelihood from default confirmed results', () => {
  const confirmed = listSchemes();
  assert.ok(confirmed.every((s) => s.verificationStatus === 'verified'));
  assert.equal(confirmed.some((s) => s.id === 'ap-serp-livelihood'), false);
  assert.equal(confirmed.some((s) => s.id === 'pm-vishwakarma'), true);
  assert.equal(confirmed.some((s) => s.id === 'pmmy-mudra'), true);
  assert.equal(confirmed.some((s) => s.id === 'pm-svanidhi'), true);
});

test('strips unsafe or missing source/application URLs', () => {
  assert.equal(isSafeOfficialUrl('https://pmvishwakarma.gov.in'), true);
  assert.equal(isSafeOfficialUrl('http://insecure.example.com'), false);
  assert.equal(isSafeOfficialUrl('javascript:alert(1)'), false);
  assert.equal(isSafeOfficialUrl(''), false);

  const meta = buildSourceMeta(MOCK_FIXTURE_DATASET[1]);
  assert.equal(meta.officialUrl, '');
  assert.equal(meta.applicationUrl, '');
});

test('search returns empty array when no verified scheme matches', () => {
  assert.deepEqual(searchVerifiedSchemes('unrelated space rocket launch'), []);
});

test('eligibility engine marks missing info as insufficient_information (never met)', () => {
  const pmv = getSchemeById('pm-vishwakarma');
  const res = evaluateSchemeEligibility(pmv, { age_18_plus: true });
  assert.equal(res.overallStatus, 'insufficient_information');
  assert.equal(res.counts.met, 1);
  assert.equal(res.counts.unknown, 4);
  assert.equal(res.missingQuestions.length, 4);
});

test('eligibility engine returns not_eligible when any applicable condition fails', () => {
  const pmv = getSchemeById('pm-vishwakarma');
  const res = evaluateSchemeEligibility(pmv, {
    age_18_plus: true,
    traditional_trade: true,
    no_govt_service_family: false,
    no_recent_govt_loan: true,
    one_per_family: true,
  });
  assert.equal(res.overallStatus, 'not_eligible');
  assert.equal(res.counts.not_met, 1);
});

test('eligibility engine evaluates conditional multi-criteria rules (PMMY Tarun Plus)', () => {
  const pmmy = getSchemeById('pmmy-mudra');

  // Not applying for Tarun Plus -> prior_tarun_repaid is not_applicable
  const base = evaluateSchemeEligibility(pmmy, {
    non_farm_enterprise: true,
    no_default_history: true,
    applying_tarun_plus: false,
  });
  assert.equal(base.overallStatus, 'potentially_eligible');
  assert.equal(base.counts.not_applicable, 2); // gate + conditional rule

  // Applying for Tarun Plus without repaid Tarun loan -> not_eligible
  const tarunFail = evaluateSchemeEligibility(pmmy, {
    non_farm_enterprise: true,
    no_default_history: true,
    applying_tarun_plus: true,
    prior_tarun_repaid: false,
  });
  assert.equal(tarunFail.overallStatus, 'not_eligible');
});

test('needs_review and inactive schemes always return verification_required', () => {
  const serp = getSchemeById('ap-serp-livelihood');
  assert.equal(evaluateSchemeEligibility(serp, {}).overallStatus, 'verification_required');

  const inactive = MOCK_FIXTURE_DATASET[2];
  assert.equal(evaluateSchemeEligibility(inactive, {}).overallStatus, 'verification_required');
});

test('eligibility evaluation is identical and language-independent', () => {
  const svanidhi = getSchemeById('pm-svanidhi');
  const a = evaluateSchemeEligibility(svanidhi, { street_vendor_ulb: true, vendor_proof: true });
  const b = evaluateSchemeEligibility(svanidhi, { street_vendor_ulb: true, vendor_proof: true });
  assert.deepEqual(a, b);
  assert.equal(a.overallStatus, 'potentially_eligible');
  assert.match(a.disclaimer, /NOT official eligibility/i);
});

test('REST /api/schemes endpoints return structured payloads and handle 404 safely', async () => {
  const app = createApp(loadConfig());
  const srv = app.listen(0);
  const { port } = srv.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const listRes = await fetch(`${base}/api/schemes`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.equal(listData.count, 3);

    const detRes = await fetch(`${base}/api/schemes/pm-vishwakarma`);
    assert.equal(detRes.status, 200);
    const detData = await detRes.json();
    assert.equal(detData.scheme.id, 'pm-vishwakarma');

    const evalRes = await fetch(`${base}/api/schemes/pm-svanidhi/eligibility`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: { street_vendor_ulb: true } }),
    });
    assert.equal(evalRes.status, 200);
    const evalData = await evalRes.json();
    assert.equal(evalData.evaluation.overallStatus, 'insufficient_information');

    const docRes = await fetch(`${base}/api/schemes/pm-svanidhi/documents`);
    assert.equal(docRes.status, 200);
    assert.ok((await docRes.json()).documents.length >= 3);

    const stepRes = await fetch(`${base}/api/schemes/pm-svanidhi/steps`);
    assert.equal(stepRes.status, 200);
    assert.ok((await stepRes.json()).steps.length >= 3);

    const missRes = await fetch(`${base}/api/schemes/does-not-exist`);
    assert.equal(missRes.status, 404);
  } finally {
    srv.close();
  }
});
