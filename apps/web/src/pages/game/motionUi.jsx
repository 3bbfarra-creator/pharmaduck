import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { play, EASE, POP } from '@/lib/anim.js';
import { isLowPower } from '@/lib/power';
import { RARITY_INFO, RARITY_ORDER } from './data/gameData.js';

/* Mega Duck's motions around the canvas (2026-12-24, owner): transform and opacity only, none of them stops the game or
   catches a tap, and in low power each piece is simply in its last state. */

/* «موجة 5» or the boss's entrance, always clear of the duck in the middle of the screen (`under`: the rule card is above) */
export function Announce({ a, under, onDone }) {
  const box = useRef(null), strip = useRef(null), art = useRef(null), name = useRef(null);
  useLayoutEffect(() => {
    let on;
    if (a.boss) {
      on = play(box.current, [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], 1400, 0, 'linear', { fill: 'both' });
      play(strip.current, [{ transform: 'translateX(100%)' }, { transform: 'none', offset: 0.25 }, { transform: 'none', offset: 0.88 }, { transform: 'translateX(-100%)' }], 1400, 0, 'linear', { fill: 'both' });
      play(art.current, [{ transform: 'translateY(-70vh) scale(.8,1.25)' }, { transform: 'none', offset: 0.7 }, { transform: 'scale(1.18,.8)', offset: 0.8 }, { transform: 'none' }], 640, 120, 'cubic-bezier(.5,0,.9,.6)');
      play(name.current, [{ transform: 'scale(3)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 260, 620);
    } else {
      on = play(box.current, [{ transform: 'translateX(60%) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.25 }, { transform: 'translateX(-4%)', opacity: 1, offset: 0.72 }, { transform: 'translateX(-60%) scale(.8)', opacity: 0 }], 950, 0, 'linear', { fill: 'both' });
    }
    if (on) on.onfinish = onDone; else onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const at = under ? { top: 'calc(50% + 46px)' } : { bottom: 'calc(50% + 46px)' };
  return (
    <div className="absolute inset-x-0 z-10 pointer-events-none overflow-visible" style={at} dir="rtl" aria-hidden="true">
      <div ref={box} className="flex flex-col items-center text-center gap-1">
        {a.boss ? (
          <>
            <div ref={art} style={{ fontSize: 'min(15vh,84px)', lineHeight: 1.1 }}>
              {a.boss.img ? <img src={a.boss.img} alt="" style={{ height: 'min(17vh,100px)' }} /> : a.boss.emoji}
            </div>
            <div ref={strip} className="w-full py-1 font-black text-black" style={{ background: 'repeating-linear-gradient(45deg,#facc15 0 18px,#1c1917 18px 36px)' }}>
              <span ref={name} className="inline-block bg-red-700 text-white rounded-lg px-4 py-0.5" style={{ fontSize: 'min(5vh,28px)' }}>{a.boss.name}</span>
            </div>
          </>
        ) : (
          <>
            <div className="font-black text-white" style={{ fontSize: 'min(11vh,60px)', lineHeight: 1.1, textShadow: '0 3px 0 #000,0 0 18px rgba(0,0,0,.8)' }}>موجة {a.w}</div>
            {a.mod && <div className="font-bold text-amber-300 bg-black/60 rounded-full px-3 py-0.5" style={{ fontSize: 'min(4.5vh,18px)' }}>{a.mod.icon} {a.mod.name}</div>}
          </>
        )}
      </div>
    </div>
  );
}

/* a level-up card: turns over after the one before it, a rare one shines once in its colour */
export function FlipCard({ i, rarity, color, children, ...rest }) {
  const el = useRef(null), glow = useRef(null);
  useLayoutEffect(() => {
    play(el.current, [{ transform: 'perspective(700px) rotateY(88deg)', opacity: 0.2 }, { transform: 'perspective(700px) rotateY(-8deg)', opacity: 1, offset: 0.75 }, { transform: 'perspective(700px) rotateY(0)', opacity: 1 }], 360, i * 110);
    if (RARITY_ORDER.indexOf(rarity) >= RARITY_ORDER.indexOf('rare')) play(glow.current, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1.02)', offset: 0.4 }, { opacity: 0, transform: 'scale(1.06)' }], 520, i * 110 + 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <button ref={el} {...rest}>
      <span ref={glow} aria-hidden="true" className="absolute inset-0 rounded-2xl pointer-events-none" style={{ opacity: 0, boxShadow: `0 0 34px 8px ${color}, inset 0 0 24px ${color}` }} />
      {children}
    </button>
  );
}

/* something that drops, pops or turns over once, when it appears */
const ENTER = {
  drop: [[{ transform: 'translateY(-180px) rotate(-14deg)', opacity: 0 }, { transform: 'translateY(0) scale(1.15,.8)', opacity: 1, offset: 0.6 }, { transform: 'translateY(-12px)', offset: 0.8 }, { transform: 'none' }], 700],
  pop: [[{ transform: 'scale(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320, POP],
  back: [[{ transform: 'none' }, { transform: 'translateY(-34px) rotate(110deg)', offset: 0.45 }, { transform: 'translateY(4px) rotate(188deg) scale(1.1,.86)', offset: 0.75 }, { transform: 'rotate(180deg)' }], 800],
  crack: [[{ transform: 'scaleX(0)' }, { transform: 'none' }], 200],
};
export function Enter({ kind, delay = 0, className = '', style, children, off }) {
  const el = useRef(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (!off) { const [f, ms, ease] = ENTER[kind]; play(el.current, f, ms, delay, ease || EASE); } }, []);
  return <span ref={el} className={'inline-block ' + className} style={style}>{children}</span>;
}

/* a number that counts to its value */
export function CountUp({ value }) {
  const [n, setN] = useState(() => (isLowPower() ? value : 0));
  const from = useRef(n); from.current = n;
  useEffect(() => {
    if (isLowPower()) { setN(value); return undefined; }
    const a = from.current, t0 = performance.now(); let id = 0;
    const go = (t) => { const q = Math.min(1, Math.max(0, t - t0) / 700); setN(Math.round(a + (value - a) * (1 - (1 - q) ** 3))); if (q < 1) id = requestAnimationFrame(go); };
    id = requestAnimationFrame(go);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return n;
}

/* what the stage gave, coming out one after another; what is collected later pops in by itself */
export function Loot({ c = {} }) {
  const first = useRef(true);
  useEffect(() => { first.current = false; }, []);
  const items = [
    ...(c.boons || []).map(b => ({ icon: '✨', rarity: b.rarity, label: b.name })),
    ...(c.tubes || []).map(r => ({ icon: '🧬', rarity: r, label: 'أنبوب دواء' })),
    ...(c.capsules || []).map(cap => ({ icon: '🔮', rarity: cap.rarity, label: 'كبسولة' })),
  ];
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-1 justify-center max-w-[240px] mx-auto">
      {items.map((it, i) => {
        const ri = RARITY_INFO[it.rarity];
        return <Enter key={i} kind="pop" delay={first.current ? 250 + Math.min(i, 10) * 60 : 0} className="text-lg" style={{ filter: `drop-shadow(0 0 3px ${ri?.color})` }}><span title={`${it.label} (${ri?.label})`}>{it.icon}</span></Enter>;
      })}
    </div>
  );
}

/* the capsule shakes, splits in two and the boon comes out in its colour. It catches no tap: the next capsule opens at once */
export function CapsuleOpen({ boon, from, onDone }) {
  const box = useRef(null), whole = useRef(null), l = useRef(null), r = useRef(null), out = useRef(null);
  useLayoutEffect(() => {
    const a = play(box.current, [{ opacity: 1 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], 2400, 0, 'linear', { fill: 'both' });
    if (a) a.onfinish = onDone; else onDone();
    play(whole.current, [0, -9, 9, -12, 12, -7, 0].map(d => ({ transform: `rotate(${d}deg)` })), 480, 0, 'linear');
    const half = (el, d) => play(el, [{ transform: 'none', opacity: 1 }, { transform: `translate(${d * 90}px,26px) rotate(${d * 70}deg)`, opacity: 0 }], 460, 480, EASE, { fill: 'both' });
    half(l.current, -1); half(r.current, 1);
    play(out.current, [{ transform: 'scale(.1)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, 520, POP);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const ci = RARITY_INFO[from], bi = RARITY_INFO[boon.rarity];
  return (
    <div className="fixed inset-0 z-[300] pointer-events-none flex items-center justify-center" aria-hidden="true" dir="rtl">
      <div ref={box} className="relative flex items-center justify-center w-64 h-40">
        <div ref={out} className="rounded-2xl border-2 bg-card px-5 py-4 text-center max-w-full" style={{ borderColor: bi.color, boxShadow: `0 0 44px ${bi.color}` }}>
          <div className="text-3xl">✨</div>
          <div className="font-black" style={{ color: bi.color }}>{bi.label}</div>
          <div className="font-bold text-foreground text-sm" dir="auto">{boon.name}</div>
        </div>
        <div ref={whole} dir="ltr" className="absolute flex" style={{ filter: 'drop-shadow(0 8px 16px rgba(0,0,0,.6))' }}>
          <i ref={l} className="block w-14 h-12" style={{ borderRadius: '24px 0 0 24px', background: `linear-gradient(#fff9,transparent 45%), ${ci.color}` }} />
          <i ref={r} className="block w-14 h-12" style={{ borderRadius: '0 24px 24px 0', background: 'linear-gradient(#fff,#cbd5e1)' }} />
        </div>
      </div>
    </div>
  );
}

/* the tube broken in two by the third tap, then what was in it */
export function BrokenTube({ icon }) {
  const a = useRef(null), b = useRef(null);
  useLayoutEffect(() => {
    [[a.current, -1], [b.current, 1]].forEach(([el, d]) => play(el, [{ transform: 'none', opacity: 1 }, { transform: `translate(${d * 70}px,30px) rotate(${d * 80}deg)`, opacity: 0 }], 520, 60, EASE, { fill: 'both' }));
  }, []);
  if (isLowPower()) return null;
  return [[a, 'polygon(0 0,60% 0,40% 100%,0 100%)'], [b, 'polygon(60% 0,100% 0,100% 100%,40% 100%)']].map(([ref, clip], i) => (
    <span key={i} ref={ref} aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ clipPath: clip }}>{icon}</span>
  ));
}

/* the code, letter by letter */
export function CodeText({ code }) {
  return <span aria-label={code}>{[...code].map((ch, i) => <Enter key={i} kind="pop" delay={150 + i * 50}>{ch}</Enter>)}</span>;
}
