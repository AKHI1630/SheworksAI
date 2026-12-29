import React from 'react';
import { ArrowRight, ExternalLink, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { OfficialSourceMeta } from './OfficialSourceMeta';

const ASSISTANCE_BADGE_STYLES = {
  loan: 'bg-ochre-100 text-ochre-500',
  subsidy: 'bg-sage-100 text-sage-700',
  grant: 'bg-sage-100 text-sage-700',
  toolkit: 'bg-peach-100 text-peach-600',
  training: 'bg-cream-200 text-ink-soft',
  incentive: 'bg-cream-200 text-ink-soft',
};

export function SchemeCard({ scheme, onSelect, onCheckEligibility }) {
  const topBenefits = Array.isArray(scheme.benefits) ? scheme.benefits.slice(0, 3) : [];
  const assistanceTypes = Array.isArray(scheme.assistanceTypes) ? scheme.assistanceTypes : [];

  return (
    <article className="flex flex-col justify-between gap-4 rounded-3xl bg-cream-50 p-5 transition-colors hover:bg-cream-100/90">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-ink">{scheme.title}</h3>
            {scheme.department && (
              <p className="text-[11px] font-medium text-ink-subtle mt-0.5">{scheme.department}</p>
            )}
          </div>
          {scheme.isDemo && (
            <span className="pill-badge bg-ochre-100 text-ochre-500">
              DEMO DATA
            </span>
          )}
        </div>

        {assistanceTypes.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {assistanceTypes.map((type) => (
              <span
                key={type.key}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  ASSISTANCE_BADGE_STYLES[type.key] || 'bg-cream-200 text-ink-soft'
                }`}
              >
                {type.label}
              </span>
            ))}
          </div>
        )}

        {scheme.summary && (
          <p className="text-sm leading-relaxed text-ink-muted">{scheme.summary}</p>
        )}

        {topBenefits.length > 0 && (
          <ul className="space-y-1.5 pt-1">
            {topBenefits.map((b) => (
              <li key={b} className="flex items-start gap-2 text-xs text-ink-soft">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sage-600 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        {scheme.eligibilityOverview && (
          <p className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-soft">
            <strong>Eligibility overview:</strong> {scheme.eligibilityOverview}
          </p>
        )}

        <OfficialSourceMeta source={scheme.source} compact />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-cream-200">
        <div className="flex flex-wrap items-center gap-3">
          {onCheckEligibility && (
            <button
              type="button"
              onClick={() => onCheckEligibility(scheme)}
              className="inline-flex items-center gap-1.5 rounded-full bg-sage-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sage-700 transition-colors"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Check eligibility</span>
            </button>
          )}
          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(scheme)}
              className="inline-flex items-center gap-1 text-xs font-bold text-sage-700 hover:text-sage-600 transition-colors"
            >
              <span>View details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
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
