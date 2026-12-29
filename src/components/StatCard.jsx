import React from 'react';

const TONE_MAP = {
  sage: {
    iconWrap: 'bg-sage-100 text-sage-600',
    pill: 'bg-sage-50 text-sage-700 border-sage-200',
  },
  peach: {
    iconWrap: 'bg-peach-100 text-peach-600',
    pill: 'bg-peach-50 text-peach-600 border-peach-200',
  },
  ochre: {
    iconWrap: 'bg-ochre-100 text-ochre-500',
    pill: 'bg-ochre-50 text-ochre-500 border-ochre-200',
  },
  slateb: {
    iconWrap: 'bg-slateb-100 text-slateb-600',
    pill: 'bg-slateb-50 text-slateb-600 border-slateb-200',
  },
};

export function StatCard({ label, telugu, value, note, badge, icon: Icon, tone = 'sage' }) {
  const styles = TONE_MAP[tone] || TONE_MAP.sage;

  return (
    <div className="cream-card-hover p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">{label}</p>
          {telugu && <p className="mt-0.5 font-telugu text-[11px] text-ink-subtle">{telugu}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${styles.iconWrap}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      <p className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">{value}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {note && <span className="text-xs text-ink-muted">{note}</span>}
        {badge && (
          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles.pill}`}>
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
