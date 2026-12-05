/* The screen while a challenge loads (2026-12-05): the crossed-swords intro from src/lib/challengeIntro.js (the same
   one the tapped card grows into, src/lib/expandOpen.js), covering the screen in the page colour. */
import React from 'react';
import { INTRO_MS, introInner, mountIntroCss } from '@/lib/challengeIntro';

// the loading screen stays at least INTRO_MS, so the swords meet before the challenge opens (owner, 2026-12-05)
export const afterIntro = (p) => Promise.all([p, new Promise((ok) => setTimeout(ok, INTRO_MS))]).then(([m]) => m);

export default function ChallengeLoading({ kind, name, text, icon }) {
  mountIntroCss();
  return <div className="pd-cload" role="status" aria-live="polite" aria-label={text || name} dangerouslySetInnerHTML={{ __html: introInner({ kind, name, icon }) }} />;
}
