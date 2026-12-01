/* PharmaDuck — الكيمياء الدوائية: data for the «تدريب» tab (chem-train.js).
   rs = molecules used by the «R أو S؟» trainer. Their R/S values are in medchem-data.js (field rs, made by scripts/cip.py and
   checked against the PubChem 2D wedges). The penicillin nucleus is 2S:5R:6R and the cephalosporins 6R:7R (slides).
   sar (2026-12-01) = «مختبر SAR»: penicillins (slides 65–87) and cephalosporins (slides 104–160), taken only from the chapter
   summaries in medchem-notes.js. Per drug: k = { property: [value, why, [key parts that light up on the 2D drawing]] }.
   A property the slides don't state is left out (it is never asked). Values: 1 = yes, 0 = no; gen = 1…5. */
window.PD_MED_TRAIN = {
  rs: ['benzylpenicillin', 'methicillin', 'oxacillin', 'cloxacillin', 'ampicillin', 'amoxicillin', 'pivampicillin', 'ticarcillin', 'piperacillin',
    'clavulanic-acid', 'sulbactam', 'tazobactam', 'cefalexin', 'cefadroxil', 'cephalothin', 'cefazolin', 'cefaclor', 'cefoxitin', 'cefuroxime',
    'cefotaxime', 'ceftriaxone', 'imipenem', 'meropenem', 'levofloxacin', 'moxifloxacin', 'ethambutol', 'chloramphenicol', 'linezolid'],
  sar: {
    props: {
      oral: 'بينعطى بالفم؟',
      acid: 'ثابت بالحمض؟',
      blr: 'مقاوم للـ β-lactamase؟',
      gneg: 'بيشتغل على Gram-ve؟',
      pro: 'هل هو prodrug؟',
      gen: 'من أي جيل؟'
    },
    fams: [['pen', 'Penicillins', [65, 87]], ['ceph', 'Cephalosporins', [104, 160]]],
    drugs: [
      /* ---------- Penicillins ---------- */
      { id: 'benzylpenicillin', fam: 'pen', sl: '70–80', k: {
        oral: [0, 'الحمض بيكسره (شدّ الحلقات، وكربونيل β-lactam نشيط، والسلسلة الجانبية بتشارك بفتح الحلقة)، فبينعطى IV أو IM.', ['sidechain', 'blactam']],
        acid: [0, 'ثلاث أسباب: شدّ الحلقات، وكربونيل β-lactam نشيط جداً، والسلسلة الجانبية بتشارك بفتح الحلقة. وما فيه مجموعة ساحبة على السلسلة.', ['sidechain', 'blactam']],
        blr: [0, 'ما فيه درع فراغي على السلسلة الجانبية، فبيشتغل بس على البكتيريا اللي ما بتفرز β-lactamase.', ['sidechain']],
        gneg: [0, 'بيشتغل على Gram+ve (خصوصاً cocci). السلسلة كارهة للماء وما عليها مجموعة محبة للماء على α.', ['sidechain']] } },
      { id: 'methicillin', fam: 'pen', sl: '74–80', k: {
        blr: [1, 'مجموعتين 2,6-dimethoxy بيعملوا درع فراغي بيمنع β-lactamase تبع S. aureus.', ['dimethoxy']],
        acid: [0, 'ما فيه مجموعة ساحبة للإلكترونات على السلسلة، فحسّاس للحمض.', ['sidechain']],
        oral: [0, 'حسّاس للحمض، فبينعطى حقن.', ['sidechain']] } },
      { id: 'nafcillin', fam: 'pen', sl: '74–80', k: {
        oral: [0, 'بينعطى حقن. أنشط من methicillin على staphylococci وstreptococci.', ['naphthalene']] } },
      { id: 'temocillin', fam: 'pen', sl: '74–80', k: {
        blr: [1, 'مقاوم للـ β-lactamase.', []],
        gneg: [1, 'ما بيشتغل على Gram+ve، بس على Gram-ve (عدوى الدم والمسالك والجهاز التنفسي).', []] } },
      { id: 'oxacillin', fam: 'pen', sl: '74–80', k: {
        oral: [1, 'حلقة isoxazole ساحبة للإلكترونات فبتثبّته بالحمض، فبينعطى بالفم.', ['isoxazole']],
        acid: [1, 'حلقة isoxazole ساحبة للإلكترونات.', ['isoxazole']],
        blr: [1, 'حلقة isoxazole درع فراغي.', ['isoxazole']],
        gneg: [0, 'الـ isoxazolyl penicillins ما بتشتغل على Gram-ve.', ['sidechain']] } },
      { id: 'cloxacillin', fam: 'pen', sl: '74–80', t: 'بينمتص أحسن من oxacillin (الفرق بنوع الهالوجين).', k: {
        oral: [1, 'حلقة isoxazole ساحبة للإلكترونات فبتثبّته بالحمض، فبينعطى بالفم.', ['isoxazole']],
        acid: [1, 'حلقة isoxazole ساحبة للإلكترونات.', ['isoxazole']],
        blr: [1, 'حلقة isoxazole درع فراغي.', ['isoxazole']],
        gneg: [0, 'الـ isoxazolyl penicillins ما بتشتغل على Gram-ve.', ['sidechain']] } },
      { id: 'flucloxacillin', fam: 'pen', sl: '74–80', t: 'أقل ارتباط بالبروتين، وخيار أول لعدوى الأذن بالمكورات العنقودية المقاومة. Co-fluampicil = flucloxacillin + ampicillin.', k: {
        oral: [1, 'حلقة isoxazole ساحبة للإلكترونات فبتثبّته بالحمض، فبينعطى بالفم.', ['isoxazole']],
        acid: [1, 'حلقة isoxazole ساحبة للإلكترونات.', ['isoxazole']],
        blr: [1, 'حلقة isoxazole درع فراغي.', ['isoxazole']],
        gneg: [0, 'الـ isoxazolyl penicillins ما بتشتغل على Gram-ve.', ['sidechain']] } },
      { id: 'dicloxacillin', fam: 'pen', sl: '74–80', k: {
        oral: [1, 'حلقة isoxazole ساحبة للإلكترونات فبتثبّته بالحمض، فبينعطى بالفم.', ['isoxazole']],
        acid: [1, 'حلقة isoxazole ساحبة للإلكترونات.', ['isoxazole']],
        blr: [1, 'حلقة isoxazole درع فراغي.', ['isoxazole']],
        gneg: [0, 'الـ isoxazolyl penicillins ما بتشتغل على Gram-ve.', ['sidechain']] } },
      { id: 'ampicillin', fam: 'pen', sl: '81–87', k: {
        oral: [1, 'NH₂ على الكربون α ساحبة للإلكترونات فبتثبّته بالحمض، فبينعطى بالفم.', ['alpha_amino']],
        acid: [1, 'NH₂ على الكربون α ساحبة للإلكترونات.', ['alpha_amino']],
        blr: [0, 'ما فيه درع فراغي، فحسّاس للـ β-lactamase.', ['sidechain']],
        gneg: [1, 'NH₂ المحبة للماء على الكربون α بتساعده يعبر porins بالغشاء الخارجي لـ Gram-ve.', ['alpha_amino']],
        pro: [0, 'هو الدواء الفعّال. امتصاصه ضعيف لأن NH₂ وCOOH متأيّنين، فعملوا منه prodrugs (pivampicillin، talampicillin، bacampicillin).', ['alpha_amino', 'cooh_ring']] } },
      { id: 'amoxicillin', fam: 'pen', sl: '81–87', k: {
        oral: [1, 'NH₂ على الكربون α ساحبة للإلكترونات فبتثبّته بالحمض، فبينعطى بالفم.', ['alpha_amino']],
        acid: [1, 'NH₂ على الكربون α ساحبة للإلكترونات.', ['alpha_amino']],
        blr: [0, 'ما فيه درع فراغي، فحسّاس للـ β-lactamase.', ['sidechain']],
        gneg: [1, 'NH₂ المحبة للماء على الكربون α بتساعده يعبر porins بالغشاء الخارجي لـ Gram-ve.', ['alpha_amino']],
        pro: [0, 'هو الدواء الفعّال (aminopenicillin مثل ampicillin).', ['alpha_amino']] } },
      { id: 'pivampicillin', fam: 'pen', sl: '81–87', k: {
        pro: [1, 'استر بيغلّق الكربوكسيل عشان يتحسّن الامتصاص، وبيتحلل بالجسم لـ ampicillin.', ['prodrug_ester']],
        oral: [1, 'معمول عشان ينمتص أحسن بالفم من ampicillin.', ['prodrug_ester']] } },
      { id: 'talampicillin', fam: 'pen', sl: '81–87', k: {
        pro: [1, 'استر بيغلّق الكربوكسيل عشان يتحسّن الامتصاص، وبيتحلل بالجسم لـ ampicillin.', ['prodrug_ester']],
        oral: [1, 'معمول عشان ينمتص أحسن بالفم من ampicillin.', ['prodrug_ester']] } },
      { id: 'bacampicillin', fam: 'pen', sl: '81–87', k: {
        pro: [1, 'استر بيغلّق الكربوكسيل عشان يتحسّن الامتصاص، وبيتحلل بالجسم لـ ampicillin.', ['prodrug_ester']],
        oral: [1, 'معمول عشان ينمتص أحسن بالفم من ampicillin.', ['prodrug_ester']] } },
      { id: 'carbenicillin', fam: 'pen', sl: '81–87', k: {
        acid: [0, 'حسّاس للحمض.', ['sidechain']],
        oral: [0, 'حسّاس للحمض، فبينعطى حقن.', ['sidechain']],
        gneg: [1, 'COOH المحبة للماء على الكربون α بتوسّع الطيف على Gram-ve.', ['cooh_alpha']],
        pro: [0, 'هو الدواء الفعّال؛ carfecillin وindanyl carbenicillin هم الـ prodrugs تبعه.', ['cooh_alpha']] } },
      { id: 'carfecillin', fam: 'pen', sl: '81–87', k: {
        pro: [1, 'استر بيغلّق الـ COOH اللي على α (prodrug لـ carbenicillin) عشان ينمتص أحسن.', ['prodrug_ester']],
        oral: [1, 'الـ prodrug بينمتص أحسن من carbenicillin.', ['prodrug_ester']] } },
      { id: 'ticarcillin', fam: 'pen', sl: '81–87', k: {
        oral: [0, 'بينعطى حقن.', ['sidechain']],
        gneg: [1, 'نفس طيف carbenicillin (COOH على α) بجرعات أصغر، وthiophene بدل phenyl.', ['cooh_alpha', 'thiophene']] } },
      { id: 'piperacillin', fam: 'pen', sl: '81–87', k: {
        oral: [0, 'بينعطى حقن.', ['sidechain']],
        gneg: [1, 'مجموعة يوريا على α؛ أحسن من الـ carboxypenicillins على Gram-ve وحلّت مكانها.', ['ureido']] } },
      { id: 'mezlocillin', fam: 'pen', sl: '81–87', k: {
        oral: [0, 'بينعطى حقن.', ['sidechain']],
        gneg: [1, 'مجموعة يوريا على α؛ أحسن من الـ carboxypenicillins على Gram-ve وحلّت مكانها.', ['ureido']] } },

      /* ---------- Cephalosporins ---------- */
      { id: 'cefalexin', fam: 'ceph', sl: '123–130', k: {
        gen: [1, 'الجيل الأول.', []],
        oral: [1, 'NH₂ على α بتعطي ثبات للحمض، وmethyl بدل acetoxymethyl على C-3 (ما في مجموعة مغادرة). الأكل ما بيأثر عليه.', ['alpha_amino', 'c3_side']] } },
      { id: 'cephradine', fam: 'ceph', sl: '123–130', k: {
        gen: [1, 'الجيل الأول.', []],
        oral: [1, 'فموي وحقن، شبيه cefalexin (NH₂ على α).', ['alpha_amino']] } },
      { id: 'cefadroxil', fam: 'ceph', sl: '123–130', t: 'مرة باليوم (إخراج بولي بطيء)، والـ D-p-hydroxyphenylglycyl أنشط بكتير من L.', k: {
        gen: [1, 'الجيل الأول.', []],
        oral: [1, 'فموي (p-hydroxyphenylglycyl: NH₂ على α).', ['alpha_amino']] } },
      { id: 'cephalothin', fam: 'ceph', sl: '123–130', k: {
        gen: [1, 'الجيل الأول.', []],
        oral: [0, 'حقن. الـ acetyloxy على C-3 بيتحلل بالـ esterase لكحول أضعف، وبيعمل ألم وthrombophlebitis.', ['c3_side']] } },
      { id: 'cefazolin', fam: 'ceph', sl: '123–130', k: {
        gen: [1, 'الجيل الأول.', []],
        oral: [0, 'حقن. حلقة thiadiazole بدل acetoxy على C-3: مستوى دم أعلى ونصف عمر أطول وألم أقل.', ['c3_side']] } },
      { id: 'cefaclor', fam: 'ceph', sl: '131–138', k: {
        gen: [2, 'الجيل الثاني.', []],
        oral: [1, 'Cl بدل methyl على C-3 (bioisostere ثابت للحمض).', ['c3_side']] } },
      { id: 'cefprozil', fam: 'ceph', sl: '131–138', k: {
        gen: [2, 'الجيل الثاني.', []],
        oral: [1, 'فموي، propenyl على C-3، مرتين باليوم.', ['c3_side']] } },
      { id: 'cefoxitin', fam: 'ceph', sl: '131–138', k: {
        gen: [2, 'الجيل الثاني (cephamycin).', []],
        oral: [0, 'حقن، 3–4 مرات باليوم. الـ carbamate على C-3 بيثبّته أمام esterases.', ['c3_side']],
        blr: [1, 'methoxy على C-7 (cephamycin) بيحمي من β-lactamase.', ['methoxy_7']] } },
      { id: 'cefmetazole', fam: 'ceph', sl: '114–122، 131–138', k: {
        gen: [2, 'الجيل الثاني (cephamycin).', []],
        blr: [1, 'methoxy على C-7 (cephamycin) بيحمي من β-lactamase.', ['methoxy_7']] } },
      { id: 'cefuroxime', fam: 'ceph', sl: '131–138', t: 'بيوصل للسحايا الملتهبة. Cefuroxime axetil هو الـ prodrug الفموي (الأكل بيزيد امتصاصه، ومضادات الحموضة وH2 blockers بتقلله).', k: {
        gen: [2, 'الجيل الثاني، وأول oximinocephalosporin.', []],
        blr: [1, 'مجموعة oximino (alkoximino) على α بتزيد الثبات أمام β-lactamase.', ['oxime']] } },
      { id: 'cefamandole', fam: 'ceph', sl: '114–122', k: {
        blr: [1, 'مجموعات قطبية بتزيد مقاومته للـ β-lactamase.', ['sidechain']] } },
      { id: 'cefoperazone', fam: 'ceph', sl: '114–122', k: {
        blr: [1, 'عائق فراغي: فيه نفس مجموعة piperacillin.', ['ureido']] } },
      { id: 'cefixime', fam: 'ceph', sl: '139–148', k: {
        gen: [3, 'الجيل الثالث (aminothiazole بدل furan).', ['aminothiazole']],
        oral: [1, 'أول جيل ثالث فموي ومش prodrug (بينمتص بناقل الـ dipeptides).', ['sidechain']],
        pro: [0, 'مش prodrug: هو نفسه بينمتص بناقل الـ dipeptides.', ['sidechain']] } },
      { id: 'cefotaxime', fam: 'ceph', sl: '139–148', k: {
        gen: [3, 'الجيل الثالث (aminothiazole).', ['aminothiazole']],
        oral: [0, 'حقن، وبيتحول جزئياً لـ desacetyl أضعف (على C-3). بيوصل للسحايا.', ['c3_side']],
        blr: [1, 'مجموعة alkoximino بتزيد الثبات أمام β-lactamase.', ['oxime']] } },
      { id: 'ceftizoxime', fam: 'ceph', sl: '139–148', t: 'قوي على Gram+ve، ما بيتأيّض، بيوصل للسحايا، 3 مرات باليوم.', k: {
        gen: [3, 'الجيل الثالث.', ['aminothiazole']],
        blr: [1, 'مجموعة alkoximino بتزيد الثبات أمام β-lactamase.', ['oxime']] } },
      { id: 'ceftriaxone', fam: 'ceph', sl: '139–148', t: 'مرة باليوم (ارتباط بروتين عالي وإخراج بطيء)، بالصفراء والبول، بيوصل للسحايا. أضعف من cefotaxime على Gram+ve.', k: {
        gen: [3, 'الجيل الثالث.', ['aminothiazole']],
        blr: [1, 'مجموعة alkoximino بتزيد الثبات أمام β-lactamase.', ['oxime']] } },
      { id: 'ceftazidime', fam: 'ceph', sl: '139–148', k: {
        gen: [3, 'الجيل الثالث.', ['aminothiazole']],
        blr: [1, 'alkoximino مع مجموعة قطبية (2-methylpropionic acid)، فأقوى من باقي الـ oximino.', ['oxime', 'cooh_other']],
        gneg: [1, 'ضد Pseudomonas. Pyridinium على C-3 (zwitterion).', ['c3_cation']] } },
      { id: 'ceftibuten', fam: 'ceph', sl: '139–148', k: {
        gen: [3, 'الجيل الثالث.', ['aminothiazole']],
        oral: [1, 'فموي، وأعلى توافر فموي بالجيل الثالث.', ['sidechain']] } },
      { id: 'cefpirome', fam: 'ceph', sl: '149–160', k: {
        gen: [4, 'الجيل الرابع: oximino وzwitterion.', ['c3_cation', 'oxime']],
        oral: [0, 'حقن.', []],
        gneg: [1, 'Zwitterion: شحنة موجبة على C-3 وكربوكسيلات سالبة على C-2، فبيخترق Gram-ve بقوة.', ['c3_cation', 'cooh_ring']] } },
      { id: 'cefepime', fam: 'ceph', sl: '149–160', k: {
        gen: [4, 'الجيل الرابع: oximino وzwitterion.', ['c3_cation', 'oxime']],
        oral: [0, 'حقن.', []],
        gneg: [1, 'Zwitterion: شحنة موجبة على C-3 وكربوكسيلات سالبة على C-2، فبيخترق Gram-ve بقوة.', ['c3_cation', 'cooh_ring']] } },
      { id: 'ceftaroline', fam: 'ceph', sl: '149–160', t: 'فعّال على MRSA وMDRSP، وحلقة 1,3-thiazole مهمة لهالنشاط. بينعطى كـ ceftaroline fosamil (prodrug بينزع الفوسفات بالبلازما).', k: {
        gen: [5, 'الجيل الخامس.', []] } }
    ]
  }
};
