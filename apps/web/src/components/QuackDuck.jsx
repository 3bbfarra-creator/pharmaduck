import React from 'react';
import { FOOT } from '@/components/PdUi';

/* Quack himself (owner, 2026-12-22): one line drawing, its moods in index.css (.pd-qd): idle, listen, walk, found, unsure, sleep.
   Colours are the theme's. `size` is the width in px. */
export default function QuackDuck({ mood = 'idle', size = 48, className = '' }) {
  return (
    <svg className={`pd-qd m-${mood} ${className}`} width={size} height={Math.round((size * 110) / 120)} viewBox="0 0 120 110" fill="none" stroke="var(--duck-line)" strokeWidth={size < 60 ? 5 : size < 100 ? 4 : 3.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="all">
        <g stroke="var(--pd-foot)">
          <path className="f1" d="M54 93v10m-6 3 6-3 6 3" />
          <path className="f2" d="M72 93v10m-6 3 6-3 6 3" />
        </g>
        <path className="low" stroke="var(--pd-foot)" d="M10 40C14 46 22 46 28 42" />
        <path stroke="var(--pd-foot)" fill="var(--duck-fill)" d="M25 31C16 30 9 33 6 38c7 4 15 4 22 3" />
        <path fill="var(--duck-fill)" d="M52 50C58 47 60 40 60 34A18 18 0 1 0 27 44C31 49 30 54 28 60C24 78 40 94 64 94C90 94 106 78 108 52C98 60 86 60 76 56C68 53 60 52 52 50Z" />
        <path className="wing" d="M56 66C62 80 82 82 92 68" />
        <circle className="eye" cx="38" cy="30" r={size < 60 ? 4 : size < 100 ? 3 : 2.6} fill="var(--duck-line)" stroke="none" />
        {/* the New Year hat, unseen outside its days (components/NewYear.jsx) */}
        <g className="ny-hat">
          <path d="M27 23Q43 13 58 24.5L48.5-14Z" fill="var(--ny-hat)" stroke="none" />
          <path d="M36.2 6.4 55.3 13.5 53.2 5 40.2-.3Z" fill="var(--ny-gold)" stroke="none" />
          <path d="M27 23Q43 13 58 24.5L48.5-14Z" />
          <circle cx="48.5" cy="-15" r="5" fill="var(--ny-gold)" />
        </g>
      </g>
      {mood === 'unsure' && <path className="q" stroke="var(--pd-foot)" d="M82 16c0-9 14-9 14 0 0 6-7 6-7 12M89 36v.5" />}
      {mood === 'sleep' && <><path className="z" stroke="var(--pd-foot)" d="M74 22h10l-10 12h10" /><path className="z z2" stroke="var(--pd-foot)" d="M92 6h8l-8 10h8" /></>}
    </svg>
  );
}

// while Quack works: he walks forward (left in Arabic, right in English) and three footprints fade behind him
export const DuckWalk = ({ label }) => (
  <span className="pd-qwalk" role="status" aria-label={label}>
    <QuackDuck mood="walk" size={66} />
    <span className="prints" aria-hidden="true">
      {[0, 1, 2].map((i) => <svg key={i} viewBox="0 0 34 40" style={{ '--i': i }}><path d={FOOT} /></svg>)}
    </span>
  </span>
);
