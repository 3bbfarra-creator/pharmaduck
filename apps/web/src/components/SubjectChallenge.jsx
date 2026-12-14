import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Loader2 } from 'lucide-react';

/* An uploaded challenge in the pathophysiology format (ch.kind 'subject', owner 2026-12-14: «شايف تحدي الباثوفسيو؟ اكتب
   البرومبت منه بنفس التسميات ونفس شو انعمل فيه»). It runs on public/challenge/subject.js — a copy of pathophys.js — with the
   seven games of subject-lab.js, so it is the same challenge as pathophysiology: «الشرح»، «الأسئلة» بأربع مراحل وقلوب وزعيم،
   امتحان تجريبي، «أسئلة سابقة» and «طبّق معلوماتك». The stored challenge (lib/builder/chalImport.js toSubject):
     chapters  [{ id, t: Arabic name, en, ic, boss, guard, sum, tip }]
     sections  [{ id, ch, h, en, sl, idea, blocks, scene?, tpl? }]  in lecture order
     questions [{ ch, l: 1–4, sec: section number in its lecture (from 1), q, o, a, e }]
     past      [{ src, ch, sec, q, o, a, e }]
     subj      { d, hero, ranks, exams: { src: [name, icon, line] }, games: { chain, clinic, lab, twin, arrow, body, why } } */

export const SUBJ_V = '20261214s';
const loaded = {};
const load = (src) => {
  if (!loaded[src]) {
    loaded[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.async = false;
      s.onload = resolve;
      s.onerror = () => { delete loaded[src]; reject(new Error(`failed: ${src}`)); };
      document.head.appendChild(s);
    });
  }
  return loaded[src];
};

export function subjectCfg(ch, onClose) {
  const sj = ch.subj || {};
  const chapters = (ch.chapters || []).map((c) => ({ id: c.id, t: c.en || c.t, ar: c.t, ic: c.ic, boss: c.boss, guard: c.guard }));
  const lessons = {};
  (ch.chapters || []).forEach((c) => {
    const sec = (ch.sections || []).filter((s) => s.ch === c.id).map(({ id, ch: _c, ...s }) => s);
    if (sec.length) lessons[c.id] = { sum: c.sum || '', sec, tip: c.tip || '' };
  });
  (ch.sections || []).forEach((s) => { if (s.tpl && /^tpl-/.test(s.scene || '')) (window.PD_TPL = window.PD_TPL || {})[s.scene] = s.tpl; });
  const g = sj.games || {};
  const lab = window.pdSubjectLab && ['chain', 'clinic', 'lab', 'twin', 'arrow', 'body', 'why'].some((k) => (g[k] || []).length)
    ? window.pdSubjectLab({ key: ch.slug, ch: (ch.chapters || []).map((c) => ({ id: c.id, ar: c.t, en: c.en, ic: c.ic })), ...g })
    : null;
  return {
    c: 'u-' + String(ch.slug || 'preview').replace(/^u-/, '').replace(/[^a-z0-9-]/gi, ''),
    title: ch.title || 'تحدي', en: ch.en || '', d: sj.d || ch.sub || '', ic: ch.icon || '📘', hero: sj.hero || '',
    ranks: sj.ranks, exams: sj.exams || {}, chapters, lessons,
    bank: (ch.questions || []).map(({ ch: c, l, sec, q, o, a, e }) => ({ ch: c, l, sec, q, o, a, e })),
    past: (ch.past || []).map(({ src, ch: c, sec, q, o, a, e }) => ({ src: src || 'past', ch: c, sec, q, o, a, e })),
    lab, onClose,
  };
}

export default function SubjectChallenge({ ch, loadNotes, preview }) {
  const navigate = useNavigate();
  const [st, setSt] = useState('loading');   // loading | ready | open | failed
  const alive = useRef(true);
  const go = () => {
    const onClose = () => { if (!alive.current) return; if (preview) setSt('ready'); else navigate('/challenges'); };
    window.pdSubject.open(subjectCfg(ch, onClose), {});
    setSt('open');
  };
  useEffect(() => {
    alive.current = true;
    Promise.resolve(loadNotes ? loadNotes() : null)
      .then(() => load(`/challenge/subject-lab.js?v=${SUBJ_V}`))
      .then(() => load(`/challenge/subject.js?v=${SUBJ_V}`))
      .then(() => { if (!alive.current) return; if (preview) setSt('ready'); else go(); })
      .catch(() => { if (alive.current) setSt('failed'); });
    return () => { alive.current = false; if (window.pdSubject) window.pdSubject.destroy(); };
  }, [ch]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="pd-su-host" dir="rtl">
      {st === 'loading' && <p className="pd-cc-dim"><Loader2 size={16} className="spin" /> لحظة، عم نجهّز التحدي…</p>}
      {st === 'failed' && <p className="pd-cc-dim">التحدي ما انحمّل. تأكد من النت وحدّث الصفحة.</p>}
      {st === 'ready' && <button type="button" className="pd-bd-go" onClick={go}><Play size={16} /> افتح التحدي زي ما بيشوفه الطالب</button>}
      {st === 'open' && !preview && <p className="pd-cc-dim">{ch.title}</p>}
    </div>
  );
}
