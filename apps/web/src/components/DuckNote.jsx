import React from 'react';
import { PenLine, X } from 'lucide-react';

/* What the student asked to change on a card in his own words («خلي الأسئلة أصعب», lib/duckEdit.js): it goes to the AI
   with the next writing, and he can take it off. */
export default function NoteLine({ d, up, t, busy }) {
  if (!d.note) return null;
  return (
    <p className="pd-dkd-doc">
      <PenLine size={14} aria-hidden="true" /><span dir="auto">{t('duck.edit.note').replace('{x}', d.note)}</span>
      <button type="button" className="pd-dkd-nox" onClick={() => up({ note: '' })} disabled={busy} aria-label={t('duck.edit.noteOff')}><X size={13} /></button>
    </p>
  );
}
