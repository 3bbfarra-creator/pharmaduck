/* «مساعد مشروع التخرج»: steps 5–6 (البحث، الفرز وPRISMA) */
import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Loader2, ExternalLink, Download, Search } from 'lucide-react';
import { REVIEW_TYPES, FRAMEWORKS } from '@/lib/reviewGuide/types.js';
import { buildSearch, DATABASES, DESIGN_FILTERS, pubmedCount, meshFor, variantsOf, countVerdict, checkConcepts, pubmedLink, scholarLink, searchSeeds, splitPhrase, splitConcepts } from '@/lib/reviewGuide/search.js';
import { prismaMath, PRISMA_FIELDS, teamTip } from '@/lib/reviewGuide/checks.js';
import { prismaSvg, downloadSvgAsPng, downloadText } from '@/lib/reviewGuide/prisma.js';
import { Feedback, Explain, Unsure, Field, CopyBox, Chips } from './ui.jsx';

const fwOf = (st) => { const T = REVIEW_TYPES[st.type || 'sr']; return T.fw.includes(st.fw) ? st.fw : T.fw[0]; };

/* the concepts follow the question: rebuilt when the framework changes, seeded with what was typed */
export function conceptsFor(st) {
  const fwId = fwOf(st);
  const fw = FRAMEWORKS[fwId];
  const v = (st.q && st.q[fwId]) || {};
  const s = st.search || {};
  if (s.fw === fwId && Array.isArray(s.concepts)) return s.concepts;
  return fw.parts.map((p) => ({ k: p.k, label: p.l.split(' (')[0], on: p.search, terms: String(v[p.k] || '').trim() && !/[؀-ۿ]/.test(v[p.k]) ? searchSeeds(v[p.k]) : [], mesh: [] }));
}

/* ---------------- 5. البحث ---------------- */
export function StepSearch({ st, set }) {
  const type = st.type || 'sr';
  const fwId = fwOf(st);
  const concepts = conceptsFor(st);
  const s = st.search || {};
  const crit = st.crit || {};
  const filters = s.filters || { from: crit.from || '', to: crit.to || '', english: (crit.inc || []).some((x) => /english/i.test(x)), humans: true, design: type === 'ur' ? 'sr' : '' };
  const save = (p) => set({ search: { ...s, fw: fwId, concepts, filters, db: s.db || 'pubmed', ...p } });
  const setConcept = (i, p) => save({ concepts: concepts.map((c, j) => (j === i ? { ...c, ...p } : c)) });
  const db = s.db || 'pubmed';
  const active = concepts.filter((c) => c.on);
  const query = buildSearch(db, active, filters);
  const pmQuery = buildSearch('pubmed', active, filters);
  const [sug, setSug] = useState({});
  const [count, setCount] = useState({ busy: false });
  const replaceTerm = (k, term, into) => save({ concepts: concepts.map((c) => (c.k === k ? { ...c, terms: [...new Set((c.terms || []).filter((x) => x !== term).concat(into))] } : c)) });
  const splitInTwo = (k, term, a, b) => {
    const at = concepts.findIndex((c) => c.k === k);
    const next = concepts.map((c) => (c.k === k ? { ...c, terms: [...new Set((c.terms || []).filter((x) => x !== term).concat(a))] } : c));
    next.splice(at + 1, 0, { k: k + '2', label: 'المفهوم الثاني', on: true, terms: b, mesh: [] });
    save({ concepts: next });
  };
  const fb = useMemo(() => checkConcepts(active, type).map((x) => {
    if (!x.split) return x;
    const two = splitConcepts(x.split.term);
    if (two) return { ...x, fix: { label: 'قسّمها لمفهومين', apply: () => splitInTwo(x.split.concept, x.split.term, two[0], two[1]) } };
    if (x.split.into.length) return { ...x, fix: { label: `استبدل بـ ${x.split.into.join(' / ')}`, apply: () => replaceTerm(x.split.concept, x.split.term, x.split.into) } };
    return x;
  }), [JSON.stringify(active), type]); // eslint-disable-line react-hooks/exhaustive-deps

  const suggest = async (i) => {
    const c = concepts[i];
    const base = (c.terms || [])[0];
    if (!base) { setSug({ ...sug, [i]: { msg: 'اكتب كلمة وحدة على الأقل وبعدين اضغط.' } }); return; }
    const offline = [...new Set((c.terms || []).flatMap(variantsOf))].filter((x) => !(c.terms || []).includes(x));
    setSug((o) => ({ ...o, [i]: { busy: true, terms: offline, mesh: [] } }));
    try {
      const m = await meshFor(base);
      const mesh = m.map((x) => x.heading).filter((h) => !(c.mesh || []).includes(h));
      const entry = [...new Set(m.flatMap((x) => x.entry))].filter((x) => !(c.terms || []).some((t) => t.toLowerCase() === x.toLowerCase()));
      setSug((o) => ({ ...o, [i]: { busy: false, terms: [...new Set(offline.concat(entry))].slice(0, 16), mesh, note: m[0] && m[0].note, msg: m.length ? '' : 'PubMed ما لقى مصطلح MeSH لهاي الكلمة — جرّب كلمة أبسط أو الاسم العلمي.' } }));
    } catch (e) {
      setSug((o) => ({ ...o, [i]: { busy: false, terms: offline, mesh: [], msg: 'بدون نت: هاي اقتراحات من قواعد الكلمات بس. لما يرجع النت بتطلع مرادفات MeSH.' } }));
    }
  };
  const runCount = async () => {
    if (!pmQuery) return;
    setCount({ busy: true });
    try {
      const r = await pubmedCount(pmQuery);
      const v = countVerdict(r.count, type);
      setCount({ busy: false, n: r.count, v, tr: r.translation, miss: r.errors });
      const dbs = ((st.prisma && st.prisma.dbs) || []).filter((d) => d.name !== 'pubmed');
      set({ prisma: { ...(st.prisma || {}), dbs: [{ name: 'pubmed', n: r.count }].concat(dbs) }, searchDate: st.searchDate || new Date().toISOString().slice(0, 10) });
    } catch (e) {
      setCount({ busy: false, err: true });
    }
  };
  // a new search is counted by itself a moment after the last change, so a zero shows up before anyone opens PubMed
  useEffect(() => {
    setCount({ busy: false });
    if (!pmQuery || (typeof navigator !== 'undefined' && navigator.onLine === false)) return undefined;
    const t = setTimeout(() => { runCount(); }, 1400);
    return () => clearTimeout(t);
  }, [pmQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  const dbs = (st.prisma && st.prisma.dbs) || [];
  const setDbN = (name, n) => {
    const rest = dbs.filter((d) => d.name !== name);
    set({ prisma: { ...(st.prisma || {}), dbs: n === '' ? rest : rest.concat({ name, n: Number(n) }).sort((a, b) => Object.keys(DATABASES).indexOf(a.name) - Object.keys(DATABASES).indexOf(b.name)) } });
  };

  return (
    <>
      <Explain>البحث بيتبنى من مفاهيم سؤالك. لكل مفهوم بنحط كل الكلمات اللي ممكن الباحثين يستعملوها (مرادفات) وبنربطهم بـ OR، وبعدين بنربط المفاهيم ببعض بـ AND.</Explain>
      <Unsure label="ليش ما كل الخانات بالبحث؟">عادةً ما بنحط المقارنة ولا النتيجة بالبحث، لأنه دراسات كثير ما بتذكرهم بالعنوان أو الملخص، فبنخسرها. الفرز بالمعايير هو اللي بيضمن إنهم موجودين. إذا البحث رجّع آلاف النتائج، وقتها زيد النتيجة.</Unsure>
      {concepts.map((c, i) => {
        const g = sug[i];
        return (
          <div key={c.k} className={`rg-concept${c.on ? '' : ' off'}`}>
            <div className="rg-concept-h">
              <label><input type="checkbox" checked={!!c.on} onChange={(e) => setConcept(i, { on: e.target.checked })} /> <b>{c.k} · {c.label}</b></label>
              {c.on && <button type="button" className="rg-mini" onClick={() => suggest(i)} disabled={g && g.busy}>{g && g.busy ? <Loader2 size={14} className="rg-spin" aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />} اقترح مرادفات</button>}
            </div>
            {c.on && (
              <>
                <Chips items={c.terms || []} onChange={(x) => setConcept(i, { terms: x })} placeholder="اكتب كلمة واضغط Enter" />
                {(c.mesh || []).length > 0 && <Chips tone="mesh" items={c.mesh} onChange={(x) => setConcept(i, { mesh: x })} placeholder="" />}
                {g && (g.terms && g.terms.length > 0 || g.mesh && g.mesh.length > 0 || g.msg) && (
                  <div className="rg-sug">
                    {g.mesh && g.mesh.map((m) => <button key={m} type="button" className="rg-sug-c mesh" dir="ltr" onClick={() => setConcept(i, { mesh: [...new Set((c.mesh || []).concat(m))] })}>+ {m} [MeSH]</button>)}
                    {g.terms && g.terms.map((t) => <button key={t} type="button" className="rg-sug-c" dir="ltr" onClick={() => setConcept(i, { terms: [...new Set((c.terms || []).concat(t))] })}>+ {t}</button>)}
                    {g.msg && <div className="rg-dim">{g.msg}</div>}
                    {g.note && <div className="rg-dim" dir="ltr">MeSH: {g.note}…</div>}
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}
      <Feedback items={fb} />

      <div className="rg-h3">الفلاتر</div>
      <div className="rg-row2">
        <Field id="rg-sf" label="من سنة" type="number" value={filters.from} onChange={(x) => save({ filters: { ...filters, from: x } })} />
        <Field id="rg-st" label="لسنة" type="number" value={filters.to} onChange={(x) => save({ filters: { ...filters, to: x } })} />
      </div>
      <div className="rg-checks">
        <label><input type="checkbox" checked={!!filters.english} onChange={(e) => save({ filters: { ...filters, english: e.target.checked } })} /> إنجليزي بس</label>
        <label><input type="checkbox" checked={!!filters.humans} onChange={(e) => save({ filters: { ...filters, humans: e.target.checked } })} /> بشر بس (PubMed)</label>
        <label>نوع الدراسات:
          <select value={filters.design || ''} onChange={(e) => save({ filters: { ...filters, design: e.target.value } })}>
            <option value="">كل الأنواع</option>
            {Object.entries(DESIGN_FILTERS).map(([k, d]) => <option key={k} value={k}>{d.ar}</option>)}
          </select>
        </label>
      </div>

      <div className="rg-h3">جملة البحث</div>
      <div className="rg-tabs" role="tablist">
        {Object.entries(DATABASES).map(([k, d]) => (
          <button key={k} type="button" role="tab" aria-selected={db === k} className={db === k ? 'on' : ''} onClick={() => save({ db: k })}>{d.name}</button>
        ))}
      </div>
      <CopyBox text={query}>
        {db === 'pubmed' && query && <a className="rg-mini" href={pubmedLink(query)} target="_blank" rel="noreferrer"><ExternalLink size={14} aria-hidden="true" /> افتح بـ PubMed</a>}
        {db === 'scholar' && query && <a className="rg-mini" href={scholarLink(query)} target="_blank" rel="noreferrer"><ExternalLink size={14} aria-hidden="true" /> افتح بـ Scholar</a>}
      </CopyBox>
      {db === 'scholar' && <Feedback items={[{ lv: 'tip', t: 'Google Scholar ما بيقبل جمل طويلة، فالأداة بتاخد أهم ٤ كلمات من كل مفهوم. استعمله كمصدر إضافي (أول ١٠٠–٢٠٠ نتيجة) مش أساسي.' }]} />}
      {(db === 'scopus' || db === 'wos') && <Feedback items={[{ lv: 'tip', t: `${DATABASES[db].name} بيحتاج اشتراك الجامعة — افتحه من شبكة الجامعة أو من حساب المكتبة.` }]} />}

      <div className="rg-btns">
        <button type="button" className="rg-go" onClick={runCount} disabled={!pmQuery || count.busy}>{count.busy ? <Loader2 size={16} className="rg-spin" aria-hidden="true" /> : <Search size={16} aria-hidden="true" />} كم نتيجة بـ PubMed؟</button>
      </div>
      {count.v && <Feedback items={[count.v].concat((count.miss || []).map((ph) => {
        const owner = active.find((c) => (c.terms || []).some((x) => x.replace(/["*]/g, '').toLowerCase() === ph.toLowerCase()));
        const term = owner && owner.terms.find((x) => x.replace(/["*]/g, '').toLowerCase() === ph.toLowerCase());
        const two = term && splitConcepts(term);
        const into = term ? splitPhrase(term) : [];
        return {
          lv: 'bad', t: `PubMed ما لقى «${ph}» كعبارة كاملة، فتجاهلها — وهاد سبب النتائج القليلة أو الصفر. العبارات الطويلة نادراً بتنكتب حرفياً بالملخص.`,
          fix: !term ? undefined : two ? { label: 'قسّمها لمفهومين', apply: () => splitInTwo(owner.k, term, two[0], two[1]) }
            : into.length ? { label: `استبدل بـ ${into.join(' / ')}`, apply: () => replaceTerm(owner.k, term, into) } : undefined
        };
      }))} />}
      {count.tr && <Unsure label="كيف فهم PubMed بحثك؟"><pre dir="ltr" className="rg-pre">{count.tr}</pre>إذا شفت [MeSH Terms] يعني PubMed ربط كلماتك بالمصطلح الرسمي لحاله — هاد منيح.</Unsure>}
      {count.err && <Feedback items={[{ lv: 'tip', t: 'ما قدرت أوصل لـ PubMed هلأ. انسخ الجملة وافتحها بنفسك، وسجّل الرقم تحت.' }]} />}

      <div className="rg-h3">سجّل كم نتيجة طلعت من كل قاعدة</div>
      <div className="rg-dbn">
        {Object.entries(DATABASES).map(([k, d]) => {
          const cur = dbs.find((x) => x.name === k);
          return (
            <label key={k}><span>{d.name}</span><input dir="ltr" type="number" min="0" value={cur ? cur.n : ''} placeholder="—" onChange={(e) => setDbN(k, e.target.value)} /></label>
          );
        })}
      </div>
      <Field id="rg-sd" label="تاريخ البحث" type="date" value={st.searchDate} onChange={(x) => set({ searchDate: x })} hint="لازم ينكتب بالـ methods" />
      <Unsure label="كيف أصدّر النتائج لـ Rayyan أو Zotero؟">
        <ul>
          <li><b>PubMed:</b> Send to ← Citation manager ← Create file (.nbib).</li>
          <li><b>Scopus:</b> اختار الكل ← Export ← RIS.</li>
          <li><b>Cochrane:</b> Export selected citations ← RIS.</li>
          <li>ارفع الملفات كلها على Rayyan (مجاني)، وهو بيلقط المكرر.</li>
        </ul>
      </Unsure>
    </>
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
    <>
      <Explain>الفرز على مرحلتين: أول شي بتقرأ العنوان والملخص وبتشيل اللي واضح إنه مش إلك. بعدين بتقرأ النص الكامل للباقي وبتقرر بالمعايير. كل رقم بتسجّله هون بيطلع برسمة PRISMA لحاله.</Explain>
      {T.flow === null && <Feedback items={[{ lv: 'tip', t: 'المراجعة السردية ما بتحتاج PRISMA. إذا مشرفك طالب رسمة توضح كيف اخترت المصادر، عبّي الأرقام وبتطلع.' }]} />}
      <Unsure label="كيف أفرز صح؟">
        <ul>
          <li>اقرأ كل عنوان وملخص واسأل: الفئة صح؟ التدخّل صح؟ نوع الدراسة مقبول؟ إذا وحدة «لأ» ← استبعاد.</li>
          <li>إذا مش متأكد خلّيها للنص الكامل — الاستبعاد بالغلط أسوأ من القراءة الزيادة.</li>
          {T.reviewers > 1 && <li>كل واحد من الفريق بيفرز لحاله (Rayyan بيخفي قرارات التاني)، وبعدين بتقارنوا وبتحلّوا الخلاف بالنقاش أو المشرف.</li>}
          <li>بالنص الكامل سجّل سبب كل استبعاد — PRISMA بيطلبهم.</li>
        </ul>
      </Unsure>

      <Feedback items={[teamTip(st.team, type, 'screen')].filter(Boolean)} />
      <div className="rg-h3">قبل الفرز</div>
      <div className="rg-dim">من البحث: {m.dbs.length ? m.dbs.map((d) => `${DATABASES[d.name] ? DATABASES[d.name].name : d.name} (${d.n})`).join(' + ') : 'لسا ما سجّلت أرقام بخطوة البحث'} = <b>{m.identified}</b></div>
      <div className="rg-nums">
        {PRISMA_FIELDS.slice(0, 3).map((f) => <NumIn key={f.k} f={f} p={p} setP={setP} />)}
      </div>
      <div className="rg-h3">الفرز</div>
      <div className="rg-calc">فرزت عنوانه وملخصه: <b>{m.screened}</b></div>
      <div className="rg-nums">{PRISMA_FIELDS.slice(3, 5).map((f) => <NumIn key={f.k} f={f} p={p} setP={setP} />)}</div>
      <div className="rg-calc">قريت نصه الكامل: <b>{m.assessed}</b></div>
      <div className="rg-h3">أسباب الاستبعاد بعد النص الكامل</div>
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

      <div className="rg-h3">رسمة PRISMA</div>
      <div className="rg-svg" dir="ltr" dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="rg-btns">
        <button type="button" className="rg-go" onClick={png} disabled={busy}><Download size={16} aria-hidden="true" /> نزّل صورة PNG</button>
        <button type="button" className="rg-ghost" onClick={() => downloadText(svg, 'PRISMA-flow-diagram.svg', 'image/svg+xml')}>SVG (للتعديل)</button>
      </div>
    </>
  );
}

function NumIn({ f, p, setP }) {
  return (
    <label className="rg-num"><span>{f.ar}</span><input dir="ltr" type="number" min="0" value={p[f.k] ?? ''} placeholder="0" onChange={(e) => setP({ [f.k]: e.target.value })} /></label>
  );
}
