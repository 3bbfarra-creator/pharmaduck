import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, X, EyeOff, Eye, RotateCcw, History, Search } from 'lucide-react';
import { ICON_CHOICES, iconName, lineIcon } from '@/lib/lineIcons.js';
import { setTweak, tweakLog, undoTweak } from '@/lib/tweaks.js';

/* «تعديلات المطورين» (owner, 2026-12-13): the bar that turns «وضع التعديل» on (developers only), the sheet that edits
   one card (icon from the site's line set, name, line under it, hide), and the list of the last changes with «رجّع».
   Used by ChallengesPage and GamesPage in App.jsx. Styles: .pd-tw-* in index.css. */

const Ico = ({ e, size = 22 }) => (
  // the site's own drawings (lib/lineIcons.js), never user text
  <span className="pd-tw-ico" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: lineIcon(e) }} />
);
const ERR = { dev: 'هالحساب مش من المطورين.', icon: 'الأيقونة مش من مجموعة الموقع.', session: 'انتهى دخولك، ادخل مرة ثانية.', net: 'ما زبط، تأكد من النت وجرّب كمان مرة.' };
const errText = (e) => ERR[(e && e.code) || 'net'] || ERR.net;
const when = (t) => { try { return new Date(t).toLocaleString('ar-EG', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };

export function DevBar({ on, setOn }) {
  const [log, setLog] = useState(null);
  return (
    <>
      <div className={`pd-tw-bar${on ? ' on' : ''}`} role="region" aria-label="وضع التعديل">
        <button type="button" className="pd-tw-tog" aria-pressed={on} onClick={() => setOn(!on)}>
          <Pencil size={16} aria-hidden="true" />{on ? 'خلصت التعديل' : 'وضع التعديل'}
        </button>
        {on && <button type="button" className="pd-tw-hist" onClick={() => setLog(true)} aria-label="آخر التعديلات"><History size={17} aria-hidden="true" /></button>}
      </div>
      {on && <p className="pd-tw-help">اضغط على أي بطاقة لتغيّر أيقونتها أو اسمها أو تخفيها. التغيير بيبيّن للكل فوراً.</p>}
      {log && <TweakLog onClose={() => setLog(null)} />}
    </>
  );
}

export function TweakSheet({ target, card, orig, tw, onClose }) {
  const [icon, setIcon] = useState((tw && tw.icon) || '');
  const [title, setTitle] = useState((tw && tw.title) || '');
  const [sub, setSub] = useState((tw && tw.sub) || '');
  const [hidden, setHidden] = useState(!!(tw && tw.hidden));
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    document.body.classList.add('pd-sheet-lock');
    return () => { window.removeEventListener('keydown', k); document.body.classList.remove('pd-sheet-lock'); };
  }, [onClose]);
  const shown = icon || orig.icon;
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return k ? ICON_CHOICES.filter((e) => (iconName(e) || '').toLowerCase().includes(k) || e.includes(k)) : ICON_CHOICES;
  }, [q]);
  const run = async (patch, done) => {
    setBusy(true); setMsg('');
    try { await setTweak(target, patch); onClose(done); } catch (e) { setMsg(errText(e)); setBusy(false); }
  };
  const save = () => run({ icon: icon && icon !== orig.icon ? icon : '', title: title.trim() && title.trim() !== orig.title ? title.trim() : '', sub: sub.trim() && sub.trim() !== orig.sub ? sub.trim() : '', hidden });
  return (
    <div className="pd-tw-back" onClick={() => onClose()} role="presentation">
      <div className="pd-tw-sheet" dir="rtl" role="dialog" aria-modal="true" aria-label={`تعديل ${card.title}`} onClick={(e) => e.stopPropagation()}>
        <header>
          <span className="pd-tw-prev"><Ico e={shown} size={26} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b>{title.trim() || orig.title}</b>
            <small>{sub.trim() || orig.sub}</small>
          </div>
          <button type="button" className="pd-tw-x" onClick={() => onClose()} aria-label="إغلاق"><X size={18} /></button>
        </header>

        <label className="pd-tw-f">الاسم
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={orig.title} maxLength={40} />
        </label>
        <label className="pd-tw-f">السطر تحت الاسم
          <input value={sub} onChange={(e) => setSub(e.target.value)} placeholder={orig.sub} maxLength={120} />
        </label>

        <div className="pd-tw-f">
          <span>الأيقونة</span>
          <div className="pd-tw-search">
            <Search size={15} aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="دوّر بالإنجليزي: pill, heart, flask…" dir="auto" aria-label="دوّر على أيقونة" />
          </div>
          <div className="pd-tw-grid" role="radiogroup" aria-label="الأيقونة">
            {list.map((e) => (
              <button key={e} type="button" role="radio" aria-checked={shown === e} title={iconName(e)} className={shown === e ? 'on' : ''} onClick={() => setIcon(e)}>
                <Ico e={e} />
              </button>
            ))}
            {!list.length && <p className="pd-tw-none">ما في أيقونة بهالاسم</p>}
          </div>
        </div>

        <button type="button" className={`pd-tw-hide${hidden ? ' on' : ''}`} aria-pressed={hidden} onClick={() => setHidden(!hidden)}>
          {hidden ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
          {hidden ? 'مخفية عن الطلاب' : 'ظاهرة للطلاب'}
        </button>

        {msg && <p className="pd-tw-msg">{msg}</p>}
        <div className="pd-tw-btns">
          <button type="button" className="pd-tw-save" disabled={busy} onClick={save}>{busy ? 'لحظة…' : 'احفظ'}</button>
          {tw && <button type="button" className="pd-tw-ghost" disabled={busy} onClick={() => run({ reset: true })}><RotateCcw size={15} aria-hidden="true" /> رجّع الأصل</button>}
        </div>
      </div>
    </div>
  );
}

function TweakLog({ onClose }) {
  const [st, setSt] = useState({ loading: true });
  const [busy, setBusy] = useState(0);
  const load = () => tweakLog().then((log) => setSt({ log })).catch((e) => setSt({ error: errText(e) }));
  useEffect(() => { load(); }, []);
  const say = (w) => {
    if (w.reset) return 'رجّع البطاقة لأصلها';
    const p = [];
    if (w.icon) p.push('غيّر الأيقونة');
    if (w.title) p.push(`سمّاها «${w.title}»`);
    if (w.sub) p.push('غيّر السطر');
    p.push(w.hidden ? 'خبّاها' : (w.before && w.before.hidden ? 'أظهرها' : ''));
    return p.filter(Boolean).join('، ') || 'رجّع الاسم والأيقونة';
  };
  return (
    <div className="pd-tw-back" onClick={onClose} role="presentation">
      <div className="pd-tw-sheet" dir="rtl" role="dialog" aria-modal="true" aria-label="آخر التعديلات" onClick={(e) => e.stopPropagation()}>
        <header><b style={{ flex: 1 }}>آخر التعديلات</b><button type="button" className="pd-tw-x" onClick={onClose} aria-label="إغلاق"><X size={18} /></button></header>
        {st.loading && <p className="pd-tw-none">لحظة…</p>}
        {st.error && <p className="pd-tw-msg">{st.error}</p>}
        {st.log && !st.log.length && <p className="pd-tw-none">لسا ما في تعديلات.</p>}
        {st.log && st.log.length > 0 && (
          <ul className="pd-tw-log">
            {st.log.map((x) => (
              <li key={x.id}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>{x.by}</b> <span>{say(x.what)}</span>
                  <small><span dir="ltr">{x.target}</span> · {when(x.at)}</small>
                </div>
                <button type="button" className="pd-tw-ghost" disabled={!!busy} onClick={async () => { setBusy(x.id); try { await undoTweak(x); await load(); } catch (e) { setSt((s) => ({ ...s, error: errText(e) })); } setBusy(0); }}>
                  {busy === x.id ? '…' : 'رجّع'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
