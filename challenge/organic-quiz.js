/* PharmaDuck — الكيمياء العضوية: texts for the key parts + the "spot the difference" questions of the 3D section (2026-12-01)
   Every text comes from the course slides (Pharmaceutical Organic Chemistry 1, 2026), the same facts as organic-notes.js.
   Same format as medchem-quiz.js:
   PD_ORG_FAMS  tabs of the viewer = the chapters (ids match "fam" in apps/web/molecules/organic/meta.json and the ids of organic-notes.js)
   PD_ORG_FEAT  part id -> { l: label, t: explanation, tap: false = not used in the "tap the part" game }
                (part ids come from org_parts() in scripts/pack-molecules.py --org, stored in organic-data.js)
   PD_ORG_OVR   'molecule id:part id' -> { l, t } text that replaces the general one for that molecule
   PD_ORG_PAIRS two molecules side by side (k: 'diff'). a, b = molecule ids; q = question; o = options; c = right option;
                why = explanation; hl = parts to light up on each molecule when the answer is shown.
   R/S of every chiral carbon below was checked with RDKit from the PubChem 3D records. */
window.PD_ORG_FAMS = [
  ['alkanes', 'الألكانات'], ['cyclo', 'الحلقية'], ['alkenes', 'الألكينات'], ['alkynes', 'الألكاينات'], ['alcohols', 'الكحولات والفينولات'],
  ['halides', 'الهاليدات'], ['ethers', 'الإيثرات والثيولات'], ['stereo', 'الفراغية'], ['basics', 'أساسيات']
];

window.PD_ORG_FEAT = {
  chiral: { l: 'الكربون الـ chiral', t: 'كربون sp3 عليه 4 مجموعات مختلفة. رتّب الأولويات بـ CIP (العدد الذري الأعلى أولاً)، خلّي الرابع لورا، وامشي 1 → 2 → 3: مع عقارب الساعة R، وعكسها S.' },
  cc2: { l: 'الرابطة المزدوجة C=C', t: 'كربونين sp2، والرابطة π بتمنع الدوران، فبيطلع cis/trans (أو E/Z). كل رابطة مزدوجة بتنحسب 1 بدرجة عدم التشبع.' },
  cc3: { l: 'الرابطة الثلاثية C≡C', t: 'كربون sp خطّي (180°). الثلاثية بتنحسب 2 بدرجة عدم التشبع. الـ H على الألكاين الطرفي حمضي: NaNH₂ بيشيله وبيطلع acetylide.' },
  ring3: { l: 'الحلقة الثلاثية', t: 'زاوية الرابطة 60° بدل 109.5°، فهي أكبر angle strain بين الحلقات.' },
  ring4: { l: 'الحلقة الرباعية', t: 'زاوية 90°، شدّ عالي. نفس فكرة حلقة β-لاكتام المشدودة بالبنسلينات.' },
  ring5: { l: 'الحلقة الخماسية', t: 'زاوية 108°، قريبة من 109.5°، فشدّها قليل.' },
  ring6: { l: 'الحلقة السداسية', t: 'بتاخذ شكل chair فما فيها شدّ تقريباً. لفّ الجزيء وشوف الكرسي.' },
  arom: { l: 'الحلقة العطرية', t: 'حلقة benzene كربوناتها sp2. بتنحسب 4 بدرجة عدم التشبع (حلقة + 3 روابط مزدوجة).' },
  oh1: { l: 'OH أولي (1°)', t: 'كربون الـ OH عليه مجموعة R وحدة. PCC بيأكسده لألدهيد، والمؤكسدات القوية لحمض كربوكسيلي. نزع الماء منه صعب جداً.' },
  oh2: { l: 'OH ثانوي (2°)', t: 'كربون الـ OH عليه مجموعتين R. بيتأكسد لكيتون، وبينزع الماء بظروف قوية (75% H₂SO₄، 100 °C).' },
  oh3: { l: 'OH ثالثي (3°)', t: 'كربون الـ OH عليه 3 مجموعات R. ما بيتأكسد لأن ما عليه C–H، وبينزع الماء بسهولة لأن الـ carbocation ثابت.' },
  phoh: { l: 'OH الـ phenol', t: 'OH على حلقة عطرية (sp2). pKa ~10، أحمض من الكحول (~16) بسبب رنين الـ phenoxide، فبيتفاعل مع NaOH والكحول لأ.' },
  cx: { l: 'رابطة C–X (الهالوجين)', t: 'الكربون عليه شحنة جزئية موجبة، فالـ nucleophile بيحل مكان الهالوجين (SN2 أو SN1)، ومع قاعدة قوية بيصير إزالة (E2 أو E1).' },
  ether: { l: 'أكسجين الإيثر', t: 'R–O–R′. تفاعله الوحيد بالشرائح الكسر بـ HBr أو HI، وبيعطي كحول وهاليد.' },
  epox: { l: 'حلقة الإيبوكسيد', t: 'إيثر حلقي ثلاثي. بينفتح بالحمض أو بالقاعدة، وبالقاعدة الـ nucleophile بيهاجم الكربون الأقل ازدحاماً.' },
  sh: { l: 'الثيول (SH)', t: 'R–SH. لما يتأكسد بيعمل جسر disulfide (S–S)، زي بالبروتينات.' },
  sulfide: { l: 'السلفيد (C–S–C)', t: 'R–S–R′. H₂O₂ بيأكسده لـ sulfoxide، والـ peroxyacid بيكمّل لـ sulfone.' },
  sulfoxide: { l: 'السلفوكسيد (S=O)', t: 'R₂SO: ناتج أكسدة السلفيد بـ H₂O₂. أكسدة أكثر بتعطي sulfone (R₂SO₂).' },
  ketone: { l: 'الكيتون (C=O)', t: 'كربونيل بين كربونين. بيطلع من أكسدة كحول ثانوي، وNaBH₄ أو LiAlH₄ بيرجّعه كحول ثانوي.' },
  cooh: { l: 'الحمض الكربوكسيلي (COOH)', t: 'بيطلع من أكسدة الكحول الأولي بمؤكسد قوي. LiAlH₄ بس بيختزله لكحول أولي، وNaBH₄ ما بيكفي.' },
  ester: { l: 'الإستر (COO–R)', t: 'LiAlH₄ بيختزله لكحول أولي (NaBH₄ ما بيكفي). الـ C=O بتنحسب 1 بدرجة عدم التشبع.' },
  amide: { l: 'C=O جنب نيتروجين (amide)', t: 'كربونيل مربوط بنيتروجين. الـ C=O بتنحسب 1 بدرجة عدم التشبع.', tap: false },
  amine: { l: 'نيتروجين الأمين', t: 'نيتروجين sp3. بقانون درجة عدم التشبع بنضيف عدد الـ N: (2C + 2 + N − H − X) ÷ 2.' },
  nitro: { l: 'مجموعة النيترو (NO₂)', t: 'ساحبة للإلكترونات، فبتثبّت الـ phenoxide وبتزيد حموضة الـ phenol.' }
};

window.PD_ORG_OVR = {
  'methanol:oh1': { l: 'OH الـ methanol', t: 'أبسط كحول: OH على كربون sp3 ما عليه ولا مجموعة R.' },
  'glucose:oh1': { l: 'OH الأولي (C-6)', t: 'الـ OH على C-6 أولي. كثرة الـ OH بتزيد الذوبان بالماء: الـ glucose بيذوب أكثر من الـ hexanol.' },
  'glucose:oh2': { l: 'OH الثانوية', t: 'الـ glucose فيه 5 OH، والرابطة الهيدروجينية بتزيد ذوبانه بالماء.' },
  '18-crown-6:ether': { l: 'الأكسجينات الستة', t: 'Crown ether: الأكسجينات بتمسك أيون K⁺ بالنص (host-guest)، فبيشتغل phase transfer catalyst.' },
  'mdma:ether': { l: 'أكسجين الإيثر (methylenedioxy)', t: 'أكسجينين إيثر بحلقة خماسية ملتصقة بالـ benzene.' },
  'thc:ether': { l: 'أكسجين الإيثر بالحلقة', t: 'إيثر حلقي (R–O–R′) جوّا نظام الحلقات.' },
  'l-alanine:chiral': { l: 'الكربون الـ chiral (S)', t: '(S)-alanine هو الطبيعي. الأولويات: NH₂ > COOH > CH₃، والـ H لورا.' },
  'd-alanine:chiral': { l: 'الكربون الـ chiral (R)', t: 'هون الكربون (R): صورة مرآة للـ (S)-alanine الطبيعي.' },
  'l-lactic-acid:chiral': { l: 'الكربون الـ chiral (S)', t: '(S)-(+)-lactic acid بيلف الضوء +2.6°. الأولويات: OH > COOH > CH₃.' },
  'd-lactic-acid:chiral': { l: 'الكربون الـ chiral (R)', t: '(R)-(−)-lactic acid بيلف الضوء −2.6°. R/S ما إلها علاقة بإشارة الدوران.' },
  'l-tartaric-acid:chiral': { l: 'المركزين الـ chiral (R,R)', t: 'المركزين R. ما فيه مستوى تماثل، فالجزيء chiral وبيلف الضوء.' },
  'meso-tartaric-acid:chiral': { l: 'المركزين الـ chiral (R وS)', t: 'مركز R ومركز S، ومستوى تماثل بيمر بالنص، فالجزيء meso: achiral وما بيلف الضوء.' },
  's-carvone:chiral': { l: 'الكربون الـ chiral (S)', t: '(S)-(+)-carvone ريحته كراوية.' },
  'r-carvone:chiral': { l: 'الكربون الـ chiral (R)', t: '(R)-(−)-carvone ريحته نعنع.' },
  'epinephrine:chiral': { l: 'الكربون الـ chiral (R)', t: 'الـ epinephrine الطبيعي (R). الإنزيمات بتميّز بين الـ enantiomers (three-point binding).' },
  'tryptophan:chiral': { l: 'الكربون الـ chiral (S)', t: 'حمض أميني طبيعي (S)، زي الـ alanine.' },
  's-ibuprofen:chiral': { l: 'الكربون الـ chiral (S)', t: 'S هو اللي بيثبّط COX.' },
  'ibuprofen:chiral': { l: 'الكربون الـ chiral', t: 'الدواء racemic (50% R + 50% S). الموديل بيعرض شكل R بس، وهو الأضعف، وبعضه بيتحول لـ S بالجسم.' },
  'thalidomide:chiral': { l: 'الكربون الـ chiral', t: 'R مهدّئ وS teratogen، وبيتحولوا لبعض بالجسم. الموديل بيعرض شكل R بس.' },
  'mdma:chiral': { l: 'الكربون الـ chiral', t: 'MDMA racemic. الموديل بيعرض شكل R بس.' },
  'thc:chiral': { l: 'المركزين الـ chiral', t: 'مركزين chiral (6aR,10aR)، فالعدد الأقصى للـ stereoisomers 2² = 4.' },
  'cocaine:chiral': { l: 'المراكز الـ chiral الأربعة', t: '4 مراكز chiral، فالعدد الأقصى للـ stereoisomers 2⁴ = 16.' },
  'cholesterol:chiral': { l: 'المراكز الـ chiral الثمانية', t: '8 مراكز chiral، فالعدد الأقصى 2⁸ = 256، والطبيعة بتعمل واحد بس منهم.' },
  'glucose:chiral': { l: 'المراكز الـ chiral', t: 'D-glucose بالشكل المفتوح: 2R، 3S، 4R، 5R. بالحلقة بيصير الكربون الـ anomeric مركز خامس (α أو β)، وهو مش محدد بهالسجل.' }
};

window.PD_ORG_PAIRS = [
  { k: 'diff', a: 'cis-2-butene', b: 'trans-2-butene', q: 'شو العلاقة بين الجزيئين؟',
    o: ['geometric isomers (cis/trans): الميثيلين بنفس الجهة بـ«أ» وبجهتين بـ«ب»', 'constitutional isomers: الرابطة المزدوجة بمكان مختلف', 'enantiomers: صورة مرآة لبعض', 'نفس الجزيء بس ملفوف'], c: 0,
    why: 'الرابطة π بتمنع الدوران حوالين C=C، فما بنقدر نلف «أ» ليصير «ب». الأولويتين العاليتين (CH₃) بنفس الجهة = Z (cis)، وبجهتين = E (trans). الـ cis-trans نوع من الـ diastereomers.', hl: { a: ['cc2'], b: ['cc2'] } },
  { k: 'diff', a: 'butane', b: 'isobutane', q: 'الاثنين C4H10. شو العلاقة بينهم؟',
    o: ['constitutional isomers: ترتيب ارتباط مختلف', 'stereoisomers: نفس الارتباط واتجاه مختلف', 'enantiomers', 'نفس الجزيء'], c: 0,
    why: 'Constitutional isomers: نفس الصيغة وترتيب ارتباط مختلف. «أ» سلسلة مستقيمة و«ب» متفرّع (2-methylpropane).' },
  { k: 'diff', a: 'l-alanine', b: 'd-alanine', q: 'شو العلاقة بين الجزيئين؟',
    o: ['enantiomers: صور مرآة ما بتنطبق', 'diastereomers', 'meso: نفس الجزيء', 'constitutional isomers'], c: 0,
    why: '«أ» (S)-alanine الطبيعي و«ب» (R). نفس الروابط بالضبط، بس الكربون الـ chiral مقلوب، فهم صور مرآة ما بتنطبق على بعض.', hl: { a: ['chiral'], b: ['chiral'] } },
  { k: 'diff', a: 'l-lactic-acid', b: 'd-lactic-acid', q: 'الجزيء «أ» بيلف الضوء المستقطب +2.6°. كم بيلفه «ب»؟',
    o: ['−2.6°', '+2.6°', 'صفر', '+5.2°'], c: 0,
    why: 'الـ enantiomers بيلفوا الضوء بنفس المقدار وبعكس الاتجاه: (S)-(+) +2.6° و(R)-(−) −2.6°. وR/S ما بتقلك اتجاه الدوران.', hl: { a: ['chiral'], b: ['chiral'] } },
  { k: 'diff', a: 'l-tartaric-acid', b: 'meso-tartaric-acid', q: 'الاثنين فيهم مركزين chiral. أيهم ما بيلف الضوء المستقطب؟',
    o: ['«ب»، لأنه meso فيه مستوى تماثل', '«أ»، لأن مراكزه (R,R)', 'الاثنين ما بيلفوا', 'الاثنين بيلفوا بنفس المقدار'], c: 0,
    why: '«ب» meso: مركز R ومركز S ومستوى تماثل بالنص، فهو achiral. «أ» (R,R) ما فيه مستوى تماثل، فهو chiral وبيلف الضوء. والعلاقة بينهم diastereomers.', hl: { a: ['chiral'], b: ['chiral'] } },
  { k: 'diff', a: 's-carvone', b: 'r-carvone', q: 'واحد ريحته كراوية والتاني نعنع. شو العلاقة بينهم؟',
    o: ['enantiomers', 'constitutional isomers', 'cis/trans isomers', 'نفس الجزيء'], c: 0,
    why: 'نفس الذرات والروابط والكربون الـ chiral مقلوب: (S)-(+) كراوية و(R)-(−) نعنع. الجسم بيميّز بين الـ enantiomers.', hl: { a: ['chiral'], b: ['chiral'] } },
  { k: 'diff', a: 'ibuprofen', b: 's-ibuprofen', q: 'الموديل «أ» شكل (R) و«ب» شكل (S). أيهم بيثبّط COX؟',
    o: ['«ب» (S)', '«أ» (R)', 'الاثنين بنفس القوة', 'ولا واحد'], c: 0,
    why: 'S هو اللي بيثبّط COX وR أضعف بكتير. الدواء بينباع racemic، وبعض R بيتحول لـ S بالجسم.', hl: { a: ['chiral'], b: ['chiral'] } },
  { k: 'diff', a: '4-nitrophenol', b: 'p-cresol', q: 'أيهم أحمض؟',
    o: ['«أ»، لأن NO₂ ساحبة وبتثبّت الـ phenoxide', '«ب»، لأن CH₃ مانحة للإلكترونات', 'نفس الحموضة', 'ولا واحد حمضي'], c: 0,
    why: 'على الـ phenol، المجموعة الساحبة (NO₂) بتزيد الحموضة والمانحة (CH₃) بتقللها. p-nitrophenol أحمض من p-methylphenol.', hl: { a: ['nitro'], b: ['phoh'] } },
  { k: 'diff', a: 'propene', b: 'propyne', q: 'أيهم أحمض؟',
    o: ['«ب»، لأن كربون الـ sp فيه 50% صفة s', '«أ»، لأن الرابطة المزدوجة أضعف', 'نفس الحموضة', '«أ»، لأن فيه H أكثر'], c: 0,
    why: 'سؤال من الشرائح: propyne أحمض من propene. كربون الـ sp فيه صفة s أكثر، فالشحنة السالبة أقرب للنواة وأثبت.', hl: { a: ['cc2'], b: ['cc3'] } },
  { k: 'diff', a: 'cyclopropane', b: 'cyclohexane', q: 'أيهم فيه angle strain أكثر؟',
    o: ['«أ»: زاويته 60°', '«ب»: فيه ذرات أكثر', 'نفس الشدّ', 'ولا واحد فيه شدّ'], c: 0,
    why: 'كل ما بعدت الزاوية عن 109.5° زاد الشدّ. cyclopropane 60°، وcyclohexane بشكل chair بدون شدّ تقريباً.', hl: { a: ['ring3'], b: ['ring6'] } },
  { k: 'diff', a: 'cyclohexanol', b: '1-methylcyclohexanol', q: 'أيهم ما بيتأكسد بـ Na₂Cr₂O₇؟',
    o: ['«ب»: كحول ثالثي ما عليه C–H', '«أ»: كحول ثانوي', 'الاثنين ما بيتأكسدوا', 'الاثنين بيعطوا كيتون'], c: 0,
    why: 'الثانوي («أ») بيتأكسد لكيتون. الثالثي («ب») ما بيتأكسد لأن كربون الـ OH ما عليه H.', hl: { a: ['oh2'], b: ['oh3'] } },
  { k: 'diff', a: 'isopropanol', b: 'tert-butanol', q: 'أيهم بينزع الماء بالحمض أسهل؟',
    o: ['«ب»: ثالثي، والـ carbocation تبعه أثبت', '«أ»: ثانوي', 'نفس السهولة', 'ولا واحد بينزع ماء'], c: 0,
    why: 'نزع الماء بالحمض: الثالثي بسهولة، الثانوي بظروف قوية، والأولي صعب جداً. السبب ثبات الـ carbocation.', hl: { a: ['oh2'], b: ['oh3'] } },
  { k: 'diff', a: 'isopropanol', b: 'acetone', q: 'شو لازم يصير لـ «أ» عشان يصير «ب»؟',
    o: ['أكسدة (كحول ثانوي لكيتون)', 'اختزال بـ NaBH₄', 'نزع ماء بالحمض', 'إضافة HBr'], c: 0,
    why: 'الكحول الثانوي بيتأكسد لكيتون (Na₂Cr₂O₇ أو PCC). والعكس: NaBH₄ بيختزل الكيتون لكحول ثانوي.', hl: { a: ['oh2'], b: ['ketone'] } },
  { k: 'diff', a: 'ethanethiol', b: 'dimethyl-sulfide', q: 'الاثنين C2H6S. شو الفرق؟',
    o: ['«أ» ثيول (R–SH) و«ب» سلفيد (R–S–R′)', '«أ» سلفيد و«ب» ثيول', '«ب» فيه S=O', 'نفس الجزيء'], c: 0,
    why: 'الثيول فيه SH، والسلفيد الكبريت بين كربونين. الاثنين بيتحضّروا بـ SN2 على هاليد ألكيل.', hl: { a: ['sh'], b: ['sulfide'] } },
  { k: 'diff', a: 'dimethyl-sulfide', b: 'dmso', q: 'شو بيحوّل «أ» لـ «ب»؟',
    o: ['H₂O₂ (أكسدة لـ sulfoxide)', 'NaBH₄ (اختزال)', 'HBr', 'H₂ مع Ni'], c: 0,
    why: 'H₂O₂ بيأكسد السلفيد لـ sulfoxide (DMSO)، والـ peroxyacid بيكمّل لـ sulfone.', hl: { a: ['sulfide'], b: ['sulfoxide'] } },
  { k: 'diff', a: 'ethylene', b: 'ethylene-oxide', q: 'شو بيحوّل «أ» لـ «ب»؟',
    o: ['O₂ مع Ag₂O (أو peroxyacid)', 'H₂O مع H₂SO₄', 'HBr', 'O₃ ثم Zn'], c: 0,
    why: 'الإيبوكسيد بيتحضّر من الألكين بـ peroxyacid أو H₂O₂ أو O₂. الـ ethylene + O₂/Ag₂O = ethylene oxide.', hl: { a: ['cc2'], b: ['epox'] } },
  { k: 'diff', a: 'bromocyclohexane', b: 'cyclohexene', q: 'شو بيحوّل «أ» لـ «ب»؟',
    o: ['KOH والحرارة (نزع HBr)', 'H₂ مع Ni', 'Br₂', 'NaBH₄'], c: 0,
    why: 'Dehydrohalogenation: قاعدة قوية بتنزع HBr من bromocyclohexane وبيطلع cyclohexene (E2).', hl: { a: ['cx'], b: ['cc2'] } }
];
