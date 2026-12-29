import React from 'react';

/**
 * Shared clean page header used consistently across Dashboard, Start,
 * Run, Grow, Reports, and Settings pages (ornamental borders removed).
 */
export function PageHeader({
  badge,
  badgeClass = 'bg-sage-100 text-sage-700',
  telugu,
  title,
  description,
  actions,
  illustration,
  illustrationAlt = '',
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-white/90 px-6 py-8 sm:px-9 sm:py-10 shadow-sm">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          {badge && (
            <span className={`pill-badge ${badgeClass} mb-3`}>
              {badge}
            </span>
          )}
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {title}
          </h1>
          {telugu && (
            <p className="mt-1.5 font-telugu text-base font-medium text-peach-600">
              {telugu}
            </p>
          )}
          {description && (
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              {description}
            </p>
          )}
          {actions && <div className="mt-5 flex flex-wrap gap-3">{actions}</div>}
        </div>

        {illustration && (
          <div className="flex justify-center lg:justify-end shrink-0">
            <img
              src={illustration}
              alt={illustrationAlt}
              className="h-44 w-auto object-contain sm:h-52 drop-shadow-[0_12px_20px_rgba(23,43,58,0.1)] animate-float-alt select-none"
            />
          </div>
        )}
      </div>
    </section>
  );
}
