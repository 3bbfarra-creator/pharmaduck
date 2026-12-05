/* The screen while a challenge loads (2026-12-05, owner's idea): two swords swing in and clash in the middle, and
   under them the challenge's name with its own little moving picture (a bubbling flask for medicinal chemistry, a
   beating heart for anatomy 2, …). It covers the whole screen in the page colour, so the card that grows into the
   page (src/lib/expandOpen.js) hands over to it without a blank sheet. Pictures are plain SVG + CSS; a phone that
   asks for less motion gets them still. */
import React from 'react';
import { lineIcon } from '@/lib/lineIcons';

const CSS = `
.pd-cload{position:fixed;inset:0;z-index:45;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:hsl(var(--background));text-align:center;animation:pdclIn .25s ease-out both}
@keyframes pdclIn{from{opacity:0}to{opacity:1}}
.pd-cload-sw{width:min(230px,60vw);height:auto;overflow:visible;filter:drop-shadow(0 6px 14px rgba(0,0,0,.25))}
.pd-cload-sw .l,.pd-cload-sw .r{transform-box:view-box}
.pd-cload-sw .l{transform-origin:34px 120px;animation:pdclL 1.9s cubic-bezier(.5,0,.3,1) infinite}
.pd-cload-sw .r{transform-origin:136px 120px;animation:pdclR 1.9s cubic-bezier(.5,0,.3,1) infinite}
@keyframes pdclL{0%,8%{transform:translateX(-18px) rotate(-8deg)}38%{transform:translateX(0) rotate(37deg)}44%{transform:rotate(33deg)}50%,74%{transform:rotate(35deg)}100%{transform:translateX(-18px) rotate(-8deg)}}
@keyframes pdclR{0%,8%{transform:translateX(18px) rotate(8deg)}38%{transform:translateX(0) rotate(-37deg)}44%{transform:rotate(-33deg)}50%,74%{transform:rotate(-35deg)}100%{transform:translateX(18px) rotate(8deg)}}
.pd-cload-sw .spark{transform-box:fill-box;transform-origin:center;animation:pdclSp 1.9s ease-out infinite;opacity:0}
@keyframes pdclSp{0%,36%{opacity:0;transform:scale(.2)}41%{opacity:1;transform:scale(1.25)}58%{opacity:0;transform:scale(1.6)}100%{opacity:0}}
.pd-cload-sw .ring{transform-box:fill-box;transform-origin:center;animation:pdclRg 1.9s ease-out infinite;opacity:0}
@keyframes pdclRg{0%,38%{opacity:0;transform:scale(.3)}44%{opacity:.7}70%{opacity:0;transform:scale(2.2)}100%{opacity:0}}
.pd-cload-nm{display:flex;align-items:center;gap:12px;direction:rtl}
.pd-cload-nm b{font-size:20px;font-weight:800;color:hsl(var(--foreground))}
.pd-cload-nm small{display:block;font-size:13px;color:hsl(var(--muted-foreground));font-weight:500;margin-top:2px}
.pd-cload-dots i{display:inline-block;width:6px;height:6px;margin:0 3px;border-radius:50%;background:hsl(var(--primary));animation:pdclDot 1s ease-in-out infinite}
.pd-cload-dots i:nth-child(2){animation-delay:.15s}.pd-cload-dots i:nth-child(3){animation-delay:.3s}
@keyframes pdclDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-4px)}}
/* the challenge's icon */
.pd-cload-ic{position:relative;display:grid;place-items:center;width:58px;height:58px;border-radius:16px;background:hsl(var(--muted)/.5);color:hsl(var(--foreground))}
.pd-cload-svg{display:grid;place-items:center}
.pd-cload-svg svg{width:30px;height:30px}
.mv-roll .pd-cload-svg{animation:mvRoll 1.6s ease-in-out infinite}@keyframes mvRoll{0%,100%{transform:rotate(-25deg)}50%{transform:rotate(25deg) scale(1.08)}}
.mv-slosh .pd-cload-svg{transform-origin:50% 85%;animation:mvSlosh 1.4s ease-in-out infinite}@keyframes mvSlosh{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(10deg)}}
.mv-rock .pd-cload-svg{animation:mvRock 1.8s ease-in-out infinite}@keyframes mvRock{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
.mv-beat .pd-cload-svg{animation:mvBeat 1s ease-in-out infinite}@keyframes mvBeat{0%,45%,100%{transform:scale(1)}15%{transform:scale(1.2)}30%{transform:scale(1.06)}}
.mv-swing .pd-cload-svg{transform-origin:50% 10%;animation:mvSwing 1.6s ease-in-out infinite}@keyframes mvSwing{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}
.mv-flip .pd-cload-svg{animation:mvFlip 2s linear infinite}@keyframes mvFlip{to{transform:rotateY(360deg)}}
.mv-sway .pd-cload-svg{transform-origin:50% 100%;animation:mvSway 2s ease-in-out infinite}@keyframes mvSway{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(10deg)}}
.mv-bob .pd-cload-svg{animation:mvBob 1.2s ease-in-out infinite}@keyframes mvBob{0%,100%{transform:translateY(2px) scaleY(.9)}50%{transform:translateY(-2px) scaleY(1.08)}}
.mv-wig .pd-cload-svg{animation:mvWig .9s ease-in-out infinite}@keyframes mvWig{0%,100%{transform:rotate(-10deg) translateX(-2px)}50%{transform:rotate(10deg) translateX(2px)}}
.mv-nod .pd-cload-svg{transform-origin:50% 90%;animation:mvNod 1.6s ease-in-out infinite}@keyframes mvNod{0%,100%{transform:rotate(0)}40%{transform:rotate(-12deg)}60%{transform:rotate(-12deg)}}
.pd-cload-bub{position:absolute;left:50%;top:6px;width:0;height:0}
.pd-cload-bub i{position:absolute;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;border:1.5px solid hsl(var(--primary));opacity:0;animation:mvBub 1.5s ease-out infinite}
.pd-cload-bub i:nth-child(2){left:-6px;animation-delay:.5s}.pd-cload-bub i:nth-child(3){left:5px;animation-delay:1s}
@keyframes mvBub{0%{opacity:0;transform:translateY(8px) scale(.5)}25%{opacity:1}100%{opacity:0;transform:translateY(-14px) scale(1)}}
@media (prefers-reduced-motion:reduce){.pd-cload *{animation:none!important}.pd-cload-sw .l{transform:rotate(35deg)}.pd-cload-sw .r{transform:rotate(-35deg)}}
`;

// one sword standing on its grip at (x, 120), pointing up
const Sword = ({ x, cls, id }) => (
  <g className={cls}>
    <path d={`M${x - 4} 84 L${x - 4} 22 L${x} 12 L${x + 4} 22 L${x + 4} 84 Z`} fill={`url(#${id})`} stroke="#5b6b7d" strokeWidth="1.1" />
    <path d={`M${x} 16 L${x} 82`} stroke="#ffffff" strokeOpacity=".55" strokeWidth="1" />
    <rect x={x - 14} y={84} width={28} height={6} rx={3} fill="#e2b13c" stroke="#a87a17" strokeWidth=".8" />
    <rect x={x - 3} y={90} width={6} height={22} rx={2} fill="#7a4a24" />
    <path d={`M${x - 3} 95 h6 M${x - 3} 100 h6 M${x - 3} 105 h6`} stroke="#5b3517" strokeWidth="1.2" />
    <circle cx={x} cy={116} r={5} fill="#e2b13c" stroke="#a87a17" strokeWidth=".8" />
  </g>
);

const Swords = () => (
  <svg className="pd-cload-sw" viewBox="0 0 170 130" aria-hidden="true">
    <defs>
      <linearGradient id="pdclBl" x1="0" x2="1"><stop offset="0" stopColor="#cfd8e3" /><stop offset=".5" stopColor="#ffffff" /><stop offset="1" stopColor="#aeb9c6" /></linearGradient>
    </defs>
    <circle className="ring" cx="85" cy="47" r="14" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" />
    <Sword x={34} cls="l" id="pdclBl" />
    <Sword x={136} cls="r" id="pdclBl" />
    <path className="spark" d="M85 31 L88 43 L100 46 L88 50 L85 62 L82 50 L70 46 L82 43 Z" fill="#ffd54a" stroke="#fff3c4" strokeWidth="1" />
  </svg>
);

// each challenge shows the same line icon the site uses for it (src/lib/lineIcons.js), moving in its own way;
// the two flasks also get bubbles rising out of them
const KIND = {
  pharma: ['💊', 'mv-roll'], med: ['🧪', 'mv-slosh', 1], org: ['⚗️', 'mv-slosh', 1], ceu: ['🧴', 'mv-slosh', 1],
  ap1: ['🦴', 'mv-rock'], ap2: ['🫀', 'mv-beat'], phys: ['🩺', 'mv-swing'], bio: ['🧬', 'mv-flip'],
  bot: ['🌿', 'mv-sway'], res: ['📊', 'mv-bob'], mic: ['🦠', 'mv-wig'], pat: ['🔬', 'mv-nod'],
};
// the loading screen stays at least this long, so the swords meet before the challenge opens (owner, 2026-12-05)
export const INTRO_MS = 1500;
export const afterIntro = (p) => Promise.all([p, new Promise((ok) => setTimeout(ok, INTRO_MS))]).then(([m]) => m);

export default function ChallengeLoading({ kind, name, text }) {
  return (
    <div className="pd-cload" role="status" aria-live="polite" aria-label={text || name}>
      <style>{CSS}</style>
      <Swords />
      <div className="pd-cload-nm">
        {KIND[kind] && (
          <span className={`pd-cload-ic ${KIND[kind][1]}`} aria-hidden="true">
            <span className="pd-cload-svg" dangerouslySetInnerHTML={{ __html: lineIcon(KIND[kind][0]) }} />
            {KIND[kind][2] && <span className="pd-cload-bub"><i /><i /><i /></span>}
          </span>
        )}
        <div><b>{name}</b></div>
      </div>
      <div className="pd-cload-dots" aria-hidden="true"><i /><i /><i /></div>
    </div>
  );
}
