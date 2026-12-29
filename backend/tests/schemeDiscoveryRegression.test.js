import test from 'node:test';
import assert from 'node:assert/strict';
import { detectSchemeSubIntent } from '../src/routes/assistantRoutes.js';
import {
  extractConversationContextHints,
  extractDailySummaryDeterministic,
} from '../src/services/domainLogic.js';
import { searchVerifiedSchemes } from '../src/services/schemeService.js';
import { evaluateSchemeEligibility } from '../src/services/eligibilityEngine.js';
import { getSchemeById } from '../src/services/schemeService.js';

test('Startup budget Telugu question is NOT misclassified as daily summary', () => {
  const res = extractDailySummaryDeterministic(
    'నా దగ్గర ఓన్లీ 5000 ఉంది, నేను బిజినెస్ స్టార్ట్ చేయగలనా?'
  );
  assert.equal(res.hasAnyAmount, false);
  assert.equal(res.startupBudgetDetected, 5000);
});

test('Scenario A (Telugu tailoring + budget + govt schemes) discovers PM Vishwakarma and PMMY', () => {
  const q =
    'నాకు కుట్టుపని వచ్చు. నా దగ్గర 5000 రూపాయలు ఉన్నాయి. నాకు ప్రభుత్వ పథకాలు ఏమైనా ఉన్నాయా?';
  assert.equal(detectSchemeSubIntent(q), 'find');
  const matches = searchVerifiedSchemes(q);
  const ids = matches.map((s) => s.id);
  assert.ok(ids.includes('pm-vishwakarma'), 'Expected pm-vishwakarma');
  assert.ok(ids.includes('pmmy-mudra'), 'Expected pmmy-mudra');
  assert.ok(matches.every((s) => s.verificationStatus === 'verified'));
  assert.ok(matches.every((s) => s.officialApplicationUrl.startsWith('https://')));
});

test('Scenario B (Telugu loanword "గవర్నమెంట్ స్కీమ్స్ ... లింక్స్") returns all verified schemes with HTTPS links', () => {
  const q = 'నాకు అసలు గవర్నమెంట్ స్కీమ్స్ ఏవేవి ఉన్నాయో వాటి లింక్స్ ఇవ్వగలవా?';
  assert.equal(detectSchemeSubIntent(q), 'find');
  const matches = searchVerifiedSchemes(q);
  const ids = matches.map((s) => s.id);
  assert.ok(ids.includes('pm-vishwakarma'));
  assert.ok(ids.includes('pmmy-mudra'));
  assert.ok(ids.includes('pm-svanidhi'));
  assert.equal(ids.includes('ap-serp-livelihood'), false, 'needs_review must stay excluded by default');
});

test('Scenario C (English tailoring schemes) returns PM Vishwakarma and PMMY', () => {
  const q = 'I know tailoring. What government schemes can help me start a small business?';
  assert.equal(detectSchemeSubIntent(q), 'find');
  const matches = searchVerifiedSchemes(q);
  assert.equal(matches[0].id, 'pm-vishwakarma');
  assert.ok(matches.some((s) => s.id === 'pmmy-mudra'));
});

test('Scenario D (Tenglish tailoring scheme links) triggers discovery and returns links', () => {
  const q = 'Naku tailoring vachu, government schemes links ivvava?';
  assert.equal(detectSchemeSubIntent(q), 'find');
  const matches = searchVerifiedSchemes(q);
  assert.ok(matches.some((s) => s.id === 'pm-vishwakarma'));
  assert.ok(matches.some((s) => s.officialApplicationUrl.startsWith('https://')));
});

test('Conversation context retains budget & tailoring topic for follow-up queries', () => {
  const hints = extractConversationContextHints({
    history: [
      { role: 'user', text: 'I have ₹5,000. Can I start a business?' },
      { role: 'user', text: 'I know tailoring.' },
    ],
    currentMessage: 'Are there government schemes for this?',
  });
  assert.equal(hints.budget, 5000);
  assert.equal(hints.businessTopic, 'tailoring');

  const matches = searchVerifiedSchemes('Are there government schemes for this?', {
    topicHint: hints.businessTopic,
  });
  assert.equal(matches[0].id, 'pm-vishwakarma');
});

test('Scenarios E, F, G detect apply, documents, and eligibility follow-up intents', () => {
  assert.equal(detectSchemeSubIntent('How do I apply for the first one?'), 'apply');
  assert.equal(detectSchemeSubIntent('What documents do I need?'), 'documents');
  assert.equal(detectSchemeSubIntent('ఏ డాక్యుమెంట్లు కావాలి?'), 'documents');
  assert.equal(detectSchemeSubIntent('అప్లై ఎలా చేయాలి?'), 'apply');
  assert.equal(detectSchemeSubIntent('Am I eligible for this scheme?'), 'eligibility');

  const evalRes = evaluateSchemeEligibility(getSchemeById('pm-vishwakarma'), {});
  assert.equal(evalRes.overallStatus, 'insufficient_information');
  assert.equal(evalRes.missingQuestions.length, 5);
});
