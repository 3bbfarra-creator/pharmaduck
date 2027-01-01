import React, { createContext, startTransition, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { UNSAFE_LocationContext as LocationContext, useNavigate } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import QuackDuck from '@/components/QuackDuck.jsx';
import { onQuack } from '@/lib/backClose';
import { isLowPower } from '@/lib/power';
import { flyIcon, landed, loadQuack, noIcon, useQuackPage } from '@/lib/quackFly';
import { doorNow, duckOpen } from '@/lib/duck';
import { useAccount } from '@/lib/account';

/* Opening Quack from his icon (owner, 2026-12-24): the duck in the icon is the one that jumps to his place on the screen, and a
   circle grows out of the icon and uncovers it. Only transform and opacity move, by the Web Animations API.
   The stage is one layer over the app: the green circle, the circle of his ground, his page, the duck. Once he has landed the
   circles and the duck go, and the same page stays in the normal flow (it is never mounted twice).
   The address changes at the press, so back and history are the browser's own; the rest of the site is told of it only when the
   motion is over (`held`), so the page under the circle stays where it was and nothing heavy runs meanwhile.
   Phases: off · open · back (left in the middle: the same motion runs backwards) · on · close (his page fades) · home (he flies back). */

const Ctx = createContext(null);
const TOTAL = 1020;      // the beak's last quack; he stands at 820
const SHOW = 430;        // when his page comes up
const FLY = 'cubic-bezier(.35,.1,.4,1)', GROW = 'cubic-bezier(.35,0,.15,1)';
const FAB = '.pd-dk-fab';
const LAND = (el) => el.querySelector('.pd-dkc-hi .pd-qd') || el.querySelector('.pd-dkc-who .pd-qd');   // the big duck, else the header's

// what a new address means for the stage. `seen`: the last address; `q`: Quack's own, which his page keeps while it leaves
function next(s, ctx) {
  const quack = onQuack(ctx.location.pathname), o = { ...s, seen: ctx };
  if (quack) {
    o.q = ctx;
    if (s.phase === 'open' || s.phase === 'on') return o;
    return flyIcon() && s.phase !== 'back' ? { ...o, phase: 'open', held: s.held || s.seen } : { ...o, phase: 'on', held: null };
  }
  if (s.phase === 'on') return isLowPower() ? { ...o, phase: 'off' } : { ...o, y: window.scrollY, ...(noIcon(ctx.location.pathname) ? { phase: 'home' } : { phase: 'close', held: s.q }) };
  // only the way back to the page under the circle is played backwards; a link to another page just opens it
  if (s.phase === 'open') return s.held.location.pathname === ctx.location.pathname ? { ...o, phase: 'back' } : { ...o, phase: 'off', held: null };
  return o;
}

export function QuackHold({ children }) {
  const ctx = useContext(LocationContext);
  const [st, setS] = useState(() => { const q = onQuack(ctx.location.pathname); return { phase: q ? 'on' : 'off', seen: ctx, q: q ? ctx : null, held: null }; });
  let s = st;
  if (s.seen !== ctx) { s = next(s, ctx); setS(s); }
  return <Ctx.Provider value={{ s, setS }}><LocationContext.Provider value={s.held || ctx}>{children}</LocationContext.Provider></Ctx.Provider>;
}

// before the page's code is here: the same places, so he has where to land; and what to do when it does not come
function Wait({ bad }) {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const leave = () => { if ((window.history.state?.idx || 0) > 0) navigate(-1); else navigate('/', { replace: true }); };
  return (
    <div className="pd-dkc" dir={language === 'en' ? 'ltr' : 'rtl'}>
      <div className="pd-dkc-list"><div className="pd-dkc-hi">
        <QuackDuck mood="still" size={168} />
        {/* the browser may keep a failed import, or the file is gone after a new version: a reload mends both */}
        {bad ? <><p role="alert">{t('duck.loadBad')}</p><div className="pd-dkc-acts">
          <button type="button" className="go" onClick={() => window.location.reload()}><RotateCcw size={16} />{t('duck.retry')}</button>
          <button type="button" onClick={leave}>{t('duck.close')}</button>
        </div></> : <><h1>{t('duck.hello')}</h1><div className="pd-dkc-do" aria-hidden="true"><button type="button" disabled /><button type="button" disabled /><button type="button" disabled /><button type="button" disabled /></div></>}
      </div></div>
    </div>
  );
}

// the drawing on the screen, in three layers over each other: the lower beak, the body, the wing
function layers(svg) {
  return ['low', 'body', 'wing'].map((k) => {
    const c = svg.cloneNode(true);
    c.querySelectorAll('.all > *').forEach((n) => { if ((n.classList.contains('low') ? 'low' : n.classList.contains('wing') ? 'wing' : 'body') !== k) n.remove(); });
    c.classList.add('l-' + k);
    return c;
  });
}
const move = (x, y) => `translate(${x}px,${y}px)`;
const mid = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

// his page by its address, when he is not open to this visitor: the home page, and nothing of him on the way (owner, 2027-01-01)
function useDoor(here) {
  const acct = useAccount(), who = (acct && acct.token) || '';
  const [d, setD] = useState(() => { const v = doorNow(); return v ? v.open : null; });
  useEffect(() => { if (here) duckOpen().then(setD).catch(() => setD((v) => (v === null ? false : v))); }, [here, who]);
  return d;
}

export default function QuackStage({ loading }) {
  const navigate = useNavigate();
  const { s, setS } = useContext(Ctx);
  const { phase } = s;
  const { Page, bad } = useQuackPage();
  const here = phase !== 'off', fly = here && phase !== 'on', door = useDoor(here);
  useEffect(() => { if (here && door === false) navigate('/', { replace: true }); }, [here, door, navigate]);
  const el = useRef(null), run = useRef(null);
  const ready = !!(Page || bad);

  useEffect(() => { if (here && door) loadQuack(); }, [here, door]);
  // his page hides the site's footer and rail lane: only once it is alone on the screen
  useLayoutEffect(() => {
    document.body.classList.toggle('pd-dkc-on', phase === 'on');
    return () => document.body.classList.remove('pd-dkc-on');
  }, [phase]);

  useLayoutEffect(() => {
    const E = el.current, R = run.current;
    const stop = () => { const r = run.current; run.current = null; if (!r) return; r.dead = true; r.all.forEach((a) => a.cancel()); if (r.svg) r.svg.style.visibility = ''; if (E) E.style.background = ''; };
    if (phase === 'off' || phase === 'on') { stop(); if (flyIcon()) landed(); return; }
    if (!E) { setS((x) => ({ ...x, phase: x.phase === 'open' ? 'on' : 'off', held: null })); return; }   // closed to this visitor: nothing of him is drawn, so nothing to move
    const $ = (q) => E.querySelector(q);
    const go = (r, node, frames, o) => { const a = (typeof node === 'string' ? $(node) : node).animate(frames, { fill: 'both', ...o }); r.all.push(a); return a; };
    const over = (r, list, f) => Promise.all(list.map((a) => a.finished)).then(() => { if (!r.dead) f(); }, () => {});
    const off = (icon) => { flushSync(() => setS((x) => ({ ...x, phase: 'off', held: null }))); if (icon) icon.focus({ preventScroll: true }); };
    // the icon's place and his own; the circles' centre is the icon, their size reaches the corner farthest from it
    const scene = (r, icon) => {
      const at = LAND(E), b = at.getBoundingClientRect(), i = icon.getBoundingClientRect(), c = mid(i), d = mid(b);
      r.icon = icon; r.svg = icon.querySelector('svg');
      const big = 2 * Math.hypot(Math.max(c.x, window.innerWidth - c.x), Math.max(c.y, window.innerHeight - c.y));
      E.querySelectorAll(':scope > i').forEach((x) => Object.assign(x.style, { width: big + 'px', height: big + 'px', left: c.x - big / 2 + 'px', top: c.y - big / 2 + 'px' }));
      const s0 = r.svg.getBoundingClientRect().width / b.width;
      r.svg.style.visibility = 'hidden';
      return { X: c.x - d.x, Y: c.y - d.y, S: s0 };
    };
    const bird = () => {
      const sc = $('.sc');
      E.style.setProperty('--bar', sc.offsetWidth - sc.clientWidth + 'px');   // his header is as wide as the page beside the scrollbar
      const at = LAND(E), b = at.getBoundingClientRect();
      Object.assign($('.duck').style, { left: b.left + 'px', top: b.top + 'px' });
      $('.flip').replaceChildren(...layers(at));
      return b;
    };
    // he looks to the left: flying to the right he turns, and turns back before he lands (ms: leaves, lands)
    const turn = (r, right, a, z, end) => { if (right) go(r, '.flip', [[0, 1], [a, 1], [a + 80, -1], [z - 100, -1], [z - 20, 1], [z, 1]].map(([t, v]) => ({ offset: t / z, transform: `scaleX(${v})` })), { duration: z, endDelay: end - z }); };

    if (phase === 'open') {
      stop();
      const r = run.current = { all: [] };
      const up = Math.min(24, bird().top);   // over the header's place there is no room for all of it
      const { X, Y, S } = scene(r, flyIcon());
      // every part ends at TOTAL, so the whole flight can be played backwards together
      const f = (q, frames, o) => go(r, q, frames, { ...o, endDelay: TOTAL - (o.delay || 0) - o.duration * (o.iterations || 1) });
      f('.ring', [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 460, delay: 90, easing: GROW });
      f('.bg', [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 480, delay: 180, easing: GROW });
      f('.duck', [{ transform: move(X, 0) }, { transform: move(0, 0) }], { duration: 500, delay: 90, easing: FLY });
      f('.dy', [
        { transform: move(0, Y), easing: 'cubic-bezier(.2,.65,.45,1)' },
        { offset: 0.66, transform: move(0, -up), easing: 'cubic-bezier(.55,0,.85,.6)' },
        { transform: move(0, 0) },
      ], { duration: 500, delay: 90 });
      f('.dz', [
        { transform: `${move(0, 0)} scale(${S})`, easing: 'ease-out' },
        { offset: 0.11, transform: `${move(0, 0)} scale(${S * 1.19},${S * 0.78})`, easing: 'ease-in-out' },
        { offset: 0.72, transform: `${move(0, 0)} scale(1)`, easing: 'ease-out' },
        { offset: 0.84, transform: `${move(0, 5)} scale(1.07,.92)`, easing: 'ease-in-out' },
        { transform: `${move(0, 0)} scale(1)` },
      ], { duration: 820 });
      f('.l-wing', [{ transform: 'none' }, { transform: 'rotate(-28deg)' }], { duration: 85, delay: 110, iterations: 6, direction: 'alternate' });
      f('.l-low', [{ transform: 'none' }, { transform: 'rotate(-15deg)' }], { duration: 95, delay: 640, iterations: 4, direction: 'alternate' });
      turn(r, X < 0, 90, 590, TOTAL);
      r.fly = r.all.slice();
      r.born = performance.now();
      // he is there before his page: he goes on flapping until it comes (`up`)
      over(r, r.fly, () => { r.down = true; if (!r.up) r.flap = go(r, '.l-wing', [{ transform: 'none' }, { transform: 'rotate(-28deg)' }], { duration: 85, iterations: Infinity, direction: 'alternate' }); });
      return;
    }

    if (phase === 'back') {
      if (!R) return;
      if (R.flap) R.flap.cancel();
      if (R.up) { const o = getComputedStyle($('.in')).opacity; go(R, '.in', [{ opacity: o }, { opacity: 0 }], { duration: 120 }); }
      R.dead = true;   // what waited for the landing is off
      const r = run.current = { ...R, dead: false };
      r.fly.forEach((a) => { if (a.currentTime > 0) { a.updatePlaybackRate(-2); a.play(); } });
      Promise.all(r.fly.map((a) => (a.currentTime > 0 ? a.finished : 0))).then(() => { if (!r.dead) off(r.icon); }, () => {});
      return;
    }

    // leaving: the stage covers the screen again, with his page as it was
    const cover = () => { stop(); $('.in').style.opacity = 1; $('.sc').scrollTop = s.y; bird(); E.style.background = 'var(--dkc-bg)'; return (run.current = { all: [] }); };
    if (phase === 'close') {
      const r = cover();
      over(r, [go(r, '.in', [{ opacity: 1 }, { opacity: 0 }], { duration: 120 })], () => startTransition(() => setS((x) => (x.phase === 'close' ? { ...x, phase: 'home', held: null } : x))));
      return;
    }

    // home: the page he goes back to is there, under the stage
    const r = R || cover(), icon = document.querySelector(FAB);
    if (!icon) { over(r, [go(r, E, [{ opacity: 1 }, { opacity: 0 }], { duration: 150 })], () => off()); return; }
    const { X, Y, S } = scene(r, icon);
    E.style.background = '';
    const f = (q, frames, o) => go(r, q, frames, o);
    over(r, [
      f('.bg', [{ transform: 'none' }, { transform: 'scale(0)' }], { duration: 340, easing: GROW }),
      f('.ring', [{ transform: 'none' }, { transform: 'scale(0)' }], { duration: 340, delay: 50, easing: GROW }),
      f('.duck', [{ transform: move(0, 0) }, { transform: move(X, 0) }], { duration: 340, delay: 20, easing: FLY }),
      f('.dy', [{ transform: move(0, 0) }, { transform: move(0, Y) }], { duration: 340, delay: 20, easing: 'cubic-bezier(.45,0,.55,1)' }),
      f('.dz', [
        { transform: 'scale(1)', easing: 'ease-in-out' },
        { offset: 0.87, transform: `scale(${S})`, easing: 'ease-out' },
        { offset: 0.94, transform: `scale(${S * 1.14},${S * 0.84})`, easing: 'ease-in-out' },
        { transform: `scale(${S})` },
      ], { duration: 410 }),
    ], () => off(icon));
    turn(r, X > 0, 20, 360, 410);
  }, [phase]);  // eslint-disable-line react-hooks/exhaustive-deps

  // his page comes up at SHOW, or when its code is here if that is later
  useLayoutEffect(() => {
    const r = run.current, E = el.current;
    if (phase !== 'open' || !ready || !r || r.up) return;
    r.up = true;
    const box = E.querySelector('.in'), delay = Math.max(0, SHOW - (performance.now() - r.born)), o = { fill: 'both', delay };
    r.shown = r.born + SHOW;
    const came = [
      box.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, duration: 200 }),
      box.animate([{ transform: move(0, 22) }, { transform: move(0, 0) }], { ...o, duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' }),
    ];
    r.all.push(...came);
    Promise.all([...came, ...r.fly].map((a) => a.finished)).then(async () => {
      if (r.dead) return;
      if (r.flap) r.flap.cancel();
      // the page may have put him a little off the place he landed on while it was loading
      const at = LAND(E), duck = E.querySelector('.duck');
      if (at) {
        const a = mid(at.getBoundingClientRect()), b = mid(duck.getBoundingClientRect()), x = a.x - b.x, y = a.y - b.y;
        if (Math.hypot(x, y) > 1) { const g = duck.animate([{ transform: move(0, 0) }, { transform: move(x, y) }], { duration: 160, easing: 'ease-in-out', fill: 'both' }); r.all.push(g); await g.finished; }
      }
      if (r.dead) return;
      const y = E.querySelector('.sc').scrollTop;
      flushSync(() => setS((v) => (v.phase === 'open' ? { ...v, phase: 'on', held: null } : v)));
      window.scrollTo({ top: y, behavior: 'instant' });
    }).catch(() => {});
  }, [phase, ready]);  // eslint-disable-line react-hooks/exhaustive-deps

  // the page under the circle is not pressed through the layer, and the icon not twice
  useEffect(() => {
    if (phase !== 'open' && phase !== 'back') return undefined;
    const no = (e) => {
      const r = run.current, his = el.current.contains(e.target) || !(document.getElementById('root').contains(e.target) || e.target.closest(FAB));   // his page, or a window of it (a portal)
      if (phase === 'open' && his && r && r.up && performance.now() >= r.shown) return;
      e.preventDefault(); e.stopPropagation();
    };
    window.addEventListener('click', no, true);
    return () => window.removeEventListener('click', no, true);
  }, [phase]);

  if (!here || door === false) return null;
  if (!door && phase === 'on') return loading || null;
  return (
    <main ref={el} className={'flex-1 pd-qs' + (fly ? ' fly' : '')}>
      {fly && <i className="ring" />}
      {fly && <i className="bg" />}
      <div className="in"><div className="sc">
        <LocationContext.Provider value={s.q}>{Page ? <Page /> : bad || fly ? <Wait bad={bad} /> : loading}</LocationContext.Provider>
      </div></div>
      {fly && <div className="duck" aria-hidden="true"><div className="dy"><div className="dz"><div className="flip" /></div></div></div>}
    </main>
  );
}
