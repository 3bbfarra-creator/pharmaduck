import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageCircleQuestion, X, Send, BookOpen, FileText, LoaderCircle } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import { askDuck } from '@/lib/duck';

/* «اسأل البطة» (2026-12-20): a floating button that opens a sheet where a student asks about anything in the site's
   «شرح». The answer comes from lib/duck.js → the worker (src/duck.js), with the sections it used as links to their
   challenge. Only on the test site and in local dev for now (App.jsx SHOW_DUCK). */

const SKIP = /^\/(dev|admin|account|fun|c\/|ge-demo)/;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// the answer: plain text with **bold**, «- » points and [n] marks → safe html
function html(a) {
  const inline = (l) => esc(l).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[(\d)\]/g, '<sup class="pd-dk-n">$1</sup>');
  let out = '', list = false;
  String(a).split('\n').forEach((l) => {
    const m = l.match(/^\s*[-•*]\s+(.*)$/);
    if (m && !list) { out += '<ul>'; list = true; }
    if (!m && list) { out += '</ul>'; list = false; }
    if (m) out += `<li>${inline(m[1])}</li>`;
    else if (l.trim()) out += `<p>${inline(l)}</p>`;
  });
  return out + (list ? '</ul>' : '');
}

export default function DuckAsk() {
  const { t } = useLanguage();
  const loc = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const box = useRef(null);
  useEffect(() => { if (open && box.current) box.current.focus(); }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);
  if (SKIP.test(loc.pathname)) return null;

  const send = async (e) => {
    if (e) e.preventDefault();
    const text = q.trim();
    if (text.length < 3 || busy) { if (text.length < 3) setErr('short'); return; }
    setBusy(true); setErr(''); setRes(null);
    try { setRes({ q: text, ...(await askDuck(text, loc.pathname)) }); } catch (x) { setErr(x.code || 'busy'); }
    setBusy(false);
  };
  // a library piece opens its file in Drive; a challenge section opens its challenge
  const go = (s) => {
    if (s.k === 'lib') { if (/^https:\/\/(drive|docs)\.google\.com\//.test(s.r || '')) window.open(s.r, '_blank', 'noopener'); return; }
    setOpen(false); navigate(s.r);
  };

  return createPortal(
    <>
      {!open && (
        <button type="button" className="pd-dk-fab" onClick={() => setOpen(true)} aria-label={t('duck.title')}>
          <MessageCircleQuestion size={20} aria-hidden="true" /><span>{t('duck.title')}</span>
        </button>
      )}
      {open && (
        <div className="pd-dk-back" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="pd-dk-sheet" role="dialog" aria-modal="true" aria-label={t('duck.title')}>
            <div className="pd-dk-head">
              <b><MessageCircleQuestion size={18} aria-hidden="true" />{t('duck.title')}</b>
              <button type="button" onClick={() => setOpen(false)} aria-label={t('duck.close')}><X size={18} /></button>
            </div>
            <p className="pd-dk-dim">{t('duck.intro')}</p>
            <form className="pd-dk-form" onSubmit={send}>
              <textarea ref={box} value={q} maxLength={2000} rows={3} placeholder={t('duck.placeholder')}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e); }} />
              <button type="submit" disabled={busy} aria-label={t('duck.ask')}>
                {busy ? <LoaderCircle size={18} className="pd-dk-spin" /> : <Send size={18} />}
              </button>
            </form>
            {busy && <p className="pd-dk-dim">{t('duck.thinking')}</p>}
            {err && <p className="pd-dk-err">{t('duck.err.' + (['limit', 'net', 'short'].includes(err) ? err : 'busy'))}</p>}
            {res && (
              <div className="pd-dk-ans">
                <div className="pd-dk-txt" dangerouslySetInnerHTML={{ __html: html(res.a) }} />
                {res.by === 'cf' && <p className="pd-dk-dim">{t('duck.backup')}</p>}
                {res.src && res.src.length > 0 && (
                  <div className="pd-dk-src">
                    <span>{t('duck.sources')}</span>
                    {res.src.map((s) => (
                      <button type="button" key={s.i} onClick={() => go(s)}>
                        <sup className="pd-dk-n">{s.n}</sup>{s.k === 'lib' ? <FileText size={14} aria-hidden="true" /> : <BookOpen size={14} aria-hidden="true" />}
                        <span>
                          <b>{s.k === 'lib' ? s.c : s.h}</b>
                          <small>{s.k === 'lib' ? `${t('duck.slides')} · ${s.s}${s.h ? ' · ' + s.h : ''}` : `${s.s}${s.c ? ' · ' + s.c : ''}`}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <p className="pd-dk-note">{t('duck.note')}</p>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
}
