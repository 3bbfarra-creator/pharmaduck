import React, { useState } from 'react';
import { History, RotateCcw, X } from 'lucide-react';
import { histList, histGet } from '@/lib/devchal';

/* «نسخ سابقة» (owner, 2026-12-19): in the three upload tools (outside page, game, challenge). Every «احفظ مسودة» keeps the
   version it replaces on the server (workers/transfer/src/devchal.js, dev_chal_hist, the last 15). «رجّعها» loads one into
   the tool, unsaved: the developer looks at it in «جرّب» and saves it as the draft (and its trial, if it is on trial). */
const when = (t) => { try { return new Date(t).toLocaleString('ar-EG', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
const kb = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default function DraftHistory({ slug, onPick, disabled }) {
  const [rows, setRows] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!slug) return null;
  const open = async () => {
    if (rows) { setRows(null); return; }
    setBusy(true); setErr('');
    try { setRows(await histList(slug)); } catch { setErr('ما زبط، تأكد من النت وجرّب كمان مرة.'); }
    setBusy(false);
  };
  const pick = async (r) => {
    if (!window.confirm(`ترجّع نسخة ${when(r.at)}؟ اللي بالأداة هلأ وما حفظته بيروح. النسخة بتنحفظ لما تكبس «احفظ مسودة».`)) return;
    setBusy(true); setErr('');
    try { const ch = await histGet(slug, r.id); onPick(ch, r); setRows(null); } catch { setErr('ما قدرنا نجيب هالنسخة.'); }
    setBusy(false);
  };
  return (
    <>
      <button type="button" className="pd-bd-ghost" disabled={disabled || busy} onClick={open}><History size={15} /> نسخ سابقة</button>
      {(rows || err) && (
        <div className="pd-bd-card pd-hist" role="dialog" aria-label="نسخ سابقة">
          <div className="pd-hist-top"><b><History size={15} /> نسخ سابقة</b><button type="button" className="pd-bd-ic" onClick={() => { setRows(null); setErr(''); }} aria-label="سكّر"><X size={15} /></button></div>
          {err && <p className="pd-bd-msg bad">{err}</p>}
          {rows && !rows.length && <p className="pd-bd-dim">لسا ما في نسخ سابقة. كل «احفظ مسودة» بيحتفظ بالنسخة اللي قبلها، لآخر 15 نسخة.</p>}
          {rows && rows.length > 0 && (
            <ul className="pd-bd-list">
              {rows.map((r) => (
                <li key={r.id}>
                  <span className="pd-hist-tx"><b dir="auto">{r.title}</b><small>{when(r.at)} · {r.by || '—'} · {kb(r.size || 0)}</small></span>
                  <button type="button" className="pd-bd-ghost" disabled={busy} onClick={() => pick(r)}><RotateCcw size={14} /> رجّعها</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}
