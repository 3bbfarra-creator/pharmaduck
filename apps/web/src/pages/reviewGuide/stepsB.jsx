/* «مساعد مشروع التخرج»: steps 4–5 (البحث، الفرز وPRISMA) */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Loader2, ExternalLink, Download, Search, ChevronDown } from 'lucide-react';
import { REVIEW_TYPES, FRAMEWORKS } from '@/lib/reviewGuide/types.js';
import { buildSearch, DATABASES, DESIGN_FILTERS, pubmedCount, countVerdict, checkConcepts, pubmedLink, searchSeeds, findTerms, moreTerms, termCount, variantsOf, spellCheck, dbLink, europeCount } from '@/lib/reviewGuide/search.js';
import { prismaMath, PRISMA_FIELDS, teamTip, teamOf } from '@/lib/reviewGuide/checks.js';
import { prismaSvg, downloadSvgAsPng, downloadText } from '@/lib/reviewGuide/prisma.js';
import { Feedback, Explain, Unsure, Field, CopyBox, Chips, Parts, Part } from './ui.jsx';

/* the two databases suggested next to PubMed: Cochrane for the reviews of interventions and effects, Google Scholar
   (grey literature) for the mapping reviews, Europe PMC for both */
const DB_PICK = { sr: ['europepmc', 'cochrane'], ma: ['europepmc', 'cochrane'], ur: ['cochrane', 'europepmc'], rr: ['cochrane', 'europepmc'] };
const dbPick = (type) => DB_PICK[type] || ['europepmc', 'scholar'];

const fwOf = (st) => { const T = REVIEW_TYPES[st.type || 'sr']; return T.fw.includes(st.fw) ? st.fw : T.fw[0]; };

/* the concepts follow the question: rebuilt when the framework changes, seeded with what was typed */
export function conceptsFor(st) {
  const fwId = fwOf(st);
  const fw = FRAMEWORKS[fwId];
  const v = (st.q && st.q[fwId]) || {};
  const s = st.search || {};
  if (s.fw === fwId && Array.isArray(s.concepts)) return s.concepts;
  return fw.parts.map((p) => ({ k: p.k, label: p.l.split(' (')[0], on: p.search && !!String(v[p.k] || '').trim(), terms: String(v[p.k] || '').trim() && !/[؀-ۿ]/.test(v[p.k]) ? searchSeeds(v[p.k]) : [], mesh: [] }));
}

/* ---------------- 4. البحث ----------------
   Made simple: the terms of each concept are found by themselves (findTerms checks every word against PubMed) and the
   student only reviews them; the search, its count and the PubMed button come next; filters and other databases are
   folded away. */
export function StepSearch({ st, set }) {
  const type = st.type || 'sr';
  const fwId = fwOf(st);
  const fw = FRAMEWORKS[fwId];
  const qv = (st.q && st.q[fwId]) || {};
  const concepts = conceptsFor(st);
  const s = st.search || {};
  const crit = st.crit || {};
  const filters = s.filters || { from: crit.from || '', to: crit.to || '', english: (crit.inc || []).some((x) => /english/i.test(x)), humans: true, design: type === 'ur' ? 'sr' : '' };
  const latest = useRef(null);
  latest.current = { s, concepts, filters };
  const save = (p) => { const L = latest.current; set({ search: { ...L.s, fw: fwId, concepts: L.concepts, filters: L.filters, db: L.s.db || 'pubmed', ...p } }); };
  const setConcept = (k, p) => { const L = latest.current; save({ concepts: L.concepts.map((c) => (c.k === k ? { ...c, ...p } : c)) }); };
  const active = concepts.filter((c) => c.on);
  const pmQuery = buildSearch('pubmed', active, filters);
  const [busy, setBusy] = useState({});
  const [count, setCount] = useState({ busy: false });
  const [more, setMore] = useState({});
  const [typed, setTyped] = useState({});
  const [epmc, setEpmc] = useState({});

  // «اقترح كلمات أكثر»: phrases read from the titles of related papers
  const askMore = async (c) => {
    setMore((m) => ({ ...m, [c.k]: { busy: true } }));
    try {
      const list = await moreTerms(qv[c.k] || (c.terms || [])[0] || '', (c.terms || []).concat(c.mesh || []));
      setMore((m) => ({ ...m, [c.k]: { list, none: !list.length } }));
    } catch (e) { setMore((m) => ({ ...m, [c.k]: { err: true } })); }
  };
  // a word the student adds is checked at once: how many papers use it, and what to do if none do
  const checkTyped = async (c, term) => {
    setTyped((t) => ({ ...t, [term]: { busy: true } }));
    try {
      const r = await termCount(term);
      const L = latest.current.concepts.find((x) => x.k === c.k) || c;
      const a = L.auto || {};
      setConcept(c.k, { auto: { ...a, counts: { ...(a.counts || {}), [term]: r.n } } });
      let fix = [];
      if (!r.n || r.lost) {
        const sp = await spellCheck(term.replace(/\*$/, '')).catch(() => '');
        fix = [sp, ...variantsOf(term)].filter(Boolean).slice(0, 2);
      }
      setTyped((t) => ({ ...t, [term]: { n: r.n, zero: !r.n || r.lost, fix } }));
    } catch (e) { setTyped((t) => { const n = { ...t }; delete n[term]; return n; }); }
  };

  // find the terms of every concept that has not been looked up yet (or whose words changed in the question step)
  const lookup = async (c, force) => {
    const text = qv[c.k] || (c.terms || [])[0] || '';
    if (!text.trim()) return;
    const keyNow = text.trim().toLowerCase();
    if (!force && c.auto && c.auto.key === keyNow) return;
    setBusy((b) => ({ ...b, [c.k]: { step: 'mesh' } }));
    try {
      const r = await findTerms(text, (step, i, n) => setBusy((b) => ({ ...b, [c.k]: { step, i, n } })));
      if (r) {
        const mine = (c.terms || []).filter((t) => c.auto && c.auto.mine && c.auto.mine.includes(t));
        setConcept(c.k, { terms: [...new Set(r.terms.concat(mine))], mesh: r.mesh, auto: { key: keyNow, counts: r.counts, dropped: r.dropped, mine, ok: true } });
      }
    } catch (e) {
      setConcept(c.k, { auto: { key: keyNow, offline: true, mine: (c.auto && c.auto.mine) || [] } });
    } finally {
      setBusy((b) => { const n = { ...b }; delete n[c.k]; return n; });
    }
  };
  useEffect(() => {
    let stop = false;
    (async () => {
      for (const c of latest.current.concepts) {
        if (stop) return;
        if (c.on) await lookup(c, false);
      }
    })();
    return () => { stop = true; };
  }, [fwId, JSON.stringify(fw.parts.map((p) => qv[p.k]))]); // eslint-disable-line react-hooks/exhaustive-deps

  const runCount = async () => {
    if (!pmQuery) return;
    setCount({ busy: true });
    try {
      const r = await pubmedCount(pmQuery);
      setCount({ busy: false, n: r.count, v: countVerdict(r.count, type), miss: r.errors });
      const dbs = ((st.prisma && st.prisma.dbs) || []).filter((d) => d.name !== 'pubmed');
      set({ prisma: { ...(st.prisma || {}), dbs: [{ name: 'pubmed', n: r.count }].concat(dbs) }, searchDate: st.searchDate || new Date().toISOString().slice(0, 10) });
    } catch (e) { setCount({ busy: false, err: true }); }
  };
  const looking = Object.keys(busy).length > 0;
  useEffect(() => {
    setCount({ busy: false });
    if (!pmQuery || looking || (typeof navigator !== 'undefined' && navigator.onLine === false)) return undefined;
    const t = setTimeout(() => { runCount(); }, 900);
    return () => clearTimeout(t);
  }, [pmQuery, looking]); // eslint-disable-line react-hooks/exhaustive-deps

  const fb = useMemo(() => checkConcepts(active, type).filter((x) => !/كلمة وحدة بس/.test(x.t) || !Object.keys(busy).length), [JSON.stringify(active), type, looking]); // eslint-disable-line react-hooks/exhaustive-deps
  const dbs = (st.prisma && st.prisma.dbs) || [];
  const setDbN = (name, n) => {
    const rest = dbs.filter((d) => d.name !== name);
    set({ prisma: { ...(st.prisma || {}), dbs: n === '' ? rest : rest.concat({ name, n: Number(n) }).sort((a, b) => Object.keys(DATABASES).indexOf(a.name) - Object.keys(DATABASES).indexOf(b.name)) } });
  };

  const live = (
    <div className="rg-live" aria-live="polite">
      <b dir="ltr">{looking || count.busy ? '…' : count.v ? count.n.toLocaleString('en') : '—'}</b>
      <span>{looking ? 'لحظة، بجيب المصطلحات…' : count.busy ? 'بعدّ نتائج بحثك…' : count.v ? `نتيجة على PubMed بالكلمات الحالية. ${count.v.lv === 'ok' ? 'رقم مناسب.' : ''}` : 'عدد نتائج بحثك بيطلع هون.'}</span>
    </div>
  );
  const guide = (
    <Unsure label="كيف أكتب المرادفات صح؟">
      <ul>
        <li><b>العبارة بين علامتين</b> لما الكلمات لازم تيجي مع بعض: <span dir="ltr">"heart failure"</span>.</li>
        <li><b>النجمة *</b> بآخر الكلمة بتجيب كل نهاياتها: <span dir="ltr">pharmacist*</span> = pharmacist, pharmacists. خلّي ٤ أحرف على الأقل قبلها.</li>
        <li><b>الاختصار والكامل</b> الاثنين: <span dir="ltr">PPI*</span> و<span dir="ltr">proton pump inhibitor*</span>.</li>
        <li><b>الإملاء البريطاني والأمريكي:</b> <span dir="ltr">paediatric / pediatric</span>.</li>
        <li><b>الاسم العلمي والتجاري والصنف:</b> <span dir="ltr">metformin, glucophage, biguanides</span>.</li>
        <li><b>عبارة قصيرة أحسن من طويلة:</b> <span dir="ltr">"medication adherence"</span> مش <span dir="ltr">"adherence of patients to their medications"</span>.</li>
        <li>كل كلمة بتضيفها الأداة بتفحصها فوراً: الرقم جنبها = بكم بحث بتطلع. إذا صفر، بتقترحلك بديل.</li>
      </ul>
    </Unsure>
  );
  return (
    <Parts>
      {concepts.filter((c) => c.on || String(qv[c.k] || '').trim()).map((c) => {
        const b = busy[c.k];
        const a = c.auto || {};
        const label = fw.parts.find((p) => p.k === c.k);
        return (
          <Part key={c.k} q={`كلمات البحث: ${label ? label.l.split(' (')[0] : c.label}`} lead={qv[c.k] ? <>بسؤالك: <b dir="ltr">{qv[c.k]}</b>. هاي الكلمات اللي بيستعملوها الباحثين لنفس الفكرة — شيل اللي ما بيناسب.</> : null}>
          <div className={`rg-concept${c.on ? '' : ' off'}`}>
            <div className="rg-concept-h">
              <label><input type="checkbox" checked={!!c.on} onChange={(e) => setConcept(c.k, { on: e.target.checked })} /> <b>{label ? label.l.split(' (')[0] : c.label}</b></label>
              {qv[c.k] && <span className="rg-dim" dir="ltr">{qv[c.k]}</span>}
            </div>
            {c.on && (
              <>
                {b && <div className="rg-status"><Loader2 size={15} className="rg-spin" aria-hidden="true" /> {b.step === 'mesh' ? 'بسأل PubMed عن المصطلح الرسمي (MeSH)…' : `بتأكد إنه الكلمات مستعملة بالأبحاث… ${b.i}/${b.n}`}</div>}
                {!b && a.ok && <div className="rg-status ok">جبتلك {(c.terms || []).length} مصطلحات مستعملة فعلاً بالأبحاث{(c.mesh || []).length ? ' + مصطلح MeSH' : ''}. الرقم جنب كل كلمة: بكم بحث بتطلع.</div>}
                {!b && a.offline && <div className="rg-status">بدون نت: هاي كلمات أساسية بس. لما يرجع النت اضغط «جيب المصطلحات».</div>}
                {!b && a.dropped && a.dropped.length > 0 && <div className="rg-status warn">شلت «{a.dropped.join('، ')}» لأنه ما بتنكتب هيك بالأبحاث (صفر نتائج).</div>}
                <Chips items={c.terms || []} counts={a.counts} onChange={(x) => {
                  const added = x.filter((t) => !(c.terms || []).includes(t));
                  setConcept(c.k, { terms: x, auto: { ...a, mine: [...new Set(((a.mine) || []).concat(added))] } });
                  added.forEach((t) => checkTyped(c, t));
                }} placeholder="زيد كلمة واضغط Enter" />
                {(c.terms || []).filter((t) => typed[t] && typed[t].zero).map((t) => (
                  <div key={t} className="rg-status warn">
                    «{t}» ما طلعت بولا بحث بالعنوان أو الملخص.
                    {typed[t].fix.map((f) => <button key={f} type="button" className="rg-mini" onClick={() => { setConcept(c.k, { terms: [...new Set((c.terms || []).filter((x) => x !== t).concat(f))] }); checkTyped(c, f); }}>جرّب «{f}»</button>)}
                    <button type="button" className="rg-mini" onClick={() => setConcept(c.k, { terms: (c.terms || []).filter((x) => x !== t) })}>شيلها</button>
                  </div>
                ))}
                {(c.mesh || []).length > 0 && <Chips tone="mesh" items={c.mesh} onChange={(x) => setConcept(c.k, { mesh: x })} placeholder="" />}
                {more[c.k] && more[c.k].list && more[c.k].list.length > 0 && (
                  <div className="rg-sug">
                    <div className="rg-dim">تعبيرات لقيتها بعناوين أبحاث عن نفس الموضوع — اضغط اللي بيناسب:</div>
                    {more[c.k].list.filter((t) => !(c.terms || []).includes(t)).map((t) => (
                      <button key={t} type="button" className="rg-sug-c" dir="ltr" onClick={() => { setConcept(c.k, { terms: [...new Set((c.terms || []).concat(t))] }); checkTyped(c, t); }}>+ {t}</button>
                    ))}
                  </div>
                )}
                {more[c.k] && more[c.k].none && <div className="rg-dim">ما لقيت تعبيرات إضافية واضحة — المصطلحات الموجودة غالباً كافية.</div>}
                {more[c.k] && more[c.k].err && <div className="rg-dim">ما قدرت أوصل لـ PubMed هلأ.</div>}
                <div className="rg-btns">
                  <button type="button" className="rg-mini" onClick={() => askMore(c)} disabled={!!b || (more[c.k] && more[c.k].busy)}>{more[c.k] && more[c.k].busy ? <Loader2 size={14} className="rg-spin" aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />} اقترح كلمات أكثر</button>
                  <button type="button" className="rg-mini" onClick={() => lookup(c, true)} disabled={!!b}>جيب المصطلحات من جديد</button>
                </div>
              </>
            )}
            {!c.on && <div className="rg-dim">مش داخل بالبحث — {c.k === 'O' || c.k === 'C' ? 'عادةً النتيجة والمقارنة بتنفحص وقت الفرز، عشان ما نخسر دراسات.' : 'فعّله إذا بدك.'}</div>}
          </div>
          {live}
          {guide}
          </Part>
        );
      })}
      <Part q="بحثك جاهز" lead="هاي جملة بحثك على PubMed. افتحها، وإذا العدد مش منطقي ارجع عدّل الكلمات.">
        <Feedback items={fb} />
      <div className="rg-result">
        <div className="rg-result-h"><Search size={18} aria-hidden="true" /> بحثك على PubMed</div>
        {looking && <div className="rg-dim">لحظة، لسا بجيب المصطلحات…</div>}
        {!looking && count.busy && <div className="rg-dim"><Loader2 size={14} className="rg-spin" aria-hidden="true" /> بعدّ النتائج…</div>}
        {!looking && count.v && <div className="rg-big"><b dir="ltr">{count.n.toLocaleString('en')}</b> نتيجة</div>}
        {count.v && <Feedback items={[count.v].concat((count.miss || []).map((ph) => ({ lv: 'bad', t: `PubMed ما لقى «${ph}» — شيلها أو اكتبها بشكل أقصر.` })))} />}
        {count.err && <Feedback items={[{ lv: 'tip', t: 'ما قدرت أوصل لـ PubMed هلأ. افتح البحث بنفسك وسجّل الرقم تحت.' }]} />}
        <div className="rg-btns">
          <a className={`rg-go${pmQuery ? '' : ' dis'}`} href={pmQuery ? pubmedLink(pmQuery) : undefined} target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden="true" /> افتح البحث بـ PubMed</a>
        </div>
        <Unsure label="شوف جملة البحث وانسخها"><CopyBox text={pmQuery} /></Unsure>
      </div>

      <div className="rg-h3">الفلاتر</div>
        <div className="rg-row2">
          <Field id="rg-sf" label="من سنة" type="number" value={filters.from} onChange={(x) => save({ filters: { ...filters, from: x } })} />
          <Field id="rg-st" label="لسنة" type="number" value={filters.to} onChange={(x) => save({ filters: { ...filters, to: x } })} />
        </div>
        <div className="rg-checks">
          <label><input type="checkbox" checked={!!filters.english} onChange={(e) => save({ filters: { ...filters, english: e.target.checked } })} /> إنجليزي بس</label>
          <label><input type="checkbox" checked={!!filters.humans} onChange={(e) => save({ filters: { ...filters, humans: e.target.checked } })} /> بشر بس</label>
          <label>نوع الدراسات:
            <select value={filters.design || ''} onChange={(e) => save({ filters: { ...filters, design: e.target.value } })}>
              <option value="">كل الأنواع</option>
              {Object.entries(DESIGN_FILTERS).map(([k, d]) => <option key={k} value={k}>{d.ar}</option>)}
            </select>
          </label>
        </div>

      </Part>
      <Part q="وين كمان بتبحث؟" lead="مع PubMed، هدول الاثنين الأنسب لنوع مراجعتك. كلهم مجانيين.">
        {(() => {
          const picks = dbPick(st.type || 'sr');
          const rest = Object.keys(DATABASES).filter((k) => k !== 'pubmed' && !picks.includes(k));
          const card = (k) => {
          const d = DATABASES[k];
          const q = buildSearch(k, active, filters);
          return (
            <div key={k} className="rg-db">
              <div className="rg-db-h"><b>{d.name}</b><small>{d.what}</small></div>
              <CopyBox text={q}>
                {q && <a className="rg-mini" href={dbLink(k, q)} target="_blank" rel="noreferrer"><ExternalLink size={14} aria-hidden="true" /> افتح</a>}
                {k === 'europepmc' && q && <button type="button" className="rg-mini" onClick={async () => { setEpmc({ busy: true }); try { setEpmc({ n: await europeCount(q) }); } catch (e) { setEpmc({ err: true }); } }}>{epmc.busy ? 'بعدّ…' : epmc.n != null ? `${epmc.n.toLocaleString('en')} نتيجة` : 'كم نتيجة؟'}</button>}
              </CopyBox>
              {k === 'cochrane' && <div className="rg-dim">بالـ Cochrane Library افتح Advanced search ← Search manager والصق الجملة.</div>}
              {k === 'scholar' && <div className="rg-dim">Google Scholar ما بيفهم النجمة وما بيقبل جمل طويلة، فالأداة بتاخد أهم ٤ كلمات. افحص أول ١٠٠–٢٠٠ نتيجة بس.</div>}
              {k === 'ctgov' && <div className="rg-dim">للتجارب المسجلة (منشورة أو لأ) — بتقلّل انحياز النشر.</div>}
            </div>
          );
          };
          return (
            <>
              {picks.map(card)}
              <Fold title="قواعد بيانات ثانية" sub={rest.map((k) => DATABASES[k].name).join(' · ')}>{rest.map(card)}</Fold>
            </>
          );
        })()}

      </Part>
      <Part q="سجّل الأرقام" lead="كم نتيجة طلعت من كل قاعدة، وبأي يوم بحثت — بتطلع برسمة PRISMA وبالـ Methods.">
      <div className="rg-dbn">
        {Object.entries(DATABASES).map(([k, d]) => {
          const cur = dbs.find((x) => x.name === k);
          return <label key={k}><span>{d.name}</span><input dir="ltr" type="number" min="0" value={cur ? cur.n : ''} placeholder="—" onChange={(e) => setDbN(k, e.target.value)} /></label>;
        })}
      </div>
      <Field id="rg-sd" label="تاريخ البحث" type="date" value={st.searchDate} onChange={(x) => set({ searchDate: x })} />
      <Unsure label="كيف أنقل النتائج لـ Rayyan؟">
        <ul>
          <li><b>PubMed:</b> Send to ← Citation manager ← Create file.</li>
          <li><b>Europe PMC:</b> Export ← RIS (لحد ١٠٠٠ نتيجة بالمرة).</li>
          <li><b>Cochrane Library:</b> اختار الكل ← Export selected citation(s) ← RIS.</li>
          <li>ارفع الملفات على Rayyan (مجاني)، وهو بيلقط المكرر.</li>
        </ul>
      </Unsure>
      </Part>
    </Parts>
  );
}

/* a folded section: title + one-line summary, opens on tap */
export function Fold({ title, sub, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`rg-fold${open ? ' on' : ''}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><b>{title}</b>{sub && <small dir="auto">{sub}</small>}<ChevronDown size={16} aria-hidden="true" /></button>
      {open && <div className="rg-fold-b">{children}</div>}
    </div>
  );
}

/* ---------------- 6. الفرز وPRISMA ---------------- */
export function StepScreen({ st, set }) {
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  const p = st.prisma || {};
  const setP = (x) => set({ prisma: { ...p, ...x } });
  const m = prismaMath(p);
  const reasons = p.reasons && p.reasons.length ? p.reasons : [{ why: '', n: '' }];
  const svg = prismaSvg({ ...p, ...m, dbs: m.dbs.map((d) => ({ label: DATABASES[d.name] ? DATABASES[d.name].name : d.name, n: d.n })), reports: p.reports }, { variant: T.flow === 'scr' ? 'scr' : '' });
  const [busy, setBusy] = useState(false);
  const png = async () => { setBusy(true); try { await downloadSvgAsPng(svg, 'PRISMA-flow-diagram.png'); } finally { setBusy(false); } };
  return (
    <Parts>
      <Part q="قبل الفرز" lead="الفرز على مرحلتين: العنوان والملخص أول، وبعدين النص الكامل. كل رقم هون بيطلع برسمة PRISMA لحاله.">
        {T.flow === null && <Feedback items={[{ lv: 'tip', t: 'المراجعة السردية ما بتحتاج PRISMA. إذا مشرفك طالب رسمة توضح كيف اخترت المصادر، عبّي الأرقام وبتطلع.' }]} />}
        <div className="rg-calc">من البحث: {m.dbs.length ? m.dbs.map((d) => `${DATABASES[d.name] ? DATABASES[d.name].name : d.name} (${d.n})`).join(' + ') : 'لسا ما سجّلت أرقام بخطوة البحث'} = <b>{m.identified}</b></div>
        {T.flow !== null && <Rayyan two={T.reviewers > 1} />}
        <div className="rg-nums">{PRISMA_FIELDS.slice(0, 3).map((f) => <NumIn key={f.k} f={f} p={p} setP={setP} />)}</div>
        <Feedback items={[teamTip(teamOf(st), type, 'screen')].filter(Boolean)} />
      </Part>
      <Part q="فرز العنوان والملخص" lead="اقرأ كل عنوان وملخص واسأل: الفئة صح؟ الفكرة صح؟ نوع الدراسة مقبول؟ إذا وحدة «لأ» ← استبعاد.">
        <div className="rg-calc">بدك تفرز عنوانه وملخصه: <b>{m.screened}</b></div>
        <div className="rg-nums">{PRISMA_FIELDS.slice(3, 5).map((f) => <NumIn key={f.k} f={f} p={p} setP={setP} />)}</div>
        <div className="rg-calc">ضل للنص الكامل: <b>{m.assessed}</b></div>
        <Unsure label="كيف أفرز صح؟">
          <ul>
            <li>إذا مش متأكد خلّيها للنص الكامل — الاستبعاد بالغلط أسوأ من القراءة الزيادة.</li>
            {T.reviewers > 1 && <li>كل واحد من الفريق بيفرز لحاله (Rayyan بيخفي قرارات التاني)، وبعدين بتقارنوا وبتحلّوا الخلاف بالنقاش أو المشرف.</li>}
            <li>بالنص الكامل سجّل سبب كل استبعاد — PRISMA بيطلبهم.</li>
          </ul>
        </Unsure>
      </Part>
      <Part q="ليش استبعدت بعد النص الكامل؟" lead="سبب لكل دراسة استبعدتها، مع العدد.">
        {reasons.map((r, i) => (
          <div key={i} className="rg-reason">
            <input dir="ltr" list="rg-reasons" value={r.why || ''} placeholder="e.g. Wrong population" onChange={(e) => setP({ reasons: reasons.map((x, j) => (j === i ? { ...x, why: e.target.value } : x)) })} />
            <input dir="ltr" type="number" min="0" value={r.n || ''} placeholder="n" onChange={(e) => setP({ reasons: reasons.map((x, j) => (j === i ? { ...x, n: e.target.value } : x)) })} />
          </div>
        ))}
        <datalist id="rg-reasons">{['Wrong population', 'Wrong intervention', 'Wrong comparator', 'Wrong outcome', 'Wrong study design', 'Not in English', 'Full text not available', 'Duplicate publication', 'Conference abstract only', 'Review article'].map((x) => <option key={x} value={x} />)}</datalist>
        <button type="button" className="rg-mini" onClick={() => setP({ reasons: reasons.concat({ why: '', n: '' }) })}>+ سبب</button>
        <Unsure label="لقيت دراسات من مصادر ثانية؟">
          <div className="rg-nums">{PRISMA_FIELDS.slice(5).map((f) => <NumIn key={f.k} f={f} p={p} setP={setP} />)}</div>
        </Unsure>
        <div className="rg-calc big">الدراسات المشمولة: <b>{m.included}</b></div>
        <label className="rg-checks"><span><input type="checkbox" checked={!!p.done} onChange={(e) => setP({ done: e.target.checked })} /> خلصت الفرز</span></label>
        <Feedback items={m.checks} />
      </Part>
      <Part q="رسمة PRISMA" lead="جاهزة من أرقامك. نزّلها وحطها بالـ Results (Figure 1).">
        <div className="rg-svg" dir="ltr" dangerouslySetInnerHTML={{ __html: svg }} />
        <div className="rg-btns">
          <button type="button" className="rg-go" onClick={png} disabled={busy}><Download size={16} aria-hidden="true" /> نزّل صورة PNG</button>
          <button type="button" className="rg-ghost" onClick={() => downloadText(svg, 'PRISMA-flow-diagram.svg', 'image/svg+xml')}>SVG (للتعديل)</button>
        </div>
      </Part>
    </Parts>
  );
}

/* 2026-12-05 (owner): the screening itself happens on Rayyan (free; dedupes, blind double screening); the tool keeps
   the numbers and draws PRISMA. Each line says which Rayyan number goes in which box here. */
function Rayyan({ two }) {
  return (
    <div className="rg-ray">
      <div className="rg-ray-t">
        <b>افرز على Rayyan</b>
        <span>موقع مجاني بيلقط المكرر{two ? '، وكل واحد بيفرز لحاله' : ''}. افرز هناك، وارجع حط الأرقام هون.</span>
      </div>
      <a className="rg-mini" href="https://www.rayyan.ai/" target="_blank" rel="noreferrer"><ExternalLink size={14} aria-hidden="true" /> افتح Rayyan</a>
      <Unsure label="كيف أشتغل على Rayyan؟">
        <ol>
          <li>اعمل حساب مجاني ← <span dir="ltr">New Review</span>.</li>
          <li>ارفع ملفات البحث كلها مع بعض. كيف تنزّلها؟ بخطوة البحث ← «سجّل الأرقام».</li>
          <li>اضغط <span dir="ltr">Detect duplicates</span> وراجع اللي طلع. عددهم ← «المكرر اللي انحذف» تحت.</li>
          {two && <li>زيد زملاءك من <span dir="ltr">Collaborators</span>، وخلّي <span dir="ltr">Blind</span> شغّال لحد ما تخلصوا.</li>}
          <li>كل سجل: <span dir="ltr">Include</span> أو <span dir="ltr">Exclude</span> أو <span dir="ltr">Maybe</span>.</li>
          <li>بالآخر، عدد <span dir="ltr">Excluded</span> ← «استبعدتهم من العنوان والملخص» بالسؤال الجاي.</li>
        </ol>
      </Unsure>
    </div>
  );
}

function NumIn({ f, p, setP }) {
  return (
    <label className="rg-num"><span>{f.ar}</span><input dir="ltr" type="number" min="0" value={p[f.k] ?? ''} placeholder="0" onChange={(e) => setP({ [f.k]: e.target.value })} /></label>
  );
}
