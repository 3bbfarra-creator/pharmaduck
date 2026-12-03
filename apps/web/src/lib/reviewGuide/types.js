/* «مساعد مشروع التخرج» (2026-12-03): the review types, the question frameworks and the chooser.
   Graduation projects here are reviews (owner: "نظرية مش عملية"), so everything follows the steps of a review.
   Every text a student reads is Arabic (Levantine, like the rest of the site); what goes into the project itself
   (questions, titles, search strings, criteria) is English, because the projects are written in English. */

/* ---------------- review types ----------------
   fw      question frameworks that fit, the first one is the default
   guide   reporting guideline (the checklist the write-up follows)
   reg     where the protocol is registered (null = not expected)
   appraisal  'required' | 'optional' | 'none'
   flow    flow diagram: 'prisma' | 'scr' | null
   synth   how the results are put together (key of SYNTHESIS in writing.js)
   reviewers  how many people screen independently
   months  rough length for a student project
   steps   steps that are optional for this type (ids from STEPS in the page) */
export const REVIEW_TYPES = {
  sr: {
    ar: 'مراجعة منهجية', en: 'Systematic review', icon: '🎯',
    what: 'بتجاوب على سؤال محدّد وضيّق (متل: هل الدوا X أحسن من Y؟) عن طريق بحث شامل بقواعد بيانات، وفرز بمعايير مكتوبة مسبقاً، وتقييم جودة كل دراسة.',
    when: 'لما سؤالك محدد، وفي دراسات كافية عليه، وبدك تحكم شو الدليل بيقول.',
    fw: ['pico', 'peo', 'cocopop', 'pird'], guide: 'PRISMA 2020', guideItems: 27, reg: 'PROSPERO',
    appraisal: 'required', flow: 'prisma', synth: 'narrative', reviewers: 2, months: '4–6',
    steps: []
  },
  ma: {
    ar: 'مراجعة منهجية مع تحليل تلوي', en: 'Systematic review and meta-analysis', icon: '📈',
    what: 'نفس المراجعة المنهجية، بس بتجمع أرقام الدراسات إحصائياً برقم واحد (forest plot) بدل ما تحكيها بالكلام.',
    when: 'لما الدراسات متشابهة كفاية (نفس المقارنة ونفس النتيجة بنفس طريقة القياس)، وعلى الأقل دراستين أو تلاتة.',
    fw: ['pico', 'peo', 'cocopop', 'pird'], guide: 'PRISMA 2020', guideItems: 27, reg: 'PROSPERO',
    appraisal: 'required', flow: 'prisma', synth: 'meta', reviewers: 2, months: '5–8',
    steps: []
  },
  scr: {
    ar: 'مراجعة استكشافية', en: 'Scoping review', icon: '🗺️',
    what: 'بترسم خريطة للي انكتب عن موضوع واسع: شو أنواع الدراسات، وين انعملت، شو المفاهيم، ووين الفجوات. ما بتحكم مين أحسن.',
    when: 'لما الموضوع واسع أو جديد، أو بدك تعرف شو موجود قبل ما حدا يعمل مراجعة منهجية.',
    fw: ['pcc'], guide: 'PRISMA-ScR', guideItems: 22, reg: 'OSF',
    appraisal: 'optional', flow: 'scr', synth: 'charting', reviewers: 2, months: '3–5',
    steps: ['appraise']
  },
  nr: {
    ar: 'مراجعة سردية (أدبيات)', en: 'Narrative literature review', icon: '📖',
    what: 'بتلخّص وبتناقش الأدبيات عن موضوع بشكل عام، بدون شروط البحث المنهجي الصارمة. أسهل نوع بس الأضعف كدليل.',
    when: 'لما المطلوب خلفية عامة عن موضوع، أو المشرف طالب literature review عادي.',
    fw: ['topic'], guide: 'SANRA', guideItems: 6, reg: null,
    appraisal: 'none', flow: null, synth: 'narrative_review', reviewers: 1, months: '2–3',
    steps: ['criteria_opt', 'screen', 'appraise']
  },
  ir: {
    ar: 'مراجعة تكاملية', en: 'Integrative review', icon: '🧩',
    what: 'بتجمع دراسات كمية ونوعية (أرقام وتجارب ناس) مع بعض عشان تفهم الموضوع من كل الجهات.',
    when: 'لما سؤالك محتاج النوعين: «شو بيصير؟» و«ليش/كيف بيحسّوا؟»، متل التزام المرضى بالدوا.',
    fw: ['peo', 'pico', 'pico_q'], guide: 'PRISMA 2020', guideItems: 27, reg: 'OSF',
    appraisal: 'required', flow: 'prisma', synth: 'integrative', reviewers: 2, months: '4–6',
    steps: []
  },
  rr: {
    ar: 'مراجعة سريعة', en: 'Rapid review', icon: '⚡',
    what: 'مراجعة منهجية مختصرة: قواعد بيانات أقل، سنين محددة، وأحياناً مراجع واحد بس — بس كل اختصار لازم ينكتب.',
    when: 'لما وقتك قصير (شهرين لتلاتة) وسؤالك محدد.',
    fw: ['pico', 'peo'], guide: 'PRISMA 2020', guideItems: 27, reg: 'PROSPERO',
    appraisal: 'required', flow: 'prisma', synth: 'narrative', reviewers: 1, months: '2–3',
    steps: []
  },
  ur: {
    ar: 'مراجعة المراجعات (Umbrella)', en: 'Umbrella review', icon: '☂️',
    what: 'ما بتجمع دراسات، بتجمع مراجعات منهجية جاهزة عن نفس الموضوع وبتقارن استنتاجاتها.',
    when: 'لما في أصلاً كذا مراجعة منهجية عن موضوعك، وبدك صورة فوقهم كلهم.',
    fw: ['pico', 'peo'], guide: 'PRIOR', guideItems: 27, reg: 'PROSPERO',
    appraisal: 'required', flow: 'prisma', synth: 'umbrella', reviewers: 2, months: '3–5',
    steps: []
  },
  qes: {
    ar: 'تجميع الأدلة النوعية', en: 'Qualitative evidence synthesis', icon: '💬',
    what: 'بتجمع دراسات نوعية (مقابلات، مجموعات نقاش) عن تجارب الناس وآرائهم، وبتطلع بمواضيع (themes) مشتركة.',
    when: 'لما سؤالك عن «كيف بيشوفوا / شو تجربتهم / شو العوائق» مش عن أرقام.',
    fw: ['spider', 'pico_q'], guide: 'ENTREQ', guideItems: 21, reg: 'PROSPERO',
    appraisal: 'required', flow: 'prisma', synth: 'thematic', reviewers: 2, months: '4–6',
    steps: []
  }
};
export const TYPE_ORDER = ['sr', 'ma', 'scr', 'nr', 'ir', 'rr', 'ur', 'qes'];

/* ---------------- question frameworks ----------------
   parts: k key · l label (Arabic) · h what it means · ex example · req required · search: goes into the search by default */
export const FRAMEWORKS = {
  pico: {
    name: 'PICO', kind: 'الفعالية والعلاج', use: 'سؤالك عن دوا أو تدخّل: هل بيشتغل؟ أحسن من غيره؟',
    parts: [
      { k: 'P', l: 'مين المرضى؟ (Population)', h: 'الفئة اللي بتدرسها: المرض + العمر أو المكان إذا مهم. لا تكتب «patients» لحالها.', ex: 'adults with type 2 diabetes', req: true, search: true },
      { k: 'I', l: 'شو التدخّل؟ (Intervention)', h: 'الدوا أو الصنف أو الخدمة اللي بتقيس أثرها.', ex: 'SGLT2 inhibitors', req: true, search: true },
      { k: 'C', l: 'بنقارن بإيش؟ (Comparison)', h: 'البديل: placebo، علاج تاني، أو الرعاية المعتادة. إذا ما في مقارنة اكتب no comparator.', ex: 'DPP-4 inhibitors', req: false, search: false },
      { k: 'O', l: 'شو النتيجة؟ (Outcome)', h: 'شي بيتقاس: وفاة، دخول مستشفى، HbA1c، ضغط الدم… مش «effect» أو «efficacy» لحالها.', ex: 'hospitalization for heart failure', req: true, search: false }
    ],
    q: (v) => `In ${v.P || '[population]'}, what is the effect of ${v.I || '[intervention]'}${v.C && !/^no comparator$/i.test(v.C) ? ` compared with ${v.C}` : ''} on ${v.O || '[outcome]'}?`,
    title: (v, t) => `${cap(v.I) || '[Intervention]'}${v.C && !/^no comparator$/i.test(v.C) ? ` versus ${v.C}` : ''} for ${v.O || '[outcome]'} in ${v.P || '[population]'}: ${t}`,
    designs: ['rct', 'nrsi']
  },
  peo: {
    name: 'PEO', kind: 'عوامل الخطر والأضرار', use: 'سؤالك عن علاقة: هل التعرّض لشي مرتبط بنتيجة؟ (متل أعراض جانبية أو عامل خطر)',
    parts: [
      { k: 'P', l: 'مين الفئة؟ (Population)', h: 'الناس اللي تعرّضوا أو ممكن يتعرّضوا.', ex: 'adults', req: true, search: true },
      { k: 'E', l: 'شو التعرّض؟ (Exposure)', h: 'الدوا أو العادة أو العامل اللي بتشكّ إنه بيأثّر.', ex: 'long-term proton pump inhibitor use', req: true, search: true },
      { k: 'O', l: 'شو النتيجة؟ (Outcome)', h: 'الضرر أو الحدث اللي بتدوّر عليه.', ex: 'bone fractures', req: true, search: true }
    ],
    q: (v) => `In ${v.P || '[population]'}, is ${v.E || '[exposure]'} associated with ${v.O || '[outcome]'}?`,
    title: (v, t) => `${cap(v.E) || '[Exposure]'} and the Risk of ${v.O || '[outcome]'} in ${v.P || '[population]'}: ${t}`,
    designs: ['cohort', 'casecontrol']
  },
  cocopop: {
    name: 'CoCoPop', kind: 'الانتشار (Prevalence)', use: 'سؤالك «قديش منتشر؟» متل نسبة شي بين فئة معينة.',
    parts: [
      { k: 'Co', l: 'شو الحالة؟ (Condition)', h: 'الشي اللي بدك تعرف نسبته.', ex: 'self-medication with antibiotics', req: true, search: true },
      { k: 'Cx', l: 'وين؟ (Context)', h: 'البلد أو المنطقة أو المكان.', ex: 'Arab countries', req: true, search: true },
      { k: 'Pop', l: 'مين؟ (Population)', h: 'الفئة اللي بتحسب النسبة عندها.', ex: 'university students', req: true, search: true }
    ],
    q: (v) => `What is the prevalence of ${v.Co || '[condition]'} among ${v.Pop || '[population]'} in ${v.Cx || '[context]'}?`,
    title: (v, t) => `Prevalence of ${v.Co || '[condition]'} among ${v.Pop || '[population]'} in ${v.Cx || '[context]'}: ${t}`,
    designs: ['crosssec']
  },
  pird: {
    name: 'PIRD', kind: 'دقة التشخيص', use: 'سؤالك عن فحص: قديش دقيق مقارنة بالفحص المرجعي؟',
    parts: [
      { k: 'P', l: 'مين المرضى؟ (Population)', h: 'المرضى اللي بينعملهم الفحص.', ex: 'adults with suspected urinary tract infection', req: true, search: true },
      { k: 'I', l: 'الفحص الجديد (Index test)', h: 'الفحص اللي بتقيس دقته.', ex: 'urine dipstick test', req: true, search: true },
      { k: 'R', l: 'الفحص المرجعي (Reference test)', h: 'الفحص المعتمد كأفضل مقياس.', ex: 'urine culture', req: true, search: false },
      { k: 'D', l: 'التشخيص (Diagnosis)', h: 'الحالة اللي بدك تكشفها.', ex: 'urinary tract infection', req: true, search: true }
    ],
    q: (v) => `What is the diagnostic accuracy of ${v.I || '[index test]'} compared with ${v.R || '[reference test]'} for ${v.D || '[diagnosis]'} in ${v.P || '[population]'}?`,
    title: (v, t) => `Diagnostic Accuracy of ${cap(v.I) || '[Index test]'} for ${v.D || '[diagnosis]'}: ${t}`,
    designs: ['diag']
  },
  pcc: {
    name: 'PCC', kind: 'المراجعة الاستكشافية', use: 'للـ scoping: مين، شو الفكرة، ووين.',
    parts: [
      { k: 'P', l: 'مين؟ (Population)', h: 'الفئة: صيادلة، مرضى، طلاب… ممكن تكون واسعة.', ex: 'community pharmacists', req: true, search: true },
      { k: 'C', l: 'شو الفكرة؟ (Concept)', h: 'الموضوع اللي بدك ترسم خريطته.', ex: 'interventions to reduce antibiotic dispensing without prescription', req: true, search: true },
      { k: 'Cx', l: 'وين أو بأي سياق؟ (Context)', h: 'البلد، نوع المكان، أو أي سياق مهم. ممكن «any setting».', ex: 'low- and middle-income countries', req: false, search: true }
    ],
    q: (v) => `What is known about ${v.C || '[concept]'} among ${v.P || '[population]'}${v.Cx && !/^any/i.test(v.Cx) ? ` in ${v.Cx}` : ''}?`,
    title: (v, t) => `${cap(v.C) || '[Concept]'} among ${v.P || '[population]'}${v.Cx && !/^any/i.test(v.Cx) ? ` in ${v.Cx}` : ''}: ${t}`,
    designs: ['any']
  },
  spider: {
    name: 'SPIDER', kind: 'التجارب والآراء', use: 'سؤالك عن تجارب الناس أو آرائهم أو العوائق اللي بيواجهوها.',
    parts: [
      { k: 'S', l: 'مين؟ (Sample)', h: 'الناس اللي بدك تعرف تجربتهم.', ex: 'patients with type 2 diabetes', req: true, search: true },
      { k: 'PI', l: 'شو الموضوع؟ (Phenomenon of Interest)', h: 'التجربة أو السلوك اللي بتدرسه.', ex: 'medication adherence', req: true, search: true },
      { k: 'D', l: 'طريقة الدراسة (Design)', h: 'interviews أو focus groups أو أي طريقة نوعية.', ex: 'interviews or focus groups', req: false, search: false },
      { k: 'E', l: 'شو بدك تطلع فيه؟ (Evaluation)', h: 'experiences، perceptions، barriers، facilitators…', ex: 'barriers and facilitators', req: true, search: false },
      { k: 'R', l: 'نوع البحث (Research type)', h: 'qualitative أو mixed methods.', ex: 'qualitative', req: false, search: true }
    ],
    q: (v) => `What are the ${v.E || '[experiences]'} of ${v.S || '[sample]'} regarding ${v.PI || '[phenomenon]'}?`,
    title: (v, t) => `${cap(v.E) || '[Experiences]'} of ${v.PI || '[phenomenon]'} among ${v.S || '[sample]'}: ${t}`,
    designs: ['qual']
  },
  pico_q: {
    name: 'PICo', kind: 'الظواهر والسياق', use: 'سؤال نوعي أبسط من SPIDER: مين، شو الظاهرة، ووين.',
    parts: [
      { k: 'P', l: 'مين؟ (Population)', h: 'الفئة اللي بتدرس تجربتها.', ex: 'caregivers of older adults', req: true, search: true },
      { k: 'I', l: 'شو الظاهرة؟ (phenomenon of Interest)', h: 'التجربة أو السلوك.', ex: 'managing multiple medications', req: true, search: true },
      { k: 'Co', l: 'بأي سياق؟ (Context)', h: 'المكان أو الظرف.', ex: 'at home', req: false, search: false }
    ],
    q: (v) => `How do ${v.P || '[population]'} experience ${v.I || '[phenomenon]'}${v.Co ? ` ${v.Co}` : ''}?`,
    title: (v, t) => `Experiences of ${v.P || '[population]'} with ${v.I || '[phenomenon]'}: ${t}`,
    designs: ['qual', 'mixed']
  },
  topic: {
    name: 'Topic', kind: 'موضوع عام', use: 'للمراجعة السردية: موضوع وأهداف بدل سؤال ضيّق.',
    parts: [
      { k: 'T', l: 'الموضوع (Topic)', h: 'اكتب موضوعك بجملة قصيرة.', ex: 'pharmacist roles in managing hypertension', req: true, search: true },
      { k: 'A', l: 'شو بدك تغطّي؟ (Aims)', h: '٢–٤ محاور مفصولة بفواصل: التعريف، الآلية، الأدوية، التحديات…', ex: 'current interventions, outcomes, barriers, future directions', req: true, search: false }
    ],
    q: (v) => `This review summarises current evidence on ${v.T || '[topic]'}${v.A ? `, focusing on ${v.A}` : ''}.`,
    title: (v, t) => `${cap(v.T) || '[Topic]'}: ${t}`,
    designs: ['any']
  }
};

function cap(s) { s = String(s || '').trim(); return s ? s[0].toUpperCase() + s.slice(1) : ''; }
export { cap };

/* title ending per type, e.g. «: A Scoping Review» */
export const TITLE_TAIL = {
  sr: 'A Systematic Review', ma: 'A Systematic Review and Meta-Analysis', scr: 'A Scoping Review',
  nr: 'A Narrative Review', ir: 'An Integrative Review', rr: 'A Rapid Review',
  ur: 'An Umbrella Review of Systematic Reviews', qes: 'A Qualitative Evidence Synthesis'
};

/* study designs: what a criterion line says, and the tool that appraises it (appraisal.js) */
export const DESIGNS = {
  rct: { ar: 'تجارب سريرية عشوائية (RCTs)', en: 'Randomised controlled trials', tool: 'rob2' },
  nrsi: { ar: 'دراسات تدخّل غير عشوائية', en: 'Non-randomised intervention studies', tool: 'robinsi' },
  cohort: { ar: 'دراسات أترابية (Cohort)', en: 'Cohort studies', tool: 'nos_cohort' },
  casecontrol: { ar: 'دراسات حالة وشاهد (Case-control)', en: 'Case-control studies', tool: 'nos_cc' },
  crosssec: { ar: 'دراسات مقطعية (Cross-sectional)', en: 'Cross-sectional studies', tool: 'jbi_prev' },
  diag: { ar: 'دراسات دقة التشخيص', en: 'Diagnostic accuracy studies', tool: 'quadas2' },
  qual: { ar: 'دراسات نوعية (مقابلات، مجموعات نقاش)', en: 'Qualitative studies', tool: 'casp_qual' },
  mixed: { ar: 'دراسات مختلطة', en: 'Mixed-methods studies', tool: 'mmat' },
  sr: { ar: 'مراجعات منهجية', en: 'Systematic reviews (with or without meta-analysis)', tool: 'amstar2' },
  any: { ar: 'كل أنواع الدراسات', en: 'Any study design, including grey literature', tool: null }
};

/* ---------------- the chooser ----------------
   each answer adds points to types; the highest wins, the runner-up is shown as «ممكن كمان» */
export const CHOOSER = [
  {
    id: 'goal', q: 'شو بدك تطلع فيه بالآخر؟',
    o: [
      { t: 'جواب لسؤال محدد: هل الدوا/التدخّل بيشتغل؟ أحسن من غيره؟', p: { sr: 3, ma: 3, rr: 1 } },
      { t: 'خريطة: شو انكتب عن الموضوع ووين الفجوات', p: { scr: 4 } },
      { t: 'ملخص عام وخلفية عن الموضوع', p: { nr: 4 } },
      { t: 'نسبة انتشار شي أو علاقة خطر', p: { sr: 3, ma: 2 } },
      { t: 'تجارب الناس وآراؤهم والعوائق', p: { qes: 4, ir: 2 } },
      { t: 'صورة كاملة من دراسات كمية ونوعية مع بعض', p: { ir: 4 } }
    ]
  },
  {
    id: 'reviews', q: 'في أصلاً مراجعات منهجية كثير عن نفس الموضوع؟',
    help: 'جرّب تبحث بـ PubMed عن موضوعك وحط فلتر Systematic Review. إذا طلعلك ٥ أو أكثر، الموضوع ممكن يناسب Umbrella.',
    o: [
      { t: 'آه، كذا مراجعة', p: { ur: 4 } },
      { t: 'وحدة أو ثنتين قديمات', p: { sr: 1, ma: 1 } },
      { t: 'لأ أو ما بعرف', p: {} }
    ]
  },
  {
    id: 'numbers', q: 'بدك تجمع الأرقام إحصائياً (forest plot)؟',
    help: 'التحليل التلوي بيحتاج دراسات متشابهة كثير بنفس النتيجة. إذا ما بتعرف إحصاء، بتقدر تعمل مراجعة منهجية بدونه.',
    o: [
      { t: 'آه، وبعرف أو مستعد أتعلّم', p: { ma: 3 } },
      { t: 'لأ، بدي أحكي النتائج بالكلام', p: { sr: 2, scr: 1, nr: 1 } },
      { t: 'ما بعرف', p: { sr: 1 } }
    ]
  },
  {
    id: 'time', q: 'قديش عندك وقت للمشروع؟',
    o: [
      { t: 'أقل من ٣ شهور', p: { rr: 3, nr: 2, scr: 1 } },
      { t: '٣ لـ ٦ شهور', p: { sr: 1, scr: 1, ir: 1, qes: 1 } },
      { t: 'أكثر من ٦ شهور', p: { ma: 1, sr: 1 } }
    ]
  },
  {
    id: 'team', q: 'كم واحد بالفريق؟',
    help: 'المراجعات المنهجية بتحتاج شخصين بيفرزوا كل دراسة لحالهم، وبعدين بيقارنوا.',
    o: [
      { t: 'لحالي', p: { nr: 2, rr: 1 } },
      { t: 'اثنين أو أكثر', p: { sr: 1, ma: 1, scr: 1, ur: 1, qes: 1, ir: 1 } }
    ]
  }
];

export function chooseType(answers) {
  const score = {};
  TYPE_ORDER.forEach((k) => { score[k] = 0; });
  CHOOSER.forEach((c) => {
    const a = answers[c.id];
    if (a == null) return;
    const p = c.o[a].p;
    Object.keys(p).forEach((k) => { score[k] += p[k]; });
  });
  const ranked = TYPE_ORDER.slice().sort((a, b) => score[b] - score[a]);
  const why = [];
  const g = answers.goal;
  if (g === 0) why.push('سؤالك محدد عن فعالية، وهاد شغل المراجعة المنهجية.');
  if (g === 1) why.push('بدك ترسم خريطة للموضوع مش تحكم مين أحسن، وهاد تعريف الـ scoping.');
  if (g === 2) why.push('بدك ملخص عام، فالمراجعة السردية أبسط وأنسب.');
  if (g === 3) why.push('أسئلة الانتشار وعوامل الخطر بتنعمل كمراجعة منهجية (وغالباً مع تحليل تلوي).');
  if (g === 4) why.push('أسئلة التجارب والآراء بتحتاج دراسات نوعية.');
  if (g === 5) why.push('جمع الكمي مع النوعي هو تعريف المراجعة التكاملية.');
  if (answers.reviews === 0) why.push('في مراجعات كثير جاهزة، فممكن تراجعهم هم بدل الدراسات (Umbrella).');
  if (answers.numbers === 0) why.push('بدك تجمع الأرقام، فالتحليل التلوي خيار.');
  if (answers.time === 0) why.push('وقتك قصير، والمراجعة السريعة أو السردية بتلحق.');
  if (answers.team === 0 && ['sr', 'ma', 'scr', 'ur', 'qes', 'ir'].includes(ranked[0])) {
    why.push('انتبه: هاد النوع بيحتاج مراجع تاني. اطلب من زميل أو من المشرف يفرز معك.');
  }
  return { best: ranked[0], next: ranked[1], score, why };
}
