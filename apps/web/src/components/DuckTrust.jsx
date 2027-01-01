import React, { useMemo, useState } from 'react';
import { ShieldCheck, ShieldAlert, ShieldQuestion, BadgeCheck, Flag, LoaderCircle, Send, Calculator, CircleAlert, Globe, Paperclip } from 'lucide-react';
import { verifyDuck, reportDuck } from '@/lib/duck';
import { dirOf } from '@/lib/duckTools';
import { ltrBits } from '@/lib/ltr';
import { FORMULAS, compute, ends, inQuestion, round, settle } from '@/lib/duckCalc';

/* How far a Quack answer can be trusted (owner, 2026-12-21: «كيف ممكن نخليه مضمون لحد عالي» → the 8 steps). The worker's
   checks (workers/transfer/src/duckTrust.js) come with the answer as chk: { v, lines, nums, ver }; here they are shown:
   a label on top (from the notes, partly outside, outside, not in the notes, corrected by the team), each line by what
   backs it (a dotted line: no source; muted: outside the notes), numbers no source says, «تحقق من الجواب» and «بلّغ عن
   غلط». The second model's review leaves no mark: its corrections are already in the answer and unbacked lines are gone. */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// lucide «triangle-alert», drawn inline (the answer is html)
// the answer: plain text with **bold**, «- » points and [n] marks → safe html, each line marked by chk
export function answerHtml(a, chk, t) {
  const st = (chk && chk.lines) || [];
  const nums = {}; ((chk && chk.nums) || []).forEach((x) => { if (typeof x.k === 'number') (nums[x.k] = nums[x.k] || []).push(x.n); });
  const inline = (l, k) => {
    let h = esc(ltrBits(l));
    (nums[k] || []).forEach((n) => { const e = esc(n); const at = h.indexOf(e); if (at >= 0) h = h.slice(0, at) + `<mark class="pd-dk-num" title="${esc(t('duck.trust.num'))}">${e}</mark>` + h.slice(at + e.length); });
    return h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[(\d{1,2})\]/g, '<sup class="pd-dk-n">$1</sup>').replace(/\u2066/g, '<bdi dir="ltr">').replace(/\u2069/g, '</bdi>');
  };
  const wrap = (h, k) => {
    const s = st[k];
    const cls = { none: 'pd-dk-un', weak: 'pd-dk-weak', out: 'pd-dk-out' }[s];
    if (!cls) return h;
    const tip = { none: 'un', weak: 'weak', out: 'outL' }[s];
    return `<span class="${cls}" title="${esc(t('duck.trust.' + tip))}">${h}</span>`;
  };
  let out = '', list = false;
  String(a).split('\n').forEach((l, k) => {
    const m = l.match(/^\s*[-•*]\s+(.*)$/);
    if (m && !list) { out += '<ul>'; list = true; }
    if (!m && list) { out += '</ul>'; list = false; }
    if (m) out += `<li dir="${dirOf(m[1])}">${wrap(inline(m[1], k), k)}</li>`;
    else if (l.trim()) out += `<p dir="${dirOf(l)}">${wrap(inline(l, k), k)}</p>`;
  });
  return out + (list ? '</ul>' : '');
}

const CHIP = {
  unrev: [ShieldAlert, 'warn'], site: [ShieldCheck, 'ok'], fixed: [BadgeCheck, 'ok'], mixed: [ShieldAlert, 'mid'], out: [ShieldQuestion, 'warn'], none: [ShieldQuestion, 'warn'], web: [Globe, 'mid'], mine: [Paperclip, 'ok'], mineOut: [Paperclip, 'mid'], text: [Paperclip, 'ok'], solved: [BadgeCheck, 'ok'],
};
export function TrustChip({ chk, t }) {
  if (!chk || chk.no || !CHIP[chk.v]) return null;
  const k = chk.unrev ? 'unrev' : chk.v, [Ico, cls] = CHIP[k];   // a dose or a patient nobody reviewed is never «from the notes» alone
  return (
    <div className="pd-dk-trust">
      <span className={'pd-dk-chip ' + cls}><Ico size={14} aria-hidden="true" />{t('duck.trust.' + k)}</span>
    </div>
  );
}

// the key to the marks, only for the marks this answer has
export function TrustKey({ chk, t }) {
  if (!chk) return null;
  const st = chk.lines || [];
  const keys = [
    st.includes('none') && 'keyUn',
    st.includes('weak') && 'keyWeak',
    chk.nums && chk.nums.some((x) => typeof x.k === 'number') && 'keyNum',
  ].filter(Boolean);
  if (!keys.length) return null;
  return <p className="pd-dk-dim pd-dk-key">{keys.map((k) => t('duck.trust.' + k)).join(' · ')}</p>;
}

// «تحقق من الجواب» and «بلّغ عن غلط» under an answer; onVer({ a, chk }) puts the checked (and maybe corrected) answer in the message
export function TrustActs({ m, q, t, onVer, children }) {
  const [st, setSt] = useState('');      // '', 'ver', 'verBad'
  const [rep, setRep] = useState(null);  // null | { note, st: '' | 'wait' | 'done' | 'bad' }
  const canVer = m.by !== 'fix' && !(m.chk && m.chk.ver) && m.chk && m.chk.lines;
  const verify = async () => {
    setSt('ver');
    try {
      const ids = (m.src || []).filter((s) => s.k !== 'lib').map((s) => s.i);
      const r = await verifyDuck(q, m.a, ids, m.by, m.seen ? { seen: m.seen, mine: m.chk.lines.flatMap((x, k) => (x === 'mine' ? [k] : [])) } : {});
      onVer({ a: r.a, chk: r.chk, src: r.src });
      setSt('');
    } catch { setSt('verBad'); }
  };
  const send = async () => {
    if (!rep || rep.note.trim().length < 3) return;
    setRep({ ...rep, st: 'wait' });
    try { await reportDuck({ q, a: m.a, by: m.by, mode: m.mode, note: rep.note.trim() }); setRep({ ...rep, st: 'done' }); }
    catch { setRep({ ...rep, st: 'bad' }); }
  };
  return (
    <>
      <div className="pd-dkc-acts pd-dk-tacts">
        {children}
        {canVer && <button type="button" onClick={verify} disabled={st === 'ver'}>{st === 'ver' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <BadgeCheck size={14} />}{t(st === 'ver' ? 'duck.trust.verifying' : 'duck.trust.verify')}</button>}
        {m.by !== 'fix' && !rep && <button type="button" onClick={() => setRep({ note: '', st: '' })}><Flag size={14} />{t('duck.trust.report')}</button>}
      </div>
      {st === 'verBad' && <p className="pd-dk-dim">{t('duck.err.busy')}</p>}
      {rep && rep.st !== 'done' && (
        <div className="pd-dk-rep">
          <textarea dir="auto" rows={2} value={rep.note} maxLength={1000} placeholder={t('duck.trust.repSay')} onChange={(e) => setRep({ ...rep, note: e.target.value })} />
          <button type="button" className="go" onClick={send} disabled={rep.st === 'wait' || rep.note.trim().length < 3}>{rep.st === 'wait' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <Send size={14} />}{t('duck.trust.repSend')}</button>
          {rep.st === 'bad' && <small className="pd-dk-dim">{t('duck.trust.repBad')}</small>}
        </div>
      )}
      {rep && rep.st === 'done' && <p className="pd-dk-dim">{t('duck.trust.repDone')}</p>}
    </>
  );
}

/* The calculator's card (step 3; lib/duckCalc.js): the values read from the question, each marked when the question does
   not say it, editable; then every step's formula, the numbers put in, and the result. */
const IN_UNIT = (v) => (!Array.isArray(v) ? '' : v.length >= 4 ? `${v[1]} / ${v[2]} ${v[3]}` : v.slice(1).filter((x) => typeof x === 'string').join(' '));
export function CalcCard({ c: c0, q, t, en }) {
  const c = useMemo(() => settle(c0, q), [c0, q]);
  const [vals, setVals] = useState(() => c.steps.map((s) => JSON.parse(JSON.stringify(s.v))));
  const done = useMemo(() => compute({ steps: c.steps.map((s, k) => ({ ...s, v: vals[k] })) }), [vals, c.steps]);
  const put = (k, key, x) => setVals((all) => all.map((v, j) => {
    if (j !== k) return v;
    const cur = v[key];
    return { ...v, [key]: Array.isArray(cur) ? [x === '' ? NaN : +x, ...cur.slice(1)] : (x === '' ? NaN : +x) };
  }));
  const last = done[done.length - 1];
  const label = (key) => { const s = t('duck.calc.in.' + key); return s === 'duck.calc.in.' + key ? key : s; };
  // a step that did not work: the card says so and what it lacks, never «the maths is exact» (owner, 2026-12-23)
  const first = done.find((s) => !s.run), stop = !!first;
  const lacks = stop ? Array.from(new Set([...(FORMULAS[first.f].in.includes(first.err) ? [label(first.err)] : []), ...(c.miss || []).map(label)])) : [];
  if (stop && !lacks.length) lacks.push(FORMULAS[first.f].n[en ? 1 : 0]);
  return (
    <div className="pd-dk-calc">
      <h3><Calculator size={16} aria-hidden="true" />{t('duck.calc.title')}</h3>
      {c.ask && <p dir="auto" className="pd-dk-calc-ask">{c.ask}</p>}
      {done.map((s, k) => (
        <div key={k} className="pd-dk-calc-step">
          <b dir="auto">{done.length > 1 ? `${k + 1}. ` : ''}{FORMULAS[s.f].n[en ? 1 : 0]}</b>
          <div className="pd-dk-calc-in">
            {Object.entries(vals[k]).map(([key, v]) => {
              const ref = v && typeof v === 'object' && !Array.isArray(v) && 'ref' in v;
              const sex = key === 'sex' || key === 'to';
              const okQ = ref || sex || inQuestion(q, v, s.q && s.q[key], key);
              return (
                <label key={key} className={okQ ? '' : 'warn'}>
                  <span>{label(key)}</span>
                  {ref ? <em dir="ltr">= {round(((done[+v.ref - 1] || {}).run || {}).x)} {((done[+v.ref - 1] || {}).run || {}).u}</em>
                    : sex ? <em dir="ltr">{String(v)}</em>
                    : <><input type="number" inputMode="decimal" dir="ltr" value={Number.isFinite(Array.isArray(v) ? v[0] : v) ? (Array.isArray(v) ? v[0] : v) : ''} onChange={(e) => put(k, key, e.target.value)} /><em dir="ltr">{IN_UNIT(v)}</em></>}
                  {!okQ && <small><CircleAlert size={12} aria-hidden="true" />{t('duck.calc.notInQ')}</small>}
                </label>
              );
            })}
          </div>
          {s.run ? (
            <ol className="pd-dk-calc-ol" dir="ltr">
              {s.run.steps.map((x, j) => <li key={j}><span>{x.f}</span><code>{x.s}</code><b>= {x.r}</b></li>)}
            </ol>
          ) : <p className="pd-dk-calc-bad" role="alert"><CircleAlert size={14} aria-hidden="true" /><span>{t('duck.calc.' + (s.why || 'err')).replace('{x}', label(s.err))}</span></p>}
        </div>
      ))}
      {last && last.run && ends(done).map((s) => <p key={s.k} className="pd-dk-calc-ans"><span>{ends(done).length > 1 ? FORMULAS[s.f].n[en ? 1 : 0] : t('duck.calc.answer')}</span><b dir="ltr">{round(s.run.x)} {s.run.u}</b></p>)}
      {c.miss && c.miss.length > 0 && !stop && <p className="pd-dk-dim">{t('duck.calc.miss').replace('{x}', c.miss.map(label).join('، '))}</p>}
      {c.note && <p dir="auto" className="pd-dk-calc-note">{c.note}</p>}
      <p className="pd-dk-dim">{stop ? t('duck.calc.stop').replace('{x}', lacks.join('، ')) : t('duck.calc.say')} {t('duck.calc.study')}</p>
    </div>
  );
}
