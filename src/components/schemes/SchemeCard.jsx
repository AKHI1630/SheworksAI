import React from 'react';
import { ArrowRight, ExternalLink, CheckCircle2 } from 'lucide-react';
import { OfficialSourceMeta } from './OfficialSourceMeta';

export function SchemeCard({ scheme, onSelect }) {
  const topBenefits = Array.isArray(scheme.benefits) ? scheme.benefits.slice(0, 3) : [];

  return (
    <article className="flex flex-col justify-between gap-4 rounded-3xl border border-cream-300/90 bg-white/95 p-5 shadow-card transition-all hover:shadow-lift hover:border-sage-200">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-ink">{scheme.title}</h3>
            {scheme.department && (
              <p className="text-[11px] font-medium text-ink-subtle mt-0.5">{scheme.department}</p>
            )}
          </div>
          {scheme.isDemo && (
            <span className="pill-badge bg-ochre-100 text-ochre-500 border border-ochre-200">
              DEMO DATA
            </span>
          )}
        </div>

        {scheme.summary && (
          <p className="text-sm leading-relaxed text-ink-muted">{scheme.summary}</p>
        )}

        {topBenefits.length > 0 && (
          <ul className="space-y-1 pt-1">
            {topBenefits.map((b) => (
              <li key={b} className="flex items-start gap-1.5 text-xs text-ink-soft">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sage-600 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        {scheme.eligibilityOverview && (
          <p className="rounded-xl bg-cream-50 border border-cream-200 px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
            <strong>Eligibility overview:</strong> {scheme.eligibilityOverview}
          </p>
        )}

        <OfficialSourceMeta source={scheme.source} compact />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-cream-200">
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(scheme)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-sage-700 hover:text-sage-600 transition-colors"
          >
            <span>View details</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
        {scheme.officialApplicationUrl && (
          <a
            href={scheme.officialApplicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-peach-600 underline underline-offset-2 hover:text-peach-500"
          >
            <span>Official apply link</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </article>
  );
}
