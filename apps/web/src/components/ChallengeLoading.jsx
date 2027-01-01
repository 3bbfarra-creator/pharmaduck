/* The screen while a challenge loads (2026-12-05): the crossed-swords intro from src/lib/challengeIntro.js shown straight away
   when the page opens, covering the screen in the page colour. */
import React from 'react';
import { whenLanded } from '@/lib/quackFly';
import { INTRO_MS, introInner, mountIntroCss } from '@/lib/challengeIntro';

// the loading screen stays at least INTRO_MS, so the swords meet before the challenge opens (owner, 2026-12-05).
// Quack flying in over it: it opens only if the student comes back to it, since opening adds a step to the history
export const afterIntro = (p, ms = INTRO_MS) => Promise.all([p, new Promise((ok) => setTimeout(ok, ms))]).then(([m]) => new Promise((ok) => whenLanded(() => ok(m))));

export default function ChallengeLoading({ kind, name, text, icon }) {
  mountIntroCss();
  return <div className="pd-cload" role="status" aria-live="polite" aria-label={text || name} dangerouslySetInnerHTML={{ __html: introInner({ kind, name, icon }) }} />;
}
