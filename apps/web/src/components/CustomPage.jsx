import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, ListChecks, Play, ChevronLeft, RotateCcw } from 'lucide-react';
import { TwIcon } from '@/lib/tweaks';
import { GAMES } from '@/lib/builder/games';
import { asChallenge, autoPlayable, gameItems, GAME_FORMS, quizQs } from '@/lib/builder/pages';
import { PLAYERS, Mol3D } from '@/components/BuiltGames';
import { Quiz } from '@/components/CustomChallenge';

/* A page made with «أضف شي جديد» (lib/builder/pages.js): /c/<slug> when its ch.kind is 'page', and the editor's preview.
   Its blocks in the order the developer put them: notes sections in the shared notes format (window.pdNotes, with the
   section's scene template in window.PD_TPL), questions, hand-made games (components/BuiltGames.jsx players), molecules,
   pictures and buttons. Then «ألعاب من هالصفحة»: the challenge recipes run on the page's notes, the ones the developer
   kept. Nothing is saved on the device. Styles: .pd-cc-* and .pd-np-* in index.css. */

function Notes({ secs, loadNotes, focus }) {
  const [ok, setOk] = useState(typeof window !== 'undefined' && !!window.pdNotes);
  const box = useRef(null);
  useEffect(() => {
    const load = loadNotes || window.pdLoadNotes;
    if (!ok && load) load().then(() => { if (window.pdNotes) { if (window.pdNotes.mountCss) window.pdNotes.mountCss(); setOk(true); } }).catch(() => {});
    else if (ok && window.pdNotes.mountCss) window.pdNotes.mountCss();
  }, [ok, loadNotes]);
  useEffect(() => { if (focus && box.current) { const el = box.current.querySelector('#cp-' + focus); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }, [focus, ok]);
  secs.forEach((s) => { if (s.tpl && s.scene) (window.PD_TPL = window.PD_TPL || {})[s.scene] = s.tpl; });
  if (!ok) return <p className="pd-cc-dim">لحظة…</p>;
  return <div ref={box} className="pd-cc-notes">{secs.map((s) => <div key={s.id} dangerouslySetInnerHTML={{ __html: window.pdNotes.section({ ...s, h: s.h || s.en, en: s.h ? s.en : '' }, { id: 'cp-' + s.id }) }} />)}</div>;
}

export default function CustomPage({ page, loadNotes, preview }) {
  const ch = useMemo(() => asChallenge(page), [page]);
  const auto = useMemo(() => autoPlayable(page), [page]);
  const autoList = GAMES.filter((g) => auto[g.id]);
  const [play, setPlay] = useState(null);   // {kind: 'quiz'|'game'|'auto', id}
  const [focus, setFocus] = useState(null);
  const read = (sec) => { setPlay(null); setFocus(sec); };
  const quit = <button type="button" className="pd-cc-ghost pd-cc-quit" onClick={() => setPlay(null)}><ChevronLeft size={15} /> رجوع للصفحة</button>;
  if (play) {
    const b = page.blocks.find((x) => x.id === play.id);
    if (play.kind === 'quiz' && b) return <div className="pd-cc" dir="rtl"><Quiz title={b.t || 'أسئلة'} qs={quizQs(b)} onDone={() => setPlay(null)} />{quit}</div>;
    if (play.kind === 'game' && b) return <div className="pd-cc" dir="rtl">{PLAYERS[b.g]({ items: gameItems(b), onExit: () => setPlay(null) })}{quit}</div>;
    if (play.kind === 'auto' && auto[play.id]) return <div className="pd-cc" dir="rtl">{PLAYERS[play.id]({ items: auto[play.id], onExit: () => setPlay(null), onRead: read })}{quit}</div>;
  }
  // notes sections that follow each other are drawn together (one load of the notes format)
  const runs = [];
  page.blocks.forEach((b) => {
    if (b.k === 'sec') { const s = ch.sections.find((x) => x.id === b.id); if (!s || !s.blocks.length) return; const last = runs[runs.length - 1]; if (last && last.k === 'secs') last.list.push(s); else runs.push({ k: 'secs', id: b.id, list: [s] }); } else runs.push(b);
  });
  return (
    <div className="pd-cc pd-np" dir="rtl">
      <header className="pd-cc-top">
        <span className="pd-cc-ic"><TwIcon e={page.icon} size={26} /></span>
        <div style={{ flex: 1, minWidth: 0 }}><h1>{page.title || 'صفحة جديدة'}</h1>{page.en && <small dir="ltr">{page.en}</small>}</div>
      </header>
      {page.sub && <p className="pd-cc-sub">{page.sub}</p>}
      {runs.map((b) => {
        if (b.k === 'secs') return <Notes key={b.id} secs={b.list} loadNotes={loadNotes} focus={focus} />;
        if (b.k === 'quiz') { const n = quizQs(b).length; return n ? <button key={b.id} type="button" className="pd-np-card" onClick={() => setPlay({ kind: 'quiz', id: b.id })}><ListChecks size={22} /><span><b>{b.t || 'اختبر حالك'}</b><small>{n} سؤال</small></span><Play size={18} /></button> : null; }
        if (b.k === 'game') { const n = gameItems(b).length, f = GAME_FORMS[b.g]; return f && n >= f.min ? <button key={b.id} type="button" className="pd-np-card" onClick={() => setPlay({ kind: 'game', id: b.id })}><Gamepad2 size={22} /><span><b>{b.t || f.name}</b><small>{f.name} · {n}</small></span><Play size={18} /></button> : null; }
        if (b.k === 'mol') return (b.mols || []).length ? <div key={b.id} className="pd-np-mol"><Mol3D mols={b.mols} /></div> : null;
        if (b.k === 'img') return /^https:\/\//.test(b.u || '') ? <figure key={b.id} className="pd-np-img"><img src={b.u} alt={b.cap || ''} loading="lazy" referrerPolicy="no-referrer" />{b.cap && <figcaption>{b.cap}</figcaption>}</figure> : null;
        if (b.k === 'link') return b.t && /^\//.test(b.to || '') ? (preview ? <span key={b.id} className="pd-cc-go pd-np-link">{b.t}</span> : <Link key={b.id} className="pd-cc-go pd-np-link" to={b.to}>{b.t}</Link>) : null;
        return null;
      })}
      {autoList.length > 0 && (
        <section className="pd-np-auto">
          <h2><Gamepad2 size={18} /> ألعاب من هالصفحة</h2>
          <div className="pd-cc-stages">{autoList.map((g) => <button key={g.id} type="button" onClick={() => setPlay({ kind: 'auto', id: g.id })}><b>{g.name}</b><small>{auto[g.id].length} {g.sub}</small></button>)}</div>
        </section>
      )}
      {preview && <p className="pd-cc-dim" style={{ textAlign: 'center' }}><RotateCcw size={13} /> معاينة: هيك بتبين للطلاب.</p>}
    </div>
  );
}
