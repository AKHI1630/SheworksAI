/**
 * Pure deterministic starter business recommendation helper.
 *
 * Kept strictly separate from React presentation so Gemini or another
 * reasoning layer can replace or augment matching later without altering UI.
 *
 * Reuses curated starter category catalog from starterBusinesses.js — never
 * invents guaranteed profits, loans, or unverified investment figures.
 */

import { STARTER_BUSINESS_CATEGORIES } from '../data/starterBusinesses.js';

const SKILL_KEYWORDS = {
  pickles: ['pickle', 'pickles', 'avakaya', 'gongura', 'cooking', 'food', 'masala', 'spice', 'పచ్చడి', 'పచ్చళ్ళు', 'వంట'],
  tailoring: ['tailor', 'tailoring', 'stitch', 'stitching', 'sewing', 'blouse', 'saree', 'clothes', 'alteration', 'టైలరింగ్', 'కుట్టు', 'దుస్తులు'],
  snacks: ['snack', 'snacks', 'murukku', 'chegodilu', 'laddu', 'mixture', 'pindi', 'baking', 'పిండివంటలు', 'స్నాక్స్'],
};

function parseBudgetCeiling(budgetStr) {
  if (!budgetStr) return null;
  const nums = String(budgetStr)
    .replace(/,/g, '')
    .match(/\d+/g)
    ?.map(Number)
    .filter(Number.isFinite);
  if (!nums || nums.length === 0) return null;
  return Math.max(...nums);
}

/**
 * Filter and rank existing starter business categories against user query/skill/budget.
 * Returns empty array cleanly if nothing matches (never fabricates businesses).
 */
export function getStarterBusinessRecommendations({
  query = '',
  skill = '',
  budgetRange = '',
  categories = STARTER_BUSINESS_CATEGORIES,
} = {}) {
  const combined = `${query} ${skill}`.toLowerCase();
  const budgetCeiling = parseBudgetCeiling(budgetRange);

  const scored = categories.map((cat) => {
    const keywords = SKILL_KEYWORDS[cat.id] || [];
    const skillMatch = keywords.some((kw) => combined.includes(kw));
    const catBudgetFloor = parseBudgetCeiling(cat.budgetRange.split(/[–-]/)[0]);
    const budgetCompatible =
      budgetCeiling === null || catBudgetFloor === null || catBudgetFloor <= budgetCeiling;

    let score = 0;
    if (skillMatch) score += 2;
    if (budgetRange && budgetCompatible) score += 1;

    return {
      ...cat,
      matchReasons: [
        skillMatch ? 'Matches your mentioned skill or interest' : null,
        budgetRange && budgetCompatible ? 'Indicative budget appears within your selected range' : null,
      ].filter(Boolean),
      score,
      disclaimer:
        'Indicative starter category only — startup costs and margins vary by location and are not guaranteed.',
    };
  });

  const directMatches = scored.filter((item) => item.score > 0).sort((a, b) => b.score - a.score);
  if (directMatches.length > 0) return directMatches;

  // For general "business ideas" queries without a specific skill, return existing curated categories neutrally.
  if (/idea|start|business|option|suggest|వ్యాపారం|మొదలు/i.test(combined)) {
    return scored.map((item) => ({
      ...item,
      matchReasons: ['Existing starter category in SheWorks AI'],
    }));
  }

  return [];
}
