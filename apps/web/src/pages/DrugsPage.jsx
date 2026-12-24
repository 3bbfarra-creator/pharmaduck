import React, { Suspense, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { ThemeToggle } from './HomePage.jsx';

/* «دليل الأدوية» (2026-11-25, approved design C6ipzG2DhcCdDurabM2ekP): same frame as the home page (header, light, theme
   toggle, title rising word by word, the home search box), then one card per drug class with its scientific names and
   brands; the 36 names with no confirmed scientific name and the cosmetics come last. Tapping a brand (or a scientific
   name) opens a small slide: use, most serious contraindications, manufacturer, other brands of the same drug.
   The data (src/data/drugs.json, ~70 KB gzip) loads only when this page opens; sw.js keeps /drugs and its files offline.
   The open slide lives in the address (?d=g.12.3) so the phone back button closes it and a link opens it. */

// «دليل الحامل» (2026-11-28): the second tab under the guide's title (?guide=preg)
const PregnancySafePage = React.lazy(() => import('./PregnancySafePage.jsx'));

let dataPromise = null;
const loadData = () => {
  if (!dataPromise) dataPromise = import('@/data/drugs.json').then((m) => m.default || m).catch((e) => { dataPromise = null; throw e; });
  return dataPromise;
};

// lowercase latin + digits + Arabic letters only, so "Amoxicalv -Teva" matches "amoxicalvteva" and "co-diovan" matches "codiovan"
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9ء-ي]+/g, '');
const TRIES = ['Augmentin', 'Acamol', 'Brufen', 'Zinnat'];
const SHOW = 6; // brands shown per scientific name before «+N كمان»
const COS = 'cos';

const Icon = ({ d, size = 22 }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const PILL = <><path d="M10.5 20.5a5 5 0 0 1-7-7l7-7a5 5 0 0 1 7 7z" /><path d="M8.5 8.5l7 7" /></>;
const SEARCH = <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>;
const CLOSE = <path d="M6 6l12 12M18 6L6 18" />;
const WARN = <><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></>;
const FACTORY = <><path d="M2 20h20M4 20V9l6 4V9l6 4V5h4v15" /></>;

function useDrugData() {
  const [state, setState] = useState({ data: null, failed: false });
  const load = useCallback(() => {
    setState({ data: null, failed: false });
    loadData().then((data) => setState({ data, failed: false })).catch(() => setState({ data: null, failed: true }));
  }, []);
  useEffect(() => { load(); }, [load]);
  return [state, load];
}

/* one flat, searchable list built once per load:
   groups = [{ key, id, ar, en, color, items: [{ key, g, gN, use, ci, brands: [{ n, nN, f, m, k, src }] }] }] */
function buildGroups(data) {
  const byId = {};
  const groups = data.classes.filter((c) => c.id !== 'unk').map((c) => (byId[c.id] = { ...c, key: c.id, items: [] }));
  data.drugs.forEach((d, i) => {
    const grp = byId[d.c];
    if (!grp) return;
    grp.items.push({ key: `g.${i}`, g: d.g, gN: norm(d.g), use: d.u, ci: d.ci, brands: d.b.map((b, j) => ({ ...b, key: `g.${i}.${j}`, nN: norm(b.n) })) });
  });
  const unkC = data.classes.find((c) => c.id === 'unk');
  if (unkC && data.unk.length) {
    groups.push({ ...unkC, key: 'unk', items: [{ key: 'u', g: '', gN: '', none: true, brands: data.unk.map((b, j) => ({ ...b, key: `u.${j}`, nN: norm(b.n) })) }] });
  }
  groups.push({
    key: COS, id: COS, color: '#f472b6', cos: true,
    ar: 'مستحضرات التجميل والعناية', en: 'Cosmetics & personal care',
    items: data.cosmetics.map((c, i) => ({ key: `c.${i}`, g: '', gAr: c.ar, gEn: c.en, gN: norm(c.en), use: c.u, ci: [], cos: true, brands: c.b.map((b, j) => ({ ...b, key: `c.${i}.${j}`, nN: norm(b.n) })) })),
  });
  return groups.filter((g) => g.items.length);
}

// embedded: inside the offline home's «دليل الأدوية» tab, without the page title block
export default function DrugsPage({ embedded = false }) {
  const { t, language } = useLanguage();
  const en = language === 'en';
  const [params, setParams] = useSearchParams();
  // two guides under the title: the full drug guide, and the pregnancy-safe list (kept in the address so links and back work)
  const guide = params.get('guide') === 'preg' ? 'preg' : 'full';
  const setGuide = (g) => {
    const next = new URLSearchParams(params);
    if (g === 'preg') next.set('guide', 'preg'); else next.delete('guide');
    next.delete('d');
    setParams(next, { replace: true });
  };
  const [{ data, failed }, reload] = useDrugData();
  const [q, setQ] = useState(() => params.get('q') || '');
  const [cls, setCls] = useState('all');
  const [open, setOpen] = useState(() => new Set()); // scientific names showing all their brands
  const dq = useDeferredValue(q);
  const groups = useMemo(() => (data ? buildGroups(data) : []), [data]);
  const L = useCallback((k, vars) => {
    let s = String(t(`pd.drugs.${k}`));
    if (vars) Object.keys(vars).forEach((v) => { s = s.split(`{${v}}`).join(vars[v]); });
    return s;
  }, [t]);
  const formName = useCallback((f) => { const k = `pd.drugs.forms.${f}`; const x = t(k); return x === k ? f : x; }, [t]);

  // keep ?q in the address (replace, so typing does not fill the history)
  useEffect(() => {
    const cur = params.get('q') || '';
    if (cur === q.trim()) return;
    const next = new URLSearchParams(params);
    if (q.trim()) next.set('q', q.trim()); else next.delete('q');
    setParams(next, { replace: true });
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const nq = norm(dq);
  const { shown, hits } = useMemo(() => {
    let n = 0;
    const out = [];
    groups.forEach((grp) => {
      if (cls !== 'all' && cls !== grp.key) return;
      const items = [];
      grp.items.forEach((it) => {
        if (!nq) { items.push({ it, match: null }); return; }
        const gHit = it.gN.includes(nq) || (it.cos && (norm(it.gAr).includes(nq)));
        const match = new Set(it.brands.filter((b) => b.nN.includes(nq)).map((b) => b.key));
        if (!gHit && !match.size) return;
        n += it.none || it.cos ? match.size || 1 : 1;
        items.push({ it, match });
      });
      if (items.length) out.push({ grp, items });
    });
    return { shown: out, hits: n };
  }, [groups, cls, nq]);

  // the slide: ?d=g.12.3 (a brand), g.12 (a scientific name), u.4, c.2.1
  const dKey = params.get('d') || '';
  const pushed = useRef(false);
  const find = useCallback((key) => {
    if (!key) return null;
    for (const grp of groups) {
      for (const it of grp.items) {
        if (it.key === key) return { grp, it, brand: null };
        if (key.startsWith(`${it.key}.`) || it.key === 'u') {
          const b = it.brands.find((x) => x.key === key);
          if (b) return { grp, it, brand: b };
        }
      }
    }
    return null;
  }, [groups]);
  const sel = useMemo(() => find(dKey), [find, dKey]);
  const openKey = useCallback((key) => {
    const next = new URLSearchParams(params);
    next.set('d', key);
    if (dKey) setParams(next, { replace: true }); // already open: swap the contents
    else { pushed.current = true; setParams(next); }
  }, [params, setParams, dKey]);
  const closeSheet = useCallback(() => {
    if (pushed.current && (window.history.state?.idx || 0) > 0) { pushed.current = false; window.history.back(); return; }
    const next = new URLSearchParams(params);
    next.delete('d');
    setParams(next, { replace: true });
  }, [params, setParams]);

  const onEnter = (e) => {
    if (e.key !== 'Enter' || !nq || !shown.length) return;
    e.preventDefault();
    // Enter opens the best match: exact name, then names starting with the text, then the rest (brands before scientific names)
    let best = null, top = -1;
    const rate = (n) => (n === nq ? 3 : n.startsWith(nq) ? 2 : n.includes(nq) ? 1 : 0);
    shown.forEach(({ items }) => items.forEach(({ it, match }) => {
      it.brands.forEach((b) => { if (match && match.has(b.key)) { const r = rate(b.nN) + 0.2; if (r > top) { top = r; best = b.key; } } });
      if (!it.none) { const r = rate(it.gN); if (r > top) { top = r; best = it.key; } }
    }));
    if (best) openKey(best);
  };

  // suggestions that drop down under the search box while typing (best matches first)
  const sugs = useMemo(() => {
    if (!nq) return [];
    const rate = (n) => (n === nq ? 3 : n.startsWith(nq) ? 2 : 1);
    const out = [];
    shown.forEach(({ items }) => items.forEach(({ it, match }) => {
      const head = it.cos ? (en ? it.gEn : it.gAr) : it.g;
      if (match) it.brands.forEach((b) => { if (match.has(b.key)) out.push({ key: b.key, label: b.n, sub: head, r: rate(b.nN) + 0.2, brand: true }); });
      if (!it.none && it.gN.includes(nq)) out.push({ key: it.key, label: head, sub: null, r: rate(it.gN) });
    }));
    return out.sort((a, b) => b.r - a.r).slice(0, 8);
  }, [shown, nq, en]);

  const title = `${L('title1')} ${L('title2')}`;
  const counts = data ? data.counts : { g: 977, b: 2923, cos: 43 };
  const fmt = (n) => Number(n).toLocaleString('en');

  return (
    <section className={embedded ? 'pd pd-drugs dg-embed' : 'pd pd-home2 pd-drugs'}>
      {!embedded && <Helmet><title>{title + ' | ' + t('home.mainTitle')}</title></Helmet>}
      <div className="pd-wrap">
        {!embedded && (<>
        <div className="pd-home-top">
          <span className="pd-badge fd" style={{ animationDelay: '.1s' }}><i aria-hidden="true" />{fmt(counts.b)} {L('statB')}</span>
          <ThemeToggle />
        </div>
        <h1 className="pd-h1 home" aria-label={title}>
          {[L('title1'), L('title2')].map((w, i) => (
            <span key={i} aria-hidden="true" className={`pd-w${i === 1 ? ' hl' : ''}`} style={{ animationDelay: `${(0.15 + i * 0.09).toFixed(2)}s` }}>{w}</span>
          ))}
        </h1>
        <p className="pd-lead fd" style={{ animationDelay: '.6s' }}>{L('lead')}</p>
        <div className="dg-stats fd" style={{ animationDelay: '.7s' }}>
          <div><b>{fmt(counts.g)}</b><span>{L('statG')}</span></div>
          <div><b>{fmt(counts.b)}</b><span>{L('statB')}</span></div>
          <div><b>{fmt(counts.cos)}</b><span>{L('statCos')}</span></div>
        </div>
        </>)}

        <div className="dg-guides" role="tablist" aria-label={t('pd.preg.guides')}>
          <button type="button" role="tab" aria-selected={guide === 'full'} className={guide === 'full' ? 'on' : ''} onClick={() => setGuide('full')}>{t('pd.preg.tabFull')}</button>
          <button type="button" role="tab" aria-selected={guide === 'preg'} className={guide === 'preg' ? 'on preg' : 'preg'} onClick={() => setGuide('preg')}>{t('pd.preg.tabPreg')}</button>
        </div>

        {guide === 'full' && (
        <div className="dg-search" role="search">
          <label htmlFor="dg-q" className="dg-label">{L('searchLabel')}</label>
          <div className="pd-sbox">
            <div className="pd-sbox-row">
              <Icon d={SEARCH} />
              <input id="dg-q" type="search" dir="auto" autoComplete="off" spellCheck={false} value={q}
                onChange={(e) => setQ(e.target.value)} onKeyDown={onEnter} placeholder={L('placeholder')} />
              {q && <button type="button" className="pd-sbox-x" onClick={() => setQ('')} aria-label={L('clear')}><Icon d={CLOSE} size={18} /></button>}
            </div>
            {sugs.length > 0 && (
              <div className="dg-sug" role="listbox" aria-label={L('searchLabel')}>
                {sugs.map((x) => (
                  <button key={x.key} type="button" role="option" className="dg-sug-i" onClick={() => openKey(x.key)}>
                    <span dir="auto" className="dg-sug-n">{x.label}</span>
                    {x.sub ? <small dir="auto">{x.sub}</small> : null}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="pd-home-chips dg-tries fd" style={{ animationDelay: '.8s' }}>
            <span className="dg-try-l">{L('try')}</span>
            {TRIES.map((x) => <button key={x} type="button" dir="ltr" className="pd-chipbtn" onClick={() => { setQ(x); setCls('all'); }}>{x}</button>)}
          </div>
        </div>
        )}
      </div>

      {guide === 'preg' && <Suspense fallback={<div className="pd-state"><Loader2 className="animate-spin" size={40} /></div>}><PregnancySafePage embedded /></Suspense>}

      {guide === 'full' && (
      <div className="dg-wrap">
        {!data && !failed && <div className="pd-state"><Loader2 className="animate-spin" size={40} /><p>{L('loading')}</p></div>}
        {failed && (
          <div className="pd-state"><p>{L('failed')}</p><button type="button" className="pd-chipbtn" onClick={reload}>{L('retry')}</button></div>
        )}
        {data && (
          <>
            <nav className="dg-chips" aria-label={L('classes')}>
              {[{ key: 'all', ar: L('all'), en: L('all'), color: '#34d399', n: null }].concat(groups.map((g) => ({ ...g, n: g.items.length }))).map((c) => (
                <button key={c.key} type="button" aria-pressed={cls === c.key} className={`dg-chip${cls === c.key ? ' on' : ''}`} style={{ '--c': c.color }}
                  onClick={(e) => { setCls(c.key); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }}>
                  {en ? c.en : c.ar}{c.n != null && <span>{c.n}</span>}
                </button>
              ))}
            </nav>

            {nq && hits > 0 && <p className="dg-found" role="status">{hits === 1 ? L('found1', { q: dq.trim() }) : L('found', { n: fmt(hits), q: dq.trim() })}</p>}
            {nq && hits === 0 && (
              <div className="dg-empty" role="status">
                <Icon d={<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5M8.5 11h5" /></>} size={40} />
                <b>{L('emptyTitle')}</b>
                <p>{L('emptyText')}</p>
              </div>
            )}

            {shown.map(({ grp, items }) => {
              const total = items.reduce((s, x) => s + x.it.brands.length, 0);
              const kind = grp.cos ? L('groups') : grp.key === 'unk' ? L('names') : L('gens');
              const nItems = grp.key === 'unk' ? total : items.length;
              return (
                <section key={grp.key} className="dg-class" aria-label={en ? grp.en : grp.ar} style={{ '--c': grp.color }}>
                  <div className="dg-class-head">
                    <span className="dg-class-ic"><Icon d={PILL} /></span>
                    <div className="dg-class-tx">
                      <h2>{en ? grp.en : grp.ar}</h2>
                      {!en && <span dir="ltr">{grp.en}</span>}
                    </div>
                    <span className="dg-count">{grp.key === 'unk' ? `${fmt(nItems)} ${kind}` : `${fmt(nItems)} ${kind} · ${fmt(total)} ${L('brands')}`}</span>
                  </div>
                  <div className="dg-grid">
                    {items.map(({ it, match }) => {
                      const all = open.has(it.key) || it.none;
                      const list = match && match.size ? [...it.brands.filter((b) => match.has(b.key)), ...it.brands.filter((b) => !match.has(b.key))] : it.brands;
                      const vis = all ? list : list.slice(0, Math.max(SHOW, match ? match.size : 0));
                      const more = list.length - vis.length;
                      const head = it.cos ? (en ? it.gEn : it.gAr) : it.g;
                      return (
                        <article key={it.key} className={`dg-gen${it.none ? ' wide' : ''}`}>
                          {!it.none && (
                            <div className="dg-gen-head">
                              <h3><button type="button" dir="auto" onClick={() => openKey(it.key)}>{head}</button></h3>
                              <span>{fmt(it.brands.length)} {L('brands')}</span>
                            </div>
                          )}
                          <div className="dg-brands">
                            {vis.map((b) => (
                              <button key={b.key} type="button" className={`dg-brand${match && match.has(b.key) ? ' hit' : ''}`} onClick={() => openKey(b.key)}>
                                <span dir="ltr">{b.n}</span>
                                {b.f && <small>{b.f.slice(0, 3).map(formName).join(' · ')}{b.f.length > 3 ? ' …' : ''}</small>}
                              </button>
                            ))}
                            {!it.none && (more > 0 || (open.has(it.key) && list.length > SHOW)) && (
                              <button type="button" className="dg-more" aria-expanded={all}
                                onClick={() => setOpen((s) => { const n = new Set(s); if (n.has(it.key)) n.delete(it.key); else n.add(it.key); return n; })}>
                                {more > 0 ? L('more', { n: fmt(more) }) : L('less')}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </>
        )}
        <p className="dg-note">{L('disclaimer')}</p>
      </div>
      )}

      {sel && data && <DrugSheet sel={sel} data={data} en={en} L={L} formName={formName} onPick={openKey} onClose={closeSheet} />}
    </section>
  );
}

function DrugSheet({ sel, data, en, L, formName, onPick, onClose }) {
  const { grp, it, brand } = sel;
  const closeRef = useRef(null);
  const boxRef = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    lastFocus.current = document.activeElement;
    document.body.classList.add('pd-sheet-lock');
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key !== 'Tab' || !boxRef.current) return; // keep Tab inside the slide
      const f = boxRef.current.querySelectorAll('button, a[href]');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('pd-sheet-lock');
      window.removeEventListener('keydown', onKey);
      const el = lastFocus.current;
      if (el && el.focus && document.contains(el)) el.focus({ preventScroll: true });
    };
  }, [onClose]);
  useEffect(() => { if (closeRef.current) closeRef.current.focus({ preventScroll: true }); if (boxRef.current) boxRef.current.scrollTop = 0; }, [sel]);

  const name = brand ? brand.n : (it.cos ? (en ? it.gEn : it.gAr) : it.g);
  const ci = it.cos ? [[L('sheet.cosCi'), L('sheet.cosCi')]] : (it.ci || []).map((c) => data.ci[c]).filter(Boolean);
  const others = it.brands.filter((b) => !brand || b.key !== brand.key);
  const clsName = en ? grp.en : grp.ar;

  // rendered on <body> so it sits above the header, the phone bottom bar and the footer
  return createPortal(
    <div className="pd dg-sheet-root" dir={en ? 'ltr' : 'rtl'} role="dialog" aria-modal="true" aria-labelledby="dg-sheet-title">
      <div className="dg-sheet-dim" onClick={onClose} />
      <div className="dg-sheet" ref={boxRef} style={{ '--c': grp.color }}>
        <div className="dg-sheet-grip" aria-hidden="true" />
        <div className="dg-sheet-head">
          <span className="dg-class-ic"><Icon d={PILL} /></span>
          <div className="dg-sheet-tt">
            <h2 id="dg-sheet-title" dir="auto">{name}</h2>
            <span>{clsName}</span>
          </div>
          <button type="button" ref={closeRef} className="dg-x" onClick={onClose} aria-label={L('sheet.close')}><Icon d={CLOSE} size={18} /></button>
        </div>

        {brand && !it.none && (
          <div className="dg-forms">
            {brand.f ? brand.f.map((f) => <span key={f}>{formName(f)}</span>) : <em>{L('sheet.noForms')}</em>}
          </div>
        )}

        {it.none ? (
          <div className="dg-sec"><b>{L('sheet.noSci')}</b><p>{L('sheet.noSciText')}</p></div>
        ) : (
          <>
            <dl className="dg-facts">
              {!it.cos && brand && <div><dt>{L('sheet.sci')}</dt><dd dir="ltr">{it.g}</dd></div>}
              {it.cos && brand && <div><dt>{L('sheet.group')}</dt><dd>{en ? it.gEn : it.gAr}</dd></div>}
              <div><dt>{L('sheet.use')}</dt><dd>{en ? it.use[1] : it.use[0]}</dd></div>
            </dl>
            <div className="dg-sec dg-ci">
              <b><Icon d={WARN} size={18} />{L('sheet.ci')}</b>
              <ul>{ci.map((c) => <li key={c[1]}>{en ? c[1] : c[0]}</li>)}</ul>
              {(it.ci || []).includes('qt') && window.pdEcgOn?.() && <Link className="dg-ecg" to="/ecg?case=longqt&from=%2Fdrugs">{L('sheet.ecg')}</Link>}
            </div>
          </>
        )}

        {brand && (
          <div className="dg-sec dg-mfr">
            <b><Icon d={FACTORY} size={18} />{L('sheet.mfr')}</b>
            <p dir={brand.m ? 'auto' : undefined} className={brand.m ? '' : 'dim'}>{brand.m || L('sheet.mfrUnknown')}</p>
          </div>
        )}
        {brand && brand.k === 1 && <p className="dg-flag">{L('sheet.noteGuess')}</p>}
        {brand && brand.k === 2 && brand.src && <p className="dg-flag">{L('sheet.noteSrc', { src: brand.src })}</p>}

        {!it.none && others.length > 0 && (
          <div className="dg-sec">
            <b>{L('sheet.others')}</b>
            <div className="dg-brands">
              {others.map((b) => (
                <button key={b.key} type="button" className="dg-brand" onClick={() => onPick(b.key)}><span dir="ltr">{b.n}</span></button>
              ))}
            </div>
          </div>
        )}
        <p className="dg-note">{L('disclaimer')}</p>
      </div>
    </div>,
    document.body,
  );
}
