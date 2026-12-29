import React from 'react';
import { ExternalLink, Globe, Building2, MapPin } from 'lucide-react';
import { OfficialSourceMeta } from './OfficialSourceMeta';

const CHANNEL_ICONS = {
  online: { icon: Globe, label: 'Online portal' },
  service_centre: { icon: MapPin, label: 'Service centre' },
  office: { icon: Building2, label: 'Department office' },
};

export function ApplicationSteps({ steps = [], source, isDemo = false }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-bold text-ink">Application Instructions</h3>
          <p className="text-xs text-ink-muted">
            Guidance only — SheWorks AI does not submit applications to government portals.
          </p>
        </div>
        {isDemo && (
          <span className="pill-badge bg-ochre-100 text-ochre-500 border border-ochre-200">
            DEMO DATA
          </span>
        )}
      </div>

      <OfficialSourceMeta source={source} compact />

      {steps.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-cream-400 bg-cream-50 p-4 text-xs text-ink-muted">
          No source-grounded application steps are loaded yet.
        </p>
      ) : (
        <ol className="space-y-3">
          {steps.map((step, index) => {
            const channelCfg = step.channel ? CHANNEL_ICONS[step.channel] : null;
            const ChannelIcon = channelCfg?.icon;
            return (
              <li
                key={step.id || index}
                className="flex items-start gap-3.5 rounded-2xl border border-cream-300 bg-white/95 p-4"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-bold text-sage-700">
                  {index + 1}
                </span>
                <div className="space-y-1 flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink">{step.title}</p>
                  {step.detail && (
                    <p className="text-xs leading-relaxed text-ink-muted">{step.detail}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {ChannelIcon && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
                        <ChannelIcon className="h-3 w-3" />
                        {channelCfg.label}
                      </span>
                    )}
                    {step.officialUrl && (
                      <a
                        href={step.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage-700 underline hover:text-sage-600"
                      >
                        Open official destination <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
