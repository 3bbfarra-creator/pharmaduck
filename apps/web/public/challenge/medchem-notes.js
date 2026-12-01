/* PharmaDuck — الكيمياء الدوائية: ملخص الشرائح (2026-12-01)
   One entry per chapter of the course slides (Pharmaceutical Chemistry 1, 301 slides). Everything here is taken from the slides;
   sl = slide range, every section has its own slides. **text** = bold. mols = molecules of the 3D section that belong to the chapter
   (ids from medchem-data.js); a molecule named in a point can be opened from the chapter's 3D buttons.
   go = «ارجع لشرحها بالعضوية» links: { s: 'org', ch: chapter id in organic-notes.js, l: button text }; s: 'org2' = organic part 2
   (organic2-notes.js).
   Chapter ids are also used by the past questions (medchem-past.js, field ch). */
window.PD_MED_NOTES = [
  {
    id: 'intro', t: 'مقدمة: شو هي الكيمياء الدوائية', en: 'Introduction', sl: [2, 30], mols: [],
    secs: [
      { h: 'الدواء والكيمياء الدوائية', sl: [2, 12], pts: [
        'الدواء مادة كيميائية تركيبها معروف غالباً، وبتعطي تأثير بيولوجي لما تنعطى لكائن حي.',
        '**Medicinal chemistry**: علم بيجمع الكيمياء والبيولوجيا لاكتشاف وتصميم أدوية جديدة وأحسن (Drug Discovery).',
        'الأدوية بتتصنّف حسب: التأثير الدوائي، التركيب الكيميائي (مثل البنسلينات)، الجهاز المستهدف، أو الهدف الجزيئي.',
        'مصادر الأدوية: **طبيعية** (نبات وحيوان)، **مصنّعة** بالكامل، أو **نصف مصنّعة (semi-synthesis)** من مادة وسيطة طبيعية.',
        'حسب الاستعمال: **Pharmacodynamic agents** بتأثر على وظائف الجسم، و**Chemotherapeutic agents** بتحارب الكائنات الممرضة (سلفا، مضادات حيوية…).'
      ] },
      { h: 'أهداف الدواء', sl: [13, 18], pts: [
        'الأهداف: **إنزيمات** (مثل مثبطات ACE)، **مستقبلات**، **قنوات أيونية** (مثل حاصرات الكالسيوم amlodipine)، و**الأحماض النووية** (مضادات الفيروسات والكينولونات).',
        '**Agonist** بيرتبط بالمستقبل وبيشغّله · **Antagonist** بيعاكس الاستجابة · **Partial agonist** ما بيوصل للاستجابة القصوى مهما زادت الجرعة.',
        '**Affinity** = قدرة الدواء يرتبط بالمستقبل.'
      ] },
      { h: 'SAR والخصائص الفيزيوكيميائية', sl: [19, 29], pts: [
        '**SAR**: بنغيّر أو بنشيل أو بنغلّق مجموعة وظيفية وبنفحص النشاط، عشان نعرف أي مجموعات مهمة للارتباط.',
        'مراحل الدواء: إيجاد lead compound ← تصميم (SAR، pharmacophore، تحسين الحركية) ← تطوير (براءة، تجارب ما قبل سريرية، تصنيع، تجارب سريرية).',
        'قوى الذوبان من الأضعف للأقوى تقريباً: **Van der Waals** (0.5–1) ثم **dipole-dipole والرابطة الهيدروجينية** (1–10) و**ion-dipole** (1–5) و**الرابطة الأيونية** (~5 kcal/mol).',
        '**Partition coefficient (P)** = تركيز الدواء بالدهن ÷ تركيزه بالماء، وبينكتب غالباً log P.',
        'مجموعات الأكسجين والنيتروجين بتزيد الذوبان بالماء، والسلاسل والحلقات الهيدروكربونية بتزيد الذوبان بالدهن.'
      ] }
    ]
  },
  {
    id: 'sulfa', go: [{ s: 'org', ch: 'ethers', l: 'السلفون والسلفيد (أكسدة الكبريت)' }, { s: 'org2', ch: 'deriv', l: 'أميد N4 بيتحلل (prodrug)' }, { s: 'org2', ch: 'arom', l: 'حلقة الـ benzene وحلقة pyrimidine' }], t: 'السلفوناميدات ومضادات الأيض', en: 'Sulfonamides', sl: [31, 62],
    mols: ['sulfanilamide', 'sulfathiazole', 'sulfadiazine', 'sulfadoxine', 'succinylsulfathiazole', 'sulfasalazine', 'sulfapyridine', 'trimethoprim', 'sulfamethoxazole', 'dapsone'],
    secs: [
      { h: 'تاريخ وآليات المضادات البكتيرية', sl: [32, 37], pts: [
        '**Salvarsan** (Ehrlich، 1910): أول مضاد صناعي بالكامل، فيه زرنيخ، للسفلس ومرض النوم.',
        'Isoniazid للسل (1952)، وnalidixic acid أول كينولون (1962)، وciprofloxacin جيل ثاني (1987).',
        '**5 آليات**: (1) تثبيط الأيض (antimetabolites: السلفا) · (2) تثبيط جدار الخلية (بنسلين، سيفالوسبورين، vancomycin) · (3) الغشاء البلازمي (polymyxins) · (4) تصنيع البروتين (rifamycins، aminoglycosides، tetracyclines، chloramphenicol) · (5) الأحماض النووية (الكينولونات).'
      ] },
      { h: 'آلية عمل السلفا', sl: [40, 46], pts: [
        'السلفا **مثبطات تنافسية لإنزيم dihydropteroate synthetase**، فبتوقف تصنيع tetrahydrofolate وبالتالي DNA.',
        'السبب: تركيبها بيشبه **PABA**.',
        'السلفا **bacteriostatic**: بتوقف نمو البكتيريا وما بتقتلها (عكس البنسلين bactericidal).',
        '**Prontosil** (1935): صبغة حمراء فعّالة بالجسم مش بالمختبر، لأنها **prodrug**: الكبد بيكسر رابطة الآزو وبيطلع sulfanilamide.',
        '**Sulfanilamide**: أول مضاد صناعي واسع الطيف، بس ما انتشر لأنه أسمّ من مشتقاته.'
      ] },
      { h: 'SAR السلفوناميدات', sl: [47, 50], pts: [
        '**NH₂ بوضع para ضرورية ولازم تكون حرة**. الاستثناء: لو صارت amide (acyl) بتصير prodrug غير فعّالة لحد ما تتحلل.',
        'لازم **الحلقة العطرية ومجموعة السلفوناميد** مع بعض، والاثنين مربوطين مباشرة بالحلقة.',
        'الحلقة **para-substituted فقط**، وأي بديل إضافي بيلغي النشاط (أسباب فراغية).',
        'نيتروجين السلفوناميد لازم يكون **primary أو secondary**.',
        '**R2 (على N1) هو الموقع الوحيد اللي بنغيّره**، وبيأثر على **الحركية الدوائية** (ارتباط البروتين، الذوبان، مدة المفعول) مش على آلية العمل.'
      ] },
      { h: 'أمثلة مهمة', sl: [50, 55], pts: [
        '**Sulfathiazole**: ناتجه الأيضي (N-acetyl) قليل الذوبان وممكن يسد الأنابيب الكلوية ويكون قاتل.',
        '**Sulfadiazine**: حلقة pyrimidine بدل thiazole، متأيّن بدم الجسم فأذوب وأقل سمّية وأنشط. منه كريم silver sulfadiazine.',
        '**Sulfadoxine**: طويل المفعول (مرة بالأسبوع). مع pyrimethamine = **Fansidar** للملاريا.',
        'استعمالات السلفا: التهابات المسالك البولية، قطرات العين، الأغشية المخاطية، والأمعاء.',
        'أعراضها: الحساسية الأشيع (طفح، حساسية للضوء، حرارة) · ضرر كلى وكبد وhemolytic anemia · الأخطر **Stevens-Johnson** (نادر) · بتزيح البيليروبين فممنوعة آخر الحمل (يرقان الوليد).',
        '**Succinylsulfathiazole**: prodrug متأيّن، ما بينمتص وبيضل بالأمعاء، وتحلله البطيء بيحرر sulfathiazole.',
        '**Sulfasalazine**: prodrug لـ sulfapyridine + **5-ASA**، لالتهاب الأمعاء (UC وCrohn). الهدف تحرير 5-ASA لأن السالسيلات مباشرة بتهيّج المعدة.'
      ] },
      { h: 'Trimethoprim والسلفونات', sl: [56, 61], pts: [
        '**Trimethoprim**: diaminopyrimidine **فعّال بالفم**، بيثبّط **dihydrofolate reductase (DHFR)**، مضاد بكتيري ومضاد ملاريا انتقائي.',
        'مع **sulfamethoxazole** = **Co-trimoxazole** (sequential blocking): بنثبّط خطوتين بنفس الطريق، فبتكفي جرعات أقل وأأمن.',
        '**السلفونات**: لعلاج **الجذام**، بتثبّط نفس إنزيم السلفا بس أضعف. اليوم بس **Dapsone**، وبينعطى مع rifampicin وclofazimine بسبب المقاومة.'
      ] }
    ]
  },
  {
    id: 'pen', go: [{ s: 'org', ch: 'cyclo', l: 'Angle strain وثبات حلقة β-لاكتام' }, { s: 'org', ch: 'stereo', l: 'R وS (فراغية 2S:5R:6R)' }, { s: 'org2', ch: 'acids', l: 'أملاح الكربوكسيل (Na وK)' }, { s: 'org2', ch: 'deriv', l: 'تحلل الإسترات (pivampicillin وأخواتها)' }], t: 'البنسلينات', en: 'Penicillins', sl: [63, 92],
    mols: ['benzylpenicillin', 'methicillin', 'nafcillin', 'temocillin', 'oxacillin', 'cloxacillin', 'flucloxacillin', 'dicloxacillin', 'ampicillin', 'amoxicillin', 'pivampicillin', 'talampicillin', 'bacampicillin', 'carbenicillin', 'carfecillin', 'ticarcillin', 'piperacillin', 'mezlocillin'],
    secs: [
      { h: 'التركيب والتصنيع', sl: [65, 69], pts: [
        'البنسلين: حلقة **β-lactam** ملتصقة بحلقة **thiazolidine** (فيها كبريت).',
        'بيتفاعل بشكل غير عكسي مع إنزيم **transpeptidase** اللي بيعمل الربط الأخير بجدار الخلية.',
        'التصنيع الكامل صعب، فبنستعمل **6-APA (6-aminopenicillanic acid)** ونربطه بـ acid chlorides مختلفة (semi-synthesis). التغيير بيكون بس بالسلسلة الجانبية.'
      ] },
      { h: 'SAR البنسلينات', sl: [67], pts: [
        '**حلقة β-lactam المشدودة ضرورية**.',
        '**الكربوكسيل الحر ضروري**: غالباً متأيّن وبينعطى كملح صوديوم أو بوتاسيوم، وبيرتبط بـ lysine بموقع الارتباط.',
        '**النظام ثنائي الحلقات مهم**.',
        '**سلسلة acylamino الجانبية ضرورية**.',
        '**الكبريت موجود عادةً بس مش ضروري**.',
        'الفراغية مهمة: **2S:5R:6R**.'
      ] },
      { h: 'ليش البنسلين G حسّاس للحمض', sl: [70, 73], pts: [
        '3 أسباب: (1) **شدّ الحلقات** (رباعية ملتصقة بخماسية) · (2) **كربونيل β-lactam نشيط جداً** · (3) **السلسلة الجانبية** بتشارك بفتح الحلقة (self-destruct).',
        'أول سببين ما بنقدر نغيّرهم، فالحل بالسلسلة الجانبية: **مجموعة ساحبة للإلكترونات** بتزيد الثبات أمام الحمض.'
      ] },
      { h: 'Benzylpenicillin والمقاومة للـ β-lactamase', sl: [74, 80], pts: [
        '**Penicillin G**: على Gram+ve (خصوصاً cocci) اللي ما بتفرز β-lactamase. ما بينعطى بالفم (الحمض بيكسره) فبينعطى IV أو IM. أملاح procaine وbenzathine غير ذائبة فبتعطي مفعول طويل (depot).',
        '**الدرع الفراغي (steric shield)**: مجموعة كبيرة على السلسلة بتمنع وصول β-lactamase، بس لو كبرت كتير بتمنع الارتباط بـ transpeptidase كمان.',
        '**Methicillin**: أول بنسلين مقاوم لـ β-lactamase الـ S. aureus (مجموعتين 2,6-dimethoxy). ما فيه مجموعة ساحبة، فحسّاس للحمض وبينعطى حقن. نقل methoxy لـ para أو شيله بيرجّعه حسّاس. ضعيف على كتير بكتيريا (MRSA)، وما بينستعمل اليوم.',
        '**Nafcillin**: أنشط من methicillin على staphylococci وstreptococci، حقن.',
        '**Temocillin**: مقاوم، بس **ما بيشتغل على Gram+ve**. لعدوى الدم والمسالك والجهاز التنفسي بـ Gram-ve.',
        '**Isoxazolyl penicillins** (oxacillin, cloxacillin, flucloxacillin, dicloxacillin): **فموية** وثابتة أمام β-lactamase. حلقة isoxazole **درع فراغي + ساحبة للإلكترونات** (ثبات أمام الحمض). الفرق بينهم **نوع الهالوجين**، وهذا بيأثر على الامتصاص وارتباط البروتين.',
        'Cloxacillin بينمتص أحسن من oxacillin · **Flucloxacillin** أقل ارتباط بالبروتين، وخيار أول لعدوى الأذن بالمكورات العنقودية المقاومة · كلهم **ما بيشتغلوا على Gram-ve**.',
        '**Co-fluampicil** = flucloxacillin + ampicillin.'
      ] },
      { h: 'البنسلينات واسعة الطيف', sl: [81, 87], pts: [
        'المجموعات الكارهة للماء بتفضّل Gram+ve. المحبة للماء (NH₂, OH, CO₂H) بتزيد الفعالية على Gram-ve، وأحسن شي لما تكون على **الكربون α** للكربونيل.',
        'المجموعة المحبة للماء على α بتساعد الدواء يعبر **porins** بالغشاء الخارجي لـ Gram-ve. 3 عائلات:',
        '**A. Aminopenicillins** (ampicillin, amoxicillin): فموية، خط دفاع أول، **ثابتة أمام الحمض بسبب NH₂ الساحبة**، بس **حسّاسة للـ β-lactamase** (ما فيه درع).',
        'امتصاصهم ضعيف لأن NH₂ وCOOH متأيّنين، فعملوا **prodrugs**: **pivampicillin، talampicillin، bacampicillin** = استرات بتغلّق الكربوكسيل.',
        '**B. Carboxypenicillins**: **carbenicillin** أول واحد، حسّاس للحمض فحقن، طيفه واسع بسبب COOH. **Carfecillin** وindanyl carbenicillin prodrugs بتنمتص أحسن. **Ticarcillin**: thiophene بدل phenyl، حقن، نفس الطيف بجرعات أصغر.',
        '**C. Ureidopenicillins** (piperacillin, mezlocillin): أحدث عائلة، **يوريا على α**، أحسن من carboxypenicillins وحلّت مكانها، حقن.'
      ] }
    ]
  },
  {
    id: 'bli', go: [{ s: 'org', ch: 'alkenes', l: 'E وZ (رابطة Z بالـ enol ether)' }, { s: 'org', ch: 'ethers', l: 'السلفون (sulbactam وtazobactam)' }], t: 'مثبطات β-lactamase', en: 'β-Lactamase inhibitors', sl: [93, 101],
    mols: ['clavulanic-acid', 'sulbactam', 'tazobactam'],
    secs: [
      { h: 'Clavulanic acid', sl: [95, 97], pts: [
        'نشاطه كمضاد ضعيف، بس **مثبّط قوي وغير عكسي لمعظم β-lactamases (suicide substrate)**.',
        'مع **amoxicillin** (بتقلّ جرعة الأموكسي وبيوسع الطيف)، ومع **ticarcillin** بالوريد.',
        'أول مركب طبيعي من نوعه: حلقة β-lactam ملتصقة بحلقة **oxazolidine** بدل حلقة الكبريت، و**ما فيه سلسلة acylamino**.',
        'شروط التثبيط: حلقة β-lactam مشدودة · **enol ether** · رابطة مزدوجة **Z** (لو E بيقل النشاط وما بيروح) · **ما في بديل على C-6** · فراغية **(R) على 2 و5** · **الكربوكسيل**.'
      ] },
      { h: 'Sulbactam وTazobactam', sl: [98, 99], pts: [
        '**Penicillanic acid sulfones**، وكمان suicide substrates.',
        '**Sulbactam**: طيفه على β-lactamases أوسع من clavulanic acid بس أضعف. مع **ampicillin** بالوريد = **Unasyn**.',
        '**Tazobactam**: نفس طيف sulbactam، وقوته أقرب لـ clavulanic acid. مع **piperacillin** بالوريد = **Tazocin / Zosyn** (أوسع بنسلين طيفاً).'
      ] }
    ]
  },
  {
    id: 'ceph', go: [{ s: 'org', ch: 'halides', l: 'المجموعة المغادرة وSN2' }, { s: 'org', ch: 'cyclo', l: 'شدّ الحلقات (6 مع 4)' }, { s: 'org2', ch: 'sn', l: 'ترتيب المجموعات المغادرة' }, { s: 'org2', ch: 'deriv', l: 'تحلل 3-acetoxymethyl والـ lactone' }], t: 'السيفالوسبورينات', en: 'Cephalosporins', sl: [102, 161],
    mols: ['cefamandole', 'cefoperazone', 'cefalexin', 'cephradine', 'cefadroxil', 'cephalothin', 'cefazolin', 'cefaclor', 'cefprozil', 'cefoxitin', 'cefmetazole', 'cefuroxime', 'cefixime', 'cefotaxime', 'ceftizoxime', 'ceftriaxone', 'ceftazidime', 'ceftibuten', 'cefpirome', 'cefepime', 'ceftaroline'],
    secs: [
      { h: 'Cephalosporin C وخصائصه', sl: [104, 110], pts: [
        'ثاني عائلة β-lactam كبيرة. أول واحد من فطر بالأربعينات، وتركيبه انعرف 1961 بالأشعة السينية.',
        'حلقة β-lactam ملتصقة بحلقة **dihydrothiazine سداسية**.',
        'أضعف بكتير من البنسلين (1/1000 من penicillin G)، أنشط على Gram-ve (Salmonella)، **أثبت أمام الحمض والـ β-lactamase**، وحساسيته أقل.',
        '**مجموعة 3-acetoxymethyl هي أنشط موقع**: بتتحلل بالحمض لـ desacetyl، وبعدين لاكتون غير فعّال.',
        'طيفها واسع بيشبه ampicillin، وأقوى منه أمام β-lactamase (خصوصاً تبع Gram+ve).'
      ] },
      { h: 'SAR والتصنيع', sl: [111, 113], pts: [
        'ضروري: **β-lactam مشدودة · كربوكسيلات متأيّنة · سلسلة acylamino · فراغية cis للهيدروجينات**. شدّ الحلقات أقل من البنسلين.',
        'مواقع التعديل: **سلسلة 7-acylamino** (بتغيّر الطيف) · **سلسلة 3-acetoxymethyl** (بتغيّر الأيض والحركية؛ مجموعة مغادرة أحسن = نشاط أحسن) · **بديل إضافي على C-7**.',
        '**7-ACA** ما انحصل عليه بالتخمير ولا إنزيمياً، فبينحصل بـ **التحلل الكيميائي لـ cephalosporin C**، وبعدين acylation.'
      ] },
      { h: 'تحسينات المشتقات', sl: [114, 122], pts: [
        '**ثبات أمام الحمض**: NH₂ على α (phenylglycyl) بتعمل zwitterion، و**غياب مجموعة مغادرة على C-3**. Cephaloglycin امتصاصه ضعيف رغم phenylglycyl لأن 3-acetoxyl بيتحلل بالمعدة.',
        '**امتصاص فموي**: استرات على 2-COOH (مثل **cefuroxime axetil**). zwitterion أو غير مشحون بينمتص أحسن من الأنيون.',
        '**مقاومة β-lactamase**: مجموعات قطبية (cefamandole, cefonicid) · عوائق فراغية (**cefoperazone** فيه نفس مجموعة piperacillin) · **alkoximino** (cefuroxime, cefotaxime, ceftizoxime, ceftriaxone؛ وceftazidime أقوى لأن عليه مجموعة قطبية) · **7α-methoxy = cephamycins** (cefoxitin, cefotetan, cefmetazole).'
      ] },
      { h: 'الجيل الأول', sl: [123, 130], pts: [
        'كل ما زاد الجيل: طيف أوسع على Gram-ve، نشاط أقل شوي على Gram+ve، ومقاومة أكثر للـ β-lactamase.',
        'الجيل الأول: أضعف من البنسلينات بس طيف أحسن · معظمهم حقن **إلا cefalexin وcephradine وcefadroxil** · أنشط على Gram+ve.',
        '**Cefalexin**: NH₂ على α بتعطي ثبات للحمض، وmethyl بدل acetoxymethyl على C-3. فموي، الأكل ما بيأثر، للـ UTI البسيطة.',
        '**Cephradine**: فموي وحقن، شبيه cefalexin. **Cefadroxil**: فموي، **مرة باليوم** (إخراج بولي بطيء)، والـ **D**-p-hydroxyphenylglycyl أنشط بكتير من L.',
        '**Cephalothin**: الـ acetyloxy على C-3 بيتحلل بالـ esterase لكحول أضعف، حقن، ألم وthrombophlebitis.',
        '**Cefazolin**: الـ acetoxy على C-3 استبدلناه بحلقة thiadiazole فيها thiol، حقن، مستوى دم أعلى ونصف عمر أطول، وأقل ألم وthrombophlebitis.'
      ] },
      { h: 'الجيل الثاني', sl: [131, 138], pts: [
        '**Cefaclor**: فموي، Cl بدل methyl على C-3 (bioisostere، ثابت للحمض). **Cefprozil**: فموي، propenyl على C-3، مرتين باليوم.',
        '**Cephamycins**: methoxy على C-7 بيحمي من β-lactamase. cephamycin C أول β-lactam من بكتيريا. **Cefoxitin**: carbamate على C-3 بيثبته أمام esterases، 3–4 مرات باليوم، حقن.',
        '**Oximinocephalosporins**: iminomethoxy على α بتزيد الثبات. **Cefuroxime** أول واحد، بيوصل للسحايا الملتهبة (meningitis). **Cefuroxime axetil**: prodrug فموي، الأكل بيزيد امتصاصه والمضادات الحموضة وH2 blockers بتقلله.'
      ] },
      { h: 'الجيل الثالث', sl: [139, 148], pts: [
        '**استبدال furan بـ aminothiazole** بيزيد اختراق غشاء Gram-ve وارتباط transpeptidase.',
        '**Cefixime**: أول جيل ثالث **فموي مش prodrug** (ناقل الـ dipeptides)، لالتهاب القصبات والحلق واللوز والأذن.',
        '**Cefotaxime**: بيتحول جزئياً لـ desacetyl أضعف، بيوصل للسحايا، حقن. **Ceftizoxime**: قوي على Gram+ve، ما بيتأيّض، بيوصل للسحايا، 3 مرات باليوم.',
        '**Ceftriaxone**: **مرة باليوم** (ارتباط بروتين عالي وإخراج بطيء)، بالصفراء والبول، بيوصل للسحايا، حلقة dioxotriazine حمضية على C-3، أضعف من cefotaxime على Gram+ve.',
        '**Ceftazidime**: **ضد Pseudomonas**، مجموعة 2-methylpropionic-oximinoacyl، و**pyridinium على C-3** (zwitterion). **Ceftibuten**: فموي، أعلى توافر فموي بالجيل الثالث.'
      ] },
      { h: 'الجيل الرابع والخامس والمقاومة', sl: [149, 160], pts: [
        '**الرابع (cefpirome, cefepime)**: oximino، **zwitterion**: شحنة موجبة على C-3 وكربوكسيلات سالبة على C-2، فبيخترقوا Gram-ve بقوة. ارتباط قوي بـ transpeptidase وضعيف بـ β-lactamases. methoximino + aminothiazolyl = ثبات إضافي. حقن.',
        '**الخامس: ceftaroline fosamil**: prodrug (بينزع الفوسفات بالبلازما)، فعّال على **MRSA** وMDRSP، وحلقة 1,3-thiazole مهمة لهالنشاط.',
        'المقاومة: تغيير PBP · β-lactamases · الدواء ما بيوصل لـ PBP.',
        'تغيير 7-acylamino بيغيّر الطيف، وتغيير C-3 بيغيّر الأيض والحركية. methyl على C-3 منيح للامتصاص وسيئ للنشاط، إلا مع مجموعة محبة للماء على α.'
      ] }
    ]
  },
  {
    id: 'carb', go: [{ s: 'org', ch: 'stereo', l: 'الفراغية على C-6' }, { s: 'org', ch: 'alcohols', l: 'الـ hydroxyethyl (الكحولات)' }], t: 'الكاربابينيمات والمونوباكتامات', en: 'Carbapenems & monobactams', sl: [162, 182],
    mols: ['thienamycin', 'imipenem', 'cilastatin', 'meropenem', 'ertapenem', 'aztreonam', 'tigemonam'],
    secs: [
      { h: 'Thienamycin', sl: [164, 168], pts: [
        'أول كاربابينيم، قوي، **طيف واسع جداً على Gram+ve وGram-ve بما فيهم P. aeruginosa**، سمّيته قليلة ومقاوم للـ β-lactamase.',
        'المشترك مع البنسلين: **نظام ثنائي فيه β-lactam** و**2-carboxyl**.',
        'المختلف: **ما فيه كبريت بالحلقة ولا سلسلة acylamino** · **رابطة مزدوجة بين C-2 وC-3** بتزيد الشدّ والتفاعل، فغير ثابت كيميائياً وما بينمتص بالفم.',
        'سلسلة C-6 = **1-hydroxyethyl** بفراغية **معاكسة** للبنسلين، وهذا سبب مقاومته للـ β-lactamase · على C-3 مجموعة 2-aminoethylthio.',
        'المشكلة: إنزيم **DHP-I الكلوي** بيكسّره وكمان بيتفكك بالماء، فما انباع.'
      ] },
      { h: 'Imipenem', sl: [169, 170], pts: [
        '**N-formimidoyl** من thienamycin (1985).',
        'بيتكسّر بسرعة بـ DHP-I، فبينعطى مع **cilastatin** (مثبّط DHP-I).',
        'ثابت أمام معظم β-lactamases، و**بيثبّط β-lactamases من Gram-ve** مقاومة للبيتالاكتامات التانية.',
        'مع aminoglycoside تآزر، بس **ممنوع بنفس قنينة الوريد** (غير متوافقين كيميائياً).'
      ] },
      { h: 'الكاربابينيمات الأحدث', sl: [171, 176], pts: [
        'المطلوب: ثبات أمام DHP-I، وأمام carbapenemases، وفعالية على MRSA وP. aeruginosa، وحركية أحسن.',
        'ضروري للطيف وللثبات: **الرابطة المزدوجة C-2=C-3 · 2-carboxyl · 6-α-hydroxyethyl**.',
        '**β-methyl على الموضع 4** = ثبات أمام DHP-I · الموضع 3 بيأثر على الطيف (الاختراق، zwitterion).',
        '**Meropenem**: جيل ثاني، أقوى من imipenem على Gram-ve واللاهوائيات، أضعف شوي على Gram+ve، **ما بيشتغل على MRSA**، ما بيتكسّر بـ DHP-I، مش فموي، نفروتوكسيته أقل (بلا cilastatin).',
        '**Ertapenem** (2002): زي meropenem، **methyl** إضافي للثبات أمام DHP-I، و**benzoic acid المتأيّن** بيزيد ارتباط البروتين، فجرعة **مرة باليوم**.',
        'الكاربابينيمات أوسع البيتالاكتامات طيفاً.'
      ] },
      { h: 'المونوباكتامات', sl: [177, 181], pts: [
        'حلقة β-lactam **لحالها**: يعني الحلقة الثانية مش دايماً ضرورية. فعالية متوسطة على Gram-ve (بما فيهم P. aeruginosa)، **ولا شي على Gram+ve**، سمّية قليلة.',
        'البداية من **sulfazecin**: ضعيف بس مقاوم جداً للـ β-lactamase.',
        '**Aztreonam**: تصنيع كامل · **Gram-ve بس** · مقاومته للـ β-lactamase زي ceftazidime (نفس مجموعة isobutyric acid oximinoacyl) · **4-methyl** بيزيد الثبات والفعالية · **3-methoxy انشالت** (كانت بتضعف القوة والثبات) · أقل من 1% بينمتص بالفم · ملحه بيذوب فحقن.',
        '**Tigemonam**: **فموي**، طيف aztreonam بس **ما بيشتغل على P. aeruginosa**، **4,4-dimethyl** بتقلل القوة شوي وبتحسّن الإعطاء بالفم، للـ UTI.'
      ] }
    ]
  },
  {
    id: 'synth', go: [{ s: 'org', ch: 'stereo', l: 'racemate وenantiomers (ofloxacin)' }, { s: 'org2', ch: 'carb2', l: 'methenamine وformaldehyde' }, { s: 'org2', ch: 'arom', l: 'nitrofurantoin والحلقات غير المتجانسة' }], t: 'المضادات الصناعية: كينولونات ونيترو', en: 'Quinolones, nitroimidazoles, nitrofurans, methenamine', sl: [183, 227],
    mols: ['nalidixic-acid', 'cinoxacin', 'oxolinic-acid', 'norfloxacin', 'enoxacin', 'ciprofloxacin', 'ofloxacin', 'levofloxacin', 'lomefloxacin', 'sparfloxacin', 'grepafloxacin', 'temafloxacin', 'gatifloxacin', 'gemifloxacin', 'moxifloxacin', 'trovafloxacin', 'metronidazole', 'tinidazole', 'nitrofurazone', 'furazolidone', 'nitrofurantoin', 'methenamine'],
    secs: [
      { h: 'الكينولونات: الآلية', sl: [185, 192], pts: [
        'بتثبّت المعقد بين DNA وtopoisomerases: بـ **Gram+ve مع topoisomerase IV**، وبـ **Gram-ve مع topoisomerase II (DNA gyrase)**.',
        'مفيدة للـ UTI والعدوى المقاومة، ضعيفة على اللاهوائيات. **Nalidixic acid** أول واحد (1962)، و**enoxacin** بالثمانينات وسّع الطيف.',
        '**6-fluoro و7-piperazinyl** = طيف أوسع (Gram-ve إضافية وGram+ve).',
        'بتعمل **chelates** مع Ca, Mg, Zn, Fe, Al, Bi (مضادات الحموضة، الحديد، المكملات) بتقلل الامتصاص.'
      ] },
      { h: 'SAR الكينولونات', sl: [193, 196], pts: [
        '**المواضع 2 و3 و4 ما بتتغير**: على 2 **هيدروجين** أحسن شي، وعلى 3 **COOH** وعلى 4 **أكسجين (C=O)**.',
        '**الموضع 6: فلور** أحسن شي (5–100 مرة أقوى).',
        '**الموضع 1**: alkyl أقوى، و**cyclopropyl** (cipro, sparfloxacin) بيقوّي على Gram-ve، و2,4-difluorophenyl (temafloxacin) على اللاهوائيات.',
        '**الموضع 5**: NH₂ (sparfloxacin) أو CH₃ (grepafloxacin) بتقوّي على **Gram+ve**.',
        '**الموضع 7**: بيتحكم بالطيف والحركية. **aminopyrrolidines = Gram+ve**، **piperazines = Gram-ve**. alkyl إضافي بيقوّي Gram+ve وبيطوّل نصف العمر.',
        '**الموضع 8**: أهم المجموعات **CF, CCl, COMe**. استبدال N8 بـ C قلل الأعراض وقوّى على S. aureus.'
      ] },
      { h: 'التصنيف والأجيال', sl: [197, 198], pts: [
        'صنفين: بس 3-COOH متأيّن (nalidixic, oxolinic, cinoxacin)، أو COOH مع piperazine قاعدي و6-F (**zwitterion**: norfloxacin, ciprofloxacin...).',
        'الجيل 1 بلا فلور: nalidixic acid, cinoxacin, oxolinic acid.',
        'الجيل 2: norfloxacin, ciprofloxacin, enoxacin, lomefloxacin, ofloxacin.',
        'الجيل 3 (streptococci): grepafloxacin, levofloxacin, sparfloxacin, temafloxacin.',
        'الجيل 4 (gyrase + topo IV، مقاومة أبطأ): gatifloxacin, gemifloxacin, moxifloxacin, trovafloxacin.'
      ] },
      { h: 'أدوية مهمة', sl: [199, 209], pts: [
        '**Norfloxacin**: الفلور بيقوّي Gram+ve، والـ piperazine بيقوّي على Pseudomonas. **Enoxacin**: توافر 98%، **بيقلل تصفية theophylline** (بيثبّط CYP450).',
        '**Ciprofloxacin**: توافر 70–80%، بيوصل للسائل الدماغي، خيار لالتهاب المعدة والأمعاء والتهاب القصبات والرئة بـ Gram-ve، **ما بيختلط IV مع أدوية قلوية** (ticarcillin, mezlocillin, aminophylline). تصنيعه 7 خطوات و**الـ piperazinyl بينضاف آخر خطوة**.',
        '**Ofloxacin**: الموضعين 1 و8 مربوطين بحلقة oxazine، توافر 95–100%، **racemate** لأن فيه كربون غير متماثل. **Levofloxacin** = الـ 3S(-) الأنشط (8–125 مرة).',
        '**Lomefloxacin**: فيه فلورين، مرة باليوم، **أعلى phototoxicity** (فلور ثاني على 8). **Sparfloxacin**: أقوى على Gram+ve، نصف عمر 18 ساعة، **أقل phototoxicity** (5-amino بتعاكس 8-F).'
      ] },
      { h: 'Nitroimidazoles وnitrofurans وmethenamine', sl: [210, 227], pts: [
        '**Metronidazole وtinidazole**: bactericidal، بيضروا DNA لما تنختزل مجموعة النيترو، وهذا بيصير باللاهوائيات بس. للـ bacterial vaginosis وtrichomonas وgiardia وC. difficile وH. pylori.',
        '**Nitrofurans**: مشتقات 5-nitro-2-furaldehyde، والنيترو لازم على **الموضع 5**. ممكن تكون مسرطنة.',
        '**Nitrofurazone**: موضعي للحروق، ما بيشتغل على الفطريات ولا P. aeruginosa. **Furazolidone**: إسهال بكتيري أو أوالي، **بيثبّط aldehyde dehydrogenase فممنوع الكحول**. **Nitrofurantoin**: فموي للـ UTI.',
        '**Methenamine**: بيحرر **formaldehyde** بالـ pH الحمضي بالكلية، مطهّر بولي للـ UTI المزمنة، بينعطى مع محمّض (sodium biphosphate). البكتيريا اللي بتفرز **urease** بترفع الـ pH وبتعطّله، والحل acetohydroxamic acid.'
      ] }
    ]
  },
  {
    id: 'tb', go: [{ s: 'org', ch: 'stereo', l: 'dextro وmeso (ethambutol)' }, { s: 'org2', ch: 'arom', l: 'حلقة pyridine' }, { s: 'org2', ch: 'deriv', l: 'pyrazinamide: أميد بيصير حمض' }], t: 'أدوية السل', en: 'Antitubercular agents', sl: [228, 237], mols: ['isoniazid', 'ethionamide', 'pyrazinamide', 'ethambutol'],
    secs: [
      { h: 'Isoniazid', sl: [229, 232], pts: [
        '**Pyridine-4-carbohydrazide**: **الأكثر استعمالاً للسل**. بيثبّط تصنيع **mycolic acid** بجدار الخلية.',
        '**Prodrug** بينشّطه **KatG (catalase-peroxidase)** بالبكتيريا، والسلالات المقاومة بتعطّل هالإنزيم. بيتأيّض بالكبد بالـ acetylation.',
        'bactericidal للبكتيريا سريعة الانقسام، وbacteriostatic للبطيئة. mild MAO inhibitor.',
        'SAR: N-1 بالهيدرازين لازم حر · N-2 ممكن alkyl · تغيير حلقة الـ pyridine بيضعفه · isopropyl على N-2 = **iproniazid** (منبّه نفسي حركي).'
      ] },
      { h: 'Ethionamide, pyrazinamide, ethambutol', sl: [234, 236], pts: [
        '**Ethionamide**: ضعيف بالمختبر بس فعّال بالجسم (ذوبان بالدهن)، البديل على 2 **بيقوّيه** (عكس isoniazid). دواء ثانوي للسل المقاوم لـ isoniazid.',
        '**Pyrazinamide**: prodrug، إنزيم pyrazinamidase بيحوّله لـ **pyrazinoic acid**، بيقتل البكتيريا الخاملة، وبينعطى مع أدوية ثانية.',
        '**Ethambutol**: bacteriostatic، بيثبّط **arabinosyl transferase**. **الـ dextro أنشط 16 مرة من meso**. مع isoniazid وrifampicin وpyrazinamide.'
      ] }
    ]
  },
  {
    id: 'prot', go: [{ s: 'org', ch: 'alcohols', l: 'الـ OH والكيتون (ketal بالماكروليدات)' }, { s: 'org', ch: 'stereo', l: 'الفراغية' }, { s: 'org2', ch: 'carb2', l: 'ketal الـ erythromycin (hemiacetal وacetal)' }, { s: 'org2', ch: 'deriv', l: 'استرات chloramphenicol' }], t: 'مثبطات تصنيع البروتين وvancomycin', en: 'Protein synthesis inhibitors', sl: [238, 293],
    mols: ['streptomycin', 'kanamycin', 'amikacin', 'gentamicin', 'sisomicin', 'netilmicin', 'tobramycin', 'neomycin', 'paromomycin', 'plazomicin', 'tetracycline', 'doxycycline', 'minocycline', 'chlortetracycline', 'oxytetracycline', 'demeclocycline', 'methacycline', 'tigecycline', 'erythromycin', 'clarithromycin', 'azithromycin', 'telithromycin', 'lincomycin', 'clindamycin', 'chloramphenicol', 'vancomycin', 'linezolid', 'radezolid', 'rifampicin'],
    secs: [
      { h: 'Aminoglycosides', sl: [240, 252], pts: [
        'بترتبط بـ **16S rRNA بالـ 30S**، فبتعمل قراءة غلط للشيفرة وبتوقف الـ translocation. **Bactericidal** على Gram-ve الهوائية.',
        'أول واحد **streptomycin** (1944). كمان kanamycin, neomycin, paromomycin, gentamicin, tobramycin, netilmicin، و**amikacin** نصف مصنّع.',
        '**امتصاصها بالفم أقل من 1%** (kanamycin, neomycin, paromomycin بالفم لعدوى الأمعاء). أعراض: **ototoxicity وnephrotoxicity**.',
        'مع β-lactam **تآزر** (مثلاً carbenicillin + gentamicin على P. aeruginosa)، بس **مش بنفس المحلول**.',
        'كيميائياً: سكريات أمينية حول **1,3-diaminoinositol** (streptamine أو 2-deoxystreptamine). قاعدية جداً، polycations، بتنباع كـ **sulfates**، ما بتوصل للـ CNS.',
        'المقاومة: إنزيمات بتعمل N-acetylation أو O-phosphorylation أو O-adenylation.',
        '**Amikacin** = L-AHBA على 1-amino بـ kanamycin A، مقاوم لمعظم الإنزيمات. **Netilmicin** = 1-N-ethylsisomicin (reductive ethylation). **Gentamicin** قوي على P. aeruginosa، وموضعي للحروق.'
      ] },
      { h: 'Tetracyclines', sl: [253, 263], pts: [
        '**Bacteriostatic**، **أوسع طيف** بين المضادات، وكمان بتهاجم الملاريا. بترتبط بالـ **30S** وبتمنع aminoacyl-tRNA.',
        'أدوية اختيار لـ Lyme وrickettsia وChlamydia. **Doxycycline** للملاريا، و**minocycline** أوسعهم طيفاً.',
        'بتعمل **chelates** مع Ca, Mg, Fe (الحليب والمضادات الحموضة بتقلل الامتصاص). بتترسب بالعظم والأسنان، و**اصفرار الأسنان بيغمق مع الوقت (تفاعل ضوئي)**. بتعبر المشيمة والحليب، وممكن تعمل Candida superinfection.',
        'أقل من 4 حلقات = غير فعّال. 6-deoxy (doxycycline, minocycline) أذوب بالدهن فامتصاصها أحسن. **Tigecycline** أول glycylcycline.'
      ] },
      { h: 'Macrolides وlincosamides', sl: [264, 277], pts: [
        '**Bacteriostatic**. التركيب: **حلقة لاكتون كبيرة + كيتون + سكر أميني**. قاعدية ضعيفة (pKa ~8).',
        'الطيف زي البنسلين، وكمان Mycoplasma وChlamydia وLegionella. ضعيفة على معظم Gram-ve bacilli.',
        '**Erythromycin**: حلقة **14** ذرة، بيرتبط بالـ **50S**، **ما بينعطى مع chloramphenicol** (نفس المكان). غير ثابت بالحمض (كيتون + OH بيعملوا ketal)، فبينعطى بحبة مغلّفة. **بيثبّط CYP450**.',
        '**Clarithromycin** = **6-methyl ether**: ثبات حمضي وامتصاص أحسن. **Azithromycin**: حلقة **15** ذرة فيها N-methyl (azalide)، ما بيثبّط CYP450، نصف عمر أطول، على معدة فاضية.',
        '**Telithromycin** (ketolide): **السكر cladinose صار كيتون**، وحلقة carbamate ملتصقة.',
        '**Clindamycin** (7-chloro-7-deoxylincomycin): زي الماكروليدات، ممكن يعمل **pseudomembranous colitis** وعلاجه vancomycin.'
      ] },
      { h: 'Chloramphenicol', sl: [278, 281], pts: [
        'بيرتبط بالـ **50S** (**bacteriostatic**)، ما بينعطى مع الماكروليدات والـ lincosamides.',
        '**النيترو والـ OH الثنتين** بيشاركوا بالارتباط، والـ dichloroacetamide مهم.',
        'سام (النيترو): **aplastic anemia**، و**gray baby syndrome** عند الرضع. للتيفوئيد والسحايا والعين وrickettsia.',
        '**Palmitate**: prodrug بلا طعم للأطفال. **Sodium succinate**: ذائب للوريد.'
      ] },
      { h: 'Vancomycin وoxazolidinones وrifamycins', sl: [283, 292], pts: [
        '**Vancomycin**: glycopeptide **bactericidal** ضيق الطيف، بيثبّط **جدار الخلية**. الدواء الأساسي لـ **MRSA**. كبير فما بيعبر غشاء Gram-ve. **ما بينمتص بالفم، بينعطى IV (مش IM) كل 12 ساعة**، وبالفم لـ C. difficile. VRE (1989) وVRSA (1996).',
        '**Oxazolidinones**: صناعية، بتثبّط تصنيع البروتين **بمرحلة أبكر**، **bacteriostatic**. **بترتبط بالـ 50S وبتمنع تكوين 70S**.',
        '**Linezolid** (2000): Gram+ve بما فيهم **MRSA وVRE**، امتصاص فموي 100%. **Radezolid** ارتباطه أقوى بـ 10,000 مرة.',
        '**Rifamycins**: بتثبّط **RNA polymerase**. **Rifampicin** نصف مصنّع من **rifamycin B**، للسل والمكورات العنقودية. حلقة الـ naphthalene والـ OH ضرورية، وzwitterion.'
      ] }
    ]
  },
  {
    id: 'nsaid', go: [{ s: 'org', ch: 'stereo', l: 'R وS بالـ ibuprofen' }, { s: 'org', ch: 'alcohols', l: 'حموضة الـ phenol والكربوكسيل' }, { s: 'org2', ch: 'acids', l: 'حموضة الكربوكسيل' }], t: 'مضادات الالتهاب (NSAIDs)', en: 'NSAIDs', sl: [294, 301], mols: ['aspirin', 'salicylic-acid', 'celecoxib', 'paracetamol'],
    secs: [
      { h: 'نظرة عامة', sl: [296, 301], pts: [
        'NSAIDs (منها aspirin وacetaminophen) بتثبّط **COX-1** (دائم: المعدة والكلية والصفائح) و**COX-2** (بيتحفّز بالالتهاب)، فبتقلل البروستاغلاندينات.',
        'الأعراض: تهيّج وضرر المعدة، نزيف، ضرر كلوي، تشنج قصبي. **Dual insult**: ضرر حمضي مباشر + نقص البروستاغلاندينات الحامية.',
        'الأعراض من COX-1 والفائدة من COX-2، فطلعت **coxibs**. كلها انسحبت (خطر قلبي) إلا **celecoxib** (1998).',
        'الشرائح بهالفصل مختصرة (8 شرائح بس)، وفيها تصنيف المثبطات بدون تفاصيل.'
      ] }
    ]
  }
];
