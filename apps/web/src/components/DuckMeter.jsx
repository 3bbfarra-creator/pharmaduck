import React, { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, KeyRound, UserRound, X } from 'lucide-react';
import DuckKey from '@/components/DuckKey.jsx';
import { currentAccount } from '@/lib/account';
import { dayUse, loadUse, myKey, setKey } from '@/lib/duck';
import { countQ } from '@/lib/duckTools';
import { useBackClose } from '@/lib/backClose';
import { whenLanded } from '@/lib/quackFly';

/* Quack's meter (owner, 2026-12-23, his design «عداد استهلاك كواك»): a small ring in the chat's bar says how many questions of the day
   were used. The panel opens out of it: the same ring grows and moves to its place, and closing takes it back. Where the ring is, is
   measured each time, for every screen and both directions. Only transform, clip-path and opacity move.
   Every number comes from the server (`use` in lib/duck.js, useOf() in the worker): none is written here. */
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const WIDE = 60;   // the open panel's clip leaves this much around it, for its shadow

function Ring({ pct, children }) {
  const gap = pct ? 9 : 0, rest = Math.max(0, 100 - pct - gap * 2);
  return (
    <>
      <svg viewBox="0 0 44 44" aria-hidden="true" key={pct}>
        <circle cx="22" cy="22" r="18" pathLength="100" strokeDasharray={`${rest} 100`} strokeDashoffset={-(pct + gap)} strokeOpacity={rest ? 0.24 : 0} />
        <circle cx="22" cy="22" r="18" pathLength="100" strokeDasharray={`${pct} 100`} strokeOpacity={pct ? 1 : 0} />
      </svg>
      <span>{children}</span>
    </>
  );
}
// the hour the day starts again, on the student's own clock
function hourOf(at, en) {
  const d = new Date(at), h = d.getHours(), m = d.getMinutes();
  if (en) return d.toLocaleTimeString('en-US', { hour: 'numeric', ...(m ? { minute: '2-digit' } : {}) });
  return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 4 || h > 19 ? 'بالليل' : h < 12 ? 'الصبح' : h < 17 ? 'الظهر' : 'المسا'}`;
}

export default function DuckMeter({ t, en, busy, onSignIn }) {
  const [use, setUse] = useState(dayUse);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('main');   // 'main' | 'key' | 'bad': the key's form, saying the old one stopped working
  const [tick, setTick] = useState(null);     // { id, n }: «+7»
  const opener = useRef(null);                // the button outside that opened the panel (pd:duck-key)
  const btn = useRef(null), panel = useRef(null), big = useRef(null), shut = useRef(null), base = useRef(null), move = useRef(null);
  const T = (k, o = {}) => Object.entries(o).reduce((s, [a, b]) => s.replace(`{${a}}`, b), t('duck.meter.' + k));

  // the ring's place now, for the panel's closed shape; the panel hangs from it
  const place = () => {
    const p = panel.current, b = btn.current && btn.current.getBoundingClientRect();
    if (!p || !b || !b.width) return;
    const vw = document.documentElement.clientWidth, w = Math.min(vw > 768 ? 380 : 450, vw - 20);   // a phone's layout is drawn smaller
    // from the ring itself, at the header's start beside the back button (owner, 2026-12-23), and never off the screen
    const left = Math.max(10, Math.min(vw - w - 10, en ? b.left - 6 : b.right + 6 - w)), top = Math.max(8, b.top - 6);
    const put = (k, v) => p.style.setProperty(k, v);
    p.style.transition = 'none'; big.current.style.transition = 'none';
    if (!open) { put('left', left + 'px'); put('top', top + 'px'); put('width', w + 'px'); put('max-height', `calc(100dvh - ${top + 10}px)`); }
    const r = p.getBoundingClientRect(), g = big.current, s = btn.current.querySelector('svg').getBoundingClientRect();
    put('--clip', `inset(${b.top - r.top}px ${r.right - b.right}px calc(100% - ${b.bottom - r.top}px) ${b.left - r.left}px round ${b.width / 2}px)`);
    put('--fly', `translate(${b.left + b.width / 2 - (r.left + p.clientLeft + g.offsetLeft + g.offsetWidth / 2)}px,${b.top + b.height / 2 - (r.top + p.clientTop + g.offsetTop - p.scrollTop + g.offsetHeight / 2)}px) scale(${s.width / g.offsetWidth})`);
    void p.offsetWidth;   // the closed shape is there before it starts to move
    p.style.transition = ''; g.style.transition = '';
  };
  const show = (v = 'main') => { if (!open) { panel.current.scrollTop = 0; setView(v); setTick(null); place(); setOpen(true); if (!dayUse()) loadUse(); } else swap(v); };
  const hide = () => { if (move.current) move.current.cancel(); place(); setOpen(false); };
  // from one view to the other: the panel's edge moves by its clip, not its height
  const swap = (v) => {
    const p = panel.current, a = p.offsetHeight;
    if (move.current) move.current.cancel();
    flushSync(() => setView(v));
    p.scrollTop = 0;
    const b = p.offsetHeight, m = Math.max(a, b);
    if (calm() || a === b) return;
    const at = (h) => ({ clipPath: `inset(-${WIDE}px -${WIDE}px ${m - h || -WIDE}px -${WIDE}px round 26px)` });
    p.style.minHeight = m + 'px';
    move.current = p.animate([at(a), at(b)], { duration: 380, easing: 'cubic-bezier(.2,1,.3,1)' });
    move.current.onfinish = move.current.oncancel = () => { p.style.minHeight = ''; };
  };
  const api = useRef({});
  api.current = { show, hide, place, open };
  useBackClose(open, () => api.current.hide());

  useEffect(() => {
    const on = (e) => {
      setUse(dayUse());
      const d = e.detail || {};
      if (d.bad) api.current.show('bad'); else if (d.full) api.current.show();
    };
    const link = (e) => { opener.current = e.detail; api.current.show('key'); };   // «اربط مفتاحك» on the first screen and over the box
    const again = () => { if (document.visibilityState === 'visible') loadUse(); };
    const gone = () => loadUse();   // it fails, and the ring empties
    const evs = [[window, 'pd:duck-use', on], [window, 'pd:duck-key', link], [window, 'online', again], [window, 'offline', gone], [document, 'visibilitychange', again], [window, 'focus', again], [window, 'pageshow', again]];
    evs.forEach(([x, k, f]) => x.addEventListener(k, f));
    const off = whenLanded(loadUse);
    return () => { off(); evs.forEach(([x, k, f]) => x.removeEventListener(k, f)); };
  }, []);
  // a new day while the page is open
  const at = use && use.at;
  useEffect(() => {
    if (!at) return undefined;
    const id = setTimeout(loadUse, Math.max(5000, at - Date.now() + 2000));
    return () => clearTimeout(id);
  }, [at]);

  const own = use && use.own, spent = own && (own.out || own.used >= own.max), key = own && !spent;
  const s = !use || use.free ? null : key ? own : use, left = s ? s.max - s.used : 0;
  const guest = !!s && !s.max && !!use.up;   // no share without an account
  const pct = s && !guest ? (s.max ? (s.used ? Math.max(2, Math.round((s.used / s.max) * 100)) : 0) : 100) : 0;
  const lv = !s || key || pct < 70 ? '' : pct < 90 ? ' warn' : ' out';
  const say = s ? s.used : use && use.free ? '∞' : '';

  // «+7»: what the whole piece of work took, once it is done; the number itself moves with every answer
  const src = key ? 'k' : 's', n = s ? s.used : null;
  useEffect(() => {
    if (busy) return;
    const b = base.current;
    base.current = n === null ? null : { src, n };
    if (n !== null && b && b.src === src && n > b.n && !use.still && !api.current.open) setTick({ id: Date.now(), n: n - b.n });
  }, [use, busy]);  // eslint-disable-line react-hooks/exhaustive-deps

  // open: the page behind is out of reach, Escape closes, and the focus comes back to the button that opened it, else the ring
  useEffect(() => {
    if (!open) return undefined;
    const root = document.getElementById('root'), b = btn.current;
    const esc = (e) => { if (e.key === 'Escape') api.current.hide(); };
    if (root) root.inert = true;
    shut.current.focus({ preventScroll: true });
    window.addEventListener('keydown', esc);
    const re = () => api.current.hide();   // the screen turned: its places are no longer true
    const w = window.innerWidth, size = () => { if (window.innerWidth !== w) re(); };
    window.addEventListener('resize', size);
    return () => { window.removeEventListener('keydown', esc); window.removeEventListener('resize', size); if (root) root.inert = false; const o = opener.current; opener.current = null; const f = o && o.isConnected ? o : b; if (f) f.focus({ preventScroll: true }); };
  }, [open]);

  const of = (x) => T('used', { n: x.used, m: x.max }), back = at ? T('back', { h: hourOf(at, en) }) : '';
  const head = !use ? T('none') : guest ? T('noAcct') : use.free ? T('free') : key ? T('keyOn') : own && own.out && left ? T('keyOut') : own && left ? T('keyFull') : left ? T('left', { q: countQ(left, en) }) : T('over');
  const spare = use && !use.free ? use.max - use.used : 0;
  const sub = !use ? [T('noneSub')] : guest ? [] : use.free ? [T('freeSub')]
    : key ? [T('usedKey', { n: own.used, m: own.max }), spare ? T('spare', { q: countQ(spare, en) }) : T('siteBack', { h: hourOf(at, en) })]
      : own && left ? [T('fromSite'), of(use) + ' · ' + back] : [of(use), back];
  const by = s ? s.by : {}, rest = s ? Math.max(0, s.used - by.prop - by.deck - by.exam) : 0;
  const kinds = s ? [['ask', rest], ['prop', by.prop], ['deck', by.deck], ['exam', by.exam]] : [];
  const Go = en ? ChevronRight : ChevronLeft, Back = en ? ArrowLeft : ArrowRight;
  const row = (k, Ico, a, b, on) => (
    <button type="button" className="pd-mt-row up" style={{ '--i': 7 }} onClick={on} key={k}>
      <Ico size={22} aria-hidden="true" /><span><b>{a}</b><small>{b}</small></span><Go size={18} aria-hidden="true" className="go" />
    </button>
  );
  const isKey = view !== 'main';

  return (
    <span className={'pd-mt-at' + lv}>
      <button ref={btn} type="button" className={'pd-mt-btn' + (open ? ' on' : '')} onClick={() => show()} aria-haspopup="dialog" aria-expanded={open}
        aria-label={s ? T('label', { n: s.used, m: s.max }) : use && use.free ? T('labelFree') : T('labelNone')}>
        <Ring pct={pct}>{say}</Ring>
      </button>
      {tick && <span className="pd-mt-plus" dir="ltr" key={tick.id} aria-hidden="true" onAnimationEnd={() => setTick(null)}>+{tick.n}</span>}
      {createPortal(
        <div className={'pd-mt' + (open ? ' open' : '') + lv} dir={en ? 'ltr' : 'rtl'}>
          <div className="pd-mt-dim" onClick={hide} aria-hidden="true" />
          <section ref={panel} className="pd-mt-panel" role="dialog" aria-modal="true" aria-label={T('title')}>
            <button ref={shut} type="button" className="pd-mt-x up" onClick={hide} aria-label={T('close')}><X size={19} /></button>
            <div className="pd-mt-top">
              <div ref={big} className="pd-mt-big"><Ring pct={pct}>{say}</Ring></div>
              <div className="pd-mt-say up"><b>{head}</b>{sub.map((x) => <small key={x}>{x}</small>)}</div>
            </div>
            {isKey ? (
              <div className="pd-mt-view" key="key">
                <DuckKey key={view} t={t} bad={view === 'bad'} onDone={() => swap('main')} />
                <button type="button" className="pd-mt-back" onClick={() => swap('main')}><Back size={16} aria-hidden="true" />{T('goBack')}</button>
              </div>
            ) : (
              <div className="pd-mt-view" key="main">
                {s && !guest && (
                  <>
                    <div className="pd-mt-bar up" style={{ '--i': 1 }} aria-hidden="true">{kinds.map(([k, x], i) => <i key={k} className={k} style={{ '--i': i, width: `${s.max ? (x / s.max) * 100 : 0}%` }} />)}</div>
                    <ul>{kinds.map(([k, x], i) => <li key={k} className="up" style={{ '--i': i + 2 }}><i className={k} aria-hidden="true" /><span>{T('k_' + k)}</span><b>{x}</b></li>)}</ul>
                  </>
                )}
                {!(use && use.free) && (
                  <>
                    <hr className="up" style={{ '--i': 6 }} />
                    {!currentAccount() && use && use.up && !key && row('in', UserRound, T('in'), guest ? T('inNew', { a: use.up }) : T('inSub', { a: use.up, b: use.max }), onSignIn)}
                    {myKey() ? (
                      <div className="pd-mt-row up" style={{ '--i': 7 }}><Check size={22} aria-hidden="true" /><span><b>{T('linked')}</b><small>{T(spent ? 'fromSite' : 'linkedSub')}</small></span>
                        <button type="button" onClick={() => setKey('')}>{t('duck.key.off')}</button></div>
                    ) : row('key', KeyRound, T('more'), T('moreSub'), () => swap('key'))}
                  </>
                )}
              </div>
            )}
          </section>
        </div>, document.body)}
    </span>
  );
}
