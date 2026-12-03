/* PharmaDuck — الصيدلانيات (2) · Pharmaceutics II — 2026-12-03
   Built from the course slides (Pharmaceutics II, Dr. Nahed Hegazy, 318 slides: respiratory dosage forms, parenteral
   formulations I–III, ocular, nasal and otic dosage forms, tablets I–II, capsules; sl = page of the slides PDF) and five
   past exams sent by the student (exam 2025 ×2, quiz 1 and two practice banks). The students' marked choices were not
   trusted: every answer was worked out again from the slides; questions on things the slides don't teach say so, and
   chk = the answer should be checked with the lecturer.
   Read by public/challenge/ceutics2.js (and the «تدريبات» games in ceutics2-lab.js).
   PD_CEU2_CHAPTERS · PD_CEU2_QBANK {c, ch, l, sec, q, o, a, e} · PD_CEU2_LESSONS · PD_CEU2_QUIZ {g, q, o, a, e, tf, chk} */
(() => {
const Q = (ch, l, sec, q, o, a, e) => ({ c: 'ceu2', ch, l, sec, q, o, a, e });
const TF = ['True', 'False'];
const Z = (g, q, o, a, e, chk) => ({ g, q, o, a, e, tf: o === TF, chk: !!chk });

window.PD_CEU2_CHAPTERS = [
  { id: 'resp', t: 'Respiratory Dosage Forms', ar: 'الأشكال التنفسية: MDI و DPI والـ nebulisers', c: 'ceu2' },
  { id: 'par', t: 'Parenterals: Routes & Formulation', ar: 'الحقن: الطرق والتصميم', c: 'ceu2' },
  { id: 'parx', t: 'Parenterals: Excipients, Sterilisation & Manufacture', ar: 'الحقن: السواغات والتعقيم والتصنيع', c: 'ceu2' },
  { id: 'eye', t: 'Ocular Dosage Forms', ar: 'أشكال العين', c: 'ceu2' },
  { id: 'nose', t: 'Nasal & Otic Dosage Forms', ar: 'أشكال الأنف والأذن', c: 'ceu2' },
  { id: 'tab', t: 'Tablets: Types & Excipients', ar: 'الأقراص: الأنواع والسواغات', c: 'ceu2' },
  { id: 'tabm', t: 'Tablets: Manufacture, Defects & Coating', ar: 'الأقراص: التصنيع والعيوب والتغليف', c: 'ceu2' },
  { id: 'caps', t: 'Capsules', ar: 'الكبسولات', c: 'ceu2' }
];
window.PD_CEU2_IMG = {};

window.PD_CEU2_LESSONS = {
  resp: {
    sum: 'ليش منعطي الدواء للرئة، تشريح المجاري التنفسية، حجم الحبيبات (**MMAD**)، وأنظمة الإعطاء الثلاثة: **MDI** و **DPI** و **nebulisers** · شرائح 14–54.',
    sec: [
      { h: 'Why the lungs? advantages & disadvantages', b: [
        'بالأساس لأمراض **موضعية**: الربو (β2-agonists, corticosteroids) والالتهابات (gentamicin, ciprofloxacin). وبسبب الدم الغزير بالـ alveoli ممكن امتصاص **جهازي بدون first-pass** (insulin, ergotamine) · شريحة 15.',
        '**أداء النظام بيعتمد على الاثنين: التركيبة وطبيعة جهاز الاستنشاق** · شريحة 16. الأشكال: محاليل للـ nebulisation، وحبيبات (بودرة أو aerosol) · شريحة 17.',
        'المزايا: الجرعة بتوصل لمكان العمل فأعراض جانبية أقل، مساحة كبيرة ودم غزير وحاجز رقيق، **بداية تأثير سريعة**، والجهاز **portable** · شريحة 18.',
        'العيوب: الـ MDI التقليدي بده **تنسيق** بين الضغط والشهيق (وإلا الدواء بينزل بالمجاري العليا)، المخاط الكثير بيعيق الوصول، والثبات الفيزيائي للـ aerosols مشكلة · شريحة 19.'] },
      { h: 'Respiratory tract & particle size', b: [
        'العليا: الأنف، الحلق، البلعوم، الحنجرة. السفلى: القصبة ← bronchi ← bronchioles ← **alveoli**. الأقطار بتصغر باتجاه الـ alveoli وهاد بيأثر كثير على ترسّب الحبيبات · شرائح 20–21.',
        'مساحة الـ alveoli **70–80 m²** مع شبكة شعيرات وحاجز رقيق → امتصاص سريع · شريحة 22.',
        'المجاري الموصلة فيها **cilia** بتطلّع الأجسام الغريبة لفوق، و**goblet cells** بتعمل مخاط بيحبسها (**mucociliary clearance**)؛ والـ alveoli ما فيها هاد النظام فالدواء بيضل فيها أطول · شريحة 24.',
        'العوامل المؤثرة بالترسّب: **حجم الحبيبات** وتأثير الرطوبة عليها (hydrophilic بتكبر) · شريحة 25. المكان المطلوب: **bronchioles للربو**، و **alveoli للامتصاص الجهازي**.',
        '**MMAD** = Mass Median Aerodynamic Diameter. الـ **aerodynamic diameter** = قطر كرة كثافتها 1 g/cm³ إلها نفس سرعة الترسيب: dₐ = √(ρ/ρ₀)·d · شرائح 26–27.',
        'الحبيبات اللي بتوصل للمجاري **السفلى** حجمها **1–5 µm** · شريحة 37.'] },
      { h: 'Metered-dose inhalers (MDIs)', b: [
        'المزايا: portable، رخيص، **مغلق بإحكام** (أكسدة وتلوث أقل)، وفعّال · شريحة 28. العيوب: الدواء غالباً **مشتت** فمشاكل ثبات، أغلب الجرعة ما بتوصل، والفعالية بتعتمد على **تنسيق المريض** · شريحة 29.',
        'المكونات: العلبة، **metering valve**، والتركيبة. التركيبة = **propellant** (CFCs أو HFCs) + الدواء **كمحلول أو، الأشيع، كمعلّق** · شرائح 29–31.',
        'بعد الضغط بتطلع قطرات ~**40 µm**، والـ valve بيحدد الحجم (25–100 µL)؛ الـ propellant بيتبخر بسرعة فبيضل جزيء الدواء الصلب · شريحة 32.',
        'شروط النجاح: حجم ودقة توزيع حبيبات صح (بالـ **milling**)، الحبيبات **بترجع تتعلق بالرج** (التجمّع بيكبرها وبيسد الفوهة)، والـ propellant بيتبخر بسرعة · شرائح 33–34.',
        'وظيفة الـ propellant: **ضغط** لإطلاق الجرعة، و**سرعة تبخر** مناسبة · شريحة 35. ذوبان الدواء بالـ propellant إذا تغيّر مع التخزين → **recrystallisation** وحبيبات أكبر · شريحة 37.',
        'للثبات: **surfactants منخفضة HLB** (0.1–3%): **sorbitan trioleate، sorbitan sesquioleate، oleic acid**؛ و**ما بنزيد اللزوجة** بالـ MDI · شرائح 38–39.',
        'الـ **ethanol** co-solvent قليل الاستعمال بالـ MDI لأنه بيبطئ تبخر القطرات · شريحة 40.',
        'التصنيع: **Pressure filling** (خليط مع propellant عالي الغليان على ≤20 °C، نسكّر ونضيف الثاني تحت ضغط) و **Cold filling** (كله على ~**−30 °C**) · شرائح 41–42.'] },
      { h: 'Dry-powder inhalers (DPIs)', b: [
        'البودرة بتنسحب **بشهيق المريض** فما في propellant. وذُكر إن الـ MDI أكفأ من الـ DPI · شريحة 43.',
        'أنواعها: الدواء بكبسولة hard gelatin جوا الجهاز، أو **blister** (4 أو 8 جرعات بقرص)، أو مخزون متعدد الجرعات جوا الجهاز · شرائح 44–46.',
        'الدواء **MMAD < 5 µm**. السواغات: **diluent/filler** لأن الجرعة صغيرة، و**carrier** لتحسين الانسياب · شرائح 46–47.',
        'الأشيع **lactose (MMAD 30–60 µm)**: كبير فما بيوصل للمجاري السفلى؛ الدواء بيلتصق عليه وبينفصل عنه قبل ما يصطدم الـ lactose بالحلق. التداخل بيعتمد على المساحة، طاقة السطح، والشكل (والـ milling) · شرائح 48–49.'] },
      { h: 'Nebulisers', b: [
        'طاقة (غاز عالي السرعة أو ultrasonic) بتحوّل المحلول لقطرات بتنستنشق بـ **facemask**. للحالات **الحادة** (نوبة ربو، عدوى) أو للي ما بيقدر يستعمل غيرها · شريحة 50.',
        'الـ vehicle = **water for injections** (المحاليل **sterile**)؛ الـ **pH > 5** لأن الحامضي بيعمل bronchoconstriction (buffers: citrate, phosphate) · شريحة 51.',
        'Co-solvents: PG، glycerol، ethanol بتركيز غير سام · شريحة 52. لازم **iso-osmotic** (NaCl, KCl, mannitol) لأن الـ hypo/hyper بيعمل bronchoconstriction · شريحة 53.',
        'Antioxidants مائية (بس الـ **sulphites ممكن تعمل bronchospasm**)؛ وأغلبها **single-dose** فما فيها preservatives · شريحة 54.'] }
    ],
    tip: 'الربو = **bronchioles**، الجهازي = **alveoli** (1–5 µm). MDI: propellant + surfactant منخفض HLB؛ DPI: lactose carrier؛ nebuliser: sterile و pH > 5 و iso-osmotic.'
  },
  par: {
    sum: 'الحقن: أنواعها، طرق الإعطاء (IV، IM، SC والطرق الثانية)، المزايا والعيوب، وكيف بنختار نوع التركيبة حسب الذوبان والطريق والحجم ومدة التأثير · شرائح 55–92.',
    sec: [
      { h: 'Parenterals in general', b: [
        'حقن الدواء **كمحلول أو معلّق أو مستحلب**؛ **large-volume** أو **small-volume**؛ والطرق الرئيسية **IV، IM، SC** · شريحة 56.',
        'حجم الحقنة وسرعة التأثير المطلوبة بيحددوا نوع التركيبة. الحقن **sterile** و **pyrogen-free** وتصنيعها أغلى · شريحة 57.'] },
      { h: 'The main routes: IV, IM, SC', b: [
        '**IV**: بوريد كبير؛ استجابة **سريعة ومتوقعة** و**100% bioavailability**. **large (حتى 500 mL) و small (حتى 10 mL)**؛ الكبيرة **infusion** بمعدل مضبوط (TPN، أملاح) · شريحة 59.',
        'بالـ IV: محاليل أو مستحلبات قطراتها **<1 µm**؛ **ممنوع المعلّقات** (أو محاليل بتترسب بالدم). بينفع للأدوية **المهيّجة** لأنها بتتخفف بالدم؛ السرعة الزايدة بتعمل **drug-induced shock** · شريحة 60.',
        '**IM**: gluteal، vastus lateralis، deltoid؛ الحجم **1–3 mL** (حتى 10 بجرعات مقسمة)؛ التقنية الغلط بتأذي العضلة. امتصاص سريع **ثاني بعد الـ IV**؛ المحلول المائي أسرع من المعلّق أو الزيتي؛ وبيستعمل للـ **controlled release** · شريحة 61.',
        '**SC**: بطبقة الدهن تحت الـ dermis؛ تأثير **أبطأ**. الحجم ~**1 mL**؛ وحتى 1000 mL بالـ **hypodermoclysis** لما الوريد صعب (مع **hyaluronidase**). المستحضرات اللزجة ما بتنعطى SC؛ وهو **طريق الإنسولين** · شرائح 62–63.'] },
      { h: 'Other routes', b: [
        '**Intradermal**: بطبقة الـ dermis، **للتشخيص** (الحساسية، **tuberculin**)، امتصاص بطيء، ~**0.1 mL** · شريحة 65.',
        '**Intra-arterial**: بشريان؛ بده تدريب (الأعصاب جنبه)؛ لـ **radiopaque media** لتصوير الأعضاء ولـ **أدوية السرطان** بتركيز عالي بالعضو · شريحة 66.',
        '**Intrathecal**: للسائل الدماغي الشوكي (CSF) مثل العدوى. **Intradural** = **جوّا** الأم الجافية، **Extradural** = **برّا** الأم الجافية جوّا الـ spinal caudal canal؛ للتخدير الشوكي · شريحة 67.',
        '**Intracardiac**: بعضلة القلب بالطوارئ. والـ IV للتأثير السريع، والـ IM/SC للإطلاق المتحكم · شريحة 68.'] },
      { h: 'Advantages & disadvantages', b: [
        'المزايا: **استجابة فورية** (cardiac arrest, anaphylaxis)، للأدوية سيئة الـ bioavailability أو اللي بتتكسر بالمعدة (**insulin, peptides**)، للمريض **فاقد الوعي أو اللي بيستفرغ أو ما بيبلع**، تحكم الطاقم بالجرعة، تأثير موضعي (تخدير)، تصحيح الأملاح، أشكال سريعة أو **long-acting** (معلّقات IM/SC)، و **TPN** · شرائح 69–70.',
        'العيوب: تصنيع معقد (**aseptic**) وطاقم مدرّب، بدها **مهارة** (المعلّق إذا انعطى IV بالغلط بيسد الشعيرات الرئوية)، **ألم**، حساسية **سريعة وشديدة**، و**صعب نرجع** التأثير بعد الحقن · شرائح 71–72.'] },
      { h: 'Choosing the type of preparation', b: [
        'الاختيار حسب: **ذوبان الدواء**، الطريق، الحجم، وبداية/مدة التأثير · شريحة 79.',
        'ذوبان **جيد** → محلول. **متوسط** → **co-solvents** (أو معلّق، مع خطر recrystallisation). **ضعيف** → **معلّق** · شرائح 80–81.',
        'الطريق: الـ **IV لازم محاليل مائية** ما بتترسب (أو مستحلب قطراته صغيرة)؛ **المعلّقات والمحاليل الزيتية IM أو SC فقط** · شريحة 82.',
        'الحجم: **large-volume (حتى 500 mL) IV** (وأحياناً SC)؛ الـ small-volume بكل الطرق · شريحة 83.',
        'السرعة: الـ IV فوري؛ IM/SC أبطأ؛ **المحلول المائي أسرع امتصاصاً** من المحلول الزيتي والمعلّق الزيتي والمائي، فهدول بيعطوا **تأثير مطوّل**. مثال: soluble insulin SC بيبدأ ~30 دقيقة ومدته حتى 8 ساعات، والمعلّقات (intermediate/long) 16–35 ساعة · شرائح 84–85.'] },
      { h: 'Drug properties in suspensions', b: [
        'خصائص الدواء مهمة **بالمعلّقات** (للذوبان والامتصاص)، وتأثيرها محدود بالمحاليل · شريحة 86.',
        'الحالة الصلبة (crystalline/amorphous, **polymorphism**)، ذوبان الـ **salt form**، و**حجم الحبيبات** · شرائح 87–88.',
        '**Noyes–Whitney**: dM/dt = DAC_s/h — سرعة الذوبان طردياً مع الذوبان المشبع ومع المساحة. **Protamine (و zinc) insulin** ذوبانه أقل بكثير من الـ soluble insulin فمدته أطول · شرائح 88–89.',
        'حبيبات **أكبر** = مساحة أقل = ذوبان أبطأ = مدة أطول: testosterone propionate 40–100 µm → 8 أيام، 50–200 µm → 12 يوم؛ والـ **isobutyrate** (أكثر lipophilic) → 20 يوم · شريحة 91.',
        'وحسب **Stokes**: حبيبات أصغر = ترسيب أبطأ = ثبات فيزيائي أحسن · شريحة 92.'] }
    ],
    tip: 'IV: سريع، 100%، محاليل بس · IM: ثاني أسرع، 1–3 mL · SC: ~1 mL، الإنسولين · ID: 0.1 mL للتشخيص. Intradural جوّا، Extradural برّا.'
  },
  parx: {
    sum: 'سواغات الحقن (الماء وأنواعه، الزيوت، co-solvents، surfactants، buffers، polymers، preservatives، tonicity، antioxidants)، طرق التعقيم الخمسة، وتصنيع المحاليل والمعلّقات والمستحلبات · شرائح 93–141.',
    sec: [
      { h: 'Water for injections & pyrogens', b: [
        '**Water for Injection (WFI)**: للمحاليل، للمعلّقات المائية، وللطور الخارجي بالمستحلبات؛ صافي بدون ريحة، **pH 5–7**، أملاح ذائبة **<10 ppm** · شريحة 94.',
        '**Water for Injections USP** = **non-sterile** وبيستعمل لمنتجات بتنعقم **terminally** · شريحة 95.',
        '**Sterile Water for Injections USP** = معقّم، **single units (1 L)**، ممكن فيه **أملاح ذائبة أكثر** من العبوة؛ لإذابة البودرات (antibiotics) قبل الحقن · شريحة 95.',
        '**Pyrogens** (بتعمل حرارة، من Gram-negative): **ثابتة بالحرارة**، **بتذوب بالماء** (فالفلترة العادية ما بتشيلها)، وما بتتأثر بالـ bactericides. بتنشال بـ **distillation** أو **reverse osmosis**؛ التخزين على **5 °C أو 60–90 °C** إذا أكثر من 24 ساعة؛ والعبوات بتنظف بـ **250 °C 30–45 د** أو **180 °C 3–4 س** · شرائح 96–97.',
        '**Bacteriostatic WFI USP**: معقّم وبدون pyrogens وفيه **0.9% benzyl alcohol**، بعبوة **multidose 30 mL**؛ **بس لحجوم أقل من 5 mL** (سمية) · شريحة 98.'] },
      { h: 'Oils, co-solvents & surfactants', b: [
        'الزيوت (**fixed oils**: corn، cottonseed، peanut، **sesame الأفضل لأنه أثبت**) للأدوية غير الذائبة بالماء، لمعلّقات الأدوية الذائبة أو غير الثابتة بالماء، وللطور الداخلي بالمستحلبات؛ **بدون** mineral oil أو paraffin · شريحة 99.',
        'مشاكلها: **ألم وتهيّج** (اللزوجة بتزيد بالبرد)، والحساسية للزيت (لازم ينكتب على العبوة). **Benzyl benzoate** بيزيد ذوبان الدواء بالزيت · شريحة 100.',
        '**Co-solvents**: glycerol، propylene glycol، **PEG 400**، ethanol (العالي بيوجع)؛ سميتها **أعلى بالـ IV**؛ وتركيزها لازم يكفي للذوبان بدون تهييج · شرائح 101–102.',
        '**Surfactants**: للإذابة **فوق الـ CMC** (micelles)؛ وبالمعلّقات بتمنع **caking** حتى **تحت الـ CMC**. غالباً **nonionic**: Tween (0.1–0.5%)، **Poloxamers**، **lecithin**. منخفض HLB للمعلّق الزيتي وعالي HLB للمائي · شرائح 103–105.',
        'أمثلة: steroids بـ Tween + Span، والفيتامينات A, D, E, K (مثل **phytomenadione** بـ mixed micelles) · شريحة 106.'] },
      { h: 'Buffers & polymers', b: [
        '**Buffers** بتحافظ على **ذوبان** الدواء و**ثباته الكيميائي**: acetate، citrate، phosphate · شريحة 107.',
        'البوليمرات بالمعلّقات أكثر من المحاليل؛ بالمحاليل بتزيد اللزوجة (صعوبة بالإبرة وألم)، فبتنحصر بـ **المحاليل المائية لزيادة الذوبان بالـ complexation** (مثل **PVP** بحقن tetracycline البيطرية) · شرائح 108–109.',
        '**ما بنستعمل بوليمرات lipophilic** للإذابة بالزيت؛ بنستعمل **Span** أو **benzyl benzoate**. بالمعلّقات المائية: **steric stabilisation** وزيادة اللزوجة · شريحة 110.',
        'المعلّقات **الزيتية** بتثبت بأملاح الأحماض الدهنية اللي بتزيد اللزوجة: **aluminium stearates**، **trihydroxystearin (Thixcin)** — مش بالبوليمرات · شريحة 111.'] },
      { h: 'Preservatives, tonicity & antioxidants', b: [
        '**Preservatives** لما المنتج **multidose** أو **ما انعقّم terminally**: parabens 9:1 (~0.2%)، **phenol** (0.25–0.5%)، **chlorocresol** (0.1–0.3%). بتتفاعل مع الـ surfactants والعبوة فبنزيدها. المنتجات **الزيتية ما بدها** preservative · شرائح 113–115.',
        '**Osmolarity** (mosmol/kg)؛ **isotonic** ~**291 mosmol/L**. الـ **hypotonic** → الكريات بتنفخ وتنفجر (**haemolysis**)؛ الـ **hypertonic** → **crenation** · شرائح 116–117.',
        'كثير من حقن الـ IV **hypertonic** (300–500 بتنعطى بسرعة؛ والأعلى بخط مركزي ببطء). **الـ IV ما لازم يكون hypotonic**؛ بنصححه بـ **NaCl أو dextrose** · شرائح 117–118.',
        '**Antioxidants**: بتمنع الـ free radicals (BHA, BHT) أو reducing agents (**metabisulphite, formaldehyde sulphoxylate**)؛ و**chelating agents** (EDTA)؛ وغسل العبوة بـ **nitrogen** · شرائح 119–120.'] },
      { h: 'Sterilisation methods', b: [
        '**Sterilisation** = غياب الكائنات الحية (بقتلها أو إزالتها). 5 طرق: **moist heat، dry heat، filtration، ionising radiation، gas** · شرائح 121–122.',
        '**Moist heat (autoclave)**: بخار تحت ضغط، أكفأ وبحرارة أقل؛ بيخثّر البروتينات. **121 °C و 15 psi = 20 دقيقة** (10 psi = 30 د) + lag time. للزجاج والضمادات والـ closures و**المحاليل المائية** الثابتة بالحرارة · شرائح 123–125.',
        '**Dry heat (oven)**: dehydration ثم أكسدة؛ أقل كفاءة فحرارة أعلى ووقت أطول: **170 °C 1 س، 160 °C 2 س، 140 °C 4 س**. **للزيوت** والسوائل غير المائية (glycerin, PG)، المواد الثابتة، والزجاج · شرائح 126–127.',
        '**Filtration**: **0.22 µm** بيشيل (ما بيقتل) البكتيريا والفطريات؛ قبله clarifying filters (1, 0.45 µm). للمحاليل **thermolabile**، رخيصة وفعالة؛ الخطر عيب بالفلتر · شرائح 128–129.',
        '**Ionising radiation**: **gamma 25–40 kGy**، غالية؛ بعض المواد ما بتتحمّلها · شريحة 130.',
        '**Gas**: **ethylene oxide** أو propylene oxide مع CO₂؛ أكفأ مع رطوبة (حتى 60%) و ~55 °C؛ للأجهزة الطبية؛ وبدها وقت ليطلع الغاز السام · شرائح 131–132.'] },
      { h: 'Manufacture of parenterals', b: [
        'بمنطقة **aseptic** خاصة، معدات بتنعقم **in situ**، مدخل بـ **positive airflow**، هوا مفلتر، ولبس معقّم · شرائح 133–134.',
        '**محلول مائي**: إذا ثابت بالحرارة → نعبي ونسكّر ثم **autoclave** (بدون preservative إلا إذا multidose). إذا **thermolabile** → **filtration** وتعبئة **aseptic** (وغالباً preservative) · شريحة 135.',
        '**محلول زيتي**: **ما بينعقم بالـ moist heat**؛ نعقّم الزيت **بالـ dry heat**، ونضيف الدواء (أو دواء معقّم إذا ما بيتحمل) · شريحة 136.',
        '**معلّق مائي**: **ما بينفلتر**؛ نفلتر الـ vehicle ونضيف **دواء معقّم** ونشتته aseptically (وممكن ball mill معقّم) · شرائح 137–138.',
        '**معلّق زيتي**: dry heat للزيت + دواء معقّم، أو dry heat للمنتج كله إذا بيتحمل · شريحة 139.',
        '**مستحلبات الحقن**: غالباً **o/w** (IM للإطلاق المتحكم، IV للـ **TPN**). مشاكلها: surfactants محدودة، قطرات **<1 µm** للـ IV، و**صعب تعقيمها** (الحرارة والفلترة غير مناسبة) · شرائح 140–141.'] }
    ],
    tip: 'WFI USP = **non-sterile**؛ Sterile WFI = معقّم 1 L؛ Bacteriostatic = benzyl alcohol و <5 mL. Autoclave 121 °C/20 د؛ dry heat 160 °C/2 س؛ فلتر 0.22 µm.'
  },
  eye: {
    sum: 'أشكال العين: المزايا والعيوب، الـ conjunctiva والـ cornea والدموع، محاليل ومعلّقات العين وسواغاتها، تصنيعها، ومراهم العين · شرائح 143–174.',
    sec: [
      { h: 'Overview, advantages & disadvantages', b: [
        'لأمراض العين **الموضعية** (عدوى، التهاب) وكمان **glaucoma**؛ الأشكال: **محاليل، مراهم، معلّقات**، وحقن intraocular للحالات الصعبة. **لازم sterile**. (الأنف والأذن **non-sterile**) · شريحة 144.',
        'المزايا: تركيز عالي بمكان العمل، أعراض جانبية أقل، والمريض بيقدر يحطها بعد تدريب · شريحة 145.',
        'العيوب: **بقاء ضعيف**: الدموع **7 µL** (للعين اللي بترمش) و **30 µL** (اللي ما بترمش) وقطرتين ~**100 µL**؛ الـ **pilocarpine** بينشال خلال **<2 دقيقة** وبيمتص ~**1%** بس · شريحة 146.',
        'فبدها **جرعات متكررة** بتركيز عالي (compliance أقل)، تصنيع معقّم، ألم وتهيّج، و**المراهم بتغبّش النظر** مؤقتاً · شريحة 147.'] },
      { h: 'The eye: conjunctiva, cornea, tears', b: [
        '**Conjunctiva**: مساحة ~18 cm²، بتساعد على الـ tear film، و**نفاذيتها أعلى من الـ cornea** · شريحة 148.',
        '**Cornea** 3 طبقات: **epithelium** (جنب الـ conjunctiva، غنية بالدهون)، **stroma** (مائية، collagen)، **endothelium** (دهنية، طبقة وحدة). الدواء لازم يكون عنده **ذوبان متوسط بالدهون والماء ووزن جزيئي منخفض**. الـ cornea **non-vascular وسالبة الشحنة** · شريحة 149.',
        '**الدموع**: pH **7.4** وبافر قوي (بيعادل من 3.5 لـ 10)؛ **isotonic** مع الدم؛ والقطرات بتتحمل tonicity بين **0.7 و 1.5% NaCl** · شريحة 150.'] },
      { h: 'Ocular solutions & suspensions', b: [
        'الأنواع: محاليل، معلّقات، مراهم؛ بـ dropper أو tube · شريحة 152. **المعلّقات** لما الدواء مش ثابت كيميائياً أو للـ **steroids** (dexamethasone, prednisolone) لأن الشكل الـ lipophilic أقوى · شريحة 153.',
        'اختيار الـ **salt**: حسب الذوبان، وبعض الأملاح **بتلسع** · شريحة 155. حبيبات المعلّق: **95% أقل من 10 µm** (التهييج) · شريحة 156.',
        'الـ **pH** بيأثر على الثبات والراحة والامتصاص · شريحة 157. الـ **pilocarpine** أثبت بـ pH منخفض: على 121 °C بـ pH 6.8 نص عمره **34 دقيقة**، وبالـ pH الأقل 24 ساعة. **إذا buffered لـ pH 6.8 ما بينعقم بالحرارة**: **aseptic filtration** · شرائح 158–159.',
        'الامتصاص: لازم الشكلين المتأين وغير المتأين موجودين؛ **borate buffer** لـ pH ~5 (أدوية حامضية)، و**phosphate** للـ pH الفسيولوجي · شريحة 160.'] },
      { h: 'Excipients of eye drops', b: [
        'الـ vehicle = **Purified Water USP** (الـ WFI **مش شرط**)؛ وأحياناً زيت إذا الدواء مش ثابت بالماء · شريحة 161.',
        '**Viscosity agents** (hydrophilic): لضبط نزول القطرة و**إطالة بقائها** (وثبات المعلّق): **HPMC (Hypromellose)**، **poly(vinyl alcohol)** (3 درجات)، **poly(acrylic acid)** · شرائح 162–163.',
        '**Preservatives** لأنها **multidose**: cationic (**benzalkonium، benzethonium** — بتتعارض مع الأدوية **anionic** والبوليمرات nonionic)، **parabens 0.2%**، **organic mercurials** (phenylmercuric acetate/nitrate, **thimerosal**)، و **organic alcohols** (**chlorobutanol, phenylethyl alcohol**) · شرائح 164–165.',
        '**Antioxidant**: sodium metabisulphite ~0.3%. **Surfactants**: **nonionic** بس (الـ anionic بنتجنبها) · شرائح 166–167.'] },
      { h: 'Manufacture & eye ointments', b: [
        'المحاليل: إنتاج نظيف ثم **autoclave** إذا ثابتة؛ أو clarification (~**1 µm**) ثم **0.22 µm** وتعبئة aseptic إذا thermolabile. **المعلّقات ما بتنفلتر**: دواء معقّم + vehicle معقّم aseptically · شرائح 168–169.',
        '**مراهم العين**: للعدوى والالتهاب؛ دهنية وبتغبّش (فبالليل)؛ بتضل **2–4 أضعاف** المحاليل فجرعات أقل · شرائح 170–171.',
        'القواعد: **hydrocarbon**، non-emulsified absorption، و water-soluble/gels (تغبيش أقل) · شريحة 172.',
        'القواعد الـ hydrocarbon أو قليلة الماء **ما بدها سواغات إضافية** (إلا antioxidant زيتي)؛ أما الجل المائي (poly(acrylic acid) >95% ماء) فبده preservatives و buffers و antioxidants مائية · شريحة 173.',
        'التصنيع: **sterile**؛ التعقيم النهائي صعب للزوجة، فبنعقّم القاعدة بالحرارة ونضيف **دواء معقّم** ونخلط ونعبّي **aseptically** · شريحة 174.'] }
    ],
    tip: 'العين: **sterile، multidose فبدها preservative**. الدموع 7 µL، الـ pilocarpine 1%، الـ cornea non-vascular وسالبة. معلّق العين <10 µm. pH 6.8 = فلترة مش حرارة.'
  },
  nose: {
    sum: 'الأنف: الاستعمالات الموضعية والجهازية، والمحافظة على الـ cilia (pH، isotonic، ماء، لزوجة، preservatives). الأذن: الـ vehicles والـ preservatives واللزوجة · شرائح 175–192.',
    sec: [
      { h: 'Nasal uses', b: [
        'تركيبات **مائية** للأنف: **الاحتقان** (ephedrine, pseudoephedrine)، **الحساسية** (beclomethasone, cromoglicate)، والعدوى (mupirocin) · شريحة 176.',
        'وممكن **امتصاص جهازي سريع بدون first-pass**: **الشقيقة** (ergot, sumatriptan)، **desmopressin** (diabetes insipidus)، gonadotrophin analogues، و**nicotine** · شريحة 176.',
        'لازم **ما تعطّل الـ cilia**، عشان هيك **ما بنستعمل vehicles غير مائية** · شريحة 177.'] },
      { h: 'Formulating nasal products', b: [
        '**pH 5.5–6.5** (citrate, phosphate). الـ pH بيأثر على **التأين والامتصاص الجهازي**، بس **ما بيأثر** على الأدوية اللي بتشتغل موضعياً (مضادات الميكروبات) · شريحة 179.',
        '**Isotonic** (NaCl) للحفاظ على الـ cilia · شريحة 180.',
        'الـ vehicle = **purified water**؛ co-solvents قليلة (glycerol, PEG, PG)؛ و**glycerol humectant** بيقلل التهيّج · شريحة 180.',
        '**اللزوجة** بتأثر على سهولة الإعطاء والبقاء؛ (MC، HEC، Na CMC، poly(acrylic acid)) قريبة من لزوجة المخاط؛ و**الـ spray أقل لزوجة** من القطّارة · شرائح 181–182.',
        '**Preservatives** لأنها **multidose**: chlorobutanol 0.5%، **parabens 0.2%**، **benzalkonium** 0.002–0.02%، **thimerosal** (غالباً مع BKC). ممكن تعمل **rebound congestion** بس لازمة · شريحة 183.',
        'Antioxidants مائية (metabisulphite) لأدوية مثل adrenaline. **التصنيع زي باقي المحاليل non-sterile** · شريحة 184.'] },
      { h: 'Otic dosage forms', b: [
        'للأذن: عدوى، التهاب، ألم؛ ممكن معلّقات ومراهم بس **أغلبها محاليل**؛ **non-sterile** · شرائح 144، 186.',
        'الأدوية: مخدرات موضعية (benzocaine)، steroids، مضادات ميكروبات، و**مليّنات الشمع** (carbamide peroxide) · شريحة 187.',
        'الـ vehicle: **مائي**، **غير مائي** (mineral oil, **arachis oil**)، أو **glycols** (PG, glycerol). **الغير مائية لإزالة الشمع** لأنها lipophilic بتذوّبه · شريحة 189.',
        '**Preservatives** نفس العين والأنف؛ **BKC + thimerosal** غالباً مع بعض؛ و**ما بنحتاجها إذا الماء قليل** · شريحة 190.',
        'اللزوجة بالـ hydrophilic polymers للمائية؛ أما الـ **glycerol** فلزج لحاله · شريحة 191. **Antioxidants** لتحسين **ثبات** الدواء، واختيارها حسب الذوبان · شريحة 192.'] }
    ],
    tip: 'الأنف: **مائي، pH 5.5–6.5، isotonic، multidose → preservative**، non-sterile. الأذن: الزيت لإزالة الشمع، والقليلة الماء بدون preservative.'
  },
  tab: {
    sum: 'الأقراص: أنواعها (conventional, multiple compressed, enteric, sugar, film, chewable, effervescent, buccal/sublingual, vaginal)، مزاياها وعيوبها، وسواغاتها · شرائح 193–242.',
    sec: [
      { h: 'Tablet types I', b: [
        'الأشكال الصلبة ~**90%** من الأشكال الجهازية؛ والأقراص انتشرت لـ**سهولتها وتنوّع أنواعها** · شريحة 194.',
        '**Conventional**: تفكك سريع وإطلاق سريع بالمعدة · شريحة 196.',
        '**Multiple compressed**: طبقتين أو أكثر (**multi-layered** أو **compression coated**) · شرائح 197–198. استعمالاتها: **فصل أدوية متعارضة**، إطلاق بسرعات أو أماكن مختلفة، وأقراص مغلّفة للطعم المر أو **المهيّجة للمعدة** (NSAIDs) أو **غير الثابتة بالحمض** · شريحة 203.',
        '**Enteric-coated**: بوليمر ما بيذوب بالمعدة وبيذوب بالأمعاء (pH أعلى)؛ لحماية الدواء (erythromycin) أو المعدة (NSAIDs) · شريحة 204.',
        'بوليمرات الـ enteric: **CAP** (cellulose acetate phthalate, pH > 6)، **HPMC succinate**، و **Eudragit L100 (pH 5.5)** و **S100 (pH 7)**؛ أما **Eudragit E100 بيذوب بالمعدة** (film) · شرائح 205–206، 208.'] },
      { h: 'Tablet types II: coatings', b: [
        '**Sugar-coated**: للمنظر وإخفاء المرارة؛ قلّ استعمالها بسبب **الخصائص الميكانيكية الأحسن للـ film** · شريحة 207.',
        '**Film-coated**: بوليمر (+ **plasticiser** للمرونة)؛ أقوى ميكانيكياً وبيغطي الكتابة المحفورة، بس **أقل أناقة** من السكر. بوليمرات بتذوب بالمعدة: **HPMC، HPC، Eudragit E100** · شريحة 208.',
        'الـ film للتحكم بالإطلاق أو استهداف مكان (القولون)؛ الغلاف **غير الذائب** بيطلق بالانتشار: **ethylcellulose** (غير ذائب بكل pH، بده plasticiser مثل triethyl citrate) و **Eudragit RS و RL** (**RL أكثر نفاذية من RS**) · شرائح 209–210.',
        'الاستهداف: enteric للـ pH > 5.5 (**L100**)، و**القولون pH > 7 (S100)** · شريحة 211.'] },
      { h: 'Other tablet types', b: [
        '**Chewable**: للأطفال ولمين ما بيبلع، وللـ **antacids**؛ و**ما بنستعمله إذا الطعم مشكلة** · شريحة 212.',
        '**Effervescent**: **حمض عضوي (citric) + sodium bicarbonate** مع الماء → **CO₂** بيفكك القرص؛ **امتصاص أسرع** من الأقراص العادية؛ عيوبها الماء والتغليف **المانع للرطوبة (aluminium foil)** · شرائح 213، 215.',
        '**Buccal** (بين الخد واللثة) و **sublingual** (تحت اللسان): بتذوب **ببطء** وبتمتص عبر الغشاء؛ **امتصاص جهازي سريع** (GTN) أو لما الفم مش مناسب (غثيان)؛ **بتتجنب first-pass**؛ ما بتتفكك وما فيها شي بيدر اللعاب · شرائح 216، 220.',
        '**Vaginal**: بيضاوية، بتذوب **ببطء** (مش تفكك) لتأثير **موضعي** (وممكن جهازي) · شريحة 221.'] },
      { h: 'Advantages & disadvantages', b: [
        'المزايا: سهلة وأنيقة، أنواع وسرعات إطلاق كثيرة، استهداف مكان بالجهاز الهضمي، **أكثر من دواء حتى لو متعارضين**، كل الأدوية **ما عدا البروتينات**، إخفاء الطعم أسهل، رخيصة، علامات تعريف، و**ثبات أفضل** · شرائح 223–224.',
        'العيوب: خطوات تصنيع كثيرة (فقد أكثر)، الامتصاص بيعتمد على عوامل فسيولوجية (gastric emptying)، بعض الأدوية **ضغطها سيئ**، وصعوبة البلع (والحل effervescent) · شريحة 225.'] },
      { h: 'Excipients: diluents, binders, disintegrants', b: [
        '**Diluents/fillers**: لزيادة **وزن** الأقراص قليلة الدواء فيصير التصنيع **أكثر موثوقية وتكرارية**: lactose، starch، dibasic calcium phosphate، **MCC**، mannitol · شريحة 230.',
        '**Binders**: بوليمرات للـ **wet granulation**، كمحلول أو صلب: **HPMC** 2–5%، **PVP** 0.5–5%، **sucrose** 50–67% (قاسية وبتتأثر بالرطوبة)، **MCC 20–90%** (binder و diluent)، **acacia** · شرائح 231–232.',
        '**Disintegrants**: لتكسير القرص لـ granules بالمعدة، ضرورية للأقراص الـ hydrophobic أو المضغوطة كثير؛ التفكك خلال **15 دقيقة**. أمثلة: **starch، MCC، sodium starch glycolate، croscarmellose (0.5–5%)، crospovidone (2–5%)، pregelatinised starch**؛ أو **الغاز** بالـ effervescent · شرائح 233–234.'] },
      { h: 'Excipients: lubricants, glidants & others', b: [
        '**Lubricants**: بين وجه الـ die والقرص لتقليل الاحتكاك وقت الـ **ejection**؛ قلّتها → سطح **pitted** ورفض الدفعة · شريحة 235.',
        '**غير ذائبة**: **Mg stearate (0.25–0.5%)**، stearic acid، glyceryl behenate/palmitostearate. **ذائبة**: **PEG (4000–8000)** — **فعاليته أقل من Mg stearate**، polyoxyethylene stearates، و**lauryl sulphate salts** (1–2%) اللي كمان **بتزيد ذوبان** الأدوية قليلة الذوبان · شرائح 236–237.',
        '**Glidants**: بتحسّن **انسياب البودرة** بالـ hopper والـ die (جزيئات صغيرة بين الحبيبات)؛ **hydrophobic** فما نكثّرها؛ **talc (5–30%)** و **colloidal silicon dioxide (0.1–0.5%)** · شريحة 238.',
        'متفرقات: **Adsorbents** لإدخال سائل (MgO/carbonate, kaolin, bentonite)؛ مُحليات ونكهات (للمرّ والـ **chewable**)؛ ألوان (بمحلول الـ granulation)؛ و **surfactants** (SLS) للتبلل والتفكك والذوبان · شرائح 239–242.'] }
    ],
    tip: 'Enteric: CAP، HPMC succinate، L100 (5.5)، S100 (7، القولون). E100 للمعدة. RL أكثر نفاذية من RS. Disintegrant يسرّع الذوبان؛ PEG lubricant ذائب وأضعف من Mg stearate.'
  },
  tabm: {
    sum: 'طرق تصنيع الأقراص (wet granulation, dry granulation, direct compression)، مكابس الأقراص، العيوب (pitting, capping, lamination)، والتغليف وأجهزته ومشاكله · شرائح 243–297.',
    sec: [
      { h: 'Choosing a method & wet granulation', b: [
        'الطرق: **wet granulation**، **dry granulation** (slugging أو **roller compaction**)، و**direct compression**. الاختيار حسب ثبات الدواء، المعدات، التكلفة، والسواغات · شرائح 244–245.',
        'خطوات الـ wet: خلط (بدون lubricant) ← **granulation** (حبيبات **0.2–4 mm**) بسائل (ماء، isopropanol، ethanol) و**binder** ← تجفيف ← طحن ← خلط مع الـ lubricant ← ضغط · شرائح 246–248.',
        'فوائد الـ granules: **تمنع الفصل (segregation)**، تحسّن الانسياب والضغط، وغبار أقل · شريحة 247.',
        'مزايا الـ wet: segregation أقل، مناسبة **للجرعات القليلة**، **سواغات عادية**، أغلب المصانع مبنية عليها، والأقراص **بتتحمل التغليف** · شريحة 249.',
        'عيوبها: خطوات كثيرة؛ **مذيبات** (تحلّل مائي → نستعمل hydroalcoholic أو alcohol؛ الدواء ممكن يذوب ويتبلور بشكل polymorph ثاني)؛ و**حرارة** للتجفيف (غالي وخطر للأدوية الحساسة) · شرائح 250–251.',
        'هي **الأكثر استعمالاً**، بس **أقل كفاءة** من الـ direct compression · شريحة 252.'] },
      { h: 'Dry granulation', b: [
        'بدون مذيب: **ضغط عالي** بيجمّع الحبيبات · شريحة 253.',
        '**Slugging**: ضغط لقرص كبير أولي (**slug**) بمكبس قوي ثم طحنه · شريحة 254. **Roller compaction**: البودرة بين **أسطوانتين** بتعمل شريحة بتنطحن · شريحة 256.',
        'المزايا: **سواغات عادية**، ما بتغيّر شكل الدواء، و**بدون حرارة أو مذيبات** · شريحة 261.',
        'العيوب: معدات خاصة للـ roller، **segregation بعد الخلط**، مشاكل انسياب، أقراص **أطرى** من الـ wet، و**غبار كثير** · شرائح 261–262.'] },
      { h: 'Direct compression & presses', b: [
        '**Direct compression**: خلط البودرة (مع الـ lubricant بنفس الوعاء) ثم ضغط **بدون granulation** → **أقصر وأرخص** · شرائح 263–264.',
        'السواغات **خاصة ومعالجة** (spray-dried lactose, **Avicel pH-102**…) · شريحة 265.',
        'المزايا: خطوات أقل، **بدون ماء أو مذيبات أو حرارة**، والـ lubrication بنفس الوعاء · شريحة 266.',
        'العيوب: سواغات **أغلى**، لازم الخلط يضل متجانس، مشاكل انسياب، أقراص **أطرى** من الـ wet، إذا الدواء **>10%** خصائصه بتتحكم، و**ما بتنفع مع الألوان** (منظر mottled) · شرائح 267–268.',
        '**Single-punch press**: punch و die وحدة، ~**200 قرص/دقيقة**، للـ pilot وللـ **slugging**. **Rotary press**: حتى **10,000 قرص/دقيقة**، لحد **60 punch** على **die table دوّارة** · شرائح 269، 274.'] },
      { h: 'Tablet defects', b: [
        'العيوب الثلاثة: **pitting، capping، lamination** · شريحة 278.',
        '**Pitting**: حفر على السطح من **قلة الـ lubricant** أو punches خشنة؛ الحل: lubricant أكثر، تعديل الخلط، وتلميع الـ punches · شريحة 278.',
        '**Capping** = كسر **الطاقية (الجزء العلوي)**، **Lamination** = انفصال **جسم القرص لطبقات**؛ الاثنين وقت الـ **ejection** من الإجهاد؛ الحل: تقوية القرص (نوع وتركيز الـ binder)، وانتباه للـ punches المعقدة؛ والضغط **الزايد** بيضعف القرص · شريحة 281.'] },
      { h: 'Coating', b: [
        'ليش؟ حماية الدواء من المعدة (enteric)، منع **تهييج** المعدة، **controlled release**، **استهداف** (القولون)، **إخفاء الطعم**، و**المنظر**. (تجنّب الـ first-pass **مش** منها) · شريحة 284.',
        'الخطوات: الأقراص بتتحرك بالجهاز ← رشّ المحلول ← **هوا دافي** بيبخّر المذيب ← بيضل الغلاف الصلب · شريحة 285.',
        '**Pan coater**: **drum معدني** بيدور بسرعات مختلفة؛ التحكم: **سرعة الدوران، تدفق الهوا، حرارته، وتركيز السكر/البوليمر** · شرائح 286، 289.',
        '**Air suspension (fluidised bed)**: الأقراص معلّقة بهوا دافي → كفاءة عالية؛ عوامل الجودة: **سرعة تبخر المذيب، حجم الهوا، الرطوبة، وسرعة ومدة الرش** · شرائح 289–291.',
        'المشاكل: **التصاق ضعيف**، **abrasion**، **تعبئة العلامات المحفورة**، **سطح خشن**، **تشققات**، و**اختلاف اللون** · شريحة 297.'] }
    ],
    tip: 'الأقصر: **direct compression**. بدون حرارة ومذيب: dry granulation و DC. Pitting = lubricant قليل؛ Capping = الطاقية؛ Lamination = طبقات. الهوا بالتغليف **دافي**.'
  },
  caps: {
    sum: 'الكبسولات: الصلبة والطرية، المزايا والعيوب، الـ gelatin، وتعبئة الكبسولات الصلبة والطرية · شرائح 298–318.',
    sec: [
      { h: 'Hard vs soft, pros & cons', b: [
        'غالباً من **gelatin**. **Hard**: أقل مرونة، **قطعتين** (cap و body). **Soft**: أكثر مرونة، **قطعة وحدة** · شريحة 299.',
        'الصلبة بتتعبى بودرة (**الأشيع**)، أقراص، semisolids، وسوائل/جل **غير مائية**؛ الطرية **بسوائل غير مائية** فيها الدواء ذايب أو مشتت · شريحة 301.',
        'المزايا: **بتتجنب خطوات** الضغط والـ granulation والتجفيف، **bioavailability أعلى** للأدوية قليلة الذوبان (خاصة المعبّاة سائل)، طريقة لإعطاء السوائل كجرعة، **صعب تقليدها**، ثبات أحسن، و**مناسبة لمواد سوء الاستعمال** (temazepam) · شريحة 302.',
        'العيوب: **معدات خاصة**، مشاكل ثبات مع السوائل، وتجانس وزن ومحتوى التعبئة · شريحة 303.',
        '**Gelatin** = بروتينات من **collagen** الحيوانات (جلود، أوتار، عظام بقر) بـ **partial acid أو alkaline hydrolysis**؛ وبُحث بدائل مثل **HPMC** والنشا · شريحة 304.'] },
      { h: 'Filling hard capsules', b: [
        '**البودرة**: diluents (lactose, maize starch, **MCC**)، lubricant (**Mg stearate**) و glidant (**colloidal SiO₂**)، disintegrants (sodium starch glycolate, crospovidone, croscarmellose)، و surfactants (**SLS**) · شريحة 307.',
        '**السوائل/semisolids**: lipophilic (vegetable oils, fatty acid esters)، أو water-miscible: **PEGs عالية الوزن** (صلبة وبتذوب بالحرارة) و **Pluronics** (poloxamers سائلة) · شريحة 308.',
        '**Surfactants** بالسائل: تذويب الدواء، تثبيت المعلّق، وتحسين الذوبان. **Viscosity agents**: تثبيت المعلّق وضبط اللزوجة للتعبئة. وstabilisers (antioxidants) · شريحة 309.',
        '**الماء ما بينستعمل** كتعبئة للصلبة؛ التعبئة غير مائية · شريحة 310.'] },
      { h: 'Soft gelatin capsules', b: [
        'الطرية = gelatin + **plasticiser** (**glycerol أو sorbitol**) فبتصير مرنة؛ انتشرت لأنها بتعطي **Cmax أعلى** من الأقراص؛ أشكالها كثيرة · شريحة 311.',
        'الغلاف: gelatin، **plasticisers (بيتحكموا بالخصائص الميكانيكية)**، ماء، وألوان/opacifiers ونكهات · شريحة 315.',
        'التعبئة: **lipophilic liquids** (soybean oil)، **self-emulsifying systems** (زيت + Tween بيعمل قطرات صغيرة فالذوبان والامتصاص أحسن)، و water-miscible (**PEG 400/600**, Tweens, Pluronics) · شريحة 316.',
        '**الماء ما بينستعمل** لأنه بيضر **ثبات الغلاف**. الطرية بتسرّع ذوبان الأدوية قليلة الذوبان، و**أدوية سوء الاستعمال** غالباً بتنعمل soft gel · شرائح 317–318.'] }
    ],
    tip: 'Hard = قطعتين، بودرة؛ Soft = قطعة وحدة، سائل غير مائي، glycerol/sorbitol plasticiser. **ولا وحدة فيها ماء**.'
  }
};

window.PD_CEU2_QBANK = [
  /* ---------- respiratory ---------- */
  Q('resp', 1, 1, 'The performance of a respiratory drug delivery system depends on:', ['The formulation only', 'The inhalation device only', 'Both the formulation and the nature of the inhalation system', 'The drug potency only'], 2, 'الاثنين مع بعض · شريحة 16.'),
  Q('resp', 1, 2, 'Particles that reach the lower airways have an MMAD of about:', ['1–5 µm', '30–60 µm', '40 µm', '100 µm'], 0, '1–5 µm للمجاري السفلى · شريحة 37.'),
  Q('resp', 1, 3, 'In an MDI the drug is most commonly present as a:', ['Solution', 'Suspension', 'Emulsion', 'Gel'], 1, 'محلول أو، الأشيع، معلّق بالـ propellant · شريحة 31.'),
  Q('resp', 1, 4, 'In DPIs the drug is usually mixed with which carrier?', ['Talc', 'Lactose', 'Mannitol only', 'PEG 400'], 1, 'lactose 30–60 µm · شريحة 48.'),
  Q('resp', 2, 2, 'Why does a drug stay longer in the alveoli than in the bronchi?', ['The alveoli are expandable', 'The alveoli have no mucociliary clearance', 'The alveoli have more enzymes', 'Absorption is faster from the bronchi'], 1, 'الـ cilia والمخاط بالمجاري الموصلة بس · شريحة 24.'),
  Q('resp', 2, 3, 'Surfactants used to stabilise MDI suspensions have:', ['High HLB', 'Low HLB (e.g. sorbitan trioleate, oleic acid)', 'No HLB', 'Anionic charge only'], 1, 'Low HLB بتركيز 0.1–3% · شرائح 38–39.'),
  Q('resp', 2, 4, 'Why is lactose for DPIs much larger (30–60 µm) than the drug?', ['To dissolve faster', 'So it does not enter the lower airways', 'To act as a propellant', 'To sterilise the powder'], 1, 'الكبير بيضل بالحلق؛ الدواء بينفصل عنه قبل · شريحة 48.'),
  Q('resp', 2, 5, 'Nebuliser solutions are formulated at pH:', ['Below 3', 'Above 5', 'Exactly 2', 'Any pH'], 1, 'الحامضي (<5) بيعمل bronchoconstriction · شريحة 51.'),
  Q('resp', 3, 3, 'Why is ethanol rarely used as a co-solvent in MDIs?', ['It is toxic in the lungs', 'Its low vapour pressure slows droplet evaporation', 'It reacts with HFCs', 'It raises the HLB'], 1, 'القطرات بتاخد وقت أطول لتتبخر · شريحة 40.'),
  Q('resp', 3, 3, 'In cold filling of MDIs, drug and propellant are mixed at about:', ['20 °C', '−30 °C', '60 °C', '121 °C'], 1, 'Cold filling ~ −30 °C · شريحة 42.'),
  Q('resp', 3, 5, 'Sulphite antioxidants in nebuliser solutions may cause:', ['Bronchospasm', 'Haemolysis', 'Caking', 'Crenation'], 0, 'شريحة 54.'),
  Q('resp', 3, 1, 'Which is NOT an advantage of respiratory delivery?', ['Rapid onset', 'Portable devices', 'No need for patient coordination with conventional MDIs', 'Fewer systemic side-effects for local action'], 2, 'الـ MDI التقليدي بده تنسيق · شريحة 19.'),
  Q('resp', 4, 2, 'A drug of density 4 g/cm³ and diameter 1 µm has an aerodynamic diameter of:', ['0.5 µm', '1 µm', '2 µm', '4 µm'], 2, 'dₐ = √(ρ/ρ₀)·d = √4 × 1 = 2 µm · شريحة 27.'),
  Q('resp', 4, 3, 'An MDI drug shows variable solubility in the propellant with storage temperature. The risk is:', ['Faster evaporation', 'Recrystallisation into larger particles', 'Lower vapour pressure', 'Sterility loss'], 1, 'شريحة 37.'),
  Q('resp', 4, 5, 'Most nebuliser solutions contain no preservative because they are:', ['Oil-based', 'Packaged as single-dose vials', 'Highly acidic', 'Alcoholic'], 1, 'شريحة 54.'),
  Q('resp', 4, 1, 'Inhaled insulin aims for which deposition site?', ['Nose', 'Bronchi', 'Alveoli', 'Larynx'], 2, 'للامتصاص الجهازي بالـ alveoli · شرائح 15، 25.'),

  /* ---------- parenterals: routes ---------- */
  Q('par', 1, 2, 'Which route gives 100% bioavailability?', ['IM', 'SC', 'IV', 'ID'], 2, 'شريحة 59.'),
  Q('par', 1, 2, 'Insulin is usually given by which route?', ['IV', 'SC', 'ID', 'IA'], 1, 'SC طريق الإنسولين · شريحة 63.'),
  Q('par', 1, 3, 'The tuberculin test uses which route?', ['Intradermal', 'Intrathecal', 'Intra-arterial', 'Intracardiac'], 0, 'ID للتشخيص، ~0.1 mL · شريحة 65.'),
  Q('par', 1, 2, 'The usual IM injection volume is:', ['0.1 mL', '1–3 mL', '50 mL', '500 mL'], 1, 'حتى 10 بجرعات مقسمة · شريحة 61.'),
  Q('par', 2, 2, 'Why must suspensions never be given IV?', ['They are too acidic', 'They can block lung microcapillaries', 'They are not sterile', 'They are absorbed too slowly'], 1, 'شرائح 60، 71.'),
  Q('par', 2, 3, 'Extradural administration means injecting:', ['Within the dural membrane', 'Outside the dural membrane within the spinal caudal canal', 'Into the CSF', 'Into a heart muscle'], 1, 'شريحة 67.'),
  Q('par', 2, 5, 'Which absorbs fastest after IM injection?', ['Oily solution', 'Aqueous suspension', 'Aqueous solution', 'Oily suspension'], 2, 'شريحة 84.'),
  Q('par', 2, 2, 'Infusing large volumes subcutaneously is called:', ['Hypodermoclysis', 'Haemolysis', 'Crenation', 'Infiltration'], 0, 'مع hyaluronidase أحياناً · شريحة 63.'),
  Q('par', 3, 5, 'A drug has low solubility in the chosen vehicle. The preferred parenteral form is a:', ['Solution with water only', 'Suspension', 'IV emulsion', 'Hypotonic solution'], 1, 'شريحة 81.'),
  Q('par', 3, 6, 'Protamine insulin lasts longer than soluble insulin because it:', ['Is more soluble', 'Is less soluble, so it dissolves slower', 'Is given IV', 'Has a smaller particle size'], 1, 'Noyes–Whitney · شريحة 89.'),
  Q('par', 3, 4, 'Which is a disadvantage of parenterals?', ['Immediate response', 'Hard to reverse the drug effect once given', 'Useful in unconscious patients', 'Control of dose by staff'], 1, 'شريحة 72.'),
  Q('par', 3, 3, 'Anticancer drugs can be given intra-arterially to:', ['Reduce pain', 'Give the highest concentration at the target organ', 'Avoid sterility', 'Test allergy'], 1, 'شريحة 66.'),
  Q('par', 4, 6, 'Testosterone propionate 50–200 µm lasts 12 days vs 8 days for 40–100 µm because the larger particles:', ['Dissolve faster', 'Have less surface area and dissolve slower', 'Are more soluble', 'Sediment slower'], 1, 'شريحة 91.'),
  Q('par', 4, 6, 'Testosterone isobutyrate (50–200 µm) lasts 20 days because it is:', ['More hydrophilic', 'More lipophilic, with lower aqueous solubility', 'Given IV', 'A solution'], 1, 'شريحة 91.'),
  Q('par', 4, 5, 'A 300 mL infusion is needed. The route is:', ['IM', 'IV', 'ID', 'SC bolus'], 1, 'Large-volume (حتى 500 mL) IV · شريحة 83.'),
  Q('par', 4, 5, 'An oily solution of a steroid can be given:', ['IV only', 'IM or SC only', 'Intrathecally', 'Intra-arterially'], 1, 'شريحة 82.'),

  /* ---------- parenterals: excipients & manufacture ---------- */
  Q('parx', 1, 1, 'Water for Injections USP (not "Sterile") is:', ['Sterile and single-unit', 'Non-sterile, for products terminally sterilised', 'Bacteriostatic', 'For eye drops only'], 1, 'شريحة 95.'),
  Q('parx', 1, 1, 'Pyrogens are best removed from water by:', ['Simple heating', 'Conventional filtration', 'Distillation or reverse osmosis', 'Adding bactericides'], 2, 'thermostable و water-soluble · شرائح 96–97.'),
  Q('parx', 1, 5, 'Moist-heat sterilisation is usually at:', ['121 °C, 15 psi, 20 min', '170 °C, 1 h', '60 °C, 1 h', '250 °C, 30 min'], 0, 'شريحة 124.'),
  Q('parx', 1, 5, 'Sterilising filters have a pore diameter of:', ['1 µm', '0.45 µm', '0.22 µm', '5 µm'], 2, 'شريحة 128.'),
  Q('parx', 2, 4, 'A hypotonic IV solution causes red cells to:', ['Shrink (crenation)', 'Swell and burst (haemolysis)', 'Clot', 'Nothing'], 1, 'شريحة 117.'),
  Q('parx', 2, 2, 'The oil of choice for parenterals because it is more stable is:', ['Mineral oil', 'Sesame oil', 'Liquid paraffin', 'Castor oil'], 1, 'شريحة 99.'),
  Q('parx', 2, 5, 'Oils are sterilised by:', ['Autoclave', 'Dry heat', 'Filtration only', 'Ethylene oxide only'], 1, 'شريحة 127.'),
  Q('parx', 2, 4, 'Oil-based parenterals usually need no preservative because of:', ['Low water activity', 'Their pH', 'Their sterility', 'Alcohol content'], 0, 'شريحة 115.'),
  Q('parx', 3, 2, 'Surfactants used to SOLUBILISE a drug in a parenteral solution are used:', ['Below the CMC', 'Above the CMC', 'At zero concentration', 'Only in oils'], 1, 'للمعلّقات تحت الـ CMC بيكفي · شرائح 103–104.'),
  Q('parx', 3, 3, 'Oil-based parenteral suspensions are thickened with:', ['Lipophilic polymers', 'Aluminium stearates or Thixcin', 'PVP', 'Sodium CMC'], 1, 'شريحة 111.'),
  Q('parx', 3, 6, 'An aqueous parenteral suspension is made sterile by:', ['Filtering the final suspension', 'Sterile drug dispersed aseptically in a filtered vehicle', 'Dry heat of the suspension always', 'Adding chlorocresol only'], 1, 'المعلّق ما بينفلتر · شريحة 137.'),
  Q('parx', 3, 6, 'A thermolabile aqueous solution is sterilised by:', ['Autoclave', 'Filtration and aseptic filling', 'Dry heat 170 °C', 'Gamma at 100 kGy'], 1, 'شريحة 135.'),
  Q('parx', 4, 1, 'A child needs 8 mL of a reconstituted injection. Which water should NOT be used?', ['Sterile Water for Injections', 'Bacteriostatic Water for Injections', 'Water for Injections then sterilised', 'Sterile saline'], 1, 'الـ bacteriostatic بس لأقل من 5 mL · شريحة 98.'),
  Q('parx', 4, 4, 'An IV product is 200 mosmol/L. You should:', ['Give it as it is', 'Add NaCl or dextrose to make it isotonic', 'Add water', 'Give it IM instead'], 1, 'الـ IV ما لازم يكون hypotonic · شريحة 118.'),
  Q('parx', 4, 5, 'Which method would you choose to sterilise packaged catheters?', ['Autoclave', 'Ethylene oxide gas', 'Filtration', 'Dry heat 170 °C'], 1, 'شريحة 132.'),
  Q('parx', 4, 6, 'Why are parenteral emulsions difficult to sterilise?', ['They are always w/o', 'Heat and filtration are generally inappropriate', 'They contain pyrogens', 'They are too acidic'], 1, 'شريحة 141.'),

  /* ---------- ocular ---------- */
  Q('eye', 1, 1, 'Ocular dosage forms must be:', ['Oil-based', 'Sterile', 'Hypertonic', 'Non-sterile'], 1, 'شريحة 144.'),
  Q('eye', 1, 1, 'The tear volume of the blinking eye is about:', ['7 µL', '30 µL', '100 µL', '1 mL'], 0, 'شريحة 146.'),
  Q('eye', 1, 2, 'The cornea is:', ['Vascular, positive', 'Non-vascular, negatively charged', 'Vascular, negative', 'Non-vascular, positive'], 1, 'شريحة 149.'),
  Q('eye', 1, 4, 'Phenylmercuric nitrate in eye drops is a(n):', ['Antioxidant', 'Organic mercurial preservative', 'Viscosity agent', 'Buffer'], 1, 'شريحة 165.'),
  Q('eye', 2, 3, 'Ocular suspensions should have 95% of particles below:', ['1 µm', '10 µm', '50 µm', '100 µm'], 1, 'للتهييج · شريحة 156.'),
  Q('eye', 2, 4, 'Which is NOT a viscosity agent for eye drops?', ['Hypromellose', 'Poly(vinyl alcohol)', 'Phenylethyl alcohol', 'Poly(acrylic acid)'], 2, 'Phenylethyl alcohol preservative · شريحة 165.'),
  Q('eye', 2, 2, 'To cross the cornea, a drug should have:', ['Very high molecular weight', 'Intermediate lipid and aqueous solubility and low MW', 'Aqueous solubility only', 'Lipid solubility only'], 1, 'شريحة 149.'),
  Q('eye', 2, 5, 'Eye ointments are retained about how much longer than solutions?', ['Same', '2–4 times', '10 times', '100 times'], 1, 'شريحة 171.'),
  Q('eye', 3, 3, 'A pilocarpine solution buffered to pH 6.8 must be sterilised by:', ['Autoclave', 'Dry heat', 'Aseptic filtration', 'Gamma radiation'], 2, 'شريحة 159.'),
  Q('eye', 3, 4, 'Benzalkonium chloride is incompatible with:', ['Cationic drugs', 'Anionic drugs', 'Water', 'Phosphate buffer'], 1, 'شريحة 164.'),
  Q('eye', 3, 3, 'Why are steroids like dexamethasone often given as ocular suspensions?', ['They are cheaper', 'The lipophilic form is more potent than the water-soluble salt', 'Suspensions sting less', 'Solutions cannot be sterile'], 1, 'شريحة 153.'),
  Q('eye', 3, 5, 'Which eye ointment base needs no extra excipients (except perhaps an oil antioxidant)?', ['Poly(acrylic acid) gel', 'Hydrocarbon base', 'Aqueous gel with >95% water', 'Any water-rich base'], 1, 'شريحة 173.'),
  Q('eye', 4, 3, 'You want the MOST stable pilocarpine solution that can still be autoclaved. Choose:', ['pH 6.8', 'A lower pH (about 5)', 'pH 9', 'Unbuffered at pH 7.4'], 1, 'الـ pH الأقل أثبت؛ بـ 6.8 لازم فلترة · شرائح 158–159.'),
  Q('eye', 4, 1, 'About what fraction of a pilocarpine eye drop is absorbed?', ['1%', '10%', '50%', '90%'], 0, 'بينشال خلال دقيقتين · شريحة 146.'),
  Q('eye', 4, 3, 'An acidic eye drug needs pH ≈ 5 to be absorbed. Which buffer?', ['Borate', 'Citrate only', 'Carbonate', 'No buffer'], 0, 'borate لـ pH ~5، phosphate للفسيولوجي · شريحة 160.'),
  Q('eye', 4, 5, 'A sterile eye ointment is manufactured by:', ['Terminal autoclaving of the ointment', 'Sterilising the base by heat, adding sterile drug and filling aseptically', 'Filtration of the ointment', 'Dry heat only after filling'], 1, 'شريحة 174.'),

  /* ---------- nasal & otic ---------- */
  Q('nose', 1, 2, 'Nasal formulations are buffered at about pH:', ['3', '5.5–6.5', '7.4–8', '9'], 1, 'شريحة 179.'),
  Q('nose', 1, 1, 'Which is a systemic use of the nasal route?', ['Congestion', 'Migraine (sumatriptan)', 'Allergic rhinitis', 'Nasal infection'], 1, 'شريحة 176.'),
  Q('nose', 1, 3, 'Which vehicle is used to soften and remove ear wax?', ['Purified water', 'Mineral or arachis oil', 'Saline', 'Ethanol 70%'], 1, 'lipophilic بيذوّب الشمع · شريحة 189.'),
  Q('nose', 1, 2, 'Why are non-aqueous vehicles avoided in nasal products?', ['They are expensive', 'They interfere with ciliary function', 'They are sterile', 'They raise the pH'], 1, 'شرائح 177، 180.'),
  Q('nose', 2, 2, 'Glycerol in nasal products also acts as a:', ['Preservative', 'Humectant that reduces irritation', 'Propellant', 'Antioxidant'], 1, 'شريحة 180.'),
  Q('nose', 2, 2, 'Nasal sprays have a viscosity that is:', ['Higher than drops', 'Lower than drops', 'The same as gels', 'Unimportant'], 1, 'لأنها لازم تتحول لقطرات ناعمة · شريحة 182.'),
  Q('nose', 2, 3, 'Otic preservatives are NOT needed when the formulation:', ['Is multidose', 'Has a low water content', 'Is aqueous', 'Contains steroids'], 1, 'شريحة 190.'),
  Q('nose', 2, 1, 'Nasal and otic dosage forms are:', ['Both sterile', 'Both non-sterile', 'Nasal sterile only', 'Otic sterile only'], 1, 'شريحة 144.'),
  Q('nose', 3, 2, 'Changing the pH of a nasal antimicrobial for LOCAL action will:', ['Strongly change its local activity', 'Not affect its local activity', 'Make it systemic', 'Sterilise it'], 1, 'الـ pH بيأثر على الامتصاص الجهازي بس · شريحة 179.'),
  Q('nose', 3, 2, 'Preservatives in nasal decongestants may cause:', ['Rebound congestion', 'Haemolysis', 'Bronchospasm', 'Blurred vision'], 0, 'بس لازمة · شريحة 183.'),
  Q('nose', 3, 3, 'Antioxidants in otic drops are chosen according to:', ['Colour', 'The solubility characteristics of the formulation', 'The pH of the ear', 'Price only'], 1, 'شريحة 192.'),
  Q('nose', 3, 3, 'A glycerol-based ear drop usually needs no added polymer because:', ['Glycerol is already viscous', 'Polymers are toxic in the ear', 'It is sterile', 'It has no water'], 0, 'شريحة 191.'),
  Q('nose', 4, 2, 'Desmopressin is given nasally for systemic action. What must be preserved?', ['Ciliary function: isotonic, pH 5.5–6.5', 'An oily vehicle', 'A very high viscosity', 'A cationic gel'], 0, 'الـ mucociliary clearance بتحدد مدة البقاء والامتصاص · شرائح 177–180.'),
  Q('nose', 4, 2, 'Which preservative pair is often combined in nasal and otic products?', ['BKC + thimerosal', 'Parabens + phenol', 'Chlorocresol + BHT', 'Benzyl alcohol + EDTA'], 0, 'شرائح 183، 190.'),
  Q('nose', 4, 3, 'An aqueous antibiotic ear drop (multidose) needs:', ['No preservative', 'A preservative', 'Sterility like eye drops', 'An oily vehicle'], 1, 'multidose ومائي · شريحة 190.'),
  Q('nose', 4, 1, 'The nasal route for nicotine or migraine drugs is chosen because it:', ['Avoids first-pass and acts fast', 'Is always sterile', 'Needs no formulation', 'Is slow'], 0, 'شريحة 176.'),

  /* ---------- tablets: types & excipients ---------- */
  Q('tab', 1, 1, 'Enteric coatings dissolve in:', ['The stomach', 'The small intestine (higher pH)', 'The mouth', 'Water at any pH'], 1, 'شريحة 204.'),
  Q('tab', 1, 5, 'PVP in tablet manufacture is mainly a:', ['Binder', 'Glidant', 'Lubricant', 'Adsorbent'], 0, 'شريحة 232.'),
  Q('tab', 1, 6, 'Which is a glidant?', ['Magnesium stearate', 'Colloidal silicon dioxide', 'Croscarmellose sodium', 'Lactose'], 1, 'شريحة 238.'),
  Q('tab', 1, 3, 'Effervescent tablets contain:', ['Citric acid + sodium bicarbonate', 'Sucrose + NaOH', 'Talc + starch', 'PEG + SLS'], 0, 'شريحة 213.'),
  Q('tab', 2, 2, 'Eudragit S100 targets drug release to the:', ['Stomach', 'Small intestine at pH 5.5', 'Colon (pH > 7)', 'Mouth'], 2, 'شريحة 211.'),
  Q('tab', 2, 2, 'Which Eudragit dissolves in the STOMACH?', ['L100', 'S100', 'E100', 'RS'], 2, 'E100 film يذوب بالمعدة · شريحة 208.'),
  Q('tab', 2, 6, 'Inadequate lubrication produces tablets with a:', ['Capped top', 'Pitted surface', 'Laminated body', 'Mottled colour'], 1, 'شريحة 235.'),
  Q('tab', 2, 5, 'Diluents are used mainly to:', ['Speed disintegration', 'Increase the mass of low-dose tablets', 'Reduce friction', 'Colour tablets'], 1, 'شريحة 230.'),
  Q('tab', 3, 2, 'Compared with sugar coating, film coating is:', ['More elegant, weaker', 'Mechanically better but less elegant', 'Always enteric', 'Never needs a plasticiser'], 1, 'شريحة 208.'),
  Q('tab', 3, 2, 'Eudragit RL compared with RS is:', ['Soluble', 'More permeable', 'Less permeable', 'Enteric'], 1, 'شريحة 210.'),
  Q('tab', 3, 3, 'Buccal and sublingual tablets should:', ['Disintegrate fast', 'Dissolve slowly and avoid first-pass', 'Stimulate saliva', 'Be enteric-coated'], 1, 'شرائح 216، 220.'),
  Q('tab', 3, 6, 'Compared with magnesium stearate, PEG as a lubricant is:', ['Insoluble and stronger', 'Water-soluble and less effective', 'A glidant', 'A binder only'], 1, 'شريحة 236.'),
  Q('tab', 4, 1, 'An NSAID irritates the stomach and also tastes bitter. Best tablet design?', ['Plain conventional', 'Multiple compressed / enteric-coated', 'Chewable', 'Effervescent'], 1, 'شرائح 203–204.'),
  Q('tab', 4, 6, 'A hydrophobic tablet disintegrates too slowly. Which addition helps most?', ['More magnesium stearate', 'More talc', 'A disintegrant (e.g. croscarmellose) or SLS', 'A higher compression force'], 2, 'شرائح 233، 242.'),
  Q('tab', 4, 3, 'Why are chewable tablets NOT used for a very bitter drug?', ['They dissolve too slowly', 'Taste acceptability is a problem', 'They need water', 'They are enteric'], 1, 'شريحة 212.'),
  Q('tab', 4, 6, 'A liquid flavour must be included in a tablet. Which excipient?', ['Glidant', 'Adsorbent (e.g. kaolin, MgO)', 'Lubricant', 'Disintegrant'], 1, 'شريحة 240.'),

  /* ---------- tablets: manufacture, defects, coating ---------- */
  Q('tabm', 1, 3, 'Which method omits granulation entirely?', ['Wet granulation', 'Slugging', 'Roller compaction', 'Direct compression'], 3, 'شريحة 263.'),
  Q('tabm', 1, 4, 'Separation of a tablet into layers within its body is called:', ['Capping', 'Lamination', 'Pitting', 'Sticking'], 1, 'شريحة 281.'),
  Q('tabm', 1, 3, 'A single-punch press produces about:', ['20 tablets/min', '200 tablets/min', '10,000 tablets/min', '1 million/min'], 1, 'شريحة 269.'),
  Q('tabm', 1, 1, 'Granules made by wet granulation are about:', ['0.2–4 mm', '1–5 µm', '30–60 µm', '10 mm'], 0, 'شريحة 246.'),
  Q('tabm', 2, 2, 'Slugging means:', ['Wetting powders with a binder solution', 'Compressing a large primitive tablet and milling it', 'Spray drying', 'Coating in a pan'], 1, 'شريحة 254.'),
  Q('tabm', 2, 1, 'A drug that hydrolyses easily is wet granulated. Better granulating fluid?', ['Water', 'Hydroalcoholic or alcohol', 'Syrup', 'Saline'], 1, 'شريحة 250.'),
  Q('tabm', 2, 5, 'In tablet coating the solvent is removed by passing:', ['Cold air', 'Warm air', 'Nitrogen only', 'Steam'], 1, 'شريحة 285.'),
  Q('tabm', 2, 3, 'Why is direct compression unsuitable when a colour is needed?', ['Colours are toxic', 'The tablets look mottled', 'It needs water', 'Colours are glidants'], 1, 'شريحة 268.'),
  Q('tabm', 3, 3, 'Compared with wet granulation, tablets by direct compression are generally:', ['Harder', 'Softer and harder to coat', 'Identical', 'Always coated'], 1, 'شريحة 268.'),
  Q('tabm', 3, 2, 'Which is a disadvantage of dry granulation?', ['Needs heat', 'Needs solvents', 'Segregation after mixing and much dust', 'Special excipients'], 2, 'شرائح 261–262.'),
  Q('tabm', 3, 4, 'Pitting is corrected by:', ['More binder', 'More lubricant and polished punches', 'Higher compression', 'Less disintegrant'], 1, 'شريحة 278.'),
  Q('tabm', 3, 5, 'Which is NOT a reason to coat tablets?', ['Taste masking', 'Enteric protection', 'Avoiding first-pass metabolism', 'Appearance'], 2, 'شريحة 284.'),
  Q('tabm', 4, 2, 'A moisture- and heat-sensitive, well-compressible drug at 5% dose: which method fits best?', ['Wet granulation with water', 'Direct compression', 'Wet granulation with heat drying', 'Sugar coating'], 1, 'بدون ماء أو حرارة، وتحت 10% الدواء ما بيتحكم بالضغط · شرائح 266–268.'),
  Q('tabm', 4, 4, 'Tablets cap during ejection. A reasonable fix is:', ['Removing the binder', 'Changing binder type/concentration to strengthen the tablet', 'Applying much more compression force', 'Adding more glidant'], 1, 'والضغط الزايد بيضعف القرص · شريحة 281.'),
  Q('tabm', 4, 5, 'Which parameter does NOT control pan coating?', ['Pan rotation rate', 'Airflow rate', 'Air temperature', 'The number of tablets in the batch'], 3, 'شريحة 289.'),
  Q('tabm', 4, 5, 'Which is NOT a problem of tablet coatings?', ['Cracks', 'Rough surface', 'Filling of tablet markings', 'A smooth, uniform surface'], 3, 'شريحة 297.'),

  /* ---------- capsules ---------- */
  Q('caps', 1, 1, 'Hard gelatin capsules consist of:', ['One piece', 'Two pieces (cap and body)', 'Three pieces', 'A gelatin tablet'], 1, 'شريحة 299.'),
  Q('caps', 1, 2, 'The most common fill for hard capsules is:', ['Aqueous solution', 'Powder', 'Water', 'Gas'], 1, 'شريحة 301.'),
  Q('caps', 1, 3, 'The plasticiser in soft gelatin shells is usually:', ['Lactose', 'Glycerol or sorbitol', 'Talc', 'PVP'], 1, 'شريحة 315.'),
  Q('caps', 1, 1, 'Gelatin is obtained from:', ['Plant cellulose', 'Animal collagen by partial acid or alkaline hydrolysis', 'Algae', 'Petroleum'], 1, 'شريحة 304.'),
  Q('caps', 2, 3, 'Why is water never used as a fill in soft capsules?', ['It is too expensive', 'It harms the physical stability of the shell', 'It is not sterile', 'It increases Cmax'], 1, 'شريحة 318.'),
  Q('caps', 2, 1, 'Which is a disadvantage of capsules?', ['Difficult to counterfeit', 'Need for specialised manufacturing equipment', 'Avoid compression', 'Better bioavailability'], 1, 'شريحة 303.'),
  Q('caps', 2, 2, 'Pluronics in hard-capsule fills are:', ['Vegetable oils', 'Liquid poloxamer block co-polymers (water-miscible)', 'Disintegrants', 'Glidants'], 1, 'شريحة 308.'),
  Q('caps', 2, 2, 'Colloidal silicon dioxide in a capsule powder fill is a:', ['Lubricant', 'Glidant', 'Diluent', 'Plasticiser'], 1, 'شريحة 307.'),
  Q('caps', 3, 3, 'A self-emulsifying fill improves absorption because it:', ['Hardens the shell', 'Forms fine droplets with large surface area in the gut', 'Adds water', 'Is enteric'], 1, 'شريحة 316.'),
  Q('caps', 3, 1, 'Capsules are suitable for drugs of abuse such as:', ['Temazepam', 'Paracetamol', 'Insulin', 'Vitamin C'], 0, 'شريحة 302.'),
  Q('caps', 3, 2, 'High-molecular-weight PEGs in hard capsules are useful because they:', ['Are gases', 'Are solid at room temperature but melt on heating', 'Are aqueous', 'Dissolve gelatin'], 1, 'شريحة 308.'),
  Q('caps', 3, 3, 'The mechanical properties of soft capsule shells are controlled by the:', ['Fill volume', 'Plasticiser type and concentration', 'Colour', 'Flavour'], 1, 'شريحة 315.'),
  Q('caps', 4, 1, 'A poorly soluble lipophilic drug needs a higher Cmax than a tablet gives. Best choice:', ['Hard capsule with dry powder', 'Soft gelatin capsule with an oily or self-emulsifying fill', 'Enteric tablet', 'Effervescent granule'], 1, 'شرائح 302، 311، 316.'),
  Q('caps', 4, 2, 'A suspension fill in a hard capsule settles. Add:', ['Water', 'A viscosity-modifying agent', 'A disintegrant', 'A plasticiser'], 1, 'شريحة 309.'),
  Q('caps', 4, 2, 'Which fill is NOT acceptable in a hard gelatin capsule?', ['Powder', 'Granules', 'A non-aqueous gel', 'An aqueous solution'], 3, 'شريحة 310.'),
  Q('caps', 4, 1, 'Which replacement for gelatin has been investigated?', ['HPMC', 'Talc', 'Magnesium stearate', 'Lactose'], 0, 'HPMC والنشا · شريحة 304.')
];

window.PD_CEU2_QUIZ = [
  /* ---------- respiratory ---------- */
  Z('resp', 'Performance of the respiratory drug delivery system is dependent on which of the following?', ['Both the formulation and the nature of inhalation system', 'The formulation of inhalation system', 'The activity of therapeutic agent', 'The nature of inhalation system'], 0, 'الشريحة 16 بتقولها حرفياً: بيعتمد على الاثنين.'),
  Z('resp', 'Concerning respiratory drug delivery, which of the following statements is INCORRECT?', ['The treatment of asthma involves the deposition of the therapeutic agent at the alveoli', 'It is convenient for the patient to carry', 'Respiratory drug delivery is associated with a slow onset of drug action', 'Delivery to the respiratory tract is performed primarily for the treatment of local conditions, e.g. asthma'], 2, '⚠️ في جوابين غلط حسب الشرائح: البداية **سريعة** مش بطيئة · شريحة 18، والربو مكانه **الـ bronchioles** مش الـ alveoli · شريحة 25. اخترنا البداية البطيئة لأنها الأوضح؛ اسأل الدكتور.', true),
  Z('resp', 'The therapeutic agent in a metered-dose inhaler may be present as a solution or as an emulsion.', TF, 1, 'محلول أو **معلّق** (الأشيع)، مش مستحلب · شريحة 31.'),
  Z('resp', 'Drug residence time in the alveoli is longer than in the bronchi because:', ['The alveoli have no metabolic enzymes', 'The alveoli have no mucociliary clearance', 'The alveoli are expandable', 'Drug absorption is rapid from the bronchi'], 1, 'الـ cilia والـ goblet cells بالمجاري الموصلة بتطلّع الحبيبات · شريحة 24.'),
  Z('resp', 'Which propellants replaced chlorofluorocarbons (CFCs) in modern MDIs, largely for environmental reasons?', ['Nitrogen oxides', 'Hydrofluoroalkanes (HFAs)', 'Carbon dioxide', 'Compressed medical air'], 1, 'الشريحة 31 بتذكر CFCs و HFCs (نفس عائلة الـ HFAs).'),
  Z('resp', 'Hydrofluoroalkane (HFA) propellants replaced CFCs in MDIs primarily because CFCs deplete the ozone layer.', TF, 0, 'السبب البيئي معروف، والشرائح بتذكر النوعين بس · شريحة 31.'),
  Z('resp', 'Which of the following is NOT considered an advantage of pulmonary drug delivery?', ['Avoidance of first-pass hepatic metabolism', 'No coordination or technique required from the patient', 'Rapid onset of action', 'Lower systemic dose needed for local effect'], 1, 'الـ MDI التقليدي بده تنسيق بين الضغط والشهيق · شريحة 19.'),
  Z('resp', 'Pulmonary drug delivery generally allows a lower therapeutic dose than oral administration, partly because it avoids first-pass hepatic metabolism.', TF, 0, 'الجرعة بتوصل لمكانها وبدون first-pass · شرائح 15، 18.'),
  Z('resp', 'Which patient-dependent factor is most critical for effective DPI drug delivery?', ['Precise coordination of actuation with inhalation', 'The patient’s body temperature', 'Use of an add-on holding chamber', 'A sufficiently forceful inspiratory flow rate to disaggregate the powder'], 3, 'البودرة بتنسحب بشهيق المريض نفسه فما بدها تنسيق بس بدها شهيق قوي · شريحة 43.'),
  Z('resp', 'Why is lactose commonly included as a carrier in DPI formulations?', ['It acts as an antimicrobial preservative', 'It chemically inactivates the propellant', 'It reduces the drug’s potency', 'It improves flow properties and dispersibility of the micronized drug particles'], 3, 'شريحة 48.'),
  Z('resp', 'Multi-dose reservoir DPIs store bulk powder in the device and meter an individual dose internally with each actuation.', TF, 0, 'النوع الثالث: الجهاز محمّل بجرعات متعددة · شريحة 46.'),
  Z('resp', 'Which deposition mechanism predominantly governs very small (submicron) particles in the alveolar region?', ['Interception', 'Diffusion (Brownian motion)', 'Inertial impaction', 'Gravitational sedimentation'], 1, 'مش مشروح بالشرائح بالتفصيل (بس العوامل · شريحة 25). الحبيبات الصغيرة جداً بتترسب بالـ diffusion.'),
  Z('resp', 'Which statement correctly differentiates the three main nebulizer types by their aerosol-generation mechanism?', ['All three nebulizer types rely on an identical mechanism', 'Jet nebulizers use compressed gas shear, ultrasonic nebulizers use piezoelectric vibration, and mesh nebulizers use a vibrating perforated membrane', 'Ultrasonic nebulizers rely on a perforated mesh membrane', 'Only mesh nebulizers require a compressed-air source'], 1, 'الشريحة 50 بتذكر الغاز السريع والـ ultrasonic؛ الـ mesh من خارج الشرائح.'),
  Z('resp', 'Which nebulizer type uses compressed air or oxygen forced through a narrow orifice to shear liquid into an aerosol?', ['Ultrasonic nebulizer', 'Vibrating-mesh nebulizer', 'Jet (pneumatic) nebulizer', 'Piezoelectric capsule nebulizer'], 2, 'high-velocity gas = jet nebuliser · شريحة 50.'),
  Z('resp', 'What is a key advantage of vibrating-mesh nebulizers over jet nebulizers?', ['They cannot be used to nebulize suspensions', 'They require a larger, louder air compressor', 'They are more portable, quieter, and generally produce less drug waste', 'They are generally cheaper to manufacture'], 2, 'من خارج الشرائح (معلومة عامة).'),
  Z('resp', 'Which of the following is a disadvantage common to nebulizer therapy relative to MDIs and DPIs?', ['It cannot be used with infants or elderly patients', 'It cannot deliver bronchodilators or antibiotics', 'It generally requires a longer administration time and is less portable', 'It requires precise hand–breath coordination'], 2, 'الـ nebuliser بالـ facemask وللحالات الحادة · شريحة 50.'),
  Z('resp', 'Nebulizer therapy is advantageous for pediatric or critically ill patients because it requires only passive tidal breathing rather than a forceful inhalation maneuver.', TF, 0, 'للي عنده صعوبة باستعمال غيره · شريحة 50.'),

  /* ---------- parenterals: routes & formulation ---------- */
  Z('par', 'Regarding parenteral formulations, which of the following is CORRECT?', ['Large-volume parenterals (up to 500 mL) are administered intramuscularly', 'Parenteral suspensions may be administered intravenously or intramuscularly', 'The solubility of soluble insulin is lower than protamine insulin', 'The absorption of therapeutic agents from aqueous solution given SC or IM is faster than from oil-based solutions'], 3, 'شريحة 84. الكبيرة IV، المعلّقات مش IV، والـ protamine هو الأقل ذوباناً.'),
  Z('par', 'Intradural administration involves injection of the therapeutic agent outside the spinal caudal canals.', TF, 1, 'هاد الـ **extradural**؛ الـ intradural جوّا الأم الجافية · شريحة 67.'),
  Z('par', 'Intra-arterial route is used to administer radiopaque media to visualize organs.', TF, 0, 'شريحة 66.'),
  Z('par', 'Intramuscular injections are suitable for administration of highly irritant drugs.', TF, 1, 'الـ **IV** للأدوية المهيّجة لأنها بتتخفف بالدم · شريحة 60.'),
  Z('par', 'Intradermal injections are commonly used for antibiotic therapy.', TF, 1, 'الـ ID للتشخيص (الحساسية والـ tuberculin) · شريحة 65.'),
  Z('par', 'The maximum volume that can be administered via the subcutaneous route is typically:', ['1–2 mL', '20 mL', '50 mL', '10 mL'], 0, 'الحجم ~1 mL (إلا الـ hypodermoclysis) · شريحة 63.'),
  Z('par', 'The volume of dose to be administered is an important factor in selecting an appropriate parenteral formulation and route. Which statement best reflects this?', ['The volume of injection is irrelevant to formulation selection', 'Intravenous administration accommodates larger volumes than intramuscular injection', 'Large volumes (>5 mL) can be safely administered intramuscularly to any site', 'Subcutaneous injections routinely accommodate volumes exceeding 10 mL without discomfort'], 1, 'شرائح 59، 61، 83.'),
  Z('par', 'The concept of "preferred route of administration" influences parenteral formulation design. Which statement is most accurate?', ['IM injections require isotonicity while IV injections tolerate hypertonic solutions', 'The route has minimal influence on formulation composition', 'IV formulations tolerate different excipients and osmolarity than IM or SC formulations', 'All parenteral formulations are compatible with all routes'], 2, 'شرائح 82، 117–118.'),
  Z('par', 'Parenteral formulations are particularly useful for patients who:', ['All of the above', 'Have difficulty swallowing', 'Require rapid onset of action', 'Have severe vomiting and diarrhea'], 0, 'شرائح 69.'),
  Z('par', 'A disadvantage of parenteral formulations is:', ['Risk of infection at injection site', 'They improve patient compliance', 'Easier to administer', 'Lower cost'], 0, 'الباقي مش عيوب. (العيوب بالشرائح: التصنيع المعقد، الألم، الحساسية، وصعوبة التراجع · شرائح 71–72.)'),
  Z('par', 'Which type of parenteral formulation provides sustained release over days or weeks?', ['Depot injection', 'Suspension', 'Emulsion', 'Solution'], 0, '⚠️ الشرائح بتقول إن الـ long-acting غالباً **معلّقات** IM/SC · شريحة 70، والـ depot هو الاسم العام لهيك حقن. اخترنا depot؛ تأكد مع الدكتور.', true),
  Z('par', 'When a therapeutic agent shows moderate solubility, insufficient for therapeutic concentrations in conventional solvents, which approach is most appropriate?', ['A suspension with large particles (100–500 µm)', 'Only non-aqueous vehicles', 'Increasing the pH drastically regardless of irritation', 'Using co-solvents to increase solubility while maintaining safety'], 3, 'شريحة 80.'),
  Z('par', 'When evaluating IM vs SC for a long-acting hormonal agent, which factor primarily influences the decision?', ['The colour preference of the patient', 'The pKa of the drug alone', 'The drug’s solubility, lipophilicity, particle size (for suspensions) and desired duration of action', 'The season of the year'], 2, 'شرائح 84–91.'),
  Z('par', 'Unintended particulate matter in parenteral injections is exclusively a cosmetic concern with no clinical or safety significance.', TF, 1, 'الحبيبات بالـ IV ممكن تسد الشعيرات · شرائح 60، 71.'),

  /* ---------- parenterals: excipients, sterilisation, manufacture ---------- */
  Z('parx', 'Sterilization is the removal of which of the following?', ['All bacteria', 'All living microorganisms', 'All spores', 'All microorganisms'], 1, 'غياب الكائنات **الحية** بقتلها أو إزالتها · شريحة 122.'),
  Z('parx', 'To prevent potential toxicity, Bacteriostatic Water for Injections USP is only used whenever the volume of formulation to be administered is less than 5 mL.', TF, 0, 'شريحة 98.'),
  Z('parx', 'Water for Injections USP is:', ['Pyrogen free', 'Used in parenterals that will be terminally sterilized', 'Non-sterile', 'Non-sterile, pyrogen free and used in parenterals that need terminal sterilization'], 3, 'شرائح 95–96.'),
  Z('parx', 'All of the following are properties of Sterile Water for Injection EXCEPT:', ['It is intended to be used as a vehicle for products', 'Contains a greater mass of dissolved solids', 'Can be packaged in multiple-use units', 'Has been sterilized'], 2, 'معبّى **single units (1 L)**؛ الـ multidose (30 mL) هو الـ bacteriostatic · شرائح 95، 98.'),
  Z('parx', 'Reconstituting a lyophilized antibiotic powder for immediate IV use is best done with:', ['Non-sterile Water for Injections requiring terminal sterilization', 'Sterile Water for Injections USP packaged in single-unit containers', 'Tap water', 'Physiological saline to maintain tonicity'], 1, 'شريحة 95.'),
  Z('parx', 'Use of alcohol and propylene glycol in the vehicle of an injection indicates that:', ['The drug needs shaking before use', 'The drug is poorly soluble in water', 'The drug is not stable in water', 'The drug is intended as a multidose vial'], 1, 'co-solvents لزيادة الذوبان · شرائح 101–102.'),
  Z('parx', 'All of the following are co-solvents EXCEPT:', ['Propylene glycol', 'Ethanol', 'Glycerol', 'Chlorobutanol'], 3, 'chlorobutanol حافظة · شرائح 102، 165.'),
  Z('parx', 'The concentration of co-solvent in a parenteral must balance sufficient drug solubility against the criterion that it should not be irritant or toxic.', TF, 0, 'شريحة 102.'),
  Z('parx', 'The viscosity of fixed oils used in parenterals increases at lower storage temperatures, which may compromise administration and increase pain.', TF, 0, 'شريحة 100.'),
  Z('parx', 'Benzyl benzoate enhances drug solubility in oil vehicles. Which property makes it useful?', ['It is itself a non-aqueous vehicle that can enhance solubility of lipophilic drugs', 'It has antimicrobial properties so preservatives are unnecessary', 'It is a hydrophilic solvent incompatible with oils', 'It increases aqueous solubility through surfactant action'], 0, 'شريحة 100.'),
  Z('parx', 'The rheological properties of oily injections may be modified by the addition of hydrophobic polymers.', TF, 1, 'البوليمرات الـ lipophilic **ما بتنستعمل**؛ بنستعمل aluminium stearates و Thixcin · شريحة 111.'),
  Z('parx', 'Hydrophilic polymers may be incorporated into parenteral formulations to:', ['Solubilise drugs in aqueous vehicles', 'Enhance the physical stability of oil-based suspensions', 'Solubilise drugs in oil-based vehicles', 'Enhance the chemical stability'], 0, 'بالـ complexation (PVP) · شريحة 109.'),
  Z('parx', 'Surface-active agents in parenterals function primarily by reducing interfacial tension and forming micelles around hydrophobic drugs, increasing their apparent solubility.', TF, 0, 'فوق الـ CMC · شريحة 103.'),
  Z('parx', 'Which statement best describes the primary function of surfactants in poorly soluble parenteral drug formulations?', ['They increase viscosity to slow absorption', 'They chelate divalent cations', 'They reduce interfacial tension and solubilise hydrophobic drugs through micelle formation', 'They act as preservatives'], 2, 'شريحة 103.'),
  Z('parx', 'Viscosity adjustment in parenteral formulations is important for proper administration.', TF, 0, 'الحقنة لازم تمر بالإبرة، واللزوجة بتوجع · شريحة 108.'),
  Z('parx', 'pH adjustment in parenteral formulations is necessary to:', ['Reduce manufacturing time', 'Prevent precipitation and tissue irritation', 'Improve colour stability', 'Increase viscosity'], 1, 'الـ buffers بتحافظ على الذوبان والثبات · شريحة 107.'),
  Z('parx', 'A parenteral protein needs protection against aggregation, denaturation and oxidation. Which combination is most comprehensive?', ['Surfactants, polyols (sorbitol/mannitol), buffers and antioxidants combined', 'Antioxidants alone', 'Chelating agents alone', 'High concentrations of sodium chloride only'], 0, 'من خارج الشرائح بالتفصيل، بس كل وحدة بتغطي مشكلة · شرائح 103–120.'),
  Z('parx', 'Which of the following is a critical quality attribute for parenteral products?', ['Particulate matter should be present', 'All of the above', 'Cloudiness is acceptable', 'Sterility and pyrogen-free status'], 3, 'شريحة 57.'),
  Z('parx', 'Parenteral emulsions are primarily used for:', ['Parenteral nutrition and lipophilic drug delivery', 'Antibiotic delivery', 'Hormonal therapy only', 'Diagnostic purposes'], 0, 'TPN و IM controlled release · شريحة 141.'),

  /* ---------- ocular ---------- */
  Z('eye', 'Regarding ocular dosage forms, which statement is TRUE?', ['Ocular dosage forms may be used to deliver therapeutic agents systemically', 'The retention time of applied solution on the eye surface is high', 'Ocular dosage forms are principally aqueous formulations', 'Ocular dosage forms are always sterile'], 3, 'شريحة 144.'),
  Z('eye', 'What is the typical tear volume for the blinking eye?', ['30 µL', '1 mL', '7 µL', '100 µL'], 2, '7 للي بترمش و 30 للي ما بترمش · شريحة 146.'),
  Z('eye', 'Approximately what percentage of an applied pilocarpine dose is absorbed?', ['5%', '25%', '10%', '1%'], 3, 'شريحة 146.'),
  Z('eye', 'The cornea is best described as:', ['Vascular and negatively charged', 'Vascular and positively charged', 'Non-vascular and negatively charged', 'Non-vascular and positively charged'], 2, 'شريحة 149.'),
  Z('eye', 'Which corneal layer is adjacent to the conjunctiva and rich in lipids?', ['Endothelium', 'Stroma', 'Epithelium', 'Descemet’s membrane'], 2, 'شريحة 149.'),
  Z('eye', 'For effective corneal absorption, a therapeutic agent must exhibit:', ['Very high molecular weight', 'Intermediate solubility in both lipid and aqueous phases, and low molecular weight', 'High aqueous solubility only', 'High molecular weight and high lipid solubility only'], 1, 'شريحة 149.'),
  Z('eye', 'Which conditions would give the MOST chemically stable pilocarpine solution that can still be terminally sterilized by autoclaving?', ['121 °C, pH 5', '121 °C, pH 6.8', '25 °C, pH 5', '25 °C, pH 6.8'], 0, 'الـ autoclave = 121 °C؛ والـ pH الأقل أثبت بكثير، وبـ 6.8 ما بيتحمل الحرارة · شرائح 158–159.'),
  Z('eye', 'If an alkaloidal solution is buffered to pH 6.8 with a phosphate buffer, it must be sterilized by:', ['Autoclaving', 'Dry heat', 'Aseptic filtration', 'Gamma irradiation'], 2, 'شريحة 159.'),
  Z('eye', 'Which of the following is NOT used as a viscosity-modifying agent in ocular formulations?', ['Hypromellose', 'Poly(vinyl alcohol)', 'Phenylethyl alcohol', 'Poly(acrylic acid)'], 2, 'phenylethyl alcohol حافظة · شرائح 163، 165.'),
  Z('eye', 'Methyl and propyl parabens are typically used in ophthalmic formulations at a combined concentration of:', ['0.002% w/w', '0.2% w/w', '2% w/w', '0.02% w/w'], 1, 'شريحة 165.'),
  Z('eye', 'Which is an organic mercurial preservative used in ophthalmic formulations?', ['Benzalkonium chloride', 'Sodium metabisulphite', 'Phenylmercuric nitrate', 'Chlorobutanol'], 2, 'شريحة 165.'),
  Z('eye', 'During manufacture of an aqueous ophthalmic solution by filtration, clarification is typically through a filter of about:', ['0.45 µm', '5 µm', '1 µm', '0.22 µm'], 2, 'clarification ~1 µm ثم التعقيم 0.22 · شريحة 169.'),
  Z('eye', 'In manufacturing ophthalmic ointments, the sterile drug is added to the sterile base, mixed until homogeneous, then filled under aseptic conditions.', TF, 0, 'شريحة 174.'),
  Z('eye', 'Ophthalmic ointments prepared using hydrocarbon bases must be sterile and require the addition of preservatives.', TF, 1, 'لازم sterile، بس القواعد الـ hydrocarbon **ما بدها سواغات إضافية** · شريحة 173.'),

  /* ---------- nasal & otic ---------- */
  Z('nose', 'Which statement correctly describes nasal and otic dosage forms?', ['Nasal must be sterile, otic need not', 'Both are non-sterile dosage forms', 'Otic must be sterile, nasal need not', 'Both must be sterile'], 1, 'شريحة 144.'),
  Z('nose', 'Regarding the nasal route, which statement is TRUE?', ['Nasal dosage forms do not require preservatives', 'Manufacture of nasal formulations is similar to sterile solutions', 'The pH of nasal formulations is typically alkaline (pH 7)', 'Nasal dosage forms are isotonic'], 3, 'شرائح 180، 183–184.'),
  Z('nose', 'Nasal formulations are oil-based systems that provide a rapid systemic delivery of therapeutic agents.', TF, 1, 'مائية؛ الغير مائية بتعطّل الـ cilia · شرائح 176–177.'),
  Z('nose', 'Nasal formulations are multidose dosage forms and therefore do not require the addition of preservatives.', TF, 1, 'لأنها multidose **بدها** preservative · شريحة 183.'),
  Z('nose', 'The presence of preservatives in nasal decongestant formulations may irritate the nasal mucosa, resulting in rebound congestion.', TF, 0, 'شريحة 183.'),
  Z('nose', 'Glycerol used as a humectant in nasal dosage forms reduces irritation to the nasal mucosa.', TF, 0, 'شريحة 180.'),
  Z('nose', 'Nasal administration is commonly used for the relief of all of the following EXCEPT:', ['Migraine', 'Cough', 'Allergic rhinitis', 'Congestion'], 1, 'شريحة 176.'),
  Z('nose', 'All of the following preservatives are used in nasal formulations EXCEPT:', ['Benzalkonium chloride', 'Thimerosal', 'Parabens', 'Chlorobutanol'], 2, '⚠️ الشريحة 183 بتذكر **الأربعة** (chlorobutanol, parabens 0.2%, BKC, thimerosal)، فما في جواب صح فعلياً. الجواب المتداول parabens؛ اسأل الدكتور.', true),
  Z('nose', 'The pH of a nasal formulation has no effect on the ionization or systemic absorption of a therapeutic agent.', TF, 1, 'شريحة 179.'),
  Z('nose', 'A locally acting nasal antimicrobial vs a nasally absorbed migraine drug (both weak bases): if the formulation pH changes, which is correct?', ['pH changes never affect ionization of weak bases', 'The locally acting drug is more sensitive to pH changes', 'Both drugs are equally affected', 'Changing pH alters ionization and systemic absorption of the systemic drug but not the local antimicrobial’s activity'], 3, 'شريحة 179.'),
  Z('nose', 'To deliver desmopressin systemically via the nose while avoiding first pass, which feature is essential?', ['Preserving ciliary function via isotonicity and pH 5.5–6.5', 'A non-aqueous vehicle', 'High viscosity to maximise gastric retention', 'A cationic preservative to enhance mucoadhesion'], 0, 'شرائح 176–180.'),
  Z('nose', 'The manufacture of nasal formulations generally requires more stringent aseptic conditions than other non-sterile solutions.', TF, 1, 'التصنيع زي باقي المحاليل الـ non-sterile · شريحة 184.'),
  Z('nose', 'Mucociliary clearance in the nasal cavity can reduce the residence time of a deposited formulation, limiting the extent of absorption.', TF, 0, 'عشان هيك اللزوجة والبقاء مهمين · شريحة 181.'),
  Z('nose', 'What type of excipient is commonly added to nasal formulations to improve drug absorption across the mucosa?', ['Absorption enhancers that increase mucosal permeability', 'Sustained-release matrix polymers', 'Effervescent disintegrants', 'Enteric coating polymers'], 0, 'من خارج الشرائح (مش مذكورة بقائمة سواغات الأنف).'),
  Z('nose', 'Regarding otic formulations, which is INCORRECT?', ['They are sterile dosage forms', 'Aqueous and vegetable oil are vehicles used in otic formulations', 'Antioxidants may be included to improve drug stability', 'Hydrophilic polymers are used to increase retention at the site of application'], 0, 'الأذن non-sterile · شريحة 144.'),
  Z('nose', 'Regarding otic dosage forms, which is INCORRECT?', ['Otic dosage forms are non-sterile and inserted into the ear canal for local disorders', 'Antioxidants may be included to improve the SOLUBILITY of the drug', 'Preservatives are not required in otic formulations of low water content', 'Otic suspensions or ointments may be applied for inflammation and pain'], 1, 'الـ antioxidants لتحسين **الثبات** مش الذوبان · شريحة 192.'),
  Z('nose', 'Benzalkonium chloride and thimerosal are frequently combined in otic preparations, and preservatives may not be required in formulations of low water content.', TF, 0, 'شريحة 190.'),
  Z('nose', 'Preservatives are always required in otic formulations regardless of their water content.', TF, 1, 'شريحة 190.'),
  Z('nose', 'The choice of antioxidant used in otic formulations is based on the solubility characteristics of the formulation.', TF, 0, 'شريحة 192.'),
  Z('nose', 'An otic formulation is intended to soften and remove impacted ear wax. Which vehicle property is most critical, with which example?', ['Lipophilic character that solubilises the wax — mineral or vegetable oil', 'Low pH — citrate buffer', 'High viscosity — glycerol vehicle', 'High aqueous solubility — purified water'], 0, 'شريحة 189.'),

  /* ---------- tablets: types & excipients ---------- */
  Z('tab', 'The widespread use of tablets has been achieved as a result of their convenient use and the diversity of tablet types.', TF, 0, 'شريحة 194.'),
  Z('tab', 'What percentage of all dosage forms used for systemic administration is estimated to be solid-dosage forms?', ['90%', '70%', '25%', '50%'], 0, 'شريحة 194.'),
  Z('tab', 'Regarding the applications of multiple compressed tablets, which is FALSE?', ['Delivery of therapeutic agent at different rates', 'Coating bitter-tasting tablets', 'Chemically STABLE drugs under acidic conditions', 'Separation of drugs that may be incompatible'], 2, 'الاستعمال للأدوية **غير** الثابتة بالحمض · شريحة 203.'),
  Z('tab', 'Which of the following dosage forms is suitable for stomach-irritant drugs?', ['Multiple compressed tablets', 'Film-coated tablets', 'Enteric-coated tablets', 'Multiple compressed and enteric-coated tablets'], 3, 'الاثنين مذكورين للأدوية المهيّجة للمعدة (NSAIDs) · شرائح 203–204.'),
  Z('tab', 'Regarding enteric-coated tablets, which is FALSE?', ['Inhibit irritation of gastric mucosa', 'Inhibit dissolution of the drug in the stomach', 'Coated with polymers that dissolve in acidic conditions', 'Protect the drug from degradation'], 2, 'بوليمرات **ما بتذوب** بالحمض · شريحة 204.'),
  Z('tab', 'Enteric coating is achieved by using which polymer?', ['Cellulose acetate phthalate (CAP)', 'Hydroxypropylmethylcellulose (HPMC)', 'Carboxymethylcellulose (CMC)', 'Povidone'], 0, 'شريحة 205.'),
  Z('tab', 'All of the following polymers are soluble in the intestine EXCEPT:', ['Hydroxypropylmethyl cellulose succinate', 'Eudragit E100', 'Eudragit S100', 'Eudragit L100'], 1, 'E100 بيذوب بالمعدة · شريحة 208.'),
  Z('tab', 'Targeting drug release to the colon involves polymer coatings that dissolve at higher pH (pH > 7), such as Eudragit S100.', TF, 0, 'شريحة 211.'),
  Z('tab', 'A drug tablet coated with Eudragit S-100 has been given. Where do you expect the drug to be released?', ['Oral cavity', 'Colon', 'Stomach', 'Small intestine'], 1, 'شريحة 211.'),
  Z('tab', 'Eudragit RL is a methacrylic co-polymer which is insoluble but LESS permeable than Eudragit RS.', TF, 1, 'الـ RL **أكثر** نفاذية · شريحة 210.'),
  Z('tab', 'Which two Eudragit grades are insoluble methacrylate co-polymers used for diffusion-controlled release, one more permeable than the other?', ['Eudragit L100 and S100', 'Eudragit RS and RL', 'HPMC and HPC', 'PVP and PEG'], 1, 'شريحة 210.'),
  Z('tab', 'Regarding film-coated tablets, which is correct?', ['Do not require plasticiser', 'Hydroxypropyl methyl cellulose polymer is used in the coating material', 'Film coating is more elegant than sugar coating', 'Sugar coating shows better mechanical properties than film coating'], 1, 'الـ film **أقل** أناقة وأقوى ميكانيكياً، وبده plasticiser أحياناً · شريحة 208.'),
  Z('tab', 'Which of the following statements is TRUE?', ['Film coatings may enhance the dissolution rate in the GIT', 'Aqueous film coatings may be employed to target drug release at the colon', 'Enteric film coatings should dissolve in the stomach', 'Film coatings may be employed to mask the taste of unpalatable therapeutic agents'], 3, 'إخفاء الطعم من أسباب التغليف · شريحة 284.'),
  Z('tab', 'Sugar coating use has decreased mainly due to the superior mechanical properties of film coatings.', TF, 0, 'شريحة 207.'),
  Z('tab', 'Chewable tablets are not conventionally used if the drug has issues regarding taste acceptability.', TF, 0, 'جملة الشريحة 212.'),
  Z('tab', 'Effervescent granules should consist of the following effervescent base:', ['Sodium bicarbonate and citric acid', 'Sodium bicarbonate, NaOH and sucrose', 'Sodium bicarbonate, citric acid, NaOH and sucrose', 'Sodium bicarbonate and sucrose'], 0, 'شريحة 213.'),
  Z('tab', 'The evolution of carbon dioxide from effervescent tablets is responsible for the disintegration of the tablets.', TF, 0, 'شريحة 213.'),
  Z('tab', 'The therapeutic agents in effervescent tablets are more rapidly absorbed than from conventional tablets.', TF, 0, 'شريحة 215.'),
  Z('tab', 'Why must effervescent tablets be packaged in moisture-impermeable (aluminium foil) packaging?', ['To improve taste', 'To prevent premature reaction between the acid and sodium bicarbonate due to moisture', 'To increase hardness', 'To prevent light degradation only'], 1, 'شريحة 215.'),
  Z('tab', 'Regarding buccal and sublingual tablets, which is INCORRECT?', ['Avoid first-pass effect', 'Used when oral delivery is inappropriate, e.g. nausea', 'Delayed absorption into the systemic circulation', 'Held within the oral cavity and slowly dissolve'], 2, 'الامتصاص **سريع** · شريحة 220.'),
  Z('tab', 'Tablets which are placed between the cheek and teeth (gingiva) are known as:', ['Troches', 'Lozenges', 'Sublingual', 'Buccal'], 3, 'شريحة 216.'),
  Z('tab', 'Regarding the relation of first-pass metabolism and route, which statement is INCORRECT?', ['Oral route administration avoids first-pass metabolism', 'Sublingual route avoids first-pass metabolism', 'Buccal route avoids first-pass metabolism', 'Parenteral route avoids first-pass metabolism'], 0, 'شريحة 220.'),
  Z('tab', 'Which of the following statements is FALSE?', ['Buccal route avoids first-pass metabolism', 'None of the answers', 'Sublingual route avoids first-pass metabolism', 'Parenteral route avoids first-pass metabolism'], 1, 'الثلاثة صح، فالجواب "None of the answers".'),
  Z('tab', 'Following insertion of the vaginal tablet, slow dissolution occurs, releasing the drug to provide a local effect.', TF, 0, 'شريحة 221.'),
  Z('tab', 'Vaginal tablets should be formulated to disintegrate rapidly in order to maximise systemic absorption.', TF, 1, 'لازم **تذوب ببطء** مش تتفكك · شريحة 221.'),
  Z('tab', 'Regarding manufacturing of tablets, which is correct?', ['Dissolution may be increased by increasing glidant concentration', 'Eudragit is the HPMC succinate polymer used for enteric coats', 'Tablets may be formulated to contain more than one physically or chemically incompatible therapeutic agent', 'Dissolution may be increased by increasing the glidant'], 2, 'شريحة 224.'),
  Z('tab', 'The binder added to the tablet formulation renders the manufacturing process more reliable and reproducible.', TF, 1, 'هاي وظيفة الـ **diluent** حسب الشريحة 230 حرفياً.'),
  Z('tab', 'In tablet manufacturing, polyvinylpyrrolidone is generally used as:', ['Binder', 'Glidant', 'Disintegrant', 'Diluent'], 0, 'شريحة 232.'),
  Z('tab', 'Microcrystalline cellulose is used as diluent, binder and disintegrant in the manufacturing of tablets.', TF, 0, 'شرائح 230، 232، 234.'),
  Z('tab', 'Starch is an excipient used in tablet manufacturing as:', ['Disintegrant and diluent', 'Disintegrant', 'Diluent and glidant', 'Glidant'], 0, 'شرائح 230، 234.'),
  Z('tab', 'Which of the following is a disintegrating agent?', ['Lactose', 'Glyceryl behenate', 'Croscarmellose sodium', 'Talc'], 2, 'شريحة 234.'),
  Z('tab', 'Tablet disintegration may be mediated by gas production whenever the tablet contacts fluids.', TF, 0, 'شريحة 234.'),
  Z('tab', 'What pharmacopoeial specification is typically cited for disintegration time of conventional tablets?', ['Within 1 minute', 'Within 2 hours', 'Within 24 hours', 'Within 15 minutes'], 3, 'شريحة 233.'),
  Z('tab', 'The dissolution rate of drugs from tablets may be increased by:', ['Increasing the concentration of lubricant', 'Increasing the concentration of disintegrant', 'Increasing the compression stress', 'Film-coating with ethylcellulose'], 1, 'شرائح 233، 235، 238.'),
  Z('tab', 'Which of the following is a water-soluble lubricant?', ['Stearic acid', 'Mineral oil', 'Polyethylene glycol (PEG)', 'Magnesium stearate'], 2, 'شريحة 236.'),
  Z('tab', 'The efficacy of polyethylene glycol as a lubricant is less than magnesium stearate.', TF, 0, 'شريحة 236.'),
  Z('tab', 'Which is INCORRECT regarding lubricants?', ['Inadequate lubricant leads to rejection of the batch', 'Inadequate lubrication results in tablets with a pitted surface', 'Polyethylene glycol is an insoluble lubricant', 'Lubricants act at the interface between the die face and the tablet surface'], 2, 'PEG ذائب · شرائح 235–236.'),
  Z('tab', 'Lauryl sulphate salts increase the dissolution of poorly soluble drugs from tablets due to their surface activity.', TF, 0, 'شريحة 237.'),
  Z('tab', 'Which of the following is used as a glidant?', ['Croscarmellose sodium', 'Colloidal silicon dioxide', 'Carboxymethyl cellulose sodium', 'Magnesium stearate'], 1, 'شريحة 238.'),
  Z('tab', 'Which is FALSE about glidants?', ['Talc is an example', 'They reduce friction between powders', 'They are hydrophilic substances', 'They improve the flow properties of powder'], 2, 'الـ glidants **hydrophobic** · شريحة 238.'),
  Z('tab', 'Magnesium oxide is used as a glidant to improve flow of powders within the hopper and tablet die.', TF, 1, 'MgO **adsorbent** · شريحة 240.'),
  Z('tab', 'Sweetening agents are employed in conventional and effervescent tablets to control the taste of drugs, improving acceptability.', TF, 0, 'شريحة 241 (أهم شي بالـ chewable).'),
  Z('tab', 'All of the following are correct regarding surface-active agents EXCEPT:', ['Increase the aqueous solubility of highly soluble drugs', 'Increase the rate of tablet disintegration', 'Improve the wetting of hydrophobic drugs', 'Increase the rate of dissolution of active ingredients'], 0, 'للأدوية **قليلة** الذوبان · شريحة 242.'),

  /* ---------- tablets: manufacture, defects, coating ---------- */
  Z('tabm', 'Which of the following procedures has the shortest time for tablet manufacturing?', ['Dry granulation', 'Wet granulation', 'Roller compaction', 'Direct compression'], 3, 'شريحة 263.'),
  Z('tabm', 'Which is NOT one of the three main methods used to manufacture tablets?', ['Dry granulation', 'Freeze-drying', 'Wet granulation', 'Direct compression'], 1, 'شريحة 244.'),
  Z('tabm', 'Which tablet manufacturing method omits the granulation step entirely?', ['Roller compaction', 'Slugging', 'Direct compression', 'Wet granulation'], 2, 'شريحة 263.'),
  Z('tabm', 'Why might a hydroalcoholic or alcohol-based granulation medium be preferred over water for a hydrolysis-sensitive drug?', ['It reduces the risk of degradation via hydrolysis', 'It is always the cheapest', 'It increases tablet weight', 'It eliminates the need for a drying step'], 0, 'شريحة 250.'),
  Z('tabm', 'One advantage of wet granulation is that it reduces segregation of formulation components, reducing intra- and inter-batch variability.', TF, 0, 'شريحة 249.'),
  Z('tabm', 'All of the following are advantages of dry granulation EXCEPT:', ['No heat is required', 'No solvents are used', 'Conventional grade of excipients', 'Segregation of components may occur post mixing'], 3, 'هاد عيب · شريحة 261.'),
  Z('tabm', 'Dry granulation methods require the addition of a liquid binder to achieve particle aggregation.', TF, 1, 'بدون سائل؛ بالضغط العالي · شريحة 253.'),
  Z('tabm', 'Tablets produced by dry granulation or direct compression are generally harder than tablets produced by wet granulation.', TF, 1, '**أطرى** · شرائح 262، 268.'),
  Z('tabm', 'Regarding direct compression, which is FALSE?', ['Direct compression does not require water or other solvents', 'Direct compression is not used when a colourant is required', 'Tablets produced by wet granulation are softer than those by direct compression', 'Specialist excipients are required'], 2, 'العكس: الـ DC أطرى · شريحة 268.'),
  Z('tabm', 'What type of excipients are typically required for direct compression?', ['Only liquid excipients', 'Any inexpensive conventional grade', 'No excipients at all', 'Specially processed excipients (e.g. spray-dried) with good flow and compressibility'], 3, 'شريحة 267.'),
  Z('tabm', 'What is the approximate maximum output of a single-punch tablet press?', ['About 10,000 tablets/min', 'About 200 tablets/min', 'About 10 tablets/min', 'About 1 million tablets/min'], 1, 'شريحة 269.'),
  Z('tabm', 'Separation of a tablet into two or more distinct layers is called:', ['Chipping', 'Sticking', 'Lamination', 'Capping'], 2, 'شريحة 281.'),
  Z('tabm', 'During compression of tablets, inadequate lubrication leads to:', ['Chipping', 'Lamination', 'Capping', 'Pitting'], 3, 'شرائح 235، 278.'),
  Z('tabm', 'Which tablet defect is primarily caused by insufficient lubricant at the tablet/punch interface or a roughened punch surface?', ['Capping', 'Pitting', 'Mottling', 'Lamination'], 1, 'شريحة 278.'),
  Z('tabm', 'What distinguishes capping from lamination?', ['Capping only occurs during storage', 'They are identical defects', 'Lamination is colour variation', 'Capping is fracture of the top surface (cap); lamination is fracture within the main body'], 3, 'شريحة 281.'),
  Z('tabm', 'Which remedy is specifically recommended for air entrapment that causes capping or lamination?', ['Introduce a pre-compression step to expel trapped air', 'Increase compression force rapidly', 'Decrease the dwell time', 'Use more hygroscopic excipients'], 0, 'من خارج الشرائح؛ الشرائح بتقول نقوّي القرص وما نزيد الضغط كثير · شريحة 281.'),
  Z('tabm', 'Regarding the aims of coating tablets, which is INCORRECT?', ['Provide controlled release', 'Avoid first-pass metabolism', 'Improve the appearance of the tablet', 'Prevent drug-induced irritation'], 1, 'شريحة 284.'),
  Z('tabm', 'Which of the following is NOT related to tablet coating aims?', ['Improve appearance', 'Mask the taste', 'Protect the drug from degradation', 'Induced irritation within the GIT'], 3, 'التغليف **بيمنع** التهييج · شريحة 284.'),
  Z('tabm', 'Cold air is passed over the tablets to facilitate removal of solvents from the coating layer.', TF, 1, 'هوا **دافي** · شريحة 285.'),
  Z('tabm', 'The pan coating system is composed of a metal drum in which the tablets are placed and may be rotated at a range of speeds.', TF, 0, 'شريحة 286.'),
  Z('tabm', 'All of the following parameters modify the (pan) coating process EXCEPT:', ['Temperature of the air', 'Rotation rate of the pan', 'The volume of the tablets', 'Airflow rate'], 2, 'شريحة 289.'),
  Z('tabm', 'All of the following affect the efficiency and quality of the (air-suspension) coating process EXCEPT:', ['Evaporation rate of the solvents', 'Fluidized air volume', 'The number of tablets in the pan', 'Coating spray rate'], 2, 'شريحة 291.'),
  Z('tabm', 'Regarding problems related to tablet coatings, which is INCORRECT?', ['Smooth surface', 'Variation in the colour of coating', 'Tablet abrasion', 'Formation of cracks in the coating'], 0, 'المشكلة **السطح الخشن** · شريحة 297.'),

  /* ---------- capsules ---------- */
  Z('caps', 'Which of the following is an advantage of capsule formulations?', ['Stability problems with liquid fills', 'The requirement of specialized manufacturing equipment', 'A convenient method of formulating substances of abuse', 'Problems with homogeneity of fill weight and content'], 2, 'الباقي عيوب · شرائح 302–303.'),
  Z('caps', 'Which of the following is an advantage of capsules over tablets?', ['They always have poor stability', 'They are easier to counterfeit', 'They require compression and granulation', 'They avoid unit operations such as compression, granulation and drying'], 3, 'شريحة 302.'),
  Z('caps', 'Soft gelatin capsules may increase the oral bioavailability of poorly soluble therapeutic agents.', TF, 0, 'شريحة 302.'),
  Z('caps', 'Soft gelatin capsules may be formulated to enhance the rate of dissolution of poorly soluble drugs in the GIT.', TF, 0, 'شريحة 318.'),
  Z('caps', 'Hard gelatin capsules are composed of a single, one-piece shell.', TF, 1, 'قطعتين؛ الطرية قطعة وحدة · شريحة 299.'),
  Z('caps', 'Regarding hard gelatin capsules, which is TRUE?', ['May be filled with aqueous solutions', 'Water can be used as a liquid fill', 'May be filled with aqueous drug suspensions', 'May be filled with powder/granules'], 3, 'شرائح 301، 310.'),
  Z('caps', 'Which formulation type is most commonly filled into hard gelatin capsules?', ['Powders', 'Compressed tablets', 'Non-aqueous liquids', 'Semisolids'], 0, 'شريحة 301.'),
  Z('caps', 'Soft gelatin capsules are typically filled with:', ['Aqueous solutions', 'Dry powders', 'Compressed granules', 'Non-aqueous liquids containing dissolved or dispersed drug'], 3, 'شريحة 301.'),
  Z('caps', 'Why is water NOT used as a fill material in soft gelatin capsules?', ['It is not sterile', 'It is too volatile', 'It is more expensive than other solvents', 'It has detrimental effects on the physical stability of the capsule shell'], 3, 'شريحة 318.'),
  Z('caps', 'The mechanical properties of the soft gelatin capsule are controlled by the inclusion of:', ['Lactose monohydrate', 'Sorbitol', 'Povidone', 'Hydroxypropyl methylcellulose'], 1, 'plasticiser (glycerol أو sorbitol) · شريحة 315.'),
  Z('caps', 'Which excipients may be added to soft gelatin capsule shells for aesthetic or sensory purposes?', ['Surface-active agents only', 'Antioxidants only', 'Disintegrants and lubricants', 'Colours/opacifiers and flavouring agents'], 3, 'شريحة 315.'),
  Z('caps', 'Gelatin extraction from collagen can be performed using partial acid or partial alkaline hydrolysis.', TF, 0, 'شريحة 304.'),
  Z('caps', 'From what source is pharmaceutical gelatin most commonly derived?', ['Animal collagen (skins, sinews, bovine bones)', 'Marine algae', 'Synthetic petrochemical polymers', 'Plant cellulose'], 0, 'شريحة 304.'),
  Z('caps', 'Which polymer class is "liquid polyoxyethylene-polyoxypropylene block copolymers" used as a water-miscible fill?', ['Carbomers', 'Celluloses', 'Povidones', 'Pluronics'], 3, 'شريحة 308.'),
  Z('caps', 'Which water-miscible fill material for hard capsules is solid at room temperature but liquefies on heating?', ['Vegetable oils', 'Fatty acid esters', 'High-molecular-weight PEGs', 'Mineral oil'], 2, 'شريحة 308.'),
  Z('caps', 'What is the primary role of surface-active agents in liquid-filled hard gelatin capsules?', ['To solubilise the drug, stabilise suspensions and enhance dissolution', 'To reduce potency', 'To increase shell rigidity', 'To replace the plasticiser'], 0, 'شريحة 309.'),
  Z('caps', 'Surface-active agents in liquid-filled hard capsules are used solely to increase shell hardness and have no role in solubilisation.', TF, 1, 'شريحة 309.'),
  Z('caps', 'What is the function of viscosity-modifying agents in a liquid-filled hard gelatin capsule?', ['To eliminate the need for lubricant', 'To increase the melting point of gelatin', 'To convert the liquid into a dry powder', 'To stabilise the suspended drug and optimise viscosity for filling'], 3, 'شريحة 309.')
];
})();
