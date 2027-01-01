import React, { useEffect, useMemo, useRef, useState } from 'react';
import DuckKey from '@/components/DuckKey.jsx';
import { ClipboardCheck, FileText, Layers, Table2, Workflow, Stethoscope, MessagesSquare, LayoutTemplate, CalendarDays, LoaderCircle, Play, X, Eye, EyeOff, RotateCcw, Download, Check, LogIn, Timer, Send, ExternalLink, Copy, Globe } from 'lucide-react';
import { askDuck, chapters as allChapters, shelf, subjName, nap, stopAsk } from '@/lib/duck';
import DuckWait from '@/components/DuckWait.jsx';
import NoteLine from '@/components/DuckNote';
import DrawPreview from '@/components/DrawPreview';
import { THEME_KEYS } from '@/lib/duckDeck';
import { layoutFlow, linesOf, BW } from '@/lib/duckFlow';
import { Q, noteQ, READ, jsonOf, sectionGroups, inPairs, OFF, thinPoster, sameCard, dirOf, siteQuestions, nameOf, makePlan, tooTight, countQ, downloadCsv, downloadIcs, downloadSvg, safeName } from '@/lib/duckTools';

/* One card for every Quack tool (lib/duckTools.js tells them). `d` is the tool as the chat keeps it ({ tool } message),
   `set(fn)` changes it there. Setup is free; each request to the worker is one question of the day. «لو ما بده تفاصيل
   معينة تبين يقدر يشيلها» (owner, 2026-12-21) holds here too: parts can be hidden (d.hid) and brought back. */
const ICON = { exam: ClipboardCheck, sum: FileText, cards: Layers, table: Table2, flow: Workflow, patient: Stethoscope, viva: MessagesSquare, poster: LayoutTemplate, plan: CalendarDays };
const ERRS = ['limit', 'guest', 'ownout', 'day', 'net', 'stopped'];
const DAY = 864e5;
const BOX_DAYS = [0, 1, 3, 7, 14, 30];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function Chips({ v, opts, on, dis }) {
  return (
    <div className="pd-dkd-chips" role="radiogroup">
      {opts.map(([k, txt]) => <button type="button" key={k} role="radio" aria-checked={v === k} className={v === k ? 'on' : ''} onClick={() => on(k)} disabled={dis}>{txt}</button>)}
    </div>
  );
}
// the usual choices, and the student's own number when he asked for one (lib/duckEdit.js)
const withV = (a, v) => (typeof v !== 'number' || a.includes(v) ? a : [...a, v].sort((x, y) => x - y));
// «ساعة باليوم», «ساعتين», «3 ساعات»
const hoursIn = (h, en) => (en ? `${h} h` : h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h % 1 || h > 10 ? `${h} ساعة` : `${h} ساعات`);
const Field = ({ label, children }) => <div className="pd-dkd-f"><span>{label}</span>{children}</div>;

/* ---------- the diagram: layers by the longest path, boxes and arrows ---------- */
const Flow = React.forwardRef(function Flow({ f }, ref) {
  const { x0, W, H, BH, pos, edges } = useMemo(() => layoutFlow(f), [f]);
  return (
    <svg ref={ref} viewBox={`${x0} 0 ${W} ${H}`} width="100%" style={{ minWidth: Math.round(W * 0.7), maxWidth: Math.round(W * 1.3) }} xmlns="http://www.w3.org/2000/svg" className="pd-dkt-flow" fontFamily="Readex Pro, Arial, sans-serif">
      <defs>
        <marker id="pdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#059669" /></marker>
        <marker id="pdB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#b45309" /></marker>
      </defs>
      <rect x={x0} width={W} height={H} fill="#ffffff" />
      <text x={x0 + W / 2} y="32" textAnchor="middle" direction={dirOf(f.title) === 'rtl' ? 'rtl' : 'ltr'} fontSize="19" fontWeight="700" fill="#065f46">{f.title}</text>
      {edges.map((e, k) => <path key={k} d={e.d} fill="none" stroke={e.back ? '#b45309' : '#059669'} strokeWidth="2" strokeLinejoin="round" strokeDasharray={e.back ? '7 5' : undefined} markerEnd={e.back ? 'url(#pdB)' : 'url(#pdA)'} />)}
      {f.nodes.map((n) => {
        const p = pos[n.id];
        const l = linesOf(n), top = p.y + (BH - l.t.length * 17 - l.s.length * 15) / 2 + 13;
        return (
          <g key={n.id}>
            <rect x={p.x} y={p.y} width={BW} height={BH} rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
            {l.t.map((x, k) => <text key={k} x={p.x + BW / 2} y={top + k * 17} direction={dirOf(n.t) === 'rtl' ? 'rtl' : 'ltr'} textAnchor="middle" fontSize="15" fontWeight="700" fill="#064e3b">{x}</text>)}
            {l.s.map((x, k) => <text key={k} x={p.x + BW / 2} y={top + l.t.length * 17 + k * 15} direction={dirOf(n.s) === 'rtl' ? 'rtl' : 'ltr'} textAnchor="middle" fontSize="11.5" fill="#4b5563">{x}</text>)}
          </g>
        );
      })}
      {edges.map((e, k) => e.l && <text key={k} x={e.lx} y={e.ly} textAnchor={e.end} fontSize="13" fill={e.back ? '#92400e' : '#047857'} stroke="#ffffff" strokeWidth="4" paintOrder="stroke">{e.l}</text>)}
    </svg>
  );
});

export default function DuckTool({ d, set, busy, setBusy, route, docFor, t, en, onSignIn, onSend, onOpen, onWeb }) {
  const [say, setSay] = useState('');
  const [err, setErr] = useState('');
  const [dl, setDl] = useState('');   // the drawn PDF being made: 'sum' | 'poster' | 'bad'
  const [chs, setChs] = useState([]);
  const T = (k) => t('duck.tool.' + k);
  const up = (o) => set((x) => ({ ...x, ...(typeof o === 'function' ? o(x) : o) }));
  const fail = (x) => setErr(x && ERRS.includes(x.code) ? x.code : x && ['bad', 'nosrc'].includes(x.code) ? x.code : 'busy');
  const hid = new Set(d.hid || []);
  const toggle = (key) => up((x) => { const h = new Set(x.hid || []); if (h.has(key)) h.delete(key); else h.add(key); return { hid: Array.from(h) }; });
  const bring = (pre) => up((x) => ({ hid: (x.hid || []).filter((k) => !k.startsWith(pre)) }));
  useEffect(() => { allChapters().then(setChs).catch(() => {}); }, []);
  // the plan: the subjects of the Drive slides too, and the chapters of the one chosen
  const [subs, setSubs] = useState([]), [mine, setMine] = useState([]);
  useEffect(() => { if (d.kind === 'plan' && d.st === 'setup') shelf({}).then((x) => setSubs((x.subs || []).map(([s]) => s))); }, [d.kind, d.st]);
  useEffect(() => { if (d.kind === 'plan' && d.subj.includes(' · ')) shelf({ s: d.subj }).then((x) => { const l = x.list || [], few = l.filter((c) => c.n <= 45); setMine((few.length >= 3 ? few : l).map((c) => ({ ...c, ls: [c.len] }))); }); }, [d.kind, d.subj]);   // its lectures, not the whole book beside them
  // the slides he named that are only a part of a lecture come first, as a chapter of their own
  const inPlan = (s) => { const l = (s.includes(' · ') ? mine : chs).filter((c) => c.s === s); return d.ch && d.ch.at && d.pick.includes(d.ch.c) && d.ch.s === s && !l.some((c) => c.c === d.ch.c) ? [{ ...d.ch, ls: [d.ch.at.reduce((n, [a, b]) => n + b - a + 1, 0) * 1000] }, ...l] : l; };
  const Icon = ICON[d.kind] || FileText;

  // one request; JSON tools read it with READ[mode] and are asked once more when it came in the wrong shape
  const call = async (mode, q, ids, redo) => {
    const doc = docFor(d.topic) || {};
    const r = await askDuck(q, route, [], { mode, lang: ['table', 'flow'].includes(d.kind) && /[\u0600-\u06FF]/.test(d.topic || '') ? undefined : d.lang, job: mode === 'viva' ? d.aud : undefined, ids, find: d.topic || (d.ch && d.ch.c) || '', ...(redo ? { redo: 1 } : {}), ...doc });
    if (typeof r.left === 'number') up({ left: r.left });
    // numbers the sources never say (workers/transfer/src/duckTrust.js numCheck): listed on the card to check
    if (r.chk && r.chk.nums && r.chk.nums.length) up((x) => ({ nums: Array.from(new Set([...(x.nums || []), ...r.chk.nums.map((n) => n.n)])).slice(0, 20) }));
    noteRev(r);
    return r;
  };
  // the review of each point (the worker's duckProof.js): a subject the notes do not have, or no reviewer free just now
  const noteRev = (r) => { const v = r.chk && r.chk.rev; if (v) up((x) => ({ rev: { out: ((x.rev || {}).out || 0) + (v.out || 0), un: ((x.rev || {}).un || 0) + (v.n && (!v.by || v.un) ? 1 : 0) } })); };
  const json = async (mode, q, ids, redo) => {
    for (let k = 0; k < 2; k++) {
      const r = await call(mode, q + noteQ(d) + (k ? '\n\nJSON فقط.' : ''), ids, redo);
      const v = READ[mode](jsonOf(r.a));
      if (v && mode === 'table') v.from = (r.src || []).filter((s) => (v.rsrc || []).some((l) => l.includes(s.n))).map(({ n, h, s: sj, r: rt, url }) => ({ n, h, s: sj, r: rt, url }));
      if (v && (!Array.isArray(v) || v.length)) return v;
      // read well, and nothing in it was backed by a source: asking the same again gives the same
      if (r.chk && r.chk.rev && r.chk.rev.none) { const e = new Error('nosrc'); e.code = 'nosrc'; throw e; }
    }
    const e = new Error('bad'); e.code = 'bad'; throw e;
  };
  const work = async (fn) => {
    if (busy) return;
    setBusy(true); setErr('');
    try { await fn(); } catch (x) { fail(x); }
    setSay(''); setBusy(false);
  };

  /* ---------- running each tool ---------- */
  const RUN = {
    exam: () => work(async () => {
      setSay(T('examSite'));
      // «خليهم 20 سؤال» (lib/duckEdit.js): the questions already there and their answers stay, only the missing are written
      const had = d.keep && d.qs ? d.qs : [];
      const own = d.src === 'ai' ? [] : (await siteQuestions(d, route, d.n)).map((x) => ({ q: x.q, o: x.o, a: x.a, e: x.e, by: x.kind })).filter((x) => !had.some((y) => y.q === x.q));
      const qs = had.length ? had.slice() : own.splice(0, d.src === 'site' ? d.n : Math.ceil(d.n / 2));
      const groups = await sectionGroups(d, route, 6);
      up({ ...(had.length ? {} : { rev: undefined, fin: 0 }), ans: had.length ? d.ans || {} : {}, short: 0 });   // the questions kept keep their note too
      // each is shown as soon as it is there, and answered while the rest are written; its place never moves (owner, 2026-12-27)
      const show = () => { const now = qs.slice(); if (now.length) up((x) => ({ st: 'done', qs: now, at: x.st === 'done' && !had.length ? x.at : Date.now() })); };
      show();
      // two more than are missing, since the review takes out some: fewer come out only when that was not enough
      for (let b = 0; qs.length < d.n && b < 4; b++) {
        setSay(T('examAi').replace('{k}', qs.length + 1).replace('{n}', d.n));
        let got, late = false;
        // the last ones not back in time: the site's own questions on it take their place, and what was asked is stopped and not counted
        const spare = own.length >= d.n - qs.length && d.src === 'mix' ? setTimeout(() => { late = true; stopAsk(); }, 25000) : 0;
        try { got = await json('exam', Q.exam(d, Math.min(10, d.n - qs.length + 2), qs.slice(-15).map((x) => x.q.slice(0, 80))), groups[b % groups.length].ids); } catch (x) {
          // nothing of this part was backed by its source: a question from another part instead
          if (x.code === 'nosrc' && b < 3 && b + 1 < groups.length) continue;
          if ((late || ['nosrc', 'busy', 'bad'].includes(x.code)) && d.src === 'mix' && own.length) break;
          if (x.code === 'nosrc' && qs.length) break;
          up({ short: d.n }); throw x;
        } finally { clearTimeout(spare); }
        qs.push(...got.slice(0, d.n - qs.length));
        show();
      }
      if (d.src === 'mix') qs.push(...own.splice(0, d.n - qs.length));
      show();
      up({ st: 'done', keep: 0, short: qs.length < d.n ? d.n : 0 });
    }),
    sum: () => work(async () => {
      const groups = await sectionGroups(d, route, 5), parts = groups.map(() => null);
      const said = () => setSay(T('sumPart').replace('{k}', Math.min(groups.length, parts.filter(Boolean).length + 1)).replace('{n}', groups.length));
      said();
      // two parts at a time, which is what the free models' minute holds; each is shown in its own place
      await inPairs(groups, async (g, k) => {
        try { parts[k] = await json('sum', Q.sum(d, g), g.ids); } catch (x) { if (x.code !== 'nosrc') throw x; parts[k] = []; }
        const done = parts.filter(Boolean).flat();
        said(); up({ secs: done });
      });
      const secs = parts.flat();
      if (!secs.length) { const e = new Error('nosrc'); e.code = 'nosrc'; throw e; }
      up({ st: 'done', secs });
    }),
    cards: () => work(async () => {
      const groups = await sectionGroups(d, route, 6);
      const cards = d.keep && d.cards ? d.cards.slice() : [], add = (l) => l.forEach((c) => { if (cards.length < d.n && !sameCard(cards, c)) cards.push(c); });
      // forty: each half from other sections, at the same time
      if (!cards.length && d.n > 20 && groups.length > 1) { setSay(T('cardsAi').replace('{k}', 0).replace('{n}', d.n)); await inPairs(groups.slice(0, 2), async (g) => { try { add(await json('cards', Q.cards(d, 20, []), g.ids)); } catch (x) { if (x.code !== 'nosrc') throw x; } }); }
      for (let b = 0; cards.length < d.n && b < 4; b++) {
        setSay(T('cardsAi').replace('{k}', cards.length).replace('{n}', d.n));
        let got;
        try { got = await json('cards', Q.cards(d, Math.min(20, d.n - cards.length), cards.slice(-20).map((x) => x.f)), groups[b % groups.length].ids); } catch (x) { if (x.code === 'nosrc' && cards.length) break; throw x; }
        add(got);
      }
      up({ st: 'done', cards, pos: 0, flip: 0, keep: 0, short: cards.length < d.n ? d.n : 0 });
    }),
    table: () => work(async () => { setSay(T('making')); const g = await sectionGroups(d, route, 6); up({ st: 'done', tb: await json('table', Q.table(d), g[0].ids) }); }),
    flow: () => work(async () => { setSay(T('making')); const g = await sectionGroups(d, route, 6); up({ st: 'done', fl: await json('flow', Q.flow(d), g[0].ids) }); }),
    viva: () => work(async () => {
      setSay(T('making'));
      const g = await sectionGroups(d, route, 6);
      const had = d.keep && d.vq ? d.vq : [];
      const got = await json('viva', Q.viva({ ...d, n: d.n - had.length }) + (had.length ? `\n\nما تكرر هاي الأسئلة:\n${had.map((x) => '- ' + x.q.slice(0, 100)).join('\n')}` : ''), g[0].ids);
      up((x) => ({ st: 'done', vq: [...had, ...got].slice(0, Math.max(d.n, had.length)), short: had.length + got.length < d.n ? d.n : 0, open: [], keep: 0, ...(had.length ? {} : { seen: [], later: [] }), hid: had.length ? x.hid : [] }));
    }),
    poster: () => work(async () => {
      setSay(T('making'));
      const g = await sectionGroups(d, route, 6), none = (x) => { if (x.code !== 'nosrc') throw x; return null; };
      // one line under a big title is no poster (owner's trial, 2026-12-30): written once more from the other sections, free, before it is said
      // that the notes do not have it
      let po = await json('poster', Q.poster(d), g[0].ids).catch(none);
      if (thinPoster(po) && g[1] && g[1].ids.length) {
        const b = await json('poster', Q.poster(d), g[1].ids, true).catch(none);
        const had = new Set(((po && po.secs) || []).map((s) => s.h.toLowerCase()));
        po = !po || !b ? po || b : { ...po, secs: [...po.secs, ...b.secs.filter((s) => !had.has(s.h.toLowerCase()))].slice(0, 8), key: [...po.key, ...b.key].slice(0, 4), refs: Array.from(new Set([...po.refs, ...b.refs])).slice(0, 8) };
      }
      if (thinPoster(po)) { const e = new Error('nosrc'); e.code = 'nosrc'; throw e; }
      up({ st: 'done', po });
    }),
    patient: () => work(async () => { setSay(T('making')); const g = await sectionGroups(d, route, 6); up({ st: 'done', cs: await json('pcase', Q.pcase(d), g[0].ids), log: [], grade: '' }); }),
    plan: async () => {
      const list = inPlan(d.subj).filter((c) => !d.pick.length || d.pick.includes(c.c));
      if (!list.length) return;
      up({ st: 'done', days: makePlan(list, d.days, d.mins), tight: tooTight(list, d.days, d.mins) });
    },
  };
  const kept = d.keep ? (d.qs || d.cards || d.vq || []).length : 0;   // already written and staying
  const cost = {
    exam: Math.ceil((d.n - kept) / 10), sum: 0, cards: Math.ceil(((d.n || 20) - kept) / 20), table: 1, flow: 1, viva: 1, poster: 1, patient: 1, plan: 0,
  }[d.kind];

  const head = <p className="pd-dkc-plan-h"><Icon size={18} aria-hidden="true" /><span><b dir="auto">{(d.kind === 'plan' ? subjName(d.subj) : nameOf(d)) || T('k_' + d.kind)}</b><small>{T('k_' + d.kind)}</small></span></p>;
  const errBox = err && (
    <div className="pd-dkd-err">
      <span>{err === 'bad' ? T('bad') : err === 'nosrc' ? t('duck.trust.nosrc') : t('duck.err.' + err)}</span>
      {err === 'guest' && <button type="button" onClick={onSignIn}><LogIn size={14} />{t('duck.signin')}</button>}
      {(err === 'guest' || err === 'limit') && <DuckKey t={t} />}
    </div>
  );
  const wait = say && <DuckWait say={say} t={t} />;
  const docGone = d.doc && !docFor('');

  /* ---------- setup ---------- */
  if (d.st === 'setup') {
    const subjects = Array.from(new Set(chs.map((c) => c.s)));
    const scope = d.kind !== 'plan' && (
      <>
        <label className="pd-dkd-f"><span>{T(d.kind === 'table' ? 'whatCompare' : d.kind === 'flow' ? 'whatDraw' : 'topic')}</span>
          <input value={d.topic} onChange={(e) => up({ topic: e.target.value.slice(0, 160) })} placeholder={T('ph_' + d.kind)} dir="auto" disabled={busy} />
        </label>
        {!['table', 'flow'].includes(d.kind) && chs.length > 0 && (
          <label className="pd-dkd-f"><span>{T('chapter')}</span>
            <select value={d.ch ? d.ch.r + '|' + d.ch.c : ''} disabled={busy}
              onChange={(e) => { const c = chs.find((x) => x.r + '|' + x.c === e.target.value); if (c || !e.target.value) up({ ch: c ? { s: c.s, r: c.r, c: c.c } : null }); }}>
              <option value="">{T('noChapter')}</option>
              {d.ch && d.ch.at && <option value={d.ch.r + '|' + d.ch.c}>{`${d.ch.c} (${t('duck.fromSlides')})`}</option>}
              {subjects.map((s) => <optgroup key={s} label={s}>{chs.filter((c) => c.s === s).map((c) => <option key={c.r + c.c} value={c.r + '|' + c.c}>{c.c}</option>)}</optgroup>)}
            </select>
          </label>
        )}
        {d.doc && <p className="pd-dkd-doc"><FileText size={14} aria-hidden="true" /><span dir="auto">{docGone ? t('duck.deck.docGone') : t('duck.deck.fromDoc').replace('{n}', d.doc)}</span></p>}
      </>
    );
    const ready = d.kind === 'plan' ? !!d.subj : (d.topic.trim().length >= 2 || !!d.ch || (d.doc && !docGone));
    const fields = {
      exam: <>
        <Field label={T('nQ')}><Chips v={d.n} opts={withV([10, 20, 30], d.n).map((n) => [n, String(n)])} on={(n) => up({ n })} dis={busy} /></Field>
        <Field label={T('src')}><Chips v={d.src} opts={['mix', 'site', 'ai'].map((k) => [k, T('src_' + k)])} on={(src) => up({ src })} dis={busy} /></Field>
        <Field label={T('time')}><Chips v={d.time} opts={withV([0, 10, 20, 30, 45], d.time).map((k) => [k, k ? T('min').replace('{n}', k) : T('noTime')])} on={(time) => up({ time })} dis={busy} /></Field>
      </>,
      sum: <>
        <Field label={T('len')}><Chips v={d.len} opts={['s', 'l'].map((k) => [k, T('len_' + k)])} on={(len) => up({ len })} dis={busy} /></Field>
        <Field label={t('duck.deck.lang')}><Chips v={d.lang} opts={['en', 'ar', 'mix'].map((k) => [k, t('duck.deck.lang_' + k)])} on={(lang) => up({ lang })} dis={busy} /></Field>
      </>,
      cards: <Field label={T('nC')}><Chips v={d.n} opts={withV([20, 40], d.n).map((n) => [n, String(n)])} on={(n) => up({ n })} dis={busy} /></Field>,
      table: <label className="pd-dkd-f"><span>{T('aspects')}</span><input value={d.aspects} onChange={(e) => up({ aspects: e.target.value.slice(0, 200) })} placeholder={T('aspectsPh')} dir="auto" disabled={busy} /></label>,
      viva: <>
        <Field label={T('nQ')}><Chips v={d.n} opts={withV([10, 15, 20], d.n).map((n) => [n, String(n)])} on={(n) => up({ n })} dis={busy} /></Field>
        <Field label={T('aud')}><Chips v={d.aud} opts={['grad', 'doc'].map((k) => [k, T('aud_' + k)])} on={(aud) => up({ aud })} dis={busy} /></Field>
        <Field label={t('duck.deck.lang')}><Chips v={d.lang === 'en' ? 'en' : 'ar'} opts={['en', 'ar'].map((k) => [k, t('duck.deck.lang_' + k)])} on={(lang) => up({ lang })} dis={busy} /></Field>
      </>,
      poster: <>
        <label className="pd-dkd-f"><span>{T('authors')}</span><input value={d.who} onChange={(e) => up({ who: e.target.value.slice(0, 160) })} placeholder={t('duck.deck.whoPh')} dir="auto" disabled={busy} /></label>
        <Field label={t('duck.deck.lang')}><Chips v={d.lang} opts={['en', 'ar'].map((k) => [k, t('duck.deck.lang_' + k)])} on={(lang) => up({ lang })} dis={busy} /></Field>
      </>,
      patient: <Field label={T('lvl')}><Chips v={d.lvl} opts={['m', 'h'].map((k) => [k, T('lvl_' + k)])} on={(lvl) => up({ lvl })} dis={busy} /></Field>,
      plan: <>
        <label className="pd-dkd-f"><span>{T('subject')}</span>
          <select value={d.subj} onChange={(e) => up({ subj: e.target.value, pick: [] })}>
            <option value="">{T('pickSubject')}</option>
            {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
            {Array.from(new Set(subs.map((s) => s.split(' · ')[0]))).map((y) => <optgroup key={y} label={`${t('duck.fromSlides')}: ${y}`}>{subs.filter((s) => s.split(' · ')[0] === y).map((s) => <option key={s} value={s}>{subjName(s)}</option>)}</optgroup>)}
            {d.subj && !subjects.includes(d.subj) && !subs.includes(d.subj) && <option value={d.subj}>{subjName(d.subj)}</option>}
          </select>
        </label>
        {d.subj && (
          <Field label={T('chapters')}>
            <div className="pd-dkd-chips">
              {inPlan(d.subj).map((c) => {
                const on = !d.pick.length || d.pick.includes(c.c);
                const all = inPlan(d.subj).map((x) => x.c);
                return <button type="button" key={c.c + (c.at || '')} className={on ? 'on' : ''} aria-pressed={on} onClick={() => up((x) => { const cur = x.pick.length ? x.pick : all; const nx = cur.includes(c.c) ? cur.filter((y) => y !== c.c) : [...cur, c.c]; return { pick: nx.length === all.length ? [] : nx.length ? nx : cur }; })}>{on ? <Check size={13} /> : null}<span dir="auto">{c.c}</span></button>;
              })}
            </div>
          </Field>
        )}
        <Field label={T('days')}><Chips v={d.days} opts={withV([3, 5, 7, 10, 14, 21, 30], d.days).map((n) => [n, String(n)])} on={(days) => up({ days })} /></Field>
        <Field label={T('perDay')}><Chips v={d.mins} opts={withV([60, 120, 180, 240], d.mins).map((n) => [n, hoursIn(n / 60, en)])} on={(mins) => up({ mins })} /></Field>
      </>,
    }[d.kind];
    return (
      <div className="pd-dkc-duck pd-dkc-plan pd-dkd">
        {head}
        <p className="pd-dk-dim">{T('say_' + d.kind)}</p>
        {scope}{fields}
        <NoteLine d={d} up={up} t={t} busy={busy} />
        {kept > 0 && <p className="pd-dk-dim">{t('duck.edit.kept').replace('{n}', kept)}</p>}
        {errBox}{wait}
        <div className="pd-dkc-acts"><button type="button" className="go" onClick={() => RUN[d.kind]()} disabled={busy || !ready}><Play size={14} />{T('go_' + d.kind)}</button></div>
        <p className="pd-dk-dim">{d.kind === 'plan' ? T('free') : d.kind === 'patient' ? T('costPatient') : d.kind === 'sum' ? T('costSum') : T('cost').replace('{q}', countQ(cost, en))}</p>
      </div>
    );
  }

  const again = <button type="button" onClick={() => up((x) => ({ st: 'setup', keep: 0, rev: undefined, ...(Array.isArray(x.days) ? { days: x.days.length } : {}) }))} disabled={busy}><RotateCcw size={14} />{T('again')}</button>;
  // the summary and the poster are drawn in the site's look (lib/docDraw.js), like the presentations
  const look = d.theme || (typeof document !== 'undefined' ? (document.documentElement.classList.contains('pd-light') ? 'light' : document.documentElement.classList.contains('pd-dusk') ? 'dusk' : 'duck') : 'duck');
  const looks = (
    <div className="pd-dkd-f"><span>{t('duck.deck.theme')}</span>
      <div className="pd-dkd-chips">
        {THEME_KEYS.map((k) => <button type="button" key={k} className={look === k ? 'on' : ''} aria-pressed={look === k} onClick={() => up({ theme: k })}>{t('duck.deck.theme_' + k)}</button>)}
      </div>
    </div>
  );
  const savePaper = async (which, paper, name) => {
    setDl(which);
    try {
      const m = await import('@/lib/docDraw');
      const pages = which === 'poster' ? await m.drawPoster(paper, 1) : await m.drawSummary(paper, 1);
      await m.savePdf(pages, name, which === 'poster' ? m.A3 : m.A4);
      setDl('');
    } catch { setDl('bad'); }
  };
  // a patient's age, readings and tests are made up for him, so they are in no source and need no note
  const numsBox = d.nums && d.nums.length > 0 && d.kind !== 'patient' && <p className="pd-dk-dim pd-dk-numw" dir="auto">{t('duck.trust.numsTool').replace('{x}', d.nums.join('، '))}</p>;
  const revBox = d.st === 'done' && d.rev && <>{d.rev.out > 0 && <><p className="pd-dk-dim">{t('duck.trust.revOut')}</p>{(d.topic || d.ch) && <div className="pd-dkc-acts"><button type="button" onClick={() => onWeb(d.topic || d.ch.c)} disabled={busy}><Globe size={14} />{t('duck.webGo')}</button></div>}</>}{d.rev.un > 0 && <p className="pd-dk-dim pd-dk-numw">{t('duck.trust.revUn')}</p>}</>;
  const wrote = { exam: (d.qs || []).length, cards: (d.cards || []).length, viva: (d.vq || []).length }[d.kind] || 0;
  const fewer = d.st === 'done' && wrote > 0 && d.short > 0 && <p className="pd-dk-dim">{t('duck.trust.fewer').replace('{k}', wrote).replace('{n}', d.short)}</p>;
  const box = (body) => <div className="pd-dkc-duck pd-dkc-plan pd-dkd">{head}{revBox}{fewer}{numsBox}{body}{errBox}{wait}</div>;
  const rtlOf = (lang) => lang !== 'en';

  /* ---------- the mock exam ---------- */
  if (d.kind === 'exam') return box(<Exam d={d} up={up} T={T} again={again} onSend={onSend} busy={busy} />);

  /* ---------- the summary ---------- */
  if (d.kind === 'sum') {
    const secs = d.secs || [];
    const kept = secs.map((s, k) => ({ ...s, k })).filter((s) => !hid.has(`s${s.k}`));
    const paper = {
      title: nameOf(d), rtl: rtlOf(d.lang), theme: look, who: d.who || '',
      secs: kept.map((s) => ({ ...s, pts: s.pts.filter((_, j) => !hid.has(`p${s.k}.${j}`)), table: hid.has(`t${s.k}`) ? null : s.table, key: hid.has(`k${s.k}`) ? '' : s.key })),
    };
    const pdf = () => savePaper('sum', paper, safeName(nameOf(d), '.pdf'));
    const drawIt = async () => (await import('@/lib/docDraw')).drawSummary(paper, 0.5);
    return box(<>
      {d.st === 'done' && kept.length > 0 && <DrawPreview draw={drawIt} dep={JSON.stringify(paper)} tall label={T('k_sum')} />}
      {d.st === 'done' && looks}
      <p className="pd-dk-dim">{d.st === 'done' ? T('hideSay') : ''}</p>
      <div className="pd-dkd-slides">
        {secs.map((s, k) => (hid.has(`s${k}`)
          ? <div key={k} className="pd-dkd-slide gone"><b dir={dirOf(s.h)}>{s.h}</b><button type="button" onClick={() => bring(`s${k}`)}><RotateCcw size={13} />{t('duck.deck.bring')}</button></div>
          : (
            <div key={k} className="pd-dkd-slide">
              <div className="pd-dkd-top"><b dir={dirOf(s.h)}>{s.h}</b><button type="button" onClick={() => toggle(`s${k}`)} aria-label={T('hide')}><EyeOff size={15} /></button></div>
              {s.en && s.en !== s.h && <small className="pd-dkd-src" dir="ltr">{s.en}</small>}
              {s.idea && <p className="pd-dkt-idea" dir={dirOf(s.idea)}>{s.idea}</p>}
              <div className="pd-dkd-body"><ul>{s.pts.map((p, j) => (hid.has(`p${k}.${j}`) ? null : <li key={j}><span dir={dirOf(p)}>{p}</span><button type="button" onClick={() => toggle(`p${k}.${j}`)} aria-label={T('hide')}><X size={13} /></button></li>))}</ul></div>
              {s.table && !hid.has(`t${k}`) && <div className="pd-dkt-tw"><table className="pd-dkt-table"><thead><tr>{s.table.head.map((h, j) => <th key={j} dir={dirOf(h)}>{h}</th>)}</tr></thead><tbody>{s.table.rows.map((r, j) => <tr key={j}>{r.map((c, i) => <td key={i} dir="auto">{c}</td>)}</tr>)}</tbody></table><button type="button" className="pd-dkd-back" onClick={() => toggle(`t${k}`)}><EyeOff size={13} />{T('hideTable')}</button></div>}
              {s.key && !hid.has(`k${k}`) && <p className="pd-dkt-key" dir={dirOf(s.key)}>{s.key}<button type="button" onClick={() => toggle(`k${k}`)} aria-label={T('hide')}><X size={13} /></button></p>}
              {[...hid].some((h) => h.startsWith(`p${k}.`) || h === `t${k}` || h === `k${k}`) && <button type="button" className="pd-dkd-back" onClick={() => up((x) => ({ hid: x.hid.filter((h) => !(h.startsWith(`p${k}.`) || h === `t${k}` || h === `k${k}`)) }))}><RotateCcw size={13} />{T('bringAll')}</button>}
            </div>
          )))}
      </div>
      {d.st === 'done' && <div className="pd-dkc-acts">
        <button type="button" className="go" onClick={pdf} disabled={!kept.length || dl === 'sum'}>{dl === 'sum' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <Download size={14} />}{T('pdf')}</button>
        <button type="button" onClick={() => onSend(`اعملي بطاقات حفظ عن ${nameOf(d)}`)} disabled={busy}><Layers size={14} />{T('toCards')}</button>
        {again}
      </div>}
      {dl === 'bad' && <p className="pd-dkd-err"><span>{t('duck.deck.dlBad')}</span></p>}
    </>);
  }

  /* ---------- flashcards ---------- */
  if (d.kind === 'cards' || d.kind === 'viva') {
    const list = d.kind === 'cards' ? (d.cards || []) : (d.vq || []).map((x) => ({ f: x.q, b: x.a + (x.tip ? `\n${T('tip')}: ${x.tip}` : ''), box: 0, due: 0 }));
    return box(<Cards d={d} up={up} list={list} T={T} again={again} hid={hid} toggle={toggle} bring={bring} />);
  }

  /* ---------- comparison table ---------- */
  if (d.kind === 'table') {
    const tb = d.tb, from = tb.from || [];
    const cols = tb.head.map((_, k) => k).filter((k) => k === 0 || !hid.has(`c${k}`));
    const rows = tb.rows.map((r, k) => ({ r, k })).filter((x) => !hid.has(`r${x.k}`));
    const csv = () => downloadCsv([cols.map((k) => tb.head[k]), ...rows.map((x) => cols.map((k) => x.r[k]))], safeName(tb.title || d.topic, '.csv'));
    const copy = () => { try { navigator.clipboard.writeText([cols.map((k) => tb.head[k]), ...rows.map((x) => cols.map((k) => x.r[k]))].map((r) => r.join('\t')).join('\n')); up({ copied: Date.now() }); } catch { /* no clipboard */ } };
    return box(<>
      {tb.title && <p className="pd-dkt-title" dir={dirOf(tb.title)}>{tb.title}</p>}
      <div className="pd-dkt-tw">
        <table className="pd-dkt-table">
          <thead><tr>{cols.map((k) => <th key={k} dir="auto">{tb.head[k]}{k > 0 && <button type="button" onClick={() => toggle(`c${k}`)} aria-label={T('hide')}><X size={12} /></button>}</th>)}{from.length > 0 && <th>{T('srcCol')}</th>}</tr></thead>
          <tbody>{rows.map((x) => <tr key={x.k}>{cols.map((k) => <td key={k} dir={dirOf(x.r[k])}>{x.r[k] || <i className="pd-dk-dim">{T('noCell')}</i>}{k === 0 && <button type="button" onClick={() => toggle(`r${x.k}`)} aria-label={T('hide')}><X size={12} /></button>}</td>)}{from.length > 0 && <td dir="ltr">{(tb.rsrc[x.k] || []).filter((n) => from.some((s) => s.n === n)).map((n) => `[${from.findIndex((s) => s.n === n) + 1}]`).join(' ') || '—'}</td>}</tr>)}</tbody>
        </table>
      </div>
      {from.length > 0 && <ol className="pd-dk-dim">{from.map((s) => <li key={s.n} dir={dirOf(s.h)}>{s.h}{s.s ? ` · ${s.s}` : ''}</li>)}</ol>}
      {tb.note && <p className="pd-dkt-key" dir={dirOf(tb.note)}>{tb.note}</p>}
      {hid.size > 0 && <button type="button" className="pd-dkd-back" onClick={() => up({ hid: [] })}><RotateCcw size={13} />{T('bringAll')}</button>}
      <div className="pd-dkc-acts">
        <button type="button" className="go" onClick={csv}><Download size={14} />{T('excel')}</button>
        <button type="button" onClick={copy}><Copy size={14} />{d.copied && Date.now() - d.copied < 4000 ? T('copied') : T('copy')}</button>
        {again}
      </div>
    </>);
  }

  /* ---------- diagram ---------- */
  if (d.kind === 'flow') return box(<FlowView d={d} T={T} again={again} />);

  /* ---------- patient ---------- */
  if (d.kind === 'patient') return box(<Patient d={d} up={up} T={T} again={again} busy={busy} work={work} call={call} />);

  /* ---------- poster ---------- */
  if (d.kind === 'poster') {
    const po = d.po;
    const secs = po.secs.map((s, k) => ({ ...s, k })).filter((s) => !hid.has(`s${s.k}`));
    const rtl = rtlOf(d.lang);
    const paper = {
      title: po.title, sub: po.sub, who: d.who || '', rtl, theme: look,
      secs, key: hid.has('key') ? [] : po.key, refs: hid.has('refs') ? [] : po.refs,
    };
    const print = () => savePaper('poster', paper, safeName(po.title, '.pdf'));
    const drawIt = async () => (await import('@/lib/docDraw')).drawPoster(paper, 0.4);
    return box(<>
      {secs.length > 0 && <DrawPreview draw={drawIt} dep={JSON.stringify(paper)} tall label={T('k_poster')} />}
      {looks}
      <div className="pd-dkt-poster">
        <div className="pd-dkt-ph"><b dir={dirOf(po.title)}>{po.title}</b>{po.sub && <span dir="auto">{po.sub}</span>}{d.who && <small dir="auto">{d.who}</small>}</div>
        {po.secs.map((s, k) => (hid.has(`s${k}`)
          ? <div key={k} className="pd-dkd-slide gone"><b dir={dirOf(s.h)}>{s.h}</b><button type="button" onClick={() => bring(`s${k}`)}><RotateCcw size={13} />{t('duck.deck.bring')}</button></div>
          : <div key={k} className="pd-dkd-slide"><div className="pd-dkd-top"><b dir={dirOf(s.h)}>{s.h}</b><button type="button" onClick={() => toggle(`s${k}`)} aria-label={T('hide')}><EyeOff size={15} /></button></div><div className="pd-dkd-body"><ul>{s.pts.map((p, j) => <li key={j} dir={dirOf(p)}><span>{p}</span></li>)}</ul></div></div>))}
        {po.key.length > 0 && <label className="pd-dkt-check"><input type="checkbox" checked={!hid.has('key')} onChange={() => toggle('key')} />{T('keyMsgs')}</label>}
        {po.refs.length > 0 && <label className="pd-dkt-check"><input type="checkbox" checked={!hid.has('refs')} onChange={() => toggle('refs')} />{T('refs')}</label>}
      </div>
      <div className="pd-dkc-acts"><button type="button" className="go" onClick={print} disabled={!secs.length || dl === 'poster'}>{dl === 'poster' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <Download size={14} />}{T('posterPdf')}</button>{again}</div>
      {dl === 'bad' && <p className="pd-dkd-err"><span>{t('duck.deck.dlBad')}</span></p>}
    </>);
  }

  /* ---------- the study plan ---------- */
  if (d.kind === 'plan') {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const name = (x) => (x.k === 'mock' ? T('mockDay') : x.k === 'review' ? T('reviewDay') : `${x.c}${x.part ? ' · ' + T('part').replace('{p}', x.part) : ''}${x.ph ? ' · ' + T('ph_' + (x.ph === 'learn' ? 'read' : x.ph)) : ''}${x.m ? ' · ' + T('min').replace('{n}', x.m) : ''}`);
    const fmt = (at) => new Date(at).toLocaleDateString(t('duck.tool.locale'), { weekday: 'long', day: 'numeric', month: 'short' });
    const all = d.days.reduce((a, x) => a + x.tasks.length, 0);
    const done = d.days.reduce((a, x) => a + x.done.length, 0);
    const tick = (i, j) => up((x) => ({ days: x.days.map((y, k) => (k !== i ? y : { ...y, done: y.done.includes(j) ? y.done.filter((z) => z !== j) : [...y.done, j] })) }));
    return box(<>
      <p className="pd-dk-dim">{T('planSay').replace('{n}', d.days.length).replace('{h}', hoursIn(d.mins / 60, en)).replace('{d}', done).replace('{a}', all)}</p>
      {d.tight && <p className="pd-dk-dim pd-dk-numw">{T('tight').replace('{n}', d.tight.need).replace('{h}', d.tight.have)}</p>}
      <div className="pd-dkt-bar"><i style={{ width: `${all ? Math.round((done / all) * 100) : 0}%` }} /></div>
      <ol className="pd-dkt-days">
        {d.days.map((y, i) => (
          <li key={i} className={y.at === today.getTime() ? 'now' : y.at < today.getTime() ? 'past' : ''}>
            <b>{T('day').replace('{n}', i + 1)} · <span>{fmt(y.at)}</span></b>
            {y.tasks.map((x, j) => (
              <div key={j} className={'pd-dkt-task' + (y.done.includes(j) ? ' ok' : '')}>
                <label><input type="checkbox" checked={y.done.includes(j)} onChange={() => tick(i, j)} /><span dir="auto">{name(x)}</span></label>
                {x.k === 'ch' && <span className="pd-dkt-tacts">
                  <button type="button" onClick={() => onOpen(x.r)} title={T('openCh')} aria-label={T('openCh')}><ExternalLink size={13} /></button>
                  {!OFF.has('exam') && <button type="button" onClick={() => onSend(`اختبرني: امتحان تجريبي على شابتر ${x.c}`)} title={T('testCh')} aria-label={T('testCh')}><ClipboardCheck size={13} /></button>}
                </span>}
              </div>
            ))}
          </li>
        ))}
      </ol>
      <div className="pd-dkc-acts">
        <button type="button" className="go" onClick={() => downloadIcs(d.days, (y) => `${subjName(d.subj)}: ${y.tasks.map(name).join(' · ')}`, safeName(subjName(d.subj), '.ics'))}><CalendarDays size={14} />{T('calendar')}</button>
        {again}
      </div>
    </>);
  }
  return null;
}

/* ---------- the exam itself ---------- */
function Exam({ d, up, T, again, onSend, busy }) {
  const [now, setNow] = useState(Date.now());
  const left = d.time ? d.at + d.time * 60000 - now : 0;
  useEffect(() => {
    if (!d.time || d.fin) return undefined;
    const iv = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(iv);
  }, [d.time, d.fin]);
  useEffect(() => { if (d.time && !d.fin && left <= 0) up({ fin: 1 }); }, [left]);  // eslint-disable-line react-hooks/exhaustive-deps
  const qs = d.qs || [];
  const score = qs.filter((q, k) => d.ans[k] === q.a).length;
  const wrong = qs.filter((q, k) => d.ans[k] !== q.a);
  const pick = (k, o) => { if (!d.fin) up((x) => ({ ans: { ...x.ans, [k]: o } })); };
  const mm = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const answered = Object.keys(d.ans).length;
  return (
    <>
      <div className="pd-dkt-exh">
        <span>{d.fin ? T('score').replace('{s}', score).replace('{n}', qs.length) : T('answered').replace('{k}', answered).replace('{n}', qs.length)}</span>
        {d.time > 0 && !d.fin && <span className={'pd-dkt-time' + (left < 60000 ? ' low' : '')}><Timer size={14} />{mm(left)}</span>}
      </div>
      {!!d.fin && <div className="pd-dkt-bar"><i style={{ width: `${qs.length ? Math.round((score / qs.length) * 100) : 0}%` }} /></div>}
      <ol className="pd-dkt-qs">
        {qs.map((q, k) => (
          <li key={k} className={d.fin ? (d.ans[k] === q.a ? 'ok' : 'no') : ''}>
            <p dir={dirOf(q.q)}><b>{k + 1}.</b> {q.q}{q.by !== 'ai' && <small className="pd-dkt-tag">{T(q.by === 'past' ? 'tagPast' : 'tagBank')}</small>}</p>
            <div className="pd-dkt-opts">
              {q.o.map((o, j) => {
                const cls = d.fin ? (j === q.a ? 'right' : d.ans[k] === j ? 'wrong' : '') : d.ans[k] === j ? 'on' : '';
                return <button type="button" key={j} className={cls} onClick={() => pick(k, j)} disabled={!!d.fin} dir={dirOf(o)}><i>{'abcdef'[j]}</i>{o}</button>;
              })}
            </div>
            {!!d.fin && q.e && <p className="pd-dkt-why" dir={dirOf(q.e)}>{q.e}</p>}
          </li>
        ))}
      </ol>
      <div className="pd-dkc-acts">
        {!d.fin && <button type="button" className="go" onClick={() => up({ fin: 1 })} disabled={busy}><Check size={14} />{T('submit')}</button>}
        {!!d.fin && wrong.length > 0 && <button type="button" className="go" onClick={() => up({ qs: wrong, ans: {}, fin: 0, at: Date.now() })}><RotateCcw size={14} />{T('redoWrong').replace('{n}', wrong.length)}</button>}
        {!!d.fin && <button type="button" onClick={() => onSend(`لخصلي ${nameOf(d)}`)}><FileText size={14} />{T('toSum')}</button>}
        {again}
      </div>
    </>
  );
}

/* ---------- flashcards and the discussion questions: a card to flip, «عرفتها / ما عرفتها», a box each (Leitner) ---------- */
function Cards({ d, up, list, T, again, hid, toggle, bring }) {
  const [mode, setMode] = useState('study');   // 'study' | 'all'
  const [flip, setFlip] = useState(false);
  const live = list.map((c, k) => ({ ...c, k })).filter((c) => !hid.has(`c${c.k}`));
  const now = Date.now();
  const later = d.later || [];
  const due = d.kind === 'viva'
    ? live.filter((c) => !(d.seen || []).includes(c.k)).sort((a, z) => later.indexOf(a.k) - later.indexOf(z.k))
    : live.filter((c) => (c.due || 0) <= now).sort((a, z) => (a.due || 0) - (z.due || 0));
  const cur = due[0];
  const mark = (ok) => {
    setFlip(false);
    // viva: «لسا» puts the question last; cards: «لسا» brings it back after the others, «عرفتها» moves it a box up
    if (d.kind === 'viva') { up((x) => (ok ? { seen: [...(x.seen || []), cur.k] } : { later: [...(x.later || []).filter((k) => k !== cur.k), cur.k] })); return; }
    up((x) => ({ cards: x.cards.map((c, j) => {
      if (j !== cur.k) return c;
      const box = ok ? Math.min(BOX_DAYS.length - 1, (c.box || 0) + 1) : 0;
      return { ...c, box, due: ok ? Date.now() + BOX_DAYS[box] * DAY : Date.now() };
    }) }));
  };
  const csv = () => downloadCsv(live.map((c) => [c.f, c.b]), safeName(nameOf(d), '.csv'));
  return (
    <>
      <div className="pd-dkd-chips">
        <button type="button" className={mode === 'study' ? 'on' : ''} onClick={() => setMode('study')}>{T('study')} ({due.length})</button>
        <button type="button" className={mode === 'all' ? 'on' : ''} onClick={() => setMode('all')}>{T('allCards')} ({live.length})</button>
      </div>
      {mode === 'study' && (cur ? (
        <div className="pd-dkt-card-w">
          <button type="button" className={'pd-dkt-card' + (flip ? ' flip' : '')} onClick={() => setFlip((v) => !v)}>
            <span className="f" dir={dirOf(cur.f)}>{cur.f}</span>
            {flip ? <span className="b" dir={dirOf(cur.b)}>{cur.b}</span> : <small>{T('tapFlip')}</small>}
          </button>
          {flip && <div className="pd-dkc-acts"><button type="button" onClick={() => mark(false)}><X size={14} />{T('notYet')}</button><button type="button" className="go" onClick={() => mark(true)}><Check size={14} />{T('gotIt')}</button></div>}
        </div>
      ) : <p className="pd-dkt-empty">{T(d.kind === 'viva' ? 'vivaDone' : 'noDue')}</p>)}
      {mode === 'all' && (
        <ul className="pd-dkt-clist">
          {list.map((c, k) => (hid.has(`c${k}`)
            ? <li key={k} className="gone"><span dir={dirOf(c.f)}>{c.f}</span><button type="button" onClick={() => bring(`c${k}`)}><RotateCcw size={12} /></button></li>
            : <li key={k}><b dir={dirOf(c.f)}>{c.f}</b><span dir={dirOf(c.b)}>{c.b}</span><button type="button" onClick={() => toggle(`c${k}`)} aria-label={T('hide')}><X size={12} /></button></li>))}
        </ul>
      )}
      <div className="pd-dkc-acts">
        {d.kind === 'cards' && <button type="button" onClick={csv}><Download size={14} />{T('anki')}</button>}
        {d.kind === 'viva' && <button type="button" onClick={() => up({ seen: [], later: [] })}><RotateCcw size={14} />{T('restart')}</button>}
        {again}
      </div>
      {d.kind === 'cards' && <p className="pd-dk-dim">{T('cardsSay')}</p>}
    </>
  );
}

function FlowView({ d, T, again }) {
  const ref = useRef(null);
  const [st, setSt] = useState('');
  const png = () => { setSt('wait'); downloadSvg(ref.current, safeName(d.fl.title || d.topic, '.png')).then(() => setSt('')).catch(() => setSt('bad')); };
  return (
    <>
      <div className="pd-dkt-fw"><Flow ref={ref} f={d.fl} /></div>
      <div className="pd-dkc-acts">
        <button type="button" className="go" onClick={png} disabled={st === 'wait'}>{st === 'wait' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <Download size={14} />}{T('png')}</button>
        {again}
      </div>
      {st === 'bad' && <p className="pd-dkd-err"><span>{T('pngBad')}</span></p>}
      <p className="pd-dk-dim">{T('flowSay')}</p>
    </>
  );
}

/* ---------- a patient to talk to: the case stays hidden until the student hands in what they think ---------- */
const caseText = (cs) => JSON.stringify(cs);
function Patient({ d, up, T, again, busy, work, call }) {
  const [q, setQ] = useState('');
  const [mine, setMine] = useState('');
  const cs = d.cs;
  const talk = (d.log || []).map((x) => `${x.me ? 'الصيدلي' : 'المريض'}: ${x.t}`).slice(-14).join('\n');
  const ask = () => {
    const text = q.trim();
    if (text.length < 2 || busy || d.grade) return;
    setQ('');
    up((x) => ({ log: [...(x.log || []), { me: 1, t: text }] }));
    work(async () => {
      const r = await call('patient', `الحالة (سرّية):\n${caseText(cs)}\n\nالمحادثة لهلأ:\nالمريض: ${cs.say}\n${talk}\n\nسؤال الصيدلي هلأ:\n${text}`, []);
      up((x) => ({ log: [...(x.log || []), { t: r.a.replace(/\s*\[[^\]]{1,12}\]/g, '') }] }));   // a patient cites nothing
    });
  };
  const hand = () => {
    if (mine.trim().length < 5 || busy) return;
    work(async () => {
      const r = await call('pgrade', `الحالة:\n${caseText(cs)}\n\nأسئلة الطالب للمريض:\n${(d.log || []).filter((x) => x.me).map((x) => '- ' + x.t).join('\n') || '(ما سأل)'}\n\nتقييم الطالب وخطته:\n${mine.trim()}`, []);
      up({ grade: r.a, mine: mine.trim() });
    });
  };
  return (
    <>
      <p className="pd-dkt-who"><Stethoscope size={14} aria-hidden="true" /><span dir="auto">{cs.who}</span></p>
      <div className="pd-dkt-talk">
        <p className="pt" dir={dirOf(cs.say)}>{cs.say}</p>
        {(d.log || []).map((x, k) => <p key={k} className={x.me ? 'me' : 'pt'} dir={dirOf(x.t)}>{x.t}</p>)}
      </div>
      {!d.grade && (
        <>
          <form className="pd-dkt-ask" onSubmit={(e) => { e.preventDefault(); ask(); }}>
            <input value={q} onChange={(e) => setQ(e.target.value.slice(0, 300))} placeholder={T('askPatient')} dir="auto" disabled={busy} />
            <button type="submit" disabled={busy || q.trim().length < 2} aria-label={T('send')}><Send size={16} /></button>
          </form>
          <label className="pd-dkd-f"><span>{T('yourDx')}</span>
            <textarea value={mine} onChange={(e) => setMine(e.target.value.slice(0, 1500))} rows={3} placeholder={T('yourDxPh')} dir="auto" disabled={busy} />
          </label>
          <div className="pd-dkc-acts"><button type="button" className="go" onClick={hand} disabled={busy || mine.trim().length < 5}><Check size={14} />{T('handIn')}</button></div>
          <p className="pd-dk-dim">{T('patientSay')}</p>
        </>
      )}
      {d.grade && (
        <>
          <div className="pd-dk-txt pd-dkt-grade" dir="auto">{d.grade.split('\n').filter(Boolean).map((l, k) => <p key={k} dir={dirOf(l)}>{l}</p>)}</div>
          <details className="pd-dkt-case"><summary>{T('theCase')}</summary>
            <dl>{['dx', 'hx', 'meds', 'allergy', 'vitals', 'labs', 'plan'].filter((k) => cs[k]).map((k) => <React.Fragment key={k}><dt>{T('c_' + k)}</dt><dd dir={dirOf(cs[k])}>{cs[k]}</dd></React.Fragment>)}</dl>
          </details>
          <div className="pd-dkc-acts">{again}</div>
        </>
      )}
    </>
  );
}

