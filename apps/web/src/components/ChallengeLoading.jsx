/* The screen while a challenge loads (2026-12-05, owner's idea): two swords swing in and clash in the middle, and
   under them the challenge's name with its own little moving picture (a bubbling flask for medicinal chemistry, a
   beating heart for anatomy 2, …). It covers the whole screen in the page colour, so the card that grows into the
   page (src/lib/expandOpen.js) hands over to it without a blank sheet. Pictures are plain SVG + CSS; a phone that
   asks for less motion gets them still. */
import React from 'react';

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
.pd-cload-ic{width:58px;height:58px;flex:none}
.pd-cload-ic *{transform-box:fill-box}
.pd-cload-dots i{display:inline-block;width:6px;height:6px;margin:0 3px;border-radius:50%;background:hsl(var(--primary));animation:pdclDot 1s ease-in-out infinite}
.pd-cload-dots i:nth-child(2){animation-delay:.15s}.pd-cload-dots i:nth-child(3){animation-delay:.3s}
@keyframes pdclDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-4px)}}
/* the little pictures */
.ic-wave{animation:icWave 1.6s linear infinite}@keyframes icWave{to{transform:translateX(-24px)}}
.ic-bub{animation:icBub 1.8s ease-in infinite;opacity:0}@keyframes icBub{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-26px) scale(1)}}
.ic-tilt{transform-origin:50% 90%;animation:icTilt 2.4s ease-in-out infinite}@keyframes icTilt{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
.ic-spin{transform-origin:center;animation:icSpin 6s linear infinite}@keyframes icSpin{to{transform:rotate(360deg)}}
.ic-blinkA{animation:icBlA 1.4s steps(1) infinite}.ic-blinkB{animation:icBlB 1.4s steps(1) infinite}
@keyframes icBlA{0%{opacity:1}50%{opacity:0}}@keyframes icBlB{0%{opacity:0}50%{opacity:1}}
.ic-beat{transform-origin:center;animation:icBeat 1s ease-in-out infinite}@keyframes icBeat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.14)}28%{transform:scale(1.04)}}
.ic-ecg{stroke-dasharray:120;animation:icEcg 1.6s linear infinite}@keyframes icEcg{from{stroke-dashoffset:120}to{stroke-dashoffset:0}}
.ic-sway{transform-origin:50% 100%;animation:icSway 2.2s ease-in-out infinite}@keyframes icSway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
.ic-grow{transform-origin:50% 100%;animation:icGrow 2.2s ease-in-out infinite}@keyframes icGrow{0%,100%{transform:scaleY(.82)}50%{transform:scaleY(1.05)}}
.ic-bar{transform-origin:50% 100%;animation:icBar 1.6s ease-in-out infinite}@keyframes icBar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
.ic-wig{transform-origin:center;animation:icWig 1.2s ease-in-out infinite}@keyframes icWig{0%,100%{transform:rotate(-8deg) translateX(-1px)}50%{transform:rotate(8deg) translateX(1px)}}
.ic-flag{animation:icFlag .5s ease-in-out infinite alternate}@keyframes icFlag{to{transform:translateY(2px) scaleY(-1)}}
.ic-grind{transform-origin:60% 85%;animation:icGrind 1.3s ease-in-out infinite}@keyframes icGrind{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(12deg)}}
.ic-pow{animation:icPow 1.3s ease-in-out infinite}@keyframes icPow{0%,100%{opacity:.3}50%{opacity:1}}
.ic-scan{animation:icScan 2.2s ease-in-out infinite}@keyframes icScan{0%,100%{transform:translate(-7px,-4px)}50%{transform:translate(7px,5px)}}
.ic-rung{transform-origin:center;animation:icRung 1.6s ease-in-out infinite}@keyframes icRung{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.15)}}
.ic-split{animation:icSplit 2s ease-in-out infinite}@keyframes icSplit{0%,30%,100%{transform:translate(0,0)}55%,75%{transform:translate(5px,-5px)}}
.ic-splitB{animation:icSplitB 2s ease-in-out infinite}@keyframes icSplitB{0%,30%,100%{transform:translate(0,0)}55%,75%{transform:translate(-5px,5px)}}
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

// the moving picture of each challenge (kind = the challenge's key on /challenges)
const ICONS = {
  // medicinal chemistry: a flask whose liquid sloshes and bubbles
  med: (
    <svg viewBox="0 0 58 58"><defs><clipPath id="clF"><path d="M23 6h12v15l13 24a4 4 0 0 1-3.6 6H13.6a4 4 0 0 1-3.6-6l13-24z" /></clipPath></defs>
      <g className="ic-tilt"><g clipPath="url(#clF)"><g className="ic-wave"><path d="M0 34 q6-4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 V60 H0z" fill="#7c5cff" /><path d="M0 37 q6-3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 V60 H0z" fill="#a78bfa" opacity=".7" /></g>
        <circle className="ic-bub" cx="24" cy="46" r="2.4" fill="#fff" style={{ animationDelay: '0s' }} /><circle className="ic-bub" cx="32" cy="48" r="1.8" fill="#fff" style={{ animationDelay: '.6s' }} /><circle className="ic-bub" cx="28" cy="47" r="1.5" fill="#fff" style={{ animationDelay: '1.2s' }} /></g>
        <path d="M23 6h12v15l13 24a4 4 0 0 1-3.6 6H13.6a4 4 0 0 1-3.6-6l13-24z" fill="none" stroke="hsl(var(--foreground))" strokeWidth="2.4" strokeLinejoin="round" /><path d="M20 6h18" stroke="hsl(var(--foreground))" strokeWidth="2.4" strokeLinecap="round" /></g></svg>
  ),
  // organic chemistry: a benzene ring turning, its double bonds swapping places (resonance)
  org: (
    <svg viewBox="0 0 58 58"><g className="ic-wig">
      <path d="M29 8 L47 18.5 L47 39.5 L29 50 L11 39.5 L11 18.5 Z" fill="none" stroke="hsl(var(--foreground))" strokeWidth="2.6" strokeLinejoin="round" />
      <g className="ic-blinkA" stroke="#22c55e" strokeWidth="2.6" strokeLinecap="round"><path d="M29 13.5 L42.5 21.3" /><path d="M42.5 36.7 L29 44.5" /><path d="M15.5 36.7 L15.5 21.3" /></g>
      <g className="ic-blinkB" stroke="#22c55e" strokeWidth="2.6" strokeLinecap="round"><path d="M42.5 21.3 L42.5 36.7" /><path d="M29 44.5 L15.5 36.7" /><path d="M15.5 21.3 L29 13.5" /></g></g></svg>
  ),
  // pharmacology: a capsule that opens and spills a little powder
  pharma: (
    <svg viewBox="0 0 58 58"><g transform="rotate(-40 29 29)"><g className="ic-split"><path d="M29 16 h9 a9 9 0 0 1 0 18 h-9z" fill="#ef4444" /><path d="M31 19 h6" stroke="#fff" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" /></g>
      <g className="ic-splitB"><path d="M29 16 h-9 a9 9 0 0 0 0 18 h9z" fill="#facc15" /></g></g>
      <g className="ic-pow" fill="hsl(var(--foreground))"><circle cx="27" cy="31" r="1.3" /><circle cx="31" cy="27" r="1.1" /><circle cx="30" cy="33" r="1" /></g></svg>
  ),
  // anatomy 1: a bone rocking
  ap1: (
    <svg viewBox="0 0 58 58"><g className="ic-tilt"><g transform="rotate(-35 29 29)" fill="#f1e4c6"><circle cx="14" cy="24" r="5.5" /><circle cx="14" cy="34" r="5.5" /><circle cx="44" cy="24" r="5.5" /><circle cx="44" cy="34" r="5.5" /><rect x="13" y="25" width="32" height="8" rx="3" />
      <path d="M17 31 h24" stroke="#c9b48a" strokeWidth="1.6" strokeLinecap="round" /></g></g></svg>
  ),
  // anatomy 2: a beating heart
  ap2: (
    <svg viewBox="0 0 58 58"><path className="ic-beat" d="M29 48 C12 36 8 27 10 20 c2-7 11-9 15-4 l4 4 4-4 c4-5 13-3 15 4 2 7-2 16-19 28z" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.6" /></svg>
  ),
  // pathophysiology: an ECG trace being drawn
  phys: (
    <svg viewBox="0 0 58 58"><rect x="5" y="10" width="48" height="38" rx="8" fill="none" stroke="hsl(var(--foreground))" strokeOpacity=".35" strokeWidth="2" />
      <path className="ic-ecg" d="M8 30 h10 l3-6 3 6 h3 l3-14 4 26 3-12 h3 l2-4 2 4 h7" fill="none" stroke="#22c55e" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" /></svg>
  ),
  // biochemistry: a DNA ladder twisting
  bio: (
    <svg viewBox="0 0 58 58"><g stroke="#38bdf8" strokeWidth="2.4" fill="none"><path d="M18 6 C40 16 40 26 18 36 C40 46 40 56 18 56" /><path d="M40 6 C18 16 18 26 40 36 C18 46 18 56 40 56" stroke="#a78bfa" /></g>
      {[11, 18, 25, 41, 48].map((y, i) => <line key={y} className="ic-rung" x1="20" x2="38" y1={y} y2={y} stroke="hsl(var(--foreground))" strokeOpacity=".6" strokeWidth="2" style={{ animationDelay: `${i * 0.18}s` }} />)}</svg>
  ),
  // botany: a sprout that grows and sways
  bot: (
    <svg viewBox="0 0 58 58"><path d="M10 50 h38" stroke="#92400e" strokeWidth="3" strokeLinecap="round" /><g className="ic-grow"><g className="ic-sway"><path d="M29 50 V24" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
      <path d="M29 32 C20 32 15 26 15 19 C23 19 29 24 29 32z" fill="#22c55e" /><path d="M29 26 C38 26 43 20 43 13 C35 13 29 18 29 26z" fill="#4ade80" /></g></g></svg>
  ),
  // research methods: bars of a chart rising and falling
  res: (
    <svg viewBox="0 0 58 58"><path d="M8 50 h42 M8 50 V8" stroke="hsl(var(--foreground))" strokeWidth="2.2" strokeLinecap="round" />
      {[[14, '#38bdf8', 0], [24, '#22c55e', 0.25], [34, '#facc15', 0.5], [44, '#f97316', 0.75]].map(([x, c, d]) => <rect key={x} className="ic-bar" x={x - 3.5} y="14" width="7" height="35" rx="2" fill={c} style={{ animationDelay: `${d}s` }} />)}</svg>
  ),
  // microbiology: a bacterium wiggling its flagella
  mic: (
    <svg viewBox="0 0 58 58"><g className="ic-wig"><rect x="14" y="20" width="26" height="16" rx="8" fill="#84cc16" stroke="#3f6212" strokeWidth="1.8" /><circle cx="22" cy="28" r="2" fill="#3f6212" /><circle cx="31" cy="25" r="1.6" fill="#3f6212" />
      <g className="ic-flag" stroke="#3f6212" strokeWidth="1.6" fill="none" strokeLinecap="round"><path d="M40 26 q4-4 8 0 t8 0" /><path d="M40 31 q4 4 8 0 t8 0" /></g></g></svg>
  ),
  // pharmaceutics: a mortar and pestle grinding
  ceu: (
    <svg viewBox="0 0 58 58"><g className="ic-grind"><rect x="30" y="6" width="7" height="30" rx="3.5" fill="#b45309" transform="rotate(25 33 21)" /></g>
      <path d="M8 30 h42 c0 12-9 20-21 20 S8 42 8 30z" fill="#e5e7eb" stroke="hsl(var(--foreground))" strokeWidth="2" /><path d="M22 50 h14 v4 h-14z" fill="#9ca3af" />
      <g className="ic-pow" fill="#a78bfa"><circle cx="22" cy="34" r="1.6" /><circle cx="29" cy="35" r="1.4" /><circle cx="35" cy="33" r="1.5" /></g></svg>
  ),
  // pathology: a magnifier moving over cells
  pat: (
    <svg viewBox="0 0 58 58">{[[15, 18], [30, 14], [44, 22], [20, 34], [36, 32], [26, 46], [44, 44]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="5.5" fill="#f9a8d4" opacity=".55" /><circle cx={x} cy={y} r="2" fill="#be185d" opacity=".7" /></g>)}
      <g className="ic-scan"><circle cx="28" cy="28" r="10" fill="#ffffff" fillOpacity=".25" stroke="hsl(var(--foreground))" strokeWidth="2.6" /><path d="M35 35 l9 9" stroke="hsl(var(--foreground))" strokeWidth="4" strokeLinecap="round" /></g></svg>
  ),
};

export default function ChallengeLoading({ kind, name, text }) {
  return (
    <div className="pd-cload" role="status" aria-live="polite" aria-label={text || name}>
      <style>{CSS}</style>
      <Swords />
      <div className="pd-cload-nm">
        {ICONS[kind] && <span className="pd-cload-ic" aria-hidden="true">{ICONS[kind]}</span>}
        <div><b>{name}</b></div>
      </div>
      <div className="pd-cload-dots" aria-hidden="true"><i /><i /><i /></div>
    </div>
  );
}
