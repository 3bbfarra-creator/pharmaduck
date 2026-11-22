import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import { BACKUP, skip, snapshot, encode, decode, shortCode, makeShort, redeemShort, summary } from '@/lib/progressTransfer';
import { TX, CSS } from '@/lib/progressTransferText';

/* «نقل تقدمي» (2026-11-20): move every game's progress between the browser and the installed app.
   Main way: a 6-letter code (needs internet, lives 30 minutes, works once). Without internet: the long code. */

export default function ProgressTransfer({ open, onClose }) {
  const { language } = useLanguage();
  const t = TX[language === 'en' ? 'en' : 'ar'];
  const [tab, setTab] = useState('out');
  const [long, setLong] = useState('');
  const [mine, setMine] = useState([]);
  const [count, setCount] = useState(0);
  const [short, setShort] = useState(null);   // { code, until }
  const [busy, setBusy] = useState(false);
  const [showLong, setShowLong] = useState(false);
  const [copied, setCopied] = useState('');
  const [now, setNow] = useState(Date.now());
  const [paste, setPaste] = useState('');
  const [found, setFound] = useState(null);
  const [msg, setMsg] = useState(null);
  const [hasBackup, setHasBackup] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const o = snapshot();
    setCount(Object.keys(o).length); setMine(summary(o, t.g)); setLong(''); setShort(null); setShowLong(false);
    setCopied(''); setPaste(''); setFound(null); setMsg(null); setBusy(false);
    try { setHasBackup(!!localStorage.getItem(BACKUP)); } catch (e) { setHasBackup(false); }
    encode(o).then(setLong);
    document.body.classList.add('pd-sheet-lock');
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.classList.remove('pd-sheet-lock'); window.removeEventListener('keydown', onKey); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!short) return undefined; const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, [short]);

  if (!open) return null;

  const copy = async (text, which) => {
    try { await navigator.clipboard.writeText(text); } catch (e) { /* the code stays selectable */ }
    setCopied(which); setTimeout(() => setCopied(''), 1800);
  };
  const make = async () => {
    setBusy(true); setMsg(null);
    try { const code = await makeShort(long); setShort({ code, until: Date.now() + 30 * 60 * 1000 }); setNow(Date.now()); } catch (e) { const big = !!(e && e.status === 400); setMsg(['bad', big ? t.big : t.noNet]); if (!big) setShowLong(true); }   // 400 = the server refused the code (too big), not «no internet»
    setBusy(false);
  };
  const mmss = short ? Math.max(0, short.until - now) : 0;
  const leftTxt = `${Math.floor(mmss / 60000)}:${String(Math.floor((mmss % 60000) / 1000)).padStart(2, '0')}`;
  const sc = shortCode(paste);

  const check = async () => {
    setMsg(null); setBusy(true);
    try {
      const o = await decode(sc ? await redeemShort(sc) : paste);
      setFound({ o, lines: summary(o, t.g), n: Object.keys(o).length });
    } catch (e) { setFound(null); setMsg(['bad', e.message === 'gone' ? t.gone : e.message === 'net' ? t.net : t.bad]); }
    setBusy(false);
  };
  const apply = () => {
    try {
      localStorage.setItem(BACKUP, JSON.stringify(snapshot()));
      Object.keys(found.o).forEach((k) => { if (!skip(k) && typeof found.o[k] === 'string') localStorage.setItem(k, found.o[k]); });
      setMsg(['ok', t.done]); setTimeout(() => window.location.reload(), 1200);
    } catch (e) { setMsg(['bad', t.bad]); }
  };
  const undo = () => {
    try {
      const old = JSON.parse(localStorage.getItem(BACKUP) || '{}');
      Object.keys(snapshot()).forEach((k) => { if (!(k in old)) localStorage.removeItem(k); });
      Object.keys(old).forEach((k) => localStorage.setItem(k, old[k]));
      localStorage.removeItem(BACKUP);
      setHasBackup(false); setMsg(['ok', t.undone]); setTimeout(() => window.location.reload(), 1200);
    } catch (e) { /* storage blocked */ }
  };
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;

  return createPortal(
    <div className="pd pd-sheet-root" dir={language === 'en' ? 'ltr' : 'rtl'} role="dialog" aria-modal="true" aria-label={t.title}>
      <style>{CSS}</style>
      <div className="pd-sheet-dim" onClick={onClose} />
      <div className="pd-sheet pt-sheet">
        <span className="pd-sheet-grip" aria-hidden="true" />
        <div className="pd-sheet-head">
          <span className="pd-sheet-ic" aria-hidden="true">📲</span>
          <b>{t.title}<small style={{ display: 'block', fontSize: 12.5, fontWeight: 400, opacity: 0.7 }}>{t.sub}</small></b>
          <button type="button" className="pt-gh" onClick={onClose} aria-label={t.close} style={{ height: 38, width: 38, padding: 0 }}>✕</button>
        </div>
        <div className="pt-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'out'} className={tab === 'out' ? 'on' : ''} onClick={() => { setTab('out'); setMsg(null); }}>{t.tabOut}</button>
          <button type="button" role="tab" aria-selected={tab === 'in'} className={tab === 'in' ? 'on' : ''} onClick={() => { setTab('in'); setMsg(null); }}>{t.tabIn}</button>
        </div>
        {tab === 'out' ? (
          count ? (
            <>
              {mine.length > 0 && <ul className="pt-list">{mine.map((x) => <li key={x}>{x}</li>)}</ul>}
              {short && mmss > 0 ? (
                <>
                  <div className="pt-big" aria-live="polite">{short.code}</div>
                  <p className="pt-help" style={{ textAlign: 'center' }}>⏱ {t.left(leftTxt)}</p>
                  <div className="pt-row">
                    <button type="button" className="pt-go" onClick={() => copy(short.code, 's')}>{copied === 's' ? t.copied : `📋 ${t.copy}`}</button>
                    {canShare && <button type="button" className="pt-gh" onClick={() => navigator.share({ text: short.code }).catch(() => {})}>{t.share}</button>}
                  </div>
                </>
              ) : (
                <button type="button" className="pt-go" onClick={make} disabled={busy || !long}>{busy ? t.making : t.make}</button>
              )}
              <p className="pt-help">{t.outHelp}</p>
              <details className="pt-long" open={showLong} onToggle={(e) => setShowLong(e.currentTarget.open)}>
                <summary>{t.long}</summary>
                <p className="pt-help">{t.longHelp}</p>
                <textarea className="pt-code" readOnly value={long} onFocus={(e) => e.target.select()} aria-label={t.long} />
                <button type="button" className="pt-gh" onClick={() => copy(long, 'l')} disabled={!long}>{copied === 'l' ? t.copied : `📋 ${t.copy}`}</button>
              </details>
            </>
          ) : <p className="pt-help">{t.nothing}</p>
        ) : (
          <>
            <p className="pt-help">{t.inHelp}</p>
            <textarea className={`pt-code${paste.replace(/\s/g, '').length <= 8 ? ' short' : ''}`} value={paste} placeholder={t.placeholder} autoCapitalize="characters" autoCorrect="off" spellCheck={false}
              onChange={(e) => { setPaste(e.target.value); setFound(null); setMsg(null); }} aria-label={t.inHelp} />
            <div className="pt-row">
              <button type="button" className="pt-go" onClick={check} disabled={busy || !(sc || paste.trim().startsWith('PD'))}>{busy ? t.making : t.check}</button>
              {typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.readText
                && <button type="button" className="pt-gh" onClick={async () => { try { setPaste(await navigator.clipboard.readText()); setFound(null); setMsg(null); } catch (e) { /* type it */ } }}>{t.paste}</button>}
            </div>
            {found && (
              <>
                <b style={{ fontSize: 14 }}>{t.found}</b>
                <ul className="pt-list">{(found.lines.length ? found.lines : [t.keys(found.n)]).map((x) => <li key={x}>{x}</li>)}</ul>
                <p className="pt-help">⚠️ {t.warn}</p>
                <button type="button" className="pt-go" onClick={apply}>{t.apply}</button>
              </>
            )}
            {hasBackup && !found && <button type="button" className="pt-gh" onClick={undo}>↩️ {t.undo}</button>}
          </>
        )}
        {msg && <p className={`pt-msg ${msg[0] === 'ok' ? 'pt-ok' : 'pt-bad'}`} role="status">{msg[1]}</p>}
      </div>
    </div>,
    document.body,
  );
}
