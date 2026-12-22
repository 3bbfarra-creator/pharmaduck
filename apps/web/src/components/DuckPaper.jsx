import React, { useState } from 'react';
import { FileDown, FileText, LoaderCircle, Palette, ChevronDown, Shuffle } from 'lucide-react';
import { paperDoc, saveBlob, keepInfo } from '@/lib/duckPaper';
import { PRO, SITE, INKS, desOf, freshDes } from '@/lib/duckDesigns';
import DrawPreview from '@/components/DrawPreview.jsx';

/* The files of a written answer: PDF and Word, both of the same words (owner, 2026-12-22: «قلتله بدي وورد راح بعتلي نفس
   البحث»: a Word file is a button, never a new research). */
export function PaperBtn({ m, q, t }) {
  const [st, setSt] = useState('');
  const go = async (to) => {
    setSt(to);
    try {
      const { convert } = await import('@/lib/duckConvert');
      const r = await convert(paperDoc(m, q), to);
      saveBlob(r.blob, r.name);
      setSt('');
    } catch { setSt('bad'); }
  };
  const wait = st === 'pdf' || st === 'docx';
  return (
    <div className="pd-dkc-acts">
      <button type="button" className={m.file ? 'go' : ''} onClick={() => go('pdf')} disabled={wait}>{st === 'pdf' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <FileDown size={14} />}{t(m.file ? 'duck.paperPdf' : 'duck.paper')}</button>
      <button type="button" onClick={() => go('docx')} disabled={wait}>{st === 'docx' ? <LoaderCircle size={14} className="pd-dk-spin" /> : <FileText size={14} />}{t('duck.paperWord')}</button>
      {st === 'bad' && <small className="pd-dk-dim">{t('duck.deck.dlBad')}</small>}
    </div>
  );
}

// the student's name, number, supervisor and university
export function InfoFields({ v, on, t, disabled }) {
  const put = (k, x) => { const n = { ...(v || {}), [k]: x.slice(0, 160) }; on(n); keepInfo(n); };
  return (
    <div className="pd-dkp-two">
      {['who', 'num', 'uni', 'sup'].map((k) => (
        <label key={k} className="pd-dkd-f"><span>{t('duck.info.' + k)}</span>
          <input value={(v && v[k]) || ''} onChange={(e) => put(k, e.target.value)} placeholder={t('duck.deck.whoPh')} dir="auto" disabled={disabled} inputMode={k === 'num' ? 'numeric' : undefined} />
        </label>
      ))}
    </div>
  );
}

// the designs of a paper (lib/duckDesigns.js), its ink, and «شكل تاني»
export function DesignChips({ look, des, on, t, disabled }) {
  const kind = look === 'pro' ? 'pro' : 'site', now = desOf(kind, des), ink = String(des || '').split('.')[1] || '0';
  const put = (k, c) => on(kind === 'pro' ? `${k}.${c}` : k);
  return (
    <div className="pd-dkd-f"><span>{t('duck.des.h')}</span>
      <div className="pd-dkd-chips">
        {(kind === 'pro' ? PRO : SITE).map((k) => <button type="button" key={k} className={now === k ? 'on' : ''} aria-pressed={now === k} onClick={() => put(k, ink)} disabled={disabled}>{t('duck.des.' + k)}</button>)}
        <button type="button" onClick={() => on(freshDes(kind, des))} disabled={disabled}><Shuffle size={13} />{t('duck.des.other')}</button>
      </div>
      {kind === 'pro' && now !== 'classic' && (
        <div className="pd-dkd-chips">
          {INKS.map((c, k) => <button type="button" key={c} className={'pd-dkx-ink' + (ink === String(k) ? ' on' : '')} aria-pressed={ink === String(k)} aria-label={`${t('duck.des.ink')} ${k + 1}`} onClick={() => put(now, k)} disabled={disabled}><b style={{ background: c }} /></button>)}
        </div>
      )}
    </div>
  );
}

// a finished research: its title, its files, and «الاسم والشكل», which changes the file without writing it again
export default function DuckPaper({ m, t, onChange }) {
  const [open, setOpen] = useState(false);
  const doc = paperDoc(m);
  const draw = async () => {
    if (doc.look === 'pro') return (await import('@/lib/paperDraw')).drawPaper(doc, 0.6);
    const D = await import('@/lib/docDraw');
    return D.drawAnswer({ ...doc, who: doc.cover.join('  ·  '), theme: D.siteLook() }, 0.6);
  };
  return (
    <>
      <p dir="auto">{doc.title}</p>
      {m.file && m.file.got && <p className="pd-dk-dim">{t('duck.rq.gotM')}</p>}
      {m.file && m.file.refs > 0 && m.file.form !== 'qa' && <p className="pd-dk-dim">{t('duck.rq.refs').replace('{n}', m.file.refs)}</p>}
      {m.file && m.file.tell && m.file.tell.length > 0 && <div className="pd-dkp-tell"><b>{t('duck.rq.tell')}</b><ul>{m.file.tell.map((x) => <li key={x} dir="auto">{x}</li>)}</ul></div>}
      <PaperBtn m={m} q="" t={t} />
      <button type="button" className="pd-dkx-more" aria-expanded={open} onClick={() => setOpen(!open)}><Palette size={14} />{t('duck.des.open')}<ChevronDown size={14} className={open ? 'up' : ''} /></button>
      {open && (
        <>
          <InfoFields v={m.info} on={(info) => onChange({ info })} t={t} />
          <div className="pd-dkd-f"><span>{t('duck.rq.look')}</span>
            <div className="pd-dkd-chips">
              {['site', 'pro'].map((k) => <button type="button" key={k} className={doc.look === k ? 'on' : ''} aria-pressed={doc.look === k} onClick={() => doc.look !== k && onChange({ look: k, des: freshDes(k) })}>{t('duck.rq.' + k)}</button>)}
            </div>
          </div>
          <DesignChips look={doc.look} des={m.des} on={(des) => onChange({ des })} t={t} />
          <DrawPreview tall draw={draw} dep={JSON.stringify([doc.look, doc.des, doc.cover, doc.title])} label={doc.title} />
        </>
      )}
    </>
  );
}
