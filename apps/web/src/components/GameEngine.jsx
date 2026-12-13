import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Play, RotateCcw, Trophy, Check, X, Store, Timer, Search, FlaskConical, Route, Swords, Pill, Lightbulb, Users, ChevronLeft } from 'lucide-react';
import { BookLogo } from '@/components/PdUi';
import { TwIcon } from '@/lib/tweaks';
import { engineOf, roundsOf, colorOf, shuffle, SPEED, DUCK } from '@/lib/builder/engines';

/* The six engines of «صانع الألعاب» (lib/builder/engines.js): a game made by a developer, played at /c/<slug> (kind 'game')
   and in the maker's preview. Everything comes from the game's own content; nothing is saved but the best score on this
   device (pd_ge_best). Styles: .pd-ge-* in index.css, the game's colour in --ge-c. */

const ICONS = { Store, Timer, Search, FlaskConical, Route, Swords };
const BEST = 'pd_ge_best';
const bestOf = (slug) => { try { return (JSON.parse(localStorage.getItem(BEST) || '{}') || {})[slug] || 0; } catch { return 0; } };
const keepBest = (slug, n) => { try { const b = JSON.parse(localStorage.getItem(BEST) || '{}') || {}; if (n > (b[slug] || 0)) { b[slug] = n; localStorage.setItem(BEST, JSON.stringify(b)); } } catch { /* blocked */ } };

/* a countdown that calls done() at 0; reset by changing key */
function useClock(secs, key, done, run = true) {
  const [left, setLeft] = useState(secs);
  const cb = useRef(done); cb.current = done;
  useEffect(() => { setLeft(secs); }, [secs, key]);
  useEffect(() => {
    if (!run || !secs) return undefined;
    const t0 = Date.now(), id = setInterval(() => {
      const l = Math.max(0, secs - (Date.now() - t0) / 1000);
      setLeft(l);
      if (l <= 0) { clearInterval(id); cb.current(); }
    }, 100);
    return () => clearInterval(id);
  }, [secs, key, run]);
  return left;
}
const Bar = ({ left, of }) => <div className="pd-ge-bar"><i style={{ width: `${of ? (left / of) * 100 : 0}%` }} /></div>;
const Hud = ({ score, lives, maxLives, extra }) => (
  <div className="pd-ge-hud">
    <b><Trophy size={15} /> {score}</b>
    {maxLives > 0 && <span className="pd-ge-lives" aria-label={`${lives} محاولات`}>{Array.from({ length: maxLives }, (_, i) => <Heart key={i} size={15} className={i < lives ? 'on' : ''} />)}</span>}
    {extra}
  </div>
);
const Why = ({ ok, text, right, onNext }) => (
  <div className={`pd-ge-why ${ok ? 'ok' : 'bad'}`}>
    <b>{ok ? <><Check size={16} /> صح</> : <><X size={16} /> غلط</>}</b>
    {right && !ok && <p>الصح: {right}</p>}
    {text && <p><Lightbulb size={14} /> <span dir="auto">{text}</span></p>}
    <button type="button" className="pd-ge-go" onClick={onNext}>التالي <ChevronLeft size={16} /></button>
  </div>
);

/* 1. كاونتر الصيدلية */
function Counter({ g, rounds, end }) {
  const s = g.set, acts = g.acts || engineOf('counter').acts;
  const [q] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [fb, setFb] = useState(null);
  const pick = (k, left) => {
    if (fb) return;
    const ok = k === q[i].a;
    if (ok) setScore((x) => x + s.pts + Math.round((left / s.time) * s.pts * 0.5)); else setLives((x) => x - 1);
    setFb({ ok });
  };
  const left = useClock(s.time, i, () => pick(-1, 0), !fb);
  const next = () => { if (i + 1 >= q.length || lives <= 0) end(score, { of: q.length * s.pts * 1.5 }); else { setI(i + 1); setFb(null); } };
  const r = q[i];
  return (
    <>
      <Hud score={score} lives={lives} maxLives={s.lives || 3} extra={<small>{i + 1} / {q.length}</small>} />
      <Bar left={left} of={s.time} />
      <div className="pd-ge-card pd-ge-patient"><span className="pd-ge-who"><Users size={16} /> {r.who}</span><p>{r.say}</p></div>
      {!fb && <div className="pd-ge-acts">{acts.map((a, k) => <button key={k} type="button" className={`pd-ge-act a${k}`} onClick={() => pick(k, left)}>{a}</button>)}</div>}
      {fb && <Why ok={fb.ok} text={r.why} right={acts[r.a]} onNext={next} />}
    </>
  );
}

/* 2. ضد الوقت: one item falls at a time; tap its bin before it lands */
function Sort({ g, rounds, end }) {
  const s = g.set, bins = engineOf('sort').binsOf(g);
  const [deck, setDeck] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [dur, setDur] = useState(4.6 * (SPEED[s.level] || 1));
  const [flash, setFlash] = useState(null);
  const done = useRef(false);
  const finish = (sc) => { if (!done.current) { done.current = true; end(sc, { of: Math.max(1, s.time / 3) * s.pts }); } };
  const left = useClock(s.time, 0, () => finish(score));
  const step = (ok) => {
    if (ok) { setScore((x) => x + s.pts); setDur((d) => Math.max(1.6, d * 0.96)); } else { setLives(lives - 1); if (lives - 1 <= 0) setTimeout(() => finish(score), 400); }
    setFlash(ok ? 'ok' : 'bad'); setTimeout(() => setFlash(null), 350);
    if (i + 1 >= deck.length) { setDeck(shuffle(rounds)); setI(0); } else setI(i + 1);
  };
  const it = deck[i];
  return (
    <>
      <Hud score={score} lives={lives} maxLives={s.lives || 3} extra={<small><Timer size={14} /> {Math.ceil(left)}</small>} />
      <div className={`pd-ge-sky ${flash || ''}`}>
        <div key={`${i}-${deck.length}-${score}-${lives}`} className="pd-ge-drop" style={{ animationDuration: `${dur}s` }} onAnimationEnd={() => step(false)}><Pill size={16} /> <span dir="auto">{it.t}</span></div>
      </div>
      <div className="pd-ge-bins" style={{ gridTemplateColumns: `repeat(${bins.length}, 1fr)` }}>{bins.map((b, k) => <button key={k} type="button" onClick={() => step(k === it.b)}>{b}</button>)}</div>
    </>
  );
}

/* 3. المحقق: clues open one by one; an early guess is worth more */
function Detective({ g, rounds, end }) {
  const s = g.set;
  const [q] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [n, setN] = useState(1), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [fb, setFb] = useState(null), [tick, setTick] = useState(0);
  const r = q[i];
  const opts = useMemo(() => {
    const others = shuffle(q.filter((x) => x !== r).map((x) => x.a));
    const wrong = [...r.o, ...others].filter((x, k, a) => x !== r.a && a.indexOf(x) === k).slice(0, 3);
    return shuffle([r.a, ...wrong]);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const more = () => { if (n < r.clues.length) { setN(n + 1); setTick(tick + 1); } };
  const left = useClock(s.time, `${i}-${tick}`, () => { if (n < r.clues.length) more(); else if (!fb) { setLives((x) => x - 1); setFb({ ok: false }); } }, !fb);
  const pick = (o) => {
    if (fb) return;
    if (o === r.a) { setScore((x) => x + s.pts * (r.clues.length - n + 1)); setFb({ ok: true }); return; }
    setLives((x) => x - 1);
    if (n < r.clues.length && lives - 1 > 0) more(); else setFb({ ok: false });
  };
  const next = () => { if (i + 1 >= q.length || lives <= 0) end(score, { of: q.reduce((a, x) => a + x.clues.length * s.pts, 0) }); else { setI(i + 1); setN(1); setFb(null); setTick(0); } };
  return (
    <>
      <Hud score={score} lives={lives} maxLives={s.lives || 3} extra={<small>حالة {i + 1} / {q.length}</small>} />
      {!fb && <Bar left={left} of={s.time} />}
      <ol className="pd-ge-clues">{r.clues.slice(0, fb ? r.clues.length : n).map((c, k) => <li key={k} className={k === n - 1 && !fb ? 'new' : ''}><Search size={14} /> <span dir="auto">{c}</span></li>)}</ol>
      {!fb && <><div className="pd-ge-opts">{opts.map((o) => <button key={o} type="button" dir="auto" onClick={() => pick(o)}>{o}</button>)}</div>
        {n < r.clues.length && <button type="button" className="pd-ge-ghost" onClick={more}>قرينة كمان (نقاط أقل)</button>}</>}
      {fb && <Why ok={fb.ok} right={r.a} onNext={next} />}
    </>
  );
}

/* 4. مختبر التحضير: tap the steps in order, the extra ones are traps */
function Lab({ g, rounds, end }) {
  const s = g.set;
  const [q] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [got, setGot] = useState(0), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [shake, setShake] = useState(null), [fb, setFb] = useState(null);
  const r = q[i];
  const pool = useMemo(() => shuffle([...r.steps.map((t, k) => ({ t, k })), ...r.extra.map((t) => ({ t, k: -1 }))]), [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = useClock(s.time, i, () => { if (!fb) setFb({ ok: false }); }, !fb);
  const tap = (c) => {
    if (fb) return;
    if (c.k === got) {
      setScore((x) => x + s.pts);
      if (got + 1 >= r.steps.length) { setScore((x) => x + Math.round((left / s.time) * s.pts * 2)); setFb({ ok: true }); }
      setGot(got + 1);
      return;
    }
    setShake(c.t); setTimeout(() => setShake(null), 400);
    setLives(lives - 1);
    if (lives - 1 <= 0) setFb({ ok: false });
  };
  const next = () => { if (i + 1 >= q.length || lives <= 0) end(score, { of: q.reduce((a, x) => a + x.steps.length * s.pts + s.pts * 2, 0) }); else { setI(i + 1); setGot(0); setFb(null); } };
  return (
    <>
      <Hud score={score} lives={lives} maxLives={s.lives || 3} extra={<small>{i + 1} / {q.length}</small>} />
      {!fb && <Bar left={left} of={s.time} />}
      <h3 className="pd-ge-task"><FlaskConical size={18} /> {r.t}</h3>
      <ol className="pd-ge-done">{r.steps.slice(0, fb ? r.steps.length : got).map((t, k) => <li key={k}><Check size={14} /> <span dir="auto">{t}</span></li>)}</ol>
      {!fb && <div className="pd-ge-pool">{pool.filter((c) => c.k === -1 || c.k >= got).map((c) => <button key={c.t} type="button" dir="auto" className={shake === c.t ? 'shake' : ''} onClick={() => tap(c)}>{c.t}</button>)}</div>}
      {fb && <Why ok={fb.ok} onNext={next} />}
    </>
  );
}

/* 5. رحلة الدواء: the pill walks the stations; answer at each one */
function Journey({ g, rounds, end }) {
  const s = g.set;
  const [q] = useState(() => shuffle(rounds));
  const [i, setI] = useState(0), [st, setSt] = useState(0), [lives, setLives] = useState(s.lives || 3), [score, setScore] = useState(0), [fb, setFb] = useState(null);
  const j = q[i], stop = j.stops[st];
  const opts = useMemo(() => shuffle([stop.a, ...stop.o.slice(0, 3)]), [i, st]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (o, l) => { if (fb) return; const ok = o === stop.a; if (ok) setScore((x) => x + s.pts + Math.round((l / s.time) * s.pts * 0.5)); else setLives((x) => x - 1); setFb({ ok }); };
  const left = useClock(s.time, `${i}-${st}`, () => pick(null, 0), !fb);
  const next = () => {
    if (lives <= 0) { end(score, { of: q.reduce((a, x) => a + x.stops.length, 0) * s.pts * 1.5 }); return; }
    if (st + 1 < j.stops.length) { setSt(st + 1); setFb(null); return; }
    if (i + 1 >= q.length) end(score, { of: q.reduce((a, x) => a + x.stops.length, 0) * s.pts * 1.5 }); else { setI(i + 1); setSt(0); setFb(null); }
  };
  return (
    <>
      <Hud score={score} lives={lives} maxLives={s.lives || 3} extra={<small dir="auto">{j.drug}</small>} />
      <div className="pd-ge-path">{j.stops.map((x, k) => <span key={k} className={k < st ? 'past' : k === st ? 'now' : ''}>{k === st && <Pill size={16} className="pd-ge-pill" />}<i />{x.at}</span>)}</div>
      {!fb && <Bar left={left} of={s.time} />}
      <div className="pd-ge-card"><b>{stop.at}</b><p>{stop.q}</p></div>
      {!fb && <div className="pd-ge-opts">{opts.map((o) => <button key={o} type="button" dir="auto" onClick={() => pick(o, left)}>{o}</button>)}</div>}
      {fb && <Why ok={fb.ok} right={stop.a} onNext={next} />}
    </>
  );
}

/* 6. مواجهة: against the duck (its speed and accuracy by level) or two players on one device */
function Duel({ g, rounds, end }) {
  const s = g.set, two = s.mode === 'two', [dt, acc] = DUCK[s.level] || DUCK.mid;
  const [q] = useState(() => shuffle(rounds).slice(0, Math.max(3, s.rounds || 10)));
  const [i, setI] = useState(0), [pts, setPts] = useState([0, 0]), [lock, setLock] = useState([false, false]), [win, setWin] = useState(null);
  const r = q[i];
  const opts = useMemo(() => shuffle([r.a, ...r.o]), [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const lockRef = useRef(lock); lockRef.current = lock;
  const winRef = useRef(win); winRef.current = win;
  const settle = (w) => { if (winRef.current !== null) return; winRef.current = w; setWin(w); if (w === 0 || w === 1) setPts((p) => p.map((x, k) => (k === w ? x + s.pts : x))); };
  const answer = (who, o) => {
    if (winRef.current !== null || lockRef.current[who]) return;
    if (o === r.a) { settle(who); return; }
    const L = lockRef.current.map((x, k) => (k === who ? true : x));
    lockRef.current = L; setLock(L);
    if (L[0] && L[1]) settle(-1);
  };
  // the duck answers after its time, right as often as its level says
  useEffect(() => {
    if (two || win !== null) return undefined;
    const id = setTimeout(() => {
      if (winRef.current !== null) return;
      if (Math.random() < acc) { settle(1); return; }
      const L = [lockRef.current[0], true];
      lockRef.current = L; setLock(L);
      if (L[0]) settle(-1);
    }, dt * (0.7 + Math.random() * 0.6) * 1000);
    return () => clearTimeout(id);
  }, [i, win]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = useClock(s.time, i, () => settle(-1), win === null);
  const next = () => { if (i + 1 >= q.length) end(pts[0], { duel: pts, two }); else { setI(i + 1); setLock([false, false]); setWin(null); } };
  const names = two ? ['لاعب 1', 'لاعب 2'] : ['إنت', 'البطة'];
  const side = (who) => (
    <div className={`pd-ge-side ${lock[who] ? 'locked' : ''} ${win === who ? 'won' : ''}`}>
      <b>{who === 1 && !two ? <BookLogo size={16} /> : <Users size={15} />} {names[who]}: {pts[who]}</b>
      {(two || who === 0) && <div className="pd-ge-opts">{opts.map((o) => <button key={o} type="button" dir="auto" disabled={win !== null || lock[who]} className={win !== null && o === r.a ? 'right' : ''} onClick={() => answer(who, o)}>{o}</button>)}</div>}
      {!two && who === 1 && <p className="pd-ge-dim">{win === 1 ? 'البطة جاوبت أول!' : lock[1] ? 'البطة غلطت' : 'البطة بتفكّر…'}</p>}
    </div>
  );
  return (
    <>
      <div className="pd-ge-hud"><small>سؤال {i + 1} / {q.length}</small></div>
      <Bar left={left} of={s.time} />
      <div className="pd-ge-card pd-ge-q"><p dir="auto">{r.q}</p></div>
      <div className={`pd-ge-duel ${two ? 'two' : ''}`}>{side(0)}{side(1)}</div>
      {win !== null && <div className="pd-ge-why ok"><b>{win === -1 ? 'ولا حدا جابها' : `${names[win]} ${win === 1 && !two ? 'سبقتك' : 'جابها'}`}</b><p dir="auto">الصح: {r.a}</p><button type="button" className="pd-ge-go" onClick={next}>التالي <ChevronLeft size={16} /></button></div>}
    </>
  );
}

const PLAY = { counter: Counter, sort: Sort, detective: Detective, lab: Lab, journey: Journey, duel: Duel };

export default function GameEngine({ game, preview }) {
  const e = engineOf(game.engine), Ic = ICONS[e.icon] || Swords;
  const rounds = useMemo(() => roundsOf(game), [game]);
  const [st, setSt] = useState('intro');   // intro | play | end
  const [res, setRes] = useState(null);
  const [n, setN] = useState(0);
  const best = preview ? 0 : bestOf(game.slug);
  const P = PLAY[e.id];
  const end = (score, d) => { if (!preview && !(d && d.two)) keepBest(game.slug, score); setRes({ score, ...d }); setSt('end'); };
  const stars = res && res.of ? (res.score >= res.of * 0.7 ? 3 : res.score >= res.of * 0.4 ? 2 : res.score > 0 ? 1 : 0) : 0;
  return (
    <div className="pd-ge" dir="rtl" style={{ '--ge-c': colorOf(game) }}>
      {st === 'intro' && (
        <div className="pd-ge-intro">
          <span className="pd-ge-badge"><TwIcon e={game.icon} size={34} /></span>
          <h1>{game.title || e.name}</h1>
          {game.sub && <p>{game.sub}</p>}
          <small className="pd-ge-dim"><Ic size={14} /> {e.name} · {e.sub}</small>
          {!rounds.length ? <p className="pd-ge-dim">لسا ما في محتوى كفاية للعب.</p>
            : <button type="button" className="pd-ge-go big" onClick={() => { setN(n + 1); setSt('play'); }}><Play size={18} /> العب</button>}
          {best > 0 && <small className="pd-ge-dim"><Trophy size={13} /> أحسن نتيجة: {best}</small>}
        </div>
      )}
      {st === 'play' && rounds.length > 0 && <div className="pd-ge-play" key={n}><P g={game} rounds={rounds} end={end} /></div>}
      {st === 'end' && res && (
        <div className="pd-ge-intro">
          <span className="pd-ge-badge"><Trophy size={34} /></span>
          {res.duel ? <h1>{res.duel[0] === res.duel[1] ? 'تعادل!' : res.two ? `فاز ${res.duel[0] > res.duel[1] ? 'لاعب 1' : 'لاعب 2'}` : res.duel[0] > res.duel[1] ? 'غلبت البطة!' : 'البطة غلبتك هالمرة'}</h1> : <h1>{res.score} نقطة</h1>}
          {res.duel ? <p>{res.duel[0]} : {res.duel[1]}</p> : <p className="pd-ge-stars">{[0, 1, 2].map((k) => <span key={k} className={k < stars ? 'on' : ''}>★</span>)}</p>}
          {!preview && !res.duel && best > 0 && res.score > best && <small className="pd-ge-dim">رقم جديد!</small>}
          <button type="button" className="pd-ge-go big" onClick={() => { setN(n + 1); setSt('play'); }}><RotateCcw size={17} /> كمان مرة</button>
          {!preview && <Link to="/games" className="pd-ge-ghost">ارجع للألعاب</Link>}
        </div>
      )}
    </div>
  );
}
