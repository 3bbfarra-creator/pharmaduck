/* PharmaDuck — الكيمياء العضوية الصيدلانية (2): ملخص الشرائح (2026-12-01؛ بالشكل الموحّد 2026-12-04)
   One entry per chapter of the course slides (Pharmaceutical Organic Chemistry 2, 324 slides). Everything is taken from the
   slides, including the ones that are only pictures (mechanisms, reaction schemes); sl = slide range (page of the PDF).
   mols = molecules of the 3D section (ids from apps/web/molecules/organic2/meta.json).
   go = links to the medicinal chemistry notes: { s: 'med', ch: chapter id in medchem-notes.js, l: button text }
   (medchem-notes.js links back with s: 'org2'). Chapter ids are also used by organic2-past.js (field ch).
   Sections use the shared format of notes-blocks.js (window.pdNotes): { h, en, sl, idea, blocks }. **text** = bold. */
window.PD_ORG2_NOTES = [
  {
    id: 'acids', t: 'الأحماض الكربوكسيلية', en: 'Carboxylic acids', sl: [1, 34], mols: ['acetic-acid', 'formic-acid', 'benzoic-acid', 'salicylic-acid', 'cinnamic-acid', 'oxalic-acid', 'adipic-acid', 'phthalic-acid', 'stearic-acid', 'oleic-acid', 'p-nitrobenzoic-acid', 'benzonitrile', 'acetyl-chloride', 'ethyl-acetate'],
    go: [{ s: 'org3', ch: 'acid', l: 'تسمية الأحماض' }, { s: 'med', ch: 'pen', l: 'الكربوكسيل الحر وأملاحه بالبنسلين' }, { s: 'med', ch: 'nsaid', l: 'حموضة الـ NSAIDs' }],
    secs: [
      { h: 'التعريف والتسمية', en: 'Definition & naming', sl: [2, 6], idea: 'كربونيل وOH على نفس الكربون، وكربون الـ COOH دايماً رقم 1.',
        blocks: [
          { k: 'terms', i: [
            ['COOH', 'كربونيل C=O وOH على نفس الكربون؛ أليفاتي ألكيل أو عطري أريل'],
            ['Fatty acids', 'سلاسل أليفاتية طويلة'],
            ['-oic acid', 'IUPAC: شيل الـ e من اسم الألكان: 2-chlorobutanoic acid'],
            ['α, β, γ', 'الأسماء الشائعة بتحدّد مكان البديل: α-chlorobutyric acid'],
            ['Cycloalkanecarboxylic acid', 'الحلقي'],
            ['Benzoic acid', 'العطري؛ salicylic acid = o-hydroxybenzoic acid'],
            ['Phthalic acid', 'COOH اثنين على الـ benzene']] },
          { k: 'key', b: 'كربون الـ COOH **دايماً رقم 1**: الـ cinnamic acid = trans-3-phenyl-2-propenoic acid.' },
          { k: 'pts', i: ['الثنائية بأسمائها الشائعة غالباً، ورقّم من الطرف الأقرب للبديل: 3-bromohexanedioic = β-bromoadipic acid.'] }
        ] },
      { h: 'التركيب والخصائص الفيزيائية', en: 'Structure & physical properties', sl: [7, 10], idea: 'الحمض بيعمل dimer بروابط هيدروجينية، فبيغلي أعلى من الكحول.',
        blocks: [
          { k: 'terms', i: [['sp2 · ~120°', 'تهجين كربون الـ COOH وزواياه'], ['Dimer', 'زوج بروابط هيدروجينية؛ الـ acetic acid بيغلي على 118 °C']] },
          { k: 'key', b: 'الغليان **أعلى من الكحولات** المشابهة، بسبب الـ dimer.' },
          { k: 'vs', t: 'الروابط المزدوجة، خصوصاً cis، بتنزّل الانصهار', th: ['الحمض', 'الانصهار'], rows: [['stearic', '72 °C'], ['oleic', '16 °C'], ['linoleic', '−5 °C']] },
          { k: 'pts', i: [
            'أكتر من 8 كربونات: صلبة.',
            'الذوبان بالماء بيقلّ مع طول السلسلة، ولحد 4 كربونات بتختلط بالماء.',
            'بتذوب بالكحول، وحتى بالـ chloroform لأنها بتذوب كـ dimer.'] }
        ] },
      { h: 'الحموضة وتأثير البدائل', en: 'Acidity & substituent effects', sl: [11, 13], idea: 'الكربوكسيلات مستقرّ بالرنين، فالحمض أقوى من الكحول بكتير.',
        blocks: [
          { k: 'vs', th: ['', 'Carboxylic acid', 'Alcohol'], rows: [['pKa', '~5', '~16'], ['السبب', 'الـ carboxylate مستقرّ بالرنين، والشحنة ½− على كل أكسجين', '—']] },
          { k: 'key', b: 'المجموعة **الساحبة بتزيد الحموضة، والمانحة بتقلّلها**.' },
          { k: 'terms', t: 'pKa للأحماض البنزويكية', i: [['p-methoxy', '4.46'], ['benzoic', '4.19'], ['m-nitro', '3.47'], ['p-nitro', '3.41'], ['o-nitro', '2.16 — الأقوى']] }
        ] },
      { h: 'الأملاح', en: 'Salts', sl: [14, 17], idea: 'القاعدة بتشيل البروتون فبيطلع ملح، والحمض القوي بيرجّعه.',
        blocks: [
          { k: 'steps', i: [['حمض + NaOH', ''], ['ملح carboxylate', '-ate'], ['الـ HCl بيرجّع الحمض', '']] },
          { k: 'key', b: 'الحمض + **NaHCO₃** بيعطي ملح وبيطلّع **CO₂**.' },
          { k: 'pts', i: [
            'التسمية: اسم الكاتيون + الأنيون، بتبديل -ic acid بـ **-ate**: potassium 3-chloropentanoate.',
            'الأملاح صلبة بلا ريحة، وأملاح **Na⁺ وK⁺ وLi⁺ وNH₄⁺ بتذوب بالماء**.',
            'الصابون = ملح صوديوم لحمض دهني طويل.'] },
          { k: 'terms', t: 'أحماض مهمّة', i: [['Acetic', 'الخل'], ['Benzoic', 'أدوية ومواد حافظة'], ['Adipic', 'nylon 66'], ['Phthalic', 'polyesters']] }
        ] },
      { h: 'التحضير', en: 'Preparation', sl: [18, 21], idea: 'بالأكسدة، أو بالـ Grignard مع CO₂، أو من النتريل — والأخيرتين بيزيدوا كربون.',
        blocks: [
          { k: 'terms', i: [
            ['Oxidation', 'الكحول الأولي والألدهيد بالـ chromic acid: Jones؛ والألدهيد كمان بـ Tollens: Ag⁺'],
            ['Hot KMnO₄', 'بيكسر الألكين والألكاين لأحماض، وبيأكسد السلسلة الجانبية للـ benzene لـ benzoic acid'],
            ['Grignard + CO₂', 'ملح carboxylate، والحمض بعدها بيعطي COOH'],
            ['Nitrile hydrolysis', 'R–Br + NaCN = R–CN، والـ H₃O⁺ بيحوّله لـ R–COOH؛ بحمض أو قاعدة']] },
          { k: 'key', b: 'الـ Grignard مع CO₂ والـ nitrile **بيزيدوا كربون** للسلسلة.' }
        ] },
      { h: 'المشتقات والإسترة', en: 'Derivatives & esterification', sl: [22, 31], scene: 'fischer', idea: 'المجموعة على كربون الأسيل بتحدّد المشتق، وكلهم بيتحوّلوا لبعض بنفس الآلية.',
        blocks: [
          { k: 'terms', i: [['OH', 'حمض'], ['Cl', 'acid chloride'], ['OR′', 'ester'], ['NH₂', 'amide'], ['Nucleophilic acyl substitution', 'الآلية اللي بتحوّلهم لبعض']] },
          { k: 'key', b: 'بالـ **Fischer esterification** كل الخطوات **عكسية** والتفاعل بيوصل لاتزان.' },
          { k: 'steps', t: 'Fischer esterification', i: [
            ['حمض + كحول، مع حمض محفّز', ''],
            ['protonation للكربونيل أول، لأن الكحول nucleophile ضعيف', 'protonation'],
            ['إستر + ماء', 'equilibrium']] },
          { k: 'vs', t: 'تفاعلات الـ acid chloride', th: ['الكاشف', 'الناتج'], rows: [
            ['H₂O', 'حمض'], ['R′OH', 'إستر'], ['R′NH₂', 'أميد'], ['R′COOH', 'أنهيدريد'],
            ['2 R′MgX', 'كحول ثالثي'], ['R′₂CuLi', 'كيتون'], ['LiAlH₄', 'كحول أولي'],
            ['Li(t-BuO)₃AlH', 'ألدهيد'], ['ArH/AlCl₃', 'acylbenzene']] },
          { k: 'pts', i: [
            'الـ **acid chloride** شكل منشّط من الحمض، لأن الـ Cl مجموعة مغادرة ممتازة.', 'بيتحضّر بـ **SOCl₂**، أو بـ (COCl)₂.',
            'الأميد من acid chloride لازمه **قاعدة**، NaOH أو pyridine، تشيل الـ HCl.',
            'الـ **diazomethane** CH₂N₂ بيعطي **methyl ester** بشكل كمّي، وبيطلع N₂.',
            'الحمض + الأمين مباشرة = ملح أول، والتسخين فوق 100 °C بيطيّر الماء وبيعطي أميد.'] }
        ] },
      { h: 'الاختزال والألكلة', en: 'Reduction & alkylation', sl: [32, 34], idea: 'الاختزال بيكمّل لكحول، وللوقوف عند الألدهيد بدنا acid chloride ومختزل أضعف.',
        blocks: [
          { k: 'vs', th: ['الكاشف', 'الناتج'], rows: [
            ['LiAlH₄، قوي', 'كحول أولي'],
            ['BH₃/THF', 'كحول أولي، وما بيختزل الكيتون'],
            ['acid chloride + LiAl[OC(CH₃)₃]₃H', 'ألدهيد'],
            ['2 مكافئ organolithium، ثم H₂O', 'كيتون']] },
          { k: 'key', b: 'صعب نوقف عند **الألدهيد** — فبنحوّل الحمض لـ acid chloride أول.' }
        ] }
    ]
  },
  {
    id: 'sn', t: 'الاستبدال النيوكليوفيلي والإزالة', en: 'Nucleophilic substitution & β-elimination', sl: [35, 95], mols: ['bromomethane', 't-butyl-bromide', '2-bromobutane', 'dmf', 'acetonitrile', 'acetone'],
    go: [{ s: 'med', ch: 'ceph', l: 'المجموعة المغادرة على C-3 بالسيفالوسبورينات' }],
    secs: [
      { h: 'التعريف', en: 'Definition', sl: [37, 38], idea: 'nucleophile بياخد مكان nucleophile تاني على كربون رباعي.',
        blocks: [
          { k: 'terms', i: [['Nucleophilic substitution', 'nucleophile بياخد مكان المجموعة المغادرة'], ['Nucleophile', 'بيعطي زوج إلكترونات وبيعمل رابطة جديدة: Lewis base']] },
          { k: 'vs', t: 'مع CH₃Br', th: ['الـ Nu', 'الناتج'], rows: [
            ['HO⁻', 'كحول'], ['RO⁻', 'إيثر'], ['HS⁻', 'ثيول'], ['acetylide', 'ألكاين'], ['CN⁻', 'nitrile'],
            ['I⁻', 'alkyl iodide'], ['NH₃', 'alkylammonium'], ['H₂O', 'كحول']] }
        ] },
      { h: 'الاستبدال SN2', scene: 'sn', en: 'SN2', sl: [39, 42], idea: 'خطوة وحدة: الرابطة بتنكسر وبتتكوّن بنفس الوقت.',
        blocks: [
          { k: 'terms', i: [['Rate = k[RX][Nu]', 'درجة تانية: أولى بكل واحد'], ['Bimolecular', 'الاثنين موجودين بحالة الانتقال']] },
          { k: 'pts', i: ['كسر الرابطة وتكوينها **بنفس الوقت**، و**خطوة وحدة**.'] }
        ] },
      { h: 'الاستبدال SN1', scene: 'sn:sn1', en: 'SN1', sl: [43, 47], idea: 'الرابطة بتنكسر أول، وبعدين الـ Nu بيهاجم الـ carbocation.',
        blocks: [
          { k: 'steps', i: [
            ['الرابطة C–Lv بتنكسر كلها، بالخطوة البطيئة', ''],
            ['بيطلع carbocation مسطّح', 'trigonal planar'],
            ['الـ Nu بيهاجم', '']] },
          { k: 'terms', i: [['Rate = k[RX]', 'درجة أولى: unimolecular'], ['(CH₃)₃CBr + CH₃OH', 'مثال الشرائح']] }
        ] },
      { h: 'المذيبات', en: 'Solvents', sl: [49, 52], idea: 'المذيب القطبي ثابت عزله فوق 15؛ والبروتيكي فيه H بيعمل رابطة هيدروجينية.',
        blocks: [
          { k: 'terms', i: [['Protic', 'بيعطي رابطة هيدروجينية، فيه OH'], ['Aprotic', 'ما فيه H على ذرة عالية الكهروسلبية'], ['Dielectric constant > 15', 'قطبي']] },
          { k: 'vs', t: 'ثوابت العزل', th: ['النوع', 'المذيبات'], rows: [
            ['Protic', 'water 79، formic acid 59، methanol 33، ethanol 24، acetic acid 6'],
            ['Polar aprotic', 'DMSO 48.9، acetonitrile 37.5، DMF 36.7، acetone 20.7'],
            ['Nonpolar', 'CH₂Cl₂ 9.1، ether 4.3، toluene 2.3، hexane 1.9']] }
        ] },
      { h: 'قوّة الـ nucleophile', en: 'Nucleophilicity', sl: [53, 59], idea: 'قوّة الـ Nu سرعة، مش اتزان — والمذيب بيقلب ترتيب الهالوجينات.',
        blocks: [
          { k: 'vs', th: ['المذيب', 'الترتيب', 'ليش'], rows: [
            ['Aprotic', 'F⁻ > Cl⁻ > Br⁻ > I⁻', 'الأنيونات حرّة، زي القاعدية'],
            ['Protic', 'I⁻ > Br⁻ > Cl⁻ > F⁻', 'الأنيونات محاطة بالمذيب']] },
          { k: 'key', b: 'الـ nucleophilicity خاصية **حركية**، سرعة؛ والقاعدية خاصية **اتزان**.' },
          { k: 'terms', t: 'القوّة', i: [['Strong', 'Br⁻, I⁻, RS⁻, HO⁻, RO⁻, CN⁻, N₃⁻'], ['Moderate', 'Cl⁻, F⁻, RCOO⁻, RSH, R₂S، الأمينات'], ['Weak', 'H₂O, ROH, RCOOH']] },
          { k: 'pts', i: [
            'نفس الذرة: **الأنيون أقوى من المتعادل**: H₂O < OH⁻، ROH < RO⁻، NH₃ < NH₂⁻، RSH < RS⁻.',
            'القاعدة الأقوى nucleophile أقوى: RCOO⁻ < HO⁻ < RO⁻.'] }
        ] },
      { h: 'الفراغية', en: 'Stereochemistry', sl: [60, 63], idea: 'SN2 بيقلب المركز؛ SN1 بيعطي خليط.',
        blocks: [
          { k: 'vs', th: ['', 'SN1', 'SN2'], rows: [['على مركز chiral', 'racemic، مع زيادة بسيطة بالـ inversion', 'inversion'], ['ليش', 'الـ ion pair بيسدّ جهة', 'الهجوم من الخلف']] },
          { k: 'key', b: 'تجربة Hughes-Ingold: سرعة الـ racemization لـ 2-iodooctane **ضعف** سرعة دخول I-131.' }
        ] },
      { h: 'تركيب هاليد الألكيل', en: 'Structure of RX', sl: [64, 68], idea: 'SN1 بيحبّ الكاتيون الثابت؛ SN2 بيحبّ الكربون المكشوف.',
        blocks: [
          { k: 'vs', th: ['', 'SN1', 'SN2'], rows: [['بيعتمد على', 'عوامل إلكترونية: ثبات الـ carbocation', 'عوامل فراغية'], ['الترتيب', '3° > 2° > 1° > methyl', 'methyl > 1° > 2° > 3°']] },
          { k: 'key', b: 'التفرّع على β بيبطّئ SN2 كتير: الـ neopentyl bromide تقريباً ما بيتفاعل.' },
          { k: 'pts', i: ['الـ cations من نوع **allylic وbenzylic** ثابتة بالرنين.', 'الـ 1° allylic تقريباً زي 2° alkyl، وأثبت شي 3° allylic و3° benzylic.'] }
        ] },
      { h: 'المجموعة المغادرة وأثر المذيب', en: 'Leaving group & solvent', sl: [69, 73], idea: 'الأنيون الأثبت بيطلع أسهل؛ وSN2 بيحبّ الـ aprotic، وSN1 بيحبّ الـ protic.',
        blocks: [
          { k: 'flow', t: 'المجموعات المغادرة، من الأحسن', i: ['I⁻', 'Br⁻', 'Cl⁻', 'H₂O', 'F⁻', 'CH₃COO⁻', 'HO⁻', 'CH₃O⁻', 'NH₂⁻'] },
          { k: 'vs', th: ['', 'SN2', 'SN1'], rows: [
            ['أسرع بـ', 'polar aprotic', 'polar protic: بيثبّت الأيونين'],
            ['مثال', 'N₃⁻ + bromide أسرع 5000 مرة بالـ acetonitrile منه بالـ methanol', 'الماء أسرع 100,000 مرة من الـ ethanol']] },
          { k: 'pts', i: ['المجموعة المغادرة الأحسن هي القاعدة المرافقة لحمض قوي.'] }
        ] },
      { h: 'إعادة الترتيب والملخّص', en: 'Rearrangement & summary', sl: [74, 79], idea: 'الـ carbocation بيرتّب حاله لشكل أثبت قبل ما الـ Nu يوصل.',
        blocks: [
          { k: 'vs', th: ['الهاليد', 'الآلية'], rows: [
            ['Methyl و1°', 'SN2'],
            ['2°', 'SN2 بالـ aprotic مع Nu قوي؛ وSN1 بالـ protic مع Nu ضعيف'],
            ['3°', 'SN1 بس — الـ SN2 مستحيل للتزاحم']] },
          { k: 'key', b: 'SN2 = **inversion**، وSN1 = **racemization** غالباً.' },
          { k: 'pts', i: ['مثال: 2-chloro-3-phenylbutane بيعطي 2-methoxy-2-phenylbutane، بـ hydride shift لـ 3° benzylic.'] }
        ] },
      { h: 'الإزالة β: E1 وE2', scene: 'e1e2:e1', en: 'β-Elimination: E1 & E2', sl: [80, 91], idea: 'نزع HX أو H₂O من كربونين جنب بعض بيعطي ألكين.',
        blocks: [
          { k: 'vs', th: ['', 'E1', 'E2'], rows: [
            ['الخطوات', 'اثنتين، carbocation', 'وحدة'],
            ['السرعة', 'Rate = k[RLv]', 'Rate = k[RLv][Base]'],
            ['الهاليد', '2° و3° مع قاعدة ضعيفة: H₂O، ROH', '1° بس E2؛ و2° و3° مع قاعدة قوية: OH⁻، OR⁻']] },
          { k: 'key', b: 'الـ E2 بيحتاج الـ H والمجموعة المغادرة **anti وcoplanar**، 180°.' },
          { k: 'terms', i: [
            ['Zaitsev', 'الناتج الأساسي الألكين الأكتر استبدالاً: 2-bromo-2-methylbutane = 2-methyl-2-butene'],
            ['Bulky base', 'الـ tert-butoxide بيعطي غالباً الألكين الأقل استبدالاً']] },
          { k: 'pts', i: ['لهيك الـ cis والـ trans من 1-chloro-2-isopropylcyclohexane بيعطوا نواتج مختلفة.', 'والـ meso-dibromide بيعطي E بس.'] }
        ] },
      { h: 'الاستبدال مقابل الإزالة', en: 'Substitution vs elimination', sl: [92, 94], idea: 'كتير nucleophiles قواعد قوية كمان، فالاستبدال والإزالة بيتنافسوا.',
        blocks: [
          { k: 'vs', th: ['الهاليد', 'شو بيصير'], rows: [
            ['Methyl', 'SN2'],
            ['1°', 'SN2 مع Nu جيد وقاعدة ضعيفة: I⁻، CH₃COO⁻؛ وE2 مع القاعدة الضخمة: potassium tert-butoxide'],
            ['2°', 'SN2 لما pKa الحمض المرافق ≤ 11؛ E2 لما ≥ 11: OH⁻، EtO⁻؛ وSN1/E1 مع Nu ضعيف بمذيب protic'],
            ['3°', 'E2 مع القواعد القوية، وSN1/E1 مع الضعيفة']] },
          { k: 'key', b: 'الهاليد الثالثي: **SN2 ما بيصير أبداً**.' }
        ] }
    ]
  },
  {
    id: 'deriv', t: 'مشتقات الأحماض الكربوكسيلية', en: 'Functional derivatives of carboxylic acids', sl: [96, 132], mols: ['acetyl-chloride', 'benzoyl-chloride', 'acetic-anhydride', 'phthalic-anhydride', 'succinic-anhydride', 'acetamide', 'benzamide', 'ethyl-acetate', 'ethyl-benzoate', 'isopentyl-acetate', 'ethyl-acetoacetate', 'acetonitrile', 'benzonitrile', 'aspirin', 'paracetamol'],
    go: [{ s: 'org3', ch: 'acid', l: 'تسمية المشتقات' }, { s: 'med', ch: 'pen', l: 'استرات prodrug (pivampicillin وأخواتها)' }, { s: 'med', ch: 'ceph', l: 'تحلل 3-acetoxymethyl وcefuroxime axetil' },
      { s: 'med', ch: 'sulfa', l: 'أميد N4 بيتحلل (succinylsulfathiazole)' }, { s: 'med', ch: 'tb', l: 'pyrazinamide: أميد بيصير حمض' },
      { s: 'med', ch: 'prot', l: 'chloramphenicol palmitate وsuccinate' }, { s: 'med2', ch: 'chol', l: 'ACh والـ carbamates وatropine' }, { s: 'med2', ch: 'opioid', l: 'heroin: الأستلة الثنائية' }, { s: 'med2', ch: 'nsaid', l: 'الأسبرين وsalsalate وparacetamol' }],
    secs: [
      { h: 'الأنواع والتسمية', en: 'Types & naming', sl: [97, 99], idea: 'أربع مشتقات، وكل واحد إله آخر اسم خاص.',
        blocks: [
          { k: 'vs', th: ['المشتق', 'التسمية', 'أمثلة'], rows: [
            ['Acid chloride', '-ic acid ← -yl chloride', 'butanoyl chloride، benzoyl chloride'],
            ['Anhydride', 'acid ← anhydride', 'acetic، phthalic، maleic anhydride'],
            ['Amide', '-amide', 'butanamide، benzamide'],
            ['Ester', 'اسم الكحول + -ate', 'methyl butanoate، ethyl benzoate']] },
          { k: 'pts', i: ['والـ R ممكن تكون H أو Ar.'] }
        ] },
      { h: 'الاستبدال على الأسيل', en: 'Nucleophilic acyl substitution', sl: [100, 102], scene: 'acylsub', idea: 'إضافة وبعدين طلوع: هيك المشتقات بتتبادل مجموعاتها.',
        blocks: [
          { k: 'steps', i: [
            ['الـ Nu بيضيف على الكربونيل — الخطوة البطيئة', 'RDS'],
            ['وسيط رباعي غير ثابت', 'tetrahedral intermediate'],
            ['المجموعة المغادرة بتطلع', 'Cl, OOCR, OR′, NH₂, OH']] },
          { k: 'key', b: 'الألدهيد والكيتون بيعملوا **إضافة** بس، لأنه ما في مجموعة مغادرة؛ والمشتقات بتعمل **استبدال**.' }
        ] },
      { h: 'كلوريدات الأحماض', en: 'Acid chlorides', sl: [103, 109], idea: 'أنشط مشتق: من الحمض بـ SOCl₂، ومنه بنعمل كل الباقي.',
        blocks: [
          { k: 'vs', th: ['التفاعل', 'الناتج'], rows: [
            ['hydrolysis', 'حمض'], ['ammonolysis', 'أميد'], ['alcoholysis', 'إستر'],
            ['Friedel-Crafts acylation، ArH/AlCl₃', 'phenone'], ['R′₂CuLi', 'كيتون'], ['LiAlH(t-BuO)₃', 'ألدهيد، الـ H⁻ هو الـ Nu']] },
          { k: 'key', b: '**Schotten-Baumann**: الكلوريدات **العطرية أقل نشاطاً** من الأليفاتية، فبنضيف NaOH أو pyridine لنسرّع.' },
          { k: 'pts', i: [
            'التحضير: الحمض + **SOCl₂ أو PCl₃ أو PCl₅**، والاختزال كمان من تفاعلاته.',
            'مثال: butyryl chloride + toluene = p-methylbutyrophenone؛ وما بيصير مع nitrobenzene.'] }
        ] },
      { h: 'الأنهيدريدات', en: 'Anhydrides', sl: [110, 114], idea: '«بدون ماء»: حمضين خسروا ماء — وبيرجعوا حمض مع رطوبة الهوا.',
        blocks: [
          { k: 'terms', t: 'التحضير', i: [
            ['Acid chloride + acid, base', 'حمض أو ملحه؛ متماثل أو لا'],
            ['2 acids + P₂O₅', 'عامل نازع للماء؛ للمتماثل بس'],
            ['Dicarboxylic acid + Ac₂O', 'أو AcCl: أنهيدريد حلقي، زي succinic anhydride']] },
          { k: 'vs', t: 'التفاعلات', th: ['التفاعل', 'مثال'], rows: [
            ['hydrolysis', 'phthalic anhydride = phthalic acid'],
            ['alcoholysis', 'succinic anhydride + EtOH = ethyl hydrogen succinate'],
            ['Friedel-Crafts acylation', 'acetic anhydride + toluene = p-methylacetophenone']] },
          { k: 'pts', i: ['الاسم: acid بيصير anhydride.', 'سائل ريحته خل، لأنه بيتفاعل مع رطوبة الهوا وبيرجع حمض.'] }
        ] },
      { h: 'الأميدات', en: 'Amides', sl: [115, 117], idea: 'الحمض مع الأمونيا بيعطي ملح، فالأميد بيتحضّر من الـ acid chloride.',
        blocks: [
          { k: 'steps', t: 'التحضير غير المباشر', i: [['الحمض', ''], ['acid chloride', 'SOCl₂/PCl₃/PCl₅'], ['مع NH₃: أميد', '']] },
          { k: 'key', b: 'الحمض + NH₃ مباشرة بيعطي **ملح أمونيوم**، مش أميد.' },
          { k: 'terms', i: [['Hydrolysis', 'H₃O⁺ وحرارة بيرجّع الحمض'], ['SOCl₂', 'بينزع الماء وبيحوّل الأميد لـ nitrile'], ['Polyamides', 'البروتينات، بـ peptide bond؛ تحلّلها بيعطي أحماض أمينية']] }
        ] },
      { h: 'الإسترات: التحضير', en: 'Esters: preparation', sl: [118, 122], idea: 'من الحمض عكسي، ومن الـ acid chloride أو الأنهيدريد ما بيرجع.',
        blocks: [
          { k: 'vs', th: ['من', 'النوع'], rows: [['حمض + كحول، H⁺', 'مباشر وعكسي — بنحرّكه بـ Le Chatelier'], ['acid chloride أو anhydride', 'غير مباشر وما بيرجع']] },
          { k: 'terms', i: [['Transesterification', 'إستر + كحول تاني بـ H⁺ أو RONa بيبدّل جزء الكحول'], ['CH₂N₂', 'methyl ester']] },
          { k: 'vs', t: 'ريحة فواكه', th: ['الإستر', 'الريحة'], rows: [['isopentyl acetate', 'موز'], ['ethyl butyrate', 'دراق'], ['methyl butyrate', 'أناناس'], ['octyl acetate', 'برتقال']] }
        ] },
      { h: 'الإسترات: التفاعلات', en: 'Esters: reactions', sl: [123, 132], idea: 'الإستر بيتحلّل، وبيتبادل، وبيتكاثف مع إستر تاني ليعمل β-keto ester.',
        blocks: [
          { k: 'vs', th: ['التفاعل', 'الناتج'], rows: [
            ['Hydrolysis، حمض أو قاعدة', 'ethyl benzoate = benzoic acid + ethanol'],
            ['ammonolysis', 'أميد'],
            ['alcoholysis', 'إستر تاني'],
            ['Saponification', 'الدهون triglycerides + NaOH = glycerol + صابون'],
            ['Grignard، مرّتين', 'كيتون أول، وبعدين كحول ثالثي'],
            ['H₂/Ni', 'ما بيتفاعل'],
            ['H₂ مع CuO/CuCr₂O₄، 150°، 5000 psi', 'كحولين: catalytic'],
            ['LiAlH₄', 'RCH₂OH + R′OH: chemical']] },
          { k: 'key', b: '**Claisen condensation**: إسترين بقاعدة قوية NaOEt = **β-keto ester**.' },
          { k: 'steps', t: 'Claisen', i: [['الـ ethoxide بياخد H من α', ''], ['enolate', ''], ['بيهاجم كربونيل الإستر التاني', ''], ['β-keto ester', '']] },
          { k: 'terms', i: [
            ['Dieckmann', 'Claisen داخل نفس الجزيء: حلقة 5 أو 6؛ diethyl adipate = ethyl 2-oxocyclopentanecarboxylate'],
            ['¹⁸O', 'التجارب بتثبت إنه التحلّل nucleophilic acyl substitution'],
            ['Grignard example', 'methyl butanoate + PhMgBr = 1,1-diphenyl-1-butanol']] },
          { k: 'pts', i: ['وممكن الـ Claisen بين إستر وكربونيل تاني.'] }
        ] }
    ]
  },
  {
    id: 'carb1', t: 'الألدهيدات والكيتونات: التسمية والتحضير', en: 'Aldehydes & ketones I', sl: [133, 158], mols: ['formaldehyde', 'acetaldehyde', 'benzaldehyde', 'acetone', '2-butanone', 'acetophenone', 'benzophenone', 'cyclohexanone', 'toluene'],
    go: [{ s: 'org3', ch: 'co', l: 'تسمية الألدهيدات والكيتونات' }],
    secs: [
      { h: 'التسمية والخصائص', en: 'Naming & properties', sl: [134, 137], idea: 'الألدهيد آخره -al ورقمه 1 دايماً؛ الكيتون آخره -one وبدّه رقم.',
        blocks: [
          { k: 'vs', th: ['', 'Aldehyde', 'Ketone'], rows: [
            ['الآخر', '-al', '-one'],
            ['الرقم', 'الـ CHO دايماً 1، فما بنكتبه', 'أصغر رقم للكربونيل'],
            ['أمثلة', 'butanal، 2-methylpropanal، methanal، ethanal', '2-butanone، 3-pentanone، 2-pentanone']] },
          { k: 'pts', i: ['الكربونيل sp2 و120°، قطبي **بدون روابط هيدروجينية** بين جزيئاته.', 'ما بيذوب بالماء إلا 4 كربونات وأقل.'] }
        ] },
      { h: 'تحضير الألدهيدات', en: 'Preparation of aldehydes', sl: [138, 144], idea: 'لازم نوقف قبل الحمض: مؤكسد خفيف، أو مختزل ضعيف.',
        blocks: [
          { k: 'terms', i: [
            ['1° alcohol + PCC', 'pyridinium chlorochromate، أو K₂Cr₂O₇ بظروف خاصة؛ المؤكسدات التانية بتكمّل لحمض'],
            ['ArCH₃ + CrO₃/(CH₃CO)₂O', 'geminal diacetate، وبعدين H₂O/H⁺ بيعطي ArCHO — للعطري بس'],
            ['Acid chloride + LiAlH(O-t-Bu)₃', 'isovaleryl chloride = isovaleraldehyde']] },
          { k: 'pts', i: ['أمثلة أكسدة methylaromatics: p-bromobenzaldehyde، p-anisaldehyde.'] }
        ] },
      { h: 'تحضير الكيتونات', en: 'Preparation of ketones', sl: [145, 150], idea: 'أكسدة كحول ثانوي، أو Friedel-Crafts للعطري، أو cuprate مع acid chloride.',
        blocks: [
          { k: 'terms', i: [
            ['2° alcohol oxidation', 'NaOCl: cyclohexanol = cyclohexanone؛ أو K₂Cr₂O₇: isopropyl alcohol = acetone'],
            ['Friedel-Crafts acylation', 'RCOCl/AlCl₃ + ArH: كيتونات عطرية بس'],
            ['R₂CuLi + acid chloride', 'isobutyryl chloride + lithium diethylcuprate = 2-methyl-3-pentanone']] },
          { k: 'key', b: 'الـ Friedel-Crafts **ما بيشتغل على حلقة مثبّطة**: الـ nitrobenzene ما بيتفاعل.' },
          { k: 'pts', i: ['بس m-nitrobenzoyl chloride + benzene بيشتغل، لأن الحلقة المثبّطة هي اللي فيها الأسيل.'] },
          { k: 'steps', t: 'الآلية', i: [['AlCl₃ بيعمل أيون الأسيليوم', 'acylium ion R–C≡O⁺'], ['هو الـ electrophile', ''], ['بيهاجم الحلقة', 'EAS']] }
        ] },
      { h: 'ملخّص وتمارين', en: 'Summary & exercises', sl: [151, 158], idea: 'تلات طرق لكل واحد، والعطري إله طرق خاصة.',
        blocks: [
          { k: 'vs', th: ['', 'Aldehyde', 'Ketone'], rows: [
            ['1', 'أكسدة 1°', 'أكسدة 2°'],
            ['2', 'أكسدة Ar–CH₃، عطري بس', 'Friedel-Crafts، عطري بس'],
            ['3', 'اختزال acid chloride', 'R₂CuLi + acid chloride']] },
          { k: 'terms', t: 'تمرينين من الشرائح', i: [
            ['Benzaldehyde', 'أكسدة benzyl alcohol · toluene بـ CrO₃/Ac₂O · benzoyl chloride + LiAlH(O-t-Bu)₃'],
            ['Benzophenone', 'أكسدة الكحول الثانوي بـ NaOCl · benzoyl chloride + benzene/AlCl₃ · benzoyl chloride + Ph₂CuLi']] }
        ] }
    ]
  },
  {
    id: 'carb2', t: 'الإضافة النيوكليوفيلية على الكربونيل', en: 'Aldehydes & ketones II: nucleophilic addition', sl: [159, 202], mols: ['acetone-cyanohydrin', 'acetaldehyde', 'acetone', 'cyclohexanone', 'acetophenone', 'benzonitrile'],
    go: [{ s: 'med', ch: 'synth', l: 'methenamine وformaldehyde' }, { s: 'med', ch: 'prot', l: 'ketal الـ erythromycin بالحمض' }],
    secs: [
      { h: 'الخصائص الفيزيائية', en: 'Physical properties', sl: [160, 163], idea: 'قطبي فبيغلي أعلى من الهيدروكربون، بس بدون رابطة هيدروجينية فأقل من الكحول.',
        blocks: [
          { k: 'flow', t: 'الغليان بنفس الوزن', i: ['كحول', 'ألدهيد أو كيتون', 'هيدروكربون'] },
          { k: 'pts', i: ['تمرين الشرائح: 1-pentanol أعلى من pentanal، و2-pentanol أعلى من 2-pentanone، وpentanal أعلى من pentane.'] }
        ] },
      { h: 'التحضير: مراجعة وإضافات', en: 'Preparation: review & additions', sl: [164, 173], idea: 'المختزل القوي بيكمّل لكحول؛ المختزل الضخم بيوقف عند الألدهيد.',
        blocks: [
          { k: 'terms', i: [
            ['PCC', 'بيأكسد الكحول الأولي لألدهيد'],
            ['LiAlH₄', 'بيكمّل الحمض لكحول أولي، لأن الألدهيد بيختزل بسهولة'],
            ['LiAlH(O-t-Bu)₃', 'للـ acyl chlorides على −78 °C: ألدهيد'],
            ['DIBAL-H', 'للـ esters والـ nitriles على −78 °C: ألدهيد']] },
          { k: 'key', b: 'من الألكاين بـ **HgSO₄/H₂SO₄**: بيطلع enol بيصير كيتون — ethyne = acetaldehyde، وpropyne = acetone.' },
          { k: 'pts', i: [
            'الكيتونات: ozonolysis للألكينات، Friedel-Crafts، وأكسدة الكحول الثانوي.',
            'الـ enol هو vinylic alcohol، وبيتحوّل بالحمض: keto-enol tautomerization.'] }
        ] },
      { h: 'الآلية العامة', en: 'General mechanism', sl: [174, 178], idea: 'الكربون مسطّح وموجب جزئياً، فالـ Nu بيضيف عليه من فوق أو تحت.',
        blocks: [
          { k: 'vs', th: ['', 'Nu قوي', 'Nu ضعيف، بالحمض'], rows: [
            ['الخطوة الأولى', 'بيضيف مباشرة', 'الأكسجين بياخد بروتون: oxonium'],
            ['بعدها', 'alkoxide رباعي، وبعدين protonation', 'الكربون صار أنشط، والـ Nu بيضيف']] },
          { k: 'key', b: '**الألدهيد أنشط من الكيتون**: فراغياً أقل تزاحم، وإلكترونياً الكيتون فيه ألكيلين مانحين.' },
          { k: 'pts', i: ['أهمّ تفاعل للكربونيل: **الإضافة النيوكليوفيلية**.'] }
        ] },
      { h: 'الكحولات: هيمي أسيتال وأسيتال', en: 'Alcohols: hemiacetal & acetal', sl: [179, 183], scene: 'acetal', idea: 'كحول واحد بيعطي hemiacetal، والتاني بالحمض بيكمّله لـ acetal.',
        blocks: [
          { k: 'steps', i: [['كربونيل + كحول', ''], ['الـ OH والـ OR على نفس الكربون', 'hemiacetal'], ['كحول تاني بالحمض، وبيطلع ماء', 'acetal']] },
          { k: 'pts', i: [
            'الـ hemiacetal غالباً غير ثابت، فما بنعزله؛ والكيتونات بتعمل نفس الشي.',
            'بيتحفّز بالحمض، protonation للكربونيل أول، وبالقاعدة، الـ alkoxide بيهاجم.',
            'مثال: ethanol + acetaldehyde.'] }
        ] },
      { h: 'مشتقات الأمونيا', en: 'Ammonia derivatives', sl: [184, 187], idea: 'أي NH₂ بيضيف وبعدين بيطلع ماء، فبتطلع رابطة C=N.',
        blocks: [
          { k: 'vs', th: ['الكاشف', 'الناتج'], rows: [
            ['RNH₂ أمين أولي', 'imine: C=N، ممكن E وZ'],
            ['Hydroxylamine', 'oxime: acetaldehyde = acetaldoxime'],
            ['Hydrazine', 'hydrazone'],
            ['phenylhydrazine، 2,4-DNP، semicarbazide', 'مشتقات مشابهة']] },
          { k: 'key', b: '**Wolff-Kishner**: الـ hydrazone بقاعدة وحرارة بيعطي **CH₂ + N₂**.' },
          { k: 'pts', i: ['مع الأمين بالحمض: aminoalcohol، وبعدين نزع ماء بيعطي iminium.', 'مثال Wolff-Kishner: propiophenone = propylbenzene، بـ NaOH بالـ triethylene glycol على 200 °C.'] }
        ] },
      { h: 'السيانوهيدرين', en: 'HCN & cyanohydrins', sl: [188, 189], idea: 'HCN بيضيف، والسيانو بعدها بيصير حمض أو أمين.',
        blocks: [
          { k: 'terms', i: [
            ['Cyanohydrin', 'من إضافة HCN — بخزانة شفط فعّالة!'],
            ['HCl/H₂O', 'α-hydroxy acid'],
            ['95% H₂SO₄, hot', 'حمض α,β-غير مشبع'],
            ['LiAlH₄', 'β-amino alcohol']] },
          { k: 'pts', i: ['الكيتونات المزدحمة جداً ما بتتفاعل.'] }
        ] },
      { h: 'تفاعل Wittig', en: 'Wittig reaction', sl: [190, 193], idea: 'الكربونيل بيصير ألكين: الـ O بيروح للفوسفور، والكربون بياخد مكانه.',
        blocks: [
          { k: 'steps', i: [
            ['Ph₃P + هاليد ألكيل', 'phosphonium salt'],
            ['قاعدة قوية C₆H₅Li: ylide', 'phosphorane'],
            ['الكربون السالب بيهاجم الكربونيل', 'betaine'],
            ['حلقة رباعية', 'oxaphosphetane'],
            ['ألكين + Ph₃P=O', 'triphenylphosphine oxide']] },
          { k: 'terms', i: [['Ylide', 'جزيء متعادل فيه كربون سالب جنب ذرة موجبة'], ['Phosphorus ylide', 'هو الـ Wittig reagent']] },
          { k: 'pts', i: ['الكربونيل هو الـ electrophile.'] }
        ] },
      { h: 'الفلزّات العضوية والهيدريد والأكسدة', en: 'Organometallics, hydride & oxidation', sl: [194, 202], idea: 'الكيتون مع Grignard بيعطي كحول ثالثي، ومع الهيدريد ثانوي؛ والألدهيد بيتأكسد بسهولة.',
        blocks: [
          { k: 'vs', th: ['الكاشف', 'ألدهيد', 'كيتون'], rows: [
            ['Grignard، organolithium، sodium alkynides', 'كحولات متنوّعة', 'كحول ثالثي'],
            ['LiAlH₄ أو NaBH₄', 'كحول أولي', 'كحول ثانوي'],
            ['KMnO₄/OH⁻ أو Ag₂O/OH⁻، ثم H₃O⁺', 'حمض', 'أصعب بكتير']] },
          { k: 'key', b: '**الألدهيدات بتتأكسد أسهل بكتير من الكيتونات**.' },
          { k: 'terms', i: [['Baeyer-Villiger', 'peroxy acid بيحوّل الكيتون لإستر: acetophenone = phenyl acetate، والفينيل هو اللي بينتقل']] }
        ] }
    ]
  },
  {
    id: 'aldol', t: 'تفاعلات الـ aldol', en: 'Aldehydes & ketones III: aldol reactions', sl: [203, 240], mols: ['acetaldehyde', 'aldol', 'crotonaldehyde', 'benzaldehyde', 'acetone', 'benzalacetone', 'methyl-vinyl-ketone', 'acetylacetone', 'iodoform'],
    secs: [
      { h: 'حموضة هيدروجين ألفا', en: 'α-H acidity & enolate', sl: [204, 210], idea: 'الـ H جنب الكربونيل حامضي، لأن الأنيون بيتوزّع بالرنين على الكربون والأكسجين.',
        blocks: [
          { k: 'steps', i: [['قاعدة بتشيل الـ α-H', ''], ['enolate: الشحنة على الكربون والأكسجين', 'resonance'], ['بروتون على الأكسجين: enol', ''], ['بروتون على الكربون: keto', '']] },
          { k: 'terms', i: [
            ['Keto-enol tautomers', 'constitutional isomers بيتحوّلوا لبعض بآثار حمض أو قاعدة'],
            ['Tautomerization', 'هاد التحوّل'],
            ['β-dicarbonyl', 'كربونيلين بينهم CH₂ وحدة: نسبة الـ enol أعلى بكتير']] },
          { k: 'pts', i: ['بالـ β-dicarbonyl الـ enol ثابت بالرنين، وبرابطة هيدروجينية حلقية.'] }
        ] },
      { h: 'الهلجنة وتفاعل الهالوفورم', en: 'Halogenation & haloform', sl: [211, 217], idea: 'الهالوجين بيحل مكان α-H؛ والـ methyl ketone بالقاعدة بيكمّل لحدّ ما ينكسر.',
        blocks: [
          { k: 'vs', th: ['', 'بالقاعدة', 'بالحمض'], rows: [['بيمر بـ', 'enolate — نزع الـ α-H البطيء', 'enol'], ['النتيجة', 'استبدال على α', 'استبدال على α']] },
          { k: 'steps', t: 'Haloform', i: [
            ['methyl ketone + X₂ بالقاعدة', ''],
            ['هلجنة متعدّدة على الـ CH₃، وكل هالوجين بيخلّي الباقي أحمض', ''],
            ['الجزيء بينكسر', ''],
            ['carboxylate + haloform', 'CHI₃ with I₂']] },
          { k: 'key', b: 'مع I₂ بيطلع **CHI₃** راسب أصفر. والفايدة: تحويل **methyl ketones لأحماض كربوكسيلية**.' },
          { k: 'pts', i: ['الكيتون اللي عليه α-H بيتفاعل مع الهالوجين بالحمض أو القاعدة.'] }
        ] },
      { h: 'تفاعل الألدول', en: 'Aldol reaction', sl: [218, 223], scene: 'aldol', idea: 'enolate بيهاجم كربونيل جزيء تاني: ألدهيد + كحول بجزيء واحد.',
        blocks: [
          { k: 'steps', i: [
            ['OH⁻ بياخد الـ α-H', 'enolate'],
            ['الـ enolate بيهاجم كربونيل جزيء تاني', 'alkoxide'],
            ['بياخد بروتون من الماء', '3-hydroxybutanal'],
            ['بالتسخين بيطلع ماء', '2-butenal · crotonaldehyde']] },
          { k: 'key', b: 'نزع الماء سهل، لأن الـ α-H حمضي والناتج روابطه **متبادلة**: conjugated.' },
          { k: 'pts', i: [
            'acetaldehyde + NaOH مخفّف بالبرد = **3-hydroxybutanal**: aldol = ألدهيد + كحول.',
            'عام للألدهيدات **اللي عليها α-H**: propanal = 3-hydroxy-2-methylpentanal؛ والكيتونات كمان، acetone 80%.'] }
        ] },
      { h: 'الألدول المتقاطع', en: 'Crossed aldol & Claisen-Schmidt', sl: [224, 231], idea: 'مركّبين مختلفين بيعطوا خليط — إلا إذا واحد منهم ما عليه α-H.',
        blocks: [
          { k: 'key', b: 'إذا الاثنين عليهم α-H بيطلع **خليط 4 نواتج**؛ بيصير عملي لما **واحد ما عليه α-H**.' },
          { k: 'terms', i: [
            ['Crossed aldol', 'مركّبين كربونيل مختلفين: acetaldehyde + propanal بيعطوا خليط'],
            ['No α-H', 'benzaldehyde، formaldehyde: بنحطّه بالقاعدة ونضيف التاني شوي شوي'],
            ['Claisen-Schmidt', 'كيتون + ألدهيد عطري بـ NaOH']] },
          { k: 'vs', t: 'أمثلة Claisen-Schmidt', th: ['benzaldehyde +', 'الناتج'], rows: [['acetone', 'benzalacetone'], ['acetophenone', 'benzalacetophenone']] },
          { k: 'pts', i: ['نزع الماء سهل، لأن الرابطة متبادلة مع الكربونيل والـ benzene.'] }
        ] },
      { h: 'الحلقات وإضافة مايكل', en: 'Rings & Michael addition', sl: [232, 240], idea: 'الألدول داخل الجزيء بيعمل حلقة؛ والـ enolate ممكن يضيف على كربون β بدل الكربونيل.',
        blocks: [
          { k: 'vs', t: 'α,β-غير المشبعة: وين الإضافة؟', th: ['الـ Nu', 'بيفضّل'], rows: [['قوي، Grignard', 'إضافة بسيطة على C=O: 72% مقابل 20%'], ['ضعيف', 'conjugate addition على كربون β']] },
          { k: 'terms', i: [
            ['Intramolecular aldol', 'حلقات 5 و6؛ الـ enolate من جهة الكيتون بيهاجم الألدهيد الأنشط'],
            ['Michael addition', 'conjugate addition لـ enolate'],
            ['Robinson annulation', 'Michael + aldol condensation: حلقة جديدة؛ 2-methyl-1,3-cyclohexanedione + methyl vinyl ketone']] },
          { k: 'pts', i: ['الحلقة الخماسية أسهل بكتير من السباعية.'] }
        ] }
    ]
  },
  {
    id: 'arom', t: 'المركبات العطرية وتفاعلاتها', en: 'Aromatic compounds', sl: [241, 324], mols: ['benzene', 'toluene', 'aniline', 'anisole', 'nitrobenzene', 'benzenesulfonic-acid', 'bromobenzene', 'p-xylene', 'naphthalene', 'pyridine', 'pyrrole', 'furan', 'thiophene', 'p-nitrotoluene', 'nitrofurantoin', 'coumarin', 'benzoic-acid', 'acetophenone'],
    go: [{ s: 'org3', ch: 'rings', l: 'تسمية البنزين' }, { s: 'med', ch: 'sulfa', l: 'حلقة السلفا وحلقة pyrimidine' }, { s: 'med', ch: 'synth', l: 'nitrofurantoin (مثال بالشرائح)' }, { s: 'med', ch: 'tb', l: 'حلقة pyridine بالـ isoniazid' }, { s: 'med2', ch: 'hist', l: 'الهستامين والحلقات غير المتجانسة' }, { s: 'med2', ch: 'nsaid', l: 'الـ fenamates: ortho وmeta وpara' }],
    secs: [
      { h: 'الاكتشاف والتسمية', en: 'Discovery & naming', sl: [242, 251], idea: 'بادئة + benzene، أو اسم شائع، ومع بديلين بنحكي ortho وmeta وpara.',
        blocks: [
          { k: 'terms', i: [
            ['ortho · 1,2', 'بديلين جنب بعض'],
            ['meta · 1,3', 'بينهم كربون'],
            ['para · 1,4', 'متقابلين'],
            ['Xylenes', 'الـ dimethylbenzenes'],
            ['Phenyl', 'C₆H₅'],
            ['Benzyl · Bn', 'C₆H₅CH₂']] },
          { k: 'chips', t: 'أسماء شائعة', i: ['toluene', 'phenol', 'aniline', 'benzenesulfonic acid', 'anisole', 'benzoic acid', 'acetophenone'] },
          { k: 'pts', i: [
            'بادئة + benzene: bromobenzene، nitrobenzene.',
            'أكتر من بديلين: أرقام بأصغر مجموع وترتيب أبجدي، مثل 4-bromo-1-chloro-2-fluorobenzene.',
            'البديل اللي بيعطي اسم أساسي بياخد 1: 3,5-dichlorophenol.',
            'Faraday عزل الـ benzene سنة 1825، وMitscherlich حضّره 1834 من benzoic acid + CaO.', 'الـ C₆H₆ درجة نقص الهيدروجين فيه 4.'] }
        ] },
      { h: 'ثبات البنزين وتركيبه', en: 'Benzene stability & structure', sl: [252, 257], idea: 'البنزين ما بيضيف — بيستبدل؛ لأن الرنين بيعطيه ثبات إضافي.',
        blocks: [
          { k: 'vs', th: ['', 'Benzene'], rows: [
            ['Br₂/CCl₄، OsO₄، H⁺/H₂O', 'ما بيتفاعل'],
            ['H₂/Ni', 'بس بحرارة وضغط عالي'],
            ['Br₂/FeBr₃', 'استبدال']] },
          { k: 'key', b: 'كل الروابط **1.39 Å** — بين المفردة 1.54 والمزدوجة 1.34 — يعني **رنين** وثبات إضافي.' },
          { k: 'pts', i: [
            'Kekulé سنة 1865: روابط مفردة ومزدوجة متبادلة — بس ما في أيزومرين لـ 1,2-dibromobenzene.',
            'مسطّح، وكل الكربونات **sp2**، وغيمة π فوق الحلقة وتحتها.'] }
        ] },
      { h: 'قاعدة هوكل', en: 'Hückel rule', sl: [258, 265], idea: 'حلقة مسطّحة، كل ذرّة فيها p orbital، و4n + 2 إلكترون π = عطرية.',
        blocks: [
          { k: 'terms', i: [['(4n + 2) π', '2، 6، 10، 14 إلكترون: عطري'], ['Aromatic', 'طاقة π أقل من السلسلة المفتوحة'], ['Nonaromatic', 'نفسها'], ['Antiaromatic', 'أعلى']] },
          { k: 'vs', t: 'أمثلة', th: ['الحلقة', 'إلكترونات π', 'النوع'], rows: [
            ['cycloheptatrienyl cation', '6', 'عطري'],
            ['cycloheptatrienyl anion', '8', 'antiaromatic'],
            ['cyclobutadiene', '4', 'antiaromatic'],
            ['benzene', '6', 'عطري']] },
          { k: 'terms', t: 'الحلقات غير المتجانسة', i: [
            ['Pyridine', 'زي الـ benzene'],
            ['Pyrrole · furan · thiophene', 'زي cyclopentadienyl anion'],
            ['Purine · pyrimidine', 'كمان heterocycles'],
            ['Examples', 'penicillin، serotonin، nitrofurantoin، Viagra']] }
        ] },
      { h: 'الاختزال', en: 'Reduction', sl: [269, 270], idea: 'أول خطوة هدرجة صعبة وبطيئة، والباقي سريع.',
        blocks: [
          { k: 'steps', t: 'H₂/Ni', i: [['benzene', ''], ['cyclohexadiene — بطيء', ''], ['cyclohexene — سريع', ''], ['cyclohexane', '']] },
          { k: 'terms', i: [['Birch', 'Na/NH₃/EtOH: 1,4-cyclohexadiene']] }
        ] },
      { h: 'الاستبدال الإلكتروفيلي العطري', en: 'Electrophilic aromatic substitution (EAS)', sl: [267, 286], scene: 'eas', idea: 'E⁺ بيهاجم غيمة π، وبعدين H⁺ بيطلع فالحلقة بترجع عطرية.',
        blocks: [
          { k: 'steps', i: [['الـ electrophile بيهاجم إلكترونات π — بطيء', 'RDS'], ['arenium ion', ''], ['H⁺ بيطلع', '']] },
          { k: 'vs', th: ['التفاعل', 'الكاشف', 'الـ electrophile'], rows: [
            ['الهلجنة', 'X₂ + حمض لويس FeBr₃؛ F₂ > Cl₂ > Br₂ > I₂', 'Br⁺'],
            ['النترتة', 'HNO₃ + H₂SO₄ مركّز', 'nitronium ion NO₂⁺'],
            ['السلفنة', 'H₂SO₄ مدخّن — عكسي', 'SO₃'],
            ['Friedel-Crafts alkylation', 'RCl/AlCl₃', 'carbocation'],
            ['Friedel-Crafts acylation', 'RCOCl أو anhydride', 'acylium: aryl ketone']] },
          { k: 'key', b: 'الـ Friedel-Crafts **ضعيف** مع الساحبة القوية — NO₂، NR₃⁺، COOH، COR، CF₃، SO₃H — ومع NH₂ وNHR وNR₂.' }
        ] },
      { h: 'البدائل: النشاط', en: 'Substituents: activity', sl: [287, 302], idea: 'المانحة EDG بتسرّع الاستبدال EAS، والساحبة EWG بتبطّئه.',
        blocks: [
          { k: 'vs', th: ['النوع', 'أمثلة', 'التوجيه'], rows: [
            ['منشّطة قوية', 'NH₂، NR₂، OH، O⁻', 'o,p'],
            ['منشّطة متوسطة', 'NHCOR، OR', 'o,p'],
            ['منشّطة ضعيفة', 'R ألكيل، Ph', 'o,p'],
            ['مثبّطة ضعيفة', 'الهالوجينات', 'o,p'],
            ['مثبّطة متوسطة', 'COOR، COR، CHO، COOH، SO₃H، CN', 'm'],
            ['مثبّطة قوية', 'CF₃، CCl₃، NO₂، NR₃⁺', 'm']] },
          { k: 'terms', t: 'أمثلة', i: [['Toluene nitration', 'o 59% · p 37% · m 4%'], ['Nitrobenzene nitration', 'm 93%']] },
          { k: 'pts', i: [
            'الـ **EDG** بتزيد كثافة الإلكترونات، والـ **EWG** بتقلّلها.',
            'المانحة بتشتغل بالرنين، زي OR وNR₂، أو بالـ inductive الموجب، زي CH₃.',
            'الرنين أقوى لما الذرّة المرتبطة بالحلقة من دورة الكربون.'] }
        ] },
      { h: 'التوجيه', en: 'Directing effects', sl: [303, 318], idea: 'الموجّه بيختار المكان اللي بيعطي carbocation أثبت.',
        blocks: [
          { k: 'terms', i: [
            ['Meta directors', 'EWG غير الهالوجين: الهجوم على o وp بيحطّ الشحنة الموجبة جنب الساحبة، زي CF₃ — غير ثابت'],
            ['o,p directors', 'EDG: بيعطوا تركيب رنين إضافي، زي الزوج الحرّ تبع OCH₃'],
            ['Halogens', 'الـ inductive السالب أقوى، فمثبّطة؛ بس الرنين بيوجّه o,p'],
            ['Alkyl', 'الـ carbocation الثالثي بالهجوم على o وp أثبت']] },
          { k: 'key', b: 'الهالوجينات الاستثناء: **مثبّطة بس بتوجّه o,p**.' }
        ] },
      { h: 'التطبيقات التصنيعية', en: 'Synthetic applications', sl: [319, 323], idea: 'ترتيب الخطوات بيحدّد المكان، لأن أول بديل بيوجّه التاني.',
        blocks: [
          { k: 'steps', t: 'تحضير o وp-nitrotoluene', i: [['ميثيل أول: CH₃Cl/AlCl₃', ''], ['نترتة بعده', ''], ['o وp', '']] },
          { k: 'key', b: 'لو نترتنا أول، الـ NO₂ بتوجّه **meta**، وكمان **بتمنع** Friedel-Crafts.' },
          { k: 'pts', i: [
            'بحلقة فيها بديلين: **المانحة بتغلب الساحبة**، ومع مانحتين **الأقوى بتحدّد**.',
            'الاستبدال **بين بديلين meta** نادر إذا في مكان تاني فاضي: 1-bromo-3-chlorobenzene بيعطي 62%، 37%، 1%.'] }
        ] }
    ]
  }
];
