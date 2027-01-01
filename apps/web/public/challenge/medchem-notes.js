/* PharmaDuck — الكيمياء الدوائية: ملخص الشرائح (2026-12-01؛ بالشكل الموحّد 2026-12-04)
   One entry per chapter of the course slides (Pharmaceutical Chemistry 1, 301 slides). Everything here is taken from the slides;
   sl = slide range, every section has its own slides. **text** = bold. mols = molecules of the 3D section that belong to the chapter
   (ids from medchem-data.js); a molecule named in a point can be opened from the chapter's 3D buttons.
   go = «ارجع لشرحها بالعضوية» links: { s: 'org', ch: chapter id in organic-notes.js, l: button text }; s: 'org2' = organic part 2
   (organic2-notes.js).
   Chapter ids are also used by the past questions (medchem-past.js, field ch).
   Sections use the shared format of notes-blocks.js (window.pdNotes): { h, en, sl, idea, blocks }. */
window.PD_MED_NOTES = [
  {
    id: 'intro', t: 'مقدمة: شو هي الكيمياء الدوائية', en: 'Introduction', sl: [2, 30], mols: [],
    secs: [
      { h: 'الدواء والكيمياء الدوائية', en: 'Drugs & medicinal chemistry', sl: [2, 12], idea: 'الدواء مادة كيميائية تركيبها معروف غالباً، وبتعطي تأثير بيولوجي.',
        blocks: [
          { k: 'terms', i: [
            ['Medicinal chemistry', 'علم بيجمع الكيمياء والبيولوجيا لاكتشاف وتصميم أدوية جديدة وأحسن: Drug Discovery'],
            ['Pharmacodynamic agents', 'بتأثر على وظائف الجسم'],
            ['Chemotherapeutic agents', 'بتحارب الكائنات الممرضة: سلفا، مضادات حيوية…']] },
          { k: 'vs', th: ['المصدر', 'يعني'], rows: [['طبيعية', 'نبات وحيوان'], ['مصنّعة', 'بالكامل'], ['نصف مصنّعة', 'semi-synthesis من مادة وسيطة طبيعية']] },
          { k: 'pts', i: ['بتتصنّف حسب التأثير الدوائي، أو التركيب الكيميائي مثل البنسلينات، أو الجهاز المستهدف، أو الهدف الجزيئي.'] }
        ] },
      { h: 'أهداف الدواء', en: 'Drug targets', sl: [13, 18], scene: 'receptor', idea: 'أربع أهداف: إنزيمات، مستقبلات، قنوات أيونية، وأحماض نووية.',
        blocks: [
          { k: 'vs', th: ['الهدف', 'مثال'], rows: [['إنزيمات', 'مثبطات ACE'], ['مستقبلات', '—'], ['قنوات أيونية', 'حاصرات الكالسيوم: amlodipine'], ['أحماض نووية', 'مضادات الفيروسات والكينولونات']] },
          { k: 'terms', i: [
            ['Agonist', 'بيرتبط بالمستقبل وبيشغّله'],
            ['Antagonist', 'بيعاكس الاستجابة'],
            ['Partial agonist', 'ما بيوصل للاستجابة القصوى مهما زادت الجرعة'],
            ['Affinity', 'قدرة الدواء يرتبط بالمستقبل']] }
        ] },
      { h: 'SAR والخصائص الفيزيوكيميائية', en: 'SAR & physicochemical properties', sl: [19, 29], idea: 'بنغيّر مجموعة ونفحص النشاط، لنعرف شو المهم للارتباط.',
        blocks: [
          { k: 'terms', i: [
            ['SAR', 'بنغيّر أو بنشيل أو بنغلّق مجموعة وظيفية وبنفحص النشاط'],
            ['Partition coefficient · P', 'تركيز الدواء بالدهن ÷ تركيزه بالماء؛ بينكتب غالباً log P']] },
          { k: 'steps', t: 'مراحل الدواء', i: [['إيجاد', 'lead compound'], ['تصميم: SAR والـ pharmacophore وتحسين الحركية', ''], ['تطوير: براءة، تجارب ما قبل سريرية، تصنيع، تجارب سريرية', '']] },
          { k: 'vs', t: 'قوى الذوبان من الأضعف، kcal/mol', th: ['القوة', 'الطاقة'], rows: [['Van der Waals', '0.5–1'], ['dipole-dipole والرابطة الهيدروجينية', '1–10'], ['ion-dipole', '1–5'], ['الرابطة الأيونية', '~5']] },
          { k: 'pts', i: ['مجموعات الأكسجين والنيتروجين بتزيد الذوبان بالماء، والسلاسل والحلقات الهيدروكربونية بتزيده بالدهن.'] }
        ] }
    ]
  },
  {
    id: 'sulfa', go: [{ s: 'org', ch: 'ethers', l: 'السلفون والسلفيد (أكسدة الكبريت)' }, { s: 'org2', ch: 'deriv', l: 'أميد N4 بيتحلل (prodrug)' }, { s: 'org2', ch: 'arom', l: 'حلقة الـ benzene وحلقة pyrimidine' }], t: 'السلفوناميدات ومضادات الأيض', en: 'Sulfonamides', sl: [31, 62],
    mols: ['sulfanilamide', 'sulfathiazole', 'sulfadiazine', 'sulfadoxine', 'succinylsulfathiazole', 'sulfasalazine', 'sulfapyridine', 'trimethoprim', 'sulfamethoxazole', 'dapsone'],
    secs: [
      { h: 'تاريخ وآليات المضادات البكتيرية', en: 'History & mechanisms', sl: [32, 37], idea: 'خمس طرق لضرب البكتيريا، وأول مضاد صناعي كان فيه زرنيخ.',
        blocks: [
          { k: 'vs', t: '5 آليات', th: ['#', 'الآلية', 'أمثلة'], rows: [
            ['1', 'تثبيط الأيض: antimetabolites', 'السلفا'],
            ['2', 'تثبيط جدار الخلية', 'بنسلين، سيفالوسبورين، vancomycin'],
            ['3', 'الغشاء البلازمي', 'polymyxins'],
            ['4', 'تصنيع البروتين', 'rifamycins، aminoglycosides، tetracyclines، chloramphenicol'],
            ['5', 'الأحماض النووية', 'الكينولونات']] },
          { k: 'terms', t: 'التاريخ', i: [
            ['Salvarsan · 1910', 'Ehrlich: أول مضاد صناعي بالكامل، فيه زرنيخ، للسفلس ومرض النوم'],
            ['Isoniazid · 1952', 'للسل'],
            ['Nalidixic acid · 1962', 'أول كينولون'],
            ['Ciprofloxacin · 1987', 'جيل ثاني']] }
        ] },
      { h: 'آلية عمل السلفا', scene: 'sulfa', en: 'Mechanism of sulfonamides', sl: [40, 46], idea: 'السلفا شبه الـ PABA، فبتنافسه على إنزيم الفولات.',
        blocks: [
          { k: 'steps', i: [['السلفا تركيبها بيشبه PABA', ''], ['بتثبّط تنافسياً', 'dihydropteroate synthetase'], ['ما في tetrahydrofolate', ''], ['ما في DNA', '']] },
          { k: 'key', b: 'السلفا **bacteriostatic**: بتوقف النمو وما بتقتل — عكس البنسلين bactericidal.' },
          { k: 'terms', i: [
            ['Prontosil · 1935', 'صبغة حمراء فعّالة بالجسم مش بالمختبر، لأنها prodrug: الكبد بيكسر رابطة الآزو وبيطلع sulfanilamide'],
            ['Sulfanilamide', 'أول مضاد صناعي واسع الطيف، بس ما انتشر لأنه أسمّ من مشتقاته']] }
        ] },
      { h: 'SAR السلفوناميدات', en: 'SAR of sulfonamides', sl: [47, 50], idea: 'كل شي ثابت إلا R2 على N1، وهو بيغيّر الحركية بس.',
        blocks: [
          { k: 'key', b: '**NH₂ بوضع para ضرورية ولازم تكون حرة**. الاستثناء: لو صارت amide، يعني acyl، بتصير prodrug لحد ما تتحلل.' },
          { k: 'pts', i: [
            'لازم **الحلقة العطرية ومجموعة السلفوناميد** مع بعض، والاثنين مربوطين مباشرة بالحلقة.',
            'الحلقة **para-substituted فقط**؛ أي بديل إضافي بيلغي النشاط لأسباب فراغية.',
            'نيتروجين السلفوناميد لازم يكون **primary أو secondary**.'] },
          { k: 'key', b: '**R2 على N1 هو الموقع الوحيد اللي بنغيّره**، وبيأثر على الحركية مش على الآلية.' },
          { k: 'chips', t: 'شو بيغيّر R2', i: ['ارتباط البروتين', 'الذوبان', 'مدة المفعول'] }
        ] },
      { h: 'أمثلة مهمة', en: 'Key examples', sl: [50, 55], idea: 'تغيير R2 أعطى سلفا أذوب وأطول مفعول، والـ prodrugs بتضل بالأمعاء.',
        blocks: [
          { k: 'terms', i: [
            ['Sulfathiazole', 'ناتجه الأيضي N-acetyl قليل الذوبان، وممكن يسد الأنابيب الكلوية ويكون قاتل'],
            ['Sulfadiazine', 'حلقة pyrimidine بدل thiazole: متأيّن بالدم فأذوب وأقل سمّية وأنشط؛ منه كريم silver sulfadiazine'],
            ['Sulfadoxine', 'طويل المفعول، مرة بالأسبوع؛ مع pyrimethamine = Fansidar للملاريا'],
            ['Succinylsulfathiazole', 'prodrug متأيّن، ما بينمتص وبيضل بالأمعاء، وتحلله البطيء بيحرر sulfathiazole'],
            ['Sulfasalazine', 'prodrug لـ sulfapyridine مع 5-ASA، لالتهاب الأمعاء UC وCrohn']] },
          { k: 'pts', i: ['هدف الـ sulfasalazine تحرير 5-ASA، لأن السالسيلات مباشرة بتهيّج المعدة.', 'الاستعمالات: المسالك البولية، قطرات العين، الأغشية المخاطية، والأمعاء.'] },
          { k: 'vs', t: 'الأعراض', th: ['', ''], rows: [
            ['الأشيع', 'الحساسية: طفح، حساسية للضوء، حرارة'],
            ['أعضاء', 'ضرر كلى وكبد، وhemolytic anemia'],
            ['الأخطر، نادر', 'Stevens-Johnson'],
            ['الحمل', 'بتزيح البيليروبين، فممنوعة آخر الحمل: يرقان الوليد']] }
        ] },
      { h: 'Trimethoprim والسلفونات', en: 'Trimethoprim & sulfones', sl: [56, 61], idea: 'نثبّط خطوتين بنفس طريق الفولات، فبتكفي جرعات أقل.',
        blocks: [
          { k: 'terms', i: [
            ['Trimethoprim', 'diaminopyrimidine فعّال بالفم، بيثبّط dihydrofolate reductase · DHFR؛ مضاد بكتيري ومضاد ملاريا انتقائي'],
            ['Co-trimoxazole', 'trimethoprim + sulfamethoxazole: sequential blocking'],
            ['Dapsone', 'السلفون الوحيد اليوم، للجذام']] },
          { k: 'key', b: '**Sequential blocking**: خطوتين بنفس الطريق، فبتكفي جرعات أقل وأأمن.' },
          { k: 'pts', i: ['السلفونات بتثبّط نفس إنزيم السلفا بس أضعف.', 'الـ Dapsone بينعطى مع rifampicin وclofazimine بسبب المقاومة.'] }
        ] }
    ]
  },
  {
    id: 'pen', go: [{ s: 'org', ch: 'cyclo', l: 'Angle strain وثبات حلقة β-لاكتام' }, { s: 'org', ch: 'stereo', l: 'R وS (فراغية 2S:5R:6R)' }, { s: 'org2', ch: 'acids', l: 'أملاح الكربوكسيل (Na وK)' }, { s: 'org2', ch: 'deriv', l: 'تحلل الإسترات (pivampicillin وأخواتها)' }], t: 'البنسلينات', en: 'Penicillins', sl: [63, 92],
    mols: ['benzylpenicillin', 'methicillin', 'nafcillin', 'temocillin', 'oxacillin', 'cloxacillin', 'flucloxacillin', 'dicloxacillin', 'ampicillin', 'amoxicillin', 'pivampicillin', 'talampicillin', 'bacampicillin', 'carbenicillin', 'carfecillin', 'ticarcillin', 'piperacillin', 'mezlocillin'],
    secs: [
      { h: 'التركيب والتصنيع', en: 'Structure & synthesis', sl: [65, 69], idea: 'β-lactam ملتصقة بـ thiazolidine، وبنغيّر بس السلسلة الجانبية.',
        blocks: [
          { k: 'terms', i: [
            ['β-lactam + thiazolidine', 'الحلقتين؛ الـ thiazolidine فيها كبريت'],
            ['Transpeptidase', 'الإنزيم اللي بيعمل الربط الأخير بالجدار؛ البنسلين بيتفاعل معه بشكل غير عكسي'],
            ['6-APA', '6-aminopenicillanic acid: منربطه بـ acid chlorides مختلفة — semi-synthesis']] },
          { k: 'pts', i: ['التصنيع الكامل صعب، والتغيير بيكون بس بالسلسلة الجانبية.'] }
        ] },
      { h: 'SAR البنسلينات', en: 'SAR of penicillins', sl: [67], idea: 'كل الهيكل ضروري، والكبريت بس اللي مش ضروري.',
        blocks: [
          { k: 'vs', th: ['الجزء', 'الحكم'], rows: [
            ['حلقة β-lactam المشدودة', 'ضرورية'],
            ['الكربوكسيل الحر', 'ضروري: ملح Na أو K، وبيرتبط بـ lysine'],
            ['النظام ثنائي الحلقات', 'مهم'],
            ['سلسلة acylamino الجانبية', 'ضرورية'],
            ['الكبريت', 'موجود عادةً، مش ضروري'],
            ['الفراغية', '2S:5R:6R']] }
        ] },
      { h: 'ليش البنسلين G حسّاس للحمض', en: 'Acid sensitivity of penicillin G', sl: [70, 73], idea: 'تلات أسباب، وبس السلسلة الجانبية منقدر نغيّرها.',
        blocks: [
          { k: 'steps', i: [
            ['شدّ الحلقات: رباعية ملتصقة بخماسية', ''],
            ['كربونيل الـ β-lactam نشيط جداً', ''],
            ['السلسلة الجانبية بتشارك بفتح الحلقة', 'self-destruct']] },
          { k: 'key', b: 'السببين 1 و2 ما بنقدر نغيّرهم؛ الحل بالسبب 3: **مجموعة ساحبة للإلكترونات** على السلسلة.' }
        ] },
      { h: 'Benzylpenicillin والمقاومة للـ β-lactamase', scene: 'betalactam', en: 'Penicillin G & β-lactamase resistance', sl: [74, 80], idea: 'درع فراغي بيبعد الـ β-lactamase — بس إذا كبر كتير بيبعد الـ transpeptidase كمان.',
        blocks: [
          { k: 'terms', i: [
            ['Penicillin G', 'Gram+ve، خصوصاً cocci اللي ما بتفرز β-lactamase؛ IV أو IM لأن الحمض بيكسره'],
            ['Procaine · benzathine', 'أملاح غير ذائبة: depot طويل المفعول'],
            ['Steric shield', 'مجموعة كبيرة على السلسلة بتمنع وصول β-lactamase']] },
          { k: 'vs', th: ['الدواء', 'الفكرة', 'الإعطاء'], rows: [
            ['Methicillin', 'أول مقاوم لـ β-lactamase الـ S. aureus، 2,6-dimethoxy؛ بلا ساحبة فحسّاس للحمض', 'حقن'],
            ['Nafcillin', 'أنشط من methicillin على staphylococci وstreptococci', 'حقن'],
            ['Temocillin', 'مقاوم بس ما بيشتغل على Gram+ve؛ لعدوى الدم والمسالك والتنفس بـ Gram-ve', '—'],
            ['Isoxazolyl penicillins', 'حلقة isoxazole: درع فراغي + ساحبة، ثبات أمام الحمض والإنزيم', 'فموية']] },
          { k: 'pts', i: [
            'نقل الـ methoxy لـ para أو شيله بيرجّع الـ methicillin حسّاس؛ ضعيف على كتير بكتيريا: MRSA، وما بينستعمل اليوم.',
            'الـ isoxazolyl: oxacillin، cloxacillin، flucloxacillin، dicloxacillin.', 'الفرق بينهم **نوع الهالوجين**، وهو بيأثر على الامتصاص وارتباط البروتين.',
            'Cloxacillin بينمتص أحسن من oxacillin، والـ **Flucloxacillin** أقل ارتباط بالبروتين.',
            'الـ Flucloxacillin خيار أول لعدوى الأذن بالمكورات العنقودية المقاومة؛ وكلهم **ما بيشتغلوا على Gram-ve**.',
            '**Co-fluampicil** = flucloxacillin + ampicillin.'] }
        ] },
      { h: 'البنسلينات واسعة الطيف', en: 'Broad-spectrum penicillins', sl: [81, 87], idea: 'مجموعة محبة للماء على كربون α بتساعد الدواء يعبر porins الـ Gram-ve.',
        blocks: [
          { k: 'key', b: 'الكارهة للماء بتفضّل Gram+ve؛ المحبة للماء NH₂ وOH وCO₂H بتزيد Gram-ve — أحسن شي على **الكربون α**.' },
          { k: 'vs', t: '3 عائلات', th: ['العائلة', 'الأدوية', 'الميزة'], rows: [
            ['A. Aminopenicillins', 'ampicillin، amoxicillin', 'فموية، خط أول، ثابتة للحمض بسبب NH₂، بس حسّاسة للـ β-lactamase'],
            ['B. Carboxypenicillins', 'carbenicillin، ticarcillin', 'طيف واسع بسبب COOH؛ حقن'],
            ['C. Ureidopenicillins', 'piperacillin، mezlocillin', 'يوريا على α؛ الأحدث وحلّت مكان B؛ حقن']] },
          { k: 'terms', i: [
            ['Pivampicillin · talampicillin · bacampicillin', 'prodrugs: استرات بتغلّق الكربوكسيل، لأن NH₂ وCOOH المتأيّنين بيضعفوا الامتصاص'],
            ['Carbenicillin', 'أول carboxypenicillin، حسّاس للحمض'],
            ['Carfecillin', 'وكمان indanyl carbenicillin: prodrugs بتنمتص أحسن'],
            ['Ticarcillin', 'thiophene بدل phenyl، نفس الطيف بجرعات أصغر (من الامتحانات)']] }
        ] }
    ]
  },
  {
    id: 'bli', go: [{ s: 'org', ch: 'alkenes', l: 'E وZ (رابطة Z بالـ enol ether)' }, { s: 'org', ch: 'ethers', l: 'السلفون (sulbactam وtazobactam)' }], t: 'مثبطات β-lactamase', en: 'β-Lactamase inhibitors', sl: [93, 101],
    mols: ['clavulanic-acid', 'sulbactam', 'tazobactam'],
    secs: [
      { h: 'Clavulanic acid', scene: 'betalactam:clav', en: 'Clavulanic acid', sl: [95, 97], idea: 'مضاد ضعيف، بس بيقتل الـ β-lactamase بشكل غير عكسي.',
        blocks: [
          { k: 'key', b: 'مثبّط قوي وغير عكسي لمعظم الـ β-lactamases: **suicide substrate**.' },
          { k: 'pts', i: [
            'مع **amoxicillin**: بتقلّ جرعة الأموكسي وبيوسع الطيف؛ ومع **ticarcillin** بالوريد.',
            'أول مركب طبيعي من نوعه: β-lactam ملتصقة بـ **oxazolidine** بدل حلقة الكبريت، و**ما فيه سلسلة acylamino**.'] },
          { k: 'chips', t: 'شروط التثبيط', i: ['β-lactam مشدودة', 'enol ether', 'رابطة Z — الـ E أضعف', 'ما في بديل على C-6', 'R على 2 و5', 'الكربوكسيل'] }
        ] },
      { h: 'Sulbactam وTazobactam', en: 'Sulbactam & tazobactam', sl: [98, 99], idea: 'تنينهم penicillanic acid sulfones، وsuicide substrates للـ β-lactamases.',
        blocks: [
          { k: 'vs', th: ['', 'Sulbactam', 'Tazobactam'], rows: [
            ['الطيف', 'أوسع من clavulanic acid بس أضعف', 'نفس طيف sulbactam'],
            ['القوة', 'أضعف', 'أقرب لـ clavulanic acid'],
            ['الشريك بالوريد', 'ampicillin = Unasyn', 'piperacillin = Tazocin · Zosyn، أوسع بنسلين طيفاً']] }
        ] }
    ]
  },
  {
    id: 'ceph', go: [{ s: 'org', ch: 'halides', l: 'المجموعة المغادرة وSN2' }, { s: 'org', ch: 'cyclo', l: 'شدّ الحلقات (6 مع 4)' }, { s: 'org2', ch: 'sn', l: 'ترتيب المجموعات المغادرة' }, { s: 'org2', ch: 'deriv', l: 'تحلل 3-acetoxymethyl والـ lactone' }], t: 'السيفالوسبورينات', en: 'Cephalosporins', sl: [102, 161],
    mols: ['cefamandole', 'cefoperazone', 'cefalexin', 'cephradine', 'cefadroxil', 'cephalothin', 'cefazolin', 'cefaclor', 'cefprozil', 'cefoxitin', 'cefmetazole', 'cefuroxime', 'cefixime', 'cefotaxime', 'ceftizoxime', 'ceftriaxone', 'ceftazidime', 'ceftibuten', 'cefpirome', 'cefepime', 'ceftaroline'],
    secs: [
      { h: 'Cephalosporin C وخصائصه', en: 'Cephalosporin C', sl: [104, 110], scene: 'betalactam', idea: 'β-lactam مع حلقة سداسية: أضعف من البنسلين بس أثبت.',
        blocks: [
          { k: 'vs', th: ['', 'Cephalosporin C مقابل البنسلين'], rows: [
            ['الحلقة التانية', 'dihydrothiazine سداسية'],
            ['القوة', '1/1000 من penicillin G'],
            ['الطيف', 'أنشط على Gram-ve: Salmonella؛ واسع بيشبه ampicillin'],
            ['الثبات', 'أثبت أمام الحمض والـ β-lactamase، خصوصاً تبع Gram+ve'],
            ['الحساسية', 'أقل']] },
          { k: 'key', b: '**3-acetoxymethyl أنشط موقع**: بيتحلل بالحمض لـ desacetyl، وبعدين لاكتون غير فعّال.' },
          { k: 'pts', i: ['ثاني عائلة β-lactam كبيرة؛ أول واحد من فطر بالأربعينات، وتركيبه انعرف 1961 بالأشعة السينية.'] }
        ] },
      { h: 'SAR والتصنيع', en: 'SAR & synthesis', sl: [111, 113], idea: 'سلسلة C-7 بتغيّر الطيف، وسلسلة C-3 بتغيّر الحركية.',
        blocks: [
          { k: 'chips', t: 'ضروري', i: ['β-lactam مشدودة', 'كربوكسيلات متأيّنة', 'سلسلة acylamino', 'هيدروجينات cis'] },
          { k: 'vs', t: 'مواقع التعديل', th: ['الموقع', 'بيغيّر'], rows: [
            ['سلسلة 7-acylamino', 'الطيف'],
            ['سلسلة 3-acetoxymethyl', 'الأيض والحركية؛ مجموعة مغادرة أحسن = نشاط أحسن'],
            ['بديل إضافي على C-7', '—']] },
          { k: 'pts', i: [
            'شدّ الحلقات أقل من البنسلين.',
            'الـ **7-ACA** ما انحصل بالتخمير ولا إنزيمياً، فبينحصل بـ **التحلل الكيميائي لـ cephalosporin C**، وبعدين acylation.'] }
        ] },
      { h: 'تحسينات المشتقات', en: 'Improving derivatives', sl: [114, 122], idea: 'تلات أهداف: ثبات للحمض، امتصاص فموي، ومقاومة للـ β-lactamase.',
        blocks: [
          { k: 'vs', th: ['الهدف', 'الحل'], rows: [
            ['ثبات للحمض', 'NH₂ على α: phenylglycyl بيعمل zwitterion؛ وما في مجموعة مغادرة على C-3'],
            ['امتصاص فموي', 'استرات على 2-COOH: cefuroxime axetil؛ zwitterion أو غير مشحون أحسن من الأنيون'],
            ['مقاومة β-lactamase', 'مجموعات قطبية، عوائق فراغية، alkoximino، أو 7α-methoxy']] },
          { k: 'terms', t: 'أمثلة المقاومة', i: [
            ['Polar groups', 'cefamandole، cefonicid'],
            ['Steric', 'cefoperazone: فيه نفس مجموعة piperacillin'],
            ['Alkoximino', 'cefuroxime، cefotaxime، ceftizoxime، ceftriaxone؛ وceftazidime أقوى لأن عليه مجموعة قطبية'],
            ['7α-methoxy = cephamycins', 'cefoxitin، cefotetan، cefmetazole']] },
          { k: 'pts', i: ['الـ Cephaloglycin امتصاصه ضعيف رغم الـ phenylglycyl، لأن 3-acetoxyl بيتحلل بالمعدة.'] }
        ] },
      { h: 'الجيل الأول', en: 'First generation', sl: [123, 130], idea: 'أنشط على Gram+ve، ومعظمهم حقن إلا تلاتة.',
        blocks: [
          { k: 'key', b: 'كل ما زاد الجيل: طيف أوسع على Gram-ve، Gram+ve أقل شوي، ومقاومة أكتر للـ β-lactamase.' },
          { k: 'pts', i: ['الأول أضعف من البنسلينات بس طيفه أحسن، ومعظمه حقن **إلا cefalexin وcephradine وcefadroxil**.'] },
          { k: 'terms', i: [
            ['Cefalexin', 'NH₂ على α للثبات، وmethyl بدل acetoxymethyl على C-3؛ فموي، الأكل ما بيأثر، للـ UTI البسيطة'],
            ['Cephradine', 'فموي وحقن، شبيه cefalexin'],
            ['Cefadroxil', 'فموي، مرة باليوم: إخراج بولي بطيء؛ الـ D-p-hydroxyphenylglycyl أنشط بكتير من L'],
            ['Cephalothin', 'الـ acetyloxy على C-3 بيتحلل بالـ esterase لكحول أضعف؛ حقن، ألم وthrombophlebitis'],
            ['Cefazolin', 'thiadiazole فيها thiol بدل acetoxy على C-3؛ مستوى دم أعلى، نصف عمر أطول، ألم أقل']] }
        ] },
      { h: 'الجيل الثاني', en: 'Second generation', sl: [131, 138], idea: 'Cl أو propenyl على C-3 للفم، وmethoxy أو oximino للمقاومة.',
        blocks: [
          { k: 'terms', i: [
            ['Cefaclor', 'فموي، Cl بدل methyl على C-3: bioisostere ثابت للحمض'],
            ['Cefprozil', 'فموي، propenyl على C-3، مرتين باليوم'],
            ['Cephamycins', 'methoxy على C-7 بيحمي من β-lactamase؛ cephamycin C أول β-lactam من بكتيريا'],
            ['Cefoxitin', 'carbamate على C-3 بيثبّته أمام esterases؛ 3–4 مرات باليوم، حقن'],
            ['Oximinocephalosporins', 'iminomethoxy على α بتزيد الثبات'],
            ['Cefuroxime', 'أول oximino؛ بيوصل للسحايا الملتهبة: meningitis'],
            ['Cefuroxime axetil', 'prodrug فموي']] },
          { k: 'pts', i: ['امتصاص الـ cefuroxime axetil بيزيد بالأكل، وبيقلّ بمضادات الحموضة والـ H2 blockers.'] }
        ] },
      { h: 'الجيل الثالث', en: 'Third generation', sl: [139, 148], idea: 'aminothiazole بدل furan بيفتح باب Gram-ve وبيقوّي الارتباط.',
        blocks: [
          { k: 'key', b: '**استبدال furan بـ aminothiazole** بيزيد اختراق Gram-ve وارتباط الـ transpeptidase.' },
          { k: 'terms', i: [
            ['Cefixime', 'أول جيل تالت فموي مش prodrug — ناقل الـ dipeptides؛ للقصبات والحلق واللوز والأذن'],
            ['Cefotaxime', 'بيتحوّل جزئياً لـ desacetyl أضعف؛ بيوصل للسحايا؛ حقن'],
            ['Ceftizoxime', 'قوي على Gram+ve، ما بيتأيّض، بيوصل للسحايا، 3 مرات باليوم'],
            ['Ceftriaxone', 'مرة باليوم: ارتباط بروتين عالي وإخراج بطيء؛ بالصفراء والبول؛ بيوصل للسحايا'],
            ['Ceftazidime', 'ضد Pseudomonas؛ 2-methylpropionic-oximinoacyl، وpyridinium على C-3: zwitterion'],
            ['Ceftibuten', 'فموي، أعلى توافر فموي بالجيل التالت']] },
          { k: 'pts', i: ['الـ Ceftriaxone عليه حلقة dioxotriazine حمضية على C-3، وأضعف من cefotaxime على Gram+ve.'] }
        ] },
      { h: 'الجيل الرابع والخامس والمقاومة', en: '4th & 5th generations, resistance', sl: [149, 160], idea: 'zwitterion بيخترق Gram-ve بقوة، والخامس بيوصل لـ MRSA.',
        blocks: [
          { k: 'terms', i: [
            ['4th: cefpirome · cefepime', 'oximino، zwitterion: موجب على C-3 وكربوكسيلات سالبة على C-2؛ حقن'],
            ['5th: ceftaroline fosamil', 'prodrug بينزع الفوسفات بالبلازما؛ على MRSA وMDRSP، والـ 1,3-thiazole مهمة']] },
          { k: 'pts', i: [
            'الرابع ارتباطه قوي بالـ transpeptidase وضعيف بالـ β-lactamases.',
            'methoximino + aminothiazolyl = ثبات إضافي.'] },
          { k: 'chips', t: 'المقاومة', i: ['تغيير PBP', 'β-lactamases', 'الدواء ما بيوصل لـ PBP'] },
          { k: 'key', b: '7-acylamino = **الطيف**؛ C-3 = **الأيض والحركية**.' },
          { k: 'pts', i: ['الـ methyl على C-3 منيح للامتصاص وسيئ للنشاط، إلا مع مجموعة محبة للماء على α.'] }
        ] }
    ]
  },
  {
    id: 'carb', go: [{ s: 'org', ch: 'stereo', l: 'الفراغية على C-6' }, { s: 'org', ch: 'alcohols', l: 'الـ hydroxyethyl (الكحولات)' }], t: 'الكاربابينيمات والمونوباكتامات', en: 'Carbapenems & monobactams', sl: [162, 182],
    mols: ['thienamycin', 'imipenem', 'cilastatin', 'meropenem', 'ertapenem', 'aztreonam', 'tigemonam'],
    secs: [
      { h: 'Thienamycin', en: 'Thienamycin', sl: [164, 168], scene: 'betalactam:blac', idea: 'أول كاربابينيم: طيف واسع جداً، بس الكلية بتكسّره.',
        blocks: [
          { k: 'key', b: 'طيف واسع جداً على Gram+ve وGram-ve **بما فيهم P. aeruginosa**، سمّيته قليلة ومقاوم للـ β-lactamase.' },
          { k: 'vs', th: ['', 'مقابل البنسلين'], rows: [
            ['مشترك', 'نظام ثنائي فيه β-lactam، و2-carboxyl'],
            ['مختلف', 'ما فيه كبريت بالحلقة ولا سلسلة acylamino'],
            ['C-2=C-3', 'رابطة مزدوجة بتزيد الشدّ والتفاعل: غير ثابت وما بينمتص بالفم'],
            ['C-6', '1-hydroxyethyl بفراغية معاكسة: سبب مقاومته للـ β-lactamase'],
            ['C-3', '2-aminoethylthio']] },
          { k: 'pts', i: ['المشكلة: إنزيم **DHP-I الكلوي** بيكسّره، وكمان بيتفكك بالماء، فما انباع.'] }
        ] },
      { h: 'Imipenem', en: 'Imipenem', sl: [169, 170], idea: 'thienamycin معدّل، وبدّه cilastatin يحميه من الكلية.',
        blocks: [
          { k: 'terms', i: [['Imipenem', 'N-formimidoyl من thienamycin · 1985'], ['Cilastatin', 'مثبّط DHP-I، بينعطى معه']] },
          { k: 'pts', i: [
            'ثابت أمام معظم β-lactamases، و**بيثبّط β-lactamases من Gram-ve** مقاومة للبيتالاكتامات التانية.',
            'مع aminoglycoside تآزر، بس **ممنوع بنفس قنينة الوريد** لأنهم غير متوافقين كيميائياً.'] }
        ] },
      { h: 'الكاربابينيمات الأحدث', en: 'Newer carbapenems', sl: [171, 176], idea: 'β-methyl على 4 بيحمي من DHP-I، فما عاد في حاجة لـ cilastatin.',
        blocks: [
          { k: 'pts', i: ['المطلوب: ثبات أمام DHP-I وcarbapenemases، فعالية على MRSA وP. aeruginosa، وحركية أحسن.'] },
          { k: 'chips', t: 'ضروري للطيف والثبات', i: ['C-2=C-3', '2-carboxyl', '6-α-hydroxyethyl'] },
          { k: 'pts', i: ['**β-methyl على 4** = ثبات أمام DHP-I؛ والموضع 3 بيأثر على الطيف: الاختراق، الـ zwitterion.'] },
          { k: 'vs', th: ['', 'Meropenem', 'Ertapenem · 2002'], rows: [
            ['الفكرة', 'جيل تاني؛ ما بيتكسّر بـ DHP-I', 'زي meropenem، مع methyl إضافي'],
            ['الطيف', 'أقوى من imipenem على Gram-ve واللاهوائيات، أضعف شوي على Gram+ve؛ ما بيشتغل على MRSA', '—'],
            ['الجرعة', 'مش فموي، نفروتوكسيته أقل، بلا cilastatin', 'benzoic acid متأيّن بيزيد ارتباط البروتين: مرة باليوم']] },
          { k: 'key', b: 'الكاربابينيمات **أوسع البيتالاكتامات طيفاً**.' }
        ] },
      { h: 'المونوباكتامات', en: 'Monobactams', sl: [177, 181], idea: 'حلقة β-lactam لحالها بتكفي — والطيف Gram-ve بس.',
        blocks: [
          { k: 'key', b: 'الحلقة التانية **مش دايماً ضرورية**. فعالية متوسطة على Gram-ve بما فيهم P. aeruginosa، **ولا شي على Gram+ve**.' },
          { k: 'pts', i: ['سمّيتها قليلة، والبداية من **sulfazecin**: ضعيف بس مقاوم جداً للـ β-lactamase.'] },
          { k: 'vs', th: ['', 'Aztreonam', 'Tigemonam'], rows: [
            ['الإعطاء', 'حقن: أقل من 1% بينمتص، والملح بيذوب', 'فموي، للـ UTI'],
            ['الطيف', 'Gram-ve بس', 'زي aztreonam بس ما بيشتغل على P. aeruginosa'],
            ['التركيب', '4-methyl بيزيد الثبات والفعالية؛ 3-methoxy انشالت لأنها كانت بتضعف', '4,4-dimethyl بتقلّل القوة شوي وبتحسّن الفم']] },
          { k: 'pts', i: ['الـ Aztreonam تصنيع كامل، ومقاومته زي ceftazidime: نفس مجموعة isobutyric acid oximinoacyl.'] }
        ] }
    ]
  },
  {
    id: 'synth', go: [{ s: 'org', ch: 'stereo', l: 'racemate وenantiomers (ofloxacin)' }, { s: 'org2', ch: 'carb2', l: 'methenamine وformaldehyde' }, { s: 'org2', ch: 'arom', l: 'nitrofurantoin والحلقات غير المتجانسة' }], t: 'المضادات الصناعية: كينولونات ونيترو', en: 'Quinolones, nitroimidazoles, nitrofurans, methenamine', sl: [183, 227],
    mols: ['nalidixic-acid', 'cinoxacin', 'oxolinic-acid', 'norfloxacin', 'enoxacin', 'ciprofloxacin', 'ofloxacin', 'levofloxacin', 'lomefloxacin', 'sparfloxacin', 'grepafloxacin', 'temafloxacin', 'gatifloxacin', 'gemifloxacin', 'moxifloxacin', 'trovafloxacin', 'metronidazole', 'tinidazole', 'nitrofurazone', 'furazolidone', 'nitrofurantoin', 'methenamine'],
    secs: [
      { h: 'الكينولونات: الآلية', scene: 'gyrase', en: 'Quinolones: mechanism', sl: [185, 192], idea: 'بتثبّت المعقّد بين DNA والـ topoisomerases، فالخيط بيضل مقطوع.',
        blocks: [
          { k: 'vs', th: ['البكتيريا', 'الهدف'], rows: [['Gram+ve', 'topoisomerase IV'], ['Gram-ve', 'topoisomerase II · DNA gyrase']] },
          { k: 'pts', i: [
            'مفيدة للـ UTI والعدوى المقاومة، ضعيفة على اللاهوائيات.',
            '**Nalidixic acid** أول واحد سنة 1962، و**enoxacin** بالثمانينات وسّع الطيف.'] },
          { k: 'key', b: '**6-fluoro و7-piperazinyl** = طيف أوسع: Gram-ve إضافية وGram+ve.' },
          { k: 'pts', i: ['بتعمل **chelates** مع Ca وMg وZn وFe وAl وBi — مضادات الحموضة والحديد والمكملات بتقلّل الامتصاص.'] }
        ] },
      { h: 'SAR الكينولونات', en: 'SAR of quinolones', sl: [193, 196], idea: '2 و3 و4 ثابتين؛ والباقي بيلعب بالطيف والقوة.',
        blocks: [
          { k: 'vs', th: ['الموضع', 'الأحسن'], rows: [
            ['2 · 3 · 4', 'ما بتتغير: H على 2، COOH على 3، أكسجين C=O على 4'],
            ['6', 'فلور: أقوى 5–100 مرة'],
            ['1', 'alkyl؛ cyclopropyl بيقوّي Gram-ve؛ 2,4-difluorophenyl على اللاهوائيات'],
            ['5', 'NH₂ أو CH₃ بتقوّي على Gram+ve'],
            ['7', 'الطيف والحركية: aminopyrrolidines = Gram+ve؛ piperazines = Gram-ve'],
            ['8', 'CF وCCl وCOMe']] },
          { k: 'pts', i: [
            'أمثلة الموضع 1: cyclopropyl بالـ cipro وsparfloxacin، وdifluorophenyl بالـ temafloxacin.', 'أمثلة الموضع 5: NH₂ بالـ sparfloxacin، وCH₃ بالـ grepafloxacin.',
            'على 7: alkyl إضافي بيقوّي Gram+ve وبيطوّل نصف العمر.',
            'استبدال N8 بـ C قلّل الأعراض وقوّى على S. aureus.'] }
        ] },
      { h: 'التصنيف والأجيال', en: 'Classes & generations', sl: [197, 198], idea: 'كل جيل بيزيد الطيف، والرابع بيضرب الإنزيمين.',
        blocks: [
          { k: 'vs', t: 'صنفين', th: ['', 'أمثلة'], rows: [['بس 3-COOH متأيّن', 'nalidixic، oxolinic، cinoxacin'], ['COOH مع piperazine قاعدي و6-F: zwitterion', 'norfloxacin، ciprofloxacin...']] },
          { k: 'vs', t: 'الأجيال', th: ['الجيل', 'الأدوية'], rows: [
            ['1، بلا فلور', 'nalidixic acid، cinoxacin، oxolinic acid'],
            ['2', 'norfloxacin، ciprofloxacin، enoxacin، lomefloxacin، ofloxacin'],
            ['3، streptococci', 'grepafloxacin، levofloxacin، sparfloxacin، temafloxacin'],
            ['4، gyrase + topo IV، مقاومة أبطأ', 'gatifloxacin، gemifloxacin، moxifloxacin، trovafloxacin']] }
        ] },
      { h: 'أدوية مهمة', en: 'Key quinolones', sl: [199, 209], idea: 'كل دواء إله نقطة يتميّز فيها: توافر، تداخل، أو حساسية للضوء.',
        blocks: [
          { k: 'terms', i: [
            ['Norfloxacin', 'الفلور بيقوّي Gram+ve، والـ piperazine على Pseudomonas'],
            ['Enoxacin', 'توافر 98%؛ بيقلّل تصفية theophylline لأنه بيثبّط CYP450'],
            ['Ciprofloxacin', 'توافر 70–80%، بيوصل للسائل الدماغي؛ لالتهاب المعدة والأمعاء والقصبات والرئة بـ Gram-ve'],
            ['Ofloxacin', '1 و8 مربوطين بحلقة oxazine؛ توافر 95–100%؛ racemate لأن فيه كربون غير متماثل'],
            ['Levofloxacin', 'الـ 3S(-) الأنشط، 8–125 مرة'],
            ['Lomefloxacin', 'فيه فلورين، مرة باليوم؛ أعلى phototoxicity: فلور تاني على 8'],
            ['Sparfloxacin', 'أقوى على Gram+ve، نصف عمر 18 ساعة؛ أقل phototoxicity: 5-amino بتعاكس 8-F']] },
          { k: 'pts', i: [
            'الـ Ciprofloxacin **ما بيختلط IV مع أدوية قلوية**: ticarcillin، mezlocillin، aminophylline.',
            'تصنيعه 7 خطوات، و**الـ piperazinyl بينضاف آخر خطوة**.'] }
        ] },
      { h: 'Nitroimidazoles وnitrofurans وmethenamine', en: 'Nitroimidazoles, nitrofurans & methenamine', sl: [210, 227], idea: 'مجموعة النيترو لازم تنختزل لتشتغل — وهاد بيصير باللاهوائيات.',
        blocks: [
          { k: 'terms', i: [
            ['Metronidazole · tinidazole', 'bactericidal: بيضرّوا DNA لما تنختزل النيترو، باللاهوائيات بس'],
            ['Nitrofurans', 'مشتقات 5-nitro-2-furaldehyde؛ النيترو لازم على الموضع 5؛ ممكن تكون مسرطنة'],
            ['Nitrofurazone', 'موضعي للحروق؛ ما بيشتغل على الفطريات ولا P. aeruginosa'],
            ['Furazolidone', 'إسهال بكتيري أو أوالي؛ بيثبّط aldehyde dehydrogenase فممنوع الكحول'],
            ['Nitrofurantoin', 'فموي للـ UTI']] },
          { k: 'chips', t: 'استعمالات الـ metronidazole', i: ['bacterial vaginosis', 'trichomonas', 'giardia', 'C. difficile', 'H. pylori'] },
          { k: 'steps', t: 'Methenamine', i: [
            ['بالـ pH الحمضي بالكلية بيحرّر formaldehyde', ''],
            ['مطهّر بولي للـ UTI المزمنة، مع محمّض', 'sodium biphosphate'],
            ['بكتيريا الـ urease بترفع الـ pH وبتعطّله، والحل', 'acetohydroxamic acid']] }
        ] }
    ]
  },
  {
    id: 'tb', go: [{ s: 'org', ch: 'stereo', l: 'dextro وmeso (ethambutol)' }, { s: 'org2', ch: 'arom', l: 'حلقة pyridine' }, { s: 'org2', ch: 'deriv', l: 'pyrazinamide: أميد بيصير حمض' }], t: 'أدوية السل', en: 'Antitubercular agents', sl: [228, 237], mols: ['isoniazid', 'ethionamide', 'pyrazinamide', 'ethambutol'],
    secs: [
      { h: 'Isoniazid', en: 'Isoniazid', sl: [229, 232], scene: 'tbwall', idea: 'أكتر دواء للسل؛ prodrug بيوقف تصنيع mycolic acid.',
        blocks: [
          { k: 'steps', i: [['Isoniazid، prodrug', 'pyridine-4-carbohydrazide'], ['بينشّطه إنزيم البكتيريا', 'KatG · catalase-peroxidase'], ['بيثبّط تصنيع mycolic acid بالجدار', '']] },
          { k: 'pts', i: [
            'السلالات المقاومة بتعطّل الـ KatG؛ والـ isoniazid بيتأيّض بالكبد بالـ acetylation.',
            'bactericidal للبكتيريا سريعة الانقسام، وbacteriostatic للبطيئة؛ وmild MAO inhibitor.'] },
          { k: 'vs', t: 'SAR', th: ['الموقع', 'الحكم'], rows: [
            ['N-1 بالهيدرازين', 'لازم حر'], ['N-2', 'ممكن alkyl'], ['حلقة الـ pyridine', 'تغييرها بيضعفه'], ['isopropyl على N-2', 'iproniazid: منبّه نفسي حركي']] }
        ] },
      { h: 'Ethionamide, pyrazinamide, ethambutol', en: 'Second-line & companion drugs', sl: [234, 236], idea: 'كل واحد بيضرب نقطة مختلفة، وبينعطوا مع بعض.',
        blocks: [
          { k: 'terms', i: [
            ['Ethionamide', 'ضعيف بالمختبر بس فعّال بالجسم لذوبانه بالدهن؛ البديل على 2 بيقوّيه، عكس isoniazid؛ للسل المقاوم'],
            ['Pyrazinamide', 'prodrug: pyrazinamidase بيحوّله لـ pyrazinoic acid؛ بيقتل البكتيريا الخاملة، مع أدوية تانية'],
            ['Ethambutol', 'bacteriostatic، بيثبّط arabinosyl transferase؛ مع isoniazid وrifampicin وpyrazinamide']] },
          { k: 'key', b: 'بالـ ethambutol: الـ **dextro أنشط 16 مرة من meso**.' }
        ] }
    ]
  },
  {
    id: 'prot', go: [{ s: 'org', ch: 'alcohols', l: 'الـ OH والكيتون (ketal بالماكروليدات)' }, { s: 'org', ch: 'stereo', l: 'الفراغية' }, { s: 'org2', ch: 'carb2', l: 'ketal الـ erythromycin (hemiacetal وacetal)' }, { s: 'org2', ch: 'deriv', l: 'استرات chloramphenicol' }], t: 'مثبطات تصنيع البروتين وvancomycin', en: 'Protein synthesis inhibitors', sl: [238, 293],
    mols: ['streptomycin', 'kanamycin', 'amikacin', 'gentamicin', 'sisomicin', 'netilmicin', 'tobramycin', 'neomycin', 'paromomycin', 'plazomicin', 'tetracycline', 'doxycycline', 'minocycline', 'chlortetracycline', 'oxytetracycline', 'demeclocycline', 'methacycline', 'tigecycline', 'erythromycin', 'clarithromycin', 'azithromycin', 'telithromycin', 'lincomycin', 'clindamycin', 'chloramphenicol', 'vancomycin', 'linezolid', 'radezolid', 'rifampicin'],
    secs: [
      { h: 'Aminoglycosides', scene: 'ribo', en: 'Aminoglycosides', sl: [240, 252], idea: 'polycations بترتبط بالـ 30S وبتخلّي الريبوسوم يقرأ غلط.',
        blocks: [
          { k: 'steps', i: [['بترتبط بـ 16S rRNA بالـ 30S', ''], ['قراءة غلط للشيفرة، والـ translocation بيوقف', ''], ['Bactericidal على Gram-ve الهوائية', '']] },
          { k: 'key', b: '**امتصاصها بالفم أقل من 1%**؛ والأعراض **ototoxicity وnephrotoxicity**.' },
          { k: 'pts', i: [
            'أول واحد **streptomycin** سنة 1944، و**amikacin** نصف مصنّع.', 'وكمان kanamycin، neomycin، paromomycin، gentamicin، tobramycin، netilmicin.',
            'الـ kanamycin والـ neomycin والـ paromomycin بالفم لعدوى الأمعاء.',
            'مع β-lactam **تآزر**، مثل carbenicillin + gentamicin على P. aeruginosa — بس **مش بنفس المحلول**.',
            'كيميائياً: سكريات أمينية حول **1,3-diaminoinositol**: streptamine أو 2-deoxystreptamine.',
            'قاعدية جداً، بتنباع كـ **sulfates**، وما بتوصل للـ CNS.'] },
          { k: 'terms', i: [
            ['Resistance', 'إنزيمات بتعمل N-acetylation أو O-phosphorylation أو O-adenylation'],
            ['Amikacin', 'L-AHBA على 1-amino بالـ kanamycin A؛ مقاوم لمعظم الإنزيمات'],
            ['Netilmicin', '1-N-ethylsisomicin: reductive ethylation'],
            ['Gentamicin', 'قوي على P. aeruginosa، وموضعي للحروق']] }
        ] },
      { h: 'Tetracyclines', scene: 'ribo:tet', en: 'Tetracyclines', sl: [253, 263], idea: 'أوسع طيف، بس بتمسك المعادن — بالأمعاء وبالعظم والأسنان.',
        blocks: [
          { k: 'pts', i: ['**Bacteriostatic** و**أوسع طيف** بين المضادات، وكمان على الملاريا؛ بترتبط بالـ **30S** وبتمنع aminoacyl-tRNA.'] },
          { k: 'terms', i: [
            ['Drug of choice', 'Lyme، rickettsia، Chlamydia'],
            ['Doxycycline', 'للملاريا'],
            ['Minocycline', 'أوسعهم طيفاً'],
            ['6-deoxy', 'doxycycline وminocycline أذوب بالدهن، فامتصاصها أحسن'],
            ['Tigecycline', 'أول glycylcycline']] },
          { k: 'key', b: '**Chelates** مع Ca وMg وFe: الحليب والمضادات الحموضة بتقلّل الامتصاص.' },
          { k: 'pts', i: [
            'بتترسّب بالعظم والأسنان، و**اصفرار الأسنان بيغمق مع الوقت**: تفاعل ضوئي.',
            'بتعبر المشيمة والحليب، وممكن تعمل Candida superinfection.',
            'أقل من 4 حلقات = غير فعّال.'] }
        ] },
      { h: 'Macrolides وlincosamides', scene: 'ribo:mac', en: 'Macrolides & lincosamides', sl: [264, 277], idea: 'لاكتون كبير مع سكر أميني، بيرتبط بالـ 50S.',
        blocks: [
          { k: 'pts', i: [
            '**Bacteriostatic**، التركيب: **حلقة لاكتون كبيرة + كيتون + سكر أميني**، قاعدية ضعيفة pKa ~8.',
            'الطيف زي البنسلين، وكمان Mycoplasma وChlamydia وLegionella؛ ضعيفة على معظم Gram-ve bacilli.'] },
          { k: 'vs', th: ['الدواء', 'الحلقة', 'الميزة'], rows: [
            ['Erythromycin', '14 ذرة', 'غير ثابت بالحمض: كيتون + OH بيعملوا ketal، فحبة مغلّفة؛ بيثبّط CYP450'],
            ['Clarithromycin', '6-methyl ether', 'ثبات حمضي وامتصاص أحسن'],
            ['Azithromycin', '15 ذرة فيها N-methyl: azalide', 'ما بيثبّط CYP450، نصف عمر أطول، على معدة فاضية'],
            ['Telithromycin · ketolide', 'السكر cladinose صار كيتون', 'وحلقة carbamate ملتصقة']] },
          { k: 'key', b: 'الـ erythromycin بالـ **50S** — **ما بينعطى مع chloramphenicol**: نفس المكان.' },
          { k: 'terms', i: [['Clindamycin', '7-chloro-7-deoxylincomycin: زي الماكروليدات؛ ممكن يعمل pseudomembranous colitis وعلاجه vancomycin']] }
        ] },
      { h: 'Chloramphenicol', scene: 'ribo:chl', en: 'Chloramphenicol', sl: [278, 281], idea: 'فعّال بالـ 50S، بس النيترو بتعطيه سمّية خطيرة.',
        blocks: [
          { k: 'pts', i: [
            'بيرتبط بالـ **50S**، **bacteriostatic**، وما بينعطى مع الماكروليدات والـ lincosamides.',
            '**النيترو والـ OH الثنتين** بيشاركوا بالارتباط، والـ dichloroacetamide مهم.',
            'للتيفوئيد والسحايا والعين وrickettsia.'] },
          { k: 'key', b: 'السمّية من النيترو: **aplastic anemia**، و**gray baby syndrome** عند الرضّع.' },
          { k: 'terms', i: [['Palmitate', 'prodrug بلا طعم للأطفال'], ['Sodium succinate', 'ذائب للوريد']] }
        ] },
      { h: 'Vancomycin وoxazolidinones وrifamycins', en: 'Vancomycin, oxazolidinones & rifamycins', sl: [283, 292], idea: 'تلات حلول لـ MRSA والسل: جدار، ريبوسوم، وRNA polymerase.',
        blocks: [
          { k: 'terms', i: [
            ['Vancomycin', 'glycopeptide bactericidal ضيق الطيف، بيثبّط الجدار؛ الدواء الأساسي لـ MRSA'],
            ['Oxazolidinones', 'صناعية، bacteriostatic: بترتبط بالـ 50S وبتمنع تكوين 70S، بمرحلة أبكر'],
            ['Linezolid · 2000', 'Gram+ve بما فيهم MRSA وVRE؛ امتصاص فموي 100%'],
            ['Radezolid', 'ارتباطه أقوى بـ 10,000 مرة'],
            ['Rifamycins', 'بتثبّط RNA polymerase'],
            ['Rifampicin', 'نصف مصنّع من rifamycin B، للسل والمكورات العنقودية']] },
          { k: 'key', b: 'الـ vancomycin **ما بينمتص بالفم**: IV مش IM كل 12 ساعة، وبالفم بس لـ C. difficile.' },
          { k: 'pts', i: [
            'كبير، فما بيعبر غشاء Gram-ve؛ وطلعت المقاومة VRE سنة 1989 وVRSA سنة 1996.',
            'بالـ rifampicin: حلقة الـ naphthalene والـ OH ضرورية، وهو zwitterion.'] }
        ] }
    ]
  },
  {
    id: 'nsaid', go: [{ s: 'org', ch: 'stereo', l: 'R وS بالـ ibuprofen' }, { s: 'org', ch: 'alcohols', l: 'حموضة الـ phenol والكربوكسيل' }, { s: 'org2', ch: 'acids', l: 'حموضة الكربوكسيل' }], t: 'مضادات الالتهاب (NSAIDs)', en: 'NSAIDs', sl: [294, 301], mols: ['aspirin', 'salicylic-acid', 'celecoxib', 'paracetamol'],
    secs: [
      { h: 'نظرة عامة', en: 'Overview', sl: [296, 301], scene: 'cox', idea: 'الفائدة من تثبيط COX-2، والأعراض من COX-1.',
        blocks: [
          { k: 'vs', th: ['', 'COX-1', 'COX-2'], rows: [['متى', 'دائم: المعدة والكلية والصفائح', 'بيتحفّز بالالتهاب'], ['تثبيطه', 'الأعراض', 'الفائدة']] },
          { k: 'pts', i: [
            'الـ NSAIDs، منها aspirin وacetaminophen، بتقلّل البروستاغلاندينات.',
            'الأعراض: تهيّج وضرر المعدة، نزيف، ضرر كلوي، تشنّج قصبي.'] },
          { k: 'key', b: '**Dual insult**: ضرر حمضي مباشر، ونقص البروستاغلاندينات الحامية.' },
          { k: 'pts', i: [
            'لهيك طلعت **coxibs**، وكلها انسحبت لخطر قلبي إلا **celecoxib** سنة 1998.',
            'الشرائح بهالفصل مختصرة، 8 شرائح بس، وفيها تصنيف المثبطات بدون تفاصيل.'] }
        ] }
    ]
  }
];
