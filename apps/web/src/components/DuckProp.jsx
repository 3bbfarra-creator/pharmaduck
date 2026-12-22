import React, { useState } from 'react';
import { countQ } from '@/lib/duckTools';
import { TriangleAlert, FlaskConical, LoaderCircle, LogIn, Search, ShieldCheck, ShieldAlert, ShieldX, ExternalLink, Check, Plus, Settings2, BookOpen, ChevronDown, ChevronUp, Sparkles, RotateCcw, PenLine, FileDown, FileText, Eye, EyeOff, Calculator } from 'lucide-react';
import { askDuck } from '@/lib/duck';
import { DESIGNS, MIN_STUDIES, titleQ, titlesOf, jsonOf, signedIn, checkTitles, findStudies, getStudy, scholarUrl, googleUrl, studyUrl, byline,
  writeSetup, jobsOf, writeCost, jobQ, jobOf, jobOpt, jobDone, sampleOf, timelineOf, assemble, coverOf, headsOf,
  rqOf, gradeOf, byGrade, picksOk, wideOf, TRIAL, trialGaps, HOLD, sdHints, timeWarn } from '@/lib/duckProp';
import { freshDes } from '@/lib/duckDesigns';
import { DesignChips } from '@/components/DuckPaper.jsx';
import DrawPreview from '@/components/DrawPreview.jsx';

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
const SRC = { pubmed: 'PubMed', europepmc: 'Europe PMC', openalex: 'OpenAlex', wide: 'Europe PMC' };
const MARK = { free: ShieldCheck, near: ShieldAlert, same: ShieldX, err: ShieldAlert };

export default function DuckProp({ d, set, busy, setBusy, route, t, en, onSignIn }) {
  const [say, setSay] = useState('');
  const [err, setErr] = useState('');
  const [open, setOpen] = useState('');       // the study whose abstract shows
  const [ref, setRef] = useState('');
  const [mine, setMine] = useState('');
  const [far, setFar] = useState(false);     // the studies far from the topic show
  const [note, setNote] = useState('');      // a database that did not answer this time        // a title the student writes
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
    up({ st: 'title', titles: got.titles, keys: got.keys, wide: got.wide, core: got.core, rq: got.rq, rqs: got.rqs, title: '', chk: {}, left });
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
    let all = d.found, wide = d.wided || 0;
    const add = (l) => { const have = new Set(all.map((s) => s.k)); all = byGrade([...all, ...l.filter((s) => !have.has(s.k))]); };
    const near = () => all.filter((s) => gradeOf(s) > 0).length;
    const r = await findStudies(d, d.keys, page);
    add(r.list);
    // too few of them are about this: the neighbouring words too, by itself
    const more = wideOf(d);
    while (near() < MIN_STUDIES && wide < more.length) {
      setSay(T('findingWide').replace('{w}', more[wide].join(', ')));
      try { add((await findStudies(d, more[wide], 1)).list); } catch { break; }
      wide++;
    }
    const bad = Object.entries(r.src || {}).filter(([, v]) => String(v).startsWith('err')).map(([k]) => SRC[k] || k);
    setNote([bad.length ? T('srcErr').replace('{s}', bad.join('، ')) : '', !all.length ? T('noneFound') : ''].filter(Boolean).join(' '));
    up({ st: 'studies', page, wided: wide, found: all });
  });
  const addRef = () => run(T('adding'), async () => {
    const r = await getStudy(d, ref.trim());
    up((x) => (x.found.some((s) => s.k === r.s.k) ? { pick: Array.from(new Set([...x.pick, r.s.k])) } : { found: byGrade([r.s, ...x.found]), pick: [...x.pick, r.s.k] }));
    if (gradeOf(r.s) === 0) setNote(T('farPicked'));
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
        {rqOf(d) && <div className="pd-dkp-rq"><b>{T('rq')}</b><p dir="auto">{rqOf(d)}</p></div>}
        <label className="pd-dkd-f"><span>{T('keys')}</span>
          <input value={d.keys.join(' ; ')} onChange={(e) => up({ keys: e.target.value.split(';').map((x) => x.trim()).slice(0, 4), wided: 0 })} dir="ltr" disabled={busy} />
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

  /* ---- stage two: the writing ---- */
  const w = writeSetup(d);
  const upW = (o) => up((x) => ({ w: { ...writeSetup(x), ...o } }));
  const upSS = (o) => upW({ ss: { ...w.ss, ...o } });
  // the requests one after another; each answer is kept at once, so a stop keeps what was written
  const build = (only, again) => run(T('writing'), async () => {
    let cur = d;
    const jobs = only ? [only] : jobsOf(d).filter((j) => !jobDone(d, j));
    up({ st: 'build' });
    for (let k = 0; k < jobs.length; k++) {
      const job = jobs[k];
      setSay(T('writingN').replace('{k}', k + 1).replace('{n}', jobs.length).replace('{what}', T('job_' + job.replace(/\d+$/, ''))));
      let got = null;
      for (let tr = 0; tr < 2 && !got; tr++) {
        const r = await askDuck(jobQ(cur, job, (again || 0) + tr * 7) + (tr ? '\n\nJSON only.' : ''), route, [], { mode: 'pwrite', ids: [], ...jobOpt(cur, job) });
        got = jobOf(job, jsonOf(r.a), cur, r.chk);
      }
      if (!got) { up({ st: cur.secs && Object.keys(cur.secs).length ? 'done' : 'write' }); const e = new Error('bad'); e.code = 'bad'; throw e; }
      cur = { ...cur, secs: { ...(cur.secs || {}), ...got.secs }, ex: { ...(cur.ex || {}), ...(got.ex || {}) }, warn: { ...(cur.warn || {}), ...got.warn } };
      const c = cur;
      up(() => ({ secs: c.secs, ex: c.ex, warn: c.warn }));
    }
    up({ st: 'done' });
  });
  const dl = (kind) => run(T('making'), async () => {
    const a = assemble(d), rtl = d.lang === 'ar', name = String(a.title || 'proposal').replace(/[\\/:*?"<>|]+/g, '').slice(0, 60);
    if (kind === 'docx') { await (await import('@/lib/docxOut')).saveDocx({ title: a.title, cover: coverOf(d), text: a.body, rtl, des: w.look === 'pro' ? w.des : '', name: name + '.docx' }); return; }
    const k = await import('@/lib/docDraw');
    const pages = w.look === 'pro'
      ? await (await import('@/lib/paperDraw')).drawPaper({ title: a.title, text: a.body, rtl, cover: coverOf(d), des: w.des }, 1)
      : await k.drawAnswer({ title: a.title, text: a.body, who: coverOf(d).join('  ·  '), rtl, theme: k.siteLook(), des: w.des }, 1);
    await k.savePdf(pages, name + '.pdf');
  });

  if (d.st === 'write') {
    const ss = sampleOf(d), trial = d.design === 'trial', tw = timeWarn(d), gaps = trialGaps(d), hints = trial ? sdHints(d) : [];
    const upTT = (o) => upW({ tt: { ...w.tt, ...o } }), upTR = (k, v) => upW({ tr: { ...w.tr, [k]: v } });
    const num = (k, txt, x = {}) => <label className="pd-dkd-f"><span>{txt}</span><input type="number" step="any" value={w.tt[k]} onChange={(e) => upTT({ [k]: e.target.value })} disabled={busy} {...x} /></label>;
    return (
      <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
        {head}
        <p className="pd-dk-dim">{T('writeSay')}</p>
        <label className="pd-dkd-f"><span>{T('who')}</span><input value={w.who} onChange={(e) => upW({ who: e.target.value.slice(0, 160) })} dir="auto" disabled={busy} /></label>
        <label className="pd-dkd-f"><span>{t('duck.info.num')}</span><input value={w.num} onChange={(e) => upW({ num: e.target.value.slice(0, 160) })} dir="auto" disabled={busy} /></label>
        <label className="pd-dkd-f"><span>{T('sup')}</span><input value={w.sup} onChange={(e) => upW({ sup: e.target.value.slice(0, 120) })} dir="auto" disabled={busy} /></label>
        <label className="pd-dkd-f"><span>{T('uni')}</span><input value={w.uni} onChange={(e) => upW({ uni: e.target.value.slice(0, 160) })} dir="auto" disabled={busy} /></label>
        <div className="pd-dkp-two">
          <label className="pd-dkd-f"><span>{T('start')}</span><input type="month" value={w.start} onChange={(e) => upW({ start: e.target.value })} disabled={busy} /></label>
          <label className="pd-dkd-f"><span>{T('months')}</span><input type="number" min="3" max={trial ? 24 : 12} value={w.months} onChange={(e) => upW({ months: e.target.value })} disabled={busy} /></label>
        </div>
        {trial && (
          <div className="pd-dkp-ss">
            <b><FlaskConical size={14} aria-hidden="true" />{T('tr')}</b>
            <p className="pd-dk-dim">{T('trSay')}</p>
            {TRIAL.map(([k]) => (
              <label key={k} className="pd-dkd-f"><span>{T('tr_' + k)}</span>
                <input type={k === 'weeks' || k === 'fu' ? 'number' : 'text'} min="0" max="104" value={w.tr[k] ?? ''} placeholder={T('trp_' + k)} onChange={(e) => upTR(k, e.target.value.slice(0, 300))} dir="auto" disabled={busy} />
              </label>
            ))}
            {gaps.length > 0 && <p className="pd-dk-dim">{T('trGaps').replace('{n}', gaps.length)}</p>}
          </div>
        )}
        {(tw.short || tw.a1c) && (
          <p className="pd-dkp-warn"><TriangleAlert size={15} aria-hidden="true" /><span>{[tw.short && T('twShort').replace('{n}', tw.short), tw.a1c && T('twA1c')].filter(Boolean).join(' ')}</span></p>
        )}
        {trial && (
          <div className="pd-dkp-ss">
            <b><Calculator size={14} aria-hidden="true" />{T('tt')}</b>
            <div className="pd-dkd-f"><span>{T('ttKind')}</span><Chips v={w.tt.kind} opts={[['mean', T('ttMean')], ['prop', T('ttProp')]]} on={(kind) => upTT({ kind })} dis={busy} /></div>
            <div className="pd-dkp-two">
              {w.tt.kind === 'prop' ? <>{num('p1', T('ttP1'), { min: 0, max: 100 })}{num('p2', T('ttP2'), { min: 0, max: 100 })}</> : <>{num('sd', T('ttSd'), { min: 0 })}{num('dl', T('ttDl'))}</>}
              {num('dr', T('ttDr'), { min: 0, max: 59 })}
              <label className="pd-dkd-f"><span>{T('ttSrc')}</span>
                <select value={w.tt.src} onChange={(e) => upTT({ src: e.target.value })} disabled={busy}>
                  <option value="">{T('ttMine')}</option>
                  {d.pick.map((k) => d.found.find((s) => s.k === k)).filter(Boolean).map((s) => <option key={s.k} value={s.k}>{byline(s)}: {s.t.slice(0, 70)}</option>)}
                </select>
              </label>
            </div>
            {w.tt.kind !== 'prop' && hints.length > 0 && (
              <div className="pd-dkd-f"><span>{T('ttHints')}</span>
                <div className="pd-dkd-chips">{hints.map((h, i) => <button type="button" key={i} dir="ltr" className={w.tt.src === h.k && w.tt.sd === h.sd ? 'on' : ''} onClick={() => upTT({ sd: h.sd, src: h.k })} disabled={busy}>{h.t}</button>)}</div>
              </div>
            )}
            <div className="pd-dkd-f"><span>{T('ttPw')}</span><Chips v={+w.tt.pw} opts={[80, 85, 90, 95].map((x) => [x, x + '%'])} on={(pw) => upTT({ pw })} dis={busy} /></div>
            <div className="pd-dkd-f"><span>{T('ttA')}</span><Chips v={+w.tt.a} opts={[[0.05, '0.05'], [0.01, '0.01']]} on={(a) => upTT({ a })} dis={busy} /></div>
            {ss.need ? <p className="pd-dk-dim">{T('ttNeed')}</p> : <p className="pd-dkp-n" dir="ltr">n = 2 × {ss.per} = {ss.n}</p>}
          </div>
        )}
        {ss && !trial && (
          <div className="pd-dkp-ss">
            <b><Calculator size={14} aria-hidden="true" />{T('ss')}</b>
            <div className="pd-dkp-two">
              <label className="pd-dkd-f"><span>{T('ssN')}</span><input type="number" min="0" value={w.ss.N} placeholder={T('ssNPh')} onChange={(e) => upSS({ N: e.target.value })} disabled={busy} /></label>
              <label className="pd-dkd-f"><span>{T('ssP')}</span><input type="number" min="1" max="99" value={w.ss.p} onChange={(e) => upSS({ p: e.target.value })} disabled={busy} /></label>
              <label className="pd-dkd-f"><span>{T('ssE')}</span><input type="number" min="1" max="20" value={w.ss.e} onChange={(e) => upSS({ e: e.target.value })} disabled={busy} /></label>
              <label className="pd-dkd-f"><span>{T('ssNr')}</span><input type="number" min="0" max="50" value={w.ss.nr} onChange={(e) => upSS({ nr: e.target.value })} disabled={busy} /></label>
            </div>
            <div className="pd-dkd-f"><span>{T('ssC')}</span><Chips v={+w.ss.c} opts={[[90, '90%'], [95, '95%'], [99, '99%']]} on={(c) => upSS({ c })} dis={busy} /></div>
            <p className="pd-dkp-n" dir="ltr">n = {ss.n}</p>
          </div>
        )}
        <div className="pd-dkd-f"><span>{T('look')}</span><Chips v={w.look} opts={[['pro', T('lookPro')], ['site', T('lookSite')]]} on={(look) => upW({ look, des: freshDes(look === 'site' ? 'site' : 'pro') })} dis={busy} /></div>
        <DesignChips look={w.look} des={w.des} on={(des) => upW({ des })} t={t} disabled={busy} />
        {errBox}{wait}
        <div className="pd-dkc-acts">
          <button type="button" className="go" onClick={() => build()} disabled={busy}><PenLine size={14} />{T('write')}</button>
          <button type="button" onClick={() => up({ st: 'studies' })} disabled={busy}><Settings2 size={14} />{T('backStudies')}</button>
        </div>
        <p className="pd-dk-dim">{T('writeCost').replace('{q}', countQ(writeCost(d), en))}</p>
      </div>
    );
  }

  if (d.st === 'build' || d.st === 'done') {
    const h = headsOf(d), s = d.secs || {}, hid = new Set(d.hid || []);
    const jobs = jobsOf(d), left = jobs.filter((j) => !jobDone(d, j));
    const a = assemble(d);
    const parts = [
      ['intro', 'front', s.intro], ['problem', 'front', s.problem], ['obj', 'front', s.obj],
      ['rev', null, jobs.filter((j) => j.startsWith('rev')).map((j) => s[j]).filter(Boolean).join('\n\n')],
      ['meth', 'meth', s.design && [s.design, s.setting, s.sample, s.interv, s.control, s.random, s.outcomes, s.schedule, s.collect, s.analysis, s.ethics].filter(Boolean).join('\n\n')],
      ['time', null, timelineOf(d).split('\n').slice(2).map((r) => r.split('|')[1].trim()).join(' · ')],
    ];
    // what the check against the abstracts could not put right, by the numbers the file gives the studies
    const W = Object.values(d.warn || {}).filter(Boolean), uniq = (k) => Array.from(new Set(W.flatMap((x) => x[k] || [])));
    const titleOf = (n) => { const s2 = d.found.find((x) => x.k === d.pick[n - 1]); return s2 ? byline(s2) : ''; };
    const warns = [
      uniq('res').length && T('wRes').replace('{x}', uniq('res').map(titleOf).filter(Boolean).join('؛ ')),
      uniq('name').length && T('wName').replace('{x}', uniq('name').join('، ')),
      uniq('num').length && T('wNum').replace('{x}', uniq('num').join('، ')),
      a.body.includes(HOLD[d.lang === 'ar' ? 'ar' : 'en']) && T('wHold').replace('{x}', HOLD[d.lang === 'ar' ? 'ar' : 'en']),
    ].filter(Boolean);
    const hide = (k) => up((x) => { const H2 = new Set(x.hid || []); if (H2.has(k)) H2.delete(k); else H2.add(k); return { hid: [...H2] }; });
    return (
      <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
        {head}
        {d.st === 'build' && !busy && left.length > 0 && <p className="pd-dk-dim">{T('stopped')}</p>}
        <div className="pd-dkp-secs">
          {parts.map(([k, job, md]) => (
            <div key={k} className={'pd-dkp-sec' + (hid.has(k) ? ' off' : '') + (md ? '' : ' wait')}>
              <p className="pd-dkp-sec-h">
                <b dir="auto">{h[k]}</b>
                {md && <button type="button" onClick={() => hide(k)} disabled={busy} aria-label={hid.has(k) ? T('show') : T('hide')}>{hid.has(k) ? <EyeOff size={14} /> : <Eye size={14} />}</button>}
                {md && job && d.st === 'done' && <button type="button" onClick={() => { const n = (d.again || 0) + 1; up({ again: n }); build(job, n); }} disabled={busy} aria-label={T('rewrite')}><RotateCcw size={14} /></button>}
              </p>
              {md ? <p className="pd-dkp-sec-t" dir="auto">{md.replace(/\s*\[\s*S[\dS\s,،;–-]+\]/g, '').replace(/[|■-]{3,}/g, ' ').slice(0, 260)}…</p>
                : <p className="pd-dk-dim">{busy ? <LoaderCircle size={13} className="pd-dk-spin" aria-hidden="true" /> : null}{T('notYet')}</p>}
            </div>
          ))}
        </div>
        {errBox}{wait}
        {d.st === 'done' && left.length === 0 ? (
          <>
            <p className="pd-dkp-count ok"><BookOpen size={15} aria-hidden="true" />{T('cited').replace('{n}', a.cited)}</p>
            {warns.map((x) => <p key={x} className="pd-dkp-warn"><TriangleAlert size={15} aria-hidden="true" /><span>{x}</span></p>)}
            <div className="pd-dkc-acts">
              <button type="button" className="go" onClick={() => dl('pdf')} disabled={busy}><FileDown size={14} />PDF</button>
              <button type="button" onClick={() => dl('docx')} disabled={busy}><FileText size={14} />Word</button>
              <button type="button" onClick={() => up({ st: 'write' })} disabled={busy}><Settings2 size={14} />{T('backWrite')}</button>
            </div>
            <DesignChips look={w.look} des={w.des} on={(des) => upW({ des })} t={t} disabled={busy} />
            <DrawPreview tall dep={JSON.stringify([w, d.hid, d.again])} label={a.title} draw={async () => {
              const o = { title: a.title, text: a.body, rtl: d.lang === 'ar', cover: coverOf(d), des: w.des };
              if (w.look === 'pro') return (await import('@/lib/paperDraw')).drawPaper(o, 0.6);
              const D = await import('@/lib/docDraw');
              return D.drawAnswer({ ...o, who: o.cover.join('  ·  '), theme: D.siteLook() }, 0.6);
            }} />
            <p className="pd-dk-dim">{T('doneNote')}</p>
          </>
        ) : !busy && (
          <div className="pd-dkc-acts">
            <button type="button" className="go" onClick={() => build()}><PenLine size={14} />{T('goOn')}</button>
            <button type="button" onClick={() => up({ st: 'write' })}><Settings2 size={14} />{T('backWrite')}</button>
          </div>
        )}
      </div>
    );
  }

  // 'studies'
  const n = picksOk(d), fars = d.found.filter((s) => gradeOf(s) === 0), nears = d.found.length - fars.length;
  const farOn = fars.some((s) => d.pick.includes(s.k)), list = d.found.filter((s) => gradeOf(s) > 0 || far || d.pick.includes(s.k));
  return (
    <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
      {head}
      <p className={'pd-dkp-count' + (n >= MIN_STUDIES ? ' ok' : '')}><BookOpen size={15} aria-hidden="true" />{T('count').replace('{n}', n).replace('{m}', MIN_STUDIES)}</p>
      <p className="pd-dk-dim">{T('studySay')}</p>
      <ul className="pd-dkp-list">
        {list.map((s) => {
          const g = s.g, on = d.pick.includes(s.k), show = open === s.k;
          return (
            <li key={s.k} className={on ? 'on' : ''}>
              <button type="button" className="pd-dkp-box" role="checkbox" aria-checked={on} onClick={() => toggle(s.k)} aria-label={s.t}>{on && <Check size={14} />}</button>
              <div>
                <b dir="ltr">{s.t}</b>
                <small dir="ltr">{byline(s)}</small>
                {g != null && <em className={'pd-dkp-g g' + g} dir="auto">{T('g' + g)}</em>}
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
      {fars.length > 0 && <button type="button" className="pd-dkp-far" onClick={() => setFar(!far)} aria-expanded={far}>{far ? <EyeOff size={14} /> : <Eye size={14} />}{T(far ? 'farHide' : 'farShow').replace('{n}', fars.length)}</button>}
      {farOn && <p className="pd-dkp-warn"><TriangleAlert size={15} aria-hidden="true" /><span>{T('farPicked')}</span></p>}
      {nears < MIN_STUDIES && <p className="pd-dkp-warn"><TriangleAlert size={15} aria-hidden="true" /><span>{T('few').replace('{n}', nears).replace('{m}', MIN_STUDIES)}</span></p>}
      {note && <p className="pd-dkd-err"><span>{note}</span></p>}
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
      {n >= MIN_STUDIES
        ? <div className="pd-dkc-acts"><button type="button" className="go" onClick={() => up({ st: 'write' })} disabled={busy}><PenLine size={14} />{T('toWrite')}</button></div>
        : <p className="pd-dk-dim">{T('need').replace('{n}', MIN_STUDIES - n)}</p>}
    </div>
  );
}
