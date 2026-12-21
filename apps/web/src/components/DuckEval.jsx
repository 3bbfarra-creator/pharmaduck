import React, { useState } from 'react';
import { GraduationCap, LoaderCircle, Square } from 'lucide-react';
import { twPost } from '@/lib/tweaks';
import { searchNotes } from '@/lib/duck';
import { QBANKS, questionsFor } from '@/lib/xpDoors';

/* «امتحن Quack» on /dev (owner, 2026-12-21, step 6 of «كيف ممكن نخليه مضمون»): the site's own questions with known answers
   (lib/xpDoors.js questionsFor: the challenges' banks and past exams) go to each chosen model of the chain through the
   worker's /duck/eval (developers only; it counts in that model's day, not in any student's questions), with the notes the
   chat would find for them, and the answer's letter is compared with the right one. So the chain is ordered by numbers,
   and a change to the prompt or the search can be measured. Every model gets the same questions (a fixed shuffle). */

const SUBJ = { pharma: 'الفارما', tox: 'السموم', rx: 'المداواة', phys: 'الباثوفسيو', gen: 'الجينات', dd: 'تصميم الأدوية', med: 'الكيمياء الدوائية', org: 'العضوية' };
const MODELS = [['gemini', 'Gemini Flash-Lite'], ['gemini2', 'Gemini Flash'], ['mistral', 'Mistral'], ['gemma', 'Gemma'], ['qwen', 'Groq · Qwen 3'], ['openrouter', 'OpenRouter · DeepSeek'], ['cerebras', 'Cerebras'], ['groq', 'Groq · Llama'], ['groq2', 'Groq · GPT-OSS'], ['llama4', 'Groq · Llama 4'], ['cf', 'Cloudflare · Llama'], ['cf2', 'Cloudflare (2)']];
const KEY = 'pd_duck_eval';
const L = 'abcdefgh';

// a fixed shuffle, so every model and every run gets the same questions
function pickSome(all, n, seed = 7) {
  const a = all.slice();
  let x = seed;
  for (let k = a.length - 1; k > 0; k--) { x = (x * 1103515245 + 12345) % 2147483648; const j = x % (k + 1); [a[k], a[j]] = [a[j], a[k]]; }
  return a.slice(0, n);
}
const textOf = (q) => `${q.q}\n${q.o.map((o, k) => `${L[k]}) ${o}`).join('\n')}`;
// the letter Quack chose: «الجواب: b» / «Answer: (c)», else the option whose text the first lines say
export function letterOf(a, q) {
  const s = String(a || '');
  const m = s.match(/(?:الجواب|الإجابة|answer)\s*[:：]?\s*\**\s*\(?([a-h])\)?(?:[).\s:]|$)/i);
  if (m) return L.indexOf(m[1].toLowerCase());
  const head = s.split('\n').slice(0, 3).join(' ').toLowerCase();
  const hits = q.o.map((o, k) => [k, String(o).toLowerCase().trim()]).filter(([, o]) => o.length > 2 && head.includes(o));
  return hits.length === 1 ? hits[0][0] : -1;
}

export default function DuckEval() {
  const [subj, setSubj] = useState(['pharma', 'tox', 'rx']);
  const [n, setN] = useState(20);
  const [models, setModels] = useState(['gemini', 'gemini2', 'mistral', 'qwen', 'groq2']);
  const [run, setRun] = useState(null);   // { at, n, rows: { id: { ok, bad, none, err, ms, wrong: [] } } }
  const [busy, setBusy] = useState('');
  const [open, setOpen] = useState('');
  const stop = React.useRef(false);
  React.useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v) setRun(v); } catch { /* none */ } }, []);
  const tog = (list, set, x) => set(list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

  const go = async () => {
    stop.current = false;
    setBusy('بجمع الأسئلة…');
    const all = [];
    for (const s of subj) { try { (await questionsFor(s)).forEach((q) => { if (q.o.length <= 8 && q.q.length < 900) all.push(q); }); } catch { /* skip */ } }
    const qs = pickSome(all, n);
    if (!qs.length) { setBusy(''); return; }
    const ids = [];
    for (const q of qs) { let f = []; try { f = await searchNotes(q.q + ' ' + q.o.join(' ')); } catch { /* none */ } ids.push(f.map((d) => d.i)); }
    const res = { at: Date.now(), n: qs.length, rows: {} };
    for (const id of models) {
      const row = { ok: 0, bad: 0, none: 0, err: 0, ms: 0, wrong: [] };
      res.rows[id] = row;
      for (let k = 0; k < qs.length; k++) {
        if (stop.current) break;
        setBusy(`${(MODELS.find((m) => m[0] === id) || [id, id])[1]}: ${k + 1} من ${qs.length}`);
        let r = null;
        try { r = await twPost('/duck/eval', { q: textOf(qs[k]), ids: ids[k].filter((x) => typeof x === 'number'), m: id }); } catch (e) { r = { err: e.code || 'net' }; }
        if (r.err) { row.err++; if (r.err === 'full' || r.err === 'nokey' || r.err === 'nomodel') { row.stop = r.err; break; } continue; }
        row.ms += r.ms || 0;
        const got = letterOf(r.a, qs[k]);
        if (got === qs[k].a) row.ok++;
        else { if (got < 0) row.none++; else row.bad++; row.wrong.push({ q: qs[k].q, right: qs[k].o[qs[k].a], got: got >= 0 ? qs[k].o[got] : '', a: String(r.a).slice(0, 600) }); }
        setRun({ ...res });
      }
      if (stop.current) break;
    }
    setRun(res);
    try { localStorage.setItem(KEY, JSON.stringify(res)); } catch { /* full */ }
    setBusy('');
  };

  const rows = run ? Object.entries(run.rows).map(([id, r]) => ({ id, ...r, done: r.ok + r.bad + r.none })).sort((a, z) => z.ok / Math.max(1, z.done) - a.ok / Math.max(1, a.done)) : [];
  return (
    <section className="pd-dv-card">
      <h2><GraduationCap size={18} /> امتحن «Quack»</h2>
      <p className="pd-dv-dim">بيبعت أسئلة من بنوك الموقع والامتحانات السابقة (جوابها معروف) لكل موديل، مع نفس مقاطع الشرح اللي بيلاقيها الشات، وبيحسب نسبة الصح. كل سؤال بياخد من يوم الموديل نفسه، مش من أسئلة الطلاب.</p>
      <div className="pd-dke-opts">
        <div>{Object.entries(SUBJ).filter(([k]) => QBANKS[k]).map(([k, v]) => <button type="button" key={k} className={subj.includes(k) ? 'on' : ''} onClick={() => tog(subj, setSubj, k)}>{v}</button>)}</div>
        <div>{[10, 20, 40].map((x) => <button type="button" key={x} className={n === x ? 'on' : ''} onClick={() => setN(x)}>{x} سؤال</button>)}</div>
        <div>{MODELS.map(([k, v]) => <button type="button" key={k} className={models.includes(k) ? 'on' : ''} onClick={() => tog(models, setModels, k)}>{v}</button>)}</div>
      </div>
      {busy
        ? <button type="button" className="pd-dv-go" onClick={() => { stop.current = true; }}><Square size={16} /> وقّف · {busy} <LoaderCircle size={16} className="pd-dk-spin" /></button>
        : <button type="button" className="pd-dv-go" disabled={!subj.length || !models.length} onClick={go}><GraduationCap size={16} /> ابدأ الامتحان ({n * models.length} طلب)</button>}
      {rows.length > 0 && (
        <div className="pd-dkm">
          <p className="pd-dv-dim">{new Date(run.at).toLocaleString('ar')} · {run.n} سؤال</p>
          {rows.map((r) => (
            <div key={r.id} className={'pd-dkm-row ' + (r.done && r.ok / r.done >= 0.8 ? 'ok' : r.done && r.ok / r.done >= 0.6 ? 'warn' : 'bad')}>
              <span className="pd-dkm-name"><b>{(MODELS.find((m) => m[0] === r.id) || [r.id, r.id])[1]}</b><small>{r.stop ? { full: 'خلص يومه', nokey: 'ما في مفتاح', nomodel: 'الموديل مش متوفر' }[r.stop] : `${r.done ? Math.round((r.done ? r.ms / r.done : 0) / 100) / 10 : 0} ث للسؤال`}</small></span>
              <span className="pd-dkm-st"><b>{r.done ? Math.round((100 * r.ok) / r.done) : 0}%</b><small>صح {r.ok} · غلط {r.bad} · ما حسم {r.none}{r.err ? ` · ما رد ${r.err}` : ''}</small></span>
              {r.wrong.length > 0 && <button type="button" className="pd-dke-more" onClick={() => setOpen(open === r.id ? '' : r.id)}>{open === r.id ? 'سكّر' : 'شوف الغلط'}</button>}
              {open === r.id && (
                <ol className="pd-dke-wrong">
                  {r.wrong.map((w, k) => <li key={k} dir="auto"><b>{w.q}</b><small>الصح: {w.right}{w.got ? ` · جاوب: ${w.got}` : ' · ما حسم'}</small></li>)}
                </ol>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
