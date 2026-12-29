import React from 'react';
import { CheckCircle2, XCircle, AlertCircle, HelpCircle } from 'lucide-react';

export const ELIGIBILITY_STATUS_CONFIG = {
  matches: {
    label: 'Matches',
    telugu: 'సరిపోతుంది',
    icon: CheckCircle2,
    className: 'bg-sage-100 text-sage-700 border-sage-200',
  },
  does_not_match: {
    label: 'Does not match',
    telugu: 'సరిపోదు',
    icon: XCircle,
    className: 'bg-peach-100 text-peach-600 border-peach-200',
  },
  needs_confirmation: {
    label: 'Needs confirmation',
    telugu: 'నిర్ధారణ అవసరం',
    icon: AlertCircle,
    className: 'bg-ochre-100 text-ochre-500 border-ochre-200',
  },
  unknown: {
    label: 'Unknown',
    telugu: 'తెలియదు',
    icon: HelpCircle,
    className: 'bg-cream-200 text-ink-soft border-cream-300',
  },
};

export function EligibilityStatusBadge({ status = 'unknown' }) {
  const cfg = ELIGIBILITY_STATUS_CONFIG[status] || ELIGIBILITY_STATUS_CONFIG.unknown;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${cfg.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}
