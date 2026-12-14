import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Swords, FileText, Gamepad2, Star, Check, X, ChevronLeft, RotateCcw, Atom } from 'lucide-react';
import { TwIcon } from '@/lib/tweaks';
import { GAMES, gamesOf, molsOf } from '@/lib/builder/games';
import { PLAYERS, Mol3D } from '@/components/BuiltGames';

// «ارفع تحدي من برّا الموقع» (2026-12-14): the uploaded page itself, kept as a game in «ألعاب» (ch.xgame), plays sandboxed
const ExtGame = React.lazy(() => import('@/components/ExtGame'));

/* The one engine for every challenge built with «ابني تحدي» (owner, 2026-12-13): /c/<slug>, and the builder's preview.
   Tabs: «الشرح» (the shared notes format, window.pdNotes), «تحدّى نفسك» (each chapter in up to 3 stages: definitions,
   comparisons and steps, true/false), «امتحانات سابقة», «ألعاب» (the recipes of lib/builder/games.js, played by
   components/BuiltGames.jsx: only the games the developer kept and that have enough material show), and «الجزيئات 3D»
   (ch.mols from PubChem, lib/builder/mols.js). Stars per stage are kept on the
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

export function Quiz({ title, qs, onDone, onRead }) {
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

export default function CustomChallenge({ ch, loadNotes, preview }) {
  const [tab, setTab] = useState('notes');
  const [focus, setFocus] = useState(null);
  const [play, setPlay] = useState(null);   // {title, qs, key}
  const [game, setGame] = useState(null);
  const [save, setSave] = useState(() => readSave(ch.slug));
  const games = useMemo(() => gamesOf(ch), [ch]);
  const mols = useMemo(() => molsOf(ch), [ch]);
  const playable = GAMES.filter((g) => games[g.id]);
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
  const TABS = [['notes', 'الشرح', BookOpen], ['play', 'تحدّى نفسك', Swords], ...(ch.past.length ? [['past', 'امتحانات سابقة', FileText]] : []), ...(playable.length || ch.xgame ? [['games', 'ألعاب', Gamepad2]] : []), ...(mols.length ? [['mol', 'الجزيئات 3D', Atom]] : [])];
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
              {ch.xgame && <button type="button" onClick={() => setGame('__x')}><b>لعبة التحدي</b><small>اللعبة اللي جت مع التحدي</small></button>}
              {playable.map((g) => <button key={g.id} type="button" onClick={() => setGame(g.id)}><b>{g.name}</b><small>{games[g.id].length} {g.sub}</small></button>)}
            </div>
          )}
          {tab === 'games' && game === '__x' && ch.xgame && <Suspense fallback={<p className="pd-cc-dim">لحظة…</p>}><ExtGame game={{ engine: 'html', slug: ch.slug, title: ch.title, icon: ch.icon, grp: 'pgx', add: { board: false }, ext: ch.xgame }} preview={preview} onBack={() => setGame(null)} /></Suspense>}
          {tab === 'games' && game && games[game] && <div key={game}>{PLAYERS[game]({ items: games[game], onExit: () => setGame(null), onRead: read })}</div>}
          {tab === 'mol' && <Mol3D mols={mols} onRead={read} />}
        </>
      )}
      {play && <button type="button" className="pd-cc-ghost pd-cc-quit" onClick={() => setPlay(null)}><ChevronLeft size={15} /> اطلع من الأسئلة</button>}
      {preview && <p className="pd-cc-dim" style={{ textAlign: 'center' }}><RotateCcw size={13} /> معاينة: النجوم ما بتنحفظ.</p>}
    </div>
  );
}
