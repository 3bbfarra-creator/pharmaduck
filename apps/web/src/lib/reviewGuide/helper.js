/* «عندك سؤال؟» — the «؟» helper of the graduation-project guide (2026-12-05, owner's request, points 1–4):
   1. the questions it opens with follow the screen the student is on (step + question), not only the step, and some
      answers read the project (its type, method, team, deadline);
   2. an answer can carry «ودّيني»: it opens the step and question where the thing is done;
   3. ~80 questions, and a search that copes with spoken Arabic, spelling slips and English terms;
   4. no dead end: «ابعت السؤال» sends what was not answered (no name) and «انسخ رسالة للمشرف» writes it for the
      supervisor (ReviewGuidePage.jsx, Helper).
   Each entry: id · k extra words to match · q the question · a the answer (text, or a function of the context)
   · go {step, part} where it is done (part = the start of the question's title) · when(c) shown only if true. */
import { REVIEW_TYPES, FRAMEWORKS, methodOf, isExp } from './types.js';
import { teamOf } from './checks.js';

export function helperCtx(st) {
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  const MO = methodOf(st);
  const team = teamOf(st);
  const days = st.deadline ? Math.ceil((new Date(st.deadline + 'T23:59:59') - new Date()) / 86400000) : null;
  return { st, type, T, MO, team, days, set: !!st.type, exp: isExp(type) };
}

const APPRAISE = { required: 'مطلوب', optional: 'اختياري', none: 'مش مطلوب' };

export const FAQ = [
  /* ---------- بحثك ---------- */
  { id: 'sysvsscop', rev: true, k: 'فرق systematic scoping نوع استكشافية difference سستماتيك سيستماتيك سكوبنج سكوبينج', q: 'شو الفرق بين systematic وscoping؟', a: 'الـ systematic بتجاوب سؤال ضيّق وبتحكم على الأدلة، ومعها تقييم جودة. الـ scoping بترسم خريطة لموضوع واسع: شو انعمل، وين، وكيف، ووين الفجوات. وما بتحكم مين أحسن.', go: { step: 'project', part: 'شو نوع بحثك' } },
  { id: 'type_pick', k: 'نوع مش عارف اختار بحثي review type', q: 'مش عارف شو نوع بحثي؟', a: 'بسؤال «شو نوع بحثك؟» اضغط «ساعدني أختار» وجاوب على كم سؤال، والأداة بتقترح النوع. وأكّد مع مشرفك قبل ما تكمّل.', go: { step: 'project', part: 'شو نوع بحثك' } },
  { id: 'jbi', k: 'jbi جي بي اي منهجية methodology manual joanna briggs', q: 'شو يعني نتبع JBI؟', a: 'JBI مؤسسة عندها منهجية لكل نوع مراجعة (JBI Manual for Evidence Synthesis): كيف تكتب البروتوكول، كيف تصيغ السؤال، وقائمة تقييم لكل تصميم دراسة. «نتبع JBI» يعني نمشي على خطواتها ونذكرها بالـ methods.', go: { step: 'project', part: 'شو المنهجية' } },
  { id: 'method_which', k: 'منهجية اختار اي methodology cochrane arksey', q: 'أي منهجية أختار؟', a: (c) => c.set ? `بمشروعك (${c.T.ar}) المختارة هلأ «${c.MO.M.name}». إذا مشرفك ما حدّد، خلّيها. إذا حدّد غيرها، اختارها من القائمة، أو «غيرها» واكتب اسمها.` : 'اختار نوع بحثك أول، وبعدها بتطلعلك المنهجيات المناسبة إله. إذا مشرفك ما حدّد، خلّي المقترحة.', go: { step: 'project', part: 'شو المنهجية' } },
  { id: 'title', k: 'عنوان title صياغة اكتب', q: 'كيف أكتب العنوان؟', a: 'المفاهيم الأساسية، وبعد النقطتين نوع المراجعة. مثال: «SGLT2 Inhibitors and Heart Failure Hospitalization in Type 2 Diabetes: A Systematic Review». خطوة السؤال بتقترحلك عنوان من أجزاء سؤالك.', go: { step: 'project', part: 'شو عنوان بحثك' } },
  { id: 'howlong', k: 'وقت قديش مده بياخد شهر شهور time long', q: 'قديش بياخد وقت؟', a: (c) => `${c.set ? `${c.T.ar} لمشروع تخرج بتاخد تقريباً ${c.T.months} شهور.` : 'المراجعة السردية ٢–٣ شهور، والمنهجية ٤–٦.'}${c.days != null ? (c.days >= 0 ? ` باقيلك ${c.days} يوم للتسليم، وخطوة «المعايير» فيها خطة أيام.` : ' موعد التسليم اللي حاطه فات.') : ' حط موعد التسليم، والأداة بتوزّع الأيام على المراحل.'}`, go: { step: 'project', part: 'إيمتى التسليم' } },
  { id: 'team_split', k: 'نوزع نقسم فريق مجموعه زملائي شباب شغل team divide', q: 'كيف نوزّع الشغل بيننا؟', a: (c) => (c.team >= 3 ? `أنتو ${c.team}: ` : '') + 'الفرز والاستخراج: كل سجل بيمرّ على اثنين كل واحد لحاله. الكتابة: كل قسم لواحد، وواحد بيقرا الكل بالآخر ويوحّد الأسلوب. بخطوة الكتابة في اقتراح «مين بيكتب شو».', go: { step: 'write', part: 'بأي ترتيب' } },
  { id: 'alone', k: 'لحالي وحدي لوحدي شخص واحد alone single reviewer', q: 'شغّال لحالي، بزبط؟', a: (c) => (c.T.reviewers > 1 ? `${c.T.ar} بتطلب اثنين يفرزوا كل واحد لحاله. إذا إنت لحالك، اطلب من زميل أو المشرف يفرز جزء (مثلاً ٢٠٪) ويقارن معك، واكتب هاد بالـ methods والـ limitations.` : 'آه، نوعك بيزبط بمراجع واحد. بس اطلب من حدا يراجع جزء من قراراتك لو بتقدر.'), go: { step: 'project', part: 'إيمتى التسليم' } },
  { id: 'supervisor', k: 'مشرف دكتور الدكتور supervisor اوريه ابعت', q: 'شو أوريه للمشرف بالأول؟', a: 'صفحة وحدة: السؤال، نوع المراجعة، المعايير، جملة البحث، وعدد النتائج بـ PubMed. «نزّل ملف Word للمشرف» (من ⋯ بالخريطة) بيجمعلك كل هاد.', go: { step: 'write', part: 'ملف مشروعي' } },
  { id: 'ai', k: 'ذكاء اصطناعي ai chatgpt claude شات', q: 'بقدر أستعمل الذكاء الاصطناعي؟', a: 'اسأل مشرفك عن سياسة الجامعة. استعماله لتفهم مفهوم أو تحسّن اللغة إشي، وإنه يكتبلك المشروع أو يطلّعلك مراجع إشي تاني. المراجع اللي بيطلّعها كثير منها مش موجودة أصلاً، فارجع لكل مرجع بنفسك.' },
  { id: 'plagiarism', k: 'سرقة plagiarism اقتباس paraphrase نقل نسخ', q: 'كيف أتجنب السرقة الأدبية؟', a: 'اكتب بكلامك بعد ما تفهم، وحط المرجع حتى لو أعدت الصياغة. الاقتباس الحرفي بين علامتين وقليل. افحص الملف بأداة الجامعة قبل التسليم.' },
  { id: 'save_where', k: 'وين بينحفظ حفظ شغلي جهاز تاني موبايل لابتوب نقل نسخه احتياطيه backup', q: 'وين بينحفظ شغلي؟', a: 'على هاد الجهاز وهاد المتصفح بس. لتنقله: بخطوة الكتابة ← «ملف مشروعي» ← «نسخة احتياطية»، وعلى الجهاز التاني «استرجع نسخة».', go: { step: 'write', part: 'ملف مشروعي' } },
  { id: 'reset', k: 'مشروع جديد امسح ابدا من جديد reset', q: 'كيف أبلّش مشروع جديد؟', a: 'من الخريطة ← ⋯ ← «ابدأ مشروع جديد». بيمسح كل شي على هالجهاز، فنزّل نسخة احتياطية قبل إذا بدك ترجعله.' },

  /* ---------- السؤال ---------- */
  { id: 'question_form', rev: true, k: 'سؤال صياغة اصيغ question اكتب', q: 'كيف أصيغ سؤالي؟', a: 'بإطار بيقسمه لقطع: PICO للعلاج، PEO للخطر، PCC للـ scoping، SPIDER أو PICo للتجارب، CoCoPop للانتشار. خطوة «السؤال» بتمشي معك خانة خانة، وبتعبّيها من عنوانك.', go: { step: 'question', part: 'عبّي أجزاء' } },
  { id: 'fw_which', k: 'اطار framework pico pcc spider peo cocopop مناسب', q: 'أي إطار مناسب لسؤالي؟', a: (c) => `${c.set ? `لنوعك (${c.T.ar}): ${c.T.fw.map((f) => `${FRAMEWORKS[f].name} (${FRAMEWORKS[f].kind})`).join('، ')}. ` : ''}القاعدة: دوا أو تدخّل ← PICO. خطر أو تعرّض ← PEO. نسبة انتشار ← CoCoPop. خريطة موضوع ← PCC. تجارب الناس ← SPIDER أو PICo.`, go: { step: 'question', part: 'عبّي أجزاء' } },
  { id: 'pico_c', k: 'مقارنه comparison comparator c ما في مقارنه placebo', q: 'شو أكتب بالمقارنة (C) إذا ما في مقارنة؟', a: 'اكتب usual care أو placebo أو «no comparator». المقارنة اختيارية بكثير من المراجعات، والإطار بيضل PICO.', go: { step: 'question', part: 'عبّي أجزاء' }, when: (c) => !c.set || c.T.fw.includes('pico') },
  { id: 'pcc_parts', k: 'concept context فرق مفهوم سياق pcc', q: 'شو الفرق بين Concept وContext؟', a: 'Population = مين. Concept = الفكرة اللي بدك ترسم خريطتها (تدخّلات، أدوار، تجارب). Context = وين أو بأي ظرف (صيدليات المجتمع، دول نامية، مستشفيات).', go: { step: 'question', part: 'عبّي أجزاء' }, when: (c) => !c.set || c.type === 'scr' },
  { id: 'too_broad', k: 'واسع كبير عام broad ضيق اضيق', q: 'سؤالي واسع كتير؟', a: 'علاماته: آلاف النتائج بـ PubMed، أو كلمات عامة متل «effect of drugs». ضيّقه بالفئة (عمر، مرض)، أو المكان، أو نوع الدراسة. خطوة البحث بتحكيلك إذا العدد كثير.', go: { step: 'question', part: 'عبّي أجزاء' } },
  { id: 'too_narrow', k: 'قليل ما لقيت دراسات كفايه narrow وسع اوسع', q: 'إذا ما لقيت دراسات كفاية؟', a: 'وسّع: شيل مفهوم (غالباً النتيجة أو المقارنة)، زيد مرادفات، وسّع السنين، أو زيد قاعدة بيانات. إذا ضل قليل، ممكن يصير scoping. واحكي مع المشرف.', go: { step: 'search', part: 'بحثك جاهز' } },
  { id: 'spell_fail', k: 'املاء فحص ما زبط خطا spelling pubmed نت', q: 'فحص الإملاء ما زبط؟', a: 'الفحص بيسأل PubMed مباشرة، فبده نت. جرّب كمان مرة بعد شوي. واكتب الكلمات بالإنجليزي متل ما بتنكتب بالمقالات.', go: { step: 'question', part: 'هاد سؤالك' } },

  /* ---------- المعايير والبروتوكول ---------- */
  { id: 'crit_how', rev: true, k: 'معايير ادخال استبعاد inclusion exclusion criteria مين بيدخل', q: 'كيف أكتب معايير الإدخال والاستبعاد؟', a: 'من أجزاء سؤالك: كل جزء بيصير معيار (الفئة، التدخّل، النتيجة)، وزيد نوع الدراسة واللغة والسنين. الاستبعاد مش عكس الإدخال؛ هو الحالات اللي بدك تشيلها (حيوانات، مراجعات، ملخصات مؤتمرات).', go: { step: 'criteria', part: 'مين بيدخل' } },
  { id: 'lang', rev: true, k: 'لغه انجليزي عربي language english', q: 'بقدر أحصر البحث بالإنجليزي؟', a: 'مسموح، بس اكتبها بالـ limitations. إذا موضوعك محلي وبتقرا عربي، ضيف العربي.', go: { step: 'criteria', part: 'مين بيدخل' } },
  { id: 'years', rev: true, k: 'سنين سنوات سنه years date من لحد', q: 'أي سنين أختار؟', a: 'سبب واضح أحسن من رقم عشوائي: من أول ما الدوا انعتمد، أو من آخر مراجعة على نفس الموضوع، أو آخر ١٠ سنين لموضوع بيتغيّر بسرعة. اكتب السبب بخانة «ليش هاي السنين؟».', go: { step: 'criteria', part: 'أي سنين' } },
  { id: 'protocol_what', k: 'بروتوكول protocol خطه شو هو', q: 'شو هو البروتوكول؟', a: (c) => `خطة المراجعة قبل ما تبلش: السؤال، المعايير، قواعد البيانات، جملة البحث، وطريقة الفرز والتقييم والتحليل. بيمنعك تغيّر الشروط بعد ما تشوف النتائج.${c.set && c.T.reg ? ` لنوعك بينسجّل على ${c.T.reg}${c.T.regOptional ? ' (مستحسن مش إجباري)' : ''}.` : ''}`, go: { step: 'criteria', part: 'البروتوكول' } },
  { id: 'prospero', rev: true, k: 'prospero تسجيل registration بسجل اسجل سجل', q: 'لازم أسجّل البروتوكول؟', a: 'للمراجعة المنهجية: مستحسن جداً على PROSPERO (مجاني، قبل ما تبلش الفرز). PROSPERO ما بيقبل الـ scoping، فهدول بينسجّلوا على OSF. إذا ما سجّلت، اذكرها بالـ methods.', go: { step: 'criteria', part: 'البروتوكول' }, when: (c) => !c.set || c.T.reg === 'PROSPERO' },
  { id: 'osf', rev: true, k: 'osf تسجيل scoping بروتوكول protocol template', q: 'لازم أسجّل بروتوكول الـ scoping؟', a: 'JBI بتطلب بروتوكول مكتوب قبل البحث. التسجيل مستحسن، والأشهر للـ scoping هو OSF لأنه PROSPERO ما بيقبلها.', go: { step: 'criteria', part: 'البروتوكول' }, when: (c) => !c.set || c.type === 'scr' },
  { id: 'time_plan', k: 'خطه وقت ايام plan schedule جدول', q: 'كيف بتنحسب خطة الوقت؟', a: 'الأداة بتوزّع الأيام من اليوم لموعد التسليم على المراحل حسب نوعك، وبتحذّرك إذا الوقت قليل. الموعد بتعدّله بخطوة «بحثك».', go: { step: 'criteria', part: 'خطة الوقت' } },

  /* ---------- البحث ---------- */
  { id: 'mesh', k: 'mesh ميش مصطلح keywords كلمات مفتاحيه', q: 'شو هي MeSH؟', a: 'قاموس PubMed الرسمي: كل مقال بيتعلّم بمصطلحات موحّدة. البحث بـ MeSH بيجيب المقالات حتى لو الكاتب استعمل كلمة تانية. الأحسن تدمجه مع كلمات حرّة بـ OR، والأداة بتعمل هاد لحالها.', go: { step: 'search', part: 'كلمات البحث' } },
  { id: 'tiab', k: 'tiab mh mesh terms اقواس شو يعني', q: 'شو يعني [tiab] و[mh]؟', a: '[tiab] = الكلمة بالعنوان أو الملخص. [mh] = مصطلح MeSH. الاثنين مع بعض بـ OR أحسن: الـ MeSH بيجيب المقالات المصنّفة، والـ tiab بيجيب الجديدة اللي لسا ما انصنّفت.', go: { step: 'search', part: 'بحثك جاهز' } },
  { id: 'and_or', k: 'and or not ربط boolean', q: 'متى بستعمل AND ومتى OR؟', a: 'OR بين المرادفات (نفس المفهوم) وبتوسّع. AND بين المفاهيم المختلفة وبتضيّق. مثال: (diabetes OR T2DM) AND (metformin OR glucophage).', go: { step: 'search', part: 'بحثك جاهز' } },
  { id: 'star', k: 'نجمه truncation * جذر', q: 'شو بتعمل النجمة *؟', a: 'بتجيب كل الكلمات اللي بتبلش بنفس الجذر: pharmacist* = pharmacist, pharmacists. لا تقصّرها كثير: pharm* بتجيب pharmacy وpharmacology وكل شي.', go: { step: 'search', part: 'كلمات البحث' } },
  { id: 'synonyms', k: 'مرادفات synonyms كلمات تانيه terms اقترح', q: 'من وين بجيب مرادفات؟', a: 'زر «اقترح أكثر» بيقرا عناوين مقالات قريبة من موضوعك. كمان: الـ entry terms بصفحة MeSH، والكلمات المفتاحية بمقالات قريبة.', go: { step: 'search', part: 'كلمات البحث' } },
  { id: 'too_many', k: 'نتائج كثير كتير الاف many results بزياده', q: 'طلعلي نتائج كثير، شو أعمل؟', a: (c) => `زيد مفهوم بـ AND، استعمل فلتر السنين أو نوع الدراسة، وحط العبارات بين علامتين. لنوعك، لحد ${(c.type === 'scr' || c.type === 'nr' ? 6000 : c.type === 'ur' ? 1500 : 3000).toLocaleString('en')} نتيجة بـ PubMed رقم منطقي.`, go: { step: 'search', part: 'بحثك جاهز' } },
  { id: 'too_few', k: 'صفر قليل zero ما طلع نتائج few', q: 'طلعلي نتائج قليلة أو صفر؟', a: 'شيل المفهوم الأقل أهمية، زيد مرادفات واختصارات، استعمل النجمة، وتأكد من الإملاء. «صفر» غالباً معناها عبارة طويلة بين علامتين، أو مفاهيم كثير بـ AND.', go: { step: 'search', part: 'بحثك جاهز' } },
  { id: 'db', k: 'قواعد بيانات قاعده databases داتابيس وين ابحث scopus pubmed مجاني europe embase', q: 'بأي قواعد بيانات لازم أبحث؟', a: 'على الأقل اثنتين، وكلهم مجانيين: PubMed الأساس، وEurope PMC بيغطي أكثر منه، وCochrane Library للتجارب. Google Scholar كإضافة. إذا الجامعة عندها Scopus أو Embase، ضيفهم.', go: { step: 'search', part: 'وين كمان' } },
  { id: 'scholar', k: 'google scholar جوجل سكولار', q: 'بقدر أعتمد على Google Scholar؟', a: 'كمصدر إضافي آه، كأساسي لأ: نتائجه ما بتتكرر بنفس الشكل، وفلاتره محدودة. افحص أول ١٠٠–٢٠٠ نتيجة واذكر هاد بالـ methods.', go: { step: 'search', part: 'وين كمان' } },
  { id: 'grey', k: 'grey literature رماديه رسائل تقارير who', q: 'شو هي الأدبيات الرمادية؟', a: 'أبحاث مش منشورة بمجلات: رسائل ماجستير، تقارير منظمات (WHO)، مؤتمرات، سجلات تجارب (ClinicalTrials.gov). بتقلّل انحياز النشر، وبالـ scoping مهمة.', go: { step: 'search', part: 'وين كمان' } },
  { id: 'filters', k: 'فلاتر فلتر filters limit سنين لغه نوع', q: 'أستعمل فلاتر PubMed؟', a: 'السنين واللغة آه إذا هم بمعاييرك. فلاتر نوع الدراسة (متل RCT) بحذر، لأنها بتعتمد على تصنيف ممكن يكون ناقص. اكتب كل فلتر بالـ methods.', go: { step: 'search', part: 'بحثك جاهز' } },
  { id: 'export', k: 'نزل تنزيل export صدر نتائج ris nbib ملف', q: 'كيف أنزّل نتائج البحث؟', a: 'PubMed: Send to ← Citation manager ← Create file. Europe PMC: Export ← RIS. Cochrane: Export selected citation(s) ← RIS. وبعدين ارفعهم على Rayyan.', go: { step: 'search', part: 'سجّل الأرقام' } },
  { id: 'search_date', k: 'تاريخ البحث date اعيد البحث update', q: 'ليش لازم أسجّل تاريخ البحث؟', a: 'لأنه قواعد البيانات بتزيد كل يوم، والـ PRISMA والـ methods بيطلبوا تاريخ آخر بحث. إذا طوّلت أكثر من ٦ شهور، أعد البحث قبل التسليم.', go: { step: 'search', part: 'سجّل الأرقام' } },
  { id: 'search_appendix', k: 'جمله البحث وين احطها appendix ملحق strategy', q: 'وين بحط جملة البحث بالمشروع؟', a: 'الجملة الكاملة لكل قاعدة بتنحط بملحق (Appendix). بالـ methods بتذكر القواعد والتاريخ وإنه الجمل بالملحق. ملف Word للمشرف فيه كل الجمل.' },
  { id: 'snowball', rev: true, k: 'مراجع الدراسات citation chasing snowball cited by يدوي', q: 'شو يعني أدوّر بمراجع الدراسات؟', a: 'بعد ما تختار دراساتك، افحص قائمة مراجعها، ومين استشهد فيها (Cited by بـ Google Scholar). اللي بتلاقيه بينحط بـ PRISMA تحت «مصادر ثانية».', go: { step: 'screen', part: 'ليش استبعدت' } },

  /* ---------- الفرز وPRISMA ---------- */
  { id: 'dup', rev: true, k: 'مكرر مكررات duplicate حذف zotero rayyan دوبليكيت', q: 'كيف أحذف المكرر؟', a: 'ارفع ملفات كل القواعد على Rayyan (مجاني)، واضغط Detect duplicates وراجع اللي طلع. عددهم بتحطه بـ «المكرر اللي انحذف».', go: { step: 'screen', part: 'قبل الفرز' } },
  { id: 'rayyan', rev: true, k: 'rayyan ريان رايان فرز screening برنامج موقع', q: 'شو هو Rayyan؟', a: 'موقع مجاني (rayyan.ai) لفرز الدراسات: بترفع النتائج، وبتفرز بـ Include / Exclude / Maybe، وكل واحد ما بيشوف قرار التاني (Blind) لحد ما تخلصوا وتقارنوا.', go: { step: 'screen', part: 'قبل الفرز' } },
  { id: 'two_reviewers', rev: true, k: 'اثنين reviewers زميل مستقل double', q: 'لازم اثنين يفرزوا؟', a: (c) => (c.set && c.T.reviewers < 2 ? `${c.T.ar} بتسمح بمراجع واحد، بس مراجع تاني لجزء من السجلات بيقوّي الشغل.` : 'آه، بالمراجعات المنهجية والاستكشافية: كل سجل بيفرزه اثنين كل واحد لحاله، وبعدين بتقارنوا. هاد بيقلّل الاستبعاد بالغلط.'), go: { step: 'screen', part: 'فرز العنوان' } },
  { id: 'disagree', rev: true, k: 'اختلفنا اختلفت خلاف conflict اتفاق زميلي', q: 'إذا اختلفنا أنا وزميلي بالفرز؟', a: 'بتقارنوا بعد ما تخلصوا (Rayyan بيبيّن الخلافات)، وبتحلّوها بالنقاش. إذا ما اتفقتوا، بيحسم شخص تالت أو المشرف. واكتب هاد بالـ methods.', go: { step: 'screen', part: 'فرز العنوان' } },
  { id: 'pilot', rev: true, k: 'نجرب pilot تجربه معايير فاهمين نفس الشي', q: 'كيف نتأكد إنا فاهمين المعايير نفس الشي؟', a: 'افرزوا أول ٢٠–٥٠ سجل سوا (pilot)، قارنوا القرارات، ووضّحوا المعايير قبل ما تكمّلوا. هاد بيوفّر خلافات كثير.', go: { step: 'screen', part: 'قبل الفرز' } },
  { id: 'maybe', rev: true, k: 'مش متاكد ادخل maybe شك الدراسه', q: 'مش متأكد إذا أدخل الدراسة؟', a: 'بالعنوان والملخص: خلّيها للنص الكامل. بالنص الكامل: ارجع لمعاييرك حرفياً، وإذا ضل الشك اسأل زميلك أو المشرف. الاستبعاد بالغلط أسوأ من القراءة الزيادة.', go: { step: 'screen', part: 'فرز العنوان' } },
  { id: 'reasons', rev: true, k: 'سبب اسباب استبعاد reasons exclusion', q: 'شو أكتب كسبب للاستبعاد؟', a: 'سبب رئيسي واحد لكل دراسة، بنفس كلمات معاييرك: Wrong population، Wrong outcome، Wrong study design… هاد بالنص الكامل بس؛ العنوان والملخص بيكفيهم رقم.', go: { step: 'screen', part: 'ليش استبعدت' } },
  { id: 'fulltext', rev: true, k: 'نص كامل full text paywall فل تكست pdf ما قدرت اجيب', q: 'ما قدرت أجيب النص الكامل لدراسة؟', a: 'جرّب Google Scholar (رابط PDF)، وUnpaywall، ومكتبة الجامعة، أو ابعت إيميل للكاتب. إذا ما زبط، سجّلها «ما قدرت تجيب نصّهم الكامل» برسمة PRISMA.', go: { step: 'screen', part: 'فرز العنوان' } },
  { id: 'prisma', rev: true, k: 'prisma بريزما رسمه flow diagram', q: 'شو هي رسمة PRISMA؟', a: 'رسمة بتبيّن مسار الدراسات: كم لقيت ← كم مكرر ← كم فرزت ← كم استبعدت ولشو ← كم شملت. الأداة بترسمها من أرقامك.', go: { step: 'screen', part: 'رسمة PRISMA' } },
  { id: 'prisma_numbers', rev: true, k: 'ارقام مش راكبه غلط حساب prisma numbers', q: 'أرقام PRISMA مش راكبة؟', a: 'المكرر بينطرح قبل الفرز. المستبعد من العنوان والملخص من اللي انفرزوا. ومجموع أسباب النص الكامل = اللي انقرأ ناقص المشمول. الأداة بتحسبهم وبتحذّرك إذا في إشي مش راكب.', go: { step: 'screen', part: 'ليش استبعدت' } },

  /* ---------- الاستخراج والجودة ---------- */
  { id: 'extraction', rev: true, k: 'استخراج جدول extraction بيانات انقل شو', q: 'شو بنقل بجدول الاستخراج؟', a: 'الكاتب والسنة، البلد، التصميم، العينة، الفئة، التدخّل أو المفهوم، النتائج وكيف انقاست، والنتيجة الأساسية. الأداة بتعطيك جدول جاهز حسب سؤالك. جرّبوه على دراستين قبل.', go: { step: 'appraise', part: 'جدول الاستخراج' } },
  { id: 'must_appraise', rev: true, k: 'لازم اقيم جوده quality ضروري', q: 'لازم أقيّم الجودة؟', a: (c) => (c.set ? `بمشروعك (${c.T.ar}، ${c.MO.M.name}) تقييم الجودة ${APPRAISE[c.MO.appraisal]}.${c.MO.appraisal === 'optional' ? ' إذا ما عملته، اكتب بالـ methods إنه ما انعمل وليش.' : ''}` : 'بالمنهجية آه، بالـ scoping اختياري، وبالسردية مش مطلوب.'), go: { step: 'appraise', part: 'أداة تقييم' } },
  { id: 'tool', rev: true, k: 'جوده تقييم risk bias اداه quality appraisal checklist', q: 'أي أداة لتقييم الجودة؟', a: (c) => `${c.set ? `بمنهجيتك (${c.MO.M.name}) ` : ''}كل تصميم دراسة إله أداة: قوائم JBI لكل تصميم (RCT، cohort، مقطعية، نوعية…)، أو RoB 2 وROBINS-I على Cochrane. الأداة بتختار لكل دراسة أداتها حسب تصميمها.`, go: { step: 'appraise', part: 'أداة تقييم' } },
  { id: 'weak', rev: true, k: 'ضعيفه بشيل دراسه low quality exclude', q: 'بشيل الدراسات الضعيفة؟', a: 'غالباً لأ: بتضل، وبتاخد نتائجها بحذر، وبتحكي عن أثر الجودة بالنقاش. إذا بدك تشيل حسب الجودة، لازم يكون مكتوب بالبروتوكول من قبل.', go: { step: 'appraise', part: 'أداة تقييم' } },
  { id: 'design', rev: true, k: 'تصميم الدراسه design نوع rct cohort cross sectional كيف اعرف', q: 'كيف أعرف تصميم الدراسة؟', a: 'اقرأ الـ Methods مش العنوان: في توزيع عشوائي ← RCT. مجموعة بتتابعها مع الوقت ← cohort. حالات مقابل ضوابط ← case-control. قياس بوقت واحد ← cross-sectional. مقابلات ← qualitative.', go: { step: 'appraise', part: 'قيّم دراساتك' } },
  { id: 'unclear', rev: true, k: 'unclear مش مذكور ما ذكر مش واضح', q: 'شو أختار إذا المقال ما ذكر المعلومة؟', a: 'Unclear، مش No. وإذا كثرت الـ Unclear، اذكرها بالنقاش: المشكلة بطريقة كتابة الدراسة، مش بالضرورة بالدراسة نفسها.', go: { step: 'appraise', part: 'قيّم دراساتك' } },
  { id: 'judge', rev: true, k: 'حكم نهائي overall cut off score jbi', q: 'كيف بيطلع الحكم النهائي؟', a: 'JBI ما إلها رقم قطع رسمي. الأداة بتستعمل قاعدة شائعة (مكتوبة تحت كل أداة)، بس الأهم تتفقوا على القاعدة قبل ما تبلشوا وتكتبوها بالـ methods.', go: { step: 'appraise', part: 'قيّم دراساتك' } },

  /* ---------- التحليل ---------- */
  { id: 'narrative', rev: true, k: 'نتائج بدون ميتا narrative synthesis swim اكتب النتائج', q: 'كيف أكتب النتائج بدون meta-analysis؟', a: 'جمّع الدراسات حسب إشي منطقي (نوع التدخّل، الفئة، النتيجة)، واحكي النمط: كم دراسة لقت فايدة، كم ما لقت، وشو جودتها. اتبع SWiM. ما تحكي عن كل دراسة لحالها.', go: { step: 'synth', part: 'خطوات التحليل' }, when: (c) => !c.set || !['charting', 'metaagg', 'meta'].includes(c.MO.synth) },
  { id: 'charting', rev: true, k: 'charting تفريغ scoping نتائج خريطه map', q: 'شو يعني charting بالـ scoping؟', a: 'تفريغ معلومات كل مصدر بجدول (مين، وين، شو، كيف)، وبعدين بتعدّ وبتصنّف: كم دراسة من كل بلد، كل تصميم، كل نوع تدخّل. النتائج جداول ورسومات وفجوات، مش حكم على الفعالية.', go: { step: 'synth', part: 'خطوات التحليل' }, when: (c) => !c.set || c.type === 'scr' },
  { id: 'themes', rev: true, k: 'themes ثيم مواضيع نوعي qualitative meta aggregation', q: 'كيف بطلع themes من الدراسات النوعية؟', a: 'بالـ meta-aggregation: بتستخرج كل finding مع اقتباس، بتجمّع المتشابه بـ categories، وبعدين بتطلع synthesized findings. لكل finding درجة مصداقية: unequivocal أو credible أو unsupported.', go: { step: 'synth', part: 'خطوات التحليل' }, when: (c) => !c.set || c.type === 'qes' || c.type === 'ir' },
  { id: 'nstudies', rev: true, k: 'كم دراسه عدد قليل minimum number studies كفايه', q: 'كم دراسة لازم يكون عندي؟', a: 'ما في رقم رسمي. مراجعة منهجية فيها ٥–٢٠ دراسة طبيعية لمشروع تخرج، والـ scoping غالباً أكثر. أقل من ٣ ضعيف، وأكثر من ٤٠ تعب كثير. إذا قليل، وسّع السؤال أو القواعد أو السنين.', go: { step: 'search', part: 'بحثك جاهز' } },
  { id: 'meta', rev: true, k: 'meta تحليل تلوي forest plot revman ميتا spss stata احصاء برنامج', q: 'بقدر أعمل meta-analysis؟', a: 'إذا عندك دراستين أو أكثر بنفس المقارنة ونفس النتيجة ونفس طريقة القياس. البرامج المجانية: RevMan Web، JASP، R. إذا الدراسات مختلفة كثير، التجميع غلط، وارجع للوصف السردي.', go: { step: 'synth', part: 'خطوات التحليل' }, when: (c) => !c.set || ['sr', 'ma', 'rr', 'ur'].includes(c.type) },
  { id: 'i2', rev: true, k: 'heterogeneity تباين i2 i²', q: 'شو معنى I²؟', a: 'نسبة الاختلاف بين نتائج الدراسات اللي مش من الصدفة. Cochrane: ٠–٤٠٪ ممكن مش مهم، ٣٠–٦٠٪ متوسط، ٥٠–٩٠٪ كبير، ٧٥–١٠٠٪ كبير جداً. إذا عالي، فسّره: فئات مختلفة؟ جرعات؟ تصاميم؟' },
  { id: 'grade', rev: true, k: 'grade قوه الدليل certainty', q: 'شو هو GRADE؟', a: 'طريقة للحكم على قوة الدليل لكل نتيجة: High أو Moderate أو Low أو Very low، حسب الانحياز، والتباين، وعدم الدقة، وعدم المباشرة، وانحياز النشر.', go: { step: 'synth', part: 'انتبه' } },
  { id: 'tables', rev: true, k: 'جداول رسومات tables figures شو لازم', q: 'شو الجداول والرسومات اللي لازم تكون؟', a: 'رسمة PRISMA (Figure 1)، جدول خصائص الدراسات (Table 1)، جدول الجودة إذا قيّمت، وجدول أو رسمة للنتائج: forest plot للـ meta، ورسومات توزيع للـ scoping.', go: { step: 'synth', part: 'خطوات التحليل' } },
  { id: 'pitfalls', rev: true, k: 'اخطاء غلطات pitfalls انتبه vote counting', q: 'شو أكثر الأخطاء بالتحليل؟', a: 'إنك تعدّ «الدراسات اللي نجحت» وتحكم بدون ما تحكي عن الحجم والجودة، أو تخلط تصاميم مختلفة، أو تقول «ما في أثر» لما الدراسات قليلة.', go: { step: 'synth', part: 'انتبه' } },

  /* ---------- تجارب المختبر والحيوانات (2026-12-05) ---------- */
  { id: 'objectives', exp: true, k: 'اهداف objectives general specific هدف عام خاص', q: 'كيف أكتب الأهداف؟', a: 'هدف عام بجملة وحدة بيبدأ بـ «To evaluate…»، وأهداف خاصة (٣–٥) كل واحد بفعل بيتقاس (determine، measure، compare)، ولكل واحد فحص وقسم بالنتائج. زر «اقترح من سؤالي» بيكتبلك مسودة.', go: { step: 'criteria', part: 'الأهداف' } },
  { id: 'protocol_only', exp: true, k: 'بروتوكول بس ما انعملت التجربه حرب مختبر مسكر ما في نتائج', q: 'التجربة ما انعملت، شو أكتب؟', a: 'اختاروا «لأ، بروتوكول بس» بخطوة الأهداف والتصميم. الـ Methods بصيغة «will be»، ما في Results ولا Discussion، والخاتمة «It is expected that…» مع جملة صادقة عن الظروف. ولا تكتبوا «effective» أو «safe» كأنها نتيجة.', go: { step: 'criteria', part: 'التصميم والمكان' } },
  { id: 'ethics', exp: true, k: 'اخلاقيات موافقه ethics لجنه هلسنكي', q: 'لازم موافقة أخلاقيات؟', a: 'لأي تجربة على حيوانات آه، قبل ما تبلشوا، واذكروا اللجنة ورقم الموافقة بالـ Methods. للخلايا الجاهزة غالباً لأ، بس اذكروا مصدر الخلايا.', go: { step: 'criteria', part: 'التصميم والمكان' } },
  { id: 'sample_animals', exp: true, k: 'عدد الحيوانات كم ارنب فار sample size', q: 'كم حيوان لازم؟', a: 'الأسهل من دراسات سابقة بنفس النموذج. أو معادلة Mead: E = عدد الحيوانات الكلي − عدد المجموعات، وE بين ١٠ و٢٠. واستعملوا أقل عدد بيكفي (مبدأ 3Rs).', go: { step: 'criteria', part: 'التصميم والمكان' }, when: (c) => c.type === 'animal' },
  { id: 'assays', exp: true, k: 'mtt trypan clonogenic فحص assay viability', q: 'شو الفرق بين MTT وtrypan blue وclonogenic؟', a: 'MTT بيقيس نشاط الخلايا الحية (لون formazan)، وtrypan blue بيعدّ الحية والميتة تحت المجهر، وclonogenic بيقيس قدرتها تكوّن مستعمرات على المدى الطويل. كل فحص هدف خاص لحاله.', go: { step: 'question', part: 'عبّي أجزاء' }, when: (c) => c.type === 'lab' },
  { id: 'ic50', exp: true, k: 'ic50 ec50 تركيز نص', q: 'شو هو IC50؟', a: 'التركيز اللي بيثبّط ٥٠٪ من الخلايا. بينحسب من منحنى التركيز والاستجابة (GraphPad Prism). اكتبوه مع وحدته (µM) وكم تجربة.', go: { step: 'synth', part: 'خطوات التحليل' }, when: (c) => c.type === 'lab' },
  { id: 'stats_test', exp: true, k: 'اختبار احصائي t-test anova spss graphpad p value', q: 'أي اختبار إحصائي أستعمل؟', a: 'مجموعتين: t-test. ثلاث مجموعات أو أكثر: one-way ANOVA مع post hoc (Tukey). نفس الحيوانات بأوقات مختلفة: repeated-measures ANOVA. وChi-square للفئات (نعم/لا) مش للأرقام متل سكر الدم.', go: { step: 'synth', part: 'خطوات التحليل' } },
  { id: 'replicates', exp: true, k: 'كم مره اعيد التجربه تكرار replicates triplicate', q: 'كم مرة لازم أعيد التجربة؟', a: 'تلات تجارب مستقلة على الأقل (بأيام مختلفة)، وكل تركيز بأكثر من بئر (triplicates). واكتبوا n تحت كل رسمة.', go: { step: 'synth', part: 'خطوات التحليل' }, when: (c) => c.type === 'lab' },
  { id: 'synergy', exp: true, k: 'synergistic تآزر combination index compusyn مع بعض مادتين', q: 'كيف بحكي إنه المادتين «synergistic»؟', a: 'لازم Combination Index (برنامج CompuSyn): CI أقل من ١ يعني تآزر، ١ يعني جمع، أكبر من ١ يعني تضاد. بدونه احكوا «the combination was more effective than each alone».', go: { step: 'synth', part: 'خطوات التحليل' }, when: (c) => c.type === 'lab' },

  /* ---------- قالب الكلية والفحص ---------- */
  { id: 'template', k: 'قالب الكليه template غلاف cover اقرار declaration فصول ترتيب', q: 'شو بيطلب قالب الكلية؟', a: 'الغلاف («Submitted to Graduation Projects Unit…»)، الإقرار والـ Declaration، الإهداء والشكر، الفهارس، الملخص بالإنجليزي والعربي، والفصل الأول فيه 1.1 Overview و1.2 Justification و1.3 Objectives. ملف Word من الأداة جاهز بهاد الترتيب.', go: { step: 'write', part: 'ملف مشروعي' } },
  { id: 'cover_names', k: 'اسماء غلاف اسمائنا names cover جامعه', q: 'وين بكتب أسماءنا للغلاف؟', a: 'بخطوة «بحثك» ← «إيمتى التسليم؟» ← «معلومات الغلاف». اسم كل طالب بسطر، بالإنجليزي.', go: { step: 'project', part: 'إيمتى التسليم' } },
  { id: 'precheck', k: 'فحص قبل التسليم اغلاط تدقيق check مراجعه نهائيه', q: 'كيف أفحص المشروع قبل التسليم؟', a: 'بخطوة الكتابة ← «فحص قبل التسليم» اختاروا ملف الـ Word. بيلقط: نفس الـ DOI لكذا مرجع، روابط Google، توثيق مخلوط، أقسام من مشروع تاني، خاتمة بدون نتائج، «significant» بدون p-value، وأرقام عناوين مكررة.', go: { step: 'write', part: 'فحص قبل التسليم' } },
  { id: 'doi_dup', k: 'doi مكرر نفس مرجعين', q: 'الفحص قال نفس الـ DOI لمرجعين؟', a: 'افتحوا doi.org/الرقم: بيوديكم للمقال الصح. المرجع التاني إله DOI تاني، أو بدون DOI. هاد بيصير لما بتنسخوا مرجع وبتعدّلوا عليه — Zotero بيمنعه.', go: { step: 'write', part: 'فحص قبل التسليم' } },
  { id: 'arabic_pdf', k: 'pdf عربي مخربط حروف الملخص العربي خط', q: 'الملخص العربي طلع مخربط بالـ PDF؟', a: 'صدّروه من Word نفسه: File ← Save as ← PDF، ومن Options علّموا تضمين الخطوط. ولا تحوّلوه بموقع تحويل أونلاين.' },

  /* ---------- الكتابة والمناقشة ---------- */
  { id: 'order', k: 'ترتيب نكتب كتابه order sections بلش', q: 'بأي ترتيب نكتب؟', a: 'الـ Methods أول (من البروتوكول)، بعدين Results، بعدين Discussion، وبالآخر Introduction والـ Abstract والعنوان النهائي.', go: { step: 'write', part: 'بأي ترتيب' } },
  { id: 'intro', k: 'مقدمه introduction انترو خلفيه background', q: 'شو بحط بالمقدمة؟', a: 'المشكلة وحجمها بأرقام، شو معروف، شو الفجوة (ليش في حاجة لمراجعتك)، وبالآخر هدفك أو سؤالك. صفحة لصفحتين بيكفوا.', go: { step: 'write', part: 'أقسام المشروع' } },
  { id: 'abstract', k: 'ملخص abstract ابستراكت', q: 'كيف أكتب الـ Abstract؟', a: 'منظّم: Background، Objective، Methods (القواعد، التاريخ، المعايير، التقييم)، Results (عدد الدراسات وأهم النتائج بأرقام)، Conclusion. غالباً ٢٥٠–٣٠٠ كلمة، وشوف شو بتطلب الجامعة.', go: { step: 'write', part: 'أقسام المشروع' } },
  { id: 'discussion', k: 'نقاش discussion ديسكشن مناقشه النتائج', q: 'شو بحكي بالـ Discussion؟', a: 'أهم نتيجة بجملتين، قارنها بمراجعات سابقة، فسّر الاختلاف، اذكر الـ limitations، وبالآخر شو بتعني للصيدلي وللبحث الجاي.', go: { step: 'write', part: 'أقسام المشروع' } },
  { id: 'limitations', k: 'limitations محدوديه ضعف ليميتيشن ليميتيشنز limitation', q: 'شو أكتب بالـ limitations؟', a: 'اللي فعلاً صار: اللغة، عدد القواعد، مراجع واحد، جودة الدراسات، تباين النتائج، عدد قليل. ولكل وحدة جملة عن أثرها على النتائج.', go: { step: 'write', part: 'أقسام المشروع' } },
  { id: 'tense', k: 'زمن ماضي مستقبل tense past', q: 'بأي زمن بكتب؟', a: 'البروتوكول بالمستقبل (We will search…). المشروع النهائي: Methods وResults بالماضي (We searched…, Ten studies were included)، والنقاش بالمضارع للي معروف (These findings suggest…).', go: { step: 'write', part: 'بأي ترتيب' } },
  { id: 'refs', k: 'مرجع مراجع reference references رفرنس vancouver apa citation توثيق زوتيرو zotero', q: 'كيف أوثّق المراجع؟', a: 'استعمل Zotero (مجاني) مع إضافة Word، واختار النمط اللي بتطلبه الجامعة (غالباً Vancouver للصيدلة). لا تكتب المراجع بإيدك.' },
  { id: 'checklist', k: 'checklist قائمه prisma بنود ارفق', q: 'لازم أرفق checklist؟', a: (c) => `آه${c.set ? `، لنوعك ${c.T.guide}${c.T.guideItems ? ` (${c.T.guideItems} بند)` : ''}` : ''}: عبّي وين كل بند موجود بالصفحات، وحطها بالملاحق.`, go: { step: 'write', part: 'ملف مشروعي' } },
  { id: 'defense', k: 'مناقشه لجنه defense بيسالوا اسئله تحضير', q: 'شو بيسألوا بالمناقشة؟', a: 'غالباً: ليش هاد النوع؟ ليش هاي القواعد والسنين؟ كيف فرزتوا وقيّمتوا الجودة؟ شو أهم نتيجة وشو بتعني؟ وشو أكبر limitation؟ بخطوة الكتابة في «أسئلة المناقشة» تتدرّب عليها.', go: { step: 'write', part: 'التحضير' } },
  { id: 'word', k: 'ملف word وورد تنزيل نزل file docx للمشرف', q: 'كيف بنزّل ملف للمشرف؟', a: 'من الخريطة ← ⋯ ← «نزّل ملف Word للمشرف»، أو من آخر خطوة الكتابة. فيه السؤال والمعايير وجمل البحث وأرقام PRISMA ومسودة الـ Methods.', go: { step: 'write', part: 'ملف مشروعي' } },
  { id: 'length', k: 'طول صفحات عدد كلمه كلمات words pages length قديش', q: 'قديش لازم يكون طول المشروع؟', a: 'حسب الكلية، فاسأل مشرفك عن الحد. بخطوة الكتابة كل قسم معه طول تقريبي كدليل.', go: { step: 'write', part: 'أقسام المشروع' } }
];

/* the questions it opens with: on each screen (step + the start of the question's title), then on the step */
const SCREENS = [
  ['map', '', ['type_pick', 'howlong', 'supervisor', 'save_where']],
  ['project', 'شو عنوان', ['title', 'type_pick', 'supervisor']],
  ['project', 'شو نوع بحثك', ['type_pick', 'sysvsscop', 'howlong']],
  ['project', 'شو المنهجية', ['method_which', 'jbi']],
  ['project', 'إيمتى التسليم', ['howlong', 'cover_names', 'team_split']],
  ['question', 'شو نوع سؤالك', ['fw_which', 'question_form']],
  ['question', 'عبّي أجزاء', ['fw_which', 'pcc_parts', 'pico_c', 'assays', 'too_broad']],
  ['question', 'هاد سؤالك', ['too_broad', 'spell_fail', 'title']],
  ['criteria', 'مين بيدخل', ['crit_how', 'lang']],
  ['criteria', 'الأهداف', ['objectives', 'template']],
  ['criteria', 'التصميم والمكان', ['protocol_only', 'ethics', 'sample_animals']],
  ['criteria', 'أي سنين', ['years', 'lang']],
  ['criteria', 'البروتوكول', ['protocol_what', 'osf', 'prospero']],
  ['criteria', 'خطة الوقت', ['time_plan', 'howlong', 'alone']],
  ['search', 'كلمات البحث', ['synonyms', 'star', 'mesh']],
  ['search', 'بحثك جاهز', ['too_many', 'too_few', 'tiab', 'and_or']],
  ['search', 'وين كمان', ['db', 'scholar', 'grey']],
  ['search', 'سجّل الأرقام', ['export', 'search_date', 'dup']],
  ['screen', 'قبل الفرز', ['rayyan', 'dup', 'pilot']],
  ['screen', 'فرز العنوان', ['maybe', 'two_reviewers', 'disagree']],
  ['screen', 'ليش استبعدت', ['reasons', 'fulltext', 'snowball']],
  ['screen', 'رسمة PRISMA', ['prisma', 'prisma_numbers']],
  ['appraise', 'جدول الاستخراج', ['extraction', 'team_split']],
  ['appraise', 'أداة تقييم', ['must_appraise', 'tool', 'weak']],
  ['appraise', 'قيّم دراساتك', ['design', 'unclear', 'judge']],
  ['synth', 'خطوات التحليل', ['charting', 'themes', 'narrative', 'meta', 'tables', 'stats_test', 'ic50', 'replicates', 'synergy']],
  ['synth', 'انتبه', ['pitfalls', 'grade']],
  ['write', 'بأي ترتيب', ['order', 'team_split', 'tense']],
  ['write', 'أقسام المشروع', ['intro', 'abstract', 'discussion', 'limitations']],
  ['write', 'فحص قبل التسليم', ['precheck', 'doi_dup', 'arabic_pdf']],
  ['write', 'التحضير', ['defense', 'limitations']],
  ['write', 'ملف مشروعي', ['template', 'word', 'save_where']]
];
const STEP_START = {
  project: ['type_pick', 'title'], question: ['question_form', 'fw_which'], criteria: ['crit_how', 'protocol_what'],
  search: ['mesh', 'db', 'and_or'], screen: ['rayyan', 'dup', 'prisma'], appraise: ['tool', 'extraction'],
  synth: ['narrative', 'charting', 'meta'], write: ['order', 'limitations', 'refs']
};
const byId = Object.fromEntries(FAQ.map((f) => [f.id, f]));
const fits = (f, c) => !(f.rev && c.exp) && !(f.exp && !c.exp) && (!f.when || f.when(c));

export function startersFor(step, partTitle, c) {
  const t = String(partTitle || '');
  const row = SCREENS.find(([s, p]) => s === step && (p ? t.startsWith(p) : step === 'map'));
  const ids = row ? row[2] : (STEP_START[step] || []);
  return ids.map((id) => byId[id]).filter((f) => f && fits(f, c)).slice(0, 3);
}
export const answerOf = (f, c) => (typeof f.a === 'function' ? f.a(c) : f.a);

/* ---------- matching what the student typed ----------
   Arabic letters folded (أ/إ/آ→ا، ة→ه، ى→ي، ؤ→و، ئ→ي), «ال/وال/بال/لل» and «و/ب» at the start dropped, the spoken and
   English names of the same thing treated as one word (SAME), and a slip of one letter (two in long words) forgiven. */
const fold = (s) => String(s || '').toLowerCase()
  .replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/[^\w؀-ۿ*²\s]/g, ' ');
const strip = (w) => w
  .replace(/^(وال|بال|فال|لل|ال)(?=[؀-ۿ]{3})/, '')
  .replace(/^[وبف](?=[؀-ۿ]{4})/, '')
  .replace(/^(.{4,})(ات|ين|ون|ها|هم)$/, '$1')
  .replace(/^([a-z]{4,}?)(ies|es|s|ing|ed)$/, '$1');
const SAME = [
  ['مكرر', 'duplicate', 'دوبليكيت', 'تكرار', 'متكرر'], ['جوده', 'quality', 'appraisal', 'كواليتي', 'تقييم'], ['فرز', 'screening', 'screen', 'سكرين', 'سكرينينج', 'تصفيه', 'افرز'],
  ['بحث', 'search', 'سيرش', 'ابحث', 'دور', 'ادور'], ['مراجع', 'reference', 'رفرنس', 'رفرنسات', 'citation', 'سايتيشن'], ['منهجيه', 'methodology', 'ميثودولوجي', 'method'],
  ['ملخص', 'abstract', 'ابستراكت', 'ابستركت'], ['مقدمه', 'introduction', 'انترو', 'intro'], ['نقاش', 'discussion', 'ديسكشن'], ['نتائج', 'result', 'ريزلت', 'نتيجه'],
  ['مشرف', 'دكتور', 'دكتوره', 'supervisor', 'سوبرفايزر'], ['وقت', 'مده', 'deadline', 'تسليم', 'ديدلاين'], ['فريق', 'مجموعه', 'زملاء', 'زميل', 'شباب', 'team', 'جروب', 'صاحبي', 'صاحب', 'رفيقي', 'زميلي'],
  ['سنين', 'سنوات', 'year', 'سنه'], ['لغه', 'language', 'لغات'], ['بروتوكول', 'protocol', 'بروتوكل'], ['سجل', 'تسجيل', 'register', 'registration', 'اسجل'],
  ['مرادف', 'synonym', 'keyword', 'term', 'كلمات', 'كيوورد'], ['قاعده', 'قواعد', 'database', 'داتابيس', 'داتا'], ['ميتا', 'meta', 'تلوي'],
  ['ثيم', 'theme', 'مواضيع'], ['طول', 'صفحات', 'صفحه', 'كلمه', 'page', 'length'], ['ملف', 'file', 'word', 'وورد', 'docx'], ['نزل', 'تنزيل', 'download', 'نزّل', 'export', 'صدر'],
  ['نسخه', 'backup', 'احتياطي', 'انقل'], ['استبعاد', 'exclude', 'exclusion', 'استبعد', 'اشيل'],
  ['ادخال', 'include', 'inclusion', 'ادخل', 'شمول'], ['معايير', 'criteria', 'شروط', 'كرايتيريا'], ['سؤال', 'question', 'كويسشن'], ['عنوان', 'title', 'تايتل'],
  ['بريزما', 'prisma'], ['ريان', 'rayyan', 'رايان'], ['ميش', 'mesh'], ['دراسه', 'study', 'مقال', 'article', 'paper', 'بيبر'], ['نوع', 'type', 'تصميم', 'design']
].map((g) => g.map((w) => strip(fold(w).trim())));
const canon = new Map();
SAME.forEach((g) => g.forEach((w) => canon.set(w, g[0])));
const can = (w) => canon.get(w) || w;
function near(a, b) {
  if (Math.abs(a.length - b.length) > 2 || a.length < 4 || b.length < 4) return false;
  const max = Math.max(a.length, b.length) >= 7 ? 2 : 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length] <= max;
}
const STOP = new Set(['شو', 'هل', 'في', 'من', 'على', 'عن', 'بدي', 'لازم', 'ممكن', 'انا', 'اعمل', 'بعمل', 'بقدر', 'اذا', 'ولا', 'او', 'مع', 'هاد', 'هاي', 'الي', 'اللي', 'بين', 'يعني', 'عشان', 'لما', 'ازا', 'كمان', 'هلا', 'هلق', 'هلأ', 'بس', 'اشي', 'شي', 'كيف', 'شلون', 'وين', 'ليش', 'ليه', 'لشو', 'قديش', 'هو', 'هي', 'حط', 'احط', 'بحط', 'اكتب', 'بكتب', 'اعرف', 'بعرف', 'بدنا', 'عندي', 'مش', 'ما', 'يكون', 'بيكون', 'بصير', 'يصير', 'استعمل', 'بستعمل', 'استخدم', 'بستخدم', 'ينفع', 'بنفع', 'بزبط', 'the', 'is', 'a', 'to', 'what', 'do', 'i', 'my', 'in', 'of', 'and', 'can', 'how', 'why', 'where', 'should', 'write'].map((w) => fold(w).trim()));
const words = (s) => fold(s).split(/\s+/).map(strip).filter((w) => w.length > 1 && !STOP.has(w));
const KEYS = FAQ.map((f) => words(f.k + ' ' + f.q));

export function askHelper(text, near0 = [], c = null) {
  const qw = words(text);
  if (!qw.length) return [];
  return FAQ.map((f, i) => {
    const keys = KEYS[i];
    const ck = new Set(keys.map(can));
    let s = 0;
    qw.forEach((w) => {
      if (keys.includes(w)) s += 3;
      else if (ck.has(can(w))) s += 2;
      else if (keys.some((k) => near(k, w))) s += 2;
      else if (keys.some((k) => k.length > 3 && w.length > 3 && (k.includes(w) || w.includes(k)))) s += 1;
    });
    if (s && near0.includes(f.id)) s += 1;   // a question about this screen wins a tie
    if (s && c && !fits(f, c)) s -= 1;        // one meant for another review type loses one
    return { f, s };
  }).filter((x) => x.s > 1).sort((a, b) => b.s - a.s)
    .filter((x, i, arr) => i === 0 || x.s >= arr[0].s * 0.6).slice(0, 3).map((x) => x.f);
}
export const screenIds = (step, partTitle) => { const r = SCREENS.find(([s, p]) => s === step && p && String(partTitle || '').startsWith(p)); return r ? r[2] : (STEP_START[step] || []); };

/* «انسخ رسالة للمشرف»: the question with where the student is and what the project is */
export function supervisorMsg(q, c, where) {
  const t = String(c.st.title || '').trim();
  return [
    `مرحبا ${c.st.supervisor ? `دكتور ${c.st.supervisor}` : 'دكتور'}،`,
    `عندي سؤال بمشروع التخرج${t ? ` «${t}»` : ''}${c.set ? ` (${c.T.ar})` : ''}:`,
    String(q).trim(),
    where ? `وصلت لـ: ${where}.` : '',
    'شكراً إلك.'
  ].filter(Boolean).join('\n');
}

/* «ابعت السؤال»: to the site's server, without a name (workers/transfer/src/asks.js) */
const URL_BASE = ((import.meta.env && import.meta.env.VITE_TRANSFER_URL) || '').trim().replace(/\/+$/, '');
export const canSend = !!URL_BASE;
export async function sendQuestion(q, step, part, type) {
  const r = await fetch(URL_BASE + '/rg/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, step, part, type }) });
  if (!r.ok) throw new Error(r.status === 429 ? 'slow' : 'net');
  return true;
}
