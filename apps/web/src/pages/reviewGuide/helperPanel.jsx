import React, { useMemo, useState } from 'react';
import { ArrowLeft, X, Send, Check, Copy, Loader2 } from 'lucide-react';
import { helperCtx, startersFor, answerOf, askHelper, screenIds, supervisorMsg, canSend, sendQuestion } from '@/lib/reviewGuide/helper.js';

/* «عندك سؤال؟» (2026-12-05): opens with the questions about the screen the student is on; an answer can open the place
   where the thing is done («ودّيني»); and when nothing fits, the question can be sent (no name) or copied as a message
   for the supervisor. Questions, answers and matching: lib/reviewGuide/helper.js. */
export default function Helper({ st, step, stepTitle, partTitle, onGo, onClose }) {
  const c = useMemo(() => helperCtx(st), [st]);
  const [text, setText] = useState('');
  const [asked, setAsked] = useState('');
  const hits = useMemo(() => (asked ? askHelper(asked, screenIds(step, partTitle), c) : []), [asked, step, partTitle, c]);
  const starters = startersFor(step, partTitle, c);
  const [open, setOpen] = useState(null);
  const [more, setMore] = useState(false);
  const [sent, setSent] = useState('');
  const [copied, setCopied] = useState(false);
  const list = asked ? hits : starters;
  const where = partTitle ? `${stepTitle} ← ${partTitle}` : stepTitle;
  const here = (g) => g && g.step === step && String(partTitle || '').startsWith(g.part || '');
  const send = async () => {
    setSent('busy');
    try { await sendQuestion(asked, step, partTitle || '', st.type || ''); setSent('ok'); } catch (e) { setSent(e.message === 'slow' ? 'slow' : 'err'); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(supervisorMsg(asked, c, where)); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch (e) { /* no clipboard */ }
  };
  const noAnswer = asked && (!hits.length || more);
  return (
    <div className="rg-helper" role="dialog" aria-label="عندك سؤال؟">
      <div className="rg-helper-h"><b>عندك سؤال؟</b><button type="button" aria-label="سكّر" onClick={onClose}><X size={18} aria-hidden="true" /></button></div>
      <form className="rg-helper-f" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; setAsked(text.trim()); setOpen(0); setMore(false); setSent(''); }}>
        <input dir="auto" value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب سؤالك بكلامك" aria-label="سؤالك" />
        <button type="submit" aria-label="اسأل"><Send size={16} aria-hidden="true" /></button>
      </form>
      {!asked && <div className="rg-dim">أسئلة عن هاي الشاشة:</div>}
      {asked && !hits.length && <div className="rg-dim">ما لقيت جواب جاهز لسؤالك.</div>}
      {list.map((f, k) => (
        <div key={f.id} className="rg-faq">
          <button type="button" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>{f.q}</button>
          {open === k && (
            <div className="rg-faq-a">
              <p>{answerOf(f, c)}</p>
              {f.go && !here(f.go) && <button type="button" className="rg-mini" onClick={() => onGo(f.go)}>ودّيني <ArrowLeft size={14} aria-hidden="true" /></button>}
            </div>
          )}
        </div>
      ))}
      {asked && hits.length > 0 && !more && <button type="button" className="rg-helper-more" onClick={() => setMore(true)}>ما لقيت جوابي</button>}
      {noAnswer && (
        <div className="rg-helper-no">
          {canSend && (sent === 'ok'
            ? <span className="rg-ok"><Check size={15} aria-hidden="true" /> وصل سؤالك. رح نضيف جوابه.</span>
            : <button type="button" className="rg-go" onClick={send} disabled={sent === 'busy'}>{sent === 'busy' ? <Loader2 size={15} className="rg-spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />} ابعت السؤال</button>)}
          <button type="button" className="rg-ghost" onClick={copy}>{copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />} {copied ? 'انتسخت' : 'انسخ رسالة للمشرف'}</button>
          {sent === 'err' && <span className="rg-dim">ما انبعت (النت؟). جرّب كمان شوي، أو انسخه للمشرف.</span>}
          {sent === 'slow' && <span className="rg-dim">بعتت أسئلة كثير هالساعة. جرّب بعدين.</span>}
          {canSend && sent !== 'ok' && <span className="rg-dim">بينبعت بدون اسمك، عشان نزيد جواب إله.</span>}
        </div>
      )}
    </div>
  );
}
