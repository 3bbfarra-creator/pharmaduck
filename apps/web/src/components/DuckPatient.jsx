import React, { useRef, useState } from 'react';
import { LoaderCircle, Plus, UserRound, X } from 'lucide-react';
import { cardSet } from '@/lib/duck';

/* «بطاقة المريض» (owner, 2027-01-01): what Quack took from the chat about the patient, over the box. Every question after it is on this patient.
   A fact is taken off by its ×, added by «+» in the student's words, and «مريض جديد» puts him beside the others (card.prev) for when the chat goes back to him. The server reads the words (workers/transfer/src/
   duckCard.js), by code and free; the card itself lives in the chat's messages (himOf in DuckChatPage.jsx). */
const TEXT = {
  ar: { who: 'المريض', off: 'شيل: ', add: 'ضيف معلومة عن المريض', box: 'الوزن 70، حساسية بنسلين، بياخد warfarin…', ok: 'ضيف', fresh: 'مريض جديد', close: 'سكّر', bad: 'ما زبط، جرّب كمان مرة.' },
  en: { who: 'Patient', off: 'Remove: ', add: 'Add a fact about the patient', box: 'weight 70, penicillin allergy, takes warfarin…', ok: 'Add', fresh: 'New patient', close: 'Close', bad: 'That did not work. Try again.' },
};
export default function DuckPatient({ card, facts, en, off, busy, onCard }) {
  const x = TEXT[en ? 'en' : 'ar'];
  const [open, setOpen] = useState(false);
  const [v, setV] = useState('');
  const [wait, setWait] = useState(false);
  const [bad, setBad] = useState(false);
  const plus = useRef(null);
  const set = async (how) => {
    if (wait || busy) return;
    setWait(true); setBad(false);
    try { const r = await cardSet(card, { ...how, last: en ? 'en' : 'ا' }); onCard(r.card || 0, r.facts || []); if (how.add) { setV(''); setOpen(false); } } catch { setBad(true); }
    setWait(false);
  };
  const shut = () => { setOpen(false); setBad(false); setTimeout(() => plus.current && plus.current.focus({ preventScroll: true }), 0); };
  return (
    <div className={'pd-dkc-pt' + (off ? ' off' : '')} role="group" aria-label={x.who}>
      {bad && <p role="alert">{x.bad}</p>}
      {open ? (
        <div className="in">
          <input autoFocus value={v} maxLength={160} placeholder={x.box} aria-label={x.add} dir="auto" onChange={(e) => setV(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (v.trim()) set({ add: v.trim() }); } if (e.key === 'Escape') { e.stopPropagation(); shut(); } }} />
          <button type="button" className="go" disabled={wait || !v.trim()} onClick={() => set({ add: v.trim() })}>{wait ? <LoaderCircle size={16} className="pd-dk-spin" /> : x.ok}</button>
          <button type="button" onClick={shut} aria-label={x.close}><X size={18} aria-hidden="true" /></button>
        </div>
      ) : (
        <div className="row">
          <UserRound size={18} aria-hidden="true" />
          {/* more than one in this chat: his number, so «المريض الأول» means the same to both */}
          {card && card.id && (card.prev || []).length > 0 && <b>{card.id}</b>}
          <ul>{facts.map((f) => <li key={f.k}><span dir="auto">{f.t}</span><button type="button" disabled={wait || busy} onClick={() => set({ drop: f.k })} aria-label={x.off + f.t}><X size={15} aria-hidden="true" /></button></li>)}</ul>
          {/* two patients one after the other are told apart by code; where it is not sure, this is one press away (owner, 2027-01-01) */}
          <button type="button" className="new" disabled={wait || busy} onClick={() => { const { prev = [], wait, ...c } = card || {}; onCard(c.id ? { prev: [...prev, c] } : 0, []); }}>{x.fresh}</button>
          <button type="button" ref={plus} disabled={wait || busy} onClick={() => setOpen(true)} aria-label={x.add} title={x.add}>{wait ? <LoaderCircle size={18} className="pd-dk-spin" /> : <Plus size={18} aria-hidden="true" />}</button>
        </div>
      )}
    </div>
  );
}
