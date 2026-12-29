import React from 'react';
import {
  ClipboardCheck,
  FileText,
  ListOrdered,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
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

      <div className="space-y-1.5">
        <h3 className="text-2xl font-bold text-ink">{scheme.title}</h3>
        {(scheme.department || scheme.geography) && (
          <p className="text-xs font-medium text-ink-subtle">
            {[scheme.department, scheme.geography].filter(Boolean).join(' • ')}
          </p>
        )}
        {scheme.description && (
          <p className="pt-1 text-sm leading-relaxed text-ink-muted">{scheme.description}</p>
        )}
      </div>

      <OfficialSourceMeta source={scheme.source} />

      {Array.isArray(scheme.benefits) && scheme.benefits.length > 0 && (
        <div className="rounded-2xl border border-sage-200 bg-sage-50/70 p-4 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-sage-700">
            Published Benefits (Official Guidelines)
          </h4>
          <ul className="space-y-1.5">
            {scheme.benefits.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-ink-soft">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-600 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {scheme.eligibilityOverview && (
        <div className="rounded-2xl border border-cream-300 bg-cream-50/80 p-4 text-xs text-ink-soft">
          <p className="font-bold text-ink mb-1">Eligibility Overview</p>
          <p className="leading-relaxed">{scheme.eligibilityOverview}</p>
        </div>
      )}

      {Array.isArray(scheme.exclusions) && scheme.exclusions.length > 0 && (
        <div className="rounded-2xl border border-peach-200 bg-peach-50/70 p-4 space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-peach-600">
            Documented Exclusions
          </h4>
          <ul className="space-y-1">
            {scheme.exclusions.map((ex) => (
              <li key={ex} className="flex items-start gap-2 text-xs text-ink-soft">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-peach-600 mt-0.5" />
                <span>{ex}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2.5 pt-2">
        {onOpenEligibility && (
          <button type="button" onClick={onOpenEligibility} className="btn-primary py-2.5 px-5 text-xs">
            <ClipboardCheck className="h-4 w-4" />
            <span>Check Eligibility</span>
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
        {scheme.officialApplicationUrl && (
          <a
            href={scheme.officialApplicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary py-2.5 px-5 text-xs"
          >
            <span>Official Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-ink-muted">
        SheWorks AI provides structured guidance only. It does not guarantee eligibility, approval,
        loans, or benefit amounts, and does not submit applications to government portals.
      </p>
    </div>
  );
}
