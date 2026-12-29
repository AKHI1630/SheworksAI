import { buildSourceMeta, isSafeOfficialUrl } from './schemeService.js';

/**
 * Deterministic Eligibility Engine (pure JavaScript — NEVER calls Gemini!).
 *
 * Per-criterion statuses:
 * - 'met'
 * - 'not_met'
 * - 'unknown'
 * - 'not_applicable'
 *
 * Overall statuses:
 * - 'potentially_eligible'
 * - 'not_eligible'
 * - 'insufficient_information'
 * - 'verification_required'
 *
 * Data semantics guard:
 * Never infers missing answers, never turns unknown into met, and never maps
 * business profit/sales/money received to household income or annual turnover.
 */

const UI_STATUS_MAP = {
  met: 'matches',
  not_met: 'does_not_match',
  unknown: 'unknown',
  not_applicable: 'needs_confirmation',
};

const OVERALL_LABELS = {
  potentially_eligible: 'Potentially eligible (preliminary check only)',
  not_eligible: 'One or more published conditions are not met',
  insufficient_information: 'More information is needed to complete the check',
  verification_required: 'Official verification is required',
};

function evaluateSingleCriterion(criterion, answers = {}) {
  // Check conditional applicability (e.g., Tarun Plus prior loan rule)
  if (criterion.appliesWhen) {
    const gateVal = answers[criterion.appliesWhen.field];
    if (gateVal === undefined || gateVal === null || gateVal === '') {
      return {
        status: 'unknown',
        providedValue: null,
        reason: `Depends on "${criterion.appliesWhen.field}", which has not been answered yet.`,
      };
    }
    if (gateVal !== criterion.appliesWhen.equals) {
      return {
        status: 'not_applicable',
        providedValue: answers[criterion.id] ?? null,
        reason: 'Not applicable based on your earlier selection.',
      };
    }
  }

  const rawValue = answers[criterion.id];
  const hasAnswer = rawValue !== undefined && rawValue !== null && rawValue !== '';

  // Informational gate questions do not pass/fail eligibility by themselves
  if (criterion.isGate) {
    return {
      status: hasAnswer ? 'not_applicable' : 'unknown',
      providedValue: hasAnswer ? rawValue : null,
      reason: hasAnswer
        ? 'Used only to determine whether tier-specific conditions apply.'
        : 'Answer needed to check whether tier-specific conditions apply.',
    };
  }

  if (!hasAnswer) {
    return {
      status: 'unknown',
      providedValue: null,
      reason: 'Information not provided yet. Unknown is never treated as met.',
    };
  }

  if (criterion.inputType === 'boolean') {
    const boolVal =
      rawValue === true || rawValue === 'true'
        ? true
        : rawValue === false || rawValue === 'false'
        ? false
        : null;

    if (boolVal === null) {
      return {
        status: 'unknown',
        providedValue: null,
        reason: 'Answer is unclear. Please choose Yes or No.',
      };
    }

    const met = boolVal === criterion.expectedValue;
    return {
      status: met ? 'met' : 'not_met',
      providedValue: boolVal,
      reason: met
        ? 'Your answer matches this published condition.'
        : 'Your answer does not match this published condition.',
    };
  }

  if (criterion.inputType === 'number') {
    const numVal = Number(rawValue);
    if (!Number.isFinite(numVal)) {
      return {
        status: 'unknown',
        providedValue: rawValue,
        reason: 'Please enter a valid number for this criterion.',
      };
    }
    if (typeof criterion.minValue === 'number' && numVal < criterion.minValue) {
      return {
        status: 'not_met',
        providedValue: numVal,
        reason: `Entered value (${numVal}) is below the published minimum (${criterion.minValue}).`,
      };
    }
    if (typeof criterion.maxValue === 'number' && numVal > criterion.maxValue) {
      return {
        status: 'not_met',
        providedValue: numVal,
        reason: `Entered value (${numVal}) exceeds the published maximum (${criterion.maxValue}).`,
      };
    }
    if (typeof criterion.minValue === 'number' || typeof criterion.maxValue === 'number') {
      return {
        status: 'met',
        providedValue: numVal,
        reason: 'Entered value falls within the published numeric range.',
      };
    }
  }

  return {
    status: 'unknown',
    providedValue: rawValue,
    reason: 'Value recorded. Needs direct official verification against scheme rules.',
  };
}

/**
 * Evaluate a user's supplied answers against a scheme's published criteria.
 * Completely language-independent and deterministic.
 */
export function evaluateSchemeEligibility(scheme, rawAnswers = {}) {
  if (!scheme) {
    return {
      schemeId: null,
      schemeName: null,
      overallStatus: 'verification_required',
      overallLabel: OVERALL_LABELS.verification_required,
      disclaimer: 'No scheme record was found for eligibility evaluation.',
      criteriaResults: [],
      missingQuestions: [],
      counts: { met: 0, not_met: 0, unknown: 0, not_applicable: 0 },
      source: null,
    };
  }

  // Non-verified or inactive schemes NEVER yield potentially_eligible
  if (scheme.verificationStatus !== 'verified') {
    return {
      schemeId: scheme.id,
      schemeName: scheme.officialName,
      overallStatus: 'verification_required',
      overallLabel: OVERALL_LABELS.verification_required,
      disclaimer:
        'This scheme record is not currently verified for automated preliminary checking. Please verify directly on the official portal.',
      criteriaResults: [],
      missingQuestions: [],
      counts: { met: 0, not_met: 0, unknown: 0, not_applicable: 0 },
      source: buildSourceMeta(scheme),
    };
  }

  const criteria = scheme.eligibilityCriteria || [];
  if (criteria.length === 0) {
    return {
      schemeId: scheme.id,
      schemeName: scheme.officialName,
      overallStatus: 'verification_required',
      overallLabel: OVERALL_LABELS.verification_required,
      disclaimer:
        'Published structured criteria are not available for this scheme. Check the official portal directly.',
      criteriaResults: [],
      missingQuestions: [],
      counts: { met: 0, not_met: 0, unknown: 0, not_applicable: 0 },
      source: buildSourceMeta(scheme),
    };
  }

  const counts = { met: 0, not_met: 0, unknown: 0, not_applicable: 0 };
  const missingQuestions = [];

  const criteriaResults = criteria.map((criterion) => {
    const evalResult = evaluateSingleCriterion(criterion, rawAnswers);
    counts[evalResult.status] += 1;

    if (evalResult.status === 'unknown') {
      missingQuestions.push({
        id: criterion.id,
        label: criterion.label,
      });
    }

    return {
      id: criterion.id,
      label: criterion.label,
      publishedRule: criterion.publishedRule,
      inputType: criterion.inputType,
      value: evalResult.providedValue,
      engineStatus: evalResult.status,
      status: UI_STATUS_MAP[evalResult.status] || 'unknown',
      reason: evalResult.reason,
      provenance:
        evalResult.providedValue !== null
          ? 'Provided by you'
          : 'Not yet provided',
      sourceTitle: criterion.sourceTitle || scheme.officialSourceTitle,
      sourceUrl: isSafeOfficialUrl(criterion.sourceUrl) ? criterion.sourceUrl : '',
      caution: criterion.isGate
        ? 'Conditional question used only to check whether tier-specific rules apply.'
        : undefined,
    };
  });

  // Strict overall determination
  let overallStatus;
  if (counts.not_met > 0) {
    overallStatus = 'not_eligible';
  } else if (counts.unknown > 0) {
    overallStatus = 'insufficient_information';
  } else if (counts.met > 0) {
    overallStatus = 'potentially_eligible';
  } else {
    overallStatus = 'verification_required';
  }

  return {
    schemeId: scheme.id,
    schemeName: scheme.officialName,
    overallStatus,
    overallLabel: OVERALL_LABELS[overallStatus],
    disclaimer:
      'This is a preliminary self-check against published guidelines, NOT official eligibility or guaranteed approval. Final decisions belong solely to the implementing government department or lending institution.',
    criteriaResults,
    missingQuestions,
    counts,
    source: buildSourceMeta(scheme),
  };
}
