import React from 'react';
import { ClipboardCheck, FileText, ListOrdered, ArrowLeft } from 'lucide-react';
import { OfficialSourceMeta } from './OfficialSourceMeta';

export function SchemeDetailView({
  scheme,
  onBack,
  onOpenEligibility,
  onOpenDocuments,
  onOpenSteps,
}) {
  if (!scheme) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-soft hover:text-sage-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to results</span>
          </button>
        )}
        {scheme.isDemo && (
          <span className="pill-badge bg-ochre-100 text-ochre-500 border border-ochre-200">
            DEMO DATA — Placeholder Only
          </span>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-ink">{scheme.title}</h3>
        {scheme.description && (
          <p className="text-sm leading-relaxed text-ink-muted">{scheme.description}</p>
        )}
      </div>

      <OfficialSourceMeta source={scheme.source} />

      <div className="flex flex-wrap gap-2.5 pt-2">
        {onOpenEligibility && (
          <button type="button" onClick={onOpenEligibility} className="btn-primary py-2.5 px-5 text-xs">
            <ClipboardCheck className="h-4 w-4" />
            <span>Eligibility Checklist</span>
          </button>
        )}
        {onOpenDocuments && (
          <button type="button" onClick={onOpenDocuments} className="btn-secondary py-2.5 px-5 text-xs">
            <FileText className="h-4 w-4" />
            <span>Document Checklist</span>
          </button>
        )}
        {onOpenSteps && (
          <button type="button" onClick={onOpenSteps} className="btn-secondary py-2.5 px-5 text-xs">
            <ListOrdered className="h-4 w-4" />
            <span>Application Steps</span>
          </button>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-ink-muted">
        SheWorks AI provides structured guidance only. It does not guarantee eligibility, approval,
        or benefit amounts, and does not submit applications to government portals.
      </p>
    </div>
  );
}
