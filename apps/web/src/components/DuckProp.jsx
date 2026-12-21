import React, { useState } from 'react';
import { FlaskConical, LoaderCircle, LogIn, Search, ShieldCheck, ShieldAlert, ShieldX, ExternalLink, Check, Plus, Settings2, BookOpen, ChevronDown, ChevronUp, Sparkles, RotateCcw } from 'lucide-react';
import { askDuck } from '@/lib/duck';
import { DESIGNS, MIN_STUDIES, titleQ, titlesOf, jsonOf, signedIn, checkTitles, findStudies, getStudy, scholarUrl, googleUrl, studyUrl, byline } from '@/lib/duckProp';

/* «بروبوزال» card (lib/duckProp.js tells the steps). `d` is the proposal as the chat keeps it ({ prop }), `set(fn)`
   changes it there. Only the title suggestions cost a question; the database searches are counted apart. */
const ERRS = ['limit', 'guest', 'net'];

function Chips({ v, opts, on, dis }) {
  return (
    <div className="pd-dkd-chips" role="radiogroup">
      {opts.map(([k, txt]) => <button type="button" key={k} role="radio" aria-checked={v === k} className={v === k ? 'on' : ''} onClick={() => on(k)} disabled={dis}>{txt}</button>)}
    </div>
  );
}
const MARK = { free: ShieldCheck, near: ShieldAlert, same: ShieldX, err: ShieldAlert };

export default function DuckProp({ d, set, busy, setBusy, route, t, onSignIn }) {
  const [say, setSay] = useState('');
  const [err, setErr] = useState('');
  const [open, setOpen] = useState('');       // the study whose abstract shows
  const [ref, setRef] = useState('');
  const [mine, setMine] = useState('');        // a title the student writes
  const T = (k) => t('duck.prop.' + k);
  const up = (o) => set((x) => ({ ...x, ...(typeof o === 'function' ? o(x) : o) }));
  const fail = (x) => setErr(x && ERRS.includes(x.code) ? x.code : x && ['bad', 'ref', 'none'].includes(x.code) ? x.code : 'busy');
  const run = async (what, fn) => {
    if (busy) return;
    setBusy(true); setErr(''); setSay(what);
    try { await fn(); } catch (x) { fail(x); }
    setSay(''); setBusy(false);
  };

  const suggest = () => run(T('suggesting'), async () => {
    let got = null, left;
    for (let k = 0; k < 2 && !got; k++) {
      const r = await askDuck(titleQ(d) + (k ? '\n\nJSON only.' : ''), route, [], { mode: 'ptitle', ids: [], find: d.topic });
      got = titlesOf(jsonOf(r.a)); left = r.left;
    }
    if (!got) { const e = new Error('bad'); e.code = 'bad'; throw e; }
    up({ st: 'title', titles: got.titles, keys: got.keys, rq: got.rq, title: '', chk: {}, left });
    // each title is looked up at once
    const r = await checkTitles(got.titles.map((x) => x.en));
    up((x) => ({ chk: { ...x.chk, ...Object.fromEntries(got.titles.map((g, k) => [g.en, r.rows[k]])) } }));
  });
  const checkOne = (en) => run(T('checking'), async () => {
    const r = await checkTitles([en]);
    up((x) => ({ chk: { ...x.chk, [en]: r.rows[0] } }));
  });
  const addMine = () => {
    const v = mine.trim();
    if (v.length < 10) return;
    up((x) => ({ titles: [...x.titles, { t: v, en: v, own: 1 }], title: v }));
    setMine('');
    checkOne(v);
  };
  const find = (page) => run(T('finding'), async () => {
    const r = await findStudies(d.keys, page);
    up((x) => {
      const have = new Set(x.found.map((s) => s.k));
      return { st: 'studies', page, found: [...x.found, ...r.list.filter((s) => !have.has(s.k))] };
    });
  });
  const addRef = () => run(T('adding'), async () => {
    const r = await getStudy(ref.trim());
    up((x) => (x.found.some((s) => s.k === r.s.k) ? { pick: Array.from(new Set([...x.pick, r.s.k])) } : { found: [r.s, ...x.found], pick: [...x.pick, r.s.k] }));
    setRef('');
  });
  const toggle = (k) => up((x) => ({ pick: x.pick.includes(k) ? x.pick.filter((y) => y !== k) : [...x.pick, k] }));

  const head = (
    <p className="pd-dkc-plan-h"><FlaskConical size={18} aria-hidden="true" /><span><b dir="auto">{d.title || d.topic || T('title')}</b><small>{T('title')}</small></span></p>
  );
  const errBox = err && (
    <div className="pd-dkd-err">
      <span>{err === 'bad' || err === 'ref' || err === 'none' ? T('err_' + err) : t('duck.err.' + err)}</span>
      {err === 'guest' && <button type="button" onClick={onSignIn}><LogIn size={14} />{t('duck.signin')}</button>}
    </div>
  );
  const wait = say && <p className="pd-dkd-say"><LoaderCircle size={15} className="pd-dk-spin" aria-hidden="true" />{say}</p>;

  // only for a signed-in student
  if (!signedIn()) {
    return (
      <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
        {head}
        <p className="pd-dk-dim">{T('needAcct')}</p>
        <div className="pd-dkc-acts"><button type="button" className="go" onClick={onSignIn}><LogIn size={14} />{t('duck.signin')}</button></div>
      </div>
    );
  }

  if (d.st === 'setup') {
    return (
      <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
        {head}
        <p className="pd-dk-dim">{T('setupSay')}</p>
        <label className="pd-dkd-f"><span>{T('topic')}</span>
          <input value={d.topic} onChange={(e) => up({ topic: e.target.value.slice(0, 200) })} placeholder={T('topicPh')} dir="auto" disabled={busy} />
        </label>
        <label className="pd-dkd-f"><span>{T('pop')}</span>
          <input value={d.pop} onChange={(e) => up({ pop: e.target.value.slice(0, 120) })} placeholder={T('popPh')} dir="auto" disabled={busy} />
        </label>
        <label className="pd-dkd-f"><span>{T('place')}</span>
          <input value={d.place} onChange={(e) => up({ place: e.target.value.slice(0, 120) })} placeholder={T('placePh')} dir="auto" disabled={busy} />
        </label>
        <div className="pd-dkd-f"><span>{T('design')}</span><Chips v={d.design} opts={DESIGNS.map((k) => [k, T('d_' + k)])} on={(design) => up({ design })} dis={busy} /></div>
        <div className="pd-dkd-f"><span>{T('lang')}</span><Chips v={d.lang} opts={[['en', 'English'], ['ar', 'عربي']]} on={(lang) => up({ lang })} dis={busy} /></div>
        {errBox}{wait}
        <div className="pd-dkc-acts">
          <button type="button" className="go" onClick={suggest} disabled={busy || d.topic.trim().length < 3}><Sparkles size={14} />{T('suggest')}</button>
        </div>
        <p className="pd-dk-dim">{T('cost')}</p>
      </div>
    );
  }

  if (d.st === 'title') {
    return (
      <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
        {head}
        <p className="pd-dk-dim">{T('titleSay')}</p>
        <div className="pd-dkp-titles" role="radiogroup">
          {d.titles.map((x) => {
            const c = d.chk[x.en];
            const Ico = c ? MARK[c.v] || ShieldAlert : null;
            return (
              <div key={x.en} className={'pd-dkp-t' + (d.title === x.t ? ' on' : '') + (c ? ' ' + c.v : '')}>
                <button type="button" role="radio" aria-checked={d.title === x.t} onClick={() => up({ title: x.t, titleEn: x.en })} disabled={busy || (c && c.v === 'same')}>
                  <span dir="auto">{x.t}</span>
                  {x.t !== x.en && <small dir="ltr">{x.en}</small>}
                </button>
                <p className="pd-dkp-chk">
                  {c ? <><Ico size={14} aria-hidden="true" />{T('v_' + c.v)}</> : <><LoaderCircle size={13} className="pd-dk-spin" aria-hidden="true" />{T('v_wait')}</>}
                  {c && c.hit && c.hit.url && <a href={c.hit.url} target="_blank" rel="noopener noreferrer" dir="auto">{c.hit.t.slice(0, 90)}{c.hit.y ? ` (${c.hit.y})` : ''}</a>}
                </p>
                <p className="pd-dkp-links">
                  <a href={scholarUrl(x.en)} target="_blank" rel="noopener noreferrer"><ExternalLink size={12} />Google Scholar</a>
                  <a href={googleUrl(x.en)} target="_blank" rel="noopener noreferrer"><ExternalLink size={12} />Google</a>
                </p>
              </div>
            );
          })}
        </div>
        <label className="pd-dkd-f"><span>{T('mine')}</span>
          <span className="pd-dkp-row">
            <input value={mine} onChange={(e) => setMine(e.target.value.slice(0, 300))} placeholder={T('minePh')} dir="auto" disabled={busy} />
            <button type="button" onClick={addMine} disabled={busy || mine.trim().length < 10}><Check size={14} /></button>
          </span>
        </label>
        {d.rq && <div className="pd-dkp-rq"><b>{T('rq')}</b><p dir="auto">{d.rq}</p></div>}
        <label className="pd-dkd-f"><span>{T('keys')}</span>
          <input value={d.keys.join(' ; ')} onChange={(e) => up({ keys: e.target.value.split(';').map((x) => x.trim()).slice(0, 4) })} dir="ltr" disabled={busy} />
        </label>
        {errBox}{wait}
        <div className="pd-dkc-acts">
          <button type="button" className="go" onClick={() => find(1)} disabled={busy || !d.title || !d.keys.filter(Boolean).length}><Search size={14} />{T('find')}</button>
          <button type="button" onClick={suggest} disabled={busy}><RotateCcw size={14} />{T('again')}</button>
          <button type="button" onClick={() => up({ st: 'setup' })} disabled={busy}><Settings2 size={14} />{T('back')}</button>
        </div>
        <p className="pd-dk-dim">{T('titleNote')}</p>
      </div>
    );
  }

  // 'studies'
  const n = d.pick.length;
  return (
    <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
      {head}
      <p className={'pd-dkp-count' + (n >= MIN_STUDIES ? ' ok' : '')}><BookOpen size={15} aria-hidden="true" />{T('count').replace('{n}', n).replace('{m}', MIN_STUDIES)}</p>
      <p className="pd-dk-dim">{T('studySay')}</p>
      <ul className="pd-dkp-list">
        {d.found.map((s) => {
          const on = d.pick.includes(s.k), show = open === s.k;
          return (
            <li key={s.k} className={on ? 'on' : ''}>
              <button type="button" className="pd-dkp-box" role="checkbox" aria-checked={on} onClick={() => toggle(s.k)} aria-label={s.t}>{on && <Check size={14} />}</button>
              <div>
                <b dir="ltr">{s.t}</b>
                <small dir="ltr">{byline(s)}</small>
                <span className="pd-dkp-acts">
                  <button type="button" onClick={() => setOpen(show ? '' : s.k)}>{show ? <ChevronUp size={13} /> : <ChevronDown size={13} />}{T('abstract')}</button>
                  {studyUrl(s) && <a href={studyUrl(s)} target="_blank" rel="noopener noreferrer"><ExternalLink size={12} />{s.pmid ? 'PubMed' : 'DOI'}</a>}
                </span>
                {show && <p className="pd-dkp-ab" dir="ltr">{s.ab}</p>}
              </div>
            </li>
          );
        })}
      </ul>
      {errBox}{wait}
      <div className="pd-dkc-acts">
        <button type="button" onClick={() => find(d.page + 1)} disabled={busy || d.page >= 5}><Plus size={14} />{T('more')}</button>
        <button type="button" onClick={() => up({ st: 'title' })} disabled={busy}><Settings2 size={14} />{T('backTitle')}</button>
      </div>
      <label className="pd-dkd-f"><span>{T('ref')}</span>
        <span className="pd-dkp-row">
          <input value={ref} onChange={(e) => setRef(e.target.value.slice(0, 200))} placeholder="10.1186/… · 31234567" dir="ltr" disabled={busy} />
          <button type="button" onClick={addRef} disabled={busy || ref.trim().length < 5}><Plus size={14} /></button>
        </span>
      </label>
      <p className="pd-dk-dim">{n >= MIN_STUDIES ? T('next') : T('need').replace('{n}', MIN_STUDIES - n)}</p>
    </div>
  );
}
