/* PharmaDuck — العلاجيات الدوائية — بيانات «المستشفى» (الألعاب) window.PD_RXG_* (2026-12-08)
   pharmacotherapy-lab.js بيعرضها. 'عربي|English' = العربي بسطر والإنجليزي صغير تحته. **x** = تمييز. sl = رقم صفحة الـ PDF.
   كل المعلومات من الشرائح، واللي مكتوب جنبه «من المراجع» من Lippincott وDiPiro وJNC.
     PD_RXG_CH      الأقسام: { id, ar, ic }
     PD_RXG_SHIFT   المناوبة: مريض بقصة ← فحص ← وصفة؛ كل خيار إله نتيجة:  { id, ch, who, story, test, q, o: [[دوا، صح؟، شو صار]], sl }
     PD_RXG_RUSH    الطوارئ مزحومة: { id, ch, who, story, test, kind: 'rx'|'ban'|'refer', need: [...], rx, ok, wrong: { دوا: ليش }, sl }
     PD_RXG_RUSH_SHELF  رف الصيدلية (الأدوية اللي بتطلع كخيارات غلط)
     PD_RXG_BAN     ممنوع!: { id, ch, who, drug, bad: 1 ممنوع / 0 مسموح, why, sl }
     PD_RXG_CHAIN   رتّب السلّم والخطوات + كرت دخيل: { id, ch, t, steps, decoy, why, sl }
     PD_RXG_ESSAY   مُركّب المقالي (نفس شكل CHAIN): { id, ch, t, steps, decoy, why, sl }
     PD_RXG_CLINIC  شو التشخيص؟ قرينة قرينة: { id, ch, clues, o, c, dx, why, sl }
     PD_RXG_LAB     اقرأ التحليل: { id, ch, q, labs: [[اسم، قيمة، ↑1 / =0 / ↓-1]], o, c, why, sl }
     PD_RXG_TWIN    توأم: { id, ch, a, b, items: [[نص، 0 = a / 1 = b]], sl }
     PD_RXG_ARROW   ↑ = ↓: { id, ch, t, items: [[اسم، ↑1 / =0 / ↓-1]], why, sl }
     PD_RXG_WHY     ليش؟: { id, ch, q, o, c, why, sl } */
window.PD_RXG_CH = [
  { id: 'rti', ar: 'الصدرية', ic: '🦠' }, { id: 'cns', ar: 'الأعصاب', ic: '🧠' }, { id: 'uti', ar: 'المسالك', ic: '💧' },
  { id: 'asthma', ar: 'الربو', ic: '🫁' }, { id: 'htn', ar: 'الضغط', ic: '🩺' }, { id: 'chd', ar: 'القلب', ic: '❤️' },
  { id: 'pud', ar: 'القرحة', ic: '🔥' }, { id: 'gerd', ar: 'الارتجاع', ic: '↩️' }, { id: 'arf', ar: 'الكلى', ic: '🫘' }
];

/* ---------- المناوبة: كل خيار إله نتيجة على المريض ---------- */
window.PD_RXG_SHIFT = [
  { id: 's1', ch: 'uti', who: 'رنا، 29 سنة، حامل بالأسبوع 38', story: 'من يومين حرقة بالبول وبتفوت عالحمام كل شوي. ما في حرارة ولا ألم بالخاصرة.', test: 'تحليل البول: بكتيريا كتير مع الأعراض', q: 'شو بتكتبلها؟',
    o: [['Cefalexin', 1, 'من أدوية الاختيار بالحمل، ومش عليه ولا تحذير هون. الكورس 7 أيام.'], ['Nitrofurantoin', 0, 'مسموح بالحمل، بس قرب الولادة لأ: خطر تكسّر دم المولود. وهي بالأسبوع 38.'], ['Ciprofloxacin', 0, 'ممنوع بالحمل: ممكن يأثر على المفاصل اللي لسا بتنمو.'], ['Trimethoprim', 0, 'ممنوع بالحمل: بيضاد الفولات، والخطر أكبر بأول 3 شهور.']], sl: '119' },
  { id: 's2', ch: 'rti', who: 'سمير، 34 سنة، عنده ربو', story: 'من يوم حرارة 39 فجأة وألم عضلات وسعال ناشف. بموسم الإنفلونزا.', test: 'فحص سريع: إنفلونزا A، الأعراض من 20 ساعة', q: 'شو بتعطيه؟',
    o: [['Oseltamivir', 1, 'فموي، بيغطّي A وB، وبلّش خلال 48 ساعة. 75 mg مرتين × 5 أيام.'], ['Zanamivir', 0, 'بيعمل تضيّق قصبي وسعال: مش منصوح فيه لمرضى الربو.'], ['Amantadine', 0, 'ما عاد ننصح فيه: مقاومة عالية.'], ['Amoxicillin', 0, 'مضاد بكتيري ما بيفيد بالإنفلونزا.']], sl: '35–37' },
  { id: 's3', ch: 'cns', who: 'طفل عمره أسبوعين', story: 'حرارة، خمول، ما بيرضع، وبكا حاد. الأم لاحظت تشنّج.', test: 'البزل القطني: CSF عكر، سكر واطي، بروتين عالي', q: 'شو العلاج التجريبي؟',
    o: [['Ampicillin + cefotaxime', 1, 'أقل من شهر: GBS وListeria وE. coli. الأمبيسيلين للـ Listeria.'], ['Ceftriaxone + vancomycin', 0, 'هاد من شهر لـ 50 سنة؛ بحديث الولادة لازم ampicillin عشان Listeria.'], ['Vancomycin + cefepime', 0, 'هاد بعد العمليات أو الإصابات النافذة.'], ['Penicillin G alone', 0, 'ما بيغطّي E. coli.']], sl: '56, 71' },
  { id: 's4', ch: 'cns', who: 'حج أبو سليم، 72 سنة', story: 'صداع شديد، رقبة متيبّسة، حرارة، وصار مشوّش.', test: 'Kernig إيجابي · CSF: WBC 2400، سكر واطي', q: 'شو التجريبي؟',
    o: [['Ceftriaxone + vancomycin + ampicillin', 1, 'فوق 50: الجيل التالت + vancomycin + ampicillin لأن Listeria ممكنة.'], ['Ceftriaxone + vancomycin', 0, 'ناقصه ampicillin: فوق 50 الـ Listeria من الجراثيم.'], ['Ampicillin + gentamicin', 0, 'هاد لحديث الولادة.'], ['Metronidazole + ceftriaxone', 0, 'هاد لخراج الدماغ من الأذن أو الجيوب.']], sl: '56, 71' },
  { id: 's5', ch: 'rti', who: 'منى، 26 سنة، صحتها منيحة', story: 'سعال وحرارة وألم جنبي، وصورة الصدر فيها ارتشاح بفص. ما أخدت مضاد آخر 3 شهور.', test: 'CURB-65 = 0', q: 'شو بتعالجها بالبيت؟',
    o: [['Azithromycin', 1, 'صحّتها منيحة: ماكروليد أو doxycycline أو amoxicillin بالبيت.'], ['Ceftriaxone + azithromycin IV', 0, 'هاد للي بالمستشفى؛ هي CURB-65 = 0.'], ['Vancomycin', 0, 'للـ MRSA بس.'], ['Piperacillin-tazobactam', 0, 'هاد لذات الرئة المكتسبة بالمستشفى.']], sl: '16, 20' },
  { id: 's6', ch: 'rti', who: 'أبو خليل، 68 سنة، سكري وCOPD', story: 'ذات رئة، وأخد amoxicillin قبل شهرين.', test: 'CURB-65 = 1 (العمر)، رح يتعالج بالبيت', q: 'شو الأنسب؟',
    o: [['Levofloxacin 750 mg', 1, 'مع أمراض مزمنة أو مضاد قريب: كينولون تنفسي لحاله، أو β-lactam + ماكروليد.'], ['Amoxicillin 500 mg', 0, 'أخده قريب وعنده أمراض: لازم صنف تاني أقوى.'], ['Doxycycline alone', 0, 'لحاله للأصحاء بس.'], ['Ciprofloxacin', 0, 'مش كينولون تنفسي.']], sl: '17, 20' },
  { id: 's7', ch: 'asthma', who: 'لين، 16 سنة، ربو', story: 'على ICS بجرعة متوسطة، ولسا بتستعمل بخاخ الإسعاف 5 أيام بالأسبوع وبتصحى بالليل.', test: 'تقنية البخاخ والالتزام: ممتازين', q: 'شو الخطوة الجاي؟',
    o: [['Medium-dose ICS + LABA', 1, 'الدرجة 4 المفضّلة؛ والـ LABA دايماً مع ICS.'], ['LABA alone (stop ICS)', 0, 'الـ LABA لحاله بيزيد النوبات الشديدة والوفيات.'], ['Oral prednisone daily', 0, 'الكورتيزون الفموي للدرجة 6.'], ['Stop all therapy', 0, 'مش مضبوطة: بدها تطلع درجة.']], sl: '173, 182' },
  { id: 's8', ch: 'asthma', who: 'جود، 15 سنة، ربو تحسّسي', story: 'على fluticasone عالي + salmeterol ولسا بتدخل المستشفى. FEV1 30%.', test: 'IgE الكلي 615 IU/mL', q: 'شو بتضيف؟',
    o: [['Omalizumab SC', 1, 'فوق 12، ربو تحسّسي شديد وIgE عالي ودخول متكرّر.'], ['Inhaled albuterol regularly', 0, 'مسعف، مش متحكّم.'], ['Inhaled beclomethasone', 0, 'هو أصلاً على ICS عالي.'], ['Oral zileuton', 0, 'بديل بدرجات أقل، مش الأنسب هون.']], sl: '199–201' },
  { id: 's9', ch: 'asthma', who: 'هدى، 30 سنة، حامل بالشهر الخامس', story: 'ربو مستمر، وخايفة توخد أدوية بالحمل.', test: 'أعراض نهار وليل', q: 'شو بتقلّلها؟',
    o: [['Budesonide inhaled + albuterol PRN', 1, 'ما بنوقف العلاج أبداً؛ ICS والمفضّل budesonide، والمسعف albuterol.'], ['Stop all asthma medicines', 0, 'الربو نفسه بيزيد الولادة المبكرة ووفاة الجنين.'], ['Oral prednisone daily', 0, 'الجهازي للشديد بس.'], ['Theophylline only', 0, 'مش أول خيار.']], sl: '211' },
  { id: 's10', ch: 'htn', who: 'سامي، 63 سنة، ضغط', story: 'جديد عليه تضخّم بروستات وصعوبة تبوّل، والضغط 158/96.', test: 'كلى طبيعية', q: 'شو بتضيف؟',
    o: [['Doxazosin', 1, 'حاجب α1 بيعالج الاتنين. نبّهه: أول جرعة بالليل لأنها ممكن تعمل دوخة عالوقوف.'], ['Verapamil', 0, 'ما بيفيد البروستات، وبيعمل إمساك.'], ['Minoxidil', 0, 'للمستعصي بس.'], ['Hydralazine', 0, 'بيعمل تسرّع وما بيفيد البروستات.']], sl: 'من المراجع' },
  { id: 's11', ch: 'htn', who: 'ريم، 32 سنة، حامل بالأسبوع 26', story: 'ضغطها 150/100 لأول مرة.', test: 'ما في بروتين بالبول', q: 'شو بتعطيها؟',
    o: [['Methyldopa', 1, 'آمن بالحمل، ومعه labetalol وnifedipine.'], ['Enalapril', 0, 'الـ ACEI ممنوع بالحمل.'], ['Losartan', 0, 'الـ ARB ممنوع بالحمل.'], ['Spironolactone', 0, 'مش من خيارات الحمل.']], sl: 'من المراجع' },
  { id: 's12', ch: 'htn', who: 'مازن، 47 سنة، COPD وكلية وحيدة', story: 'ضغط 170/115 وتضيّق بشريان الكلية الوحيدة.', test: 'الكلية التانية انشالت بعد حادث', q: 'شو العلاج؟',
    o: [['Hydrochlorothiazide + nifedipine', 1, 'لا ACEI مع كلية وحيدة متضيّقة، ولا propranolol مع COPD.'], ['Hydrochlorothiazide + captopril', 0, 'الـ ACEI ممكن يعمل فشل كلوي هون.'], ['Propranolol + nifedipine', 0, 'الـ propranolol بيعمل تضيّق قصبي.'], ['Furosemide + captopril', 0, 'فيها ACEI.']], sl: 'من المراجع' },
  { id: 's13', ch: 'chd', who: 'أبو فادي، 58 سنة', story: 'ألم صدر ضاغط من ساعة ما راح بالنتروغليسرين.', test: 'ECG: ارتفاع ST', q: 'أول دوا؟',
    o: [['Aspirin 160–325 mg chewed', 1, 'بيثبّت اللويحة وبيوقف الخثرة، وبيقلّل الوفيات.'], ['Warfarin', 0, 'مش أول خطوة بالاحتشاء الحاد.'], ['Nifedipine IR', 0, 'بيعمل تسرّع انعكاسي ومش من العلاج المبكر.'], ['Digoxin', 0, 'ما إله دور هون.']], sl: '414' },
  { id: 's14', ch: 'chd', who: 'سعاد، 55 سنة، ذبحة', story: 'ألم صدر بالليل والصبح بكير، والصورة بتشير لتشنّج.', test: 'Prinzmetal', q: 'شو تتجنّب؟',
    o: [['Propranolol', 1, 'حاصرات بيتا ممنوعة بذبحة Prinzmetal: التشنّج هو المشكلة.'], ['Diltiazem', 0, 'الـ CCB إلها دور خاص هون، مش ممنوعة.'], ['Nitroglycerin', 0, 'النترات مفيدة للتشنّج.'], ['Amlodipine', 0, 'مفيد هون.']], sl: '380, 383' },
  { id: 's15', ch: 'chd', who: 'كمال، 60 سنة، ذبحة مستقرة', story: 'على لصقة نتروغليسرين 24 ساعة، والنوبات رجعت.', test: 'تحمّل للنترات', q: 'شو بتعمل؟',
    o: [['Remove the patch for 8–10 h nightly', 1, 'فترة بدون نترات 8–10 ساعات، بالليل ومش الصبح بكير.'], ['Add a second patch', 0, 'بيزيد التحمّل.'], ['Add sildenafil', 0, 'مع النترات هبوط ضغط شديد.'], ['Switch to continuous IV', 0, 'نفس مشكلة التحمّل.']], sl: '372, 374' },
  { id: 's16', ch: 'pud', who: 'أبو خالد، 45 سنة', story: 'ألم حارق بأعلى البطن بيخفّ لما ياكل وبيصحّيه بالليل.', test: 'تنظير: قرحة اثني عشر · فحص النفس إيجابي', q: 'شو العلاج؟',
    o: [['PPI + clarithromycin + amoxicillin × 14 d', 1, 'التلاثي 14 يوم وبعده PPI 4–6 أسابيع.'], ['PPI alone for 8 weeks', 0, 'بيشفي القرحة بس الجرثومة بترجّعها (70–80% خلال سنتين).'], ['Antacids only', 0, 'بتريّح بس.'], ['Triple therapy for 3 days', 0, 'الكورس القصير مش فعّال.']], sl: '258, 267' },
  { id: 's17', ch: 'pud', who: 'نفس المريض بعد 3 شهور', story: 'خلّص التلاثي والجرثومة لسا موجودة.', test: 'فحص النفس إيجابي', q: 'شو الجاي؟',
    o: [['Quadruple: PPI + bismuth + metronidazole + tetracycline', 1, 'الرباعي لما التلاثي يفشل.'], ['Repeat triple for 3 days', 0, 'قصير وما رح ينفع.'], ['Surgery', 0, 'الجراحة للانثقاب والنزف.'], ['Stop treatment', 0, 'الجرثومة لازم تنشال.']], sl: '269' },
  { id: 's18', ch: 'pud', who: 'حنان، 67 سنة، روماتيزم', story: 'لازم تكمّل NSAIDs وعندها قصة قرحة.', test: 'H. pylori سلبي', q: 'شو بيحمي معدتها؟',
    o: [['Add a PPI', 1, 'الـ PPI بيحمي؛ والـ misoprostol كمان بس 4 مرات باليوم وما حدا بيلتزم.'], ['Add antacid at night', 0, 'ما بتحمي كفاية.'], ['Double the NSAID', 0, 'بيزيد الضرر.'], ['Triple therapy', 0, 'الجرثومة سلبية.']], sl: '272 · من المراجع' },
  { id: 's19', ch: 'gerd', who: 'نادر، 35 سنة', story: 'حرقة وقلس بعد الأكل، بدون أعراض إنذار. جرّب ranitidine 4 أسابيع وما نفع.', test: 'ما في صعوبة بلع ولا نزول وزن', q: 'شو الجاي؟',
    o: [['PPI once daily before a meal', 1, 'ما استجاب للـ H2RA: PPI، وتجربة 8 أسابيع.'], ['Upper endoscopy now', 0, 'التنظير للإنذار أو فشل الـ PPI.'], ['Antireflux surgery', 0, 'بعد فشل الدوا.'], ['Add nifedipine', 0, 'بيرخّي العاصرة وبيزيد الارتجاع.']], sl: '303, 311' },
  { id: 's20', ch: 'gerd', who: 'أم علي، 62 سنة', story: 'حرقة من سنين، وهلأ صار البلع يوجعها ونزل وزنها.', test: 'فقر دم بنقص حديد', q: 'شو بتعمل؟',
    o: [['Upper endoscopy', 1, 'أعراض إنذار: ممكن باريت أو تضيّق أو سرطان.'], ['Double the antacid', 0, 'أعراض إنذار ما بتنعالج بمضاد حموضة.'], ['Barium swallow alone', 0, 'ما ننصح فيه لحاله.'], ['Lifestyle only', 0, 'لازم تنظير أول.']], sl: '292, 313' },
  { id: 's21', ch: 'arf', who: 'جمال، 70 سنة، سكري وكلى ضعيفة', story: 'عنده CT بصبغة بكرة.', test: 'Scr 2.1 mg/dL', q: 'كيف بتحمي كليته؟',
    o: [['IV saline + oral acetylcysteine', 1, 'ترطيب و NAC 600 mg كل 12 ساعة × 4، أول جرعتين قبل الصبغة.'], ['Ibuprofen for pain', 0, 'الـ NSAIDs سبب للفشل الحاد.'], ['Fluid restriction', 0, 'الجفاف بيزيد الخطر.'], ['Furosemide before contrast', 0, 'مش من الوقاية.']], sl: '340, 347' },
  { id: 's22', ch: 'arf', who: 'هاني، 50 سنة، بالعناية', story: 'فشل كلوي حاد، بوتاسيوم 7.1، وتنفّس سريع وعميق، ووذمة رئة.', test: 'pH 7.12، بيكربونات واطي', q: 'شو لازم؟',
    o: [['Dialysis', 1, 'البوتاسيوم العالي والحموضة ووذمة الرئة: غسيل.'], ['Low-dose dopamine', 0, 'مش مفيد كتير.'], ['Corticosteroids', 0, 'ما إلهم دور.'], ['Potassium supplement', 0, 'بيقتله.']], sl: '342' },
  { id: 's23', ch: 'uti', who: 'سلمى، 24 سنة، مش حامل', story: 'حرقة وتكرار تبوّل من يومين. أول مرة.', test: 'تحليل بول: بكتيريا وكريات بيضا', q: 'قديش بتعالجها؟',
    o: [['3 days', 1, 'المرأة البسيطة: كورس قصير 3 أيام (أو جرعة وحدة).'], ['10–14 days', 0, 'هاد للكلية.'], ['6 weeks', 0, 'للرجوع المتكرّر.'], ['No treatment', 0, 'عندها أعراض.']], sl: '114, 120' },
  { id: 's24', ch: 'uti', who: 'وائل، 40 سنة', story: 'حرارة 39.5، رجفة، ألم بالخاصرة اليمين، واستفراغ.', test: 'ألم الزاوية الضلعية الفقرية', q: 'شو بتعمل؟',
    o: [['Admit; IV cefuroxime or gentamicin or ciprofloxacin', 1, 'التهاب كلية شديد: وريدي، وبعد التحسّن فموي، 10–14 يوم.'], ['Nitrofurantoin 3 days', 0, 'للمثانة؛ وما بيوصل للكلية منيح.'], ['Phenazopyridine', 0, 'مسكّن بس.'], ['Cranberry juice', 0, 'للوقاية.']], sl: '121' }
];

/* ---------- الطوارئ مزحومة ---------- */
window.PD_RXG_RUSH_SHELF = ['Cefalexin', 'Nitrofurantoin', 'Ciprofloxacin', 'Trimethoprim', 'Omeprazole', 'Clarithromycin', 'Amoxicillin', 'Metronidazole', 'Aspirin', 'Clopidogrel', 'Oseltamivir', 'Salbutamol', 'Budesonide', 'Prednisone', 'Ceftriaxone', 'Vancomycin', 'Ampicillin', 'Rifampin', 'Nitroglycerin', 'Metoprolol', 'Doxazosin', 'Methyldopa', 'Hydrochlorothiazide', 'Nifedipine', 'Acetylcysteine', 'Furosemide', 'Linezolid', 'Montelukast', 'Misoprostol', 'Domperidone'];
window.PD_RXG_RUSH = [
  { id: 'r1', ch: 'uti', who: 'رنا · حامل 38 أسبوع', story: 'حرقة بالبول وتكرار من يومين.', test: 'بكتيريا بالبول مع أعراض', kind: 'rx', need: ['Cefalexin'], ok: 'Cefalexin من أدوية الاختيار بالحمل.', wrong: { Nitrofurantoin: 'قرب الولادة: خطر تكسّر دم المولود.', Ciprofloxacin: 'ممنوع بالحمل: المفاصل.', Trimethoprim: 'ممنوع بالحمل: مضاد فولات.' }, sl: '119' },
  { id: 'r2', ch: 'rti', who: 'سمير · ربو', story: 'إنفلونزا من يوم، والطبيب كاتبله بخاخ.', test: 'الأعراض من أقل من 48 ساعة', kind: 'ban', rx: 'Zanamivir inhaler', ok: 'الـ zanamivir بيعمل تضيّق قصبي: مش لمرضى الربو والـ COPD.', sl: '37' },
  { id: 'r3', ch: 'pud', who: 'أبو خالد · قرحة', story: 'قرحة اثني عشر والجرثومة إيجابية.', test: 'فحص النفس إيجابي', kind: 'rx', need: ['Omeprazole', 'Clarithromycin', 'Amoxicillin'], ok: 'التلاثي 14 يوم، وبعده PPI 4–6 أسابيع.', sl: '267' },
  { id: 'r4', ch: 'arf', who: 'حج محمود · كلى', story: 'بوله قليل كتير، وبيتنفس بسرعة وعميق.', test: 'فشل حاد مع حموضة شديدة وبوتاسيوم عالي', kind: 'refer', ok: 'غسيل كلى: مش دوا من الرف.', sl: '342' },
  { id: 'r5', ch: 'chd', who: 'فادي · بعد جلطة', story: 'طالع من المستشفى وبدّه يحمي حاله من جلطة تانية.', test: 'الهدف: TXA2 أقل', kind: 'rx', need: ['Aspirin'], ok: 'الأسبرين بيثبّط COX-1 فبيقلّ الـ TXA2.', sl: '393' },
  { id: 'r6', ch: 'gerd', who: 'ليلى · ارتجاع', story: 'حرقة بعد الأكل، وحاصرات H2 ما نفعت.', test: 'ما في أعراض إنذار', kind: 'rx', need: ['Omeprazole'], ok: 'ما نفع الـ H2RA: PPI.', sl: '303' },
  { id: 'r7', ch: 'chd', who: 'نزار · حساسية أسبرين', story: 'مرض شرايين مستقر وما بيتحمّل الأسبرين.', test: 'شرى بعد الأسبرين', kind: 'rx', need: ['Clopidogrel'], ok: 'الـ clopidogrel بديل الأسبرين، بيمنع تنشيط الصفائح بالـ ADP.', wrong: { Aspirin: 'عنده حساسية عليه.' }, sl: '394' },
  { id: 'r8', ch: 'asthma', who: 'ميرا · نوبة ربو', story: 'صفير وضيق نفس من نص ساعة.', test: 'PEF 65%', kind: 'rx', need: ['Salbutamol'], ok: 'الإسعاف SABA أول إشي، وإذا الاستجابة ناقصة كورتيزون فموي.', sl: '174' },
  { id: 'r9', ch: 'asthma', who: 'رامي · ربو مزمن', story: 'الطبيب كاتبله salmeterol لحاله للسيطرة.', test: 'ما في ICS بالوصفة', kind: 'ban', rx: 'Salmeterol alone', ok: 'الـ LABA لحاله بيزيد النوبات الشديدة والوفيات؛ لازم مع ICS.', sl: '182' },
  { id: 'r10', ch: 'uti', who: 'سهى · حامل 10 أسابيع', story: 'التهاب مثانة، والوصفة trimethoprim.', test: 'أول 3 شهور', kind: 'ban', rx: 'Trimethoprim', ok: 'ممنوع بالحمل وخصوصاً أول 3 شهور: عيوب الأنبوب العصبي.', sl: '119' },
  { id: 'r11', ch: 'cns', who: 'خالد · مخالط', story: 'أخوه عنده التهاب سحايا بالمكوّرات السحائية، وساكنين بنفس البيت.', test: 'كبير، مش حامل', kind: 'rx', need: ['Rifampin'], ok: 'وقاية: rifampin 600 كل 12 ساعة × 4 (أو cipro 500 مرة، أو ceftriaxone IM).', sl: '79' },
  { id: 'r12', ch: 'cns', who: 'شاب 25 سنة · سحايا', story: 'صداع، رقبة متيبّسة، حرارة، طفح.', test: 'CSF بكتيري', kind: 'rx', need: ['Ceftriaxone', 'Vancomycin'], ok: '2–50 سنة: جيل تالت + vancomycin.', sl: '71' },
  { id: 'r13', ch: 'cns', who: 'جدّو · 75 سنة · سحايا', story: 'تشوّش وحرارة ورقبة متيبّسة.', test: 'CSF بكتيري', kind: 'rx', need: ['Ceftriaxone', 'Vancomycin', 'Ampicillin'], ok: 'فوق 50: بنضيف ampicillin عشان Listeria.', sl: '71' },
  { id: 'r14', ch: 'chd', who: 'عادل · ذبحة', story: 'ألم صدر مع المجهود هلأ.', test: 'نوبة ذبحة مستقرة', kind: 'rx', need: ['Nitroglycerin'], ok: 'نتروغليسرين تحت اللسان للنوبة الحادة.', sl: '375' },
  { id: 'r15', ch: 'chd', who: 'زياد · ذبحة + نترات', story: 'بياخد isosorbide، وجاي يشتري sildenafil.', test: 'نترات يومية', kind: 'ban', rx: 'Sildenafil', ok: 'مع النترات: هبوط ضغط شديد.', sl: '373' },
  { id: 'r16', ch: 'htn', who: 'سامي · ضغط + بروستات', story: 'صعوبة تبوّل وضغط عالي.', test: 'كلى طبيعية', kind: 'rx', need: ['Doxazosin'], ok: 'حاجب α1 للاتنين، وأول جرعة بالليل.', sl: 'من المراجع' },
  { id: 'r17', ch: 'htn', who: 'ريم · حامل', story: 'ضغط 150/100 بالأسبوع 26.', test: 'ما في بروتين', kind: 'rx', need: ['Methyldopa'], ok: 'methyldopa آمن بالحمل.', sl: 'من المراجع' },
  { id: 'r18', ch: 'htn', who: 'منال · حامل', story: 'الوصفة enalapril للضغط.', test: 'الأسبوع 20', kind: 'ban', rx: 'Enalapril', ok: 'الـ ACEI ممنوع بالحمل.', sl: 'من المراجع' },
  { id: 'r19', ch: 'arf', who: 'جمال · قبل CT بصبغة', story: 'سكري وكرياتينين عالي.', test: 'Scr 2.1', kind: 'rx', need: ['Acetylcysteine'], ok: 'NAC مع الترطيب قبل الصبغة.', sl: '347' },
  { id: 'r20', ch: 'arf', who: 'كريم · فشل حاد', story: 'الوصفة ibuprofen للألم.', test: 'فشل كلوي حاد', kind: 'ban', rx: 'Ibuprofen', ok: 'الـ NSAIDs من أشيع أسباب الفشل الحاد الدوائي.', sl: '326' },
  { id: 'r21', ch: 'rti', who: 'منى · ذات رئة', story: 'صحتها منيحة، ذات رئة بسيطة.', test: 'CURB-65 = 0', kind: 'rx', need: ['Amoxicillin'], ok: 'صحّتها منيحة: amoxicillin 1 g tid أو doxycycline أو ماكروليد.', sl: '16' },
  { id: 'r22', ch: 'rti', who: 'وليد · بالعناية · ذات رئة', story: 'ذات رئة بعد 8 أيام بالمستشفى، والزراعة MRSA.', test: 'MRSA', kind: 'rx', need: ['Linezolid'], ok: 'مع MRSA: vancomycin أو linezolid.', sl: '24' },
  { id: 'r23', ch: 'rti', who: 'صبا · حامل · إنفلونزا', story: 'حرارة وألم عضلات من يوم.', test: 'إنفلونزا مؤكدة', kind: 'rx', need: ['Oseltamivir'], ok: 'الـ oseltamivir مفضّل للحامل لأن مفعوله جهازي.', sl: '36' },
  { id: 'r24', ch: 'pud', who: 'حنان · NSAIDs', story: 'لازم تكمّل NSAIDs وعندها قصة قرحة.', test: 'H. pylori سلبي', kind: 'rx', need: ['Omeprazole'], ok: 'PPI للحماية.', sl: 'من المراجع' },
  { id: 'r25', ch: 'pud', who: 'دعاء · حامل · قرحة', story: 'الوصفة misoprostol.', test: 'حامل', kind: 'ban', rx: 'Misoprostol', ok: 'بيعمل انقباضات رحم: ممنوع بالحمل.', sl: 'من المراجع' },
  { id: 'r26', ch: 'gerd', who: 'أم علي · ارتجاع', story: 'صعوبة بلع ونزول وزن وفقر دم.', test: 'أعراض إنذار', kind: 'refer', ok: 'إنذار: تنظير، مش دوا من الرف.', sl: '292' },
  { id: 'r27', ch: 'gerd', who: 'سليم · ارتجاع + ذبحة', story: 'الطبيب بدّه يضيفله nifedipine.', test: 'حرقة يومية', kind: 'ban', rx: 'Nifedipine', ok: 'حاصرات الكالسيوم بترخّي العاصرة وبتزيد الارتجاع؛ نختار غيرها إذا ممكن.', sl: '282' },
  { id: 'r28', ch: 'asthma', who: 'هدى · حامل · ربو', story: 'بدها متحكّم يومي.', test: 'ربو مستمر', kind: 'rx', need: ['Budesonide'], ok: 'الـ budesonide الـ ICS المفضّل بالحمل.', sl: '211' },
  { id: 'r29', ch: 'asthma', who: 'شادي · ربو الأسبرين', story: 'نوبة بعد أسبرين للصداع.', test: 'حساسية أسبرين', kind: 'rx', need: ['Montelukast'], ok: 'مضادات اللوكوترين لربو الأسبرين.', sl: '195' },
  { id: 'r30', ch: 'uti', who: 'وائل · التهاب كلية شديد', story: 'حرارة ورجفة وألم خاصرة واستفراغ.', test: 'التهاب كلية حاد شديد', kind: 'refer', ok: 'بدّه دخول مستشفى ومضاد وريدي.', sl: '121' },
  { id: 'r31', ch: 'chd', who: 'سعاد · Prinzmetal', story: 'الوصفة metoprolol للتشنّج.', test: 'ذبحة متغيّرة', kind: 'ban', rx: 'Metoprolol', ok: 'حاصرات بيتا ممنوعة بذبحة Prinzmetal.', sl: '380' },
  { id: 'r32', ch: 'arf', who: 'لؤي · فشل حاد قليل البول', story: 'بدّه يزيد بوله.', test: 'مش جفاف', kind: 'rx', need: ['Furosemide'], ok: 'مدرّ عروة: تحميل 40–80 IV ثم تسريب 10–20 mg/h.', sl: '345' }
];

/* ---------- ممنوع! مسموح ولا ممنوع لهالمريض؟ ---------- */
window.PD_RXG_BAN = [
  { id: 'b1', ch: 'rti', who: 'مريض ربو عنده إنفلونزا', drug: 'Zanamivir', bad: 1, why: 'تضيّق قصبي وسعال: مش لمرضى الربو والـ COPD.', sl: '37' },
  { id: 'b2', ch: 'rti', who: 'حامل عندها إنفلونزا', drug: 'Oseltamivir', bad: 0, why: 'مفضّل للحامل لأن مفعوله جهازي.', sl: '36' },
  { id: 'b3', ch: 'rti', who: 'طفل عمره 3 سنين عنده إنفلونزا', drug: 'Zanamivir', bad: 1, why: 'الـ zanamivir فوق 7 سنين بس؛ الـ oseltamivir من 14 يوم.', sl: '36' },
  { id: 'b4', ch: 'rti', who: 'شاب 17 سنة على أسبرين طويل جاته إنفلونزا', drug: 'Aspirin (continue without antiviral)', bad: 1, why: 'تحت 19 على أسبرين: خطر Reye، ولازم علاج مضاد فيروسي.', sl: '28, 34' },
  { id: 'b5', ch: 'rti', who: 'عاملة صحية بدها لقاح إنفلونزا', drug: 'Live attenuated (LAIV)', bad: 1, why: 'للعاملين الصحيين ومخالطي ناقصي المناعة المعطّل (IIV) مفضّل.', sl: '40' },
  { id: 'b6', ch: 'rti', who: 'ذات رئة CAP عادية بدون صدمة', drug: 'Routine corticosteroids', bad: 1, why: 'الإرشادات ضد الكورتيزون الروتيني.', sl: '21' },
  { id: 'b7', ch: 'cns', who: 'حديث ولادة عنده سحايا', drug: 'Ampicillin', bad: 0, why: 'ضروري عشان Listeria.', sl: '71' },
  { id: 'b8', ch: 'cns', who: 'حامل مخالطة لمريض سحايا بالمكوّرات', drug: 'Ciprofloxacin', bad: 1, why: 'الـ cipro للوقاية للكبار بس، ومش للحامل؛ البديل ceftriaxone IM.', sl: '79 · من المراجع' },
  { id: 'b9', ch: 'cns', who: 'كبير بالسحايا الرئوية قبل المضاد', drug: 'Dexamethasone', bad: 0, why: 'بيقلّل الوفيات؛ قبل المضاد بـ 10–20 دقيقة أو معه.', sl: '77' },
  { id: 'b10', ch: 'uti', who: 'حامل بالأسبوع 39 عندها التهاب مثانة', drug: 'Nitrofurantoin', bad: 1, why: 'قرب الولادة: تكسّر دم المولود.', sl: '119' },
  { id: 'b11', ch: 'uti', who: 'حامل بالأسبوع 8 عندها التهاب مثانة', drug: 'Trimethoprim', bad: 1, why: 'مضاد فولات: عيوب الأنبوب العصبي.', sl: '119' },
  { id: 'b12', ch: 'uti', who: 'حامل عندها التهاب مثانة', drug: 'Ciprofloxacin', bad: 1, why: 'بيأثر على المفاصل اللي بتنمو.', sl: '119' },
  { id: 'b13', ch: 'uti', who: 'حامل عندها التهاب مثانة', drug: 'Cefalexin', bad: 0, why: 'من أدوية الاختيار بالحمل.', sl: '119' },
  { id: 'b14', ch: 'uti', who: 'طفل عمره 6 سنين عنده UTI بسيط', drug: 'Ciprofloxacin', bad: 1, why: 'الكينولونات نسبياً ممنوعة بالأطفال: الغضروف.', sl: '115' },
  { id: 'b15', ch: 'uti', who: 'مريض عنده نقص G6PD وUTI', drug: 'Nitrofurantoin', bad: 1, why: 'ممنوع مع نقص G6PD.', sl: '117' },
  { id: 'b16', ch: 'uti', who: 'مريض على warfarin بدّه يمنع UTI', drug: 'Cranberry juice', bad: 1, why: 'تداخل مع الوارفارين ونزيف.', sl: '127' },
  { id: 'b17', ch: 'uti', who: 'UTI بسبب Proteus', drug: 'Nitrofurantoin', bad: 1, why: 'ما بيشتغل على Proteus.', sl: '117' },
  { id: 'b18', ch: 'asthma', who: 'مريض ربو مستمر', drug: 'LABA alone', bad: 1, why: 'لازم مع ICS؛ لحاله بيزيد الوفيات.', sl: '182' },
  { id: 'b19', ch: 'asthma', who: 'حامل عندها ربو', drug: 'Albuterol', bad: 0, why: 'الـ SABA المفضّل بالحمل.', sl: '211' },
  { id: 'b20', ch: 'asthma', who: 'مريض ربو عنده ضغط', drug: 'Propranolol', bad: 1, why: 'حاصر بيتا غير انتقائي: تضيّق قصبي.', sl: '379 · من المراجع' },
  { id: 'b21', ch: 'asthma', who: 'مريض ربو عنده ألم مفاصل', drug: 'Ibuprofen (NSAID)', bad: 1, why: 'الـ NSAIDs من الأدوية اللي بتطلّع الربو عند بعض المرضى.', sl: '205' },
  { id: 'b22', ch: 'asthma', who: 'طفل 8 سنين بدّه omalizumab', drug: 'Omalizumab', bad: 1, why: 'مرخّص من 12 سنة وفوق (حسب الشريحة).', sl: '199' },
  { id: 'b23', ch: 'htn', who: 'حامل عندها ضغط', drug: 'Lisinopril', bad: 1, why: 'الـ ACEI ممنوع بالحمل.', sl: 'من المراجع' },
  { id: 'b24', ch: 'htn', who: 'تضيّق شرياني الكليتين', drug: 'Enalapril', bad: 1, why: 'ممكن فشل كلوي حاد.', sl: 'من المراجع' },
  { id: 'b25', ch: 'htn', who: 'مريض ضغط عنده سعال من captopril', drug: 'Losartan', bad: 0, why: 'الـ ARB ما بيعمل سعال لأنه ما بيأثّر عالبراديكينين.', sl: 'من المراجع' },
  { id: 'b26', ch: 'htn', who: 'مريض ضغط ونقرس', drug: 'Hydrochlorothiazide', bad: 1, why: 'الثيازايد بيرفع حمض البول.', sl: 'من المراجع' },
  { id: 'b27', ch: 'chd', who: 'مريض على نترات', drug: 'Sildenafil', bad: 1, why: 'هبوط ضغط شديد.', sl: '373' },
  { id: 'b28', ch: 'chd', who: 'ذبحة Prinzmetal', drug: 'Propranolol', bad: 1, why: 'حاصرات بيتا ممنوعة مع التشنّج.', sl: '380' },
  { id: 'b29', ch: 'chd', who: 'مريض على حاصر بيتا وعنده بطء', drug: 'Verapamil', bad: 1, why: 'بطء وإحصار قلبي مع حاصرات بيتا.', sl: '385, 387' },
  { id: 'b30', ch: 'chd', who: 'قصور قلب وذبحة', drug: 'Verapamil', bad: 1, why: 'الـ non-DHP ممنوعة بقصور القلب.', sl: '387' },
  { id: 'b31', ch: 'chd', who: 'قصور قلب متقدّم وذبحة', drug: 'Amlodipine', bad: 0, why: 'بيتحمّلوه بدون ما تزيد الوفيات.', sl: '383' },
  { id: 'b32', ch: 'chd', who: 'NSTEMI', drug: 'Thrombolytic (alteplase)', bad: 1, why: 'الحالّات ما بتنستعمل بالـ NSTEMI.', sl: '418' },
  { id: 'b33', ch: 'chd', who: 'STEMI ونزيف دماغي قبل 3 سنين', drug: 'Streptokinase', bad: 1, why: 'نزيف دماغي سابق بأي وقت ممنوع.', sl: '418' },
  { id: 'b34', ch: 'chd', who: 'ذبحة مستقرة وألم مفاصل', drug: 'Celecoxib (COX-2)', bad: 1, why: 'بيزيد خطر الاحتشاء: بيقلّل البروستاسيكلين.', sl: '395' },
  { id: 'b35', ch: 'pud', who: 'حامل عندها قرحة', drug: 'Misoprostol', bad: 1, why: 'انقباضات رحم وإجهاض.', sl: 'من المراجع' },
  { id: 'b36', ch: 'gerd', who: 'مريض ارتجاع عنده ذبحة', drug: 'Isosorbide (nitrate)', bad: 1, why: 'النترات بترخّي العاصرة؛ إذا ممكن نختار غيرها أو ننتبه.', sl: '282, 302' },
  { id: 'b37', ch: 'gerd', who: 'مريض ارتجاع بدّه علاج', drug: 'PPI before breakfast', bad: 0, why: 'الـ PPI مرة باليوم قبل الأكل.', sl: '311' },
  { id: 'b38', ch: 'arf', who: 'فشل كلوي حاد', drug: 'Ibuprofen', bad: 1, why: 'الـ NSAIDs بتقلّل تروية الكلية.', sl: '326' },
  { id: 'b39', ch: 'arf', who: 'مريض بخطر عالي قبل صبغة', drug: 'Acetylcysteine', bad: 0, why: 'وقاية من اعتلال الصبغة.', sl: '347' },
  { id: 'b40', ch: 'arf', who: 'فشل كلوي مع بوتاسيوم عالي', drug: 'Spironolactone', bad: 1, why: 'حافظ للبوتاسيوم: بيزيده.', sl: '336 · من المراجع' }
];

/* ---------- رتّب السلّم والخطوات ---------- */
window.PD_RXG_CHAIN = [
  { id: 'c1', ch: 'asthma', t: 'سلّم الربو: رتّب المفضّل من الدرجة 1 للـ 6',
    steps: ['SABA PRN|Step 1', 'Low-dose ICS|Step 2', 'Medium-dose ICS|Step 3', 'Medium-dose ICS + LABA|Step 4', 'High-dose ICS + LABA|Step 5', 'High-dose ICS + LABA + oral steroid|Step 6'],
    decoy: 'LABA alone|Never', why: 'كل درجة بتزيد التحكّم؛ والـ LABA ما بيجي لحاله.', sl: '173' },
  { id: 'c2', ch: 'asthma', t: 'نوبة ربو بالبيت: رتّب الخطوات',
    steps: ['قيس الـ PEF وقيّم الشدّة|Assess', 'SABA لحد مرتين كل 20 دقيقة|Initial SABA', 'شوف الاستجابة حسب الـ PEF|Response', 'ناقصة: كورتيزون فموي وكلّم الطبيب|Incomplete', 'ضعيفة < 50%: عالطوارئ|Poor → ED'],
    decoy: 'ابلّش LABA لحاله|LABA', why: 'قيّم، SABA، استجابة، وصعّد حسبها.', sl: '174' },
  { id: 'c3', ch: 'gerd', t: 'ارتجاع بدون إنذار: رتّب خطوات العلاج',
    steps: ['نمط الحياة ومضادات الحموضة|Lifestyle, antacids', 'H2RA وانتظر 2–4 أسابيع|H2RA', 'ما في استجابة: PPI مرة باليوم|PPI QD', 'أقصى جرعة PPI|Max PPI', 'لسا؟ تنظير ومراقبة pH|EGD + pH'],
    decoy: 'جراحة فوراً|Surgery first', why: 'من الأسهل للأقوى، والتنظير للفشل.', sl: '303' },
  { id: 'c4', ch: 'pud', t: 'من H. pylori لقرحة الاثني عشر',
    steps: ['الجرثومة بالغار|Antral H. pylori', 'السوماتوستاتين من خلايا D بيقلّ|Somatostatin ↓', 'الغاسترين بيزيد|Gastrin ↑', 'الحمض بيزيد عالاثني عشر|Acid load ↑', 'تحوّل معدي والتهاب وقرحة|Duodenal ulcer'],
    decoy: 'المخاط بيزيد|Mucus ↑', why: 'الجرثومة بتخرّب الفرامل (السوماتوستاتين) فبيزيد الحمض.', sl: '225' },
  { id: 'c5', ch: 'pud', t: 'علاج الجرثومة: رتّب',
    steps: ['تأكيد الجرثومة (نفس أو براز)|Confirm', 'تلاثي 14 يوم|Triple therapy', 'PPI لـ 4–6 أسابيع|PPI', 'فحص بعدها|Re-test', 'فشل؟ رباعي بالبزموت|Quadruple'],
    decoy: 'جراحة|Surgery', why: 'الجراحة للانثقاب والنزف بس.', sl: '267–269' },
  { id: 'c6', ch: 'cns', t: 'من الأنف للسحايا',
    steps: ['البكتيريا بالأنف والحلق|Nasopharynx', 'باللعاب لشخص تاني|Saliva', 'للدم|Bloodstream', 'عبر الحاجز للـ CSF|BBB → CSF', 'التهاب وتورّم وضغط عالي|↑ ICP'],
    decoy: 'من الجلد مباشرة|Skin', why: 'المسار من الشريحة.', sl: '57' },
  { id: 'c7', ch: 'htn', t: 'الرينين–أنجيوتنسين–ألدوستيرون',
    steps: ['تروية الكلية بتقلّ|Low perfusion', 'رينين|Renin', 'أنجيوتنسين 1|Ang I', 'ACE بالرئة|ACE', 'أنجيوتنسين 2: تضيّق وألدوستيرون|Ang II', 'ملح ومي والحجم بيزيد|Volume ↑'],
    decoy: 'ANP بيضيّق|Wrong', why: 'الـ ANP موسّع ومدرّ.', sl: '145' },
  { id: 'c8', ch: 'chd', t: 'النترات: من الدوا للارتخاء',
    steps: ['NO بمساعدة SH|NO', 'Nitrosothiols|Thiols', 'Guanylate cyclase|GC', 'cGMP بيزيد|cGMP ↑', 'العضل بيرتخي|Relaxation'],
    decoy: 'cAMP بيزيد|cAMP', why: 'النترات على cGMP مش cAMP.', sl: '371' },
  { id: 'c9', ch: 'chd', t: 'احتشاء STEMI: رتّب العلاج المبكر',
    steps: ['أسبرين بالمضغ|Aspirin', 'أكسجين|O₂', 'نتروغليسرين|NTG', 'مورفين|Morphine', 'حاصر بيتا|β-blocker', 'إعادة تروية: PCI أو حالّ|Reperfusion'],
    decoy: 'Digoxin|Digoxin', why: 'من شرائح العلاج المبكر.', sl: '413–420' },
  { id: 'c10', ch: 'chd', t: 'من اللويحة للاحتشاء',
    steps: ['أذى البطانة مع الكوليسترول|Injury', 'خطوط دهنية|Fatty streak', 'هجرة العضل الأملس|SMC', 'غطاء ليفي ولويحة|Plaque', 'تمزّق وخثرة|Rupture', 'احتشاء|MI'],
    decoy: 'تشنّج سليم|Spasm only', why: 'التسلسل من الشريحة.', sl: '356–358' },
  { id: 'c11', ch: 'gerd', t: 'من الحمض للسرطان',
    steps: ['الحمض بيأذي البطانة|Acid injury', 'التهاب مزمن|Esophagitis', 'تحوّل عمودي|Metaplasia', 'خلل تنسّج|Dysplasia', 'سرطان غدّي|Adenocarcinoma'],
    decoy: 'سرطان حرشفي|Squamous', why: 'باريت بيصير سرطان غدّي.', sl: '289' },
  { id: 'c12', ch: 'uti', t: 'UTI متكرّر عند رجل: رتّب',
    steps: ['كورس 7–10 أيام|7–10 d', 'فشل: أسبوعين|2 weeks', 'فشل: 6 أسابيع|6 weeks', 'زراعة كل شهر|Monthly cultures', 'تصليح الخلل البنيوي|Surgery'],
    decoy: 'جرعة وحدة|Single dose', why: 'التدرّج من الشريحة.', sl: '126' },
  { id: 'c13', ch: 'arf', t: 'RIFLE من الأخف للأشد',
    steps: ['Risk', 'Injury', 'Failure', 'Loss', 'ESRD'],
    decoy: 'Recovery', why: 'خطر، أذى، فشل، فقدان (> 4 أسابيع)، نهائي (> 3 شهور).', sl: '322' },
  { id: 'c14', ch: 'arf', t: 'فشل حاد بالعناية: رتّب الأولويات',
    steps: ['وذمة الرئة والبوتاسيوم فوراً|Emergencies', 'شيل السبب|Remove cause', 'غسيل إذا لزم|Dialysis', 'عدّل الأدوية|Adjust doses', 'حمية: مي وصوديوم وبوتاسيوم أقل|Diet'],
    decoy: 'دوبامين جرعة قليلة كعلاج أساسي|Dopamine', why: 'الدوبامين مش مفيد كتير.', sl: '342–344' },
  { id: 'c15', ch: 'rti', t: 'ذات الرئة بالحويصلة',
    steps: ['شفط أو استنشاق|Aspiration', 'غزو الحويصلات|Invasion', 'وذمة عبر فتحات Kohn|Edema', 'كريات بيضا وحمرا|PMNs, RBCs', 'بلاعم|Macrophages', 'أحمر ← رمادي|Hepatization'],
    decoy: 'تليّف فوري|Fibrosis', why: 'التسلسل من الشريحة.', sl: '3' }
];

/* ---------- مُركّب المقالي ---------- */
window.PD_RXG_ESSAY = [
  { id: 'e1', ch: 'pud', t: 'Discuss the etiology, pathophysiology, clinical presentation, diagnosis and management of Peptic Ulcer Disease (PUD).',
    steps: ['**السبب**: H. pylori، NSAIDs، تدخين، كحول، زولينجر إليسون|Etiology', '**الآلية**: الهجوم (حمض، ببسين، جرثومة) أقوى من الدفاع (مخاط، بيكربونات، PGs)|Pathophysiology', '**الأعراض**: ألم شرسوفي حارق؛ الاثني عشر بيخفّ بالأكل والمعدة بتزيد|Clinical presentation', '**التشخيص**: تنظير، فحص النفس، مستضد البراز، غاسترين|Diagnosis', '**العلاج**: تلاثي 14 يوم ثم PPI، رباعي إذا فشل، حماية، جراحة للنزف والانثقاب|Management'],
    decoy: '**الوقاية**: لقاح سنوي|Vaccine', why: 'هيك بيتبنى جواب المقالي بالترتيب اللي طالبه السؤال (سؤال 9 بفاينل أكتوبر).', sl: '218–273' },
  { id: 'e2', ch: 'rti', t: 'Discuss community-acquired pneumonia: definition, pathophysiology, diagnosis, severity assessment and empiric therapy.',
    steps: ['**التعريف**: عدوى حادة بالرئة برّا المستشفى|Definition', '**الآلية**: تصلّد: حويصلات معبّاية التهاب|Pathophysiology', '**التشخيص**: فحص، صورة صدر، دم، بلغم|Diagnosis', '**الشدّة**: CURB-65|Severity', '**العلاج**: حسب المكان؛ ماكروليد أو كينولون أو β-lactam، 5 أيام على الأقل|Therapy'],
    decoy: '**العلاج**: كورتيزون روتيني|Steroids', why: 'الكورتيزون الروتيني مش منصوح فيه.', sl: '3–21' },
  { id: 'e3', ch: 'cns', t: 'Discuss bacterial meningitis: etiology by age, clinical picture, CSF findings and treatment.',
    steps: ['**الجراثيم حسب العمر**: GBS/Listeria/E. coli → الرئوية والسحائية|Etiology', '**الأعراض**: صداع، رقبة متيبّسة، حرارة؛ الرضيع بكا حاد|Clinical', '**الـ CSF**: سكر واطي، بروتين وكريات بيض عالية، صبغة غرام|CSF', '**التجريبي**: جيل تالت + vancomycin (± ampicillin)|Empiric', '**المساعد والوقاية**: dexamethasone، rifampin للمخالطين، لقاحات|Adjunct'],
    decoy: '**العلاج**: مضاد فيروسات لكل الحالات|Antivirals', why: 'التسلسل المنطقي لجواب السحايا.', sl: '51–83' },
  { id: 'e4', ch: 'uti', t: 'Discuss the management of UTI in pregnancy.',
    steps: ['**ليش شائع**: الجنين بيضغط على المسالك|Why', '**الخطر**: بكتيريا بدون أعراض 5%، تلتهم التهاب كلية|Risk', '**ليش نعالج**: وزن قليل، ولادة مبكرة، تسمّم حمل|Consequences', '**الأدوية**: amoxicillin، cefalexin، cefuroxime، azithromycin، nitrofurantoin|Drugs', '**الممنوع والمدة**: لا trimethoprim ولا cipro ولا nitrofurantoin قرب الولادة؛ 7 أيام|Avoid & duration'],
    decoy: '**العلاج**: كينولون 3 أيام|Quinolone', why: 'الكينولون ممنوع بالحمل.', sl: '118–120' },
  { id: 'e5', ch: 'asthma', t: 'Discuss the pathophysiology and stepwise management of chronic asthma.',
    steps: ['**التعريف**: التهاب مزمن مع انسداد بيرجع وفرط استجابة|Definition', '**الآلية**: مبكرة (IgE، خلايا بدينة) ومتأخرة (Th2، حمضات)|Pathophysiology', '**التشخيص**: القصة وقياس التنفس|Diagnosis', '**السلّم**: SABA ← ICS ← ICS+LABA ← عالي ← كورتيزون فموي|Stepwise', '**المتابعة**: تقنية، التزام، نزول درجة بعد 3 شهور|Follow-up'],
    decoy: '**السلّم**: LABA لحاله بالدرجة 2|LABA alone', why: 'الـ LABA ما بيجي لحاله.', sl: '156–206' },
  { id: 'e6', ch: 'gerd', t: 'Discuss GERD: pathophysiology, complications, alarm symptoms and treatment.',
    steps: ['**الآلية**: ضعف العاصرة، فتق، تنظيف، مقاومة، تفريغ|Pathophysiology', '**المضاعفات**: التهاب تآكلي، تضيّق، باريت|Complications', '**الإنذار**: صعوبة وألم بلع، نزف، نزول وزن|Alarm', '**التشخيص**: سريري، تنظير للإنذار، pH|Diagnosis', '**العلاج**: نمط حياة ← H2RA ← PPI 8 أسابيع ← جراحة|Treatment'],
    decoy: '**العلاج**: nifedipine لتقوية العاصرة|Nifedipine', why: 'الـ CCB بترخّي العاصرة.', sl: '276–317' },
  { id: 'e7', ch: 'arf', t: 'Discuss acute renal failure: definition, causes, diagnosis and management.',
    steps: ['**التعريف**: نزول GFR خلال ساعات لأسابيع، Scr والبول|Definition', '**الأسباب**: قبل، جوّا، بعد الكلية|Etiology', '**الصورة**: قلة بول، وذمة، حموضة|Presentation', '**التشخيص**: Scr، BUN، بوتاسيوم، تحليل بول، ألتراساوند|Diagnosis', '**العلاج**: السبب، سوائل، مدرّات، غسيل، وقاية من الصبغة|Management'],
    decoy: '**العلاج**: NSAIDs للألم|NSAIDs', why: 'الـ NSAIDs سبب.', sl: '320–349' },
  { id: 'e8', ch: 'chd', t: 'Discuss the pharmacotherapy of stable angina.',
    steps: ['**الآلية**: عرض ثابت والطلب بيزيد|Pathophysiology', '**الاستراتيجية**: نقلّل الطلب ونزيد العرض|Strategy', '**النترات**: نوبة ووقاية، 8–10 ساعات راحة|Nitrates', '**بيتا وCCB**: بيتا أول خط، CCB تاني|β-blockers, CCBs', '**المساعد**: أسبرين، ستاتين، ACEI|Adjuncts'],
    decoy: '**الأدوية**: celecoxib للألم|COX-2', why: 'الـ COX-2 بيزيد الاحتشاء.', sl: '362–397' }
];

/* ---------- شو التشخيص؟ قرينة قرينة ---------- */
window.PD_RXG_CLINIC = [
  { id: 'k1', ch: 'rti', clues: ['حرارة ورجفة وألم جنبي', 'بلغم لون الصدأ', 'ارتشاح فصّي بالصورة'], o: ['S. pneumoniae|Pneumococcal', 'Legionella', 'Aspiration', 'Atypical'], c: 0, dx: 'ذات رئة بالمكوّرات الرئوية', why: 'بلغم الصدأ والفص.', sl: '7' },
  { id: 'k2', ch: 'rti', clues: ['مريض كحولي', 'لقوه فاقد الوعي', 'بلغم ريحته كريهة، والفص السفلي اليمين'], o: ['ذات رئة شفطية|Aspiration', 'Legionella', 'H. influenzae', 'Viral'], c: 0, dx: 'ذات رئة شفطية', why: 'فقد وعي ورائحة كريهة.', sl: '7' },
  { id: 'k3', ch: 'rti', clues: ['سعال ناشف', 'إسهال وغثيان', 'تشوّش'], o: ['Legionella', 'S. aureus', 'S. pneumoniae', 'Aspiration'], c: 0, dx: 'Legionella', why: 'سعال ناشف وأعراض هضمية وتشوّش.', sl: '7' },
  { id: 'k4', ch: 'rti', clues: ['زكام تحسّن', 'يوم 6 رجع الإفراز قيحي', 'حرارة 39 وألم بالوجه'], o: ['جيوب بكتيري|Bacterial sinusitis', 'جيوب فيروسي|Viral', 'حساسية', 'إنفلونزا'], c: 0, dx: 'التهاب جيوب بكتيري', why: 'تحسّن ثم انتكاس.', sl: '45' },
  { id: 'k5', ch: 'cns', clues: ['رضيع عمره شهرين', 'عصبية وما بيرضع', 'بكا حاد وحرارة'], o: ['التهاب سحايا|Meningitis', 'مغص', 'التهاب أذن', 'جفاف'], c: 0, dx: 'التهاب سحايا عند رضيع', why: 'البكا الحاد علامة مهمة عند الرضيع.', sl: '61' },
  { id: 'k6', ch: 'cns', clues: ['صداع وحرارة', 'كان عنده خراج سن', 'تشنّج وصعوبة كلام'], o: ['خراج دماغ|Brain abscess', 'سحايا فيروسي', 'شقيقة', 'جلطة'], c: 0, dx: 'خراج دماغ من مصدر سني', why: 'مصدر قريب وأعراض بؤرية.', sl: '85–87' },
  { id: 'k7', ch: 'uti', clues: ['امرأة شابة', 'حرقة وتكرار وإلحاح', 'ألم فوق العانة، بدون حرارة'], o: ['التهاب مثانة|Cystitis', 'التهاب كلية حاد', 'حصوة', 'Urethral syndrome'], c: 0, dx: 'التهاب مثانة', why: 'أعراض سفلية بدون حرارة.', sl: '107' },
  { id: 'k8', ch: 'uti', clues: ['حرقة وتكرار', 'زراعة البول سلبية', 'أقل من 1000 بكتيريا/mL'], o: ['Urethral syndrome', 'Cystitis', 'Pyelonephritis', 'Asymptomatic bacteriuria'], c: 0, dx: 'Urethral syndrome', why: 'أعراض بدون بكتيريا مهمّة.', sl: '96' },
  { id: 'k9', ch: 'asthma', clues: ['سعال بالليل', 'صفير مع الرياضة والهوا البارد', 'حساسية أنف وإكزيما'], o: ['ربو مزمن|Chronic asthma', 'COPD', 'ارتجاع', 'ذات رئة'], c: 0, dx: 'ربو مزمن', why: 'قصة تأتّب ومثيرات.', sl: '158' },
  { id: 'k10', ch: 'htn', clues: ['ضغط عالي', 'نوبات صداع وتعرّق', 'دوخة عالوقوف وإغماء'], o: ['فيوكروموسيتوما|Phaeochromocytoma', 'Conn', 'ضغط أساسي', 'تضيّق الأبهر'], c: 0, dx: 'فيوكروموسيتوما', why: 'أعراض نوبية.', sl: '150' },
  { id: 'k11', ch: 'chd', clues: ['ألم صدر بالراحة', 'بالليل والصبح بكير', 'الـ ECG طبيعي بين النوبات'], o: ['Prinzmetal', 'ذبحة مستقرة', 'STEMI', 'NSTEMI'], c: 0, dx: 'ذبحة Prinzmetal (تشنّج)', why: 'بالراحة من التشنّج.', sl: '366' },
  { id: 'k12', ch: 'chd', clues: ['ألم صدر ما راح بالنترات', 'تعرّق بارد وغثيان', 'هبوط ST والتروبونين عالي'], o: ['NSTEMI', 'STEMI', 'ذبحة غير مستقرة', 'Prinzmetal'], c: 0, dx: 'NSTEMI', why: 'هبوط ST مع إنزيمات عالية.', sl: '412' },
  { id: 'k13', ch: 'pud', clues: ['ألم حارق بأعلى البطن', 'بيصحّيه بالليل', 'الأكل بيريّحه'], o: ['قرحة اثني عشر|Duodenal', 'قرحة معدة', 'ارتجاع', 'حصوة مرارة'], c: 0, dx: 'قرحة اثني عشر', why: 'الأكل بيريّح، وألم ليلي.', sl: '257' },
  { id: 'k14', ch: 'pud', clues: ['قرحات متعدّدة ومستعصية', 'إسهال', 'غاسترين 900 pg/mL'], o: ['زولينجر إليسون|ZE', 'H. pylori', 'NSAIDs', 'ارتجاع'], c: 0, dx: 'زولينجر إليسون', why: 'غاسترين عالي جداً.', sl: '224, 244' },
  { id: 'k15', ch: 'gerd', clues: ['حرقة من 10 سنين', 'رجل أبيض فوق 50', 'تنظير: بطانة حمرا مخملية بأسفل المريء'], o: ['باريت|Barrett’s', 'تضيّق', 'التهاب تآكلي', 'سرطان معدة'], c: 0, dx: 'مريء باريت', why: 'تحوّل عمودي بعد ارتجاع مزمن.', sl: '288' },
  { id: 'k16', ch: 'gerd', clues: ['بحّة صوت مزمنة', 'سعال وربو غير تحسّسي', 'تآكل بالأسنان'], o: ['ارتجاع غير نموذجي|Atypical GERD', 'ربو تحسّسي', 'التهاب حنجرة فيروسي', 'قرحة'], c: 0, dx: 'ارتجاع بأعراض غير نموذجية', why: 'أعراض خارج المريء.', sl: '291' },
  { id: 'k17', ch: 'arf', clues: ['بعد حادث وعضلات منسحقة', 'بول لون الكولا', 'كرياتينين بيطلع'], o: ['انحلال عضلات|Rhabdomyolysis ATN', 'قبل الكلية', 'بعد الكلية', 'التهاب كبيبات'], c: 0, dx: 'ATN من انحلال العضلات', why: 'الميوغلوبين.', sl: '330, 333' },
  { id: 'k18', ch: 'arf', clues: ['رجل 75 سنة', 'تيار بول ضعيف من شهور', 'انقطاع بول مفاجئ ومثانة منتفخة'], o: ['بعد الكلية|Postrenal', 'قبل الكلية', 'ATN', 'التهاب خلالي'], c: 0, dx: 'انسداد بعد الكلية (بروستات)', why: 'تيار ضعيف = انسداد.', sl: '329, 333' }
];

/* ---------- اقرأ التحليل ---------- */
window.PD_RXG_LAB = [
  { id: 'l1', ch: 'cns', q: 'شو نوع التهاب السحايا؟', labs: [['Glucose', '32 mg/dL', -1], ['Protein', '190 mg/dL', 1], ['WBC', '2400 (neutrophils)', 1], ['Lactic acid', '40 mg/dL', 1]], o: ['بكتيري|Bacterial', 'فيروسي|Viral', 'طبيعي', 'سلّي|TB'], c: 0, why: 'سكر واطي، بروتين وكريات بيض عالية، لاكتيك عالي.', sl: '66' },
  { id: 'l2', ch: 'cns', q: 'شو نوع التهاب السحايا؟', labs: [['Glucose', 'Normal', 0], ['Protein', 'Mildly high', 1], ['WBC', '150 (lymphocytes)', 1], ['Gram stain', 'Negative', 0]], o: ['فيروسي|Viral', 'بكتيري', 'سلّي', 'كريبتوكوكس'], c: 0, why: 'سكر طبيعي ولمفاويات: فيروسي.', sl: '69 · من المراجع' },
  { id: 'l3', ch: 'cns', q: 'شو نوع التهاب السحايا؟', labs: [['Glucose', 'Low', -1], ['Protein', 'Very high', 1], ['WBC', 'Lymphocytes', 1], ['Acid-fast stain', 'Positive', 1]], o: ['سلّي|TB', 'فيروسي', 'بكتيري عادي', 'طبيعي'], c: 0, why: 'بروتين عالي جداً ولمفاويات وصبغة حمض.', sl: '68 · من المراجع' },
  { id: 'l4', ch: 'arf', q: 'وين الخلل؟', labs: [['Urine Na', '12 mEq/L', -1], ['FENa', '0.4%', -1], ['BUN:Cr', '28:1', 1], ['Urine output', '350 mL/day', -1]], o: ['قبل الكلية|Prerenal', 'ATN', 'بعد الكلية', 'طبيعي'], c: 0, why: 'الكلية بتحبس الصوديوم.', sl: '334 · من المراجع' },
  { id: 'l5', ch: 'arf', q: 'وين الخلل؟', labs: [['Urine Na', '55 mEq/L', 1], ['FENa', '3%', 1], ['Casts', 'Muddy brown', 1], ['BUN:Cr', '12:1', 0]], o: ['ATN جوّا الكلية|Intrinsic', 'قبل الكلية', 'بعد الكلية', 'كبدي كلوي'], c: 0, why: 'الأنابيب ما عادت تحبس الصوديوم.', sl: 'من المراجع' },
  { id: 'l6', ch: 'arf', q: 'شو العلاج الأهم هلأ؟', labs: [['K⁺', '7.3 mEq/L', 1], ['pH', '7.10', -1], ['HCO₃⁻', '9 mEq/L', -1], ['Urine', '40 mL/day', -1]], o: ['غسيل كلى|Dialysis', 'دوبامين', 'كورتيزون', 'مضادات هيستامين'], c: 0, why: 'بوتاسيوم وحموضة وانقطاع بول.', sl: '342' },
  { id: 'l7', ch: 'rti', q: 'قديش الـ CURB-65؟', labs: [['Confusion', 'Yes', 1], ['Urea', '24 mg/dL', 1], ['RR', '26/min', 0], ['BP', '110/70', 0], ['Age', '70', 1]], o: ['3', '2', '4', '5'], c: 0, why: 'تشوّش + يوريا > 19 + عمر ≥ 65.', sl: '15' },
  { id: 'l8', ch: 'rti', q: 'هالأرقام بذات الرئة بتعني:', labs: [['WBC (S. pneumoniae)', '4800/mm³', -1], ['Na⁺', '126 mEq/L', -1], ['Glucose', '280 mg/dL', 1], ['PaO₂', '55 mmHg', -1]], o: ['مآل أسوأ|Worse prognosis', 'مرض خفيف', 'فيروسي', 'طبيعي'], c: 0, why: 'كلها من إشارات المآل السيء.', sl: '9' },
  { id: 'l9', ch: 'chd', q: 'المريض جا بعد ساعتين من الألم. شو أول مؤشّر بيطلع؟', labs: [['Myoglobin', 'High', 1], ['Troponin', 'Normal (yet)', 0], ['CK-MB', 'Normal (yet)', 0]], o: ['الميوغلوبين|Myoglobin', 'التروبونين', 'CK-MB', 'LDH'], c: 0, why: 'الميوغلوبين 1–3 ساعات.', sl: '410' },
  { id: 'l10', ch: 'chd', q: 'احتشاء من 8 أيام. شو المؤشّر اللي لسا عالي؟', labs: [['Myoglobin', 'Normal', 0], ['CK-MB', 'Normal', 0], ['Troponin', 'High', 1]], o: ['التروبونين|Troponin', 'الميوغلوبين', 'CK-MB', 'ولا وحدة'], c: 0, why: 'التروبونين بيضل 5–14 يوم.', sl: '410' },
  { id: 'l11', ch: 'asthma', q: 'مريض على theophylline. شو القصة؟', labs: [['Theophylline level', '28 mg/L', 1], ['K⁺', '2.9 mEq/L', -1], ['Glucose', '210 mg/dL', 1], ['Heart rate', '128/min', 1]], o: ['سمّية الثيوفيلين|Toxicity', 'نوبة ربو', 'جرعة ناقصة', 'طبيعي'], c: 0, why: 'فوق 15 mg/L: تسرّع ونقص بوتاسيوم وسكر عالي.', sl: '197–198' },
  { id: 'l12', ch: 'asthma', q: 'نوبة ربو بالبيت. بعد SABA الـ PEF:', labs: [['PEF', '45% of best', -1], ['Wheeze', 'Marked', 1]], o: ['كورتيزون فموي وعالطوارئ|Poor → ED', 'كمّل SABA بالبيت', 'ولا إشي', 'LABA لحاله'], c: 0, why: 'أقل من 50%: استجابة ضعيفة.', sl: '174' },
  { id: 'l13', ch: 'uti', q: 'شو بتعني هالعيّنة؟', labs: [['Bacteria', '500/mL', 0], ['Symptoms', 'None', 0], ['Collection', 'Midstream', 0]], o: ['تلوّث غالباً|Contamination', 'UTI مهم', 'التهاب كلية', 'بكتيريا بدون أعراض'], c: 0, why: 'أقل من 1000 = تلوّث غالباً.', sl: '95' },
  { id: 'l14', ch: 'pud', q: 'شو بيشير هالتحليل؟', labs: [['Serum gastrin', '650 pg/mL', 1], ['Acid output', 'Very high', 1], ['Ulcers', 'Multiple, jejunal', 1]], o: ['زولينجر إليسون|ZE', 'H. pylori', 'NSAIDs', 'فقر دم خبيث'], c: 0, why: 'غاسترين > 200 عالي.', sl: '224, 244' }
];

/* ---------- توأم ---------- */
window.PD_RXG_TWIN = [
  { id: 't1', ch: 'pud', a: 'قرحة الاثني عشر|Duodenal', b: 'قرحة المعدة|Gastric', items: [['الأكل بيريّح الألم', 0], ['الأكل بيجيب الألم', 1], ['ألم ليلي شائع', 0], ['استفراغ شائع', 1], ['نزول وزن كبير', 1], ['براز أسود أكتر', 0], ['قيء دموي أكتر', 1], ['زيادة الحمض أهم عامل', 0], ['تسرطن < 1%', 1], ['أشيع 4 مرات', 0]], sl: '254–257' },
  { id: 't2', ch: 'rti', a: 'إنفلونزا|Influenza', b: 'زكام|Cold', items: [['بداية فجأة', 0], ['حرارة عالية 3–4 أيام', 0], ['عطس شائع', 1], ['ألم عضلات قوي', 0], ['إنهاك بكير', 0], ['انسداد أنف شائع', 1], ['التهاب حلق شائع', 1], ['تعب 2–3 أسابيع', 0]], sl: '30' },
  { id: 't3', ch: 'rti', a: 'Oseltamivir', b: 'Zanamivir', items: [['فموي', 0], ['استنشاق', 1], ['من عمر 14 يوم', 0], ['فوق 7 سنين', 1], ['غثيان واستفراغ', 0], ['تضيّق قصبي', 1], ['مفضّل للحامل', 0], ['وقاية 10 mg/day 4 أسابيع', 1]], sl: '36–41' },
  { id: 't4', ch: 'arf', a: 'قبل الكلية|Prerenal', b: 'ATN', items: [['صوديوم البول < 20', 0], ['FENa > 2%', 1], ['أسطوانات بنية', 1], ['BUN:Cr > 20', 0], ['بول مركّز', 0], ['الكلية بتحبس الصوديوم', 0], ['خلايا الأنابيب ميتة', 1]], sl: '334 · من المراجع' },
  { id: 't5', ch: 'chd', a: 'Nifedipine (DHP)', b: 'Verapamil', items: [['تسرّع انعكاسي', 0], ['إمساك', 1], ['وذمة كاحل واحمرار', 0], ['بطء وإحصار AV', 1], ['ممنوع مع حاصرات بيتا', 1], ['تضخّم لثة 10%', 0], ['بيرفع الديجوكسين', 1], ['توسيع طرفي ↑↑', 0]], sl: '385–388' },
  { id: 't6', ch: 'gerd', a: 'H2RA', b: 'PPI', items: [['شفا 6% بالأسبوع', 0], ['شفا 12% بالأسبوع', 1], ['شفا 12 أسبوع 84%', 1], ['بدون أعراض 12 أسبوع 48%', 0], ['بيحجب مستقبل الهيستامين', 0], ['بيسكّر المضخة', 1], ['تجربة 8 أسابيع مرة باليوم', 1]], sl: '306–311' },
  { id: 't7', ch: 'asthma', a: 'مسعف|Reliever', b: 'متحكّم|Controller', items: [['Salbutamol', 0], ['Fluticasone', 1], ['Montelukast', 1], ['Ipratropium بالنوبة', 0], ['Omalizumab', 1], ['Salmeterol', 1], ['كورتيزون فموي قصير للنوبة', 0], ['Theophylline', 1]], sl: '176' },
  { id: 't8', ch: 'chd', a: 'ذبحة مستقرة|Stable', b: 'Prinzmetal', items: [['مع المجهود', 0], ['بالراحة', 1], ['عرض ثابت والطلب بيزيد', 0], ['تشنّج الشريان', 1], ['حاصرات بيتا أول خط', 0], ['حاصرات بيتا ممنوعة', 1], ['CCB إلها دور خاص', 1]], sl: '366, 380, 383' },
  { id: 't9', ch: 'rti', a: 'جيوب فيروسي|Viral', b: 'جيوب بكتيري|Bacterial', items: [['قيح بعد يوم 4–5 وبيروح', 0], ['قيحي أكتر من 10 أيام', 1], ['حرارة ≥ 39 بأول 3–4 أيام', 1], ['القمّة يوم 3–6', 0], ['تحسّن ثم انتكاس', 1], ['المدة 5–10 أيام', 0]], sl: '45' }
];

/* ---------- ↑ = ↓ ---------- */
window.PD_RXG_ARROW = [
  { id: 'a1', ch: 'cns', t: 'الـ CSF بالسحايا البكتيرية', items: [['السكر', -1], ['البروتين', 1], ['الكريات البيض', 1], ['الـ pH', -1], ['حمض اللاكتيك', 1]], why: 'السكر والـ pH بينزلوا، والباقي بيطلع.', sl: '66' },
  { id: 'a2', ch: 'arf', t: 'دم مريض الفشل الكلوي الحاد', items: [['البوتاسيوم', 1], ['اليوريا', 1], ['الكرياتينين', 1], ['الفوسفور', 1], ['الكالسيوم', -1], ['الـ pH', -1]], why: 'من الشريحة.', sl: '336' },
  { id: 'a3', ch: 'chd', t: 'النترات بتعمل…', items: [['الـ preload', -1], ['الـ afterload', -1], ['جريان الشرايين التاجية', 1], ['طلب الأكسجين', -1], ['النبض (انعكاسي)', 1]], why: 'الأوردة أكتر، وتسرّع انعكاسي ممكن.', sl: '372–373' },
  { id: 'a4', ch: 'chd', t: 'حاصرات بيتا بتعمل…', items: [['النبض', -1], ['قوّة الانقباض', -1], ['الضغط', -1], ['مدة الانبساط', 1], ['طلب الأكسجين', -1]], why: 'نبض أبطأ = انبساط أطول وتروية أحسن.', sl: '377–378' },
  { id: 'a5', ch: 'htn', t: 'أنجيوتنسين 2 بيعمل…', items: [['تضيّق الشرينات', 1], ['الألدوستيرون', 1], ['الـ ADH', 1], ['إطراح الصوديوم', -1], ['النشاط الودّي', 1]], why: 'كله بيرفع الضغط.', sl: '145' },
  { id: 'a6', ch: 'asthma', t: 'سمّية الثيوفيلين', items: [['النبض', 1], ['البوتاسيوم', -1], ['السكر', 1], ['خطر التشنّج', 1]], why: 'تسرّع، نقص بوتاسيوم، سكر عالي، تشنّجات.', sl: '198' },
  { id: 'a7', ch: 'pud', t: 'H. pylori بالغار', items: [['السوماتوستاتين', -1], ['الغاسترين', 1], ['الحمض', 1], ['الـ pH حوالين الجرثومة', 1]], why: 'الـ urease بيرفع الـ pH حواليها.', sl: '225, 232' },
  { id: 'a8', ch: 'gerd', t: 'ضغط العاصرة السفلية مع…', items: [['Nifedipine', -1], ['Nitrates', -1], ['الشوكولا', -1], ['التدخين', -1], ['محسّنات الحركة', 1]], why: 'كلهم بيرخّوها إلا محسّنات الحركة.', sl: '282, 314' }
];

/* ---------- ليش بيصير هيك؟ ---------- */
window.PD_RXG_WHY = [
  { id: 'w1', ch: 'rti', q: 'ليش الـ zanamivir مش منصوح فيه لمريض الربو؟', o: ['لأنه مستنشق وبيعمل تضيّق قصبي وسعال', 'لأنه ما بيغطّي A', 'لأنه سام للكبد', 'لأنه بيتفاعل مع ICS'], c: 0, why: 'التضيّق القصبي.', sl: '37' },
  { id: 'w2', ch: 'rti', q: 'ليش لازم نبلّش الـ oseltamivir بكير؟', o: ['لأنه بيمنع خروج الفيروسات الجديدة، وبعد ما تتكاثر كتير ما بيفيد', 'لأنه بيقتل الفيروس جوّا النواة', 'لأنه بيصير سام بعد يومين', 'لأنه لقاح'], c: 0, why: 'الفايدة بتعتمد عالتوقيت، خلال 48 ساعة.', sl: '31, 35' },
  { id: 'w3', ch: 'cns', q: 'ليش بنضيف ampicillin بالسحايا فوق 50 سنة؟', o: ['لتغطية Listeria', 'لتغطية الرئوية المقاومة', 'لتغطية الفيروسات', 'لأنه بيخفّف الالتهاب'], c: 0, why: 'الـ Listeria عند حديثي الولادة وفوق 50.', sl: '56, 71' },
  { id: 'w4', ch: 'cns', q: 'ليش الديكساميثازون بيعطى قبل المضاد أو معه؟', o: ['لأن موت البكتيريا بالمضاد بيطلق مواد بتزيد الالتهاب، والكورتيزون بيخفّفه', 'لأنه بيقتل البكتيريا', 'لأنه بيزيد دخول المضاد للدماغ', 'لأنه بيمنع الحساسية من المضاد'], c: 0, why: 'بيقلّل الصمم والوفيات · الشرح من المراجع.', sl: '77' },
  { id: 'w5', ch: 'uti', q: 'ليش الـ UTI أشيع عند النساء؟', o: ['الإحليل أقصر وفتحته أقرب للشرج', 'البول أحمض', 'المثانة أكبر', 'المناعة أضعف'], c: 0, why: 'الطريق الصاعد.', sl: '102' },
  { id: 'w6', ch: 'uti', q: 'ليش الـ trimethoprim ممنوع بأول الحمل؟', o: ['لأنه بيضاد الفولات فبيزيد عيوب الأنبوب العصبي', 'لأنه بيكسّر دم الجنين', 'لأنه بيأذي المفاصل', 'لأنه سام للأذن'], c: 0, why: 'مضاد فولات.', sl: '119' },
  { id: 'w7', ch: 'asthma', q: 'ليش الـ ICS بيحتاج أسابيع ليبيّن مفعوله؟', o: ['لأنه بيشتغل على الالتهاب والجينات مش على العضل مباشرة', 'لأنه بينمتصّ ببطء من المعدة', 'لأنه بيتحوّل بالكبد أول', 'لأنه بيحتاج يتراكم بالدم'], c: 0, why: 'التحسّن بأسبوعين، والأقصى 4–8 أسابيع.', sl: '187, 189' },
  { id: 'w8', ch: 'asthma', q: 'ليش المضمضة بعد بخاخ الكورتيزون؟', o: ['لأن 80–90% بيضل بالفم والحلق وبيعمل فطريات ويتبلع', 'لأنها بتسرّع المفعول', 'لأنها بتمنع الإدمان', 'لأنها بتزيد الامتصاص بالرئة'], c: 0, why: 'تقليل الأعراض الموضعية والجهازية.', sl: '193–194' },
  { id: 'w9', ch: 'htn', q: 'ليش الـ ACEI بيعمل سعال ناشف؟', o: ['لأن الـ ACE بيكسّر البراديكينين، وتثبيطه بيجمّعه', 'لأنه بيضيّق القصبات', 'لأنه بيجفّف الحلق', 'لأنه بيزيد الهيستامين'], c: 0, why: 'البراديكينين · من المراجع.', sl: 'من المراجع' },
  { id: 'w10', ch: 'htn', q: 'ليش الـ ACEI خطر مع تضيّق شرياني الكليتين؟', o: ['لأن الكبيبة بتعتمد على أنجيوتنسين 2 ليضل الـ GFR، فبيوقع', 'لأنه بيزيد الضغط', 'لأنه بيعمل حصى', 'لأنه سام للأنابيب مباشرة'], c: 0, why: 'الأنجيوتنسين 2 بيضيّق الشرين الصادر · من المراجع.', sl: 'من المراجع' },
  { id: 'w11', ch: 'chd', q: 'ليش لازم فترة بدون نترات؟', o: ['لأن الاستعمال المستمر بيعمل تحمّل وبيضعف المفعول', 'لأنها بتعمل إدمان', 'لأنها سامّة للكبد', 'لأنها بتتراكم بالكلى'], c: 0, why: '8–10 ساعات.', sl: '372' },
  { id: 'w12', ch: 'chd', q: 'ليش الأسبرين بجرعة قليلة بيكفّي للصفائح طول عمرها؟', o: ['لأنه بيثبّط COX-1 بشكل دائم، والصفيحة ما إلها نواة تعمل إنزيم جديد', 'لأنه بيضل بالدم أسابيع', 'لأنه بيقتل الصفائح', 'لأنه بيمنع الـ ADP'], c: 0, why: 'تثبيط دائم · الصفيحة بلا نواة من المراجع.', sl: '393' },
  { id: 'w13', ch: 'chd', q: 'ليش حاصرات بيتا ممنوعة بذبحة Prinzmetal؟', o: ['لأنها بتخلّي ألفا بدون معاكس فبيزيد التشنّج', 'لأنها بتزيد النبض', 'لأنها بتوسّع الشرايين', 'لأنها بتزيد الكوليسترول'], c: 0, why: 'المشكلة تشنّج · الآلية من المراجع.', sl: '380' },
  { id: 'w14', ch: 'pud', q: 'ليش ما في قرحة عند مريض فقر الدم الخبيث؟', o: ['لأنه ما عنده حمض، والقرحة ما بتصير بدون حمض وببسين', 'لأنه عنده مخاط كتير', 'لأن الجرثومة ما بتعيش عنده', 'لأنه بياخد فيتامين B12'], c: 0, why: 'عديم الحمض.', sl: '237' },
  { id: 'w15', ch: 'pud', q: 'ليش الـ PPI بيكمل بعد العلاج التلاثي؟', o: ['ليكمل شفا القرحة بعد ما راحت الجرثومة', 'ليقتل الجرثومة المقاومة', 'ليمنع الإسهال', 'ليقلّل الغاسترين'], c: 0, why: 'PPI 4–6 أسابيع.', sl: '267' },
  { id: 'w16', ch: 'gerd', q: 'ليش رفع راس التخت بيفيد بالارتجاع؟', o: ['الجاذبية بتساعد المريء يتنظّف وبتقلّل رجوع الحمض بالليل', 'لأنه بيقوّي العاصرة', 'لأنه بيقلّل الحمض', 'لأنه بيسرّع الهضم'], c: 0, why: 'الاستلقاء بيزيد الارتجاع.', sl: '290, 302' },
  { id: 'w17', ch: 'arf', q: 'ليش صوديوم البول واطي بالفشل قبل الكلية؟', o: ['لأن الأنابيب سليمة وبتحبس الصوديوم لترفع الحجم', 'لأن الكلية مش عم تفلتر', 'لأن المريض ما بياكل ملح', 'لأن الألدوستيرون ناقص'], c: 0, why: 'الأنابيب شغّالة · من المراجع.', sl: 'من المراجع' },
  { id: 'w18', ch: 'arf', q: 'ليش مدرّات العروة ممكن تحمي الكلية بالفشل الحاد؟', o: ['بتقلّل شغل الأنابيب وطلب الأكسجين، وبتغسل الحطام', 'بترفع الضغط', 'بتقتل البكتيريا', 'بتزيد البوتاسيوم'], c: 0, why: 'من الشريحة.', sl: '344' }
];
