/* «📒 قسم حالات المداواة 1» بطابق السنة الخامسة (2026-12-14). نفس شكل PD_HOSP_Y5 (شوف hospital-y5.js).
   كل الحالات من ملف حالات المادة (أسئلة حالات مع أجوبتها)، ورقم الصفحة بـ src هو رقم السلايد بالملف.
   اللي ما إله جواب مكتوب بالملف (مثل hyperkalemia مع acidosis، الفسفور، PTSD، الـ clozapine للانتحار) ما انحط.
   الربو والـ COPD بالملف ما انكرّروا لأن إلهم أقسام. */
(function () {
  var D = window.PD_HOSP_Y5 = window.PD_HOSP_Y5 || { wards: [], cases: [] };
  var F = 'حالات المداواة 1 · ص ';
  D.wards.push({ id: 'cs1', ar: 'المداواة 1', full: 'قسم حالات المداواة 1', ic: '📒', c: '#38bdf8', stars: 8, sub: 'حالات المداواة 1' });
  D.cases.push(
    { id: 'cs1a', w: 'cs1', av: '👦', who: 'كرم، 8 سنين، تشنج بالبيت', story: 'وقع وصار يرجف بإيديه ورجليه 2–3 دقايق، صحي بدون ما يتذكر، ورجع تشنج. الإسعاف وصلت وهو لسا بيتشنج.',
      age: 'kid', vit: { hr: 132, spo2: 92, rr: 26 },
      chart: [['الحالة', 'تشنجات متكررة بدون ما يصحى بينها'], ['المكان', 'البيت، الإسعاف عنده']],
      steps: [
        { k: 1, q: 'شو بتوصي الإسعاف يعطوه؟', o: [
          ['IV lorazepam', 1, 'للأطفال: IV lorazepam أو IV diazepam.'],
          ['IM phenytoin', 0, 'مش البداية.'],
          ['IM diazepam', 0, 'الملف بيوصي بالـ diazepam بالوريد، مش بالعضل.']] },
        { q: 'ولو ما في وريد؟', o: [
          ['IM midazolam', 1, 'المفضّل لما ما في IV.'],
          ['نستنى لحد المستشفى', 0, 'كل دقيقة بتفرق.']] }
      ],
      win: 'وقف التشنج بالطريق.', miss: 'تأخر العلاج وطوّل التشنج.', src: F + '51–52' },

    { id: 'cs1b', w: 'cs1', av: '👨', who: 'أبو مالك، 32 سنة، status epilepticus', story: 'أخد lorazepam 0.1 mg/kg بالطوارئ ولسا بيتشنج. صارلها 15 دقيقة.',
      vit: { hr: 128, spo2: 90, rr: 24 },
      chart: [['المدة', '15 دقيقة'], ['أخد', 'Lorazepam 0.1 mg/kg × 1']],
      steps: [
        { k: 1, q: 'شو بتوصي هلأ؟', o: [
          ['جرعة تانية من IV lorazepam', 1, 'أقل من 20 دقيقة يعني لسا بالمرحلة الأولى.'],
          ['IV phenobarbital loading', 0, 'مش هلأ.'],
          ['نستنى EEG', 0, 'ما بنأخر العلاج.']] },
        { q: 'كمّل يتشنج بعد lorazepam وfosphenytoin 20 mg PE/kg. شو هلأ؟', o: [
          ['Anesthetic dose: midazolam أو pentobarbital أو propofol', 1, 'صار refractory، والهدف نوقف النشاط الكهربائي بأسرع وقت.'],
          ['Lorazepam كمان مرة', 0, 'خلصت مرحلة البنزو.'],
          ['Hypothermia', 0, 'مش الخيار.']] },
        { q: 'شو أكتر إشي بيسوّء النتيجة بالـ GCSE؟', o: [
          ['طول مدة التشنج، خصوصاً فوق 60 دقيقة', 1, 'الوفيات 2.6% لـ 10–29 دقيقة، 19% فوق 30، و32% فوق 60.'],
          ['العمر تحت 60', 0, 'لا.']] }
      ],
      win: 'وقف التشنج بالـ ICU.', miss: 'طوّل التشنج وزاد الخطر.', src: F + '53–56، 61–62' },

    { id: 'cs1c', w: 'cs1', av: '👨', who: 'أبو حسن، 57 سنة، صرع', story: 'جاب نوبة طويلة بالبيت، وأخد lorazepam ووقفت. هو على Carbatrol 600 mg مرتين باليوم، وكل فحوصاته طبيعية.',
      vit: { hr: 90, bp: [134, 82] },
      chart: [['الدوا', 'Carbamazepine (Carbatrol) 600 mg BID'], ['النوبات', '2 بالشهر عادةً'], ['الفحوصات', 'LFT وCBC طبيعية']],
      steps: [
        { k: 1, q: 'شو أهم فحص بتقترحه؟', o: [
          ['مستوى الـ carbamazepine بالدم', 1, 'من أشيع أسباب الـ SE عند الكبار نزول مستوى الدوا، وبيبيّن الالتزام وإذا بدها تعديل جرعة.'],
          ['STAT EEG', 0, 'هو مشخّص صرع أصلاً.'],
          ['STAT MRI', 0, 'مش لازم هون.']] },
        { q: 'بدّه دوا تشنج إضافي هلأ؟', o: [
          ['لا: وقف بجرعة lorazepam وحدة', 1, 'بالملف.'],
          ['آه، loading phenytoin', 0, 'مش ضروري.']] }
      ],
      win: 'طلع المستوى قليل لأنه بينسى، وانحلّت.', miss: 'انعمله صور كتير ورجعت النوبة.', src: F + '57–58' },

    { id: 'cs1d', w: 'cs1', av: '👶', who: 'تيم، سنتين، أول تشنج', story: 'تشنج tonic-clonic. أهله بيقولوا ما عنده صرع، بس بياخد fluticasone spray وmontelukast وtheophylline وalbuterol وقت اللزوم. ما عنده حرارة.',
      age: 'baby', vit: { hr: 140, t: 37 },
      chart: [['الأدوية', 'Fluticasone · Montelukast · Theophylline · Albuterol PRN'], ['حرارة', 'لا']],
      steps: [
        { k: 1, q: 'شو أفيد فحص؟', o: [
          ['مستوى الـ theophylline', 1, 'الـ theophylline الزايد بيعمل تشنجات، وأي تشنج بدون صرع لازم نستبعد الأدوية.'],
          ['STAT EEG', 0, 'أول إشي نستبعد السبب الدوائي.'],
          ['LFT', 0, 'مش الأهم.']] }
      ],
      win: 'طلع المستوى عالي وانعدلت الجرعة.', miss: 'ما انفحص المستوى ورجع التشنج.', src: F + '59–60' },

    { id: 'cs1e', w: 'cs1', av: '👨', who: 'هاني، partial seizures', story: 'عنده تاريخ حصى كلى calcium phosphate، وعنده حساسية sulfa. الطبيب بيختار دوا صرع.',
      vit: { hr: 80, bp: [124, 78] },
      chart: [['حساسية', 'Sulfa'], ['تاريخ', 'حصى كلى calcium phosphate']],
      steps: [
        { k: 1, q: 'أي دوا أسوأ خيار إله؟', o: [
          ['Zonisamide', 1, 'ممنوع مع حساسية الـ sulfa، وإله خطر نادر لحصى الكلى.'],
          ['Lacosamide', 0, 'مش الأسوأ.'],
          ['Carbamazepine', 0, 'مش الأسوأ هون.'],
          ['Oxcarbazepine', 0, 'مش الأسوأ هون.']] }
      ],
      win: 'اختاروا دوا تاني بأمان.', miss: 'أخد zonisamide.', src: F + '63–64' },

    { id: 'cs1f', w: 'cs1', av: '👩', who: 'ريم، 35 سنة، schizophrenia', story: 'على olanzapine 15 mg من 6 شهور. تعبانة وعطشانة وبتبول كتير، والسكر الصايم 180. وكمان زاد وزنها.',
      vit: { hr: 88, bp: [130, 84] },
      chart: [['الدوا', 'Olanzapine 15 mg'], ['FBG', '180 mg/dL'], ['الوزن', 'زاد']],
      steps: [
        { k: 1, q: 'لو بدنا نبعد عن رفع السكر، شو أحسن بديل؟', o: [
          ['Aripiprazole', 1, 'أقل واحد بيرفع السكر.'],
          ['Quetiapine', 0, 'مش الأقل.'],
          ['نكمّل olanzapine', 0, 'هو سبب المشكلة.']] },
        { q: 'ولو المشكلة الرئيسية الوزن؟', o: [
          ['Ziprasidone', 1, 'الأقل بزيادة الوزن، والـ olanzapine الأعلى.'],
          ['Olanzapine', 0, 'الأعلى.'],
          ['Chlorpromazine', 0, 'مش الأقل.']] }
      ],
      win: 'تحوّلت ونزل السكر.', miss: 'ضلت على olanzapine والسكر طلع.', src: F + '75–78' },

    { id: 'cs1g', w: 'cs1', av: '👨', who: 'أبو زياد، 51 سنة، schizophrenia', story: 'نوبة حادة. جرّب risperidone 6 mg/day لـ 6 شهور وolanzapine 20 mg لـ 9 شهور وما نفعوا، والتزامه كان ممتاز.',
      vit: { hr: 92, bp: [128, 80] },
      chart: [['جرّب', 'Risperidone 6 mg × 6 شهور · Olanzapine 20 mg × 9 شهور'], ['الالتزام', 'ممتاز']],
      steps: [
        { k: 1, q: 'شو بتوصي؟', o: [
          ['Clozapine', 1, 'الأفعل للـ schizophrenia المقاومة بعد فشل antipsychotic-ين مختلفين.'],
          ['Haloperidol', 0, 'مش الحل للمقاومة.'],
          ['Quetiapine', 0, 'مش الحل للمقاومة.']] }
      ],
      win: 'تحسّن على clozapine.', miss: 'جرّب تالت عادي وما نفع.', src: F + '73–74' },

    { id: 'cs1h', w: 'cs1', av: '👩', who: 'سهى، bipolar', story: 'الطبيب بيسأل: إيمتى بنفكّر بـ antidepressant لمريضة bipolar؟',
      vit: { hr: 78 },
      chart: [['التشخيص', 'Bipolar disorder']],
      steps: [
        { k: 1, q: 'إيمتى؟', o: [
          ['بس وهي depressed فعلاً', 1, 'استعماله بدون اكتئاب بيزيد خطر التحوّل لـ mania.'],
          ['وهي مش مكتئبة بس عندها تاريخ اكتئاب', 0, 'بيزيد خطر الـ switch.'],
          ['وهي manic', 0, 'لا.']] }
      ],
      win: 'انعطى بس بفترة الاكتئاب.', miss: 'انقلبت mania.', src: F + '79–80' },

    { id: 'cs1i', w: 'cs1', av: '👴', who: 'أبو فريد، 70 سنة، Parkinson\'s', story: 'على carbidopa/levodopa 25/100 تلات مرات باليوم بس، والتزامه ممتاز. قبل الجرعة الجاية بساعتين بيصير بطيء.',
      vit: { hr: 74, bp: [130, 80] },
      chart: [['الدوا', 'Carbidopa/levodopa 25/100 TID'], ['الشكوى', 'بطء قبل الجرعة الجاية']],
      steps: [
        { q: 'شو هاد؟', o: [
          ['End-of-dose "wearing off"', 1, 'بداية الـ off قبل الجرعة الجاية.'],
          ['Dyskinesia', 0, 'هاي حركات لاإرادية.'],
          ['Freezing', 0, 'هاي رجليه بتعلق فجأة.']] },
        { k: 1, q: 'شو الخطوة الجاية؟', o: [
          ['نخلّي الـ carbidopa/levodopa 4 مرات باليوم', 1, 'مع تقدم المرض مدة الجرعة بتقصر، وقبل أي دوا زيادة أو جراحة.'],
          ['نزيد tolcapone', 0, 'مش قبل ما نزيد التكرار.'],
          ['جراحة', 0, 'بعدين.']] }
      ],
      win: 'صار يتحرك أحسن طول اليوم.', miss: 'انزاد دوا تاني بدون داعي.', src: F + '114–117' },

    { id: 'cs1j', w: 'cs1', av: '👴', who: 'أبو نبيل، 71 سنة، Parkinson\'s من 8 سنين', story: 'على pramipexole 1.5 mg تلات مرات وcarbidopa/levodopa 4 مرات. مرته بتقول صار يشوف عناكب وولاد بالبيت مش موجودين.',
      vit: { hr: 76, bp: [128, 78] },
      chart: [['الأدوية', 'Pramipexole 1.5 mg TID · Carbidopa/levodopa QID'], ['التشخيص', 'PD psychosis']],
      steps: [
        { k: 1, q: 'شو أول خطوة؟', o: [
          ['نقلّل جرعة الـ pramipexole', 1, 'نبلّش بتقليل أو توقيف الـ dopamine agonist.'],
          ['نزيد الـ levodopa', 0, 'بتزيد الهلاوس.'],
          ['نزيد الـ pramipexole', 0, 'بتزيد الهلاوس.']] },
        { q: 'لو كان على levodopa بس وكل ما نقلّلها تسوء الحركة، شو بنضيف للهلاوس؟', o: [
          ['Pimavanserin', 1, 'معتمد لـ psychosis بالـ PD.'],
          ['Haloperidol أو risperidone', 0, 'بيسكّروا D2 بقوة وبيسوّؤا الحركة.'],
          ['Ropinirole', 0, 'dopamine agonist بيزيد الهلاوس.']] }
      ],
      win: 'خفّت الهلاوس والحركة ضلت منيحة.', miss: 'انعطى haloperidol وتيبّس.', src: F + '118–119، 122–123' },

    { id: 'cs1k', w: 'cs1', av: '👨', who: 'أبو صالح، 63 سنة، Parkinson\'s', story: 'على rasagiline 1 mg وropinirole 4 mg تلات مرات. الجرعات الأعلى من ropinirole نيّمته. ما عنده wearing off ولا dyskinesia، بس بطيء ومتيبّس وبدّه تحسين.',
      vit: { hr: 72, bp: [126, 78] },
      chart: [['الأدوية', 'Rasagiline 1 mg · Ropinirole 4 mg TID'], ['الشكوى', 'بطء وتيبّس']],
      steps: [
        { k: 1, q: 'شو بتوصي؟', o: [
          ['نضيف carbidopa/levodopa', 1, 'الـ levodopa أقوى دوا، وكل مرضى PD رح يحتاجوه بالآخر.'],
          ['Entacapone', 0, 'ما بيشتغل بدون levodopa.'],
          ['Pramipexole', 0, 'هو أصلاً على dopamine agonist.'],
          ['DBS', 0, 'للـ fluctuations أو dyskinesia اللي ما استجابت.']] }
      ],
      win: 'تحسّنت حركته.', miss: 'ضل بطيء.', src: F + '120–121' },

    { id: 'cs1l', w: 'cs1', av: '👵', who: 'الحاجة أم يوسف، 87 سنة، Alzheimer\'s', story: 'على donepezil 5 mg من سنتين بدون أعراض جانبية، بس ذاكرتها نزلت كتير آخر شهور. كمان على warfarin وmetoprolol (AF) وlisinopril. بنتها بدها تعطيها ginkgo biloba.',
      vit: { hr: 64, bp: [138, 80] },
      chart: [['الأدوية', 'Donepezil 5 mg · Warfarin · Metoprolol · Lisinopril'], ['المقترح', 'Ginkgo biloba']],
      steps: [
        { k: 1, q: 'شو بتقول عن الـ donepezil؟', o: [
          ['ما وصلت للـ target: نجرّب 10 mg، ونراقب الـ bradycardia لأنها على metoprolol', 1, 'بالملف.'],
          ['5 mg هي الجرعة الصح', 0, 'ما انرفعت.'],
          ['نوقفه بسبب الـ AF', 0, 'مش ممنوع عليها.']] },
        { q: 'والـ ginkgo؟', o: [
          ['نبعد عنه: بيزيد خطر النزيف مع warfarin، وفايدته بالـ AD مش مثبتة', 1, 'بالملف.'],
          ['أحسن من donepezil', 0, 'لا.']] },
        { q: 'والضغط والـ AF؟', o: [
          ['نكمّل علاجهم: صحة الأوعية مهمة للدماغ', 1, 'الخرف ما بيلغي علاج القلب.'],
          ['ما عاد إلهم داعي', 0, 'غلط.']] }
      ],
      win: 'رفعوا الـ donepezil، وما أخدت ginkgo.', miss: 'نزفت من ginkgo مع warfarin.', src: F + '125–131' },

    { id: 'cs1m', w: 'cs1', av: '👴', who: 'أبو منير، 84 سنة، Alzheimer\'s شديد', story: 'الـ MMSE صار 8، ما بيقدر يعمل أغلب شغلاته، وأحياناً ما بيعرف أهله.',
      vit: { hr: 70, bp: [130, 76] },
      chart: [['MMSE', '8'], ['المرحلة', 'شديد']],
      steps: [
        { k: 1, q: 'أحسن علاج؟', o: [
          ['Donepezil 10 mg بالليل + memantine 5 mg مرتين', 1, 'أحسن خيار للـ AD الشديد.'],
          ['Memantine 10 mg بالليل لحاله من البداية', 0, 'الـ memantine بيبلّش 5 mg بالليل أسبوع، وبعدين 10 mg مرتين.']] },
        { q: 'شو بتحكي لأهله عن توقعات العلاج؟', o: [
          ['ممكن يأخّر التدهور الوظيفي، بس المرض رح يكمّل', 1, 'ولا علاج بيوقف تقدم الـ AD.'],
          ['الدمج بيوقف المرض', 0, 'لا.'],
          ['الذاكرة رح تتحسن بوضوح', 0, 'توقع غلط.']] }
      ],
      win: 'العيلة فاهمة الخطة.', miss: 'توقّعوا شفاء.', src: F + '132–134، 137–138' },

    { id: 'cs1n', w: 'cs1', av: '👵', who: 'أم عماد، 77 سنة، Alzheimer\'s جديد', story: 'تشخّصت من شهرين بـ MMSE 22، وبلّشت donepezil 5 mg. ابنها بيسأل: نضيف memantine؟',
      vit: { hr: 72, bp: [132, 80] },
      chart: [['MMSE', '22 (خفيف)'], ['الدوا', 'Donepezil 5 mg من شهرين']],
      steps: [
        { k: 1, q: 'شو جوابك؟', o: [
          ['لا: خفيف، ونفكّر نرفع الـ donepezil لـ 10 mg إذا متحمّلة', 1, 'الـ memantine ممكن مع تقدم المرض.'],
          ['آه، متوسط', 0, 'MMSE 22 خفيف.'],
          ['ممنوع نجمعهم أبداً', 0, 'بنجمعهم بالشديد.']] }
      ],
      win: 'رفعوا الـ donepezil بس.', miss: 'انضاف دوا بدون داعي.', src: F + '135–136' },

    { id: 'cs1o', w: 'cs1', av: '👨', who: 'شادي، 31 سنة، سكري نوع 1', story: 'من يوم ما بياكل عشان الاستفراغ، فوقّف الـ insulin. خمول وتلبّك ونفس سريع وريحة نفسه فواكه. البول فيه glucose وketones.',
      vit: { hr: 120, rr: 30, bp: [104, 66] },
      chart: [['ABG', 'pH 7.26 · PCO2 23 · HCO3 10'], ['Na / Cl', '140 / 100'], ['Glucose', '793 mg/dL']],
      steps: [
        { k: 1, q: 'شو اضطراب الـ acid-base؟', o: [
          ['Metabolic acidosis مع anion gap عالي (DKA)', 1, 'AG = 140 − (100 + 11) = 29.'],
          ['Metabolic acidosis بـ anion gap طبيعي', 0, 'الـ AG عالي.'],
          ['Metabolic alkalosis', 0, 'الـ pH أقل من 7.35.']] },
        { q: 'شو غلط بقراره؟', o: [
          ['وقّف الـ insulin لما بطّل ياكل', 1, 'هاد اللي ودّاه على DKA.'],
          ['ما في غلط', 0, 'في.']] }
      ],
      win: 'انعالج من الـ DKA، وفهم ما يوقف الـ insulin.', miss: 'رجع وقّف الـ insulin.', src: F + '36–37' },

    { id: 'cs1p', w: 'cs1', av: '👩', who: 'أم رائد، 44 سنة، إسهال شديد', story: 'جفاف متوسط وإسهال شديد من يومين. الكرياتينين صار 1.5 (كان 0.7).',
      vit: { hr: 112, bp: [98, 60] },
      chart: [['ABG', 'pH 7.31 · PCO2 28 · HCO3 16'], ['K', '3.1'], ['Na / Cl', '134 / 108']],
      steps: [
        { k: 1, q: 'عندها normal anion gap metabolic acidosis. شو العلاج؟', o: [
          ['نعالج السبب: سوائل (balanced crystalloid) وعلاج الإسهال، بدون bicarbonate', 1, 'الـ pH فوق 7.2 فما في داعي لـ IV sodium bicarbonate.'],
          ['نعوّض كل نقص الـ bicarbonate IV بأول 24 ساعة', 0, 'مش داعي.'],
          ['Bicarbonate بالتم', 0, 'مش داعي.']] }
      ],
      win: 'رجعت الأرقام بالسوائل.', miss: 'أخدت bicarbonate بدون داعي.', src: F + '34–35' },

    { id: 'cs1q', w: 'cs1', av: '👵', who: 'أم شريف، 77 سنة، heart failure', story: 'وقت كورونا صارت تاكل معلبات وأكل جاهز. رجليها منفخة وتعبانة. من 5 أيام ضاعفت الـ furosemide لمرتين باليوم. وكمان على metoprolol وlisinopril.',
      vit: { hr: 88, bp: [142, 84], k: 3 },
      chart: [['ABG', 'pH 7.51 · PCO2 48 · HCO3 40'], ['K / Cl', '3 / 91'], ['Urine Cl', '<10']],
      steps: [
        { k: 1, q: 'شو الاضطراب؟', o: [
          ['Saline-responsive metabolic alkalosis من زيادة الـ furosemide', 1, 'الـ pH فوق 7.45، والـ HCO3 عالي، والـ urine chloride أقل من 10.'],
          ['Saline-resistant metabolic alkalosis', 0, 'الـ urine Cl أقل من 10 يعني responsive.'],
          ['Respiratory alkalosis', 0, 'الأساس metabolic.']] },
        { q: 'مريض تاني على prednisone عالي الجرعة بعد زراعة نخاع. شو ممكن يعمله الكورتيزون؟', o: [
          ['Saline-resistant metabolic alkalosis', 1, 'زيادة mineralocorticoid بتفقد H وK بالكلية.'],
          ['Anion gap acidosis', 0, 'لا.']] }
      ],
      win: 'انعدّل الـ furosemide.', miss: 'ضلت تاخد الجرعة المضاعفة.', src: F + '38–41' },

    { id: 'cs1r', w: 'cs1', av: '👨', who: 'أبو كمال (KL)، 68 سنة، سكري', story: 'سكري غير مضبوط من زمان، ودخل بـ pneumonia. ضغطه 170/92، والمقيم بيسأل عن دوا ضغط لازم نتجنبه.',
      vit: { hr: 94, bp: [170, 92], k: 5.4 },
      chart: [['ABG', 'pH 7.30 · PCO2 34 · HCO3 15'], ['Na / Cl', '135 / 116'], ['K', '5.4']],
      steps: [
        { q: 'شو الاضطراب؟', o: [
          ['Metabolic acidosis بـ anion gap طبيعي', 1, 'AG = 135 − (116 + 15) = 4.'],
          ['Respiratory alkalosis', 0, 'الـ pH أقل من 7.35.']] },
        { k: 1, q: 'أي دوا ضغط نتجنب؟', o: [
          ['Enalapril', 1, 'عنده نقص أو مقاومة aldosterone مع hyperkalemia، والـ ACEI بيزيد البوتاسيوم.'],
          ['Amlodipine', 0, 'ما بيأثر على RAAS.'],
          ['Hydralazine', 0, 'ما بيأثر على RAAS.']] }
      ],
      win: 'اختاروا دوا ضغط ما بيرفع البوتاسيوم.', miss: 'أخد enalapril وطلع البوتاسيوم.', src: F + '30–33' },

    { id: 'cs1s', w: 'cs1', av: '👩', who: 'أم باسل، سرطان رئة', story: 'كالسيوم 12.2 بدون أعراض، والكلية سليمة (GFR >60). الطبيب بدّه دوا بيمنع ارتشاف العظم.',
      vit: { hr: 84, bp: [124, 76] },
      chart: [['Ca', '12.2 mg/dL'], ['SCr', '0.9'], ['eGFR', '>60']],
      steps: [
        { k: 1, q: 'شو بتوصي؟', o: [
          ['Pamidronate (bisphosphonate)', 1, 'الخط الأول لـ hypercalcemia of malignancy.'],
          ['Calcitonin', 0, 'بيصير إله tachyphylaxis.'],
          ['Prednisone', 0, 'بطيء وأعراضه كتير.'],
          ['Denosumab', 0, 'خيار منيح لما الكلية ضعيفة، وكليتها سليمة.']] }
      ],
      win: 'نزل الكالسيوم.', miss: 'أخدت calcitonin وما ضل مفعوله.', src: F + '18–19' },

    { id: 'cs1t', w: 'cs1', av: '👨', who: 'أبو وائل، 52 سنة، sepsis بالـ ICU', story: 'الكرياتينين طلع من 0.9 لـ 1.9 بـ 24 ساعة، والبول 100 mL/hr آخر 6 ساعات (80 kg). الصيدلي بيسأل كمان عن السوائل لمنع AKI عند مريض تاني.',
      vit: { hr: 110, bp: [96, 58], cr: 1.9 },
      chart: [['SCr', '0.9 → 1.9'], ['UOP', '100 mL/hr (1.25 mL/kg/hr)'], ['Urinalysis', 'Epithelial cells · granular casts · WBC']],
      steps: [
        { k: 1, q: 'أي KDIGO stage؟', o: [
          ['Stage II: الكرياتينين زاد 2–2.9 ضعف', 1, 'البول ما بيحقق أي stage، وبناخد المعيار اللي بيعطي أسوأ تشخيص.'],
          ['Stage I', 0, 'الزيادة أكتر.'],
          ['Stage III', 0, 'مش 3 أضعاف.']] },
        { q: 'أي سوائل خط أول لمنع AKI؟', o: [
          ['Isotonic: 0.9% saline أو balanced (Plasmalyte)', 1, 'الـ hypotonic بتروح جوا الخلايا، والـ 20% albumin لمرضى cirrhosis أو nephrotic.'],
          ['0.45% saline', 0, 'hypotonic.'],
          ['20% albumin', 0, 'لحالات محددة.']] }
      ],
      win: 'انصنّف صح، وأخد سوائل isotonic.', miss: 'انعطى hypotonic.', src: F + '4–5، 8–9' }
  );
})();
