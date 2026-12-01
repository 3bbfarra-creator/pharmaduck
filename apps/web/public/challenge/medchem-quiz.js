/* PharmaDuck — الكيمياء الدوائية: texts for the key parts + the "spot the difference" / "prodrug?" questions (2026-12-01)
   Every explanation comes from the course slides (Pharmaceutical Chemistry 1, antibiotics): sulfonamides, penicillins,
   β-lactamase inhibitors, carbapenems, monobactams. Add a part here only if the slides say what it does.

   PD_MED_FAMS  families shown as tabs in the viewer (ids match "fam" in apps/web/molecules/meta.json)
   PD_MED_FEAT  part id -> { l: label, t: explanation, tap: false = not used in the "tap the part" game, fams: only for these families }
                (part ids are produced by scripts/pack-molecules.py, which finds them from the bond graph and stores them in medchem-data.js)
   PD_MED_OVR   'molecule id:part id' -> { l, t, on } text that replaces the general one for that drug (on: true = allow in the game)
   PD_MED_PAIRS two molecules side by side. k: 'diff' (what changed?) or 'pro' (which one is the prodrug?).
                a, b = molecule ids; q = question; o = options; c = index of the right option; why = explanation;
                hl = parts to light up on each molecule when the answer is shown. */
window.PD_MED_FAMS = [
  ['sulfa', 'السلفا'], ['pen', 'البنسلينات'], ['bli', 'مثبّطات β-lactamase'], ['carb', 'كاربابينيم ومونوباكتام'], ['other', 'أخرى']
];

window.PD_MED_FEAT = {
  blactam: { l: 'حلقة β-لاكتام', t: 'حلقة رباعية فيها نيتروجين وكربونيل (C=O). مشدودة جداً (ring strain) فبتنفتح بسهولة، وبهيك بيشتغل المضاد. لازم تكون موجودة وسليمة.' },
  thiazolidine: { l: 'حلقة الثيازوليدين (فيها الكبريت)', t: 'حلقة خماسية فيها كبريت، ملتصقة بحلقة β-لاكتام. النظام ثنائي الحلقات (bicyclic) مهم للفعالية، والكبريت موجود عادةً بس مش ضروري.' },
  cooh_ring: { l: 'الكربوكسيل (COOH) على الحلقة', t: 'مجموعة الكربوكسيل الحرة جنب النيتروجين: ضرورية للفعالية بالبنسلينات والمضادات المشابهة. إذا انغلقت (استر) بيصير الدواء prodrug.' },
  sidechain: { l: 'السلسلة الجانبية (acylamino)', t: 'سلسلة acylamino جانبية على حلقة β-لاكتام: ضرورية للفعالية، ونوعها هو اللي بيغيّر الطيف والثبات (مثلاً الدرع الفراغي بيحميه من β-lactamase).' },
  alpha_amino: { l: 'مجموعة الأمين على الكربون α (NH₂)', t: 'مجموعة NH₂ ساحبة للإلكترونات وبتخلّي الدواء ثابت أمام الحمض، فبينعطى بالفم (ampicillin وamoxicillin). بس ما فيه درع فراغي، فهو حسّاس للـ β-lactamase.' },
  cooh_alpha: { l: 'الكربوكسيل على الكربون α', t: 'مجموعة كربوكسيل محبة للماء على السلسلة الجانبية: بتعطي طيفاً واسعاً (carboxypenicillins). الدواء حسّاس للحمض فبينعطى حقن.' },
  ureido: { l: 'مجموعة اليوريا (ureido) على α', t: 'ureidopenicillins: أحدث عائلة بنسلينات واسعة الطيف، فيها يوريا على الكربون α. أفضل من carboxypenicillins وحلّت مكانها بالعيادة، وبتنعطى حقن.' },
  isoxazole: { l: 'حلقة الإيزوكسازول', t: 'بتشتغل كدرع فراغي (steric shield) فبتحمي حلقة β-لاكتام من إنزيم β-lactamase، وكمان ساحبة للإلكترونات فبتعطي ثبات أمام الحمض، يعني الدواء فموي.', fams: ['pen'] },
  halogen: { l: 'ذرة الهالوجين', t: 'isoxazolyl penicillins (oxacillin, cloxacillin, flucloxacillin, dicloxacillin) بيختلفوا عن بعض بنوع الهالوجين على الحلقة العطرية. هذا بيأثر على الامتصاص وارتباط البروتين.', fams: ['pen'] },
  dimethoxy: { l: 'مجموعتا الميثوكسي (2,6)', t: 'درع فراغي: بتمنع الدواء من الوصول لموقع إنزيم β-lactamase. لو نقلت وحدة لموضع para أو شلتها، بيصير الدواء حسّاس للإنزيم. وما فيه مجموعة ساحبة للإلكترونات، فهو حسّاس للحمض وبينعطى حقن.' },
  naphthalene: { l: 'حلقة النفثالين', t: 'مجموعة كبيرة على السلسلة الجانبية: بنسلين مقاوم للـ β-lactamase. أنشط من methicillin على المكورات العنقودية والسبحية، وبينعطى حقن.' },
  thiophene: { l: 'حلقة الثيوفين', t: 'حلقة ثيوفين بدل الفينيل. هاي الحلقة نفسها اللي بتميّز ticarcillin عن carbenicillin: نفس الطيف، بس بتكفي جرعات أصغر.' },
  methoxy_6: { l: 'الميثوكسي على حلقة β-لاكتام (C-6)', t: 'temocillin بنسلين مقاوم للـ β-lactamase، فعّال على البكتيريا Gram-ve بس، وما بيشتغل على Gram+ve.' },
  prodrug_ester: { l: 'الاستر (الكربوكسيل المغلّق)', t: 'استر بيغلّق مجموعة الكربوكسيل: الدواء الأصلي (ampicillin أو carbenicillin) متأيّن وبينمتص بصعوبة، فبنغلق الكربوكسيل (prodrug) وبعد الامتصاص الإنزيمات بتشيل الاستر وبتنحرر المادة الفعّالة.' },
  sulfone_ring: { l: 'السلفون (SO₂) مكان الكبريت', t: 'sulbactam وtazobactam هم penicillanic acid sulfones: مثبطات β-lactamase من نوع suicide substrate، مش مضادات حيوية بحد ذاتها.' },
  triazole: { l: 'حلقة التراي أزول', t: 'tazobactam مشابه لـ sulbactam وبنفس طيفه على β-lactamases، لكن قوته أقرب لـ clavulanic acid. بينعطى حقن مع piperacillin (Zosyn).' },
  oxazolidine: { l: 'حلقة الأوكسازوليدين (فيها الأكسجين)', t: 'حلقة β-لاكتام في clavulanic acid ملتصقة بحلقة أوكسازوليدين بدل حلقة الكبريت، وما فيه سلسلة acylamino جانبية.' },
  enol_ether: { l: 'الإينول إيثر (C=C–O)', t: 'من متطلبات clavulanic acid كمثبّط: حلقة β-لاكتام مشدودة، وإينول إيثر، ورابطة مزدوجة Z، وما فيه بديل على C-6، وكربوكسيل. بيشتغل suicide substrate للإنزيم.' },
  p_amino: { l: 'مجموعة NH₂ العطرية (بوضع para)', t: 'ضرورية للفعالية ولازم تضل حرة (غير مستبدلة). الاستثناء: لو صارت amide (acyl) بيصير الدواء prodrug غير فعّال لحد ما يتحلّل. السلفا بتقلّد PABA.' },
  sulfonamide: { l: 'مجموعة السلفوناميد (SO₂NH)', t: 'لازم تكون موجودة مع الحلقة العطرية، ولازم الاستبدال يكون بوضع para فقط. هاي المجموعة مع NH₂ هي اللي بتقلّد PABA.' },
  n1_group: { l: 'المجموعة على N1', t: 'N1 هو الموقع الوحيد القابل للتغيير. تغييره بيأثر على الخصائص الدوائية (الذوبان، ارتباط البروتين، مدة المفعول)، مش على آلية العمل.' },
  n4_acyl: { l: 'مجموعة الأسيل على N4', t: 'المجموعة بتغلّق NH₂ العطرية، فالدواء غير فعّال بحد ذاته (prodrug). لازم تتحلّل وتنحرر NH₂ الحرة عشان يشتغل.' },
  azo: { l: 'رابطة الآزو (N=N)', t: 'رابطة آزو بتربط جزأين، والجزيء كله prodrug. بتنكسر وبتنحرر الأجزاء الفعّالة.' },
  sulfone_diaryl: { l: 'السلفون (SO₂ بين حلقتين)', t: 'السلفونات بتثبّط نفس إنزيم البكتيريا اللي بتثبطه السلفوناميدات، بس أقل فعالية. واحد بس بينستعمل اليوم: dapsone لعلاج الجذام.' },
  diaminopyrimidine: { l: 'حلقة الـ diaminopyrimidine', t: 'حلقة بيريميدين فيها مجموعتا أمين. trimethoprim بيثبّط إنزيم DHFR، فبيوقف تصنيع DNA ونمو الخلية. وبيتعطى مع sulfamethoxazole (Co-trimoxazole).' },
  trimethoxyphenyl: { l: 'الحلقة ذات الميثوكسي الثلاثي', t: 'الجزء التاني من trimethoprim، المربوط بحلقة الـ diaminopyrimidine.' },
  carbapenem_ring: { l: 'الحلقة الخماسية (carbapenem)', t: 'حلقة خماسية ملتصقة بحلقة β-لاكتام، وفيها رابطة مزدوجة بين C-2 وC-3 بتزيد الشدّ على حلقة β-لاكتام فبتصير أكثر تفاعلاً. ما فيه كبريت بالحلقة، وما فيه سلسلة acylamino.' },
  thio_side: { l: 'السلسلة الجانبية على الكبريت (C-3)', t: 'المجموعة على الموضع 3 بتأثر على الطيف، لأنها بتأثر على اختراق البكتيريا (zwitterion).' },
  hydroxyethyl: { l: 'مجموعة الهيدروكسي إيثيل (C-6)', t: 'سلسلة 6-α-hydroxyethyl من أهم عناصر carbapenems: مهمة للطيف الواسع ولثبات الدواء أمام β-lactamase.' },
  c1_methyl: { l: 'مجموعة β-methyl على الحلقة الخماسية', t: 'بتخلّي الدواء ثابت أمام إنزيم DHP-I الكلوي. لهيك meropenem وertapenem ما بيحتاجوا cilastatin.' },
  formimidoyl: { l: 'مجموعة N-formimidoyl', t: 'imipenem هو مشتق N-formimidoyl من thienamycin. بينعطى مع cilastatin عشان يمنع إنزيم DHP-I.', fams: ['carb'] },
  n_sulfonate: { l: 'مجموعة السلفونات على النيتروجين', t: 'مجموعة السلفونات (SO₃H) على نيتروجين حلقة المونوباكتام. مونوباكتام يعني حلقة β-لاكتام لحالها بدون حلقة ثانية ملتصقة.' },
  c4_methyl: { l: 'مجموعة الميثيل على C-4 (حلقة β-لاكتام)', t: 'ميثيل واحد (aztreonam): بيزيد الثبات أمام β-lactamase والفعالية على Gram-ve. ميثيلين (tigemonam، 4,4-dimethyl): بيقللوا القوة شوي بس بيحسّنوا الإعطاء الفموي.' },
  oxime: { l: 'مجموعة الأوكسيم (C=N–O)', t: 'aztreonam عنده نفس مجموعة isobutyric acid oximinoacyl الموجودة بـ ceftazidime، ولهيك مقاومته للـ β-lactamase بتشبه ceftazidime.', tap: false },
  aminothiazole: { l: 'حلقة الأمينوثيازول', t: 'جزء من السلسلة الجانبية للمونوباكتامات.', tap: false },
  amino_acid: { l: 'جزء الحمض الأميني', t: 'cilastatin مش مضاد حيوي. هو مثبّط لإنزيم DHP-I الكلوي، وبينعطى مع imipenem.', tap: false },
  cooh_other: { l: 'مجموعة كربوكسيل إضافية', t: 'مجموعة كربوكسيل إضافية بعيدة عن حلقة β-لاكتام.', tap: false },
  cyclopropane: { l: 'حلقة السيكلوبروبان', t: 'جزء من cilastatin.', tap: false },
  phenol_oh: { l: 'مجموعة OH فينولية', t: 'مجموعة OH على حلقة عطرية.', tap: false }
};

window.PD_MED_OVR = {
  'ertapenem:cooh_other': { l: 'حمض البنزويك (متأيّن)', t: 'حمض البنزويك المتأيّن بيزيد ارتباط الدواء بالبروتين وبيطوّل نصف عمره، فبتكفي جرعة وحدة باليوم.', on: true },
  'succinylsulfathiazole:cooh_other': { l: 'الكربوكسيل المتأيّن (succinyl)', t: 'متأيّن، فالدواء ما بينمتص من الأمعاء وبيضل فيها. لما يتحلّل بتنحرر sulfathiazole.', on: true },
  'aztreonam:cooh_other': { l: 'الكربوكسيل (isobutyric acid)', t: 'مجموعة isobutyric acid oximinoacyl نفسها اللي بـ ceftazidime، وبتعطي مقاومة للـ β-lactamase تشبه ceftazidime.', on: true },
  'sulfasalazine:cooh_other': { l: 'كربوكسيل السالسيلات', t: 'جزء الـ 5-ASA (السالسيلات) من prodrug sulfasalazine.' },
  'cilastatin:cooh_other': { l: 'الكربوكسيل', t: 'جزء من cilastatin.' },
  'sulfasalazine:phenol_oh': { l: 'OH فينولي', t: 'جزء الـ 5-ASA من sulfasalazine.' },
  'amoxicillin:phenol_oh': { l: 'OH فينولي', t: 'الفرق الظاهر بين amoxicillin وampicillin: مجموعة OH على الحلقة العطرية.' },
  'sulfasalazine:azo': { l: 'رابطة الآزو (N=N)', t: 'sulfasalazine هو prodrug لـ sulfapyridine و5-ASA. رابطة الآزو هي اللي بتربط الجزأين، وبتنكسر وبتنحرر المادتين. بينستعمل لالتهاب القولون التقرحي ومرض كرون.', on: true },
  'sulfasalazine:n1_group': { l: 'المجموعة على N1 (البيريدين)', t: 'جزء sulfapyridine من الدواء.' }
};

window.PD_MED_PAIRS = [
  { k: 'diff', a: 'benzylpenicillin', b: 'methicillin', q: 'الجزيء «ب» مقاوم لإنزيم β-lactamase، والجزيء «أ» لأ. شو الإضافة اللي بتفسّر هيك؟',
    o: ['مجموعتا ميثوكسي على الحلقة العطرية (درع فراغي)', 'ذرة كلور على الحلقة', 'مجموعة NH₂ على الكربون α', 'حلقة ثيوفين'], c: 0,
    why: 'مجموعتا الميثوكسي (2,6) بتشتغلوا كدرع فراغي بيمنع وصول الدواء لموقع إنزيم β-lactamase. لو انتقلت وحدة لموضع para أو انشالت بيرجع الدواء حسّاس للإنزيم.', hl: { b: ['dimethoxy'] } },
  { k: 'diff', a: 'oxacillin', b: 'cloxacillin', q: 'شو الفرق بين الجزيئين؟',
    o: ['ذرة هالوجين (كلور) على الحلقة العطرية', 'مجموعة OH', 'حلقة β-لاكتام إضافية', 'مجموعة urea'], c: 0,
    why: 'isoxazolyl penicillins بيختلفوا ببعض بنوع الهالوجين، وهذا بيأثر على الامتصاص وارتباط البروتين. cloxacillin بينمتص من الأمعاء أحسن من oxacillin.', hl: { b: ['halogen'] } },
  { k: 'diff', a: 'cloxacillin', b: 'dicloxacillin', q: 'كم ذرة كلور في الجزيء «ب»؟',
    o: ['ذرتين', 'ذرة وحدة', 'ثلاث ذرات', 'ولا ذرة'], c: 0,
    why: 'dicloxacillin فيه ذرتين كلور، وcloxacillin فيه وحدة. نفس العائلة (isoxazolyl penicillins): فموية، وثابتة أمام β-lactamase، وما بتشتغل على Gram-ve.', hl: { a: ['halogen'], b: ['halogen'] } },
  { k: 'diff', a: 'cloxacillin', b: 'flucloxacillin', q: 'شو نوع الهالوجين في الجزيء «ب»؟',
    o: ['كلور وفلور', 'كلور بس', 'بروم', 'ما فيه هالوجين'], c: 0,
    why: 'flucloxacillin فيه كلور وفلور. هو الأقل ارتباطاً ببروتين البلازما، فمستوى الدواء الحر بالدم أعلى. وهو خيار أول لعدوى الأذن بالمكورات العنقودية المقاومة للبنسلين.', hl: { a: ['halogen'], b: ['halogen'] } },
  { k: 'diff', a: 'benzylpenicillin', b: 'ampicillin', q: 'الجزيء «ب» ثابت أمام الحمض وبينعطى بالفم. شو الإضافة اللي بتفسّر هيك؟',
    o: ['مجموعة NH₂ على الكربون α', 'مجموعتا ميثوكسي', 'حلقة isoxazole', 'مجموعة كربوكسيل إضافية'], c: 0,
    why: 'مجموعة الأمين ساحبة للإلكترونات فبتعطي ثبات أمام الحمض. بس ما فيه درع فراغي، فالـ ampicillin لسا حسّاس للـ β-lactamase.', hl: { b: ['alpha_amino'] } },
  { k: 'diff', a: 'ampicillin', b: 'piperacillin', q: 'شو الجديد على الكربون α في الجزيء «ب»؟',
    o: ['مجموعة urea (ureido)', 'مجموعة COOH', 'مجموعة OH', 'ما في شي'], c: 0,
    why: 'ureidopenicillins عندهم يوريا على الكربون α. هي أحدث عائلة واسعة الطيف وحلّت مكان carboxypenicillins، وبتنعطى حقن.', hl: { b: ['ureido'] } },
  { k: 'diff', a: 'carbenicillin', b: 'ticarcillin', q: 'شو اللي تبدّل في الجزيء «ب»؟',
    o: ['حلقة ثيوفين بدل الفينيل', 'حلقة isoxazole بدل الفينيل', 'مجموعة NH₂ مكان COOH', 'حلقة نفثالين بدل الفينيل'], c: 0,
    why: 'ticarcillin مشابه لـ carbenicillin بس فيه حلقة ثيوفين مكان الفينيل. نفس الطيف، بس بتكفي جرعات أصغر.', hl: { b: ['thiophene'] } },
  { k: 'diff', a: 'ticarcillin', b: 'temocillin', q: 'شو الإضافة على حلقة β-لاكتام في الجزيء «ب»؟',
    o: ['مجموعة ميثوكسي على C-6', 'ذرة كلور', 'مجموعة ميثيل على C-4', 'حلقة سلفون'], c: 0,
    why: 'temocillin بنسلين مقاوم للـ β-lactamase، لكنه فعّال على Gram-ve بس وما بيشتغل على Gram+ve.', hl: { b: ['methoxy_6'] } },
  { k: 'diff', a: 'sulfanilamide', b: 'sulfadiazine', q: 'وين بتغيّر الجزيء «ب» عن «أ»؟',
    o: ['على N1 (نيتروجين السلفوناميد)', 'على NH₂ العطرية', 'على الحلقة العطرية نفسها', 'على مجموعة SO₂'], c: 0,
    why: 'N1 هو الموقع الوحيد القابل للتغيير. تغييره بيأثر على الخصائص الدوائية (الذوبان، ارتباط البروتين) مش على آلية العمل. sulfadiazine فيه حلقة بيريميدين.', hl: { a: ['sulfonamide'], b: ['n1_group'] } },
  { k: 'diff', a: 'sulbactam', b: 'tazobactam', q: 'شو الإضافة في الجزيء «ب»؟',
    o: ['حلقة تراي أزول', 'حلقة isoxazole', 'ذرة كلور', 'مجموعة formimidoyl'], c: 0,
    why: 'tazobactam مشابه لـ sulbactam وبنفس طيفه على β-lactamases، لكن قوته أقرب لـ clavulanic acid. بينعطى مع piperacillin (Zosyn).', hl: { b: ['triazole'] } },
  { k: 'diff', a: 'thienamycin', b: 'imipenem', q: 'شو اللي اتغيّر في الجزيء «ب»؟',
    o: ['N-formimidoyl على الأمين', 'مجموعة ميثوكسي', 'حلقة ثيوفين', 'ذرة كلور'], c: 0,
    why: 'imipenem هو N-formimidoyl thienamycin، ولازم يتعطى مع cilastatin اللي بيمنع إنزيم DHP-I الكلوي.', hl: { b: ['formimidoyl'] } },
  { k: 'diff', a: 'imipenem', b: 'meropenem', q: 'الجزيء «ب» ما بيحتاج cilastatin. شو الإضافة اللي بتفسّر هيك؟',
    o: ['مجموعة β-methyl على الحلقة الخماسية', 'مجموعة N-formimidoyl', 'حلقة ثيوفين', 'ذرة كلور'], c: 0,
    why: 'مجموعة الـ β-methyl بتخلّي الدواء ثابت أمام إنزيم DHP-I الكلوي. meropenem جيل ثاني من carbapenems وكمان أقل سمّية على الكلية.', hl: { a: ['formimidoyl'], b: ['c1_methyl'] } },
  { k: 'diff', a: 'meropenem', b: 'ertapenem', q: 'الجزيء «ب» بيتعطى مرة وحدة باليوم. شو الجزء اللي بيفسّر هيك؟',
    o: ['حلقة حمض البنزويك المتأيّن', 'مجموعة ميثيل إضافية', 'مجموعة formimidoyl', 'حلقة isoxazole'], c: 0,
    why: 'حمض البنزويك المتأيّن بيزيد ارتباط الدواء بالبروتين وبيطوّل نصف عمره، فبتكفي جرعة باليوم.', hl: { b: ['cooh_other'] } },
  { k: 'diff', a: 'aztreonam', b: 'tigemonam', q: 'كم مجموعة ميثيل على حلقة β-لاكتام في الجزيء «ب»؟',
    o: ['اثنتين (4,4-dimethyl)', 'وحدة', 'ولا وحدة', 'ثلاث'], c: 0,
    why: 'tigemonam فيه 4,4-dimethyl: بيقلل القوة شوي بس بيحسّن الإعطاء الفموي، وما بيشتغل على P. aeruginosa. aztreonam فيه ميثيل واحد بيزيد ثباته أمام β-lactamase.', hl: { a: ['c4_methyl'], b: ['c4_methyl'] } },

  { k: 'pro', a: 'ampicillin', b: 'pivampicillin', q: 'أي جزيء هو الـ prodrug؟',
    o: ['الجزيء «أ»', 'الجزيء «ب»'], c: 1,
    why: 'pivampicillin هو prodrug لـ ampicillin: استر بيغلّق الكربوكسيل. ampicillin متأيّن (الأمين والكربوكسيل) فبينمتص بصعوبة، والاستر بيتشال بعد الامتصاص.', hl: { a: ['cooh_ring'], b: ['prodrug_ester'] } },
  { k: 'pro', a: 'talampicillin', b: 'ampicillin', q: 'أي جزيء هو الـ prodrug؟',
    o: ['الجزيء «أ»', 'الجزيء «ب»'], c: 0,
    why: 'talampicillin وpivampicillin وbacampicillin كلهم prodrugs لـ ampicillin: بيغلّقوا الكربوكسيل باستر.', hl: { a: ['prodrug_ester'], b: ['cooh_ring'] } },
  { k: 'pro', a: 'bacampicillin', b: 'ampicillin', q: 'أي جزيء هو الـ prodrug؟',
    o: ['الجزيء «أ»', 'الجزيء «ب»'], c: 0,
    why: 'bacampicillin prodrug لـ ampicillin: الاستر بيغلّق الكربوكسيل، وبعد ما ينمتص بيتشال.', hl: { a: ['prodrug_ester'], b: ['cooh_ring'] } },
  { k: 'pro', a: 'carbenicillin', b: 'carfecillin', q: 'أي جزيء هو الـ prodrug؟',
    o: ['الجزيء «أ»', 'الجزيء «ب»'], c: 1,
    why: 'carfecillin prodrug لـ carbenicillin وبيتحسن امتصاصه من الأمعاء. الاستر (فينيل) بيغلّق الكربوكسيل.', hl: { b: ['prodrug_ester'] } },
  { k: 'pro', a: 'sulfapyridine', b: 'sulfasalazine', q: 'أي جزيء هو الـ prodrug؟',
    o: ['الجزيء «أ»', 'الجزيء «ب»'], c: 1,
    why: 'sulfasalazine هو prodrug لـ sulfapyridine و5-ASA، والجزأين مربوطين برابطة آزو. بينعطى لالتهاب القولون التقرحي ومرض كرون.', hl: { b: ['azo'] } },
  { k: 'pro', a: 'succinylsulfathiazole', b: 'sulfathiazole', q: 'أي جزيء هو الـ prodrug؟',
    o: ['الجزيء «أ»', 'الجزيء «ب»'], c: 0,
    why: 'succinylsulfathiazole prodrug للـ sulfathiazole: NH₂ العطرية مغلّقة بمجموعة succinyl، فهو متأيّن وبيضل بالأمعاء، وتحلّله بيحرر sulfathiazole.', hl: { a: ['n4_acyl'], b: ['p_amino'] } }
];
