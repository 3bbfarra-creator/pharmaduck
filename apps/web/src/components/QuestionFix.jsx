import React, { useMemo, useState } from 'react';
import { Search, Check } from 'lucide-react';
import { findInData, dataLoaded, norm, applyFixes } from '@/lib/fixes';
import { setTweak, textId, twNow } from '@/lib/tweaks';
import { openBuilt, findBuilt, saveBuilt } from '@/lib/builtFix';

/* «صحّح سؤال أو شرح» (owner, 2026-12-13), opened from the dock or by tapping a text inside a challenge in
   «وضع التعديل». Search the open challenge's data, pick a question (edit its text, its options, which one is right) or
   any line (edit it). Saved as drafts (lib/fixes.js explains how they reach the challenges). */
export default function QuestionFix({ spec, Sheet, Foot, useRun, onClose }) {
  const [q, setQ] = useState((spec && spec.seed) || '');
  const [pick, setPick] = useState(null);   // {type:'q', q, opts, ans} | {type:'l', text}
  const built = openBuilt();   // an uploaded challenge open on /c/<slug> (lib/builtFix.js)
  const bres = useMemo(() => (built ? findBuilt(q) : []), [q, built]);
  const res = useMemo(() => (built ? { qs: [], lines: [] } : findInData(q)), [q, built]);
  const loaded = built || dataLoaded();
  return (
    <Sheet title="صحّح سؤال أو شرح" onClose={onClose} wide>
      {!pick && (
        <>
          <div className="pd-tw-search">
            <Search size={15} aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="اكتب جزء من السؤال أو الجملة" dir="auto" aria-label="دوّر" autoFocus />
          </div>
          {!loaded && <p className="pd-tw-help">افتح التحدي اللي فيه السؤال أول، وبعدين ارجع لهون (أو بوضع التعديل اضغط على السؤال نفسه).</p>}
          {loaded && norm(q).length >= 3 && !res.qs.length && !res.lines.length && <p className="pd-tw-none">ما لقيت إشي بهالكلام بالتحدي المفتوح.</p>}
          {built && <p className="pd-tw-help">«{built.ch.title}» تحدي مرفوع: التصحيح بينحفظ بمسودته، وبنسخة التجريب إذا كان فيه. الشرح بيتعدّل من تبويب «المحتوى» بأداة الرفع.</p>}
          {loaded && built && norm(q).length >= 3 && !bres.length && <p className="pd-tw-none">ما لقيت سؤال بهالكلام بالتحدي.</p>}
          <ul className="pd-tw-res">
            {bres.map((x) => (
              <li key={x.key + x.i}><button type="button" onClick={() => setPick({ type: 'b', ...x })}>
                <span dir="auto">{x.q.q}</span><small dir="auto">{x.kind} · ✓ {x.q.o[x.q.a]}</small>
              </button></li>
            ))}
          </ul>
          {res.qs.length > 0 && <b className="pd-tw-sub">أسئلة</b>}
          <ul className="pd-tw-res">
            {res.qs.map((x, i) => (
              <li key={'q' + i}><button type="button" onClick={() => setPick({ type: 'q', ...x })}>
                <span dir="auto">{x.q}</span><small dir="auto">✓ {x.opts[x.ans]}</small>
              </button></li>
            ))}
          </ul>
          {res.lines.length > 0 && <b className="pd-tw-sub">جمل بالشرح والخيارات</b>}
          <ul className="pd-tw-res">
            {res.lines.map((s, i) => (
              <li key={'l' + i}><button type="button" onClick={() => setPick({ type: 'l', text: s })}><span dir="auto">{s}</span></button></li>
            ))}
          </ul>
        </>
      )}
      {pick && pick.type === 'q' && <FixQuestion x={pick} Foot={Foot} useRun={useRun} onClose={onClose} back={() => setPick(null)} />}
      {pick && pick.type === 'b' && <FixBuilt x={pick} Foot={Foot} useRun={useRun} back={() => setPick(null)} />}
      {pick && pick.type === 'l' && <FixLine text={pick.text} Foot={Foot} useRun={useRun} onClose={onClose} back={() => setPick(null)} />}
    </Sheet>
  );
}

async function saveText(from, to) {
  if (norm(from) === norm(to)) return false;
  await setTweak('q:' + textId(from), { data: { from: norm(from), to: to.trim() } });
  return true;
}

function FixQuestion({ x, Foot, useRun, onClose, back }) {
  const [qt, setQt] = useState(x.q);
  const [opts, setOpts] = useState(x.opts);
  const [ans, setAns] = useState(x.ans);
  const { busy, msg, run, setMsg } = useRun();
  const save = () => run(async () => {
    if (!qt.trim() || opts.some((o) => !o.trim())) { setMsg('في خانة فاضية.'); return; }
    await saveText(x.q, qt);
    for (let i = 0; i < opts.length; i++) await saveText(x.opts[i], opts[i]);
    if (ans !== x.ans) await setTweak('qa:' + textId(x.q), { data: { q: norm(x.q), right: norm(x.opts[ans]) } });
    const r = applyFixes(twNow());
    if (ans !== x.ans && !r.ans) { setMsg('انحفظ النص. بس جواب هالسؤال محفوظ بطريقة ما بقدر أغيّرها من هون، فبلّغ عنه ليتصلّح بالكود.'); return; }
    onClose();
  });
  return (
    <>
      <button type="button" className="pd-tw-ghost" onClick={back} style={{ alignSelf: 'flex-start' }}>← رجوع للبحث</button>
      <label className="pd-tw-f">السؤال<textarea value={qt} onChange={(e) => setQt(e.target.value)} rows={3} dir="auto" /></label>
      <div className="pd-tw-f"><span>الخيارات (اضغط الدائرة على الجواب الصح)</span>
        {opts.map((o, i) => (
          <div key={i} className="pd-tw-opt">
            <button type="button" className={ans === i ? 'on' : ''} aria-pressed={ans === i} aria-label={`الجواب الصح: ${o}`} onClick={() => setAns(i)}>{ans === i ? <Check size={15} /> : null}</button>
            <input value={o} onChange={(e) => setOpts(opts.map((v, j) => (j === i ? e.target.value : v)))} dir="auto" />
          </div>
        ))}
      </div>
      <Foot busy={busy} msg={msg} onSave={save} />
    </>
  );
}

function FixLine({ text, Foot, useRun, onClose, back }) {
  const [v, setV] = useState(text);
  const { busy, msg, run } = useRun(onClose);
  return (
    <>
      <button type="button" className="pd-tw-ghost" onClick={back} style={{ alignSelf: 'flex-start' }}>← رجوع للبحث</button>
      <label className="pd-tw-f">الجملة<textarea value={v} onChange={(e) => setV(e.target.value)} rows={4} dir="auto" /></label>
      <p className="pd-tw-was"><small>الأصل:</small> {text}</p>
      <Foot busy={busy} msg={msg} onSave={() => run(async () => { await saveText(text, v); applyFixes(twNow()); })} />
    </>
  );
}

// a question of an uploaded challenge (lib/builtFix.js): text, options, the right one and the explanation, saved into its draft
function FixBuilt({ x, Foot, useRun, back }) {
  const [qt, setQt] = useState(x.q.q);
  const [opts, setOpts] = useState(x.q.o);
  const [ans, setAns] = useState(x.q.a);
  const [ex, setEx] = useState(x.q.e || '');
  const [done, setDone] = useState('');
  const { busy, msg, run, setMsg } = useRun();
  const save = () => run(async () => {
    if (!qt.trim() || opts.some((o) => !o.trim())) { setMsg('في خانة فاضية.'); return; }
    try {
      const r = await saveBuilt(x.key, x.q, { q: qt.trim(), o: opts.map((o) => o.trim()), a: ans, e: ex.trim() });
      setDone(r.trial ? 'انحفظ بالمسودة وتحدّث التجريب ✓' : 'انحفظ بمسودة التحدي ✓ صاحب الموقع بينشره، أو جرّبه من «جرّب على الموقع» بأداة الرفع.');
    } catch (e) { setMsg(e && e.code === 'gone' ? 'هالسؤال تغيّر بالمسودة. افتح التحدي بأداة الرفع وعدّله من «المحتوى».' : 'ما زبط، تأكد من النت وجرّب كمان مرة.'); }
  });
  if (done) return <><p className="pd-tw-help">{done}</p><button type="button" className="pd-tw-ghost" onClick={back} style={{ alignSelf: 'flex-start' }}>← سؤال ثاني</button></>;
  return (
    <>
      <button type="button" className="pd-tw-ghost" onClick={back} style={{ alignSelf: 'flex-start' }}>← رجوع للبحث</button>
      <label className="pd-tw-f">السؤال<textarea value={qt} onChange={(e) => setQt(e.target.value)} rows={3} dir="auto" /></label>
      <div className="pd-tw-f"><span>الخيارات (اضغط الدائرة على الجواب الصح)</span>
        {opts.map((o, i) => (
          <div key={i} className="pd-tw-opt">
            <button type="button" className={ans === i ? 'on' : ''} aria-pressed={ans === i} aria-label={`الجواب الصح: ${o}`} onClick={() => setAns(i)}>{ans === i ? <Check size={15} /> : null}</button>
            <input value={o} onChange={(e) => setOpts(opts.map((v, j) => (j === i ? e.target.value : v)))} dir="auto" />
          </div>
        ))}
      </div>
      <label className="pd-tw-f">الشرح بعد الجواب<textarea value={ex} onChange={(e) => setEx(e.target.value)} rows={3} dir="auto" /></label>
      <Foot busy={busy} msg={msg} onSave={save} />
    </>
  );
}
