/* PharmaDuck — الكيمياء العضوية الصيدلانية (1): ملخص الشرائح (2026-12-01؛ بالشكل الموحّد 2026-12-04)
   One entry per chapter of the course slides (Pharmaceutical Organic Chemistry 1, 2026, 246 slides). Everything is taken from
   the slides; sl = slide range. mols = molecules of the 3D section that belong to the chapter (ids from apps/web/molecules/organic/meta.json).
   go = links to the other subject: { s: 'med', ch: chapter id in medchem-notes.js, l: button text } (the medicinal chemistry
   notes link back here the same way, with s: 'org'). Chapter ids are also used by organic-past.js (field ch).
   Sections use the shared format of notes-blocks.js (window.pdNotes): { h, en, sl, idea, blocks } — an idea line and fixed
   blocks (steps, terms, vs, key, chips, flow, pts) instead of paragraphs, so Arabic and English never share a line in a way
   that flips it. **text** = bold. */
window.PD_ORG_NOTES = [
  {
    id: 'alkanes', t: 'الألكانات', en: 'Alkanes', sl: [3, 33], mols: ['methane', 'ethane', 'propane', 'butane', 'isobutane'],
    go: [{ s: 'org3', ch: 'alkanes', l: 'تسمية الألكانات' }],
    secs: [
      { h: 'الخصائص', en: 'Properties', sl: [4], idea: 'سلاسل كربون مشبعة وكارهة للماء، وحالتها بتتغيّر مع طول السلسلة.',
        blocks: [
          { k: 'terms', i: [['CnH2n+2', 'الصيغة العامة، واسمها كمان paraffin'], ['sp3', 'تهجين الكربون'], ['Lipophilic', 'كارهة للماء']] },
          { k: 'vs', t: 'الحالة حسب طول السلسلة', th: ['الكربونات', 'الحالة'], rows: [['C1–C4', 'غازات'], ['من C5', 'سوائل'], ['بعد C10', 'شبه صلبة'], ['من C18', 'صلبة']] }
        ] },
      { h: 'التسمية', en: 'IUPAC naming', sl: [6, 23], idea: 'لاقي أطول سلسلة، رقّم من الأقرب لفرع، ورتّب الفروع أبجدياً.',
        blocks: [
          { k: 'steps', i: [
            ['لاقي أطول سلسلة متصلة', 'longest chain'],
            ['سلسلتين بنفس الطول؟ خذ اللي عليها فروع أكتر', ''],
            ['رقّم من الطرف الأقرب لأول فرع', ''],
            ['تساووا؟ خذ مجموع الأرقام الأقل', '1,1,3 not 1,3,3'],
            ['ضلّ التعادل؟ الحرف الأول بالأبجدية بياخد الرقم الأصغر', '1-bromo before 1-chloro'],
            ['رتّب الفروع أبجدياً', '']] },
          { k: 'key', b: 'البادئات di وtri وtetra ما بتنحسب بالترتيب، ولا sec وtert — بس **iso بتنحسب** (من الامتحانات).' },
          { k: 'vs', t: 'أسماء لازم تعرفها', th: ['المجموعة', 'الاسم'], rows: [['F, Cl, Br, I', 'fluoro, chloro, bromo, iodo'], ['NO₂', 'nitro']] },
          { k: 'chips', t: 'فروع لازم تحفظها', i: ['isopropyl', 'sec-butyl', 'isobutyl', 'tert-butyl', 'phenyl', 'benzyl', 'vinyl', 'allyl'] }
        ] },
      { h: 'تحضير الألكانات', en: 'Preparation', sl: [25, 30], idea: 'يا بنضيف هيدروجين، يا بنربط هاليدين، يا بنشيل أكسجين الكربونيل.',
        blocks: [
          { k: 'terms', i: [
            ['Catalytic hydrogenation', 'ألكين أو ألكاين + H₂ مع Ni على 523–573 K: ألكان'],
            ['Wurtz · symmetric dimerization', 'R–X مرتين + 2Na بإيثر جاف = R–R؛ مثلاً CH₃I بيعطي ethane'],
            ['Corey-House · unsymmetric', 'R–X + R′₂CuLi = R–R′'],
            ['Gilman reagent', 'هو الـ R′₂CuLi'],
            ['Hydrolysis of a Grignard reagent', 'R–X + Mg بإيثر = RMgX، وبعدين H₂O بيعطي R–H'],
            ['Wolff-Kishner', 'بـ NH₂NH₂/KOH الـ C=O بيصير CH₂، ومولين إذا في 2 C=O'],
            ['Clemmensen', 'بـ Zn(HCl): نفس الشي، الـ C=O بيصير CH₂']] },
          { k: 'key', b: 'الـ C=O لـ CH₂: بالقاعدة **Wolff-Kishner**، وبالحمض **Clemmensen**.' }
        ] },
      { h: 'هلجنة الألكانات', en: 'Halogenation', sl: [31], scene: 'radhal', idea: 'الهالوجين بيحل مكان H بالحرارة أو الضوء، عن طريق جذر حر.',
        blocks: [
          { k: 'steps', i: [['حرارة أو ضوء', ''], ['بيطلع جذر حر', 'free radical'], ['الهالوجين بيحل مكان H', 'substitution']] },
          { k: 'key', b: 'نوع التفاعل: **free radical substitution**.' }
        ] }
    ]
  },
  {
    id: 'cyclo', t: 'الألكانات الحلقية', en: 'Cycloalkanes', sl: [34, 50], mols: ['cyclopropane', 'cyclobutane', 'cyclopentane', 'cyclohexane', 'cholesterol'],
    go: [{ s: 'org3', ch: 'rings', l: 'تسمية الحلقات' }, { s: 'med', ch: 'pen', l: 'شدّ حلقة β-لاكتام بالبنسلينات' }, { s: 'med', ch: 'ceph', l: 'حلقة السيفالوسبورين السداسية' }],
    secs: [
      { h: 'التعريف والتسمية', en: 'Definition & naming', sl: [34, 37], idea: 'ألكان على شكل حلقة: نفس التسمية، وقبلها cyclo.',
        blocks: [
          { k: 'terms', i: [['CnH2n', 'الصيغة'], ['cyclo-', 'بتنحط قبل الاسم']] },
          { k: 'pts', i: [
            'الحلقة ممكن تكون السلسلة الأم أو فرع، حسب عدد الكربونات.',
            'فرع واحد ما بيحتاج رقم: ethylcyclohexane.',
            'أكتر من فرع: اللي حرفه أول بياخد 1، مثل 1-ethyl-2-methylcyclobutane.'] }
        ] },
      { h: 'التحضير', en: 'Preparation', sl: [38, 41], idea: 'Diels-Alder بيعطي حلقة سداسية؛ والطرق التانية غالباً بتعطي cyclopropane.',
        blocks: [
          { k: 'terms', i: [
            ['Diels-Alder', 'diene + alkene بالحرارة: حلقة **سداسية**'],
            ['Freund cyclization', '1,3-dihalopropane + 2Na أو Zn: cyclopropane'],
            ['Carbene addition', 'للألكين، بـ CH₂N₂ أو CH₂I₂/Zn أو CHCl₃: cyclopropane'],
            ['Reduction', 'اختزال الألكين الحلقي بـ H₂/Ni']] }
        ] },
      { h: 'شدّ الزوايا وثبات الدواء', en: 'Angle strain & drug stability', sl: [42, 43], scene: 'ringstrain', idea: 'كل ما بعدت زاوية الحلقة عن 109.5° زاد الشدّ وقلّ الثبات.',
        blocks: [
          { k: 'vs', th: ['الحلقة', 'الزاوية', 'الشدّ'], rows: [['cyclopropane', '60°', 'الأكبر'], ['cyclobutane', '90°', 'عالي'], ['cyclopentane', '108°', 'قليل'], ['cyclohexane', 'chair', 'تقريباً ولا شي']] },
          { k: 'key', b: 'بالـ amoxicillin: حلقة β-lactam الرباعية الملتصقة بالخماسية **مشدودة كتير**، فهي أقل ثباتاً من الملتصقة بسداسية.' },
          { k: 'terms', i: [['Angle strain', 'زيادة الطاقة لما الزوايا تبعد عن زاوية sp3: 109.5°']] }
        ] }
    ]
  },
  {
    id: 'alkenes', t: 'الألكينات', en: 'Alkenes', sl: [51, 86], mols: ['ethylene', 'propene', '1-butene', 'isobutylene', 'cis-2-butene', 'trans-2-butene', 'cyclopentene', 'cyclohexene', 'aspirin', 'thc', 'cocaine', 'mdma'],
    go: [{ s: 'org3', ch: 'unsat', l: 'تسمية الألكينات وE/Z' }, { s: 'med', ch: 'bli', l: 'رابطة Z بـ clavulanic acid' }],
    secs: [
      { h: 'الخصائص ودرجة عدم التشبّع', en: 'Properties & degree of unsaturation', sl: [53, 56], idea: 'كل رابطة مزدوجة أو حلقة بتنحسب 1 بدرجة عدم التشبّع، والثلاثية 2.',
        blocks: [
          { k: 'terms', i: [
            ['CnH2n', 'الصيغة؛ غير قطبية، واسمها كمان olefins'],
            ['DoU = (2C + 2 + N − H − X) ÷ 2', 'درجة عدم التشبّع، واسمها كمان IHD'],
            ['= 1', 'كل رابطة مزدوجة أو حلقة'],
            ['= 2', 'كل رابطة ثلاثية']] },
          { k: 'chips', t: 'أمثلة من الشرائح', i: ['aspirin = 6', 'THC = 7', 'cocaine = 8', 'MDMA = 5'] },
          { k: 'pts', i: ['في ألكينات طرفية وداخلية وحلقية.'] }
        ] },
      { h: 'التسمية', en: 'Naming', sl: [57, 58], idea: 'السلسلة لازم تحتوي الرابطة المزدوجة، والرابطة بتاخد أصغر رقم.',
        blocks: [
          { k: 'pts', i: ['أطول سلسلة **فيها الرابطة المزدوجة**، ورقّم بحيث الرابطة تاخد أصغر رقم.'] },
          { k: 'terms', i: [['alkadiene', 'رابطتين مزدوجتين، مثلاً 2-methyl-1,3-butadiene'], ['alkatriene', 'تلات روابط مزدوجة']] }
        ] },
      { h: 'الأيزومرات الهندسية', en: 'Cis/trans and E/Z', sl: [59, 70], idea: 'الرابطة π ما بتلف، فترتيب المجموعات حواليها بيعمل أيزومرين.',
        blocks: [
          { k: 'steps', i: [
            ['الرابطة π بتمنع الدوران', 'geometric isomerism'],
            ['لكل كربون لحاله: مين الأولوية الأعلى؟', 'Cahn-Ingold-Prelog'],
            ['العدد الذري الأعلى = أولوية أعلى', 'Br > Cl > O > N > C > H'],
            ['العاليتين بنفس الجهة = Z، وبجهتين = E', '']] },
          { k: 'key', b: 'نستعمل **cis/trans** لما في مجموعتين متشابهتين، و**E/Z** لما المجموعات أكتر من نوعين.' }
        ] },
      { h: 'التحضير', en: 'Preparation', sl: [72, 73], idea: 'بننزع جزيء صغير من كربونين متجاورين، فبتطلع الرابطة المزدوجة.',
        blocks: [
          { k: 'terms', i: [
            ['Dehydrohalogenation', 'نزع HX من هاليد الألكيل بـ KOH والحرارة: bromocyclohexane بيعطي cyclohexene'],
            ['Dehydration', 'نزع H₂O من الكحول بحمض قوي: H₂SO₄ على 50 °C']] }
        ] },
      { h: 'إضافة HX وقاعدة ماركوفنيكوف', scene: 'markov', en: 'HX addition & Markovnikov', sl: [74, 77], idea: 'الـ H بيروح للكربون الغني بالهيدروجين، لأنه هيك بيطلع أثبت carbocation.',
        blocks: [
          { k: 'steps', i: [['الـ H⁺ بيهاجم الرابطة π', 'electrophilic addition'], ['بيطلع carbocation', ''], ['الـ X⁻ بيرتبط فيه', '']] },
          { k: 'key', b: 'قاعدة **Markovnikov**: الـ H للكربون اللي عليه H أكتر، والـ X للكربون اللي عليه ألكيل أكتر.' },
          { k: 'terms', i: [['Regiospecific', 'HCl + 2-methylpropene بيعطي 2-chloro-2-methylpropane بنسبة 100%']] }
        ] },
      { h: 'إضافة الهالوجين', en: 'Halogen, halohydrin & carbene addition', sl: [78, 82], idea: 'الهالوجين بيضيف من جهتين متعاكستين، بسبب أيون حلقي بالنص.',
        blocks: [
          { k: 'steps', i: [
            ['Br₂ أو Cl₂ بيقرّب من الرابطة', ''],
            ['بيطلع أيون حلقي', 'bromonium ion'],
            ['الهالوجين التاني بيهاجم من الجهة التانية', 'anti addition'],
            ['الناتج 1,2-dihalide بشكل trans', '']] },
          { k: 'key', b: 'من الـ cyclopentene بيطلع **trans**-1,2-dibromocyclopentane بس.' },
          { k: 'terms', i: [
            ['F₂ · I₂', 'الـ F₂ نشيط كتير، والـ I₂ ما بيضيف'],
            ['Halohydrin', 'X₂ بوجود ماء: 1,2-halo alcohol'],
            ['Carbene', '6 إلكترونات ومتعادل؛ بيضيف على الرابطة وبيعطي cyclopropane']] }
        ] },
      { h: 'أكسدة الألكينات', en: 'Oxidation', sl: [83, 86], idea: 'حسب المؤكسد: يا بنضيف OH على الطرفين، يا بنكسر الرابطة.',
        blocks: [
          { k: 'vs', th: ['الكاشف', 'شو بيعمل', 'الناتج'], rows: [
            ['OsO₄', 'بيضيف OH على الطرفين، syn', '1,2-diol: glycol'],
            ['O₃، ثم Zn/H₃O⁺', 'الأوزون بيكسر الرابطة وبيكشف مكانها', 'كيتونات أو ألدهيدات'],
            ['KMnO₄', 'بيكسر الرابطة', 'أحماض كربوكسيلية، وCO₂ من الكربون الطرفي']] }
        ] }
    ]
  },
  {
    id: 'alkynes', t: 'الألكاينات', en: 'Alkynes', sl: [87, 113], mols: ['acetylene', 'propyne', 'propene', 'trans-2-butene', 'acetone'],
    go: [{ s: 'org3', ch: 'unsat', l: 'تسمية الألكاينات والـ enynes' }],
    secs: [
      { h: 'الخصائص والتسمية', en: 'Properties & naming', sl: [88, 93], idea: 'رابطة ثلاثية بتاخد أصغر رقم — إلا إذا تعادلت مع مزدوجة.',
        blocks: [
          { k: 'terms', i: [['CnH2n−2', 'الصيغة؛ غير قطبية'], ['Terminal', 'طرفي، فيه C≡C–H'], ['Internal', 'داخلي'], ['diyne', 'رابطتين ثلاثيتين'], ['enyne', 'مزدوجة وثلاثية']] },
          { k: 'key', b: 'المزدوجة والثلاثية بنفس البعد؟ **المزدوجة بتاخد الرقم الأصغر**: 1-penten-4-yne.' },
          { k: 'pts', i: ['رقّم بحيث الروابط المتعددة تاخد أصغر أرقام: مثال الشرائح 5-bromo-3-penten-1-yne، لأن 1,3 أصغر من 2,4.'] }
        ] },
      { h: 'التحضير والإضافة', en: 'Preparation & addition', sl: [94, 96], idea: 'بننزع HX مرتين لنعمل ألكاين، وبنضيف عليه زي الألكين.',
        blocks: [
          { k: 'steps', i: [['1,2-dihalide + KOH أو NaOH', ''], ['نزع HX مرتين', ''], ['ألكاين', '']] },
          { k: 'pts', i: ['إضافة HX وX₂ زي الألكينات: أول إضافة trans، ومع زيادة الكاشف بيطلع tetrahalide.'] }
        ] },
      { h: 'الإماهة والتوتومرية', en: 'Hydration & tautomerism', sl: [97, 101], scene: 'ketoenol', idea: 'الماء بيضيف وبيعطي enol، والـ enol بيصير keto لأنه أثبت.',
        blocks: [
          { k: 'vs', th: ['', 'Hg²⁺', 'Hydroboration-oxidation'], rows: [
            ['الكاشف', 'HgSO₄/H₂SO₄', 'BH₃، ثم H₂O₂/NaOH'],
            ['الاتجاه', 'ماركوفنيكوف', 'ضد ماركوفنيكوف'],
            ['الطرفي بيعطي', 'methyl ketone', 'ألدهيد']] },
          { k: 'key', b: 'بالطرفي: **Hg²⁺ = methyl ketone**، و**BH₃ = ألدهيد**.' },
          { k: 'steps', t: 'ليش كيتون مش كحول؟', i: [['الماء بيضيف', 'hydration'], ['بيطلع enol', ''], ['بيتحوّل لـ keto الأثبت', 'keto-enol tautomerism']] },
          { k: 'pts', i: ['الألكاين الداخلي غير المتماثل بيعطي خليط كيتونين.'] }
        ] },
      { h: 'الاختزال والأكسدة', en: 'Reduction & oxidation', sl: [102, 105], idea: 'الكاشف بيقرّر شو بيطلع: ألكان، أو cis، أو trans.',
        blocks: [
          { k: 'vs', th: ['الكاشف', 'الناتج'], rows: [
            ['H₂ مع Pd/C', 'ألكان'],
            ['H₂ مع Lindlar', 'cis-alkene، إضافة syn'],
            ['Li أو Na بـ NH₃', 'trans-alkene'],
            ['O₃ أو KMnO₄، داخلي', 'حمضين كربوكسيليين'],
            ['O₃ أو KMnO₄، طرفي', 'حمض + CO₂']] }
        ] },
      { h: 'حموضة الألكاين الطرفي', en: 'Acidity of terminal alkynes', sl: [106, 108], idea: 'الـ H الطرفي حامضي، وبعد ما ينشال بيصير الكربون nucleophile بيطوّل السلسلة.',
        blocks: [
          { k: 'steps', i: [
            ['قاعدة قوية بتشيل الـ H الطرفي', 'NaNH₂'],
            ['بيطلع acetylide anion', ''],
            ['بيهاجم R–X وبيطوّل السلسلة', 'SN2'],
            ['Na/NH₃ بعدها بيعطي trans-alkene', '']] },
          { k: 'key', b: 'الـ propyne أحمض من الـ propene: كربون الـ sp فيه صفة s أكتر، 50%، فالشحنة السالبة أقرب للنواة وأثبت.' },
          { k: 'pts', i: ['مثال الشرائح: ألكاين طرفي + bromoethane بـ NaNH₂/NH₃.'] }
        ] }
    ]
  },
  {
    id: 'alcohols', t: 'الكحولات والفينولات', en: 'Alcohols & phenols', sl: [114, 159], mols: ['methanol', 'ethanol', 'isopropanol', 'tert-butanol', 'cyclohexanol', '1-methylcyclohexanol', 'phenol', '4-nitrophenol', 'p-cresol', 'glucose', 'cholesterol', 'acetone', 'acetic-acid'],
    go: [{ s: 'org3', ch: 'oh', l: 'تسمية الكحولات والفينولات' }, { s: 'med', ch: 'prot', l: 'الـ OH بالماكروليدات وchloramphenicol' }, { s: 'med2', ch: 'adren', l: 'الكاتيكولامينات: أكسدة الفينول والـ COMT' }, { s: 'med2', ch: 'nsaid', l: 'حموضة الفينول والساليسيلات' }],
    secs: [
      { h: 'التعريف والتصنيف', en: 'Definition & classification', sl: [116, 122], idea: 'الـ OH على كربون sp3 = كحول، وعلى حلقة عطرية = فينول.',
        blocks: [
          { k: 'vs', th: ['', 'Alcohol', 'Phenol'], rows: [['الـ OH على', 'كربون sp3', 'حلقة عطرية sp2']] },
          { k: 'terms', t: 'حسب عدد R على كربون الـ OH', i: [['primary · 1°', 'واحد'], ['secondary · 2°', 'اثنين'], ['tertiary · 3°', 'تلاتة']] },
          { k: 'pts', i: [
            'الـ OH موجود بجزيئات حيوية كتير: سكريات، دهون، بروتينات؛ وبيدخل بالأكسدة والاختزال ونزع الماء.',
            'الرابطة الهيدروجينية بترفع الغليان مقارنة بالألكانات.',
            'كتر الـ OH بيزيد الذوبان بالماء: الـ glucose بـ 5 OH بيذوب أكتر من الـ hexanol.'] }
        ] },
      { h: 'التسمية', en: 'Naming', sl: [124, 128], idea: 'السلسلة لازم تحتوي الـ OH، وآخر الاسم ol.',
        blocks: [
          { k: 'pts', i: ['أطول سلسلة **فيها الـ OH**، ورقّم بحيث ياخد أصغر رقم، وبدّل الـ e بـ **ol**.'] },
          { k: 'terms', i: [['diol · triol', 'أكتر من OH'], ['enol', 'مع مزدوجة: 2-buten-1-ol'], ['ynol', 'مع ثلاثية'], ['enynol', 'مع الاثنين']] }
        ] },
      { h: 'الحموضة والقاعدية', en: 'Acidity & basicity', sl: [130, 139], idea: 'الكحول حمض ضعيف جداً؛ الفينول أقوى بكتير لأن شحنته بتتوزّع بالرنين.',
        blocks: [
          { k: 'vs', th: ['', 'Alcohol', 'Phenol'], rows: [['pKa', '~16', '~10'], ['مع NaOH', 'ما بيتفاعل', 'بيتفاعل'], ['السبب', '—', 'رنين الـ phenoxide']] },
          { k: 'key', b: 'المجموعة **الساحبة** بتثبّت القاعدة المرافقة فبتزيد الحموضة: الـ p-nitrophenol أحمض من الـ p-methylphenol.' },
          { k: 'terms', i: [
            ['ROH₂⁺', 'oxonium ion، مع حمض قوي'],
            ['RO⁻', 'alkoxide، أو phenoxide، مع الماء'],
            ['(CF₃)₃COH', 'pKa 5.4'],
            ['(CH₃)₃COH', 'pKa 18'],
            ['NaH · NaNH₂ · Grignard', 'قواعد قوية لتحضير الـ alkoxide']] },
          { k: 'pts', i: ['الكحولات أحماض وقواعد **ضعيفة**.', 'على الفينول: الـ NO₂ الساحبة بتزيد الحموضة، والـ CH₃ المانحة بتقلّلها.'] }
        ] },
      { h: 'تحضير الكحولات', en: 'Preparation of alcohols', sl: [140, 148], idea: 'من الألكين بالإضافة، أو من الكربونيل بالاختزال أو بالـ Grignard.',
        blocks: [
          { k: 'vs', th: ['من', 'الكاشف', 'الناتج'], rows: [
            ['ألدهيد', 'NaBH₄ أو LiAlH₄', 'كحول 1°'],
            ['كيتون', 'NaBH₄ أو LiAlH₄', 'كحول 2°'],
            ['حمض كربوكسيلي أو استر', 'LiAlH₄ بس', 'كحول 1°'],
            ['مركّب كربونيل', 'Grignard: RMgX', 'كحول']] },
          { k: 'key', b: 'الـ NaBH₄ **ما بيكفي** للأحماض والاسترات — بدها LiAlH₄.' },
          { k: 'terms', t: 'من الألكينات', i: [['Hydroboration/oxidation', 'syn، ضد ماركوفنيكوف'], ['Oxymercuration/reduction', 'ماركوفنيكوف']] },
          { k: 'pts', i: ['الـ NaBH₄ مش حسّاس للرطوبة وانتقائي؛ الـ LiAlH₄ أقوى وبيتفاعل بعنف مع الماء.'] }
        ] },
      { h: 'تفاعلات الكحولات', en: 'Reactions of alcohols', sl: [149, 159], scene: 'alcoholox', idea: 'نزع الماء أسهل شي للثالثي، والأكسدة مستحيلة عليه.',
        blocks: [
          { k: 'vs', t: 'الأكسدة', th: ['الكحول', 'الناتج'], rows: [
            ['1° مع PCC', 'ألدهيد'],
            ['1° مع مؤكسد تاني', 'حمض كربوكسيلي'],
            ['2°', 'كيتون: Na₂Cr₂O₇ بالـ acetic acid، أو PCC للحسّاسة'],
            ['3°', 'ما بيتأكسد — ما عليه C–H']] },
          { k: 'key', b: 'نزع الماء بالحمض: **3° سهل، 2° بظروف قوية، 1° صعب جداً** — حسب ثبات الـ carbocation.' },
          { k: 'terms', i: [
            ['75% H₂SO₄, 100 °C', 'ظروف نزع الماء من الثانوي'],
            ['POCl₃ / pyridine', 'بينزع الماء من 2° و3° بحرارة منخفضة'],
            ['PBr₃ · SOCl₂', 'الكحول بيصير alkyl halide'],
            ['CrO₃ · PCC · MnO₂', 'مؤكسدات خفيفة'],
            ['KMnO₄ · Na₂Cr₂O₇', 'مؤكسدات قوية']] }
        ] }
    ]
  },
  {
    id: 'halides', t: 'هاليدات الألكيل', en: 'Alkyl halides', sl: [160, 188], mols: ['chloroform', 'ccl4', 'bromocyclohexane', 'cyclohexene', 'isobutylene'],
    go: [{ s: 'org3', ch: 'alkanes', l: 'تسمية الهاليدات' }, { s: 'med', ch: 'ceph', l: 'المجموعة المغادرة على C-3 بالسيفالوسبورينات' }, { s: 'med2', ch: 'chol', l: 'الرَبْعنة: ipratropium وmethylnaltrexone' }],
    secs: [
      { h: 'التعريف والتسمية والتركيب', en: 'Definition, naming & structure', sl: [161, 165], idea: 'رابطة C–X، وكل ما نزلنا بالجدول الدوري بتصير أطول وأضعف.',
        blocks: [
          { k: 'pts', i: [
            'فيها رابطة C–X على الأقل: F، Cl، Br، I.',
            'ممكن تكون مسرطنة بسبب الجذور الحرة، وبتنستعمل مذيبات ومبرّدات وأدوية.',
            'التسمية زي الألكانات: الهالوجين فرع، ونرقّم من الطرف الأقرب لأي فرع.',
            'الكربون عليه شحنة جزئية موجبة.'] },
          { k: 'key', b: 'كل ما نزلنا بالجدول الدوري الرابطة C–X **أطول وأضعف**.' },
          { k: 'chips', t: 'أسماء شائعة', i: ['chloroform', 'carbon tetrachloride', 'methylene chloride', 'methyl iodide: alkylating agent'] }
        ] },
      { h: 'التحضير', en: 'Preparation', sl: [166, 171], idea: 'من الألكين بالإضافة، من الكحول بالاستبدال، أو من الألكان بالضوء — بس هاي بتعطي خليط.',
        blocks: [
          { k: 'terms', i: [
            ['HX + alkene', 'ناتج ماركوفنيكوف'],
            ['X₂ + alkene', 'dihalide بإضافة anti'],
            ['X₂ + alkane, light', 'خليط، وبتفضّل الكربون الأكتر تفرّعاً — مش طريقة منيحة للتصنيع'],
            ['NBS, light', 'bromination للموضع allylic'],
            ['PBr₃ · SOCl₂', 'من الكحول']] }
        ] },
      { h: 'كاشف غرينيار', en: 'Grignard', sl: [172], idea: 'هاليد + مغنيسيوم = كربون nucleophile جاهز للتفاعل.',
        blocks: [
          { k: 'terms', i: [['R–X + Mg', 'بالإيثر أو THF: RMgX، مركّب organometallic']] },
          { k: 'pts', i: ['وتذكّر كمان Wurtz وCorey-House وFreund.'] }
        ] },
      { h: 'الاستبدال النيوكليوفيلي', scene: 'sn', en: 'SN2 & SN1', sl: [173, 180], idea: 'الـ nucleophile بيحل مكان الهالوجين: بخطوة وحدة للبسيط، وبخطوتين للثالثي.',
        blocks: [
          { k: 'vs', th: ['', 'SN2', 'SN1'], rows: [
            ['الهاليد', '1° و2°', '3°'],
            ['الخطوات', 'وحدة: الهجوم من الخلف', 'اثنتين: carbocation مسطّح sp2 أول'],
            ['الناتج', 'inversion', 'racemic'],
            ['السرعة', '[Nu] و[RX]: bimolecular', '[RX] بس: unimolecular']] },
          { k: 'key', b: 'بالـ SN1 الـ Nu بيهاجم الـ carbocation **المسطّح من الجهتين**، فبيطلع خليط راسيمي.' },
          { k: 'pts', i: ['الكربون electrophilic، فالـ nucleophile بيحل مكان الهالوجين.'] }
        ] },
      { h: 'الإزالة', scene: 'e1e2', en: 'Elimination: E2, E1 & Zaitsev', sl: [181, 188], idea: 'قاعدة قوية بتنزع HX وبتعمل ألكين — وهاد بينافس الاستبدال.',
        blocks: [
          { k: 'vs', th: ['', 'E2', 'E1'], rows: [
            ['الهاليد', '1° و2°', '3°'],
            ['السرعة', 'V = k[RX][Base]', 'V = k[RX]'],
            ['الخطوات', 'وحدة', 'carbocation أول، زي SN1، وبعدين H من الكربون الجار'],
            ['القاعدة', 'KOH بالكحول، أو KNH₂ بالـ NH₃', '—']] },
          { k: 'key', b: 'قاعدة **Zaitsev**: الألكين **الأكتر تفرّعاً** هو الناتج الأساسي.' }
        ] }
    ]
  },
  {
    id: 'ethers', t: 'الإيثرات والإيبوكسيدات والثيولات والسلفيدات', en: 'Ethers, epoxides, thiols & sulfides', sl: [189, 211], mols: ['diethyl-ether', 'thf', 'ethylene-oxide', '18-crown-6', 'ethanethiol', 'dimethyl-sulfide', 'dmso', 'ethylene', 'glucose'],
    go: [{ s: 'org3', ch: 'oh', l: 'تسمية الإيثرات والثيولات' }, { s: 'med', ch: 'bli', l: 'السلفون بـ sulbactam وtazobactam' }, { s: 'med', ch: 'sulfa', l: 'dapsone (سلفون)' }, { s: 'med2', ch: 'adren', l: 'حاصرات β: فتح الإيبوكسيد بأمين' }, { s: 'med2', ch: 'hist', l: 'الـ PPIs: أكسدة الكبريت وربط النصفين' }, { s: 'med2', ch: 'opioid', l: 'codeine: الفينول الممَثيَل' }],
    secs: [
      { h: 'الإيثرات', en: 'Ethers', sl: [189, 196], idea: 'بنعمله بطريقة Williamson، وما بينكسر إلا بـ HBr أو HI.',
        blocks: [
          { k: 'terms', t: 'التحضير', i: [
            ['Williamson', 'alkoxide RO⁻Na⁺ + هاليد بـ SN2؛ أحسن شي هاليد methyl أو primary'],
            ['Ag₂O', 'قاعدة خفيفة: glucose methylation'],
            ['Alkoxymercuration', 'Hg(OAc)₂ مع ROH، وبعدين NaBH₄'],
            ['ROH + alkene, H⁺', 'إضافة الكحول للألكين بالحمض']] },
          { k: 'key', b: 'تفاعل الإيثر **الوحيد**: الكسر بـ **HBr أو HI**، وبيعطي كحول وهاليد.' },
          { k: 'vs', t: 'مين بيصير هاليد؟', th: ['الإيثر', 'الهجوم'], rows: [['1° مع 2°', 'الهاليد بيهاجم الأقل ازدحاماً: SN2'], ['2° مع 3°', 'الجهة الثالثية بتصير الهاليد']] },
          { k: 'pts', i: ['R–O–R′، عطري أو أليفاتي.', 'التسمية: المجموعتين بالترتيب + ether، مثل diethyl ether وmethyl tert-butyl ether.'] }
        ] },
      { h: 'الإيبوكسيدات', en: 'Epoxides', sl: [197, 204], scene: 'epoxide', idea: 'إيثر حلقي ثلاثي مشدود، فبينفتح بسهولة — ومكان الفتح بيعتمد على الوسط.',
        blocks: [
          { k: 'vs', th: ['', 'بالحمض', 'بالقاعدة'], rows: [
            ['وين الهجوم', 'الأقل ازدحاماً؛ وإذا في 3° بيهاجم الثالثي، زي كسر الإيثر', 'الأقل ازدحاماً'],
            ['مثال', 'الـ H₃O⁺ بيعطي trans-diol', '—']] },
          { k: 'terms', t: 'التحضير', i: [
            ['Peroxyacid · m-CPBA', 'من الألكين؛ أو H₂O₂ أو O₂'],
            ['Ethylene + O₂/Ag₂O', 'ethylene oxide'],
            ['Halohydrin + base', 'Williamson داخل الجزيء: cyclohexene + Cl₂/H₂O ثم NaOH = 1,2-epoxycyclohexane']] },
          { k: 'terms', t: 'الإيثرات التاجية', i: [['Crown ethers · 18-crown-6', 'بيمسك أيون K⁺'], ['Phase transfer catalyst', 'علاقة host-guest']] }
        ] },
      { h: 'الثيولات والسلفيدات', en: 'Thiols & sulfides', sl: [205, 211], idea: 'نسخة الكبريت من الكحول والإيثر — وأكسدتها بتمشي خطوة خطوة.',
        blocks: [
          { k: 'terms', i: [
            ['Thiol · R–SH', 'بالـ SN2: hydrosulfide ⁻SH + هاليد؛ أو thiourea + هاليد ثم NaOH'],
            ['Sulfide · R–S–R′', 'thiolate + هاليد ألكيل بـ SN2'],
            ['Disulfide bridges · S–S', 'جسور بالبروتينات لما الثيول يتأكسد']] },
          { k: 'key', b: 'الـ H₂O₂ بيوقف عند الـ **sulfoxide**، والـ peroxyacid بيكمّل لـ **sulfone**.' },
          { k: 'steps', t: 'أكسدة السلفيد', i: [['سلفيد', 'R₂S'], ['مع H₂O₂: sulfoxide', 'R₂SO'], ['مع peroxyacid: sulfone', 'R₂SO₂']] }
        ] }
    ]
  },
  {
    id: 'stereo', t: 'الكيمياء الفراغية', en: 'Stereochemistry', sl: [212, 245], mols: ['s-carvone', 'r-carvone', 'epinephrine', 'thalidomide', 'ibuprofen', 's-ibuprofen', 'l-alanine', 'd-alanine', 'l-lactic-acid', 'd-lactic-acid', 'l-tartaric-acid', 'meso-tartaric-acid', 'glucose', 'tryptophan', 'cis-2-butene', 'trans-2-butene'],
    go: [{ s: 'org3', ch: 'stereo', l: 'R/S وE/Z بالاسم' }, { s: 'med', ch: 'pen', l: 'فراغية البنسلين 2S:5R:6R' }, { s: 'med', ch: 'synth', l: 'ofloxacin وlevofloxacin (racemate)' }, { s: 'med', ch: 'tb', l: 'ethambutol: dextro مقابل meso' }, { s: 'med2', ch: 'adren', l: 'حاصرات β: (S) هو الفعّال' }, { s: 'med2', ch: 'opioid', l: 'المورفين: 5 مراكز كايرالية' }, { s: 'med2', ch: 'nsaid', l: 'الـ profens: المتصاوغ S' }],
    secs: [
      { h: 'مقدمة وأهميتها بالأدوية', en: 'Introduction & drugs', sl: [213, 221], idea: 'نفس الصيغة ونفس الارتباط، بس اتجاه مختلف بالفراغ — والإنزيم بيفرّق.',
        blocks: [
          { k: 'vs', th: ['الدوا', 'القصة'], rows: [
            ['Carvone', 'واحد ريحته كراوية، والتاني نعنع'],
            ['Epinephrine', 'الطبيعي هو R'],
            ['Thalidomide', 'R مهدّئ، وS بيعمل تشوّهات: teratogen'],
            ['Ibuprofen', 'S بيثبّط COX، وR أضعف بكتير، وبعضه بيصير S بالجسم']] },
          { k: 'key', b: 'بالـ thalidomide إعطاء واحد بس **ما بيحلّ المشكلة**، لأنهم بيتحوّلوا لبعض بالجسم.' },
          { k: 'terms', i: [
            ['Constitutional isomers', 'نفس الصيغة، وترتيب ارتباط مختلف'],
            ['Stereoisomers', 'نفس الارتباط، واتجاه مختلف بالفراغ'],
            ['Three-point binding', 'الإنزيم بيميّز الـ enantiomers: واحد بيركب بالموقع والتاني لأ']] }
        ] },
      { h: 'أنواع الأيزومرات الفراغية والكايرالية', en: 'Stereoisomers & chirality', sl: [222, 225], idea: 'الجزيء الكايرالي ما بينطبق على صورته، زي إيديك.',
        blocks: [
          { k: 'terms', i: [
            ['Enantiomers', 'صور مرآة ما بتنطبق'],
            ['Diastereomers', 'مش صور مرآة، والـ cis-trans منها'],
            ['Chirality', 'الجزيء ما بينطبق على صورته'],
            ['Chiral carbon', 'كربون عليه 4 مجموعات مختلفة: asymmetric']] }
        ] },
      { h: 'النشاط الضوئي', en: 'Optical activity', sl: [226], idea: 'الجزيء الكايرالي بيلفّ الضوء المستقطب — والاتجاه ما إله علاقة بـ R وS.',
        blocks: [
          { k: 'terms', i: [
            ['Dextrorotatory (+)', 'بيلفّ لليمين'],
            ['Levorotatory (−)', 'بيلفّ لليسار'],
            ['Specific rotation', 'بأنبوب طوله 1 dm وتركيز g/mL، أو g/100 mL للمحلول'],
            ['(S)-(+)-lactic acid', '+2.6°'],
            ['(R)-(−)-lactic acid', '−2.6°']] },
          { k: 'key', b: 'الـ R وS **ما إلهن علاقة** باتجاه الدوران، + أو −.' }
        ] },
      { h: 'تحديد R وS', scene: 'rs', en: 'Assigning R and S', sl: [228, 236], idea: 'رتّب الأولويات، حطّ الرابعة لورا، ولفّ.',
        blocks: [
          { k: 'steps', i: [
            ['رتّب حسب العدد الذري', 'CIP: I > Br > Cl > S > O > N > C > H'],
            ['حطّ الأولوية 4، غالباً H، لورا', 'dash'],
            ['امشي من 1 لـ 2 لـ 3', ''],
            ['مع عقارب الساعة = R، وعكسها = S', '']] },
          { k: 'key', b: 'إذا الرابعة **لقدّام** على wedge، **اعكس الجواب**. وبإسقاط Fischer: على خط **أفقي** اعكس، وعلى **عمودي** خلّيه.' },
          { k: 'terms', t: 'أمثلة', i: [['(S)-alanine', 'الطبيعي'], ['D-glucose', 'كربوناته: 2R, 3S, 4R, 5R']] }
        ] },
      { h: 'الميزو والعدد الأقصى', en: 'Meso, diastereomers & maximum number', sl: [232, 241], idea: 'المراكز الكايرالية ممكن تلغي بعض، والعدد الأقصى للأيزومرات 2ⁿ.',
        blocks: [
          { k: 'terms', i: [
            ['Meso', 'فيه مراكز chiral، بس الجزيء achiral بسبب مستوى تماثل، فما بيلفّ الضوء'],
            ['Diastereomers', 'بيختلفوا ببعض المراكز مش كلها: D-glucose وD-altrose'],
            ['2ⁿ', 'العدد الأقصى، وn عدد المراكز: 3 مراكز = 8']] },
          { k: 'pts', i: ['مستوى التماثل ممكن يمرّ بذرّات أو بالفراغ.'] }
        ] },
      { h: 'الإبيمرات والتحوّلات', en: 'Epimers, anomers & conversions', sl: [242, 245], idea: 'كل نوع تحوّل إله اسم، حسب شو اللي تغيّر.',
        blocks: [
          { k: 'terms', i: [
            ['Epimers', 'diastereomers بيختلفوا بمركز **واحد** بس'],
            ['Anomers', 'epimers بالسكريات الحلقية، عند الكربون الـ anomeric'],
            ['Racemic mixture', '50% R + 50% S، ودورانه الكلي صفر']] },
          { k: 'vs', t: 'التحوّلات', th: ['الاسم', 'شو بيصير'], rows: [
            ['Enantiomerization', 'R بيصير S أو العكس'],
            ['Racemization', 'بيطلع racemic mixture'],
            ['Epimerization', 'مركز واحد بيتغيّر'],
            ['Anomerization', 'الكربون الـ anomeric بيتغيّر'],
            ['Isomerization', 'أيزومر تاني بنفس الصيغة']] }
        ] }
    ]
  }
];
