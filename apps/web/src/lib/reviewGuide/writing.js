/* «مساعد مشروع التخرج»: extraction templates, how to synthesise, what goes in each chapter, the methods draft built from
   the student's own answers, defence questions, and the questions-and-answers helper. */
import { REVIEW_TYPES, FRAMEWORKS, TITLE_TAIL, DESIGNS, methodOf, isExp, cap } from './types.js';
import { TOOLS } from './appraisal.js';
import { DATABASES } from './search.js';
import { teamOf } from './checks.js';

/* ---------------- data extraction: the columns of the sheet, per type ---------------- */
const BASE = ['Study ID (first author, year)', 'Country', 'Study design', 'Setting'];
export const EXTRACT = {
  pico: BASE.concat(['Sample size (total, per group)', 'Participants (age, sex, condition)', 'Intervention (drug, dose, duration)', 'Comparator', 'Outcome(s) and how measured', 'Follow-up', 'Main results (effect size, 95% CI, p value)', 'Adverse events', 'Funding / conflicts of interest', 'Notes']),
  peo: BASE.concat(['Sample size', 'Participants', 'Exposure and how measured', 'Outcome and how measured', 'Confounders adjusted for', 'Effect estimate (OR / RR / HR, 95% CI)', 'Follow-up', 'Notes']),
  cocopop: BASE.concat(['Sampling method', 'Sample size', 'Participants', 'Definition / tool used to identify the condition', 'Number with the condition', 'Prevalence (%)', 'Response rate', 'Notes']),
  pird: BASE.concat(['Participants', 'Index test (cut-off)', 'Reference standard', 'TP', 'FP', 'FN', 'TN', 'Sensitivity', 'Specificity', 'Notes']),
  pcc: ['Study ID (first author, year)', 'Country', 'Aim', 'Study design / type of source', 'Population (details)', 'Concept: what was described or done', 'Context / setting', 'Key findings relevant to the review question', 'Gaps or recommendations reported', 'Notes'],
  spider: BASE.concat(['Aim', 'Methodology', 'Data collection (interviews, focus groups)', 'Participants (number, characteristics)', 'Phenomenon studied', 'Key themes', 'Supporting quotes', 'Notes']),
  pico_q: BASE.concat(['Aim', 'Data collection', 'Participants', 'Phenomenon', 'Key themes', 'Supporting quotes', 'Notes']),
  topic: ['Reference', 'Year', 'Type of source', 'Main points', 'Relevance to my review', 'Notes'],
  ur: ['Review ID (first author, year)', 'Review type (SR / SR with MA)', 'Databases searched and search date', 'Number and design of included studies', 'Total participants', 'Population', 'Intervention / exposure', 'Outcomes', 'Main conclusion (effect estimates)', 'Risk-of-bias tool used by the review', 'AMSTAR 2 rating', 'Notes']
};
export function extractionCsv(cols) {
  const q = (x) => `"${String(x).replace(/"/g, '""')}"`;
  const blank = cols.map(() => '""').join(',');
  return '﻿' + cols.map(q).join(',') + '\n' + Array(15).fill(blank).join('\n') + '\n';
}

/* ---------------- synthesis, per type ---------------- */
export const SYNTHESIS = {
  narrative: { ar: 'تجميع سردي منظّم (SWiM)', steps: [
    'جمّع الدراسات بمجموعات منطقية (حسب الدوا، الجرعة، الفئة، أو نوع النتيجة).',
    'اعمل جدول خصائص الدراسات (Table 1) وجدول النتائج.',
    'لكل نتيجة: كم دراسة لقيت أثر، بأي اتجاه، وقديش الدراسات موثوقة؟',
    'اكتب حسب إرشادات SWiM (Synthesis Without Meta-analysis) — مش ملخص دراسة دراسة.',
    'احكم على قوة الدليل لكل نتيجة (GRADE إذا بتقدر).'
  ], mistakes: ['تلخيص كل دراسة بفقرة لحالها بدل المقارنة بينهم', 'عدّ «كم دراسة إيجابية» (vote counting) بدون الأخذ بالحجم والجودة'] },
  meta: { ar: 'تحليل تلوي', steps: [
    'تأكد إنه في دراستين على الأقل بنفس المقارنة ونفس النتيجة.',
    'اختار مقياس الأثر: RR أو OR للنتائج نعم/لا، وMD أو SMD للنتائج الرقمية.',
    'استعمل نموذج random-effects غالباً، لأنه الدراسات بتختلف ببعض.',
    'اقرأ التباين I²: تقريباً ٠–٤٠٪ ممكن مش مهم، ٣٠–٦٠٪ متوسط، ٥٠–٩٠٪ كبير، ٧٥–١٠٠٪ كبير جداً (حسب Cochrane Handbook).',
    'اعمل forest plot. وإذا عندك ١٠ دراسات أو أكثر، funnel plot لانحياز النشر.',
    'برامج مجانية: RevMan Web، JASP، أو R (حزمة meta).',
    'احكم على قوة الدليل بـ GRADE.'
  ], mistakes: ['جمع دراسات مختلفة كثير (تفاح مع برتقال)', 'تجاهل I² عالي بدون تفسير', 'funnel plot مع أقل من ١٠ دراسات'] },
  charting: { ar: 'تخطيط البيانات (charting)', steps: [
    'جرّب نموذج الاستخراج على ٢–٣ دراسات وعدّله قبل ما تكمّل.',
    'لخّص بالأرقام: كم دراسة من كل بلد، كل سنة، كل نوع.',
    'اعرض برسومات وجداول: خريطة، أعمدة حسب السنة، جدول مفاهيم.',
    'اكتب النتائج كوصف (شو موجود) مش كحكم (شو أحسن).',
    'اختم بالفجوات: شو ما حدا درسه؟ وين بدنا مراجعة منهجية؟'
  ], mistakes: ['الحكم على فعالية التدخلات بالـ scoping', 'تقييم الجودة وإسقاط دراسات بسببه (مش هدف الـ scoping)'] },
  narrative_review: { ar: 'مراجعة سردية منظّمة', steps: [
    'قسّم المراجعة لمحاور (من خانة Aims).',
    'لكل محور: شو الأدلة؟ وين متفقين ووين مختلفين؟',
    'اعتمد على مصادر حديثة وموثوقة (مراجعات منهجية، إرشادات، دراسات كبيرة).',
    'استعمل SANRA كقائمة تأكد: أهمية الموضوع، الأهداف، البحث، المراجع، المنطق العلمي، عرض البيانات.'
  ], mistakes: ['ما في أهداف واضحة', 'مراجع قديمة أو مواقع غير علمية'] },
  integrative: { ar: 'تحليل تكاملي (Whittemore & Knafl)', steps: [
    'قيّم الدراسات الكمية والنوعية كل وحدة بأداتها (MMAT بيغطي الاثنين).',
    'استخرج البيانات بنموذج واحد مرن.',
    'قارن واعمل مجموعات حسب المواضيع أو المتغيرات.',
    'اطلع باستنتاجات بتجمع النوعين مع بعض.'
  ], mistakes: ['عرض الكمي والنوعي كل واحد لحاله بدون ربط'] },
  umbrella: { ar: 'تجميع المراجعات', steps: [
    'قيّم كل مراجعة بـ AMSTAR 2.',
    'اعمل جدول بالمراجعات: كم دراسة، أي نتائج، شو الاستنتاج.',
    'انتبه للتداخل: نفس الدراسة ممكن تكون بأكثر من مراجعة (citation matrix).',
    'قارن الاستنتاجات: وين متفقة ووين لأ، ومين أوثق.'
  ], mistakes: ['تجاهل تداخل الدراسات بين المراجعات'] },
  metaagg: { ar: 'التجميع حسب JBI (meta-aggregation)', steps: [
    'استخرج «النتائج» (findings) من كل دراسة، ومع كل وحدة اقتباس بيدعمها (illustration).',
    'قيّم مصداقية كل نتيجة: Unequivocal (واضحة) أو Credible (معقولة) أو Unsupported (غير مدعومة).',
    'جمّع النتائج المتشابهة بفئات (categories) — فئة على الأقل فيها نتيجتين.',
    'جمّع الفئات بنتائج مُجمّعة (synthesized findings) بتجاوب سؤالك وبتنفع للممارسة.',
    'قيّم الثقة بكل نتيجة مُجمّعة بـ ConQual (dependability + credibility).'
  ], mistakes: ['نتيجة مُجمّعة من دراسة وحدة', 'تفسير من عندك بدل تجميع اللي قالته الدراسات'] },
  lab_stats: { ar: 'التحليل الإحصائي لتجربة مختبرية', lead: 'هون بتحوّلوا قراءات الأجهزة لأرقام ورسومات بتجاوب أهدافكم.', steps: [
    'عيدوا كل تجربة ٣ مرات مستقلة على الأقل، وكل تركيز بأكثر من بئر (triplicates).',
    'حوّلوا القراءات لنسبة من المجموعة الضابطة: Viability (%) = (Abs sample ÷ Abs control) × 100.',
    'اعرضوا النتائج كـ mean ± SD أو mean ± SEM، واذكروا أي واحد وكم تجربة (n).',
    'احسبوا IC50 أو EC50 من منحنى التركيز والاستجابة (GraphPad Prism أو برنامج مجاني متل R).',
    'للمقارنة: t-test بين مجموعتين، وone-way ANOVA مع post hoc (متل Tukey) لثلاث مجموعات أو أكثر. الدلالة عند p < 0.05.',
    'إذا جرّبتوا مادتين مع بعض: احسبوا Combination Index (CompuSyn) قبل ما تحكوا «synergistic».',
    'كل رسمة إلها عنوان تحتها: شو الخلايا، شو العلاج والمدة، الفحص، وكم تجربة.'
  ], mistakes: ['«significant» بدون اختبار إحصائي أو p-value', '«synergistic» بدون Combination Index', 'أرقام بالنص بتعارض الرسمة (مثلاً «inhibited 2%» وبنفس الجملة «significant»)', 'تجربة وحدة بدون تكرار'] },
  animal_stats: { ar: 'التحليل الإحصائي لتجربة على حيوانات', lead: 'هون بتحوّلوا قياسات الحيوانات لنتائج بتجاوب أهدافكم.', steps: [
    'وزّعوا الحيوانات على المجموعات عشوائياً، واللي بيقيس ما بيعرف مين بأي مجموعة إذا بتقدروا (blinding).',
    'سجّلوا القياسات بجدول لكل حيوان: قبل العلاج، وبنقاط زمنية ثابتة، وبالآخر.',
    'اعرضوا كل مجموعة كـ mean ± SD، واذكروا عدد الحيوانات بكل مجموعة (n).',
    'للمقارنة بين المجموعات: one-way ANOVA مع post hoc (Tukey). للقياسات المتكررة بنفس الحيوانات: repeated-measures ANOVA. الدلالة عند p < 0.05.',
    'اذكروا أي حيوان طلع من التجربة وليش (مات، مرض، استُبعد).',
    'رسمة لكل نتيجة رئيسية (أعمدة مع error bars، أو خط مع الزمن).'
  ], mistakes: ['Chi-square لمتغيرات رقمية متل سكر الدم', 'ما في مجموعة ضابطة سليمة أو مريضة بدون علاج', 'الجرعة مش محسوبة على وزن الحيوان', 'نتائج بدون عدد الحيوانات (n)'] },
  thematic: { ar: 'تحليل موضوعي (thematic synthesis)', steps: [
    'اقرأ نتائج كل دراسة واعمل codes سطر بسطر.',
    'جمّع الـ codes بمواضيع وصفية (descriptive themes).',
    'طوّر مواضيع تحليلية بتجاوب سؤالك (analytical themes).',
    'ادعم كل موضوع باقتباسات من الدراسات.',
    'قيّم الثقة بكل نتيجة بـ GRADE-CERQual.'
  ], mistakes: ['نقل اقتباسات بدون تحليل', 'موضوع واحد من دراسة واحدة'] }
};

/* ---------------- chapters ---------------- */
export function outline(type) {
  const T = REVIEW_TYPES[type] || REVIEW_TYPES.sr;
  const sys = type !== 'nr';
  return [
    { h: 'Title', w: `عنوان بيحتوي المفاهيم الأساسية ونوع المراجعة («${TITLE_TAIL[type] || ''}»).`, m: ['عنوان عام بدون نوع المراجعة', 'اختصارات بالعنوان'] },
    { h: 'Abstract', w: 'ملخص منظّم: Background, Objectives, Methods (databases, dates, criteria), Results (عدد الدراسات وأهم النتائج), Conclusion. حوالي ٢٥٠–٣٠٠ كلمة.', m: ['نتائج بدون أرقام', 'استنتاج أكبر من الأدلة'] },
    { h: 'Introduction', w: 'المشكلة وحجمها ← شو المعروف ← الفجوة (ليش هاي المراجعة لازمة؟) ← هدف المراجعة وسؤالها بالآخر.', m: ['مقدمة طويلة كأنها كتاب', 'ما في فجوة واضحة', 'نسيت تذكر إذا في مراجعات سابقة'] },
    sys && { h: 'Methods', w: `بالترتيب: Protocol and registration ← Eligibility criteria ← Information sources ← Search strategy ← Selection process ← Data collection ← ${T.appraisal !== 'none' ? 'Risk of bias / quality assessment ← ' : ''}Synthesis methods. بتقول بالآخر «reported according to ${T.guide}».`, m: ['ما ذكرت تاريخ البحث', 'ما ذكرت إنه شخصين فرزوا', 'جملة البحث الكاملة مش موجودة (حطها بالـ appendix)'] },
    !sys && { h: 'Methods (literature search)', w: 'حتى بالمراجعة السردية اذكر: وين بحثت، بأي كلمات، وأي سنين، وكيف اخترت المصادر.', m: ['ما في ولا جملة عن طريقة البحث'] },
    sys && { h: 'Results', w: `Study selection (رسمة ${T.flow === 'scr' ? 'PRISMA-ScR' : 'PRISMA'}) ← Study characteristics (Table 1) ← ${T.appraisal !== 'none' ? 'Risk of bias ← ' : ''}نتائج كل سؤال أو نتيجة.`, m: ['نتائج بدون جدول خصائص', 'تفسير ونقاش بقسم النتائج'] },
    !sys && { h: 'Body (themes)', w: 'قسم لكل محور من أهدافك، بعناوين فرعية.', m: ['ترتيب عشوائي بدون محاور'] },
    { h: 'Discussion', w: 'ملخص أهم النتائج ← مقارنة مع مراجعات أو دراسات تانية ← تفسير ← نقاط القوة والضعف (limitations) ← أثرها على الممارسة والبحث.', m: ['تكرار النتائج بنفس الكلام', 'نسيان الـ limitations', 'توصيات ما إلها علاقة بالنتائج'] },
    { h: 'Conclusion', w: 'فقرة قصيرة بتجاوب سؤال المراجعة مباشرة.', m: ['معلومات جديدة ما انذكرت قبل'] },
    { h: 'References', w: 'بنفس النمط من الأول للآخر (Vancouver أو APA حسب الجامعة). استعمل Zotero أو Mendeley.', m: ['أنماط مخلوطة', 'مراجع مش موجودة بالنص'] },
    sys && { h: 'Appendices', w: 'جملة البحث الكاملة لكل قاعدة بيانات، نموذج الاستخراج، قائمة الدراسات المستبعدة مع الأسباب، وقائمة PRISMA معبّاة.', m: [] }
  ].filter(Boolean);
}

/* the cover of the Word file when the student leaves a field empty (the faculty's own wording, 2025/2026 projects) */
export const COVER_DEFAULT = { uni: 'University of Palestine – Gaza', faculty: 'Faculty of Pharmacy', dept: 'Department of Pharmacy and Biotechnology' };

/* ---------------- 1.3 Objectives (the faculty's template: one general objective, then specific ones) ----------------
   Suggested from the question; the student edits them (st.obj = {gen, spec}) in «الأهداف والتصميم» for experiments. */
const splitList = (x) => String(x || '').split(/\s*(?:,|;|\band\b)\s*/i).map((y) => y.trim()).filter((y) => y.length > 2);
export function suggestObjectives(st) {
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  const fwId = T.fw.includes(st.fw) ? st.fw : T.fw[0];
  const v = (st.q && st.q[fwId]) || {};
  const topic = String(st.title || '').replace(/\s*(?::|\s[–—]\s).*$/, '').trim();
  const low = (x) => String(x || '').trim();
  if (type === 'lab') {
    const T_ = low(v.T) || '[treatment]', M = low(v.M) || '[cell line]';
    // «cell viability (MTT)» -> «… on cell viability of M using the MTT assay»
    const one = (o) => { const m = /^(.*?)\s*\((.+)\)$/.exec(o); return m ? `${m[1]} of ${M} using the ${/assay/i.test(m[2]) ? m[2] : `${m[2]} assay`}` : `${o} of ${M}`; };
    return { gen: `To evaluate the effect of ${T_} on ${M}.`, spec: (splitList(v.O).length ? splitList(v.O) : ['viability']).map((o) => `To determine the effect of ${T_} on ${one(o)}${v.C ? `, compared with ${low(v.C)}` : ''}.`) };
  }
  if (type === 'animal') {
    const I = low(v.I) || '[treatment]', A = low(v.A) || '[animal model]';
    return { gen: `To evaluate the effect of ${I} in ${A}.`, spec: splitList(v.O).map((o) => `To measure the effect of ${I} on ${o} in ${A}${v.C ? ` compared with ${low(v.C)}` : ''}.`) };
  }
  if (type === 'nr') return { gen: `To summarise the current evidence on ${low(v.T) || topic || '[topic]'}.`, spec: splitList(v.A).map((a) => `To describe the ${a} of ${low(v.T) || topic || '[topic]'}.`) };
  const P = low(v.P || v.Pop || v.S), X = low(v.I || v.E || v.C || v.Co || v.PI), O = low(v.O || v.D || v.Ev);
  const gen = `To ${{ scr: 'map the available evidence on', qes: 'synthesise the qualitative evidence on', ur: 'summarise systematic reviews on', ir: 'integrate quantitative and qualitative evidence on' }[type] || 'evaluate the evidence on'} ${topic ? topic.replace(/^\w/, (c) => c.toLowerCase()) : '[topic]'}.`;
  const spec = type === 'scr'
    ? [`To identify the types and characteristics of sources on ${X || '[concept]'}${P ? ` among ${P}` : ''}.`, `To describe the ${X || '[concept]'} reported${v.Cx ? ` in ${low(v.Cx)}` : ''}.`, 'To identify gaps in the evidence and directions for future research.']
    : [`To identify studies on ${X || '[intervention / exposure]'}${P ? ` in ${P}` : ''}.`, O ? `To assess its effect on ${O}.` : 'To summarise the reported outcomes.', REVIEW_TYPES[type].appraisal !== 'none' ? 'To appraise the methodological quality of the included studies.' : '', type === 'ma' ? 'To pool comparable results using meta-analysis.' : ''].filter(Boolean);
  return { gen, spec };
}
export const objectivesOf = (st) => {
  const s = suggestObjectives(st);
  const o = st.obj || {};
  return { gen: String(o.gen || '').trim() || s.gen, spec: (o.spec || []).filter((x) => String(x).trim()).length ? o.spec.filter((x) => String(x).trim()) : s.spec };
};

/* ---------------- Materials and Methods for a lab or animal project ----------------
   from «الأهداف والتصميم» (st.design) and the question; future tense when it is a protocol only */
function expMethods(st) {
  const type = st.type;
  const fw = FRAMEWORKS[type];
  const v = (st.q && st.q[type]) || {};
  const d = st.design || {};
  const fut = !!st.protocolOnly;
  const was = fut ? 'will be' : 'was', were = fut ? 'will be' : 'were';
  const B = (x, y) => (String(x || '').trim() ? String(x).trim() : `[${y}]`);
  const outs = splitList(v.O);
  const p = [];
  p.push(`Study design: ${type === 'lab' ? `An in vitro experimental study using ${B(v.M, 'cell line')}` : `An experimental animal study using ${B(v.A, 'animal model')}`}.`);
  p.push(`Study duration: ${B(d.dur, 'from MONTH YEAR to MONTH YEAR')}. Setting: ${B(d.setting, 'laboratory, department and university')}.`);
  if (type === 'animal') {
    p.push(`Sample size and groups: ${B(d.sample, 'N animals')} ${were} randomly allocated to ${B(d.groups, 'groups (e.g. healthy control, untreated disease control, treated)')}.`);
    p.push(`Ethical consideration: Approval ${was} obtained from ${B(d.ethics, 'the animal ethics committee')}${fut ? ' before the start of the study' : ''}. The study ${fut ? 'will be' : 'is'} reported according to the ARRIVE 2.0 guidelines.`);
  }
  p.push(`Treatment: ${B(type === 'lab' ? v.T : v.I, 'substance, source, preparation, concentrations / dose')}${v.C ? `; control: ${String(v.C).trim()}` : ''}.`);
  if (type === 'lab') p.push(`${cap(B(v.M, 'cells'))} ${were} cultured in [medium] supplemented with [10% FBS and antibiotics] at 37 °C in a humidified 5% CO₂ incubator.`);
  p.push(`Outcome measures: ${outs.length ? outs.join('; ') : '[outcomes and the assay for each]'}.`);
  p.push(type === 'lab'
    ? `Data analysis: Results ${fut ? 'will be' : 'are'} presented as mean ± SEM of at least three independent experiments. Differences between groups ${fut ? 'will be' : 'were'} assessed using [Student's t-test / one-way ANOVA with Tukey's post hoc test] in [GraphPad Prism]; p < 0.05 ${fut ? 'will be' : 'was'} considered statistically significant.`
    : `Data analysis: Results ${fut ? 'will be' : 'are'} presented as mean ± SD for each group. Groups ${fut ? 'will be' : 'were'} compared using [one-way ANOVA with Tukey's post hoc test / repeated-measures ANOVA] in [SPSS]; p < 0.05 ${fut ? 'will be' : 'was'} considered statistically significant.`);
  return p.join('\n\n');
}

/* the narrative review's short Methods (2026-12-05): the faculty's narrative reviews had none at all */
function nrMethods(st) {
  const B = (x, y) => (String(x || '').trim() ? String(x).trim() : `[${y}]`);
  const dbs = (st.prisma && st.prisma.dbs || []).filter((d) => d.name).map((d) => (DATABASES[d.name] ? DATABASES[d.name].name : d.name));
  const crit = st.crit || {};
  const v = (st.q && st.q.topic) || {};
  const yr = crit.from || crit.to ? `published from ${crit.from || 'inception'} to ${crit.to || 'the date of search'}` : '[published from YEAR to YEAR]';
  return [
    `A literature search was conducted in ${dbs.length ? listEn(dbs) : '[PubMed, Google Scholar and …]'} for articles ${yr}, using the keywords ${B(v.T, 'main keywords')}${v.A ? ` combined with terms related to ${v.A}` : ''}; the last search was run on ${B(st.searchDate, 'date')}.`,
    `${(crit.inc || []).length ? `Sources were included if they met the following criteria: ${crit.inc.join('; ')}.` : 'Peer-reviewed articles, systematic reviews and international guidelines [in English] were included.'} Sources were selected for their relevance to the aims of the review, and the reference lists of key articles were checked for additional sources.`,
    'Findings were organised by theme and summarised narratively. The quality of this narrative review was checked against the SANRA scale.'
  ].join('\n\n');
}

/* ---------------- the methods draft, built only from the student's answers ----------------
   missing pieces stay as [brackets] so nothing is invented */
export function methodsDraft(st) {
  const type = st.type || 'sr';
  if (isExp(type)) return expMethods(st);
  if (type === 'nr') return nrMethods(st);
  const T = REVIEW_TYPES[type];
  const fw = FRAMEWORKS[st.fw] || FRAMEWORKS.pico;
  const B = (x, y) => (String(x || '').trim() ? String(x).trim() : `[${y}]`);
  const dbs = (st.prisma && st.prisma.dbs || []).filter((d) => d.name);
  const dbNames = dbs.length ? listEn(dbs.map((d) => (DATABASES[d.name] ? DATABASES[d.name].name : d.name))) : '[databases]';
  const date = B(st.searchDate, 'date of last search');
  const yr = st.crit && (st.crit.from || st.crit.to) ? `from ${st.crit.from || 'inception'} to ${st.crit.to || 'the date of search'}` : '[with no date restriction / from YEAR to YEAR]';
  const inc = (st.crit && st.crit.inc || []).filter(Boolean);
  const exc = (st.crit && st.crit.exc || []).filter(Boolean);
  const MO = methodOf(st);
  const fwDesigns = type === 'ur' ? ['sr'] : (FRAMEWORKS[st.fw] && FRAMEWORKS[st.fw].designs) || [];
  const usedTools = [...new Set((st.studies || []).map((x) => x.tool).filter((k) => TOOLS[k]))];
  const toolKeys = usedTools.length ? usedTools : [...new Set(fwDesigns.map((d) => MO.tool(d)).filter((k) => TOOLS[k]))];
  const tool = toolKeys.length ? listEn(toolKeys.map((k) => `the ${TOOLS[k].full} (${TOOLS[k].name})`)) : '[appraisal tool]';
  const n = T.reviewers > 1 || teamOf(st) > 1 ? 'Two reviewers' : 'One reviewer';
  const third = teamOf(st) >= 3 ? ' or by consultation with a third reviewer' : T.reviewers > 1 ? ' or by a third reviewer' : '';
  const p = [];
  const reg = T.reg && (!T.regOptional || String(st.regId || '').trim())
    ? ` The protocol was registered in ${String(st.regId || '').trim().startsWith('http') ? 'the Open Science Framework' : T.reg} (${B(st.regId, 'registration number')}).`
    : T.reg ? ` [An a priori protocol was developed${MO.id === 'jbi' ? ' following the JBI template' : ''}; registration: …]` : '';
  p.push(`This ${T.en.toLowerCase()} was conducted ${MO.en ? `in accordance with the ${MO.en}${MO.id === 'jbi' ? ` (${MO.cite})` : ''} ` : ''}and reported according to the ${T.guide} ${T.guide === 'PRISMA-ScR' ? 'checklist' : 'guidelines'}.` + reg);
  p.push(`Eligibility criteria were defined using the ${fw.name} framework. Studies were included if they met the following criteria: ${inc.length ? inc.join('; ') : '[inclusion criteria]'}. Studies were excluded if they were: ${exc.length ? exc.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join('; ') : '[exclusion criteria]'}.`);
  p.push(`A literature search was conducted in ${dbNames} ${yr}; the last search was run on ${date}. The search combined free-text terms and controlled vocabulary (MeSH) for ${listEn(fw.parts.filter((x) => x.search).map((x) => x.l.split('(')[1] ? x.l.split('(')[1].replace(')', '') : x.k))}. The full search strategy for each database is provided in Appendix [X]. Reference lists of included studies were also screened.`);
  if (type !== 'nr') p.push(`Records were imported into [Zotero / Rayyan], and duplicates were removed. ${n} independently screened titles and abstracts, then full texts, against the eligibility criteria; disagreements were resolved by discussion${third}.`);
  p.push(`${n === 'Two reviewers' ? 'Data were extracted by one reviewer and checked by a second' : 'Data were extracted'} using a piloted extraction form that collected ${(EXTRACT[type === 'ur' ? 'ur' : st.fw] || EXTRACT.pico).slice(0, 7).map((x) => x.replace(/ \(.*\)/, '').toLowerCase()).join(', ')}.`);
  if (MO.appraisal === 'required') p.push(`The methodological quality / risk of bias of included studies was assessed using ${tool}.`);
  if (MO.appraisal === 'optional') p.push(usedTools.length ? `Although not required for scoping reviews, the included sources were appraised using ${tool}.` : 'Consistent with scoping review methodology, a formal critical appraisal of included sources was not performed.');
  p.push({
    narrative: 'Owing to heterogeneity in study designs and outcomes, findings were synthesised narratively following the Synthesis Without Meta-analysis (SWiM) guideline.',
    meta: 'Where at least two studies reported the same outcome for the same comparison, results were pooled using a random-effects model in [RevMan / R]. Heterogeneity was assessed with the I² statistic. [Effect measure: risk ratio / mean difference with 95% confidence intervals.]',
    charting: 'Extracted data were charted and summarised descriptively using tables and figures, and mapped against the review questions.',
    narrative_review: 'Findings were organised thematically and summarised narratively.',
    integrative: 'Data from quantitative and qualitative studies were compared, grouped and integrated following the approach of Whittemore and Knafl.',
    umbrella: 'Findings of the included reviews were summarised narratively, and overlap of primary studies across reviews was examined.',
    metaagg: 'Qualitative findings were pooled using the JBI meta-aggregation approach: findings with their illustrations were extracted, assigned a level of credibility, grouped into categories and synthesised; confidence in the synthesised findings was established with ConQual.',
    thematic: 'Findings of qualitative studies were synthesised using thematic synthesis (line-by-line coding, descriptive themes, analytical themes), and confidence in each finding was assessed with GRADE-CERQual.'
  }[MO.synth] || '');
  return p.join('\n\n');
}
function listEn(a) { a = a.filter(Boolean); return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

/* ---------------- defence questions ---------------- */
export function defenseQuestions(type, st = {}) {
  const T = REVIEW_TYPES[type] || REVIEW_TYPES.sr;
  if (isExp(type)) {
    const lab = type === 'lab';
    const q = [
      ['ليش اخترتوا هاي المادة؟ شو الفجوة؟', 'جملتين: شو معروف عنها، وشو اللي لسا مش معروف (مثلاً ما حدا جرّبها على هاي الخلايا أو مع هاد الدوا).'],
      [lab ? 'ليش هاد خط الخلايا بالذات؟' : 'ليش هاد الحيوان وهاد النموذج؟', lab ? 'اربطه بالمرض: نوعه، مستقبلاته (مثلاً triple-negative)، وإنه مستعمل كثير بالدراسات.' : 'اربطه بالمرض: قديش بيشبه الإنسان، ومستعمل بدراسات سابقة، ومتوفر.'],
      ['كيف اخترتوا التراكيز أو الجرعات؟', 'من دراسات سابقة، أو تجربة أولية بتراكيز متدرجة.'],
      ['شو المجموعة الضابطة عندكم؟ وليش؟', lab ? 'خلايا بدون علاج، والمذيب لحاله (DMSO) عشان نتأكد إنه الأثر من المادة مش من المذيب.' : 'مجموعة سليمة، ومجموعة مريضة بدون علاج، وأحياناً دوا معروف للمقارنة.'],
      ['كم مرة عدتوا التجربة؟', 'تلات تجارب مستقلة على الأقل، وكل تركيز بأكثر من بئر.'],
      ['أي اختبار إحصائي استعملتوا وليش؟', 't-test بين مجموعتين، وone-way ANOVA لأكثر، والدلالة عند p < 0.05.'],
      lab ? ['شو بيقيس الـ MTT بالزبط؟', 'نشاط إنزيمات الميتوكوندريا بالخلايا الحية (بتحوّل MTT لـ formazan بنفسجي)، فهو مؤشر غير مباشر لعدد الخلايا الحية.'] : ['كيف حسبتوا عدد الحيوانات؟', 'من دراسات سابقة، أو معادلة Mead (resource equation)، مع أقل عدد ممكن حسب مبدأ 3Rs.'],
      ['شو أهم limitation عندكم؟', lab ? 'in vitro ما بتمثل الجسم كامل؛ والخطوة الجاية in vivo.' : 'العدد، المدة، والفرق بين الحيوان والإنسان.'],
      ...(st.protocolOnly ? [['ليش ما في نتائج؟', 'جملة صادقة عن ظروف الحرب وإغلاق المختبرات، وإنه البروتوكول جاهز للتنفيذ.']] : [['شو الجديد اللي طلع معكم؟', 'أهم رقم بجملة وحدة، ولمين بيفيد.']])
    ];
    if (type === 'animal') q.push(['أخدتوا موافقة أخلاقيات؟', 'اذكروا اللجنة ورقم الموافقة، وكيف قللتوا ألم الحيوانات.']);
    return q;
  }
  const MO = methodOf({ ...st, type });
  const q = [
    ['ليش اخترت هاد الموضوع؟ شو الفجوة؟', 'جاوب بالفجوة: «ما في مراجعة حديثة عن…» أو «النتائج متضاربة…». خلّيها جملتين.'],
    [`ليش ${T.en} وما عملت نوع تاني؟`, `ارجع لهدفك: «${T.when}»`],
    ['ليش هاي قواعد البيانات بالذات؟', 'PubMed أساس الأدبيات الطبية، وEurope PMC بيغطي أكثر منه، وCochrane للتجارب، وGoogle Scholar وClinicalTrials.gov للأدبيات الرمادية — وكلها مجانية. واذكر إنه غياب Scopus/Embase limitation.'],
    ['ليش حصرت بالإنجليزي؟ ألا بيعمل انحياز؟', 'آه، language bias، وذكرته بالـ limitations. السبب عملي (الترجمة)، والأدلة بتقول أثره محدود غالباً.'],
    ['ليش هاي السنين؟', 'اربطها بحدث: موافقة الدوا، إرشادات جديدة، أو تحديث آخر مراجعة.'],
    ['كيف تأكدت إنك ما فوّتت دراسات؟', 'مرادفات + MeSH لكل مفهوم، بحث بأكثر من قاعدة، وفحص مراجع الدراسات المشمولة.'],
    ['مين فرز معك؟ وشو عملتوا لما اختلفتوا؟', 'شخصين لحالهم، وبعدين مقارنة، والخلاف بالنقاش أو بشخص ثالث (المشرف).'],
    ['شو أكثر سبب استبعدت فيه دراسات؟', 'ارجع لرسمة PRISMA واحفظ أكبر رقمين.'],
    ['شو أهم limitation بشغلك؟', 'اختار وحدة حقيقية (عدد الدراسات، جودتها، اللغة، مراجع واحد) وقلّ كيف قلّلت أثرها.'],
    ['شو الجديد اللي أضافته مراجعتك؟', 'جملة وحدة: أهم نتيجة + لمين بتفيد (صيادلة، أطباء، باحثين).'],
    ['لو بدك تعيد المشروع، شو بتغيّر؟', 'جواب صادق ومهني: قاعدة بيانات زيادة، تسجيل البروتوكول، أو تحليل إضافي.']
  ];
  if (MO.id !== 'none') q.push([`ليش اتبعتوا منهجية ${MO.M.name}؟`, MO.id === 'jbi' ? 'لأنها منهجية معتمدة دولياً ومفصّلة لكل نوع مراجعة، فيها قوالب للبروتوكول وأدوات تقييم لكل تصميم دراسة.' : `لأنها منهجية منشورة ومعتمدة لهالنوع (${MO.cite})، وبتحدد كل خطوة من السؤال للتحليل.`]);
  if (MO.appraisal === 'required') q.push(['ليش اخترت هاي أداة تقييم الجودة؟', MO.id === 'jbi' ? 'لأنها قائمة JBI المخصّصة لتصميم الدراسات اللي شملتها — كل تصميم إله قائمته.' : 'لأنها الأداة المعتمدة لتصميم الدراسات اللي شملتها (مثلاً RoB 2 للتجارب العشوائية).']);
  if (type === 'ma') q.push(['شو معنى I² عندك؟ وليش random-effects؟', 'I² نسبة التباين اللي مش من الصدفة. random-effects لأنه الدراسات مختلفة بالفئة والجرعة، فما بنفترض أثر واحد ثابت.']);
  if (type === 'scr') q.push(['ليش ما قيّمت جودة الدراسات؟', 'لأنه هدف الـ scoping رسم الخريطة مش الحكم على الأدلة، وهاد مذكور بـ JBI وPRISMA-ScR.']);
  if (T.reg) q.push(['سجّلت البروتوكول؟', `إذا آه: اذكر الرقم (${T.reg}). إذا لأ: اعترف واذكره كـ limitation.`]);
  return q;
}

/* the helper's questions and answers moved to helper.js (2026-12-05) */
export { DESIGNS };


/* ---------------- how to write it: the order, who does what, and each section ----------------
   «الآلية»: write while you work, not at the end. Each section has what goes in it, sentence starters in English, a
   rough length, and — where the tool already holds the data — a draft built only from the student's own answers. */
export function writingPlan(st) {
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  if (isExp(type)) {
    const proto = !!st.protocolOnly;
    return [
      { when: 'قبل التجربة', w: 'الفصل الأول والتالت', what: `Introduction (1.1، 1.2، 1.3) والـ Materials and Methods بصيغة المستقبل («Cells will be…»). هاد البروتوكول اللي بتوخدوا عليه موافقة المشرف${type === 'animal' ? ' ولجنة الأخلاقيات' : ''}.` },
      { when: 'بالتوازي', w: 'Literature review', what: 'قسّموا الفصل التاني على الفريق: المرض، الانتشار عالمياً ومحلياً، العلاج، المادة، ودراسات سابقة. كل فقرة إلها مرجع.' },
      proto
        ? { when: 'لما يتأكد إنها بروتوكول', w: 'الخاتمة المتوقعة', what: 'الخاتمة بصيغة «It is expected that…»، وجملة عن ليش ما انعملت التجربة، والتوصيات. وما في Results ولا Discussion.' }
        : { when: 'بعد كل فحص', w: 'Results', what: 'رسمة أو جدول لكل فحص فور ما يخلص، مع عنوان تحته (شو، كم مرة، mean ± SEM). وحوّلوا الـ Methods للماضي.' },
      ...(proto ? [] : [{ when: 'بعد التحليل', w: 'Discussion', what: 'قارنوا كل نتيجة بدراسات سابقة، والآلية المحتملة، والـ limitations.' }]),
      { when: 'بالآخر', w: 'Abstract والملخص العربي', what: 'الملخص بالإنجليزي والعربي آخر إشي، لأنهم ملخص لكل المشروع.' },
      { when: 'قبل التسليم', w: 'المراجع والفحص', what: 'المراجع (Zotero)، الملاحق، و«فحص قبل التسليم» بالأداة: بيلقط الـ DOI المكرر، والأقسام المنسوخة، وخاتمة بدون نتائج.' }
    ];
  }
  const sys = type !== 'nr';
  return [
    { when: 'قبل البحث', w: sys ? 'البروتوكول' : 'خطة قصيرة', what: sys ? 'البروتوكول = Introduction + Methods بصيغة المستقبل («We will search…»). كل اللي عبّيتوه بالأداة لحد خطوة المعايير هو مادته.' : 'خطة قصيرة: الموضوع، الأهداف، ووين رح تبحثوا.' },
    { when: 'بعد البحث والفرز', w: 'Methods + أول Results', what: sys ? 'حوّلوا الـ Methods لصيغة الماضي («We searched…») واكتبوا أول جزء من الـ Results: اختيار الدراسات ورسمة PRISMA.' : 'اكتبوا كيف بحثتوا واخترتوا المصادر.' },
    { when: 'بعد الاستخراج', w: 'الجداول والنتائج', what: `جدول خصائص الدراسات (Table 1)${T.appraisal !== 'none' ? ' وجدول تقييم الجودة' : ''}، وبعدين نتائج كل سؤال.` },
    { when: 'بعد التحليل', w: 'الـ Discussion', what: 'الـ Discussion: شو لقيتوا، كيف بيقارن مع غيركم، نقاط القوة والضعف، وشو بيعني للصيادلة.' },
    { when: 'بالآخر', w: 'Introduction ثم Abstract والعنوان', what: 'ارجعوا للـ Introduction وظبطوها على النتائج، وبعدين الـ Abstract والعنوان — هدول آخر شي، لأنهم ملخص لكل شي.' },
    { when: 'قبل التسليم', w: 'المراجع والملاحق', what: 'المراجع (Zotero)، الملاحق (جمل البحث، جدول الاستخراج، قائمة PRISMA)، وقراءة كاملة من شخص واحد عشان الأسلوب يكون موحّد.' }
  ];
}
export function teamRoles(team, type) {
  const n = Number(team) || 0;
  if (n < 3) return null;
  if (isExp(type)) {
    const r = [['المقدمة والأهداف', 'الفصل الأول: Overview، Justification، Objectives'], ['Literature review (المرض)', 'الآلية المرضية، الانتشار عالمياً ومحلياً، العلاج'], ['Literature review (المادة)', 'المادة، آلية عملها، والدراسات السابقة'], ['المختبر والـ Methods', 'التجارب، جداول المواد والأجهزة، والفصل التالت'], ['النتائج والإحصاء', 'الرسومات، الجداول، والتحليل'], ['المراجع والمراجعة النهائية', 'Zotero، الملخصين، والفحص قبل التسليم']];
    return r.slice(0, Math.min(6, n));
  }
  const r = [
    ['المقدمة والخلفية', 'بيقرا مراجعات سابقة وبيكتب ليش البحث مهم والفجوة'],
    ['البحث والـ Methods', 'جمل البحث، تسجيل الأرقام، رسمة PRISMA، وفقرة الـ Methods'],
    ['النتائج والجداول', 'Table 1، جدول الجودة، ونتائج كل سؤال'],
    ['النقاش والخاتمة', 'مقارنة مع الأدبيات، الـ limitations، والتوصيات'],
    ['المراجع والتنسيق', 'Zotero، الملاحق، وتوحيد الأسلوب والتنسيق'],
    ['المراجعة النهائية', 'بيقرا كل شي كأنه المشرف — وبيكتب الـ Abstract']
  ];
  return n >= 6 ? r : n >= 4 ? r.slice(0, 4).concat([['المراجع والملخص', 'Zotero، الملاحق، والـ Abstract بالآخر']]) : [r[0], ['البحث والنتائج', 'Methods، PRISMA، والجداول'], ['النقاش والمراجع', 'Discussion، limitations، Zotero']];
}

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

/* the chapters of a lab or animal project, as in the faculty's projects (2026-12-05) */
function expSections(st, intro) {
  const type = st.type;
  const fw = FRAMEWORKS[type];
  const v = (st.q && st.q[type]) || {};
  const proto = !!st.protocolOnly;
  const lab = type === 'lab';
  const L = [];
  L.push({ h: 'Title', target: '١٠–٢٠ كلمة', what: ['المادة + الخلايا أو الحيوانات + شو بتقيس', 'بدون «A Study» بالآخر'], starters: [], draft: st.title ? '' : fw.title(v), mistakes: ['اختصارات بالعنوان', 'عنوان أكبر من التجربة («… for cancer treatment»)'] });
  L.push({ h: 'Abstract', target: '٢٥٠–٣٠٠ كلمة', what: ['Background', 'Objective', 'Methods: الخلايا أو الحيوانات، العلاج، الفحوصات', proto ? 'Expected outcomes (ما في نتائج لسا)' : 'Results بالأرقام', 'Conclusion', 'Keywords'], starters: ['This study aimed to…', proto ? 'It is expected that…' : 'The combined treatment reduced… by …%.'], draft: '', mistakes: proto ? ['نتائج بالملخص والتجربة ما انعملت'] : ['ما في أرقام بالنتائج', 'استنتاج أكبر من التجربة'] });
  L.push(intro);
  L.push({ h: 'Literature review', target: '٣٠٠٠–٦٠٠٠ كلمة', what: lab
    ? ['2.1 النسيج أو العضو الطبيعي', '2.2 الآلية المرضية (Pathogenesis)', '2.3 الانتشار: عالمياً ومحلياً', '2.4 عوامل الخطر، التشخيص، والعلاج الحالي', '2.5 خط الخلايا وليش اخترتوه', '2.6 المادة: مصدرها، تركيبها، آلية عملها', '2.7 دراسات سابقة على نفس المادة والخلايا']
    : ['2.1 الفسيولوجيا الطبيعية', '2.2 الآلية المرضية', '2.3 الانتشار: عالمياً ومحلياً', '2.4 عوامل الخطر والمضاعفات والعلاج الحالي', '2.5 المادة أو العلاج: مصدره، تركيبه، آلية عمله', '2.6 النموذج الحيواني وكيف بينعمل المرض', '2.7 دراسات سابقة على الحيوانات والبشر'],
    starters: ['According to the World Health Organization (WHO), …', 'In the Gaza Strip, …', 'Previous studies have shown that…'], draft: '', mistakes: ['فقرات منسوخة بدون مرجع', 'معلومات عامة كثير وما في دراسات سابقة على نفس المادة', 'روابط share.google أو صور بدون مصدر'] });
  L.push({ h: 'Materials and Methods', target: '١٠٠٠–٢٠٠٠ كلمة + جداول', what: lab
    ? ['3.1 Materials: الأجهزة، المواد الكيميائية، المستهلكات، وخطوط الخلايا (جدول لكل وحدة مع الشركة المصنعة)', '3.2 Methods: Study design، Study duration، Setting', '3.3 Methodology: زراعة الخلايا، تحضير العلاج، وكل فحص بخطواته', '3.4 Data analysis']
    : ['3.1 Study design، Study duration، Setting', '3.2 Sample size وتوزيع المجموعات', '3.3 Ethical consideration', '3.4 تحضير العلاج والجرعات', '3.5 جمع العينات والفحوصات (مع القيم المرجعية)', '3.6 Statistical analysis'],
    starters: [proto ? 'Cells will be cultured in…' : 'Cells were cultured in…', proto ? 'Data will be analysed using…' : 'Data were analysed using…'], draft: methodsDraft(st), mistakes: ['أقسام منسوخة من مشروع تاني (مادة أو فحص مش بمشروعكم)', proto ? 'خليط «will be» و«was»' : 'المنهجية لسا بصيغة «will be»', 'اختبار إحصائي مش مناسب (Chi-square لأرقام)'] });
  if (!proto) {
    L.push({ h: 'Results', target: 'قسم لكل هدف خاص', what: ['4.1، 4.2… قسم لكل هدف خاص بنفس الترتيب', 'رسمة أو جدول لكل فحص، وتحت كل رسمة: شو، كم مرة، mean ± SEM', 'الأرقام بالنص لازم تطابق الرسمة'], starters: ['To determine…, cells were treated with… for … days.', 'As shown in Figure 4.1, …'], draft: '', mistakes: ['«significant» بدون p-value', 'رقم بالنص عكس الرسمة', 'تفسير ونقاش بقسم النتائج'] });
    L.push({ h: 'Discussion', target: '١٠٠٠–١٥٠٠ كلمة', what: ['أهم نتيجة بجملتين', 'قارنوها بدراسات سابقة (متفقة أو مختلفة وليش)', 'الآلية المحتملة', 'Limitations: in vitro، عدد التجارب، حجم العينة'], starters: ['In the present study, …', 'Similarly, X et al. (2020) reported…', 'In contrast, …'], draft: '', mistakes: ['نقاش عام بدون نتائجكم', 'ما في limitations'] });
  }
  L.push({ h: proto ? 'Conclusion and Recommendations (expected outcomes)' : 'Conclusion and Recommendations', target: 'صفحة', what: proto
    ? ['شو بتتوقعوا تلاقوا، بصيغة «It is expected…»', 'ليش ما انعملت التجربة (ظروف الحرب، إغلاق المختبرات)', 'توصيات: تنفيذ التجربة لما تصير ممكنة، ودراسات لاحقة']
    : ['Conclusion: نقطة لكل هدف خاص', 'Recommendations: in vivo، تراكيز أو مدد تانية، أنواع خلايا أو أمراض تانية'],
    starters: proto ? ['It is expected that…', 'Owing to the current circumstances, the experimental part could not be conducted…'] : ['This study demonstrated that…', 'Further in vivo studies are recommended…'], draft: '', mistakes: proto ? ['خاتمة بتحكي عن نتائج («effective»، «safe») والتجربة ما انعملت — أخطر غلطة شفناها بمشاريع الكلية'] : ['استنتاج ما إله نتيجة بتدعمه', 'توصيات عامة ما إلها علاقة بالتجربة'] });
  L.push({ h: 'References', target: '—', what: ['نمط واحد من الأول للآخر', 'كل مرجع إله DOI صح (افحصوه على doi.org)', 'Zotero بيرقّم لحاله'], starters: [], draft: '', mistakes: ['نفس الـ DOI لكذا مرجع مختلف', 'روابط Google بدل مراجع', 'أنماط مخلوطة'] });
  L.push({ h: 'Appendix', target: '—', what: lab ? ['صور الأجهزة والمستهلكات', 'جداول القراءات الخام'] : ['جداول تسجيل الحيوانات (الوزن، القياسات)', 'نسخة موافقة لجنة الأخلاقيات'], starters: [], draft: '', mistakes: ['جداول من مشروع تاني (متل HCV بمشروع سكري)'] });
  return L;
}
export function sections(st, m) {
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  const MO = methodOf(st);
  const fw = FRAMEWORKS[st.fw] || FRAMEWORKS[T.fw[0]];
  const v = (st.q && st.q[st.fw]) || {};
  const question = fw.q(v);
  const verb = { scr: 'map the available evidence on', nr: 'summarise the current evidence on', qes: 'synthesise the qualitative evidence on', ur: 'summarise the findings of systematic reviews on', ir: 'integrate quantitative and qualitative evidence on' }[type] || 'evaluate the evidence on';
  const topic = String(st.title || '').replace(/\s*(?::|\s[–—]\s).*$/, '').trim() || '[topic]';   // a hyphen inside «Drug–Drug» is not the end of the title
  const lowTopic = topic.split(' ').map((w) => (/[A-Z].*[A-Z0-9]|\d/.test(w) ? w : w.toLowerCase())).join(' ');   // keep «SGLT2», «HIV»
  const objective = `The objective of this ${T.en.toLowerCase()} is to ${verb} ${lowTopic}. Review question: ${question}`;
  const dbs = (m.dbs || []).map((d) => `${DATABASES[d.name] ? DATABASES[d.name].name : d.name} (n = ${d.n})`);
  const selection = m.identified
    ? `The search identified ${m.identified} records (${dbs.join('; ')}). After removing ${Number((st.prisma || {}).dup) || 0} duplicates, ${m.screened} records were screened by title and abstract, of which ${Number((st.prisma || {}).exTA) || 0} were excluded. ${m.assessed} full-text reports were assessed for eligibility${m.reasons.length ? `, and ${m.exFT} were excluded (${m.reasons.map((r) => `${String(r.why).toLowerCase()}, n = ${r.n}`).join('; ')})` : ''}. ${m.fromOther ? `${m.fromOther} further ${m.fromOther === 1 ? 'study was' : 'studies were'} identified through other methods. ` : ''}Finally, ${m.included} ${type === 'scr' ? 'sources of evidence' : 'studies'} were included in this review (Figure 1).`
    : '';
  const studies = st.studies || [];
  const rated = studies.filter((x) => TOOLS[x.tool] && (x.ans || []).filter(Boolean).length >= TOOLS[x.tool].items.length);
  const quality = rated.length
    ? `${rated.length} included ${rated.length === 1 ? 'study was' : 'studies were'} appraised. ` + Object.entries(rated.reduce((a, x) => { const j = String(TOOLS[x.tool].overall(x.ans, TOOLS[x.tool].items)).split(' (')[0]; a[j] = (a[j] || 0) + 1; return a; }, {})).map(([j, n]) => `${n} (${pct(n, rated.length)}%) ${j.toLowerCase()}`).join(', ') + '. [Describe the most common weaknesses.]'
    : '';
  const L = [];
  // the faculty's template (2026-12-05, from its past projects): front pages, then 1.1 Overview, 1.2 Justification, 1.3 Objectives
  const ob = objectivesOf(st);
  const objText = `1.3.1 General objective\n${ob.gen}\n\n1.3.2 Specific objectives\n${ob.spec.map((x, i) => `${i + 1}. ${x}`).join('\n')}`;
  L.push({ h: 'Front matter', target: 'قبل الفصل الأول', what: ['الغلاف بقالب الكلية (ملف Word بيعمله من الأداة)', 'إقرار بالعربي + Declaration بالإنجليزي', 'Dedication (إهداء) وAcknowledgements', 'Table of contents، List of tables، List of figures، List of abbreviations', 'Abstract بالإنجليزي + الملخص بالعربي'], starters: [], draft: '', mistakes: ['الملخص العربي حروفه مخربطة بالـ PDF: صدّروا من Word (Save as PDF) والخطوط مضمّنة', 'اختصارات بالقائمة مش مستعملة أو شرحها غلط', 'أرقام الصفحات بالفهرس مش مطابقة'] });
  const intro = { h: 'Introduction', target: '٨٠٠–١٢٠٠ كلمة', what: ['1.1 Overview: المشكلة وحجمها (أرقام من WHO أو دراسات)', '1.2 Justification: ليش المشروع لازم، عالمياً ومحلياً (فلسطين وغزة)', '1.3 Objectives: هدف عام (1.3.1) وأهداف خاصة (1.3.2)'], starters: ['[Problem] is a major public health concern, affecting…', 'In Palestine, …', 'To date, no study has…'], draft: objText, mistakes: ['مقدمة طويلة كأنها كتاب', 'ما في فجوة واضحة', 'أهداف خاصة ما إلها فحص أو قسم بالنتائج'] };
  if (isExp(type)) return L.concat(expSections(st, intro));
  L.push({ h: 'Title', target: '١٠–٢٠ كلمة', what: ['المفاهيم الأساسية من سؤالك', `نوع المراجعة بعد النقطتين: «${TITLE_TAIL[type] || ''}»`], starters: [], draft: st.title ? '' : fw.title(v, TITLE_TAIL[type]), mistakes: ['اختصارات بالعنوان', 'عنوان سؤال («Does…?»)'] });
  L.push({ h: 'Abstract', target: '٢٥٠–٣٠٠ كلمة', what: ['Background (جملتين)', 'Objective', 'Methods: القواعد، التواريخ، المعايير، الأداة', 'Results: عدد الدراسات وأهم النتائج بالأرقام', 'Conclusion: جملة بتجاوب السؤال'], starters: ['This review aimed to…', 'A total of N studies were included…', 'These findings suggest that…'], draft: `Background: [1–2 sentences].\nObjective: ${objective.split(' Review question')[0]}\nMethods: ${MO.en ? `Following the ${MO.en}, we ` : 'We '}searched ${dbs.length ? (m.dbs.map((d) => DATABASES[d.name] ? DATABASES[d.name].name : d.name).join(', ')) : '[databases]'}${st.searchDate ? ` up to ${st.searchDate}` : ''}.\nResults: ${m.included ? `${m.included} ${type === 'scr' ? 'sources' : 'studies'} were included.` : '[N studies were included.]'} [Main findings with numbers.]\nConclusion: [One sentence that answers the question.]`, mistakes: ['ما في أرقام بالنتائج', 'استنتاج أكبر من الأدلة'] });
  L.push({ ...intro, what: intro.what.concat(['شو المراجعات السابقة، وليش مراجعتكم لازمة']), starters: intro.starters.concat(['Previous reviews have focused on…; however, …', objective]), mistakes: intro.mistakes.concat(['ما ذكرتوا المراجعات السابقة']) });
  if (type === 'nr') L.push({ h: 'Methods (literature search)', target: '١٥٠–٣٠٠ كلمة', what: ['وين بحثتوا (القواعد)', 'بأي كلمات وأي سنين', 'كيف اخترتوا المصادر', 'SANRA كقائمة جودة'], starters: ['A literature search was conducted in…', 'Sources were selected for their relevance to…'], draft: methodsDraft(st), mistakes: ['ما في ولا جملة عن طريقة البحث — هاد أكثر شي ناقص بالمراجعات السردية بالكلية'] });
  if (type !== 'nr') L.push({ h: 'Methods', target: '٨٠٠–١٢٠٠ كلمة', what: ['Protocol and registration', 'Eligibility criteria', 'Information sources + search strategy (الجملة الكاملة بالملحق)', 'Selection process (مين فرز وكيف)', 'Data extraction', MO.appraisal === 'required' ? 'Quality / risk of bias assessment' : MO.appraisal === 'optional' ? 'Quality assessment (إذا عملتوه — أو جملة إنه ما انعمل ومش مطلوب)' : '', 'Synthesis'].filter(Boolean), starters: ['We searched … from … to …', 'Two reviewers independently screened…', 'Disagreements were resolved by…'], draft: methodsDraft(st), mistakes: ['ما في تاريخ البحث', 'ما ذكرتوا إنه شخصين فرزوا', 'جملة البحث الكاملة مش بالملحق'] });
  if (type !== 'nr') L.push({ h: 'Results', target: '١٠٠٠–١٥٠٠ كلمة + جداول', what: ['Study selection + رسمة PRISMA (Figure 1)', 'Characteristics of included studies (Table 1)', MO.appraisal === 'required' ? 'Quality / risk of bias (Table 2)' : MO.appraisal === 'optional' ? 'Quality (Table 2) — بس إذا قيّمتوا، لأنه اختياري لنوعكم' : '', 'النتائج حسب كل سؤال أو موضوع'].filter(Boolean), starters: ['The characteristics of the included studies are summarised in Table 1.', 'Most studies were conducted in…', 'N studies reported…'], draft: [selection, quality].filter(Boolean).join('\n\n'), mistakes: ['نقاش وتفسير بقسم النتائج', 'تكرار الجدول بالكلام'] });
  else L.push({ h: 'Body', target: 'قسم لكل محور', what: ['عنوان فرعي لكل محور من أهدافكم', 'لكل محور: شو الأدلة، وين متفقين ووين مختلفين'], starters: ['Evidence on … is limited to…', 'In contrast, …'], draft: '', mistakes: ['ترتيب عشوائي بدون محاور'] });
  L.push({ h: 'Discussion', target: '١٠٠٠–١٥٠٠ كلمة', what: ['ملخص أهم النتائج (فقرة)', 'مقارنة مع مراجعات ودراسات تانية', 'تفسير: ليش طلعت هيك؟', 'Strengths and limitations', 'Implications للممارسة والبحث'], starters: ['This review found that…', 'These findings are consistent with…', 'A possible explanation is…', 'This review has several limitations. First, …', 'Pharmacists should…'], draft: '', mistakes: ['تكرار النتائج بنفس الكلام', 'نسيان الـ limitations', 'توصيات ما إلها علاقة بالنتائج'] });
  L.push({ h: 'Conclusion', target: 'فقرة وحدة', what: ['جواب مباشر على سؤال المراجعة', 'أهم توصية'], starters: ['In conclusion, …'], draft: '', mistakes: ['معلومات جديدة ما انذكرت قبل'] });
  L.push({ h: 'References', target: '—', what: ['بنفس النمط من الأول للآخر (Vancouver غالباً للصيدلة)', 'Zotero مع إضافة Word بيعملها لحاله'], starters: [], draft: '', mistakes: ['أنماط مخلوطة', 'مراجع مش موجودة بالنص'] });
  if (type !== 'nr') L.push({ h: 'Appendices', target: '—', what: ['جملة البحث الكاملة لكل قاعدة بيانات (موجودة بـ «ملف مشروعي»)', 'نموذج الاستخراج', 'قائمة الدراسات المستبعدة مع الأسباب', `قائمة ${T.guide} معبّاة`], starters: [], draft: '', mistakes: [] });
  return L;
}
