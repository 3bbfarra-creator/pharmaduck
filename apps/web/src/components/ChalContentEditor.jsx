import React, { useState } from 'react';
import { Plus, Trash2, Check, ChevronDown, ChevronUp, Search } from 'lucide-react';

/* «المحتوى» (owner, 2026-12-19: «محرّر للتحدي المرفوع… بدون ما يرفعوا ملف HTML جديد»): the tab of
   /dev/upload/challenge (pages/ChalUploadPage.jsx) that edits an uploaded challenge's data in place — chapter titles,
   section titles and «الفكرة», and every question of the stages and of «الأسئلة السابقة» (text, options, the right one,
   explanation, stage; add and delete). Both shapes are handled:
     plain   (CustomChallenge.jsx)  questions {id, sec: section id, l 1–3, q, o, a, e}, past {id, sec, …}
     subject (SubjectChallenge.jsx) questions {ch, l 1–4, sec: number from 1 in its chapter, q, o, a, e}, past {src, ch, sec, …}
   Sections are never added, removed or moved here, since questions point at them (by id, or by their number). */

const LV = { plain: [[1, 'المرحلة 1'], [2, 'المرحلة 2'], [3, 'المرحلة 3 (صح ولا غلط)']], subject: [[1, 'الأساسيات'], [2, 'الآليات'], [3, 'الحالات'], [4, 'الزعيم']] };
const OPT_MAX = 6;

function QEdit({ q, lvls, secs, past, exams, onChange, onDel }) {
  const [open, setOpen] = useState(false);
  const set = (p) => onChange({ ...q, ...p });
  const setOpt = (i, v) => set({ o: q.o.map((x, k) => (k === i ? v : x)) });
  const delOpt = (i) => { if (q.o.length <= 2) return; const o = q.o.filter((_, k) => k !== i); set({ o, a: q.a === i ? 0 : q.a > i ? q.a - 1 : q.a }); };
  const bad = !String(q.q || '').trim() ? 'السؤال فاضي' : q.o.filter((x) => String(x).trim()).length < q.o.length ? 'في خيار فاضي' : '';
  return (
    <li className={`pd-ce-q${open ? ' open' : ''}${bad ? ' bad' : ''}`}>
      <button type="button" className="pd-ce-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span dir="auto">{q.q || 'سؤال جديد'}</span>
        <small>{past ? (q.src && exams[q.src] ? exams[q.src][0] : 'سابق') : (lvls.find(([l]) => l === q.l) || [0, ''])[1]}{bad ? ` · ${bad}` : ''}</small>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && (
        <div className="pd-ce-body">
          <label className="pd-bd-f">السؤال<textarea rows={2} dir="auto" value={q.q} onChange={(e) => set({ q: e.target.value })} /></label>
          <div className="pd-bd-f"><span>الخيارات <small>(اكبس الدائرة جنب الجواب الصح)</small></span>
            {q.o.map((o, i) => (
              <div key={i} className="pd-ce-opt">
                <button type="button" className={`pd-ce-ok${q.a === i ? ' on' : ''}`} aria-label={`الجواب الصح: ${o}`} aria-pressed={q.a === i} onClick={() => set({ a: i })}>{q.a === i ? <Check size={14} /> : null}</button>
                <input dir="auto" value={o} onChange={(e) => setOpt(i, e.target.value)} />
                <button type="button" className="pd-bd-ic" disabled={q.o.length <= 2} onClick={() => delOpt(i)} aria-label="شيل الخيار"><Trash2 size={14} /></button>
              </div>
            ))}
            {q.o.length < OPT_MAX && <button type="button" className="pd-bd-ghost pd-ce-add" onClick={() => set({ o: [...q.o, ''] })}><Plus size={14} /> خيار</button>}
          </div>
          <label className="pd-bd-f">الشرح بعد الجواب<textarea rows={2} dir="auto" value={q.e || ''} onChange={(e) => set({ e: e.target.value })} /></label>
          <div className="pd-ce-two">
            {!past && <label className="pd-bd-f">المرحلة<select value={q.l} onChange={(e) => set({ l: +e.target.value })}>{lvls.map(([l, t]) => <option key={l} value={l}>{t}</option>)}</select></label>}
            {past && Object.keys(exams).length > 0 && <label className="pd-bd-f">الامتحان<select value={q.src || ''} onChange={(e) => set({ src: e.target.value })}>{Object.entries(exams).map(([k, v]) => <option key={k} value={k}>{v[0] || k}</option>)}</select></label>}
            <label className="pd-bd-f">القسم<select value={q.sec} onChange={(e) => set({ sec: secs.num ? +e.target.value : e.target.value })}>{secs.list.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
          </div>
          <button type="button" className="pd-bd-ghost pd-bd-del" onClick={() => { if (window.confirm('تمسح هالسؤال؟')) onDel(); }}><Trash2 size={14} /> امسح السؤال</button>
        </div>
      )}
    </li>
  );
}

export default function ChalContentEditor({ c, setC }) {
  const subj = c.kind === 'subject';
  const lvls = LV[subj ? 'subject' : 'plain'];
  const exams = (subj && c.subj && c.subj.exams) || {};
  const [chId, setChId] = useState((c.chapters[0] || {}).id || '');
  const [find, setFind] = useState('');
  const [secOpen, setSecOpen] = useState(false);
  const ch = c.chapters.find((x) => x.id === chId) || c.chapters[0] || null;
  const secsOf = (id) => c.sections.filter((s) => s.ch === id);
  const chSecs = ch ? secsOf(ch.id) : [];
  // the section list a question can point at, in its shape
  const secs = subj
    ? { num: true, list: chSecs.map((s, i) => [i + 1, `${i + 1}. ${s.h || s.en || ''}`]) }
    : { num: false, list: chSecs.map((s, i) => [s.id, `${i + 1}. ${s.h || s.en || ''}`]) };
  const inCh = (q) => (subj ? q.ch === (ch && ch.id) : chSecs.some((s) => s.id === q.sec));
  const hit = (q) => !find.trim() || [q.q, ...(q.o || []), q.e].join(' ').toLowerCase().includes(find.trim().toLowerCase());
  const setList = (key, fn) => setC((x) => ({ ...x, [key]: fn(x[key] || []) }));
  const upCh = (p) => setC((x) => ({ ...x, chapters: x.chapters.map((k) => (k.id === ch.id ? { ...k, ...p } : k)) }));
  const upSec = (id, p) => setC((x) => ({ ...x, sections: x.sections.map((s) => (s.id === id ? { ...s, ...p } : s)) }));
  const fresh = (past) => {
    const base = { q: '', o: ['', ''], a: 0, e: '' };
    if (subj) return past ? { src: Object.keys(exams)[0] || 'past', ch: ch.id, sec: 1, ...base } : { ch: ch.id, l: 1, sec: 1, ...base };
    return { id: `${past ? 'p' : 'q'}${Date.now().toString(36)}`, sec: (chSecs[0] || {}).id || '', l: 1, ...base, src: past ? 'past' : 'dev' };
  };
  if (!ch) return <div className="pd-bd-card"><p className="pd-bd-dim">ارفع ملف التحدي أول، وبعدين بتعدّل محتواه هون.</p></div>;

  const block = (key, past) => {
    const all = c[key] || [];
    const shown = all.map((q, i) => [q, i]).filter(([q]) => inCh(q) && hit(q));
    const total = all.filter(inCh).length;
    return (
      <div className="pd-bd-card">
        <div className="pd-ce-top"><b>{past ? 'الأسئلة السابقة' : 'أسئلة المراحل'} <span className="pd-bd-dim">({total})</span></b>
          <button type="button" className="pd-bd-ghost" onClick={() => { setFind(''); setList(key, (l) => [...l, fresh(past)]); }}><Plus size={15} /> سؤال</button></div>
        {!shown.length && <p className="pd-bd-dim">{find ? 'ولا سؤال فيه هالكلمة بهالشابتر.' : 'ما في أسئلة بهالشابتر.'}</p>}
        <ul className="pd-ce-list">
          {shown.map(([q, i]) => (
            <QEdit key={(q.id || '') + i} q={q} lvls={lvls} secs={secs} past={past} exams={exams}
              onChange={(nq) => setList(key, (l) => l.map((x, k) => (k === i ? nq : x)))}
              onDel={() => setList(key, (l) => l.filter((_, k) => k !== i))} />
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="pd-ce">
      <p className="pd-bd-dim">عدّل الشرح والأسئلة هون بدون ما ترفع الملف من جديد. التعديل بينحفظ لما تكبس «احفظ مسودة»، وبتشوفه بتبويب «جرّب». إذا رفعت الملف من جديد، بيرجع المحتوى زي الملف.</p>
      {c.chapters.length > 1 && <div className="pd-bd-seg wrap">{c.chapters.map((k, n) => <button key={k.id} type="button" className={k.id === ch.id ? 'on' : ''} onClick={() => setChId(k.id)}>{k.t || k.en || `الشابتر ${n + 1}`}</button>)}</div>}
      <div className="pd-bd-card">
        <label className="pd-bd-f">اسم الشابتر<input dir="auto" value={ch.t || ''} onChange={(e) => upCh({ t: e.target.value })} /></label>
        <label className="pd-bd-f">بالإنجليزي<input dir="ltr" value={ch.en || ''} onChange={(e) => upCh({ en: e.target.value })} /></label>
        {subj && <label className="pd-bd-f">ملخص الشابتر<textarea rows={2} dir="auto" value={ch.sum || ''} onChange={(e) => upCh({ sum: e.target.value })} /></label>}
        <button type="button" className="pd-bd-ghost" onClick={() => setSecOpen(!secOpen)} aria-expanded={secOpen}>{secOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />} أقسام الشرح ({chSecs.length})</button>
        {secOpen && chSecs.map((s, i) => (
          <div key={s.id} className="pd-ce-sec">
            <b>{i + 1}.</b>
            <label className="pd-bd-f">العنوان<input dir="auto" value={s.h || ''} onChange={(e) => upSec(s.id, { h: e.target.value })} /></label>
            <label className="pd-bd-f">بالإنجليزي<input dir="ltr" value={s.en || ''} onChange={(e) => upSec(s.id, { en: e.target.value })} /></label>
            <label className="pd-bd-f">الفكرة<textarea rows={2} dir="auto" value={s.idea || ''} onChange={(e) => upSec(s.id, { idea: e.target.value })} /></label>
          </div>
        ))}
      </div>
      <label className="pd-ce-find"><Search size={15} /><input dir="auto" value={find} onChange={(e) => setFind(e.target.value)} placeholder="دوّر بالأسئلة" aria-label="دوّر بالأسئلة" /></label>
      {block('questions', false)}
      {block('past', true)}
    </div>
  );
}
