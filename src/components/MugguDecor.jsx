import React from 'react';

/**
 * Traditional Andhra Pradesh muggu / kolam corner motif inspired directly
 * by the delicate terracotta-taupe filigree in the reference image.
 */
export function MugguCorner({ className = '', flipX = false, flipY = false }) {
  const scaleX = flipX ? -1 : 1;
  const scaleY = flipY ? -1 : 1;

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ transform: `scale(${scaleX}, ${scaleY})` }}
    >
      <g stroke="#CFA88F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.65">
        {/* Corner spiral loops */}
        <path d="M18 18 C18 8, 34 8, 34 18 C34 28, 22 32, 18 42 C14 52, 8 52, 8 44" />
        <path d="M18 18 C8 18, 8 34, 18 34 C28 34, 32 22, 42 18 C52 14, 52 8, 44 8" />
        {/* Inner diamond kolam frame */}
        <path d="M36 18 L54 36 L36 54 L18 36 Z" />
        {/* Outer petals */}
        <path d="M54 36 C68 24, 82 24, 86 18 C88 14, 80 10, 74 16 C68 22, 66 36, 54 36 Z" />
        <path d="M36 54 C24 68, 24 82, 18 86 C14 88, 10 80, 16 74 C22 68, 36 66, 36 54 Z" />
        {/* Delicate extending arms */}
        <path d="M54 36 C68 42, 74 52, 66 58 C58 64, 48 58, 54 44" />
        <path d="M36 54 C42 68, 52 74, 58 66 C64 58, 58 48, 44 54" />
        <path d="M84 18 L104 18" strokeDasharray="2 5" />
        <path d="M18 84 L18 104" strokeDasharray="2 5" />
        {/* Dots */}
        <circle cx="36" cy="36" r="2.2" fill="#CFA88F" />
        <circle cx="24" cy="24" r="1.4" fill="#CFA88F" />
        <circle cx="48" cy="24" r="1.4" fill="#CFA88F" />
        <circle cx="24" cy="48" r="1.4" fill="#CFA88F" />
        <circle cx="52" cy="52" r="1.6" fill="#CFA88F" />
      </g>
    </svg>
  );
}

/**
 * Small horizontal muggu flourish used on section dividers and footer edges.
 */
export function MugguDivider({ className = '' }) {
  return (
    <svg viewBox="0 0 180 28" fill="none" aria-hidden="true" className={className}>
      <g stroke="#CFA88F" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.72">
        <path d="M6 14 H62" />
        <path d="M118 14 H174" />
        <path d="M62 14 C72 6, 82 6, 90 14 C98 22, 108 22, 118 14" />
        <path d="M62 14 C72 22, 82 22, 90 14 C98 6, 108 6, 118 14" />
        <path d="M90 3 C96 8, 96 12, 90 14 C84 12, 84 8, 90 3 Z" />
        <path d="M90 25 C96 20, 96 16, 90 14 C84 16, 84 20, 90 25 Z" />
        <circle cx="90" cy="14" r="2" fill="#CFA88F" />
        <circle cx="54" cy="14" r="1.5" fill="#CFA88F" />
        <circle cx="126" cy="14" r="1.5" fill="#CFA88F" />
      </g>
    </svg>
  );
}

/**
 * Vertical muggu motif matching the subtle left/right borders in the reference.
 */
export function MugguSideOrnament({ className = '' }) {
  return (
    <svg viewBox="0 0 36 120" fill="none" aria-hidden="true" className={className}>
      <g stroke="#CFA88F" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.6">
        <path d="M18 8 V38" />
        <path d="M18 82 V112" />
        <path d="M18 38 C28 46, 28 54, 18 60 C8 54, 8 46, 18 38 Z" />
        <path d="M18 82 C28 74, 28 66, 18 60 C8 66, 8 74, 18 82 Z" />
        <path d="M6 60 C12 52, 24 52, 30 60 C24 68, 12 68, 6 60 Z" />
        <circle cx="18" cy="60" r="2" fill="#CFA88F" />
        <circle cx="18" cy="30" r="1.5" fill="#CFA88F" />
        <circle cx="18" cy="90" r="1.5" fill="#CFA88F" />
      </g>
    </svg>
  );
}
