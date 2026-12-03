/* PharmaDuck — الكيمياء العضوية الصيدلانية (2): ملخص الشرائح (2026-12-01)
   One entry per chapter of the course slides (Pharmaceutical Organic Chemistry 2, 324 slides). Everything is taken from the
   slides, including the ones that are only pictures (mechanisms, reaction schemes); sl = slide range (page of the PDF).
   **text** = bold. mols = molecules of the 3D section (ids from apps/web/molecules/organic2/meta.json).
   go = links to the medicinal chemistry notes: { s: 'med', ch: chapter id in medchem-notes.js, l: button text }
   (medchem-notes.js links back with s: 'org2'). Chapter ids are also used by organic2-past.js (field ch). */
window.PD_ORG2_NOTES = [
  {
    id: 'acids', t: 'الأحماض الكربوكسيلية', en: 'Carboxylic acids', sl: [1, 34], mols: ['acetic-acid', 'formic-acid', 'benzoic-acid', 'salicylic-acid', 'cinnamic-acid', 'oxalic-acid', 'adipic-acid', 'phthalic-acid', 'stearic-acid', 'oleic-acid', 'p-nitrobenzoic-acid', 'benzonitrile', 'acetyl-chloride', 'ethyl-acetate'],
    go: [{ s: 'med', ch: 'pen', l: 'الكربوكسيل الحر وأملاحه بالبنسلين' }, { s: 'med', ch: 'nsaid', l: 'حموضة الـ NSAIDs' }],
    secs: [
      { h: 'التعريف والتسمية', sl: [2, 6], pts: [
        'المجموعة الوظيفية **COOH**: كربونيل (C=O) وOH على نفس الكربون. أليفاتية (ألكيل) أو عطرية (أريل)، والـ **fatty acids** سلاسل أليفاتية طويلة.',
        'الأسماء الشائعة بتحدد مكان البديل بحروف يونانية (α, β, γ…): مثلاً α-chlorobutyric acid.',
        '**IUPAC**: شيل e من اسم الألكان وحط **-oic acid**، وكربون الـ COOH دايماً **رقم 1** (2-chlorobutanoic acid، cinnamic acid = trans-3-phenyl-2-propenoic acid).',
        'الحلقي: **cycloalkanecarboxylic acid**، والعطري **benzoic acid** (salicylic acid = o-hydroxybenzoic acid).',
        'الثنائية بأسمائها الشائعة غالباً، ورقّم من الطرف الأقرب للبديل (3-bromohexanedioic = β-bromoadipic acid). COOH اثنين على الـ benzene = **phthalic acid**.'
      ] },
      { h: 'التركيب والخصائص الفيزيائية', sl: [7, 10], pts: [
        'كربون الـ COOH **sp2** وزواياه ~**120°**.',
        'درجة غليانها **أعلى من الكحولات** المشابهة لأنها بتعمل **dimer** بروابط هيدروجينية (acetic acid يغلي 118 °C).',
        'أكثر من 8 كربونات = صلبة. الروابط المزدوجة (خصوصاً cis) بتنزّل درجة الانصهار: stearic 72 °C، oleic 16 °C، linoleic −5 °C.',
        'الذوبان بالماء بيقل مع طول السلسلة، ولحد 4 كربونات بتختلط بالماء. بتذوب بالكحول، وحتى بالـ chloroform لأنها بتذوب كـ dimer.'
      ] },
      { h: 'الحموضة وتأثير البدائل', sl: [11, 13], pts: [
        'pKa الحمض ~**5** والكحول ~16: الـ **carboxylate** مستقر بالرنين، والشحنة موزعة على الأكسجينين (½− على كل واحد).',
        '**الساحبة بتزيد الحموضة والمانحة بتقللها**: p-methoxy 4.46 · benzoic 4.19 · m-nitro 3.47 · p-nitro 3.41 · **o-nitro 2.16**.'
      ] },
      { h: 'الأملاح', sl: [14, 17], pts: [
        '**NaOH** بيشيل البروتون وبيعطي ملح، و**HCl** بيرجّع الحمض.',
        'التسمية: اسم الكاتيون + الأنيون بتبديل -ic acid بـ **-ate** (potassium 3-chloropentanoate).',
        'الأملاح صلبة بلا ريحة، وأملاح **Na⁺ وK⁺ وLi⁺ وNH₄⁺ بتذوب بالماء**. الصابون = ملح صوديوم لحمض دهني طويل.',
        'الحمض + **NaHCO₃** بيعطي ملح وبيطلّع **CO₂**.',
        'أحماض مهمة: acetic (الخل)، benzoic (أدوية ومواد حافظة)، adipic (nylon 66)، phthalic (polyesters).'
      ] },
      { h: 'التحضير', sl: [18, 21], pts: [
        'أكسدة **الكحول الأولي والألدهيد** بالـ chromic acid (Jones)، والألدهيد كمان بـ **Tollens** (Ag⁺).',
        '**KMnO₄ ساخن** بيكسر الألكين (والألكاين) لأحماض، وبيأكسد **السلسلة الجانبية للـ benzene** لـ benzoic acid.',
        '**Grignard + CO₂** = ملح carboxylate، وبعدين الحمض بيعطي COOH.',
        '**Nitrile hydrolysis** (حمض أو قاعدة): R–Br + NaCN بيعطي R–CN، وH₃O⁺ بيحوّله لـ R–COOH (بنزيد كربون).'
      ] },
      { h: 'المشتقات والإسترة', sl: [22, 31], pts: [
        'المجموعة على كربون الأسيل بتحدد النوع: **OH حمض، Cl acid chloride، OR′ ester، NH₂ amide**، وبيتحولوا لبعض بـ **nucleophilic acyl substitution**.',
        '**Fischer esterification**: حمض + كحول بحمض محفّز = إستر + ماء. **كل الخطوات عكسية** والتفاعل بيوصل لاتزان. أول خطوة protonation للكربونيل لأن الكحول nucleophile ضعيف.',
        '**Acid chloride**: شكل منشّط من الحمض (Cl مجموعة مغادرة ممتازة)، بيتحضّر بـ **SOCl₂** أو **(COCl)₂**.',
        'تفاعلاته: H₂O = حمض · R′OH = **إستر** · R′NH₂ = **أميد** · R′COOH = **أنهيدريد** · 2 R′MgX = **كحول ثالثي** · R′₂CuLi = **كيتون** · LiAlH₄ = كحول أولي · **Li(t-BuO)₃AlH = ألدهيد** · ArH/AlCl₃ = acylbenzene.',
        'الأميد من acid chloride: لازم **قاعدة (NaOH أو pyridine)** تشيل الـ HCl.',
        '**Diazomethane (CH₂N₂)** بيعطي **methyl ester** بشكل كمّي وبيطلع N₂.',
        'الحمض + الأمين مباشرة = ملح أول، والتسخين فوق 100 °C بيطيّر الماء وبيعطي أميد.'
      ] },
      { h: 'الاختزال والألكلة', sl: [32, 34], pts: [
        '**LiAlH₄** (قوي) بيختزل الحمض لـ **كحول أولي**. **BH₃/THF** كمان، وما بيختزل الكيتون.',
        'صعب نوقف عند الألدهيد، فبنحوّله لـ **acid chloride** وبنستعمل مختزل أضعف: **LiAl[OC(CH₃)₃]₃H**.',
        '**2 مكافئ organolithium** + حمض، وبعدين H₂O = **كيتون**.'
      ] }
    ]
  },
  {
    id: 'sn', t: 'الاستبدال النيوكليوفيلي والإزالة', en: 'Nucleophilic substitution & β-elimination', sl: [35, 95], mols: ['bromomethane', 't-butyl-bromide', '2-bromobutane', 'dmf', 'acetonitrile', 'acetone'],
    go: [{ s: 'med', ch: 'ceph', l: 'المجموعة المغادرة على C-3 بالسيفالوسبورينات' }],
    secs: [
      { h: 'التعريف', sl: [37, 38], pts: [
        '**Nucleophilic substitution**: nucleophile بياخذ مكان nucleophile ثاني (المجموعة المغادرة) على كربون رباعي.',
        'الـ **nucleophile** بيعطي زوج إلكترونات وبيعمل رابطة جديدة: **Lewis base**.',
        'مع CH₃Br: HO⁻ = كحول · RO⁻ = إيثر · HS⁻ = ثيول · acetylide = ألكاين · CN⁻ = nitrile · I⁻ = alkyl iodide · NH₃ = alkylammonium · H₂O = كحول.'
      ] },
      { h: 'SN2', sl: [39, 42], pts: [
        'كسر الرابطة وتكوينها **بنفس الوقت**، **خطوة وحدة**، والاثنين بحالة الانتقال (**bimolecular**).',
        '**Rate = k[RX][Nu]**: درجة ثانية، أولى بكل واحد.'
      ] },
      { h: 'SN1', sl: [43, 47], pts: [
        'الرابطة C–Lv **بتنكسر كلها أول**، وبيطلع **carbocation** مسطّح (trigonal planar) بالخطوة البطيئة، وبعدين الـ Nu بيهاجم.',
        '**Rate = k[RX]**: درجة أولى (unimolecular). مثال: (CH₃)₃CBr + CH₃OH.'
      ] },
      { h: 'المذيبات', sl: [49, 52], pts: [
        '**Protic**: بيعطي رابطة هيدروجينية (فيه OH). **Aprotic**: ما فيه H على ذرة عالية الكهروسلبية.',
        '**Dielectric constant** > 15 = قطبي: الماء 79، formic acid 59، methanol 33، ethanol 24، (acetic acid 6).',
        'Aprotic قطبي: **DMSO 48.9، acetonitrile 37.5، DMF 36.7، acetone 20.7**. غير قطبي: CH₂Cl₂ 9.1، ether 4.3، toluene 2.3، hexane 1.9.'
      ] },
      { h: 'قوة الـ nucleophile', sl: [53, 59], pts: [
        'Nucleophilicity خاصية **حركية** (سرعة)، والقاعدية خاصية **اتزان**.',
        'قوية: Br⁻، I⁻، RS⁻، HO⁻، RO⁻، CN⁻، N₃⁻ · متوسطة: Cl⁻، F⁻، RCOO⁻، RSH، R₂S، الأمينات · ضعيفة: H₂O، ROH، RCOOH.',
        'بالـ **aprotic** الأنيونات حرة: **F⁻ > Cl⁻ > Br⁻ > I⁻** (زي القاعدية). بالـ **protic** محاطة بالمذيب: **I⁻ > Br⁻ > Cl⁻ > F⁻**.',
        'نفس الذرة: **الأنيون أقوى من المتعادل** (H₂O < OH⁻، ROH < RO⁻، NH₃ < NH₂⁻، RSH < RS⁻)، والقاعدة الأقوى nucleophile أقوى (RCOO⁻ < HO⁻ < RO⁻).'
      ] },
      { h: 'الفراغية', sl: [60, 63], pts: [
        '**SN1** على مركز chiral = **racemic**، وغالباً مع زيادة بسيطة بالـ inversion (الـ ion pair بيسد جهة).',
        '**SN2** = **inversion**. تجربة Hughes-Ingold: سرعة racemization لـ 2-iodooctane **ضعف** سرعة دخول I-131.'
      ] },
      { h: 'تركيب RX', sl: [64, 68], pts: [
        '**SN1 عوامل إلكترونية** (ثبات الـ carbocation: 3° > 2° > 1° > methyl). **SN2 عوامل فراغية** (methyl > 1° > 2° > 3°).',
        'التفرّع على β بيبطّئ SN2 كتير (neopentyl bromide تقريباً ما بيتفاعل).',
        '**Allylic وbenzylic** cations ثابتة بالرنين: 1° allylic ≈ 2° alkyl، والترتيب بيوصل لـ 3° allylic و3° benzylic كأثبت شي.'
      ] },
      { h: 'المجموعة المغادرة وأثر المذيب', sl: [69, 73], pts: [
        'الأنيون الأثبت (القاعدة المرافقة لحمض قوي) مجموعة مغادرة أحسن: **I⁻ > Br⁻ > Cl⁻ > H₂O >> F⁻ > CH₃COO⁻ > HO⁻ > CH₃O⁻ > NH₂⁻**.',
        '**SN2** أسرع بالـ **polar aprotic**: N₃⁻ + bromide أسرع 5000 مرة بالـ acetonitrile منه بالـ methanol.',
        '**SN1** أسرع بالـ **polar protic** لأنه بيثبّت الأيونين: الماء أسرع 100,000 مرة من الـ ethanol.'
      ] },
      { h: 'إعادة الترتيب والملخص', sl: [74, 79], pts: [
        'بالـ SN1 الـ carbocation بيعيد ترتيب نفسه لأثبت: 2-chloro-3-phenylbutane بيعطي 2-methoxy-2-phenylbutane (hydride shift لـ 3° benzylic).',
        'Methyl و1°: **SN2**. 2°: **SN2** بالـ aprotic مع Nu قوي، و**SN1** بالـ protic مع Nu ضعيف. 3°: **SN1** بس (SN2 مستحيل للتزاحم).',
        'SN2 = inversion، وSN1 = racemization غالباً.'
      ] },
      { h: 'β-Elimination: E1 وE2', sl: [80, 91], pts: [
        'نزع HX أو H₂O من كربونين جنب بعض بيعطي ألكين.',
        '**Zaitsev**: الناتج الأساسي **الألكين الأكثر استبدالاً** (2-bromo-2-methylbutane = 2-methyl-2-butene).',
        '**E1**: خطوتين، carbocation، **Rate = k[RLv]**. **E2**: خطوة وحدة، **Rate = k[RLv][Base]**.',
        'E2 بقاعدة **ضخمة** (tert-butoxide) بيعطي غالباً **الألكين الأقل استبدالاً**.',
        'E2 بيحتاج H والمجموعة المغادرة **anti وcoplanar (180°)**: لهيك cis وtrans 1-chloro-2-isopropylcyclohexane بيعطوا نواتج مختلفة، والـ meso-dibromide بيعطي E بس.',
        '1°: E2 بس. 2° و3°: **E1 مع القواعد الضعيفة** (H₂O، ROH) و**E2 مع القوية** (OH⁻، OR⁻).'
      ] },
      { h: 'الاستبدال مقابل الإزالة', sl: [92, 94], pts: [
        'كتير nucleophiles هم قواعد قوية (OH⁻، RO⁻)، فالاستبدال والإزالة بيتنافسوا.',
        'Methyl: SN2. **1°: SN2** مع Nu جيد/قاعدة ضعيفة (I⁻، CH₃COO⁻)، و**E2 مع القاعدة الضخمة** (potassium tert-butoxide).',
        '**2°**: SN2 لما pKa الحمض المرافق ≤ 11 (I⁻، CH₃COO⁻)، وE2 لما ≥ 11 (OH⁻، EtO⁻)، وSN1/E1 مع Nu ضعيف بمذيب protic.',
        '**3°**: E2 مع القواعد القوية، وSN1/E1 مع الضعيفة. **SN2 ما بيصير أبداً**.'
      ] }
    ]
  },
  {
    id: 'deriv', t: 'مشتقات الأحماض الكربوكسيلية', en: 'Functional derivatives of carboxylic acids', sl: [96, 132], mols: ['acetyl-chloride', 'benzoyl-chloride', 'acetic-anhydride', 'phthalic-anhydride', 'succinic-anhydride', 'acetamide', 'benzamide', 'ethyl-acetate', 'ethyl-benzoate', 'isopentyl-acetate', 'ethyl-acetoacetate', 'acetonitrile', 'benzonitrile', 'aspirin', 'paracetamol'],
    go: [{ s: 'med', ch: 'pen', l: 'استرات prodrug (pivampicillin وأخواتها)' }, { s: 'med', ch: 'ceph', l: 'تحلل 3-acetoxymethyl وcefuroxime axetil' },
      { s: 'med', ch: 'sulfa', l: 'أميد N4 بيتحلل (succinylsulfathiazole)' }, { s: 'med', ch: 'tb', l: 'pyrazinamide: أميد بيصير حمض' },
      { s: 'med', ch: 'prot', l: 'chloramphenicol palmitate وsuccinate' }, { s: 'med2', ch: 'chol', l: 'ACh والـ carbamates وatropine' }, { s: 'med2', ch: 'opioid', l: 'heroin: الأستلة الثنائية' }, { s: 'med2', ch: 'nsaid', l: 'الأسبرين وsalsalate وparacetamol' }],
    secs: [
      { h: 'الأنواع والتسمية', sl: [97, 99], pts: [
        'أربع مشتقات: acid chloride، anhydride، amide، ester (وR ممكن H أو Ar).',
        '**Acid chloride**: -ic acid لـ **-yl chloride** (butanoyl chloride، benzoyl chloride).',
        '**Anhydride**: acid لـ **anhydride** (acetic anhydride، phthalic، maleic anhydride).',
        '**Amide**: لـ **-amide** (butanamide، benzamide). **Ester**: اسم الكحول + **-ate** (methyl butanoate، ethyl benzoate).'
      ] },
      { h: 'Nucleophilic acyl substitution', sl: [100, 102], pts: [
        'خطوتين: الـ Nu بيضيف على الكربونيل (**بطيئة، RDS**) وبيطلع وسيط رباعي غير ثابت، وبعدين المجموعة المغادرة (Cl، OOCR، OR′، NH₂، OH) بتطلع.',
        'الفرق عن الألدهيد والكيتون: هناك **إضافة** بس (ما في مجموعة مغادرة)، وهون **استبدال**.'
      ] },
      { h: 'كلوريدات الأحماض', sl: [103, 109], pts: [
        'التحضير: الحمض + **SOCl₂ أو PCl₃ أو PCl₅**.',
        'التفاعلات: **hydrolysis** = حمض · **ammonolysis** = أميد · **alcoholysis** = إستر · Friedel-Crafts acylation · R₂CuLi · الاختزال.',
        '**Schotten-Baumann**: كلوريدات الأحماض **العطرية أقل نشاطاً** من الأليفاتية، فبنضيف NaOH أو pyridine لنسرّع.',
        '**Friedel-Crafts acylation** + ArH/AlCl₃ = **phenone** (butyryl chloride + toluene = p-methylbutyrophenone)، وما بيصير مع nitrobenzene.',
        '**R′₂CuLi** = **كيتون**. **LiAlH(t-BuO)₃** = **ألدهيد** (الهيدريد H⁻ هو الـ Nu).'
      ] },
      { h: 'الأنهيدريدات', sl: [110, 114], pts: [
        'الاسم: بدّل acid بـ anhydride ("بدون ماء"). سائل ريحته خل لأنه بيتفاعل مع رطوبة الهوا وبيرجع حمض.',
        'التحضير: **acid chloride + حمض (أو ملحه) مع قاعدة** (متماثل أو لا) · **حمضين + P₂O₅** (عامل نازع للماء، **للمتماثل بس**) · **حمض ثنائي** + Ac₂O أو AcCl = حلقي (succinic anhydride).',
        'التفاعلات: hydrolysis (phthalic anhydride = phthalic acid) · alcoholysis (succinic anhydride + EtOH = ethyl hydrogen succinate) · Friedel-Crafts acylation (acetic anhydride + toluene = p-methylacetophenone).'
      ] },
      { h: 'الأميدات', sl: [115, 117], pts: [
        'التحضير غير مباشر: الحمض لـ acid chloride (SOCl₂/PCl₃/PCl₅) وبعدين NH₃. الحمض + NH₃ مباشرة بيعطي **ملح أمونيوم**.',
        '**Hydrolysis**: H₃O⁺ وحرارة بيرجّع الحمض. **SOCl₂** بينزع الماء وبيحوّل الأميد لـ **nitrile**.',
        'البروتينات **polyamides** (peptide bond)، والتحلل بيعطي أحماض أمينية.'
      ] },
      { h: 'الإسترات: التحضير', sl: [118, 122], pts: [
        'من الحمض + الكحول بـ H⁺: **مباشر وعكسي**، بنحرّكه بـ Le Chatelier. من acid chloride أو anhydride: **غير مباشر وما بيرجع**.',
        '**Transesterification**: إستر + كحول ثاني بـ H⁺ أو RONa بيبدّل جزء الكحول. وCH₂N₂ = methyl ester.',
        'ريحة فواكه: isopentyl acetate موز، ethyl butyrate دراق، methyl butyrate أناناس، octyl acetate برتقال.'
      ] },
      { h: 'الإسترات: التفاعلات', sl: [123, 132], pts: [
        '**Hydrolysis** بالحمض أو القاعدة (ethyl benzoate = benzoic acid + ethanol). تجارب ¹⁸O بتثبت إنه بيصير nucleophilic acyl substitution.',
        'ammonolysis = أميد · alcoholysis = إستر ثاني.',
        '**Saponification**: الدهون (triglycerides) + NaOH = glycerol + **صابون**.',
        '**Grignard**: إضافتين، أول وحدة بتعطي كيتون والثانية **كحول ثالثي** (methyl butanoate + PhMgBr = 1,1-diphenyl-1-butanol).',
        'الاختزال: H₂/Ni **ما بيتفاعل** · H₂ مع CuO/CuCr₂O₄ (150°، 5000 psi) بيعطي كحولين (**catalytic**) · **LiAlH₄** = RCH₂OH + R′OH (**chemical**).',
        '**Claisen condensation**: إسترين (أو إستر وكربونيل ثاني) بقاعدة قوية (NaOEt) = **β-keto ester**. أول خطوة الـ ethoxide بياخذ H من α وبيطلع enolate.',
        '**Dieckmann**: Claisen **داخل نفس الجزيء** (إستر بطرفين) = β-keto ester حلقي **5 أو 6** (diethyl adipate = ethyl 2-oxocyclopentanecarboxylate).'
      ] }
    ]
  },
  {
    id: 'carb1', t: 'الألدهيدات والكيتونات: التسمية والتحضير', en: 'Aldehydes & ketones I', sl: [133, 158], mols: ['formaldehyde', 'acetaldehyde', 'benzaldehyde', 'acetone', '2-butanone', 'acetophenone', 'benzophenone', 'cyclohexanone', 'toluene'],
    secs: [
      { h: 'التسمية والخصائص', sl: [134, 137], pts: [
        '**الألدهيد**: أطول سلسلة فيها الكربونيل، شيل e وحط **-al**. الـ CHO رقم 1 دايماً فما بنكتب رقم (butanal، 2-methylpropanal، methanal، ethanal).',
        '**الكيتون**: **-one** ورقم للكربونيل بأصغر رقم (2-butanone، 3-pentanone، 2-pentanone).',
        'الكربونيل sp2 و120°، قطبي **بدون روابط هيدروجينية** بين جزيئاته. ما بيذوب بالماء إلا 4 كربونات وأقل.'
      ] },
      { h: 'تحضير الألدهيدات', sl: [138, 144], pts: [
        '**أكسدة الكحول الأولي**: K₂Cr₂O₇ بظروف خاصة أو **PCC** (pyridinium chlorochromate). المؤكسدات التانية بتكمّل لحمض.',
        '**أكسدة methylaromatics**: CrO₃/(CH₃CO)₂O بيعطي geminal diacetate، وH₂O/H⁺ بيعطي ArCHO. **للعطري بس** (p-bromobenzaldehyde، p-anisaldehyde).',
        '**اختزال acid chloride** بـ **LiAlH(O-t-Bu)₃** (isovaleryl chloride = isovaleraldehyde).'
      ] },
      { h: 'تحضير الكيتونات', sl: [145, 150], pts: [
        '**أكسدة الكحول الثانوي**: NaOCl (cyclohexanol = cyclohexanone) أو K₂Cr₂O₇ (isopropyl alcohol = acetone).',
        '**Friedel-Crafts acylation**: RCOCl/AlCl₃ + ArH، **كيتونات عطرية بس**، و**ما بيشتغل على حلقة مثبّطة** (nitrobenzene ما بيتفاعل، بس m-nitrobenzoyl chloride + benzene بيشتغل).',
        'الآلية: AlCl₃ بيعمل **acylium ion** (R–C≡O⁺)، وهو الـ electrophile اللي بيهاجم الحلقة (EAS).',
        '**R₂CuLi + acid chloride** (isobutyryl chloride + lithium diethylcuprate = 2-methyl-3-pentanone).'
      ] },
      { h: 'ملخص وتمارين', sl: [151, 158], pts: [
        'الألدهيد: أكسدة 1° · أكسدة Ar–CH₃ (عطري بس) · اختزال acid chloride. الكيتون: أكسدة 2° · Friedel-Crafts (عطري بس) · R₂CuLi + acid chloride.',
        'benzaldehyde بثلاث طرق: أكسدة benzyl alcohol · toluene بـ CrO₃/Ac₂O · benzoyl chloride + LiAlH(O-t-Bu)₃.',
        'benzophenone بثلاث طرق: أكسدة الكحول الثانوي بـ NaOCl · benzoyl chloride + benzene/AlCl₃ · benzoyl chloride + Ph₂CuLi.'
      ] }
    ]
  },
  {
    id: 'carb2', t: 'الإضافة النيوكليوفيلية على الكربونيل', en: 'Aldehydes & ketones II: nucleophilic addition', sl: [159, 202], mols: ['acetone-cyanohydrin', 'acetaldehyde', 'acetone', 'cyclohexanone', 'acetophenone', 'benzonitrile'],
    go: [{ s: 'med', ch: 'synth', l: 'methenamine وformaldehyde' }, { s: 'med', ch: 'prot', l: 'ketal الـ erythromycin بالحمض' }],
    secs: [
      { h: 'الخصائص الفيزيائية', sl: [160, 163], pts: [
        'الكربونيل قطبي، فدرجة الغليان **أعلى من الهيدروكربونات** بنفس الوزن، و**أقل من الكحولات** لأنه ما في رابطة هيدروجينية قوية بين الجزيئات.',
        'تمرين الشرائح: 1-pentanol أعلى من pentanal، و2-pentanol أعلى من 2-pentanone، وpentanal أعلى من pentane.'
      ] },
      { h: 'التحضير (مراجعة وإضافات)', sl: [164, 173], pts: [
        'PCC بيأكسد الكحول الأولي لألدهيد. **LiAlH₄** بيختزل الحمض لآخر الطريق (كحول أولي) لأن الألدهيد بيختزل بسهولة.',
        'مختزلات أضعف وأضخم: **LiAlH(O-t-Bu)₃** للـ acyl chlorides (−78 °C)، و**DIBAL-H** للـ **esters والـ nitriles** (−78 °C) = ألدهيد.',
        'الكيتونات: ozonolysis للألكينات · Friedel-Crafts · أكسدة الكحول الثانوي.',
        'من الألكاين: **HgSO₄/H₂SO₄** بيعطي **enol** (vinylic alcohol) بيتحول لكيتون (**keto-enol tautomerization**، بالحمض). ethyne = acetaldehyde، propyne = acetone.'
      ] },
      { h: 'الآلية العامة', sl: [174, 178], pts: [
        'أهم تفاعل للكربونيل: **الإضافة النيوكليوفيلية**. الكربون مسطّح ومكشوف من فوق وتحت، وعليه شحنة موجبة جزئية، والأكسجين سالب فالحمض بيساعد.',
        '**Nu قوي**: بيضيف مباشرة وبيطلع alkoxide رباعي، وبعدين protonation.',
        '**بالحمض**: الأكسجين بياخذ بروتون (oxonium) فالكربون بيصير أنشط، والـ Nu الضعيف بيضيف.',
        '**الألدهيد أنشط من الكيتون**: فراغياً (أقل تزاحم) وإلكترونياً (الكيتون فيه ألكيلين مانحين فكربونه أقل موجبية).'
      ] },
      { h: 'الكحولات: hemiacetal وacetal', sl: [179, 183], pts: [
        '**Hemiacetal**: OH و-OR **على نفس الكربون**، غالباً غير ثابت ما بنعزله. الكيتونات بتعمل نفس الشي.',
        'بيتحفّز بالحمض (protonation للكربونيل أول) وبالقاعدة (الـ alkoxide بيهاجم).',
        'Hemiacetal + كحول ثاني بالحمض = **acetal** + ماء (مثلاً ethanol + acetaldehyde).'
      ] },
      { h: 'مشتقات الأمونيا', sl: [184, 187], pts: [
        'أمين أولي RNH₂ = **imine** (C=N، ممكن E وZ)، بالحمض: aminoalcohol، وبعدين نزع ماء بيعطي iminium.',
        '**Hydroxylamine** = **oxime** (acetaldehyde = acetaldoxime). **Hydrazine** = **hydrazone**، وكمان phenylhydrazine و2,4-DNP وsemicarbazide.',
        '**Wolff-Kishner**: الـ hydrazone بقاعدة وحرارة بيعطي **CH₂ + N₂** (propiophenone = propylbenzene بـ NaOH بالـ triethylene glycol 200 °C).'
      ] },
      { h: 'HCN والسيانوهيدرين', sl: [188, 189], pts: [
        'HCN بيضيف = **cyanohydrin** (بخزانة شفط فعّالة!). الكيتونات المزدحمة جداً ما بتتفاعل.',
        'التحلل بـ HCl/H₂O = **α-hydroxy acid**، وبـ H₂SO₄ 95% ساخن = حمض α,β-غير مشبع، و**LiAlH₄** = **β-amino alcohol**.'
      ] },
      { h: 'تفاعل Wittig', sl: [190, 193], pts: [
        'ألدهيد أو كيتون + **phosphorus ylide** (phosphorane) = **ألكين + triphenylphosphine oxide**.',
        'الـ **ylide**: جزيء متعادل فيه كربون سالب جنب ذرة موجبة. بيتحضّر من **Ph₃P + هاليد ألكيل** (ملح phosphonium) وبعدين قاعدة قوية (C₆H₅Li).',
        'الآلية: الكربون السالب بيهاجم الكربونيل (الكربونيل هو الـ electrophile) = betaine، وبعدين **oxaphosphetane**، وبيتفكك لألكين + Ph₃P=O.'
      ] },
      { h: 'الفلزات العضوية والهيدريد والأكسدة', sl: [194, 202], pts: [
        'Grignard وorganolithium وsodium alkynides + ألدهيد أو كيتون = كحولات متنوعة (كيتون + Grignard = **كحول ثالثي**).',
        'الهيدريد (LiAlH₄، NaBH₄) = كحول: الألدهيد بيعطي أولي والكيتون **ثانوي**.',
        '**الألدهيدات بتتأكسد أسهل بكتير من الكيتونات**: KMnO₄/OH⁻ أو Ag₂O/OH⁻ ثم H₃O⁺ = حمض.',
        '**Baeyer-Villiger**: peroxy acid بيحوّل الكيتون لـ **إستر** (acetophenone = phenyl acetate، الفينيل هو اللي بينتقل).'
      ] }
    ]
  },
  {
    id: 'aldol', t: 'تفاعلات الـ aldol', en: 'Aldehydes & ketones III: aldol reactions', sl: [203, 240], mols: ['acetaldehyde', 'aldol', 'crotonaldehyde', 'benzaldehyde', 'acetone', 'benzalacetone', 'methyl-vinyl-ketone', 'acetylacetone', 'iodoform'],
    secs: [
      { h: 'حموضة α-H والـ enolate', sl: [204, 210], pts: [
        'الهيدروجين على الكربون جنب الكربونيل (**α**) حمضي، لأن الكربونيل ساحب والأنيون (**enolate**) مستقر بالرنين: الشحنة على الكربون والأكسجين.',
        'الـ enolate لما ياخذ بروتون على الأكسجين بيعطي **enol**، وعلى الكربون بيعطي **keto**.',
        '**Keto-enol tautomers**: constitutional isomers بيتحولوا لبعض بآثار حمض أو قاعدة (**tautomerization**).',
        '**β-dicarbonyl** (كربونيلين بينهم CH₂ وحدة): نسبة الـ enol أعلى بكتير بسبب الرنين والرابطة الهيدروجينية الحلقية.'
      ] },
      { h: 'الهلجنة وتفاعل Haloform', sl: [211, 217], pts: [
        'الكيتون اللي عليه α-H بيتفاعل مع الهالوجين **بالاستبدال على α** بالحمض أو القاعدة.',
        '**بالقاعدة**: نزع α-H (بطيء) = enolate، وبيهاجم X₂. **بالحمض**: بيمر بالـ enol.',
        '**Haloform**: methyl ketone + X₂ بالقاعدة = هلجنة متعددة على الـ CH₃ (كل هالوجين بيخلي الباقي أحمض)، وبعدين بينكسر = carboxylate + **haloform** (مع I₂ = **CHI₃** راسب أصفر).',
        'فايدته: تحويل **methyl ketones لأحماض كربوكسيلية**.'
      ] },
      { h: 'تفاعل الـ aldol', sl: [218, 223], pts: [
        'acetaldehyde + NaOH مخفف بالبرد = **3-hydroxybutanal** (aldol = ألدهيد + كحول).',
        'الآلية: OH⁻ بياخذ α-H = enolate، الـ enolate بيهاجم كربونيل جزيء ثاني = alkoxide، وبعدين بياخذ بروتون من الماء.',
        'بالتسخين بيصير **نزع ماء** = **2-butenal (crotonaldehyde)**، سهل لأن α-H حمضي والناتج روابطه **متبادلة (conjugated)**.',
        'عام للألدهيدات **اللي عليها α-H** (propanal = 3-hydroxy-2-methylpentanal)، والكيتونات كمان (acetone 80%).'
      ] },
      { h: 'الـ aldol المتقاطع وClaisen-Schmidt', sl: [224, 231], pts: [
        '**Crossed aldol**: مركبين كربونيل مختلفين. إذا الاثنين عليهم α-H بيطلع **خليط 4 نواتج** (acetaldehyde + propanal).',
        'بيصير عملي لما **واحد ما عليه α-H** (benzaldehyde، formaldehyde): بنحطه بالقاعدة ونضيف التاني شوي شوي.',
        '**Claisen-Schmidt**: كيتون + ألدهيد عطري بـ NaOH (benzaldehyde + acetone = **benzalacetone**، + acetophenone = benzalacetophenone). نزع الماء سهل لأن الرابطة متبادلة مع الكربونيل والـ benzene.'
      ] },
      { h: 'الحلقات وإضافة Michael', sl: [232, 240], pts: [
        '**Aldol داخل الجزيء** بيعمل حلقات **5 و6**، والـ enolate من جهة الكيتون بيهاجم الألدهيد (أنشط). الحلقة الخماسية أسهل بكتير من السباعية.',
        'المركبات **α,β-غير المشبعة**: إضافة بسيطة (على C=O) أو **conjugate addition** (على كربون β).',
        'الـ Nu القوي (Grignard) بيفضّل البسيطة (72% مقابل 20%)، والضعيف بيفضّل الـ conjugate.',
        '**Michael addition** = conjugate addition لـ enolate. **Robinson annulation** = Michael + aldol condensation = حلقة جديدة (2-methyl-1,3-cyclohexanedione + methyl vinyl ketone).'
      ] }
    ]
  },
  {
    id: 'arom', t: 'المركبات العطرية وتفاعلاتها', en: 'Aromatic compounds', sl: [241, 324], mols: ['benzene', 'toluene', 'aniline', 'anisole', 'nitrobenzene', 'benzenesulfonic-acid', 'bromobenzene', 'p-xylene', 'naphthalene', 'pyridine', 'pyrrole', 'furan', 'thiophene', 'p-nitrotoluene', 'nitrofurantoin', 'coumarin', 'benzoic-acid', 'acetophenone'],
    go: [{ s: 'med', ch: 'sulfa', l: 'حلقة السلفا وحلقة pyrimidine' }, { s: 'med', ch: 'synth', l: 'nitrofurantoin (مثال بالشرائح)' }, { s: 'med', ch: 'tb', l: 'حلقة pyridine بالـ isoniazid' }, { s: 'med2', ch: 'hist', l: 'الهستامين والحلقات غير المتجانسة' }, { s: 'med2', ch: 'nsaid', l: 'الـ fenamates: ortho وmeta وpara' }],
    secs: [
      { h: 'الاكتشاف والتسمية', sl: [242, 251], pts: [
        'Faraday عزل الـ benzene 1825، وMitscherlich حضّره 1834 من benzoic acid + CaO. C₆H₆ درجة نقص الهيدروجين **4**.',
        'بادئة + benzene (bromobenzene، nitrobenzene)، أو أسماء شائعة: **toluene، phenol، aniline، benzenesulfonic acid، anisole، benzoic acid، acetophenone**.',
        'بديلين: **ortho (1,2)، meta (1,3)، para (1,4)**. الـ dimethylbenzenes = **xylenes**.',
        'أكثر من بديلين: أرقام بأصغر مجموع وترتيب أبجدي (4-bromo-1-chloro-2-fluorobenzene). البديل اللي بيعطي اسم أساسي بياخذ 1 (3,5-dichlorophenol).',
        'C₆H₅ = **phenyl**، وC₆H₅CH₂ = **benzyl (Bn)**.'
      ] },
      { h: 'ثبات الـ benzene وتركيبه', sl: [252, 257], pts: [
        'الـ benzene **ما بيعمل إضافة**: لا مع Br₂/CCl₄ ولا OsO₄ ولا H⁺/H₂O، وH₂/Ni بس بحرارة وضغط عالي. بيعمل **استبدال** (Br₂/FeBr₃).',
        'Kekulé (1865): روابط مفردة ومزدوجة متبادلة. بس ما في أيزومرين لـ 1,2-dibromobenzene.',
        'مسطّح، كل الكربونات **sp2**، وغيمة π فوق وتحت الحلقة. كل الروابط **1.39 Å** (بين المفردة 1.54 والمزدوجة 1.34) = **رنين** وثبات إضافي.'
      ] },
      { h: 'قاعدة Hückel', sl: [258, 265], pts: [
        'حلقة مفردة **مسطّحة** وكل ذرة فيها p orbital، وفيها **(4n + 2) إلكترون π** (2، 6، 10، 14) = **عطرية**.',
        'cycloheptatrienyl cation (6π) عطري، والأنيون (8π) **antiaromatic**. cyclobutadiene (4π) antiaromatic، والـ benzene عطري.',
        'عطري: طاقة π أقل من السلسلة المفتوحة · nonaromatic: نفسها · antiaromatic: أعلى.',
        '**Heterocycles**: pyridine (زي الـ benzene)، **pyrrole، furan، thiophene** (زي cyclopentadienyl anion)، وpurine وpyrimidine. أمثلة بالشرائح: penicillin، serotonin، **nitrofurantoin**، Viagra.'
      ] },
      { h: 'الاختزال', sl: [269, 270], pts: [
        'H₂/Ni: الـ benzene لـ cyclohexadiene **بطيء**، وبعدين بسرعة لـ cyclohexene ثم cyclohexane.',
        '**Birch**: Na/NH₃/EtOH = **1,4-cyclohexadiene**.'
      ] },
      { h: 'الاستبدال الإلكتروفيلي العطري (EAS)', sl: [267, 286], pts: [
        'H بيتبدل بـ E⁺: الـ electrophile بيهاجم إلكترونات π (**بطيء، RDS**) = **arenium ion**، وبعدين بيطلع H⁺.',
        '**الهلجنة**: لازم **حمض لويس** (FeBr₃) يعمل Br⁺. النشاط F₂ > Cl₂ > Br₂ > I₂.',
        '**النترتة**: HNO₃ مع H₂SO₄ المركّز بيعمل **nitronium ion (NO₂⁺)**.',
        '**السلفنة**: H₂SO₄ مدخّن، الـ electrophile **SO₃**، والتفاعل عكسي.',
        '**Friedel-Crafts alkylation** (RCl/AlCl₃، carbocation) و**acylation** (RCOCl أو anhydride، acylium) = aryl ketone.',
        'Friedel-Crafts **ضعيف** مع المجموعات الساحبة القوية (NO₂، NR₃⁺، COOH، COR، CF₃، SO₃H) ومع **NH₂ وNHR وNR₂**.'
      ] },
      { h: 'البدائل: النشاط', sl: [287, 302], pts: [
        '**EDG** بتزيد كثافة الإلكترونات فبتسرّع EAS، و**EWG** بتبطّئه.',
        'منشّطة قوية o,p: **NH₂، NR₂، OH، O⁻** · متوسطة: NHCOR، OR · ضعيفة: **R (ألكيل)**، Ph.',
        'مثبّطة ضعيفة **o,p: الهالوجينات** · متوسطة **m**: COOR، COR، CHO، COOH، SO₃H، CN · قوية **m**: CF₃، CCl₃، **NO₂**، NR₃⁺.',
        'المانحة بتشتغل بالرنين (OR، NR₂) أو بالـ inductive الموجب (CH₃). الرنين أقوى لما الذرة المرتبطة بالحلقة من دورة الكربون.',
        'أمثلة: نترتة toluene: o 59% · p 37% · m 4%. نترتة nitrobenzene: **m 93%**.'
      ] },
      { h: 'التوجيه (o,p أو m)', sl: [303, 318], pts: [
        '**Meta directors** (EWG غير الهالوجين): الهجوم على o وp بيحط الشحنة الموجبة على الكربون المرتبط بالساحبة (CF₃ مثلاً)، وهاد كتير غير ثابت، فبيطلع **meta**.',
        '**o,p directors** (EDG): بيعطوا تركيب رنين إضافي (زوج OCH₃ الحر)، فبيطلع o وp.',
        '**الهالوجينات**: الـ inductive السالب أقوى من الرنين = **مثبّطة**، بس الرنين بيعطي تركيب إضافي = **o,p**.',
        'الألكيل: الـ carbocation الثالثي بالهجوم على o وp أثبت.'
      ] },
      { h: 'التطبيقات التصنيعية', sl: [319, 323], pts: [
        '**الترتيب مهم**: لتحضير o وp-nitrotoluene بنعمل الميثيل (CH₃Cl/AlCl₃) **أول**، وبعدين النترتة. لو نترتنا أول، NO₂ بتوجّه meta وكمان بتمنع Friedel-Crafts.',
        'بحلقة فيها بديلين: **المانحة بتغلب الساحبة**، ومع مانحتين **الأقوى بتحدد**.',
        'الاستبدال **بين بديلين meta** نادر إذا في مكان ثاني فاضي (1-bromo-3-chlorobenzene: 62%، 37%، 1%).'
      ] }
    ]
  }
];
