import React from 'react';

const SAGE_BARS = [10, 18, 28, 42, 22, 54, 34, 62, 40, 26, 48, 30, 18, 12];
const PEACH_BARS = [10, 18, 30, 22, 44, 60, 32, 48, 26, 56, 36, 20, 14, 9];

/**
 * Animated dual-palette voice waveform bars inspired directly by the
 * sage green and warm peach-terracotta audio waves flanking the hero figure.
 */
export function AudioWave({ variant = 'sage', className = '', barWidth = 4, compact = false }) {
  const heights = compact ? SAGE_BARS.slice(2, 11) : variant === 'sage' ? SAGE_BARS : PEACH_BARS;
  const color = variant === 'sage' ? '#6E9B8F' : '#D98E54';

  return (
    <div
      className={`inline-flex items-center gap-[5px] ${className}`}
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <span
          key={i}
          className="rounded-full animate-wave-bar origin-center"
          style={{
            width: `${barWidth}px`,
            height: `${compact ? Math.round(h * 0.65) : h}px`,
            backgroundColor: color,
            opacity: i % 2 === 0 ? 0.9 : 0.72,
            animationDelay: `${(i * 0.14).toFixed(2)}s`,
            animationDuration: `${(1.6 + (i % 4) * 0.28).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Curved voice arcs radiating from the smartphone toward the speaker.
 */
export function VoiceArcs({ className = '' }) {
  return (
    <svg viewBox="0 0 60 64" fill="none" aria-hidden="true" className={className}>
      <path
        d="M14 48 C22 40, 22 24, 14 16"
        stroke="#6E9B8F"
        strokeWidth="3.2"
        strokeLinecap="round"
        className="animate-pulse-ring"
        style={{ animationDelay: '0s' }}
      />
      <path
        d="M27 54 C38 41, 38 23, 27 10"
        stroke="#D98E54"
        strokeWidth="3.2"
        strokeLinecap="round"
        className="animate-pulse-ring"
        style={{ animationDelay: '0.4s' }}
      />
      <path
        d="M40 58 C53 43, 53 21, 40 6"
        stroke="#C96B4B"
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.7"
        className="animate-pulse-ring"
        style={{ animationDelay: '0.8s' }}
      />
    </svg>
  );
}
