/* «مستشفى البطة» — الطوارئ مزحومة (2026-12-08) · window.PD_HOSP_ER وwindow.PD_HOSP_SHELF
   انتقلت من تحدي العلاجيات الدوائية (كانت بـ pharmacotherapy-games.js) لقسم الطوارئ بلعبة «مستشفى البطة» (/games/hospital.js).
     PD_HOSP_ER     مرضى ورا بعض: { id, ch, who, story, test, kind: 'rx'|'ban'|'refer', need: [...], rx, ok, wrong: { دوا: ليش }, sl }
                    rx = اصرف الأدوية من الرف · ban = الوصفة الجاية معه غلط، ⛔ ممنوع! · refer = مش شغل دوا، 📋 حوّل
     PD_HOSP_SHELF  رف الصيدلية (الأدوية اللي بتطلع كخيارات غلط)
   كل المعلومات من الشرائح، واللي مكتوب جنبه «من المراجع» من Lippincott وDiPiro وJNC. */
window.PD_HOSP_SHELF = ['Cefalexin', 'Nitrofurantoin', 'Ciprofloxacin', 'Trimethoprim', 'Omeprazole', 'Clarithromycin', 'Amoxicillin', 'Metronidazole', 'Aspirin', 'Clopidogrel', 'Oseltamivir', 'Salbutamol', 'Budesonide', 'Prednisone', 'Ceftriaxone', 'Vancomycin', 'Ampicillin', 'Rifampin', 'Nitroglycerin', 'Metoprolol', 'Doxazosin', 'Methyldopa', 'Hydrochlorothiazide', 'Nifedipine', 'Acetylcysteine', 'Furosemide', 'Linezolid', 'Montelukast', 'Misoprostol', 'Domperidone'];
window.PD_HOSP_ER = [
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
