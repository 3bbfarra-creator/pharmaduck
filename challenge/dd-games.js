/* PharmaDuck — تصميم الدواء — بيانات ألعاب «مختبر الاكتشاف» window.PD_DDG_* (2026-12-16)
   نفس شكل بيانات ألعاب السموم (tox-games.js)، مع لعبة جديدة:
     lipi «ورشة ليبينسكي»  مرشّح دواء بأرقامه (MW، log P، HBD، HBA، روابط دوّارة، PSA) وهدف (فموي، دماغ، شظية، فيبر):
                           اضغط عالأرقام اللي بتخالف القاعدة. المرشّحين **مخترعين للتمرين** مش أدوية حقيقية،
                           والمخالفات بتنحسب بالمحرّك من حدود الشرائح (dd-lab.js).
   ban هون اسمها «بيزبط ولا لأ؟»: خطوة تصميم مقترحة، صح ولا غلط.
   الأرقام بحقل sl هي أرقام الشرائح؛ واللي مكتوب «من المراجع» مصدره مراجع عامة مش شرائح المادة. */
(() => {
  window.PD_DDG_CH = [
    { id: 'intro', ar: 'المقدمة', ic: '🧭' }, { id: 'leads', ar: 'مصادر الـ lead', ic: '🔑' }, { id: 'screen', ar: 'الـ screening', ic: '🤖' },
    { id: 'druglike', ar: 'ليبينسكي', ic: '📏' }, { id: 'hit', ar: 'من hit لـ lead', ic: '🧩' }, { id: 'mod', ar: 'تعديل الـ lead', ic: '🛠️' },
    { id: 'comp', ar: 'الحاسوب', ic: '💻' }, { id: 'prodrug', ar: 'الـ prodrugs', ic: '🎁' }
  ];

  /* ===== ورشة ليبينسكي: { id, goal: lip|veber|bbb|ro3, who, p: { mw, logp, hbd, hba, rot, psa } } ===== */
  window.PD_DDG_LIPI = [
    { id: 'L1', goal: 'lip', who: 'مرشّح DD-101 لحبّة ضغط', p: { mw: 452, logp: 3.1, hbd: 2, hba: 6, rot: 7, psa: 88 } },
    { id: 'L2', goal: 'lip', who: 'مرشّح DD-102 مضاد فيروسات بالفم', p: { mw: 612, logp: 5.8, hbd: 3, hba: 9, rot: 11, psa: 120 } },
    { id: 'L3', goal: 'lip', who: 'مرشّح DD-103 مسكّن فموي', p: { mw: 534, logp: 4.4, hbd: 2, hba: 8, rot: 6, psa: 96 } },
    { id: 'L4', goal: 'lip', who: 'مرشّح DD-104 ببتيد صغير', p: { mw: 780, logp: 1.2, hbd: 9, hba: 14, rot: 18, psa: 230 } },
    { id: 'L5', goal: 'lip', who: 'مرشّح DD-105 مضاد التهاب', p: { mw: 388, logp: 5.6, hbd: 1, hba: 4, rot: 5, psa: 52 } },
    { id: 'L6', goal: 'lip', who: 'مرشّح DD-106 لمرض السكري', p: { mw: 498, logp: 2.7, hbd: 6, hba: 11, rot: 9, psa: 150 } },
    { id: 'V1', goal: 'veber', who: 'مرشّح DD-201 فموي، بدّك تتأكّد من المرونة والسطح القطبي', p: { mw: 520, logp: 3.9, hbd: 2, hba: 7, rot: 13, psa: 102 } },
    { id: 'V2', goal: 'veber', who: 'مرشّح DD-202 فيه مجموعات قطبية كتير', p: { mw: 470, logp: 1.4, hbd: 5, hba: 9, rot: 8, psa: 162 } },
    { id: 'V3', goal: 'veber', who: 'مرشّح DD-203 صلب ومضغوط', p: { mw: 560, logp: 4.8, hbd: 1, hba: 6, rot: 4, psa: 74 } },
    { id: 'V4', goal: 'veber', who: 'مرشّح DD-204 سلسلته طويلة ومرنة', p: { mw: 495, logp: 3.2, hbd: 4, hba: 10, rot: 15, psa: 148 } },
    { id: 'B1', goal: 'bbb', who: 'مرشّح DD-301 مضاد اكتئاب لازم يوصل الدماغ', p: { mw: 330, logp: 3.4, hbd: 1, hba: 3, rot: 5, psa: 38 } },
    { id: 'B2', goal: 'bbb', who: 'مرشّح DD-302 لعلاج الصرع', p: { mw: 402, logp: 2.2, hbd: 4, hba: 7, rot: 6, psa: 96 } },
    { id: 'B3', goal: 'bbb', who: 'مرشّح DD-303 لمرض باركنسون', p: { mw: 290, logp: 1.9, hbd: 2, hba: 5, rot: 4, psa: 82 } },
    { id: 'B4', goal: 'bbb', who: 'مرشّح DD-304 منوّم', p: { mw: 356, logp: 2.8, hbd: 1, hba: 7, rot: 3, psa: 64 } },
    { id: 'R1', goal: 'ro3', who: 'شظية F-11 من فحص NMR', p: { mw: 214, logp: 1.6, hbd: 1, hba: 3, rot: 2, psa: 46 } },
    { id: 'R2', goal: 'ro3', who: 'شظية F-12 من فحص X-ray', p: { mw: 318, logp: 2.4, hbd: 2, hba: 4, rot: 3, psa: 58 } },
    { id: 'R3', goal: 'ro3', who: 'شظية F-13 من فحص SPR', p: { mw: 186, logp: 3.6, hbd: 1, hba: 2, rot: 5, psa: 30 } },
    { id: 'R4', goal: 'ro3', who: 'شظية F-14', p: { mw: 262, logp: 0.8, hbd: 4, hba: 3, rot: 1, psa: 72 } }
  ];

  /* ===== بيزبط ولا لأ؟ (محرّك «ممنوع!»): bad 1 = الخطوة غلط ===== */
  window.PD_DDG_BAN = [
    { id: 'b1', ch: 'mod', who: 'بدّك تحسّن الـ PK بدون ما تخسر قوة', drug: 'تعديل ذرّات auxophore متدلّية (dangling)', bad: 0, why: 'الذرّات المتدلّية ما بتشارك بالارتباط، فتعديلها بيصلّح الـ PK بدون خسارة قوة.', sl: '87' },
    { id: 'b2', ch: 'mod', who: 'بدّك تحافظ على نشاط المورفين المسكّن', drug: 'ألكلة مجموعة الـ phenol', bad: 1, why: 'الألكلة أعطت مركّبات ضعيفة زي الـ codeine؛ الـ phenol لازم يضلّ حرّ.', sl: '95' },
    { id: 'b3', ch: 'mod', who: 'بدّك مسكّن أفيوني أقوى', drug: 'استبدال N-methyl بـ phenethyl', bad: 0, why: 'الـ phenethyl بيلاقي منطقة hydrophobic، والمركّب أقوى من المورفين 14 مرة.', sl: '98' },
    { id: 'b4', ch: 'mod', who: 'بدّك agonist أفيوني قوي', drug: 'استبدال N-methyl بـ allyl', bad: 1, why: 'الـ allyl أو cyclopropylmethyl بيعطي antagonists زي naloxone وnaltrexone.', sl: '98' },
    { id: 'b5', ch: 'mod', who: 'بدّك تبسّط المورفين وتحافظ على النشاط', drug: 'شيل حلقة E اللي فيها النيتروجين القاعدي', bad: 1, why: 'الـ N القاعدي ضروري، وشيل الحلقة E بيخسّر النشاط كله.', sl: '100' },
    { id: 'b6', ch: 'mod', who: 'مركّب مرن بيرتبط بالهدف وبأهداف تانية', drug: 'rigidification لتثبيت الشكل الفعّال', bad: 0, why: 'التقييد بيحتفظ بالشكل الفعّال وبيلغي الأشكال اللي بتركب على أهداف تانية.', sl: '107' },
    { id: 'b7', ch: 'mod', who: 'سلسلة ألكيل بـ 6 كربونات، وبدّك نشاط أعلى', drug: 'تطويلها لـ 14 كربون', bad: 1, why: 'النشاط بيزيد لحد 5–9 كربونات، وبعدها بينزل فجأة: ذوبان أقل أو micelles.', sl: '114–115' },
    { id: 'b8', ch: 'mod', who: 'مركّب سام بسبب مجموعة نيترو أروماتية', drug: 'استبدالها بـ bioisostere', bad: 0, why: 'من أهداف الـ bioisosterism تخفيف السمّية مع الحفاظ عالنشاط.', sl: '112، 118' },
    { id: 'b9', ch: 'druglike', who: 'مرشّح فيه مخالفة وحدة بس لقاعدة ليبينسكي', drug: 'نرفضه فوراً', bad: 1, why: 'مخالفة وحدة مقبولة؛ مخالفتين أو أكتر هي اللي بتنبّه لامتصاص ضعيف.', sl: '61' },
    { id: 'b10', ch: 'druglike', who: 'دواء لازم يعبر الـ BBB', drug: 'مرشّح فيه 5 HBD و9 HBA', bad: 1, why: 'للدماغ الحد 3 مانحات و6 مستقبلات.', sl: '62' },
    { id: 'b11', ch: 'druglike', who: 'دواء بيدخل الخلايا بناقل نشط', drug: 'نعتبره مرفوض لأنه بيخالف ليبينسكي', bad: 1, why: 'الناقل النشط بيدخّل جزيئات خواصها مش منيحة، فالقاعدة مش عليه.', sl: '62–63' },
    { id: 'b12', ch: 'hit', who: 'بروتين جديد ما بنعرف بنيته ولا إله ليغاندات', drug: 'random screening أو HTS', bad: 0, why: 'الـ random screening هو الأشيع لما ما في معلومات عن الهدف.', sl: '67' },
    { id: 'b13', ch: 'hit', who: 'مقارنة شظية بمركّب كبير من الـ HTS', drug: 'نقارن بالقوة (potency) لحالها', bad: 1, why: 'الشظايا ضعيفة بطبيعتها؛ بنقارن بالـ ligand efficiency.', sl: '77–78' },
    { id: 'b14', ch: 'hit', who: 'شظية قوتها 500 μM', drug: 'نفحصها بفحص خلوي عادي', bad: 1, why: 'الفحوص العادية مش حساسة كفاية؛ بنستعمل NMR أو X-ray أو MS أو SPR.', sl: '79' },
    { id: 'b15', ch: 'screen', who: 'بدّك تكبّر hit من مكتبة الطور الصلب لكيلوغرامات', drug: 'نكمّل بالطور الصلب', bad: 1, why: 'الكمية محدودة بالـ resin؛ الطور السائل أنسب للكبر.', sl: '58–59' },
    { id: 'b16', ch: 'screen', who: 'لقيت hit قوي كتير عالهدف بالأنبوب', drug: 'نعمل دراسات PK قبل ما نعتمده', bad: 0, why: 'ممكن ما بينمتصّ أو بيتكسّر بسرعة، فالـ screening بدّه PK بعد الـ PD.', sl: '50' },
    { id: 'b17', ch: 'comp', who: 'pharmacophore model من ليغاندات معروفة', drug: 'training set فيه مركّبات نشطة بس', bad: 1, why: 'بدّك نشطة وغير نشطة عشان تعرف شو اللي بيفرق.', sl: '151' },
    { id: 'b18', ch: 'comp', who: 'بدّك الشكل الفعّال للّيغاند', drug: 'نفترض إنه الشكل الأقل طاقة', bad: 1, why: 'الشكل الأقل طاقة مش لازم يكون الفعّال.', sl: '149' },
    { id: 'b19', ch: 'comp', who: 'تصنيع النظائر صعب والفحص الحيوي سهل', drug: 'نستعمل Topliss scheme', bad: 0, why: 'الـ Topliss أفيد بالضبط بهالحالة.', sl: '167' },
    { id: 'b20', ch: 'prodrug', who: 'ester prodrug بيتحلّل بسرعة زيادة', drug: 'نزيد العائق الفراغي حول الـ ester', bad: 0, why: 'العائق الفراغي أو esters أحماض دهنية طويلة بتبطّئ التحلّل.', sl: '195' },
    { id: 'b21', ch: 'prodrug', who: 'بدّك تزيد الذوبان المائي لحقنة', drug: 'أسيلة بحمض أروماتي', bad: 1, why: 'الأحماض الأروماتية بتقلّل الذوبان المائي؛ بدّك حمض فيه amino أو carboxylate، أو phosphate.', sl: '194' },
    { id: 'b22', ch: 'prodrug', who: 'دواء بينمتصّ ضعيف وتحلّله بالإنزيمات بطيء بالإنسان بسبب عائق', drug: 'double ester (acyloxymethyl) زي bacampicillin', bad: 0, why: 'الطرف بيتحلّل والـ hydroxymethyl ester بيتفكّك لحاله، فالامتصاص صار 98–99%.', sl: '214–217' },
    { id: 'b23', ch: 'intro', who: 'بدّك دواء بآلية جديدة كليّاً', drug: 'نختار هدف مثبت سريرياً بصنف قديم', bad: 1, why: 'الهدف المثبت بيعطي me-too drugs بنفس الآلية.', sl: '11' },
    { id: 'b24', ch: 'leads', who: 'دواء قديم أمانه وحركيته معروفين', drug: 'نجرّبه لاستطباب جديد (repurposing)', bad: 0, why: 'الـ repurposing أرخص لأن الأمان والـ PK مثبتين.', sl: '44' }
  ];

  /* ===== مُركّب المقالي: سؤالي مقالي من الامتحانات، بالترتيب ومعه جزء دخيل ===== */
  window.PD_DDG_ESSAY = [
    { id: 'e1', ch: 'comp', t: 'Describe the procedure of CoMFA. (إجا بفاينل 2022 وبملف الحلول)',
      steps: ['اختار **سلسلة مركّبات نشطة** معروف نشاطها|Series of actives',
        'ابني **نموذج 3D** لكل مركّب|3D models',
        '**ركّبهم فوق بعض** وحطّهم بشبكة 3D|Superimpose in a lattice',
        'حطّ **ذرّة probe** بكل نقطة بالشبكة|Probe atom',
        'احسب قيمة **steric** وقيمة **electrostatic** بكل نقطة|Two field values',
        'اربط القيم بالنشاط إحصائياً، وطلّع **contour map** بتقول وين نزيد أو ننقص|Contour map'],
      decoy: 'احسب **الـ Tanimoto** بين كل مركّبين|2D similarity, not CoMFA', why: 'الـ Tanimoto مقياس تشابه ثنائي الأبعاد؛ الـ CoMFA حقول ثلاثية حول الجزيئات.', sl: '143–144' },
    { id: 'e2', ch: 'comp', t: 'List the steps of building a QSAR model. (إجا بملف الحلول)',
      steps: ['**اختيار المركّبات**: عدد كافي ومتنوّع مع نشاطها|Compound selection',
        '**اختيار الـ descriptors** المرتبطة بالنشاط، ومحاذاة الأشكال لو 3D|Descriptor selection',
        '**بناء الـ model**: معادلة بتربط النشاط بالـ descriptors|Model building',
        '**التحقق** من الاتساق والقدرة عالتنبؤ|Validation'],
      decoy: '**التجارب السريرية** على متطوّعين|Not part of QSAR', why: 'الـ QSAR شغل حاسوبي إحصائي؛ ما إله علاقة بالتجارب السريرية.', sl: '140–141' },
    { id: 'e3', ch: 'prodrug', t: 'Why are esters the most common prodrugs for drugs with OH or COOH groups? (فاينل 2022)',
      steps: ['الـ **esterases موجودة بكل مكان** بالجسم، فالتحوّل للدواء سهل|Ubiquitous esterases',
        'بنقدر نعمل **أي درجة** hydrophilicity أو lipophilicity حسب الحمض أو الكحول|Tunable lipophilicity',
        'بنضبط **الثبات** بالعوامل الإلكترونية والفراغية|Tunable stability'],
      decoy: 'الـ esters **ما بتتحلّل أبداً** بالبلازما|False', why: 'العكس: الـ esters بتتحلّل بالـ esterases، وهاد سبب استعمالها.', sl: '193' },
    { id: 'e4', ch: 'prodrug', t: 'List the reasons for using a prodrug strategy. (إجا بملف الحلول)',
      steps: ['ذوبان مائي ضعيف|Aqueous solubility', 'امتصاص وتوزيع ضعيف|Absorption and distribution', 'استهداف مكان محدّد|Site specificity',
        'عدم ثبات قبل ما يوصل|Instability', 'إطلاق طويل|Prolonged release', 'سمّية الشكل الفعّال|Toxicity',
        'طعم أو وجع حقن (تقبّل المريض)|Patient acceptability', 'مشاكل الصيغة|Formulation problems'],
      decoy: 'زيادة **الوزن الجزيئي** فوق 500|Not a reason', why: 'زيادة الوزن ما بتنفع؛ هاد بيخالف ليبينسكي.', sl: '184–188' },
    { id: 'e5', ch: 'intro', t: 'List the stages of preclinical development. (نصفي 2019)',
      steps: ['طريقة **تصنيع** بنقاوة ثابتة على مستوى كيلوغرامات|Multikilogram synthesis',
        '**صيغة** مناسبة للحيوانات وبعدين للبشر|Formulation',
        'فحص **السمّية بالحيوانات** حسب الجهة المنظّمة|Animal toxicity',
        'طلب **IND** لإعطائه للبشر|IND application'],
      decoy: 'جمع بيانات **ADME بالبشر** بجرعة صغيرة|Phase 0, not preclinical', why: 'الـ microdosing بالبشر هو Phase 0، بعد الـ preclinical.', sl: '24–26' },
    { id: 'e6', ch: 'screen', t: 'What are the disadvantages of solid-phase library synthesis? (نصفي 2019)',
      steps: ['**التنوّع البنيوي محدود**: بس الـ building blocks البسيطة بتنجح|Limited diversity',
        '**ما في تنقية ولا وزن** لكل مركّب، فالنقاوة والتركيز تقريبيين|No purification',
        'تلات diversity elements أو أكتر بتعطي **MW عالي**|High MW',
        '**صعب يكبر**: الكمية محدودة بالـ resin|Hard to scale up'],
      decoy: 'بتعطي **مرونة عالية** بظروف التفاعل|That is solution phase', why: 'المرونة ميزة الطور السائل، مش الصلب.', sl: '57–59' },
    { id: 'e7', ch: 'hit', t: 'Describe the main activities in the hit-to-lead phase. (نصفي 2019)',
      steps: ['**تأكيد الـ hit**: البنية والنقاوة والنشاط بالـ NMR والـ MS والـ HPLC|Hit confirmation',
        '**تقييم حاسوبي**: clusters وCLogP وPSA والذوبان|Computational assessment',
        '**ADME-tox مبكّر**: microsomes، نفاذية، تثبيط CYP450|Early ADME-tox',
        '**بحث براءات** الاختراع|IP assessment',
        '**SAR مبكّر** بنظائر قريبة وسهولة التصنيع والـ LE|Early SAR'],
      decoy: '**Phase III** على آلاف المرضى|Far later', why: 'الـ Phase III بعد الـ preclinical بكتير.', sl: '74–76' },
    { id: 'e8', ch: 'mod', t: 'Explain why potency rises and then falls in a homologous series. (ملف الحلول)',
      steps: ['من methyl لحوالي **5–9 كربونات** النشاط بيزيد|Rise up to C5–C9',
        '**PK**: الـ lipophilicity بتزيد فبيدخل الأغشية أحسن|Better membrane entry',
        '**PD**: بيلاقي مناطق hydrophobic بالموقع|Hydrophobic binding',
        'أطول من هيك: **الذوبان المائي بيقلّ** أو بيعلق بالأغشية|Low solubility / trapping',
        'ومن حوالي C12 بالأمينات بتتكوّن **micelles** بتشيله من قدّام المستقبل|Micelles',
        'وبالـ PD ممكن السلسلة الطويلة **ما تساع** بالموقع|Steric clash'],
      decoy: 'لأن الـ CH2 الزيادة **بتعمل رابطة تساهمية**|Wrong', why: 'الـ CH2 ما بتعمل روابط تساهمية؛ القصة lipophilicity وذوبان وحجم.', sl: '114–115 · من المراجع' },
    { id: 'e9', ch: 'mod', t: 'Why does chain branching usually lower potency? Give an example. (فاينل 2022)',
      steps: ['**PK**: السلسلة المتفرّعة **أقل lipophilicity** من المستقيمة|Less lipophilic',
        '**PD**: التفرّع ممكن **يعيق الارتباط** بالمستقبل أو الإنزيم|Steric hindrance',
        'مثال: **phenethylamine** ركيزة ممتازة للـ MAO|Good MAO substrate',
        'بس **amphetamine** (α-methyl) ركيزة ضعيفة|Poor MAO substrate'],
      decoy: 'التفرّع **بيزيد** الـ lipophilicity دايماً|False', why: 'العكس: المتفرّعة أقل lipophilicity.', sl: '116' },
    { id: 'e10', ch: 'mod', t: 'What are the advantages of conformational constraint? (فاينل 2022)',
      steps: ['**قوة** أعلى|Potency', '**انتقائية** أحسن للهدف|Selectivity', '**ثبات استقلابي**|Metabolic stability', '**امتصاص فموي** أحسن لأن الروابط الدوّارة أقل|Oral absorption'],
      decoy: '**وزن جزيئي** أعلى|Not an advantage', why: 'الوزن مش ميزة؛ الفوائد قوة وانتقائية وثبات وامتصاص.', sl: '127–128' },
    { id: 'e11', ch: 'mod', t: 'How do you identify the pharmacophore and the auxophore of a lead? (نصفي 2019)',
      steps: ['**قصّ** أجزاء من الـ lead وحدة وحدة|Cut away',
        '**قيس القوة** بعد كل قصّة|Measure potency',
        'القصّة اللي بتخسّر النشاط = جزء من **الـ pharmacophore**|Pharmacophore',
        'القصّة اللي **بتزيد** النشاط = ذرّات **معيقة** لازم تنشال|Interfering',
        'القصّة اللي ما بتغيّر = ذرّات **متدلّية** بنقدر نعدّلها|Dangling'],
      decoy: 'نحسب **الـ TI** لكل جزء|Not this method', why: 'الـ TI عن الأمان؛ الطريقة هون قصّ وقياس قوة.', sl: '86–88' },
    { id: 'e12', ch: 'mod', t: 'How can the bioactive conformation be determined? (ملف الحلول)',
      steps: ['بنية **المعقّد** ليغاند–هدف بالـ **X-ray** أو NMR متطوّر لو متوفّرة|X-ray / NMR of complex',
        'أو نصنع **نظائر مقيّدة** مرونتها أقل ونفحصها|Constrained analogs',
        'النظير المقيّد **النشط** بيأكّد الشكل|Active analog confirms'],
      decoy: 'الشكل الفعّال هو **الأقل طاقة** دايماً|False', why: 'الشكل الأقل طاقة مش لازم يكون الفعّال.', sl: '126–127، 149' }
  ];

  /* ===== شو الاستراتيجية؟ (محرّك «شو التشخيص؟»): قرائن وبتخمّن ===== */
  window.PD_DDG_CLINIC = [
    { id: 'k1', ch: 'leads', clues: ['انصمّم أصلاً للذبحة والضغط', 'بيثبّط PDE-5', 'المتطوّعين بالـ Phase I حكوا عن أثر جانبي'], o: ['Sildenafil', 'Diazepam', 'Rotigotine', 'Paroxetine'], c: 0, dx: 'الـ sildenafil: lead من الملاحظة السريرية.', sl: '46–47' },
    { id: 'k2', ch: 'leads', clues: ['دواء معروف استُعمل كـ lead', 'الناتج أقوى بحوالي 10 مرات', 'صنف البنزوديازيبينات'], o: ['Chlordiazepoxide ← diazepam', 'Dopamine ← rotigotine', 'Serotonin ← paroxetine', 'Acetylcholine ← rivastigmine'], c: 0, dx: 'ليغاند معروف: chlordiazepoxide ← diazepam.', sl: '43' },
    { id: 'k3', ch: 'mod', clues: ['من الـ oripavines', 'بنية مقيّدة أكتر من المورفين', 'أقوى بحوالي 3200 مرة'], o: ['Etorphine (rigidification)', 'Methadone (simplification)', 'Codeine (variation)', 'Naloxone (extension)'], c: 0, dx: 'الـ etorphine مثال الـ rigidification.', sl: '107–108' },
    { id: 'k4', ch: 'mod', clues: ['شلنا مجموعة aminosulfonyl', 'الأصل مدرّ', 'الناتج خافض ضغط بدون إدرار'], o: ['Chlorothiazide ← diazoxide', 'Carbutamide ← tolbutamide', 'Morphine ← levorphanol', 'Promazine ← promethazine'], c: 0, dx: 'تعديل مجموعة وظيفية: chlorothiazide ← diazoxide.', sl: '90' },
    { id: 'k5', ch: 'comp', clues: ['طريقة 3D-QSAR', 'بتستعمل ذرّة probe بشبكة', 'حقلين بس: steric وelectrostatic'], o: ['CoMFA', 'CoMSIA', 'COMBINE', 'Topliss'], c: 0, dx: 'الـ CoMFA (Cramer): حقلين.', sl: '143–145' },
    { id: 'k6', ch: 'comp', clues: ['بتبدّل النواة المركزية', 'بتحتفظ بالبدائل المهمة للارتباط', 'منها طلعت الـ statins من الـ mevastatin'], o: ['Scaffold hopping', 'Homologation', 'Docking', 'Hansch analysis'], c: 0, dx: 'الـ scaffold hopping جزء من الـ bioisosterism.', sl: '171–172' },
    { id: 'k7', ch: 'comp', clues: ['طريقة يدوية', 'بدون رياضيات ولا حاسوب', 'أفيد لما التصنيع صعب والفحص سهل'], o: ['Topliss scheme', 'CoMFA', 'De novo design', 'Virtual screening'], c: 0, dx: 'الـ Topliss operational scheme.', sl: '167' },
    { id: 'k8', ch: 'prodrug', clues: ['prodrug للعين', 'بيخترق القرنية أحسن من الأصل', 'كمان بيقلّل السمّية الجهازية'], o: ['Dipivaloylepinephrine', 'Progabide', 'Haloperidol decanoate', 'Methenamine'], c: 0, dx: 'الـ dipivaloylepinephrine للـ glaucoma.', sl: '203، 209' },
    { id: 'k9', ch: 'prodrug', clues: ['bioprecursor', 'بيتحوّل ببكتيريا القولون', 'رابطة azo بتنقطع'], o: ['Sulfasalazine', 'Sulindac', 'Omeprazole', 'Cyclophosphamide'], c: 0, dx: 'الـ sulfasalazine ← 5-ASA + sulfapyridine.', sl: '228' },
    { id: 'k10', ch: 'prodrug', clues: ['pKa حوالي 4', 'بيعلق بالـ pH الحمضي جداً', 'بيرتبط تساهمياً بـ cysteine بمضخة البروتون'], o: ['Omeprazole', 'Valacyclovir', 'Levodopa', 'Minoxidil'], c: 0, dx: 'الـ omeprazole: تنشيط بالبروتون.', sl: '223–224' },
    { id: 'k11', ch: 'prodrug', clues: ['دوائين متآزرين بجزيء واحد', 'ampicillin واحد منهم', 'فيه formaldehyde كـ linker'], o: ['Sultamicillin', 'Bacampicillin', 'Pivampicillin', 'Clindamycin palmitate'], c: 0, dx: 'الـ sultamicillin: mutual prodrug تلاتي.', sl: '219' },
    { id: 'k12', ch: 'hit', clues: ['وزنها 150–300', 'بتنفحص بالـ NMR أو X-ray', 'بنركّز على كفاءة الارتباط مش القوة'], o: ['Fragment-based discovery', 'Random screening', 'Combinatorial solid phase', 'Repurposing'], c: 0, dx: 'الـ FBDD.', sl: '78–79' }
  ];

  /* ===== اقرأ الأرقام (محرّك «اقرأ التحليل»): dir فاضي = بدون سهم ===== */
  window.PD_DDG_LAB = [
    { id: 'l1', ch: 'mod', q: 'قديش الـ therapeutic index؟', labs: [['LD50', '400 mg/kg'], ['ED50', '8 mg/kg']], o: ['50', '3.2', '408', '0.02'], c: 0, why: 'TI = LD50 ÷ ED50 = 400 ÷ 8 = 50.', sl: '111' },
    { id: 'l2', ch: 'mod', q: 'أي مركّب أأمن؟', labs: [['A: LD50 / ED50', '300 / 10'], ['B: LD50 / ED50', '200 / 2']], o: ['B: الـ TI تبعه 100', 'A: الـ TI تبعه 30', 'نفس الشي', 'ما بنقدر نعرف'], c: 0, why: 'A = 30 وB = 100، فهامش الأمان أكبر بـ B.', sl: '111' },
    { id: 'l3', ch: 'comp', q: 'قديش الـ Tanimoto coefficient؟', labs: [['n (كل الـ descriptors)', '20'], ['N11 (1 بالاثنين)', '6'], ['N00 (0 بالاثنين)', '8']], o: ['0.50', '0.30', '0.40', '0.75'], c: 0, why: 'T = 6 ÷ (20 − 8) = 0.50.', sl: '137' },
    { id: 'l4', ch: 'comp', q: 'الـ Tanimoto بين مركّبين 0.9. شو بتتوقّع؟', labs: [['T', '0.90']], o: ['احتمال حوالي 30% بس إنه إلهم نفس النشاط', 'أكيد نفس النشاط', 'أكيد نشاط مختلف', 'ما في معنى للرقم'], c: 0, why: 'بس 30% من المركّبات اللي تشابهها 0.85 أو أكتر إلها نفس النشاط.', sl: '138' },
    { id: 'l5', ch: 'hit', q: 'أي مركّب الـ LE تبعه أعلى؟', labs: [['A: ΔG / ذرّات', '−12 kcal/mol / 40'], ['B: ΔG / ذرّات', '−7 kcal/mol / 14']], o: ['B: حوالي 0.5 لكل ذرّة', 'A: حوالي 0.3 لكل ذرّة', 'متساويين', 'A لأنه أقوى'], c: 0, why: 'LE = ΔG ÷ N: A حوالي 0.3 وB حوالي 0.5، فـ B أكفأ مع إنه أضعف.', sl: '77' },
    { id: 'l6', ch: 'intro', q: 'من 20,000 مركّب بالأنبوب، كم بيوصل للسوق بالمعدّل؟', labs: [['in vitro', '20,000'], ['in animals', '250'], ['in humans', '10']], o: ['واحد', 'عشرة', '250', 'مية'], c: 0, why: 'القمع: 20,000 ← 250 ← 10 ← دواء واحد.', sl: '31' },
    { id: 'l7', ch: 'prodrug', q: 'قديش الـ valacyclovir رفع الامتصاص تقريباً؟', labs: [['Acyclovir امتصاص فموي', '15–20%']], o: ['3–5 مرات', '100 مرة', 'ما تغيّر', 'نزل للنص'], c: 0, why: 'الـ L-valyl ester بيرفع الـ bioavailability 3–5 مرات.', sl: '234' },
    { id: 'l8', ch: 'prodrug', q: 'شو استفدنا من الـ bacampicillin؟', labs: [['Ampicillin امتصاص', '~40%'], ['Bacampicillin امتصاص', '98–99%']], o: ['جرعة أقل بالنص لتلت', 'جرعة أكبر', 'ما في فرق', 'صار بالحقن بس'], c: 0, why: 'الامتصاص صار شبه كامل، فبتكفي نص لتلت الجرعة.', sl: '214، 217' }
  ];

  /* ===== ليش بيصير هيك؟ ===== */
  window.PD_DDG_WHY = [
    { id: 'w1', ch: 'leads', q: 'ليش الهرمونات الببتيدية ما بتنفع بالفم؟', o: ['شحنتها وقطبيتها بتقلّل النفاذية، والـ peptidases بتكسّرها', 'لأنها lipophilic زيادة', 'لأنها بتترسّب بالمعدة', 'لأنها صغيرة كتير'], c: 0, why: 'نفاذية واطية للأمعاء وتكسير بالإنزيمات؛ الـ disulfide بالـ linaclotide حلّ.', sl: '39' },
    { id: 'w2', ch: 'leads', q: 'ليش الـ repurposing أرخص؟', o: ['لأن الأمان والـ PK مثبتين للاستطباب الأصلي', 'لأنه ما بدّه تجارب أبداً', 'لأنه بيجيب براءة اختراع جديدة أكيد', 'لأن الدواء أقوى'], c: 0, why: 'معلومات الأمان والحركية جاهزة، فبتختصر مراحل.', sl: '44' },
    { id: 'w3', ch: 'screen', q: 'ليش المنتجات الطبيعية حركيتها الدوائية غالباً منيحة؟', o: ['مستقلبات ثانوية بتعبر الحواجز وبتدخل الخلايا', 'لأنها كلها صغيرة ومتعادلة', 'لأنها بتنصنع بالروبوت', 'لأنها ما بترتبط بالبروتينات'], c: 0, why: 'الكائنات بتدافع فيها عن حالها، فلازم توصل لجوّا الخلايا.', sl: '53' },
    { id: 'w4', ch: 'druglike', q: 'ليش الروابط الدوّارة الكتير بتضرّ الامتصاص؟', o: ['المرونة الزايدة بتقلّل الـ bioavailability الفموية', 'لأنها بتزيد الذوبان كتير', 'لأنها بتسرّع الإطراح الكلوي', 'لأنها بتعمل روابط تساهمية'], c: 0, why: 'فيبر: مرونة أقل (10 روابط أو أقل) بتحسّن الـ bioavailability.', sl: '63' },
    { id: 'w5', ch: 'druglike', q: 'ليش قاعدة ليبينسكي الأولى (الوزن) منطقية؟', o: ['الروابط الدوّارة وروابط H بيزيدوا مع الوزن', 'لأن الوزن بيحدّد اللون', 'لأن الجزيئات الكبيرة ما بتذوب بالدهن', 'لأن الكبد ما بيستقلب الكبيرة'], c: 0, why: 'الشرائح بتفسّرها: المرونة وروابط H بيكبروا مع الـ MW.', sl: '64' },
    { id: 'w6', ch: 'hit', q: 'ليش الشظايا بتبيّن ارتباط ممكن يضيع بجزيء كبير؟', o: ['لحالها ما في أجزاء زيادة بتعيق دخولها للموقع', 'لأنها بترتبط تساهمياً', 'لأنها أقوى دايماً', 'لأنها lipophilic كتير'], c: 0, why: 'الجزيء الكبير ممكن فيه أجزاء بتعيق، فالتفاعل الجيد بيختفي.', sl: '78' },
    { id: 'w7', ch: 'hit', q: 'ليش بنفحص تثبيط CYP450 بكّير؟', o: ['مؤشّر مبكّر للتداخلات الدوائية', 'لأنه بيحدّد براءة الاختراع', 'لأنه بيقيس الذوبان', 'لأنه بيقيس الـ LE'], c: 0, why: 'تثبيط CYP450 بيرفع مستوى أدوية تانية.', sl: '76' },
    { id: 'w8', ch: 'mod', q: 'ليش الـ carbutamide ما انستعمل للسكري؟', o: ['أثره المضاد للبكتيريا ممكن يعمل مقاومة بكتيرية', 'لأنه ما بنزّل السكر', 'لأنه سام للكبد', 'لأنه ما بينمتصّ'], c: 0, why: 'فعدّلوا NH2 لـ CH3 وطلع tolbutamide.', sl: '89' },
    { id: 'w9', ch: 'mod', q: 'ليش promethazine وpromazine وtrimeprazine أثرهم مختلف؟', o: ['في مستقبلات متعدّدة، والتفريع والطول بيغيّروا مين بيرتبط أحسن', 'لأن واحد منهم prodrug', 'لأنهم بنفس البنية بالضبط', 'لأن الكبد بيحوّلهم لنفس المستقلب'], c: 0, why: 'تغيير صغير بالسلسلة غيّر الانتقائية بين المستقبلات.', sl: '117' },
    { id: 'w10', ch: 'mod', q: 'ليش النظير المقيّد الضعيف ما بيثبت إنه الشكل غلط؟', o: ['ممكن الذرّات الزيادة اللي قيّدته ما بتساع بالموقع', 'لأن التقييد دايماً بيقوّي', 'لأن الشكل الفعّال ما إله وجود', 'لأن النظائر المقيّدة ما بتنفحص'], c: 0, why: 'الضعف ممكن من الحجم الزيادة مش من الشكل.', sl: '127' },
    { id: 'w11', ch: 'comp', q: 'ليش في إشارة سالبة على (log P)² بمعادلة Hansch؟', o: ['لأن في lipophilicity مثالية، والزيادة بعدها بتضرّ', 'لأن الـ lipophilicity ما إلها أثر', 'لأن النشاط بيزيد بلا حدود', 'لأنها خطأ مطبعي'], c: 0, why: 'المنحنى بيطلع وبينزل، فإله قمّة عند log P مثالي.', sl: '164' },
    { id: 'w12', ch: 'comp', q: 'ليش بنحطّ مركّبات غير نشطة بالـ training set؟', o: ['عشان نعرف شو بيفرق النشط عن غير النشط', 'عشان نقلّل التكلفة', 'عشان نزيد الوزن', 'ما في داعي'], c: 0, why: 'الـ model لازم يفسّر فروق النشاط.', sl: '151' },
    { id: 'w13', ch: 'prodrug', q: 'ليش الـ GABA ما بيوصل الدماغ والـ progabide بيوصل؟', o: ['الـ GABA قطبي زيادة، والـ progabide lipophilic بيعبر الـ BBB', 'الـ GABA كبير كتير', 'الـ progabide بيتحلّل بالدم', 'الـ GABA بيرتبط بالألبومين'], c: 0, why: 'الـ prodrug بيعبر وبعدين بيطلق الـ GABA بالدماغ.', sl: '203–204' },
    { id: 'w14', ch: 'prodrug', q: 'ليش الـ cyclophosphamide ما بيشتغل بزراعة الخلايا؟', o: ['بدّه تنشيط بالأكسدة بالكبد', 'لأنه قطبي زيادة', 'لأنه بدّه بكتيريا القولون', 'لأنه بيتحلّل بالماء'], c: 0, why: 'bioprecursor بيتفعّل بالكبد.', sl: '226' },
    { id: 'w15', ch: 'prodrug', q: 'ليش الـ acyclovir انتقائي للخلايا المصابة؟', o: ['أول فسفرة بـ thymidine kinase الفيروسي', 'لأنه ما بيدخل الخلايا السليمة', 'لأنه بيرتبط بالـ DNA البشري', 'لأنه prodrug بالـ azo'], c: 0, why: 'الخلايا السليمة ما بتعمل الفسفرة الأولى.', sl: '232' },
    { id: 'w16', ch: 'prodrug', q: 'ليش الـ minoxidil حالة غريبة؟', o: ['السلفتة عادة بتعطّل الأدوية، بس هون بتفعّله', 'لأنه بيتفعّل بالضوء', 'لأنه ما إله مستقلبات', 'لأنه بيتحلّل بالـ esterases'], c: 0, why: 'الـ sulfotransferase بيعطي minoxidil sulfate الفعّال.', sl: '235' }
  ];
})();
