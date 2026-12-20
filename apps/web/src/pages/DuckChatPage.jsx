import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageCircleQuestion, Send, BookOpen, FileText, LoaderCircle, ArrowRight, ArrowLeft, SquarePen, RotateCcw, LogIn, History, Pin, PinOff, Trash2, X, Search } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import { askDuck } from '@/lib/duck';

/* «اسأل البطة» as a chat (owner, 2026-12-20: «يفتح صفحة جديدة بالموقع زي الشات… الرسالة بتنبعت وما بتنعدل وخانة الكتابة بتفضى
   للسؤال اللي بعده»). /ask-duck, opened by the floating button (components/DuckAsk.jsx), which passes the page it came from
   (state.from) so the search leans to that challenge. A sent message is final; the box empties. Each chat is kept (below,
   last KEEP messages each); its last two turns go with each question so a follow-up has context. */

/* Chats (owner, 2026-12-20: «بدء شات جديد، هستوري للشاتات القديمة»): every chat is kept in pd_duck_chats
   [{ id, t: its first question, at, pin, m: messages }], newest first, so «محادثة جديدة» starts a new one and «المحادثات»
   opens an old one. It syncs with «حسابي» like every pd_* key (progressTransfer), so it is kept small: at most MAX_CHATS
   (pinned ones always stay) and under MAX_BYTES. The single chat of the first version (pd_duck_chat) becomes the first one. */
const KEY = 'pd_duck_chats';
const OLD = 'pd_duck_chat';
const KEEP = 40;
const MAX_CHATS = 30;
const MAX_BYTES = 600000;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const titleOf = (m) => { const f = m.find((x) => x.me); return f ? String(f.t || (f.att && f.att.n) || '').replace(/\s+/g, ' ').slice(0, 70) : ''; };
function loadChats() {
  let list = [];
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) list = v.filter((c) => c && c.id && Array.isArray(c.m)); } catch { /* broken */ }
  try {
    const old = JSON.parse(localStorage.getItem(OLD) || 'null');
    if (Array.isArray(old) && old.length && !list.length) list = [{ id: newId(), t: titleOf(old), at: Date.now(), m: old }];
    if (old) localStorage.removeItem(OLD);
  } catch { /* nothing */ }
  return list;
}
function storeChats(list) {
  let out = list.map((c) => ({ ...c, m: c.m.filter((x) => !x.err && !x.wait).slice(-KEEP) })).filter((c) => c.m.length);
  const pinned = out.filter((c) => c.pin);
  out = [...pinned, ...out.filter((c) => !c.pin).slice(0, Math.max(0, MAX_CHATS - pinned.length))].sort((a, z) => z.at - a.at);
  let raw = JSON.stringify(out);
  while (raw.length > MAX_BYTES && out.some((c) => !c.pin)) {
    const last = out.map((c) => !c.pin).lastIndexOf(true);
    out.splice(last, 1);
    raw = JSON.stringify(out);
  }
  try { localStorage.setItem(KEY, raw); } catch { /* full */ }
}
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
// «اليوم», «مبارح», then the date
const when = (at, en) => {
  const d = new Date(at), now = new Date();
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 864e5);
  if (diff === 0) return d.toLocaleTimeString(en ? 'en-GB' : 'ar', { hour: '2-digit', minute: '2-digit' });
  if (diff === 1) return en ? 'Yesterday' : 'مبارح';
  return d.toLocaleDateString(en ? 'en-GB' : 'ar', { day: 'numeric', month: 'short' });
};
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
  const [chats, setChats] = useState(loadChats);
  const [cur, setCur] = useState(null);           // the open chat's id; null = a new chat not saved yet
  const [msgs, setMsgs] = useState([]);
  const [hist, setHist] = useState(false);        // the chats list is open
  const [find, setFind] = useState('');
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const box = useRef(null);
  const end = useRef(null);

  // the open chat goes back into the list whenever it changes (a new one gets its id with its first message)
  useEffect(() => {
    if (!msgs.length) return;
    const id = cur || newId();
    if (!cur) setCur(id);
    setChats((list) => {
      const had = list.find((c) => c.id === id);
      if (had && had.m === msgs) return list;
      const c = { id, t: (had && had.t) || titleOf(msgs), at: had && had.m.length === msgs.length ? had.at : Date.now(), pin: had ? had.pin : 0, m: msgs };
      return [c, ...list.filter((x) => x.id !== id)].sort((a, z) => z.at - a.at);
    });
  }, [msgs]);  // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { storeChats(chats); }, [chats]);
  useLayoutEffect(() => { if (end.current && (msgs.length || busy)) end.current.scrollIntoView({ block: 'end' }); }, [msgs.length, busy]);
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
  const fresh = () => { if (!busy) { setMsgs([]); setCur(null); setQ(''); setHist(false); } };
  const open = (c) => { if (busy) return; setCur(c.id); setMsgs(c.m); setHist(false); };
  const pin = (c) => setChats((list) => list.map((x) => (x.id === c.id ? { ...x, pin: x.pin ? 0 : 1 } : x)));
  const drop = (c) => {
    if (!window.confirm(t('duck.delAsk'))) return;
    setChats((list) => list.filter((x) => x.id !== c.id));
    if (c.id === cur) { setMsgs([]); setCur(null); }
  };
  const shown = (() => {
    const f = find.trim().toLowerCase();
    const list = f ? chats.filter((c) => (c.t || '').toLowerCase().includes(f) || c.m.some((x) => String(x.t || x.a || '').toLowerCase().includes(f))) : chats;
    return [...list.filter((c) => c.pin), ...list.filter((c) => !c.pin)];
  })();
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
        <span className="pd-dkc-tools">
          <button type="button" onClick={() => { setHist((v) => !v); window.scrollTo({ top: 0 }); }} aria-label={t('duck.chats')} title={t('duck.chats')} aria-expanded={hist} className={hist ? 'on' : ''}><History size={18} /></button>
          <button type="button" onClick={fresh} disabled={busy || !msgs.length} aria-label={t('duck.fresh')} title={t('duck.fresh')}><SquarePen size={18} /></button>
        </span>
      </div>

      {hist && (
        <div className="pd-dkc-hist" role="dialog" aria-label={t('duck.chats')}>
          <div className="pd-dkc-hist-top">
            <b>{t('duck.chats')}</b>
            <button type="button" onClick={() => setHist(false)} aria-label={t('duck.close')}><X size={16} /></button>
          </div>
          {chats.length > 5 && (
            <label className="pd-dkc-find"><Search size={14} aria-hidden="true" />
              <input value={find} onChange={(e) => setFind(e.target.value)} placeholder={t('duck.find')} dir="auto" />
            </label>
          )}
          {!shown.length && <p className="pd-dk-dim">{chats.length ? t('duck.noFind') : t('duck.noChats')}</p>}
          <ul>
            {shown.map((c) => (
              <li key={c.id} className={(c.id === cur ? 'on ' : '') + (c.pin ? 'pin' : '')}>
                <button type="button" className="pd-dkc-hist-go" onClick={() => open(c)} disabled={busy}>
                  <span dir="auto">{c.t || t('duck.title')}</span>
                  <small>{c.pin ? <Pin size={11} aria-hidden="true" /> : null}{when(c.at, en)} · {t('duck.msgs').replace('{n}', c.m.filter((x) => x.me).length)}</small>
                </button>
                <button type="button" onClick={() => pin(c)} aria-label={t(c.pin ? 'duck.unpin' : 'duck.pin')} title={t(c.pin ? 'duck.unpin' : 'duck.pin')}>{c.pin ? <PinOff size={15} /> : <Pin size={15} />}</button>
                <button type="button" onClick={() => drop(c)} aria-label={t('duck.del')} title={t('duck.del')}><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        </div>
      )}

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
