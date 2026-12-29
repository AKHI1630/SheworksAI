import React from 'react';
import { ArrowRight } from 'lucide-react';
import { OfficialSourceMeta } from './OfficialSourceMeta';

export function SchemeCard({ scheme, onSelect }) {
  return (
    <article className="flex flex-col justify-between gap-4 rounded-3xl border border-cream-300/90 bg-white/95 p-5 shadow-card transition-all hover:shadow-lift hover:border-sage-200">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-ink">{scheme.title}</h3>
          {scheme.isDemo && (
            <span className="pill-badge bg-ochre-100 text-ochre-500 border border-ochre-200">
              DEMO DATA
            </span>
          )}
        </div>
        {scheme.summary && (
          <p className="text-sm leading-relaxed text-ink-muted">{scheme.summary}</p>
        )}
        <OfficialSourceMeta source={scheme.source} compact />
      </div>

      {onSelect && (
        <div className="pt-2 border-t border-cream-200">
          <button
            type="button"
            onClick={() => onSelect(scheme)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-sage-700 hover:text-sage-600 transition-colors"
          >
            <span>View details</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </article>
  );
}
