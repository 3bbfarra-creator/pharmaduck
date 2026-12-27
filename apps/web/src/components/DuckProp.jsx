import React, { useState } from 'react';
import DuckKey from '@/components/DuckKey.jsx';
import { countQ } from '@/lib/duckTools';
import { TriangleAlert, FlaskConical, LoaderCircle, LogIn, Search, ShieldCheck, ShieldAlert, ShieldX, ExternalLink, Check, Plus, Settings2, BookOpen, ChevronDown, ChevronUp, Sparkles, RotateCcw, PenLine, FileDown, FileText, Eye, EyeOff } from 'lucide-react';
import { askDuck } from '@/lib/duck';
import { DESIGNS, MIN_STUDIES, LOW_STUDIES, titleQ, titlesOf, jsonOf, signedIn, checkTitles, findStudies, getStudy, scholarUrl, googleUrl, studyUrl, byline,
  writeSetup, jobsOf, stagesOf, writeCost, jobQ, jobOf, jobOpt, jobDone, timelineOf, assemble, overClaims, coverOf, headsOf,
  rqOf, gradeOf, byGrade, sortFound, picksOk, wideOf, warnsOf, HOLD } from '@/lib/duckProp';
import { freshDes } from '@/lib/duckDesigns';
import { DesignChips } from '@/components/DuckPaper.jsx';
import DrawPreview from '@/components/DrawPreview.jsx';

/* «بروبوزال» card (lib/duckProp.js tells the steps). `d` is the proposal as the chat keeps it ({ prop }), `set(fn)`
   changes it there. Only the title suggestions cost a question; the database searches are counted apart. */
const ERRS = ['limit', 'guest', 'ownout', 'day', 'net'];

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
      got = titlesOf(jsonOf(r.a), d); left = r.left;
    }
    if (!got) { const e = new Error('bad'); e.code = 'bad'; throw e; }
    up({ st: 'title', titles: got.titles, keys: got.keys, wide: got.wide, core: got.core, asp: got.asp, area: got.area, same: got.same, rq: got.rq, rqs: got.rqs, title: '', chk: {}, left });
    // each title is looked up at once
    setSay(T('checkingAll'));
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
    let got = [], wide = d.wided || 0;
    const add = (l) => { got = [...got, ...l]; };
    const near = () => sortFound(d, got).found.filter((s) => gradeOf(s) >= 1).length;
    const r = await findStudies(d, d.keys, page);
    add(r.list);
    // the same place and its neighbours always; then, while too few of them are about this, the neighbouring words too, by itself
    const more = wideOf(d);
    while (((!wide && (d.area || {}).place) || near() < MIN_STUDIES) && wide < more.length) {
      setSay(T('findingWide').replace('{w}', more[wide].join(', ')));
      try { add((await findStudies(d, more[wide], 1)).list); } catch { break; }
      wide++;
    }
    const bad = Object.entries(r.src || {}).filter(([, v]) => String(v).startsWith('err')).map(([k]) => SRC[k] || k);
    setNote([bad.length ? T('srcErr').replace('{s}', bad.join('، ')) : '', !near() ? T('noneFound') : ''].filter(Boolean).join(' '));
    up((x) => ({ st: 'studies', page, wided: wide, ...sortFound(x, got) }));
  });
  const addRef = () => run(T('adding'), async () => {
    const r = await getStudy(d, ref.trim());
    setRef('');
    if (gradeOf(r.s) === 0) { setNote(T('refFar')); return; }
    setNote('');
    up((x) => (x.found.some((s) => s.k === r.s.k) ? { pick: Array.from(new Set([...x.pick, r.s.k])) } : { found: byGrade([r.s, ...x.found]), pick: [...x.pick, r.s.k] }));
  });
  const toggle = (k) => up((x) => ({ pick: x.pick.includes(k) ? x.pick.filter((y) => y !== k) : [...x.pick, k] }));

  const head = (
    <p className="pd-dkc-plan-h"><FlaskConical size={18} aria-hidden="true" /><span><b dir="auto">{d.title || d.topic || T('title')}</b><small>{T('title')}</small></span></p>
  );
  const errBox = err && (
    <div className="pd-dkd-err">
      <span>{err === 'bad' || err === 'ref' || err === 'none' ? T('err_' + err) : t('duck.err.' + err)}</span>
      {err === 'guest' && <button type="button" onClick={onSignIn}><LogIn size={14} />{t('duck.signin')}</button>}
      {(err === 'guest' || err === 'limit') && <DuckKey t={t} />}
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
        <p className="pd-dk-dim">{T(d.titles.every((x) => d.chk[x.en]) ? 'titleSay' : 'titleWait')}</p>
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
  // each answer is kept at once, so a stop keeps what was written; the review's parts go two at a time, and busy free models are asked
  // again after a rest (their limits are by the minute) instead of ending the whole work
  const build = (only, again) => run(T('writing'), async () => {
    let cur = d;
    const all = jobsOf(d), jobs = all.filter((j) => (only ? j === only : !jobDone(d, j)));
    // the methodology is written on the plan: the two always go together
    if (all.includes('plan') && jobs.some((j) => j === 'plan' || j === 'meth')) jobs.splice(0, jobs.length, ...all.filter((j) => jobs.includes(j) || j === 'plan' || j === 'meth'));
    up({ st: 'build' });
    let done = 0, stop = null;
    const tell = (job) => setSay(T('writingN').replace('{k}', Math.min(done + 1, jobs.length)).replace('{n}', jobs.length).replace('{what}', T('job_' + job.replace(/\d+$/, ''))));
    const askJob = async (job, tr) => {
      for (let rest = 0; ; rest++) {
        try { return await askDuck(jobQ(cur, job, (again || 0) + tr * 7) + (tr ? '\n\nJSON only.' : ''), route, [], { mode: 'pwrite', ids: [], ...jobOpt(cur, job) }); } catch (x) {
          if (!['busy', 'net'].includes(x.code) || rest >= 3 || stop) throw x;
          setSay(T('resting'));
          await new Promise((ok) => { setTimeout(ok, 20000 + rest * 15000); });
          tell(job);
        }
      }
    };
    const write = async (job) => {
      tell(job);
      let got = null;
      for (let tr = 0; tr < 2 && !got; tr++) { const r = await askJob(job, tr); got = jobOf(job, jsonOf(r.a), cur, r.chk, !tr); }
      if (!got) { const e = new Error('bad'); e.code = 'bad'; throw e; }
      cur = { ...cur, secs: { ...(cur.secs || {}), ...got.secs }, ex: { ...(cur.ex || {}), ...(got.ex || {}) }, warn: { ...(cur.warn || {}), ...got.warn } };
      const c = cur;
      done++;
      up(() => ({ secs: c.secs, ex: c.ex, warn: c.warn }));
    };
    for (const stage of stagesOf(jobs)) {
      const left = stage.slice();
      const worker = async () => { while (left.length && !stop) { try { await write(left.shift()); } catch (x) { stop = stop || x; } } };
      await Promise.all([worker(), worker()]);
      if (stop) { up({ st: cur.secs && Object.keys(cur.secs).length ? 'done' : 'write' }); throw stop; }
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
    return (
      <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
        {head}
        <p className="pd-dk-dim">{T('writeSay')}</p>
        <label className="pd-dkd-f"><span>{T('who')}</span><input value={w.who} onChange={(e) => upW({ who: e.target.value.slice(0, 160) })} dir="auto" disabled={busy} /></label>
        <label className="pd-dkd-f"><span>{t('duck.info.num')}</span><input value={w.num} onChange={(e) => upW({ num: e.target.value.slice(0, 160) })} dir="auto" disabled={busy} /></label>
        <label className="pd-dkd-f"><span>{T('sup')}</span><input value={w.sup} onChange={(e) => upW({ sup: e.target.value.slice(0, 120) })} dir="auto" disabled={busy} /></label>
        <label className="pd-dkd-f"><span>{T('uni')}</span><input value={w.uni} onChange={(e) => upW({ uni: e.target.value.slice(0, 160) })} dir="auto" disabled={busy} /></label>
        <label className="pd-dkd-f"><span>{T('start')}</span><input type="month" value={w.start} onChange={(e) => upW({ start: e.target.value })} disabled={busy} /></label>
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
      ['intro', 'front', s.intro], ['problem', 'front', s.problem], ['obj', 'front', s.obj], ...(s.signif ? [['signif', 'front', s.signif]] : []),
      ['rev', null, jobs.filter((j) => j.startsWith('rev')).map((j) => s[j]).filter(Boolean).join('\n\n')],
      ['meth', 'meth', s.design && [s.design, s.setting, s.sample, s.interv, s.control, s.random, s.outcomes, s.schedule, s.collect, s.analysis, s.ethics, s.limits].filter(Boolean).join('\n\n')],
      ['time', null, timelineOf(d).split('\n').slice(2).map((r) => r.split('|')[1].trim()).join(' · ')],
    ];
    // what the check against the abstracts could not put right, by the numbers the file gives the studies
    const warns = [
      ...warnsOf(d).map((x) => `${[x.sec, x.study].filter(Boolean).join(en ? ', ' : '، ')}: ${T(x.w === 'num' && !x.have ? 'w_num0' : 'w_' + x.w).replace('{x}', x.x).replace('{have}', x.have)}`),
      a.body.includes(HOLD[d.lang === 'ar' ? 'ar' : 'en']) && T('wHold').replace('{x}', HOLD[d.lang === 'ar' ? 'ar' : 'en']),
      overClaims(d) && T('wClaim'),
      !d.place && d.design !== 'review' && T('wPlace'),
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
            {(d.secs || {}).plan && <p className="pd-dk-dim">{T('planNote')}</p>}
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
  // what was written cites the studies by their place in the list: other studies, a new text
  const toWrite = () => up((x) => { const pick = x.pick.filter((k) => good.some((s) => s.k === k)); return { st: 'write', found: good, pick, wrote: String(pick), ...(x.wrote && x.wrote !== String(pick) ? { secs: {}, ex: {}, warn: {} } : {}) }; });
  const n = picksOk(d), good = d.found.filter((s) => gradeOf(s) > 0), nears = good.filter((s) => gradeOf(s) >= 1).length;
  const outs = (d.out || []).length, groups = [['use', good.filter((s) => d.pick.includes(s.k))], ['rest', good.filter((s) => !d.pick.includes(s.k))]].filter((x) => x[1].length);
  return (
    <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
      {head}
      <p className={'pd-dkp-count' + (n >= MIN_STUDIES ? ' ok' : '')}><BookOpen size={15} aria-hidden="true" />{T('count').replace('{n}', n).replace('{m}', MIN_STUDIES)}</p>
      <p className="pd-dk-dim">{T('studySay')}</p>
      {groups.map(([name, list]) => <React.Fragment key={name}>
      <p className="pd-dkp-gh"><b>{T(name).replace('{n}', list.length)}</b> {T(name + 'Say')}</p>
      <ul className="pd-dkp-list">
        {list.map((s) => {
          const g = s.g, on = d.pick.includes(s.k), show = open === s.k;
          return (
            <li key={s.k} className={on ? 'on' : ''}>
              <button type="button" className="pd-dkp-box" role="checkbox" aria-checked={on} onClick={() => toggle(s.k)} aria-label={s.t}>{on && <Check size={14} />}</button>
              <div>
                <b dir="ltr">{s.t}</b>
                <small dir="ltr">{byline(s)}</small>
                {g != null && <em className={'pd-dkp-g g' + Math.floor(g)} dir="auto">{T(g === 0.5 ? 'gw' : 'g' + g)}</em>}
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
      </React.Fragment>)}
      {outs > 0 && <p className="pd-dk-dim">{T('out').replace('{n}', outs)}</p>}
      {nears < MIN_STUDIES && <p className="pd-dkp-warn"><TriangleAlert size={15} aria-hidden="true" /><span>{T('few').replace('{n}', nears).replace('{m}', MIN_STUDIES).replace('{k}', MIN_STUDIES - nears)}</span></p>}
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
        ? <div className="pd-dkc-acts"><button type="button" className="go" onClick={toWrite} disabled={busy}><PenLine size={14} />{T('toWrite')}</button></div>
        : n >= LOW_STUDIES
          ? <>
            <p className="pd-dkp-warn"><TriangleAlert size={15} aria-hidden="true" /><span>{T('lowSay').replace('{n}', n).replace('{m}', MIN_STUDIES)}</span></p>
            <div className="pd-dkc-acts"><button type="button" onClick={toWrite} disabled={busy}><PenLine size={14} />{T('lowGo').replace('{n}', n)}</button></div>
          </>
          : <p className="pd-dk-dim">{T('need').replace('{n}', LOW_STUDIES - n)}</p>}
    </div>
  );
}
