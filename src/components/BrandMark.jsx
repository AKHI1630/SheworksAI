import React from 'react';

/**
 * Dual-tone terracotta + sage microphone emblem matching the SheWorks AI logo
 * in the attached reference image.
 */
export function MicLogoIcon({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 36 40" fill="none" aria-hidden="true" className={className}>
      {/* Terracotta microphone capsule */}
      <rect x="11" y="3" width="14" height="20" rx="7" fill="#D98B4E" />
      {/* Subtle ivory grille lines */}
      <path d="M14.5 9.5 H21.5 M14.5 13.5 H21.5 M14.5 17.5 H21.5" stroke="#FAF6EE" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
      {/* Muted sage cradle arc & stand */}
      <path d="M7.5 16 C7.5 23.2 12.2 27.5 18 27.5 C23.8 27.5 28.5 23.2 28.5 16" stroke="#6E9B8F" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M18 27.5 V34.5" stroke="#6E9B8F" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M12.5 34.5 H23.5" stroke="#6E9B8F" strokeWidth="2.8" strokeLinecap="round" />
      {/* Tiny sparkle accents */}
      <circle cx="31.5" cy="8.5" r="1.6" fill="#E8A885" />
    </svg>
  );
}

/**
 * Full SheWorks AI wordmark with Telugu tagline option.
 */
export function BrandMark({ size = 'md', showTagline = false, className = '' }) {
  const sizes = {
    sm: { text: 'text-lg', icon: 'w-5 h-6', tag: 'text-[10px]' },
    md: { text: 'text-2xl', icon: 'w-6 h-7', tag: 'text-[11px]' },
    lg: { text: 'text-4xl sm:text-5xl lg:text-[54px]', icon: 'w-9 h-10 sm:w-11 sm:h-12', tag: 'text-sm sm:text-base' },
  };
  const cfg = sizes[size] || sizes.md;

  return (
    <div className={`inline-flex flex-col ${className}`}>
      <div className="inline-flex items-center gap-2 leading-none">
        <span className={`font-display font-bold tracking-tight text-ink ${cfg.text}`}>
          SheWorks <span className="font-semibold text-sage-600">AI</span>
        </span>
        <MicLogoIcon className={`${cfg.icon} shrink-0`} />
      </div>
      {showTagline && (
        <p className={`mt-1.5 font-telugu font-medium text-ink-soft tracking-wide ${cfg.tag}`}>
          మొదలుపెట్టండి <span className="text-peach-400">•</span> నడపండి{' '}
          <span className="text-peach-400">•</span> ఎదగండి{' '}
          <span className="text-ink-muted font-sans font-medium">(Start • Run • Grow)</span>
        </p>
      )}
    </div>
  );
}
