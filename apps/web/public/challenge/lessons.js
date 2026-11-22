/* شرح الفصول لتحدي الفارما — Pharma 1
   Each chapter: sum (one line), s1/s2/s3 = points for stage 1 (classes & uses), 2 (mechanism & kinetics), 3 (adverse effects & interactions),
   th = table headers (optional), tb = table rows, tip = memory trick. **text** = highlight. Written from the course books and the question bank; review before publishing. */
window.PD_LESSONS = {
  p1: {
    general: {
      sum: 'كيف الدواء بيرتبط بالـ receptor، وكيف الجسم بيتعامل مع الدواء (pharmacokinetics).',
      s1: [
        'معظم الـ receptors عبارة عن **proteins**: GPCRs، ion channels، enzyme-linked receptors، و nuclear receptors.',
        'Agonist بيرتبط وبيعطي effect. **Partial agonist** حتى لو احتل كل المستقبلات ما بيوصل للـ maximal effect. Antagonist بيرتبط بدون effect.',
        'Potency = قديش جرعة صغيرة بتكفي (EC50 أقل). **Efficacy** = أقصى effect ممكن (Emax)، وهي الأهم سريرياً لما نقارن دوائين.',
        'Therapeutic index = **TD50 / ED50**، وكل ما كبر كان الدواء أأمن. الـ ED50 هي الجرعة اللي بتعطي effect عند 50% (مش اللي بتقتل؛ هاي LD50).'
      ],
      s2: [
        '**Competitive antagonist** بيزيح الـ dose–response curve لليمين (shift to the right) بدون ما ينقص الـ maximal response (Emax)، وجرعة agonist أعلى بتتغلب عليه. Non-competitive أو irreversible بينقص Emax.',
        'Chemical antagonism: دواء بيرتبط بالدواء الثاني مباشرة، مثل **protamine** مع heparin. Physiologic antagonism: effects متعاكسة على receptors مختلفة.',
        'Gs بيرفع cAMP، **Gi بينزّل cAMP**، و Gq (α1، M3) بيشغّل phospholipase C → IP3 + DAG → ↑Ca²⁺. GABA-A مثال على ligand-gated ion channel.',
        'Nuclear receptors (corticosteroids، thyroxine) بتغيّر gene expression، فالـ effect بيبطئ يبلش وبيطوّل بعد ما يروح الدواء.',
        'Prolonged exposure لـ antagonist → receptor **up-regulation**. Agonist لفترة طويلة → down-regulation و desensitization.',
        'First-order elimination: الـ steady state بعد **4–5 half-lives**. الـ IV bioavailability = 100%. Loading dose = **Vd × target concentration**، و maintenance dose = CL × target concentration.'
      ],
      s3: [
        '**Enzyme inducers** (rifampin، phenytoin، carbamazepine) بيسرّعوا تكسير أدوية الـ CYP450 فبيقل مفعولها؛ مثلاً warfarin → الـ INR بينزل.',
        '**CYP3A4 inhibitors** (ketoconazole، clarithromycin، grapefruit juice) بيرفعوا مستوى الـ substrates → خطر toxicity.',
        'High first-pass metabolism (nitroglycerin) → بنعطيه **sublingual** عشان نتجاوز الكبد.',
        'الأدوية اللي بترتبط كثير بالـ albumin (warfarin): دواء ثاني بيزيحها بيرفع الـ **free fraction** وبيعمل toxicity.',
        'Renal failure مع دواء بيطلع بالكلى (gentamicin): **قلّل الجرعة أو طوّل الفترة** (dosing interval) حسب المستويات.',
        '**Verapamil** بيرفع مستوى **digoxin** وكمان بيبطّئ الـ AV node، فالمريض ممكن يصير عنده nausea و bradycardia.'
      ],
      th: ['المصطلح / الدواء', 'شو هو', 'مثال أو معلومة'],
      tb: [
        ['Partial agonist', 'efficacy أقل من الكامل', 'ما بيوصل Emax حتى بإشغال كامل'],
        ['Competitive antagonist', 'بيزيح المنحنى لليمين', 'Emax ما بيتغير'],
        ['Protamine', 'chemical antagonist', 'antidote للـ heparin'],
        ['Rifampin', 'CYP inducer', '↓ warfarin → INR بينزل'],
        ['Ketoconazole', 'CYP3A4 inhibitor', '↑ مستوى الـ substrates']
      ],
      tip: '«Competitive بيزيح، non-competitive بيقصّ»: الأول بيزيح المنحنى لليمين، والثاني بيقصّ سقفه (Emax).'
    },

    cholin: {
      sum: 'أدوية الـ parasympathetic: agonists، cholinesterase inhibitors، antimuscarinics، و neuromuscular blockers.',
      s1: [
        'Direct agonists: **bethanechol** (urinary retention)، **pilocarpine** (glaucoma)، و carbachol (على muscarinic و nicotinic).',
        'Cholinesterase inhibitors: **neostigmine / pyridostigmine** (myasthenia gravis + عكس الـ non-depolarizing block)، **physostigmine** (atropine overdose؛ بيدخل CNS)، donepezil / galantamine / rivastigmine (Alzheimer\'s)، و echothiophate (طويل المفعول للـ glaucoma).',
        'Antimuscarinics: **atropine** (bradycardia و organophosphate poisoning)، **scopolamine patch** (motion sickness)، ipratropium / tiotropium (COPD)، و glycopyrrolate.',
        'Organophosphate poisoning: **atropine + pralidoxime**. الـ pralidoxime بيرجّع الـ acetylcholinesterase إذا انعطى بدري.'
      ],
      s2: [
        'Nicotinic receptors موجودة بالـ **autonomic ganglia**، الـ adrenal medulla، و الـ neuromuscular junction. Muscarinic موجودة على الأعضاء.',
        'Muscarinic effects: ↓HR، miosis، ↑secretions، ↑GI motility، و **bronchoconstriction** (مش bronchodilation). زيادة الـ vagal tone بتنزّل الـ HR.',
        'الـ vagus nerve فيه حوالي **90%** من الـ parasympathetic preganglionic fibers، والـ enteric nervous system بيقدر يشتغل لحاله بدون CNS.',
        'Physostigmine **indirect** (بيثبط الـ AChE)، مش direct agonist.',
        '**Succinylcholine** = depolarizing neuromuscular blocker. الـ non-depolarizing (rocuronium) بينعكس بـ neostigmine + glycopyrrolate أو بـ sugammadex.'
      ],
      s3: [
        'Atropine overdose: **tachycardia، جلد ناشف وسخن، mydriasis، delirium**، و urinary retention. الـ antidote هو physostigmine.',
        'Atropine بالعين: mydriasis + cycloplegia + **↑ intraocular pressure**، فممنوع بالـ glaucoma.',
        'Organophosphate (زيادة ACh): **miosis، salivation، bradycardia، bronchospasm، fasciculations**.',
        'Succinylcholine ممكن يعمل **hyperkalemia** و **malignant hyperthermia**.'
      ],
      tb: [
        ['Neostigmine', 'AChE inhibitor', 'myasthenia + عكس rocuronium'],
        ['Physostigmine', 'AChE inhibitor (CNS)', 'atropine / jimsonweed overdose'],
        ['Pilocarpine', 'muscarinic agonist', 'glaucoma'],
        ['Atropine', 'antimuscarinic', 'bradycardia، organophosphate'],
        ['Pralidoxime', 'AChE reactivator', 'organophosphate (بدري)'],
        ['Succinylcholine', 'depolarizing blocker', 'hyperkalemia، malignant hyperthermia']
      ],
      tip: 'Atropine overdose: «سخن، ناشف، أحمر، أعمى، مجنون» (hot, dry, red, blind, mad) = fever، dry skin، flushing، mydriasis، delirium.'
    },

    adren: {
      sum: 'أدوية الـ sympathetic: catecholamines، β2 agonists، α2 agonists، α blockers و β blockers.',
      s1: [
        '**Epinephrine** = drug of choice للـ anaphylactic shock. **Norepinephrine** = first-line vasopressor بالـ septic shock.',
        'β2 agonists: **albuterol (salbutamol)** قصير المفعول للنوبة، و **salmeterol / formoterol** طويلة المفعول (LABAs).',
        'α agonists: oxymetazoline nasal decongestant (على α receptors). Central α2 agonists: **clonidine** و methyldopa للضغط.',
        'α1 blockers: prazosin / **doxazosin** (ضغط + BPH)، و **tamsulosin / alfuzosin** (uroselective للـ BPH). Timolol (β-blocker) قطرة للـ glaucoma.'
      ],
      s2: [
        'Sympathetic: الـ preganglionic **قصيرة** والـ ganglia **قريبة من الـ spinal cord**، والـ postganglionic transmitter هو **norepinephrine** (مش ACh).',
        'Epinephrine على القلب: positive **inotropic + chronotropic** (β1). Dopamine بيزيد الـ HR (مش negative chronotropic). الـ catecholamines ما بتدخل الـ CNS منيح.',
        'Epinephrine بيرفع السكر بالـ glycogenolysis و**بيثبط** إفراز الـ insulin (مش بيحفّزه).',
        '**Phentolamine** = reversible nonselective α blocker. **Phenoxybenzamine** = irreversible noncompetitive α blocker، وهو أول دواء بنعطيه للـ **pheochromocytoma** قبل العملية (وبعده β-blocker).',
        'Methyldopa بيتحوّل لـ **α-methylnorepinephrine** اللي بيحفّز central α2.',
        '**Ephedrine** عكس الـ epinephrine: orally active، بيشتغل جزئياً بـ releasing NE (indirect)، وبيدخل الـ CNS. موجود بخلطات أعشاب وممكن يرفع الضغط.'
      ],
      s3: [
        'Prazosin: **first-dose orthostatic hypotension**، فأول جرعة بتنعطى بالليل.',
        'Phenoxybenzamine: postural hypotension، reflex tachycardia، و nasal stuffiness.',
        'β-blockers: **ما بتنوقف فجأة** (الـ receptors عملت up-regulation → rebound tachycardia وangina). بتخفي أعراض الـ **hypoglycemia** عند مرضى الـ insulin.',
        'مريض asthma بحاجة β-blocker؟ استعمل **cardioselective** (metoprolol، atenolol، bisoprolol).',
        'Albuterol بيعمل **tremor** و tachycardia و hypokalemia.'
      ],
      tb: [
        ['Epinephrine', 'α + β agonist', 'anaphylaxis'],
        ['Norepinephrine', 'α1 > β1', 'septic shock'],
        ['Albuterol', 'short-acting β2', 'نوبة asthma، tremor'],
        ['Clonidine', 'central α2 agonist', 'rebound crisis لو وقف فجأة'],
        ['Phenoxybenzamine', 'irreversible α blocker', 'pheochromocytoma'],
        ['Metoprolol', 'β1-selective', 'أأمن مع asthma']
      ],
      tip: 'Pheochromocytoma: «α قبل β». أول اشي α blocker (phenoxybenzamine) وبعدين β-blocker، وإلا الـ α بيضل بدون مقاومة والضغط بيطير.'
    },

    htn: {
      sum: 'خافضات الضغط: ACEi، ARBs، CCBs، vasodilators، ومين بنختار لكل مريض.',
      s1: [
        '**ACEi / ARBs** هم الأفضل مع diabetes (خصوصاً مع proteinuria)، heart failure، و chronic kidney disease.',
        'بالحمل: **methyldopa، labetalol، hydralazine، nifedipine**. الـ ACEi والـ ARBs ممنوعين.',
        'CCBs: الـ **dihydropyridines** (amlodipine، nifedipine، felodipine) على الأوعية، و الـ non-DHP (verapamil، diltiazem) على القلب. الـ CCB خيار منيح مع asthma (عكس β-blockers).',
        'Hypertensive emergency: IV **esmolol**، labetalol، أو nicardipine عشان ننزّل الضغط بشكل مضبوط.'
      ],
      s2: [
        'ACEi (-pril) بتمنع تحويل angiotensin I → II وبتمنع تكسير الـ **bradykinin**. ما بتشتغل على الـ renin.',
        'ARBs (-sartan: losartan، candesartan) بتسكّر الـ **AT1 receptors** بدون ما ترفع الـ bradykinin.',
        '**Aliskiren** = direct renin inhibitor، يعني بخطوة أبكر من الـ ACEi.',
        '**Hydralazine** = direct arteriolar dilator. **Minoxidil** بيفتح K⁺ channels بعضلات الشرايين.',
        'ACEi + thiazide: الـ ACEi بيقلّل فقد الـ K⁺ اللي بيعمله الـ thiazide.'
      ],
      s3: [
        'ACEi: **dry cough** بسبب الـ bradykinin، والحل التحويل لـ **ARB** (losartan). كمان angioedema (نادر وخطير) و hyperkalemia.',
        'ACEi و ARBs ممنوعين بالـ **pregnancy** وبالـ **bilateral renal artery stenosis**.',
        'DHPs: **ankle edema**، flushing، headache، و reflex tachycardia (nifedipine). **Verapamil**: bradycardia و constipation.',
        'إيقاف **clonidine** فجأة → rebound hypertensive crisis. Minoxidil موضعي بيستعمل للـ alopecia.'
      ],
      tb: [
        ['Lisinopril / Enalapril', 'ACEi', 'cough، diabetes + proteinuria'],
        ['Losartan', 'ARB', 'البديل لما يصير cough'],
        ['Amlodipine', 'DHP CCB', 'ankle edema'],
        ['Verapamil', 'non-DHP CCB', 'bradycardia، constipation'],
        ['Labetalol', 'α + β blocker', 'الحمل والطوارئ'],
        ['Hydralazine', 'arteriolar dilator', 'آمن بالحمل']
      ],
      tip: 'أدوية الضغط بالحمل: «Hypertensive Moms Love Nifedipine» = Hydralazine، Methyldopa، Labetalol، Nifedipine.'
    },

    hf: {
      sum: 'فشل القلب: أدوية بتطوّل العمر، وأدوية بتخفّف الأعراض بس، و digoxin وسميّته.',
      s1: [
        'اللي بيقلّل الـ **mortality** بالـ HFrEF: ACEi / ARB / ARNI (sacubitril-valsartan)، β-blockers (carvedilol، metoprolol succinate، bisoprolol)، MRAs (spironolactone)، و **SGLT2 inhibitors**.',
        'Loop diuretics (**IV furosemide**) لـ acute pulmonary edema وللأعراض، بس ما بتطوّل العمر. Digoxin بيخفّف الأعراض والدخول للمستشفى.',
        '**Verapamil** و diltiazem ممنوعين بالـ systolic HF لأنهم negative inotropes.'
      ],
      s2: [
        'Digoxin بيثبط **Na⁺/K⁺-ATPase** → ↑ intracellular Ca²⁺ → positive inotropic، ومع تأثيره على الـ vagus → negative chronotropic.',
        'ACEi بتقلّل **preload و afterload** وبتخفف الـ remodeling.',
        'β-blockers بتقلّل الـ **remodeling** والـ sympathetic toxicity، وبنبلّش فيهم بجرعة صغيرة لما المريض يكون مستقر.',
        'Spironolactone بيسكّر الـ **aldosterone receptors**.'
      ],
      s3: [
        'Digoxin إله narrow therapeutic index. **Hypokalemia** بتزيد سميّته (بسبب furosemide أو thiazide)، وكمان verapamil و amiodarone بيرفعوا مستواه.',
        'علامات السمية: **nausea، visual disturbances (yellow vision)، و arrhythmias**. الـ antidote: digoxin immune Fab.',
        'Digoxin ممنوع بالـ **complete (third-degree) heart block**.'
      ],
      tb: [
        ['Digoxin', 'Na⁺/K⁺-ATPase inhibitor', 'أعراض، مش mortality'],
        ['Furosemide', 'loop diuretic', 'acute pulmonary edema'],
        ['Carvedilol', 'β-blocker', '↓ mortality'],
        ['Spironolactone', 'MRA', '↓ mortality، hyperkalemia'],
        ['Sacubitril/valsartan', 'ARNI', '↓ mortality'],
        ['Dapagliflozin', 'SGLT2 inhibitor', '↓ mortality']
      ],
      tip: '«الـ K⁺ النازل بيرفع الـ digoxin»: لما ينزل البوتاسيوم، الـ digoxin بيرتبط أكثر بالـ Na⁺/K⁺-ATPase وبتزيد السمية.'
    },

    angina: {
      sum: 'أنواع الذبحة، ودور الـ nitrates والـ β-blockers والـ CCBs، وأخطر تداخل فيهم.',
      s1: [
        '**Stable angina**: ألم مع الجهد وبيروح مع الراحة. **Prinzmetal (vasospastic)**: بالراحة، غالباً الصبح بدري، مع ST elevation عابر وشرايين سليمة.',
        'للنوبة: **sublingual nitroglycerin**. للوقاية: β-blockers، CCBs، long-acting nitrates، و ranolazine.',
        'بالـ Prinzmetal بنستعمل **CCBs** (diltiazem، amlodipine). تجنّب **propranolol** لأنه ممكن يزيد الـ spasm.'
      ],
      s2: [
        'Nitrates → NO → ↑cGMP → **venodilation** أساساً → ↓preload → ↓O₂ demand.',
        'Tolerance بنمنعه بـ **nitrate-free interval** من 8–12 ساعة كل يوم.',
        'β-blocker مع nitrate: بيمنع الـ **reflex tachycardia** اللي بيعملها الـ nitrate.',
        '**Ranolazine** بيثبط الـ late Na⁺ current.'
      ],
      s3: [
        'أشيع عرض للـ nitrates: **throbbing headache**، ومعه flushing و orthostatic hypotension.',
        'Nitrates + **sildenafil** (PDE-5 inhibitors): الاثنين بيرفعوا cGMP → هبوط ضغط شديد. ممنوعين مع بعض.'
      ],
      tb: [
        ['Nitroglycerin SL', 'nitrate', 'النوبة الحادة'],
        ['Isosorbide mononitrate', 'long-acting nitrate', 'وقاية، مع فترة بدون nitrate'],
        ['Propranolol', 'β-blocker', 'stable angina، تجنّبه بالـ Prinzmetal'],
        ['Diltiazem / Amlodipine', 'CCB', 'Prinzmetal'],
        ['Ranolazine', 'late Na⁺ inhibitor', 'chronic angina']
      ],
      tip: '«Nitrate + Viagra = الضغط بالأرض»: الاثنين بيرفعوا cGMP.'
    },

    arrhythmia: {
      sum: 'تصنيف Vaughan Williams، ومتى نستعمل كل دواء، وأشهر أعراضهم.',
      s1: [
        'التصنيف: **IA** (procainamide)، **IB** (lidocaine)، **IC** (flecainide)، **II** β-blockers، **III** K⁺ blockers (amiodarone، sotalol)، **IV** CCBs (verapamil، diltiazem).',
        '**Lidocaine** (IB) للـ ventricular arrhythmias، خصوصاً بعد MI. **Amiodarone** بيشتغل على الـ supraventricular والـ ventricular.',
        'PSVT ما استجاب للـ vagal maneuvers: **adenosine IV**. Sinus bradycardia مع أعراض: **atropine**.'
      ],
      s2: [
        'Class II: بتقلّل الـ sympathetic stimulation و**بتبطّئ الـ SA/AV node**.',
        'Class III: بتسكّر **K⁺ channels** وبتطوّل الـ repolarization (↑QT).',
        'Verapamil و diltiazem **بيبطّئوا الـ AV conduction** فبنستعملهم للـ rate control بالـ AF.'
      ],
      s3: [
        'Amiodarone لمدة طويلة: **pulmonary fibrosis، thyroid dysfunction، corneal deposits**، و liver toxicity. فيه iodine، فممكن يعمل hypothyroidism.',
        'IA و III بيطوّلوا الـ QT → **torsades de pointes**.',
        'Procainamide لمدة طويلة: **drug-induced lupus**.'
      ],
      tb: [
        ['Procainamide', 'IA', 'drug-induced lupus'],
        ['Lidocaine', 'IB', 'ventricular بعد MI'],
        ['Metoprolol', 'II', 'rate control'],
        ['Amiodarone', 'III', 'رئة، غدة درقية، قرنية'],
        ['Verapamil', 'IV', 'rate control بالـ AF'],
        ['Adenosine', 'غير مصنّف', 'إنهاء PSVT']
      ],
      tip: 'قبل وأثناء الـ amiodarone افحص الثلاثة: الرئة (PFTs)، الغدة الدرقية (TFTs)، والكبد (LFTs).'
    },

    lipids: {
      sum: 'خافضات الدهون: statins أولاً، والإضافات، وأخطر عرض جانبي إلهم.',
      s1: [
        '**Statins** هي first-line لتنزيل الـ LDL. **Ezetimibe** بينضاف لما يضل الـ LDL عالي.',
        '**Fibrates** (fenofibrate، gemfibrozil) للـ hypertriglyceridemia، خصوصاً لما الـ TG عالي جداً مع pancreatitis.',
        'كمان في bile acid sequestrants (cholestyramine) و niacin.'
      ],
      s2: [
        'Statins بتثبط **HMG-CoA reductase** فبيزيد عدد الـ LDL receptors بالكبد. Atorvastatin و rosuvastatin الـ half-life تبعهم طويل، فبتنوخذ بأي وقت.',
        'Ezetimibe بيمنع امتصاص الـ cholesterol من الأمعاء. **Cholestyramine** بيرتبط بالـ bile acids بالأمعاء.',
        'Fibrates بتشغّل **PPAR-α** → ↑ lipoprotein lipase → تنظيف أسرع للـ TG-rich lipoproteins.',
        'Niacin بيثبط الـ **lipolysis** بالـ adipose tissue.'
      ],
      s3: [
        'Statins: **myopathy و rhabdomyolysis** (ألم عضلات وبول غامق). الخطر بيزيد مع **gemfibrozil** ومع CYP3A4 inhibitors (clarithromycin) مع simvastatin.',
        'Fibrates ممكن تعمل **gallstones**. Niacin: **flushing** (aspirin قبله بيخففه).',
        'Bile acid sequestrants بتقلّل امتصاص أدوية زي levothyroxine، فبتنوخذ **ساعة قبل أو 4–6 ساعات بعد** الـ resin.'
      ],
      tb: [
        ['Atorvastatin', 'statin', 'first-line للـ LDL'],
        ['Ezetimibe', 'absorption inhibitor', 'إضافة للـ statin'],
        ['Fenofibrate', 'fibrate', 'TG عالي جداً'],
        ['Gemfibrozil', 'fibrate', 'أخطر واحد مع الـ statins'],
        ['Cholestyramine', 'bile acid resin', 'افصله عن باقي الأدوية'],
        ['Niacin', 'vitamin B3', 'flushing']
      ],
      tip: '«Statin + gemfibrozil أو clarithromycin = عضلات بتتكسّر»: انتبه لأي ألم عضلات أو بول غامق.'
    },

    anticoag: {
      sum: 'مضادات التخثر، مضادات الصفائح، الـ thrombolytics، والـ antidotes تبعهم.',
      s1: [
        '**Heparin** (UFH بالـ IV أو SC، و LMWH بالـ SC) لعلاج الـ DVT، وهو الآمن بالحمل. **Warfarin** oral وبنراقبه بالـ **INR (PT)**.',
        'DOACs (oral): **rivaroxaban** و apixaban = direct factor Xa inhibitors، و **dabigatran** = direct oral thrombin inhibitor.',
        'Antiplatelets: aspirin و clopidogrel. Thrombolytic: **alteplase (t-PA)**. Antifibrinolytics: **aminocaproic acid** و tranexamic acid للنزيف من زيادة الـ fibrinolysis.'
      ],
      s2: [
        'Heparin بيقوّي **antithrombin III** اللي بيعطّل الـ thrombin و factor Xa. الـ UFH بنراقبه بالـ aPTT.',
        'Warfarin بيثبط **vitamin K epoxide reductase (VKORC1)** → ↓ factors II، VII، IX، X، وبياخد أيام ليبلّش.',
        'Clopidogrel بيسكّر **P2Y12 (ADP) receptors** بشكل irreversible. Aspirin بيثبط COX-1 → ↓ thromboxane A2.',
        'Alteplase **fibrin-selective**: بيشغّل الـ plasminogen المرتبط بالـ fibrin، والـ plasmin بيكسّر الـ fibrin. Urokinase thrombolytic، ما إله علاقة بالـ thromboxane.'
      ],
      s3: [
        'العرض الجانبي الأساسي لكلهم: **bleeding**.',
        'Antidote الـ heparin: **protamine sulfate**. HIT (هبوط صفائح مع جلطة جديدة): **وقّف الـ heparin** وابدأ direct thrombin inhibitor زي **argatroban**.',
        'نزيف مع warfarin: **vitamin K + prothrombin complex concentrate** (أو FFP). Warfarin **teratogenic** فممنوع بالحمل.',
        'نزيف من الـ alteplase: **aminocaproic acid** أو tranexamic acid.'
      ],
      tb: [
        ['Heparin', 'antithrombin enhancer', 'antidote: protamine'],
        ['Warfarin', 'VKORC1 inhibitor', 'INR، antidote: vitamin K'],
        ['Rivaroxaban', 'direct Xa inhibitor', 'oral'],
        ['Dabigatran', 'direct thrombin inhibitor', 'oral'],
        ['Clopidogrel', 'P2Y12 blocker', 'antiplatelet'],
        ['Alteplase', 'thrombolytic', 'نزيف → aminocaproic acid']
      ],
      tip: '«WEPT»: Warfarin = Extrinsic = PT. والـ heparin مع الـ PTT.'
    },

    diuretics: {
      sum: 'المدرّات: وين بتشتغل بالكلية، ولشو بنستعملها، وشو بتعمل بالـ electrolytes.',
      s1: [
        'Loop (**furosemide**): الأقوى، لـ acute pulmonary edema و edema.',
        'Thiazides (hydrochlorothiazide): hypertension، و**بتمنع calcium stones**.',
        'K⁺-sparing (spironolactone، eplerenone، amiloride): بتنعطى **مع** الـ loop أو الـ thiazide لتعويض الـ K⁺. Spironolactone مفضّل بالـ **cirrhosis مع ascites** (aldosterone عالي).',
        '**Acetazolamide**: glaucoma و altitude sickness. **Mannitol** (osmotic): بيقلّل الـ intracranial و intraocular pressure.'
      ],
      s2: [
        'Furosemide بيثبط **Na⁺/K⁺/2Cl⁻ cotransporter** بالـ thick ascending limb.',
        'Thiazides بتثبط **Na⁺/Cl⁻ cotransporter** بالـ distal convoluted tubule، وبتقلّل إخراج الـ Ca²⁺.',
        'Spironolactone بيسكّر الـ **aldosterone receptors** بشكل competitive. Acetazolamide بيثبط الـ carbonic anhydrase.'
      ],
      s3: [
        'Loop: hypokalemia، **hypocalcemia** (مش hypercalcemia)، hyperuricemia، و **ototoxicity** اللي بتزيد مع gentamicin.',
        'Thiazides: **hypokalemia، hyperglycemia، hyperuricemia** (ممكن تعمل gout)، و hypercalcemia.',
        'Spironolactone: **hyperkalemia** (خصوصاً مع ACEi أو ARBs) و **gynecomastia**.'
      ],
      tb: [
        ['Furosemide', 'loop', 'pulmonary edema، ototoxicity'],
        ['Hydrochlorothiazide', 'thiazide', 'ضغط، gout'],
        ['Spironolactone', 'aldosterone antagonist', 'cirrhosis، gynecomastia'],
        ['Amiloride', 'K⁺-sparing', 'بيحافظ على K⁺'],
        ['Acetazolamide', 'carbonic anhydrase inhibitor', 'glaucoma، altitude'],
        ['Mannitol', 'osmotic', 'ضغط الدماغ والعين']
      ],
      tip: '«Loops lose calcium»: الـ loop بيضيّع الكالسيوم، والـ thiazide بيحافظ عليه.'
    }
  }
};
/* شرح الفصول — Pharma 2 */
window.PD_LESSONS = window.PD_LESSONS || {};
window.PD_LESSONS.p2 = {
  antipsy: {
    sum: 'مضادات الذهان: typical و atypical، وكيف بنتعامل مع الـ EPS والأعراض الخطيرة.',
    s1: [
      'Typical high-potency: **haloperidol** (EPS قوي، وبينعطى IM أو IV للمريض الهايج أو العنيف بالطوارئ). Typical low-potency: **chlorpromazine** (sedation و anticholinergic قوي، و EPS أقل).',
      'Atypical (second-generation): risperidone، olanzapine، quetiapine، aripiprazole، و clozapine.',
      '**Clozapine** محجوز للـ **treatment-resistant schizophrenia**.'
    ],
    s2: [
      'الـ therapeutic effect بيمرّ عن طريق الـ **dopaminergic** system: blockade للـ **D2** بالـ mesolimbic pathway. الـ dopamine hypothesis = overactivity للـ dopamine.',
      'الـ atypical بيختلفوا بـ **additional 5-HT2A receptor blockade**، فالـ EPS أقل.',
      '**Aripiprazole** = **partial agonist at D2 receptors**.',
      'معظمهم بيتكسّروا بالكبد عن طريق **cytochrome P450**.'
    ],
    s3: [
      'EPS (blockade بالـ nigrostriatal): **acute dystonia** بأول أيام (neck twisting و upward eye deviation) وعلاجها **benztropine** أو diphenhydramine IV/IM، بعدها akathisia و parkinsonism، و**tardive dyskinesia** بعد استعمال طويل.',
      '**Hyperprolactinemia** و galactorrhea من blockade الـ D2 بالـ **tuberoinfundibular pathway**.',
      '**Neuroleptic malignant syndrome**: high fever، severe muscle rigidity، altered consciousness، autonomic instability → **وقّف الدواء** واعطي dantrolene أو bromocriptine.',
      'Clozapine: **agranulocytosis** فلازم regular blood count monitoring. **Olanzapine و clozapine**: weight gain و metabolic syndrome.'
    ],
    tb: [
      ['Haloperidol', 'typical high-potency', 'EPS، الهياج الحاد'],
      ['Chlorpromazine', 'typical low-potency', 'sedation، anticholinergic'],
      ['Risperidone', 'atypical', 'D2 + 5-HT2A، ↑ prolactin'],
      ['Olanzapine', 'atypical', 'weight gain'],
      ['Clozapine', 'atypical', 'resistant cases، agranulocytosis'],
      ['Aripiprazole', 'D2 partial agonist', 'metabolic effects أقل']
    ],
    tip: 'قاعدة الـ 4 للـ EPS: 4 ساعات dystonia، 4 أيام akathisia، 4 أسابيع parkinsonism، 4 شهور tardive dyskinesia (تقريباً).'
  },

  antidep: {
    sum: 'مضادات الاكتئاب: SSRIs، SNRIs، TCAs، MAOIs، الـ atypical، و lithium.',
    s1: [
      '**SSRIs** (fluoxetine، paroxetine، sertraline) هم first-line للاكتئاب والقلق.',
      'SNRIs: **venlafaxine** (خيار لما الـ SSRI ما يكفي)، و **duloxetine** للاكتئاب و **neuropathic pain**.',
      '**Bupropion** للاكتئاب و **smoking cessation**. **Lithium** للـ **bipolar disorder**.'
    ],
    s2: [
      'TCAs (amitriptyline) بتمنع **reuptake للـ norepinephrine و serotonin**، وكمان بتسكّر muscarinic و H1 و α1 receptors.',
      'SSRIs (fluoxetine) = **selective inhibition** للـ serotonin reuptake (SERT). Venlafaxine بيمنع reuptake للـ serotonin والـ NE.',
      '**Mirtazapine** بيسكّر **presynaptic α2 receptors** → إفراز أكثر للـ NE والـ serotonin.',
      'MAOIs (phenelzine) بتمنع تكسير الـ monoamines. تحسّن المزاج بياخد حوالي **2–4 أسابيع**.'
    ],
    s3: [
      'SSRIs **أقل اشي anticholinergic**. بأول أسابيع ممكن يصير diarrhea و nausea من **increased serotonergic activity**، ومع الوقت sexual dysfunction.',
      'TCAs: anticholinergic effects، **orthostatic hypotension** (خطر وقوع عند الكبار)، و**cardiotoxicity**. الـ overdose: coma، seizures، wide QRS → **IV sodium bicarbonate**.',
      'MAOI مع SSRI أو meperidine أو tramadol أو triptans → **serotonin syndrome** (agitation، hyperthermia، clonus).',
      'MAOI مع أكل فيه **tyramine** (جبنة معتّقة، لحوم مقددة) → **hypertensive crisis**.',
      'Lithium طويل المدى: **hypothyroidism و nephrogenic diabetes insipidus**، و tremor، وإله narrow therapeutic index.'
    ],
    tb: [
      ['Fluoxetine', 'SSRI', 'first-line'],
      ['Venlafaxine', 'SNRI', 'لما SSRI ما يكفي'],
      ['Duloxetine', 'SNRI', 'neuropathic pain'],
      ['Amitriptyline', 'TCA', 'overdose → sodium bicarbonate'],
      ['Phenelzine', 'MAOI', 'tyramine، serotonin syndrome'],
      ['Mirtazapine', 'α2 blocker', 'sedation، ↑ appetite'],
      ['Bupropion', 'atypical', 'smoking cessation'],
      ['Lithium', 'mood stabilizer', 'thyroid و kidney']
    ],
    tip: '«MAOI + جبنة = ضغط طاير، و MAOI + SSRI = serotonin syndrome».'
  },

  sedhyp: {
    sum: 'المهدئات والمنومات: benzodiazepines، Z-drugs، barbiturates، و buspirone.',
    s1: [
      'Benzodiazepines: **diazepam** (anxiety، adjunct للـ seizure disorders، و alcohol withdrawal)، **lorazepam**، و **midazolam** IV قبل الـ endoscopy (sedation + anterograde amnesia).',
      '**Zolpidem** للـ insomnia: بيشتغل على الـ benzodiazepine binding site بالـ GABA-A وهو مش benzodiazepine.',
      '**Buspirone** للـ **generalized anxiety disorder** بدون sedation ولا dependence، فمناسب لمريض عنده تاريخ substance misuse.',
      'Barbiturates: **phenobarbital** كـ anticonvulsant. الـ barbiturates ما إلهم **analgesic** action.'
    ],
    s2: [
      'BZDs بتزيد **frequency** فتح الـ Cl⁻ channel بوجود GABA → **increased Cl⁻ conductance**. Barbiturates بتزيد الـ duration، وبجرعات عالية بتفتح القناة مباشرة.',
      'الـ sedation بيمرّ عن طريق الـ **α1 subunit** بالـ GABA-A (zolpidem selective عليه).',
      '**Flumazenil** = competitive antagonist على الـ benzodiazepine binding site.',
      'مع liver disease: **lorazepam** أو oxazepam أو temazepam (ما بيتراكموا لأن ما إلهم active metabolites).',
      '**Phenobarbital** بيعمل microsomal enzyme induction. الـ BZDs الـ dose–response curve تبعهم **أقل حدّة** من الـ barbiturates، فهم أأمن.'
    ],
    s3: [
      'BZDs: **sedation و impaired coordination**، و anterograde amnesia.',
      'BZD مع alcohol أو opioids → **additive CNS و respiratory depression**.',
      'Barbiturates أخطر بالـ overdose لأنهم **directly open Cl⁻ channels** بالجرعات العالية وبيثبطوا التنفس، وما إلهم antidote.',
      'إيقاف مفاجئ بعد استعمال طويل → anxiety، insomnia، و **seizures**. Alcohol withdrawal → **long-acting BZD** (chlordiazepoxide أو diazepam).',
      'BZD overdose (alprazolam) → **flumazenil**، وبحذر عند المعتمدين عليها لأنه ممكن يعمل seizures.'
    ],
    tb: [
      ['Diazepam', 'long-acting BZD', 'alcohol withdrawal، seizures'],
      ['Lorazepam', 'BZD', 'liver disease، status epilepticus'],
      ['Midazolam', 'short-acting BZD', 'قبل الـ endoscopy'],
      ['Zolpidem', 'Z-drug', 'insomnia'],
      ['Buspirone', '5-HT1A partial agonist', 'GAD بدون إدمان'],
      ['Phenobarbital', 'barbiturate', 'enzyme inducer'],
      ['Flumazenil', 'BZD antagonist', 'BZD overdose']
    ],
    tip: 'BZDs الآمنة مع الكبد: «LOT» = Lorazepam، Oxazepam، Temazepam.'
  },

  epilepsy: {
    sum: 'مضادات الصرع: مين لأي نوع نوبة، وكيف بتشتغل، وأخطر أعراضها.',
    s1: [
      'Focal (partial) seizures: **carbamazepine** first-line (أو lamotrigine و levetiracetam).',
      'Absence seizures عند الأطفال: **ethosuximide** first-line. Myoclonic و generalized: **valproic acid**.',
      '**Status epilepticus**: أول اشي **IV lorazepam** (أو diazepam).'
    ],
    s2: [
      'Phenytoin و carbamazepine بيسكّروا **voltage-gated Na⁺ channels**.',
      'Ethosuximide بيسكّر **T-type Ca²⁺ channels** بالـ thalamic neurons.',
      'Levetiracetam بيرتبط بالـ synaptic vesicle protein **SV2A**.',
      'Phenytoin بيتبع **zero-order (saturable) kinetics**: زيادة صغيرة بالجرعة بتعمل ارتفاع كبير بالـ plasma level.'
    ],
    s3: [
      '**Valproic acid** أكثر واحد مرتبط بالـ **neural tube defects**، فبنتجنّبه بالحمل. كمان hepatotoxicity.',
      'Phenytoin: **gingival hyperplasia و hirsutism**، و nystagmus و ataxia.',
      'Lamotrigine: خطر **Stevens–Johnson syndrome**، فبنرفع الجرعة ببطء.',
      'Carbamazepine: **hyponatremia و agranulocytosis**، وهو **CYP3A4 inducer** فبيسرّع تكسير الـ estrogen وبيفشّل الـ oral contraceptives.'
    ],
    tb: [
      ['Carbamazepine', 'Na⁺ channel blocker', 'focal، inducer'],
      ['Phenytoin', 'Na⁺ channel blocker', 'zero-order، gingival hyperplasia'],
      ['Ethosuximide', 'T-type Ca²⁺ blocker', 'absence'],
      ['Valproic acid', 'broad-spectrum', 'myoclonic، neural tube defects'],
      ['Lamotrigine', 'Na⁺ channel blocker', 'Stevens–Johnson'],
      ['Levetiracetam', 'SV2A binder', 'interactions قليلة'],
      ['Lorazepam', 'BZD', 'status epilepticus']
    ],
    tip: '«Sux to be absent»: ethoSUXimide للـ absence seizures.'
  },

  neuro: {
    sum: 'Parkinson و Alzheimer و MS: الأدوية الأساسية وكيف بتشتغل.',
    s1: [
      'Parkinson\'s disease = نقص **dopamine**. الأدوية: levodopa/carbidopa، dopamine agonists (**bromocriptine**، pramipexole)، selegiline، entacapone، و **amantadine** (إله antiviral activity كمان).',
      'Alzheimer\'s: **donepezil** و galantamine و rivastigmine، و **memantine** للحالات المتوسطة والشديدة.',
      'Multiple sclerosis: **interferon beta** first-line disease-modifying therapy.',
      'Huntington\'s disease: **progressive degeneration of neurons in the striatum**. ALS (amyotrophic lateral sclerosis): فقدان تدريجي للـ motor neurons.'
    ],
    s2: [
      '**Carbidopa** بيثبط الـ **peripheral dopa decarboxylase**، فبيوصل levodopa أكثر للدماغ وبتقل الأعراض الطرفية.',
      '**Entacapone** (COMT inhibitor) بيقلّل الـ **peripheral biotransformation** للـ levodopa، فبيطوّل مفعوله.',
      '**Selegiline** بيثبط **MAO-B** → تكسير أقل للـ dopamine.',
      'Donepezil = **acetylcholinesterase inhibitor**. **Memantine** بيسكّر الـ **NMDA receptors**.'
    ],
    s3: [
      'Levodopa طويل المدى: **dyskinesia** و on-off fluctuations، وممكن hallucinations.',
      'AChE inhibitors: **bradycardia** و GI upset.',
      '**Mitoxantrone** (MS): **cardiotoxicity** فلازم cardiac monitoring.',
      'Tremor ما تحسّن مع levodopa → ممكن نضيف anticholinergic زي **benztropine**.'
    ],
    tb: [
      ['Levodopa/carbidopa', 'dopamine precursor', 'dyskinesia'],
      ['Entacapone', 'COMT inhibitor', 'بيطوّل مفعول levodopa'],
      ['Selegiline', 'MAO-B inhibitor', 'Parkinson'],
      ['Bromocriptine', 'dopamine agonist', 'Parkinson'],
      ['Amantadine', 'antiparkinson + antiviral', 'Parkinson'],
      ['Donepezil', 'AChE inhibitor', 'bradycardia'],
      ['Memantine', 'NMDA blocker', 'Alzheimer متوسط–شديد'],
      ['Mitoxantrone', 'MS drug', 'cardiotoxicity']
    ],
    tip: '«Carbidopa بيحرس الـ levodopa بالطريق»: بيمنع تحويله برّا الدماغ.'
  },

  anesth: {
    sum: 'أدوية التخدير: IV، inhaled، و local anesthetics، ومتى نختار كل واحد.',
    s1: [
      'IV induction: **propofol** (سريع + antiemetic)، **ketamine** (بيرفع الضغط، فمناسب لـ hemorrhagic shock)، و etomidate.',
      'Inhaled: halothane و sevoflurane. **Nitrous oxide** للتسكين بالأسنان والولادة، بس ضعيف كمخدّر لحاله.',
      'Local: **lidocaine** (كمان antiarrhythmic IV)، **bupivacaine** (longer acting و more cardiotoxic)، tetracaine (طويل المفعول)، و procaine (ester).',
      'إجراء قصير (20 دقيقة) → **lidocaine**. إجراء طويل (حوالي 3 ساعات) → local طويل المفعول زي tetracaine أو bupivacaine.'
    ],
    s2: [
      'Local anesthetics بيسكّروا **inactivated voltage-gated Na⁺ channels**، فبيزيد الـ **refractory period**.',
      'إضافة **epinephrine**: vasoconstriction → **prolongs duration** وبيقلّل الـ systemic toxicity. مريض arrhythmia زي AF → **lidocaine alone** بدون epinephrine.',
      '**Ketamine** بيعمل dissociative anesthesia عن طريق blockade الـ **NMDA glutamate receptors**.',
      '**MAC** أقل = **more potent**. **Blood:gas partition coefficient** منخفض = **faster induction و recovery**.'
    ],
    s3: [
      'Halothane **sensitizes the myocardium to catecholamines** → arrhythmias.',
      '**Malignant hyperthermia** (halothane أو succinylcholine) → **dantrolene**.',
      'Ketamine: ↑ blood pressure و heart rate، و **emergence hallucinations**. **Etomidate**: **adrenocortical suppression**.',
      'Esters (procaine) بتطلّع **PABA** فبتعمل allergy أكثر. **Prilocaine** بيعمل methemoglobinemia، فبنتجنّبه بالـ COPD الشديد.'
    ],
    tb: [
      ['Propofol', 'IV induction', 'antiemetic'],
      ['Ketamine', 'NMDA blocker', 'shock، hallucinations'],
      ['Etomidate', 'IV induction', 'adrenal suppression'],
      ['Halothane', 'inhaled', 'arrhythmias، malignant hyperthermia'],
      ['Nitrous oxide', 'inhaled', 'تسكين بالأسنان والولادة'],
      ['Lidocaine', 'amide local', 'antiarrhythmic'],
      ['Bupivacaine', 'amide local', 'طويل، cardiotoxic'],
      ['Prilocaine', 'amide local', 'methemoglobinemia']
    ],
    tip: 'الـ **amides** باسمها حرف i مرتين (lidocaine، bupivacaine، prilocaine)، والـ **esters** مرة وحدة (procaine، tetracaine).'
  },

  opioids: {
    sum: 'الأفيونات: كيف بتسكّن، شو بيتعوّد عليه الجسم، وأهم الحالات السريرية.',
    s1: [
      'Antidote الـ overdose: **naloxone**. علاج الـ dependence: **buprenorphine** (sublingual partial μ agonist) أو methadone.',
      'Antitussive: **codeine** أو dextromethorphan (الـ codeine بيعمل constipation). Transdermal patch لألم السرطان: **fentanyl**.',
      '**Meperidine** بيستعمل للـ postoperative shivering. **Methadone PO** مرة باليوم لألم السرطان المستمر.',
      'أي مريض بياخد morphine يومياً لازم ياخد معه **laxative** زي lactulose، لأن الإمساك ما بيروح مع الوقت.'
    ],
    s2: [
      'التسكين عن طريق **activation of μ receptors**. Postsynaptic: **opening K⁺ channels** → inhibitory postsynaptic potential. Presynaptic: **blockade of Ca²⁺ channels** → إفراز أقل للنواقل.',
      'كمان بيعمل **activation of brainstem neurons** that modulate pain transmission، وبيغيّر الإحساس بالألم: المريض بيقول «the pain doesn\'t bother me so much» (الألم موجود بس ما عاد يضايقه).',
      'Tolerance بيصير للتسكين والتنفس والـ euphoria، بس **little or no tolerance** للـ **miosis** والإمساك.',
      'Methadone مفيد بالـ withdrawal لأنه **orally effective و long-acting**، فالأعراض بتكون أخف.'
    ],
    s3: [
      'Overdose triad: **coma، pinpoint pupils، respiratory depression** (بأول أيام بيقل الـ tidal volume).',
      'الإمساك من **increased colonic (segmental) tone**. بالـ biliary colic بيعمل **spasm of the sphincter of Oddi**.',
      '**Morphine** بيطلّق histamine (itchy weal و hypotension)، وممنوع بالـ **head trauma** والـ **adynamic ileus**، وبيزيد التثبيط مع diazepam.',
      '**Pentazocine** (mixed agonist–antagonist): بيعمل withdrawal عند مدمن الـ heroin، وبيزيد شغل القلب فممنوع بالـ **myocardial infarction**.',
      'Meperidine مع MAOIs → **serotonin syndrome**. Fentanyl patch مع **fever** → امتصاص أكثر و overdose. Withdrawal: rhinorrhea، lacrimation، yawning، و **dilated pupils**.'
    ],
    tb: [
      ['Morphine', 'full μ agonist', 'histamine، constipation'],
      ['Fentanyl', 'potent agonist', 'patch، الحرارة بتزيد الامتصاص'],
      ['Methadone', 'long-acting agonist', 'withdrawal، ألم السرطان'],
      ['Buprenorphine', 'partial μ agonist', 'sublingual للإدمان'],
      ['Pentazocine', 'mixed agonist–antagonist', 'ممنوع بالـ MI'],
      ['Meperidine', 'agonist', 'shivering، MAOI interaction'],
      ['Codeine', 'weak agonist', 'cough'],
      ['Naloxone', 'antagonist', 'overdose']
    ],
    tip: '«الحدقة والإمساك ما بيتعوّدوا»: miosis و constipation بيضلّوا حتى مع الـ tolerance.'
  },

  nsaids: {
    sum: 'الـ NSAIDs والـ paracetamol، الـ antihistamines، الـ triptans، والـ prostaglandin analogs.',
    s1: [
      'NSAIDs: analgesic، antipyretic، anti-inflammatory (مش antibiotic)، ومنها ألم بعد عمليات الأسنان. Selective COX-2: **celecoxib** و **etoricoxib**.',
      '**Paracetamol (acetaminophen)**: مسكّن وخافض حرارة، و anti-inflammatory ضعيف. هو الاختيار لمريض **hemophilia**.',
      'Antihistamines: **loratadine** (second generation، non-sedating)، و **dimenhydrinate** للـ motion sickness. **Sumatriptan** (5-HT1B/1D agonist) لنوبة الـ migraine.',
      'Prostaglandin analogs: **misoprostol** (PGE1) بيمنع قرحة الـ NSAIDs، و **latanoprost** (PGF2α) للـ open-angle glaucoma.'
    ],
    s2: [
      '**COX-1** constitutively expressed (بيحمي المعدة وبيشغّل الـ platelets)، و COX-2 بيزيد مع الالتهاب.',
      'Low-dose aspirin بيثبط **COX-1 in platelets** بشكل irreversible → ↓ **thromboxane A2**.',
      '**Ibuprofen** = reversible nonselective COX inhibitor. **Celecoxib** selective COX-2 فبيعمل قرحات أقل.',
      'خفض الحرارة: **inhibiting PGE2 synthesis in the hypothalamus**.'
    ],
    s3: [
      'NSAIDs: GI ulcers، bleeding (بيزيد مع **anticoagulants**)، ومشاكل بالكلى. بنتجنّبها (avoid) عند مرضى peptic ulcer، renal disease، bleeding disorders، والـ asthma اللي بتتحسس من الـ aspirin.',
      'Aspirin مع طفل عنده viral infection → **Reye\'s syndrome**. مريض **nasal polyps** و asthma ممكن ياخد bronchospasm شديد مع aspirin.',
      'Salicylate toxicity بالبداية → **respiratory alkalosis** (وبعدين metabolic acidosis).',
      'Selective COX-2 inhibitors → ↑ **cardiovascular thrombotic events**.',
      'Paracetamol overdose → **liver toxicity**، وعلاجه **N-acetylcysteine**.',
      'First-generation antihistamines: **sedation و dry mouth**. Triptans ممنوعة بالـ **coronary artery disease**.'
    ],
    tb: [
      ['Aspirin', 'irreversible COX inhibitor', 'Reye\'s، antiplatelet'],
      ['Ibuprofen', 'reversible nonselective', 'GI'],
      ['Celecoxib', 'COX-2 selective', 'CV risk'],
      ['Paracetamol', 'weak anti-inflammatory', 'liver → N-acetylcysteine'],
      ['Loratadine', 'H1 second gen', 'non-sedating'],
      ['Sumatriptan', '5-HT1B/1D agonist', 'ممنوع مع CAD'],
      ['Misoprostol', 'PGE1 analog', 'بيمنع قرحة الـ NSAIDs']
    ],
    tip: 'Salicylate toxicity: «بالأول بيتنفس بسرعة (respiratory alkalosis)، وبعدين بتيجي الحموضة (metabolic acidosis)».'
  },

  git: {
    sum: 'أدوية الجهاز الهضمي: الحموضة والقرحة، الاستفراغ، الإمساك والإسهال.',
    s1: [
      'Acid: H2 blockers (**famotidine**، cimetidine) بتنوخذ قبل الأكل أو النوم لمنع الحرقة، و PPIs (**omeprazole**) الأقوى للـ GERD والـ heartburn الليلي مع regurgitation. Stress ulcer prophylaxis بالـ ICU: **famotidine IV**.',
      'H. pylori triple therapy: **PPI + clarithromycin + amoxicillin**.',
      'Antiemetics للـ chemotherapy: **5-HT3 antagonists** (ondansetron)، aprepitant، dexamethasone، ولو ما نفعوا **dronabinol**.',
      'Laxatives: **lactulose** (osmotic، وآمن مع renal failure، وبيستعمل بالـ hepatic encephalopathy)، و bisacodyl و senna (stimulants).',
      'Diarrhea: **loperamide** للإسهال الحاد، و **bismuth subsalicylate** لإسهال المسافر الخفيف. Ulcerative colitis نشط → corticosteroid زي **prednisolone**.'
    ],
    s2: [
      'Omeprazole بيثبط **H⁺/K⁺-ATPase** بشكل irreversible.',
      'Ondansetron بيسكّر 5-HT3 بالـ **area postrema/nucleus tractus solitarius**. **Aprepitant** بيسكّر **NK1**. **Metoclopramide** بيسكّر **D2** (antiemetic + prokinetic).',
      '**Sucralfate** بيعمل protective barrier بيرتبط بنسيج القرحة.',
      'Antacids: Mg(OH)₂ بيعمل diarrhea و Al(OH)₃ بيعمل constipation، فبنخلطهم **to balance** الاثنين.',
      'Loperamide بيشغّل **μ-opioid receptors** بالأمعاء. Lactulose **osmotic laxative**، وبيقلّل امتصاص الـ **ammonia** من القولون.'
    ],
    s3: [
      'PPI طويل المدى: **vitamin B12 deficiency و fractures**.',
      '**Cimetidine** بيثبط كذا CYP450 enzyme، فالـ drug interactions أكثر من famotidine.',
      'Metoclopramide بيسكّر **central D2**، فبيسوّء الـ Parkinson\'s وبيعمل EPS.',
      'Aluminum hydroxide بكميات كبيرة → **hypophosphatemia** و constipation.'
    ],
    tb: [
      ['Omeprazole', 'PPI', 'B12، fractures'],
      ['Famotidine', 'H2 blocker', 'interactions قليلة'],
      ['Cimetidine', 'H2 blocker', 'CYP inhibitor'],
      ['Ondansetron', '5-HT3 antagonist', 'chemotherapy'],
      ['Aprepitant', 'NK1 antagonist', 'chemotherapy'],
      ['Metoclopramide', 'D2 antagonist', 'EPS، بيسوّء Parkinson'],
      ['Lactulose', 'osmotic laxative', 'hepatic encephalopathy'],
      ['Loperamide', 'peripheral μ agonist', 'diarrhea']
    ],
    tip: '«Mg بيمشّي، و Al بيمسك»: magnesium بيعمل إسهال، و aluminum بيعمل إمساك.'
  },

  resp: {
    sum: 'أدوية الربو والـ COPD والسعال والبلغم.',
    s1: [
      'Quick relief للنوبة: **inhaled albuterol (salbutamol)**. للسيطرة: inhaled corticosteroids (beclomethasone، fluticasone)، و LABA زي salmeterol **مع ICS بس**.',
      'Leukotriene receptor antagonists oral: **montelukast** و zafirlukast، ومناسبين للـ asthma اللي بتجي مع aspirin.',
      '**Omalizumab** = **monoclonal antibody against IgE**، SC للـ severe allergic asthma مع IgE عالي. لو ما في سيطرة رغم كل اشي → **oral corticosteroid**.',
      'COPD: ipratropium، و **roflumilast** (PDE-4 inhibitor). Methylxanthines: theophylline و caffeine (الـ **ephedrine** مش منهم).'
    ],
    s2: [
      'Albuterol (β2 agonist) → bronchodilation → **increased FEV1** و **increased pulmonary ventilation**، وكمان بيحسّن الـ mucociliary clearance.',
      '**Ipratropium** بيسكّر **muscarinic receptors** بعضلات القصبات.',
      '**Montelukast** بيسكّر **CysLT1 leukotriene receptors**.',
      '**Dextromethorphan** بيشتغل centrally على الـ medullary cough center. **N-acetylcysteine** بيكسّر الـ **disulfide bonds** بالـ mucus.',
      'Theophylline بيتكسّر بالكبد، و**smoking** بيزيد الـ clearance تبعه.'
    ],
    s3: [
      'ICS: **oral candidiasis (thrush) و hoarseness**، فلازم يشطف تمّه بعد البخاخ.',
      'Theophylline إله narrow therapeutic index، وسميّته: **seizures و cardiac arrhythmias**.',
      'LABA لحاله (salmeterol monotherapy) بالـ asthma → **increases the risk of severe exacerbations and death**.',
      'Albuterol بجرعات عالية: **sinus tachycardia** (وبيزيدها الـ hypoxemia من المرض نفسه)، tremor، و hypokalemia.'
    ],
    tb: [
      ['Albuterol', 'SABA', 'quick relief'],
      ['Salmeterol', 'LABA', 'مع ICS بس'],
      ['Fluticasone', 'ICS', 'thrush، hoarseness'],
      ['Montelukast', 'LTRA', 'aspirin-induced asthma'],
      ['Ipratropium', 'antimuscarinic', 'COPD'],
      ['Theophylline', 'methylxanthine', 'narrow TI'],
      ['Roflumilast', 'PDE-4 inhibitor', 'COPD'],
      ['Omalizumab', 'anti-IgE', 'severe allergic asthma']
    ],
    tip: '«اشطف بعد البخاخ»: الـ inhaled corticosteroids بتعمل thrush إذا ضلّت بالتم.'
  },

  cnsstim: {
    sum: 'منبهات الجهاز العصبي: أدوية الـ ADHD، الـ narcolepsy، الـ caffeine، والـ cocaine.',
    s1: [
      'ADHD: **methylphenidate** و amphetamines. Non-stimulant بـ low abuse potential: **atomoxetine** (selective NE reuptake inhibitor).',
      '**Modafinil**: **narcolepsy** و excessive daytime sleepiness، ومنها نعاس الـ shift workers.',
      'Smoking cessation: **nicotine replacement therapy و varenicline** (وكمان bupropion).'
    ],
    s2: [
      'Amphetamines بتزيد **release of dopamine** (و NE).',
      'Methylphenidate بيسكّر **dopamine و norepinephrine reuptake**. **Cocaine** بيسكّر **dopamine reuptake (DAT)**.',
      'Caffeine و theophylline: **blocking adenosine receptors**.'
    ],
    s3: [
      'Stimulants: **insomnia و decreased appetite**، و **growth suppression** عند الأطفال مع الاستعمال الطويل.',
      'Methylphenidate إله abuse potential لأنه **increases dopamine in the reward pathway**.',
      'Cocaine toxicity: agitation، **dilated pupils**، tachycardia، و hypertension.',
      'Caffeine withdrawal: **headache و fatigue**.'
    ],
    tb: [
      ['Methylphenidate', 'DA/NE reuptake blocker', 'ADHD'],
      ['Amphetamine', 'DA releaser', 'ADHD، abuse'],
      ['Atomoxetine', 'NE reuptake inhibitor', 'low abuse'],
      ['Modafinil', 'wakefulness agent', 'narcolepsy، shift work'],
      ['Caffeine', 'adenosine antagonist', 'withdrawal headache'],
      ['Cocaine', 'DAT blocker', 'sympathomimetic toxicity'],
      ['Varenicline', 'nicotinic partial agonist', 'smoking cessation']
    ],
    tip: '«Amphetamine بيطلّق، و cocaine و methylphenidate بيسكّروا»: الأول بيزيد الـ release، والثنين بيمنعوا الـ reuptake.'
  }
};
/* شرح الفصول — Pharma 3 */
window.PD_LESSONS = window.PD_LESSONS || {};
window.PD_LESSONS.p3 = {
  cellwall: {
    sum: 'مثبطات الجدار الخلوي: penicillins، cephalosporins، carbapenems، aztreonam، و vancomycin.',
    s1: [
      'Natural penicillin: **penicillin G**. Antistaphylococcal (penicillinase-resistant): **nafcillin**. Antipseudomonal: **piperacillin** (Pseudomonas و cystic fibrosis، usually مع aminoglycoside).',
      'β-lactamase inhibitor combinations: **amoxicillin + clavulanic acid**، و piperacillin + tazobactam.',
      'Cephalosporins: first generation **cephalexin** (cystitis، لأنه actively secreted بالبول)، third **ceftriaxone** (acute epiglottitis بالـ H. influenzae، و meningitis)، **ceftazidime** (most active against Pseudomonas)، و fourth **cefepime** (ثابت قدام الـ β-lactamase).',
      'Carbapenems: **imipenem** (مع cilastatin) و meropenem. Monobactam: **aztreonam**.',
      '**Vancomycin**: drug of choice للـ **MRSA** IV، و**oral** للـ C. difficile colitis الشديد. Listeria meningitis بالمواليد: ampicillin + **gentamicin**.'
    ],
    s2: [
      'β-lactams بتثبط **transpeptidation (cross-linking)** للـ peptidoglycan عن طريق الـ penicillin-binding proteins، فهي bactericidal.',
      'Vancomycin بيرتبط بالـ **D-Ala-D-Ala termini** تبع الـ peptidoglycan precursors.',
      'Pseudomonas بتقاوم الـ piperacillin غالباً بـ **decreased permeability of the outer membrane (porin changes)**.',
      '**Cilastatin** بيثبط الـ **renal dehydropeptidase** اللي بيكسّر الـ imipenem.',
      'Penicillins بتطلع بالـ renal tubular secretion، و **probenecid** بيمنعها فبيطوّل مستواها.'
    ],
    s3: [
      'أهم عرض للـ penicillins: **hypersensitivity reactions** لحد الـ anaphylaxis.',
      'Amoxicillin أو ampicillin مع **infectious mononucleosis** (أو lymphoma) → maculopapular rash معروف ومش allergy حقيقية.',
      'Vancomycin IV بسرعة → flushing بالجزء العلوي من histamine release = **red man syndrome**، والحل نبطّئ الـ infusion.',
      'Imipenem بجرعات عالية أو مع renal failure → **seizures**.',
      '**Aztreonam** إله أقل cross-allergenicity مع الـ penicillins، فمناسب لمريض عنده anaphylaxis وعنده Pseudomonas.'
    ],
    tb: [
      ['Penicillin G', 'natural penicillin', 'IV'],
      ['Nafcillin', 'antistaphylococcal', 'penicillinase-resistant'],
      ['Piperacillin', 'antipseudomonal', 'مع tazobactam أو aminoglycoside'],
      ['Ceftriaxone', 'third-gen cephalosporin', 'meningitis، epiglottitis'],
      ['Cefepime', 'fourth-gen cephalosporin', 'β-lactamase stable'],
      ['Imipenem', 'carbapenem', 'مع cilastatin، seizures'],
      ['Aztreonam', 'monobactam', 'آمن مع penicillin allergy'],
      ['Vancomycin', 'glycopeptide', 'MRSA، C. difficile، red man']
    ],
    tip: '«Imipenem ما بيمشي بدون cilastatin»: الـ cilastatin بيحميه من إنزيم الكلية.'
  },

  protsyn: {
    sum: 'مثبطات تصنيع البروتين: 30S و 50S، ومين لأي ميكروب، وأشهر أعراضها.',
    s1: [
      '**Tetracyclines (doxycycline)**: Rickettsia (حرارة و rash بيبلّش من الـ wrists والـ ankles بعد قرصة tick)، Mycoplasma، Chlamydia، و **Lyme disease**.',
      'Macrolides: **azithromycin** للـ Legionella وجرعة وحدة للـ Chlamydia trachomatis، و **erythromycin** أو azithromycin لـ pertussis prophylaxis.',
      '**Linezolid** محجوز للـ resistant gram-positive organisms زي **VRE و MRSA** والـ pneumococcus المقاوم.',
      '**Clindamycin**: anaerobic infections فوق الحجاب الحاجز (above the diaphragm) و gram-positive cocci.',
      'Aminoglycosides (**gentamicin**، tobramycin): gram-negative aerobes زي Enterobacter و Pseudomonas، و bactericidal.'
    ],
    s2: [
      '**Aminoglycosides** بترتبط بالـ **30S** وبتعمل **misreading of mRNA**. دخولها للبكتيريا بيحتاج **oxygen**، فما بتشتغل على الـ anaerobes.',
      'Aminoglycosides: **concentration-dependent killing** مع **post-antibiotic effect**، فبتنعطى once-daily.',
      '**Tetracyclines** بترتبط بالـ 30S وبتمنع الـ **aminoacyl-tRNA** يرتبط بالـ A site. امتصاصها بيقل مع **milk، antacids، و iron**.',
      '**Erythromycin** بيرتبط بالـ **50S** وبيمنع الـ **translocation**. Chloramphenicol و clindamycin و linezolid كمان على الـ 50S.'
    ],
    s3: [
      'Aminoglycosides: **nephrotoxicity و ototoxicity** (الـ creatinine بيبلّش يرتفع بعد أسبوع).',
      'Tetracyclines ممنوعة تحت 8 سنين وبالحمل لأنها **deposit in teeth and bone**. كمان **photosensitivity**.',
      'Chloramphenicol: **aplastic anemia**، و**gray baby syndrome** بالمواليد.',
      'Clindamycin: **pseudomembranous colitis** بسبب C. difficile.',
      'Erythromycin **inhibits CYP3A4** → ↑ theophylline و warfarin.',
      'Linezolid **weak nonselective MAO inhibitor** → serotonin syndrome مع SSRIs.'
    ],
    tb: [
      ['Gentamicin', 'aminoglycoside (30S)', 'nephro + ototoxicity'],
      ['Doxycycline', 'tetracycline (30S)', 'Rickettsia، Lyme، photosensitivity'],
      ['Azithromycin', 'macrolide (50S)', 'Chlamydia، Legionella'],
      ['Erythromycin', 'macrolide (50S)', 'CYP3A4 inhibitor'],
      ['Chloramphenicol', '50S', 'aplastic anemia، gray baby'],
      ['Clindamycin', '50S', 'anaerobes، C. difficile'],
      ['Linezolid', '50S', 'VRE، MRSA، MAO inhibition']
    ],
    tip: '«Buy AT 30, CCEL at 50»: Aminoglycosides و Tetracyclines على 30S، و Chloramphenicol و Clindamycin و Erythromycin و Linezolid على 50S.'
  },

  antimeta: {
    sum: 'السلفا والكينولونات، ومعهم metronidazole و nitrofurantoin.',
    s1: [
      '**Trimethoprim–sulfamethoxazole**: uncomplicated UTI (أشيع سبب **E. coli**)، و drug of choice لعلاج و prophylaxis الـ **Pneumocystis jirovecii pneumonia** (HIV مع CD4 أقل من 200).',
      '**Ciprofloxacin**: excellent gram-negative activity ومنها Pseudomonas، وأضعف على الـ gram-positive. **Moxifloxacin** = respiratory quinolone ممتاز على Streptococcus pneumoniae.',
      '**Metronidazole**: anaerobes، وبيدخل الـ CNS فبينفع للـ **brain abscess**، و bacterial vaginosis.',
      '**Nitrofurantoin**: urinary antiseptic للـ lower UTI بس.'
    ],
    s2: [
      'Sulfonamides بتثبط **dihydropteroate synthetase**، و trimethoprim بيثبط **dihydrofolate reductase**، فالاثنين مع بعض = **sequential blockade**.',
      'Fluoroquinolones بتثبط **DNA gyrase (topoisomerase II) و topoisomerase IV**، وقتلها **concentration-dependent**.',
      'امتصاص الـ fluoroquinolones بيقل مع **antacids، calcium، و iron**.',
      '**Moxifloxacin** eliminated mainly by the liver (مش بالـ kidney)، فهو poor choice للـ UTI.',
      '**Selective toxicity** = بيضر الميكروب بدون ما يضر الـ host بشكل مهم.'
    ],
    s3: [
      'Fluoroquinolones: **tendinitis و tendon rupture** (خصوصاً Achilles عند الكبار ومع corticosteroids)، و QT prolongation فبحذر مع أدوية ثانية بتطوّل الـ QT.',
      'Metronidazole مع alcohol → **disulfiram-like reaction** (vomiting و flushing).',
      'Sulfonamides قرب الولادة أو للمواليد → **kernicterus** لأنها **displace bilirubin from plasma albumin**.',
      'Sulfonamides مع **G6PD deficiency** → hemolytic anemia.',
      'Trimethoprim ممكن يعمل **hyperkalemia** لأنه بيسكّر الـ **ENaC** sodium channels زي amiloride.'
    ],
    tb: [
      ['TMP–SMX', 'folate antagonists', 'UTI، Pneumocystis'],
      ['Ciprofloxacin', 'fluoroquinolone', 'gram-negative، Pseudomonas'],
      ['Moxifloxacin', 'respiratory quinolone', 'ما بينفع للـ UTI'],
      ['Levofloxacin', 'fluoroquinolone', 'tendon rupture'],
      ['Metronidazole', 'nitroimidazole', 'anaerobes، disulfiram-like'],
      ['Nitrofurantoin', 'urinary antiseptic', 'lower UTI بس']
    ],
    tip: '«FluoroquinoLONES hurt attachments to your BONES»: انتبه للأوتار عند الكبار.'
  },

  tb: {
    sum: 'أدوية السل والجذام: الـ RIPE، كيف بتشتغل، وأعراض كل واحد.',
    s1: [
      'First-line: **RIPE** = rifampin، **isoniazid**، pyrazinamide، و ethambutol.',
      'Latent TB prophylaxis: **isoniazid** لحاله.',
      'مريض HIV على protease inhibitors: **rifabutin** بدل rifampin لأنه **weaker CYP3A4 inducer**.',
      'Leprosy: **dapsone**.'
    ],
    s2: [
      'Rifampin بيثبط **DNA-dependent RNA polymerase**. Isoniazid بيثبط تصنيع **mycolic acids**. Ethambutol بيثبط **arabinosyl transferase**.',
      'Isoniazid بيتكسّر بالـ **acetylation**، والـ **slow acetylators** أكثر عرضة للـ **peripheral neuropathy**.',
      'بنعطي أكثر من دواء (**multidrug therapy**) عشان **prevent the emergence of resistance**.'
    ],
    s3: [
      '**Ethambutol**: optic neuritis و **red-green color blindness**.',
      '**Rifampin**: **harmless red-orange discoloration** للبول والدموع والعرق (طمّن المريض)، وهو **strong CYP450 inducer** فبيقلّل مفعول الـ oral contraceptives و warfarin.',
      '**Isoniazid**: peripheral neuropathy (تنميل بالرجلين) وبنمنعها بـ **pyridoxine (vitamin B6)**، و hepatotoxicity.',
      '**Pyrazinamide**: **hyperuricemia** وممكن gout.'
    ],
    tb: [
      ['Isoniazid', 'mycolic acid inhibitor', 'neuropathy → B6'],
      ['Rifampin', 'RNA polymerase inhibitor', 'سوائل برتقالية، inducer'],
      ['Pyrazinamide', 'first-line', 'hyperuricemia'],
      ['Ethambutol', 'arabinosyl transferase inhibitor', 'red-green blindness'],
      ['Rifabutin', 'rifamycin', 'مع protease inhibitors'],
      ['Dapsone', 'sulfone', 'leprosy']
    ],
    tip: '«Ethambutol = Eyes، و Rifampin = Red-orange».'
  },

  antifungal: {
    sum: 'مضادات الفطريات: polyenes، azoles، terbinafine، و echinocandins.',
    s1: [
      '**Terbinafine**: onychomycosis. **Nystatin**: topical أو oral (ما بينمتص) للـ oral و vaginal candidiasis.',
      '**Voriconazole**: first-line للـ **invasive aspergillosis** (مثلاً عند مريض leukemia مع neutropenia).',
      '**Fluconazole**: Candida infections و cryptococcal meningitis (maintenance).',
      'Cryptococcal meningitis بالـ AIDS (induction): **amphotericin B + flucytosine**.'
    ],
    s2: [
      'Amphotericin B بيرتبط بالـ **ergosterol** وبيعمل **pores** بالـ fungal membrane.',
      'Azoles بتثبط **lanosterol 14α-demethylase** (fungal CYP450). Fluconazole **more selective** للـ fungal enzymes من الـ ketoconazole.',
      'Terbinafine بيثبط **squalene epoxidase**. **Caspofungin** (echinocandin) بيثبط تصنيع **β-(1,3)-D-glucan** بالـ cell wall.'
    ],
    s3: [
      'Amphotericin B: الـ dose-limiting toxicity هي **nephrotoxicity** (و hypokalemia). الـ infusion reactions (fever، chills، rigors) بتخف بـ pretreatment بـ **hydrocortisone** و antipyretics و antihistamines.',
      '**Liposomal amphotericin B**: **less nephrotoxicity** و infusion toxicity. لو الـ creatinine طلع والـ K⁺ نزل → **switch to liposomal** وعوّض الـ electrolytes.',
      'Ketoconazole بيثبط **human steroid synthesis** → gynecomastia و decreased libido.',
      'Azoles بتثبط الـ **human CYP3A4** → ↑ cyclosporine و warfarin.'
    ],
    tb: [
      ['Amphotericin B', 'polyene', 'nephrotoxicity، infusion reactions'],
      ['Fluconazole', 'azole', 'Candida، cryptococcus'],
      ['Voriconazole', 'azole', 'aspergillosis'],
      ['Ketoconazole', 'azole', 'gynecomastia، interactions'],
      ['Terbinafine', 'allylamine', 'onychomycosis'],
      ['Caspofungin', 'echinocandin', 'cell wall'],
      ['Nystatin', 'polyene', 'oral و vaginal candidiasis'],
      ['Flucytosine', 'antimetabolite', 'مع amphotericin']
    ],
    tip: '«Ampho-terrible»: حرارة ورجفة مع الـ infusion، وضرر بالكلى.'
  },

  antiviral: {
    sum: 'مضادات الفيروسات: herpes و CMV و influenza و hepatitis و HIV.',
    s1: [
      'Influenza A و B: **oseltamivir** (oral) و zanamivir (inhaled)، وأحسن خلال أول 48 ساعة من الأعراض.',
      'Herpes: **acyclovir** (IV بجرعة عالية للـ herpes simplex encephalitis). CMV: **ganciclovir** (أو valganciclovir).',
      '**Ribavirin**: RSV (aerosol) و hepatitis C (oral مع أدوية ثانية). **Peginterferon alfa-2a**: chronic hepatitis B و C.',
      'HIV: **zidovudine** أول NRTI، وبيستعمل لمنع mother-to-child transmission، وبينعطى للمولود.'
    ],
    s2: [
      'Acyclovir بيتفسفر بالـ **viral thymidine kinase** وبيوقف الـ viral DNA chain. **No effect on latent virus**، فما بيقضي على الـ herpes.',
      'Oseltamivir بيثبط **neuraminidase** → بيمنع خروج الـ virions الجديدة.',
      'Efavirenz و nevirapine = **NNRTIs**. Raltegravir و dolutegravir بيثبطوا **integrase**.',
      '**Ritonavir** بجرعة صغيرة بيثبط **CYP3A4** فبيعمل **boost** لباقي الـ protease inhibitors.'
    ],
    s3: [
      'Efavirenz: **CNS effects** (dizziness، vivid dreams، insomnia).',
      'قبل الـ abacavir بنفحص **HLA-B*5701** عشان نتجنب severe hypersensitivity reaction.',
      'Acyclovir IV بجرعات عالية → **crystalline nephropathy**، فلازم **adequate IV hydration**.',
      'Interferon-α: **flu-like symptoms** و bone marrow suppression.',
      '**Zidovudine** و **ganciclovir**: **bone marrow suppression** (anemia و neutropenia).'
    ],
    tb: [
      ['Acyclovir', 'viral DNA polymerase', 'hydration مع IV'],
      ['Ganciclovir', 'CMV drug', 'neutropenia'],
      ['Oseltamivir', 'neuraminidase inhibitor', 'influenza'],
      ['Ribavirin', 'nucleoside analog', 'RSV، hepatitis C'],
      ['Zidovudine', 'NRTI', 'anemia، الحمل والمواليد'],
      ['Efavirenz', 'NNRTI', 'vivid dreams'],
      ['Dolutegravir', 'integrase inhibitor', 'HIV'],
      ['Ritonavir', 'protease inhibitor', 'booster']
    ],
    tip: '«Ganciclovir بيضرب الـ granulocytes»: الـ neutropenia هي الـ dose-limiting toxicity.'
  },

  anticancer: {
    sum: 'أدوية السرطان: الآلية، وين بنستعمل كل واحد، والسمية المميزة لكل دواء.',
    s1: [
      'Targeted: **imatinib** للـ CML (BCR-ABL tyrosine kinase)، و **trastuzumab** للـ breast cancer اللي بيعمل overexpression للـ **HER2**. الـ monoclonal antibodies بتنعطى **IV**.',
      'Ovarian cancer: **cisplatin (أو carboplatin) + paclitaxel**. Colon cancer: **5-fluorouracil مع leucovorin**.',
      'ALL: **methotrexate intrathecal** للـ CNS، و asparaginase. CLL: **chlorambucil** مع prednisone. Brain tumors: **carmustine** لأنه بيقطع الـ blood–brain barrier.',
      '**Tamoxifen** للـ ER-positive breast cancer.'
    ],
    s2: [
      '**2-log kill** = قتل **99%** من الخلايا.',
      'Methotrexate بيثبط **dihydrofolate reductase**. 5-FU بيثبط **thymidylate synthase**، و leucovorin **بيقوّي** ارتباطه. Hydroxyurea بيثبط **ribonucleotide reductase**.',
      '**Vincristine** بيمنع tubulin polymerization وهو **M phase-specific**. **Paclitaxel** بيثبّت الـ microtubules وبيمنع depolymerization.',
      'Cisplatin بيعمل **DNA cross-links**. Etoposide بيثبط **topoisomerase II**.',
      '**Asparaginase** بيخلّص الـ asparagine اللي خلايا الـ ALL ما بتقدر تصنّعه. **Tamoxifen** competitive blocker للـ estrogen receptors.',
      'Multidrug resistance: **P-glycoprotein efflux pumps**. مقاومة الـ 5-FU: **decreased conversion (phosphorylation)** لشكله الفعّال.'
    ],
    s3: [
      'Vincristine: **peripheral neuropathy** (تنميل، constipation، foot drop).',
      '**Doxorubicin**: cumulative **cardiomyopathy** و heart failure. **Trastuzumab**: cardiotoxicity (↓ LVEF).',
      '**Bleomycin**: **pulmonary fibrosis**. **Cyclophosphamide**: hemorrhagic cystitis، وبنمنعها بـ **mesna**.',
      'High-dose methotrexate → **leucovorin rescue**. 5-FU و capecitabine: **hand-foot syndrome**. **Cisplatin**: nephrotoxicity، ototoxicity، و severe nausea.',
      'بعد الـ chemotherapy أول اشي بينزل **granulocytes (neutrophils)**. الـ alkylating agents: **secondary leukemia** على المدى البعيد. Checkpoint inhibitors (anti–PD-1): **immune-mediated** effects (colitis، pneumonitis، endocrinopathies).',
      '**Tamoxifen**: **endometrial cancer** و thromboembolism (أي vaginal bleeding لازم ينفحص). **Tumor lysis syndrome**: hydration و allopurinol أو rasburicase.'
    ],
    tb: [
      ['Methotrexate', 'DHFR inhibitor', 'leucovorin rescue'],
      ['5-Fluorouracil', 'thymidylate synthase inhibitor', 'hand-foot syndrome'],
      ['Vincristine', 'microtubule inhibitor', 'neuropathy'],
      ['Paclitaxel', 'microtubule stabilizer', 'ovarian'],
      ['Cisplatin', 'DNA cross-linker', 'كلية وأذن'],
      ['Doxorubicin', 'anthracycline', 'cardiomyopathy'],
      ['Cyclophosphamide', 'alkylating', 'mesna'],
      ['Bleomycin', 'antitumor antibiotic', 'pulmonary fibrosis'],
      ['Imatinib', 'BCR-ABL inhibitor', 'CML'],
      ['Tamoxifen', 'ER blocker', 'endometrial cancer']
    ],
    tip: 'كل دواء وعضوه: vincristine = أعصاب، bleomycin = رئة، doxorubicin = قلب، cisplatin = كلية وأذن، cyclophosphamide = مثانة.'
  },

  pituitary: {
    sum: 'هرمونات الوطاء والغدة النخامية والأدوية اللي بتقلّدها أو بتسكّرها.',
    s1: [
      '**Somatropin**: growth hormone deficiency بالأطفال. **Desmopressin**: **central diabetes insipidus**.',
      '**Cabergoline** و bromocriptine: **hyperprolactinemia (prolactinoma)** مع amenorrhea و galactorrhea.',
      '**Octreotide**: acromegaly، carcinoid أو VIPoma diarrhea (flushing و watery diarrhea)، و bleeding esophageal varices.',
      '**Oxytocin**: induce labor و postpartum hemorrhage. الـ anterior pituitary بيفرز **growth hormone** (و prolactin و ACTH و TSH و LH و FSH).'
    ],
    s2: [
      'Octreotide بيقلّد الـ **somatostatin** وبيثبط إفراز الـ GH. **Pegvisomant** بيسكّر الـ **GH receptors**.',
      'Desmopressin بيشتغل على **V2 receptors** بالـ collecting duct.',
      '**Leuprolide** (GnRH agonist) بشكل **continuous (non-pulsatile)** → **suppression of LH و FSH**، فبنستعمله بالـ IVF لمنع الـ premature LH surge وبالـ prostate cancer.',
      '**Degarelix** = GnRH antagonist بدون initial flare. إفراز الـ prolactin مثبّط بشكل tonic بالـ **dopamine**.'
    ],
    s3: [
      'Somatropin: **arthralgia و edema**، وممكن hyperglycemia.',
      'Desmopressin زيادة أو شرب مي كثير → **hyponatremia (water intoxication)**.',
      'Octreotide: GI upset و **gallstones**.',
      'Leuprolide بأول أسابيع → **tumor flare** بسبب ارتفاع مؤقت بالـ testosterone.',
      'بعد pituitary surgery، بول كثير ومخفّف مع عطش شديد → **central diabetes insipidus**.'
    ],
    tb: [
      ['Somatropin', 'recombinant GH', 'GH deficiency'],
      ['Octreotide', 'somatostatin analog', 'acromegaly، carcinoid، gallstones'],
      ['Pegvisomant', 'GH receptor blocker', 'acromegaly'],
      ['Desmopressin', 'V2 agonist', 'central DI، hyponatremia'],
      ['Leuprolide', 'GnRH agonist', 'flare بالبداية'],
      ['Degarelix', 'GnRH antagonist', 'بدون flare'],
      ['Cabergoline', 'D2 agonist', 'prolactinoma'],
      ['Oxytocin', 'posterior pituitary hormone', 'labor، postpartum hemorrhage']
    ],
    tip: '«GnRH نبضات = تحفيز، و continuous = تثبيط»: عشان هيك الـ leuprolide المستمر بيوقّف الـ LH و FSH.'
  },

  thyroid: {
    sum: 'أدوية الغدة الدرقية: levothyroxine، الـ antithyroid drugs، والـ iodine.',
    s1: [
      'Hypothyroidism (ومنه congenital hypothyroidism عند المواليد): **levothyroxine (T4)**.',
      'Hyperthyroidism: **methimazole**، و **propylthiouracil (PTU)** بالـ first trimester ولما المريضة بتخطط للحمل. **Propranolol** للـ tachycardia و tremor و anxiety.',
      '**Thyroid storm**: propranolol + PTU + iodide (بعد الـ PTU) + hydrocortisone.',
      '**Calcitonin** للـ osteoporosis و Paget\'s disease لأنه **inhibits osteoclast bone resorption**.'
    ],
    s2: [
      'Methimazole بيثبط **thyroid peroxidase** (iodination و coupling). **PTU** كمان بيثبط **peripheral conversion of T4 to T3**.',
      'High-dose iodide (**Lugol\'s solution**) قبل الـ thyroidectomy: **inhibit hormone release** وبيقلّل الـ vascularity.',
      '**Radioactive iodine (¹³¹I)** بيتجمّع بالغدة وبيدمّرها بالـ β radiation.',
      'Levothyroxine امتصاصه بيقل مع bile acid sequestrants (cholestyramine)، calcium، و iron، فبينوخذ **ساعة قبل أو 4–6 ساعات بعد**.'
    ],
    s3: [
      'Methimazole و PTU: **agranulocytosis**. Fever مع severe sore throat → **stop the drug** وافحص CBC.',
      'PTU إله boxed warning لـ **severe hepatotoxicity**.',
      'Levothyroxine زيادة عند الكبار: **atrial fibrillation و bone loss**، و wide pulse pressure (decreased diastolic pressure).',
      'Radioactive iodine ممنوع بالـ **pregnancy**.'
    ],
    tb: [
      ['Levothyroxine', 'T4', 'hypothyroidism'],
      ['Methimazole', 'TPO inhibitor', 'agranulocytosis'],
      ['Propylthiouracil', 'TPO + T4→T3 inhibitor', 'first trimester، hepatotoxicity'],
      ['Propranolol', 'β-blocker', 'أعراض الـ hyperthyroidism'],
      ['Lugol\'s iodide', 'high-dose iodide', 'قبل الـ thyroidectomy'],
      ['Radioactive iodine', 'destroys gland', 'ممنوع بالحمل'],
      ['Calcitonin', 'osteoclast inhibitor', 'osteoporosis، Paget\'s']
    ],
    tip: '«PTU للـ Pregnancy بالـ first Trimester»، وبعدها بنرجع لـ methimazole.'
  },

  diabetes: {
    sum: 'أدوية السكري: metformin والـ oral drugs، أنواع الـ insulin، والـ hypoglycemia.',
    s1: [
      'Type 2: **metformin** first-line لمعظم المرضى. Gestational diabetes ما انضبط بالأكل: **insulin**.',
      'Insulins: rapid-acting **lispro** قبل الأكل مباشرة، NPH intermediate، long-acting **glargine**، و **degludec** الأطول (أكثر من 24 ساعة).',
      'Severe hypoglycemia لمريض فاقد الوعي بالبيت: **glucagon IM** (أو SC أو intranasal). بالمستشفى: **IV dextrose**.',
      'مريض obese مع established cardiovascular disease: **GLP-1 agonist** زي liraglutide.'
    ],
    s2: [
      'الـ main defect بالـ type 2: **insulin resistance** مع relative insulin deficiency.',
      'Metformin: **decreasing hepatic glucose production**.',
      'Sulfonylureas (glipizide) بتسكّر **ATP-sensitive K⁺ channels** بالـ β cells → insulin release. **Meglitinides** (repaglinide) نفس الفكرة بس أسرع وأقصر.',
      '**Pioglitazone** بيشغّل **PPAR-γ** → insulin sensitivity أعلى بالدهون والعضلات.',
      'SGLT2 inhibitors (empagliflozin): **decreasing renal glucose reabsorption**. GLP-1 agonists: **mimicking incretin**. **Sitagliptin** بيثبط **DPP-4**. **Acarbose** بيثبط **α-glucosidase** بالأمعاء.'
    ],
    s3: [
      'Metformin: **lactic acidosis** (نادر وخطير)، وممنوع بالـ **severe renal impairment**؛ eGFR تحت 30 → وقّفه.',
      'Pioglitazone: **fluid retention و edema**، فبنتجنّبه بالـ heart failure.',
      'Sulfonylureas: **hypoglycemia و weight gain**. SGLT2 inhibitors: **genital mycotic infections و UTIs**.',
      'β-blockers عند مرضى الـ insulin بتخفي الـ tachycardia و tremor اللي بتنبّه للـ hypoglycemia.',
      'Alcohol عند مريض صايم **inhibits hepatic gluconeogenesis** → hypoglycemia (confused و sweating).'
    ],
    tb: [
      ['Metformin', 'biguanide', 'lactic acidosis'],
      ['Glipizide', 'sulfonylurea', 'hypoglycemia، weight gain'],
      ['Pioglitazone', 'thiazolidinedione', 'ممنوع بالـ heart failure'],
      ['Empagliflozin', 'SGLT2 inhibitor', 'genital infections'],
      ['Liraglutide', 'GLP-1 agonist', 'CVD، نزول وزن'],
      ['Sitagliptin', 'DPP-4 inhibitor', 'oral incretin'],
      ['Acarbose', 'α-glucosidase inhibitor', 'سكر بعد الأكل'],
      ['Insulin glargine', 'long-acting insulin', 'basal']
    ],
    tip: '«Metformin والكلية: eGFR تحت 30 = stop».'
  },

  adrenal: {
    sum: 'الكورتيكوستيرويدات: مين للتعويض ومين للالتهاب، وكيف نوقفها بأمان.',
    s1: [
      'Addison\'s disease: hydrocortisone مع **fludrocortisone** للـ mineralocorticoid effect.',
      '**Dexamethasone**: أقوى glucocorticoid action مع essentially no mineralocorticoid. بينعطى للأم بالـ preterm labor عشان **accelerate fetal lung maturation**.',
      'Cushing\'s syndrome: **ketoconazole و metyrapone** لأنهم **inhibit adrenal steroid synthesis**.'
    ],
    s2: [
      'Glucocorticoids بتشتغل على **intracellular receptors** اللي بتغيّر الـ gene transcription.',
      'بتقلّل الالتهاب جزئياً بـ **inducing lipocortin (annexin-1)** اللي بيثبط **phospholipase A2**.'
    ],
    s3: [
      'استعمال طويل: **osteoporosis، hyperglycemia، و Cushingoid features**، فبنعطي calcium و vitamin D وغالباً bisphosphonate.',
      'إيقاف مفاجئ بعد استعمال طويل → **acute adrenal insufficiency** (hypotension)، والعلاج **IV hydrocortisone و fluids**.',
      'مريض على prednisone طويل وعنده major surgery → **stress-dose hydrocortisone** perioperatively.'
    ],
    tb: [
      ['Hydrocortisone', 'gluco + mineralocorticoid', 'Addison، adrenal crisis'],
      ['Fludrocortisone', 'mineralocorticoid', 'Addison'],
      ['Prednisone', 'glucocorticoid', 'ما بينوقف فجأة'],
      ['Dexamethasone', 'potent glucocorticoid', 'نضج رئة الجنين'],
      ['Ketoconazole / Metyrapone', 'steroid synthesis inhibitors', 'Cushing\'s']
    ],
    tip: '«الستيرويد ما بيوقف فجأة، وجرعته بتزيد وقت العمليات».'
  }
};
