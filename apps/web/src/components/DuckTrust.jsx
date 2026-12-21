import React, { useMemo, useState } from 'react';
import { ShieldCheck, ShieldAlert, ShieldQuestion, BadgeCheck, TriangleAlert, Flag, LoaderCircle, Send, Calculator, CircleAlert } from 'lucide-react';
import { verifyDuck, reportDuck } from '@/lib/duck';
import { FORMULAS, compute, inQuestion, round } from '@/lib/duckCalc';

/* How far a Quack answer can be trusted (owner, 2026-12-21: «كيف ممكن نخليه مضمون لحد عالي» → the 8 steps). The worker's
   checks (workers/transfer/src/duckTrust.js) come with the answer as chk: { v, lines, nums, ver }; here they are shown:
   a label on top (from the notes, partly outside, outside, not in the notes, corrected by the team), each line by what
   backs it (a dotted line: no source; muted: outside the notes; red: the second model thinks it is wrong), numbers no
   source says, «تحقق من الجواب» (a second model, on demand) and «بلّغ عن غلط». */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// lucide «triangle-alert», drawn inline (the answer is html)
// lucide «check»
const CHECK = '<svg class="pd-dk-wi" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const WARN = '<svg class="pd-dk-wi" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>';

// the answer: plain text with **bold**, «- » points and [n] marks → safe html, each line marked by chk
export function answerHtml(a, chk, t) {
  const st = (chk && chk.lines) || [];
  const nums = {}; ((chk && chk.nums) || []).forEach((x) => { if (typeof x.k === 'number') (nums[x.k] = nums[x.k] || []).push(x.n); });
  // the second model's check (duckTrust.js applyVer): a line corrected from the notes, folded with what it said; a line
  // neither model could back from the notes, «مش أكيدة»
  const ver = (chk && chk.ver) || {};
  const fixed = {}; (ver.fixed || []).forEach((x) => { fixed[x.k] = x.was; });
  const doubt = new Set((ver.doubt || []).map((x) => x.k));
  const inline = (l, k) => {
    let h = esc(l);
    (nums[k] || []).forEach((n) => { const e = esc(n); const at = h.indexOf(e); if (at >= 0) h = h.slice(0, at) + `<mark class="pd-dk-num" title="${esc(t('duck.trust.num'))}">${e}</mark>` + h.slice(at + e.length); });
    return h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[(\d{1,2})\]/g, '<sup class="pd-dk-n">$1</sup>');
  };
  const wrap = (h, k) => {
    if (fixed[k] !== undefined) {
      return `<span class="pd-dk-fixed">${h}</span> <details class="pd-dk-was"><summary>${CHECK}${esc(t('duck.trust.fixedL'))}</summary>${esc(t('duck.trust.was'))}: ${esc(fixed[k])}</details>`;
    }
    if (doubt.has(k)) return `<span class="pd-dk-doubt">${h}</span> <span class="pd-dk-why">${WARN}${esc(t('duck.trust.doubtL'))}</span>`;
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
    if (m) out += `<li>${wrap(inline(m[1], k), k)}</li>`;
    else if (l.trim()) out += `<p>${wrap(inline(l, k), k)}</p>`;
  });
  return out + (list ? '</ul>' : '');
}

const CHIP = {
  site: [ShieldCheck, 'ok'], fixed: [BadgeCheck, 'ok'], mixed: [ShieldAlert, 'mid'], out: [ShieldQuestion, 'warn'], none: [ShieldQuestion, 'warn'],
};
export function TrustChip({ chk, t }) {
  if (!chk || !CHIP[chk.v]) return null;
  const [Ico, cls] = CHIP[chk.v];
  const ver = chk.ver;
  return (
    <div className="pd-dk-trust">
      <span className={'pd-dk-chip ' + cls}><Ico size={14} aria-hidden="true" />{t('duck.trust.' + chk.v)}</span>
      {ver && !(ver.fixed || []).length && !(ver.doubt || []).length && <span className="pd-dk-chip ok"><BadgeCheck size={14} aria-hidden="true" />{t('duck.trust.verOk')}</span>}
      {ver && (ver.fixed || []).length > 0 && <span className="pd-dk-chip ok"><BadgeCheck size={14} aria-hidden="true" />{t('duck.trust.verFixed').replace('{n}', ver.fixed.length)}</span>}
      {ver && (ver.doubt || []).length > 0 && <span className="pd-dk-chip bad"><TriangleAlert size={14} aria-hidden="true" />{t('duck.trust.verDoubt').replace('{n}', ver.doubt.length)}</span>}
    </div>
  );
}

// the key to the marks, only for the marks this answer has
export function TrustKey({ chk, t }) {
  if (!chk) return null;
  const st = chk.lines || [];
  const keys = [
    (st.includes('none') || st.includes('weak')) && 'keyUn',
    chk.nums && chk.nums.some((x) => typeof x.k === 'number') && 'keyNum',
    chk.ver && (chk.ver.doubt || []).length > 0 && 'keyDoubt',
  ].filter(Boolean);
  if (!keys.length) return null;
  return <p className="pd-dk-dim pd-dk-key">{keys.map((k) => t('duck.trust.' + k)).join(' · ')}</p>;
}

// «تحقق من الجواب» and «بلّغ عن غلط» under an answer; onVer({ a, chk }) puts the checked (and maybe corrected) answer in the message
export function TrustActs({ m, q, t, onVer }) {
  const [st, setSt] = useState('');      // '', 'ver', 'verBad'
  const [rep, setRep] = useState(null);  // null | { note, st: '' | 'wait' | 'done' | 'bad' }
  const canVer = m.by !== 'fix' && !(m.chk && m.chk.ver) && m.chk && m.chk.lines;
  const verify = async () => {
    setSt('ver');
    try {
      const ids = (m.src || []).filter((s) => s.k !== 'lib').map((s) => s.i);
      const r = await verifyDuck(q, m.a, ids, m.by);
      onVer({ a: r.a, chk: r.chk });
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
export function CalcCard({ c, q, t, en }) {
  const [vals, setVals] = useState(() => c.steps.map((s) => JSON.parse(JSON.stringify(s.v))));
  const done = useMemo(() => compute({ steps: c.steps.map((s, k) => ({ ...s, v: vals[k] })) }), [vals, c.steps]);
  const put = (k, key, x) => setVals((all) => all.map((v, j) => {
    if (j !== k) return v;
    const cur = v[key];
    return { ...v, [key]: Array.isArray(cur) ? [x === '' ? NaN : +x, ...cur.slice(1)] : (x === '' ? NaN : +x) };
  }));
  const last = done[done.length - 1];
  const label = (key) => { const s = t('duck.calc.in.' + key); return s === 'duck.calc.in.' + key ? key : s; };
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
              const okQ = ref || sex || inQuestion(q, v, s.q && s.q[key]);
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
          ) : <p className="pd-dk-dim">{t('duck.calc.err').replace('{x}', label(s.err))}</p>}
        </div>
      ))}
      {last && last.run && <p className="pd-dk-calc-ans"><span>{t('duck.calc.answer')}</span><b dir="ltr">{round(last.run.x)} {last.run.u}</b></p>}
      {c.miss && c.miss.length > 0 && <p className="pd-dk-dim">{t('duck.calc.miss').replace('{x}', c.miss.join('، '))}</p>}
      {c.note && <p dir="auto" className="pd-dk-calc-note">{c.note}</p>}
      <p className="pd-dk-dim">{t('duck.calc.say')} {t('duck.calc.study')}</p>
    </div>
  );
}
