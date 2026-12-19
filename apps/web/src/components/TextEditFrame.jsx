import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Type, X, Check } from 'lucide-react';
import { buildDoc, SANDBOX } from '@/lib/builder/extgame';
import { findText, replaceText, EDIT_TAIL } from '@/lib/builder/textEdit';

/* «عدّل النصوص بالكبس» (owner, 2026-12-19): the uploaded page or game runs in its sandbox with lib/builder/textEdit.js
   EDIT_TAIL added; a tap there posts the text, the developer writes the new one and replaceText() changes the uploaded
   HTML (onChange). The page's own clicks don't run while editing. Used by pages/XPageUploadPage.jsx and ExtMaker.jsx. */
export default function TextEditFrame({ html, onChange, what = 'الصفحة' }) {
  const [on, setOn] = useState(false);
  const [pick, setPick] = useState(null);   // {from, to}
  const [msg, setMsg] = useState(null);
  const frame = useRef(null);
  const doc = useMemo(() => (on ? buildDoc(html, { tail: EDIT_TAIL }) : ''), [on, html]);
  useEffect(() => {
    if (!on) return undefined;
    const got = (e) => {
      if (!frame.current || e.source !== frame.current.contentWindow || !e.data || typeof e.data.pdEdit !== 'string') return;
      setMsg(null); setPick({ from: e.data.pdEdit, to: e.data.pdEdit });
    };
    window.addEventListener('message', got);
    return () => window.removeEventListener('message', got);
  }, [on]);
  const apply = () => {
    const to = pick.to.trim();
    if (!to) { setMsg(['bad', 'النص الجديد فاضي. إذا بدك تشيله، شيله بالملف نفسه.']); return; }
    if (to === pick.from.trim()) { setPick(null); return; }
    const places = findText(html, pick.from);
    if (!places.length) { setMsg(['bad', `ما لقينا هالنص مكتوب بالملف زي ما هو: كود ${what} بيركّبه من أجزاء. عدّله بالملف وارفعه.`]); return; }
    if (places.length > 1 && !window.confirm(`هالنص مكتوب ${places.length} مرات بالملف. تبدّلهم كلهم؟`)) return;
    onChange(replaceText(html, pick.from, to, places));
    setMsg(['ok', places.length > 1 ? `تبدّل بـ ${places.length} أماكن ✓` : 'تبدّل ✓']); setPick(null);
  };
  return (
    <div className="pd-te">
      <button type="button" className={`pd-bd-switch ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => { setOn(!on); setPick(null); setMsg(null); }}><Type size={14} /> عدّل النصوص بالكبس</button>
      {on && <p className="pd-bd-dim">اكبس على أي نص بـ{what} وغيّره. أزرار {what} ما بتشتغل وإنت بتعدّل. التعديل بيصير بالملف، وبينحفظ مع «احفظ مسودة».</p>}
      {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}
      {on && pick && (
        <div className="pd-te-box">
          <small>النص:</small>
          <p dir="auto" className="pd-te-was">{pick.from}</p>
          <textarea dir="auto" rows={Math.min(6, Math.max(2, Math.ceil(pick.from.length / 40)))} value={pick.to} onChange={(e) => setPick({ ...pick, to: e.target.value })} aria-label="النص الجديد" autoFocus />
          <div className="pd-bd-row">
            <button type="button" className="pd-bd-go" onClick={apply}><Check size={15} /> بدّل</button>
            <button type="button" className="pd-bd-ghost" onClick={() => setPick(null)}><X size={15} /> إلغاء</button>
          </div>
        </div>
      )}
      {on && <iframe ref={frame} title={`عدّل نصوص ${what}`} className="pd-te-frame" sandbox={SANDBOX} srcDoc={doc} />}
    </div>
  );
}
