import React from 'react';
import { Info } from 'lucide-react';
import { EligibilityStatusBadge } from './EligibilityStatusBadge';

/**
 * Editable eligibility criterion row with provenance label.
 * Uses clean whitespace & soft tonal surface instead of nested box borders.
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
    <div className="border-b border-cream-200 py-4 first:pt-2 last:border-b-0 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{label}</p>
          {publishedRule && (
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {publishedRule}
            </p>
          )}
        </div>
        <EligibilityStatusBadge status={status} />
      </div>

      {/* Provenance pill only when user actually supplied a value */}
      {provenance && value !== null && value !== undefined && value !== '' && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
          <Info className="h-3 w-3 text-sage-600 shrink-0" />
          <span>{provenance}</span>
        </div>
      )}

      {/* Control matching the actual criterion inputType */}
      <div>
        {inputType === 'boolean' ? (
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={label}
          >
            {[
              { val: true, text: 'Yes / I meet this' },
              { val: false, text: 'No / I do not meet this' },
              { val: null, text: 'Not sure' },
            ].map((opt) => {
              const selected = value === opt.val;
              return (
                <button
                  key={String(opt.val)}
                  type="button"
                  aria-pressed={selected}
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
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-sage-300 ${
                    selected
                      ? opt.val === false
                        ? 'bg-peach-500 text-white'
                        : opt.val === true
                        ? 'bg-sage-600 text-white'
                        : 'bg-ink text-white'
                      : 'bg-cream-100 text-ink-soft hover:bg-cream-200 border border-cream-300'
                  }`}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
        ) : inputType === 'select' ? (
          <select
            aria-label={label}
            value={value ?? ''}
            onChange={(e) =>
              updateField({
                value: e.target.value,
                provenance: 'Entered by you now',
                status: e.target.value ? 'needs_confirmation' : 'unknown',
              })
            }
            className="w-full sm:max-w-xs rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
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
                provenance: 'Entered by you now',
                status: e.target.value ? 'needs_confirmation' : 'unknown',
              })
            }
            placeholder={
              inputType === 'number'
                ? 'Enter numeric value'
                : 'Enter value to evaluate'
            }
            className="w-full sm:max-w-xs rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        )}
      </div>

      {criterion.reason && (
        <p className="text-[11px] text-ink-muted">{criterion.reason}</p>
      )}

      {(criterion.sourceUrl || criterion.sourceTitle) && (
        <p className="text-[11px] text-ink-subtle">
          Official source:{' '}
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
        <p className="rounded-xl bg-ochre-50/80 px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
          {caution}
        </p>
      )}
    </div>
  );
}
