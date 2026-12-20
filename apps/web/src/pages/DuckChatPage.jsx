import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageCircleQuestion, Send, BookOpen, FileText, LoaderCircle, ArrowRight, ArrowLeft, SquarePen, RotateCcw, LogIn } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import { askDuck } from '@/lib/duck';

/* «اسأل البطة» as a chat (owner, 2026-12-20: «يفتح صفحة جديدة بالموقع زي الشات… الرسالة بتنبعت وما بتنعدل وخانة الكتابة بتفضى
   للسؤال اللي بعده»). /ask-duck, opened by the floating button (components/DuckAsk.jsx), which passes the page it came from
   (state.from) so the search leans to that challenge. A sent message is final; the box empties. The chat stays on the device
   (pd_duck_chat, last KEEP messages) until «محادثة جديدة»; its last two turns go with each question so a follow-up has context. */

const KEY = 'pd_duck_chat';
const KEEP = 40;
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
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const store = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m.filter((x) => !x.err).slice(-KEEP))); } catch { /* full */ } };
// the earlier turns as [{ q, a }] for the worker
const turns = (m) => {
  const out = [];
  m.forEach((x, i) => { if (x.me && m[i + 1] && !m[i + 1].me && !m[i + 1].err) out.push({ q: x.t, a: m[i + 1].a }); });
  return out.slice(-2);
};
const TRY = {
  ar: ['شو الفرق بين potency و efficacy؟', 'ليش بنعطي NAC بتسمم الباراسيتامول؟', 'اشرحلي الـ First-pass effect'],
  en: ['Potency vs efficacy?', 'Why is NAC given in paracetamol poisoning?', 'Explain the first-pass effect'],
};

export default function DuckChatPage() {
  const { t, language } = useLanguage();
  const en = language === 'en';
  const loc = useLocation();
  const navigate = useNavigate();
  const from = (loc.state && loc.state.from) || '/';
  const [msgs, setMsgs] = useState(load);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const box = useRef(null);
  const end = useRef(null);

  useEffect(() => { store(msgs); }, [msgs]);
  useLayoutEffect(() => { if (end.current) end.current.scrollIntoView({ block: 'end' }); }, [msgs.length, busy]);
  useEffect(() => { if (box.current && window.matchMedia('(min-width: 769px)').matches) box.current.focus(); }, []);
  // the box grows with what is typed, up to its max height
  useLayoutEffect(() => { const b = box.current; if (b) { b.style.height = 'auto'; b.style.height = b.scrollHeight + 'px'; } }, [q]);

  const ask = async (text, base) => {
    setBusy(true);
    let reply;
    try { const r = await askDuck(text, from.split('?')[0], turns(base)); reply = { a: r.a, by: r.by, src: r.src || [], left: r.left }; }
    catch (x) { reply = { err: ['limit', 'guest', 'net', 'short'].includes(x.code) ? x.code : 'busy', q: text }; }
    setMsgs((m) => [...m, reply]);
    setBusy(false);
  };
  const send = (raw) => {
    const text = String(raw).trim();
    if (busy || text.length < 2) return;
    const next = [...msgs, { me: 1, t: text }];
    setMsgs(next);
    setQ('');
    ask(text, msgs);
  };
  // an error is replaced by a new try of the same question
  const retry = (i) => {
    if (busy) return;
    const base = msgs.slice(0, i);
    setMsgs(base);
    ask(msgs[i].q, base.slice(0, -1));
  };
  const fresh = () => { if (!busy) { setMsgs([]); setQ(''); } };
  // a library piece opens its file in Drive; a challenge section opens its challenge
  const go = (s) => {
    if (s.k === 'lib') { if (/^https:\/\/(drive|docs)\.google\.com\//.test(s.r || '')) window.open(s.r, '_blank', 'noopener'); return; }
    navigate(s.r);
  };
  const Back = en ? ArrowLeft : ArrowRight;

  return (
    <div className="pd-dkc" dir={en ? 'ltr' : 'rtl'}>
      <Helmet><title>{t('duck.title')} | PharmaDuck</title></Helmet>
      <div className="pd-dkc-head">
        <button type="button" onClick={() => navigate(from)} aria-label={t('duck.close')}><Back size={18} /></button>
        <b><MessageCircleQuestion size={18} aria-hidden="true" />{t('duck.title')}</b>
        <button type="button" onClick={fresh} disabled={busy || !msgs.length} aria-label={t('duck.fresh')} title={t('duck.fresh')}><SquarePen size={18} /></button>
      </div>

      <div className="pd-dkc-list" aria-live="polite">
        {!msgs.length && (
          <div className="pd-dkc-hi">
            <MessageCircleQuestion size={34} aria-hidden="true" />
            <p>{t('duck.intro')}</p>
            <p className="pd-dkc-small">{t('duck.paste')}</p>
            <div className="pd-dkc-try">
              {TRY[en ? 'en' : 'ar'].map((x) => <button type="button" key={x} onClick={() => send(x)}>{x}</button>)}
            </div>
          </div>
        )}
        {msgs.map((m, i) => {
          if (m.me) return <div key={i} className="pd-dkc-me" dir="auto">{m.t}</div>;
          if (m.err) {
            return (
              <div key={i} className="pd-dkc-duck pd-dkc-bad">
                <p>{t('duck.err.' + m.err)}</p>
                {m.err === 'guest' && <button type="button" onClick={() => navigate('/account')}><LogIn size={14} />{t('duck.signin')}</button>}
                {m.err !== 'limit' && m.err !== 'guest' && <button type="button" onClick={() => retry(i)} disabled={busy}><RotateCcw size={14} />{t('duck.retry')}</button>}
              </div>
            );
          }
          return (
            <div key={i} className="pd-dkc-duck">
              <div className="pd-dk-txt" dir="auto" dangerouslySetInnerHTML={{ __html: html(m.a) }} />
              {m.by === 'cf' && <p className="pd-dk-dim">{t('duck.backup')}</p>}
              {i === msgs.length - 1 && typeof m.left === 'number' && m.left <= 10 && <p className="pd-dk-dim">{t('duck.left').replace('{n}', m.left)}</p>}
              {m.src && m.src.length > 0 && (
                <div className="pd-dk-src">
                  <span>{t('duck.sources')}</span>
                  {m.src.map((s) => (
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
          );
        })}
        {busy && <div className="pd-dkc-duck pd-dkc-wait"><LoaderCircle size={16} className="pd-dk-spin" aria-hidden="true" />{t('duck.thinking')}</div>}
        <div ref={end} className="pd-dkc-end" />
      </div>

      <form className="pd-dkc-bar" onSubmit={(e) => { e.preventDefault(); send(q); }}>
        <textarea ref={box} value={q} maxLength={2000} rows={1} placeholder={t('duck.box')} dir="auto"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(q); } }} />
        <button type="submit" disabled={busy || q.trim().length < 2} aria-label={t('duck.ask')}>
          {busy ? <LoaderCircle size={18} className="pd-dk-spin" /> : <Send size={18} />}
        </button>
      </form>
      <p className="pd-dk-note">{t('duck.note')}</p>
    </div>
  );
}
