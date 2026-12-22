/* The challenge intro (2026-12-05, owner's design): the site's own crossed-swords line icon (Lucide «Swords», as on
   /challenges), its two swords swinging in and clashing, and under it the challenge's name with its own line icon
   moving. It shows on the loading screen of a challenge page (ChallengeLoading.jsx). 2026-12-07 (owner): the card no
   longer grows into the page; the intro shows straight away. */
import { lineIcon } from './lineIcons';

// each challenge's icon (the same emoji → line icon the site uses for it) and how it moves
export const KIND = {
  pharma: ['💊', 'mv-roll'], med: ['🧪', 'mv-slosh', 1], org: ['⚗️', 'mv-slosh', 1], ceu: ['🧴', 'mv-slosh', 1],
  ap1: ['🦴', 'mv-rock'], ap2: ['🫀', 'mv-beat'], anat: ['🫀', 'mv-beat'], phys: ['🩺', 'mv-swing'], bio: ['🧬', 'mv-flip'], gen: ['🌀', 'mv-wig'], rx: ['💉', 'mv-swing'],
  tox: ['💀', 'mv-nod'], dd: ['🎯', 'mv-bob'], ecg: ['📈', 'mv-bob'],
  bot: ['🌿', 'mv-sway'], res: ['📊', 'mv-bob'], mic: ['🦠', 'mv-wig'], pat: ['🔬', 'mv-nod'],
};
// the intro stays at least this long, so the swords meet before the challenge opens
export const INTRO_MS = 1500;

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Lucide «Swords» split into its two swords; each gets the full blade so it reads right while apart
const SWORDS = `<svg class="pd-ci-sw" viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <g class="b"><polyline points="9.5 17.5 21 6 21 3 18 3 6.5 14.5"/><line x1="5" x2="9" y1="14" y2="18"/><line x1="7" x2="4" y1="17" y2="20"/><line x1="3" x2="5" y1="19" y2="21"/></g>
  <g class="a"><polyline class="ko" points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/></g>
  <g class="sp"><line x1="12" y1="7.6" x2="12" y2="5.6"/><line x1="15.2" y1="9" x2="16.8" y2="7.8"/><line x1="8.8" y1="9" x2="7.2" y2="7.8"/></g>
</svg>`;

export function introInner({ kind, name, icon }) {
  const k = KIND[kind] || (icon ? [icon, 'mv-bob'] : null);
  const ic = k ? lineIcon(k[0]) : '';
  return `${SWORDS}
    <div class="pd-ci-nm">${ic ? `<span class="pd-ci-ic ${k[1]}"><span class="pd-ci-svg">${ic}</span>${k[2] ? '<span class="pd-ci-bub"><i></i><i></i><i></i></span>' : ''}</span>` : ''}<b>${esc(name)}</b></div>
    <div class="pd-ci-dots"><i></i><i></i><i></i></div>`;
}

export const INTRO_CSS = `
.pd-cload{position:fixed;inset:0;z-index:45;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;background:hsl(var(--background));text-align:center;color:hsl(var(--foreground))}
.pd-ci-sw{width:min(150px,40vw);height:auto;overflow:visible;color:hsl(var(--foreground))}
.pd-ci-sw .a,.pd-ci-sw .b{transform-box:view-box}
.pd-ci-sw .a{transform-origin:20px 20px;animation:pdciA 1.5s cubic-bezier(.5,0,.3,1) both}
.pd-ci-sw .b{transform-origin:4px 20px;animation:pdciB 1.5s cubic-bezier(.5,0,.3,1) both}
.pd-ci-sw .ko{stroke:hsl(var(--background));stroke-width:4}
@keyframes pdciA{0%{transform:rotate(38deg);opacity:0}20%{opacity:1}55%{transform:rotate(-5deg)}65%{transform:rotate(2deg)}75%,100%{transform:rotate(0)}}
@keyframes pdciB{0%{transform:rotate(-38deg);opacity:0}20%{opacity:1}55%{transform:rotate(5deg)}65%{transform:rotate(-2deg)}75%,100%{transform:rotate(0)}}
.pd-ci-sw .sp{color:hsl(var(--primary));stroke-width:1.4;transform-box:view-box;transform-origin:12px 10px;animation:pdciSp 1.5s ease-out both}
@keyframes pdciSp{0%,52%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.15)}85%,100%{opacity:0;transform:scale(1.4)}}
.pd-ci-nm{display:flex;align-items:center;gap:12px;direction:rtl}
.pd-ci-nm b{font-size:20px;font-weight:800}
.pd-ci-ic{position:relative;display:grid;place-items:center;width:52px;height:52px;border-radius:16px;background:hsl(var(--muted)/.55)}
.pd-ci-svg{display:grid;place-items:center}
.pd-ci-svg svg{width:28px;height:28px}
.pd-ci-dots i{display:inline-block;width:6px;height:6px;margin:0 3px;border-radius:50%;background:hsl(var(--primary));animation:pdciDot 1s ease-in-out infinite}
.pd-ci-dots i:nth-child(2){animation-delay:.15s}.pd-ci-dots i:nth-child(3){animation-delay:.3s}
@keyframes pdciDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-4px)}}
.mv-roll .pd-ci-svg{animation:mvRoll 1.6s ease-in-out infinite}@keyframes mvRoll{0%,100%{transform:rotate(-25deg)}50%{transform:rotate(25deg) scale(1.08)}}
.mv-slosh .pd-ci-svg{transform-origin:50% 85%;animation:mvSlosh 1.4s ease-in-out infinite}@keyframes mvSlosh{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(10deg)}}
.mv-rock .pd-ci-svg{animation:mvRock 1.8s ease-in-out infinite}@keyframes mvRock{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
.mv-beat .pd-ci-svg{animation:mvBeat 1s ease-in-out infinite}@keyframes mvBeat{0%,45%,100%{transform:scale(1)}15%{transform:scale(1.2)}30%{transform:scale(1.06)}}
.mv-swing .pd-ci-svg{transform-origin:50% 10%;animation:mvSwing 1.6s ease-in-out infinite}@keyframes mvSwing{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}
.mv-flip .pd-ci-svg{animation:mvFlip 2s linear infinite}@keyframes mvFlip{to{transform:rotateY(360deg)}}
.mv-sway .pd-ci-svg{transform-origin:50% 100%;animation:mvSway 2s ease-in-out infinite}@keyframes mvSway{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(10deg)}}
.mv-bob .pd-ci-svg{animation:mvBob 1.2s ease-in-out infinite}@keyframes mvBob{0%,100%{transform:translateY(2px) scaleY(.9)}50%{transform:translateY(-2px) scaleY(1.08)}}
.mv-wig .pd-ci-svg{animation:mvWig .9s ease-in-out infinite}@keyframes mvWig{0%,100%{transform:rotate(-10deg) translateX(-2px)}50%{transform:rotate(10deg) translateX(2px)}}
.mv-nod .pd-ci-svg{transform-origin:50% 90%;animation:mvNod 1.6s ease-in-out infinite}@keyframes mvNod{0%,100%{transform:rotate(0)}40%,60%{transform:rotate(-12deg)}}
.pd-ci-bub{position:absolute;left:50%;top:6px;width:0;height:0}
.pd-ci-bub i{position:absolute;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;border:1.5px solid hsl(var(--primary));opacity:0;animation:mvBub 1.5s ease-out infinite}
.pd-ci-bub i:nth-child(2){left:-6px;animation-delay:.5s}.pd-ci-bub i:nth-child(3){left:5px;animation-delay:1s}
@keyframes mvBub{0%{opacity:0;transform:translateY(8px) scale(.5)}25%{opacity:1}100%{opacity:0;transform:translateY(-14px) scale(1)}}
@media (prefers-reduced-motion:reduce){.pd-cload *{animation:none!important}}
`;

let cssOn = false;
export function mountIntroCss() {
  if (cssOn || typeof document === 'undefined') return;
  cssOn = true;
  const st = document.createElement('style'); st.textContent = INTRO_CSS; document.head.appendChild(st);
}
