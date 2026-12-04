/* «مساعد مشروع التخرج»: steps 1–3 (بحثك، السؤال، المعايير والبروتوكول) */
import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { REVIEW_TYPES, TYPE_ORDER, FRAMEWORKS, CHOOSER, chooseType, TITLE_TAIL, parseTitle, METHODS, methodOf } from '@/lib/reviewGuide/types.js';
import { checkQuestion, suggestCriteria, checkCriteria, makePlan, teamTip } from '@/lib/reviewGuide/checks.js';
import { spellCheck } from '@/lib/reviewGuide/search.js';
import { Feedback, Explain, Example, Unsure, Field, Seg, CopyBox, ListEditor } from './ui.jsx';
import { Fold } from './stepsB.jsx';

/* ---------------- 1. بحثك: العنوان والنوع ----------------
   Students arrive with a title (usually approved by the supervisor). The type is read from it; when they do not know the
   type, the chooser helps, and the advice is to confirm with the supervisor. */
export function StepProject({ st, set }) {
  const parsed = useMemo(() => parseTitle(st.title), [st.title]);
  const [unsure, setUnsure] = useState(false);
  const T = st.type && REVIEW_TYPES[st.type];
  const pick = (id) => set({ type: id, fw: REVIEW_TYPES[id].fw[0], typeFrom: 'pick' });
  // the type written in the title wins, unless the student picked another one by hand
  useEffect(() => {
    if (parsed && parsed.type && st.typeFrom !== 'pick' && st.type !== parsed.type) set({ type: parsed.type, fw: parsed.fw, typeFrom: 'title' });
  }, [parsed && parsed.type]); // eslint-disable-line react-hooks/exhaustive-deps
  const fb = [];
  const t = String(st.title || '').trim();
  if (!t) fb.push({ lv: 'tip', t: 'إذا المشرف وافق على عنوان، اكتبه زي ما هو. إذا لسا ما في عنوان، اكتب فكرتك بكلمات إنجليزية بسيطة، ورح نبنيه بالخطوة الجاية.' });
  else {
    if (/[؀-ۿ]/.test(t)) fb.push({ lv: 'warn', t: 'العنوان بالعربي. المشروع والبحث بقواعد البيانات بالإنجليزي، فاكتبه بالإنجليزي.' });
    if (parsed && parsed.type && st.typeFrom !== 'pick') fb.push({ lv: 'ok', t: `من عنوانك فهمت إنه نوع بحثك: ${REVIEW_TYPES[parsed.type].ar} (${REVIEW_TYPES[parsed.type].en}). إذا مش هيك، اختار النوع الصح تحت.` });
    if (parsed && !parsed.type) fb.push({ lv: 'tip', t: 'العنوان ما فيه نوع المراجعة. عادةً بينتهي بـ «: A Scoping Review» أو «: A Systematic Review». اختار النوع تحت.' });
    if (parsed && parsed.type && st.type && parsed.type !== st.type && st.typeFrom === 'pick') fb.push({ lv: 'warn', t: `عنوانك بيحكي «${REVIEW_TYPES[parsed.type].en}» بس اخترت ${REVIEW_TYPES[st.type].ar}. لازم الاثنين يتطابقوا — تأكد من مشرفك وعدّل واحد منهم.` });
    if (t.split(/\s+/).length > 25) fb.push({ lv: 'warn', t: `العنوان طويل (${t.split(/\s+/).length} كلمة). العناوين الجيدة غالباً ١٠–٢٠ كلمة.` });
  }
  if (st.deadline) { const p = makePlan(st.deadline, st.type || 'sr'); if (p) fb.push(p.check); }
  const tt = teamTip(st.team, st.type || 'sr');
  if (tt) fb.push(tt);
  return (
    <>
      <Explain>ابدأ بعنوان بحثك ونوعه. غالباً هدول المشرف بيكون وافق عليهم — والأداة بتمشي معك من هون.</Explain>
      <Field id="rg-title" label="شو عنوان بحثك؟" hint="بالإنجليزي، زي ما وافق عليه المشرف" area value={st.title}
        onChange={(v) => set({ title: v })} placeholder="e.g. Interventions to Reduce Drug–Drug Interactions among Older Adults: A Scoping Review"
        help={<>ما عندك عنوان لسا؟ اكتب فكرتك بالإنجليزي ولو بشكل بسيط (متل «antibiotic self-medication among students»)، وبخطوة السؤال رح نطلّع عنوان مرتب. وأحسن شي تتفق عليه مع المشرف قبل ما تبلش.</>} />
      <div className="rg-field">
        <span className="rg-field-l">شو نوع بحثك؟</span>
        <div className="rg-types mini">
          {TYPE_ORDER.map((id) => {
            const x = REVIEW_TYPES[id];
            return (
              <button key={id} type="button" className={`rg-type${st.type === id ? ' on' : ''}`} aria-pressed={st.type === id} onClick={() => pick(id)}>
                <b>{x.ar}</b><small dir="ltr">{x.en}</small>
              </button>
            );
          })}
        </div>
        <button type="button" className="rg-mini" aria-expanded={unsure} onClick={() => setUnsure(!unsure)}>ما بعرف شو نوعه</button>
      </div>
      {unsure && <TypeHelper st={st} set={set} pick={pick} />}
      {T && (() => {
        const MO = methodOf(st);
        return (
          <div className="rg-field">
            <span className="rg-field-l">شو المنهجية؟</span>
            {MO.list.length > 1
              ? <Seg label="المنهجية" options={MO.list.map((id) => [id, METHODS[id].name + (id === MO.list[0] ? ' (افتراضي)' : '')])} value={MO.id} onChange={(v) => set({ method: v })} />
              : <div className="rg-note">{MO.ar}</div>}
            <span className="rg-field-h">{MO.id === 'jbi' ? 'الكلية بتتبع JBI — غيّرها بس إذا المشرف طلب غيرها.' : `${MO.ar}: بتتغيّر معها أدوات تقييم الجودة وطريقة التحليل وفقرة الـ Methods.`}</span>
          </div>
        );
      })()}
      {T && (
        <Fold title={`عن ${T.ar}`} sub={`${methodOf(st).M.name} · ${T.guide}`}>
          <div className="rg-facts">
            <div><span>شو هو؟</span><b className="w">{T.what}</b></div>
            <div><span>المنهجية</span><b className="w">{methodOf(st).ar}</b></div>
            <div><span>التقرير حسب</span><b dir="ltr">{T.guide}</b></div>
            <div><span>تقييم الجودة</span><b>{{ required: methodOf(st).id === 'jbi' ? 'مطلوب (قوائم JBI)' : 'مطلوب', optional: 'اختياري', none: 'مش مطلوب' }[methodOf(st).appraisal]}</b></div>
            <div><span>المدة التقريبية</span><b>{T.months} شهور</b></div>
          </div>
        </Fold>
      )}
      <div className="rg-row2">
        <Field id="rg-deadline" label="موعد التسليم" type="date" dir="ltr" value={st.deadline} onChange={(v) => set({ deadline: v })} />
        <Field id="rg-sup" label="اسم المشرف (اختياري)" dir="auto" value={st.supervisor} onChange={(v) => set({ supervisor: v })} />
      </div>
      <div className="rg-field">
        <span className="rg-field-l">كم طالب بالمجموعة؟</span>
        <Seg label="كم طالب بالمجموعة" options={[[1, 'لحالي'], [3, '٢–٣'], [5, '٤–٦'], [7, 'أكثر']]} value={st.team || 0} onChange={(v) => set({ team: v })} />
      </div>
      <Feedback items={fb} />
    </>
  );
}

/* «ما بعرف شو نوعه»: a few questions, a suggestion, and the advice to confirm it with the supervisor */
function TypeHelper({ st, set, pick }) {
  const ans = st.chooser || {};
  const answered = CHOOSER.filter((c) => ans[c.id] != null).length;
  const res = useMemo(() => (answered >= 2 ? chooseType(ans) : null), [JSON.stringify(ans)]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="rg-helpbox">
      <Feedback items={[{ lv: 'tip', t: 'نوع المراجعة غالباً بيحدده المشرف، فأحسن شي تسأله. إذا بدك تفهم قبل ما تسأله، جاوب هالأسئلة وبقترحلك الأقرب.' }]} />
      {CHOOSER.map((c) => (
        <div key={c.id} className="rg-q">
          <div className="rg-q-h">{c.q}</div>
          <div className="rg-opts">
            {c.o.map((o, i) => (
              <button key={i} type="button" aria-pressed={ans[c.id] === i} className={ans[c.id] === i ? 'on' : ''}
                onClick={() => set({ chooser: { ...ans, [c.id]: i } })}>{o.t}</button>
            ))}
          </div>
          {c.help && <Unsure>{c.help}</Unsure>}
        </div>
      ))}
      {res && (
        <div className="rg-result">
          <div className="rg-result-h"><Sparkles size={18} aria-hidden="true" /> الأقرب: <b>{REVIEW_TYPES[res.best].ar}</b> <span dir="ltr">({REVIEW_TYPES[res.best].en})</span></div>
          <ul>{res.why.map((w, i) => <li key={i}>{w}</li>)}</ul>
          <div className="rg-dim">هاد اقتراح — اعرضه على مشرفك قبل ما تعتمده.</div>
          <div className="rg-btns">
            <button type="button" className="rg-go" onClick={() => pick(res.best)}>اعتمد {REVIEW_TYPES[res.best].ar}</button>
            <button type="button" className="rg-ghost" onClick={() => pick(res.next)}>أو {REVIEW_TYPES[res.next].ar}</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- 3. السؤال ---------------- */
export function StepQuestion({ st, set }) {
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  const fwId = T.fw.includes(st.fw) ? st.fw : T.fw[0];
  const fw = FRAMEWORKS[fwId];
  const v = (st.q && st.q[fwId]) || {};
  const setPart = (k, val) => set({ q: { ...(st.q || {}), [fwId]: { ...v, [k]: val } } });
  const [spell, setSpell] = useState({ busy: false, out: null });
  // the parts read from the title fill the empty question once; the student checks and edits them
  const parsed = useMemo(() => parseTitle(st.title), [st.title]);
  const fromTitle = parsed && parsed.fw === fwId && Object.keys(parsed.v).length ? parsed.v : null;
  const empty = fw.parts.every((p) => !String(v[p.k] || '').trim());
  useEffect(() => {
    if (fromTitle && empty) set({ q: { ...(st.q || {}), [fwId]: { ...fromTitle } }, qFromTitle: fwId });
  }, [fwId, st.title]); // eslint-disable-line react-hooks/exhaustive-deps
  const fb = useMemo(() => checkQuestion(type, fwId, v), [type, fwId, JSON.stringify(v)]); // eslint-disable-line react-hooks/exhaustive-deps
  const question = fw.q(v);
  const title = fw.title(v, TITLE_TAIL[type]);
  const runSpell = async () => {
    setSpell({ busy: true, out: null });
    const found = [];
    try {
      for (const p of fw.parts) {
        const x = String(v[p.k] || '').trim();
        if (!x || /[؀-ۿ]/.test(x)) continue;
        const f = await spellCheck(x);
        if (f) found.push({ lv: 'warn', t: `«${x}» — PubMed بيقترح: «${f}»`, fix: { label: 'صحّح', apply: () => setPart(p.k, f) } });
      }
      setSpell({ busy: false, out: found.length ? found : [{ lv: 'ok', t: 'ما في أخطاء إملائية حسب PubMed.' }] });
    } catch (e) {
      setSpell({ busy: false, out: [{ lv: 'tip', t: 'ما قدرت أوصل لـ PubMed هلأ (النت؟). جرّب بعدين.' }] });
    }
  };
  return (
    <>
      <Explain>كل مراجعة بتبلش بسؤال واضح. عشان ما يضيع، بنقسمه لقطع حسب إطار معيّن — وكل خانة إلها شرح ومثال.</Explain>
      {T.fw.length > 1 && (
        <div className="rg-field">
          <span className="rg-field-l">شو نوع سؤالك؟</span>
          <div className="rg-opts">
            {T.fw.map((id) => (
              <button key={id} type="button" aria-pressed={fwId === id} className={fwId === id ? 'on' : ''} onClick={() => set({ fw: id })}>
                <b dir="ltr">{FRAMEWORKS[id].name}</b> — {FRAMEWORKS[id].kind}<small>{FRAMEWORKS[id].use}</small>
              </button>
            ))}
          </div>
        </div>
      )}
      {empty && <Example>{fw.q(Object.fromEntries(fw.parts.map((p) => [p.k, p.ex])))}</Example>}
      {st.qFromTitle === fwId && !empty && <Feedback items={[{ lv: 'tip', t: 'عبّيت الخانات من عنوانك. راجعها: أحياناً العنوان بيختصر، والسؤال لازم يكون أوضح.' }]} />}
      {fromTitle && !empty && st.qFromTitle !== fwId && <div className="rg-btns"><button type="button" className="rg-ghost" onClick={() => set({ q: { ...(st.q || {}), [fwId]: { ...fromTitle } }, qFromTitle: fwId })}>عبّي الخانات من عنواني</button></div>}
      {fw.parts.map((p) => (
        <Field key={p.k} id={`rg-q-${p.k}`} label={`${p.k} · ${p.l}${p.req ? '' : ' — اختياري'}`} value={v[p.k]} onChange={(val) => setPart(p.k, val)}
          placeholder={p.ex} help={<>{p.h}<br /><span className="rg-dim">مثال: </span><b dir="ltr">{p.ex}</b></>} />
      ))}
      <div className="rg-preview">
        <div className="rg-dim">سؤالك:</div>
        <p dir="ltr">{question}</p>
        {!st.title && <><div className="rg-dim">عنوان مقترح:</div><p dir="ltr"><b>{title}</b></p></>}
      </div>
      <Feedback items={fb} />
      <div className="rg-btns">
        <button type="button" className="rg-ghost" onClick={runSpell} disabled={spell.busy}>{spell.busy ? <Loader2 size={16} className="rg-spin" aria-hidden="true" /> : null} افحص الإملاء بـ PubMed</button>
      </div>
      <Feedback items={spell.out} />
    </>
  );
}

/* ---------------- 4. المعايير والخطة ---------------- */
export function StepCriteria({ st, set }) {
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  const fwId = T.fw.includes(st.fw) ? st.fw : T.fw[0];
  const v = (st.q && st.q[fwId]) || {};
  const crit = st.crit || { inc: [], exc: [] };
  const setCrit = (p) => set({ crit: { ...crit, ...p } });
  const suggest = () => { const s = suggestCriteria(type, fwId, v); setCrit({ inc: s.inc, exc: s.exc }); };
  const fb = useMemo(() => checkCriteria(type, crit), [type, JSON.stringify(crit)]); // eslint-disable-line react-hooks/exhaustive-deps
  const plan = st.deadline ? makePlan(st.deadline, type) : null;
  const fmt = (d) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  return (
    <>
      <Explain>المعايير هي القاضي: بالفرز، كل دراسة بتنقرأ وبتنسأل «بتنطبق عليها كل معايير الاشتمال؟ وما فيها ولا معيار استبعاد؟». لازم تنكتب قبل البحث، مش بعده.</Explain>
      <div className="rg-btns"><button type="button" className="rg-go" onClick={suggest}><Sparkles size={16} aria-hidden="true" /> اقترح معايير من سؤالي</button></div>
      <div className="rg-h3">معايير الاشتمال (Inclusion)</div>
      <ListEditor items={crit.inc || []} onChange={(x) => setCrit({ inc: x })} placeholder="e.g. Adults aged 18 years or older" />
      <div className="rg-h3">معايير الاستبعاد (Exclusion)</div>
      <ListEditor items={crit.exc || []} onChange={(x) => setCrit({ exc: x })} placeholder="e.g. Animal studies" />
      <div className="rg-row2">
        <Field id="rg-from" label="من سنة" type="number" value={crit.from} onChange={(x) => setCrit({ from: x })} placeholder="2015" />
        <Field id="rg-to" label="لسنة" type="number" value={crit.to} onChange={(x) => setCrit({ to: x })} placeholder={String(new Date().getFullYear())} />
      </div>
      <Field id="rg-why" label="ليش هاي السنين؟" value={crit.why} onChange={(x) => setCrit({ why: x })} placeholder="e.g. since the first approval of the drug class in 2013" />
      <Feedback items={fb} />

      <Fold title="البروتوكول" sub={methodOf(st).M.name}>
      
      <Explain>البروتوكول خطة مكتوبة قبل البحث: الخلفية، السؤال، المعايير، استراتيجية البحث، وطريقة الاستخراج والتحليل. بيثبت إنكم ما غيّرتوا الخطة على قد النتائج.</Explain>
      <div className="rg-note">المنهجية: <b>{methodOf(st).ar}</b>. البروتوكول: {methodOf(st).protocol}. كل اللي عبّيتوه بالأداة لحد هون هو قلب البروتوكول.</div>
      {T.reg && (
        <>
          <div className="rg-note">{T.regOptional
            ? <>تسجيل البروتوكول: <b>اختياري — حسب المشرف</b>. إذا بدكم تسجّلوه، الأشهر للـ scoping هو <b dir="ltr">OSF</b> (مجاني)، لأنه PROSPERO ما بيقبلها.</>
            : <>تسجيل البروتوكول: مستحسن على <b dir="ltr">{T.reg}</b> (مجاني) قبل ما تبلشوا الفرز — اسألوا مشرفكم إذا مطلوب.</>}</div>
          <Field id="rg-reg" label="رقم أو رابط التسجيل (إذا سجّلتوا)" value={st.regId} onChange={(x) => set({ regId: x })} placeholder={T.regOptional ? 'https://osf.io/…' : 'CRD42027…'} />
        </>
      )}

      </Fold>
      <Fold title="خطة الوقت" sub={plan ? `${plan.days} يوم للتسليم` : 'حط موعد التسليم بالخطوة الأولى'}>

      {!plan && <div className="rg-note">حط موعد التسليم بالخطوة الأولى، والأداة بتوزّع المراحل على الأيام.</div>}
      {plan && (
        <>
          <div className="rg-plan">
            {plan.rows.map((r) => (
              <div key={r.k} className="rg-plan-r"><span>{r.ar}</span><b>{fmt(r.s)} ← {fmt(r.e)}</b><i style={{ flexGrow: r.len }} /></div>
            ))}
          </div>
          <Feedback items={[plan.check]} />
        </>
      )}
      </Fold>
      <Fold title="انسخ المعايير" sub="Inclusion / Exclusion">
        <CopyBox label="المعايير جاهزة للنسخ" text={`Inclusion criteria:\n${(crit.inc || []).map((x) => '- ' + x).join('\n')}\n\nExclusion criteria:\n${(crit.exc || []).map((x) => '- ' + x).join('\n')}${crit.from || crit.to ? `\n\nPublication years: ${crit.from || 'inception'}–${crit.to || 'present'}${crit.why ? ` (${crit.why})` : ''}` : ''}`} />
      </Fold>
    </>
  );
}
