import React, { useEffect, useRef, useState } from 'react';
import { FileDown, LoaderCircle, RefreshCw, Plus, Repeat } from 'lucide-react';
import { targetsOf } from '@/lib/duckConvert';
import { saveBlob } from '@/lib/duckPaper';

/* «تحويل ملف» in the chat (owner, 2026-12-22), lib/duckConvert.js: d = { id, to, keep, src (the kind it is now), name, doc? }.
   doc: a paper of the chat; otherwise `files`, the student's own, which live only while the page is open. When the
   student already said the format it is made at once; the download is his tap. */
export default function DuckConvert({ d, files, t, onChange, onAdd, onFile }) {
  const T = (k) => t('duck.conv.' + k);
  const [st, setSt] = useState('');       // '' | 'wait' | an error key
  const [say, setSay] = useState('');
  const [out, setOut] = useState(null);
  const run = useRef(0);
  const list = targetsOf(d.src);
  const gone = !d.doc && !(files && files.length);
  const make = async () => {
    const me = ++run.current;
    setSt('wait'); setOut(null); setSay('');
    try {
      const { convert } = await import('@/lib/duckConvert');
      const r = await convert(d.doc || { files }, d.to, { keep: d.keep, say: (n, all) => { if (me === run.current && all > 1) setSay(T('page').replace('{n}', n).replace('{all}', all)); } });
      if (me !== run.current) return;
      setOut(r); setSt('');
    } catch (e) {
      if (me !== run.current) return;
      const c = String((e && e.code) || '');
      setSt(c === 'pdfpass' ? 'pass' : c === 'empty' ? 'empty' : c === 'ocrload' ? 'ocr' : 'bad');
    }
  };
  const n = files ? files.length : 0;
  useEffect(() => {
    if (!d.to || gone) return undefined;
    make();
    return () => { run.current++; };
  }, [d.to, d.keep, n]);  // eslint-disable-line react-hooks/exhaustive-deps
  const note = d.src === 'pdf' && d.to === 'docx' ? (d.keep ? 'nKeep' : 'nText') : d.src === 'pdf' && d.to === 'pptx' ? 'nPptx'
    : (d.src === 'docx' || d.src === 'pptx') && d.to && d.to !== 'txt' ? 'nLay' : d.src === 'img' && ['docx', 'txt'].includes(d.to) ? 'nOcr' : '';
  return (
    <div className="pd-dkc-duck pd-dkc-rq pd-dkd">
      <p><Repeat size={16} aria-hidden="true" /> <b>{T('h')}</b></p>
      <p className="pd-dk-dim" dir="auto">{d.name}{n > 1 ? ` +${n - 1}` : ''}</p>
      {gone ? (
        <div className="pd-dkc-acts"><span className="pd-dk-dim">{T('gone')}</span><button type="button" onClick={onFile}><Plus size={14} />{t('duck.att.add')}</button></div>
      ) : (
        <>
          {d.no && <p className="pd-dk-dim">{T('no').replace('{x}', T('t_' + d.no))}</p>}
          <div className="pd-dkd-f"><span>{T('to')}</span>
            <div className="pd-dkd-chips">
              {list.map((k) => <button type="button" key={k} className={d.to === k ? 'on' : ''} aria-pressed={d.to === k} onClick={() => onChange({ to: k, no: '' })}>{T('t_' + k)}</button>)}
              {d.src === 'img' && ['pdf', 'docx'].includes(d.to) && <button type="button" onClick={onAdd}><Plus size={13} />{T('more')}</button>}
            </div>
          </div>
          {d.src === 'pdf' && d.to === 'docx' && (
            <div className="pd-dkd-chips pd-dkx-gap">
              {[[false, 'edit'], [true, 'same']].map(([v, k]) => <button type="button" key={k} className={!!d.keep === v ? 'on' : ''} aria-pressed={!!d.keep === v} onClick={() => onChange({ keep: v })}>{T(k)}</button>)}
            </div>
          )}
          {note && <p className="pd-dk-dim">{T(note)}</p>}
          {st === 'wait' && <p className="pd-dkd-say"><LoaderCircle size={15} className="pd-dk-spin" aria-hidden="true" />{say || T('wait')}</p>}
          {st && st !== 'wait' && <p className="pd-dkd-err"><span>{T('e_' + st)}</span><button type="button" onClick={make}><RefreshCw size={13} />{t('duck.retry')}</button></p>}
          {out && (
            <>
              <div className="pd-dkc-acts"><button type="button" className="go" onClick={() => saveBlob(out.blob, out.name)}><FileDown size={14} /><span dir="auto">{T('dl')} {T('t_' + d.to)}</span></button></div>
              {out.lost > 0 && <p className="pd-dk-dim">{T('lost').replace('{n}', out.lost)}</p>}
            </>
          )}
          {!d.doc && <p className="pd-dk-dim">{T('priv')}</p>}
        </>
      )}
    </div>
  );
}
