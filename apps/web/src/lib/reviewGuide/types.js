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
    method: 'JBI methodology for systematic reviews', methodAr: 'منهجية JBI للمراجعات المنهجية (فصل حسب نوع السؤال: فعالية، انتشار، خطر، تشخيص)',
    appraisal: 'required', flow: 'prisma', synth: 'narrative', reviewers: 2, months: '4–6',
    steps: []
  },
  ma: {
    ar: 'مراجعة منهجية مع تحليل تلوي', en: 'Systematic review and meta-analysis', icon: '📈',
    what: 'نفس المراجعة المنهجية، بس بتجمع أرقام الدراسات إحصائياً برقم واحد (forest plot) بدل ما تحكيها بالكلام.',
    when: 'لما الدراسات متشابهة كفاية (نفس المقارنة ونفس النتيجة بنفس طريقة القياس)، وعلى الأقل دراستين أو تلاتة.',
    fw: ['pico', 'peo', 'cocopop', 'pird'], guide: 'PRISMA 2020', guideItems: 27, reg: 'PROSPERO',
    method: 'JBI methodology for systematic reviews', methodAr: 'منهجية JBI للمراجعات المنهجية مع التحليل التلوي',
    appraisal: 'required', flow: 'prisma', synth: 'meta', reviewers: 2, months: '5–8',
    steps: []
  },
  scr: {
    ar: 'مراجعة استكشافية', en: 'Scoping review', icon: '🗺️',
    what: 'بترسم خريطة للي انكتب عن موضوع واسع: شو أنواع الدراسات، وين انعملت، شو المفاهيم، ووين الفجوات. ما بتحكم مين أحسن.',
    when: 'لما الموضوع واسع أو جديد، أو بدك تعرف شو موجود قبل ما حدا يعمل مراجعة منهجية.',
    fw: ['pcc'], guide: 'PRISMA-ScR', guideItems: 22, reg: 'OSF', regOptional: true,
    method: 'JBI methodology for scoping reviews', methodAr: 'منهجية JBI للمراجعات الاستكشافية (JBI Manual for Evidence Synthesis)',
    appraisal: 'optional', flow: 'scr', synth: 'charting', reviewers: 2, months: '3–5',
    steps: ['appraise']
  },
  nr: {
    ar: 'مراجعة سردية (أدبيات)', en: 'Narrative literature review', icon: '📖',
    what: 'بتلخّص وبتناقش الأدبيات عن موضوع بشكل عام، بدون شروط البحث المنهجي الصارمة. أسهل نوع بس الأضعف كدليل.',
    when: 'لما المطلوب خلفية عامة عن موضوع، أو المشرف طالب literature review عادي.',
    fw: ['topic'], guide: 'SANRA', guideItems: 6, reg: null, method: '', methodAr: 'ما إلها منهجية رسمية — SANRA كقائمة جودة',
    appraisal: 'none', flow: null, synth: 'narrative_review', reviewers: 1, months: '2–3',
    steps: ['criteria_opt', 'screen', 'appraise']
  },
  ir: {
    ar: 'مراجعة مختلطة / تكاملية', en: 'Mixed methods systematic review', icon: '🧩',
    what: 'بتجمع دراسات كمية ونوعية (أرقام وتجارب ناس) مع بعض عشان تفهم الموضوع من كل الجهات.',
    when: 'لما سؤالك محتاج النوعين: «شو بيصير؟» و«ليش/كيف بيحسّوا؟»، متل التزام المرضى بالدوا.',
    fw: ['pico_q', 'peo', 'pico'], guide: 'PRISMA 2020', guideItems: 27, reg: 'PROSPERO',
    method: 'JBI methodology for mixed methods systematic reviews', methodAr: 'منهجية JBI للمراجعات المختلطة (convergent integrated)',
    appraisal: 'required', flow: 'prisma', synth: 'integrative', reviewers: 2, months: '4–6',
    steps: []
  },
  rr: {
    ar: 'مراجعة سريعة', en: 'Rapid review', icon: '⚡',
    what: 'مراجعة منهجية مختصرة: قواعد بيانات أقل، سنين محددة، وأحياناً مراجع واحد بس — بس كل اختصار لازم ينكتب.',
    when: 'لما وقتك قصير (شهرين لتلاتة) وسؤالك محدد.',
    fw: ['pico', 'peo'], guide: 'PRISMA 2020', guideItems: 27, reg: 'PROSPERO',
    method: 'Cochrane Rapid Reviews Methods Group guidance', methodAr: 'إرشادات Cochrane للمراجعات السريعة (مع أدوات JBI للتقييم)',
    appraisal: 'required', flow: 'prisma', synth: 'narrative', reviewers: 1, months: '2–3',
    steps: []
  },
  ur: {
    ar: 'مراجعة المراجعات (Umbrella)', en: 'Umbrella review', icon: '☂️',
    what: 'ما بتجمع دراسات، بتجمع مراجعات منهجية جاهزة عن نفس الموضوع وبتقارن استنتاجاتها.',
    when: 'لما في أصلاً كذا مراجعة منهجية عن موضوعك، وبدك صورة فوقهم كلهم.',
    fw: ['pico', 'peo'], guide: 'PRIOR', guideItems: 27, reg: 'PROSPERO',
    method: 'JBI methodology for umbrella reviews', methodAr: 'منهجية JBI لمراجعات المراجعات (umbrella)',
    appraisal: 'required', flow: 'prisma', synth: 'umbrella', reviewers: 2, months: '3–5',
    steps: []
  },
  qes: {
    ar: 'تجميع الأدلة النوعية', en: 'Qualitative evidence synthesis', icon: '💬',
    what: 'بتجمع دراسات نوعية (مقابلات، مجموعات نقاش) عن تجارب الناس وآرائهم، وبتطلع بمواضيع (themes) مشتركة.',
    when: 'لما سؤالك عن «كيف بيشوفوا / شو تجربتهم / شو العوائق» مش عن أرقام.',
    fw: ['pico_q', 'spider'], guide: 'ENTREQ', guideItems: 21, reg: 'PROSPERO',
    method: 'JBI methodology for qualitative systematic reviews (meta-aggregation)', methodAr: 'منهجية JBI للمراجعات النوعية (meta-aggregation)',
    appraisal: 'required', flow: 'prisma', synth: 'metaagg', reviewers: 2, months: '4–6',
    steps: []
  },
  /* 2026-12-05 (owner, from the faculty's past projects): besides reviews, projects here are lab experiments on cell
     lines and experiments on animals, and since the war many stop at the protocol (st.protocolOnly). kind: 'exp'. */
  lab: {
    ar: 'تجربة مختبرية (على خلايا)', en: 'In vitro experimental study', icon: '🧫', kind: 'exp',
    what: 'بتختبر أثر مادة (دوا، مستخلص نبات، فيتامين) على خلايا بالمختبر: سمّية، تكاثر، موت الخلايا، تكوين المستعمرات.',
    when: 'لما في مختبر وخط خلايا متاح، وسؤالك «هل المادة X بتأثر على الخلايا Y؟».',
    fw: ['lab'], guide: 'CRIS', guideItems: 0, reg: null, method: '', methodAr: '',
    appraisal: 'none', flow: null, synth: 'lab_stats', reviewers: 1, months: '4–6',
    steps: ['screen', 'appraise']
  },
  animal: {
    ar: 'تجربة على حيوانات', en: 'Animal experimental study', icon: '🐇', kind: 'exp',
    what: 'بتعطي علاج لمجموعات حيوانات (أرانب، فئران) وبتقارن مع مجموعة ضابطة: سكر الدم، إنزيمات الكبد، الوزن…',
    when: 'لما في موافقة لجنة أخلاقيات وحيوانات ومختبر، وسؤالك عن أثر علاج بجسم كامل.',
    fw: ['animal'], guide: 'ARRIVE 2.0', guideItems: 21, reg: null, method: '', methodAr: '',
    appraisal: 'none', flow: null, synth: 'animal_stats', reviewers: 1, months: '4–6',
    steps: ['screen', 'appraise']
  }
};
export const TYPE_ORDER = ['sr', 'ma', 'scr', 'nr', 'ir', 'rr', 'ur', 'qes', 'lab', 'animal'];
/* lab or animal experiment (not a review): different steps, chapters and Methods */
export const isExp = (type) => !!(REVIEW_TYPES[type] && REVIEW_TYPES[type].kind === 'exp');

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
    designs: ['cohort', 'casecontrol', 'xsec']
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
  lab: {
    name: 'In vitro', kind: 'تجربة على خلايا', use: 'مادة على خط خلايا: شو الخلايا، شو المادة وتراكيزها، مع شو بتقارن، وشو بتقيس.',
    parts: [
      { k: 'M', l: 'الخلايا (Cell line)', h: 'اسم خط الخلايا ونوعه.', ex: 'MDA-MB-231 breast cancer cells', req: true, search: true },
      { k: 'T', l: 'المادة (Treatment)', h: 'المادة، ومع التراكيز إذا بتعرفها.', ex: 'curcumin extract (0.625–10 µM)', req: true, search: true },
      { k: 'C', l: 'المقارنة (Control)', h: 'خلايا بدون علاج، أو المذيب لحاله (vehicle)، أو دوا معروف.', ex: 'untreated cells and vehicle (DMSO)', req: false, search: false },
      { k: 'O', l: 'شو بتقيس؟ (Outcomes)', h: 'كل قياس مع الفحص تبعه، مفصولين بفواصل.', ex: 'cell viability (MTT), cell death (trypan blue), colony formation (clonogenic assay)', req: true, search: false }
    ],
    q: (v) => `What is the effect of ${v.T || '[treatment]'} on ${v.O || '[outcomes]'} of ${v.M || '[cell line]'}${v.C ? ` compared with ${v.C}` : ''}?`,
    title: (v) => `The Effect of ${cap(v.T) || '[Treatment]'} on ${v.M || '[Cell Line]'}`,
    designs: ['any']
  },
  animal: {
    name: 'Animal', kind: 'تجربة على حيوانات', use: 'علاج على حيوانات: أي حيوانات وشو عندها، شو العلاج وجرعته، المجموعات الضابطة، وشو بتقيس.',
    parts: [
      { k: 'A', l: 'الحيوانات (Animal model)', h: 'النوع، وكيف عملتوا المرض إذا في.', ex: 'New Zealand rabbits with alloxan-induced diabetes', req: true, search: true },
      { k: 'I', l: 'العلاج والجرعة (Treatment)', h: 'المادة، الجرعة، الطريقة، والمدة.', ex: 'cinnamon extract 200 mg/kg/day orally for 8 weeks', req: true, search: true },
      { k: 'C', l: 'المجموعات الضابطة (Controls)', h: 'مريضة بدون علاج، سليمة، أو دوا معروف.', ex: 'untreated diabetic rabbits and healthy rabbits', req: true, search: false },
      { k: 'O', l: 'شو بتقيس؟ (Outcomes)', h: 'كل قياس مع طريقة قياسه.', ex: 'fasting blood glucose, body weight, ALT and AST', req: true, search: false }
    ],
    q: (v) => `What is the effect of ${v.I || '[treatment]'} on ${v.O || '[outcomes]'} in ${v.A || '[animal model]'}${v.C ? ` compared with ${v.C}` : ''}?`,
    title: (v) => `The Effect of ${cap(v.I) || '[Treatment]'} on ${v.O || '[Outcomes]'} in ${v.A || '[Animal Model]'}`,
    designs: ['any']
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
  ur: 'An Umbrella Review of Systematic Reviews', qes: 'A Qualitative Evidence Synthesis',
  lab: '', animal: ''   // the faculty's experimental titles carry no «: A … Study» tail
};

/* study designs: what a criterion line says, and the tool that appraises it (appraisal.js) */
export const DESIGNS = {
  rct: { ar: 'تجارب سريرية عشوائية (RCTs)', en: 'Randomised controlled trials', tool: 'jbi_rct', alt: ['rob2'] },
  nrsi: { ar: 'دراسات شبه تجريبية / تدخّل غير عشوائي', en: 'Quasi-experimental (non-randomised) studies', tool: 'jbi_quasi', alt: ['robinsi'] },
  cohort: { ar: 'دراسات أترابية (Cohort)', en: 'Cohort studies', tool: 'jbi_cohort', alt: ['nos_cohort'] },
  casecontrol: { ar: 'دراسات حالة وشاهد (Case-control)', en: 'Case-control studies', tool: 'jbi_cc', alt: ['nos_cc'] },
  xsec: { ar: 'دراسات مقطعية تحليلية', en: 'Analytical cross-sectional studies', tool: 'jbi_xsec', alt: [] },
  crosssec: { ar: 'دراسات انتشار (Prevalence)', en: 'Prevalence (cross-sectional) studies', tool: 'jbi_prev', alt: [] },
  diag: { ar: 'دراسات دقة التشخيص', en: 'Diagnostic test accuracy studies', tool: 'jbi_dta', alt: ['quadas2'] },
  qual: { ar: 'دراسات نوعية (مقابلات، مجموعات نقاش)', en: 'Qualitative studies', tool: 'jbi_qual', alt: ['casp_qual'] },
  mixed: { ar: 'دراسات مختلطة', en: 'Mixed-methods studies', tool: 'mmat', alt: [] },
  text: { ar: 'آراء خبراء وإرشادات ونصوص', en: 'Text and opinion papers', tool: 'jbi_text', alt: [] },
  sr: { ar: 'مراجعات منهجية', en: 'Systematic reviews (with or without meta-analysis)', tool: 'jbi_sr', alt: ['amstar2'] },
  any: { ar: 'كل أنواع الدراسات', en: 'Any study design, including grey literature', tool: null, alt: [] }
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
      { t: 'صورة كاملة من دراسات كمية ونوعية مع بعض', p: { ir: 4 } },
      { t: 'تجربة بالمختبر: أثر مادة على خلايا', p: { lab: 6 } },
      { t: 'تجربة على حيوانات (أرانب، فئران)', p: { animal: 6 } }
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
      { t: 'اثنين لتلاتة', p: { sr: 1, ma: 1, scr: 1, ur: 1, qes: 1, ir: 1 } },
      { t: '٤ لـ ٦', p: { sr: 1, ma: 1, scr: 1, ur: 1, qes: 1, ir: 1 } }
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
  if (g === 6) why.push('بدك تجرب بنفسك على خلايا، فهاد مشروع تجريبي مش مراجعة.');
  if (g === 7) why.push('بدك تجرب علاج على حيوانات، فهاد مشروع تجريبي مش مراجعة. بدكم موافقة لجنة أخلاقيات قبل.');
  if (answers.reviews === 0) why.push('في مراجعات كثير جاهزة، فممكن تراجعهم هم بدل الدراسات (Umbrella).');
  if (answers.numbers === 0) why.push('بدك تجمع الأرقام، فالتحليل التلوي خيار.');
  if (answers.time === 0) why.push('وقتك قصير، والمراجعة السريعة أو السردية بتلحق.');
  if (answers.team === 0 && ['sr', 'ma', 'scr', 'ur', 'qes', 'ir'].includes(ranked[0])) {
    why.push('انتبه: هاد النوع بيحتاج مراجع تاني. اطلب من زميل أو من المشرف يفرز معك.');
  }
  return { best: ranked[0], next: ranked[1], score, why };
}

/* ---------------- reading the title ----------------
   Students usually arrive with a title their supervisor approved. From it we guess the review type (from words like
   "A Scoping Review") and fill the question parts as suggestions the student checks. Returns null for an empty title. */
const TYPE_WORDS = [
  [/\bcell lines?\b|\bin vitro\b|\bmtt\b|cancer cells?\b|\b(mda|mcf|hct|ht|hela|hepg2|a549)-?\d/, 'lab'],
  [/\b(rabbits?|rats?|mice|mouse|in vivo|animal model)\b/, 'animal'],
  [/umbrella|overview of (systematic )?reviews|review of (systematic )?reviews/, 'ur'],
  [/scoping/, 'scr'],
  [/meta-?analys/, 'ma'],
  [/rapid review/, 'rr'],
  [/qualitative (evidence )?synthesis|meta-?synthesis|meta-?aggregation|qualitative systematic review/, 'qes'],
  [/mixed[- ]methods|integrative review/, 'ir'],
  [/narrative review|literature review|state of the art|an overview\b/, 'nr'],
  [/systematic review/, 'sr']
];
export function parseTitle(raw) {
  const t = String(raw || '').trim().replace(/\s+/g, ' ');
  if (!t) return null;
  const low = t.toLowerCase();
  let type = null;
  for (const [re, k] of TYPE_WORDS) if (re.test(low)) { type = k; break; }
  // the part before «: A … Review»
  let main = t.replace(/\s*[:–—]\s*(an? )?[^:–—]*\b(review|synthesis|meta-?analysis|overview)\b.*$/i, '').trim();
  if (!main) main = t;
  main = main.replace(/[.]+$/, '');
  const m = (re) => re.exec(main);
  let fw = null, v = {};
  let r;
  if ((r = m(/^(?:the )?(?:prevalence|incidence|burden) of (.+?) (?:among|in|amongst) (.+?)(?: (?:in|across) (.+))?$/i))) { fw = 'cocopop'; v = { Co: r[1], Pop: r[2], Cx: r[3] || '' }; }
  else if ((r = m(/diagnostic (?:test )?accuracy of (.+?) (?:for|in detecting|to detect) (.+?)(?: (?:in|among) (.+))?$/i))) { fw = 'pird'; v = { I: r[1], D: r[2], P: r[3] || '' }; }
  else if ((r = m(/^(.+?) (?:versus|vs\.?|compared (?:with|to)) (.+?) (?:for|on|in reducing|in improving|in) (.+?)(?: (?:in|among) (.+))?$/i))) { fw = 'pico'; v = { I: r[1], C: r[2], O: r[3], P: r[4] || '' }; }
  else if ((r = m(/^(?:the )?(?:effects?|efficacy|effectiveness|impact|safety) of (.+?) on (.+?)(?: (?:in|among) (.+))?$/i))) { fw = 'pico'; v = { I: r[1], O: r[2], P: r[3] || '' }; }
  else if ((r = m(/^(?:the )?(?:association|relationship|link) between (.+?) and (.+?)(?: (?:in|among) (.+))?$/i))) { fw = 'peo'; v = { E: r[1], O: r[2], P: r[3] || '' }; }
  else if ((r = m(/^(.+?) and (?:the )?risk of (.+?)(?: (?:in|among) (.+))?$/i))) { fw = 'peo'; v = { E: r[1], O: r[2], P: r[3] || '' }; }
  else if ((r = m(/^(?:the )?(experiences?|perceptions?|perspectives?|views|attitudes|barriers(?: and facilitators)?|facilitators(?: and barriers)?) (?:of|among) (.+?) (?:regarding|towards?|on|with|about|to|in) (.+)$/i))) { fw = 'pico_q'; v = { P: r[2], I: r[3], E: r[1] }; }
  else if ((r = m(/^(.+?) (?:among|amongst|for|in) (.+?)(?: (?:in|across|within) (.+))?$/i))) { fw = 'pcc'; v = { C: r[1], P: r[2], Cx: r[3] || '' }; }
  else { fw = 'topic'; v = { T: main }; }
  // fit the guess to the review type's frameworks
  const T = REVIEW_TYPES[type || 'sr'];
  if (type && !T.fw.includes(fw)) {
    const to = T.fw[0];
    const P = v.P || v.Pop || v.S || '', X = v.I || v.E || v.C || v.Co || v.T || '', O = v.O || v.D || '';
    if (to === 'pcc') v = { P, C: [X, O].filter(Boolean).join(' and '), Cx: v.Cx || '' };
    else if (to === 'pico') v = { P, I: X, O };
    else if (to === 'peo') v = { P, E: X, O };
    else if (to === 'pico_q') v = { P, I: X };
    else if (to === 'topic') v = { T: main };
    else if (to === 'lab') v = { T: X, M: v.O || v.P || '' };
    else if (to === 'animal') v = { I: X, A: v.P || '', O: v.O || '' };
    fw = to;
  }
  if (fw === 'spider' || fw === 'pico_q') { if (v.E && fw === 'pico_q') delete v.E; }
  Object.keys(v).forEach((k) => { v[k] = String(v[k] || '').trim(); if (!v[k]) delete v[k]; });
  return { type, fw, v, main };
}

/* ---------------- methodologies ----------------
   How the review is done (the methodology) is separate from how it is reported (PRISMA). JBI is the default because
   the faculty follows it; the others are the common published alternatives for each type.
   tool(design) -> the appraisal tool by default · synth -> key of SYNTHESIS · protocol -> what the protocol follows */
export const METHODS = {
  jbi: { name: 'JBI', d: 'قالب بروتوكول لكل نوع مراجعة، وقائمة تقييم لكل تصميم دراسة', ar: 'JBI', en: 'JBI methodology', cite: 'JBI Manual for Evidence Synthesis', protocol: 'قالب بروتوكول JBI لنوع مراجعتكم', tool: (d) => (DESIGNS[d] ? DESIGNS[d].tool : null) },
  cochrane: { name: 'Cochrane', d: 'الأشهر لمراجعات العلاجات والتدخلات', ar: 'Cochrane Handbook', en: 'Cochrane Handbook for Systematic Reviews of Interventions', cite: 'Cochrane Handbook for Systematic Reviews of Interventions', protocol: 'بروتوكول على شكل Cochrane، ويتسجّل على PROSPERO', tool: (d) => ({ rct: 'rob2', nrsi: 'robinsi', cohort: 'nos_cohort', casecontrol: 'nos_cc', diag: 'quadas2', qual: 'casp_qual', sr: 'amstar2', mixed: 'mmat', xsec: 'jbi_xsec', crosssec: 'jbi_prev', text: 'jbi_text' }[d] || null) },
  arksey: { name: 'Arksey & O’Malley', d: 'المراحل الست للمراجعة الاستكشافية، مع تحديث Levac', ar: 'Arksey & O’Malley (مع تحديث Levac)', en: 'framework of Arksey and O’Malley, as enhanced by Levac et al.', cite: 'Arksey & O’Malley (2005); Levac et al. (2010)', protocol: 'خطة حسب المراحل الست: السؤال، البحث، الاختيار، التخطيط (charting)، التلخيص، والاستشارة (اختيارية)', tool: () => null },
  wk: { name: 'Whittemore & Knafl', d: 'الأشهر للمراجعة التكاملية: خمس مراحل', ar: 'Whittemore & Knafl', en: 'integrative review method of Whittemore and Knafl', cite: 'Whittemore & Knafl (2005)', protocol: 'خطة حسب المراحل الخمس: تحديد المشكلة، البحث، التقييم، التحليل، والعرض', tool: () => 'mmat' },
  th: { name: 'Thomas & Harden', d: 'تحليل موضوعي (thematic synthesis) لنتائج الدراسات النوعية', ar: 'Thomas & Harden (thematic synthesis)', en: 'thematic synthesis approach of Thomas and Harden', cite: 'Thomas & Harden (2008)', protocol: 'بروتوكول مراجعة نوعية، ويتسجّل على PROSPERO', tool: (d) => (d === 'qual' ? 'casp_qual' : DESIGNS[d] ? DESIGNS[d].tool : null) },
  crr: { name: 'Cochrane Rapid Reviews', d: 'إرشادات Cochrane للمراجعة السريعة (2021)', ar: 'إرشادات Cochrane للمراجعات السريعة', en: 'Cochrane Rapid Reviews Methods Group guidance', cite: 'Garritty et al. (2021), Cochrane Rapid Reviews guidance', protocol: 'بروتوكول مختصر بيذكر كل اختصار (قواعد أقل، سنين محددة، مراجع واحد…)', tool: (d) => ({ rct: 'rob2', nrsi: 'robinsi' }[d] || (DESIGNS[d] ? DESIGNS[d].tool : null)) },
  crd: { name: 'CRD (York)', d: 'دليل جامعة York لكل أنواع المراجعات الصحية', ar: 'دليل CRD (جامعة York)', en: 'guidance of the Centre for Reviews and Dissemination (CRD)', cite: 'Centre for Reviews and Dissemination (2009), Systematic Reviews: CRD’s guidance for undertaking reviews in health care', protocol: 'بروتوكول حسب دليل CRD، ويتسجّل على PROSPERO', tool: (d) => ({ rct: 'rob2', nrsi: 'robinsi', cohort: 'nos_cohort', casecontrol: 'nos_cc', diag: 'quadas2', qual: 'casp_qual', sr: 'amstar2', mixed: 'mmat', xsec: 'jbi_xsec', crosssec: 'jbi_prev', text: 'jbi_text' }[d] || null) },
  toronto: { name: 'Toronto & Remington', d: 'دليل خطوة بخطوة للمراجعة التكاملية (2020)', ar: 'Toronto & Remington', en: 'step-by-step integrative review guide of Toronto and Remington', cite: 'Toronto & Remington (2020), A Step-by-Step Guide to Conducting an Integrative Review', protocol: 'خطة حسب خطوات الدليل: السؤال، البحث، الفرز، التقييم، التحليل، والعرض', tool: () => 'mmat' },
  noblit: { name: 'Noblit & Hare', d: 'Meta-ethnography: بتقارن مفاهيم الدراسات النوعية ببعض وبتطلع بفهم جديد', ar: 'Noblit & Hare (meta-ethnography)', en: 'meta-ethnography approach of Noblit and Hare', cite: 'Noblit & Hare (1988); eMERGe guidance (France et al., 2019)', protocol: 'بروتوكول حسب المراحل السبع للـ meta-ethnography، ويتسجّل على PROSPERO', tool: (d) => (d === 'qual' ? 'casp_qual' : DESIGNS[d] ? DESIGNS[d].tool : null) },
  framework: { name: 'Best-fit framework', d: 'بتبدأ من إطار نظري جاهز وبتعدّله حسب الدراسات', ar: 'Best-fit framework synthesis', en: 'best-fit framework synthesis approach of Carroll et al.', cite: 'Carroll et al. (2011, 2013)', protocol: 'بروتوكول بيحدد الإطار اللي رح تبدأ منه، ويتسجّل على PROSPERO', tool: (d) => (d === 'qual' ? 'casp_qual' : DESIGNS[d] ? DESIGNS[d].tool : null) },
  who: { name: 'WHO rapid review guide', d: 'دليل منظمة الصحة العالمية العملي للمراجعة السريعة', ar: 'دليل WHO للمراجعات السريعة', en: 'WHO practical guide to rapid reviews (Tricco et al.)', cite: 'Tricco, Langlois & Straus (2017), Rapid reviews to strengthen health policy and systems: a practical guide (WHO)', protocol: 'بروتوكول مختصر بيذكر كل اختصار (قواعد أقل، سنين محددة، مراجع واحد…)', tool: (d) => ({ rct: 'rob2', nrsi: 'robinsi' }[d] || (DESIGNS[d] ? DESIGNS[d].tool : null)) },
  green: { name: 'Green et al.', d: 'دليل Green وزملائه لكتابة المراجعة السردية (2006)', ar: 'Green, Johnson & Adams', en: 'guidance of Green, Johnson and Adams for narrative reviews', cite: 'Green, Johnson & Adams (2006)', protocol: 'خطة قصيرة مكتوبة مع المشرف', tool: () => null },
  other: { name: 'غيرها', d: 'المشرف حدد منهجية مش بالقائمة؟ اكتب اسمها', ar: '', en: '', cite: '', protocol: 'حسب المنهجية اللي حددها المشرف', tool: (d) => (DESIGNS[d] ? DESIGNS[d].tool : null) },
  lab_std: { name: 'تصميم تجريبي معياري', d: 'تراكيز متدرجة، مجموعة ضابطة، وتلات تجارب مستقلة على الأقل؛ وCRIS لكتابة التقرير', ar: 'تصميم تجريبي مختبري (CRIS للتقرير)', en: 'standard in vitro experimental design', cite: 'CRIS guidelines (Krithikadatta et al., 2014)', protocol: 'الخطوات والتراكيز والفحوصات مكتوبة قبل ما تبلشوا', tool: () => null },
  arrive: { name: 'ARRIVE 2.0', d: 'إرشادات تجارب الحيوانات: التصميم، العشوائية، الإخفاء، حجم العينة، والأخلاقيات', ar: 'إرشادات ARRIVE 2.0', en: 'ARRIVE 2.0 guidelines', cite: 'Percie du Sert et al. (2020)', protocol: 'البروتوكول وموافقة لجنة أخلاقيات الحيوانات قبل ما تبلشوا', tool: () => null },
  none: { name: 'بدون منهجية رسمية', d: 'خطة مع المشرف، وSANRA لفحص جودة المراجعة', ar: 'ما في منهجية رسمية (SANRA كقائمة جودة)', en: '', cite: 'SANRA', protocol: 'خطة قصيرة مكتوبة مع المشرف', tool: () => null }
};
/* which methodologies fit each type (the first is the default) and how each changes the synthesis */
export const TYPE_METHODS = {
  sr: ['jbi', 'cochrane', 'crd', 'other'], ma: ['jbi', 'cochrane', 'crd', 'other'], scr: ['jbi', 'arksey', 'other'],
  nr: ['none', 'green', 'other'], ir: ['jbi', 'wk', 'toronto', 'other'], rr: ['crr', 'who', 'other'],
  ur: ['jbi', 'cochrane', 'other'], qes: ['jbi', 'th', 'noblit', 'framework', 'other'],
  lab: ['lab_std', 'other'], animal: ['arrive', 'other']
};
const SYNTH_BY = { 'qes:jbi': 'metaagg', 'qes:th': 'thematic', 'qes:noblit': 'thematic', 'qes:framework': 'thematic', 'ir:jbi': 'integrative', 'ir:wk': 'integrative', 'ir:toronto': 'integrative' };

/* the method in use for this project, with everything that depends on it */
export function methodOf(st) {
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  const list = TYPE_METHODS[type] || ['jbi'];
  const id = list.includes(st.method) ? st.method : list[0];
  // «غيرها»: the student types the method's name; it goes into the Methods draft as written
  const typed = String(st.methodOther || '').trim();
  const M = id === 'other' ? { ...METHODS.other, name: typed || 'منهجية ثانية', ar: typed || 'منهجية ثانية (اكتب اسمها)', en: typed, cite: typed } : METHODS[id];
  const scopingJbi = type === 'scr' && id === 'jbi';
  return {
    id, list, M,
    ar: id === 'jbi' ? T.methodAr : M.ar,
    en: id === 'jbi' ? T.method : M.en,
    cite: M.cite,
    protocol: M.protocol,
    synth: SYNTH_BY[`${type}:${id}`] || T.synth,
    appraisal: type === 'scr' && id === 'arksey' ? 'optional' : T.appraisal,
    tool: (d) => M.tool(d),
    scopingJbi
  };
}
