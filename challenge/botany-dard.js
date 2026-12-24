/* PharmaDuck — «امتحان دردونة» (Dardouna edition) for the Botany challenge — 2026-11-30
   A 25-question, 25-minute exam built from the botany challenge's own material (botany-data.js), set a little harder.
   Only the first 6 chapters (2026-12-01, owner's request): introduction, preparations & plant divisions, cell & tissues,
   morphology, growth & metabolism, primary metabolites.
   Read by public/challenge/botany.js, which picks 25 per attempt: 8 MCQ, 5 true/false, 5 written, 4 picture, 3 mixed,
   with only 2–3 easy ones.
   Types: mcq {o, a} · tf {a: true|false} · short {acc: accepted answers, first one shown} ·
          img {img (key of PD_BOT_IMG), then o/a or acc} · mix {o, a}: the options are shown but the answer is typed,
          as the option's letter or its text.
   d: e (easy) · m (medium) · h (hard). e: the explanation shown in the review. */
window.PD_BOT_DARD = [
  /* ---------- multiple choice ---------- */
  { t: 'mcq', d: 'm', q: 'Which statement about Soxhlet extraction is CORRECT?', o: ['It is ideal for heat-sensitive volatile oils', 'The powder sits in a porous thimble and is extracted again and again by condensed hot solvent', 'It uses supercritical CO₂', 'It works without any heating'], a: 1, e: 'الـ Soxhlet بيغلي المذيب ويرجّعه على البودرة بالـ thimble مرة ورا مرة، فما بيناسب المواد الحساسة للحرارة.' },
  { t: 'mcq', d: 'h', q: 'In plant tissue culture, a callus given a HIGH auxin-to-cytokinin ratio mainly forms:', o: ['Shoots', 'Roots', 'Flowers', 'Only callus, with no organs'], a: 1, e: 'Auxin عالي ← جذور. Cytokinin عالي ← سيقان (shoots).' },
  { t: 'mcq', d: 'm', q: 'Which statement about anthraquinone laxatives (senna, aloe, cascara) is TRUE?', o: ['They are safe for long-term daily use', 'Long-term use may cause melanosis coli and dependence', 'They act as bulk-forming agents', 'They are cyanogenic glycosides'], a: 1, e: 'الاستعمال الطويل ← melanosis coli واعتماد على الملين.' },
  { t: 'mcq', d: 'h', q: 'Gymnosperm phloem contains, instead of sieve tubes and companion cells:', o: ['Vessels and tracheids', 'Sieve cells and albuminous cells', 'Fibres only', 'Collenchyma'], a: 1, e: 'عاريات البذور: sieve cells + albuminous cells.' },
  { t: 'mcq', d: 'h', q: 'Lateral (secondary) roots originate from the:', o: ['Epidermis', 'Cortex', 'Pericycle', 'Root cap'], a: 2, e: 'الجذور الجانبية بتطلع من الـ pericycle (داخلية المنشأ).' },
  { t: 'mcq', d: 'h', q: 'Saponins are toxic intravenously but rarely when swallowed because they:', o: ['Are destroyed by light', 'Haemolyse red blood cells but are poorly absorbed from the gut', 'Are volatile', 'Are alkaloids'], a: 1, e: 'بيكسّروا كريات الدم الحمرا، بس امتصاصهم من الأمعاء ضعيف.' },
  { t: 'mcq', d: 'h', q: 'Which glycoside class–plant pair is CORRECT?', o: ['Flavone glycosides – Ginkgo', 'Cardiac glycosides – Licorice', 'Anthraquinones – Digitalis', 'Cyanogenic glycosides – Senna'], a: 0, e: 'Ginkgo فيه flavone glycosides. الـ digitalis قلبية، والسنا anthraquinones، وعرق السوس saponin.' },
  { t: 'mcq', d: 'e', q: 'Cinnamon, willow and cinchona are drugs obtained from the:', o: ['Bark', 'Roots', 'Seeds', 'Flowers'], a: 0, e: 'الثلاثة لحاء (bark).' },
  { t: 'mcq', d: 'm', q: 'Cellulose differs from amylose (starch) because cellulose has:', o: ['α-1,4 glucose linkages', 'β-1,4 glucose linkages', 'α-1,6 branches', 'Fructose units'], a: 1, e: 'السليلوز β-1,4 (ما بنهضمه)، والنشا α-1,4.' },
  { t: 'mcq', d: 'h', q: 'A drug company needs the volatile oil of a delicate flower with no heat damage and no solvent residue. The best method is:', o: ['Soxhlet extraction', 'Decoction', 'Supercritical CO₂ extraction', 'Steam distillation at high pressure'], a: 2, e: 'الـ SFE بالـ CO₂: حرارة قليلة وما بيترك مذيب.' },
  { t: 'mcq', d: 'm', q: 'Heroin (made from morphine) and aspirin are classified as:', o: ['Semi-synthetic drugs', 'Organized crude drugs', 'Unorganized crude drugs', 'Fully synthetic drugs'], a: 0, e: 'معمولين بتعديل كيميائي لمادة طبيعية = semi-synthetic.' },
  { t: 'mcq', d: 'h', q: 'Which of these is NOT a medicinal gymnosperm?', o: ['Ginseng', 'Ephedra', 'Ginkgo', 'Taxus (yew)'], a: 0, e: 'الجنسنج كاسي بذور (angiosperm).' },
  { t: 'mcq', d: 'h', q: 'Codeine differs chemically from morphine because codeine is:', o: ['The natural 3-O-methyl ether of morphine', 'Diacetylmorphine', 'A glycoside of morphine', 'Only made synthetically'], a: 0, e: 'codeine = morphine عليه methyl بالـ 3-OH. الـ diacetylmorphine هو الهيروين.' },
  { t: 'mcq', d: 'h', q: 'An elicitor in plant biotechnology is:', o: ['A stress signal that boosts secondary-metabolite production', 'The hormone that triggers ripening', 'The culture medium', 'The explant'], a: 0, e: 'إشارة إجهاد بتخلي الخلايا تنتج مواد ثانوية أكثر.' },
  { t: 'mcq', d: 'h', q: 'Which single plant has BOTH diuretic and laxative effects?', o: ['Dandelion', 'Horsetail', 'Coffee', 'Squill'], a: 0, e: 'الهندباء البرية مدرّة وملينة.' },
  { t: 'mcq', d: 'h', q: 'Thorns of Citrus differ from prickles because thorns are:', o: ['Modified stems (axillary buds) with vascular tissue', 'Surface outgrowths of the epidermis', 'Modified roots', 'Dead hairs'], a: 0, e: 'الشوك (thorn) ساق متحورة فيها حزم وعائية؛ الـ prickles نتوءات سطحية.' },
  { t: 'mcq', d: 'm', q: 'Glycyrrhizin from licorice is about how many times sweeter than sucrose?', o: ['50', '5', '300', '1000'], a: 0, e: 'glycyrrhizin تقريباً 50 مرة؛ الـ stevioside حوالي 300.' },

  /* ---------- true / false ---------- */
  { t: 'tf', d: 'e', q: 'Primary metabolites are produced by all plant cells and are generally non-toxic.', a: true, e: 'صح: أساسية للحياة وموجودة بكل الخلايا.' },
  { t: 'tf', d: 'h', q: 'Fixed oils from seeds are classified as secondary metabolites.', a: false, e: 'خطأ: الزيوت الثابتة primary metabolites.' },
  { t: 'tf', d: 'm', q: 'In hypogeal germination (pea, maize) the cotyledons stay below the soil.', a: true, e: 'صح: hypo = تحت.' },
  { t: 'tf', d: 'm', q: 'Collenchyma cells are dead at maturity and have lignified walls.', a: false, e: 'خطأ: الـ collenchyma حية وسماكتها سليلوز بالزوايا؛ الميتة الملجننة sclerenchyma.' },
  { t: 'tf', d: 'm', q: 'Leaves are connected to the stem through the pedicel.', a: false, e: 'خطأ: بالـ petiole. الـ pedicel عنق الزهرة.' },
  { t: 'tf', d: 'm', q: 'Compound leaves are a major feature of the Fabaceae family.', a: true, e: 'صح: مثل السنا والأكاسيا.' },
  { t: 'tf', d: 'm', q: 'Any part of a medicinal plant is safe to use without preparation.', a: false, e: 'خطأ: الجزء الطبي هو اللي فيه المادة الفعالة، وبعض الأجزاء سامة.' },
  { t: 'tf', d: 'm', q: 'Gums are produced by plants in response to bark injury, to seal the wound.', a: true, e: 'صح: الصمغ بيطلع بعد جرح اللحاء.' },
  { t: 'tf', d: 'h', q: 'A volatile oil spotted on filter paper leaves a permanent greasy stain.', a: false, e: 'خطأ: الزيت الطيار بيتبخر؛ الزيت الثابت هو اللي بيترك بقعة دائمة.' },
  { t: 'tf', d: 'h', q: 'The vascular cambium produces secondary xylem outward and secondary phloem inward.', a: false, e: 'خطأ: العكس، xylem لجوّا و phloem لبرّا.' },
  { t: 'tf', d: 'h', q: 'The only living cells in xylem are the vessels.', a: false, e: 'خطأ: الخلايا الحية الوحيدة بالـ xylem هي xylem parenchyma.' },

  /* ---------- written (one or two words) ---------- */
  { t: 'short', d: 'm', q: 'The enzyme that hydrolyses sinigrin in black mustard to allyl isothiocyanate is ______.', acc: ['myrosinase', 'myrosin'], e: 'الـ myrosinase.' },
  { t: 'short', d: 'm', q: 'Cyanogenic glycosides such as amygdalin release which toxic compound on hydrolysis? (name or formula)', acc: ['hydrogen cyanide', 'HCN', 'hydrocyanic acid', 'prussic acid', 'cyanide'], e: 'HCN (hydrogen cyanide).' },
  { t: 'short', d: 'h', q: 'Phenolic compounds are made mainly by the ______ acid pathway (one word).', acc: ['shikimic', 'shikimic acid', 'shikimate'], e: 'shikimic acid (ومعه malonic acid).' },
  { t: 'short', d: 'm', q: 'To delay ripening and leaf fall during transport, which plant hormone should be blocked?', acc: ['ethylene', 'ethene'], e: 'الـ ethylene هرمون النضج والتساقط.' },
  { t: 'short', d: 'h', q: 'A damaged stem keeps lengthening at the base of its nodes. Which meristem is responsible?', acc: ['intercalary', 'intercalary meristem'], e: 'الـ intercalary meristem عند قواعد العقد.' },
  { t: 'short', d: 'h', q: 'The extraction technique that uses CO₂ above its critical point (name or abbreviation).', acc: ['supercritical fluid extraction', 'SFE', 'supercritical extraction', 'supercritical CO2 extraction', 'supercritical CO2'], e: 'Supercritical fluid extraction (SFE).' },
  { t: 'short', d: 'm', q: 'Strawberry and raspberry are ______ fruits (one word).', acc: ['aggregate', 'aggregate fruit', 'aggregate fruits'], e: 'aggregate: كل ثمرة صغيرة من مبيض منفصل بنفس الزهرة.' },
  { t: 'short', d: 'm', q: 'The part of the embryo that develops into the root is the ______.', acc: ['radicle'], e: 'الـ radicle ← جذر، والـ plumule ← ساق.' },
  { t: 'short', d: 'm', q: 'The galacturonic acid polymer that forms gels in fruits is ______.', acc: ['pectin', 'pectins'], e: 'الـ pectin.' },
  { t: 'short', d: 'h', q: 'The polysaccharide extracted from BROWN algae is ______.', acc: ['alginate', 'alginic acid', 'algin'], e: 'الـ alginate؛ والأجار من الطحالب الحمرا.' },
  { t: 'short', d: 'm', q: 'The most abundant protein in plants (and on Earth) is ______.', acc: ['rubisco'], e: 'Rubisco، إنزيم تثبيت الـ CO₂.' },
  { t: 'short', d: 'h', q: 'Which hormone enforces seed dormancy and closes stomata under drought? (name or abbreviation)', acc: ['abscisic acid', 'ABA', 'abscisin'], e: 'Abscisic acid (ABA).' },

  /* ---------- pictures ---------- */
  { t: 'img', d: 'e', img: 'ginkgo', q: 'Name the plant this leaf belongs to (English or Arabic).', acc: ['ginkgo', 'ginkgo biloba', 'gingko', 'جنكة', 'الجنكة', 'جنكو', 'الجنكو'], e: 'Ginkgo biloba: عاري بذور، ورقته مروحية مشقوقة.' },
  { t: 'img', d: 'e', img: 'rosemary_flw', q: 'Name the plant shown (English or Arabic).', acc: ['rosemary', 'rosmarinus', 'rosmarinus officinalis', 'اكليل الجبل', 'إكليل الجبل', 'حصى البان', 'روزماري', 'روزمري'], e: 'إكليل الجبل (Rosemary).' },
  { t: 'img', d: 'm', img: 'ephedra', q: 'The gymnosperm shown is the natural source of which alkaloid?', acc: ['ephedrine', 'ephedrin', 'ايفيدرين', 'إيفيدرين'], e: 'Ephedra ← ephedrine.' },
  { t: 'img', d: 'm', img: 'fern', q: 'The plant shown belongs to the first vascular plants with true roots that reproduce by spores. Name the division.', acc: ['pteridophyta', 'pteridophytes', 'pteridophyte'], e: 'Pteridophyta (السراخس).' },
  { t: 'img', d: 'm', img: 'moss', q: 'Name the plant division of the moss shown, which lacks vascular tissue.', acc: ['bryophyta', 'bryophytes', 'bryophyte'], e: 'Bryophyta (الحزازيات).' },
  { t: 'img', d: 'm', img: 'lichen', q: 'The organism shown on the branch is a symbiotic partnership of:', o: ['An alga and a fungus', 'A moss and a fern', 'Two bacteria', 'A fungus and a gymnosperm'], a: 0, e: 'الأشنة (lichen) = طحلب + فطر.' },
  { t: 'img', d: 'm', img: 'cones', q: 'Plants bearing the structures shown belong to the:', o: ['Gymnosperms', 'Angiosperms', 'Bryophytes', 'Pteridophytes'], a: 0, e: 'المخاريط ← عاريات البذور.' },
  { t: 'img', d: 'm', img: 'ginseng', q: 'Name this root drug, a famous tonic that is NOT a gymnosperm (English or Arabic).', acc: ['ginseng', 'panax', 'panax ginseng', 'جنسنج', 'الجنسنج', 'جينسنج', 'الجينسنج'], e: 'الجنسنج (Panax ginseng).' },
  { t: 'img', d: 'm', img: 'ginger', q: 'Botanically, the ginger shown is a modified stem called a:', o: ['Rhizome', 'Tuber', 'Tap root', 'Corm'], a: 0, e: 'ساق أرضية أفقية فيها عقد = rhizome.' },
  { t: 'img', d: 'h', img: 'gumtree', q: 'The exudate shown on the bark is produced mainly to:', o: ['Seal the wound after bark injury', 'Attract pollinators', 'Store starch', 'Absorb water'], a: 0, e: 'الصمغ بيطلع ليسد الجرح.' },
  { t: 'img', d: 'm', img: 'gumarabic', q: 'Gum arabic (shown) is mainly used in pharmacy as:', o: ['An emulsifier and tablet binder', 'A stimulant laxative', 'A colouring agent', 'A sweetener'], a: 0, e: 'من Acacia senegal: مستحلب ورابط أقراص.' },
  { t: 'img', d: 'm', img: 'cotton', q: 'The cotton fibres shown are almost pure ______ (one word).', acc: ['cellulose'], e: 'القطن تقريباً سليلوز صافي.' },
  { t: 'img', d: 'm', img: 'steviasugar', q: 'Name the sweetener from the plant shown, about 300 times sweeter than sucrose.', acc: ['stevioside', 'steviol glycoside', 'steviol glycosides', 'steviosides'], e: 'الـ stevioside من الستيفيا.' },
  { t: 'img', d: 'm', img: 'tendril2', q: 'The coiling of the tendril shown around its support is:', o: ['Thigmotropism', 'Phototropism', 'Geotropism', 'A nastic movement'], a: 0, e: 'استجابة للمس = thigmotropism.' },

  /* ---------- mixed: options shown, answer typed ---------- */
  { t: 'mix', d: 'm', q: 'Which plastid is colourless and stores starch, oils or proteins?', o: ['Chloroplast', 'Chromoplast', 'Leucoplast', 'Mitochondrion'], a: 2, e: 'Leucoplast = عديم اللون للتخزين.' },
  { t: 'mix', d: 'm', q: 'The cork cambium (phellogen) produces cork outward and ______ inward.', o: ['Phelloderm', 'Xylem', 'Phloem', 'Epidermis'], a: 0, e: 'phellogen ← phellem (cork) لبرّا و phelloderm لجوّا.' },
  { t: 'mix', d: 'h', q: 'Inulin is stored mainly in plants of the family:', o: ['Compositae (Asteraceae)', 'Solanaceae', 'Liliaceae', 'Rosaceae'], a: 0, e: 'Compositae مثل الهندباء.' },
  { t: 'mix', d: 'h', q: 'A commercial bark drug such as cinnamon or cinchona consists of:', o: ['Only the cork', 'All tissues outside the vascular cambium', 'The xylem only', 'The pith'], a: 1, e: 'الـ bark = كل اللي برّا الـ vascular cambium.' },
  { t: 'mix', d: 'm', q: 'Sinigrin is a(n):', o: ['S-glycoside', 'C-glycoside', 'O-glycoside', 'N-glycoside'], a: 0, e: 'السكر مرتبط بالكبريت = S-glycoside.' },
  { t: 'mix', d: 'h', q: 'Aloin is a(n):', o: ['C-glycoside', 'S-glycoside', 'Cyanogenic glycoside', 'Saponin'], a: 0, e: 'السكر مرتبط بكربون مباشرة = C-glycoside.' },
  { t: 'mix', d: 'e', q: 'A tincture is made by soaking plant material in:', o: ['Alcohol or glycerin', 'Boiling water', 'Beeswax', 'Cold-pressed oil'], a: 0, e: 'الـ tincture مستخلص سائل مركّز بالكحول أو الجلسرين.' },
  { t: 'mix', d: 'h', q: 'Statoliths in root-cap cells are:', o: ['Starch-filled amyloplasts that sense gravity', 'Calcium oxalate crystals', 'Chloroplasts', 'Oil droplets'], a: 0, e: 'amyloplasts بتحس بالجاذبية (geotropism).' },
  { t: 'mix', d: 'm', q: 'Beetroot and turnip are ______ roots.', o: ['Napiform', 'Fusiform', 'Conical', 'Tuberous'], a: 0, e: 'napiform = منتفخ من فوق ومدبب تحت. الفجل fusiform، الجزر conical.' }
];
