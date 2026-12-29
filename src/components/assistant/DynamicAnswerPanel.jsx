import React from 'react';
import { Loader2, AlertTriangle, SearchX, Info } from 'lucide-react';
import { BusinessRecommendationsPanel } from './BusinessRecommendationsPanel';
import { DailySummaryReviewPanel } from './DailySummaryReviewPanel';
import { BusinessGrowthPanel } from './BusinessGrowthPanel';
import { SchemeCard } from '../schemes/SchemeCard';
import { SchemeDetailView } from '../schemes/SchemeDetailView';
import { EligibilityCriterionItem } from '../schemes/EligibilityCriterionItem';
import { DocumentChecklist } from '../schemes/DocumentChecklist';
import { ApplicationSteps } from '../schemes/ApplicationSteps';
import { OfficialSourceMeta } from '../schemes/OfficialSourceMeta';
import { getWorkspaceStrings } from '../../utils/workspaceStrings';

/**
 * Dynamic Answer Panel rendered directly below the microphone control on /assistant.
 *
 * Starts STRICTLY EMPTY showing only the required subtle instruction.
 * Supports all required livelihood & scheme states:
 * - empty
 * - business_recommendations
 * - scheme_results
 * - scheme_details
 * - eligibility_checklist
 * - document_checklist
 * - application_instructions
 * - daily_summary_review (reusable slot for future voice-extracted entries)
 * - loading | no_result | error
 */
export function DynamicAnswerPanel({
  panelState = 'empty',
  payload = {},
  activeLanguage = 'en-IN',
  onSelectScheme,
  onBackToSchemes,
  onOpenEligibility,
  onOpenDocuments,
  onOpenSteps,
  onCriterionChange,
  onDocumentStatusChange,
  onClearDraft,
  onRetry,
}) {
  const t = getWorkspaceStrings(activeLanguage);

  if (panelState === 'empty') {
    return (
      <section
        aria-label="Assistant answer panel"
        aria-live="polite"
        className="rounded-3xl border border-dashed border-cream-300/90 bg-white/55 px-6 py-10 text-center"
      >
        <p className="text-sm text-ink-muted font-telugu">{t.emptyWorkspace}</p>
      </section>
    );
  }

  return (
    <section
      aria-label="Assistant answer panel"
      aria-live="polite"
      className="cream-card p-5 sm:p-7 animate-fade-up"
    >
      {/* DEMO DATA watermark when previewing layout states */}
      {payload.isDemo && (
        <div className="mb-4 flex items-start gap-2 rounded-2xl border border-dashed border-ochre-300 bg-ochre-50 px-3.5 py-2.5 text-xs text-ink-soft">
          <Info className="h-4 w-4 shrink-0 text-ochre-500 mt-0.5" />
          <span>
            <strong>DEMO DATA — Layout Preview Only:</strong> These placeholder entries exist solely
            to test the panel UI states. They are not real government schemes, eligibility rules,
            benefits, or official URLs.
          </span>
        </div>
      )}

      {panelState === 'loading' && (
        <div className="flex flex-col items-center justify-center py-10 text-center gap-3">
          <Loader2 className="h-7 w-7 text-sage-600 animate-spin" />
          <p className="text-sm font-semibold text-ink">
            {payload.message || 'Checking verified sources...'}
          </p>
        </div>
      )}

      {panelState === 'no_result' && (
        <div className="flex flex-col items-center justify-center py-8 text-center gap-2.5 max-w-lg mx-auto">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-200 text-ink-soft">
            <SearchX className="h-5 w-5" />
          </span>
          <h3 className="text-lg font-bold text-ink">
            {payload.title || 'No verified information available yet'}
          </h3>
          <p className="text-xs leading-relaxed text-ink-muted">
            {payload.message ||
              'Government scheme data is not connected in this frontend preview. Rather than showing unverified or guessed information, nothing is displayed here.'}
          </p>
        </div>
      )}

      {panelState === 'error' && (
        <div className="flex flex-col items-center justify-center py-8 text-center gap-3 max-w-lg mx-auto">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-peach-100 text-peach-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <h3 className="text-lg font-bold text-ink">
            {payload.title || 'Something went wrong'}
          </h3>
          <p className="text-xs leading-relaxed text-ink-muted">
            {payload.message || 'Please try again or rephrase your question.'}
          </p>
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn-secondary py-2 px-5 text-xs">
              Try Again
            </button>
          )}
        </div>
      )}

      {panelState === 'business_recommendations' && (
        <BusinessRecommendationsPanel
          recommendations={payload.recommendations || []}
          queryLabel={payload.queryLabel || ''}
          activeLanguage={activeLanguage}
        />
      )}

      {panelState === 'daily_summary_review' && (
        <DailySummaryReviewPanel
          initialValues={payload.dailySummaryDraft || null}
          sourceLabel={payload.sourceLabel}
          onCancel={onClearDraft}
        />
      )}

      {panelState === 'business_growth' && (
        <BusinessGrowthPanel activeLanguage={activeLanguage} />
      )}

      {panelState === 'scheme_results' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-bold text-ink font-telugu">
              {t.headings.schemes}
            </h3>
            <p className="text-xs text-ink-muted">
              Only source-grounded records relevant to your question appear here.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {(payload.schemes || []).map((scheme) => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                onSelect={onSelectScheme}
              />
            ))}
          </div>
        </div>
      )}

      {panelState === 'scheme_details' && (
        <SchemeDetailView
          scheme={payload.selectedScheme}
          onBack={onBackToSchemes}
          onOpenEligibility={onOpenEligibility}
          onOpenDocuments={onOpenDocuments}
          onOpenSteps={onOpenSteps}
        />
      )}

      {panelState === 'eligibility_checklist' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-bold text-ink font-telugu">
              {payload.schemeName
                ? `${t.headings.eligibility} — ${payload.schemeName}`
                : t.headings.eligibility}
            </h3>
            <p className="text-xs text-ink-muted">
              Review and edit every condition. Results are deterministic preliminary checks — never
              official eligibility or guaranteed approval.
            </p>
          </div>

          {payload.evaluation && (
            <div
              className={`rounded-2xl border p-4 text-xs space-y-2 ${
                payload.evaluation.overallStatus === 'potentially_eligible'
                  ? 'border-sage-300 bg-sage-50/90 text-sage-700'
                  : payload.evaluation.overallStatus === 'not_eligible'
                  ? 'border-peach-300 bg-peach-50/90 text-peach-600'
                  : 'border-ochre-300 bg-ochre-50/90 text-ink-soft'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink font-telugu">
                  {t.eligibilityOverall[payload.evaluation.overallStatus] ||
                    payload.evaluation.overallLabel}
                </p>
                {payload.evaluation.counts && (
                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-sage-700">
                      {t.met}: {payload.evaluation.counts.met}
                    </span>
                    <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-peach-600">
                      {t.notMet}: {payload.evaluation.counts.not_met}
                    </span>
                    <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-ink-soft">
                      {t.missing}: {payload.evaluation.counts.unknown}
                    </span>
                  </div>
                )}
              </div>
              {payload.evaluation.disclaimer && (
                <p className="text-[11px] leading-relaxed text-ink-muted">
                  {payload.evaluation.disclaimer}
                </p>
              )}
            </div>
          )}

          <OfficialSourceMeta source={payload.source} compact />

          <div className="space-y-3">
            {(payload.criteria || []).map((criterion) => (
              <EligibilityCriterionItem
                key={criterion.id}
                criterion={criterion}
                onChange={onCriterionChange}
              />
            ))}
          </div>

          <p className="rounded-2xl bg-cream-50 border border-cream-200 px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-muted">
            <strong>Important:</strong> Business estimated profit, sales, and money received are
            never assumed to equal household income or official annual turnover. Unknown items stay
            unknown until you confirm them.
          </p>
        </div>
      )}

      {panelState === 'document_checklist' && (
        <DocumentChecklist
          documents={payload.documents || []}
          source={payload.source}
          isDemo={payload.isDemo}
          activeLanguage={activeLanguage}
          onToggleStatus={onDocumentStatusChange}
        />
      )}

      {panelState === 'application_instructions' && (
        <ApplicationSteps
          steps={payload.steps || []}
          source={payload.source}
          isDemo={payload.isDemo}
        />
      )}
    </section>
  );
}
