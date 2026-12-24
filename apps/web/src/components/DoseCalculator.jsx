import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Copy, Check, Scale, Search, ChevronDown } from 'lucide-react';
import { DOSE_DRUGS, CATS } from '@/data/doseDrugs.js';
import { play, whenSeen } from '@/lib/anim';

/* «حساب الجرعات» (2026-11-27): the home page's third tab. Arabic only, follows the site theme (dark / html.pd-light).
   Built from the student's embed (pharmaduck-age-dose-embed-v2.html): same idea (age → APLS weight → mL), with the
   doses re-checked, indication choices (lv), mL always worked out from the strength, and more drugs (src/data/doseDrugs.js). */

// kept outside the component so switching home tabs and coming back keeps what was typed
let saved = { age: '4', unit: 'y', w: '', q: '', id: 'p120', lv: {}, cat: 'all', all: false };

const AGES = [['6', 'm', '6 شهور'], ['1', 'y', 'سنة'], ['2', 'y', 'سنتين'], ['4', 'y', '4 سنين'], ['6', 'y', '6 سنين'], ['8', 'y', '8 سنين'], ['10', 'y', '10 سنين']];
const EVERY = { 1: 'مرة يومياً', 2: 'كل 12 ساعة (مرتين يومياً)', 3: 'كل 8 ساعات (3 مرات يومياً)', 4: 'كل 6 ساعات (4 مرات يومياً)' };
const f1 = (x) => String(Math.round(x * 10) / 10);
const f2 = (x) => String(Math.round(x * 100) / 100); // doses: 1.25 mg stays 1.25
const num = (s) => { const n = parseFloat(String(s).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace('٫', '.')); return Number.isFinite(n) ? n : NaN; };
const monthsTxt = (m) => (m >= 12 ? (m === 12 ? 'سنة' : m === 24 ? 'سنتين' : `${m / 12} سنين`) : m === 1 ? 'شهر' : m === 2 ? 'شهرين' : `${m} شهور`);

/* APLS weight estimate (6th ed.): under 1 year (0.5 × months) + 4 · 1–5 years (2 × years) + 8 · 6–12 years (3 × years) + 7.
   Over 12 years there is no formula: weight-based doses then need the real weight. */
function estWeight(a) {
  if (a.mo < 12) return { w: 0.5 * a.mo + 4, f: `(0.5 × ${f1(a.mo)} شهر) + 4` };
  if (a.yr < 6) return { w: 2 * a.yr + 8, f: `(2 × ${f1(a.yr)}) + 8` };
  if (a.yr <= 12) return { w: 3 * a.yr + 7, f: `(3 × ${f1(a.yr)}) + 7` };
  return null;
}

function every(f, prn, once) {
  if (once) return 'جرعة وحدة';
  if (prn) return f >= 4 ? 'كل 4–6 ساعات عند اللزوم' : 'كل 6–8 ساعات عند اللزوم';
  return EVERY[f];
}

/* one drug, one age → the dose (or why there is none) */
export function computeDose(drug, lvIdx, a, wAct) {
  const lv = drug.lv ? drug.lv[Math.min(lvIdx || 0, drug.lv.length - 1)] : null;
  const d = lv ? { ...drug, ...lv } : drug;
  if (a.mo < (d.ma || 0)) return { d, stop: `مش لهذا العمر: ${lv ? `«${lv.n}» ` : ''}من عمر ${monthsTxt(d.ma)} وفوق.`, kind: 'age' };
  const real = wAct > 0;
  const e = estWeight(a);
  const w = real ? wAct : e ? e.w : null;
  const warn = [];
  if (d.wa && a.mo < d.wa) warn.push(`تحت ${monthsTxt(d.wa)}: بس بتعليمات طبيب.`);
  if (d.warnAlways) warn.push(d.warnAlways);
  const usesW = d.m !== 'fx' || d.needW || (d.id === 'sa' && a.yr < 6);
  if (w == null && usesW) return { d, stop: 'فوق 12 سنة ما في معادلة لتقدير الوزن — اكتب وزن الطفل الفعلي.', kind: 'weight' };
  if (usesW && d.wmin && w < d.wmin) return { d, stop: `هذا الدواء لوزن ${d.wmin} كغ وفوق، ووزن الطفل ${f1(w)} كغ.`, kind: 'weight' };
  if (usesW && d.wmax && w >= d.wmax) warn.push(`هذا المستحضر لوزن أقل من ${d.wmax} كغ — الطفل ${f1(w)} كغ، استعمل جرعة الكبار حسب النشرة.`);
  if (usesW && !real) warn.push(d.m === 'fx' ? 'الجرعة هون بتعتمد على الوزن — اكتب الوزن الفعلي لتتأكد.' : null);

  let f = d.f, perDose, raw, cap, hard = Infinity, why = [], rule = '', prn = d.prn, once = d.once;
  if (d.m === 'fx') {
    const r = d.fx(a, w);
    if (r.stop) return { d, stop: r.stop, kind: 'weight', warn: warn.filter(Boolean) };
    perDose = r.mg; rule = r.rule; f = r.f || f; if (r.prn) prn = 1;
  } else {
    raw = d.m === 'kd' ? w * d.v * f : w * d.v;
    cap = raw;
    hard = Math.min(d.mk ? d.mk * w : Infinity, d.mx || Infinity, d.ms ? d.ms * f : Infinity);
    if (d.mk && cap > d.mk * w) { cap = d.mk * w; why.push(`${d.mk} mg/kg/day`); }
    if (d.mx && cap > d.mx) { cap = d.mx; why.push(`أقصى ${d.mx} mg باليوم`); }
    if (d.ms && cap / f > d.ms) { cap = d.ms * f; why.push(`أقصى ${d.ms} mg للجرعة`); }
    perDose = cap / f;
  }
  const exact = (perDose * d.ml) / d.mg;
  let ml;
  if (d.m === 'fx') ml = Math.round(exact * 100) / 100;
  else {
    const step = exact < 5 ? 0.1 : 0.5;
    ml = Math.round(exact / step) * step;
    if ((ml * d.mg / d.ml) * f > hard + 1e-6) ml = Math.floor(exact / step + 1e-9) * step; // rounding never goes over a maximum
    ml = Math.round(ml * 100) / 100;
  }
  const mg = (ml * d.mg) / d.ml;
  const days = d.d || 1;
  const total = ml * f * days;
  if (d.cl && w) { const clav = (mg * f) / d.cl / w; if (clav > 10) warn.push(`الكلافولانات = ${f1(clav)} mg/kg/day (فوق 10) — خطر إسهال. للجرعة العالية استعمل Augmentin ES.`); }
  return {
    d, lv, ml, mg, f, prn, once, days, total, bottles: Math.ceil(total / d.b), w, real, est: real ? null : e,
    capped: raw != null && cap < raw - 1e-9, raw, cap, perDose, why, rule, exact, warn: warn.filter(Boolean), every: every(f, prn, once),
  };
}

function Box({ k, children }) { return <div className={`pdc-box ${k}`}>{children}</div>; }

/* «السرنجة بتتعبّى للجرعة» (2026-12-24): the dose beside its number, to scale: the smallest syringe of 1, 5, 10 and 20 mL
   that holds it, a mark at every fifth. The number itself is there at once and never counts. */
function Syringe({ ml }) {
  const cap = [1, 5, 10, 20].find((c) => ml <= c), v = cap ? ml / cap : 0;
  const svg = useRef(null);
  useEffect(() => whenSeen(svg.current, () => {
    play(svg.current.querySelector('.l'), [{ transform: 'scaleX(.05)' }, { transform: `scaleX(${v})` }], 850, 150);
    play(svg.current.querySelector('.g'), [{ transform: 'translateX(4.8px)' }, { transform: `translateX(${v * 96}px)` }], 850, 150);
  }), [v, cap]);
  if (!cap) return null;
  return (
    <svg ref={svg} className="pdc-syr" viewBox="0 0 172 50" role="img" aria-label={`سرنجة ${cap} مل معبّاية لحد ${f2(ml)} مل`}>
      <rect x="20" y="10" width="100" height="30" rx="5" className="o" strokeWidth="2" />
      <rect x="22" y="12" width="96" height="26" className="l" style={{ transform: `scaleX(${v})` }} />
      <g className="g" style={{ transform: `translateX(${v * 96}px)` }}><rect x="19" y="12" width="6" height="26" className="i" /><rect x="25" y="22" width="44" height="6" className="m" /><rect x="67" y="12" width="5" height="26" rx="2" className="m" /></g>
      <path d="M20 25H4" className="o" strokeWidth="4" />
      {[1, 2, 3, 4].map((i) => <path key={i} d={`M${22 + i * 19.2} 10v7`} className="o" strokeWidth="1.5" />)}
    </svg>
  );
}
const Ltr = ({ children }) => <bdi dir="ltr" className="pdc-ltr">{children}</bdi>;

export default function DoseCalculator() {
  const [s, setS] = useState(saved);
  useEffect(() => { saved = s; }, [s]);
  const set = (patch) => setS((o) => ({ ...o, ...patch }));
  const [copied, setCopied] = useState(false);

  const ageN = num(s.age);
  const a = ageN > 0 ? { yr: s.unit === 'y' ? ageN : ageN / 12, mo: s.unit === 'm' ? ageN : ageN * 12 } : null;
  const wAct = num(s.w);
  const inRange = a && a.mo >= 1 && a.yr <= 18;
  const est = a ? estWeight(a) : null;

  const list = useMemo(() => {
    const q = s.q.trim().toLowerCase();
    return DOSE_DRUGS.filter((d) => (s.cat === 'all' || d.c === s.cat) && (!q || `${d.n} ${d.k}`.toLowerCase().includes(q)));
  }, [s.q, s.cat]);
  const drug = DOSE_DRUGS.find((d) => d.id === s.id) || DOSE_DRUGS[0];
  // the picked drug stays picked even when the filter hides it; the list then shows it at the top
  const shown = list.some((d) => d.id === drug.id) ? list : [drug, ...list];
  const lvIdx = s.lv[drug.id] || 0;
  const r = inRange ? computeDose(drug, lvIdx, a, wAct) : null;

  // every warning in one yellow box (2026-11-27): estimated weight, product warnings, and a dose that was lowered to a maximum
  const alerts = r && !r.stop ? [
    ...(r.est && (r.d.m !== 'fx' || r.d.needW) ? [<>محسوبة على <b>وزن تقديري {f1(r.w)} كغ</b> — اكتب الوزن الفعلي لجرعة أدق.</>] : []),
    ...r.warn,
    ...(r.capped ? [<>الجرعة المحسوبة (<Ltr>{f1(r.raw)} mg/day</Ltr>) أعلى من الحد ({r.why.join(' + ')}) — <b>نزّلناها تلقائياً.</b></>] : []),
  ] : [];

  // «التنبيه بيلفت النظر» (2026-12-24): a warning that was not there a moment ago drops in, and its sign beats once
  const alertIds = r && !r.stop ? [r.est && (r.d.m !== 'fx' || r.d.needW) && 'est', ...r.warn, r.capped && 'cap'].filter(Boolean).join('|') : '';
  const alertBox = useRef(null), alertWas = useRef(null);
  useEffect(() => {
    const was = alertWas.current;
    alertWas.current = alertIds;
    if (was === null || !alertIds.split('|').some((x) => x && !was.split('|').includes(x))) return;
    whenSeen(alertBox.current, () => {
      play(alertBox.current, [{ transform: 'translateY(-24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 400);
      play(alertBox.current && alertBox.current.querySelector('svg'), [{ transform: 'none' }, { transform: 'scale(1.35)' }, { transform: 'none' }], 480, 420);
    });
  }, [alertIds]);

  // phones: a small bar at the bottom shows the dose while the result card is off screen
  const resRef = useRef(null);
  const rootRef = useRef(null);
  const [resSeen, setResSeen] = useState(true);
  const [inCalc, setInCalc] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') return undefined;
    // the result counts as seen only when its top is well above the phone's bottom bar
    const a1 = new IntersectionObserver(([e]) => setResSeen(e.isIntersecting), { rootMargin: '0px 0px -220px 0px' });
    const a2 = new IntersectionObserver(([e]) => setInCalc(e.isIntersecting));
    if (resRef.current) a1.observe(resRef.current);
    if (rootRef.current) a2.observe(rootRef.current);
    return () => { a1.disconnect(); a2.disconnect(); };
  }, []);
  const showMini = inCalc && !resSeen && !!a;

  const copyText = r && !r.stop ? `${drug.n}${r.lv ? ` (${r.lv.n})` : ''}: ${f2(r.ml)} مل (${f2(r.mg)} ملغ) بالفم ${r.every}${r.once ? '' : ` لمدة ${r.days} ${r.days > 10 ? 'يوم' : 'أيام'}`}. ${r.d.t}` : '';
  const copy = async () => {
    try { await navigator.clipboard.writeText(copyText); } catch {
      const t = document.createElement('textarea'); t.value = copyText; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch { /* nothing more to try */ } t.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  };

  const groups = CATS.map((c) => ({ ...c, items: shown.filter((d) => d.c === c.key) })).filter((g) => g.items.length);

  return (
    <div className="pdc" dir="rtl" lang="ar" ref={rootRef}>
      <div className="pdc-grid">
        <div className="pdc-col">
          <section className="pdc-card" aria-label="الطفل">
            <span className="pdc-step">1</span>
            <label className="pdc-lab" htmlFor="pdc-age">عمر الطفل</label>
            <div className="pdc-row">
              <input id="pdc-age" className="pdc-in pdc-age" type="text" inputMode="decimal" autoComplete="off" value={s.age} onChange={(e) => set({ age: e.target.value })} />
              <div className="pdc-unit" role="radiogroup" aria-label="الوحدة">
                {[['y', 'سنة'], ['m', 'شهر']].map(([u, l]) => (
                  <button key={u} type="button" role="radio" aria-checked={s.unit === u} className={s.unit === u ? 'on' : ''} onClick={() => set({ unit: u })}>{l}</button>
                ))}
              </div>
            </div>
            <div className="pdc-quick">
              {AGES.map(([v, u, l]) => (
                <button key={l} type="button" className={s.age === v && s.unit === u ? 'on' : ''} onClick={() => set({ age: v, unit: u })}>{l}</button>
              ))}
            </div>

            <label className="pdc-lab" htmlFor="pdc-w"><Scale size={16} aria-hidden="true" /> وزن الطفل الفعلي <span className="pdc-tag">أدق بكتير</span></label>
            <div className={`pdc-wbox${wAct > 0 ? ' has' : ''}`}>
              <input id="pdc-w" className="pdc-in" type="text" inputMode="decimal" autoComplete="off" placeholder={est ? `فاضي = تقدير ${f1(est.w)} كغ` : 'اكتب الوزن'} value={s.w} onChange={(e) => set({ w: e.target.value })} />
              <span className="pdc-kg">كغ</span>
            </div>
            {!(wAct > 0) && inRange && (
              <p className="pdc-hint">{est ? <>بدون وزن بنحسب على وزن تقديري <b>{f1(est.w)} كغ</b> (معادلة APLS) — ممكن يختلف كتير عن الحقيقي.</> : <>فوق 12 سنة لازم الوزن الفعلي للجرعات المحسوبة بالكيلو.</>}</p>
            )}
          </section>

          <section className="pdc-card" aria-label="الدواء">
            <span className="pdc-step">2</span>
            <label className="pdc-lab" htmlFor="pdc-q">الدواء</label>
            <div className="pdc-search">
              <Search size={17} aria-hidden="true" />
              <input id="pdc-q" type="search" placeholder="ابحث: بنادول، Augmentin، زنك…" autoComplete="off" value={s.q}
                onChange={(e) => { const q = e.target.value; const lq = q.trim().toLowerCase(); const hit = DOSE_DRUGS.find((d) => (s.cat === 'all' || d.c === s.cat) && `${d.n} ${d.k}`.toLowerCase().includes(lq)); set(lq && hit ? { q, id: hit.id } : { q }); }} />
            </div>
            <div className="pdc-cats" role="tablist" aria-label="الأصناف">
              {[{ key: 'all', label: 'الكل', ic: '💊' }, ...CATS].map((c) => (
                <button key={c.key} type="button" role="tab" aria-selected={s.cat === c.key} className={s.cat === c.key ? 'on' : ''}
                  onClick={() => { const first = DOSE_DRUGS.find((d) => c.key === 'all' || d.c === c.key); set(c.key === 'all' || drug.c === c.key ? { cat: c.key } : { cat: c.key, id: first.id }); }}>
                  <span aria-hidden="true">{c.ic}</span>{c.label}
                </button>
              ))}
            </div>
            <div className="pdc-sel">
              <select aria-label="اختار الدواء" value={drug.id} onChange={(e) => set({ id: e.target.value })}>
                {groups.map((g) => (
                  <optgroup key={g.key} label={`${g.ic} ${g.label}`}>
                    {g.items.map((d) => <option key={d.id} value={d.id}>{d.n}</option>)}
                  </optgroup>
                ))}
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </div>
            {drug.lv && (
              <div className="pdc-lv" role="radiogroup" aria-label="الاستطباب">
                {drug.lv.map((l, i) => (
                  <button key={l.n} type="button" role="radio" aria-checked={lvIdx === i} className={lvIdx === i ? 'on' : ''} onClick={() => set({ lv: { ...s.lv, [drug.id]: i } })}>
                    <b><bdi dir="auto">{l.n}</bdi></b><small dir="auto">{l.s}</small>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="pdc-col">
          <section className="pdc-card pdc-res" aria-live="polite" ref={resRef}>
            {!a ? <p className="pdc-empty">اكتب عمر صحيح عشان تطلع الجرعة.</p>
              : !inRange ? <Box k="bad">⛔ الحاسبة من عمر شهر لـ 18 سنة. خارجها ارجع لمرجع مخصص.</Box>
                : r.stop ? (
                  <>
                    <small className="pdc-dn" dir="ltr">{drug.n}</small>
                    <Box k={r.kind === 'age' ? 'bad' : 'warn'}>{r.kind === 'age' ? '⛔ ' : '⚖️ '}{r.stop}</Box>
                    {r.warn && r.warn.map((x) => <Box key={x} k="warn">⚠️ {x}</Box>)}
                  </>
                ) : (
                  <>
                    <div className="pdc-top">
                      <div className="pdc-dose">
                        <small className="pdc-dn"><bdi dir="ltr">{drug.n}</bdi>{r.lv ? <span className="pdc-dn-lv"> · <bdi dir="auto">{r.lv.n}</bdi></span> : null}</small>
                        <div className="pdc-bigrow" dir="ltr"><Syringe ml={r.ml} /><div className="pdc-big"><Ltr>{f2(r.ml)} mL</Ltr></div></div>
                        <p className="pdc-line"><Ltr>{f2(r.mg)} mg</Ltr>{r.d.dn ? ` ${r.d.dn}` : ''}<i>·</i>{r.every}{r.once || r.prn ? '' : <><i>·</i>{r.days} {r.days > 10 ? 'يوم' : 'أيام'}</>}</p>
                      </div>
                      <button type="button" className="pdc-copy" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'تم النسخ' : 'نسخ'}</button>
                    </div>
                    {alerts.length > 0 && (
                      <div className="pdc-box warn pdc-alerts" ref={alertBox}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 2.5 20h19zM12 10v4m0 3v.1" /></svg>
                        <div><b>انتبه</b>
                          <ul>{alerts.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                      </div>
                    )}
                    <div className="pdc-tiles">
                      <div><span>الوزن المعتمد</span>{r.w ? `${f1(r.w)} كغ ${r.real ? '(فعلي)' : '(تقدير)'}` : 'حسب العمر'}</div>
                      <div><span>الكورس والعبوات</span>{r.once ? 'جرعة وحدة' : `${r.days} ${r.days > 10 ? 'يوم' : 'أيام'}`} · {r.bottles} {r.bottles > 1 ? 'عبوات' : 'عبوة'} <Ltr>{r.d.b} mL</Ltr></div>
                    </div>
                    <details className="pdc-how pdc-note pd-slide">
                      <summary>💡 ملاحظة الصيدلي</summary>
                      <div className="pd-fold"><div><p>{r.d.t}</p></div></div>
                    </details>
                    <details className="pdc-how pd-slide">
                      <summary>📐 كيف انحسبت الجرعة؟</summary>
                      <div className="pd-fold"><div><ol>
                        {r.w != null && <li>الوزن: <Ltr>{r.real ? `${f1(r.w)} kg` : `${r.est.f} = ${f1(r.w)} kg`}</Ltr>{r.real ? ' (فعلي)' : ''}</li>}
                        {r.d.m === 'fx' ? <li>الجرعة: {r.rule}</li> : (
                          <>
                            <li>الجرعة اليومية: <Ltr>{r.d.m === 'kd' ? `${f1(r.w)} × ${r.d.v} × ${r.f}` : `${f1(r.w)} × ${r.d.v}`} = {f1(r.raw)} mg/day</Ltr></li>
                            <li>الحدود: {r.capped ? <>نزلت لـ <Ltr>{f1(r.cap)} mg/day</Ltr> ({r.why.join(' + ')})</> : 'ضمن الحدود'}</li>
                          </>
                        )}
                        <li>الحجم: <Ltr>({f2(r.perDose)} × {r.d.ml}) ÷ {r.d.mg} = {r.exact.toFixed(2)} mL ≈ {f2(r.ml)} mL</Ltr></li>
                        {!r.once && <li>الكورس: <Ltr>{f2(r.ml)} × {r.f} × {r.days} = {f1(r.total)} mL</Ltr></li>}
                      </ol></div></div>
                    </details>
                  </>
                )}
          </section>

          <button type="button" className="pdc-allbtn" aria-expanded={s.all} onClick={() => set({ all: !s.all })}>
            📋 كل الأدوية لهذا العمر <ChevronDown size={16} className={s.all ? 'up' : ''} aria-hidden="true" />
          </button>
          {s.all && (
            <div className="pdc-all">
              {!inRange ? <p className="pdc-empty">اكتب عمر بين شهر و18 سنة.</p> : DOSE_DRUGS.map((d) => {
                const x = computeDose(d, s.lv[d.id] || 0, a, wAct);
                return (
                  <button key={d.id} type="button" className={`pdc-it${d.id === drug.id ? ' on' : ''}`} onClick={() => { set({ id: d.id, q: '', cat: 'all' }); document.querySelector('.pdc-res')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }}>
                    <b dir="ltr">{d.n}</b>
                    {x.stop ? <span className={x.kind === 'age' ? 'no' : 'wt'}>{x.kind === 'age' ? `من ${monthsTxt(x.d.ma)}` : 'بدها وزن'}</span> : <span className="ok"><Ltr>{f2(x.ml)} mL</Ltr></span>}
                    {!x.stop && <small>{x.every}{x.lv ? <> · <bdi dir="auto">{x.lv.n}</bdi></> : ''}</small>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showMini && (
        <button type="button" className="pdc-mini" onClick={() => resRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          {r && !r.stop ? <><b><Ltr>{f2(r.ml)} mL</Ltr></b><span dir="ltr">{drug.n}</span><small>{r.every}</small></> : <><b>{r && r.kind === 'age' ? '⛔' : '⚖️'}</b><span dir="ltr">{drug.n}</span><small>{r ? (r.kind === 'age' ? 'مش لهذا العمر' : 'بدها وزن') : 'اكتب العمر'}</small></>}
          <ChevronDown size={16} className="up" aria-hidden="true" />
        </button>
      )}
      <p className="pdc-disc">⚠️ أداة تعليمية لطلاب الصيدلة — ما بتغني عن وزن الطفل الحقيقي ونشرة الدواء والمرجع (BNFc / Lexicomp) وتشخيص الطبيب قبل أي صرف.</p>
    </div>
  );
}
