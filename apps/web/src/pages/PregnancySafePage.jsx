import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/hooks/useLanguage';
import { ThemeToggle } from './HomePage.jsx';
import { PREG_GROUPS, PREG_CAUTION, PREG_AVOID, PREG_SRC } from '@/data/pregnancySafe';

/* «أدوية آمنة للحامل» (2026-11-28): the drugs obstetrics sources list as generally safe in pregnancy, by complaint, then the
   prescription ones, the ones safe only with a condition, and what to avoid. A tab switches every card between the scientific
   name and its trade names from the drug guide (src/data/drugs.json, loaded with the page; brands filtered by form where it
   matters, e.g. only vaginal miconazole). Every card shows its sources. Data and rules: src/data/pregnancySafe.js. */

let dataPromise = null;
const loadGuide = () => {
  if (!dataPromise) dataPromise = import('@/data/drugs.json').then((m) => m.default || m).catch((e) => { dataPromise = null; throw e; });
  return dataPromise;
};
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9ء-ي]+/g, '');
const SHORT = { unc: 'UNC', umich: 'Michigan Medicine', cc: 'Cleveland Clinic', ucla: 'UCLA Health', nhsAmox: 'NHS', nhsCefa: 'NHS', nhsLevo: 'NHS', nhsGdm: 'NHS', gstt: "Guy's & St Thomas' NHS", nhsClot: 'NHS', nhsVit: 'NHS' };
const SHOW = 10;

const CSS = `
.pg-warn{display:flex;gap:10px;padding:12px 14px;border-radius:18px;font-size:13.5px;line-height:1.7;background:rgba(251,146,60,.08);border:1px solid rgba(251,146,60,.3);margin-top:14px}
html.pd-light .pg-warn{background:#FFF7ED;border-color:#fed7aa}
.pg-seg{display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);margin-top:16px}
html.pd-light .pg-seg{background:#fff;border-color:rgba(11,42,28,.1)}
.pd .pg-seg button{flex:1;height:40px;border-radius:999px;font-weight:700;font-size:14px;opacity:.75}
.pd .pg-seg button.on{opacity:1;color:#07120D;background:linear-gradient(135deg,#f9a8d4,#fde68a)}
.pg-q{margin-top:12px}
.pg-wrap{max-width:860px;margin:0 auto;padding:8px 16px 40px;display:flex;flex-direction:column;gap:18px}
.pg-grp h2{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:16px}
.pg-grp h2 small{font-size:12px;font-weight:500;opacity:.6}
.pg-grp.rx h2{color:#93c5fd}.pg-grp.cau h2{color:#fcd34d}.pg-grp.avo h2{color:#fda4af}
html.pd-light .pg-grp.rx h2{color:#1d4ed8}html.pd-light .pg-grp.cau h2{color:#a16207}html.pd-light .pg-grp.avo h2{color:#be123c}
.pg-list{display:flex;flex-direction:column;gap:8px}
.pg-card{padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09)}
html.pd-light .pg-card{background:#fff;border-color:rgba(11,42,28,.08)}
.pg-grp.avo .pg-card{border-color:rgba(251,113,133,.3)}.pg-grp.cau .pg-card{border-color:rgba(250,204,21,.3)}
.pg-top{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.pg-top b{font-size:15px;direction:ltr}.pg-top span{font-size:13px;opacity:.7}
.pg-rx{margin-inline-start:auto;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;color:#93c5fd;background:rgba(96,165,250,.14)}
html.pd-light .pg-rx{color:#1d4ed8;background:#EFF6FF}
.pg-note{margin-top:6px;font-size:13px;line-height:1.6}
.pg-src{margin-top:6px;font-size:11.5px;opacity:.6}.pg-src a{color:inherit}
.pg-tr{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.pg-tr span{direction:ltr;font-size:13px;font-weight:600;padding:5px 10px;border-radius:10px;background:rgba(249,168,212,.1);border:1px solid rgba(249,168,212,.25)}
html.pd-light .pg-tr span{background:#FDF2F8;border-color:#fbcfe8}
.pd .pg-more{font-size:12.5px;padding:5px 10px;border-radius:10px;border:1px dashed rgba(255,255,255,.25)}
.pg-none{margin-top:8px;font-size:12.5px;opacity:.6}
.pg-sources{font-size:12px;line-height:1.9;opacity:.75}.pg-sources a{color:inherit}
`;

export default function PregnancySafePage() {
  const { t, language } = useLanguage();
  const en = language === 'en';
  const [tab, setTab] = useState('gen');
  const [q, setQ] = useState('');
  const dq = useDeferredValue(q);
  const [guide, setGuide] = useState(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState({});
  useEffect(() => { loadGuide().then(setGuide).catch(() => setFailed(true)); }, []);

  // trade names per item: brands of the guide's actives, only in the listed forms when a form filter is set
  const trades = useMemo(() => {
    if (!guide) return null;
    const by = {}; guide.drugs.forEach((d) => { by[d.g] = d; });
    const out = new Map();
    [...PREG_GROUPS.flatMap((g) => g.items), ...PREG_CAUTION].forEach((it) => {
      const seen = new Set(), list = [];
      (it.guide || []).forEach((k) => (by[k] ? by[k].b : []).forEach((b) => {
        if (it.forms && !(b.f || []).some((f) => it.forms.test(f))) return;
        if (!seen.has(b.n)) { seen.add(b.n); list.push({ n: b.n, ps: /Palestine/.test(b.m || '') }); }
      }));
      out.set(it, list.sort((a, b) => a.n.localeCompare(b.n)));
    });
    return out;
  }, [guide]);

  const nq = norm(dq);
  const hit = (it) => !nq || norm(it.g).includes(nq) || norm(it.ar).includes(nq) || (trades && (trades.get(it) || []).some((b) => norm(b.n).includes(nq)));
  const src = (keys) => (
    <div className="pg-src">{t('pd.preg.src')}: {keys.map((k, i) => <React.Fragment key={k}>{i ? ' · ' : ''}<a href={PREG_SRC[k][1]} target="_blank" rel="noopener noreferrer">{SHORT[k]}</a></React.Fragment>)}</div>
  );
  const card = (it, rx) => {
    const tr = trades && trades.get(it), all = open[it.g];
    return (
      <div key={it.g} className="pg-card">
        <div className="pg-top"><b>{it.g}</b><span>{it.ar}</span>{rx && <em className="pg-rx">{t('pd.preg.rxBadge')}</em>}</div>
        {it.note && <div className="pg-note">⚠️ {it.note}</div>}
        {tab === 'trade' && (
          !trades ? <div className="pg-none">{failed ? t('pd.preg.tradeFail') : t('pd.preg.tradeLoading')}</div>
            : tr.length ? (
              <div className="pg-tr">
                {(all ? tr : tr.slice(0, SHOW)).map((b) => <span key={b.n}>{b.n}{b.ps ? ' 🇵🇸' : ''}</span>)}
                {!all && tr.length > SHOW && <button type="button" className="pg-more" onClick={() => setOpen({ ...open, [it.g]: 1 })}>+{tr.length - SHOW}</button>}
              </div>
            ) : <div className="pg-none">{t('pd.preg.noTrade')}</div>
        )}
        {src(it.src)}
      </div>
    );
  };
  const groups = PREG_GROUPS.map((g) => ({ ...g, items: g.items.filter(hit) })).filter((g) => g.items.length);
  const caution = PREG_CAUTION.filter(hit), avoid = PREG_AVOID.filter(hit);
  const total = PREG_GROUPS.reduce((n, g) => n + g.items.length, 0);
  const title = `${t('pd.preg.title1')} ${t('pd.preg.title2')}`;

  return (
    <section className="pd pd-home2 pd-preg">
      <Helmet><title>{title + ' | ' + t('home.mainTitle')}</title></Helmet>
      <style>{CSS}</style>
      <div className="pd-wrap">
        <div className="pd-home-top">
          <span className="pd-badge fd" style={{ animationDelay: '.1s' }}><i aria-hidden="true" />{String(t('pd.preg.count')).replace('{n}', total)}</span>
          <ThemeToggle />
        </div>
        <h1 className="pd-h1 home" aria-label={title}>
          {[t('pd.preg.title1'), t('pd.preg.title2')].map((w, i) => (
            <span key={i} aria-hidden="true" className={`pd-w${i === 1 ? ' hl' : ''}`} style={{ animationDelay: `${(0.15 + i * 0.09).toFixed(2)}s` }}>{w}</span>
          ))}
        </h1>
        <p className="pd-lead fd" style={{ animationDelay: '.6s' }}>{t('pd.preg.lead')}</p>
        <div className="pg-warn fd" style={{ animationDelay: '.65s' }}><span aria-hidden="true">🤰</span><span>{t('pd.preg.warn')}</span></div>
        <div className="pg-seg" role="tablist" aria-label={t('pd.preg.tabs')}>
          <button type="button" role="tab" aria-selected={tab === 'gen'} className={tab === 'gen' ? 'on' : ''} onClick={() => setTab('gen')}>{t('pd.preg.tabGen')}</button>
          <button type="button" role="tab" aria-selected={tab === 'trade'} className={tab === 'trade' ? 'on' : ''} onClick={() => setTab('trade')}>{t('pd.preg.tabTrade')}</button>
        </div>
        <div className="pd-sbox pg-q">
          <div className="pd-sbox-row">
            <input type="search" dir="auto" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('pd.preg.search')} aria-label={t('pd.preg.search')} />
          </div>
        </div>
      </div>

      <div className="pg-wrap">
        {groups.map((g) => (
          <div key={g.id} className={`pg-grp${g.rx ? ' rx' : ''}`}>
            <h2><span aria-hidden="true">{g.icon}</span>{en ? t(`pd.preg.g.${g.id}`) : g.ar}<small>{g.items.length}</small></h2>
            <div className="pg-list">{g.items.map((it) => card(it, g.rx))}</div>
          </div>
        ))}
        {caution.length > 0 && (
          <div className="pg-grp cau"><h2><span aria-hidden="true">⚠️</span>{t('pd.preg.caution')}</h2><div className="pg-list">{caution.map((it) => card(it))}</div></div>
        )}
        {avoid.length > 0 && (
          <div className="pg-grp avo"><h2><span aria-hidden="true">⛔</span>{t('pd.preg.avoid')}</h2>
            <div className="pg-list">{avoid.map((it) => (
              <div key={it.g} className="pg-card"><div className="pg-top"><b>{it.g}</b><span>{it.ar}</span></div><div className="pg-note">{it.note}</div>{src(it.src)}</div>
            ))}</div>
          </div>
        )}
        {!groups.length && !caution.length && !avoid.length && <p style={{ textAlign: 'center', opacity: 0.7 }}>{t('pd.preg.none')}</p>}
        <div className="pg-grp">
          <h2>📚 {t('pd.preg.sources')}</h2>
          <div className="pg-sources">
            {[...new Set(Object.values(PREG_SRC).map((s) => s[1]))].map((u) => {
              const s = Object.values(PREG_SRC).find((x) => x[1] === u);
              return <div key={u}><a href={u} target="_blank" rel="noopener noreferrer">{s[0]}</a></div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
