/* PharmaDuck — «امتحان دردونة» (Dardouna edition) for the Botany challenge — 2026-11-30
   A 25-question, 25-minute exam built from the botany challenge's own material (botany-data.js), set a little harder.
   Read by public/challenge/botany.js, which picks 25 per attempt: 8 MCQ, 5 true/false, 5 written, 4 picture, 3 mixed,
   with only 2–3 easy ones.
   Types: mcq {o, a} · tf {a: true|false} · short {acc: accepted answers, first one shown} ·
          img {img (key of PD_BOT_IMG), then o/a or acc} · mix {o, a}: the options are shown but the answer is typed,
          as the option's letter or its text.
   d: e (easy) · m (medium) · h (hard). e: the explanation shown in the review. */
window.PD_BOT_DARD = [
  /* ---------- multiple choice ---------- */
  { t: 'mcq', d: 'm', q: 'Which statement about Soxhlet extraction is CORRECT?', o: ['It is ideal for heat-sensitive volatile oils', 'The powder sits in a porous thimble and is extracted again and again by condensed hot solvent', 'It uses supercritical CO₂', 'It works without any heating'], a: 1, e: 'الـ Soxhlet بيغلي المذيب ويرجّعه على البودرة بالـ thimble مرة ورا مرة، فما بيناسب المواد الحساسة للحرارة.' },
  { t: 'mcq', d: 'm', q: 'A patient on an antihypertensive drug drinks large amounts of licorice tea. The expected problem is:', o: ['Hypotension', 'Raised blood pressure and low potassium, opposing the drug', 'Hypoglycaemia', 'Bradycardia from cardiac glycosides'], a: 1, e: 'عرق السوس (glycyrrhizin) بيرفع الضغط وبينزّل البوتاسيوم.' },
  { t: 'mcq', d: 'm', q: 'Which alkaloid–source pair is CORRECT?', o: ['Strychnine – Nux vomica seeds', 'Cocaine – Solanaceae', 'Scopolamine – Coffee', 'Caffeine – Opium poppy'], a: 0, e: 'الـ strychnine من بذور جوز القيء. الكوكايين من الكوكا، والسكوبولامين من Solanaceae.' },
  { t: 'mcq', d: 'h', q: 'In plant tissue culture, a callus given a HIGH auxin-to-cytokinin ratio mainly forms:', o: ['Shoots', 'Roots', 'Flowers', 'Only callus, with no organs'], a: 1, e: 'Auxin عالي ← جذور. Cytokinin عالي ← سيقان (shoots).' },
  { t: 'mcq', d: 'm', q: 'Lycopene differs from β-carotene mainly because lycopene:', o: ['Is a diterpene', 'Has no vitamin A activity', 'Is water-soluble', 'Is an alkaloid'], a: 1, e: 'الاثنين tetraterpenes (C40)، بس الـ lycopene ما بيتحوّل لفيتامين A.' },
  { t: 'mcq', d: 'h', q: 'Heroin reaches the brain faster than morphine because:', o: ['It is a natural alkaloid', 'Both –OH groups are acetylated, making it more lipophilic', 'It is more water-soluble', 'It is a glycoside'], a: 1, e: 'الـ diacetylation بيخليه يذوب بالدهون أكثر فبيعبر الـ blood–brain barrier أسرع.' },
  { t: 'mcq', d: 'm', q: 'Which statement about anthraquinone laxatives (senna, aloe, cascara) is TRUE?', o: ['They are safe for long-term daily use', 'Long-term use may cause melanosis coli and dependence', 'They act as bulk-forming agents', 'Their main source is fenugreek'], a: 1, e: 'الاستعمال الطويل ← melanosis coli واعتماد على الملين.' },
  { t: 'mcq', d: 'h', q: 'Which of the following is NOT a terpenoid?', o: ['Taxol', 'Gutta-percha', 'Gums', 'Carotenoids'], a: 2, e: 'الصموغ polysaccharides. Taxol diterpene، gutta-percha polyterpene، الكاروتينات tetraterpenes.' },
  { t: 'mcq', d: 'h', q: 'Gymnosperm phloem contains, instead of sieve tubes and companion cells:', o: ['Vessels and tracheids', 'Sieve cells and albuminous cells', 'Fibres only', 'Collenchyma'], a: 1, e: 'عاريات البذور: sieve cells + albuminous cells.' },
  { t: 'mcq', d: 'h', q: 'Lateral (secondary) roots originate from the:', o: ['Epidermis', 'Cortex', 'Pericycle', 'Root cap'], a: 2, e: 'الجذور الجانبية بتطلع من الـ pericycle (داخلية المنشأ).' },
  { t: 'mcq', d: 'm', q: 'Which is NOT an Apiaceae (Umbelliferae) fruit?', o: ['Fennel', 'Cumin', 'Cardamom', 'Caraway'], a: 2, e: 'الهال من Zingiberaceae؛ الباقي من الخيمية.' },
  { t: 'mcq', d: 'h', q: 'Saponins are toxic intravenously but rarely when swallowed because they:', o: ['Are destroyed by light', 'Haemolyse red blood cells but are poorly absorbed from the gut', 'Are volatile', 'Are alkaloids'], a: 1, e: 'بيكسّروا كريات الدم الحمرا، بس امتصاصهم من الأمعاء ضعيف.' },
  { t: 'mcq', d: 'h', q: 'Which glycoside class–plant pair is CORRECT?', o: ['Flavone glycosides – Ginkgo', 'Cardiac glycosides – Licorice', 'Anthraquinones – Digitalis', 'Cyanogenic glycosides – Senna'], a: 0, e: 'Ginkgo فيه flavone glycosides. الـ digitalis قلبية، والسنا anthraquinones.' },
  { t: 'mcq', d: 'e', q: 'Clove consists of:', o: ['Roots', 'Dried immature flower buds', 'Seeds', 'Bark'], a: 1, e: 'القرنفل براعم زهرية مجففة قبل ما تتفتح.' },
  { t: 'mcq', d: 'm', q: 'Cellulose differs from amylose (starch) because cellulose has:', o: ['α-1,4 glucose linkages', 'β-1,4 glucose linkages', 'α-1,6 branches', 'Fructose units'], a: 1, e: 'السليلوز β-1,4 (ما بنهضمه)، والنشا α-1,4.' },
  { t: 'mcq', d: 'h', q: 'A drug company needs the volatile oil of a delicate flower with no heat damage and no solvent residue. The best method is:', o: ['Soxhlet extraction', 'Decoction', 'Supercritical CO₂ extraction', 'Steam distillation at high pressure'], a: 2, e: 'الـ SFE بالـ CO₂: حرارة قليلة وما بيترك مذيب.' },

  /* ---------- true / false ---------- */
  { t: 'tf', d: 'e', q: 'Primary metabolites are produced by all plant cells and are generally non-toxic.', a: true, e: 'صح: أساسية للحياة وموجودة بكل الخلايا.' },
  { t: 'tf', d: 'h', q: 'Olive leaves and Passiflora are both used as hypnotics.', a: false, e: 'خطأ: ورق الزيتون بينزّل الضغط (oleuropeoside)، والـ Passiflora مهدئ.' },
  { t: 'tf', d: 'h', q: 'Thymol is the medicinal part of thyme.', a: false, e: 'خطأ: الجزء المستعمل هو العشبة (الأوراق والقمم الزهرية)؛ الـ thymol مادة فعالة جواتها.' },
  { t: 'tf', d: 'm', q: 'Alkaloids are the active compounds of milk thistle.', a: false, e: 'خطأ: الـ silymarin (flavonolignans).' },
  { t: 'tf', d: 'm', q: 'The part of coffee used medicinally is the whole fruit.', a: false, e: 'خطأ: البذور (حبوب القهوة).' },
  { t: 'tf', d: 'm', q: 'In small doses, squill acts as an expectorant.', a: true, e: 'صح: بجرعات صغيرة مقشّع (وكمان cardiotonic).' },
  { t: 'tf', d: 'm', q: 'Ginger, like turmeric, is used as a colouring agent.', a: false, e: 'خطأ: الكركم هو الملوّن، الزنجبيل لا.' },
  { t: 'tf', d: 'h', q: 'Fixed oils from seeds are classified as secondary metabolites.', a: false, e: 'خطأ: الزيوت الثابتة primary metabolites.' },
  { t: 'tf', d: 'm', q: 'In hypogeal germination (pea, maize) the cotyledons stay below the soil.', a: true, e: 'صح: hypo = تحت.' },
  { t: 'tf', d: 'h', q: 'Peppermint is used as an antipyretic.', a: false, e: 'خطأ: النعنع carminative ومضاد تشنج.' },

  /* ---------- written (one or two words) ---------- */
  { t: 'short', d: 'm', q: 'The enzyme that hydrolyses sinigrin in black mustard to allyl isothiocyanate is ______.', acc: ['myrosinase', 'myrosin'], e: 'الـ myrosinase.' },
  { t: 'short', d: 'm', q: 'Cyanogenic glycosides release which toxic compound on hydrolysis? (name or formula)', acc: ['hydrogen cyanide', 'HCN', 'hydrocyanic acid', 'prussic acid', 'cyanide'], e: 'HCN (hydrogen cyanide).' },
  { t: 'short', d: 'h', q: 'The C30 triterpene that is the precursor of all steroids is ______.', acc: ['squalene'], e: 'الـ squalene.' },
  { t: 'short', d: 'm', q: 'Crushing garlic brings alliin and alliinase together to form ______.', acc: ['allicin'], e: 'الـ allicin (المسؤول عن الريحة والتأثير المضاد للميكروبات).' },
  { t: 'short', d: 'h', q: 'The bitter principle of licorice is ______.', acc: ['glycyramarin'], e: 'glycyramarin بيعطي الطعم المر، والـ glycyrrhizin الحلو.' },
  { t: 'short', d: 'h', q: 'Phenolic compounds are made mainly by the ______ acid pathway (one word).', acc: ['shikimic', 'shikimic acid', 'shikimate'], e: 'shikimic acid (ومعه malonic acid).' },
  { t: 'short', d: 'm', q: 'To delay ripening and leaf fall during transport, which plant hormone should be blocked?', acc: ['ethylene', 'ethene'], e: 'الـ ethylene هرمون النضج والتساقط.' },
  { t: 'short', d: 'h', q: 'A damaged stem keeps lengthening at the base of its nodes. Which meristem is responsible?', acc: ['intercalary', 'intercalary meristem'], e: 'الـ intercalary meristem عند قواعد العقد.' },
  { t: 'short', d: 'm', q: 'The plant division of mosses and liverworts, which lack vascular tissue, is ______.', acc: ['bryophyta', 'bryophytes', 'bryophyte'], e: 'Bryophyta.' },
  { t: 'short', d: 'm', q: 'The anti-inflammatory protease obtained from pineapple is ______.', acc: ['bromelain', 'bromelin'], e: 'الـ bromelain.' },
  { t: 'short', d: 'h', q: 'The extraction technique that uses CO₂ above its critical point (name or abbreviation).', acc: ['supercritical fluid extraction', 'SFE', 'supercritical extraction', 'supercritical CO2 extraction', 'supercritical CO2'], e: 'Supercritical fluid extraction (SFE).' },
  { t: 'short', d: 'm', q: 'Strawberry and raspberry are ______ fruits (one word).', acc: ['aggregate', 'aggregate fruit', 'aggregate fruits'], e: 'aggregate: كل ثمرة صغيرة من مبيض منفصل بنفس الزهرة.' },

  /* ---------- pictures ---------- */
  { t: 'img', d: 'e', img: 'ginkgo', q: 'Name the plant this leaf belongs to (English or Arabic).', acc: ['ginkgo', 'ginkgo biloba', 'gingko', 'جنكة', 'الجنكة', 'جنكو', 'الجنكو'], e: 'Ginkgo biloba: ورقة مروحية مشقوقة.' },
  { t: 'img', d: 'h', img: 'khella', q: 'The main active constituents of the plant shown are:', o: ['Khellin and visnagin', 'Silymarin', 'Capsaicin', 'Carvone'], a: 0, e: 'الخلّة (Ammi visnaga): khellin وvisnagin، مدر ومضاد تشنج.' },
  { t: 'img', d: 'm', img: 'colocynth', q: 'Name this fruit drug, a drastic purgative (English or Arabic).', acc: ['colocynth', 'citrullus colocynthis', 'colocynthis', 'حنظل', 'الحنظل'], e: 'الحنظل: ثمرة pepo، مسهل شديد.' },
  { t: 'img', d: 'h', img: 'henbane', q: 'Which alkaloid of the plant shown relieves the griping caused by drastic purgatives?', o: ['Hyoscyamine', 'Morphine', 'Caffeine', 'Strychnine'], a: 0, e: 'السكران المصري: hyoscyamine مضاد تشنج.' },
  { t: 'img', d: 'm', img: 'saffron', q: 'The drug obtained from the plant shown consists of its dried:', o: ['Stigmas', 'Petals', 'Seeds', 'Corms'], a: 0, e: 'الزعفران = مياسم زهرة Crocus المجففة.' },
  { t: 'img', d: 'm', img: 'fern', q: 'The rhizome of the male fern (shown) is used against:', o: ['Tapeworms', 'Hypertension', 'Insomnia', 'Dry cough'], a: 0, e: 'السرخس الذكري (Dryopteris filix-mas) طارد للدودة الشريطية.' },
  { t: 'img', d: 'm', img: 'milkthistle', q: 'The plant shown is used mainly as:', o: ['An antihepatotoxic (liver protectant)', 'A stimulant laxative', 'A sedative', 'A cardiotonic'], a: 0, e: 'شوك الجمل: silymarin بيحمي الكبد.' },
  { t: 'img', d: 'e', img: 'nigella', q: 'Name the plant shown (English or Arabic).', acc: ['nigella', 'nigella sativa', 'black seed', 'black cumin', 'حبة البركة', 'الحبة السوداء', 'حبه البركه', 'القزحة'], e: 'حبة البركة (Nigella sativa).' },
  { t: 'img', d: 'm', img: 'ephedra', q: 'The gymnosperm shown is the natural source of which alkaloid that raises blood pressure?', acc: ['ephedrine', 'ephedrin', 'ايفيدرين', 'إيفيدرين'], e: 'Ephedra ← ephedrine (منبّه ورافع للضغط وموسّع قصبات).' },
  { t: 'img', d: 'h', img: 'vinca', q: 'Vinblastine and vincristine from the plant shown are used as:', o: ['Anticancer agents', 'Stimulant laxatives', 'Sedatives', 'Diuretics'], a: 0, e: 'الونكة (Catharanthus roseus): قلويدات مضادة للسرطان.' },

  /* ---------- mixed: options shown, answer typed ---------- */
  { t: 'mix', d: 'm', q: 'Which plastid is colourless and stores starch, oils or proteins?', o: ['Chloroplast', 'Chromoplast', 'Leucoplast', 'Mitochondrion'], a: 2, e: 'Leucoplast = عديم اللون للتخزين.' },
  { t: 'mix', d: 'm', q: 'The cork cambium (phellogen) produces cork outward and ______ inward.', o: ['Phelloderm', 'Xylem', 'Phloem', 'Epidermis'], a: 0, e: 'phellogen ← phellem (cork) لبرّا و phelloderm لجوّا.' },
  { t: 'mix', d: 'm', q: 'Atropine, hyoscyamine and scopolamine occur in which family?', o: ['Apiaceae', 'Solanaceae', 'Asteraceae', 'Lamiaceae'], a: 1, e: 'Solanaceae (البلادونا، السكران، الداتورة).' },
  { t: 'mix', d: 'h', q: 'Inulin is stored mainly in plants of the family:', o: ['Compositae (Asteraceae)', 'Solanaceae', 'Liliaceae', 'Rosaceae'], a: 0, e: 'Compositae مثل الهندباء.' },
  { t: 'mix', d: 'm', q: 'Caraway oil contains the highest ratio of:', o: ['Carvone', 'Anethole', 'Thymol', 'Menthol'], a: 0, e: 'الكراوية غنية بالـ carvone.' },
  { t: 'mix', d: 'h', q: 'A commercial bark drug such as cinnamon or cinchona consists of:', o: ['Only the cork', 'All tissues outside the vascular cambium', 'The xylem only', 'The pith'], a: 1, e: 'الـ bark = كل اللي برّا الـ vascular cambium.' },
  { t: 'mix', d: 'm', q: 'Which of these is an ANIMAL source of alkaloids?', o: ['Salamander', 'Ephedra', 'Nux vomica', 'Coffee'], a: 0, e: 'السمندل (salamandrin).' },
  { t: 'mix', d: 'e', q: 'Cocoa butter is used as a base for:', o: ['Suppositories', 'Tablets', 'Injections', 'Eye drops'], a: 0, e: 'بيذوب بحرارة الجسم.' }
];
