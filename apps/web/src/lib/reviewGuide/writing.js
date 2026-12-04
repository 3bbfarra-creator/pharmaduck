/* «مساعد مشروع التخرج»: extraction templates, how to synthesise, what goes in each chapter, the methods draft built from
   the student's own answers, defence questions, and the questions-and-answers helper. */
import { REVIEW_TYPES, FRAMEWORKS, TITLE_TAIL, DESIGNS } from './types.js';
import { TOOLS } from './appraisal.js';
import { DATABASES } from './search.js';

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

/* ---------------- the methods draft, built only from the student's answers ----------------
   missing pieces stay as [brackets] so nothing is invented */
export function methodsDraft(st) {
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  const fw = FRAMEWORKS[st.fw] || FRAMEWORKS.pico;
  const B = (x, y) => (String(x || '').trim() ? String(x).trim() : `[${y}]`);
  const dbs = (st.prisma && st.prisma.dbs || []).filter((d) => d.name);
  const dbNames = dbs.length ? listEn(dbs.map((d) => (DATABASES[d.name] ? DATABASES[d.name].name : d.name))) : '[databases]';
  const date = B(st.searchDate, 'date of last search');
  const yr = st.crit && (st.crit.from || st.crit.to) ? `from ${st.crit.from || 'inception'} to ${st.crit.to || 'the date of search'}` : '[with no date restriction / from YEAR to YEAR]';
  const inc = (st.crit && st.crit.inc || []).filter(Boolean);
  const exc = (st.crit && st.crit.exc || []).filter(Boolean);
  const tool = st.tool && TOOLS[st.tool] ? `the ${TOOLS[st.tool].full} (${TOOLS[st.tool].name})` : '[appraisal tool]';
  const n = T.reviewers > 1 || (st.team || 0) > 1 ? 'Two reviewers' : 'One reviewer';
  const third = (st.team || 0) >= 3 ? ' or by consultation with a third reviewer' : T.reviewers > 1 ? ' or by a third reviewer' : '';
  const p = [];
  const reg = T.reg && (!T.regOptional || String(st.regId || '').trim())
    ? ` The protocol was registered in ${String(st.regId || '').trim().startsWith('http') ? 'the Open Science Framework' : T.reg} (${B(st.regId, 'registration number')}).`
    : T.reg ? ' [An a priori protocol was developed following the JBI template; registration: …]' : '';
  p.push(`This ${T.en.toLowerCase()} was conducted ${T.method ? `in accordance with the ${T.method} (JBI Manual for Evidence Synthesis) ` : ''}and reported according to the ${T.guide} ${T.guide === 'PRISMA-ScR' ? 'checklist' : 'guidelines'}.` + reg);
  p.push(`Eligibility criteria were defined using the ${fw.name} framework. Studies were included if they met the following criteria: ${inc.length ? inc.join('; ') : '[inclusion criteria]'}. Studies were excluded if they were: ${exc.length ? exc.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join('; ') : '[exclusion criteria]'}.`);
  p.push(`A literature search was conducted in ${dbNames} ${yr}; the last search was run on ${date}. The search combined free-text terms and controlled vocabulary (MeSH) for ${listEn(fw.parts.filter((x) => x.search).map((x) => x.l.split('(')[1] ? x.l.split('(')[1].replace(')', '') : x.k))}. The full search strategy for each database is provided in Appendix [X]. Reference lists of included studies were also screened.`);
  if (type !== 'nr') p.push(`Records were imported into [Zotero / Rayyan], and duplicates were removed. ${n} independently screened titles and abstracts, then full texts, against the eligibility criteria; disagreements were resolved by discussion${third}.`);
  p.push(`${n === 'Two reviewers' ? 'Data were extracted by one reviewer and checked by a second' : 'Data were extracted'} using a piloted extraction form that collected ${(EXTRACT[type === 'ur' ? 'ur' : st.fw] || EXTRACT.pico).slice(0, 7).map((x) => x.replace(/ \(.*\)/, '').toLowerCase()).join(', ')}.`);
  if (T.appraisal === 'required') p.push(`The methodological quality / risk of bias of included studies was assessed using ${tool}.`);
  if (T.appraisal === 'optional') p.push('Consistent with scoping review methodology, a formal critical appraisal of included sources was not performed.');
  p.push({
    narrative: 'Owing to heterogeneity in study designs and outcomes, findings were synthesised narratively following the Synthesis Without Meta-analysis (SWiM) guideline.',
    meta: 'Where at least two studies reported the same outcome for the same comparison, results were pooled using a random-effects model in [RevMan / R]. Heterogeneity was assessed with the I² statistic. [Effect measure: risk ratio / mean difference with 95% confidence intervals.]',
    charting: 'Extracted data were charted and summarised descriptively using tables and figures, and mapped against the review questions.',
    narrative_review: 'Findings were organised thematically and summarised narratively.',
    integrative: 'Data from quantitative and qualitative studies were compared, grouped and integrated following the approach of Whittemore and Knafl.',
    umbrella: 'Findings of the included reviews were summarised narratively, and overlap of primary studies across reviews was examined.',
    thematic: 'Findings of qualitative studies were synthesised using thematic synthesis (line-by-line coding, descriptive themes, analytical themes), and confidence in each finding was assessed with GRADE-CERQual.'
  }[T.synth]);
  return p.join('\n\n');
}
function listEn(a) { a = a.filter(Boolean); return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

/* ---------------- defence questions ---------------- */
export function defenseQuestions(type) {
  const T = REVIEW_TYPES[type] || REVIEW_TYPES.sr;
  const q = [
    ['ليش اخترت هاد الموضوع؟ شو الفجوة؟', 'جاوب بالفجوة: «ما في مراجعة حديثة عن…» أو «النتائج متضاربة…». خلّيها جملتين.'],
    [`ليش ${T.en} وما عملت نوع تاني؟`, `ارجع لهدفك: «${T.when}»`],
    ['ليش هاي قواعد البيانات بالذات؟', 'PubMed للأدبيات الطبية + قاعدة متعددة التخصصات (Scopus) + مصدر للأدبيات الرمادية. واعترف بالمحدودية إذا ما كان عندك وصول.'],
    ['ليش حصرت بالإنجليزي؟ ألا بيعمل انحياز؟', 'آه، language bias، وذكرته بالـ limitations. السبب عملي (الترجمة)، والأدلة بتقول أثره محدود غالباً.'],
    ['ليش هاي السنين؟', 'اربطها بحدث: موافقة الدوا، إرشادات جديدة، أو تحديث آخر مراجعة.'],
    ['كيف تأكدت إنك ما فوّتت دراسات؟', 'مرادفات + MeSH لكل مفهوم، بحث بأكثر من قاعدة، وفحص مراجع الدراسات المشمولة.'],
    ['مين فرز معك؟ وشو عملتوا لما اختلفتوا؟', 'شخصين لحالهم، وبعدين مقارنة، والخلاف بالنقاش أو بشخص ثالث (المشرف).'],
    ['شو أكثر سبب استبعدت فيه دراسات؟', 'ارجع لرسمة PRISMA واحفظ أكبر رقمين.'],
    ['شو أهم limitation بشغلك؟', 'اختار وحدة حقيقية (عدد الدراسات، جودتها، اللغة، مراجع واحد) وقلّ كيف قلّلت أثرها.'],
    ['شو الجديد اللي أضافته مراجعتك؟', 'جملة وحدة: أهم نتيجة + لمين بتفيد (صيادلة، أطباء، باحثين).'],
    ['لو بدك تعيد المشروع، شو بتغيّر؟', 'جواب صادق ومهني: قاعدة بيانات زيادة، تسجيل البروتوكول، أو تحليل إضافي.']
  ];
  if (T.method && /JBI/.test(T.method)) q.push(['ليش اتبعتوا منهجية JBI؟', 'لأنها منهجية معتمدة دولياً ومفصّلة لكل نوع مراجعة، وفيها قوالب للبروتوكول وأدوات تقييم لكل تصميم دراسة، وهي المعتمدة بالكلية.']);
  if (T.appraisal === 'required') q.push(['ليش اخترت هاي أداة تقييم الجودة؟', 'لأنها قائمة JBI المخصّصة لتصميم الدراسات اللي شملتها — كل تصميم إله قائمته.']);
  if (type === 'ma') q.push(['شو معنى I² عندك؟ وليش random-effects؟', 'I² نسبة التباين اللي مش من الصدفة. random-effects لأنه الدراسات مختلفة بالفئة والجرعة، فما بنفترض أثر واحد ثابت.']);
  if (type === 'scr') q.push(['ليش ما قيّمت جودة الدراسات؟', 'لأنه هدف الـ scoping رسم الخريطة مش الحكم على الأدلة، وهاد مذكور بـ JBI وPRISMA-ScR.']);
  if (T.reg) q.push(['سجّلت البروتوكول؟', `إذا آه: اذكر الرقم (${T.reg}). إذا لأ: اعترف واذكره كـ limitation.`]);
  return q;
}

/* ---------------- the helper: questions students ask, matched by words ----------------
   k = Arabic and English words that point to the answer */
export const FAQ = [
  { k: 'فرق systematic scoping نوع منهجية استكشافية difference سستماتيك سيستماتيك سكوبنج سكوبينج', q: 'شو الفرق بين systematic وscoping؟', a: 'الـ systematic بتجاوب سؤال ضيّق وبتحكم على الأدلة (مع تقييم جودة). الـ scoping بترسم خريطة لموضوع واسع وبتطلع الفجوات، وتقييم الجودة فيها اختياري. إذا سؤالك فيه «أحسن من / بيقلّل / بيزيد» غالباً systematic.' },
  { k: 'كم دراسة لازم عدد قليل minimum number studies', q: 'كم دراسة لازم يكون عندي؟', a: 'ما في رقم رسمي. مراجعة منهجية فيها ٥–٢٠ دراسة طبيعية لمشروع تخرج. أقل من ٣ ضعيف، وأكثر من ٤٠ تعب كثير. إذا قليل: وسّع السنين أو المرادفات. إذا كثير: ضيّق الفئة أو التدخّل.' },
  { k: 'مكرر duplicate حذف zotero rayyan', q: 'كيف أحذف المكرر؟', a: 'صدّر النتائج من كل قاعدة بصيغة RIS، وحطها بـ Zotero أو Rayyan (مجانيين). Rayyan بيلقط المكرر لحاله وبيخليك تفرز أنت وزميلك كل واحد لحاله. سجّل كم مكرر انحذف — بتحتاجه لرسمة PRISMA.' },
  { k: 'rayyan فرز screening برنامج', q: 'شو هو Rayyan؟', a: 'موقع مجاني (rayyan.ai) لفرز الدراسات. بترفع النتائج، وبتفرز بـ include / exclude / maybe، وكل مراجع ما بيشوف قرار التاني (blind) لحد ما تخلصوا وتقارنوا.' },
  { k: 'mesh مصطلح كلمات مفتاحية keywords', q: 'شو هي MeSH؟', a: 'قاموس PubMed الرسمي: كل مقال بيتعلّم بمصطلحات موحدة. البحث بـ MeSH بيجيب مقالات حتى لو الكاتب استعمل كلمة تانية. الأحسن تدمج MeSH مع كلمات حرّة (tiab) — الأداة بتعمل هاد لحالها.' },
  { k: 'and or not ربط boolean', q: 'متى بستعمل AND ومتى OR؟', a: 'OR بين المرادفات (نفس المفهوم) — بتوسّع. AND بين المفاهيم المختلفة — بتضيّق. مثال: (diabetes OR T2DM) AND (metformin OR glucophage).' },
  { k: 'نجمة truncation * جذر', q: 'شو بتعمل النجمة *؟', a: 'بتجيب كل الكلمات اللي بتبلش بنفس الجذر: pharmacist* = pharmacist, pharmacists. لا تقصّرها كثير (pharm* بتجيب pharmacy وpharmacology وكل شي).' },
  { k: 'prospero تسجيل بروتوكول registration osf protocol بسجل اسجل سجل', q: 'لازم أسجّل البروتوكول؟', a: 'للمراجعة المنهجية: مستحسن جداً على PROSPERO (مجاني، قبل ما تبلش الفرز). الـ scoping ما بتنقبل بـ PROSPERO — سجّلها على OSF. إذا ما سجّلت، اذكره كـ limitation.' },
  { k: 'قواعد بيانات databases وين ابحث scopus pubmed', q: 'بأي قواعد بيانات لازم أبحث؟', a: 'على الأقل اثنتين. PubMed مجاني وأساسي. Scopus أو Web of Science إذا الجامعة مشتركة. Cochrane Library للتجارب. Google Scholar كمصدر إضافي (أول ١٠٠–٢٠٠ نتيجة) مش كقاعدة أساسية.' },
  { k: 'google scholar', q: 'بقدر أعتمد على Google Scholar؟', a: 'كمصدر إضافي آه، كأساسي لأ: نتائجه مش قابلة للتكرار، وما فيه فلاتر دقيقة، والبحث محدود بالطول. افحص أول ١٠٠–٢٠٠ نتيجة واذكر هاد بالـ methods.' },
  { k: 'جودة تقييم risk bias اداة quality appraisal', q: 'أي أداة لتقييم الجودة؟', a: 'حسب تصميم الدراسة: RCT ← RoB 2. تدخّل غير عشوائي ← ROBINS-I. Cohort أو case-control ← Newcastle-Ottawa. مقطعية/انتشار ← JBI. نوعية ← CASP. تشخيص ← QUADAS-2. مراجعات ← AMSTAR 2. خطوة «الاستخراج والجودة» بتختارلك لحالها.' },
  { k: 'meta تحليل تلوي forest plot revman ميتا', q: 'بقدر أعمل meta-analysis؟', a: 'إذا عندك دراستين أو أكثر بنفس المقارنة ونفس النتيجة ونفس طريقة القياس. البرامج المجانية: RevMan Web، JASP، R. إذا الدراسات مختلفة كثير، تجميع سردي (SWiM) أصح.' },
  { k: 'heterogeneity تباين i2 i²', q: 'شو معنى I²؟', a: 'نسبة الاختلاف بين نتائج الدراسات اللي مش من الصدفة. Cochrane: ٠–٤٠٪ ممكن مش مهم، ٣٠–٦٠٪ متوسط، ٥٠–٩٠٪ كبير، ٧٥–١٠٠٪ كبير جداً. إذا عالي: فسّره (فئة مختلفة؟ جرعة؟) ولا تتجاهله.' },
  { k: 'prisma رسمة flow diagram', q: 'شو هي رسمة PRISMA؟', a: 'رسمة بتبين مسار الدراسات: كم لقيت ← كم مكرر ← كم فرزت ← كم استبعدت ولشو ← كم شملت. خطوة «الفرز وPRISMA» بترسمها لحالها من أرقامك.' },
  { k: 'grey literature رمادية رسائل تقارير', q: 'شو هي الأدبيات الرمادية؟', a: 'أبحاث مش منشورة بمجلات: رسائل ماجستير، تقارير منظمات (WHO)، مؤتمرات، سجلات تجارب (ClinicalTrials.gov). بتقلّل انحياز النشر. بالـ scoping مهمة كثير.' },
  { k: 'مرجع مراجع reference references vancouver apa citation توثيق زوتيرو', q: 'كيف أوثّق المراجع؟', a: 'استعمل Zotero (مجاني) مع إضافة Word، واختار النمط اللي بتطلبه الجامعة (غالباً Vancouver للصيدلة). لا تكتب المراجع بإيدك.' },
  { k: 'نص كامل full text paywall فل تكست pdf', q: 'ما قدرت أجيب النص الكامل لدراسة؟', a: 'جرّب: Google Scholar (رابط PDF)، Unpaywall، مكتبة الجامعة، أو ابعت إيميل للكاتب. إذا ما زبط، سجّلها «reports not retrieved» برسمة PRISMA.' },
  { k: 'limitations محدودية ضعف ليميتيشن ليميتيشنز limitation', q: 'شو أكتب بالـ limitations؟', a: 'اللي فعلاً صار: اللغة، عدد قواعد البيانات، مراجع واحد، جودة الدراسات، تباين النتائج، عدد قليل. ولكل وحدة قلّ أثرها على النتائج.' },
  { k: 'عنوان title صياغة', q: 'كيف أكتب العنوان؟', a: 'المفاهيم الأساسية + نوع المراجعة بعد النقطتين. مثال: «SGLT2 Inhibitors and Heart Failure Hospitalization in Type 2 Diabetes: A Systematic Review». خطوة السؤال بتقترحلك عنوان.' },
  { k: 'سؤال صياغة pico pcc question', q: 'كيف أصيغ سؤالي؟', a: 'بإطار: PICO للعلاج، PEO للخطر، PCC للـ scoping، SPIDER للتجارب، CoCoPop للانتشار. خطوة «السؤال» بتمشي معك خانة خانة.' },
  { k: 'مشرف supervisor', q: 'شو أوريه للمشرف بالأول؟', a: 'صفحة وحدة: السؤال + نوع المراجعة + المعايير + جملة البحث + عدد النتائج بـ PubMed. زر «ملف مشروعي» بيجمعلك كل هاد.' },
  { k: 'سرقة plagiarism اقتباس paraphrase', q: 'كيف أتجنب السرقة الأدبية؟', a: 'اكتب بكلامك بعد ما تفهم، وحط المرجع حتى لو أعدت الصياغة. الاقتباس الحرفي بين علامتين وقليل. افحص الملف بأداة الجامعة قبل التسليم.' },
  { k: 'ذكاء اصطناعي ai chatgpt claude', q: 'بقدر أستعمل الذكاء الاصطناعي؟', a: 'اسأل مشرفك عن سياسة الجامعة. استعماله لفهم مفهوم أو تحسين لغة أمر، وكتابة المشروع أو اختراع مراجع أمر تاني — المراجع اللي بيطلّعها أحياناً مش موجودة. تأكد من كل مرجع بنفسك.' },
  { k: 'jbi جي بي اي منهجية methodology manual joanna briggs', q: 'شو يعني نتبع JBI؟', a: 'JBI مؤسسة بتحط منهجية لكل نوع مراجعة (JBI Manual for Evidence Synthesis): كيف تكتب البروتوكول، كيف تصيغ السؤال (PCC للـ scoping، PICO للفعالية، CoCoPop للانتشار، PICo للنوعية)، وكيف تقيّم الجودة بقوائم JBI. التقرير بيضل بـ PRISMA (أو PRISMA-ScR للـ scoping). الأداة ماشية على JBI بشكل افتراضي.' },
  { k: 'osf تسجيل scoping بروتوكول protocol jbi template', q: 'لازم أسجّل بروتوكول الـ scoping؟', a: 'JBI بتطلب بروتوكول مكتوب قبل البحث (في قالب JBI للـ scoping). التسجيل نفسه مستحسن، والأشهر للـ scoping هو OSF لأنه PROSPERO ما بيقبلها — بس القرار عند مشرفك. إذا ما سجّلت، البروتوكول المكتوب لازم يكون موجود ومذكور.' },
  { k: 'grade قوة الدليل certainty', q: 'شو هو GRADE؟', a: 'طريقة للحكم على قوة الدليل لكل نتيجة: High / Moderate / Low / Very low، حسب الانحياز، التباين، عدم الدقة، عدم المباشرة، وانحياز النشر.' }
];

const norm = (s) => String(s || '').toLowerCase()
  .replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^\w\u0600-\u06FF*²\s]/g, ' ')
  .replace(/(^|\s)(وال|بال|لل|ال)(?=[\u0600-\u06FF]{3})/g, '$1');   // «البروتوكول» matches «بروتوكول»
const STOP = new Set(['شو', 'كيف', 'هل', 'في', 'من', 'على', 'عن', 'بدي', 'لازم', 'ممكن', 'انا', 'اعمل', 'بعمل', 'بقدر', 'اذا', 'ولا', 'او', 'مع', 'هاد', 'هاي', 'الي', 'اللي', 'بين', 'the', 'is', 'a', 'to', 'how', 'what', 'do', 'i', 'my', 'of', 'in', 'and', 'or']);
export function askHelper(text) {
  const qw = norm(text).split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
  if (!qw.length) return [];
  return FAQ.map((f) => {
    const keys = norm(f.k + ' ' + f.q).split(/\s+/);
    let s = 0;
    qw.forEach((w) => { if (keys.some((k) => k === w)) s += 3; else if (keys.some((k) => k.length > 3 && (k.includes(w) || w.includes(k)))) s += 1; });
    return { f, s };
  }).filter((x) => x.s > 1).sort((a, b) => b.s - a.s)
    .filter((x, i, arr) => i === 0 || x.s >= arr[0].s * 0.6).slice(0, 3).map((x) => x.f);
}

export { DESIGNS };
