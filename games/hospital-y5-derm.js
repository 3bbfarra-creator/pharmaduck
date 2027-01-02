/* «🧴 قسم الجلدية» بطابق السنة الخامسة (2026-12-14). نفس شكل PD_HOSP_Y5 (شوف hospital-y5.js).
   من سلايدات «علاج دوائي (جلدية)» (dermatotherapy، dermatitis، psoriasis، العدوى البكتيرية، SSTI، الأمراض المنقولة جنسياً).
   الملف سكان مقروء بـ OCR، والجداول والصور ما انقرت، فالحالات من النص المقروء بس. ورقم الصفحة رقم السلايد. */
(function () {
  var D = window.PD_HOSP_Y5 = window.PD_HOSP_Y5 || { wards: [], cases: [] };
  var F = 'علاج دوائي (جلدية) · ص ';
  D.wards.push({ id: 'derm', ar: 'الجلدية', full: 'قسم الجلدية', ic: '🧴', c: '#f472b6', stars: 8, sub: ['علاج دوائي (جلدية)'] });
  D.cases.push(
    { id: 'dm1', w: 'derm', av: '👦', who: 'سند، 4 سنين، atopic dermatitis', story: 'جلده ناشف ومحمر بخدوده وثنيات إيديه. بيحك بالليل وما بينام. أهله بيحمّوه وبينشّفوه وبيتركوه شوي قبل الكريم.',
      age: 'kid', vit: {},
      chart: [['التشخيص', 'Atopic dermatitis خفيف'], ['أماكن', 'الوجه والثنيات']],
      steps: [
        { q: 'شو بتصحّح بروتين الحمام؟', o: [
          ['Moisturizer (ointment أو cream) خلال 3 دقايق من طلعته من الحمام', 1, 'ترك المي تتبخر بيزيد الجفاف.'],
          ['يستنوا لحد ما ينشف تماماً', 0, 'بيزيد الـ xerosis.'],
          ['صابون عادي قوي', 0, 'الأفضل cleansers قليلة المنظفات وhypoallergenic.']] },
        { k: 1, q: 'شو بتوصي للخفيف؟', o: [
          ['Moisturizer مع 1% hydrocortisone ointment مرة أو مرتين باليوم، حتى للوجه', 1, 'الخفيف بينضبط هيك عادةً.'],
          ['Prednisolone بالتم', 0, 'الكورتيزون بالتم نادراً، ووقفه بيعمل flare أشد.'],
          ['Clobetasol على الوجه', 0, 'قوي كتير للوجه.']] },
        { q: 'وللحكة بالليل؟', o: [
          ['Sedating antihistamine مثل diphenhydramine أو hydroxyzine', 1, 'بيكسر دورة الحكة، والمنوّم مفيد للأطفال اللي ما بيناموا من الحكة.'],
          ['Loratadine بالليل', 0, 'الـ non-sedating أحسن الصبح.']] }
      ],
      win: 'نام بدون حكة، وجلده تحسّن.', miss: 'ضل يحك والجلد ناشف.', src: F + '36، 38–39، 41' },

    { id: 'dm2', w: 'derm', av: '👧', who: 'ليان، 9 سنين، eczema ملتهبة', story: 'الـ eczema صار فيها قشور صفرا ورشح، والطبيب شاكك بعدوى بكتيرية.',
      age: 'kid', vit: {},
      chart: [['التشخيص', 'Eczema عليها عدوى'], ['العمر', '9 سنين']],
      steps: [
        { k: 1, q: 'شو مضاد بتبلّش فيه؟', o: [
          ['Cephalexin لـ 7–10 أيام', 1, 'خيار معقول للبداية.'],
          ['Doxycycline', 0, 'الـ tetracyclines ممنوعة للأطفال.'],
          ['ما بدها مضاد', 0, 'في عدوى نشطة.']] },
        { q: 'ولو شاكّين بـ MRSA؟', o: [
          ['نبعت culture، وTMP-SMX أو clindamycin بالتم مقبولين للأطفال', 1, 'بالملف.'],
          ['Minocycline', 0, 'tetracycline، ممنوع للأطفال.']] }
      ],
      win: 'راحت العدوى ورجع الجلد يرتاح.', miss: 'أخدت tetracycline.', src: F + '42' },

    { id: 'dm3', w: 'derm', av: '👶', who: 'يامن، سنة ونص، eczema', story: 'فجأة طلعله قروح صغيرة شكلها مثقوبة (punched-out) حوالين رقبته وعيونه. خاله كان عنده حبة حرارة بشفته الأسبوع الماضي.',
      age: 'baby', vit: {},
      chart: [['الخلفية', 'Atopic eczema'], ['الشكل', 'قروح punched-out حوالين الرقبة والعيون'], ['مخالطة', 'شخص عنده herpes']],
      steps: [
        { q: 'شو التشخيص؟', o: [
          ['Eczema herpeticum', 1, 'HSV فوق جلد الـ eczema، وغالباً في مخالطة لشخص عنده herpes.'],
          ['Impetigo', 0, 'الشكل والقصة مش هيك.']] },
        { k: 1, q: 'شو بتوصي؟', o: [
          ['Systemic acyclovir بأسرع وقت، بإشراف أخصائي جلدية', 1, 'مضاعفة خطيرة ممكن تهدد الحياة.'],
          ['كريم كورتيزون أقوى', 0, 'خطر.'],
          ['نستنى أسبوع', 0, 'لازم تدخل بدري.']] }
      ],
      win: 'تحسّن بسرعة على acyclovir.', miss: 'انعطى كورتيزون وانتشر.', src: F + '43' },

    { id: 'dm4', w: 'derm', av: '👩', who: 'أم أحمد، 38 سنة، إيدين ملتهبين', story: 'بتشتغل بالتنظيف وإيديها بالمي والمنظفات طول اليوم. إيديها ناشفين ومشققين ومحمرين.',
      vit: {},
      chart: [['التشخيص', 'Irritant contact dermatitis'], ['التعرّض', 'مي ومنظفات']],
      steps: [
        { k: 1, q: 'شو أهم خطوة؟', o: [
          ['نعرف المهيّج ونبعدها عنه، ونصلّح حاجز الجلد', 1, 'هاي أساس العلاج.'],
          ['Prednisone بالتم', 0, 'مش الأساس.']] },
        { q: 'شو بتنصحها كمان؟ اختار كلهم', many: 1, o: [
          ['بعد كل مرة مي، emollient على طول', 1, 'بيمنع الجفاف وبيرجّع الحاجز.'],
          ['Petroleum jelly تقيل بالليل', 1, 'بالملف.'],
          ['صابون خفيف وmoisturizers', 1, 'بالملف.'],
          ['Mid-potency steroid مرتين باليوم وقت اللزوم، مساعد للترطيب', 1, 'adjunct مش بديل.'],
          ['تغسل إيديها أكتر بصابون قوي', 0, 'بيزيد التهيّج.']] }
      ],
      win: 'تحسّنت إيديها.', miss: 'ضلت إيديها مشققة.', src: F + '54–55' },

    { id: 'dm5', w: 'derm', av: '👨', who: 'أبو ليث، 45 سنة، allergic contact dermatitis', story: 'التهاب منتشر وشديد بعد ما لمس نبتة بالحديقة. الطبيب كتبله prednisone 5 أيام بس.',
      vit: {},
      chart: [['التشخيص', 'Allergic contact dermatitis منتشر'], ['الوصفة', 'Prednisone × 5 أيام']],
      steps: [
        { k: 1, q: 'شو رأيك بمدة الـ prednisone؟', o: [
          ['قصيرة: 40–60 mg يومياً أسبوع، بعدين taper على أسبوعين (3 أسابيع)', 1, 'أقل من 3 أسابيع غالباً بيرجع الالتهاب (rebound) لأنه delayed-type reaction.'],
          ['5 أيام كفاية', 0, 'بيعمل rebound.'],
          ['يوم واحد', 0, 'لا.']] },
        { q: 'شو كمان؟', o: [
          ['Patch testing لنعرف المادة، ونبعد عنها، ونصلّح الحاجز', 1, 'التحسن بياخد 3 أسابيع على الأقل، وأحياناً شهرين من التجنّب.'],
          ['ما في داعي نعرف السبب', 0, 'التجنّب أساس.']] }
      ],
      win: 'خلّص الكورس الكامل بدون rebound.', miss: 'رجع الالتهاب بعد ما وقف.', src: F + '56' },

    { id: 'dm6', w: 'derm', av: '👨', who: 'سليم، 40 سنة، plaque psoriasis', story: 'لويحات سميكة حمرا عليها قشر فضي على كوعه وركبته، وكمان بفروة الراس.',
      vit: {},
      chart: [['التشخيص', 'Plaque-type psoriasis'], ['أماكن', 'الكوع والركبة · فروة الراس']],
      steps: [
        { k: 1, q: 'شو بتبلّش فيه للويحات السميكة؟', o: [
          ['Clobetasol أو betamethasone (superpotent) مرتين باليوم 2–4 أسابيع، ointment', 1, 'الـ topical steroid خط أول، والـ ointment أفعل vehicle.'],
          ['Hydrocortisone 1%', 0, 'ضعيف للويحات السميكة.'],
          ['Prednisone بالتم', 0, 'الكورتيزون الجهازي مش منصوح فيه بالـ psoriasis.']] },
        { q: 'وفروة الراس؟', o: [
          ['Ultrapotent steroid كـ solution أو foam', 1, 'الـ solutions والـ foams مناسبة للراس.'],
          ['Ointment تقيل', 0, 'مش عملي للشعر.']] },
        { q: 'بعد ما تحسّن، كيف نكمّل؟', o: [
          ['نناوب مع vitamin D analogue: calcipotriol من الإثنين للخميس وclobetasol من الجمعة للأحد', 1, 'أو calcipotriol الصبح وclobetasol بالليل.'],
          ['Clobetasol مرتين باليوم للأبد', 0, 'بنتحول لتناوب.']] }
      ],
      win: 'اللويحات خفّت وانضبط على التناوب.', miss: 'ضل على clobetasol لحاله فترة طويلة.', src: F + '72–74' },

    { id: 'dm7', w: 'derm', av: '👩', who: 'رنا، 30 سنة، psoriasis بالوجه والثنيات', story: 'عندها psoriasis على وجهها وتحت إبطها، وبتخطط للحمل. صاحبتها نصحتها بـ calcipotriene وtazarotene.',
      vit: {},
      chart: [['أماكن', 'الوجه · الإبط'], ['الخطة', 'حمل قريب']],
      steps: [
        { k: 1, q: 'شو بتوصي للوجه والثنيات؟', o: [
          ['Low potency steroid (hydrocortisone 2.5% أو desonide) أو topical calcineurin inhibitor', 1, 'الـ TCIs ما بتعمل atrophy ولا glaucoma، فآمنة للوجه والثنيات وحوالين العيون.'],
          ['Calcipotriene على الوجه', 0, 'عادةً ما بينحط هون لأنه بيعمل التهاب.'],
          ['Clobetasol', 0, 'قوي للجلد الرقيق.']] },
        { q: 'والـ tazarotene؟', o: [
          ['لا: pregnancy category X', 1, 'بالملف.'],
          ['آمن بالحمل', 0, 'category X.']] }
      ],
      win: 'تحسّنت بأمان.', miss: 'استعملت tazarotene.', src: F + '74–75' },

    { id: 'dm8', w: 'derm', av: '👨', who: 'أبو عصام، 55 سنة، psoriasis ساءت', story: 'الـ psoriasis ساءت فجأة. بلّش من شهرين propranolol للضغط، وبياخد ibuprofen للركبة، وعنده bipolar على lithium. ابن أخوه الصغير طلعله guttate psoriasis بعد التهاب حلق.',
      vit: {},
      chart: [['أدوية', 'Propranolol · Ibuprofen · Lithium'], ['الحالة', 'Flare']],
      steps: [
        { k: 1, q: 'أي أدويته ممكن تسوّء الـ psoriasis؟ اختار كلهم', many: 1, o: [
          ['Propranolol (beta-blocker)', 1, 'بالملف.'],
          ['Ibuprofen (NSAID)', 1, 'بالملف.'],
          ['Lithium', 1, 'بالملف.']] },
        { q: 'والطبيب بيفكّر بـ prednisone بالتم للـ flare؟', o: [
          ['مش منصوح: فايدته قصيرة، ووقفه المفاجئ بيسوّء المرض', 1, 'بالملف.'],
          ['أحسن حل', 0, 'لا.']] },
        { q: 'والـ guttate عند الولد؟', o: [
          ['Group A strep بيقدّح الـ guttate، وعلاجه بيساعد', 1, 'خصوصاً بالأطفال.'],
          ['ما إله علاقة بالالتهاب', 0, 'إله.']] }
      ],
      win: 'انراجعت أدويته وهديت.', miss: 'أخد prednisone وساءت بعد ما وقف.', src: F + '81–82' },

    { id: 'dm9', w: 'derm', av: '👦', who: 'عمر، 6 سنين، impetigo', story: 'قشور صفرا عسلية حوالين تمه وأنفه، بمنطقة صغيرة.',
      age: 'kid', vit: {},
      chart: [['التشخيص', 'Impetigo موضعي'], ['المساحة', 'صغيرة']],
      steps: [
        { q: 'أول إشي؟', o: [
          ['نشيل القشور بلطف بصابون antibacterial، وwet dressings للسميكة', 1, 'بالملف.'],
          ['نتركها', 0, 'لا.']] },
        { k: 1, q: 'شو العلاج؟', o: [
          ['Mupirocin ointment 3 مرات باليوم 3–5 أيام', 1, 'أو bacitracin، أو retapamulin مرتين 5 أيام.'],
          ['Oral antibiotic دايماً', 0, 'للشديد أو المنتشر.']] },
        { q: 'ولو كانت منتشرة؟', o: [
          ['Oral: first-generation cephalosporin أو dicloxacillin أو amoxicillin/clavulanate أو azithromycin', 1, 'بالملف.'],
          ['نفس المرهم بس أكتر', 0, 'المنتشر بدّه بالتم.']] }
      ],
      win: 'نشف الـ impetigo بأيام.', miss: 'انتشر.', src: F + '92' },

    { id: 'dm10', w: 'derm', av: '👨', who: 'أبو ماهر، 50 سنة، boil', story: 'دمّلة مؤلمة بتتموج بأعلى الفخد، 3 cm، بدون حرارة ولا cellulitis حواليها. بترجعله كل كم شهر.',
      vit: {},
      chart: [['الحجم', '3 cm'], ['حرارة', 'لا'], ['تكرار', 'بترجع']],
      steps: [
        { k: 1, q: 'شو أهم علاج؟', o: [
          ['Incision and drainage', 1, 'الأساس والأهم، مع تفكيك الـ loculations.'],
          ['مضاد بالتم بس', 0, 'الـ I&D هو الأساس.']] },
        { q: 'إيمتى بيحتاج مضاد بالتم؟ اختار كلهم', many: 1, o: [
          ['دمّلة بنص الوجه أو كتير دمامل', 1, 'بالملف.'],
          ['أكبر من 5 cm أو حواليها cellulitis أو حرارة', 1, 'بالملف.'],
          ['ضعف مناعة، أو صغير كتير أو كبير كتير بالعمر', 1, 'بالملف.']] },
        { q: 'وعشان ما ترجع (carrier)؟', o: [
          ['Mupirocin بالأنف مرتين باليوم 5 أيام + 4% chlorhexidine wash يومياً', 1, 'decolonization.'],
          ['Prednisone', 0, 'لا.']] }
      ],
      win: 'نظّفوها، وخلّص decolonization.', miss: 'رجعت.', src: F + '99–101' },

    { id: 'dm11', w: 'derm', av: '👨', who: 'أبو رامي، 60 سنة، cellulitis', story: 'رجله حمرا ودافية ومنفخة ومؤلمة، بدون صديد ولا علامات جهازية. وكمان مريض تاني عنده cellulitis حوالين قرحة سكري.',
      vit: {},
      chart: [['التشخيص', 'Cellulitis خفيف، غير صديدي'], ['علامات جهازية', 'لا']],
      steps: [
        { k: 1, q: 'كيف بتعالجه؟', o: [
          ['برا المستشفى بمضاد بالتم بيغطّي MSSA وstrep (penicillinase-resistant penicillin، cephalexin...)، لحوالي 5 أيام', 1, 'الخفيف outpatient، وممكن تطول المدة إذا ما تحسّن.'],
          ['تنويم وvancomycin IV', 0, 'هاد للشديد.']] },
        { q: 'شو كمان بتنصحه؟', o: [
          ['يرفع رجله على مخدة، ويريّحها، ونعالج السبب', 1, 'بيخفف الانتفاخ.'],
          ['يمشي كتير', 0, 'لا.']] },
        { q: 'والمريض اللي حوالين قرحة السكري؟', o: [
          ['Broad-spectrum IV، غالباً vancomycin أو linezolid (تغطية MRSA)', 1, 'بالملف.'],
          ['Cephalexin بالتم', 0, 'ما بيكفي.']] }
      ],
      win: 'خفّ الاحمرار.', miss: 'تأخر العلاج.', src: F + '108–109، 112، 114' },

    { id: 'dm12', w: 'derm', av: '👨', who: 'أبو نادر، 58 سنة، necrotizing fasciitis', story: 'جلد قاسي "زي الخشب" ووجع كبير. عمل debridement، والزراعة طلعت Group A strep.',
      vit: { t: 39.2, hr: 124, bp: [94, 58] },
      chart: [['التشخيص', 'Necrotizing fasciitis'], ['الزراعة', 'Group A Streptococcus']],
      steps: [
        { k: 1, q: 'شو الـ empiric regimen؟', o: [
          ['دوا من Group A (vancomycin أو linezolid أو daptomycin) + دوا من Group B (pip-tazo أو carbapenem أو ceftriaxone + metronidazole)', 1, 'بيغطّي aerobes وanaerobes وMRSA.'],
          ['Cefazolin لحاله', 0, 'مش كفاية.']] },
        { q: 'والزراعة Group A strep. شو بنضيف؟', o: [
          ['Clindamycin، أو high-dose penicillin IV + clindamycin', 1, 'مع GAS أو S. aureus أو Clostridium.'],
          ['ولا إشي', 0, 'بنضيف.']] },
        { q: 'إيمتى بنوقف المضاد؟ اختار كلهم', many: 1, o: [
          ['ما في حرارة لـ 48–72 ساعة', 1, 'بالملف.'],
          ['تحسّن، بدون وجع، وراح الـ wooden feel', 1, 'بالملف.'],
          ['ما عاد بدّه debridement', 1, 'بالملف.']] }
      ],
      win: 'تحسّن مع الجراحة والمضاد.', miss: 'وقف المضاد بدري.', src: F + '120، 122–123' },

    { id: 'dm13', w: 'derm', av: '🤰', who: 'هبة، حامل، syphilis', story: 'تشخّصت بـ secondary syphilis، وعندها حساسية penicillin. جوزها كان معها آخر شهرين.',
      vit: {},
      chart: [['التشخيص', 'Secondary syphilis'], ['حساسية', 'Penicillin'], ['الحمل', 'آه']],
      steps: [
        { q: 'شو العلاج القياسي للـ primary وsecondary وearly latent؟', o: [
          ['Benzathine penicillin G 2.4 million units IM جرعة وحدة', 1, 'بالملف.'],
          ['Benzathine أسبوعياً 3 أسابيع', 0, 'هاد للـ latent.']] },
        { k: 1, q: 'هي حامل وعندها حساسية penicillin. شو بتوصي؟', o: [
          ['Penicillin desensitization وبعدين penicillin', 1, 'الحامل بتنعالج بالـ penicillin بس.'],
          ['Doxycycline 14 يوم', 0, 'مش للحامل.'],
          ['Azithromycin 2 g', 0, 'الحامل ما تاخد azithromycin للـ syphilis.']] },
        { q: 'وجوزها؟', o: [
          ['المخالطة خلال آخر 90 يوم، فبيتعالج', 1, 'أكتر من 90 يوم: فحص ومتابعة.'],
          ['ما بدّه إشي', 0, 'بدّه.']] }
      ],
      win: 'انعملها desensitization وأخدت penicillin، وجوزها انعالج.', miss: 'أخدت doxycycline وهي حامل.', src: F + '146–148، 151' },

    { id: 'dm14', w: 'derm', av: '👨', who: 'شاب، 24 سنة، urethritis', story: 'Gonorrhea مع chlamydia. وزنه 75 kg. ومرته حامل، والطبيب بيسأل عنها كمان.',
      vit: {},
      chart: [['التشخيص', 'Gonococcal + chlamydial infection'], ['الوزن', '75 kg']],
      steps: [
        { k: 1, q: 'شو العلاج؟', o: [
          ['Ceftriaxone 500 mg IM (أقل من 150 kg) + doxycycline 100 mg مرتين 7 أيام', 1, 'حسب CDC، والـ doxycycline لأنه في chlamydia.'],
          ['Ceftriaxone لحاله', 0, 'في chlamydia كمان.'],
          ['Doxycycline لحاله', 0, 'ما بيغطّي الـ gonorrhea.']] },
        { q: 'ولو مرته حامل وطلعت عندها نفس الإشي؟', o: [
          ['Ceftriaxone + azithromycin 1 g جرعة وحدة بدل الـ doxycycline', 1, 'بالملف.'],
          ['نفس الـ doxycycline', 0, 'الحامل بتاخد azithromycin.']] }
      ],
      win: 'انعالجوا الاتنين صح.', miss: 'ضلت الـ chlamydia.', src: F + '154، 158' },

    { id: 'dm15', w: 'derm', av: '🤰', who: 'سارة، حامل، vaginal candidiasis', story: 'حكة وإفرازات بيضا، والتشخيص VVC. بتسأل عن حبة fluconazole وحدة زي ما أخدت قبل.',
      vit: {},
      chart: [['التشخيص', 'Vulvovaginal candidiasis'], ['الحمل', 'آه']],
      steps: [
        { k: 1, q: 'شو بتوصي؟', o: [
          ['Antifungal cream مهبلي (azole) لـ 7 أيام، بدون fluconazole', 1, 'ممنوع fluconazole للحامل.'],
          ['Fluconazole 150 mg حبة وحدة', 0, 'مش للحامل؛ الحبة الوحدة للـ VVC غير المعقّد (3 نوبات أو أقل بالسنة) عند غير الحامل.']] },
        { q: 'ولو كان عندها bacterial vaginosis كمان، بنعالج جوزها؟', o: [
          ['لا: الـ BV الوحيد اللي ما بدّه علاج للشريك', 1, 'والحامل بتاخد metronidazole أو clindamycin.'],
          ['آه دايماً', 0, 'مش بالـ BV.']] }
      ],
      win: 'تحسّنت بالكريم بأمان.', miss: 'أخدت fluconazole وهي حامل.', src: F + '173، 176–178' }
  );
})();
