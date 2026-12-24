/* PharmaDuck — Microbiology Challenge data (تحدي المايكرو) — 2026-11-26
   Built from the course's past exams (quiz 2024, finals 2024 forms 1 & 2, finals 2026 forms 1 & 2) and the standard
   pharmaceutical microbiology topics they cover. Read by public/challenge/micro.js.
   PD_MIC_CHAPTERS: chapters · PD_MIC_QBANK: stage questions {c, ch, l (1–4), sec (lesson section, 1-based), q, o, a, e}
   PD_MIC_LESSONS: chapter notes · PD_MIC_QUIZ: past-exam questions {g (group), q, o, a, e} */
(() => {
const Q = (ch, l, sec, q, o, a, e) => ({ c: 'mic', ch, l, sec, q, o, a, e });
const Z = (g, q, o, a, e) => ({ g, q, o, a, e });

window.PD_MIC_CHAPTERS = [
  { id: 'tools', t: 'Microscopy & Staining', ar: 'المجاهر والصبغات', c: 'mic' },
  { id: 'cell', t: 'Prokaryotic Cell Structure', ar: 'تركيب الخلية البكتيرية', c: 'mic' },
  { id: 'nutrition', t: 'Nutrition, Transport & Growth', ar: 'التغذية والنقل والنمو', c: 'mic' },
  { id: 'ecology', t: 'Microbial Associations & Normal Flora', ar: 'العلاقات الميكروبية والفلورا الطبيعية', c: 'mic' },
  { id: 'control', t: 'Physical & Chemical Control', ar: 'التحكم الفيزيائي والكيميائي', c: 'mic' },
  { id: 'drugs', t: 'Antimicrobial Drugs', ar: 'الأدوية المضادة للميكروبات', c: 'mic' },
  { id: 'resist', t: 'Drug Resistance', ar: 'مقاومة الأدوية', c: 'mic' },
  { id: 'infect', t: 'Infection & Disease', ar: 'العدوى والمرض', c: 'mic' },
  { id: 'gpos', t: 'Gram-positive Cocci', ar: 'المكورات موجبة غرام', c: 'mic' },
  { id: 'gneg', t: 'Gram-negative Bacteria', ar: 'البكتيريا سالبة غرام', c: 'mic' }
];

window.PD_MIC_QBANK = [
  /* ---------- 1. Microscopy & staining ---------- */
  Q('tools', 1, 1, 'Which microscope uses visible light and produces a dark specimen on a bright background?', ['Brightfield', 'Darkfield', 'Transmission electron', 'Scanning electron'], 0, 'الـ brightfield: ضوء مرئي، العينة غامقة على خلفية فاتحة.'),
  Q('tools', 1, 1, 'Which microscope gives three-dimensional images of the specimen surface?', ['Transmission electron microscope', 'Scanning electron microscope', 'Brightfield microscope', 'Phase-contrast microscope'], 1, 'الـ SEM بيصوّر السطح ثلاثي الأبعاد؛ الـ TEM للتفاصيل الداخلية.'),
  Q('tools', 1, 3, 'The primary stain in the Gram stain is:', ['Safranin', 'Crystal violet', 'Iodine', 'Methylene blue'], 1, 'crystal violet أولاً، بعدها iodine، alcohol، safranin.'),
  Q('tools', 1, 2, 'Which is an example of a differential stain?', ['Gram stain', 'Negative stain', 'Simple stain with methylene blue', 'Capsule stain'], 0, 'الـ Gram بيفرّق بين مجموعتين، فهو differential.'),
  Q('tools', 2, 3, 'In the Gram stain, the mordant (iodine) functions to:', ['Decolorize the cells', 'Retain the primary stain', 'Stain the background', 'Kill spores'], 1, 'الـ mordant بيثبّت الصبغة الأساسية جوّا الخلية.'),
  Q('tools', 2, 2, 'Negative staining uses which type of dye?', ['Basic dye', 'Acidic dye', 'Fluorescent dye', 'Neutral dye'], 1, 'الصبغة الحامضية سالبة الشحنة، بتتنافر مع الخلية فبتصبغ الخلفية.'),
  Q('tools', 2, 1, 'Electron microscopy is used mainly to:', ['Observe live motile cells', 'Achieve high magnification and resolution', 'Differentiate Gram-positive and negative bacteria', 'Count colonies'], 1, 'الإلكترونات طول موجتها قصير، فبتعطي تكبير ودقة عالية.'),
  Q('tools', 2, 1, 'Treponema pallidum is best viewed alive using:', ['Darkfield microscopy', 'Brightfield microscopy', 'Gram stain', 'Acid-fast stain'], 0, 'الـ darkfield للكائنات الرفيعة الحية غير المصبوغة مثل اللولبيات.'),
  Q('tools', 3, 3, 'After a correct Gram stain, Gram-negative bacteria appear:', ['Purple', 'Pink/red', 'Green', 'Unstained'], 1, 'السالبة بتفقد crystal violet مع الكحول، وبتاخذ safranin الوردي.'),
  Q('tools', 3, 3, 'Acid-fast organisms after the acid-fast stain appear:', ['Blue', 'Red', 'Green', 'Yellow'], 1, 'الـ carbol fuchsin بيضل جوّا الـ mycolic acid، فبتطلع حمراء؛ الباقي أزرق.'),
  Q('tools', 3, 2, 'Flagella are made visible by a:', ['Special stain', 'Simple stain', 'Negative stain only', 'Gram stain'], 0, 'الفلاجيلا والكبسولة بتحتاج special stains.'),
  Q('tools', 4, 3, 'If the decolorizing step is skipped, Gram-negative cells will appear:', ['Pink', 'Purple', 'Colorless', 'Green'], 1, 'بدون كحول بيضل crystal violet بكل الخلايا، فالكل بنفسجي.'),
  Q('tools', 4, 2, 'Basic dyes stain bacterial cells because the cell surface is:', ['Positively charged', 'Negatively charged', 'Neutral', 'Lipid-free'], 1, 'سطح البكتيريا سالب، والصبغة القاعدية موجبة، فبيلتصقوا.'),
  Q('tools', 4, 3, 'Which organism is identified using the acid-fast stain?', ['Mycobacterium tuberculosis', 'Escherichia coli', 'Streptococcus pyogenes', 'Treponema pallidum'], 0, 'الـ mycolic acid الشمعي بجدار Mycobacterium.'),

  /* ---------- 2. Cell structure ---------- */
  Q('cell', 1, 1, 'A spherical bacterium is called a:', ['Bacillus', 'Coccus', 'Vibrio', 'Spirillum'], 1, 'coccus كروي، bacillus عصوي، vibrio فاصلة.'),
  Q('cell', 1, 1, 'Prokaryotes divide by:', ['Mitosis', 'Binary fission', 'Meiosis', 'Budding only'], 1, 'الانشطار الثنائي؛ ما في mitotic spindle.'),
  Q('cell', 1, 2, 'The bacterial structure mainly responsible for motility is the:', ['Pilus', 'Flagellum', 'Ribosome', 'Capsule'], 1, 'الفلاجيلا للحركة؛ الـ pili لنقل الـ DNA.'),
  Q('cell', 1, 2, 'Fimbriae are used mainly for:', ['Motility', 'Attachment to surfaces', 'DNA replication', 'Energy production'], 1, 'الـ fimbriae شعيرات قصيرة للالتصاق.'),
  Q('cell', 2, 2, 'Sex pili function in:', ['Conjugation (DNA transfer)', 'Swimming', 'Spore formation', 'Protein synthesis'], 0, 'الـ pilus بيوصل خليتين وبينقل DNA (plasmid).'),
  Q('cell', 2, 2, 'The glycocalyx (capsule/slime layer) protects bacteria against:', ['Desiccation and phagocytosis', 'Antibiotics that target ribosomes', 'Mutation', 'Binary fission'], 0, 'الكبسولة بتحمي من الجفاف والبلعمة وبتساعد بالـ biofilm.'),
  Q('cell', 2, 3, 'Teichoic acids are found in the cell wall of:', ['Gram-positive bacteria', 'Gram-negative bacteria', 'Mycoplasma', 'Fungi'], 0, 'teichoic و lipoteichoic acids خاصة بموجبة غرام.'),
  Q('cell', 2, 3, 'Which bacteria lack a cell wall and contain sterols in their membrane?', ['Mycoplasmas', 'Spirochetes', 'Mycobacteria', 'Streptococci'], 0, 'الـ Mycoplasma بدون جدار، والـ sterols بتقوي الغشاء.'),
  Q('cell', 3, 3, 'The toxic part of the Gram-negative LPS (endotoxin) is:', ['O polysaccharide', 'Core polysaccharide', 'Lipid A', 'Peptidoglycan'], 2, 'الـ lipid A هو السام؛ الـ O polysaccharide للتنوع المستضدي.'),
  Q('cell', 3, 3, 'Compared with Gram-positive cells, Gram-negative cells have:', ['A thicker peptidoglycan layer', 'A thin peptidoglycan layer and an outer membrane', 'No peptidoglycan at all', 'Teichoic acids'], 1, 'السالبة: peptidoglycan رفيع + outer membrane فيه LPS.'),
  Q('cell', 3, 4, 'Endospores are best described as:', ['Reproductive cells', 'Dormant, highly resistant, non-reproductive cells', 'Plasmids', 'Storage granules'], 1, 'الـ endospore خلية خاملة مقاومة للحرارة والمطهرات (Bacillus, Clostridium).'),
  Q('cell', 4, 1, 'Bacterial ribosomes are:', ['80S (40S + 60S)', '70S (30S + 50S)', '60S only', 'Absent'], 1, 'الـ 70S هو سبب انتقائية أدوية بروتين البكتيريا.'),
  Q('cell', 4, 3, 'Antigenic variation in Gram-negative bacteria is mainly due to the:', ['Lipid A', 'O polysaccharide of LPS', 'Teichoic acid', 'Peptidoglycan'], 1, 'الـ O antigen متغيّر، وبيستخدم لتصنيف السلالات.'),
  Q('cell', 4, 3, 'Why is Mycobacterium hard to Gram stain?', ['It lacks peptidoglycan', 'Its wall is rich in waxy mycolic acid', 'It has no membrane', 'It is too small'], 1, 'الـ mycolic acid الشمعي بيمنع دخول الصبغات العادية.'),

  /* ---------- 3. Nutrition, transport & growth ---------- */
  Q('nutrition', 1, 1, 'The process of acquiring chemical substances from the environment for cellular activities is:', ['Nutrition', 'Respiration', 'Digestion', 'Excretion'], 0, 'Nutrition = أخذ المواد من البيئة واستعمالها.'),
  Q('nutrition', 1, 2, 'An organism that uses CO2 as its main carbon source is a(n):', ['Heterotroph', 'Autotroph', 'Parasite', 'Saprobe'], 1, 'Autotroph = CO2. Heterotroph = كربون عضوي.'),
  Q('nutrition', 1, 3, 'Osmosis is the diffusion of:', ['Glucose', 'Water', 'Ions using ATP', 'Proteins'], 1, 'Osmosis = انتشار الماء عبر غشاء شبه نفاذ.'),
  Q('nutrition', 1, 5, 'The phase of maximum growth in a bacterial culture is the:', ['Lag phase', 'Exponential (log) phase', 'Stationary phase', 'Death phase'], 1, 'الـ log phase: الانقسام بأقصى سرعة.'),
  Q('nutrition', 2, 3, 'Active transport differs from facilitated diffusion because it:', ['Needs no carrier', 'Requires energy and moves substances against a gradient', 'Moves only water', 'Is passive'], 1, 'الـ active transport بيحتاج طاقة وبروتين ناقل.'),
  Q('nutrition', 2, 1, 'Which element is part of methionine and cysteine?', ['Phosphorus', 'Sulfur', 'Iron', 'Magnesium'], 1, 'الكبريت بالأحماض الأمينية الكبريتية وبعض الفيتامينات.'),
  Q('nutrition', 2, 1, 'Iron is needed mainly for:', ['Electron transport (cytochromes)', 'Cell wall synthesis', 'Capsule formation', 'Lipid storage'], 0, 'الحديد بالـ cytochromes بسلسلة نقل الإلكترونات.'),
  Q('nutrition', 2, 4, 'A microbe growing optimally below 15°C, even at 0°C, is a:', ['Mesophile', 'Psychrophile', 'Thermophile', 'Halophile'], 1, 'Psychrophile = محب للبرد.'),
  Q('nutrition', 3, 4, 'Enzymes that protect cells from toxic oxygen products are:', ['Catalase and superoxide dismutase', 'Amylase and lipase', 'Coagulase and hyaluronidase', 'Oxidase and reductase'], 0, 'SOD بيكسّر superoxide، والـ catalase بيكسّر H2O2.'),
  Q('nutrition', 3, 4, 'Microbes that do not use oxygen but can grow in its presence are:', ['Obligate aerobes', 'Aerotolerant anaerobes', 'Microaerophiles', 'Obligate anaerobes'], 1, 'Aerotolerant: ما بيستخدم O2 بس بيتحمله.'),
  Q('nutrition', 3, 5, 'The lag phase is characterized by:', ['Rapid division', 'Adjustment with little growth', 'Cells dying in their own wastes', 'Equal growth and death'], 1, 'الـ lag: الخلايا بتتأقلم وبتصنع إنزيمات، تقريباً بدون زيادة.'),
  Q('nutrition', 3, 1, 'Proteins, carbohydrates and lipids are examples of:', ['Micronutrients', 'Macronutrients (organic)', 'Trace elements', 'Inorganic salts'], 1, 'المغذيات الكبرى بنحتاجها بكميات كبيرة؛ Zn و Mn و Ni ضئيلة.'),
  Q('nutrition', 4, 5, 'In the stationary phase:', ['The growth rate equals the death rate', 'Cells divide at maximum speed', 'No cells are alive', 'Cells are adapting to new media'], 0, 'الغذاء بيقل والفضلات بتزيد، فبيتوازن النمو مع الموت.'),
  Q('nutrition', 4, 5, 'A culture becoming turbid indicates:', ['Sterility', 'High bacterial growth', 'Protein precipitation', 'Low cell count'], 1, 'العكارة دليل على كثافة خلايا عالية.'),
  Q('nutrition', 4, 4, 'Temperature affects microbial growth mainly by acting on:', ['The capsule', 'Metabolic enzymes', 'Plasmids', 'Flagella'], 1, 'الحرارة بتأثر على نشاط الإنزيمات وثباتها.'),

  /* ---------- 4. Associations & normal flora ---------- */
  Q('ecology', 1, 1, 'A relationship in which both organisms benefit is:', ['Commensalism', 'Mutualism', 'Parasitism', 'Antagonism'], 1, 'Mutualism = الاثنين بيستفيدوا.'),
  Q('ecology', 1, 1, 'One organism benefits while the other is neither harmed nor benefited in:', ['Commensalism', 'Mutualism', 'Parasitism', 'Synergism'], 0, 'Commensalism = واحد بيستفيد والثاني ما بيتأثر.'),
  Q('ecology', 1, 1, 'Organisms living in close nutritional relationships required by one or both members are:', ['Symbiotic', 'Non-symbiotic', 'Antagonistic', 'Free-living'], 0, 'Symbiosis = علاقة غذائية لازمة لواحد أو للاثنين.'),
  Q('ecology', 2, 1, 'Parasitism is a relationship in which:', ['Both benefit', 'The parasite benefits and the host is harmed', 'Neither benefits', 'The host benefits only'], 1, 'الطفيل بيستفيد على حساب المضيف.'),
  Q('ecology', 2, 2, 'Resident (normal) flora are microbes that:', ['Always cause disease', 'Live in mutual or commensal association with the host', 'Only infect newborns', 'Cause septicemia'], 1, 'الفلورا الطبيعية علاقتها مع الجسم mutualism أو commensalism.'),
  Q('ecology', 2, 2, 'Which microbe is found in large numbers in the human large intestine?', ['Escherichia coli', 'Influenza virus', 'Streptococcus pyogenes', 'Treponema pallidum'], 0, 'الـ E. coli من الفلورا الطبيعية بالقولون.'),
  Q('ecology', 2, 1, 'Microbial antagonism is best described as:', ['Competition between resident flora and harmful microbes', 'Cooperation of two pathogens', 'Infection of newborns', 'A type of mutualism'], 0, 'الفلورا بتنافس الميكروبات الضارة وبتمنعها.'),
  Q('ecology', 3, 2, 'The main protective role of microbial antagonism is:', ['Preventing overgrowth of harmful microbes', 'Promoting infection', 'Producing endotoxin', 'Helping phagocytosis'], 0, 'الفلورا بتاخذ المكان والغذاء، فما بتخلي مجال للضار.'),
  Q('ecology', 3, 2, 'Long broad-spectrum antibiotic therapy may cause:', ['Superinfection due to loss of normal flora', 'Stronger normal flora', 'Immunity to all microbes', 'No effect on flora'], 0, 'لما تنقتل الفلورا، الميكروبات المقاومة (مثل Candida) بتكثر.'),
  Q('ecology', 3, 1, 'The ecological advantage of antibiotic production by soil microbes is to:', ['Reduce competition for nutrients and space', 'Increase their own mutation', 'Help the host', 'Enhance virulence'], 0, 'بيقتلوا المنافسين حواليهم.'),
  Q('ecology', 4, 1, 'Two microbes cooperating so that together they do what neither can do alone is:', ['Synergism', 'Antagonism', 'Commensalism', 'Parasitism'], 0, 'Synergism = تعاون بيعطي أثر أكبر.'),
  Q('ecology', 4, 2, 'S. epidermidis on healthy skin is an example of:', ['A true pathogen', 'Normal (resident) flora', 'A zoonosis', 'A vector'], 1, 'الـ S. epidermidis من فلورا الجلد، وبيصير انتهازي مع الأجهزة الطبية.'),
  Q('ecology', 4, 2, 'Why can normal flora become opportunistic pathogens?', ['When host defenses drop or they reach a new site', 'Because they always produce exotoxins', 'Because they are viruses', 'Only after vaccination'], 0, 'ضعف المناعة أو انتقالها لمكان معقّم بيخليها تمرض.'),

  /* ---------- 5. Physical & chemical control ---------- */
  Q('control', 1, 1, 'A microbistatic agent:', ['Kills all microbes', 'Inhibits microbial growth', 'Removes microbes mechanically', 'Kills spores'], 1, '-static = يوقف النمو. -cidal = يقتل.'),
  Q('control', 1, 2, 'Filtration is the method of choice for sterilizing:', ['Metal instruments', 'Heat-sensitive liquids and air', 'Glassware', 'Soil'], 1, 'الفلتر بيحجز الميكروبات بدون حرارة.'),
  Q('control', 1, 2, 'Refrigeration controls microbes by:', ['Killing spores', 'Slowing microbial growth', 'Breaking DNA', 'Dissolving membranes'], 1, 'البرودة microbistatic، للحفظ.'),
  Q('control', 1, 3, 'Chlorhexidine is commonly used for:', ['Preoperative skin scrubs', 'Sterilizing surgical tools', 'Water fluoridation', 'Food preservation'], 0, 'الـ chlorhexidine مطهر جلد ممتاز قبل العمليات.'),
  Q('control', 2, 2, 'The main limitation of boiling water is its inability to:', ['Kill vegetative bacteria', 'Destroy endospores', 'Kill most viruses', 'Penetrate liquids'], 1, 'الغلي 100°C ما بيقتل الـ endospores؛ بدها autoclave.'),
  Q('control', 2, 2, 'Pasteurization differs from sterilization because it:', ['Kills endospores', 'Reduces the microbial population without killing all microbes', 'Uses chemicals', 'Uses radiation'], 1, 'البسترة بتقتل الممرضات وبتقلل العدد، مش تعقيم.'),
  Q('control', 2, 2, 'Ionizing radiation (gamma rays) kills microbes mainly by:', ['Forming thymine dimers', 'Breaking DNA strands', 'Coagulating proteins', 'Dissolving lipids'], 1, 'الإشعاع المؤين بيقطع الـ DNA وبيخترق بعمق.'),
  Q('control', 2, 2, 'The limited usefulness of UV light is due to its:', ['Poor penetrating power', 'Inability to damage DNA', 'High heat', 'Cost'], 0, 'UV بيعمل thymine dimers بس ما بيخترق؛ للأسطح والهواء.'),
  Q('control', 3, 3, 'Alcohols act mainly by:', ['Dissolving membrane lipids and denaturing proteins', 'Oxidizing DNA', 'Forming free radicals', 'Blocking ribosomes'], 0, 'الكحول بيذيب دهون الغشاء.'),
  Q('control', 3, 3, 'Heavy metals such as silver and mercury act by:', ['Inactivating proteins', 'Breaking DNA', 'Dissolving lipids', 'Blocking cell wall synthesis'], 0, 'المعادن الثقيلة بترتبط بالبروتينات وبتعطلها.'),
  Q('control', 3, 3, 'Glutaraldehyde is used for medical equipment because it:', ['Is non-toxic', 'Is a high-level sterilant for heat-sensitive items', 'Is safe for skin', 'Is unaffected by organic matter'], 1, 'معقّم عالي المستوى للأدوات اللي ما بتتحمل الحرارة (مثل المناظير).'),
  Q('control', 3, 1, 'Thermal death time (TDT) is:', ['The lowest temperature that kills microbes in 10 min', 'The shortest time to kill all microbes at a given temperature', 'The time for spores to germinate', 'The rate of population decline'], 1, 'TDT = أقصر وقت عند درجة ثابتة. TDP = أقل درجة خلال 10 دقائق.'),
  Q('control', 4, 1, 'A higher microbial load needs a longer exposure time because:', ['Microbes die at a constant rate, so more cells take longer to kill', 'Larger loads produce biofilms only', 'The chemical becomes weaker', 'Microbes mutate faster'], 0, 'الموت بنسبة ثابتة بالدقيقة، فالعدد الأكبر بيحتاج وقت أطول (احتمال البقاء).'),
  Q('control', 4, 3, 'Devices that contact mucous membranes but are not invasive need:', ['High-level germicides', 'Intermediate-level germicides', 'Low-level germicides', 'No treatment'], 1, 'الأدوات شبه الحرجة بتحتاج intermediate-level.'),
  Q('control', 4, 3, 'Soaps work in microbial control mainly by:', ['Mechanically removing microbes and oils', 'Killing spores', 'Breaking DNA', 'Denaturing all proteins'], 0, 'الصابون degerming: بيشيل الأوساخ والميكروبات ميكانيكياً.'),
  Q('control', 4, 3, 'Hydrogen peroxide kills microbes by:', ['Forming reactive hydroxyl free radicals', 'Binding ergosterol', 'Blocking tRNA', 'Mechanical removal'], 0, 'H2O2 بيكوّن جذور حرة مؤكسدة.'),

  /* ---------- 6. Antimicrobial drugs ---------- */
  Q('drugs', 1, 1, 'Selective toxicity means a drug:', ['Kills microbes without harming host cells', 'Kills host cells', 'Affects both equally', 'Has no effect'], 0, 'يأذي الميكروب ويوفّر خلايا الإنسان.'),
  Q('drugs', 1, 2, 'Penicillins and cephalosporins act by:', ['Inhibiting cell wall (peptidoglycan) synthesis', 'Blocking 30S ribosomes', 'Inhibiting DNA gyrase', 'Disrupting membranes'], 0, 'الـ beta-lactams بتمنع بناء الـ peptidoglycan.'),
  Q('drugs', 1, 3, 'Macrolides such as erythromycin bind the:', ['30S subunit', '50S subunit', 'DNA gyrase', 'Cell membrane'], 1, 'الـ macrolides و chloramphenicol على الـ 50S.'),
  Q('drugs', 1, 4, 'Acyclovir is used to treat:', ['Bacterial infections', 'Viral infections (herpes)', 'Fungal infections', 'Worms'], 1, 'acyclovir بيدخل بالـ DNA الفيروسي وبيوقفه.'),
  Q('drugs', 2, 3, 'Aminoglycosides such as streptomycin bind the:', ['30S subunit', '50S subunit', 'Cell wall', 'Membrane sterols'], 0, 'الـ aminoglycosides و tetracyclines على الـ 30S.'),
  Q('drugs', 2, 3, 'Tetracyclines inhibit bacteria by:', ['Blocking attachment of tRNA to the ribosome', 'Breaking DNA', 'Destroying membranes', 'Inhibiting peptidoglycan'], 0, 'بتمنع الـ tRNA من الارتباط بالريبوسوم.'),
  Q('drugs', 2, 4, 'Quinolones (ciprofloxacin) inhibit:', ['DNA gyrase/helicase and DNA replication', 'Cell wall synthesis', '50S ribosome', 'Ergosterol'], 0, 'بتوقف نسخ الـ DNA.'),
  Q('drugs', 2, 4, 'Polymyxins act on:', ['Phospholipids of the cell membrane, especially in Gram-negatives', 'The 30S subunit', 'Folic acid synthesis', 'Viral DNA'], 0, 'بتخرّب الغشاء فبيصير تسريب.'),
  Q('drugs', 3, 4, 'Nystatin and amphotericin B act by:', ['Binding ergosterol in fungal membranes', 'Inhibiting peptidoglycan', 'Blocking 70S ribosomes', 'Inhibiting viral DNA polymerase'], 0, 'الإرجوستيرول بغشاء الفطريات (الإنسان عنده كوليسترول).'),
  Q('drugs', 3, 3, 'The major toxicity of chloramphenicol affects the:', ['Kidney', 'Bone marrow', 'Liver only', 'Brain'], 1, 'بيعمل تثبيط نخاع العظم (aplastic anemia).'),
  Q('drugs', 3, 1, 'The Kirby-Bauer test is used to determine:', ['Antimicrobial susceptibility', 'Toxin production', 'Plasmid presence', 'Mutation rate'], 0, 'أقراص مضادات على آجار، ونقيس منطقة التثبيط.'),
  Q('drugs', 3, 1, 'The minimum inhibitory concentration (MIC) is:', ['The smallest drug concentration that visibly inhibits growth', 'The dose that kills the patient', 'The maximum safe dose', 'The concentration that kills all bacteria'], 0, 'أقل تركيز بيوقف النمو المرئي.'),
  Q('drugs', 4, 3, 'Some antibiotics damage host mitochondria because mitochondria:', ['Have ribosomes similar to bacterial ribosomes', 'Lack membranes', 'Contain sterols', 'Are resistant to drugs'], 0, 'الميتوكوندريا أصلها بكتيري وريبوسوماتها 70S.'),
  Q('drugs', 4, 1, 'A drug targeting a structure found in only a few microbial groups is:', ['Broad-spectrum', 'Narrow-spectrum', 'Host-specific', 'Fungistatic'], 1, 'هدف محدود = طيف ضيق (مثل isoniazid للسل).'),
  Q('drugs', 4, 1, 'Why should the pathogen be identified before treatment?', ['To choose the most effective drug', 'To make treatment more expensive', 'To avoid any lab tests later', 'Because all drugs work equally'], 0, 'معرفة الميكروب وحساسيته بتحدد الدواء الأنسب.'),
  Q('drugs', 4, 2, 'Penicillin is less effective against Gram-negatives mainly because:', ['Their outer membrane restricts drug entry', 'They lack peptidoglycan', 'They lack ribosomes', 'They metabolize penicillin instantly'], 0, 'الـ outer membrane حاجز بيمنع وصول الدواء.'),

  /* ---------- 7. Drug resistance ---------- */
  Q('resist', 1, 1, 'Resistance genes carried together on plasmids are called:', ['Resistance (R) factors', 'Virulence factors', 'Endospores', 'Capsules'], 0, 'الـ R plasmids بتحمل جينات مقاومة لعدة أدوية.'),
  Q('resist', 1, 2, 'Beta-lactamase enzymes cause resistance by:', ['Inactivating the antibiotic', 'Pumping out the drug', 'Changing ribosomes', 'Blocking transcription'], 0, 'بتكسّر حلقة الـ beta-lactam.'),
  Q('resist', 1, 3, 'Antibiotic use favors the survival of:', ['Sensitive cells', 'Resistant cells', 'Dead cells', 'All cells equally'], 1, 'الانتقاء الطبيعي: الحساس بيموت والمقاوم بيضل.'),
  Q('resist', 2, 1, 'Resistance spreads rapidly among bacteria mainly by:', ['Horizontal gene transfer', 'Binary fission only', 'Protein mutation', 'RNA replication'], 0, 'conjugation و transformation و transduction.'),
  Q('resist', 2, 1, 'Intrinsic resistance differs from acquired resistance because it:', ['Is naturally present in the organism', 'Requires plasmids', 'Is always transferred horizontally', 'Comes only from mutation'], 0, 'الطبيعية موجودة أصلاً بالكائن.'),
  Q('resist', 2, 2, 'MRSA resists methicillin mainly through:', ['Altered penicillin-binding proteins', 'An efflux pump', 'A thicker capsule', 'Loss of ribosomes'], 0, 'الـ mecA بيعطي PBP2a ما بيرتبط فيه الدواء.'),
  Q('resist', 3, 2, 'Pseudomonas is intrinsically resistant to many drugs mainly because of:', ['Efflux pumps and low outer-membrane permeability', 'Its DNA size', 'Its capsule absence', 'Spore formation'], 0, 'مضخات طرد + نفاذية قليلة.'),
  Q('resist', 3, 3, 'Widespread antibiotic use creates selective pressure that leads to:', ['Dominance of resistant populations', 'Lower infection rates', 'Elimination of resistant microbes', 'Lower mutation rates'], 0, 'المقاوم بيسيطر مع الوقت.'),
  Q('resist', 3, 3, 'The most critical limitation of antimicrobial chemotherapy is:', ['The risk of resistance development', 'Drug color', 'Route of administration', 'Taste'], 0, 'المقاومة بتخلي الأدوية تفقد فعاليتها.'),
  Q('resist', 3, 1, 'Transduction transfers bacterial DNA by:', ['A bacteriophage', 'Direct cell contact through a pilus', 'Uptake of free DNA', 'Binary fission'], 0, 'phage = transduction؛ pilus = conjugation؛ DNA حر = transformation.'),
  Q('resist', 4, 3, 'Combination therapy is used partly because it:', ['Gives a synergistic effect and reduces resistance', 'Always causes antagonism', 'Removes the need for diagnosis', 'Increases toxicity only'], 0, 'دوائين مع بعض أثرهم أكبر وصعب الميكروب يقاوم الاثنين.'),
  Q('resist', 4, 2, 'A bacterium pumps the drug out before it reaches its target. This mechanism is:', ['Efflux', 'Drug inactivation', 'Target alteration', 'Alternative pathway'], 0, 'efflux pump.'),
  Q('resist', 4, 1, 'A spontaneous mutation giving resistance is passed to daughter cells by:', ['Vertical transmission (binary fission)', 'Transduction', 'Conjugation', 'Transformation'], 0, 'الطفرة بتنتقل للخلايا البنات بالانقسام (vertical).'),

  /* ---------- 8. Infection & disease ---------- */
  Q('infect', 1, 1, 'A pathogen that causes disease in a healthy host is a(n):', ['True pathogen', 'Opportunistic pathogen', 'Commensal', 'Passive carrier'], 0, 'True pathogen مثل plague bacillus.'),
  Q('infect', 1, 2, 'The incubation period is the time between:', ['Infection and the first symptoms', 'Symptoms and recovery', 'Recovery and death', 'Treatment and cure'], 0, 'من دخول الميكروب لأول أعراض.'),
  Q('infect', 1, 4, 'An infection acquired during a hospital stay is:', ['Nosocomial', 'Zoonotic', 'Endemic', 'Congenital'], 0, 'Nosocomial = مكتسبة بالمستشفى.'),
  Q('infect', 1, 2, 'Objective evidence of disease observed by a clinician is a:', ['Sign', 'Symptom', 'Syndrome', 'Reservoir'], 0, 'Sign موضوعي (حرارة، طفح). Symptom شعور المريض.'),
  Q('infect', 2, 2, 'The stage with vague feelings of discomfort is the:', ['Prodromal stage', 'Incubation period', 'Period of invasion', 'Convalescence'], 0, 'Prodromal = أعراض مبهمة قبل الذروة.'),
  Q('infect', 2, 2, 'An increase in circulating white blood cells is called:', ['Leukocytosis', 'Leukopenia', 'Viremia', 'Septicemia'], 0, 'Leukocytosis = زيادة. Leukopenia = نقص.'),
  Q('infect', 2, 3, 'A person who harbors a pathogen without symptoms but can spread it is a:', ['Carrier', 'Vector', 'Reservoir only', 'Host cell'], 0, 'asymptomatic carrier.'),
  Q('infect', 2, 3, 'A disease indigenous to animals but transmissible to humans is a:', ['Zoonosis', 'Nosocomial infection', 'Opportunistic infection', 'Sequela'], 0, 'Zoonosis مثل brucellosis.'),
  Q('infect', 3, 3, 'A vector that is part of the pathogen\'s life cycle is a:', ['Biological vector', 'Mechanical vector', 'Passive carrier', 'Fomite'], 0, 'مثل بعوضة الملاريا.'),
  Q('infect', 3, 1, 'Exoenzymes help virulence mainly by:', ['Digesting host tissues to allow invasion', 'Neutralizing antibiotics', 'Making ATP', 'Forming spores'], 0, 'مثل hyaluronidase (spreading factor) و collagenase.'),
  Q('infect', 3, 1, 'Leukocidins are:', ['Toxic to white blood cells', 'Enzymes that clot plasma', 'Endotoxins', 'Adhesins'], 0, 'بتقتل كريات الدم البيضاء.'),
  Q('infect', 3, 4, 'Universal precautions assume that:', ['All body fluids may contain infectious agents', 'Only blood is dangerous', 'Only symptomatic patients are infectious', 'Only airborne pathogens matter'], 0, 'نعامل كل سوائل الجسم كأنها معدية.'),
  Q('infect', 4, 2, 'Long-term or permanent damage after an infection is called a:', ['Sequela', 'Prodrome', 'Syndrome', 'Convalescence'], 0, 'Sequelae مثل الحمى الروماتيزمية بعد التهاب الحلق.'),
  Q('infect', 4, 3, 'A healthcare worker moves microbes between patients without being infected. They act as a:', ['Passive carrier', 'Biological vector', 'Chronic carrier', 'Reservoir'], 0, 'الناقل السلبي بينقل على يديه بدون عدوى.'),
  Q('infect', 4, 4, 'The most common site of nosocomial infections is the:', ['Urinary tract', 'Skin only', 'Brain', 'Eye'], 0, 'التهابات المسالك (القسطرة) أشيع شي.'),
  Q('infect', 4, 1, 'Losing the capsule makes a pathogen:', ['Less resistant to phagocytosis', 'More virulent', 'More motile', 'Produce more toxin'], 0, 'الكبسولة antiphagocytic.'),

  /* ---------- 9. Gram-positive cocci ---------- */
  Q('gpos', 1, 1, 'Staphylococcus aureus appears as:', ['Gram-positive cocci in clusters', 'Gram-positive cocci in chains', 'Gram-negative rods', 'Spirochetes'], 0, 'Staph = عناقيد (clusters). Strep = سلاسل.'),
  Q('gpos', 1, 1, 'A positive coagulase test identifies:', ['S. aureus', 'S. epidermidis', 'Streptococcus', 'Enterococcus'], 0, 'الـ coagulase بيميّز S. aureus.'),
  Q('gpos', 1, 2, 'Streptococci are:', ['Catalase negative', 'Catalase positive', 'Oxidase positive', 'Spore forming'], 0, 'Strep catalase سالب؛ Staph موجب.'),
  Q('gpos', 1, 2, 'S. mutans is associated with:', ['Dental caries', 'Meningitis', 'Typhoid', 'Impetigo'], 0, 'بيعمل biofilm (plaque) على الأسنان.'),
  Q('gpos', 2, 2, 'Lancefield grouping is based on:', ['Cell wall carbohydrate antigen', 'DNA sequence', 'Toxin type', 'Capsule'], 0, 'مستضد كربوهيدراتي بالجدار (A, B, ...).'),
  Q('gpos', 2, 2, 'Clear (complete) hemolysis on blood agar is:', ['Beta hemolysis', 'Alpha hemolysis', 'Gamma hemolysis', 'No hemolysis'], 0, 'beta = شفاف؛ alpha = أخضر جزئي؛ gamma = ولا شي.'),
  Q('gpos', 2, 2, 'The main virulence factor of S. pyogenes is:', ['M protein', 'Coagulase', 'Flagella', 'Endospores'], 0, 'الـ M protein ضد البلعمة.'),
  Q('gpos', 2, 1, 'A superficial contagious skin infection in children with crusted lesions is:', ['Impetigo', 'Cellulitis', 'Carbuncle', 'Abscess'], 0, 'Impetigo (Staph أو Strep).'),
  Q('gpos', 3, 1, 'Infections of prosthetic valves and catheters are most often due to:', ['S. epidermidis', 'S. pyogenes', 'S. pneumoniae', 'Salmonella'], 0, 'بيعمل biofilm على الأجهزة الطبية.'),
  Q('gpos', 3, 2, 'Rheumatic heart disease weeks after a throat infection is due to:', ['M protein cross-reactivity', 'Endotoxin', 'Capsule', 'Flagella'], 0, 'الأجسام المضادة ضد M protein بتهاجم القلب.'),
  Q('gpos', 3, 2, 'Group B streptococcus mainly affects:', ['Neonates', 'Elderly only', 'Animals only', 'Adults only'], 0, 'S. agalactiae: إنتان والتهاب سحايا عند حديثي الولادة.'),
  Q('gpos', 3, 2, 'Viridans streptococci can cause:', ['Endocarditis', 'Cholera', 'Typhoid', 'Dysentery'], 0, 'من الفم للدم، ثم على صمامات القلب.'),
  Q('gpos', 4, 2, 'A child has pneumonia due to encapsulated Gram-positive diplococci. The key virulence factor is:', ['Capsule', 'Flagella', 'Spores', 'Coagulase'], 0, 'S. pneumoniae: الكبسولة أهم عامل.'),
  Q('gpos', 4, 2, 'S. pneumoniae is usually cultured on:', ['Blood agar', 'MacConkey agar', 'Simple nutrient agar only', 'Chocolate agar only'], 0, 'بيحتاج وسط غني مثل blood agar (alpha).'),
  Q('gpos', 4, 2, 'The most invasive streptococcal pathogen is:', ['S. pyogenes', 'Viridans', 'S. mutans', 'Enterococcus'], 0, 'Group A: من التهاب الحلق للـ necrotizing fasciitis.'),

  /* ---------- 10. Gram-negative bacteria ---------- */
  Q('gneg', 1, 1, 'Enterobacteriaceae are typically:', ['Glucose fermenters and oxidase negative', 'Oxidase positive', 'Obligate aerobes', 'Spore forming'], 0, 'بيخمّروا glucose، بيرجعوا nitrate، oxidase سالب.'),
  Q('gneg', 1, 1, 'Which is a non-lactose fermenter?', ['Salmonella', 'E. coli', 'Klebsiella', 'Enterobacter'], 0, 'Salmonella و Shigella و Proteus ما بيخمّروا lactose.'),
  Q('gneg', 1, 2, 'Pseudomonas aeruginosa is:', ['Oxidase positive', 'Oxidase negative', 'Gram-positive', 'An obligate anaerobe'], 0, 'oxidase موجب، ويميّزه عن المعويات.'),
  Q('gneg', 1, 3, 'Haemophilus is cultured on:', ['Chocolate agar', 'MacConkey agar', 'Mannitol salt agar', 'Simple agar'], 0, 'بيحتاج hemin و NAD من الدم المسخّن.'),
  Q('gneg', 2, 1, 'Lactose fermentation differentiates:', ['Coliforms from non-coliforms', 'Gram-positives from Gram-negatives', 'Aerobes from anaerobes', 'Viruses from bacteria'], 0, 'MacConkey: coliforms وردي.'),
  Q('gneg', 2, 1, 'The antigen always present in enterics is the:', ['O antigen', 'H antigen', 'K antigen', 'Capsule antigen'], 0, 'O (جزء من LPS) دايماً؛ H بالمتحركة؛ K بالمكبسلة.'),
  Q('gneg', 2, 1, 'Salmonella typhi spreads mainly by the:', ['Fecal-oral route', 'Airborne route', 'Vectors', 'Skin contact'], 0, 'أكل أو مي ملوثة.'),
  Q('gneg', 2, 3, 'Haemophilus requires:', ['Hemin (X) and NAD (V)', 'High salt', 'Low pH', 'Only oxygen'], 0, 'factors X و V.'),
  Q('gneg', 3, 1, 'A swarming growth pattern on agar from a urine sample suggests:', ['A highly motile organism such as Proteus', 'Spore formation', 'Capsule production', 'Biofilm deficiency'], 0, 'Proteus بيتحرك بقوة على سطح الآجار.'),
  Q('gneg', 3, 1, 'Serratia marcescens produces a:', ['Red pigment', 'Green pigment', 'Blue pigment', 'Yellow pigment'], 0, 'صبغة حمراء (prodigiosin).'),
  Q('gneg', 3, 2, 'Pseudomonas survives in soil, water and hospitals mainly through:', ['Metabolic versatility', 'Spore formation', 'Obligate parasitism', 'Capsule only'], 0, 'بتستعمل مصادر غذاء كثيرة.'),
  Q('gneg', 3, 1, 'Klebsiella pneumoniae virulence is mainly due to its:', ['Capsule', 'Spores', 'Flagella', 'Toxin only'], 0, 'كبسولة كبيرة، ومستعمرات لزجة.'),
  Q('gneg', 4, 3, 'A farmer has undulating fever after contact with livestock; blood shows small Gram-negative coccobacilli. Chronicity is due to:', ['Intracellular persistence in macrophages', 'Spore survival', 'Capsule shedding', 'Rapid toxin production'], 0, 'Brucella بتعيش جوّا الـ macrophages.'),
  Q('gneg', 4, 1, 'A typhoid chronic carrier usually harbors the bacteria in the:', ['Gallbladder', 'Lung', 'Skin', 'Brain'], 0, 'المرارة خزّان S. typhi عند الحاملين.'),
  Q('gneg', 4, 1, 'A Gram-negative rod that ferments glucose, reduces nitrate and is oxidase negative belongs to:', ['Enterobacteriaceae', 'Pseudomonadaceae', 'Vibrionaceae', 'Mycobacteriaceae'], 0, 'هاي الصفات الثلاث تعريف المعويات.'),
  Q('gneg', 4, 3, 'Haemophilus influenzae is an important cause of:', ['Meningitis (in children)', 'Typhoid', 'Cholera', 'Dysentery'], 0, 'السحايا والتهاب لسان المزمار، وفي لقاح Hib.')
];

window.PD_MIC_LESSONS = {
  tools: {
    sum: 'أنواع المجاهر (الضوئية والإلكترونية)، الصبغات القاعدية والحامضية، الصبغات البسيطة والتفريقية والخاصة، وخطوات صبغة **Gram** و **acid-fast**.',
    sec: [
      { h: 'أنواع المجاهر', en: 'Microscopes', idea: 'الضوئي للعينات العادية والحية، والإلكتروني لتكبير ودقة أعلى بكثير.',
        blocks: [
          { k: 'terms', i: [
            ['Brightfield', 'الأشيع؛ ضوء مرئي، والعينة غامقة على خلفية فاتحة'],
            ['Darkfield', 'خلفية سودا وعينة لامعة؛ للكائنات الحية الرفيعة غير المصبوغة'],
            ['Phase-contrast', 'للخلايا الحية وتفاصيلها'],
            ['Fluorescence', 'صبغات مضيئة وأجسام مضادة مُعلّمة']] },
          { k: 'key', b: 'الـ **darkfield** هو اللي بنشوف فيه **Treponema pallidum** (الزهري).' },
          { k: 'vs', t: 'المجهر الإلكتروني', th: ['النوع', 'شو بيعطي'], rows: [
            ['Electron microscopy', 'إلكترونات بدل الضوء ← high magnification and resolution'],
            ['TEM', 'التفاصيل الداخلية'],
            ['SEM', 'صور سطحية **ثلاثية الأبعاد**']] },
          { k: 'chips', t: 'الضوء المستعمل', i: ['visible light', 'electrons'] }
        ] },
      { h: 'الصبغات وأنواع الصبغ', en: 'Dyes & types of stains', idea: 'الصبغة الموجبة بتصبغ الخلية، والسالبة بتصبغ الخلفية.',
        blocks: [
          { k: 'vs', t: 'قاعدية مقابل حامضية', th: ['', 'Basic dyes', 'Acidic dyes'], rows: [
            ['الشحنة', 'موجبة', 'سالبة'],
            ['شو بتصبغ', 'الخلية، لأن سطحها سالب', 'الخلفية = negative staining'],
            ['أمثلة', 'crystal violet, methylene blue, safranin', 'nigrosin, India ink'],
            ['مفيدة لـ', '—', 'الكبسولة']] },
          { k: 'terms', i: [
            ['Simple stain', 'صبغة وحدة'],
            ['Differential stain', 'بيفرّق بين مجموعات'],
            ['Special stains', 'لإظهار أجزاء معيّنة، مثل flagella والكبسولة']] },
          { k: 'chips', t: 'أمثلة على الـ differential', i: ['**Gram**', 'acid-fast', 'endospore'] }
        ] },
      { h: 'صبغة غرام وصبغة الحمض', scene: 'gram', en: 'Gram & acid-fast stains', idea: 'أربع خطوات لغرام بترتيب ثابت، والـ acid-fast بتكشف الـ Mycobacterium.',
        blocks: [
          { k: 'steps', t: 'خطوات Gram', i: [
            ['الصبغة الأساسية', 'crystal violet · primary'],
            ['بتثبّت الصبغة الأساسية', 'iodine · mordant'],
            ['بتشيل الصبغة من السالبة', 'alcohol · decolorizer'],
            ['الصبغة المقابلة', 'safranin · counterstain']] },
          { k: 'vs', t: 'النتيجة', th: ['النوع', 'اللون', 'ليش'], rows: [
            ['Gram-positive', 'بنفسجي', 'peptidoglycan سميك بيحبس الصبغة'],
            ['Gram-negative', 'وردي أو أحمر', '—']] },
          { k: 'key', b: '**Acid-fast stain** بالـ carbol fuchsin: الـ **Mycobacterium** (فيه **mycolic acid**) بتطلع **حمراء**، والباقي أزرق.' }
        ] }
    ],
    tip: 'ترتيب Gram: **C**rystal → **I**odine → **A**lcohol → **S**afranin. احفظها: «كيف إنت يا سارة».'
  },
  cell: {
    sum: 'صفات الخلية بدائية النواة، الأشكال، الزوائد الخارجية (**flagella, fimbriae, pili, glycocalyx**)، جدار موجبة وسالبة غرام، **Mycobacterium** و **Mycoplasma**، والـ **endospores**.',
    sec: [
      { h: 'الخلية بدائية النواة', en: 'Prokaryotic cells', idea: 'لا نواة ولا عضيّات بغشاء، وريبوسوماتها 70S.',
        blocks: [
          { k: 'pts', i: [
            'ما فيها نواة ولا عضيّات بغشاء، والكروموسوم **دائري**.',
            'بتنقسم بـ **binary fission**، وما في mitotic spindle.',
            'ريبوسوماتها **70S** = 30S + 50S، وعندها **plasmids**.'] },
          { k: 'terms', t: 'الأشكال', i: [
            ['coccus', 'كروي'], ['bacillus', 'عصوي'], ['vibrio', 'فاصلة'],
            ['spirillum', 'حلزوني صلب'], ['spirochete', 'حلزوني مرن']] }
        ] },
      { h: 'زوائد السطح', en: 'Surface structures', idea: 'كل زائدة إلها شغلة: حركة، التصاق، نقل DNA، أو حماية.',
        blocks: [
          { k: 'terms', i: [
            ['Flagella', 'الحركة (motility)'],
            ['Fimbriae', 'شعيرات قصيرة كثيرة للـ attachment على الأسطح والخلايا'],
            ['Pili (sex pili)', 'نقل الـ DNA بين الخلايا (conjugation)'],
            ['Glycocalyx', 'capsule أو slime layer']] },
          { k: 'chips', t: 'شو بيعمل الـ glycocalyx', i: ['حماية من **desiccation**', 'ضد البلعمة', 'التصاق', 'تكوين **biofilm**'] }
        ] },
      { h: 'جدار الخلية', en: 'Cell wall', idea: 'سماكة الـ peptidoglycan والـ outer membrane بيفرقوا بين الموجبة والسالبة.',
        blocks: [
          { k: 'vs', th: ['', 'Gram-positive', 'Gram-negative'], rows: [
            ['peptidoglycan', '**سميك**', 'رفيع'],
            ['إضافات', 'teichoic و lipoteichoic acids', 'outer membrane فيه LPS']] },
          { k: 'key', b: 'بالـ **LPS**: الـ **lipid A** هو الجزء السام (**endotoxin**)، والـ **O polysaccharide** مسؤول عن **antigenic variation**.' },
          { k: 'terms', t: 'جدران خاصة', i: [
            ['Mycobacterium', 'جدار فيه mycolic acid شمعي، فهو acid-fast'],
            ['Mycoplasma', '**ما إله جدار**، وبيدخّل sterols بغشاءه']] }
        ] },
      { h: 'الأبواغ الداخلية', scene: 'spore', en: 'Endospores', idea: 'حالة سكون صلبة جداً، مش للتكاثر، وبتتحمل الغلي.',
        blocks: [
          { k: 'pts', i: [
            '**Endospore** = حالة **dormant**، صلبة جداً، و**غير تكاثرية**.',
            'بتتحمل الحرارة والجفاف والمطهرات.'] },
          { k: 'chips', t: 'مين بيعملها', i: ['Bacillus', 'Clostridium'] },
          { k: 'key', b: '**الغلي ما بيقتلها**؛ بدها autoclave أو high-level sterilants.' }
        ] }
    ],
    tip: '**F**lagella = **F**ast (حركة)، **F**imbriae = **F**ix (التصاق)، **P**ili = **P**ass DNA.'
  },
  nutrition: {
    sum: 'المغذيات (الكبرى والصغرى، العضوية وغير العضوية)، أنواع التغذية، طرق النقل، العوامل البيئية (الحرارة، الأكسجين)، ومنحنى النمو.',
    sec: [
      { h: 'المغذيات والعناصر', en: 'Nutrients & elements', idea: 'الخلية بتاخد مواد من البيئة: كبرى بكميات كبيرة، وصغرى بكميات ضئيلة.',
        blocks: [
          { k: 'terms', i: [
            ['Nutrition', 'أخذ المواد الكيميائية من البيئة واستعمالها لنشاط الخلية'],
            ['Macronutrients', 'كميات كبيرة: C, H, O, N, S, P، والبروتينات والكربوهيدرات'],
            ['Micronutrients / trace', 'كميات ضئيلة: Zn, Mn, Ni'],
            ['Organic', 'فيها C و H، مثل البروتينات'],
            ['Inorganic', 'ذرات غير C و H معاً: معادن، أملاح، ماء، غازات'],
            ['Growth factors', 'essential organic nutrients: أحماض أمينية أساسية، فيتامينات']] },
          { k: 'vs', t: 'وظيفة كل عنصر', th: ['العنصر', 'لشو'], rows: [
            ['N', 'بناء DNA و RNA و ATP؛ أكبر خزان إله N2 gas'],
            ['S', 'بالـ methionine و cysteine'],
            ['Fe', 'نقل الإلكترونات'],
            ['H', 'تفاعلات الأكسدة والاختزال بالتنفس'],
            ['O2', 'حوالي 20% من الجو']] }
        ] },
      { h: 'أنواع التغذية', en: 'Nutritional types', idea: 'سؤالين: من وين الكربون، ومن وين الطاقة.',
        blocks: [
          { k: 'vs', th: ['المصدر', 'النوع', 'من وين'], rows: [
            ['الكربون', 'autotroph', 'CO2'],
            ['الكربون', 'heterotroph', 'كربون عضوي من كائنات ثانية'],
            ['الطاقة', 'phototroph', 'ضوء الشمس'],
            ['الطاقة', 'chemotroph', 'تفاعلات كيميائية']] }
        ] },
      { h: 'النقل عبر الغشاء', en: 'Transport', idea: 'السلبي بدون طاقة مع التدرج، والنشط بطاقة عكسه.',
        blocks: [
          { k: 'terms', t: 'Passive transport: بدون طاقة، من التركيز العالي للمنخفض', i: [
            ['diffusion', 'انتشار عادي'],
            ['osmosis', 'انتشار **الماء**'],
            ['facilitated diffusion', 'ببروتين ناقل بدون طاقة']] },
          { k: 'key', b: '**Active transport** بيحتاج **طاقة + carrier proteins**، وبيمشي عكس التدرج.' },
          { k: 'terms', t: 'طرق ثانية', i: [
            ['Group translocation', 'بيعدّل المادة وهي داخلة'],
            ['Bulk transport / endocytosis', 'للجزيئات الكبيرة']] }
        ] },
      { h: 'العوامل البيئية', en: 'Environmental factors', idea: 'الحرارة والأكسجين أهم عاملين، والحرارة بتأثر على الإنزيمات.',
        blocks: [
          { k: 'vs', t: 'Temperature', th: ['النوع', 'الحرارة'], rows: [
            ['psychrophile', 'تحت 15°C، وبينمو عند 0'],
            ['mesophile', '20–40، أغلب الممرضات'],
            ['thermophile', 'فوق 45']] },
          { k: 'chips', t: 'حسب الأكسجين', i: ['obligate aerobe', 'facultative anaerobe', 'microaerophile', 'aerotolerant anaerobe', 'obligate anaerobe'] },
          { k: 'pts', i: [
            '**aerotolerant anaerobe**: ما بيستخدم الأكسجين بس بيتحمله.',
            '**Superoxide dismutase** و **catalase** بيعادلوا نواتج الأكسجين السامة.',
            'كمان الـ pH والضغط الأسموزي (halophiles).'] },
          { k: 'key', b: 'الـ **barometric pressure** أقل عامل تأثيراً.' }
        ] },
      { h: 'منحنى النمو', scene: 'growth', en: 'Growth curve', idea: 'أربع مراحل، وأقصى نمو بالـ log وهو أحسن وقت للمضادات.',
        blocks: [
          { k: 'steps', i: [
            ['فترة «مسطحة» للتأقلم مع نمو قليل', 'Lag phase'],
            ['**أقصى نمو**', 'Exponential (log) phase'],
            ['النمو = الموت', 'Stationary phase'],
            ['الخلايا بتموت أُسّياً بفضلاتها', 'Death phase']] },
          { k: 'key', b: 'الـ **log phase** أحسن وقت لتأثير المضادات.' },
          { k: 'terms', t: 'القياس', i: [['viable colony count', 'عد المستعمرات'], ['turbidity', 'العكارة؛ كل ما زادت = نمو عالي']] }
        ] }
    ],
    tip: 'منحنى النمو = **L**azy → **L**og → **S**teady → **D**ead.'
  },
  ecology: {
    sum: 'العلاقات بين الكائنات (symbiosis, mutualism, commensalism, parasitism, synergism, antagonism)، والفلورا الطبيعية ودورها.',
    sec: [
      { h: 'العلاقات الميكروبية', en: 'Microbial associations', scene: 'symbiosis', idea: 'مين بيستفيد ومين بيتضرر: هيك بنعرف نوع العلاقة.',
        blocks: [
          { k: 'terms', i: [
            ['Symbiotic', 'علاقة غذائية قريبة **لازمة لواحد أو للاثنين**'],
            ['Non-symbiotic', 'كائنات حرة ما بتعتمد على بعض']] },
          { k: 'vs', th: ['العلاقة', 'الأول', 'الثاني'], rows: [
            ['Mutualism', 'بيستفيد', 'بيستفيد'],
            ['Commensalism', 'بيستفيد', 'ما بيتأثر'],
            ['Parasitism', 'بيستفيد', 'بيتضرر']] },
          { k: 'terms', i: [['Synergism', 'تعاون بيعطي أثر أكبر'], ['Antagonism', 'تنافس؛ ميكروب بيمنع غيره']] },
          { k: 'key', b: 'إنتاج المضادات الحيوية بالطبيعة فايدته **تقليل المنافسة على الغذاء والمكان**.' }
        ] },
      { h: 'الفلورا الطبيعية', en: 'Normal (resident) flora', idea: 'ميكروبات عايشة معنا وبتحمينا، بس ممكن تنقلب علينا.',
        blocks: [
          { k: 'pts', i: [
            '**Resident flora**: ميكروبات عايشة مع الجسم بعلاقة **mutual أو commensal**.',
            '**Microbial antagonism**: الفلورا بتنافس الضار و**بتمنع تكاثره**.'] },
          { k: 'terms', t: 'أمثلة', i: [['E. coli', 'بالقولون'], ['S. epidermidis', 'على الجلد']] },
          { k: 'key', b: 'المضادات **واسعة الطيف** بتقتل الفلورا، فبيصير **superinfection**.' },
          { k: 'chips', t: 'أمثلة superinfection', i: ['Candida', 'C. difficile'] },
          { k: 'pts', i: ['الفلورا بتصير **opportunistic** لما تضعف المناعة أو توصل لمكان معقّم.'] }
        ] }
    ],
    tip: '**Mutual** = الاثنين مبسوطين. **Commensal** = واحد مبسوط والثاني ولا على باله. **Parasite** = واحد على حساب الثاني.'
  },
  control: {
    sum: 'المصطلحات (التعقيم والتطهير، cidal و static)، عوامل القتل (**TDT**، الحمل الميكروبي)، الطرق الفيزيائية (الحرارة، البرودة، الإشعاع، الترشيح)، والمواد الكيميائية ومستوياتها.',
    sec: [
      { h: 'المصطلحات وسرعة القتل', en: 'Terms & death rate', idea: 'التعقيم بيقتل كل شي حتى الـ spores، والباقي بيقلّل بس.',
        blocks: [
          { k: 'terms', i: [
            ['Sterilization', 'قتل كل شي حتى الـ spores'],
            ['Disinfection', 'للأدوات والأسطح'],
            ['Antisepsis', 'للجلد'],
            ['Microbicidal', 'بيقتل'],
            ['Microbistatic', '**بيوقف النمو**'],
            ['Degerming', 'إزالة ميكانيكية، مثل الصابون']] },
          { k: 'terms', t: 'قياس القتل', i: [
            ['TDT', 'أقصر وقت لقتل كل الميكروبات عند درجة ثابتة'],
            ['TDP', 'أقل درجة بتقتل خلال 10 دقائق']] },
          { k: 'key', b: 'الميكروبات بتموت **بنسبة ثابتة**، فالحمل الأكبر بيحتاج وقت أطول (**statistical probability of survival**).' }
        ] },
      { h: 'الطرق الفيزيائية', en: 'Physical methods', scene: 'steril', idea: 'الحرارة الرطبة بالـ autoclave هي اللي بتقتل الـ spores.',
        blocks: [
          { k: 'vs', t: 'الحرارة', th: ['الطريقة', 'شو بتعمل'], rows: [
            ['Moist heat · autoclave 121°C', 'بيقتل الـ spores'],
            ['Boiling', 'ما بيقدر **يدمر الـ endospores**'],
            ['Pasteurization', 'بتقلل الميكروبات **بدون ما تقتل الكل**'],
            ['Dry heat', 'incineration (حرق) والفرن الحار']] },
          { k: 'terms', t: 'البرودة والتجفيف', i: [
            ['Refrigeration', 'بتبطّئ النمو لحفظ الأكل والمزارع'],
            ['Desiccation', 'سحب الماء فيتوقف الأيض'],
            ['Lyophilization', 'تجفيد']] },
          { k: 'vs', t: 'الإشعاع', th: ['النوع', 'الأثر', 'الاختراق'], rows: [
            ['Ionizing radiation (gamma)', '**بيقطع الـ DNA**', 'عميق'],
            ['UV', 'بيعمل thymine dimers', '**ضعيف**']] },
          { k: 'key', b: '**Filtration** لتعقيم **السوائل الحساسة للحرارة والهواء**.' }
        ] },
      { h: 'المواد الكيميائية', en: 'Chemical agents', idea: 'ثلاث مستويات حسب الأداة، ولكل مادة طريقة بتقتل فيها.',
        blocks: [
          { k: 'vs', t: 'المستويات', th: ['المستوى', 'لشو'], rows: [
            ['High-level (sterilants)', 'بتقتل الـ spores؛ للأدوات الغازية'],
            ['Intermediate-level', 'أدوات **بتلمس الأغشية المخاطية بس مش غازية**'],
            ['Low-level', 'للأسطح']] },
          { k: 'chips', t: 'أمثلة high-level', i: ['glutaraldehyde للأدوات الحساسة للحرارة', 'ethylene oxide gas'] },
          { k: 'terms', t: 'كيف بتقتل', i: [
            ['Alcohols', 'بتذيب دهون الغشاء'],
            ['Hydrogen peroxide', 'بيعمل hydroxyl free radicals'],
            ['Heavy metals (silver, mercury)', '**بتعطّل البروتينات**'],
            ['Surfactants و quats', 'بتخرّب الغشاء'],
            ['Chlorhexidine', 'تعقيم الجلد قبل العمليات'],
            ['Triclosan', 'بيضاف للصابون']] },
          { k: 'pts', i: ['**الصابون** بيشيل الميكروبات **ميكانيكياً**.'] },
          { k: 'chips', t: 'صفات المطهر الجيد', i: ['**بيذوب بالماء أو الكحول**', 'سريع بتركيز قليل', 'غير سام', 'غير مسبب للتآكل'] }
        ] }
    ],
    tip: 'الغلي والبسترة ما بيعقّموا. الـ spores بدها **autoclave** أو **glutaraldehyde** أو **ethylene oxide**.'
  },
  drugs: {
    sum: 'مبادئ العلاج (selective toxicity، الطيف، تحديد الميكروب، Kirby-Bauer، MIC، synergism)، وآلية عمل المضادات حسب الهدف، ومضادات الفطريات والفيروسات.',
    sec: [
      { h: 'مبادئ العلاج', en: 'Principles', idea: 'الدواء المثالي بيقتل الميكروب بدون ما يأذي خلايانا، وبنختاره بعد ما نعرف الميكروب.',
        blocks: [
          { k: 'key', b: '**Selective toxicity**: الدواء **بيقتل الميكروب بدون ما يأذي الخلايا**، فبيقلل ضرر الأنسجة.' },
          { k: 'vs', t: 'الطيف', th: ['', 'مثال'], rows: [
            ['Broad-spectrum', 'carbapenems و tetracycline؛ ممكن يعمل superinfection'],
            ['Narrow-spectrum', 'isoniazid']] },
          { k: 'pts', i: ['لازم **نحدد الميكروب** أول، عشان نختار **أنجع دواء**.'] },
          { k: 'terms', i: [
            ['Kirby-Bauer (disk diffusion)', 'لتحديد **الحساسية**'],
            ['MIC', '**أقل تركيز بيمنع النمو المرئي**'],
            ['Synergism', 'أثر الدواءين مع بعض **أكبر** من كل واحد لحاله']] }
        ] },
      { h: 'مثبطات الجدار', en: 'Cell wall inhibitors', idea: 'بتمنع بناء الـ peptidoglycan، وأضعف ضد السالبة.',
        blocks: [
          { k: 'chips', t: 'Beta-lactams بتمنع بناء الـ peptidoglycan', i: ['penicillins', 'cephalosporins', 'carbapenems', 'وكمان vancomycin'] },
          { k: 'key', b: 'الـ penicillin أضعف ضد **Gram-negative**، لأن الـ **outer membrane** بيمنع دخوله.' }
        ] },
      { h: 'مثبطات صنع البروتين', en: 'Protein synthesis inhibitors', idea: 'الفرق بين ريبوسوم 70S و 80S هو سر الانتقائية.',
        blocks: [
          { k: 'vs', t: 'مين على أي وحدة', th: ['الدواء', 'الهدف'], rows: [
            ['Aminoglycosides (streptomycin)', '30S'],
            ['Tetracyclines', 'بتمنع **ارتباط الـ tRNA** بالريبوسوم'],
            ['Macrolides (erythromycin, azithromycin)', '50S'],
            ['Chloramphenicol', '50S']] },
          { k: 'key', b: 'البكتيريا **70S** والإنسان **80S**. الـ **mitochondria** ريبوسوماتها **شبه البكتيرية**، فممكن تتأذى.' },
          { k: 'pts', i: ['سمّية الـ **chloramphenicol** على **نخاع العظم**.'] }
        ] },
      { h: 'أهداف ثانية، الفطريات والفيروسات', scene: 'virus:acv', en: 'Other targets, antifungals & antivirals', idea: 'لكل هدف بالميكروب دواء: الغشاء، الـ DNA، الفولات، الإرغوستيرول.',
        blocks: [
          { k: 'vs', th: ['الدواء', 'شو بيعمل'], rows: [
            ['Polymyxins', 'بتتفاعل مع phospholipids الغشاء، خصوصاً بسالبة غرام ← تسريب'],
            ['Quinolones (ciprofloxacin)', 'بتمنع DNA gyrase/helicase ونسخ الـ DNA'],
            ['Sulfonamides', 'بتمنع بناء الـ folic acid'],
            ['Isoniazid', 'للسل (Mycobacterium tuberculosis)']] },
          { k: 'terms', t: 'الفطريات والفيروسات', i: [
            ['amphotericin B و nystatin', '**بترتبط بالـ ergosterol** بغشاء الفطر'],
            ['acyclovir', '**بيدخل بالـ DNA الفيروسي** (الهربس)']] }
        ] }
    ],
    tip: '«اشتري بـ **30** وبيع بـ **50**»: **A**minoglycosides و **T**etracyclines على 30S؛ **M**acrolides و **C**hloramphenicol على 50S.'
  },
  resist: {
    sum: 'المقاومة الطبيعية والمكتسبة، نقل الجينات (conjugation, transformation, transduction) والـ **R factors**، آليات المقاومة، والانتقاء الطبيعي.',
    sec: [
      { h: 'من وين بتيجي المقاومة وكيف بتنتشر', en: 'Origin & spread', idea: 'إما طبيعية بالكائن، أو مكتسبة وبتنتقل بسرعة بين البكتيريا.',
        blocks: [
          { k: 'terms', i: [
            ['Intrinsic resistance', 'موجودة **طبيعياً** بالكائن، مثل Pseudomonas'],
            ['Acquired', 'من طفرة أو جينات جديدة']] },
          { k: 'terms', t: 'horizontal gene transfer', i: [
            ['conjugation', 'عبر الـ pilus'],
            ['transformation', 'DNA حر'],
            ['transduction', 'عبر phage']] },
          { k: 'key', b: 'الـ **plasmids** بتحمل مجموعة جينات مقاومة اسمها **resistance (R) factors**.' },
          { k: 'pts', i: ['الطفرة العفوية بتنتقل للخلايا البنات بالانقسام (vertical).'] }
        ] },
      { h: 'آليات المقاومة', en: 'Mechanisms', idea: 'البكتيريا يا بتكسر الدواء، يا بتغيّر الهدف، يا بتطرده.',
        blocks: [
          { k: 'terms', i: [
            ['Drug inactivation', 'الـ beta-lactamase بيكسّر حلقة الـ beta-lactam'],
            ['Altered target', 'penicillin-binding proteins متغيّرة، أو ريبوسوم متغيّر'],
            ['Efflux pumps', 'بتطرد الدواء'],
            ['نفاذية قليلة', 'للـ outer membrane'],
            ['مسار أيضي بديل', '—']] },
          { k: 'key', b: 'الـ **MRSA** عنده **PBP2a** متغيّر. والـ efflux مع النفاذية القليلة أساس مقاومة **Pseudomonas**.' }
        ] },
      { h: 'الانتقاء الطبيعي', scene: 'resist', en: 'Natural selection', idea: 'الدواء بيقتل الحساس، فبيضل المقاوم وبيسيطر.',
        blocks: [
          { k: 'flow', i: ['الدواء بيقتل الحساس', 'المقاوم بيضل', 'المقاوم بيسيطر'] },
          { k: 'pts', i: [
            'اسمها **selective pressure**.',
            'الاستعمال العشوائي والجرعات الناقصة بيسرّعوا المقاومة، وهي **أخطر حد** للعلاج بالمضادات.'] },
          { k: 'key', b: '**Combination therapy** بيعطي synergism وبيقلل فرصة المقاومة.' }
        ] }
    ],
    tip: 'نقل الجينات: **C**onjugation = **C**ontact، **T**ransformation = **T**aking free DNA، Trans**d**uction = vi**r**us (phage).'
  },
  infect: {
    sum: 'أنواع الممرضات وعوامل الضراوة، مراحل العدوى وأنواعها، العلامات والأعراض، الخزّانات والحاملين والنواقل وطرق الانتقال، والعدوى المكتسبة بالمستشفى.',
    sec: [
      { h: 'الممرضات والضراوة', en: 'Pathogens & virulence', idea: 'الممرض بيلتصق، بيهرب من البلعمة، وبيهضم الأنسجة ليغزو.',
        blocks: [
          { k: 'terms', i: [
            ['True pathogen', 'بيمرّض **شخص سليم**، مثل plague bacillus'],
            ['Opportunistic', 'بيمرّض **لما تضعف المناعة**، وغالباً من الفلورا'],
            ['Infectious dose', 'أقل عدد ميكروبات لازم لتبدأ العدوى']] },
          { k: 'vs', t: 'عوامل الضراوة', th: ['العامل', 'شو بيعمل'], rows: [
            ['fimbriae', 'التصاق ← colonization and persistence'],
            ['capsule', 'ضد البلعمة'],
            ['hyaluronidase', 'بيكسّر النسيج الضام (spreading factor)'],
            ['coagulase', 'بيجلّط البلازما'],
            ['Leukocidins', 'سامة لكريات الدم البيضاء'],
            ['endotoxin', 'lipid A بسالبة غرام']] },
          { k: 'key', b: '**Exoenzymes** بيفرزها الممرض **ليهضم الأنسجة ويغزو**.' }
        ] },
      { h: 'مسار العدوى وأنواعها', en: 'Course & types of infection', scene: 'infcourse', idea: 'أربع مراحل للعدوى، وبنصنّفها حسب المكان والمدة.',
        blocks: [
          { k: 'steps', i: [
            ['من العدوى لأول أعراض', 'Incubation period'],
            ['**أعراض مبهمة**', 'Prodromal stage'],
            ['الذروة', 'Period of invasion'],
            ['التعافي', 'Convalescent period']] },
          { k: 'terms', t: 'حسب المكان', i: [
            ['Localized', '**محصورة بنسيج واحد**'],
            ['Systemic', 'منتشرة بالدم'],
            ['Focal', 'من مكان لمكان ثاني'],
            ['Mixed', 'أكثر من ميكروب']] },
          { k: 'terms', t: 'حسب المدة', i: [
            ['Acute', 'قصيرة'],
            ['Chronic', '**بتستمر فترة طويلة**'],
            ['Sequelae', '**ضرر طويل أو دائم**']] },
          { k: 'vs', t: 'علامة أو عرض', th: ['', 'شو هو', 'مثال'], rows: [
            ['Sign', 'دليل **موضوعي** بيشوفه الطبيب', 'fever، طفح'],
            ['Symptom', 'إحساس المريض', '—'],
            ['Syndrome', 'مجموعة', '—']] },
          { k: 'chips', t: 'بالدم', i: ['leukocytosis = زيادة WBCs', 'leukopenia', 'bacteremia', 'septicemia', 'viremia'] },
          { k: 'pts', i: ['الـ **edema** من علامات الالتهاب.'] }
        ] },
      { h: 'الخزّانات وطرق الانتقال', en: 'Reservoirs & transmission', idea: 'الممرض عنده بيت، وحامل، وطريق للانتقال.',
        blocks: [
          { k: 'pts', i: ['**Reservoir** = المسكن الأساسي للممرض، و**البشر** أهم خزان للممرضات البشرية.'] },
          { k: 'terms', t: 'الحاملين', i: [
            ['Carrier', 'بيحمل الممرض **بدون أعراض وبينقله**'],
            ['Chronic carrier', 'لفترة طويلة، مثل حامل التيفوئيد بالمرارة'],
            ['Passive carrier', 'مثل العامل الصحي؛ بينقل بدون ما ينعدى']] },
          { k: 'vs', t: 'النواقل', th: ['النوع', 'الدور'], rows: [
            ['Biological vector', '**جزء من دورة حياة الممرض**، مثل بعوضة الملاريا'],
            ['Mechanical vector', 'بس بينقل']] },
          { k: 'terms', i: [
            ['Zoonosis', 'عدوى أصلها حيواني بتنتقل للإنسان'],
            ['Communicable', 'من مضيف مصاب لمضيف ثاني'],
            ['Direct', '**تلامس جسدي**'],
            ['Indirect', 'أكل، مي، fomites، نواقل، هواء'],
            ['Portal of entry', 'الجلد والأغشية المخاطية'],
            ['Portal of exit', 'إفرازات، **قشور الجلد**']] }
        ] },
      { h: 'عدوى المستشفيات', en: 'Nosocomial infections', idea: 'عدوى بتنمسك أثناء الإقامة بالمستشفى، وأشيعها بالمسالك البولية.',
        blocks: [
          { k: 'pts', i: ['**Nosocomial** = مكتسبة **أثناء الإقامة بالمستشفى**.', 'أشيع مكان: **المسالك البولية**.'] },
          { k: 'chips', t: 'أشيع المسببات', i: ['Gram-negative intestinal flora (enterics)', 'Pseudomonas', 'S. aureus'] },
          { k: 'key', b: '**Universal precautions**: نعتبر **كل سوائل الجسم ممكن تكون معدية**.' }
        ] }
    ],
    tip: 'المراحل: **I**ncubation → **P**rodromal → **I**nvasion → **C**onvalescence. «**إ**برة **ب**عدها **إ**لتهاب و**ك**مان راحة».'
  },
  gpos: {
    sum: 'الـ **Staphylococcus** (aureus و epidermidis) والـ **Streptococcus** (تصنيف Lancefield، أنواع التحلل، pyogenes, group B, viridans, mutans, pneumoniae).',
    sec: [
      { h: 'العنقوديات', en: 'Staphylococcus', idea: 'مكورات موجبة بعناقيد و catalase موجب؛ الـ coagulase بيفرق aureus.',
        blocks: [
          { k: 'chips', i: ['Gram-positive cocci in clusters', 'catalase positive'] },
          { k: 'vs', th: ['', 'S. aureus', 'S. epidermidis'], rows: [
            ['coagulase', '**positive**', 'negative'],
            ['وين', '—', 'من **فلورا الجلد**'],
            ['شو بيعمل', 'دمامل، abscess، impetigo، MRSA', 'biofilm على الصمامات الصناعية والقساطر والأجهزة الطبية']] },
          { k: 'pts', i: ['**impetigo**: آفات بقشور عند الأطفال.'] }
        ] },
      { h: 'العقديات', en: 'Streptococcus', scene: 'hemolysis', idea: 'سلاسل و catalase سالب؛ بنصنّفها حسب Lancefield وحسب التحلل.',
        blocks: [
          { k: 'pts', i: ['سلاسل، **catalase negative**.', '**Lancefield grouping** حسب **cell wall carbohydrate antigen**.'] },
          { k: 'vs', t: 'التحلل على blood agar', th: ['النوع', 'الشكل'], rows: [
            ['beta', '**شفاف كامل**'], ['alpha', 'أخضر جزئي'], ['gamma', 'ولا شي']] },
          { k: 'vs', t: 'الأنواع المهمة', th: ['النوع', 'شو بيعمل'], rows: [
            ['S. pyogenes (Group A, beta)', 'M protein، **أكثرهم غزواً**؛ التهاب حلق، impetigo'],
            ['Group B (S. agalactiae)', 'إنتان وسحايا عند **حديثي الولادة**'],
            ['Viridans (alpha)', 'endocarditis'],
            ['S. mutans', 'biofilm على الأسنان و**تسوّس**'],
            ['S. pneumoniae', 'encapsulated diplococci؛ ذات الرئة، وبينمو على blood agar']] },
          { k: 'key', b: 'بعد S. pyogenes ممكن **rheumatic fever** بسبب **M protein cross-reactivity**. وبالـ pneumoniae **الكبسولة** أهم عامل.' }
        ] }
    ],
    tip: '**Staph** = عنقود و**catalase+**. **Strep** = سلسلة و**catalase−**. الـ coagulase+ = aureus بس.'
  },
  gneg: {
    sum: 'العائلة المعوية (**Enterobacteriaceae**، coliforms مقابل non-coliforms)، **Pseudomonas**، **Haemophilus**، **Brucella**، **Proteus** و **Serratia**.',
    sec: [
      { h: 'العائلة المعوية', en: 'Enterobacteriaceae', scene: 'macconkey', idea: 'عصيات سالبة بتخمّر الجلوكوز، والـ lactose بيفرّق بين أنواعها.',
        blocks: [
          { k: 'chips', t: 'صفاتها', i: ['عصيات سالبة', 'بتخمّر glucose', 'بترجع nitrate', 'oxidase negative', 'facultative'] },
          { k: 'terms', t: 'المستضدات', i: [['O', 'دايماً موجود'], ['H', 'الفلاجيلا'], ['K', 'الكبسولة']] },
          { k: 'vs', t: 'Lactose fermentation على MacConkey', th: ['', 'أمثلة'], rows: [
            ['coliforms', 'E. coli, Klebsiella, Enterobacter'],
            ['non-coliforms', 'Salmonella, Shigella, Proteus']] },
          { k: 'terms', t: 'أنواع لازم تعرفها', i: [
            ['Klebsiella', '**الكبسولة** أهم عامل'],
            ['Salmonella typhi', 'fecal-oral، بيغزو الأمعاء وبينتشر للجسم؛ الحامل المزمن بالـ **مرارة**'],
            ['Proteus', 'swarming (حركة قوية) والتهاب مسالك'],
            ['Serratia marcescens', '**صبغة حمراء** و**تأقلم بيئي** بالمستشفيات']] }
        ] },
      { h: 'الزائفة', en: 'Pseudomonas', idea: 'هوائية صارمة ما بتخمّر، oxidase موجب، ومقاومة طبيعياً.',
        blocks: [
          { k: 'chips', i: ['Strict aerobe non-fermenter', 'oxidase positive', 'صبغة خضرا'] },
          { k: 'pts', i: ['**Metabolic versatility** بتخليها تعيش بالتربة والمي والمستشفيات.'] },
          { k: 'key', b: '**Intrinsic resistance** بسبب **efflux pumps و low permeability**؛ سبب مهم للعدوى بالمستشفى.' }
        ] },
      { h: 'الهيموفيلس والبروسيلا', en: 'Haemophilus & Brucella', idea: 'الهيموفيلس بدها X و V، والبروسيلا حمّى متموّجة من المواشي.',
        blocks: [
          { k: 'vs', th: ['', 'Haemophilus', 'Brucella'], rows: [
            ['الشكل', '—', 'coccobacilli سالبة صغيرة'],
            ['شو بيحتاج أو من وين', 'hemin (X) و NAD (V) ← chocolate agar', 'zoonosis من المواشي'],
            ['المرض', 'H. influenzae: meningitis عند الأطفال', 'undulant (fluctuating) fever']] },
          { k: 'key', b: 'البروسيلا بتصير مزمنة لأنها **بتضل جوّا الـ macrophages**.' }
        ] }
    ],
    tip: 'المعوية = **G**lucose fermenter + **N**itrate reducer + **O**xidase negative. Pseudomonas العكس: oxidase+ ومش بتخمّر.'
  }
};

/* Past exam questions (quiz 2024, finals 2024 forms 1–2, finals 2026 forms 1–2), merged where they repeat.
   Questions whose stem was cut off in the screenshots are left out. */
window.PD_MIC_QUIZ = [
  /* basics: microscopy, staining, cell */
  Z('basics', 'Which microscopy technique provides three-dimensional views of specimens?', ['Darkfield microscopy', 'Transmission electron microscopy', 'Scanning electron microscopy', 'Brightfield microscopy'], 2, 'الـ SEM للسطح ثلاثي الأبعاد.'),
  Z('basics', 'What is the role of electron microscopy in studying microorganisms?', ['To achieve high magnification and resolution', 'To enhance contrast using stains', 'To distinguish Gram-positive and Gram-negative bacteria', 'To observe live specimens'], 0, 'تكبير ودقة عالية.'),
  Z('basics', 'Which organism is typically viewed using darkfield microscopy?', ['Mycobacterium tuberculosis', 'Treponema pallidum', 'E. coli', 'Bacillus anthracis'], 1, 'اللولبيات الرفيعة الحية.'),
  Z('basics', 'Which type of microscopy uses visible light to resolve objects?', ['Darkfield microscopy', 'Electron microscopy', 'Fluorescence microscopy', 'Brightfield microscopy'], 3, 'الـ brightfield بالضوء المرئي العادي.'),
  Z('basics', 'What is the primary stain used in Gram staining?', ['Methylene blue', 'Carbolfuchsin', 'Crystal violet', 'Safranin'], 2, 'crystal violet.'),
  Z('basics', 'Which of the following is an example of a differential stain?', ['Gram stain', 'Endospore stain', 'Negative stain', 'Flagella stain'], 0, 'الـ Gram المثال الكلاسيكي.'),
  Z('basics', 'Which staining technique is used to differentiate between Gram-positive and Gram-negative bacteria?', ['Acid-fast stain', 'Endospore stain', 'Negative stain', 'Gram stain'], 3, 'Gram stain.'),
  Z('basics', 'Which type of stain is used to make the flagella visible?', ['Acid-fast stain', 'Special stain', 'Simple stain', 'Differential stain'], 1, 'الفلاجيلا بتحتاج special stain. (الإجابة المعلّمة بالملف كانت Differential، وهي غلط.)'),
  Z('basics', 'What type of dye is used in negative staining?', ['Acidic dye', 'Neutral dye', 'Fluorescent dye', 'Basic dye'], 0, 'صبغة حامضية بتصبغ الخلفية.'),
  Z('basics', 'What is the function of a mordant in staining techniques?', ['To provide contrast', 'To stain the specimen directly', 'To decolorize the specimen', 'To retain the primary stain'], 3, 'الـ iodine بيثبّت crystal violet.'),
  Z('basics', 'What color would acid-fast bacteria appear after an acid-fast stain?', ['Yellow', 'Blue', 'Green', 'Red'], 3, 'أحمر (carbol fuchsin).'),
  Z('basics', 'Which bacterial shape is described as spherical?', ['Spirillum', 'Coccus', 'Bacillus', 'Vibrio'], 1, 'coccus.'),
  Z('basics', 'Which of the following is a characteristic of prokaryotic cells?', ['Binary fission', 'Linear chromosomes', 'Mitotic spindle', 'Presence of organelles'], 0, 'الانشطار الثنائي.'),
  Z('basics', 'Which type of bacteria have a thick layer of peptidoglycan in their cell wall?', ['Gram-positive bacteria', 'Acid-fast bacteria', 'Gram-negative bacteria', 'Mycoplasmas'], 0, 'موجبة غرام.'),
  Z('basics', 'What is the main component of the bacterial cell wall in Gram-positive bacteria?', ['Polysaccharides', 'Lipopolysaccharide', 'Teichoic acid', 'Peptidoglycan'], 3, 'الـ peptidoglycan هو الأساس.'),
  Z('basics', 'Which component is present in Gram-negative but not Gram-positive bacteria?', ['Teichoic acids', 'Peptidoglycan', 'Lipoteichoic acid', 'Outer membrane'], 3, 'الـ outer membrane.'),
  Z('basics', 'Which type of bacteria has a waxy lipid (mycolic acid) in its cell wall, making it acid-fast?', ['Gram-negative bacteria', 'Gram-positive bacteria', 'Mycobacterium', 'Mycoplasmas'], 2, 'Mycobacterium.'),
  Z('basics', 'What type of bacteria lack a cell wall and incorporate sterols into their membrane?', ['Mycoplasmas', 'Spirochetes', 'Gram-positive bacteria', 'Gram-negative bacteria'], 0, 'Mycoplasma.'),
  Z('basics', 'Which component of the lipopolysaccharide (LPS) in Gram-negative bacteria is responsible for its toxic effects?', ['Core polysaccharide', 'O polysaccharide', 'Peptidoglycan', 'Lipid A'], 3, 'lipid A = endotoxin.'),
  Z('basics', 'What type of bacterial cell wall component is primarily responsible for antigenic variation?', ['Peptidoglycan', 'Lipoteichoic acid', 'Teichoic acids', 'Lipopolysaccharide'], 3, 'الـ LPS (الـ O polysaccharide).'),
  Z('basics', 'Endotoxins are part of the:', ['Peptidoglycan layer of Gram-positive bacteria', 'Capsule of Streptococcus species', 'Lipopolysaccharide layer of Gram-negative bacteria', 'Plasma membrane of all bacteria'], 2, 'LPS بسالبة غرام.'),
  Z('basics', 'What is the function of the bacterial glycocalyx?', ['Energy production', 'Protein synthesis', 'Protection against desiccation', 'DNA replication'], 2, 'حماية من الجفاف.'),
  Z('basics', 'Which of the following structures is used by bacteria for attachment to surfaces and other cells?', ['Flagella', 'Ribosomes', 'Endospores', 'Fimbriae'], 3, 'fimbriae.'),
  Z('basics', 'Which of the following structures help microbes to attach to the host?', ['Nucleus', 'Ribosomes', 'Mitochondria', 'Flagella'], 3, 'من الخيارات المتاحة الفلاجيلا هي الوحيدة الممكنة؛ بس انتبه إنه الالتصاق الأساسي بيكون بالـ fimbriae.'),
  Z('basics', 'Which structure allows for the transfer of genetic material between bacterial cells?', ['Fimbriae', 'Glycocalyx', 'Flagella', 'Pili'], 3, 'الـ pili.'),
  Z('basics', 'What is the primary function of bacterial pili?', ['Osmotic regulation', 'Energy production', 'Motility', 'DNA transfer'], 3, 'نقل DNA (conjugation).'),
  Z('basics', 'Which structure is involved in bacterial motility?', ['Flagellum', 'Pilus', 'Ribosome', 'Glycocalyx'], 0, 'الفلاجيلا. (الإجابة المعلّمة بالملف كانت Pilus، وهي غلط.)'),
  Z('basics', 'What term describes bacteria that can exist in a dormant, tough, and non-reproductive state?', ['Pili', 'Plasmids', 'Fimbriae', 'Endospores'], 3, 'endospores.'),

  /* growth: nutrition, transport, environment, growth curve, ecology */
  Z('growth', 'Which gas makes up 20% of the atmosphere and is essential to the metabolism of many organisms?', ['Carbon dioxide (CO2)', 'Nitrogen (N2)', 'Oxygen (O2)', 'Hydrogen (H2)'], 2, 'الأكسجين.'),
  Z('growth', 'Which organism must obtain carbon in an organic form made by other living organisms?', ['Autotroph', 'Phototroph', 'Heterotroph', 'Chemotroph'], 2, 'heterotroph.'),
  Z('growth', 'Which microorganism uses CO2 as its primary carbon source?', ['Autotroph', 'Heterotroph', 'Chemotroph', 'Phototroph'], 0, 'autotroph.'),
  Z('growth', 'Phototrophs derive energy from:', ['Carbon dioxide', 'Sunlight', 'Chemical reactions', 'Nitrogen fixation'], 1, 'ضوء الشمس.'),
  Z('growth', 'Which of the following is an example of a macronutrient?', ['Proteins', 'Nickel', 'Manganese', 'Zinc'], 0, 'الباقي عناصر ضئيلة.'),
  Z('growth', 'Which macronutrient is required in large quantities for cell structure and metabolism?', ['Proteins', 'Nickel', 'Zinc', 'Manganese'], 0, 'البروتينات.'),
  Z('growth', 'What are inorganic nutrients that contain atoms other than carbon and hydrogen?', ['Organic nutrients', 'Micronutrients', 'Inorganic nutrients', 'Macronutrients'], 2, 'تعريف المغذيات غير العضوية.'),
  Z('growth', 'Which nutrient category includes metals, salts, and water?', ['Organic nutrients', 'Macronutrients', 'Inorganic nutrients', 'Micronutrients'], 2, 'غير عضوية.'),
  Z('growth', 'Which of the following nutrients are organic and contain carbon and hydrogen atoms?', ['Water', 'Gases', 'Proteins', 'Metals and their salts'], 2, 'البروتينات.'),
  Z('growth', 'Which growth factor category includes essential amino acids and vitamins?', ['Inorganic nutrients', 'Essential organic nutrients', 'Macronutrients', 'Micronutrients'], 1, 'growth factors = essential organic nutrients.'),
  Z('growth', 'Which element is an essential component of some vitamins and amino acids like methionine and cysteine?', ['Iron', 'Phosphorus', 'Sulfur', 'Magnesium'], 2, 'الكبريت.'),
  Z('growth', 'What is the main reservoir of nitrogen in the environment?', ['Nitrogen gas (N2)', 'Nitrites', 'Nitrates', 'Ammonia'], 0, 'N2 بالجو.'),
  Z('growth', 'Nitrogen is essential for:', ['Cell wall stability', 'DNA, RNA, and ATP synthesis', 'Lipid synthesis', 'Phospholipid membrane function'], 1, 'القواعد النيتروجينية.'),
  Z('growth', 'Iron is involved in:', ['Nitrogen fixation', 'Protein folding', 'Capsule formation', 'Electron transport during respiration'], 3, 'الـ cytochromes.'),
  Z('growth', 'Hydrogen plays a key role in:', ['Peptidoglycan synthesis', 'Capsule formation', 'Protein structure', 'Redox reactions in respiration'], 3, 'الأكسدة والاختزال.'),
  Z('growth', 'What is the process by which chemical substances are acquired from the environment and used for cellular activities?', ['Respiration', 'Photosynthesis', 'Metabolism', 'Nutrition'], 3, 'nutrition.'),
  Z('growth', 'Which type of transport does not require energy and moves substances from higher to lower concentration?', ['Group translocation', 'Passive transport', 'Bulk transport', 'Active transport'], 1, 'passive.'),
  Z('growth', 'Which type of transport requires energy and carrier proteins?', ['Diffusion', 'Facilitated diffusion', 'Active transport', 'Osmosis'], 2, 'active transport.'),
  Z('growth', 'Which process involves the diffusion of water across a membrane?', ['Facilitated diffusion', 'Osmosis', 'Endocytosis', 'Active transport'], 1, 'osmosis.'),
  Z('growth', 'Which type of microorganism grows at a temperature below 15°C and is capable of growth at 0°C?', ['Halophile', 'Thermophile', 'Mesophile', 'Psychrophile'], 3, 'psychrophile.'),
  Z('growth', 'What are the enzymes called that neutralize toxic oxygen products?', ['Oxidase and reductase', 'Superoxide dismutase and catalase', 'Hydrolase and lipase', 'Amylase and protease'], 1, 'SOD و catalase.'),
  Z('growth', 'Which category of oxygen requirement describes microbes that do not utilize oxygen but can survive and grow in its presence?', ['Microaerophiles', 'Aerotolerant anaerobes', 'Obligate aerobes', 'Facultative anaerobes'], 1, 'aerotolerant.'),
  Z('growth', 'Which environmental factor has the least impact on microbial growth?', ['Light availability', 'Barometric pressure', 'Oxygen requirement', 'Temperature'], 1, 'الضغط الجوي أقل تأثير.'),
  Z('growth', 'What phase in the bacterial growth curve is characterized by a "flat" period of adjustment with little growth?', ['Exponential growth phase', 'Death phase', 'Lag phase', 'Stationary phase'], 2, 'lag.'),
  Z('growth', 'The lag phase of bacterial growth is characterized by:', ['Cellular adjustment and little growth', 'Rapid growth', 'Sporulation', 'Cell death'], 0, 'تأقلم.'),
  Z('growth', 'What phase of the growth curve is characterized by a period of maximum growth?', ['Stationary phase', 'Lag phase', 'Death phase', 'Exponential growth phase'], 3, 'log phase.'),
  Z('growth', 'Which phase in the bacterial growth curve sees cells dying exponentially in their own wastes?', ['Stationary phase', 'Exponential growth phase', 'Death phase', 'Lag phase'], 2, 'death phase.'),
  Z('growth', 'Which method is commonly used to analyze population growth in bacteria?', ['Protein synthesis measurement', 'Viable colony count', 'Gram staining', 'Spore formation test'], 1, 'عد المستعمرات الحية.'),
  Z('growth', 'A turbid solution indicates:', ['Protein degradation', 'Low cell count', 'Sterile conditions', 'High bacterial growth'], 3, 'العكارة = نمو عالي.'),
  Z('growth', 'What type of ecological association involves organisms living in close nutritional relationships where one or both members require it?', ['Symbiotic', 'Non-symbiotic', 'Antagonism', 'Synergism'], 0, 'symbiotic.'),
  Z('growth', 'Which microbial association involves one member benefiting while the other is neither harmed nor benefited?', ['Antagonism', 'Parasitism', 'Mutualism', 'Commensalism'], 3, 'commensalism.'),
  Z('growth', 'Mutualism is a symbiotic relationship where:', ['One organism benefits and the other is harmed', 'One organism benefits and the other is unaffected', 'Both organisms benefit', 'Neither organism benefits'], 2, 'الاثنين بيستفيدوا.'),
  Z('growth', 'Which of the following best describes the concept of resident flora?', ['Microbes causing inflammation', 'Pathogens causing disease', 'Microbes in a mutual or commensal association with the host', 'Pathogens causing septicemia'], 2, 'علاقة mutual أو commensal.'),
  Z('growth', 'What is microbial antagonism?', ['The process by which microbes cause disease', 'The method of infection by true pathogens', 'The infection of newborns by resident flora', 'The competition between resident flora and harmful microbes'], 3, 'تنافس.'),
  Z('growth', 'What is the role of microbial antagonism?', ['Facilitating infection', 'Harmful microbes overgrowing due to resident flora', 'Promoting bacterial growth in sterile tissues', 'Preventing the overgrowth of harmful microbes'], 3, 'بتمنع تكاثر الضار.'),
  Z('growth', 'The ecological advantage of antibiotic production by microbes is primarily to:', ['Reduce competition for nutrients and space', 'Increase mutation frequency', 'Promote host colonization', 'Enhance virulence'], 0, 'تقليل المنافسة.'),
  Z('growth', 'Which of the following microbes is typically found in large numbers in the human large intestine?', ['Influenza virus', 'Streptococcus', 'E. coli', 'Staphylococcus'], 2, 'E. coli.'),

  /* control */
  Z('control', 'What is the primary mode of action for ionizing radiation as a microbial control method?', ['Coagulation of proteins', 'Creation of thymine dimers', 'Disruption of cell membranes', 'Breakage of DNA strands'], 3, 'thymine dimers للـ UV؛ المؤين بيقطع الـ DNA.'),
  Z('control', 'The limited effectiveness of UV radiation is mainly due to its:', ['Low energy', 'Inability to damage DNA', 'Poor penetrating power', 'Heat generation'], 2, 'اختراق ضعيف.'),
  Z('control', 'Which level of germicide can kill endospores and is often used to sterilize medical instruments?', ['Moderate-level', 'Intermediate-level', 'High-level', 'Low-level'], 2, 'high-level.'),
  Z('control', 'Which level of chemical decontamination is suitable for devices that will contact mucous membranes but are not invasive?', ['High-level germicides', 'Intermediate-level germicides', 'Low-level germicides', 'Moderate-level germicides'], 1, 'intermediate.'),
  Z('control', 'Which of the following is a characteristic of a good disinfectant?', ['High toxicity', 'Corrosive and staining', 'Solubility in water or alcohol', 'Slow action in high concentration'], 2, 'بيذوب بالماء أو الكحول.'),
  Z('control', 'What is the primary action of heavy metals like silver and mercury in microbial control?', ['Oxidation of cellular components', 'Coagulation of proteins', 'Inactivation of proteins', 'Disruption of cell membranes'], 2, 'تعطيل البروتينات.'),
  Z('control', 'Which method involves the removal of water from microbial cells, leading to metabolic inhibition?', ['Desiccation', 'Filtration', 'Radiation', 'Boiling'], 0, 'desiccation.'),
  Z('control', 'Which of the following methods is used to sterilize heat-sensitive liquids and air?', ['Boiling', 'Filtration', 'Pasteurization', 'Autoclaving'], 1, 'filtration.'),
  Z('control', 'The main advantage of filtration over heat sterilization is that filtration:', ['Kills viruses efficiently', 'Enhances nutrient quality', 'Removes only bacteria', 'Sterilizes heat-sensitive liquids'], 3, 'للسوائل الحساسة للحرارة.'),
  Z('control', 'Which physical control method uses high temperatures to incinerate and reduce microbes and other substances?', ['Moist heat', 'Radiation', 'Filtration', 'Dry heat'], 3, 'dry heat.'),
  Z('control', 'Which physical control method is used to preserve food media and cultures by slowing microbial growth?', ['Autoclaving', 'Lyophilization', 'Incineration', 'Refrigeration'], 3, 'التبريد.'),
  Z('control', 'What is the mechanism of action for alcohol as an antimicrobial agent?', ['Denaturation of proteins', 'Disruption of cell walls', 'Oxidation of cellular components', 'Dissolving membrane lipids'], 3, 'الإجابة المعتمدة بالامتحان: إذابة دهون الغشاء (والكحول كمان بيمسخ البروتينات).'),
  Z('control', 'What is the mode of action for surfactants in microbial control?', ['Coagulation of proteins', 'Inhibition of nucleic acid synthesis', 'Oxidation of cellular components', 'Disruption of cell membrane integrity'], 3, 'تخريب الغشاء.'),
  Z('control', 'Which chemical agent is commonly used as a skin degerming agent for preoperative scrubs?', ['Phenolics', 'Heavy metals', 'Quaternary ammonium compounds', 'Chlorhexidine'], 3, 'chlorhexidine.'),
  Z('control', 'Which chemical agent is often added to soaps as an antibacterial additive?', ['Quaternary ammonium compounds', 'Triclosan', 'Chlorhexidine', 'Phenolics'], 1, 'triclosan.'),
  Z('control', 'Which of the following antimicrobial agents works by forming highly reactive hydroxyl free radicals?', ['Hydrogen peroxide', 'Iodine', 'Alcohol', 'Chlorine'], 0, 'H2O2.'),
  Z('control', 'What is the key characteristic of a microbiostatic agent?', ['Inhibits the growth of microbes', 'Kills all forms of microbial life', 'Removes microbes mechanically', 'Denatures proteins'], 0, 'بيوقف النمو.'),
  Z('control', 'What is the term for the shortest length of time required to kill all test microbes at a specified temperature?', ['Thermal death time (TDT)', 'Sterilization time', 'Thermal death point (TDP)', 'Pasteurization time'], 0, 'TDT.'),
  Z('control', 'Which method is best suited for sterilizing instruments that cannot withstand high temperatures?', ['Dry heat', 'Moist heat', 'Ultraviolet radiation', 'Ethylene oxide gas'], 3, 'ethylene oxide.'),
  Z('control', 'Glutaraldehyde is preferred for medical equipment because it:', ['Is non-toxic', 'Is unaffected by organic matter', 'Acts as a high-level sterilant for heat-sensitive items', 'Is safe for skin application'], 2, 'معقّم عالي المستوى.'),
  Z('control', 'The major limitation of boiling water as a microbial control method is its inability to:', ['Inactivate enzymes', 'Penetrate liquids', 'Kill viruses', 'Destroy endospores'], 3, 'الـ endospores.'),
  Z('control', 'The primary function of soaps in microbial control is to:', ['Disrupt DNA', 'Denature proteins', 'Kill spores', 'Mechanically remove microbes'], 3, 'إزالة ميكانيكية.'),
  Z('control', 'Pasteurization differs fundamentally from sterilization because pasteurization:', ['Kills bacterial endospores', 'Reduces microbial population without destroying all microbes', 'Eliminates viruses only', 'Requires chemical disinfectants'], 1, 'بتقلل مش بتعقّم.'),
  Z('control', 'Which factor most directly explains why a higher microbial load requires longer exposure to a disinfectant?', ['Protective biofilm formation', 'Reduced chemical concentration', 'Increased mutation rate', 'Statistical probability of survival'], 3, 'الموت بنسبة ثابتة.'),

  /* drugs: antimicrobials & resistance */
  Z('drugs', 'Which class of drugs inhibits the synthesis of peptidoglycan in bacterial cell walls?', ['Quinolones', 'Aminoglycosides', 'Beta-lactams', 'Macrolides'], 2, 'beta-lactams.'),
  Z('drugs', 'Which antibiotic mechanism targets the bacterial cell wall?', ['Inhibition of protein synthesis', 'Inhibition of peptidoglycan synthesis', 'Inhibition of RNA synthesis', 'Inhibition of DNA replication'], 1, 'peptidoglycan.'),
  Z('drugs', 'What is the primary mechanism by which penicillins and cephalosporins affect bacteria?', ['Disruption of cell membrane function', 'Inhibition of nucleic acid synthesis', 'Blocking protein synthesis', 'Inhibition of cell wall synthesis'], 3, 'الجدار.'),
  Z('drugs', 'Penicillin targets:', ['RNA', 'Capsule', 'Peptidoglycan', 'Lipid A'], 2, 'peptidoglycan.'),
  Z('drugs', 'Cephalosporins are:', ['Protein inhibitors', 'Beta-lactams', 'Antifungal', 'DNA inhibitors'], 1, 'beta-lactams.'),
  Z('drugs', 'The reduced effectiveness of penicillin against Gram-negative bacteria is primarily due to:', ['Lack of peptidoglycan', 'Enzymatic degradation', 'The outer membrane barrier', 'Ribosomal differences'], 2, 'الـ outer membrane.'),
  Z('drugs', 'Gram-negative resistance is due to:', ['Thick wall', 'DNA', 'Outer membrane', 'Capsule'], 2, 'الـ outer membrane.'),
  Z('drugs', 'Tetracyclines inhibit microbial growth by:', ['Blocking attachment of tRNA to ribosomes', 'Blocking metabolic enzymes', 'Destroying bacterial membranes', 'Breaking DNA strands'], 0, 'tRNA.'),
  Z('drugs', 'Which drug is effective in blocking the attachment of tRNA to the ribosome?', ['Streptomycin', 'Tetracycline', 'Erythromycin', 'Chloramphenicol'], 1, 'tetracycline.'),
  Z('drugs', 'Macrolides bind:', ['DNA', '50S', 'Membrane', '30S'], 1, '50S.'),
  Z('drugs', 'How do macrolides, such as erythromycin, inhibit bacterial growth?', ['Inhibit cell wall synthesis', 'Block nucleic acid synthesis', 'Inhibit protein synthesis by binding to the 50S subunit of the ribosome', 'Disrupt cell membrane function'], 2, '50S.'),
  Z('drugs', 'Aminoglycosides bind:', ['30S', 'DNA', '50S', 'Membrane'], 0, '30S.'),
  Z('drugs', 'Chloramphenicol toxicity affects:', ['Brain', 'Kidney', 'Bone marrow', 'Liver'], 2, 'نخاع العظم.'),
  Z('drugs', 'Quinolones inhibit:', ['Membrane', 'DNA replication', 'Ribosomes', 'Capsule'], 1, 'نسخ DNA.'),
  Z('drugs', 'How do quinolones, such as ciprofloxacin, inhibit bacterial growth?', ['Disrupt cell membrane', 'Block cell wall synthesis', 'Inhibit protein synthesis', 'Inhibit DNA helicases'], 3, 'DNA gyrase (helicase).'),
  Z('drugs', 'What is the primary target of antimicrobial agents that act on nucleic acids?', ['Proteins', 'DNA and RNA', 'Cell membrane', 'Cell wall'], 1, 'DNA و RNA.'),
  Z('drugs', 'Which of the following drugs targets the bacterial cell membrane?', ['Acyclovir', 'Penicillin', 'Chloramphenicol', 'Polymyxin'], 3, 'polymyxin.'),
  Z('drugs', 'Which drug class disrupts microbial membranes by interacting with phospholipids, especially in Gram-negative bacteria?', ['Quinolones', 'Penicillins', 'Polymyxins', 'Tetracyclines'], 2, 'polymyxins.'),
  Z('drugs', 'What is the mode of action of the antifungal drug nystatin?', ['Disrupts peptidoglycan synthesis', 'Inhibits nucleic acid synthesis', 'Binds to ergosterol in fungal cell membranes', 'Inhibits protein synthesis'], 2, 'ergosterol.'),
  Z('drugs', 'Which antimicrobial agent is used specifically to treat fungal infections?', ['Amphotericin B', 'Ciprofloxacin', 'Acyclovir', 'Amoxicillin'], 0, 'amphotericin B.'),
  Z('drugs', 'Acyclovir is used for:', ['Bacteria', 'Parasites', 'Viruses', 'Fungi'], 2, 'فيروسات.'),
  Z('drugs', 'Which of the following drugs is used to treat viral infections by incorporating into viral DNA?', ['Acyclovir', 'Penicillin', 'Ciprofloxacin', 'Amphotericin B'], 0, 'acyclovir.'),
  Z('drugs', 'Azithromycin treats:', ['Parasites', 'Bacteria', 'Viruses', 'Fungi'], 1, 'macrolide للبكتيريا.'),
  Z('drugs', 'Which antibiotic is used to treat infections caused by Mycobacterium tuberculosis?', ['Vancomycin', 'Ciprofloxacin', 'Isoniazid', 'Erythromycin'], 2, 'isoniazid.'),
  Z('drugs', 'Which of the following is a narrow-spectrum antibiotic?', ['Erythromycin', 'Tetracycline', 'Ciprofloxacin', 'Isoniazid'], 3, 'isoniazid للسل بس.'),
  Z('drugs', 'Carbapenems are:', ['Antiviral', 'Antifungal', 'Narrow spectrum', 'Broad spectrum'], 3, 'واسعة الطيف.'),
  Z('drugs', 'A drug that targets a structure found only in a limited number of microbes is best described as:', ['Broad-spectrum', 'Fungistatic', 'Host-specific', 'Narrow-spectrum'], 3, 'narrow-spectrum.'),
  Z('drugs', 'Selective toxicity means:', ['Affect both equally', 'No effect', 'Kill microbes only', 'Kill host cells'], 2, 'الميكروب بس.'),
  Z('drugs', 'A drug selectively targets bacterial cells without harming host cells. This is known as:', ['Synergy', 'Toxicity', 'Resistance', 'Selective toxicity'], 3, 'selective toxicity.'),
  Z('drugs', 'Why is selective toxicity an important characteristic of antimicrobial drugs?', ['It ensures the drug is broad-spectrum', 'It minimizes damage to host tissues', "It increases the drug's potency", 'It reduces the cost of the drug'], 1, 'بيقلل ضرر الأنسجة.'),
  Z('drugs', 'Selective inhibition of protein synthesis in bacteria is possible because:', ['Bacterial mRNA is double-stranded', 'Prokaryotic ribosomes differ structurally from eukaryotic ribosomes', 'Host ribosomes are inactive', 'Bacteria lack ribosomes'], 1, '70S مقابل 80S.'),
  Z('drugs', 'Damage to host mitochondria is a potential side effect of some antibiotics because mitochondria:', ['Are resistant to drugs', 'Lack membranes', 'Have ribosomes similar to bacteria', 'Contain sterols'], 2, 'ريبوسومات 70S.'),
  Z('drugs', 'Which of the following is a side effect of broad-spectrum antibiotics?', ['Disruption of normal flora leading to superinfections', 'Low efficacy against Gram-negative bacteria', 'Minimal impact on host cells', 'Targeting only specific bacteria'], 0, 'superinfection.'),
  Z('drugs', 'The Kirby-Bauer test is primarily used to:', ['Measure toxin production', 'Determine antibiotic susceptibility', 'Detect plasmids', 'Identify microbial species'], 1, 'الحساسية للمضادات.'),
  Z('drugs', 'Kirby-Bauer test measures:', ['Drug sensitivity', 'Protein', 'Lipids', 'DNA'], 0, 'الحساسية.'),
  Z('drugs', 'What is the minimum inhibitory concentration (MIC)?', ['The smallest concentration of a drug that visibly inhibits growth', 'The highest concentration of a drug that does not cause side effects', 'The concentration of a drug needed to kill all bacteria', 'The maximum concentration of a drug needed to inhibit microbial growth'], 0, 'أقل تركيز.'),
  Z('drugs', 'Synergistic effect means:', ['No effect', 'Combined effect', 'Toxic effect', 'Opposite effect'], 1, 'أثر مشترك أكبر.'),
  Z('drugs', 'Combination therapy results in:', ['No change', 'Resistance', 'Toxicity only', 'Synergistic effect'], 3, 'synergism.'),
  Z('drugs', 'Best clinical practice before treatment:', ['Ignore testing', 'High dose', 'Empirical therapy only', 'Identify pathogen'], 3, 'تحديد الممرض.'),
  Z('drugs', 'Why is it important to identify the microorganism causing an infection before initiating treatment?', ['To avoid development of drug resistance', 'To prevent allergic reactions', 'To ensure the treatment is cost-effective', 'To select the most effective antimicrobial drug'], 3, 'اختيار أنجع دواء.'),
  Z('drugs', 'The most critical limitation of antimicrobial chemotherapy is the:', ['Difficulty of drug administration', 'Cost of drug development', 'Risk of resistance development', 'Length of treatment'], 2, 'المقاومة.'),
  Z('drugs', 'The combination of antimicrobial resistance genes carried on plasmids is often referred to as:', ['Infective plasmids', 'Virulence complexes', 'Genetic clusters', 'Resistance factors'], 3, 'R factors.'),
  Z('drugs', 'Drug resistance spreads rapidly among bacteria primarily through:', ['Horizontal gene transfer', 'Binary fission', 'Protein mutation', 'RNA replication'], 0, 'نقل أفقي.'),
  Z('drugs', 'Resistance genes spread via:', ['Spores', 'Plasmids', 'Capsule', 'Ribosomes'], 1, 'plasmids.'),
  Z('drugs', 'What mechanism allows bacteria to acquire new genetic material for drug resistance?', ['All of the above', 'Transformation', 'Conjugation', 'Transduction'], 0, 'الثلاثة.'),
  Z('drugs', 'What is the role of beta-lactamase enzymes in bacterial resistance?', ['Increase efflux of antibiotics', 'Alter antibiotic target sites', 'Inactivate antibiotics', 'Inhibit protein synthesis'], 2, 'تعطيل الدواء.'),
  Z('drugs', 'A hospitalized patient develops MRSA infection. What is the most likely mechanism of resistance?', ['Efflux pump', 'Altered penicillin-binding proteins', 'Capsule thickening', 'DNA mutation only'], 1, 'PBP2a.'),
  Z('drugs', 'Methicillin-resistant Staphylococcus aureus (MRSA) resistance is mainly due to:', ['Ribosomal mutation', 'DNA damage', 'Beta-lactamase alteration', 'Capsule'], 2, 'هاي الإجابة المعتمدة بين الخيارات المعطاة؛ الآلية الحقيقية هي PBPs متغيّرة (السؤال اللي قبله).'),
  Z('drugs', 'Intrinsic drug resistance differs from acquired resistance because intrinsic resistance:', ['Is naturally present in the organism', 'Requires plasmids', 'Is transferred horizontally', 'Results from spontaneous mutation'], 0, 'طبيعية.'),
  Z('drugs', 'A bacterium causes nosocomial infections due to intrinsic resistance. What is the main contributing factor?', ['Efflux pumps and low permeability', 'DNA size', 'Ribosome mutation', 'Capsule absence'], 0, 'مثل Pseudomonas.'),
  Z('drugs', 'Natural selection favors:', ['Sensitive cells', 'Resistant cells', 'Dead cells', 'None'], 1, 'المقاوم.'),
  Z('drugs', 'Selective pressure caused by widespread antibiotic use leads to:', ['Dominance of resistant microbial populations', 'Lower infection rates', 'Elimination of resistant microbes', 'Reduced mutation rates'], 0, 'سيطرة المقاوم.'),

  /* infect: infection, disease & bacteria */
  Z('infect', 'A disease acquired during hospitalization is known as:', ['Endemic infection', 'Zoonotic infection', 'Nosocomial infection', 'Vector infection'], 2, 'nosocomial.'),
  Z('infect', 'Nosocomial infections are:', ['Acquired through contaminated water', 'Infections that only affect the immunocompromised', 'Acquired during a hospital stay', 'Acquired from animals'], 2, 'بالمستشفى.'),
  Z('infect', 'Universal precautions in hospitals assume that:', ['Only blood carries pathogens', 'All body fluids may contain infectious agents', 'Only symptomatic patients are infectious', 'Only airborne pathogens are dangerous'], 1, 'كل السوائل.'),
  Z('infect', 'The most common sources of nosocomial infections include:', ['Environmental fungi', 'Soil microbes', 'Viral pathogens only', 'Gram-negative intestinal flora'], 3, 'المعويات.'),
  Z('infect', 'Nosocomial infections are frequently caused by:', ['Fungi only', 'Viruses', 'Enterics + Pseudomonas', 'Parasites'], 2, 'المعويات و Pseudomonas.'),
  Z('infect', 'The urinary tract is the most common site of:', ['Nosocomial infections', 'Zoonotic infections', 'Systemic infections', 'Fungal infections'], 0, 'nosocomial.'),
  Z('infect', 'The incubation period of an infection refers to:', ['Time needed for immune response', 'Duration of disease recovery', 'Time required for microbial death', 'Time between infection and first symptoms'], 3, 'لأول أعراض.'),
  Z('infect', 'Which phase of an infection is characterized by vague symptoms like discomfort and mild pain?', ['Incubation period', 'Convalescent period', 'Period of invasion', 'Prodromal stage'], 3, 'prodromal.'),
  Z('infect', 'A localized infection differs from a systemic infection because localized infections:', ['Always become chronic', 'Affect multiple organs', 'Remain confined to one tissue', 'Spread through bloodstream'], 2, 'محصورة.'),
  Z('infect', 'An infection that remains confined to a specific tissue is called:', ['Systemic infection', 'Localized infection', 'Mixed infection', 'Focal infection'], 1, 'localized.'),
  Z('infect', 'A chronic infection differs from an acute infection primarily because chronic infections:', ['Cause mild symptoms only', 'Occur only in children', 'Persist for long periods', 'Spread rapidly'], 2, 'بتطول.'),
  Z('infect', 'What is a sequelae?', ['An infection that spreads to several body sites', 'A long-term or permanent damage to tissues or organs', 'The period of recovery from an infection', 'An acute infection that lasts for a short time'], 1, 'ضرر دائم.'),
  Z('infect', 'An increase in circulating white blood cells during infection is called:', ['Leukocytosis', 'Leukopenia', 'Viremia', 'Septicemia'], 0, 'leukocytosis.'),
  Z('infect', 'Objective evidence of disease observed by clinicians is called a:', ['Syndrome', 'Symptom', 'Reaction', 'Sign'], 3, 'sign.'),
  Z('infect', "The body's response to infection often includes fever. This is an example of:", ['A portal of exit', 'A sign of infection', 'A symptom of infection', 'A mechanism of microbial transmission'], 1, 'الحرارة بتنقاس، فهي sign.'),
  Z('infect', 'Which of the following is a symptom of inflammation?', ['Leukocytosis', 'Edema', 'Bacteremia', 'Septicemia'], 1, 'الوذمة من علامات الالتهاب الأساسية.'),
  Z('infect', 'Opportunistic infections are common in:', ['Animals only', 'Immunocompromised hosts', 'Healthy individuals only', 'Children only'], 1, 'ضعاف المناعة.'),
  Z('infect', 'What are opportunistic pathogens?', ['Pathogens that only cause chronic infections', 'Pathogens capable of causing disease in healthy individuals', 'Pathogens that are part of the normal flora', "Pathogens that cause disease when the host's defenses are compromised"], 3, 'لما تضعف المناعة.'),
  Z('infect', 'A bacterium is part of normal flora but becomes pathogenic in weakened hosts. What is this called?', ['Primary pathogen', 'Obligate pathogen', 'Opportunistic pathogen', 'Zoonotic pathogen'], 2, 'انتهازي.'),
  Z('infect', 'A pathogen capable of causing disease in a healthy host is known as:', ['Commensal organism', 'Opportunistic pathogen', 'True pathogen', 'Passive carrier'], 2, 'true pathogen.'),
  Z('infect', 'Which of the following is a true pathogen?', ['Pseudomonas sp.', 'Normal flora', 'Candida albicans', 'Plague bacillus'], 3, 'Yersinia pestis.'),
  Z('infect', 'What is the minimum number of microbes required for an infection to proceed?', ['Microbial count', 'Pathogenic load', 'Disease threshold', 'Infectious dose'], 3, 'infectious dose.'),
  Z('infect', 'Exoenzymes contribute to microbial virulence mainly by:', ['Neutralizing antibiotics', 'Digesting host tissues to facilitate invasion', 'Increasing microbial metabolism', 'Blocking immune cells'], 1, 'هضم الأنسجة.'),
  Z('infect', 'What are exoenzymes?', ['Host enzymes that destroy pathogens', 'Enzymes that digest bacterial cell walls', 'Enzymes that neutralize host defenses', 'Enzymes secreted by pathogens to invade host tissues'], 3, 'إفراز للغزو.'),
  Z('infect', 'A bacterial enzyme degrades connective tissue aiding spread. Which enzyme?', ['DNase', 'Coagulase', 'Hyaluronidase', 'Lipase'], 2, 'spreading factor.'),
  Z('infect', 'What is the role of leukocidins in microbial survival?', ['Digest epithelial tissues', 'Help in phagocytosis', 'Toxic to white blood cells', 'Produce endotoxins'], 2, 'سامة للـ WBCs.'),
  Z('infect', 'A pathogen adheres strongly to intestinal mucosa via fimbriae. What is the main advantage?', ['Toxin release', 'Colonization and persistence', 'Motility', 'Capsule formation'], 1, 'استيطان وبقاء.'),
  Z('infect', 'A strain loses its capsule experimentally. What is the expected effect?', ['Increased toxin production', 'Decreased resistance to phagocytosis', 'Increased virulence', 'Enhanced motility'], 1, 'بتصير أسهل للبلعمة.'),
  Z('infect', 'An individual who harbors pathogens without symptoms but can transmit them is called a:', ['Vector', 'Carrier', 'Reservoir', 'Host'], 1, 'carrier.'),
  Z('infect', 'What is an asymptomatic carrier?', ['An individual who does not experience disease symptoms but can spread the pathogen', 'An individual who shows symptoms of a disease', 'An individual who contracts a disease from animals', 'An individual who recovers from a disease without spreading it'], 0, 'بدون أعراض وبينقل.'),
  Z('infect', 'What does the term "chronic carrier" refer to?', ['A person who harbors a pathogen for a long period and can spread it', 'A person who is currently infected and symptomatic', 'A person with a short-term infection', 'A person who has recovered from an infection and cannot spread it'], 0, 'لفترة طويلة.'),
  Z('infect', 'A healthcare worker transferring microbes between patients without becoming infected is acting as a:', ['Biological vector', 'Passive carrier', 'Reservoir', 'Chronic carrier'], 1, 'passive carrier.'),
  Z('infect', 'A chronic carrier of a pathogen continues shedding bacteria without symptoms. Where is the reservoir most likely located?', ['Lung', 'Gallbladder', 'Skin', 'Brain'], 1, 'المرارة (التيفوئيد).'),
  Z('infect', 'What is the primary habitat of a pathogen in the natural world called?', ['Source', 'Carrier', 'Reservoir', 'Vector'], 2, 'reservoir.'),
  Z('infect', 'What is the primary reservoir for human pathogens?', ['Humans', 'Water', 'Soil', 'Plants'], 0, 'البشر.'),
  Z('infect', "Vectors that actively participate in a pathogen's life cycle are called:", ['Mechanical vectors', 'Passive carriers', 'Environmental reservoirs', 'Biological vectors'], 3, 'biological.'),
  Z('infect', 'Which of the following diseases is typically transmitted through a biological vector?', ['Tetanus', 'HIV', 'Influenza', 'Malaria'], 3, 'الملاريا (بعوضة Anopheles).'),
  Z('infect', 'What is a zoonosis?', ['An infection passed from one human to another', 'An infection passed from humans to animals', 'An infection indigenous to animals but transmissible to humans', 'A non-communicable infectious disease'], 2, 'من الحيوان للإنسان.'),
  Z('infect', 'How are communicable diseases transmitted?', ['Through non-living reservoirs', 'Through airborne particles only', 'Through mechanical vectors', 'From an infected host to another host'], 3, 'مضيف لمضيف.'),
  Z('infect', 'Which of the following is an example of direct transmission?', ['Infected food', 'Vector-borne transmission', 'Physical contact with an infected individual', 'Airborne droplets'], 2, 'التلامس.'),
  Z('infect', 'Which of the following is an example of a portal of exit for pathogens?', ['Fomites', 'Normal flora', 'Skin scales', 'Antibodies'], 2, 'قشور الجلد.'),
  Z('infect', 'Which of the following is a common portal of entry for pathogens?', ['Kidneys', 'Skin', 'Eyes', 'Blood'], 1, 'الجلد.'),
  Z('infect', 'Staphylococcus aureus is:', ['Gram-negative rod', 'Chain forming cocci', 'Spore forming', 'Gram-positive cocci in clusters'], 3, 'عناقيد.'),
  Z('infect', 'Coagulase positivity indicates:', ['Staphylococcus aureus', 'Staphylococcus epidermidis', 'Streptococcus', 'Enterococcus'], 0, 'S. aureus.'),
  Z('infect', 'A superficial contagious skin infection in children forms crusted lesions. Diagnosis?', ['Cellulitis', 'Carbuncle', 'Abscess', 'Impetigo'], 3, 'impetigo.'),
  Z('infect', 'A patient with a prosthetic valve develops infection. Most likely cause?', ['S. pyogenes', 'S. epidermidis', 'S. pneumoniae', 'Salmonella'], 1, 'S. epidermidis.'),
  Z('infect', 'A pathogen is part of normal flora but causes infection via medical devices. Which organism?', ['S. pyogenes', 'S. epidermidis', 'S. aureus', 'S. pneumoniae'], 1, 'S. epidermidis.'),
  Z('infect', 'Lancefield classification is based on:', ['Cell wall carbohydrate antigen', 'DNA sequence', 'Toxin type', 'Capsule'], 0, 'مستضد الجدار.'),
  Z('infect', 'Streptococci are:', ['Spore forming', 'Catalase positive', 'Catalase negative', 'Oxidase positive'], 2, 'catalase سالب.'),
  Z('infect', 'Clear hemolysis on blood agar is observed. What does this indicate?', ['Beta hemolysis', 'Alpha hemolysis', 'No hemolysis', 'Gamma hemolysis'], 0, 'beta.'),
  Z('infect', 'Streptococcus pyogenes produces:', ['Coagulase', 'M protein', 'Flagella', 'Capsule only'], 1, 'M protein.'),
  Z('infect', 'A throat infection leads to autoimmune heart disease weeks later. Which factor is responsible?', ['Capsule', 'Flagella', 'M protein cross-reactivity', 'Endotoxin'], 2, 'الحمى الروماتيزمية.'),
  Z('infect', 'Most invasive streptococcal pathogen:', ['Enterococcus', 'Viridans', 'S. pyogenes', 'S. mutans'], 2, 'S. pyogenes.'),
  Z('infect', 'Group B streptococcus affects:', ['Animals only', 'Adults only', 'Elderly only', 'Neonates'], 3, 'حديثي الولادة.'),
  Z('infect', 'Viridans streptococci cause:', ['Cholera', 'Dysentery', 'Typhoid', 'Endocarditis'], 3, 'endocarditis.'),
  Z('infect', 'Streptococcus mutans contributes to:', ['Meningitis', 'Dental caries', 'Sepsis', 'Pneumonia'], 1, 'تسوّس.'),
  Z('infect', 'A bacterium forms biofilms on teeth contributing to plaque. Which species?', ['S. mutans', 'Enterococcus', 'S. aureus', 'S. pyogenes'], 0, 'S. mutans.'),
  Z('infect', 'Streptococcus pneumoniae virulence factor:', ['Capsule', 'Spores', 'Enzyme only', 'Flagella'], 0, 'الكبسولة.'),
  Z('infect', 'A child develops pneumonia caused by encapsulated diplococci. Key virulence factor?', ['Flagella', 'Enzyme', 'Capsule', 'Spores'], 2, 'الكبسولة.'),
  Z('infect', 'Pneumococcus requires:', ['MacConkey', 'Simple agar', 'Blood agar', 'Nutrient broth'], 2, 'blood agar.'),
  Z('infect', 'Enterobacteriaceae are typically:', ['Spore forming', 'Oxidase positive', 'Glucose fermenters', 'Obligate aerobes'], 2, 'بيخمّروا glucose.'),
  Z('infect', 'Enterobacteriaceae reduce:', ['Oxygen', 'Nitrate', 'Iron', 'Sulfate'], 1, 'nitrate.'),
  Z('infect', 'A lab identifies a Gram-negative rod that ferments glucose, reduces nitrate, and is oxidase negative. Which family does it belong to?', ['Pseudomonadaceae', 'Mycobacteriaceae', 'Vibrionaceae', 'Enterobacteriaceae'], 3, 'المعويات.'),
  Z('infect', 'Which antigen is always present in enterics?', ['O antigen', 'K antigen', 'H antigen', 'Capsule antigen'], 0, 'O.'),
  Z('infect', 'Which is a non-lactose fermenter?', ['Klebsiella', 'Salmonella', 'Enterobacter', 'Escherichia coli'], 1, 'Salmonella.'),
  Z('infect', 'Lactose fermentation differentiates:', ['Pathogenic vs non-pathogenic', 'Coliform vs non-coliform', 'Gram + vs Gram −', 'Aerobes vs anaerobes'], 1, 'coliforms.'),
  Z('infect', 'A clinical isolate is non-lactose fermenting and causes systemic infection. Most likely organism group?', ['Fungi', 'Gram-positive cocci', 'Non-coliform enterics', 'Coliforms'], 2, 'مثل Salmonella.'),
  Z('infect', 'Salmonella typhi infection spreads mainly via:', ['Vectors', 'Fecal-oral route', 'Aerosols', 'Skin contact'], 1, 'fecal-oral.'),
  Z('infect', 'Klebsiella pneumoniae virulence is mainly due to:', ['Spores', 'Toxin only', 'Flagella', 'Capsule'], 3, 'الكبسولة.'),
  Z('infect', 'A swarming growth pattern is observed on agar from a urine sample. What does this indicate about the organism?', ['Biofilm deficiency', 'Spore formation', 'Highly motile surface behavior', 'Capsule production'], 2, 'Proteus.'),
  Z('infect', 'Serratia marcescens produces:', ['Blue pigment', 'Red pigment', 'Green pigment', 'Yellow pigment'], 1, 'أحمر.'),
  Z('infect', 'A bacterium produces a red pigment and causes infections in immunocompromised patients. Which property increases its survival in hospital settings?', ['Viral integration', 'Strict anaerobiosis', 'Spore formation', 'Environmental adaptability'], 3, 'التأقلم البيئي.'),
  Z('infect', 'Which organism is oxidase positive?', ['Shigella', 'Pseudomonas', 'Salmonella', 'Escherichia coli'], 1, 'Pseudomonas.'),
  Z('infect', 'Pseudomonas aeruginosa is best described as:', ['Strict aerobe non-fermenter', 'Obligate anaerobe fermenter', 'Microaerophilic fermenter', 'Facultative anaerobe lactose fermenter'], 0, 'هوائي إجباري ما بيخمّر.'),
  Z('infect', 'A bacterium survives in diverse environments including soil, water, and hospitals. What is the key survival strategy?', ['Spore formation', 'Metabolic versatility', 'Capsule only', 'Obligate parasitism'], 1, 'تنوع أيضي.'),
  Z('infect', 'Chocolate agar is used for:', ['Salmonella', 'Proteus', 'Haemophilus', 'Pseudomonas'], 2, 'Haemophilus.'),
  Z('infect', 'Haemophilus requires:', ['Low pH', 'High salt', 'Oxygen only', 'Hemin and NAD'], 3, 'X و V.'),
  Z('infect', 'Haemophilus influenzae causes:', ['Typhoid', 'Dysentery', 'Cholera', 'Meningitis'], 3, 'السحايا.'),
  Z('infect', 'The fluctuating fever pattern is characteristic of:', ['Brucellosis', 'Shigellosis', 'Legionellosis', 'Typhoid fever'], 0, 'undulant fever.'),
  Z('infect', 'A farmer presents with undulating fever for several weeks after contact with livestock. Blood culture reveals small Gram-negative coccobacilli. Which is the best explanation for disease chronicity?', ['Spore survival', 'Intracellular persistence in macrophages', 'Capsule shedding', 'Rapid toxin production'], 1, 'Brucella جوّا الـ macrophages.')
];
})();
