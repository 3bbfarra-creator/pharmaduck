import React, { useEffect, useState } from 'react';
import DuckKey from '@/components/DuckKey.jsx';
import { Presentation, LoaderCircle, ArrowUp, ArrowDown, X, Plus, Download, RotateCcw, Check, Eye, EyeOff, ListOrdered, Settings2, FileText, LogIn, ChevronLeft, ChevronRight, FileDown, Pencil } from 'lucide-react';
import { askDuck } from '@/lib/duck';
import { countQ } from '@/lib/duckTools';
import NoteLine from '@/components/DuckNote';
import { N_OPTS, LANGS, AUDS, DETAIL, THEMES, THEME_KEYS, SHOW, pOf, costOf, outlineQ, lacks, lackQ, fillQ, idsOf, jsonOf, planOf, chunksOf, fillOf, sid, keptOf } from '@/lib/duckDeck';
import { DECK, desOf } from '@/lib/duckDesigns';

/* «برزنتيشن» card in «Quack» (lib/duckDeck.js tells the steps). `d` is the deck as the chat keeps it (a message
   { deck }), `set(fn)` changes it there, so it is saved with the chat. `docFor(q)` gives the file sent with the request,
   while the page is open (a file is never kept in the chat). Each request to the worker costs one question of the day. */
const ERRS = ['limit', 'guest', 'ownout', 'day', 'net'];

function Chips({ v, opts, on, label, dis }) {
  return (
    <div className="pd-dkd-chips" role="radiogroup">
      {opts.map(([k, txt]) => (
        <button type="button" key={k} role="radio" aria-checked={v === k} className={v === k ? 'on' : ''} onClick={() => on(k)} disabled={dis}>{txt}</button>
      ))}
      {label && <small>{label}</small>}
    </div>
  );
}

export default function DuckDeck({ d, set, busy, setBusy, route, docFor, t, en, onSignIn }) {
  const [say, setSay] = useState('');      // what is happening now
  const [err, setErr] = useState('');
  const [dl, setDl] = useState('');        // '' | 'wait' | 'bad'
  const T = (k) => t('duck.deck.' + k);
  const up = (o) => set((x) => ({ ...x, ...(typeof o === 'function' ? o(x) : o) }));
  const fail = (x) => { setErr(x && ERRS.includes(x.code) ? x.code : x && ['bad', 'nosrc'].includes(x.code) ? x.code : 'busy'); };

  const makePlan = async () => {
    if (busy || d.topic.trim().length < 2) return;
    setBusy(true); setErr(''); setSay(T('planning'));
    try {
      const doc = docFor(d.topic) || {};
      const ids = await idsOf(d, '', route);
      const r = await askDuck(outlineQ(d), route, [], { mode: 'deck', ids, find: d.topic, ...doc });
      let plan = planOf(jsonOf(r.a), d);
      if (!plan) {   // once more: a free model sometimes writes words around its JSON
        const r2 = await askDuck(outlineQ(d) + '\n\nJSON فقط.', route, [], { mode: 'deck', ids, find: d.topic, ...doc });
        plan = planOf(jsonOf(r2.a), d);
      }
      if (!plan) { const e = new Error('bad'); e.code = 'bad'; throw e; }
      // a plan on drugs that leaves a main part out is asked for once more; when that fails, the first one stays
      const no = lacks(plan);
      if (no.length) {
        try { const p2 = planOf(jsonOf((await askDuck(outlineQ(d) + lackQ(no), route, [], { mode: 'deck', ids, find: d.topic, ...doc })).a), d); if (p2 && lacks(p2).length < no.length) plan = p2; } catch { /* the first */ }
      }
      up({ st: 'plan', plan, slides: {}, hid: [], left: r.left });
    } catch (x) { fail(x); }
    setSay(''); setBusy(false);
  };

  const build = async () => {
    if (busy || !d.plan) return;
    setBusy(true); setErr('');
    let cur = { ...d, rev: undefined, nosrc: [] };
    up({ st: 'build', rev: undefined, nosrc: [] });
    try {
      const chunks = chunksOf(cur);
      const all = cur.plan.slides.length;
      for (const pos of chunks) {
        const done = Object.keys(cur.slides).filter((i) => cur.plan.slides.some((p) => p.i === i)).length;
        setSay(T('writing').replace('{k}', done + 1).replace('{n}', all));
        const doc = docFor(cur.topic + ' ' + pos.map((k) => cur.plan.slides[k].t).join(' ')) || {};
        const ids = await idsOf(cur, pos.map((k) => cur.plan.slides[k].t).join(' '), route);
        let got = {}, rev = null;
        for (let tries = 0; tries < 2 && !Object.keys(got).length; tries++) {
          const r = await askDuck(fillQ(cur, pos) + (tries ? '\n\nJSON فقط.' : ''), route, [], { mode: 'deckfill', lang: cur.lang, ids, find: cur.topic, ...doc });
          got = fillOf(jsonOf(r.a), pos, cur.plan, r.src);
          // each point was checked against its source (the worker's duckProof.js); a slide with nothing proven is left out
          rev = (r.chk && r.chk.rev) || null;
          if (rev) cur = { ...cur, rev: { out: ((cur.rev || {}).out || 0) + (rev.out || 0), un: ((cur.rev || {}).un || 0) + (rev.n && !rev.by ? 1 : 0) } };
          if (rev && rev.cut) { const no = pos.map((k) => cur.plan.slides[k]).filter((p) => !got[p.i]).map((p) => p.i); cur = { ...cur, nosrc: Array.from(new Set([...(cur.nosrc || []), ...no])) }; if (!Object.keys(got).length) break; }
          if (typeof r.left === 'number') cur = { ...cur, left: r.left };
          // numbers the sources never say (workers/transfer/src/duckTrust.js numCheck): listed on the card to check
          if (r.chk && r.chk.nums && r.chk.nums.length) cur = { ...cur, nums: Array.from(new Set([...(cur.nums || []), ...r.chk.nums.map((x) => x.n)])).slice(0, 20) };
        }
        if (!Object.keys(got).length && !(rev && rev.cut)) { const e = new Error('bad'); e.code = 'bad'; throw e; }
        cur = { ...cur, slides: { ...cur.slides, ...got } };
        const add = got, left = cur.left, nums = cur.nums;
        up((x) => ({ slides: { ...x.slides, ...add }, left, rev: cur.rev, nosrc: cur.nosrc, ...(nums ? { nums } : {}) }));
      }
      if (!Object.keys(cur.slides).length) { const e = new Error('nosrc'); e.code = 'nosrc'; throw e; }
      up({ st: 'done' });
    } catch (x) { fail(x); up({ st: Object.keys(cur.slides).length ? 'done' : 'plan' }); }
    setSay(''); setBusy(false);
  };

  // the downloads: 'pdf' and 'pics' are the slides drawn in the site's look (lib/deckDraw.js), 'edit' the editable one
  const download = async (kind) => {
    setDl(kind);
    try {
      if (kind === 'edit') await (await import('@/lib/deckPptx')).buildPptx(d);
      else { const m = await import('@/lib/deckDraw'); await (kind === 'pdf' ? m.downloadPdf(d) : m.downloadPptxPics(d)); }
      setDl('');
    } catch { setDl('bad'); }
  };
  // the preview: the same drawing, small, redrawn a moment after each change
  const [pv, setPv] = useState([]);
  const [at, setAt] = useState(0);
  const look = JSON.stringify([d.st, d.plan, d.slides, d.hid, d.show, d.theme, d.des, d.lang, d.who]);
  useEffect(() => {
    if (d.st !== 'done' || !d.plan) return undefined;
    let live = true;
    const k = setTimeout(async () => {
      try {
        const { drawDeck } = await import('@/lib/deckDraw');
        const pages = await drawDeck(d, 0.5);
        if (live) setPv(pages.map((p) => p.canvas.toDataURL('image/jpeg', 0.82)));
      } catch { /* the list below still shows everything */ }
    }, 350);
    return () => { live = false; clearTimeout(k); };
  }, [look]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = Math.min(at, Math.max(0, pv.length - 1));

  // the plan's edits
  const ed = (fn) => up((x) => { const slides = fn(x.plan.slides.slice()); return { plan: { ...x.plan, slides } }; });
  const rename = (k, v) => up((x) => {
    const p = x.plan.slides[k];
    const slides = x.plan.slides.slice(); slides[k] = { ...p, t: v };
    const built = { ...x.slides }; delete built[p.i];   // a new title is written again
    return { plan: { ...x.plan, slides }, slides: built };
  });
  const move = (k, by) => ed((s) => { const j = k + by; if (j < 0 || j >= s.length) return s; [s[k], s[j]] = [s[j], s[k]]; return s; });
  const drop = (k) => ed((s) => (s.length > 2 ? s.filter((_, j) => j !== k) : s));
  const add = () => ed((s) => (s.length < 20 ? [...s, { i: sid(), t: '', k: 'body' }] : s));
  // hiding (owner: «لو الطالب ما بده تفاصيل معينة تبين يقدر يشيلها»): a point, a slide, or a whole kind of thing
  const hid = new Set(d.hid || []);
  const toggle = (key) => up((x) => { const h = new Set(x.hid || []); if (h.has(key)) h.delete(key); else h.add(key); return { hid: Array.from(h) }; });
  const unhide = (i) => up((x) => ({ hid: (x.hid || []).filter((k) => k !== `s${i}` && !k.startsWith(`p${i}.`)) }));
  const show = (k) => up((x) => ({ show: { ...x.show, [k]: !x.show[k] } }));

  const docGone = d.doc && !docFor('');
  const head = (
    <p className="pd-dkc-plan-h"><Presentation size={18} aria-hidden="true" /><span><b dir="auto">{(d.plan && d.plan.title) || d.topic || T('title')}</b><small>{T('title')}</small></span></p>
  );
  const revBox = d.rev && (d.rev.out > 0 || d.rev.un > 0) && <p className="pd-dk-dim">{t(d.rev.out > 0 ? 'duck.trust.revOut' : 'duck.trust.revUn')}</p>;
  const gone = d.plan ? d.plan.slides.filter((p) => (d.nosrc || []).includes(p.i) && !d.slides[p.i]) : [];
  const lost = gone.length > 0 && <p className="pd-dk-dim" dir="auto">{t('duck.trust.lost').replace('{x}', gone.map((p) => p.t).join('، '))}</p>;
  const numsBox = d.nums && d.nums.length > 0 && <p className="pd-dk-dim pd-dk-numw" dir="auto">{t('duck.trust.numsTool').replace('{x}', d.nums.join('، '))}</p>;
  const errBox = err && (
    <div className="pd-dkd-err">
      <span>{err === 'bad' ? T('bad') : err === 'nosrc' ? t('duck.trust.nosrc') : t('duck.err.' + err)}</span>
      {err === 'guest' && <button type="button" onClick={onSignIn}><LogIn size={14} />{t('duck.signin')}</button>}
      {(err === 'guest' || err === 'limit') && <DuckKey t={t} />}
    </div>
  );
  const wait = say && <p className="pd-dkd-say"><LoaderCircle size={15} className="pd-dk-spin" aria-hidden="true" />{say}</p>;

  if (d.st === 'setup') {
    return (
      <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
        {head}
        <p className="pd-dk-dim">{T('setupSay')}</p>
        <label className="pd-dkd-f"><span>{T('topic')}</span>
          <input value={d.topic} onChange={(e) => up({ topic: e.target.value.slice(0, 140) })} placeholder={T('topicPh')} dir="auto" disabled={busy} />
        </label>
        <NoteLine d={d} up={up} t={t} busy={busy} />
        {d.doc && <p className="pd-dkd-doc"><FileText size={14} aria-hidden="true" /><span dir="auto">{docGone ? T('docGone') : T('fromDoc').replace('{n}', d.doc)}</span></p>}
        <div className="pd-dkd-f"><span>{T('n')}</span><Chips v={d.n} opts={(N_OPTS.includes(d.n) ? N_OPTS : [...N_OPTS, d.n].sort((a, z) => a - z)).map((n) => [n, String(n)])} on={(n) => up({ n })} dis={busy} /></div>
        <div className="pd-dkd-f"><span>{T('lang')}</span><Chips v={d.lang} opts={LANGS.map((k) => [k, T('lang_' + k)])} on={(lang) => up({ lang })} dis={busy} /></div>
        <div className="pd-dkd-f"><span>{T('aud')}</span><Chips v={d.aud} opts={AUDS.map((k) => [k, T('aud_' + k)])} on={(aud) => up({ aud })} dis={busy} /></div>
        <div className="pd-dkd-f"><span>{T('det')}</span><Chips v={d.det} opts={Object.keys(DETAIL).map((k) => [k, T('det_' + k)])} on={(det) => up({ det })} dis={busy} /></div>
        <label className="pd-dkd-f"><span>{T('who')}</span>
          <input value={d.who} onChange={(e) => up({ who: e.target.value.slice(0, 80) })} placeholder={T('whoPh')} dir="auto" disabled={busy} />
        </label>
        {errBox}{wait}
        <div className="pd-dkc-acts">
          <button type="button" className="go" onClick={makePlan} disabled={busy || d.topic.trim().length < 2}><ListOrdered size={14} />{T('makePlan')}</button>
        </div>
        <p className="pd-dk-dim">{T('cost').replace('{q}', countQ(costOf(d.n), en))}</p>
      </div>
    );
  }

  if (d.st === 'plan') {
    const p = d.plan;
    const need = chunksOf(d).length;
    return (
      <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
        {head}
        <p className="pd-dk-dim">{T('planSay')}</p>
        <NoteLine d={d} up={up} t={t} busy={busy} />
        <label className="pd-dkd-f"><span>{T('dTitle')}</span>
          <input value={p.title} onChange={(e) => up((x) => ({ plan: { ...x.plan, title: e.target.value.slice(0, 140) } }))} dir="auto" disabled={busy} />
        </label>
        <label className="pd-dkd-f"><span>{T('dSub')}</span>
          <input value={p.sub} onChange={(e) => up((x) => ({ plan: { ...x.plan, sub: e.target.value.slice(0, 160) } }))} dir="auto" disabled={busy} />
        </label>
        <ol className="pd-dkd-out">
          {p.slides.map((s, k) => (
            <li key={s.i} className={d.slides[s.i] ? 'ok' : ''}>
              <b>{k + 1}</b>
              <input value={s.t} onChange={(e) => rename(k, e.target.value.slice(0, 120))} dir="auto" disabled={busy} aria-label={T('slideT').replace('{n}', k + 1)} placeholder={T('newSlide')} />
              <button type="button" onClick={() => move(k, -1)} disabled={busy || k === 0} aria-label={T('up')}><ArrowUp size={14} /></button>
              <button type="button" onClick={() => move(k, 1)} disabled={busy || k === p.slides.length - 1} aria-label={T('down')}><ArrowDown size={14} /></button>
              <button type="button" onClick={() => drop(k)} disabled={busy || p.slides.length <= 2} aria-label={T('del')}><X size={14} /></button>
            </li>
          ))}
        </ol>
        <div className="pd-dkc-acts">
          <button type="button" onClick={add} disabled={busy || p.slides.length >= 20}><Plus size={14} />{T('add')}</button>
          <button type="button" onClick={() => up({ st: 'setup' })} disabled={busy}><Settings2 size={14} />{T('back')}</button>
        </div>
        {errBox}{wait}
        <div className="pd-dkc-acts">
          <button type="button" className="go" onClick={build} disabled={busy || p.slides.some((s) => !s.t.trim())}><Presentation size={14} />{need ? T('build').replace('{n}', p.slides.length) : T('toSlides')}</button>
          {!need && <button type="button" onClick={() => up({ st: 'done' })} disabled={busy}><Eye size={14} />{T('toSlides')}</button>}
        </div>
        {need > 0 && <p className="pd-dk-dim">{T('costFill').replace('{q}', countQ(need, en))}</p>}
      </div>
    );
  }

  // 'build' and 'done': the slides, what shows, and the download
  const kept = d.plan ? keptOf(d) : [];
  const missing = d.plan ? chunksOf(d).length : 0;
  return (
    <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
      {head}{revBox}{lost}{numsBox}
      {d.st === 'done' && <p className="pd-dk-dim">{T('doneSay')}</p>}
      <div className="pd-dkd-show">
        <span>{T('showH')}</span>
        <div className="pd-dkd-chips">
          {SHOW.map((k) => (
            <button type="button" key={k} className={d.show[k] ? 'on' : ''} aria-pressed={!!d.show[k]} onClick={() => show(k)}>
              {d.show[k] ? <Check size={13} aria-hidden="true" /> : <EyeOff size={13} aria-hidden="true" />}{T('show_' + k)}
            </button>
          ))}
        </div>
      </div>
      {d.st === 'done' && pv.length > 0 && (
        <div className="pd-dkd-pv">
          <img src={pv[cur]} alt={T('pvAlt').replace('{k}', cur + 1).replace('{n}', pv.length)} />
          <div className="pd-dkd-pvbar" dir="ltr">
            <button type="button" onClick={() => setAt(Math.max(0, cur - 1))} disabled={cur === 0} aria-label={T('prev')}><ChevronLeft size={16} /></button>
            <span>{cur + 1} / {pv.length}</span>
            <button type="button" onClick={() => setAt(Math.min(pv.length - 1, cur + 1))} disabled={cur >= pv.length - 1} aria-label={T('next')}><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
      {d.st === 'done' && <p className="pd-dk-dim">{T('editSay')}</p>}
      <div className="pd-dkd-slides">
        {d.show.cover && (
          <div className="pd-dkd-slide cover">
            <b dir="auto">{d.plan.title}</b>
            {d.plan.sub && <span dir="auto">{d.plan.sub}</span>}
            {d.who && <small dir="auto">{d.who}</small>}
          </div>
        )}
        {d.plan.slides.map((p, k) => {
          const s = d.slides[p.i];
          if (!s) return <div key={p.i} className="pd-dkd-slide wait"><em>{k + 1}</em><b dir="auto">{p.t}</b><small>{d.st === 'build' ? T('soon') : T('notYet')}</small></div>;
          if (p.k === 'sum' && !d.show.sum) return null;
          if (hid.has(`s${p.i}`)) {
            return (
              <div key={p.i} className="pd-dkd-slide gone">
                <em>{k + 1}</em><b dir="auto">{s.t}</b>
                <button type="button" onClick={() => unhide(p.i)}><RotateCcw size={13} />{T('bring')}</button>
              </div>
            );
          }
          const nHid = s.pts.filter((_, j) => hid.has(`p${p.i}.${j}`)).length;
          const pic = d.show.pics && s.refs.map((r) => r.im).find(Boolean);
          return (
            <div key={p.i} className="pd-dkd-slide">
              <div className="pd-dkd-top">
                {d.show.num && <em>{k + 1}</em>}
                <b dir="auto">{s.t}</b>
                <button type="button" onClick={() => toggle(`s${p.i}`)} aria-label={T('hideSlide')} title={T('hideSlide')}><EyeOff size={15} /></button>
              </div>
              <div className="pd-dkd-body">
                <ul>
                  {s.pts.map((x, j) => (hid.has(`p${p.i}.${j}`) ? null : (
                    <li key={j}><span dir="auto">{pOf(x).h && <b dir="auto">{pOf(x).h}</b>}{pOf(x).h && pOf(x).t ? ' ' : ''}{pOf(x).t}</span><button type="button" onClick={() => toggle(`p${p.i}.${j}`)} aria-label={T('hidePt')} title={T('hidePt')}><X size={13} /></button></li>
                  )))}
                </ul>
                {pic && <img src={pic[0]} alt={pic[1] || pic[2] || ''} loading="lazy" />}
              </div>
              {nHid > 0 && <button type="button" className="pd-dkd-back" onClick={() => unhide(p.i)}><RotateCcw size={13} />{T('bringPts').replace('{n}', nHid)}</button>}
              {d.show.notes && s.notes && <details><summary>{T('notes')}</summary><p dir="auto">{s.notes}</p></details>}
              {d.show.src && s.refs.length > 0 && <small className="pd-dkd-src" dir="auto">{T('src')}: {Array.from(new Set(s.refs.map((r) => (r.k === 'lib' ? r.c : r.s)))).join(' · ')}</small>}
            </div>
          );
        })}
        {d.show.refs && kept.some((x) => x.s.refs.length) && <div className="pd-dkd-slide cover small"><b>{T('refs')}</b></div>}
      </div>
      {errBox}{wait}
      {d.st === 'done' && (
        <>
          <div className="pd-dkd-f"><span>{T('theme')}</span>
            <div className="pd-dkd-chips">
              {THEME_KEYS.map((k) => (
                <button type="button" key={k} className={(d.theme === 'navy' ? 'dusk' : d.theme) === k ? 'on' : ''} aria-pressed={d.theme === k} onClick={() => up({ theme: k })}>
                  <i style={{ background: '#' + THEMES[k].bg, borderColor: '#' + THEMES[k].accent }} aria-hidden="true" />{T('theme_' + k)}
                </button>
              ))}
            </div>
          </div>
          <div className="pd-dkd-f"><span>{T('design')}</span>
            <div className="pd-dkd-chips">
              {DECK.map((k) => <button type="button" key={k} className={desOf('deck', d.des) === k ? 'on' : ''} aria-pressed={desOf('deck', d.des) === k} onClick={() => up({ des: k })}>{t('duck.des.' + k)}</button>)}
            </div>
          </div>
          <div className="pd-dkc-acts">
            <button type="button" className="go" onClick={() => download('pdf')} disabled={!!dl && dl !== 'bad' || !kept.length}>
              {dl === 'pdf' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <FileDown size={14} />}{T('dlPdf')}
            </button>
            <button type="button" className="go" onClick={() => download('pics')} disabled={!!dl && dl !== 'bad' || !kept.length}>
              {dl === 'pics' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <Download size={14} />}{T('dlPics')}
            </button>
            <button type="button" onClick={() => download('edit')} disabled={!!dl && dl !== 'bad' || !kept.length}>
              {dl === 'edit' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <Pencil size={14} />}{T('dlEdit')}
            </button>
            <button type="button" onClick={() => up({ st: 'plan' })} disabled={busy}><ListOrdered size={14} />{T('editPlan')}</button>
            {missing > 0 && <button type="button" onClick={build} disabled={busy}><RotateCcw size={14} />{T('goOn')}</button>}
          </div>
          {dl === 'bad' && <p className="pd-dkd-err"><span>{T('dlBad')}</span></p>}
          <p className="pd-dk-dim">{T('dlSay')}</p>
          <p className="pd-dk-dim">{T('kept').replace('{n}', kept.length + (d.show.cover ? 1 : 0) + (d.show.refs && kept.some((x) => x.s.refs.length) ? 1 : 0))}</p>
        </>
      )}
    </div>
  );
}
