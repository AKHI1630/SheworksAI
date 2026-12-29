import React from 'react';
import { Info } from 'lucide-react';
import { EligibilityStatusBadge, ELIGIBILITY_STATUS_CONFIG } from './EligibilityStatusBadge';

/**
 * Editable eligibility criterion row with provenance label and status control.
 *
 * Data semantics guard:
 * Never maps business profit, sales, or money received to household income
 * or official annual turnover automatically.
 */
export function EligibilityCriterionItem({ criterion, onChange }) {
  const {
    id,
    label,
    publishedRule,
    inputType = 'boolean', // 'boolean' | 'text' | 'number' | 'date' | 'select'
    options = [],
    value,
    status = 'unknown',
    provenance,
    caution,
  } = criterion;

  const updateField = (patch) => {
    if (typeof onChange === 'function') {
      onChange(id, { ...criterion, ...patch });
    }
  };

  return (
    <div className="rounded-2xl border border-cream-300/90 bg-white/95 p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">{label}</p>
          {publishedRule && (
            <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
              Published condition: {publishedRule}
            </p>
          )}
        </div>
        <EligibilityStatusBadge status={status} />
      </div>

      {/* Provenance badge showing where a prefilled value originated */}
      {provenance && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 border border-cream-300 px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
          <Info className="h-3 w-3 text-sage-600 shrink-0" />
          <span>Source: {provenance}</span>
        </div>
      )}

      {/* Editable value control + manual status selector */}
      <div className="grid gap-3 sm:grid-cols-2 items-center">
        <div>
          {inputType === 'boolean' ? (
            <div className="inline-flex rounded-xl bg-cream-100 p-1 border border-cream-300" role="group" aria-label={label}>
              {[
                { val: true, text: 'Yes' },
                { val: false, text: 'No' },
                { val: null, text: 'Unsure' },
              ].map((opt) => (
                <button
                  key={String(opt.val)}
                  type="button"
                  aria-pressed={value === opt.val}
                  onClick={() =>
                    updateField({
                      value: opt.val,
                      provenance: 'Confirmed by you now',
                      status:
                        opt.val === true
                          ? 'matches'
                          : opt.val === false
                          ? 'does_not_match'
                          : 'unknown',
                    })
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    value === opt.val
                      ? 'bg-sage-600 text-white shadow-sm'
                      : 'text-ink-soft hover:bg-white'
                  }`}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          ) : inputType === 'select' ? (
            <select
              aria-label={label}
              value={value ?? ''}
              onChange={(e) =>
                updateField({
                  value: e.target.value,
                  provenance: 'Edited by you now',
                  status: e.target.value ? 'needs_confirmation' : 'unknown',
                })
              }
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-xs font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
            >
              <option value="">Select value...</option>
              {options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={inputType}
              aria-label={label}
              value={value ?? ''}
              onChange={(e) =>
                updateField({
                  value: e.target.value,
                  provenance: 'Edited by you now',
                  status: e.target.value ? 'needs_confirmation' : 'unknown',
                })
              }
              placeholder="Enter value to review"
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-xs font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          )}
        </div>

        <div>
          <label className="sr-only" htmlFor={`status-${id}`}>
            Status for {label}
          </label>
          <select
            id={`status-${id}`}
            value={status}
            onChange={(e) => updateField({ status: e.target.value })}
            className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-medium text-ink-soft focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
          >
            {Object.entries(ELIGIBILITY_STATUS_CONFIG).map(([key, cfg]) => (
              <option key={key} value={key}>
                Status: {cfg.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {criterion.reason && (
        <p className="text-[11px] text-ink-muted">{criterion.reason}</p>
      )}

      {(criterion.sourceUrl || criterion.sourceTitle) && (
        <p className="text-[11px] text-ink-subtle">
          Evidence:{' '}
          {criterion.sourceUrl ? (
            <a
              href={criterion.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-sage-700 underline underline-offset-2 hover:text-sage-600"
            >
              {criterion.sourceTitle || criterion.sourceUrl}
            </a>
          ) : (
            <span>{criterion.sourceTitle}</span>
          )}
        </p>
      )}

      {caution && (
        <p className="rounded-xl bg-ochre-50/80 border border-ochre-200 px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
          {caution}
        </p>
      )}
    </div>
  );
}
