import React from 'react';
import { CheckSquare, Square, HelpCircle } from 'lucide-react';
import { OfficialSourceMeta } from './OfficialSourceMeta';
import { getWorkspaceStrings } from '../../utils/workspaceStrings';

const DOC_STATUS_STYLES = {
  have: 'bg-sage-100 text-sage-700 border-sage-200',
  need: 'bg-peach-100 text-peach-600 border-peach-200',
  unclear: 'bg-cream-200 text-ink-soft border-cream-300',
};

/**
 * Source-grounded document checklist kept strictly separate from eligibility.
 * Profile fields and business financial records must NOT imply document possession.
 */
export function DocumentChecklist({
  documents = [],
  source,
  onToggleStatus,
  isDemo = false,
  activeLanguage = 'en-IN',
}) {
  const t = getWorkspaceStrings(activeLanguage);
  const haveCount = documents.filter((d) => d.status === 'have').length;
  const missingDocs = documents.filter((d) => d.status !== 'have');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-bold text-ink">{t.headings.documents}</h3>
          <p className="text-xs text-ink-muted">
            {documents.length > 0
              ? t.docProgress(haveCount, documents.length)
              : 'Separate from eligibility — mark only documents you actually have.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {documents.length > 0 && (
            <span className="pill-badge bg-sage-100 text-sage-700">
              {haveCount} / {documents.length}
            </span>
          )}
          {isDemo && (
            <span className="pill-badge bg-ochre-100 text-ochre-500 border border-ochre-200">
              DEMO DATA
            </span>
          )}
        </div>
      </div>

      <OfficialSourceMeta source={source} compact />

      {missingDocs.length > 0 && documents.length > 0 && (
        <div className="rounded-2xl bg-peach-50/80 px-4 py-2.5 text-xs text-ink-soft">
          <strong className="text-peach-600">{t.missing}:</strong>{' '}
          {missingDocs.map((d) => d.name).join(', ')}
        </div>
      )}

      {documents.length === 0 ? (
        <p className="rounded-2xl bg-cream-50 p-4 text-xs text-ink-muted">
          No source-verified document list is loaded yet.
        </p>
      ) : (
        <ul className="divide-y divide-cream-200">
          {documents.map((doc) => {
            const status = doc.status || 'unclear';
            const nextStatus = status === 'have' ? 'need' : 'have';
            return (
              <li
                key={doc.id}
                className="flex flex-wrap items-start justify-between gap-3 py-3.5"
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleStatus?.(doc.id, nextStatus)}
                    className="mt-0.5 text-sage-600 focus:outline-none focus:ring-2 focus:ring-sage-300 rounded"
                    aria-label={`Mark ${doc.name} as ${nextStatus === 'have' ? 'have' : 'still needed'}`}
                  >
                    {status === 'have' ? (
                      <CheckSquare className="h-5 w-5" />
                    ) : status === 'need' ? (
                      <Square className="h-5 w-5 text-peach-500" />
                    ) : (
                      <HelpCircle className="h-5 w-5 text-ink-subtle" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">{doc.name}</p>
                    {doc.notes && (
                      <p className="mt-0.5 text-xs text-ink-muted">{doc.notes}</p>
                    )}
                    {doc.alternative && (
                      <p className="mt-1 text-[11px] text-ink-soft">
                        Accepted alternative (per source): {doc.alternative}
                      </p>
                    )}
                  </div>
                </div>

                <select
                  aria-label={`Status for ${doc.name}`}
                  value={status}
                  onChange={(e) => onToggleStatus?.(doc.id, e.target.value)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-sage-200 ${
                    DOC_STATUS_STYLES[status] || DOC_STATUS_STYLES.unclear
                  }`}
                >
                  <option value="have">{t.docStatus.have}</option>
                  <option value="need">{t.docStatus.need}</option>
                  <option value="unclear">{t.docStatus.unclear}</option>
                </select>
              </li>
            );
          })}
        </ul>
      )}

      <p className="rounded-2xl bg-cream-50 px-4 py-2.5 text-[11px] leading-relaxed text-ink-muted">
        Document readiness is tracked separately from eligibility. Marking a document as
        <strong> Have</strong> never automatically satisfies age, trade, or loan criteria.
      </p>
    </div>
  );
}
