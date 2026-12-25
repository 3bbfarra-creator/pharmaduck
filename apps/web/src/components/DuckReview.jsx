import React, { useEffect, useState } from 'react';
import { BookOpen, Check, CircleAlert, ClipboardCheck, ExternalLink, LoaderCircle, LogIn, Play, Plus, RefreshCw, TriangleAlert } from 'lucide-react';
import DuckKey from '@/components/DuckKey.jsx';
import { isRunning, partsOf, PARTS_MAX, runReview, verdictOf } from '@/lib/duckReview';

/* «راجعلي ملفي» in the chat (owner, 2026-12-25), lib/duckReview.js: the verdict first, then what to fix, the serious first, then what would make
   it better. att: the file, only while the page is open. One passage is read at once; a longer file says what it costs first. */
const says = {};   // id → [k, n, all], so a card drawn again still shows where it stands
export default function DuckReview({ d, att, t, busy, route, setBusy, set, onSignIn, onAgain, onOpen }) {
  const T = (k, o = {}) => Object.entries(o).reduce((s, [a, b]) => s.replace(`{${a}}`, b), t('duck.rev.' + k));
  const [, tick] = useState(0);
  const [err, setErr] = useState('');
  const [cost, setCost] = useState(0);
  const on = isRunning(d.id), left = att && att.io ? att.io.left : 0;
  const go = async () => {
    setErr(''); setBusy(true);
    try { await runReview(d, att, route, set, (...x) => { says[d.id] = x; tick((n) => n + 1); }); } catch (e) { setErr(e.code || 'busy'); } finally { setBusy(false); }
  };
  useEffect(() => {
    if (d.st !== 'set' || !att || on) return undefined;
    // its pictures are still being read: how long it is, is not known yet
    if (left) { const x = setTimeout(() => tick((n) => n + 1), 1000); return () => clearTimeout(x); }
    if (!cost) { const n = Math.min(PARTS_MAX, partsOf(att.pages).parts.length); setCost(n); if (n === 1 && !err) go(); }
    return undefined;
  });
  const head = <p><ClipboardCheck size={16} aria-hidden="true" /> <b>{T('h')}</b></p>;
  const name = d.name && <p className="pd-dk-dim" dir="auto">{d.name}</p>;
  if (d.st !== 'done') {
    const [k, n, all] = says[d.id] || ['part', 0, 1];
    return (
      <div className="pd-dkc-duck pd-dkc-rq pd-dkd">
        {head}{name}
        {!att ? <div className="pd-dkc-acts"><span className="pd-dk-dim">{t('duck.conv.gone')}</span><button type="button" onClick={onAgain}><Plus size={14} />{t('duck.att.add')}</button></div>
          : on || left ? <p className="pd-dkd-say" role="status"><LoaderCircle size={15} className="pd-dk-spin" aria-hidden="true" />{left ? T('w_pics', { n: left }) : k === 'part' && all < 2 ? T('w_one') : T('w_' + k, { n, all })}</p>
            : cost > 0 && (
              <>
                {cost > 1 && <p className="pd-dk-dim">{T('cost', { n: cost })}</p>}
                {err && <div className="pd-dkd-err"><span>{t('duck.err.' + (['limit', 'guest', 'ownout', 'day', 'net'].includes(err) ? err : 'busy'))}</span>
                  {err === 'guest' && <button type="button" onClick={onSignIn}><LogIn size={14} />{t('duck.signin')}</button>}
                  {(err === 'guest' || err === 'limit') && <DuckKey t={t} />}</div>}
                <div className="pd-dkc-acts"><button type="button" className="go" disabled={busy} onClick={go}>{err ? <RefreshCw size={14} /> : <Play size={14} />}{err ? t('duck.retry') : T('go')}</button></div>
              </>
            )}
      </div>
    );
  }
  const v = verdictOf(d), big = d.bad.filter((x) => x.s === 'big' && !x.un).length, rest = d.bad.filter((x) => x.s !== 'small').length - big;
  const Mark = v === 'yes' ? Check : v === 'no' ? CircleAlert : TriangleAlert, miss = (d.miss || []).filter((x) => x !== '*'), r = d.refs || {};
  let n = 0;
  const group = (k, l) => l.length > 0 && (
    <section key={k}>
      <h4>{T('g_' + k)} <small>{l.length}</small></h4>
      <ol>
        {l.map((x) => (
          <li key={++n} value={n} className={k}>
            {(x.t || x.at || x.un) && <p className="pd-rv-at">{x.t && <b dir="auto">{T('gap')} {x.t}</b>}{x.at && <span>{T(d.slide ? 'slide' : 'page', { n: x.at })}</span>}{x.un && <span className="un">{T('un')}</span>}</p>}
            {x.q && <blockquote dir="auto">{x.q}</blockquote>}
            <p dir="auto">{x.w}</p>
            {x.f && <p className="fix" dir="auto"><b>{T('fix')}</b> {x.f}</p>}
            {(x.src || []).map((s, i) => (s.r ? <button type="button" key={i} onClick={() => onOpen(s.r)}><BookOpen size={13} aria-hidden="true" />{s.h}</button> : <span key={i} className="src"><BookOpen size={13} aria-hidden="true" />{s.h}</span>))}
            {x.url && <a href={x.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={13} aria-hidden="true" />{T('open')}</a>}
          </li>
        ))}
      </ol>
    </section>
  );
  return (
    <div className="pd-dkc-duck pd-dkc-rq pd-dkd pd-rv">
      {head}{name}
      <div className={'pd-rv-v ' + v}><Mark size={22} aria-hidden="true" /><span><b>{T('v_' + v)}</b><small>{v === 'no' ? T('s_no', { n: big }) + (rest ? ' ' + T('s_rest', { n: rest }) : '') : v === 'near' ? T('s_near', { n: rest }) : T('s_' + v)}</small></span></div>
      {(d.miss || []).length > 0 && <p className="pd-dk-dim">{miss.length ? T('miss', { x: miss.join('، ') }) : T('missW')}</p>}
      {['big', 'mid', 'small'].map((s) => group(s, d.bad.filter((x) => x.s === s)))}
      {d.next.length > 0 && <section><h4>{T('next')}</h4><ul>{d.next.map((x, i) => <li key={i} dir="auto">{x}</li>)}</ul></section>}
      {d.good.length > 0 && <section><h4>{T('good')}</h4><ul>{d.good.map((x, i) => <li key={i} dir="auto">{x}</li>)}</ul></section>}
      {r.all > 0 && <p className="pd-dk-dim">{T('refs', { ok: r.ok, all: r.all })}{r.skip + r.err > 0 ? ' ' + T('refsNo', { n: r.skip + r.err }) : ''}</p>}
      <p className="pd-dk-dim">{d.unrev ? T('unrev') + ' ' : ''}{T('last')}</p>
      <div className="pd-dkc-acts"><button type="button" className="go" disabled={busy} onClick={onAgain}><RefreshCw size={14} />{T('again')}</button></div>
    </div>
  );
}
