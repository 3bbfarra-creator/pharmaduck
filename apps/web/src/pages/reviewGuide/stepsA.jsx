/* «مساعد مشروع التخرج»: steps 1–4 (الفكرة، نوع المراجعة، السؤال، المعايير والخطة) */
import React, { useMemo, useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { REVIEW_TYPES, TYPE_ORDER, FRAMEWORKS, CHOOSER, chooseType, TITLE_TAIL } from '@/lib/reviewGuide/types.js';
import { checkQuestion, suggestCriteria, checkCriteria, makePlan } from '@/lib/reviewGuide/checks.js';
import { spellCheck } from '@/lib/reviewGuide/search.js';
import { Feedback, Explain, Example, Unsure, Field, Seg, CopyBox, ListEditor } from './ui.jsx';

/* ---------------- 1. الفكرة ---------------- */
export function StepIdea({ st, set }) {
  const fb = [];
  const t = String(st.topic || '').trim();
  if (!t) fb.push({ lv: 'tip', t: 'ما في مشكلة إذا فكرتك لسا مش واضحة. اكتب أي شي ببالك — مرض، دوا، أو مشكلة شفتها بالصيدلية — ورح نضيّقها مع بعض.' });
  else if (t.split(/\s+/).length < 3) fb.push({ lv: 'tip', t: 'كويس كبداية. حاول تزيد كلمة أو اثنتين: عند مين؟ بأي مكان؟' });
  else fb.push({ lv: 'ok', t: 'تمام. هاي الفكرة رح نحوّلها بالخطوات الجاية لسؤال بحث محدد.' });
  if (st.deadline) {
    const p = makePlan(st.deadline, st.type || 'sr');
    if (p) fb.push(p.check);
  }
  return (
    <>
      <Explain>قبل أي شي، بدنا نعرف فكرتك العامة وقديش عندك وقت. ما في جواب غلط هون.</Explain>
      <Example>«استعمال المضادات الحيوية بدون وصفة عند طلاب الجامعة» أو «أدوية السكري الجديدة وأمراض القلب».</Example>
      <Field id="rg-topic" label="شو فكرتك أو موضوعك؟" hint="بالعربي أو بالإنجليزي، زي ما بدك" dir="auto" area value={st.topic}
        onChange={(v) => set({ topic: v })} placeholder="مثلاً: التزام مرضى الضغط بأدويتهم"
        help={<>مش لاقي فكرة؟ جرّب هالطرق:<ul><li>مشكلة شفتها بالتدريب الميداني (صرف بدون وصفة، أخطاء جرعات).</li><li>دوا جديد عليه كلام كثير (GLP-1، SGLT2).</li><li>موضوع محلي: فلسطين أو الدول العربية فيها دراسات قليلة.</li><li>اسأل مشرفك عن موضوع بيحبه — بيسهّل عليك كثير.</li></ul></>} />
      <div className="rg-row2">
        <Field id="rg-deadline" label="موعد التسليم" type="date" dir="ltr" value={st.deadline} onChange={(v) => set({ deadline: v })} />
        <Field id="rg-sup" label="اسم المشرف (اختياري)" dir="auto" value={st.supervisor} onChange={(v) => set({ supervisor: v })} />
      </div>
      <div className="rg-field">
        <span className="rg-field-l">كم واحد بالفريق؟</span>
        <Seg label="كم واحد بالفريق" options={[[1, 'لحالي'], [2, 'اثنين'], [3, 'تلاتة أو أكثر']]} value={st.team || 0} onChange={(v) => set({ team: v })} />
      </div>
      <Feedback items={fb} />
    </>
  );
}

/* ---------------- 2. نوع المراجعة ---------------- */
export function StepType({ st, set }) {
  const ans = st.chooser || {};
  const answered = CHOOSER.filter((c) => ans[c.id] != null).length;
  const res = useMemo(() => (answered >= 2 ? chooseType(ans) : null), [JSON.stringify(ans)]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (id) => set({ type: id, fw: REVIEW_TYPES[id].fw[0] });
  const T = st.type && REVIEW_TYPES[st.type];
  return (
    <>
      <Explain>في أنواع كثير من المراجعات، وكل نوع إله قواعده. جاوب على كم سؤال، والأداة بتقترحلك الأنسب — وبتقدر تختار غيره إذا مشرفك طالب نوع معيّن.</Explain>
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
          <div className="rg-result-h"><Sparkles size={18} aria-hidden="true" /> الأنسب إلك: <b>{REVIEW_TYPES[res.best].ar}</b> <span dir="ltr">({REVIEW_TYPES[res.best].en})</span></div>
          <ul>{res.why.map((w, i) => <li key={i}>{w}</li>)}</ul>
          <div className="rg-btns">
            <button type="button" className="rg-go" onClick={() => pick(res.best)}>اعتمد {REVIEW_TYPES[res.best].ar}</button>
            <button type="button" className="rg-ghost" onClick={() => pick(res.next)}>أو {REVIEW_TYPES[res.next].ar}</button>
          </div>
        </div>
      )}
      <div className="rg-sub">أو اختار بنفسك:</div>
      <div className="rg-types">
        {TYPE_ORDER.map((id) => {
          const t = REVIEW_TYPES[id];
          return (
            <button key={id} type="button" className={`rg-type${st.type === id ? ' on' : ''}`} aria-pressed={st.type === id} onClick={() => pick(id)}>
              <b>{t.ar}</b><small dir="ltr">{t.en}</small><span>{t.what}</span>
            </button>
          );
        })}
      </div>
      {T && (
        <div className="rg-facts">
          <div><span>الإرشادات</span><b dir="ltr">{T.guide}</b></div>
          <div><span>تسجيل البروتوكول</span><b dir="ltr">{T.reg || 'مش مطلوب'}</b></div>
          <div><span>تقييم الجودة</span><b>{{ required: 'مطلوب', optional: 'اختياري', none: 'مش مطلوب' }[T.appraisal]}</b></div>
          <div><span>عدد اللي بيفرزوا</span><b>{T.reviewers > 1 ? 'اثنين على الأقل' : 'واحد مقبول'}</b></div>
          <div><span>المدة التقريبية</span><b>{T.months} شهور</b></div>
          <div><span>متى بيناسب؟</span><b className="w">{T.when}</b></div>
        </div>
      )}
      {T && T.reviewers > 1 && st.team === 1 && <Feedback items={[{ lv: 'warn', t: `${T.ar} بتحتاج شخص تاني يفرز معك بشكل مستقل. إذا لحالك: اطلب من زميل أو من المشرف يراجع جزء من الدراسات، واذكر هاد بالـ methods.` }]} />}
    </>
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
      <Example>{fw.q(Object.fromEntries(fw.parts.map((p) => [p.k, p.ex])))}</Example>
      {st.topic && <div className="rg-note">فكرتك من الخطوة الأولى: <b dir="auto">{st.topic}</b></div>}
      {fw.parts.map((p) => (
        <Field key={p.k} id={`rg-q-${p.k}`} label={`${p.k} · ${p.l}${p.req ? '' : ' — اختياري'}`} value={v[p.k]} onChange={(val) => setPart(p.k, val)}
          placeholder={p.ex} help={<>{p.h}<br /><span className="rg-dim">مثال: </span><b dir="ltr">{p.ex}</b></>} />
      ))}
      <div className="rg-preview">
        <div className="rg-dim">سؤالك:</div>
        <p dir="ltr">{question}</p>
        <div className="rg-dim">عنوان مقترح:</div>
        <p dir="ltr"><b>{title}</b></p>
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

      <div className="rg-h2">البروتوكول والتسجيل</div>
      <Explain>البروتوكول خطة مكتوبة (السؤال + المعايير + طريقة البحث) قبل ما تبلش. تسجيله بيثبت إنك ما غيّرت الخطة على قد النتائج.</Explain>
      {T.reg
        ? <>
            <div className="rg-note">المكان المناسب لنوعك: <b dir="ltr">{T.reg}</b>{T.reg === 'PROSPERO' ? ' — مجاني، وسجّل قبل ما تبلش الفرز. (ما بيقبل scoping reviews.)' : ' — مجاني ومفتوح، بتحط البروتوكول كملف.'}</div>
            <Field id="rg-reg" label="رقم التسجيل (إذا سجّلت)" value={st.regId} onChange={(x) => set({ regId: x })} placeholder={T.reg === 'PROSPERO' ? 'CRD42027…' : 'https://osf.io/…'} />
          </>
        : <div className="rg-note">نوعك ما بيحتاج تسجيل، بس كتابة خطة قصيرة ومشاركتها مع المشرف بتوفّر عليك تعديلات بعدين.</div>}

      <div className="rg-h2">خطة الوقت</div>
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
      <CopyBox label="المعايير جاهزة للنسخ" text={`Inclusion criteria:\n${(crit.inc || []).map((x) => '- ' + x).join('\n')}\n\nExclusion criteria:\n${(crit.exc || []).map((x) => '- ' + x).join('\n')}${crit.from || crit.to ? `\n\nPublication years: ${crit.from || 'inception'}–${crit.to || 'present'}${crit.why ? ` (${crit.why})` : ''}` : ''}`} />
    </>
  );
}
