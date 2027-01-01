import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, RotateCcw } from 'lucide-react';
import { drawLocal, fromPubChem, loadIndex, path3d, pickMols } from '@/lib/moleculeIndex';

/* The structure of a compound, under Quack's answer (owner, 2026-12-29): drawn from the site's own data, or PubChem's picture. The drawing is an <img>
   on white in every theme, so its bonds stay clear and nothing of it is put into the page as HTML. */
export function StructureCard({ x, t, onZoom }) {
  const navigate = useNavigate();
  const [m, setM] = useState(x.id ? x : null);
  const [img, setImg] = useState('');
  const [st, setSt] = useState('wait');   // 'wait' | 'on' | 'bad' (could not be reached) | 'none'
  const [n, setN] = useState(0);
  useEffect(() => {
    let on = true;
    (async () => {
      let e = x;
      if (!x.id) {
        e = await fromPubChem(x.name);
        // another name of one the site has
        const own = e && (await loadIndex()).byCid(e.cid);
        if (own) e = own;
      }
      const src = e && (e.id ? await drawLocal(e) : e.img);
      if (!on) return;
      if (!src) { setSt('none'); return; }
      setM(e); setImg(src); if (e.id) setSt('on');
    })().catch(() => { if (on) setSt('bad'); });
    return () => { on = false; };
  }, [x, n]);
  if (st === 'none') return null;
  if (st === 'bad') return <button type="button" className="re" onClick={() => { setSt('wait'); setImg(''); setN(n + 1); }}><RotateCcw size={14} aria-hidden="true" /><span dir="auto">{x.en || x.name}: {t('duck.mol.retry')}</span></button>;
  const en = m ? m.en : x.name, facts = m ? [m.f, m.mw && `MW ${m.mw}`].filter(Boolean).join(' · ') : '';
  return (
    <article aria-label={`${t('duck.mol.title')}: ${en}`} aria-busy={st === 'wait'}>
      <button type="button" className={'pic' + (st === 'wait' ? ' wait' : '')} disabled={st === 'wait'} onClick={() => onZoom([img, en, facts])} aria-label={`${t('duck.mol.big')}: ${en}`}>
        {img && <img src={img} alt={`${t('duck.mol.title')}: ${en}`} referrerPolicy="no-referrer" onLoad={() => setSt('on')} onError={() => setSt('bad')} />}
      </button>
      <h4><bdi dir="ltr">{en}</bdi>{m && m.ar && <span dir="rtl">{m.ar}</span>}</h4>
      {m && <p dir="ltr">{facts}</p>}
      {m && m.cls && <p dir={/[\u0600-\u06FF]/.test(m.cls) ? 'rtl' : 'ltr'}>{m.cls}</p>}
      {m && m.id && <button type="button" className="go3" onClick={() => navigate(path3d(m))}><Box size={15} aria-hidden="true" />{t('duck.mol.d3')}</button>}
      {m && !m.id && <p><a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${m.cid}`} target="_blank" rel="noopener noreferrer">{t('duck.mol.from')}</a></p>}
    </article>
  );
}

export default function StructureCards({ m, q, t, onZoom }) {
  const [l, setL] = useState([]);
  useEffect(() => {
    let on = true;
    loadIndex().then((ix) => { if (on) setL(pickMols(ix, { q, a: m.a, structures: m.structures, chem: m.chem })); }).catch(() => { /* no index: the answer stands without a card */ });
    return () => { on = false; };
  }, [m.a, m.structures, m.chem, q]);
  return l.length ? <div className="pd-mol">{l.map((x) => <StructureCard key={x.id ? `${x.sid}:${x.id}` : x.name} x={x} t={t} onZoom={onZoom} />)}</div> : null;
}
