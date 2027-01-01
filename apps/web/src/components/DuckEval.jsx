import React, { useState } from 'react';
import { GraduationCap, LoaderCircle, Play, Square } from 'lucide-react';
import { QBANKS } from '@/lib/xpDoors';
import { NAME, byModel, useEval, startEval, stopEval, openEval, canGoOn } from '@/lib/duckEvalRun';

/* «امتحن Quack» on /dev (owner, 2026-12-21, step 6 of «كيف ممكن نخليه مضمون»; since 2026-12-23 as a student, not model by model):
   the site's own questions with known answers (lib/xpDoors.js questionsFor: the challenges' banks and past exams) are sent one
   after another as a student would send them, and the answer's letter is compared with the right one. At the end: which models
   answered, which did not, and why. Every run of the same choices gets the same questions (a fixed shuffle). */

const SUBJ = { pharma: 'الفارما', tox: 'السموم', rx: 'المداواة', phys: 'الباثوفسيو', gen: 'الجينات', dd: 'تصميم الأدوية', med: 'الكيمياء الدوائية', org: 'العضوية', draw: 'رسومات' };   // draw: lib/molPic.js
const WHY = { find: 'المعلومة ما كانت بالمقاطع', read: 'فهم السؤال غلط', think: 'المعلومة كانت قدامه وغلط بالتفكير', '': 'ما انعرف السبب' };
// worker duck.js ranOf() and answer()
const NO = { late: 'كان لسا بيكتب وسبقه غيره', slow: 'طوّل وما رد', day: 'خلصت حصته اليوم', min: 'وصل حد الدقيقة', busy: 'مزحوم عند الشركة', rest: 'فشل قبل شوي، فانترك يرتاح', empty: 'رجّع رد فاضي', paid: 'صار بده دفع', key: 'المفتاح مرفوض', gone: 'الموديل مش موجود عندهم', nokey: 'ما إله مفتاح', blind: 'ما بيشوف صور', open: 'ممكن يحفظ الصور، فما بنبعتله', long: 'النص طويل عليه', err: 'خطأ' };
const nos = (m) => Object.entries(m.no).sort((a, z) => z[1] - a[1]).map(([k, n]) => `${NO[k] || k} (${n})`).join(' · ');
const PART = { route: 'فهم', find: 'بحث', ans: 'كتابة', ver: 'مراجعة' };
const sec = (ms) => Math.round(ms / 100) / 10;
const parts = (st) => Object.entries(PART).map(([k, v]) => `${v} ${sec(st[k] || 0)}`).join(' · ');
const nameOf = (id) => NAME[id] || id;

export default function DuckEval() {
  const [subj, setSubj] = useState(['pharma', 'tox', 'rx']);
  const [n, setN] = useState(20);
  const [open, setOpen] = useState(false);
  // the run itself lives in lib/duckEvalRun.js: it goes on while this page is closed, and picks up where it was cut
  const { res, busy, other } = useEval();
  React.useEffect(() => { openEval(); }, []);
  const run = res && res.log ? res : null;
  const more = !busy && !other && canGoOn(run);
  // while it runs the choices shown are the run's own
  const on = busy && run && run.end === undefined ? run.want : { subj, n };
  const tog = (x) => setSubj(subj.includes(x) ? subj.filter((y) => y !== x) : [...subj, x]);

  const log = run ? run.log : [], count = (r) => log.filter((x) => x.r === r).length;
  const pct = log.length ? Math.round((100 * count('ok')) / log.length) : 0;
  const models = byModel(log), did = models.filter((m) => m.n).sort((a, z) => z.n - a.n);
  const help = models.filter((m) => !m.n && m.help), not = models.filter((m) => !m.n && !m.help);
  const idle = ((run && run.all) || []).filter((id) => !models.some((m) => m.id === id));
  const timed = log.filter((x) => x.st), slow = timed.slice().sort((a, z) => z.ms - a.ms).slice(0, 3);
  const mean = Object.fromEntries(Object.keys(PART).map((k) => [k, timed.reduce((s, x) => s + (x.st[k] || 0), 0) / (timed.length || 1)]));
  const wrong = log.filter((x) => x.r !== 'ok');
  const Row = ({ m, cls, side }) => (
    <div className={'pd-dkm-row ' + cls}>
      <span className="pd-dkm-name"><b>{nameOf(m.id)}</b></span>
      {side && <span className="pd-dkm-st">{side}</span>}
      {(nos(m) || m.msg) && <span className="pd-dkm-err">{nos(m) && `ما رد: ${nos(m)}`}{m.msg && <bdi dir="ltr" style={{ display: 'block' }}>{m.msg}</bdi>}</span>}
    </div>
  );
  return (
    <section className="pd-dv-card">
      <h2><GraduationCap size={18} /> امتحن «Quack»</h2>
      <p className="pd-dv-dim">بيبعت لكواك أسئلة جوابها معروف، سؤال ورا سؤال زي طالب، والموديلات بتتبدل لحالها. بالآخر بيبين مين جاوب ومين ما جاوب وليش. الأسئلة بتاخد من حصة الموديلات اليوم، مش من حد أي طالب. بيضل شغال وإنت بصفحات الموقع التانية، ولو سكّرت الموقع بيكمّل من نفس السؤال لما ترجع لهون.</p>
      <div className="pd-dke-opts">
        <div>{Object.entries(SUBJ).filter(([k]) => QBANKS[k] || k === 'draw').map(([k, v]) => <button type="button" key={k} disabled={!!busy} className={on.subj.includes(k) ? 'on' : ''} onClick={() => tog(k)}>{v}</button>)}</div>
        <div>{[10, 20, 40].map((x) => <button type="button" key={x} disabled={!!busy} className={on.n === x ? 'on' : ''} onClick={() => setN(x)}>{x} سؤال</button>)}</div>
      </div>
      {busy
        ? <button type="button" className="pd-dv-go" onClick={stopEval}><Square size={16} /> وقّف · {busy} <LoaderCircle size={16} className="pd-dk-spin" /></button>
        : other ? <p className="pd-dv-dim">الامتحان شغال بتبويب تاني من الموقع.</p>
        : <>
            {more && <button type="button" className="pd-dv-go" onClick={() => startEval(null, true)}><Play size={16} /> كمّل من وين وقف ({log.length} من {run.n})</button>}{' '}
            <button type="button" className="pd-dv-go" disabled={!subj.length} onClick={() => startEval({ subj, n })}><GraduationCap size={16} /> {more ? 'من الأول' : 'ابدأ الامتحان'}</button>
          </>}
      {log.length > 0 && (
        <div className="pd-dkm">
          <p className="pd-dv-dim">{new Date(run.at).toLocaleString('ar')} · {log.length} من {run.n} سؤال</p>
          <div className={'pd-dkm-row ' + (pct >= 80 ? 'ok' : pct >= 60 ? 'warn' : 'bad')}>
            <span className="pd-dkm-name"><b>كواك: {pct}%</b><small>{sec(log.reduce((s, x) => s + x.ms, 0) / log.length)} ث للسؤال</small></span>
            <span className="pd-dkm-st"><small>صح {count('ok')} · غلط {count('bad')} · ما حسم {count('none')}{count('err') ? ` · ولا موديل رد ${count('err')}` : ''}</small></span>
            {wrong.length > 0 && <button type="button" className="pd-dke-more" onClick={() => setOpen(!open)}>{open ? 'سكّر' : 'شوف الغلط'}</button>}
            {open && (
              <ol className="pd-dke-wrong">
                {wrong.map((w, k) => <li key={k} dir="auto"><b>{w.q}</b><small>الصح: {w.right}{w.got ? ` · جاوب: ${w.got}` : w.r === 'none' ? ' · ما حسم' : ' · ولا موديل رد'}{w.by ? ` · ${nameOf(w.by)}` : ''}{w.note ? ` · ${w.note}` : ''}{w.why !== undefined ? ` · ${WHY[w.why]}` : ''}</small></li>)}
              </ol>
            )}
          </div>
          {timed.length > 0 && (
            <div className="pd-dkm-row">
              <span className="pd-dkm-name"><b>وين راح الوقت (بالثواني)</b><small>المعدل: {parts(mean)}</small></span>
              <ol className="pd-dke-wrong">{slow.map((x, k) => <li key={k} dir="auto"><b>{x.q}</b><small dir="rtl">{sec(x.ms)} ث: {parts(x.st)}{x.by ? ` · ${nameOf(x.by)}` : ''}</small></li>)}</ol>
            </div>
          )}
          {did.length > 0 && <b>مين جاوب</b>}
          {did.map((m) => <Row key={m.id} m={m} cls={m.ok / m.n >= 0.8 ? 'ok' : m.ok / m.n >= 0.6 ? 'warn' : 'bad'} side={<><b>{m.n} {m.n > 10 || m.n === 1 ? 'سؤال' : 'أسئلة'}</b><small>صح {m.ok} · غلط {m.bad}{m.none ? ` · ما حسم ${m.none}` : ''}{m.help ? ` · وساعد ${m.help}` : ''}</small></>} />)}
          {help.length > 0 && <b>ساعد بس (قرأ صورة أو راجع جواب)</b>}
          {help.map((m) => <Row key={m.id} m={m} cls="" side={<small>{m.help} مرة</small>} />)}
          {not.length > 0 && <b>مين ما جاوب وليش</b>}
          {not.map((m) => <Row key={m.id} m={m} cls="off" />)}
          {idle.length > 0 && <p className="pd-dv-dim"><b>ما وصلهم الدور</b> (غيرهم جاوب قبلهم): {idle.map(nameOf).join('، ')}</p>}
        </div>
      )}
    </section>
  );
}
