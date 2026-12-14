import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Play, RotateCcw, Trophy, Check, X, Store, Timer, Search, FlaskConical, Route, Swords, Pill, Lightbulb, Users, ChevronLeft, Flame, Crown, TrendingUp, Medal } from 'lucide-react';
import { BookLogo } from '@/components/PdUi';
import { TwIcon } from '@/lib/tweaks';
import { engineOf, roundsOf, colorOf, shuffle, SPEED, DUCK, lookOf, addOf, wordOf, picFor, LV_TIME, LV_PTS } from '@/lib/builder/engines';
import { gameScore, gameTop } from '@/lib/devchal';
import ExtGame from '@/components/ExtGame';

/* The six engines of «صانع الألعاب» (lib/builder/engines.js): a game made by a developer, played at /c/<slug> (kind 'game')
   and in the maker's preview. Everything comes from the game's own content; nothing is saved but the best score on this
   device (pd_ge_best), and with «لوحة المتصدرين» the best score on the game's board (/dc/score).
   «الشكل» (2026-12-14): the game draws inside .pd-ge-stage, whose classes carry the theme (th-*), the buttons (b-*), the
   text size (f-*), «بدون حركة» (still) and the background picture; the colour is --ge-c.
   «الإضافات» (2026-12-14): useBoost() gives every engine the same levels, boss round, streak, hints and sounds. */

const ICONS = { Store, Timer, Search, FlaskConical, Route, Swords };
const BEST = 'pd_ge_best';
const bestOf = (slug) => { try { return (JSON.parse(localStorage.getItem(BEST) || '{}') || {})[slug] || 0; } catch { return 0; } };
const keepBest = (slug, n) => { try { const b = JSON.parse(localStorage.getItem(BEST) || '{}') || {}; if (n > (b[slug] || 0)) { b[slug] = n; localStorage.setItem(BEST, JSON.stringify(b)); } } catch { /* blocked */ } };

/* short sounds made on the device (no files), only when the developer turned «أصوات» on */
let AC = null;
const TONES = { ok: [[660, 0.07], [880, 0.11]], bad: [[200, 0.2]], lvl: [[523, 0.09], [659, 0.09], [784, 0.18]], end: [[784, 0.1], [988, 0.1], [1175, 0.24]] };
function tone(kind) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    let t = AC.currentTime;
    for (const [f, d] of TONES[kind] || []) {
      const o = AC.createOscillator(), v = AC.createGain();
      o.type = kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
      v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.1, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(v); v.connect(AC.destination); o.start(t); o.stop(t + d + 0.02); t += d;
    }
  } catch { /* no audio here */ }
}

/* a countdown that calls done() at 0. Changing key starts it again from secs; run=false pauses it where it is. */
function useClock(secs, key, done, run = true) {
  const [left, setLeft] = useState(secs);
  const rem = useRef(secs);
  const cb = useRef(done); cb.current = done;
  useEffect(() => { rem.current = secs; setLeft(secs); }, [secs, key]);
  useEffect(() => {
    if (!run || !secs) return undefined;
    const t0 = Date.now(), from = rem.current, id = setInterval(() => {
      const l = Math.max(0, from - (Date.now() - t0) / 1000);
      rem.current = l; setLeft(l);
      if (l <= 0) { clearInterval(id); cb.current(); }
    }, 100);
    return () => clearInterval(id);
  }, [secs, key, run]);
  return left;
}

/* the add-ons every engine shares. n = how many rounds the game has (round i of n) */
function useBoost(g, n) {
  const a = addOf(g), L = lookOf(g);
  const [streak, setStreak] = useState(0), [hints, setHints] = useState(a.hint);
  const sRef = useRef(0);
  const lvl = (i) => (a.levels ? Math.min(2, Math.floor((i * 3) / Math.max(1, n))) : 0);
  const boss = (i) => a.boss && n >= 3 && i === n - 1;
  const fac = (i) => LV_TIME[lvl(i)] * (boss(i) ? 0.5 : 1);
  const time = (i) => Math.max(3, Math.round(g.set.time * fac(i)));
  const mulOf = (k) => (a.streak ? (k >= 5 ? 2 : k >= 3 ? 1.5 : 1) : 1);
  // the points of a right answer on round i: base × level × boss × streak (the answer that grows it), half after a hint
  const gain = (i, base, half, noStreak) => Math.round(base * LV_PTS[lvl(i)] * (boss(i) ? 3 : 1) * (noStreak ? 1 : mulOf(sRef.current + 1)) * (half ? 0.5 : 1));
  const hit = (ok) => { sRef.current = ok ? sRef.current + 1 : 0; setStreak(sRef.current); if (L.sound) tone(ok ? 'ok' : 'bad'); };
  const ding = () => { if (L.sound) tone('ok'); };
  const takeHint = () => { if (hints <= 0) return false; setHints(hints - 1); return true; };
  // the stars count against a bigger total when levels and streaks add points
  const ofMul = (a.levels ? 1.5 : 1) * (a.streak ? 1.3 : 1) * (a.boss ? 1.15 : 1);
  return { a, L, g, n, lvl, boss, fac, time, gain, hit, ding, streak, mul: mulOf(streak), hints, takeHint, ofMul };
}

const Bar = ({ left, of }) => <div className="pd-ge-bar"><i style={{ width: `${of ? (left / of) * 100 : 0}%` }} /></div>;
const Hud = ({ B, i, score, lives, maxLives, extra }) => (
  <div className="pd-ge-hud">
    {score != null && <b><Trophy size={15} /> {score}</b>}
    {maxLives > 0 && <span className="pd-ge-lives" aria-label={`${lives} محاولات`}>{Array.from({ length: maxLives }, (_, k) => <Heart key={k} size={15} className={k < lives ? 'on' : ''} />)}</span>}
    {B && B.a.streak && B.streak >= 3 && <span className="pd-ge-chip fire"><Flame size={13} /> ×{B.mul}</span>}
    {B && i != null && (B.boss(i) ? <span className="pd-ge-chip boss"><Crown size={13} /> الزعيم</span>
      : B.a.levels ? <span className="pd-ge-chip"><TrendingUp size={13} /> مستوى {B.lvl(i) + 1}</span> : null)}
    {extra}
  </div>
);
/* «المستوى 2» / «جولة الزعيم» over the game for a moment when they start */
function Splash({ B, i }) {
  const tag = B.boss(i) ? 'boss' : B.a.levels ? `l${B.lvl(i)}` : '';
  const [show, setShow] = useState(null);
  const prev = useRef(tag);
  useEffect(() => {
    if (!tag || tag === prev.current) { prev.current = tag; return undefined; }
    prev.current = tag; setShow(tag);
    if (B.L.sound) tone('lvl');
    const id = setTimeout(() => setShow(null), 1500);
    return () => clearTimeout(id);
  }, [tag]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!show) return null;
  return (
    <div className={`pd-ge-splash ${show === 'boss' ? 'boss' : ''}`} aria-live="polite">
      {show === 'boss' ? <><Crown size={28} /><b>جولة الزعيم</b><small>نص الوقت، والنقاط ×3</small></>
        : <><TrendingUp size={28} /><b>المستوى {+show.slice(1) + 1}</b><small>وقت أقل ونقاط أكثر</small></>}
    </div>
  );
}
const Pic = ({ u, cls = '' }) => (u ? <img className={`pd-ge-pic ${cls}`} src={u} alt="" loading="lazy" /> : null);
const Why = ({ B, ok, text, right, pic, onNext }) => (
  <div className={`pd-ge-why ${ok ? 'ok' : 'bad'}`}>
    {B.L.hero && <img className="pd-ge-hero sm" src={B.L.hero} alt="" />}
    <b>{ok ? <><Check size={16} /> {wordOf(B.g, 'right')}</> : <><X size={16} /> {wordOf(B.g, 'wrong')}</>}</b>
    {right && !ok && <p>الصح: <span dir="auto">{right}</span></p>}
    <Pic u={pic} />
    {B.a.why && text && <p><Lightbulb size={14} /> <span dir="auto">{text}</span></p>}
    <button type="button" className="pd-ge-go" onClick={onNext}>{wordOf(B.g, 'next')} <ChevronLeft size={16} /></button>
  </div>
);
const HintBtn = ({ B, used, onUse, off }) => (B.a.hint > 0 && !used && !off
  ? <button type="button" className="pd-ge-ghost pd-ge-hint" disabled={B.hints <= 0} onClick={() => { if (B.takeHint()) onUse(); }}><Lightbulb size={15} /> تلميح ({B.hints})</button>
  : null);
// the wrong options a hint takes away: up to `n`, always leaving one wrong option
const cutOf = (opts, right, n) => shuffle(opts.filter((o) => o !== right)).slice(0, Math.max(0, Math.min(n, opts.length - 2)));

/* 1. كاونتر الصيدلية */
function Counter({ g, B, rounds, end }) {
  const s = g.set, acts = g.acts || engineOf('counter').acts;
  const [q] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [fb, setFb] = useState(null), [hid, setHid] = useState(-1);
  const T = B.time(i), r = q[i];
  const pick = (k, left) => {
    if (fb) return;
    const ok = k === r.a;
    if (ok) setScore((x) => x + B.gain(i, s.pts + Math.round((left / T) * s.pts * 0.5), hid >= 0)); else setLives((x) => x - 1);
    B.hit(ok); setFb({ ok });
  };
  const left = useClock(T, i, () => pick(-1, 0), !fb);
  const next = () => { if (i + 1 >= q.length || lives <= 0) end(score, { of: q.length * s.pts * 1.5 * B.ofMul }); else { setI(i + 1); setFb(null); setHid(-1); } };
  return (
    <>
      <Splash B={B} i={i} />
      <Hud B={B} i={i} score={score} lives={lives} maxLives={s.lives || 3} extra={<small>{i + 1} / {q.length}</small>} />
      <Bar left={left} of={T} />
      <div className="pd-ge-card pd-ge-patient"><span className="pd-ge-who"><Users size={16} /> {r.who}</span><p>{r.say}</p><Pic u={picFor(g, r.key)} /></div>
      {!fb && <div className="pd-ge-acts">{acts.map((a, k) => (k === hid ? <span key={k} className="pd-ge-act gone" aria-hidden="true" />
        : <button key={k} type="button" className={`pd-ge-act a${k}`} onClick={() => pick(k, left)}>{a}</button>))}</div>}
      {!fb && <HintBtn B={B} used={hid >= 0} onUse={() => setHid(shuffle(acts.map((_, k) => k).filter((k) => k !== r.a))[0])} />}
      {fb && <Why B={B} ok={fb.ok} text={r.why} right={acts[r.a]} onNext={next} />}
    </>
  );
}

/* 2. ضد الوقت: one item falls at a time; tap its bin before it lands. Levels and the boss follow the clock (10 parts). */
function Sort({ g, B, rounds, end }) {
  const s = g.set, bins = engineOf('sort').binsOf(g);
  const [deck, setDeck] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [dur, setDur] = useState(4.6 * (SPEED[s.level] || 1));
  const [flash, setFlash] = useState(null), [fb, setFb] = useState(null), [drops, setDrops] = useState(0);
  const done = useRef(false), scoreRef = useRef(0); scoreRef.current = score;
  const finish = () => { if (!done.current) { done.current = true; end(scoreRef.current, { of: Math.max(1, s.time / 3) * s.pts * B.ofMul }); } };
  const left = useClock(s.time, 0, finish, !fb);
  const vi = Math.min(9, Math.floor(((s.time - left) / s.time) * 10));
  const it = deck[i];
  const fall = useMemo(() => Math.max(1.2, dur * B.fac(vi)), [drops]); // eslint-disable-line react-hooks/exhaustive-deps
  const step = (ok) => {
    if (done.current || fb) return;
    if (ok) { setScore((x) => x + B.gain(vi, s.pts)); setDur((d) => Math.max(1.6, d * 0.96)); } else { setLives(lives - 1); if (lives - 1 <= 0) setTimeout(finish, 400); }
    B.hit(ok);
    setFlash(ok ? 'ok' : 'bad'); setTimeout(() => setFlash(null), 350);
    if (!ok && B.a.why && it.why && lives - 1 > 0) setFb({ it });
    if (i + 1 >= deck.length) { setDeck(shuffle(rounds)); setI(0); } else setI(i + 1);
    setDrops((x) => x + 1);
  };
  const pic = picFor(g, it.key);
  return (
    <>
      <Splash B={B} i={vi} />
      <Hud B={B} i={vi} score={score} lives={lives} maxLives={s.lives || 3} extra={<small><Timer size={14} /> {Math.ceil(left)}</small>} />
      <div className={`pd-ge-sky ${flash || ''}`}>
        {!fb && <div key={drops} className="pd-ge-drop" style={{ animationDuration: `${fall}s` }} onAnimationEnd={() => step(false)}>
          {pic ? <img className="pd-ge-dpic" src={pic} alt="" /> : <Pill size={16} />} <span dir="auto">{it.t}</span></div>}
      </div>
      {fb ? <Why B={B} ok={false} text={fb.it.why} right={`${fb.it.t} ← ${bins[fb.it.b]}`} pic={picFor(g, fb.it.key)} onNext={() => setFb(null)} />
        : <div className="pd-ge-bins" style={{ gridTemplateColumns: `repeat(${bins.length}, 1fr)` }}>{bins.map((b, k) => <button key={k} type="button" onClick={() => step(k === it.b)}>{b}</button>)}</div>}
    </>
  );
}

/* 3. المحقق: clues open one by one; an early guess is worth more. Its picture shows after the answer (it would give it away). */
function Detective({ g, B, rounds, end }) {
  const s = g.set;
  const [q] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [n, setN] = useState(1), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [fb, setFb] = useState(null), [tick, setTick] = useState(0), [cut, setCut] = useState(null);
  const r = q[i], T = B.time(i);
  const opts = useMemo(() => {
    const others = shuffle(q.filter((x) => x !== r).map((x) => x.a));
    const wrong = [...r.o, ...others].filter((x, k, a) => x !== r.a && a.indexOf(x) === k).slice(0, 3);
    return shuffle([r.a, ...wrong]);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const more = () => { if (n < r.clues.length) { setN(n + 1); setTick(tick + 1); } };
  const left = useClock(T, `${i}-${tick}`, () => { if (n < r.clues.length) more(); else if (!fb) { setLives((x) => x - 1); B.hit(false); setFb({ ok: false }); } }, !fb);
  const pick = (o) => {
    if (fb) return;
    if (o === r.a) { setScore((x) => x + B.gain(i, s.pts * (r.clues.length - n + 1), !!cut)); B.hit(true); setFb({ ok: true }); return; }
    setLives((x) => x - 1); B.hit(false);
    if (n < r.clues.length && lives - 1 > 0) more(); else setFb({ ok: false });
  };
  const next = () => { if (i + 1 >= q.length || lives <= 0) end(score, { of: q.reduce((a, x) => a + x.clues.length * s.pts, 0) * B.ofMul }); else { setI(i + 1); setN(1); setFb(null); setTick(0); setCut(null); } };
  return (
    <>
      <Splash B={B} i={i} />
      <Hud B={B} i={i} score={score} lives={lives} maxLives={s.lives || 3} extra={<small>حالة {i + 1} / {q.length}</small>} />
      {!fb && <Bar left={left} of={T} />}
      <ol className="pd-ge-clues">{r.clues.slice(0, fb ? r.clues.length : n).map((c, k) => <li key={k} className={k === n - 1 && !fb ? 'new' : ''}><Search size={14} /> <span dir="auto">{c}</span></li>)}</ol>
      {!fb && <><div className="pd-ge-opts">{opts.filter((o) => !(cut || []).includes(o)).map((o) => <button key={o} type="button" dir="auto" onClick={() => pick(o)}>{o}</button>)}</div>
        <div className="pd-ge-row">
          {n < r.clues.length && <button type="button" className="pd-ge-ghost" onClick={more}>قرينة كمان (نقاط أقل)</button>}
          <HintBtn B={B} used={!!cut} onUse={() => setCut(cutOf(opts, r.a, 2))} />
        </div></>}
      {fb && <Why B={B} ok={fb.ok} right={r.a} text={r.why} pic={picFor(g, r.key)} onNext={next} />}
    </>
  );
}

/* 4. مختبر التحضير: tap the steps in order, the extra ones are traps. A hint lights the next step. */
function Lab({ g, B, rounds, end }) {
  const s = g.set;
  const [q] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [got, setGot] = useState(0), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [shake, setShake] = useState(null), [fb, setFb] = useState(null);
  const [help, setHelp] = useState(-1), [slip, setSlip] = useState(false), [used, setUsed] = useState(false);
  const r = q[i], T = B.time(i);
  const pool = useMemo(() => shuffle([...r.steps.map((t, k) => ({ t, k })), ...r.extra.map((t) => ({ t, k: -1 }))]), [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = useClock(T, i, () => { if (!fb) { B.hit(false); setFb({ ok: false }); } }, !fb);
  const tap = (c) => {
    if (fb) return;
    if (c.k === got) {
      setScore((x) => x + B.gain(i, s.pts, used, true));
      if (got + 1 >= r.steps.length) {
        setScore((x) => x + (slip ? 0 : B.gain(i, Math.round((left / T) * s.pts * 2), used)));
        B.hit(!slip); setFb({ ok: true });
      } else B.ding();
      setGot(got + 1); setHelp(-1);
      return;
    }
    setShake(c.t); setTimeout(() => setShake(null), 400);
    setLives(lives - 1); setSlip(true); B.hit(false);
    if (lives - 1 <= 0) setFb({ ok: false });
  };
  const next = () => { if (i + 1 >= q.length || lives <= 0) end(score, { of: q.reduce((a, x) => a + x.steps.length * s.pts + s.pts * 2, 0) * B.ofMul }); else { setI(i + 1); setGot(0); setFb(null); setHelp(-1); setSlip(false); setUsed(false); } };
  return (
    <>
      <Splash B={B} i={i} />
      <Hud B={B} i={i} score={score} lives={lives} maxLives={s.lives || 3} extra={<small>{i + 1} / {q.length}</small>} />
      {!fb && <Bar left={left} of={T} />}
      <h3 className="pd-ge-task"><FlaskConical size={18} /> {r.t}</h3>
      <Pic u={picFor(g, r.key)} />
      <ol className="pd-ge-done">{r.steps.slice(0, fb ? r.steps.length : got).map((t, k) => <li key={k}><Check size={14} /> <span dir="auto">{t}</span></li>)}</ol>
      {!fb && <div className="pd-ge-pool">{pool.filter((c) => c.k === -1 || c.k >= got).map((c) => <button key={c.t} type="button" dir="auto" className={`${shake === c.t ? 'shake' : ''} ${help === c.k ? 'hint' : ''}`} onClick={() => tap(c)}>{c.t}</button>)}</div>}
      {!fb && <HintBtn B={B} used={help === got} onUse={() => { setHelp(got); setUsed(true); }} />}
      {fb && <Why B={B} ok={fb.ok} text={r.why} onNext={next} />}
    </>
  );
}

/* 5. رحلة الدواء: the pill walks the stations; answer at each one. Levels and the boss count by journey. */
function Journey({ g, B, rounds, end }) {
  const s = g.set;
  const [q] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [st, setSt] = useState(0), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [fb, setFb] = useState(null), [cut, setCut] = useState(null);
  const j = q[i], stop = j.stops[st], T = B.time(i);
  const opts = useMemo(() => shuffle([stop.a, ...stop.o.slice(0, 3)]), [i, st]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (o, l) => { if (fb) return; const ok = o === stop.a; if (ok) setScore((x) => x + B.gain(i, s.pts + Math.round((l / T) * s.pts * 0.5), !!cut)); else setLives((x) => x - 1); B.hit(ok); setFb({ ok }); };
  const left = useClock(T, `${i}-${st}`, () => pick(null, 0), !fb);
  const of = q.reduce((a, x) => a + x.stops.length, 0) * s.pts * 1.5 * B.ofMul;
  const next = () => {
    setCut(null);
    if (lives <= 0) { end(score, { of }); return; }
    if (st + 1 < j.stops.length) { setSt(st + 1); setFb(null); return; }
    if (i + 1 >= q.length) end(score, { of }); else { setI(i + 1); setSt(0); setFb(null); }
  };
  return (
    <>
      <Splash B={B} i={i} />
      <Hud B={B} i={i} score={score} lives={lives} maxLives={s.lives || 3} extra={<small dir="auto">{j.drug}</small>} />
      <div className="pd-ge-path">{j.stops.map((x, k) => <span key={k} className={k < st ? 'past' : k === st ? 'now' : ''}>{k === st && <Pill size={16} className="pd-ge-pill" />}<i />{x.at}</span>)}</div>
      {!fb && <Bar left={left} of={T} />}
      <div className="pd-ge-card"><Pic u={picFor(g, j.key)} cls="side" /><b>{stop.at}</b><p>{stop.q}</p></div>
      {!fb && <div className="pd-ge-opts">{opts.filter((o) => !(cut || []).includes(o)).map((o) => <button key={o} type="button" dir="auto" onClick={() => pick(o, left)}>{o}</button>)}</div>}
      {!fb && <HintBtn B={B} used={!!cut} onUse={() => setCut(cutOf(opts, stop.a, 2))} />}
      {fb && <Why B={B} ok={fb.ok} right={stop.a} text={stop.why} onNext={next} />}
    </>
  );
}

/* 6. مواجهة: against the duck (or the developer's character; speed and accuracy by level) or two players on one device */
function Duel({ g, B, rounds, end, q }) {
  const s = g.set, two = s.mode === 'two', [dt, acc] = DUCK[s.level] || DUCK.mid;
  const hero = B.L.heroName || '', foe = hero || 'البطة';
  const [i, setI] = useState(0), [pts, setPts] = useState([0, 0]), [lock, setLock] = useState([false, false]), [win, setWin] = useState(null), [cut, setCut] = useState(null);
  const r = q[i] || rounds[0];
  const opts = useMemo(() => shuffle([r.a, ...r.o]), [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const lockRef = useRef(lock); lockRef.current = lock;
  const winRef = useRef(win); winRef.current = win;
  const settle = (w) => {
    if (winRef.current !== null) return;
    winRef.current = w; setWin(w);
    if (w === 0 || w === 1) setPts((p) => p.map((x, k) => (k === w ? x + B.gain(i, s.pts, k === 0 && !!cut, true) : x)));
    if (B.L.sound) tone(w === 0 || (two && w === 1) ? 'ok' : 'bad');
  };
  const answer = (who, o) => {
    if (winRef.current !== null || lockRef.current[who]) return;
    if (o === r.a) { settle(who); return; }
    const L = lockRef.current.map((x, k) => (k === who ? true : x));
    lockRef.current = L; setLock(L);
    if (L[0] && L[1]) settle(-1);
  };
  // the duck answers after its time (shorter in later levels and the boss), right as often as its level says
  useEffect(() => {
    if (two || win !== null) return undefined;
    const id = setTimeout(() => {
      if (winRef.current !== null) return;
      if (Math.random() < acc) { settle(1); return; }
      const L = [lockRef.current[0], true];
      lockRef.current = L; setLock(L);
      if (L[0]) settle(-1);
    }, dt * B.fac(i) * (0.7 + Math.random() * 0.6) * 1000);
    return () => clearTimeout(id);
  }, [i, win]); // eslint-disable-line react-hooks/exhaustive-deps
  const T = B.time(i);
  const left = useClock(T, i, () => settle(-1), win === null);
  const next = () => { if (i + 1 >= q.length) end(pts[0], { duel: pts, two, foe }); else { setI(i + 1); setLock([false, false]); setWin(null); setCut(null); } };
  const names = two ? [wordOf(g, 'p1'), wordOf(g, 'p2')] : ['إنت', foe];
  const foeSays = win === 1 ? (hero ? `${hero} سبقك!` : 'البطة جاوبت أول!') : lock[1] ? (hero ? `${hero} غلط` : 'البطة غلطت') : (hero ? `${hero} عم يفكّر…` : 'البطة بتفكّر…');
  const side = (who) => (
    <div className={`pd-ge-side ${lock[who] ? 'locked' : ''} ${win === who ? 'won' : ''}`}>
      <b>{who === 1 && !two ? (B.L.hero ? <img className="pd-ge-hero xs" src={B.L.hero} alt="" /> : <BookLogo size={16} />) : <Users size={15} />} {names[who]}: {pts[who]}</b>
      {(two || who === 0) && <div className="pd-ge-opts">{opts.filter((o) => who !== 0 || !(cut || []).includes(o)).map((o) => <button key={o} type="button" dir="auto" disabled={win !== null || lock[who]} className={win !== null && o === r.a ? 'right' : ''} onClick={() => answer(who, o)}>{o}</button>)}</div>}
      {!two && who === 1 && <p className="pd-ge-dim">{foeSays}</p>}
    </div>
  );
  return (
    <>
      <Splash B={B} i={i} />
      <Hud B={B} i={i} extra={<small>سؤال {i + 1} / {q.length}</small>} />
      <Bar left={left} of={T} />
      <div className="pd-ge-card pd-ge-q"><Pic u={picFor(g, r.key)} /><p dir="auto">{r.q}</p></div>
      {win === null && !two && <HintBtn B={B} used={!!cut} off={lock[0]} onUse={() => setCut(cutOf(opts, r.a, 2))} />}
      <div className={`pd-ge-duel ${two ? 'two' : ''}`}>{side(0)}{side(1)}</div>
      {win !== null && (
        <div className="pd-ge-why ok">
          <b>{win === -1 ? 'ولا حدا جابها' : `${names[win]} ${win === 1 && !two ? (hero ? 'سبقك' : 'سبقتك') : 'جابها'}`}</b>
          <p dir="auto">الصح: {r.a}</p>
          {B.a.why && r.why && <p><Lightbulb size={14} /> <span dir="auto">{r.why}</span></p>}
          <button type="button" className="pd-ge-go" onClick={next}>{wordOf(g, 'next')} <ChevronLeft size={16} /></button>
        </div>
      )}
    </>
  );
}

const PLAY = { counter: Counter, sort: Sort, detective: Detective, lab: Lab, journey: Journey, duel: Duel };

/* one play of the game: its own add-on state (streak, hints), so «كمان مرة» starts clean */
function Round({ game, rounds, end }) {
  const e = engineOf(game.engine), P = PLAY[e.id];
  const [q] = useState(() => (e.id === 'duel' ? shuffle(rounds).slice(0, Math.max(3, game.set.rounds || 10)) : null));
  const n = e.id === 'sort' ? 10 : q ? q.length : rounds.length;
  const B = useBoost(game, n);
  return <P g={game} B={B} rounds={rounds} end={end} q={q} />;
}

/* «لوحة المتصدرين»: sends this play's score (the server keeps the best one), then shows the top 10 */
function Board({ slug, score }) {
  const [j, setJ] = useState(null);
  useEffect(() => {
    let on = true;
    (score > 0 ? gameScore(slug, score).catch(() => null) : Promise.resolve())
      .then(() => gameTop(slug)).then((x) => { if (on) setJ(x); }).catch(() => { if (on) setJ({ rows: [], err: true }); });
    return () => { on = false; };
  }, [slug, score]);
  if (!j) return <p className="pd-ge-dim">لحظة، عم نجيب المتصدرين…</p>;
  if (j.err) return <p className="pd-ge-dim">ما قدرنا نجيب لوحة المتصدرين هلّق.</p>;
  return (
    <div className="pd-ge-board">
      <b><Medal size={16} /> المتصدرين</b>
      {!j.rows.length ? <p className="pd-ge-dim">لسا ما حدا لعب. كون الأول!</p> : (
        <ol>{j.rows.map((x, k) => <li key={k} className={x.me ? 'me' : ''}><span className="n">{k + 1}</span><span className="who" dir="auto">{x.name}</span><b>{x.score}</b></li>)}</ol>
      )}
      {j.me && j.me.rank > j.rows.length && <p className="pd-ge-dim">ترتيبك {j.me.rank} بـ {j.me.score} نقطة</p>}
    </div>
  );
}

// «لعبة من برّا الموقع» (2026-12-14) plays in its own sandboxed frame (components/ExtGame.jsx)
export default function GameEngine({ game, preview }) {
  return game && game.engine === 'html' ? <ExtGame game={game} preview={preview} /> : <NativeGame game={game} preview={preview} />;
}

function NativeGame({ game, preview }) {
  const e = engineOf(game.engine), Ic = ICONS[e.icon] || Swords;
  const rounds = useMemo(() => roundsOf(game), [game]);
  const L = lookOf(game), add = addOf(game);
  const [st, setSt] = useState('intro');   // intro | play | end
  const [res, setRes] = useState(null);
  const [n, setN] = useState(0);
  const best = preview ? 0 : bestOf(game.slug);
  const end = (score, d) => { if (!preview && !(d && d.two)) keepBest(game.slug, score); if (L.sound) tone('end'); setRes({ score, ...d }); setSt('end'); };
  const stars = res && res.of ? (res.score >= res.of * 0.7 ? 3 : res.score >= res.of * 0.4 ? 2 : res.score > 0 ? 1 : 0) : 0;
  const cls = ['pd-ge-stage', `th-${L.theme}`, `b-${L.btn}`, `f-${L.font}`, L.still ? 'still' : '', L.bg ? 'has-bg' : '', L.theme !== 'site' || L.bg ? 'framed' : ''].filter(Boolean).join(' ');
  const style = { '--ge-c': L.hex || colorOf(game), ...(L.bg ? { '--ge-bgi': `url("${L.bg}")`, '--ge-dim': `${L.dim}%` } : {}) };
  const badge = (icon) => (L.hero ? <img className="pd-ge-hero" src={L.hero} alt={L.heroName || ''} /> : <span className="pd-ge-badge">{icon}</span>);
  const intro = wordOf(game, 'intro');
  const duelEnd = (r) => (r.duel[0] === r.duel[1] ? 'تعادل!' : r.two ? `فاز ${r.duel[0] > r.duel[1] ? wordOf(game, 'p1') : wordOf(game, 'p2')}`
    : r.duel[0] > r.duel[1] ? `غلبت ${r.foe}!` : L.heroName ? `${r.foe} غلبك هالمرة` : 'البطة غلبتك هالمرة');
  return (
    <div className="pd-ge" dir="rtl">
      <div className={cls} style={style}>
        {st === 'intro' && (
          <div className="pd-ge-intro">
            {badge(<TwIcon e={game.icon} size={34} />)}
            {L.heroName && <small className="pd-ge-dim">{L.heroName}</small>}
            <h1>{game.title || e.name}</h1>
            {game.sub && <p>{game.sub}</p>}
            {intro && <p className="pd-ge-say" dir="auto">{intro}</p>}
            <small className="pd-ge-dim"><Ic size={14} /> {e.name} · {e.sub}</small>
            {!rounds.length ? <p className="pd-ge-dim">لسا ما في محتوى كفاية للعب.</p>
              : <button type="button" className="pd-ge-go big" onClick={() => { setN(n + 1); setSt('play'); }}><Play size={18} /> {wordOf(game, 'play')}</button>}
            {best > 0 && <small className="pd-ge-dim"><Trophy size={13} /> أحسن نتيجة: {best}</small>}
          </div>
        )}
        {st === 'play' && rounds.length > 0 && <div className="pd-ge-play" key={n}><Round game={game} rounds={rounds} end={end} /></div>}
        {st === 'end' && res && (
          <div className="pd-ge-intro">
            {badge(<Trophy size={34} />)}
            <h1>{res.duel ? duelEnd(res) : `${res.score} نقطة`}</h1>
            {res.duel ? <p>{res.duel[0]} : {res.duel[1]}</p> : <>
              <p className="pd-ge-stars">{[0, 1, 2].map((k) => <span key={k} className={k < stars ? 'on' : ''}>★</span>)}</p>
              <p className="pd-ge-say" dir="auto">{wordOf(game, stars >= 3 ? 'win' : stars > 0 ? 'mid' : 'lose')}</p>
            </>}
            {!preview && !res.duel && best > 0 && res.score > best && <small className="pd-ge-dim">رقم جديد!</small>}
            <button type="button" className="pd-ge-go big" onClick={() => { setN(n + 1); setSt('play'); }}><RotateCcw size={17} /> {wordOf(game, 'again')}</button>
            {add.board && !res.two && (preview ? <p className="pd-ge-dim"><Medal size={13} /> لوحة المتصدرين بتبين هون لما اللعبة تنتشر.</p> : game.slug && <Board slug={game.slug} score={res.score} />)}
            {!preview && <Link to="/games" className="pd-ge-ghost">ارجع للألعاب</Link>}
          </div>
        )}
      </div>
    </div>
  );
}
