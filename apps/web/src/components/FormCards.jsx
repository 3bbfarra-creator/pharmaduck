import React, { useEffect, useRef, useState } from 'react';
import { Box, X } from 'lucide-react';
import { DOSE_FORMS } from '@/lib/doseForms';
import { loadFile } from '@/lib/xpDoors';

/* The dosage forms of an answer, under it (owner, 2026-12-29: «قصدي أشكال الجرعات زي الموجودة بتحدي الصيدلانيات»): a picture of each, and the
   challenge's own 3D model on a tap. The viewer is one for the whole page, so opening a second one takes it from the first. */
export default function FormCards({ ids, t }) {
  const [open, setOpen] = useState('');
  const [bad, setBad] = useState(false);
  const host = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    let on = true;
    setBad(false);
    const el = document.createElement('div');   // the viewer's own box: React never touches what is in it
    host.current.appendChild(el);
    loadFile('/challenge/ceutics-forms.js').then(() => { if (on) { window.pdForms.one(el, open); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }).catch(() => { if (on) setBad(true); });
    return () => { on = false; el.remove(); };
  }, [open]);
  const l = ids.map((id) => DOSE_FORMS.find((f) => f[0] === id)).filter(Boolean), now = l.find((f) => f[0] === open);
  return (
    <div className="pd-forms">
      <div className="pd-mol">
        {l.map(([id, en, ar]) => (
          <article key={id}>
            <button type="button" className="pic" aria-pressed={open === id} onClick={() => setOpen(id)} aria-label={`${t('duck.mol.d3')}: ${en}`}><img src={`/challenge/forms/${id}.webp`} alt={en} loading="lazy" /></button>
            <h4><bdi dir="ltr">{en}</bdi><span dir="rtl">{ar}</span></h4>
            <button type="button" className="go3" onClick={() => setOpen(id)}><Box size={15} aria-hidden="true" />{t('duck.mol.d3')}</button>
          </article>
        ))}
      </div>
      {now && <div className="v3"><div className="hd"><b dir="ltr">{now[1]}</b><button type="button" onClick={() => setOpen('')} aria-label={t('duck.meter.close')}><X size={18} /></button></div>{bad ? <p className="pd-dk-dim">{t('duck.sceneBad')}</p> : null}<div ref={host} /></div>}
    </div>
  );
}
