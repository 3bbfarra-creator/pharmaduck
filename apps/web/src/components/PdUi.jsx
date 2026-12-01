import React from 'react';
import { useLocation } from 'react-router-dom';

/* Redesign 2026-11-18 (approved prototype «الموقع كامل»): shared pieces.
   - Words: a heading that rises word by word out of a blur (Arabic is split by words, never letters,
     so the letters stay joined).
   - PdAmbient: the soft green light behind every page; it glides to a new place when the page changes.
   - icons used by the start screen, the top bar and the browse pages. */

export const BookLogo = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 19.5V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2" /><path d="M8 7h6" />
  </svg>
);

// arrow that points "forward" (left in Arabic, right in English)
export const ArrowFwd = ({ size = 18 }) => (
  <svg className="pd-fwd" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
  </svg>
);

// arrow that points "back" (right in Arabic, left in English)
export const ArrowBack = ({ size = 16 }) => (
  <svg className="pd-fwd" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14m0 0-6-6m6 6-6 6" />
  </svg>
);

/* parts: [{ text, hl }] — every word gets its own delay; `start` and `step` are in seconds */
export const Words = ({ parts, start = 0.15, step = 0.1, className = '' }) => {
  let i = 0;
  const label = parts.map((p) => p.text).join(' ');
  return (
    <span className={`pd-words ${className}`} aria-label={label} role="text">
      {parts.map((p, pi) => String(p.text || '').split(/\s+/).filter(Boolean).map((w, wi) => {
        const d = (start + (i++) * step).toFixed(2);
        return <span key={`${pi}-${wi}`} aria-hidden="true" className={`pd-w${p.hl ? ' hl' : ''}`} style={{ animationDelay: `${d}s` }}>{w}</span>;
      }))}
    </span>
  );
};

/* where the light sits on each kind of page: [left, bottom, opacity, scale] */
const SPOTS = {
  home: ['78%', '28%', 0.62, 0.8],
  year: ['50%', '62%', 0.5, 0.7],
  subject: ['28%', '58%', 0.5, 0.7],
  files: ['70%', '62%', 0.45, 0.65],
  challenges: ['50%', '56%', 0.6, 0.8],
  other: ['22%', '40%', 0.4, 0.7],
};
export const screenOf = (pathname, search) => {
  if (pathname === '/') {
    const p = new URLSearchParams(search).get('p') || '';
    const n = p ? p.split('.').length : (new URLSearchParams(search).get('y') ? 1 : 0);
    return n === 0 ? 'home' : n <= 2 ? 'year' : n === 3 ? 'subject' : 'files';
  }
  if (/^\/(challenges?|anatomy|botany|research|micro|pathology|medchem|organic)/.test(pathname)) return 'challenges';
  return 'other';
};

export const PdAmbient = () => {
  const { pathname, search } = useLocation();
  if (pathname.startsWith('/mega-duck')) return null;
  const [left, bottom, op, sc] = SPOTS[screenOf(pathname, search)];
  // moved with transform only (no left/bottom changes), so the browser glides it without repainting the page
  const x = parseFloat(left), y = parseFloat(bottom);
  return (
    <div className="pd-amb" aria-hidden="true">
      <i className="pd-amb-glow" style={{ opacity: op, transform: `translate3d(calc(${x}vw - 50%), ${-y}vh, 0) scale(${sc})` }} />
      <i className="pd-amb-core" style={{ opacity: op * 0.85, transform: `translate3d(calc(${x}vw - 50%), ${-(y + 22)}vh, 0) scale(${sc})` }} />
      <i className="pd-amb-vig" />
    </div>
  );
};
