import React from 'react';
import { Link } from 'react-router-dom';
import { Wallet, Clock, ArrowRight, Info } from 'lucide-react';
import womanPickles from '../../assets/woman-pickles.png';
import womanTailoring from '../../assets/woman-tailoring.png';
import womanSnacks from '../../assets/woman-snacks.png';

const CATEGORY_IMAGES = {
  pickles: womanPickles,
  tailoring: womanTailoring,
  snacks: womanSnacks,
};

import { getWorkspaceStrings } from '../../utils/workspaceStrings';

/**
 * Reusable business recommendation results component designed to render
 * inside the Voice Assistant Dynamic Answer Panel (and reusable on /start).
 */
export function BusinessRecommendationsPanel({
  recommendations = [],
  queryLabel = '',
  activeLanguage = 'en-IN',
}) {
  const t = getWorkspaceStrings(activeLanguage);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-bold text-ink font-telugu">{t.headings.businessIdeas}</h3>
          <p className="text-xs text-ink-muted">
            {queryLabel
              ? `Matched from existing categories for: “${queryLabel}”`
              : 'Existing curated starter categories in SheWorks AI'}
          </p>
        </div>
        <Link
          to="/start"
          className="inline-flex items-center gap-1 text-xs font-bold text-sage-700 hover:underline"
        >
          Open Start Page <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {recommendations.length === 0 ? (
        <p className="rounded-2xl bg-cream-50 p-4 text-xs text-ink-muted">
          No matching starter categories found. Try mentioning pickles, tailoring, snacks, or visit
          the Start a Business page.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {recommendations.map((cat) => (
            <article
              key={cat.id}
              className="flex flex-col justify-between rounded-3xl bg-cream-50 p-5"
            >
              <div>
                <div className="flex h-28 items-center justify-center rounded-2xl bg-white/80 p-2 mb-3">
                  {CATEGORY_IMAGES[cat.id] && (
                    <img
                      src={CATEGORY_IMAGES[cat.id]}
                      alt={cat.title}
                      className="h-24 w-auto object-contain"
                    />
                  )}
                </div>
                <h4 className="text-base font-bold text-ink">{cat.title}</h4>
                <p className="font-telugu text-[11px] font-medium text-peach-600">{cat.telugu}</p>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">{cat.description}</p>

                <div className="mt-3 space-y-1.5 rounded-2xl bg-white/85 p-3 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-ink-muted">
                      <Wallet className="h-3 w-3" /> Indicative budget
                    </span>
                    <span className="font-semibold text-ink">{cat.budgetRange}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-ink-muted">
                      <Clock className="h-3 w-3" /> Daily time
                    </span>
                    <span className="font-semibold text-ink">{cat.timeNeeded}</span>
                  </div>
                </div>
              </div>

              {cat.highlights?.length > 0 && (
                <ul className="mt-3 space-y-1 text-[11px] text-ink-soft">
                  {cat.highlights.map((step) => (
                    <li key={step} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sage-500" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              )}

              {cat.matchReasons?.length > 0 && (
                <p className="mt-3 text-[11px] font-medium text-sage-700">
                  • {cat.matchReasons[0]}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream-50 px-4 py-3 text-[11px] text-ink-muted">
        <span className="inline-flex items-start gap-2">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-ink-subtle" />
          <span>
            <strong>Assumptions & risks:</strong> Indicative ranges only. Local prices and demand
            vary — profits are never guaranteed.
          </span>
        </span>
        <Link
          to="/run"
          className="inline-flex items-center gap-1 font-bold text-sage-700 hover:underline shrink-0"
        >
          Track daily sales in Manage <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
