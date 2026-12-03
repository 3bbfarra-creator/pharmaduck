/* PharmaDuck — الكيمياء العضوية الصيدلانية (1): ملخص الشرائح (2026-12-01)
   One entry per chapter of the course slides (Pharmaceutical Organic Chemistry 1, 2026, 246 slides). Everything is taken from
   the slides; sl = slide range. **text** = bold. mols = molecules of the 3D section that belong to the chapter (ids from apps/web/molecules/organic/meta.json).
   go = links to the other subject: { s: 'med', ch: chapter id in medchem-notes.js, l: button text } (the medicinal chemistry
   notes link back here the same way, with s: 'org'). Chapter ids are also used by organic-past.js (field ch). */
window.PD_ORG_NOTES = [
  {
    id: 'alkanes', t: 'الألكانات', en: 'Alkanes', sl: [3, 33], mols: ['methane', 'ethane', 'propane', 'butane', 'isobutane'],
    secs: [
      { h: 'الخصائص', sl: [4], pts: [
        'الصيغة العامة **CnH2n+2**، وبنسميها كمان paraffin.',
        'كارهة للماء (lipophilic)، والكربون فيها **sp3**.',
        'الحالة: C1–C4 غازات، من C5 سوائل، بعد C10 شبه صلبة، ومن C18 صلبة.'
      ] },
      { h: 'التسمية (IUPAC)', sl: [6, 23], pts: [
        'لاقي **أطول سلسلة متصلة**. إذا في سلسلتين بنفس الطول، خذ اللي عليها **فروع أكثر**.',
        'رقّم من الطرف الأقرب لأول فرع، وإذا تساووا خذ الترقيم اللي **مجموع أرقامه أقل** (1,1,3 مش 1,3,3).',
        'إذا ضل التعادل، الفرع اللي حرفه أول بالأبجدية بياخذ الرقم الأصغر (1-bromo قبل 1-chloro).',
        'رتّب الفروع **أبجدياً**. البادئات di, tri, tetra ما بتنحسب بالترتيب، وكمان sec وtert، بس **iso بتنحسب**.',
        'الهالوجينات: fluoro, chloro, bromo, iodo، وNO₂ اسمها **nitro**.',
        'فروع لازم تحفظها: isopropyl, sec-butyl, isobutyl, tert-butyl, phenyl, benzyl, vinyl, allyl.'
      ] },
      { h: 'تحضير الألكانات', sl: [25, 30], pts: [
        '**Catalytic hydrogenation**: ألكين أو ألكاين + H₂ مع Ni (523–573 K) بيعطي ألكان.',
        '**Wurtz** (symmetric dimerization): 2 R–X + 2Na بإيثر جاف = R–R. مثلاً CH₃I بيعطي ethane.',
        '**Corey-House** (unsymmetric): R–X + R′₂CuLi (**Gilman reagent**) = R–R′.',
        '**Hydrolysis of a Grignard reagent**: R–X + Mg بإيثر = RMgX، وبعدين H₂O بيعطي R–H.',
        '**Wolff-Kishner**: NH₂NH₂/KOH بيحوّل C=O (كيتون أو ألدهيد) لـ CH₂. مولين لما يكون فيه 2 C=O.',
        '**Clemmensen**: Zn(HCl) بيعمل نفس الشي، C=O لـ CH₂.'
      ] },
      { h: 'تفاعل الألكانات: الهلجنة', sl: [31], pts: [
        'الهالوجين بيتفاعل مع الألكان بالحرارة أو الضوء، وبيحل مكان H.',
        'التفاعل **free radical substitution** لأن الوسيط جذر حر.'
      ] }
    ]
  },
  {
    id: 'cyclo', t: 'الألكانات الحلقية', en: 'Cycloalkanes', sl: [34, 50], mols: ['cyclopropane', 'cyclobutane', 'cyclopentane', 'cyclohexane', 'cholesterol'],
    go: [{ s: 'med', ch: 'pen', l: 'شدّ حلقة β-لاكتام بالبنسلينات' }, { s: 'med', ch: 'ceph', l: 'حلقة السيفالوسبورين السداسية' }],
    secs: [
      { h: 'التعريف والتسمية', sl: [34, 37], pts: [
        'الصيغة **CnH2n**، والاسم بنحط قبله **cyclo**.',
        'الحلقة ممكن تكون السلسلة الأم أو فرع، حسب عدد الكربونات.',
        'إذا في فرع واحد ما بنحتاج رقم (ethylcyclohexane). إذا في أكثر، الفرع اللي حرفه أول بياخذ 1 (1-ethyl-2-methylcyclobutane).'
      ] },
      { h: 'التحضير', sl: [38, 41], pts: [
        '**Diels-Alder**: diene + alkene بالحرارة بيعطي حلقة **سداسية**.',
        '**Freund cyclization**: 1,3-dihalopropane + 2Na (أو Zn) بيعطي cyclopropane.',
        '**إضافة carbene** للألكين (CH₂N₂ أو CH₂I₂/Zn أو CHCl₃) بتعطي cyclopropane.',
        '**اختزال** الألكين الحلقي بـ H₂/Ni.'
      ] },
      { h: 'Angle strain وثبات الدواء', sl: [42, 43], pts: [
        '**Angle strain**: زيادة الطاقة لما زوايا الروابط تبعد عن زاوية sp3 (**109.5°**).',
        'cyclopropane 60° (أكبر شدّ)، cyclobutane 90°، cyclopentane 108°، cyclohexane بشكل chair بدون شدّ تقريباً.',
        'تطبيق دوائي بالشرائح: amoxicillin. الحلقة الرباعية (β-lactam) الملتصقة بالخماسية مشدودة كتير، فهي أقل ثباتاً من النظام الملتصق بحلقة سداسية.'
      ] }
    ]
  },
  {
    id: 'alkenes', t: 'الألكينات', en: 'Alkenes', sl: [51, 86], mols: ['ethylene', 'propene', '1-butene', 'isobutylene', 'cis-2-butene', 'trans-2-butene', 'cyclopentene', 'cyclohexene', 'aspirin', 'thc', 'cocaine', 'mdma'],
    go: [{ s: 'med', ch: 'bli', l: 'رابطة Z بـ clavulanic acid' }],
    secs: [
      { h: 'الخصائص ودرجة عدم التشبع', sl: [53, 56], pts: [
        'الصيغة **CnH2n**، غير قطبية، واسمها كمان **olefins**. في طرفية وداخلية وحلقية.',
        '**Degree of unsaturation (DoU / IHD)** = (2C + 2 + N − H − X) ÷ 2. كل رابطة مزدوجة أو حلقة = 1، والثلاثية = 2.',
        'أمثلة من الشرائح: aspirin = 6، THC = 7، cocaine = 8، MDMA = 5.'
      ] },
      { h: 'التسمية', sl: [57, 58], pts: [
        'أطول سلسلة **فيها الرابطة المزدوجة**، ورقّم بحيث الرابطة تاخذ أصغر رقم.',
        'رابطتين = **alkadiene**، ثلاثة = alkatriene (مثلاً 2-methyl-1,3-butadiene).'
      ] },
      { h: 'Cis/Trans وE/Z', sl: [59, 70], pts: [
        'الرابطة π بتمنع الدوران، فبيطلع **geometric isomerism**.',
        '**cis/trans** لما في مجموعتين متشابهتين. **E/Z** لما المجموعات أكثر من نوعين.',
        'قواعد **Cahn-Ingold-Prelog**: العدد الذري الأعلى أولوية أعلى (Br > Cl > O > N > C > H)، لكل كربون لحاله.',
        'الأولويتين العاليتين **بنفس الجهة = Z**، و**بجهتين مختلفتين = E**.'
      ] },
      { h: 'التحضير', sl: [72, 73], pts: [
        '**Dehydrohalogenation**: نزع HX من هاليد الألكيل بـ KOH والحرارة (مثلاً bromocyclohexane بيعطي cyclohexene).',
        '**Dehydration**: نزع H₂O من الكحول بحمض قوي (H₂SO₄، 50 °C).'
      ] },
      { h: 'إضافة HX وقاعدة ماركوفنيكوف', sl: [74, 77], pts: [
        '**Electrophilic addition**: الـ H⁺ بيهاجم الرابطة π، بيطلع carbocation، وبعدين X⁻ بيرتبط فيه.',
        '**Markovnikov**: الـ H بيروح للكربون اللي عليه H أكثر، والـ X للكربون اللي عليه ألكيل أكثر، لأنه بيطلع carbocation أثبت.',
        'مثلاً HCl + 2-methylpropene بيعطي 2-chloro-2-methylpropane بنسبة 100% (regiospecific).'
      ] },
      { h: 'إضافة الهالوجين والـ halohydrin والـ carbene', sl: [78, 82], pts: [
        'Br₂ وCl₂ بيعطوا **1,2-dihalide**. F₂ نشيط كتير وI₂ ما بيضيف.',
        'الإضافة **trans (anti)** بسبب أيون **bromonium** الحلقي (cyclopentene بيعطي trans-1,2-dibromocyclopentane بس).',
        '**Halohydrin**: X₂ بوجود ماء بيعطي 1,2-halo alcohol.',
        '**Carbene** (6 إلكترونات، متعادل) بيضيف على الرابطة وبيعطي **cyclopropane**.'
      ] },
      { h: 'أكسدة الألكينات', sl: [83, 86], pts: [
        '**OsO₄** بيضيف OH على الطرفين بشكل **syn**، وبيطلع 1,2-diol (glycol).',
        '**الأوزون** (O₃ ثم Zn/H₃O⁺) بيكسر الرابطة وبيعطي كيتونات أو ألدهيدات، فبيكشف مكان الرابطة.',
        '**KMnO₄** بيكسر الرابطة وبيعطي أحماض كربوكسيلية، وCO₂ إذا الكربون طرفي.'
      ] }
    ]
  },
  {
    id: 'alkynes', t: 'الألكاينات', en: 'Alkynes', sl: [87, 113], mols: ['acetylene', 'propyne', 'propene', 'trans-2-butene', 'acetone'],
    secs: [
      { h: 'الخصائص والتسمية', sl: [88, 93], pts: [
        'الصيغة **CnH2n−2**، غير قطبية، طرفية (فيها C≡C–H) أو داخلية.',
        'رقّم بحيث الرابطة الثلاثية تاخذ أصغر رقم. رابطتين ثلاثيتين = **diyne**، ومزدوجة مع ثلاثية = **enyne**.',
        'إذا المزدوجة والثلاثية بنفس البعد، **المزدوجة بتاخذ الرقم الأصغر** (5-bromo-3-penten-1-yne).'
      ] },
      { h: 'التحضير والإضافة', sl: [94, 96], pts: [
        '1,2-dihalide + KOH أو NaOH بيعطي ألكاين (نزع HX مرتين).',
        'إضافة HX وX₂ زي الألكينات. أول إضافة trans، ومع زيادة الكاشف بيطلع tetrahalide.'
      ] },
      { h: 'Hydration والـ tautomerism', sl: [97, 101], pts: [
        '**Hg²⁺ (HgSO₄/H₂SO₄)**: إضافة **ماركوفنيكوف**، والطرفي بيعطي **methyl ketone**.',
        '**Hydroboration-oxidation** (BH₃ ثم H₂O₂/NaOH): **ضد ماركوفنيكوف**، والطرفي بيعطي **ألدهيد**.',
        'الوسيط **enol** بيتحول لـ **keto** (keto-enol tautomerism)، والـ keto أثبت.',
        'الألكاين الداخلي غير المتماثل بيعطي خليط كيتونين.'
      ] },
      { h: 'الاختزال والأكسدة', sl: [102, 105], pts: [
        'H₂ مع Pd/C بيعطي ألكان. مع **Lindlar** بيعطي **cis-alkene** (إضافة syn).',
        '**Li أو Na بـ NH₃** بيعطي **trans-alkene**.',
        'O₃ أو KMnO₄: الداخلي بيعطي حمضين كربوكسيليين، والطرفي حمض + CO₂.'
      ] },
      { h: 'حموضة الألكاين الطرفي', sl: [106, 108], pts: [
        'قاعدة قوية (NaNH₂) بتشيل H الطرفي وبيطلع **acetylide anion**.',
        'الـ acetylide **nucleophile** بيهاجم R–X (SN2) وبيطوّل السلسلة. بالشرائح: ألكاين طرفي + bromoethane بـ NaNH₂/NH₃، وبعدين Na/NH₃ بيعطي trans-alkene.',
        'سؤال بالشرائح: propyne أحمض من propene، لأن كربون الـ sp فيه صفة s أكثر (50%)، فالشحنة السالبة أقرب للنواة وأثبت.'
      ] }
    ]
  },
  {
    id: 'alcohols', t: 'الكحولات والفينولات', en: 'Alcohols & phenols', sl: [114, 159], mols: ['methanol', 'ethanol', 'isopropanol', 'tert-butanol', 'cyclohexanol', '1-methylcyclohexanol', 'phenol', '4-nitrophenol', 'p-cresol', 'glucose', 'cholesterol', 'acetone', 'acetic-acid'],
    go: [{ s: 'med', ch: 'prot', l: 'الـ OH بالماكروليدات وchloramphenicol' }, { s: 'med2', ch: 'adren', l: 'الكاتيكولامينات: أكسدة الفينول والـ COMT' }, { s: 'med2', ch: 'nsaid', l: 'حموضة الفينول والساليسيلات' }],
    secs: [
      { h: 'التعريف والتصنيف', sl: [116, 122], pts: [
        'الكحول: OH على كربون **sp3**. الـ phenol: OH على حلقة **عطرية (sp2)**.',
        'الـ OH موجود بجزيئات حيوية كتير (سكريات، دهون، بروتينات)، وبيدخل بالأكسدة والاختزال ونزع الماء.',
        'الرابطة الهيدروجينية بترفع درجة الغليان مقارنة بالألكانات، وكثرة الـ OH بتزيد الذوبان بالماء (الـ glucose 5 OH بيذوب أكثر من الـ hexanol).',
        'حسب عدد مجموعات R على كربون الـ OH: **primary (1°)، secondary (2°)، tertiary (3°)**.'
      ] },
      { h: 'التسمية', sl: [124, 128], pts: [
        'أطول سلسلة **فيها الـ OH**، ورقّم بحيث الـ OH ياخذ أصغر رقم، وبدّل e بـ **ol**.',
        'أكثر من OH: diol, triol. مع مزدوجة **enol** (2-buten-1-ol)، مع ثلاثية **ynol**، ومع الاثنين **enynol**.'
      ] },
      { h: 'الحموضة والقاعدية', sl: [130, 139], pts: [
        'الكحولات أحماض وقواعد **ضعيفة**. مع حمض قوي بيطلع **oxonium ion** (ROH₂⁺)، ومع الماء بيطلع **alkoxide** (RO⁻) أو phenoxide.',
        'المجموعات **الساحبة للإلكترونات** بتثبّت القاعدة المرافقة، فبتزيد الحموضة. مثلاً (CF₃)₃COH pKa 5.4، و(CH₃)₃COH pKa 18.',
        'لتحضير alkoxide بدك قاعدة قوية: NaH أو NaNH₂ أو Grignard.',
        'الـ phenol (**pKa ~10**) أحمض كتير من الكحول (**~16**) بسبب **رنين** الـ phenoxide، فبيتفاعل مع NaOH والكحول لأ.',
        'على الـ phenol، الساحبة (NO₂) بتزيد الحموضة والمانحة (CH₃) بتقللها. p-nitrophenol أحمض من p-methylphenol.'
      ] },
      { h: 'تحضير الكحولات', sl: [140, 148], pts: [
        'من الألكينات: **hydroboration/oxidation** (syn، ضد ماركوفنيكوف) أو **oxymercuration/reduction** (ماركوفنيكوف).',
        'اختزال الكربونيل: **الألدهيد بيعطي 1°**، و**الكيتون بيعطي 2°**، بـ NaBH₄ أو LiAlH₄.',
        'NaBH₄ مش حسّاس للرطوبة وانتقائي. LiAlH₄ أقوى وبيتفاعل بعنف مع الماء.',
        '**الأحماض الكربوكسيلية والاسترات** بتعطي **1°**، بـ **LiAlH₄ بس** (NaBH₄ ما بيكفي).',
        '**Grignard (RMgX)** + مركب كربونيل بيعطي كحول.'
      ] },
      { h: 'تفاعلات الكحولات', sl: [149, 159], pts: [
        '**نزع الماء بالحمض**: الثالثي بسهولة، الثانوي بظروف قوية (75% H₂SO₄، 100 °C)، والأولي صعب جداً. السبب ثبات الـ carbocation.',
        '**POCl₃ بالـ pyridine** بينزع الماء من الثانوي والثالثي بحرارة منخفضة.',
        'الكحول بيتحول لـ alkyl halide بـ **PBr₃** و**SOCl₂**.',
        'مؤكسدات خفيفة: CrO₃, PCC, MnO₂. قوية: KMnO₄, Na₂Cr₂O₇.',
        'الأولي: **PCC بيعطي ألدهيد**، والمؤكسدات التانية بتعطي حمض كربوكسيلي.',
        'الثانوي بيعطي **كيتون** (Na₂Cr₂O₇ بالـ acetic acid، أو PCC للحسّاسة).',
        '**الثالثي ما بيتأكسد** لأن ما عليه C–H.'
      ] }
    ]
  },
  {
    id: 'halides', t: 'هاليدات الألكيل', en: 'Alkyl halides', sl: [160, 188], mols: ['chloroform', 'ccl4', 'bromocyclohexane', 'cyclohexene', 'isobutylene'],
    go: [{ s: 'med', ch: 'ceph', l: 'المجموعة المغادرة على C-3 بالسيفالوسبورينات' }, { s: 'med2', ch: 'chol', l: 'الرَبْعنة: ipratropium وmethylnaltrexone' }],
    secs: [
      { h: 'التعريف والتسمية والتركيب', sl: [161, 165], pts: [
        'فيها رابطة C–X على الأقل (F, Cl, Br, I). ممكن تكون مسرطنة بسبب الجذور الحرة. بتنستعمل كمذيبات ومبردات وأدوية.',
        'التسمية زي الألكانات: الهالوجين فرع، ونرقّم من الطرف الأقرب لأي فرع.',
        'أسماء شائعة: chloroform، carbon tetrachloride، methylene chloride، **methyl iodide (alkylating agent)**.',
        'كل ما نزلنا بالجدول الدوري الرابطة C–X **أطول وأضعف**. الكربون عليه شحنة جزئية موجبة.'
      ] },
      { h: 'التحضير', sl: [166, 171], pts: [
        'HX + ألكين = ناتج ماركوفنيكوف، وX₂ بيعطي dihalide بإضافة anti.',
        'هلجنة الألكان بالضوء بتعطي **خليط**، فمش طريقة منيحة للتصنيع. بتفضّل الكربون الأكثر تفرعاً.',
        '**NBS** بالضوء بيعمل bromination للموضع **allylic**.',
        'من الكحول: **PBr₃** و**SOCl₂**.'
      ] },
      { h: 'Grignard', sl: [172], pts: [
        'R–X + Mg بالإيثر أو THF بيعطي **RMgX** (organometallic). وتذكّر Wurtz وCorey-House وFreund.'
      ] },
      { h: 'SN2 وSN1', sl: [173, 180], pts: [
        'الكربون electrophilic، فالـ **nucleophile** بيحل مكان الهالوجين.',
        '**SN2**: هاليد **1° و2°**، خطوة وحدة، الـ Nu بيهاجم **من الخلف**، والناتج **inversion**. السرعة بتعتمد على [Nu] و[RX] (bimolecular).',
        '**SN1**: هاليد **3°**، أول الهالوجين بيطلع وبيطلع **carbocation مسطّح (sp2)**، وبعدين الـ Nu بيهاجم من الجهتين، فالناتج **racemic**. السرعة بتعتمد على [RX] بس (unimolecular).'
      ] },
      { h: 'الإزالة: E2 وE1 وقاعدة Zaitsev', sl: [181, 188], pts: [
        'قاعدة قوية بتنزع HX وبيطلع ألكين، وهاد بينافس الاستبدال.',
        '**Zaitsev**: الألكين **الأكثر تفرعاً** هو الناتج الأساسي.',
        '**E2**: هاليد 1° و2°، V = k[RX][Base]، خطوة وحدة، والقاعدة KOH بالكحول أو KNH₂ بالـ NH₃.',
        '**E1**: هاليد 3°، V = k[RX]، أول خطوة نفس SN1 (carbocation)، وبعدين بينشال H من الكربون الجنب.'
      ] }
    ]
  },
  {
    id: 'ethers', t: 'الإيثرات والإيبوكسيدات والثيولات والسلفيدات', en: 'Ethers, epoxides, thiols & sulfides', sl: [189, 211], mols: ['diethyl-ether', 'thf', 'ethylene-oxide', '18-crown-6', 'ethanethiol', 'dimethyl-sulfide', 'dmso', 'ethylene', 'glucose'],
    go: [{ s: 'med', ch: 'bli', l: 'السلفون بـ sulbactam وtazobactam' }, { s: 'med', ch: 'sulfa', l: 'dapsone (سلفون)' }, { s: 'med2', ch: 'adren', l: 'حاصرات β: فتح الإيبوكسيد بأمين' }, { s: 'med2', ch: 'hist', l: 'الـ PPIs: أكسدة الكبريت وربط النصفين' }, { s: 'med2', ch: 'opioid', l: 'codeine: الفينول الممَثيَل' }],
    secs: [
      { h: 'الإيثرات', sl: [189, 196], pts: [
        'R–O–R′، عطرية أو أليفاتية. التسمية: المجموعتين بالترتيب + ether (diethyl ether، methyl tert-butyl ether).',
        '**Williamson**: alkoxide (RO⁻Na⁺) + هاليد ألكيل بـ **SN2**. أحسن شي هاليد **methyl أو primary**.',
        'نوع منه بـ **Ag₂O** (قاعدة خفيفة) بنسميه **glucose methylation**.',
        'كمان **alkoxymercuration** (Hg(OAc)₂ مع ROH ثم NaBH₄)، أو إضافة ROH للألكين بالحمض.',
        '**تفاعل الإيثر الوحيد**: الكسر بـ **HBr أو HI** بيعطي كحول وهاليد. 1° مع 2°: الهاليد بيهاجم الجهة الأقل ازدحاماً (SN2). 2° مع 3°: الجهة الثالثية بتصير الهاليد.'
      ] },
      { h: 'الإيبوكسيدات', sl: [197, 204], pts: [
        'إيثر حلقي ثلاثي. بيتحضّر من الألكين بـ **peroxyacid** (m-CPBA) أو H₂O₂ أو O₂ (الـ ethylene + O₂/Ag₂O = ethylene oxide).',
        'أو من **halohydrin** + قاعدة (Williamson داخل الجزيء): cyclohexene + Cl₂/H₂O ثم NaOH = 1,2-epoxycyclohexane.',
        'الفتح **بالحمض**: 1° أو 2° بيهاجم الأقل ازدحاماً، وإذا فيه 3° بيهاجم الثالثي (زي كسر الإيثر). مع H₃O⁺ بيعطي trans-diol.',
        'الفتح **بالقاعدة**: بيهاجم الكربون الأقل ازدحاماً.',
        '**Crown ethers** (18-crown-6) بتمسك الأيونات (K⁺): **phase transfer catalyst** وعلاقة host-guest.'
      ] },
      { h: 'الثيولات والسلفيدات', sl: [205, 211], pts: [
        'الثيول R–SH، بيتحضّر بـ **SN2** بين الـ hydrosulfide (⁻SH) وهاليد الألكيل، أو من **thiourea** + هاليد ثم NaOH.',
        'السلفيد R–S–R′، بيتحضّر من thiolate + هاليد ألكيل (SN2).',
        'الثيولات بتعمل **disulfide bridges** بالبروتينات (S–S) لما تتأكسد.',
        'أكسدة السلفيد: **H₂O₂ بيعطي sulfoxide** (R₂SO)، والـ peroxyacid بيكمّل لـ **sulfone** (R₂SO₂).'
      ] }
    ]
  },
  {
    id: 'stereo', t: 'الكيمياء الفراغية', en: 'Stereochemistry', sl: [212, 245], mols: ['s-carvone', 'r-carvone', 'epinephrine', 'thalidomide', 'ibuprofen', 's-ibuprofen', 'l-alanine', 'd-alanine', 'l-lactic-acid', 'd-lactic-acid', 'l-tartaric-acid', 'meso-tartaric-acid', 'glucose', 'tryptophan', 'cis-2-butene', 'trans-2-butene'],
    go: [{ s: 'med', ch: 'pen', l: 'فراغية البنسلين 2S:5R:6R' }, { s: 'med', ch: 'synth', l: 'ofloxacin وlevofloxacin (racemate)' }, { s: 'med', ch: 'tb', l: 'ethambutol: dextro مقابل meso' }, { s: 'med2', ch: 'adren', l: 'حاصرات β: (S) هو الفعّال' }, { s: 'med2', ch: 'opioid', l: 'المورفين: 5 مراكز كايرالية' }, { s: 'med2', ch: 'nsaid', l: 'الـ profens: المتصاوغ S' }],
    secs: [
      { h: 'مقدمة وأهميتها بالأدوية', sl: [213, 221], pts: [
        '**Constitutional isomers**: نفس الصيغة وترتيب ارتباط مختلف. **Stereoisomers**: نفس الارتباط واتجاه مختلف بالفراغ.',
        'الـ carvone: واحد ريحته كراوية والتاني نعنع.',
        'الإنزيمات بتميّز بين الـ enantiomers (**three-point binding**): واحد بيركب بالموقع والتاني لأ. مثال: epinephrine الطبيعي (R).',
        '**Thalidomide**: R مهدّئ وS بيعمل تشوهات (teratogen)، وبيتحولوا لبعض بالجسم، فإعطاء واحد بس ما بيحل المشكلة.',
        '**Ibuprofen**: S هو اللي بيثبّط COX، وR أضعف بكتير، وبعض R بيتحول لـ S بالجسم.'
      ] },
      { h: 'أنواع الـ stereoisomers والـ chirality', sl: [222, 225], pts: [
        '**Enantiomers**: صور مرآة **ما بتنطبق**. **Diastereomers**: مش صور مرآة. الـ cis-trans نوع من الـ diastereomers.',
        '**Chirality**: الجزيء ما بينطبق على صورته (زي اليدين). السبب الشائع **كربون عليه 4 مجموعات مختلفة** (chiral أو asymmetric carbon).'
      ] },
      { h: 'النشاط الضوئي', sl: [226], pts: [
        '**Dextrorotatory (+)**: بيلف الضوء المستقطب لليمين. **Levorotatory (−)**: لليسار.',
        '**Specific rotation**: الدوران بأنبوب طوله 1 dm وتركيز g/mL (أو g/100 mL للمحلول).',
        'مثال: (S)-(+)-lactic acid +2.6°، و(R)-(−) −2.6°. **R/S ما إلها علاقة باتجاه الدوران (+/−)**.'
      ] },
      { h: 'تحديد R وS', sl: [228, 236], pts: [
        '**CIP**: العدد الذري الأعلى = أولوية أعلى: I > Br > Cl > S > O > N > C > H.',
        'خلّي الأولوية 4 (غالباً H) **لورا (dash)**، وامشي 1 → 2 → 3: **مع عقارب الساعة = R**، عكسها = **S**.',
        'إذا الرقم 4 لقدّام (wedge)، **اعكس الجواب**.',
        '**Fischer**: إذا الرقم 4 على خط **عمودي** الجواب زي ما هو. إذا على **أفقي** اعكسه.',
        'أمثلة: (S)-alanine هو الطبيعي، وD-glucose كربوناته: 2R، 3S، 4R، 5R.'
      ] },
      { h: 'Meso والـ diastereomers والعدد الأقصى', sl: [232, 241], pts: [
        '**Meso**: فيه مراكز chiral بس **achiral** بسبب **مستوى تماثل** (بيمر بذرات أو بالفراغ)، فما بيلف الضوء.',
        '**Diastereomers**: بيختلفوا ببعض المراكز مش كلها (مثلاً D-glucose وD-altrose).',
        '**العدد الأقصى = 2ⁿ** (n = عدد المراكز). 3 مراكز = 8.'
      ] },
      { h: 'Epimers وanomers والتحولات', sl: [242, 245], pts: [
        '**Epimers**: diastereomers بيختلفوا بمركز **واحد بس**. **Anomers**: epimers بالسكريات الحلقية، بيختلفوا بالكربون الـ anomeric.',
        '**Enantiomerization**: R لـ S أو العكس. **Racemization**: بيطلع **racemic mixture** (50% R + 50% S)، دورانه الكلي صفر.',
        '**Epimerization**: تغيّر مركز واحد. **Anomerization**: تغيّر الكربون الـ anomeric. **Isomerization**: تحوّل لأيزومر ثاني بنفس الصيغة.'
      ] }
    ]
  }
];
