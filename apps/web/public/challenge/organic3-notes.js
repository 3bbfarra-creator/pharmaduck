/* PharmaDuck — الكيمياء العضوية (3): التسمية IUPAC — الشرح (2026-12-07)
   من ملف «IUPAC MASTER» اللي بعته صاحب الموقع، بعد التصليح وشيل اللي مش بالمنهج، ومطابق لقواعد شرائح العضوية (1) و(2)
   (organic-notes.js وorganic2-notes.js). ما في رقم شريحة (sl) لأن الفصل بيجمع قواعد من أكتر من ملف شرائح؛ go بيرجع
   للفصل الأصلي بالعضوية (1) أو (2). mols = أمثلة من organic3-data.js. الأسماء بشكل الشرائح (2-pentene) والشكل الجديد
   (pent-2-ene) مقبول بالأسئلة.
   الأقسام بالشكل الموحّد (notes-blocks.js): { h, en, idea, blocks, scene }. scene: 'iupac:<مشهد>' = scenes/iupac.js. */
window.PD_ORG3_NOTES = [
  {
    id: 'basics', t: 'أساسيات التسمية', en: 'Naming basics', mols: ['2-methylbutane', '2-propanol', '2-butanone', '4-hydroxy-2-pentanone'],
    go: [{ s: 'org', ch: 'alkanes', l: 'فصل الألكانات' }],
    secs: [
      { h: 'أجزاء الاسم', en: 'Parts of a name', idea: 'الفروع بأرقامها، بعدين الجذر، بعدين نوع الروابط، وبالآخر المجموعة الرئيسية.',
        blocks: [
          { k: 'flow', i: ['(R/S, E/Z)', 'locants + prefixes', 'root', 'an / en / yn', 'suffix'] },
          { k: 'terms', t: 'مثال: 4-hydroxy-2-pentanone', i: [['4-hydroxy', 'فرع OH على الكربون 4'], ['2-', 'رقم المجموعة الرئيسية'], ['pent', 'السلسلة 5 كربونات'], ['an', 'كل الروابط أحادية'], ['one', 'كيتون: المجموعة الرئيسية']] },
          { k: 'key', b: 'الأرقام بينها **فاصلة**، وبين الرقم والحرف **شرطة**: 2,3-dimethylbutane.' }
        ] },
      { h: 'الجذور', en: 'Roots C1–C10', idea: 'عدد كربونات السلسلة الأم بيعطي الجذر.',
        blocks: [
          { k: 'vs', th: ['الكربونات', 'الجذر', 'الكربونات', 'الجذر'], rows: [['1', 'meth', '6', 'hex'], ['2', 'eth', '7', 'hept'], ['3', 'prop', '8', 'oct'], ['4', 'but', '9', 'non'], ['5', 'pent', '10', 'dec']] },
          { k: 'terms', i: [['-ane', 'كل الروابط أحادية'], ['-ene', 'فيها رابطة مزدوجة'], ['-yne', 'فيها رابطة ثلاثية']] }
        ] },
      { h: 'أنواع الكربون', en: 'Carbon classes', idea: 'نوع الكربون = بكم كربون تاني مربوط.',
        blocks: [
          { k: 'terms', i: [['1° primary', 'مربوط بكربون واحد'], ['2° secondary', 'مربوط بكربونين'], ['3° tertiary', 'مربوط بـ 3 كربونات'], ['4° quaternary', 'مربوط بـ 4 كربونات']] },
          { k: 'key', b: 'الكربون الرباعي **ما عليه ولا H**، لأن روابطه الأربعة لكربونات.' }
        ] },
      { h: 'فروع لازم تحفظها', en: 'Common alkyl groups', idea: 'الفرع اسمه من عدد كربوناته، ومن وين مربوط.',
        blocks: [
          { k: 'vs', th: ['الفرع', 'التركيب'], rows: [['isopropyl', '−CH(CH₃)₂'], ['sec-butyl', '−CH(CH₃)CH₂CH₃'], ['isobutyl', '−CH₂CH(CH₃)₂'], ['tert-butyl', '−C(CH₃)₃'], ['vinyl', 'CH₂=CH−'], ['allyl', 'CH₂=CH−CH₂−'], ['phenyl', 'C₆H₅−'], ['benzyl', 'C₆H₅CH₂−']] },
          { k: 'key', b: 'بالترتيب الأبجدي **iso بتنحسب**، بس sec وtert ما بتنحسب.' }
        ] }
    ]
  },
  {
    id: 'alkanes', t: 'الألكانات والهاليدات', en: 'Alkanes & alkyl halides',
    mols: ['3-methylpentane', '2,2,4-trimethylpentane', '3-ethyl-2-methylpentane', '3-ethyl-4-methylhexane', '4-ethyl-2,2-dimethylhexane', '4-isopropylheptane', '2-bromo-4-chloropentane', 'halothane'],
    go: [{ s: 'org', ch: 'alkanes', l: 'فصل الألكانات' }, { s: 'org', ch: 'halides', l: 'فصل الهاليدات' }],
    secs: [
      { h: 'السلسلة الأم', en: 'The parent chain', scene: 'iupac@alk:chain', idea: 'دوّر على أطول سلسلة متصلة، حتى لو كانت معوجّة بالرسمة.',
        blocks: [
          { k: 'steps', i: [['لاقي أطول سلسلة متصلة', 'longest chain'], ['سلسلتين بنفس الطول؟ خذ اللي عليها فروع أكتر', 'more branches'], ['الباقي كله فروع', 'substituents']] },
          { k: 'key', b: 'السلسلة **مش لازم تكون مستقيمة** بالرسمة: فرع ethyl على الكربون 2 معناه في سلسلة أطول.' },
          { k: 'pts', i: ['3-ethyl-2-methylpentane: سلسلتين 5 كربونات، خذنا اللي عليها فرعين مش فرع واحد.'] }
        ] },
      { h: 'الترقيم', en: 'Numbering', scene: 'iupac@alk:num', idea: 'رقّم من الطرف الأقرب لأول فرع.',
        blocks: [
          { k: 'steps', i: [['رقّم من الطرف الأقرب لأول فرع', ''], ['تساووا؟ خذ مجموع الأرقام الأقل', '1,1,3 not 1,3,3'], ['ضلّ التعادل؟ الحرف الأول بالأبجدية بياخد الرقم الأصغر', '1-bromo before 1-chloro']] },
          { k: 'key', b: '2,2,4-trimethylpentane مش 2,4,4: أول رقم بيختلف 2 أصغر من 4.' }
        ] },
      { h: 'الترتيب والتكرار', en: 'Alphabetical order & multipliers', scene: 'iupac@alk:abc', idea: 'الفروع بتنكتب أبجدياً، والمتشابهة بتنجمع بـ di وtri.',
        blocks: [
          { k: 'terms', i: [['di · tri · tetra', 'فرعين، 3، 4 متشابهين؛ كل واحد إله رقم: 2,2-dimethyl'], ['ethyl → methyl', 'الترتيب أبجدي بالاسم'], ['4-ethyl-2,2-dimethylhexane', 'di ما بتنحسب: e قبل m']] },
          { k: 'key', b: 'البادئات **di وtri وsec وtert ما بتنحسب** بالأبجدية، بس **iso بتنحسب**.' }
        ] },
      { h: 'الهالوجين والنيترو', en: 'Halo & nitro groups', idea: 'الهالوجين والـ nitro دايماً فروع، بنفس مرتبة الألكيل.',
        blocks: [
          { k: 'terms', i: [['F · Cl · Br · I', 'fluoro · chloro · bromo · iodo'], ['NO₂', 'nitro'], ['2-bromo-4-chloropentane', 'تعادل 2,4: bromo بياخد 2 بالأبجدية']] },
          { k: 'key', b: 'الهالوجين **ما إله أولوية** على الألكيل بالترقيم؛ بنقارن الأرقام كلها مع بعض.' },
          { k: 'chips', t: 'أسماء شائعة', i: ['chloroform = trichloromethane', 'methylene chloride = dichloromethane', 'isobutyl chloride = 1-chloro-2-methylpropane', 'halothane = 2-bromo-2-chloro-1,1,1-trifluoroethane'] }
        ] },
      { h: 'الفرع المتفرّع', en: 'Branched branches', idea: 'الفرع اللي إله فروع: رقّمه من ذرة الربط، وحطّه بقوسين.',
        blocks: [
          { k: 'terms', i: [['4-(1-methylethyl)heptane', 'الاسم النظامي'], ['4-isopropylheptane', 'بالاسم الشائع للفرع']] },
          { k: 'pts', i: ['ذرة الفرع اللي مربوطة بالسلسلة الأم هي رقم 1 جوّا الفرع.'] }
        ] }
    ]
  },
  {
    id: 'rings', t: 'الحلقات والبنزين', en: 'Rings & benzene',
    mols: ['ethylcyclohexane', '1-ethyl-2-methylcyclobutane', 'isopropylcyclohexane', '1-methylcyclohexene', 'm-xylene', '4-bromo-1-chloro-2-fluorobenzene', '3,5-dichlorophenol', 'benzyl-chloride'],
    go: [{ s: 'org', ch: 'cyclo', l: 'فصل الألكانات الحلقية' }, { s: 'org2', ch: 'arom', l: 'فصل المركبات العطرية' }],
    secs: [
      { h: 'الحلقات', en: 'Cycloalkanes', idea: 'نفس التسمية، وقبلها cyclo.',
        blocks: [
          { k: 'pts', i: ['فرع واحد ما بيحتاج رقم: ethylcyclohexane.', 'أكتر من فرع: اللي حرفه أول بياخد 1، ونكمّل بالاتجاه اللي بيعطي أصغر أرقام.', 'مثال الشرائح: 1-ethyl-2-methylcyclobutane.'] },
          { k: 'key', b: 'الحلقة هي الأم إذا **كربوناتها أكتر** من السلسلة: isopropylcyclohexane مش 2-cyclohexylpropane.' }
        ] },
      { h: 'الحلقة فيها رابطة مزدوجة', en: 'Cycloalkenes', idea: 'كربونات الرابطة المزدوجة هم 1 و2 دايماً.',
        blocks: [
          { k: 'steps', i: [['الرابطة المزدوجة بين 1 و2', 'C1=C2'], ['الترقيم بيمرّ فيها', ''], ['بالاتجاه اللي بيعطي الفروع أصغر رقم', '']] },
          { k: 'key', b: '1-methylcyclohexene: الميثيل على كربون من الرابطة، فهو 1.' }
        ] },
      { h: 'البنزين', en: 'Benzene', idea: 'بادئة + benzene، أو اسم شائع، ومع بديلين بنحكي ortho وmeta وpara.',
        blocks: [
          { k: 'terms', i: [['ortho · 1,2', 'جنب بعض'], ['meta · 1,3', 'بينهم كربون'], ['para · 1,4', 'متقابلين'], ['xylenes', 'الـ dimethylbenzenes']] },
          { k: 'chips', t: 'أسماء شائعة', i: ['toluene', 'phenol', 'aniline', 'anisole', 'benzoic acid', 'benzaldehyde', 'acetophenone', 'benzenesulfonic acid'] },
          { k: 'pts', i: ['أكتر من بديلين: أصغر أرقام، وبعدين الترتيب الأبجدي: 4-bromo-1-chloro-2-fluorobenzene.', 'البديل اللي بيعطي اسم أساسي بياخد 1: 3,5-dichlorophenol.'] }
        ] },
      { h: 'phenyl وbenzyl', en: 'Phenyl vs benzyl', idea: 'الفرق CH₂ وحدة: phenyl على الحلقة مباشرة، وbenzyl عبر CH₂.',
        blocks: [
          { k: 'vs', th: ['الفرع', 'التركيب', 'الكربونات'], rows: [['phenyl', 'C₆H₅−', '6'], ['benzyl', 'C₆H₅CH₂−', '7']] },
          { k: 'key', b: 'benzyl chloride = (chloromethyl)benzene؛ أما chlorobenzene فالكلور على الحلقة نفسها.' }
        ] }
    ]
  },
  {
    id: 'unsat', t: 'الألكينات والألكاينات', en: 'Alkenes & alkynes',
    mols: ['2-pentene', '4-methyl-2-pentene', '2-ethyl-1-butene', 'isoprene', '5-bromo-3-penten-1-yne', '1-penten-4-yne', '4-hexen-1-yne', 'cis-2-butene', 'e-3-chloro-2-pentene'],
    go: [{ s: 'org', ch: 'alkenes', l: 'فصل الألكينات' }, { s: 'org', ch: 'alkynes', l: 'فصل الألكاينات' }],
    secs: [
      { h: 'الألكينات', en: 'Alkenes', scene: 'iupac@unsat:ene', idea: 'السلسلة لازم تحتوي الرابطة المزدوجة، والرابطة بتاخد أصغر رقم.',
        blocks: [
          { k: 'steps', i: [['أطول سلسلة فيها الرابطة المزدوجة', 'chain with C=C'], ['رقّم بحيث الرابطة تاخد أصغر رقم', 'before branches'], ['رقم الرابطة = الأصغر من كربونيها', '2-pentene']] },
          { k: 'key', b: '4-methyl-2-pentene مش 2-methyl-3-pentene: **الرابطة أولى** بالرقم الأصغر من الفرع.' },
          { k: 'terms', i: [['alkadiene', 'رابطتين: 2-methyl-1,3-butadiene'], ['alkatriene', '3 روابط مزدوجة'], ['2-ethyl-1-butene', 'السلسلة 4 لأنها اللي فيها الرابطة']] },
          { k: 'pts', i: ['بالتوصيات الجديدة لـ IUPAC الأطول أول حتى لو ما فيها الرابطة؛ بالمادة منمشي على قاعدة الشرائح.'] }
        ] },
      { h: 'الألكاينات والـ enynes', en: 'Alkynes & enynes', idea: 'الثلاثية بتاخد أصغر رقم، وبالتعادل المزدوجة بتاخده.',
        blocks: [
          { k: 'terms', i: [['diyne', 'رابطتين ثلاثيتين'], ['enyne', 'مزدوجة وثلاثية؛ دايماً en قبل yne'], ['5-bromo-3-penten-1-yne', 'مثال الشرائح: 1,3 أصغر من 2,4']] },
          { k: 'key', b: 'المزدوجة بتاخد الأصغر **بس لما يتعادلوا**: 1-penten-4-yne. بـ 4-hexen-1-yne الـ 1,4 أصغر من 2,5.' }
        ] },
      { h: 'cis/trans وE/Z', en: 'Geometric isomers in the name', scene: 'iupac@unsat:ez', idea: 'الرابطة π ما بتلف، فترتيب المجموعات حواليها بيدخل بالاسم.',
        blocks: [
          { k: 'steps', i: [['لكل كربون لحاله: مين الأعلى؟', 'CIP'], ['العدد الذري الأعلى = أولوية أعلى', 'Br > Cl > O > N > C > H'], ['العاليتين بنفس الجهة = Z، وبجهتين = E', '']] },
          { k: 'key', b: '**cis/trans** لما في مجموعتين متشابهتين، و**E/Z** لما المجموعات أكتر من نوعين: (E)-3-chloro-2-pentene لأن Cl أعلى من الإيثيل.' },
          { k: 'pts', i: ['الحرف بأول الاسم، ومع أكتر من رابطة كل حرف قبله رقمه: (2E,4Z)-2,4-hexadiene.'] }
        ] }
    ]
  },
  {
    id: 'oh', t: 'الكحولات والإيثرات والثيولات', en: 'Alcohols, ethers & thiols',
    mols: ['2-propanol', 'tert-butanol', '2-buten-1-ol', 'ethylene-glycol', '2-methylcyclohexanol', '4-nitrophenol', 'diethyl-ether', 'mtbe', 'ethanethiol', 'dmso'],
    go: [{ s: 'org', ch: 'alcohols', l: 'فصل الكحولات' }, { s: 'org', ch: 'ethers', l: 'فصل الإيثرات والثيولات' }],
    secs: [
      { h: 'الكحولات', en: 'Alcohols', idea: 'السلسلة لازم تحتوي الـ OH، وآخر الاسم ol.',
        blocks: [
          { k: 'steps', i: [['أطول سلسلة فيها الـ OH', ''], ['رقّم بحيث الـ OH ياخد أصغر رقم', 'before C=C'], ['بدّل e بـ ol', '2-propanol']] },
          { k: 'terms', i: [['diol · triol', 'أكتر من OH؛ والـ e بتضل: 1,2-ethanediol'], ['enol', 'مع مزدوجة: 2-buten-1-ol'], ['ynol', 'مع ثلاثية']] },
          { k: 'key', b: 'الـ OH **أهم من الرابطة المزدوجة** بالترقيم: 2-buten-1-ol مش 2-buten-4-ol.' }
        ] },
      { h: 'الفينولات', en: 'Phenols', idea: 'الـ OH على البنزين: phenol، وكربونه دايماً 1.',
        blocks: [
          { k: 'pts', i: ['4-nitrophenol = p-nitrophenol.', '2-bromo-5-chlorophenol: بعد الـ OH، أصغر أرقام للباقي.'] },
          { k: 'key', b: 'ما بنقول hydroxybenzene: الـ OH بيعطي الاسم الأساسي phenol.' }
        ] },
      { h: 'الإيثرات', en: 'Ethers', idea: 'المجموعتين على الأكسجين بالترتيب، وبعدهم ether.',
        blocks: [
          { k: 'terms', i: [['diethyl ether', 'المجموعتين متشابهتين'], ['methyl tert-butyl ether', 'MTBE'], ['ethoxyethane', 'الاسم النظامي: الأطول أم، والـ OR فرع alkoxy']] },
          { k: 'pts', i: ['بالاسم النظامي الـ OR فرع بنفس مرتبة الألكيل والهالوجين: 2-methoxybutane.'] }
        ] },
      { h: 'الثيولات والسلفيدات', en: 'Thiols & sulfides', idea: 'زي الكحول والإيثر بس بالكبريت.',
        blocks: [
          { k: 'terms', i: [['R–SH · thiol', 'اسم الألكان كامل + thiol: ethanethiol'], ['R–S–R′ · sulfide', 'dimethyl sulfide'], ['R₂SO · sulfoxide', 'dimethyl sulfoxide (DMSO)'], ['R₂SO₂ · sulfone', 'dimethyl sulfone']] },
          { k: 'key', b: 'الـ e **بتضل** قبل thiol وdiol وtriol، لأنهم بيبلّشوا بحرف ساكن.' }
        ] }
    ]
  },
  {
    id: 'co', t: 'الألدهيدات والكيتونات', en: 'Aldehydes & ketones',
    mols: ['butanal', '2-methylpropanal', '2-butanone', '3-pentanone', '2-methyl-3-pentanone', 'cyclohexanone', 'acetophenone', 'p-anisaldehyde'],
    go: [{ s: 'org2', ch: 'carb1', l: 'فصل الألدهيدات والكيتونات' }],
    secs: [
      { h: 'الألدهيدات', en: 'Aldehydes', idea: 'آخر الاسم al، وكربون الـ CHO دايماً 1 فما بنكتب رقمه.',
        blocks: [
          { k: 'terms', i: [['butanal', '4 كربونات مع كربون الـ CHO'], ['2-methylpropanal', 'مثال الشرائح'], ['methanal', 'formaldehyde'], ['ethanal', 'acetaldehyde'], ['benzaldehyde', 'الـ CHO على البنزين، وكربونه 1 بالحلقة']] },
          { k: 'key', b: 'كربون الـ CHO **بينعدّ** بالسلسلة، ورقمه 1 دايماً.' }
        ] },
      { h: 'الكيتونات', en: 'Ketones', idea: 'آخر الاسم one، والكربونيل بياخد أصغر رقم.',
        blocks: [
          { k: 'terms', i: [['2-butanone', 'methyl ethyl ketone'], ['3-pentanone', 'diethyl ketone'], ['2-methyl-3-pentanone', 'الكربونيل 3 من الطرفين، فالفرع بيحسم'], ['acetophenone', '1-phenylethanone'], ['benzophenone', 'فينيلين على الكربونيل']] },
          { k: 'key', b: 'الكربونيل أهم من الفرع: 4-methyl-2-pentanone مش 2-methyl-4-pentanone.' }
        ] }
    ]
  },
  {
    id: 'acid', t: 'الأحماض ومشتقاتها', en: 'Carboxylic acids & derivatives',
    mols: ['butanoic-acid', '2-chlorobutanoic-acid', '3-bromohexanedioic-acid', 'salicylic-acid', 'cinnamic-acid', 'butanoyl-chloride', 'acetic-anhydride', 'nn-dimethylacetamide', 'methyl-butanoate', 'acetonitrile'],
    go: [{ s: 'org2', ch: 'acids', l: 'فصل الأحماض' }, { s: 'org2', ch: 'deriv', l: 'فصل المشتقات' }],
    secs: [
      { h: 'الأحماض', en: 'Carboxylic acids', idea: 'آخر الاسم oic acid، وكربون الـ COOH دايماً 1.',
        blocks: [
          { k: 'terms', i: [['-oic acid', 'شيل الـ e: 2-chlorobutanoic acid'], ['α · β · γ', 'بالأسماء الشائعة: α جنب الـ COOH؛ α-chlorobutyric acid'], ['-dioic acid', 'COOH بالطرفين، والـ e بتضل: 3-bromohexanedioic acid'], ['Cycloalkanecarboxylic acid', 'الـ COOH على حلقة'], ['benzoic acid', 'على البنزين؛ salicylic = 2-hydroxybenzoic acid']] },
          { k: 'key', b: 'الـ cinnamic acid = trans-3-phenyl-2-propenoic acid: الـ COOH رقم 1 حتى لو في رابطة مزدوجة.' }
        ] },
      { h: 'الأملاح', en: 'Salts', idea: 'الكاتيون أول، وبعده الأنيون بتبديل ic acid بـ ate.',
        blocks: [
          { k: 'terms', i: [['potassium 3-chloropentanoate', 'مثال الشرائح'], ['sodium acetate', 'CH₃COO⁻ Na⁺']] }
        ] },
      { h: 'المشتقات', en: 'Derivatives', idea: 'كل مشتق إله آخر اسم خاص.',
        blocks: [
          { k: 'vs', th: ['المشتق', 'التسمية', 'مثال'], rows: [['Acid chloride', '-ic acid ← -yl chloride', 'butanoyl chloride'], ['Anhydride', 'acid ← anhydride', 'acetic anhydride'], ['Amide', '-amide', 'butanamide، N,N-dimethylacetamide'], ['Ester', 'الكحول + -ate', 'methyl butanoate'], ['Nitrile', '-nitrile', 'ethanenitrile = acetonitrile']] },
          { k: 'key', b: 'بالإستر دوّر على الـ C=O: الجهة اللي فيها هي الحمض (ate)، والتانية الكحول وبينكتب **أول**.' },
          { k: 'pts', i: ['الفروع على نيتروجين الأميد رقمها N: N,N-dimethylacetamide.', 'كربون الـ C≡N بينعدّ بالسلسلة.'] }
        ] }
    ]
  },
  {
    id: 'poly', t: 'أكتر من مجموعة: مين آخر الاسم؟', en: 'Several groups: priority',
    mols: ['4-hydroxy-2-pentanone', '3-hydroxybutanal', '3-oxobutanal', '3-oxobutanoic-acid', 'lactic-acid', '4-amino-3-hydroxybutanoic-acid', '4-chloro-2-pentenoic-acid', '4-cyanobenzamide'],
    go: [{ s: 'org2', ch: 'acids', l: 'فصل الأحماض' }, { s: 'org2', ch: 'deriv', l: 'فصل المشتقات' }],
    secs: [
      { h: 'ترتيب الأولوية', en: 'Priority order', scene: 'iupac:prio', idea: 'مجموعة وحدة بس بتاخد آخر الاسم: الأعلى أولوية.',
        blocks: [
          { k: 'flow', i: ['acid', 'ester', 'acid halide', 'amide', 'nitrile', 'aldehyde', 'ketone', 'alcohol', 'thiol', 'amine'] },
          { k: 'key', b: 'الهالوجين والـ nitro والـ OR والألكيل **ما بياخدوا آخر الاسم أبداً**؛ دايماً فروع.' }
        ] },
      { h: 'آخر الاسم أو فرع', en: 'Suffix or prefix', idea: 'الأعلى آخر الاسم؛ الباقي فروع بأسماء خاصة.',
        blocks: [
          { k: 'vs', th: ['المجموعة', 'آخر الاسم', 'كفرع'], rows: [['COOH', '-oic acid', 'carboxy'], ['COOR', '-oate', 'alkoxycarbonyl'], ['COX', '-oyl halide', 'halocarbonyl'], ['CONH₂', '-amide', 'carbamoyl'], ['C≡N', '-nitrile', 'cyano'], ['CHO', '-al', 'oxo · formyl'], ['C=O', '-one', 'oxo'], ['OH', '-ol', 'hydroxy'], ['SH', '-thiol', 'mercapto'], ['NH₂', '-amine', 'amino']] }
        ] },
      { h: 'الاسم الطويل خطوة خطوة', en: 'Building a long name', idea: 'المجموعة الأعلى بتحدد السلسلة والترقيم، والباقي فروع أبجدياً.',
        blocks: [
          { k: 'steps', i: [['لاقي المجموعة الأعلى', 'suffix'], ['السلسلة لازم تحتويها، والروابط المتعددة', 'parent chain'], ['رقّم لتاخد أصغر رقم', 'lowest locant'], ['الباقي فروع بأرقامهم، أبجدياً', 'prefixes']] },
          { k: 'terms', t: 'أمثلة', i: [['4-hydroxy-2-pentanone', 'الكيتون أعلى من الكحول'], ['3-oxobutanal', 'الألدهيد أعلى من الكيتون'], ['4-amino-3-hydroxybutanoic acid', 'الحمض فوق الكل؛ amino قبل hydroxy'], ['4-cyanobenzamide', 'الأميد أعلى من الـ nitrile']] },
          { k: 'pts', i: ['بالفرع المركّب الـ di بتنحسب: dimethylamino تحت حرف d.'] }
        ] }
    ]
  },
  {
    id: 'stereo', t: 'الفراغية بالاسم', en: 'Stereochemistry in the name',
    mols: ['r-lactic-acid', 's-2-bromobutane', 'l-alanine', 'r-r-3-bromo-2-chloropentane', 'l-tartaric-acid', 'meso-tartaric-acid', '2e4z-hexadiene', 'e-haloethene'],
    go: [{ s: 'org', ch: 'stereo', l: 'فصل الكيمياء الفراغية' }],
    secs: [
      { h: 'R وS بالاسم', en: 'R and S in the name', scene: 'rs', idea: 'كل مركز كيرالي إله حرف، بينكتب بأول الاسم مع رقمه.',
        blocks: [
          { k: 'steps', i: [['رتّب حسب العدد الذري', 'CIP'], ['حطّ الأولوية 4، غالباً H، لورا', 'dash'], ['1 ← 2 ← 3 مع عقارب الساعة = R، وعكسها = S', ''], ['بأول الاسم: رقم المركز وحرفه', '(2R,3S)']] },
          { k: 'key', b: 'إذا الرابعة **لقدّام** على wedge، **اعكس الجواب**.' },
          { k: 'terms', i: [['(R)-2-hydroxypropanoic acid', '(R)-lactic acid'], ['(S)-2-aminopropanoic acid', 'L-alanine الطبيعي']] }
        ] },
      { h: 'الميزو', en: 'Meso', idea: 'مركزين بنفس المجموعات، واحد R وواحد S، ومستوى تماثل بالنص.',
        blocks: [
          { k: 'vs', th: ['الاسم', 'المراكز', 'بيلفّ الضوء؟'], rows: [['L-tartaric acid', '2R,3R', 'آه'], ['meso-tartaric acid', '2R,3S', 'لأ']] },
          { k: 'key', b: 'R,R وS,S متماكبات مرآة؛ أما **R,S** بنفس المجموعات فهو **meso**.' }
        ] }
    ]
  }
];
