/* «مساعد مشروع التخرج»: steps 1–3 (بحثك، السؤال، المعايير والبروتوكول) */
import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { REVIEW_TYPES, TYPE_ORDER, FRAMEWORKS, CHOOSER, chooseType, TITLE_TAIL, parseTitle, METHODS, methodOf, isExp } from '@/lib/reviewGuide/types.js';
import { suggestObjectives, COVER_DEFAULT } from '@/lib/reviewGuide/writing.js';
import { Fold } from './stepsB.jsx';
import { checkQuestion, suggestCriteria, checkCriteria, makePlan, teamTip, teamOf } from '@/lib/reviewGuide/checks.js';
import { spellCheck } from '@/lib/reviewGuide/search.js';
import { Feedback, Explain, Example, Unsure, Field, Seg, CopyBox, ListEditor, Parts, Part } from './ui.jsx';

/* ---------------- 1. بحثك: العنوان والنوع ----------------
   Students arrive with a title (usually approved by the supervisor). The type is read from it; when they do not know the
   type, the chooser helps, and the advice is to confirm with the supervisor. */
export function StepProject({ st, set }) {
  const parsed = useMemo(() => parseTitle(st.title), [st.title]);
  // 'list' = the 8 types, 'help' = the chooser questions; with a type chosen both stay closed until «غيّر»
  const [mode, setMode] = useState(null);
  const T = st.type && REVIEW_TYPES[st.type];
  const pick = (id) => { set({ type: id, fw: REVIEW_TYPES[id].fw[0], typeFrom: 'pick' }); setMode(null); };
  // the type written in the title wins, unless the student picked another one by hand
  useEffect(() => {
    if (parsed && parsed.type && st.typeFrom !== 'pick' && st.type !== parsed.type) set({ type: parsed.type, fw: parsed.fw, typeFrom: 'title' });
  }, [parsed && parsed.type]); // eslint-disable-line react-hooks/exhaustive-deps
  const fb = [];
  const fbType = [];
  const fbTeam = [];
  const t = String(st.title || '').trim();
  if (!t) fb.push({ lv: 'tip', t: 'إذا المشرف وافق على عنوان، اكتبه زي ما هو. إذا لسا ما في عنوان، اكتب فكرتك بكلمات إنجليزية بسيطة، ورح نبنيه بالخطوة الجاية.' });
  else {
    if (/[؀-ۿ]/.test(t)) fb.push({ lv: 'warn', t: 'العنوان بالعربي. المشروع والبحث بقواعد البيانات بالإنجليزي، فاكتبه بالإنجليزي.' });
    if (parsed && parsed.type && st.typeFrom !== 'pick') fb.push({ lv: 'ok', t: `من عنوانك فهمت إنه نوع بحثك: ${REVIEW_TYPES[parsed.type].ar} (${REVIEW_TYPES[parsed.type].en}). بتتأكد منه بالسؤال الجاي.` });
    if (t.split(/\s+/).length > 25) fb.push({ lv: 'warn', t: `العنوان طويل (${t.split(/\s+/).length} كلمة). العناوين الجيدة غالباً ١٠–٢٠ كلمة.` });
    if (parsed && !parsed.type) fbType.push({ lv: 'tip', t: 'العنوان ما فيه نوع المراجعة. عادةً بينتهي بـ «: A Scoping Review» أو «: A Systematic Review». اختار النوع هون.' });
    if (parsed && parsed.type && st.typeFrom !== 'pick') fbType.push({ lv: 'ok', t: `من عنوانك: ${REVIEW_TYPES[parsed.type].ar}. إذا مش هيك، اختار النوع الصح.` });
    if (parsed && parsed.type && st.type && parsed.type !== st.type && st.typeFrom === 'pick') fbType.push({ lv: 'warn', t: `عنوانك بيحكي «${REVIEW_TYPES[parsed.type].en}» بس اخترت ${REVIEW_TYPES[st.type].ar}. لازم الاثنين يتطابقوا — تأكد من مشرفك وعدّل واحد منهم.` });
  }
  if (st.deadline) { const p = makePlan(st.deadline, st.type || 'sr', !!st.protocolOnly); if (p) fbTeam.push(p.check); }
  const tt = teamTip(teamOf(st), st.type || 'sr');
  if (tt) fbTeam.push(tt);
  const MO = T ? methodOf(st) : null;
  return (
    <Parts>
      <Part q="شو عنوان بحثك؟" lead="بالإنجليزي، زي ما وافق عليه المشرف. الأداة بتقرا منه نوع بحثك وأجزاء سؤالك.">
        <Field id="rg-title" label="العنوان" area value={st.title}
          onChange={(v) => set({ title: v })} placeholder="e.g. Mobile Health Apps to Improve Medication Adherence in Adults with Type 2 Diabetes: A Scoping Review"
          help={<>ما عندك عنوان لسا؟ اكتب فكرتك بالإنجليزي ولو بشكل بسيط (متل «antibiotic self-medication among students»)، وبخطوة السؤال رح نطلّع عنوان مرتب. وأحسن شي تتفق عليه مع المشرف قبل ما تبلش.</>} />
        <Feedback items={fb} />
      </Part>
      <Part q="شو نوع بحثك؟" lead="غالباً المشرف بيكون حدده.">
        {T && !mode && (
          <div className="rg-chosen">
            <span><b>{T.ar}</b><small dir="ltr">{T.en}</small></span>
            <button type="button" className="rg-mini" onClick={() => setMode('list')}>غيّر</button>
          </div>
        )}
        {!T && !mode && (
          <div className="rg-two">
            <button type="button" onClick={() => setMode('list')}><b>بعرف النوع</b><small>اختاره من القائمة</small></button>
            <button type="button" onClick={() => setMode('help')}><b>ساعدني أختار</b><small>٣–٤ أسئلة وبقترحلك</small></button>
          </div>
        )}
        {mode === 'list' && <div className="rg-types mini">
          {TYPE_ORDER.map((id) => {
            const x = REVIEW_TYPES[id];
            return (
              <button key={id} type="button" className={`rg-type${st.type === id ? ' on' : ''}`} aria-pressed={st.type === id} onClick={() => pick(id)}>
                <b>{x.ar}</b><small dir="ltr">{x.en}</small>
              </button>
            );
          })}
        </div>}
        {mode && (
          <div className="rg-btns">
            <button type="button" className="rg-mini" onClick={() => setMode(mode === 'list' ? 'help' : 'list')}>{mode === 'list' ? 'ما بعرف، ساعدني أختار' : 'بعرف النوع، ورجيني القائمة'}</button>
            {T && <button type="button" className="rg-mini" onClick={() => setMode(null)}>خليه {T.ar}</button>}
          </div>
        )}
        {mode === 'help' && <TypeHelper st={st} set={set} pick={pick} />}
        <Feedback items={fbType} />
        {T && !mode && (
          <div className="rg-facts">
            <div><span>شو هو؟</span><b className="w">{T.what}</b></div>
            <div><span>التقرير حسب</span><b dir="ltr">{T.guide}</b></div>
            <div><span>المدة التقريبية</span><b>{T.months} شهور</b></div>
          </div>
        )}
      </Part>
      {T && (
        <Part q="شو المنهجية؟" lead="اختار اللي حدده المشرف. بتتغيّر معها أدوات تقييم الجودة وطريقة التحليل وفقرة الـ Methods.">
          <div className="rg-opts">
            {MO.list.map((id) => (
              <button key={id} type="button" aria-pressed={MO.id === id} className={MO.id === id ? 'on' : ''} onClick={() => set({ method: id })}>
                <b dir="auto">{METHODS[id].name}</b>{id === MO.list[0] ? ' (افتراضي)' : ''}<small>{METHODS[id].d}</small>
              </button>
            ))}
          </div>
          {MO.id === 'other' && (
            <Field id="rg-method-other" label="اسم المنهجية (بالإنجليزي)" value={st.methodOther} onChange={(v) => set({ methodOther: v })}
              placeholder="e.g. PRISMA-P and the Cochrane Handbook" />
          )}
          <div className="rg-facts">
            <div><span>المنهجية</span><b className="w">{MO.ar}</b></div>
            {!isExp(st.type) && <div><span>تقييم الجودة</span><b>{{ required: MO.id === 'jbi' ? 'مطلوب (قوائم JBI)' : 'مطلوب', optional: 'اختياري', none: 'مش مطلوب' }[MO.appraisal]}</b></div>}
          </div>
        </Part>
      )}
      <Part q="إيمتى التسليم؟" lead="الموعد بيخلّي الأداة توزّع المراحل على الأيام، وعدد الفريق بيخلّيها تقترح مين بيعمل شو.">
        <div className="rg-row2">
          <Field id="rg-deadline" label="موعد التسليم" type="date" dir="ltr" value={st.deadline} onChange={(v) => set({ deadline: v })} />
          <Field id="rg-sup" label="اسم المشرف (اختياري)" dir="auto" value={st.supervisor} onChange={(v) => set({ supervisor: v })} />
        </div>
        <div className="rg-field">
          <span className="rg-field-l">كم واحد بالفريق؟</span>
          <Seg label="كم واحد بالفريق؟" value={st.size || 0} onChange={(v) => set({ size: v })}
            options={[[1, 'لحالي'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, <span key="6" dir="ltr">6+</span>]]} />
        </div>
        <Feedback items={fbTeam} />
        <CoverFold st={st} set={set} />
      </Part>
    </Parts>
  );
}

/* the cover of the Word file, as on the faculty's projects (2026-12-05): names, supervisor, university, year */
function CoverFold({ st, set }) {
  const c = st.cover || {};
  const setC = (p) => set({ cover: { ...c, ...p } });
  const n = String(c.names || '').split('\n').filter((x) => x.trim()).length;
  return (
    <Fold title="معلومات الغلاف" sub={n ? `${n} أسماء · لملف Word` : 'لملف Word: الأسماء والجامعة'}>
      <Field id="rg-names" label="أسماء الطلاب (اسم بكل سطر، بالإنجليزي)" area dir="ltr" value={c.names} onChange={(x) => setC({ names: x })} placeholder={'e.g. Sara Ahmad Ali\nOmar Khaled Hassan'} />
      <Field id="rg-uni" label="الجامعة" dir="ltr" value={c.uni} onChange={(x) => setC({ uni: x })} placeholder={COVER_DEFAULT.uni} />
      <div className="rg-row2">
        <Field id="rg-fac" label="الكلية" dir="ltr" value={c.faculty} onChange={(x) => setC({ faculty: x })} placeholder={COVER_DEFAULT.faculty} />
        <Field id="rg-dept" label="القسم" dir="ltr" value={c.dept} onChange={(x) => setC({ dept: x })} placeholder={COVER_DEFAULT.dept} />
      </div>
      <div className="rg-dim">الفاضي بيطلع زي اللي مكتوب بالرمادي. اسم المشرف من فوق، والسنة الدراسية من موعد التسليم.</div>
    </Fold>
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
    // each part on its own: one part that PubMed did not answer does not hide what it said about the others
    const found = [];
    let asked = 0, failed = 0;
    for (const p of fw.parts) {
      const x = String(v[p.k] || '').trim();
      if (!x || /[؀-ۿ]/.test(x)) continue;
      asked++;
      try {
        const f = await spellCheck(x);
        if (f) found.push({ lv: 'warn', t: `«${x}» — PubMed بيقترح: «${f}»`, fix: { label: 'صحّح', apply: () => setPart(p.k, f) } });
      } catch (e) { failed++; }
    }
    if (asked && failed === asked) { setSpell({ busy: false, out: [{ lv: 'tip', t: 'ما قدرت أوصل لـ PubMed هلأ (النت؟). جرّب كمان شوي.' }] }); return; }
    if (failed) found.push({ lv: 'tip', t: `${failed} من الأجزاء ما وصلني جوابها من PubMed. اضغط مرة تانية لتفحصها.` });
    setSpell({ busy: false, out: found.length ? found : [{ lv: 'ok', t: 'ما في أخطاء إملائية حسب PubMed.' }] });
  };
  return (
    <Parts>
      {T.fw.length > 1 && (
        <Part q="شو نوع سؤالك؟" lead="كل نوع سؤال إله إطار بيقسمه لقطع. اختار الأقرب لفكرتك.">
          <div className="rg-opts">
            {T.fw.map((id) => (
              <button key={id} type="button" aria-pressed={fwId === id} className={fwId === id ? 'on' : ''} onClick={() => set({ fw: id })}>
                <b dir="ltr">{FRAMEWORKS[id].name}</b> — {FRAMEWORKS[id].kind}<small>{FRAMEWORKS[id].use}</small>
              </button>
            ))}
          </div>
        </Part>
      )}
      <Part q="عبّي أجزاء سؤالك" lead={`إطار ${fw.name}: كل خانة جزء من السؤال.`}>
        {empty && <Example>{fw.q(Object.fromEntries(fw.parts.map((p) => [p.k, p.ex])))}</Example>}
        {st.qFromTitle === fwId && !empty && <Feedback items={[{ lv: 'tip', t: 'عبّيت الخانات من عنوانك. راجعها: أحياناً العنوان بيختصر، والسؤال لازم يكون أوضح.' }]} />}
        {fromTitle && !empty && st.qFromTitle !== fwId && <div className="rg-btns"><button type="button" className="rg-ghost" onClick={() => set({ q: { ...(st.q || {}), [fwId]: { ...fromTitle } }, qFromTitle: fwId })}>عبّي الخانات من عنواني</button></div>}
        {fw.parts.map((p) => (
          <Field key={p.k} id={`rg-q-${p.k}`} label={`${p.k} · ${p.l}${p.req ? '' : ' — اختياري'}`} value={v[p.k]} onChange={(val) => setPart(p.k, val)}
            placeholder={p.ex} />
        ))}
        <Unsure label="شو بيعني كل جزء؟">
          <dl className="rg-parts-dl">
            {fw.parts.map((p) => (
              <div key={p.k}><dt><b dir="ltr">{p.k}</b> · {p.l}</dt><dd>{p.h}</dd><dd className="rg-dim" dir="ltr">{p.ex}</dd></div>
            ))}
          </dl>
        </Unsure>
      </Part>
      <Part q="هاد سؤالك — تمام؟" lead="اقراه بصوت عالي: إذا مفهوم لحدا ما بيعرف موضوعك، فهو جاهز.">
        <div className="rg-preview">
          <p dir="ltr">{question}</p>
          {!st.title && <><div className="rg-dim">عنوان مقترح:</div><p dir="ltr"><b>{title}</b></p></>}
        </div>
        <Feedback items={fb} />
        <div className="rg-btns">
          <button type="button" className="rg-ghost" onClick={runSpell} disabled={spell.busy}>{spell.busy ? <Loader2 size={16} className="rg-spin" aria-hidden="true" /> : null} افحص الإملاء بـ PubMed</button>
        </div>
        <Feedback items={spell.out} />
      </Part>
    </Parts>
  );
}

/* ---------------- 3 (lab / animal). الأهداف والتصميم ----------------
   2026-12-05: experiments have no inclusion criteria; instead the faculty's 1.3 Objectives, the design (duration,
   setting, groups, ethics), whether it stops at the protocol, and the time plan. */
function StepDesign({ st, set }) {
  const type = st.type;
  const sug = suggestObjectives(st);
  const o = st.obj || {};
  const setO = (p) => set({ obj: { ...o, ...p } });
  const d = st.design || {};
  const setD = (p) => set({ design: { ...d, ...p } });
  const spec = o.spec || [];
  const plan = st.deadline ? makePlan(st.deadline, type, !!st.protocolOnly) : null;
  const fmt = (x) => x.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  const fb = [];
  if (String(o.gen || '').trim() && spec.length < 2) fb.push({ lv: 'tip', t: 'الأهداف الخاصة غالباً ٣–٥: هدف لكل فحص أو قياس.' });
  if (spec.length > 6) fb.push({ lv: 'warn', t: `${spec.length} أهداف خاصة كثير. كل هدف لازم يكون إله نتيجة بالفصل الرابع.` });
  const fbP = st.protocolOnly
    ? [{ lv: 'warn', t: 'بروتوكول بس: الـ Methods بصيغة المستقبل («will be»)، ما في Results ولا Discussion، والخاتمة «It is expected that…». ممنوع تحكوا «effective» أو «safe» كأنها نتيجة.' }]
    : [];
  return (
    <Parts>
      <Part q="الأهداف" lead="الكلية بتطلب بالفصل الأول هدف عام (1.3.1) وأهداف خاصة (1.3.2). كل هدف خاص إله فحص، وقسم بالنتائج.">
        <div className="rg-btns"><button type="button" className="rg-go" onClick={() => setO({ gen: sug.gen, spec: sug.spec })}><Sparkles size={16} aria-hidden="true" /> اقترح من سؤالي</button></div>
        <Field id="rg-gen" label="الهدف العام (General objective)" area value={o.gen} onChange={(x) => setO({ gen: x })} placeholder={sug.gen} />
        <div className="rg-h3">الأهداف الخاصة (Specific objectives)</div>
        <ListEditor items={spec} onChange={(x) => setO({ spec: x })} placeholder={sug.spec[0] || 'To determine…'} />
        <Feedback items={fb} />
      </Part>
      <Part q="التصميم والمكان" lead={type === 'lab' ? 'هدول بيطلعوا بالفصل التالت تحت Study design وStudy duration وSetting.' : 'هدول بيطلعوا بالفصل التالت، ومعهم حجم العينة والمجموعات والأخلاقيات (ARRIVE 2.0).'}>
        <div className="rg-field">
          <span className="rg-field-l">عملتوا التجربة؟</span>
          <Seg label="عملتوا التجربة؟" value={st.protocolOnly ? 1 : 0} onChange={(x) => set({ protocolOnly: !!x })} options={[[0, 'آه، أو رح نعملها'], [1, 'لأ، بروتوكول بس']]} />
        </div>
        <Feedback items={fbP} />
        <Field id="rg-dur" label="المدة (Study duration)" value={d.dur} onChange={(x) => setD({ dur: x })} placeholder="e.g. February 2026 to June 2026" />
        <Field id="rg-set" label="المكان (Setting)" value={d.setting} onChange={(x) => setD({ setting: x })} placeholder="e.g. Biotechnology laboratories, Islamic University of Gaza" />
        {type === 'animal' && (
          <>
            <div className="rg-row2">
              <Field id="rg-n" label="عدد الحيوانات" value={d.sample} onChange={(x) => setD({ sample: x })} placeholder="e.g. 30 rabbits" />
              <Field id="rg-grp" label="المجموعات" value={d.groups} onChange={(x) => setD({ groups: x })} placeholder="e.g. 3 groups of 10" />
            </div>
            <Field id="rg-eth" label="موافقة الأخلاقيات (مين أعطاها)" value={d.ethics} onChange={(x) => setD({ ethics: x })} placeholder="e.g. the Helsinki Committee, Gaza" />
            <Unsure label="كيف بنحسب عدد الحيوانات؟">الأسهل من دراسات سابقة بنفس النموذج. أو معادلة Mead: E = (عدد الحيوانات الكلي − عدد المجموعات)، وE لازم تكون بين ١٠ و٢٠. واستعملوا أقل عدد بيكفي (مبدأ 3Rs).</Unsure>
          </>
        )}
      </Part>
      <Part q="خطة الوقت" lead="المراحل موزّعة على الأيام لحد التسليم.">
        {!plan && <div className="rg-note">حط موعد التسليم بأول خطوة، والأداة بتوزّع المراحل على الأيام.</div>}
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
      </Part>
    </Parts>
  );
}

/* ---------------- 4. المعايير والخطة ---------------- */
export function StepCriteria({ st, set }) {
  if (isExp(st.type)) return <StepDesign st={st} set={set} />;
  return <StepReviewCriteria st={st} set={set} />;
}
function StepReviewCriteria({ st, set }) {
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
  const copyText = `Inclusion criteria:\n${(crit.inc || []).map((x) => '- ' + x).join('\n')}\n\nExclusion criteria:\n${(crit.exc || []).map((x) => '- ' + x).join('\n')}${crit.from || crit.to ? `\n\nPublication years: ${crit.from || 'inception'}–${crit.to || 'present'}${crit.why ? ` (${crit.why})` : ''}` : ''}`;
  return (
    <Parts>
      <Part q="مين بيدخل بمراجعتك ومين لأ؟" lead="بالفرز كل دراسة بتنسأل: بتنطبق عليها كل معايير الاشتمال، وما فيها ولا معيار استبعاد؟ بتنكتب قبل البحث، مش بعده.">
        <div className="rg-btns"><button type="button" className="rg-go" onClick={suggest}><Sparkles size={16} aria-hidden="true" /> اقترح معايير من سؤالي</button></div>
        <div className="rg-h3">معايير الاشتمال (Inclusion)</div>
        <ListEditor items={crit.inc || []} onChange={(x) => setCrit({ inc: x })} placeholder="e.g. Adults aged 18 years or older" />
        <div className="rg-h3">معايير الاستبعاد (Exclusion)</div>
        <ListEditor items={crit.exc || []} onChange={(x) => setCrit({ exc: x })} placeholder="e.g. Animal studies" />
      </Part>
      <Part q="أي سنين؟" lead="حدّ السنين لازم يكون إله سبب (مثلاً أول ما نزل الدوا أو الإرشادات). بدون سبب، خليها مفتوحة.">
        <div className="rg-row2">
          <Field id="rg-from" label="من سنة" type="number" value={crit.from} onChange={(x) => setCrit({ from: x })} placeholder="2015" />
          <Field id="rg-to" label="لسنة" type="number" value={crit.to} onChange={(x) => setCrit({ to: x })} placeholder={String(new Date().getFullYear())} />
        </div>
        <Field id="rg-why" label="ليش هاي السنين؟" value={crit.why} onChange={(x) => setCrit({ why: x })} placeholder="e.g. since the first approval of the drug class in 2013" />
        <Feedback items={fb} />
      </Part>
      <Part q="البروتوكول" lead="خطة مكتوبة قبل البحث: الخلفية، السؤال، المعايير، استراتيجية البحث، والاستخراج والتحليل. بتثبت إنكم ما غيّرتوا الخطة على قد النتائج.">
        <div className="rg-note">المنهجية: <b>{methodOf(st).ar}</b>. البروتوكول: {methodOf(st).protocol}. كل اللي عبّيتوه لحد هون هو قلبه.</div>
        {T.reg && (
          <>
            <div className="rg-note">{T.regOptional
              ? <>تسجيل البروتوكول: <b>اختياري — حسب المشرف</b>. إذا بدكم تسجّلوه، الأشهر للـ scoping هو <b dir="ltr">OSF</b> (مجاني)، لأنه PROSPERO ما بيقبلها.</>
              : <>تسجيل البروتوكول: مستحسن على <b dir="ltr">{T.reg}</b> (مجاني) قبل ما تبلشوا الفرز — اسألوا مشرفكم إذا مطلوب.</>}</div>
            <Field id="rg-reg" label="رقم أو رابط التسجيل (إذا سجّلتوا)" value={st.regId} onChange={(x) => set({ regId: x })} placeholder={T.regOptional ? 'https://osf.io/…' : 'CRD42027…'} />
          </>
        )}
        <CopyBox label="المعايير جاهزة للنسخ" text={copyText} />
      </Part>
      <Part q="خطة الوقت" lead="المراحل موزّعة على الأيام لحد التسليم.">
        {!plan && <div className="rg-note">حط موعد التسليم بأول خطوة («مين معك ولإيمتى؟»)، والأداة بتوزّع المراحل على الأيام.</div>}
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
      </Part>
    </Parts>
  );
}
