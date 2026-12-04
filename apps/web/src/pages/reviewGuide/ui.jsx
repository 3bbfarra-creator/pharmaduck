/* «مساعد مشروع التخرج»: small shared pieces of the step screens */
import React, { createContext, useContext, useEffect, useState } from 'react';
import { CircleCheck, TriangleAlert, Lightbulb, CircleX, ChevronDown, Copy, Check, Plus, X } from 'lucide-react';

const LV = { ok: [CircleCheck, 'ok'], tip: [Lightbulb, 'tip'], warn: [TriangleAlert, 'warn'], bad: [CircleX, 'bad'] };

/* the answers the tool gives back */
const RANK = { bad: 0, warn: 1, tip: 2, ok: 3 };
export function Feedback({ items, title, max = 2 }) {
  const [all, setAll] = useState(false);
  if (!items || !items.length) return null;
  // the most urgent first; an «all good» only when nothing else is said
  let list = items.filter(Boolean).slice().sort((a, b) => (RANK[a.lv] ?? 2) - (RANK[b.lv] ?? 2));
  if (list.some((x) => x.lv !== 'ok')) list = list.filter((x) => x.lv !== 'ok' || /متسقة|خلصت|كافيين|فهمت|نتيجة/.test(x.t));
  const shown = all ? list : list.slice(0, max);
  return (
    <div className="rg-fb" aria-live="polite">
      {title && <div className="rg-fb-h">{title}</div>}
      {shown.map((x, i) => {
        const [Icon, cls] = LV[x.lv] || LV.tip;
        return (
          <div key={i} className={`rg-fb-i ${cls}`}>
            <Icon size={18} aria-hidden="true" />
            <span>{x.t}</span>
            {x.fix && <button type="button" className="rg-mini" onClick={x.fix.apply}>{x.fix.label}</button>}
          </div>
        );
      })}
      {list.length > shown.length && <button type="button" className="rg-more" onClick={() => setAll(true)}>ملاحظات ثانية ({list.length - shown.length})</button>}
    </div>
  );
}

export function Explain({ children }) {
  return <div className="rg-explain"><b>شو يعني؟</b> {children}</div>;
}
export function Example({ children }) {
  return <div className="rg-example"><b>مثال:</b> <span>{children}</span></div>;
}

/* «مش متأكد؟» — the longer help, closed until asked for */
export function Unsure({ label = 'مش متأكد؟', children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`rg-unsure${open ? ' on' : ''}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{label}<ChevronDown size={15} aria-hidden="true" /></button>
      {open && <div className="rg-unsure-b">{children}</div>}
    </div>
  );
}

export function Field({ label, hint, value, onChange, placeholder, dir = 'ltr', area, type = 'text', help, id }) {
  return (
    <label className="rg-field" htmlFor={id}>
      <span className="rg-field-l">{label}</span>
      {hint && <span className="rg-field-h">{hint}</span>}
      {area
        ? <textarea id={id} dir={dir} rows={3} value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        : <input id={id} dir={dir} type={type} value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />}
      {help && <Unsure>{help}</Unsure>}
    </label>
  );
}

export function Seg({ options, value, onChange, label }) {
  return (
    <div className="rg-seg" role="radiogroup" aria-label={label}>
      {options.map(([v, t]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{t}</button>
      ))}
    </div>
  );
}

export function CopyBox({ text, label, ltr = true, children }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch (e) {
      const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e2) { /* nothing more to try */ }
      t.remove();
    }
    setDone(true); setTimeout(() => setDone(false), 1600);
  };
  return (
    <div className="rg-copy">
      <div className="rg-copy-top">
        {label && <span>{label}</span>}
        {children}
        <button type="button" className="rg-mini" onClick={copy} disabled={!text}>{done ? <><Check size={14} aria-hidden="true" /> انتسخ</> : <><Copy size={14} aria-hidden="true" /> نسخ</>}</button>
      </div>
      <pre dir={ltr ? 'ltr' : 'rtl'}>{text || '—'}</pre>
    </div>
  );
}

/* a list of lines the student can edit, delete and add to */
export function ListEditor({ items, onChange, placeholder, addLabel = 'أضف سطر' }) {
  const [draft, setDraft] = useState('');
  const add = () => { const t = draft.trim(); if (!t) return; onChange(items.concat(t)); setDraft(''); };
  return (
    <div className="rg-list">
      {items.map((x, i) => (
        <div key={i} className="rg-list-i">
          <input dir="ltr" value={x} onChange={(e) => onChange(items.map((y, j) => (j === i ? e.target.value : y)))} />
          <button type="button" aria-label="احذف" onClick={() => onChange(items.filter((_, j) => j !== i))}><X size={16} aria-hidden="true" /></button>
        </div>
      ))}
      <div className="rg-list-i add">
        <input dir="ltr" value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button type="button" aria-label={addLabel} onClick={add}><Plus size={16} aria-hidden="true" /></button>
      </div>
    </div>
  );
}

/* the terms of one search concept as chips */
export function Chips({ items, onChange, placeholder, tone, counts }) {
  const [draft, setDraft] = useState('');
  const add = (t) => {
    const parts = String(t).split(/[;\n]/).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return;
    onChange([...new Set(items.concat(parts))]);
    setDraft('');
  };
  return (
    <div className={`rg-chips${tone ? ' ' + tone : ''}`}>
      {items.map((x) => (
        <span key={x} className="rg-chip" dir="ltr">{x}{counts && counts[x] > 0 && <i title="عدد الأبحاث اللي فيها هالكلمة بالعنوان أو الملخص">{counts[x] >= 1000 ? Math.round(counts[x] / 1000) + 'k' : counts[x]}</i>}<button type="button" aria-label={`احذف ${x}`} onClick={() => onChange(items.filter((y) => y !== x))}><X size={13} aria-hidden="true" /></button></span>
      ))}
      <input dir="ltr" value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(draft); } }}
        onBlur={() => draft.trim() && add(draft)} />
    </div>
  );
}

/* «سؤال بسؤال»: a step shows one <Part> at a time. The page owns which one (PartCtx.at) and learns how many there are
   and their titles (report), to draw «سؤال ٢ من ٤» and the next button. Falsy children (a part that does not apply to
   this review type) are skipped. */
export const PartCtx = createContext({ at: 0, report: () => {} });
export function Parts({ children }) {
  const { at, report } = useContext(PartCtx);
  const list = React.Children.toArray(children).filter((c) => c && c.type === Part);
  const titles = list.map((c) => c.props.q);
  const key = titles.join('|');
  useEffect(() => { report(titles); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const k = Math.min(Math.max(0, at || 0), Math.max(0, list.length - 1));
  return list[k] || null;
}
export function Part({ q, lead, children }) {
  return (
    <div className="rg-part">
      <h2 className="rg-part-q">{q}</h2>
      {lead && <div className="rg-lead">{lead}</div>}
      {children}
    </div>
  );
}

/* a team member's round badge: number (or initial) on their colour */
export const AV_COLORS = ['#34D399', '#A3E635', '#60A5FA', '#F9A8D4', '#FDBA74', '#C4B5FD'];
const AR_DIGITS = '0123456789';
export function Av({ i, name, size = 28 }) {
  const label = String(name || '').trim() ? String(name).trim()[0] : AR_DIGITS[(i + 1) % 10];
  return <span className="rg-av" style={{ width: size, height: size, fontSize: Math.round(size * 0.45), background: AV_COLORS[i % AV_COLORS.length] }} title={name || `طالب ${i + 1}`} aria-hidden="true">{label}</span>;
}
