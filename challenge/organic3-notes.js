/* PharmaDuck — تسمية IUPAC: «القواعد» (2026-12-07)
   بطاقة وحدة بتجمع قواعد التسمية اللي بالعضوية (1) و(2) مفرّقة على الفصول: الخطوات، ترتيب الأولوية، السلسلة الأم، الترقيم،
   الأبجدية، الروابط المتعددة، والشكل الفراغي. الشرح الكامل لكل عائلة بفصلها هناك (go)، فهون ما في تكرار للشرح.
   الأقسام بالشكل الموحّد (notes-blocks.js): { h, en, idea, blocks, scene }. scene = scenes/iupac.js و scenes/rs.js. */
window.PD_ORG3_NOTES = [
  {
    id: 'rules', t: 'قواعد التسمية', en: 'IUPAC naming rules',
    mols: ['4-ethyl-2,2-dimethylhexane', '4-hydroxy-2-pentanone', '1-penten-4-yne', '2-bromo-4-chloropentane', '2e4z-hexadiene'],
    go: [
      { s: 'org', ch: 'alkanes', l: 'الألكانات' }, { s: 'org', ch: 'cyclo', l: 'الحلقات' }, { s: 'org', ch: 'alkenes', l: 'الألكينات' },
      { s: 'org', ch: 'alkynes', l: 'الألكاينات' }, { s: 'org', ch: 'halides', l: 'الهاليدات' }, { s: 'org', ch: 'alcohols', l: 'الكحولات' },
      { s: 'org', ch: 'ethers', l: 'الإيثرات' }, { s: 'org', ch: 'stereo', l: 'الفراغية' }, { s: 'org2', ch: 'arom', l: 'العطرية' },
      { s: 'org2', ch: 'carb1', l: 'الألدهيدات والكيتونات' }, { s: 'org2', ch: 'acids', l: 'الأحماض' }, { s: 'org2', ch: 'deriv', l: 'المشتقات' }
    ],
    secs: [
      { h: 'الخطوات', en: 'Naming in five steps', idea: 'كل اسم بينبني بنفس الخطوات، وبالورشة بتشوفها على كل مركّب.',
        blocks: [
          { k: 'steps', i: [['شو المجموعة الأعلى أولوية؟ هي آخر الاسم', 'suffix'], ['اختار السلسلة أو الحلقة الأم', 'parent'],
            ['رقّم بحيث تاخد أصغر أرقام', 'lowest locants'], ['سمّي الفروع ورتّبهم أبجدياً', 'prefixes A → Z'], ['جمّع الاسم', 'name']] },
          { k: 'flow', i: ['(E/Z, R/S)', 'locants + prefixes', 'root', 'an / en / yn', 'suffix'] }
        ] },
      { h: 'مين بياخد آخر الاسم؟', en: 'Priority of groups', scene: 'iupac:prio', idea: 'الأعلى بالجدول لاحقة، والباقي كلهم بادئات.',
        blocks: [
          { k: 'vs', th: ['المجموعة', 'لاحقة', 'بادئة'], rows: [
            ['carboxylic acid', '-oic acid', 'carboxy'], ['anhydride', '-oic anhydride', '—'], ['ester', '-oate', 'alkoxycarbonyl'],
            ['acyl halide', '-oyl chloride', '—'], ['amide', '-amide', 'carbamoyl'], ['nitrile', '-nitrile', 'cyano'],
            ['aldehyde', '-al', 'oxo'], ['ketone', '-one', 'oxo'], ['alcohol', '-ol', 'hydroxy'], ['thiol', '-thiol', '—'], ['amine', '-amine', 'amino']] },
          { k: 'key', b: 'الإيثر والهالوجين والـ nitro **ما إلهم لاحقة**: دايماً بادئات (methoxy، chloro، nitro).' }
        ] },
      { h: 'السلسلة الأم', en: 'The parent chain', scene: 'iupac@alk:chain', idea: 'بالترتيب: اللي فيها المجموعة الرئيسية، بعدين الأطول.',
        blocks: [
          { k: 'steps', i: [['لازم تحتوي المجموعة الرئيسية', 'principal group'], ['وتحتوي الرابطة المزدوجة أو الثلاثية', 'C=C, C≡C'],
            ['الأطول', 'longest chain'], ['تساوت؟ اللي عليها فروع أكتر', 'more branches']] },
          { k: 'key', b: 'كربون الـ **COOH والـ CHO والـ C≡N** من السلسلة، فبينعدّ مع الجذر.' }
        ] },
      { h: 'الترقيم', en: 'Lowest locants', scene: 'iupac@alk:num', idea: 'قارن الطرفين، والفرق الأول هو اللي بيقرر.',
        blocks: [
          { k: 'steps', i: [['المجموعة الرئيسية أصغر رقم', 'suffix'], ['بعدها الروابط المتعددة', 'ene / yne'],
            ['تساوت؟ المزدوجة بتاخد الأصغر', 'ene before yne'], ['بعدها الطرف الأقرب لأول فرع', 'nearest branch'],
            ['تساووا؟ خذ أقل مجموع', '1,1,3 not 1,3,3'], ['ضلّ تعادل؟ أول فرع بالأبجدية', '1-bromo before 1-chloro']] },
          { k: 'terms', i: [['2,2,4-trimethylpentane', 'مش 2,4,4: الفرع الأول على 2 من هالطرف'], ['1-penten-4-yne', 'تعادل 1,4: المزدوجة بتاخد 1'],
            ['2-bromo-4-chloropentane', 'تعادل 2,4: bromo قبل chloro']] }
        ] },
      { h: 'الفروع والأبجدية', en: 'Prefixes and alphabetical order', scene: 'iupac@alk:abc', idea: 'الفروع بتنكتب أبجدياً، والمتشابهة بتنجمع.',
        blocks: [
          { k: 'terms', i: [['di · tri · tetra', 'فرعين، 3، 4 متشابهين؛ وكل واحد إله رقم'], ['sec · tert', 'ما بتنحسب بالأبجدية'],
            ['iso', 'بتنحسب: isopropyl بحرف i'], ['4-ethyl-2,2-dimethylhexane', 'e قبل m، والـ di ما بتنحسب']] },
          { k: 'key', b: 'بين الأرقام **فاصلة**، وبين الرقم والحرف **شرطة**: 2,3-dimethylbutane.' }
        ] },
      { h: 'الروابط المتعددة', en: 'Double and triple bonds', scene: 'iupac@unsat:ene', idea: 'الرابطة بتنكتب مع الجذر، برقم أول كربون فيها.',
        blocks: [
          { k: 'terms', i: [['-ane · -ene · -yne', 'أحادية، مزدوجة، ثلاثية'], ['-diene · -triene', 'أكتر من رابطة مزدوجة'],
            ['2-buten-1-ol', 'لما في لاحقة، الرابطة بتنكتب قبلها'], ['1-methylcyclohexene', 'بالحلقة كربونات الرابطة 1 و2']] }
        ] },
      { h: 'الشكل الفراغي بالاسم', en: 'E/Z, cis/trans, R/S', scene: 'iupac@unsat:ez', idea: 'بيتكتب بأول الاسم، بين قوسين مع رقمه.',
        blocks: [
          { k: 'terms', i: [['cis / trans', 'نفس المجموعات على نفس الجهة أو عكسها'], ['E / Z', 'بالأولويات (CIP): Z نفس الجهة، E عكسها'],
            ['R / S', 'المركز الكيرالي، بالأولويات'], ['(2E,4Z)-2,4-hexadiene', 'كل رابطة إلها رمزها ورقمها']] },
          { k: 'key', b: 'E/Z بيمشي على **الأولويات** مش على نوع المجموعة، فـ trans مش دايماً E.' }
        ] }
    ]
  }
];
