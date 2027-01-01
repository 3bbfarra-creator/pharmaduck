import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, LoaderCircle } from 'lucide-react';

/* A preview of a paper or deck drawn by lib/docDraw.js or lib/deckDraw.js: `draw()` gives its pages ([{ canvas }]) at a
   small scale; it is drawn again a moment after `dep` changes. `tall` for portrait pages. */
export default function DrawPreview({ draw, dep, tall, label }) {
  const [pv, setPv] = useState([]);
  const [at, setAt] = useState(0);
  useEffect(() => {
    let live = true;
    const k = setTimeout(async () => {
      try { const pages = await draw(); if (live) setPv(pages.map((p) => p.canvas.toDataURL('image/jpeg', 0.82))); } catch { /* the list still shows everything */ }
    }, 350);
    return () => { live = false; clearTimeout(k); };
  }, [dep]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = Math.min(at, Math.max(0, pv.length - 1));
  if (!pv.length) return <p className="pd-dkd-say"><LoaderCircle size={15} className="pd-dk-spin" aria-hidden="true" /></p>;
  return (
    <div className={'pd-dkd-pv' + (tall ? ' tall' : '')}>
      <img src={pv[cur]} alt={`${label || ''} ${cur + 1}/${pv.length}`} />
      {pv.length > 1 && (
        <div className="pd-dkd-pvbar" dir="ltr">
          <button type="button" onClick={() => setAt(Math.max(0, cur - 1))} disabled={cur === 0} aria-label="‹"><ChevronLeft size={16} /></button>
          <span>{cur + 1} / {pv.length}</span>
          <button type="button" onClick={() => setAt(Math.min(pv.length - 1, cur + 1))} disabled={cur >= pv.length - 1} aria-label="›"><ChevronRight size={16} /></button>
        </div>
      )}
    </div>
  );
}
