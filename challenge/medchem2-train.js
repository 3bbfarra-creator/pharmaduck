/* PharmaDuck — الكيمياء الطبية (2): data for the «تدريب» tab (chem-train.js), 2026-12-02.
   rs = molecules used by the «R أو S؟» trainer. Their R/S values are in medchem2-data.js (field rs, made by scripts/cip.py and
   checked against the PubChem 2D wedges).
   sar = «مختبر SAR»: adrenergic (slides 12–67), cholinergic (95–151), antihistamines (160–196), opioids (208–239) and
   NSAIDs (254–274), taken only from the chapter summaries in medchem2-notes.js. Per drug: k = { property: [value, why,
   [key parts that light up on the 2D drawing]] }. A property the slides don't state is left out (it is never asked).
   Values: 1 = yes, 0 = no. */
window.PD_MED2_TRAIN = {
  rs: ['epinephrine', 'norepinephrine', 'phenylephrine', 'ephedrine', 'pseudoephedrine', 'formoterol', 'ritodrine', 'methyldopa',
    'timolol', 'nadolol', 'tamsulosin', 'muscarine', 'pilocarpine', 'nicotine', 'physostigmine', 'rivastigmine',
    'atropine', 'hyoscyamine', 'scopolamine', 'ipratropium', 'cocaine', 'benztropine', 'clemastine', 'levocetirizine',
    'morphine', 'codeine', 'heroin', 'hydromorphone', 'oxycodone', 'levorphanol', 'dextromethorphan', 'pentazocine',
    'tramadol', 'naloxone', 'naltrexone', 'nalbuphine', 'butorphanol', 'naproxen', 'acetylcysteine'],
  sar: {
    props: {
      oral: 'بينعطى بالفم؟',
      comt: 'بيتكسر بـ COMT؟',
      cns: 'بيوصل للدماغ؟',
      sel: 'انتقائي؟',
      pro: 'هل هو prodrug؟',
      ago: 'منبّه (مش حاصر)؟'
    },
    fams: [['adren', 'Adrenergic', [12, 67]], ['chol', 'Cholinergic', [95, 151]], ['hist', 'Antihistamines', [160, 196]],
      ['opi', 'Opioids', [208, 239]], ['nsaid', 'NSAIDs', [254, 274]]],
    drugs: [
      /* ---------- الأدرينالية ---------- */
      { id: 'epinephrine', fam: 'adren', sl: '6–10', k: {
        oral: [0, 'ذوبانه العالي بالماء، والتأين عند pH الجسم، وأيض العبور الأول الواسع بـ COMT وMAO — كلها بتمنع الفعالية الفموية.', ['catechol']],
        comt: [1, 'حلقة الـ catechol هي ركيزة COMT، اللي بيعمل O-methylation برّا العصب.', ['catechol']],
        cns: [0, 'عند pH الفسيولوجي الشكل الغالب هو الكاتيون ← ذوبان عالي بالماء ونفاذية ضعيفة للدماغ.', ['catechol', 'beta_oh']],
        ago: [1, 'منبّه مباشر: فيه المتطلبات الثلاثة — β-phenylethylamine وحلقة catechol ومجموعة (1R)-OH.', ['phenethylamine', 'beta_oh']] } },
      { id: 'norepinephrine', fam: 'adren', sl: '6–8', k: {
        comt: [1, 'كاتيكولامين، فهو ركيزة لـ COMT (برّا العصب) ولـ MAO (جوّا العصب).', ['catechol']],
        ago: [1, 'الناقل الأدريناليّ الأساسي، والشكل (R) هو اللي بينتجه الجسم وهو الفعّال.', ['beta_oh']] } },
      { id: 'dopamine', fam: 'adren', sl: '6–16', k: {
        comt: [1, 'فيه حلقة catechol كاملة فهو ركيزة لـ COMT.', ['catechol']],
        ago: [1, 'منبّه، بس فعاليته على المستقبل الأدرينالي أقل بكثير لأنه ما فيه β-OH.', ['phenethylamine']] } },
      { id: 'isoproterenol', fam: 'adren', sl: '28–30', k: {
        comt: [1, 'كاتيكولامين، بيتكسر بـ COMT وباقتران الـ sulfate والـ glucuronide للفينولات ← مدة التأثير 1–3 ساعات.', ['catechol']],
        sel: [0, 'منبّه β غير انتقائي والنموذج الأصلي (β2/β1 = 1).', ['n_bulky']],
        ago: [1, 'منبّه β نقي: التعويض الكبير (isopropyl) على النيتروجين بيوجّه الفعالية لـ β.', ['n_bulky']] } },
      { id: 'phenylephrine', fam: 'adren', sl: '19–21', k: {
        oral: [1, 'فعّال فموياً ومدة تأثيره ضعف E، لأنه ما فيه catechol فما بيتكسر بـ COMT.', ['phenol_oh']],
        comt: [0, 'ما فيه p-OH فما عاد catechol ← مش ركيزة لـ COMT.', ['phenol_oh']],
        cns: [0, 'تأثيره على الدماغ قليل.', ['phenol_oh']],
        sel: [1, 'منبّه α1 انتقائي والنموذج الأصلي المباشر: الـ 3′-OH أهم لفعالية α.', ['phenol_oh']] } },
      { id: 'xylometazoline', fam: 'adren', sl: '17–22', k: {
        cns: [0, 'وصوله للدماغ محدود لأنه متأيّن عند pH الفسيولوجي (حلقة الـ imidazoline قاعدية جداً).', ['imidazoline']],
        ago: [1, 'منبّه α (مضيّق أوعية) من صنف الـ 2-arylimidazolines، بينستخدم مزيل احتقان أنفي.', ['imidazoline']] } },
      { id: 'oxymetazoline', fam: 'adren', sl: '17–22', k: {
        cns: [0, 'متأيّن عند pH الفسيولوجي فوصوله للدماغ محدود.', ['imidazoline']],
        ago: [1, '2-arylimidazoline مع فينول و t-butyl: مزيل احتقان أنفي وعيني.', ['imidazoline', 'phenol_oh']] } },
      { id: 'clonidine', fam: 'adren', sl: '22–23', k: {
        cns: [1, 'بيشتغل مركزياً: انتقائي لـ α2 المركزي فبيقلل الخروج السمبثاوي وبينزّل الضغط.', ['guanidine']],
        sel: [1, 'انتقائي لـ α2: مجموعتا الكلور بوضع ortho وجسر الـ NH بيميّزوه عن منبّهات α1 الـ 2-arylimidazoline.', ['guanidine', 'imidazoline']] } },
      { id: 'methyldopa', fam: 'adren', sl: '25', k: {
        cns: [1, 'بيشتغل مركزياً زي clonidine: بيقلل الخروج السمبثاوي فبينزّل الضغط.', ['alpha_methyl']],
        pro: [1, 'methyldopate هو ملح إستر الهيدروكلوريد (ذائب بالماء) للتحضير الوريدي.', ['cooh']] } },
      { id: 'dobutamine', fam: 'adren', sl: '26–27', k: {
        oral: [0, 'فيه مجموعة catechol فهو غير فعّال فموياً وبينعطى بالتسريب الوريدي، وعمر النصف حوالي دقيقتين.', ['catechol']],
        comt: [1, 'بيتكسر بـ COMT وبالاقتران، بس مش بـ MAO.', ['catechol']],
        ago: [1, 'مقوٍّ للانقباض: الراسيمي منبّه قوي لـ β1 بالمتصاوغين، و(−) منبّه α1 و(+) حاصر α1. التعويض الضخم على النيتروجين هو اللي بيميّزه عن dopamine.', ['phenethylamine']] } },
      { id: 'terbutaline', fam: 'adren', sl: '31', k: {
        oral: [1, 'فعّال فموياً ومدة تأثيره أطول لأنه مقاوم لـ COMT وMAO (أيضه اقتران glucuronide).', ['resorcinol']],
        comt: [0, 'صنف الـ resorcinol (3′,5′-diOH) مش ركيزة لـ COMT ولا MAO.', ['resorcinol']],
        sel: [1, 'انتقائي لـ β2: تركيب الـ resorcinol مع تعويض أميني كبير.', ['resorcinol', 'n_bulky']] } },
      { id: 'albuterol', fam: 'adren', sl: '32–33', k: {
        oral: [1, 'فعّال فموياً ومدة تأثيره 3–6 ساعات، أطول من ISO.', ['ch2oh_ring']],
        comt: [0, 'ما بيتكسر بـ COMT ولا MAO، بل بينقترن بالـ sulfate.', ['ch2oh_ring']],
        sel: [1, 'انتقائي لـ β2، والانتقائية جاية من استبدال الـ meta-OH بمجموعة hydroxymethyl.', ['ch2oh_ring']] } },
      { id: 'salmeterol', fam: 'adren', sl: '34–35', k: {
        comt: [0, 'مقاوم لـ COMT وMAO ودهنيّ جداً، بينستنشق للعلاج الصيانيّ (12 ساعة).', ['n_bulky']],
        sel: [1, 'منبّه β2 طويل المفعول: التعويض N-phenylbutoxyhexyl الطويل على النيتروجين.', ['n_bulky']] } },
      { id: 'amphetamine', fam: 'adren', sl: '37–39', k: {
        cns: [1, 'تأثيره الأساسي على الجهاز العصبي المركزي.', ['alpha_methyl']],
        ago: [1, 'النموذج الأصلي للمنبّه غير المباشر: بيدخل النهاية العصبية وبيزيح NE من حبيبات التخزين.', ['alpha_methyl', 'phenethylamine']] } },
      { id: 'hydroxyamphetamine', fam: 'adren', sl: '37–39', k: {
        cns: [0, 'بيفرق عن amphetamine بوجود p-OH، فما إله تأثير منبّه مركزي يُذكر.', ['phenol_oh']] } },
      { id: 'ephedrine', fam: 'adren', sl: '41–42', k: {
        oral: [1, 'ما بيتكسر بـ MAO ولا COMT، فإله فعالية فموية أعلى ومدة تأثير أطول من E.', ['beta_oh']],
        comt: [0, 'ما فيه OH على الحلقة العطرية، فمش ركيزة لـ COMT.', ['alpha_methyl']],
        cns: [1, 'غياب الفينولات خلّاه أقل قطبية فبيعبر الحاجز الدموي الدماغي أحسن بكتير من باقي الـ CAs.', ['alpha_methyl']],
        ago: [1, 'آليته مختلطة: مباشرة وغير مباشرة على α وβ.', ['beta_oh']] } },
      { id: 'pseudoephedrine', fam: 'adren', sl: '39', k: {
        cns: [1, 'بيعبر الحاجز الدموي الدماغي بس تأثيراته المركزية أقل من ephedrine.', ['alpha_methyl']],
        ago: [1, 'هو الـ (S,S) diastereoisomer للـ ephedrine، وبيشتغل أساساً بآلية غير مباشرة — الفرق هو الكيمياء الفراغية لكربون الـ β-OH.', ['beta_oh']] } },
      { id: 'phentolamine', fam: 'adren', sl: '44–45', k: {
        sel: [0, 'بيحصر α1 وα2 معاً فبيعمل تسرّع قلب — ولهيك ما بينفع لفرط الضغط الأساسي.', ['imidazoline']],
        ago: [0, 'حاصر تنافسي من نوع imidazoline: نوع المجموعة المرتبطة بالحلقة هو اللي بيقرّر منبّه ولا حاصر.', ['imidazoline']] } },
      { id: 'phenoxybenzamine', fam: 'adren', sl: '46–47', k: {
        ago: [0, 'حاصر غير عكوس: الـ β-haloalkylamine بتألكل مستقبلات α تساهمياً، وE ما بتقدر تعاكس الحصار.', ['haloalkylamine']] } },
      { id: 'prazosin', fam: 'adren', sl: '48–50', k: {
        sel: [1, 'حاصر α1 انتقائي من صنف الـ quinazolines: مجموعة 4-amino مهمة جداً لألفة α1.', ['quinazoline']],
        ago: [0, 'حاصر — بيستخدم للضغط وللـ BPH، وأشهر آثاره ظاهرة الجرعة الأولى.', ['quinazoline']] } },
      { id: 'tamsulosin', fam: 'adren', sl: '52', k: {
        sel: [1, 'أول حاصر من صنف α1A (للمسالك)، وهو benzenesulfonamide مش quinazoline.', ['so2nh2']] } },
      { id: 'propranolol', fam: 'adren', sl: '57–60', k: {
        sel: [0, 'حاصر تنافسي لـ β1 وβ2 بألفة متساوية (جيل أول)، وممنوع بالربو لأنه بيحصر β2.', ['aryloxypropanolamine']],
        ago: [0, 'حاصر β نقي، وهو المعيار اللي بتتقارن فيه باقي الحاصرات.', ['aryloxypropanolamine']] } },
      { id: 'dichloroisoproterenol', fam: 'adren', sl: '55', k: {
        ago: [1, 'مشكلته إنه مش حاصر نقي بل منبّه جزئي — ولهيك ما انستخدم.', ['n_bulky']] } },
      { id: 'atenolol', fam: 'adren', sl: '62–64', k: {
        sel: [1, 'انتقائي لـ β1 (جيل ثاني): تعويض para كبير مع غياب تعويضات meta.', ['aryloxypropanolamine']],
        ago: [0, 'حاصر. والانتقائية بتظهر بالجرعات المنخفضة، وبالجرعات العلاجية بيضيع كتير منها.', ['aryloxypropanolamine']] } },
      { id: 'labetalol', fam: 'adren', sl: '65–66', k: {
        sel: [0, 'حاصر تنافسي على α1 وβ1 وβ2 (جيل ثالث)، وهو حاصر β أقوى منه كحاصر α.', ['phenethylamine']],
        ago: [0, 'حاصر: مزيج 4 متصاوغات — (1R,1′R) بيحصر β، و(1S,1′R) و(1S,1′S) بيحصروا α1.', ['beta_oh']] } },
      /* ---------- الكولينية ---------- */
      { id: 'acetylcholine', fam: 'chol', sl: '102', k: {
        sel: [0, 'ACh ما إله انتقائية حصرية على أنواع M وN.', ['onium']],
        ago: [1, 'منبّه قوي، بس مدة تأثيره قصيرة جداً بسبب التحلل السريع بالإستريز.', ['acetyl_ester', 'onium']] } },
      { id: 'methacholine', fam: 'chol', sl: '103', k: {
        sel: [1, 'فعاليته الـ muscarinic أكثر: التعويض على β بيقلّل الـ nicotinic أكثر. والفعالية أساساً بالأيزومر (S) — نسبة (S)/(R) = 240:1.', ['acetyl_ester']],
        ago: [1, 'منبّه مباشر، أثبت 3 مرات من ACh ضد التحلل بسبب الدرع الفراغي (β-methyl).', ['acetyl_ester']] } },
      { id: 'carbachol', fam: 'chol', sl: '104', k: {
        sel: [0, 'غير نوعي على أنواع مستقبلات M.', ['carbamate']],
        ago: [1, 'منبّه، وبيشتغل كمان بشكل غير مباشر: بيعزّز تحرير ACh وإله فعالية ضعيفة مضادة للكولينستريز.', ['carbamate', 'onium']] } },
      { id: 'bethanechol', fam: 'chol', sl: '105', k: {
        oral: [1, 'بينعطى فموياً وتحت الجلد، وممنوع عضلياً أو وريدياً. مدة التأثير ساعة.', ['carbamate']],
        ago: [1, 'منبّه ثابت: بيجمع الدرع الفراغي (β-methyl) والتثبيت الإلكتروني (carbamate).', ['carbamate', 'onium']] } },
      { id: 'pilocarpine', fam: 'chol', sl: '106', k: {
        sel: [0, 'منبّه غير انتقائي، بينستخدم للزَرَق.', ['imidazole']],
        ago: [1, 'منبّه مباشر — وهو استثناء من قاعدة الـ trimethylammonium بالـ SAR (زيه نيكوتين).', ['imidazole']] } },
      { id: 'physostigmine', fam: 'chol', sl: '112–113', k: {
        ago: [0, 'مثبط كولينستريز (منبّه غير مباشر): عامل carbamylating ضعيف نسبياً فبيعتبر مثبط عكوس.', ['carbamate']],
        cns: [1, 'أمين ثالثي مش رباعي، فبيعبر للدماغ — وبينستخدم كترياق لتسمم atropine.', ['carbamate']] } },
      { id: 'neostigmine', fam: 'chol', sl: '114–115', k: {
        cns: [0, 'أمونيوم رباعي: مشحون دائماً فما بيعبر الحاجز الدموي الدماغي.', ['onium']],
        ago: [0, 'مثبط كولينستريز، وبينبّه العضلات الهيكلية — خاصية ما إلها physostigmine.', ['carbamate', 'onium']] } },
      { id: 'pyridostigmine', fam: 'chol', sl: '116', k: {
        oral: [1, 'سمّيته حوالي خُمس neostigmine ومدته أطول، فهو الخيار الأفضل للعلاج الفموي للوهن العضلي.', ['carbamate']],
        cns: [0, 'نيتروجين رباعي (pyridinium) ← ما بيعبر الحاجز الدموي الدماغي.', ['pyridine']] } },
      { id: 'edrophonium', fam: 'chol', sl: '117', k: {
        ago: [0, 'مثبط عكوس: لأنه فينول مش إستر carbamate، فما بيعمل carbamylation لـ AChE — بداية أسرع ومدة أقصر.', ['onium', 'phenol_oh']] } },
      { id: 'rivastigmine', fam: 'chol', sl: '117', k: {
        cns: [1, 'بيشتغل مركزياً: بينستخدم للزهايمر الخفيف-المتوسط وللخَرَف المرافق لباركنسون.', ['carbamate']],
        ago: [0, 'مثبط carbamate شبه-غير-عكوس وغير تنافسي: خواصه المثبّطة بتضل 10 ساعات رغم إن عمر النصف ساعتان.', ['carbamate']] } },
      { id: 'pralidoxime', fam: 'chol', sl: '124–125', k: {
        cns: [0, 'فيه نيتروجين رباعي فهو مشحون بالكامل وما بيعبر الحاجز الدموي الدماغي — ولهيك عملوا Pro-2-PAM.', ['pyridine']] } },
      { id: 'parathion', fam: 'chol', sl: '123', k: {
        pro: [1, 'مثبط ضعيف نسبياً، بس إنزيمات الكبد وأنسجة الحشرات بتحوّله لـ paraoxon وهو أقوى بكثير.', ['phosphate_ester']],
        ago: [0, 'مثبط كولينستريز غير عكوس (فوسفور عضوي).', ['phosphate_ester']] } },
      { id: 'atropine', fam: 'chol', sl: '131–132', k: {
        cns: [1, 'بينبّه الجهاز العصبي المركزي (أرق وثرثرة) — عكس scopolamine اللي هو مثبّط مركزي.', ['tropane']],
        sel: [0, 'زي معظم الحاصرات الكلاسيكية بيشتغل على كل أنواع مستقبلات M.', ['tropic']],
        ago: [0, 'حاصر: بيتنافس مع ACh على مستقبلات M.', ['tropane', 'tropic']] } },
      { id: 'scopolamine', fam: 'chol', sl: '134', k: {
        cns: [1, 'عادةً مثبّط مركزي، وفعّال بمنع دوار الحركة.', ['tropane']] } },
      { id: 'ipratropium', fam: 'chol', sl: '136–137', k: {
        cns: [0, 'مشتق أمونيوم رباعي: الشحنة الدائمة بتخلّيه موضعياً بالشعب لما بينستنشق.', ['onium']],
        ago: [0, 'حاصر: بيوسّع العضلات الملساء للشعب، بدايته بطيئة (5–15 دقيقة).', ['tropane']] } },
      { id: 'benztropine', fam: 'chol', sl: '146', k: {
        cns: [1, 'بينستخدم كمضاد باركنسون، وما بيعمل تنبيهاً مركزياً بل بيعطي التأثير المهدّئ المميّز لمضادات الهستامين.', ['diaryl']],
        ago: [0, 'حاصر كوليني من إيثرات الأمينو كحولات، وإله كمان خواص مضادة للهستامين ومخدّرة موضعياً.', ['n_methyl', 'tropane']] } },
      /* ---------- مضادات الهستامين ---------- */
      { id: 'diphenhydramine', fam: 'hist', sl: '170–172', k: {
        cns: [1, 'جيل أول: مهدّئ، وإله كمان فعالية مضادة للكولين (التركيب نفسه بيشتغل كمجموعة صيدلانية لمستقبلات muscarinic).', ['diaryl']],
        sel: [0, 'جيل أول: ألفة لمستقبلات muscarinic كمان مش بس H1.', ['dimethylamino']] } },
      { id: 'tripelennamine', fam: 'hist', sl: '165–167', k: {
        sel: [0, 'جيل أول (ethylenediamine): استبدال الـ phenyl بـ 2-pyridyl أعطى حاصراً أفعل بكثير من phenbenzamine.', ['pyridine']] } },
      { id: 'chlorpheniramine', fam: 'hist', sl: '175–177', k: {
        cns: [1, 'جيل أول: بيوصل للدماغ وبيعمل تهدئة.', ['diaryl']],
        sel: [0, 'جيل أول. والـ pheniramines المهلجنة أقوى بـ 20–25 مرة ومدتها أطول من pheniramine.', ['pyridine']] } },
      { id: 'promethazine', fam: 'hist', sl: '179', k: {
        cns: [1, 'تأثيرات مهدّئة بارزة، ومضاد قيء قوي، وبيعزّز تأثير المسكّنات والمهدّئات.', ['phenothiazine']],
        sel: [0, 'مضاد هستامين متوسط القوة وكمان مضاد كوليني ومضاد ذهان.', ['phenothiazine']] } },
      { id: 'cyproheptadine', fam: 'hist', sl: '180', k: {
        sel: [0, 'مضاد هستامين قوي مع تهدئة متوسطة وإمكانية مضادة للكولين. الكبريت تبع الـ phenothiazine انستبدل بمجموعة vinyl.', ['n_methyl']] } },
      { id: 'terfenadine', fam: 'hist', sl: '181–182', k: {
        cns: [0, 'جيل ثاني: غير مهدّئ وانتقائي للمستقبل الهدف — بس إله سمّية قلبية وعائية خطيرة فانسحب.', ['piperidine']],
        sel: [1, 'جيل ثاني: معوّضات أكبر بكثير على الأمين الثالثي الطرفي ← ألفة أقل لمستقبلات muscarinic وadrenergic.', ['piperidine']] } },
      { id: 'fexofenadine', fam: 'hist', sl: '183', k: {
        cns: [0, 'ما بيتراكم بالدماغ: ذوبان بالماء وألفة عالية لمضخّات P-glycoprotein — إشغال H1 المركزي 0%.', ['cooh']],
        pro: [0, 'هو نفسه الناتج الأكسدي الفعّال لـ terfenadine، فهو مش طليعة دواء.', ['cooh']] } },
      { id: 'cetirizine', fam: 'hist', sl: '183', k: {
        cns: [0, 'جيل ثاني: إشغال مستقبل H1 المركزي حوالي 30% بس.', ['cooh']],
        sel: [1, 'جيل ثاني: ناتج أكسدة لـ hydroxyzine (جيل أول) مع مجموعة قطبية أكبر.', ['cooh', 'piperazine']] } },
      { id: 'cimetidine', fam: 'hist', sl: '185–186', k: {
        sel: [0, 'إله فعالية مضادة للأندروجين (تثدّي)، وبيثبّط CYP والإفراز الأنبوبي — كلها مرتبطة بحلقة الـ imidazole.', ['imidazole']] } },
      { id: 'ranitidine', fam: 'hist', sl: '187', k: {
        sel: [1, 'استبدال الـ imidazole بـ furan زاد القوة والانتقائية وقلّل تداخلات الـ cytochrome والإفراز الكلوي.', ['furan']] } },
      { id: 'famotidine', fam: 'hist', sl: '187', k: {
        sel: [1, 'thiazole bioisostere للـ cimetidine مع معوّض guanidine — أقوى من ranitidine.', ['thiazole', 'guanidine']] } },
      { id: 'omeprazole', fam: 'hist', sl: '190–193', k: {
        pro: [1, 'الـ benzimidazole PPIs طلائع أدوية: بتتحوّل لوسيط sulfenamide بالوسط شديد الحموضة للخلية الجدارية.', ['benzimidazole']],
        oral: [1, 'بينعطى فموياً، بس حساسيته للحمض بتفرض حبيبات بطيئة التحرّر معويّة التغليف.', ['sulfoxide']] } },
      /* ---------- الأفيونيات ---------- */
      { id: 'morphine', fam: 'opi', sl: '204–205', k: {
        oral: [1, 'بينعطى فموياً، بس الجرعة الفموية لازم تكون 3 أضعاف الوريدية بسبب أيض العبور الأول الكبدي.', ['phenol_oh']],
        ago: [1, 'الربيطة النموذجية لمستقبل µ، والشكل الفعّال هو اليساري 5R,6S,9R,13S,14R.', ['n_methyl', 'phenol_oh']] } },
      { id: 'codeine', fam: 'opi', sl: '213', k: {
        pro: [1, 'بيتأيّض بـ O-demethylation بالكبد ليعطي morphine — وما إله فعالية لما بينحقن بالدماغ مباشرة.', ['aryl_ome']],
        ago: [1, 'منبّه بس ألفته 0.1% بس من المورفين ← إمكانية إدمان أقل.', ['aryl_ome']] } },
      { id: 'heroin', fam: 'opi', sl: '214', k: {
        pro: [1, 'بمجرد وصوله للدماغ بيتأيّض لـ 6-acetylmorphine (أقوى من المورفين بـ 2–3 مرات على µ).', ['acetyl_phenol']],
        cns: [1, 'بيعبر الحاجز الدموي الدماغي أسرع من المورفين فبيعطي النشوة، خصوصاً بعد الحقن الوريدي.', ['acetyl_phenol']] } },
      { id: 'hydromorphone', fam: 'opi', sl: '215', k: {
        ago: [1, 'منبّه أقوى من المورفين بـ 5 مرات: أكسدة الـ 6-OH لكيتون + اختزال الرابطة 7,8.', ['keto6']] } },
      { id: 'hydrocodone', fam: 'opi', sl: '216', k: {
        cns: [1, 'الوضع 3 المحميّ (methoxy) بيعطي نفاذاً أحسن للدماغ.', ['aryl_ome']],
        ago: [1, 'منبّه، أضعف بـ 4–5 مرات من hydromorphone (مساوٍ للمورفين) بسبب فقدان الـ 3-OH.', ['aryl_ome']] } },
      { id: 'oxycodone', fam: 'opi', sl: '216–217', k: {
        oral: [1, 'أقوى من hydrocodone بـ 1.5 مرة فموياً بسبب الـ 14β-OH.', ['oh14']],
        ago: [1, 'منبّه: نسخة 14β-OH من hydrocodone، والمجموعة الإضافية بتزيد ألفة المستقبل.', ['oh14']] } },
      { id: 'oxymorphone', fam: 'opi', sl: '217', k: {
        oral: [0, 'توافره الحيوي الفموي 10% بس (مقابل 35% لـ hydromorphone)، فبالفم هو الأضعف — بس بالحقن هو الأقوى.', ['oh14']] } },
      { id: 'levorphanol', fam: 'opi', sl: '218–219', k: {
        oral: [1, 'أقوى من المورفين بحوالي 7.5 مرة فموياً.', ['phenol_oh']],
        ago: [1, 'منبّه: فقدان الـ 4,5-epoxide والرابطة 7,8 أعطى مرونة أكبر وألفة أعلى بكل الأنواع.', ['phenol_oh']] } },
      { id: 'dextromethorphan', fam: 'opi', sl: '220', k: {
        ago: [0, 'الشكل اليميني للـ levorphanol مع methoxy بالوضع 3 — ما إله فعالية أفيونية، بينستخدم للسعال.', ['aryl_ome']] } },
      { id: 'pentazocine', fam: 'opi', sl: '221', k: {
        ago: [0, 'منبّه/مضاد مختلط: منبّه جزئي ومضاد ضعيف على µ، ومنبّه كامل على k ← dysphoria وهلوسة.', ['phenethylamine']] } },
      { id: 'meperidine', fam: 'opi', sl: '222–223', k: {
        cns: [1, 'نفاذه للدماغ أعلى بكثير من المورفين ← بداية سريعة وإمكانية إساءة استخدام عالية.', ['ethyl_ester']],
        ago: [1, 'منبّه على µ، وقوّته على المستقبل 0.2% بس بس المحصّلة حوالي 10% من المورفين.', ['piperidine']] } },
      { id: 'fentanyl', fam: 'opi', sl: '225', k: {
        ago: [1, 'منبّه أقوى من meperidine بحوالي 500 مرة، ودهنيته العالية أعطته بداية سريعة.', ['anilide']] } },
      { id: 'methadone', fam: 'opi', sl: '226', k: {
        oral: [1, 'فعّال فموياً، وتأثيراته المقيّئة والمسبّبة للإمساك أقل شدة ← بينعطى للمدمنين للفطام.', ['diaryl']],
        ago: [1, 'منبّه على µ، وبينباع كراسيمي مع إن الفعالية بالمتصاوغ R.', ['diaryl']] } },
      { id: 'loperamide', fam: 'opi', sl: '228', k: {
        cns: [0, 'دهنيّ كفاية ليعبر الحاجز الدموي الدماغي، بس بينضخّ خارج الدماغ بمضخّة P-glycoprotein ← ما إله تأثيرات مركزية.', ['piperidine']],
        ago: [1, 'منبّه على مستقبلات الأفيون بجدار الأمعاء: بيقلل التمعّج وإفراز السوائل.', ['oh14', 'piperidine']] } },
      { id: 'tramadol', fam: 'opi', sl: '230–231', k: {
        pro: [1, 'بيتأيّض بـ O-demethylation عبر CYP2D6 لمنبّه ألفته أعلى بـ 200 مرة من المركب الأم.', ['aryl_ome']],
        ago: [1, 'منبّه ضعيف على µ: 30% بس من تأثيره المسكّن بينحجب بـ naloxone.', ['aryl_ome']] } },
      { id: 'nalbuphine', fam: 'opi', sl: '232', k: {
        ago: [0, 'منبّه/مضاد مختلط: منبّه على k ومضاد على µ — نفس مجموعة الـ cyclobutylmethyl تبع naloxone.', ['n_cbm']] } },
      { id: 'naloxone', fam: 'opi', sl: '234–235', k: {
        oral: [0, 'بينعطى حقناً لعكس التثبيط التنفسي بجرعات الأفيون الزائدة.', ['n_allyl']],
        ago: [0, 'مضاد نقي على كل الأنواع: مجموعة allyl بدل الـ methyl بتحتفظ بالألفة بدون فعالية ذاتية.', ['n_allyl']] } },
      { id: 'naltrexone', fam: 'opi', sl: '236', k: {
        oral: [1, 'متوفر حيوياً فموياً وبيحجب تأثير المنبّهات حوالي 24 ساعة بعد جرعة واحدة 50 ملغ.', ['n_cpm']],
        ago: [0, 'مضاد نقي وألفته الأعلى لـ µ، وأقوى من naloxone بـ 8 مرات.', ['n_cpm']] } },
      { id: 'methylnaltrexone', fam: 'opi', sl: '238', k: {
        cns: [0, 'النيتروجين المشحون دائماً بيمنع عبور الحاجز الدموي الدماغي ← بيشتغل محيطياً بس.', ['onium']],
        ago: [0, 'مضاد على المستقبلات المحيطية: للإمساك المحدَث بالأفيونيات.', ['onium', 'n_cpm']] } },
      /* ---------- الـ NSAIDs ---------- */
      { id: 'aspirin', fam: 'nsaid', sl: '247–249', k: {
        sel: [0, 'بيعدّل COX-1 وCOX-2 الاثنين تساهمياً بأستلة مجموعة الـ OH لبقية الـ Serine.', ['acetyl_phenol']],
        pro: [0, 'الأسبرين نفسه هو الشكل الفعّال غير العكوس، وناتجه salicylic acid مثبط ضعيف جداً للـ COX.', ['acetyl_phenol']] } },
      { id: 'salsalate', fam: 'nsaid', sl: '250–251', k: {
        pro: [1, 'الإستر بين جزيئَي ساليسيليك: بيتحلل بسرعة لحمض الساليسيليك بعد الامتصاص.', ['cooh']] } },
      { id: 'diflunisal', fam: 'nsaid', sl: '251', k: {
        sel: [0, 'مثبط COX عكوس غير انتقائي، بس متحمَّل أفضل ومضاعفاته الهضمية أقل من الأسبرين.', ['cooh']] } },
      { id: 'salicylamide', fam: 'nsaid', sl: '252', k: {
        pro: [0, 'ما بيتأيّض لحمض الساليسيليك، بل بينطرح كـ ether glucuronide أو sulfate — ولهيك فعاليته أقل من الأسبرين.', ['phenol_oh']],
        cns: [1, 'بيعطي تأثيراً مسكّناً أسرع وأعمق من الأسبرين بسبب نفاذه الأسرع للجهاز المركزي.', ['phenol_oh']] } },
      { id: 'indomethacin', fam: 'nsaid', sl: '257', k: {
        oral: [1, 'امتصاصه سريع فموياً، ومرتبط 90% بالبروتين، وعمر النصف 5–10 ساعات.', ['cooh']],
        sel: [0, 'مثبط قوي غير انتقائي، ومعروف بآثاره المركزية والهضمية.', ['cooh']] } },
      { id: 'sulindac', fam: 'nsaid', sl: '258–259', k: {
        pro: [1, 'الـ sulfoxide بينختزل بالجسم لناتجه الفعّال غير الكايرالي methyl sulfide — ولهيك بينباع كراسيمي.', ['sulfoxide']],
        sel: [0, 'ناتجه الفعّال بيعطي تثبيطاً قوياً غير انتقائي للـ COX شبيهاً بـ indomethacin.', ['sulfoxide']] } },
      { id: 'etodolac', fam: 'nsaid', sl: '260', k: {
        sel: [1, 'مثال على مثبط COX-2 انتقائي بين الجيل الأول — والانتقائية بتفسّر خطره الهضمي الأقل.', ['cooh']] } },
      { id: 'ibuprofen', fam: 'nsaid', sl: '261–262', k: {
        sel: [0, 'مثبط غير انتقائي: أقوى من الأسبرين وأضعف من indomethacin، وبيعطي تهيّجاً معدياً متوسطاً.', ['profen']],
        pro: [0, 'الدوا فعّال بحاله، بس المتصاوغ (R) بينقلب داخل الجسم للـ (S) الفعّال.', ['profen']] } },
      { id: 'naproxen', fam: 'nsaid', sl: '262', k: {
        sel: [0, 'profen غير انتقائي، ومرتبط بشدة بالبروتين فبيزيح معظم الأدوية المرتبطة.', ['profen']] } },
      { id: 'oxaprozin', fam: 'nsaid', sl: '263', k: {
        oral: [1, 'جرعة واحدة يومياً 600–1200 ملغ بسبب مدة تأثيره الطويلة.', ['cooh']] } },
      { id: 'nabumetone', fam: 'nsaid', sl: '254–255', k: {
        pro: [1, 'دواء غير حمضي: فعاليته بتُعزى لتفعيله الحيوي لناتج أيضي حمضي فعّال.', ['methyl_ketone']] } },
      { id: 'mefenamic-acid', fam: 'nsaid', sl: '264–265', k: {
        sel: [0, 'fenamate: ميزة قليلة على الساليسيلات بالفعالية، مع خطر أقل للتهيّج الهضمي.', ['diarylamine']] } },
      { id: 'diclofenac', fam: 'nsaid', sl: '266', k: {
        sel: [0, 'مثبط غير انتقائي، وبخلاف باقي الـ NSAIDs أكثر سمّية للكبد (benzoquinone imines تفاعلية).', ['diarylamine']] } },
      { id: 'piroxicam', fam: 'nsaid', sl: '267–268', k: {
        oral: [1, 'بينمتصّ جيداً فموياً وعمر النصف 50 ساعة ← جرعة 20–30 ملغ مرة يومياً.', ['enol_oh']],
        sel: [0, 'oxicam غير انتقائي، ومركز حموضته وظيفة إينولية مش كربوكسيل.', ['enol_oh']] } },
      { id: 'meloxicam', fam: 'nsaid', sl: '269', k: {
        sel: [1, 'مثبط COX-2 انتقائي بين الـ oxicams: آثاره الهضمية الخطيرة أقل بكثير، وعمر نصفه 15–20 ساعة.', ['enol_oh', 'thiazole']] } },
      { id: 'celecoxib', fam: 'nsaid', sl: '270–271', k: {
        sel: [1, 'أول مثبط COX-2 انتقائي اعتمدته FDA سنة 1998، والوحيد اللي ضل بالسوق.', ['so2nh2']],
        oral: [1, 'بينمتصّ جيداً، وبيخضع لأيض أكسدي سريع عبر CYP2C9 — فيه تداخل محتمل مع warfarin.', ['so2nh2']] } },
      { id: 'paracetamol', fam: 'nsaid', sl: '272–274', k: {
        sel: [0, 'ما إله فعالية مضادة للالتهاب أصلاً: يُفترض إنه بيشتغل مركزياً بحصر إنزيم نوعي بالدماغ (ربما COX-3).', ['acetanilide']],
        oral: [1, 'متحمَّل جيداً وآثاره الهضمية قليلة الحدوث، وما بيسبّب تقرّحاً ولا بيزيد زمن النزف.', ['acetanilide']] } }
    ]
  }
};
