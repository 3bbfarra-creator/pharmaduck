import React from 'react';
import { Check, X, GraduationCap } from 'lucide-react';

/* «فهمت؟» (owner, 2026-12-22): one small question after an explanation, made from it (worker src/duckMind.js checkOf). A tap
   is answered here, free: right → why; wrong → the right one and why, and the chat explains the point another way. */
export default function DuckGot({ k, t, en, busy, onPick }) {
  const done = typeof k.pick === 'number', ok = done && k.pick === k.a;
  return (
    <div className="pd-dk-got">
      <p><GraduationCap size={16} aria-hidden="true" /><b dir="auto">{k.q}</b></p>
      <div className="pd-dkc-chips">
        {k.o.map((o, i) => (
          <button type="button" key={o} disabled={busy || done} className={done && i === k.a ? 'ok' : done && i === k.pick ? 'no' : ''} onClick={() => onPick(i)}>
            <span dir="auto">{done && i === k.a ? <Check size={14} aria-hidden="true" /> : done && i === k.pick ? <X size={14} aria-hidden="true" /> : null}{(en ? 'abcd' : 'أبجد')[i]}) {o}</span>
          </button>
        ))}
      </div>
      {done && <p className="pd-dk-dim" dir="auto" role="status">{t(ok ? 'duck.got.ok' : 'duck.got.no')} {k.why}</p>}
    </div>
  );
}
// a typed answer: the option's letter, number or text → its place, else -1
export function pickOf(k, typed) {
  const s = String(typed).trim().toLowerCase().replace(/[().،,!؟?]+/g, '').replace(/^(الجواب|answer)\s*[:：]?\s*/, '').trim();
  const at = ['a', 'b', 'c', 'd'].indexOf(s) >= 0 ? 'abcd'.indexOf(s) : /^[أابجد]$/.test(s) ? 'أبجد'.indexOf(s.replace('ا', 'أ')) : /^[1-4]$/.test(s) ? +s - 1 : k.o.findIndex((o) => o.toLowerCase().replace(/[().،,!؟?]+/g, '').trim() === s);
  return at < k.o.length ? at : -1;
}
