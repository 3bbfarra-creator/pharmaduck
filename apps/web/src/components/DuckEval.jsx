import React, { useState } from 'react';
import { GraduationCap, LoaderCircle, Play, Square } from 'lucide-react';
import { QBANKS } from '@/lib/xpDoors';
import { MODELS, nameOf, useEval, startEval, stopEval, openEval, canGoOn } from '@/lib/duckEvalRun';

/* «امتحن Quack» on /dev (owner, 2026-12-21, step 6 of «كيف ممكن نخليه مضمون»): the site's own questions with known answers
   (lib/xpDoors.js questionsFor: the challenges' banks and past exams) go to each chosen model of the chain through the
   worker's /duck/eval (developers only; it counts in that model's day, not in any student's questions), with the notes the
   chat would find for them, and the answer's letter is compared with the right one. So the chain is ordered by numbers,
   and a change to the prompt or the search can be measured. Every model gets the same questions (a fixed shuffle). */

const SUBJ = { pharma: 'الفارما', tox: 'السموم', rx: 'المداواة', phys: 'الباثوفسيو', gen: 'الجينات', dd: 'تصميم الأدوية', med: 'الكيمياء الدوائية', org: 'العضوية', draw: 'رسومات' };   // draw: lib/molPic.js

const WHY = { find: 'المعلومة ما كانت بالمقاطع', read: 'فهم السؤال غلط', think: 'المعلومة كانت قدامه وغلط بالتفكير', '': 'ما انعرف السبب' };
const whys = (r) => Object.keys(WHY).map((k) => [k, r.wrong.filter((w) => w.why === k).length]).filter(([, n]) => n);

export default function DuckEval() {
  const [subj, setSubj] = useState(['pharma', 'tox', 'rx']);
  const [n, setN] = useState(20);
  const [models, setModels] = useState(['gemini', 'gemini2', 'gemma', 'qwen', 'groq2']);
  const [open, setOpen] = useState('');
  // the run itself lives in lib/duckEvalRun.js: it goes on while this page is closed, and picks up where it was cut
  const { res: run, busy, other } = useEval();
  React.useEffect(() => { openEval(); }, []);
  const more = !busy && !other && canGoOn(run);
  // while it runs the choices shown are the run's own
  const on = busy && run && run.want && run.end === undefined ? run.want : { subj, n, models };
  const tog = (list, set, x) => set(list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

  const rows = run ? Object.entries(run.rows).map(([id, r]) => ({ id, ...r, done: r.ok + r.bad + r.none })).sort((a, z) => z.ok / Math.max(1, z.done) - a.ok / Math.max(1, a.done)) : [];
  return (
    <section className="pd-dv-card">
      <h2><GraduationCap size={18} /> امتحن «Quack»</h2>
      <p className="pd-dv-dim">بيبعت أسئلة من بنوك الموقع والامتحانات السابقة (جوابها معروف) لكل موديل، مع نفس مقاطع الشرح اللي بيلاقيها الشات، وبيحسب نسبة الصح. كل سؤال بياخد من يوم الموديل نفسه، مش من أسئلة الطلاب. بيضل شغال وإنت بصفحات الموقع التانية، ولو سكّرت الموقع بيكمّل من نفس السؤال لما ترجع لهون.</p>
      <div className="pd-dke-opts">
        <div>{Object.entries(SUBJ).filter(([k]) => QBANKS[k] || k === 'draw').map(([k, v]) => <button type="button" key={k} disabled={!!busy} className={on.subj.includes(k) ? 'on' : ''} onClick={() => tog(subj, setSubj, k)}>{v}</button>)}</div>
        <div>{[10, 20, 40].map((x) => <button type="button" key={x} disabled={!!busy} className={on.n === x ? 'on' : ''} onClick={() => setN(x)}>{x} سؤال</button>)}</div>
        <div>{MODELS.map(([k, v]) => <button type="button" key={k} disabled={!!busy} className={on.models.includes(k) ? 'on' : ''} onClick={() => tog(models, setModels, k)}>{v}</button>)}</div>
      </div>
      {busy
        ? <button type="button" className="pd-dv-go" onClick={stopEval}><Square size={16} /> وقّف · {busy} <LoaderCircle size={16} className="pd-dk-spin" /></button>
        : other ? <p className="pd-dv-dim">الامتحان شغال بتبويب تاني من الموقع.</p>
        : <>
            {more && <button type="button" className="pd-dv-go" onClick={() => startEval(null, true)}><Play size={16} /> كمّل من وين وقف ({rows.reduce((s, r) => s + r.k, 0)} من {run.n * run.want.models.length})</button>}{' '}
            <button type="button" className="pd-dv-go" disabled={!subj.length || !models.length} onClick={() => startEval({ subj, n, models })}><GraduationCap size={16} /> {more ? 'من الأول' : 'ابدأ الامتحان'} ({n * models.length} طلب)</button>
          </>}
      {rows.length > 0 && (
        <div className="pd-dkm">
          <p className="pd-dv-dim">{new Date(run.at).toLocaleString('ar')} · {run.n} سؤال</p>
          {rows.map((r) => (
            <div key={r.id} className={'pd-dkm-row ' + (r.done && r.ok / r.done >= 0.8 ? 'ok' : r.done && r.ok / r.done >= 0.6 ? 'warn' : 'bad')}>
              <span className="pd-dkm-name"><b>{nameOf(r.id)}</b><small>{r.stop ? { blind: 'ما بيشوف صور', full: 'خلص يومه', nokey: 'ما في مفتاح', nomodel: 'الموديل مش متوفر', busy: 'مزحوم عندهم، جرّب بعد ربع ساعة' }[r.stop] : `${r.done ? Math.round((r.done ? r.ms / r.done : 0) / 100) / 10 : 0} ث للسؤال`}</small></span>
              <span className="pd-dkm-st"><b>{r.done ? Math.round((100 * r.ok) / r.done) : 0}%</b><small>صح {r.ok} · غلط {r.bad} · ما حسم {r.none}{r.err ? ` · ما رد ${r.err}` : ''}</small>{r.msg && <small dir="auto">{r.msg}</small>}{whys(r).map(([k, n]) => <small key={k}>{WHY[k]}: {n}</small>)}</span>
              {r.wrong.length > 0 && <button type="button" className="pd-dke-more" onClick={() => setOpen(open === r.id ? '' : r.id)}>{open === r.id ? 'سكّر' : 'شوف الغلط'}</button>}
              {open === r.id && (
                <ol className="pd-dke-wrong">
                  {r.wrong.map((w, k) => <li key={k} dir="auto"><b>{w.q}</b><small>الصح: {w.right}{w.got ? ` · جاوب: ${w.got}` : ' · ما حسم'}{w.why !== undefined ? ` · ${WHY[w.why]}` : ''}</small></li>)}
                </ol>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
