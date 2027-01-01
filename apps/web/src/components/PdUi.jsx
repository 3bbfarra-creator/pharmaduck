import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';

/* Redesign 2026-11-18 (approved prototype «الموقع كامل»): shared pieces.
   - Words: a heading that rises word by word out of a blur (Arabic is split by words, never letters,
     so the letters stay joined).
   - PdAmbient: the soft green light behind every page; it glides to a new place when the page changes.
   - icons used by the start screen, the top bar and the browse pages. */

/* «آثار البطة» (2026-12-06): the loading sign. Five webbed footprints walk in the reading direction while something
   loads, in place of a spinning circle. It fades in only after .3s, so a quick load shows nothing (index.css .pd-steps). */
export const FOOT = 'M17 38C15 38 14 36 13.5 34L3.5 11C2.8 9.3 4.6 8 6 9.2Q9.5 12.5 11 10L15.2 3.6C16 2.4 18 2.4 18.8 3.6L23 10Q24.5 12.5 28 9.2C29.4 8 31.2 9.3 30.5 11L20.5 34C20 36 19 38 17 38Z';
export const DuckSteps = ({ label, className = '', n = 5 }) => (
  <span className={`pd-steps ${className}`} role="status" aria-label={label || undefined}>
    {[0, 1, 2, 3, 4].slice(0, n).map((i) => (
      <svg key={i} viewBox="0 0 34 40" aria-hidden="true" style={{ '--i': i }}><path d={FOOT} /></svg>
    ))}
  </span>
);

/* «الفتح والطي بنعومة» (2026-12-24): the content grows down and pushes what is under it (.pd-fold in index.css).
   What is inside is drawn the first time it opens, and stays. */
export const Fold = ({ open, children }) => {
  const [seen, setSeen] = useState(open);
  if (open && !seen) setSeen(true);
  return <div className={`pd-fold${open ? '' : ' zero'}`}><div>{seen && children}</div></div>;
};

// the site's mark (2026-12-12): the bird of the app icon, in place of a generic book. Name kept so callers stay the same.
export const BookLogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 7h.01" /><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" /><path d="m20 7 2 .5-2 .5" />
    <path d="M10 18v3" /><path d="M14 17.75V21" /><path d="M7 18a6 6 0 0 0 3.84-10.61" />
    {/* the New Year hat, unseen outside its days (components/NewYear.jsx) */}
    <g className="ny-hat"><path strokeWidth="1.4" d="M12.2 5.6Q15.7 1.8 19.4 5L14.9-5.5Z" fill="var(--ny-gold)" /><circle cx="14.8" cy="-6" r="1.9" fill="var(--ny-gold)" stroke="none" /></g>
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
