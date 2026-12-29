import { VERIFIED_SCHEMES } from '../data/verifiedSchemes.js';

/** Reject missing or non-HTTPS URLs so no unsafe or invented links ever leave the backend. */
export function isSafeOfficialUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function buildSourceMeta(scheme) {
  return {
    authority: scheme.department,
    sourceTitle: scheme.officialSourceTitle,
    officialUrl: isSafeOfficialUrl(scheme.officialSourceUrl) ? scheme.officialSourceUrl : '',
    applicationUrl: isSafeOfficialUrl(scheme.officialApplicationUrl)
      ? scheme.officialApplicationUrl
      : '',
    linkLabel: 'Official source',
    lastVerified: scheme.lastVerified || null,
    reviewDueDate: scheme.reviewDueDate || null,
    verificationStatus: scheme.verificationStatus,
  };
}

/**
 * Retrieve schemes strictly filtered by verification status.
 * Defaults to ONLY `verified` records for confirmed guidance.
 */
export function listSchemes(
  { includeNeedsReview = false, includeInactive = false } = {},
  dataset = VERIFIED_SCHEMES
) {
  return dataset.filter((scheme) => {
    if (scheme.verificationStatus === 'verified') return true;
    if (scheme.verificationStatus === 'needs_review' && includeNeedsReview) return true;
    if (scheme.verificationStatus === 'inactive' && includeInactive) return true;
    return false;
  });
}

export function getSchemeById(id, dataset = VERIFIED_SCHEMES) {
  if (!id) return null;
  return dataset.find((scheme) => scheme.id === id) || null;
}

/**
 * Broad multilingual discovery regex covering English, Telugu, Telugu-script
 * loanwords (గవర్నమెంట్, స్కీమ్స్, లోన్, లింక్స్), Hindi, Tenglish, and Hinglish.
 */
export const BROAD_SCHEME_QUERY_PATTERN =
  /\b(scheme|schemes|government|govt|support|loan|loans|subsidy|subsidies|grant|grants|help|links?|portal|website|sarkari|yojana|yojanayein|sahayam|funding|capital|financial assistance)\b|పథకం|పథకాలు|ప్రభుత్వ|గవర్నమెంట్|స్కీమ్స్?|స్కీములు|సహాయం|సబ్సిడీ|లోన్|లోన్స్|రుణం|రుణాలు|లింక్|లింక్స్|వెబ్‌సైట్|పోర్టల్|డబ్బు సహాయం|योजना|योजनाएं|सरकारी|सहायता|लोन|ऋण|लिंक/i;

/**
 * Search verified schemes matching natural-language queries across languages.
 * Supports optional context topic hint (e.g. "tailoring" from an earlier turn).
 * Returns only verified matches by default; never fabricates records.
 */
export function searchVerifiedSchemes(
  queryText = '',
  { includeNeedsReview = false, topicHint = null } = {},
  dataset = VERIFIED_SCHEMES
) {
  const pool = listSchemes({ includeNeedsReview, includeInactive: false }, dataset);
  const lower = String(queryText || '').toLowerCase().trim();
  const topic = String(topicHint || '').toLowerCase().trim();

  if (!lower && !topic) return pool;

  // Direct scheme ID or name match
  const exact = pool.filter(
    (s) =>
      lower.includes(s.id.toLowerCase()) ||
      lower.includes(s.officialName.toLowerCase())
  );
  if (exact.length > 0) return exact;

  // Broad "list ALL available schemes / links" request returns all verified schemes
  const asksForAllLinks =
    /all\s+(available\s+)?(scheme|schemes|links?)|ఏవేవి|అన్ని\s*(స్కీమ్|పథక)|వాటి లింక్స్|links?\s*(ivva|give|share)|सभी योजना|लिंक/i.test(
      lower
    );
  if (asksForAllLinks) {
    return pool;
  }

  // Score using current query + optional conversation topic hint (e.g., tailoring)
  const combined = `${lower} ${topic}`.trim();
  const scored = pool
    .map((scheme) => {
      const hits = (scheme.keywords || []).filter((kw) =>
        combined.includes(kw.toLowerCase())
      ).length;
      return { scheme, hits };
    })
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  if (scored.length > 0) return scored.map((e) => e.scheme);

  // Broad discovery fallback returns all currently verified schemes
  if (BROAD_SCHEME_QUERY_PATTERN.test(lower)) {
    return pool;
  }

  return [];
}

/**
 * Deterministically classify published benefits so UI & AI never mislabel a loan as a grant.
 */
export function classifyAssistanceTypes(scheme) {
  const text = [scheme?.purpose || '', ...(scheme?.benefits || [])].join(' ').toLowerCase();
  const types = [];
  if (/\bloan|credit\b/.test(text)) types.push({ key: 'loan', label: 'Loan (repayable)' });
  if (/\bsubvention|subsidy\b/.test(text)) types.push({ key: 'subsidy', label: 'Interest subvention / subsidy' });
  if (/\bgrant\b/.test(text)) types.push({ key: 'grant', label: 'Grant' });
  if (/\btoolkit|e-voucher\b/.test(text)) types.push({ key: 'toolkit', label: 'Toolkit incentive' });
  if (/\btraining|stipend\b/.test(text)) types.push({ key: 'training', label: 'Training & stipend' });
  if (/\bdigital transaction incentive|incentive\b/.test(text)) types.push({ key: 'incentive', label: 'Incentive' });
  return types;
}

/** Transform backend scheme record into safe frontend card payload. */
export function toSchemeCardPayload(scheme) {
  return {
    id: scheme.id,
    title: scheme.officialName,
    department: scheme.department,
    geography: scheme.geography,
    summary: scheme.purpose,
    benefits: scheme.verificationStatus === 'verified' ? scheme.benefits || [] : [],
    assistanceTypes: scheme.verificationStatus === 'verified' ? classifyAssistanceTypes(scheme) : [],
    eligibilityOverview: scheme.eligibilityOverview,
    verificationStatus: scheme.verificationStatus,
    officialApplicationUrl: isSafeOfficialUrl(scheme.officialApplicationUrl)
      ? scheme.officialApplicationUrl
      : '',
    source: buildSourceMeta(scheme),
  };
}

/** Transform backend scheme record into full detail payload. */
export function toSchemeDetailPayload(scheme) {
  return {
    ...toSchemeCardPayload(scheme),
    description: scheme.purpose,
    targetBeneficiaries: scheme.targetBeneficiaries,
    exclusions: scheme.exclusions || [],
    requiredDocuments: scheme.requiredDocuments || [],
    applicationProcedure: (scheme.applicationProcedure || []).map((step) => ({
      ...step,
      officialUrl: isSafeOfficialUrl(step.officialUrl) ? step.officialUrl : '',
    })),
    criteriaCount: (scheme.eligibilityCriteria || []).length,
  };
}
