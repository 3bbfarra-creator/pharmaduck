import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Timer, Check, X, ArrowUp, ArrowDown, RotateCcw } from 'lucide-react';
import { ORGS } from '@/lib/builder/games';
import { molName } from '@/lib/builder/mols';

/* The players of a built challenge's games (owner, 2026-12-13). One player per kind of game, fed by the recipes in
   lib/builder/games.js, so every challenge built with «ابني تحدي» gets the same games from its own slides.
   Each player: { items, onExit, onRead(sec) }. Mol3D is the «الجزيئات 3D» tab (a plain canvas, no three.js, like medchem.js).
   Styles: .pd-cc-* and .pd-bg-* in index.css. */

const shuffle = (a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

function End({ title, sub, again, onExit }) {
  return (
    <div className="pd-cc-end">
      <b>{title}</b>{sub && <p>{sub}</p>}
      <div className="pd-cc-row">{again && <button type="button" className="pd-cc-go" onClick={again}>جولة كمان</button>}<button type="button" className="pd-cc-ghost" onClick={onExit}>رجوع</button></div>
    </div>
  );
}

/* a round of up to n items, then the score */
function useRound(items, n) {
  const [list, setList] = useState(() => shuffle(items).slice(0, n));
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  return { list, i, right, item: list[i], done: i >= list.length, next: (ok) => { if (ok) setRight((r) => r + 1); setI((x) => x + 1); }, again: () => { setList(shuffle(items).slice(0, n)); setI(0); setRight(0); } };
}

export function MatchGame({ items, onExit, hint = 'اختار المصطلح، وبعدين معناه.', ltr = true }) {
  const [set, setSet] = useState(() => shuffle(items).slice(0, 5));
  const right = useMemo(() => shuffle(set.map((p) => p.b)), [set]);
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState([]);
  const [miss, setMiss] = useState(0);
  const tap = (d) => { if (sel == null) return; if ((set.find((p) => p.a === sel) || {}).b === d) { setDone((x) => [...x, sel]); setSel(null); } else setMiss((m) => m + 1); };
  if (done.length === set.length) return <End title={`خلصت! ${miss ? `${miss} غلطة` : 'بدون ولا غلطة'}`} again={() => { setSet(shuffle(items).slice(0, 5)); setDone([]); setMiss(0); }} onExit={onExit} />;
  const isDone = (d) => set.some((p) => p.b === d && done.includes(p.a));
  return (
    <div className="pd-cc-game">
      <p className="pd-cc-dim">{hint}</p>
      <div className="pd-cc-match">
        <div>{set.map((p) => <button key={p.a} type="button" dir={ltr ? 'ltr' : 'auto'} disabled={done.includes(p.a)} className={sel === p.a ? 'on' : done.includes(p.a) ? 'ok' : ''} onClick={() => setSel(p.a)}>{p.a}</button>)}</div>
        <div>{right.map((d) => <button key={d} type="button" dir="auto" disabled={isDone(d)} className={isDone(d) ? 'ok' : ''} onClick={() => tap(d)}>{d}</button>)}</div>
      </div>
    </div>
  );
}

export function TfGame({ items, onExit }) {
  const [list, setList] = useState(() => shuffle(items));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(60);
  const [flash, setFlash] = useState(null);
  useEffect(() => { if (left <= 0) return undefined; const t = setTimeout(() => setLeft((x) => x - 1), 1000); return () => clearTimeout(t); }, [left]);
  const q = list[i % list.length];
  const answer = (k) => { const good = k === q.a; setScore((s) => s + (good ? 1 : 0)); setFlash(good ? 'ok' : 'bad'); setTimeout(() => setFlash(null), 250); setI(i + 1); };
  if (left <= 0) return <End title={`${score} صح بدقيقة`} again={() => { setList(shuffle(items)); setI(0); setScore(0); setLeft(60); }} onExit={onExit} />;
  return (
    <div className={`pd-cc-game pd-cc-tf ${flash || ''}`}>
      <div className="pd-cc-qhead"><span><Timer size={15} /> {left}</span><span>{score} صح</span></div>
      <p className="pd-cc-q" dir="ltr">{q.q}</p>
      <div className="pd-cc-row"><button type="button" className="pd-cc-go" onClick={() => answer(0)}>صح</button><button type="button" className="pd-cc-go bad" onClick={() => answer(1)}>غلط</button></div>
    </div>
  );
}

/* put the steps in order; one card does not belong (a step of another section's sequence) */
export function ChainGame({ items, onExit, onRead }) {
  const [k, setK] = useState(() => Math.floor(Math.random() * items.length));
  const s = items[k];
  const deck = (x) => shuffle(x.decoy ? [...x.i, x.decoy] : x.i);
  const [pool, setPool] = useState(() => deck(s));
  const [got, setGot] = useState([]);
  const [bad, setBad] = useState(null);
  const [miss, setMiss] = useState(0);
  const [note, setNote] = useState('');
  const tap = (t) => {
    if (t === s.i[got.length]) { setGot([...got, t]); setPool(pool.filter((x) => x !== t)); setNote(''); return; }
    setBad(t); setMiss((m) => m + 1); setTimeout(() => setBad(null), 450);
    setNote(t === s.decoy ? 'هاد الكرت الدخيل، مش من هالتسلسل.' : 'مش هاي اللي بعدها.');
  };
  const next = () => { const n = (k + 1) % items.length; setK(n); setPool(deck(items[n])); setGot([]); setMiss(0); setNote(''); };
  const won = got.length === s.i.length;
  return (
    <div className="pd-cc-game">
      <p className="pd-cc-dim">رتّب: <b>{s.t}</b>{s.decoy ? '. في كرت دخيل، لا تحطه.' : ''}</p>
      <ol className="pd-cc-got">{got.map((t) => <li key={t} dir="auto">{t}</li>)}</ol>
      {!won && <div className="pd-cc-opts">{pool.map((t) => <button key={t} type="button" dir="auto" className={bad === t ? 'bad' : ''} onClick={() => tap(t)}><span>{t}</span></button>)}</div>}
      {note && !won && <p className="pd-cc-dim">{note}</p>}
      {won && (
        <div className="pd-cc-end">
          <b>مرتبة صح! {miss ? `(${miss} غلطة)` : ''}</b>
          {s.decoy && <p dir="auto">الدخيل كان: {s.decoy}</p>}
          <div className="pd-cc-row">{items.length > 1 && <button type="button" className="pd-cc-go" onClick={next}>اللي بعدها</button>}{onRead && <button type="button" className="pd-cc-ghost" onClick={() => onRead(s.sec)}>اقرأ الشرح</button>}<button type="button" className="pd-cc-ghost" onClick={onExit}>رجوع</button></div>
        </div>
      )}
    </div>
  );
}

/* which column of the comparison does each cell belong to */
export function TwinGame({ items, onExit, onRead }) {
  const [k, setK] = useState(() => Math.floor(Math.random() * items.length));
  const set = items[k];
  const [cards, setCards] = useState(() => shuffle(set.items).slice(0, 8));
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [last, setLast] = useState(null);
  const start = (n) => { setK(n); setCards(shuffle(items[n].items).slice(0, 8)); setI(0); setRight(0); setLast(null); };
  if (i >= cards.length) return <End title={`${right} من ${cards.length}`} sub={`${set.a} و${set.b}`} again={() => start((k + 1) % items.length)} onExit={onExit} />;
  const c = cards[i];
  const pick = (side) => { const ok = side === c[1]; setLast({ ok, t: c[0], side: c[1] }); if (ok) setRight((r) => r + 1); setI(i + 1); };
  return (
    <div className="pd-cc-game">
      <div className="pd-cc-qhead"><span>{set.t}</span><span dir="ltr">{i + 1}/{cards.length}</span></div>
      <p className="pd-cc-q" dir="auto">{c[0]}</p>
      <div className="pd-bg-two"><button type="button" dir="auto" className="pd-cc-go" onClick={() => pick(0)}>{set.a}</button><button type="button" dir="auto" className="pd-cc-go" onClick={() => pick(1)}>{set.b}</button></div>
      {last && <p className={`pd-bg-last ${last.ok ? 'ok' : 'bad'}`} dir="auto">{last.ok ? <Check size={14} /> : <X size={14} />} {last.t} ← {last.side ? set.b : set.a}</p>}
      {onRead && <button type="button" className="pd-cc-ghost" onClick={() => onRead(set.sec)}>اقرأ الشرح</button>}
    </div>
  );
}

/* the up/down word is taken out of a slide sentence: ↑ or ↓? */
export function ArrowGame({ items, onExit }) {
  const R = useRound(items, 10);
  const [shown, setShown] = useState(null);
  if (R.done) return <End title={`${R.right} من ${R.list.length}`} again={() => { R.again(); setShown(null); }} onExit={onExit} />;
  const q = R.item;
  return (
    <div className="pd-cc-game">
      <div className="pd-cc-qhead"><span>فوق ولا تحت؟</span><span dir="ltr">{R.i + 1}/{R.list.length}</span></div>
      <p className="pd-cc-q" dir="ltr">{shown ? shown.line : q.t}</p>
      {!shown ? (
        <div className="pd-bg-two">
          <button type="button" className="pd-cc-go" onClick={() => setShown({ ok: q.a === 1, line: q.line })}><ArrowUp size={18} /> بيزيد</button>
          <button type="button" className="pd-cc-go" onClick={() => setShown({ ok: q.a === -1, line: q.line })}><ArrowDown size={18} /> بيقل</button>
        </div>
      ) : (
        <div className={`pd-cc-why ${shown.ok ? 'ok' : 'bad'}`}>
          <b>{shown.ok ? 'صح!' : 'مش هيك'}</b>
          <p dir="ltr">{q.w}: {q.a === 1 ? '↑' : '↓'}</p>
          <button type="button" className="pd-cc-go" onClick={() => { R.next(shown.ok); setShown(null); }}>التالي</button>
        </div>
      )}
    </div>
  );
}

/* the clues come one by one: the fewer you need, the more points */
export function ClinicGame({ items, onExit, onRead }) {
  const R = useRound(items, 6);
  const [open, setOpen] = useState(1);
  const [pick, setPick] = useState(null);
  const [pts, setPts] = useState(0);
  if (R.done) return <End title={`${pts} نقطة`} sub={`${R.right} من ${R.list.length} حالة`} again={() => { R.again(); setOpen(1); setPick(null); setPts(0); }} onExit={onExit} />;
  const c = R.item, done = pick != null;
  const choose = (k) => { setPick(k); if (k === c.a) setPts((p) => p + Math.max(1, c.clues.length - open + 1)); };
  return (
    <div className="pd-cc-game">
      <div className="pd-cc-qhead"><span>عيادة: شو القصة؟</span><span dir="ltr">{R.i + 1}/{R.list.length}</span></div>
      <ol className="pd-bg-clues">{c.clues.slice(0, done ? c.clues.length : open).map((t) => <li key={t} dir="auto">{t}</li>)}</ol>
      {!done && open < c.clues.length && <button type="button" className="pd-cc-ghost" onClick={() => setOpen(open + 1)}>قرينة كمان ({c.clues.length - open})</button>}
      <div className="pd-cc-opts">
        {c.o.map((o, k) => (
          <button key={o} type="button" dir="auto" disabled={done} onClick={() => choose(k)} className={done ? (k === c.a ? 'ok' : k === pick ? 'bad' : 'dim') : ''}>
            {done && k === c.a ? <Check size={16} /> : done && k === pick ? <X size={16} /> : null}<span>{o}</span>
          </button>
        ))}
      </div>
      {done && (
        <div className="pd-cc-row">
          {onRead && <button type="button" className="pd-cc-ghost" onClick={() => onRead(c.sec)}>اقرأ الشرح</button>}
          <button type="button" className="pd-cc-go" onClick={() => { R.next(pick === c.a); setPick(null); setOpen(1); }}>التالي</button>
        </div>
      )}
    </div>
  );
}

export function WhyGame({ items, onExit, onRead }) {
  const R = useRound(items, 10);
  const [pick, setPick] = useState(null);
  if (R.done) return <End title={`${R.right} من ${R.list.length}`} again={() => { R.again(); setPick(null); }} onExit={onExit} />;
  const q = R.item, done = pick != null;
  return (
    <div className="pd-cc-game">
      <div className="pd-cc-qhead"><span>{q.k === 'why' ? 'ليش بيصير هيك؟' : 'شو بيصير بعدها؟'}</span><span dir="ltr">{R.i + 1}/{R.list.length}</span></div>
      <p className="pd-cc-q" dir="ltr">{q.q}{q.k === 'why' ? ', because…' : ' →'}</p>
      <div className="pd-cc-opts">
        {q.o.map((o, k) => (
          <button key={o} type="button" dir="ltr" disabled={done} onClick={() => setPick(k)} className={done ? (k === q.a ? 'ok' : k === pick ? 'bad' : 'dim') : ''}>
            {done && k === q.a ? <Check size={16} /> : done && k === pick ? <X size={16} /> : null}<span>{o}</span>
          </button>
        ))}
      </div>
      {done && (
        <div className={`pd-cc-why ${pick === q.a ? 'ok' : 'bad'}`}>
          <b>{pick === q.a ? 'صح!' : 'مش هيك'}</b><p dir="ltr">{q.line}</p>
          <div className="pd-cc-row">{onRead && <button type="button" className="pd-cc-ghost" onClick={() => onRead(q.sec)}>اقرأ الشرح</button>}<button type="button" className="pd-cc-go" onClick={() => { R.next(pick === q.a); setPick(null); }}>التالي</button></div>
        </div>
      )}
    </div>
  );
}

/* which organs does it harm? tick them all */
export function BodyGame({ items, onExit, onRead }) {
  const R = useRound(items, 6);
  const [sel, setSel] = useState([]);
  const [shown, setShown] = useState(false);
  const q = R.item;
  const board = useMemo(() => {
    if (!q) return [];
    const others = shuffle(ORGS.map((o) => o[0]).filter((o) => !q.yes.includes(o)));
    return shuffle([...q.yes, ...others.slice(0, Math.max(3, 8 - q.yes.length))]);
  }, [q]);
  if (R.done) return <End title={`${R.right} من ${R.list.length} بدون غلط`} again={() => { R.again(); setSel([]); setShown(false); }} onExit={onExit} />;
  const name = (id) => (ORGS.find((o) => o[0] === id) || [])[1];
  const perfect = shown && sel.length === q.yes.length && sel.every((x) => q.yes.includes(x));
  return (
    <div className="pd-cc-game">
      <div className="pd-cc-qhead"><span>خريطة الجسم</span><span dir="ltr">{R.i + 1}/{R.list.length}</span></div>
      <p className="pd-cc-q" dir="auto">شو الأعضاء اللي بتتأذى بـ «{q.t}»؟ ({q.yes.length})</p>
      <div className="pd-bg-organs">
        {board.map((id) => {
          const on = sel.includes(id), yes = q.yes.includes(id);
          return <button key={id} type="button" disabled={shown} className={shown ? (yes ? 'ok' : on ? 'bad' : 'dim') : on ? 'on' : ''} onClick={() => setSel(on ? sel.filter((x) => x !== id) : [...sel, id])}>{name(id)}</button>;
        })}
      </div>
      {!shown ? <button type="button" className="pd-cc-go" disabled={!sel.length} onClick={() => setShown(true)}>شوف الجواب</button> : (
        <div className={`pd-cc-why ${perfect ? 'ok' : 'bad'}`}>
          <b>{perfect ? 'كلهم صح!' : 'الأعضاء الصح باللون الأخضر'}</b>
          {q.yes.map((id) => <p key={id} dir="ltr"><b>{name(id)}:</b> {q.why[id]}</p>)}
          <div className="pd-cc-row">{onRead && <button type="button" className="pd-cc-ghost" onClick={() => onRead(q.sec)}>اقرأ الشرح</button>}<button type="button" className="pd-cc-go" onClick={() => { R.next(perfect); setSel([]); setShown(false); }}>التالي</button></div>
        </div>
      )}
    </div>
  );
}

/* ---------- «الجزيئات 3D»: a canvas viewer, the key parts, and «اضغط على الجزء» ---------- */
const COL = { C: '#9ca3af', N: '#3b82f6', O: '#ef4444', S: '#eab308', P: '#f97316', F: '#22c55e', Cl: '#16a34a', Br: '#b45309', I: '#7c3aed' };
const RAD = { C: 0.7, N: 0.68, O: 0.66, S: 0.95, P: 0.95, F: 0.6, Cl: 0.9, Br: 1, I: 1.1 };
const EL = { C: 'كربون', N: 'نيتروجين', O: 'أكسجين', S: 'كبريت', P: 'فوسفور', F: 'فلور', Cl: 'كلور', Br: 'بروم', I: 'يود' };

function Viewer({ mol, hl, onAtom }) {
  const cv = useRef(null);
  const st = useRef({ rx: -0.4, ry: 0.5, zoom: 1, drag: null, idle: true, proj: [] });
  useEffect(() => {
    let raf = 0;
    const c = cv.current, g = c.getContext('2d');
    const reach = Math.max(1, ...mol.a.map(([, x, y, z]) => Math.hypot(x, y, z)));
    const draw = () => {
      const s = st.current, dpr = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
      if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (s.idle && !s.drag) s.ry += 0.004;
      const k = (Math.min(W, H) / 2 - 18) / reach * s.zoom, cx = Math.cos(s.rx), sx = Math.sin(s.rx), cy = Math.cos(s.ry), sy = Math.sin(s.ry);
      const P = mol.a.map(([el, x, y, z], i) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx; return { i, el, X: W / 2 + x1 * k, Y: H / 2 - y1 * k, Z: z2 }; });
      s.proj = P; s.k = k;
      const dim = (i) => hl && hl.length && !hl.includes(i);
      mol.b.forEach(([i, j, o]) => {
        const a = P[i], b = P[j];
        g.globalAlpha = dim(i) || dim(j) ? 0.18 : 0.9; g.strokeStyle = '#cbd5e1'; g.lineWidth = 2.2;
        const dx = b.Y - a.Y, dy = a.X - b.X, l = Math.hypot(dx, dy) || 1, off = o === 2 ? 2.4 : 0;
        [-1, 1].slice(0, o === 2 ? 2 : 1).forEach((sgn) => { g.beginPath(); g.moveTo(a.X + (dx / l) * off * sgn, a.Y + (dy / l) * off * sgn); g.lineTo(b.X + (dx / l) * off * sgn, b.Y + (dy / l) * off * sgn); g.stroke(); });
      });
      P.slice().sort((a, b) => a.Z - b.Z).forEach((p) => {
        const r = Math.max(3, (RAD[p.el] || 0.8) * k * 0.42);
        g.globalAlpha = dim(p.i) ? 0.2 : 1;
        g.beginPath(); g.arc(p.X, p.Y, r, 0, Math.PI * 2); g.fillStyle = COL[p.el] || '#e879f9'; g.fill();
        if (hl && hl.includes(p.i)) { g.lineWidth = 3; g.strokeStyle = '#facc15'; g.stroke(); }
        if (p.el !== 'C' && r > 7) { g.fillStyle = '#0f172a'; g.font = `800 ${Math.round(r * 0.9)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.el, p.X, p.Y + 0.5); }
      });
      g.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [mol, hl]);
  const s = st.current;
  const down = (e) => { s.drag = { x: e.clientX, y: e.clientY, rx: s.rx, ry: s.ry, moved: false }; s.idle = false; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { const d = s.drag; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true; s.ry = d.ry + dx * 0.01; s.rx = d.rx + dy * 0.01; };
  const up = (e) => {
    const d = s.drag; s.drag = null;
    if (d && !d.moved && onAtom) {
      const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const near = s.proj.filter((p) => Math.hypot(p.X - x, p.Y - y) < Math.max(14, (s.k || 20) * 0.5)).sort((a, b) => b.Z - a.Z)[0];
      if (near) onAtom(near.i);
    }
  };
  return <canvas ref={cv} className="pd-bg-mol" onPointerDown={down} onPointerMove={move} onPointerUp={up} onWheel={(e) => { s.zoom = Math.min(3, Math.max(0.5, s.zoom * (e.deltaY < 0 ? 1.1 : 0.9))); }} aria-label="جزيء ثلاثي الأبعاد، اسحب لتلفّه" />;
}

export function Mol3D({ mols, onRead }) {
  const [k, setK] = useState(0);
  const [mode, setMode] = useState('look');
  const [part, setPart] = useState(-1);
  const [atom, setAtom] = useState(null);
  const [ask, setAsk] = useState(null);
  const [score, setScore] = useState([0, 0]);
  const m = mols[k];
  const newAsk = (mm = m) => (mm.p.length ? Math.floor(Math.random() * mm.p.length) : null);
  const go = (n) => { setK(n); setPart(-1); setAtom(null); setAsk(mode === 'tap' ? newAsk(mols[n]) : null); };
  const nbOf = (i) => m.b.filter((b) => b[0] === i || b[1] === i).map((b) => m.a[b[0] === i ? b[1] : b[0]][0]);
  const tapAtom = (i) => {
    if (mode === 'look') { setAtom(i); return; }
    if (ask == null) return;
    const ok = m.p[ask][2].includes(i);
    setScore(([r, t]) => [r + (ok ? 1 : 0), t + 1]);
    setAtom({ ok, i });
    setTimeout(() => { setAtom(null); setAsk(newAsk()); }, ok ? 700 : 1400);
  };
  const hl = mode === 'look' ? (part >= 0 ? m.p[part][2] : atom != null ? [atom] : null) : atom && !atom.ok && ask != null ? m.p[ask][2] : atom ? [atom.i] : null;
  return (
    <div className="pd-cc-game">
      <div className="pd-cc-chips" dir="ltr">{mols.map((x, i) => <button key={x.d} type="button" className={i === k ? 'on' : ''} onClick={() => go(i)}>{molName(x)}</button>)}</div>
      <div className="pd-cc-row">
        <button type="button" className={`pd-cc-ghost ${mode === 'look' ? 'pd-bg-on' : ''}`} onClick={() => { setMode('look'); setAsk(null); setAtom(null); }}>استكشف</button>
        <button type="button" className={`pd-cc-ghost ${mode === 'tap' ? 'pd-bg-on' : ''}`} disabled={!m.p.length} onClick={() => { setMode('tap'); setPart(-1); setAtom(null); setAsk(newAsk()); setScore([0, 0]); }}>اضغط على الجزء</button>
      </div>
      {mode === 'tap' && ask != null && <p className="pd-cc-q">وين <span dir="ltr">{m.p[ask][1]}</span>؟ <small className="pd-cc-dim">({score[0]} من {score[1]})</small></p>}
      <Viewer mol={m} hl={hl} onAtom={tapAtom} />
      <p className="pd-cc-dim">اسحب لتلفّه، واضغط على ذرة لتعرف شو هي. {m.cid ? <a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${m.cid}`} target="_blank" rel="noreferrer">PubChem</a> : null}</p>
      {mode === 'look' && atom != null && part < 0 && <p className="pd-bg-last" dir="auto">{EL[m.a[atom][0]] || m.a[atom][0]} ({m.a[atom][0]}){m.a[atom][4] ? ` + ${m.a[atom][4]} H` : ''}، مربوط بـ {nbOf(atom).join('، ') || 'ولا إشي'}</p>}
      {mode === 'tap' && atom && <p className={`pd-bg-last ${atom.ok ? 'ok' : 'bad'}`}>{atom.ok ? 'صح!' : 'مش هون، الجزء الصح بالأصفر'}</p>}
      {mode === 'look' && m.p.length > 0 && (
        <div className="pd-bg-parts">
          {m.p.map(([ar, en], i) => <button key={en} type="button" className={part === i ? 'on' : ''} onClick={() => { setPart(part === i ? -1 : i); setAtom(null); }}><b>{ar}</b><small dir="ltr">{en}</small></button>)}
          {part >= 0 && <button type="button" onClick={() => setPart(-1)}><RotateCcw size={14} /> كله</button>}
        </div>
      )}
      {onRead && m.sec && <button type="button" className="pd-cc-ghost" onClick={() => onRead(m.sec)}>اقرأ الشرح</button>}
    </div>
  );
}

export const PLAYERS = {
  match: (p) => <MatchGame {...p} />,
  tf: (p) => <TfGame {...p} />,
  chain: (p) => <ChainGame {...p} />,
  twin: (p) => <TwinGame {...p} />,
  arrow: (p) => <ArrowGame {...p} />,
  clinic: (p) => <ClinicGame {...p} />,
  why: (p) => <WhyGame {...p} />,
  body: (p) => <BodyGame {...p} />,
  class: (p) => <MatchGame {...p} hint="اختار الدواء، وبعدين صنفه (من RxClass)." />,
};
