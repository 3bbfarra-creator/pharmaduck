import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Swords, FileText, Gamepad2, Star, Check, X, ChevronLeft, RotateCcw, Timer } from 'lucide-react';
import { TwIcon } from '@/lib/tweaks';
import { gamesOf } from '@/lib/builder/rules';

/* The one engine for every challenge built with «ابني تحدي» (owner, 2026-12-13): /c/<slug>, and the builder's preview.
   Tabs: «الشرح» (the shared notes format, window.pdNotes), «تحدّى نفسك» (each chapter in up to 3 stages: definitions,
   comparisons and steps, true/false), «امتحانات سابقة», «ألعاب» (made from the data: match the terms, true or false
   against the clock, put the steps in order — only those with enough material show). Stars per stage are kept on the
   device (pd_cc_<slug>), so «نقل تقدمي» and accounts carry them like the other challenges. Styles: .pd-cc-* in index.css. */

const STAGES = [[1, 'المرحلة 1', 'تعريفات'], [2, 'المرحلة 2', 'مقارنات وخطوات'], [3, 'المرحلة 3', 'صح ولا غلط']];
const starsOf = (r) => (r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0);
const shuffle = (a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const readSave = (slug) => { try { return JSON.parse(localStorage.getItem('pd_cc_' + slug) || '{}') || {}; } catch { return {}; } };
const writeSave = (slug, v) => { try { localStorage.setItem('pd_cc_' + slug, JSON.stringify(v)); window.dispatchEvent(new Event('pd:lb-send')); } catch { /* blocked */ } };

function Notes({ ch, focus, onQuiz, loadNotes }) {
  const [ok, setOk] = useState(!!window.pdNotes);
  const [chap, setChap] = useState(() => (focus && (ch.sections.find((s) => s.id === focus) || {}).ch) || (ch.chapters[0] && ch.chapters[0].id));
  const box = useRef(null);
  useEffect(() => { if (!ok && loadNotes) loadNotes().then(() => { if (window.pdNotes) { window.pdNotes.mountCss && window.pdNotes.mountCss(); setOk(true); } }).catch(() => {}); else if (ok && window.pdNotes.mountCss) window.pdNotes.mountCss(); }, [ok, loadNotes]);
  useEffect(() => { if (focus && box.current) { const el = box.current.querySelector('#cc-' + focus); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }, [focus, ok, chap]);
  const list = ch.sections.filter((s) => s.ch === chap);
  // a section built with the «الخطوات» template (scene 'tpl-<id>') hands its steps to scenes.js (scenes/steps.js)
  ch.sections.forEach((s) => { if (s.tpl && /^tpl-/.test(s.scene || '')) (window.PD_TPL = window.PD_TPL || {})[s.scene] = s.tpl; });
  return (
    <>
      {ch.chapters.length > 1 && (
        <div className="pd-cc-chips" role="tablist">{ch.chapters.map((c, i) => (
          <button key={c.id} type="button" role="tab" aria-selected={chap === c.id} className={chap === c.id ? 'on' : ''} onClick={() => setChap(c.id)}>{i + 1}. {c.t}</button>
        ))}</div>
      )}
      <div ref={box} className="pd-cc-notes">
        {!ok && <p className="pd-cc-dim">لحظة…</p>}
        {ok && list.map((s) => (
          <div key={s.id}>
            <div dangerouslySetInnerHTML={{ __html: window.pdNotes.section({ ...s, h: s.h || s.en, en: s.h ? s.en : '' }, { n: ch.sections.indexOf(s) + 1, id: 'cc-' + s.id, hit: s.id === focus }) }} />
            <button type="button" className="pd-cc-ghost" onClick={() => onQuiz(s.id)}>اختبر حالك بهالقسم ←</button>
          </div>
        ))}
      </div>
    </>
  );
}

function Quiz({ title, qs, onDone, onRead }) {
  const [list] = useState(() => qs.map((q) => ({ ...q })));
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [right, setRight] = useState(0);
  if (!list.length) return <p className="pd-cc-dim">ما في أسئلة هون.</p>;
  if (i >= list.length) {
    const r = right / list.length, st = starsOf(r);
    return (
      <div className="pd-cc-end">
        <div className="pd-cc-stars" aria-label={`${st} نجوم`}>{[1, 2, 3].map((n) => <Star key={n} size={34} className={n <= st ? 'on' : ''} />)}</div>
        <b>{right} من {list.length}</b>
        <p>{st === 3 ? 'جامد! ' : st ? 'منيح، كمّل.' : 'رجع للشرح وجرّب كمان مرة.'}</p>
        <button type="button" className="pd-cc-go" onClick={() => onDone(r)}>تمام</button>
      </div>
    );
  }
  const q = list[i];
  const done = pick != null;
  return (
    <div className="pd-cc-quiz">
      <div className="pd-cc-qhead"><span>{title}</span><span dir="ltr">{i + 1}/{list.length}</span></div>
      <div className="pd-cc-bar"><i style={{ width: `${(i / list.length) * 100}%` }} /></div>
      <p className="pd-cc-q" dir="auto">{q.q}</p>
      <div className="pd-cc-opts">
        {q.o.map((o, k) => (
          <button key={k} type="button" dir="auto" disabled={done} onClick={() => { setPick(k); if (k === q.a) setRight((x) => x + 1); }}
            className={done ? (k === q.a ? 'ok' : k === pick ? 'bad' : 'dim') : ''}>
            {done && k === q.a ? <Check size={16} /> : done && k === pick ? <X size={16} /> : null}<span>{o}</span>
          </button>
        ))}
      </div>
      {done && (
        <div className={`pd-cc-why ${pick === q.a ? 'ok' : 'bad'}`}>
          <b>{pick === q.a ? 'صح!' : 'مش هيك'}</b>
          {q.e && <p dir="auto">{q.e}</p>}
          <div className="pd-cc-row">
            {q.sec && onRead && <button type="button" className="pd-cc-ghost" onClick={() => onRead(q.sec)}>اقرأ الشرح</button>}
            <button type="button" className="pd-cc-go" onClick={() => { setPick(null); setI(i + 1); }}>{i + 1 < list.length ? 'التالي' : 'النتيجة'}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function MatchGame({ pairs, onExit }) {
  const [set, setSet] = useState(() => shuffle(pairs).slice(0, 5));
  const [left] = useMemo(() => [set.map((p) => p[0])], [set]);
  const right = useMemo(() => shuffle(set.map((p) => p[1])), [set]);
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState([]);
  const [miss, setMiss] = useState(0);
  const tap = (d) => {
    if (sel == null) return;
    if ((set.find((p) => p[0] === sel) || [])[1] === d) { setDone((x) => [...x, sel]); setSel(null); } else setMiss((m) => m + 1);
  };
  const won = done.length === set.length;
  return (
    <div className="pd-cc-game">
      <p className="pd-cc-dim">اختار المصطلح، وبعدين معناه.</p>
      <div className="pd-cc-match">
        <div>{left.map((t) => <button key={t} type="button" dir="ltr" disabled={done.includes(t)} className={sel === t ? 'on' : done.includes(t) ? 'ok' : ''} onClick={() => setSel(t)}>{t}</button>)}</div>
        <div>{right.map((d) => <button key={d} type="button" dir="auto" disabled={set.some((p) => p[1] === d && done.includes(p[0]))} className={set.some((p) => p[1] === d && done.includes(p[0])) ? 'ok' : ''} onClick={() => tap(d)}>{d}</button>)}</div>
      </div>
      {won && <div className="pd-cc-end"><b>خلصت! {miss ? `${miss} غلطة` : 'بدون ولا غلطة'}</b><div className="pd-cc-row"><button type="button" className="pd-cc-go" onClick={() => { setSet(shuffle(pairs).slice(0, 5)); setDone([]); setMiss(0); }}>جولة كمان</button><button type="button" className="pd-cc-ghost" onClick={onExit}>رجوع</button></div></div>}
    </div>
  );
}

function TfGame({ qs, onExit }) {
  const [list, setList] = useState(() => shuffle(qs));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(60);
  const [flash, setFlash] = useState(null);
  useEffect(() => { if (left <= 0) return undefined; const t = setTimeout(() => setLeft((x) => x - 1), 1000); return () => clearTimeout(t); }, [left]);
  const q = list[i % list.length];
  const answer = (k) => { const good = k === q.a; setScore((s) => s + (good ? 1 : 0)); setFlash(good ? 'ok' : 'bad'); setTimeout(() => setFlash(null), 250); setI(i + 1); };
  if (left <= 0) return <div className="pd-cc-end"><b>{score} صح بدقيقة</b><div className="pd-cc-row"><button type="button" className="pd-cc-go" onClick={() => { setList(shuffle(qs)); setI(0); setScore(0); setLeft(60); }}>كمان مرة</button><button type="button" className="pd-cc-ghost" onClick={onExit}>رجوع</button></div></div>;
  return (
    <div className={`pd-cc-game pd-cc-tf ${flash || ''}`}>
      <div className="pd-cc-qhead"><span><Timer size={15} /> {left}</span><span>{score} صح</span></div>
      <p className="pd-cc-q" dir="ltr">{q.q.replace(/^True or false:\s*/i, '')}</p>
      <div className="pd-cc-row"><button type="button" className="pd-cc-go" onClick={() => answer(0)}>صح</button><button type="button" className="pd-cc-go bad" onClick={() => answer(1)}>غلط</button></div>
    </div>
  );
}

function OrderGame({ sets, onExit }) {
  const [k, setK] = useState(() => Math.floor(Math.random() * sets.length));
  const s = sets[k];
  const [pool, setPool] = useState(() => shuffle(s.i));
  const [got, setGot] = useState([]);
  const [bad, setBad] = useState(null);
  const tap = (t) => { if (t === s.i[got.length]) { setGot([...got, t]); setPool(pool.filter((x) => x !== t)); } else { setBad(t); setTimeout(() => setBad(null), 400); } };
  const next = () => { const n = (k + 1) % sets.length; setK(n); setPool(shuffle(sets[n].i)); setGot([]); };
  return (
    <div className="pd-cc-game">
      <p className="pd-cc-dim">رتّب: <b>{s.t}</b></p>
      <ol className="pd-cc-got">{got.map((t) => <li key={t} dir="auto">{t}</li>)}</ol>
      <div className="pd-cc-opts">{pool.map((t) => <button key={t} type="button" dir="auto" className={bad === t ? 'bad' : ''} onClick={() => tap(t)}><span>{t}</span></button>)}</div>
      {!pool.length && <div className="pd-cc-end"><b>مرتبة صح!</b><div className="pd-cc-row">{sets.length > 1 && <button type="button" className="pd-cc-go" onClick={next}>اللي بعدها</button>}<button type="button" className="pd-cc-ghost" onClick={onExit}>رجوع</button></div></div>}
    </div>
  );
}

export default function CustomChallenge({ ch, loadNotes, preview }) {
  const [tab, setTab] = useState('notes');
  const [focus, setFocus] = useState(null);
  const [play, setPlay] = useState(null);   // {title, qs, key}
  const [game, setGame] = useState(null);
  const [save, setSave] = useState(() => readSave(ch.slug));
  const games = useMemo(() => gamesOf(ch), [ch]);
  const stageQs = (c, l) => ch.questions.filter((q) => q.l === l && ch.sections.some((s) => s.id === q.sec && s.ch === c));
  const total = ch.chapters.reduce((a, c) => a + STAGES.filter(([l]) => stageQs(c.id, l).length).length * 3, 0);
  const got = Object.values(save.stars || {}).reduce((a, b) => a + b, 0);
  const finish = (r) => {
    if (play && play.key && !preview) {
      const v = { ...save, stars: { ...(save.stars || {}) } };
      v.stars[play.key] = Math.max(v.stars[play.key] || 0, starsOf(r));
      setSave(v); writeSave(ch.slug, v);
    }
    setPlay(null);
  };
  const read = (sec) => { setPlay(null); setGame(null); setFocus(sec); setTab('notes'); };
  const TABS = [['notes', 'الشرح', BookOpen], ['play', 'تحدّى نفسك', Swords], ...(ch.past.length ? [['past', 'امتحانات سابقة', FileText]] : []), ...(games.match || games.tf || games.order ? [['games', 'ألعاب', Gamepad2]] : [])];
  return (
    <div className="pd-cc" dir="rtl">
      <header className="pd-cc-top">
        <span className="pd-cc-ic"><TwIcon e={ch.icon} size={26} /></span>
        <div style={{ flex: 1, minWidth: 0 }}><h1>{ch.title}</h1><small dir="ltr">{ch.en}</small></div>
        {total > 0 && <span className="pd-cc-score"><Star size={15} /> <span dir="ltr">{got}/{total}</span></span>}
      </header>
      {ch.sub && <p className="pd-cc-sub">{ch.sub}</p>}
      <nav className="pd-cc-tabs" role="tablist">
        {TABS.map(([k, l, I]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setPlay(null); setGame(null); }}><I size={16} aria-hidden="true" />{l}</button>)}
      </nav>
      {play ? <Quiz key={play.title} title={play.title} qs={play.qs} onDone={finish} onRead={read} /> : (
        <>
          {tab === 'notes' && <Notes ch={ch} focus={focus} loadNotes={loadNotes} onQuiz={(sec) => setPlay({ title: 'أسئلة القسم', qs: shuffle(ch.questions.filter((q) => q.sec === sec)).slice(0, 10) })} />}
          {tab === 'play' && (
            <div className="pd-cc-map">
              {ch.chapters.map((c, i) => (
                <section key={c.id}>
                  <h2>{i + 1}. {c.t}</h2>
                  <div className="pd-cc-stages">
                    {STAGES.filter(([l]) => stageQs(c.id, l).length).map(([l, name, sub]) => {
                      const key = `${c.id}.${l}`, st = (save.stars || {})[key] || 0;
                      return (
                        <button key={l} type="button" onClick={() => setPlay({ key, title: `${c.t} · ${name}`, qs: shuffle(stageQs(c.id, l)).slice(0, 10) })}>
                          <b>{name}</b><small>{sub} · {stageQs(c.id, l).length} سؤال</small>
                          <span className="pd-cc-st">{[1, 2, 3].map((n) => <Star key={n} size={14} className={n <= st ? 'on' : ''} />)}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
          {tab === 'past' && (
            <div className="pd-cc-map">
              <p className="pd-cc-dim">{ch.past.length} سؤال من امتحانات سابقة.</p>
              <div className="pd-cc-row">
                <button type="button" className="pd-cc-go" onClick={() => setPlay({ key: 'past', title: 'امتحان سابق', qs: shuffle(ch.past).slice(0, 20) })}>20 سؤال عشوائي</button>
                <button type="button" className="pd-cc-ghost" onClick={() => setPlay({ key: 'pastAll', title: 'كل الأسئلة السابقة', qs: ch.past })}>كلهم بالترتيب</button>
              </div>
            </div>
          )}
          {tab === 'games' && !game && (
            <div className="pd-cc-stages">
              {games.match && <button type="button" onClick={() => setGame('match')}><b>وصّل المصطلح بمعناه</b><small>{games.match.length} مصطلح</small></button>}
              {games.tf && <button type="button" onClick={() => setGame('tf')}><b>صح ولا غلط؟</b><small>دقيقة وحدة، قدّيش بتجاوب؟</small></button>}
              {games.order && <button type="button" onClick={() => setGame('order')}><b>رتّب الخطوات</b><small>{games.order.length} تسلسل</small></button>}
            </div>
          )}
          {tab === 'games' && game === 'match' && <MatchGame pairs={games.match} onExit={() => setGame(null)} />}
          {tab === 'games' && game === 'tf' && <TfGame qs={games.tf} onExit={() => setGame(null)} />}
          {tab === 'games' && game === 'order' && <OrderGame sets={games.order} onExit={() => setGame(null)} />}
        </>
      )}
      {play && <button type="button" className="pd-cc-ghost pd-cc-quit" onClick={() => setPlay(null)}><ChevronLeft size={15} /> اطلع من الأسئلة</button>}
      {preview && <p className="pd-cc-dim" style={{ textAlign: 'center' }}><RotateCcw size={13} /> معاينة: النجوم ما بتنحفظ.</p>}
    </div>
  );
}
