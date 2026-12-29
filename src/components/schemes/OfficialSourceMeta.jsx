import React from 'react';
import { ExternalLink, ShieldCheck, ShieldAlert, Clock } from 'lucide-react';

/**
 * Displays source/authority attribution, verification status, and last-verified date.
 * Never fabricates official URLs — only renders a link if metadata.officialUrl is provided.
 */
export function OfficialSourceMeta({ source, compact = false }) {
  if (!source) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full bg-cream-200 px-3 py-1 text-[11px] font-medium text-ink-soft">
        <ShieldAlert className="h-3.5 w-3.5 text-peach-600 shrink-0" />
        <span>Source metadata not attached</span>
      </div>
    );
  }

  const isVerified = source.verificationStatus === 'verified';
  const isDemo = source.isDemo === true;

  return (
    <div
      className={`rounded-2xl border px-3.5 py-2.5 text-xs ${
        isDemo
          ? 'border-dashed border-ochre-300 bg-ochre-50/80 text-ink-soft'
          : isVerified
          ? 'border-sage-200 bg-sage-50/80 text-ink-soft'
          : 'border-peach-200 bg-peach-50/80 text-ink-soft'
      } ${compact ? 'flex flex-wrap items-center gap-x-3 gap-y-1.5' : 'space-y-1.5'}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {isVerified && !isDemo ? (
          <span className="inline-flex items-center gap-1 font-bold text-sage-700">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            Verified Source
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 font-bold text-peach-600">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            {isDemo ? 'DEMO DATA — Not Official' : 'Needs Official Verification'}
          </span>
        )}
        {source.authority && (
          <span className="text-ink-muted">• {source.authority}</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-muted">
        {source.lastVerified && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 shrink-0" />
            Last verified: {source.lastVerified}
          </span>
        )}
        {source.officialUrl ? (
          <a
            href={source.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-sage-700 underline underline-offset-2 hover:text-sage-600"
          >
            <span>{source.linkLabel || 'Official source'}</span>
            <ExternalLink className="h-3 w-3 shrink-0" />
          </a>
        ) : (
          <span className="italic">No official URL attached yet</span>
        )}
      </div>
    </div>
  );
}
