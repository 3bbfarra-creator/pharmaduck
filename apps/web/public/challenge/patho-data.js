/* PharmaDuck — Pathology Challenge data (تحدي الباثو) — 2026-11-30
   Built from the course book (Histopathology, Prof. Abdel Monem Lubbad: introduction & techniques, cell injury,
   inflammation, hemodynamic disorders, neoplasia) and the course's past exams (quizzes, midterm, final 2025, final
   April 2026). Every past-exam question was checked against the book and Robbins Basic Pathology; duplicates were
   removed and the few wrong or ambiguous ones were fixed (their explanation says what changed).
   Read by public/challenge/patho.js.
   PD_PAT_CHAPTERS: chapters · PD_PAT_QBANK: stage questions {c, ch, l (1–4), sec (lesson section, 1-based), q, o, a, e}
   PD_PAT_LESSONS: chapter notes (with pictures) · PD_PAT_QUIZ: past-exam questions {g (group), q, o, a, e}
   PD_PAT_IMG: pictures [w, h, Arabic caption, English name, address]; they load from Wikimedia Commons (free licences). */
(() => {
const Q = (ch, l, sec, q, o, a, e) => ({ c: 'pat', ch, l, sec, q, o, a, e });
const Z = (g, q, o, a, e) => ({ g, q, o, a, e });
const W = (f) => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(f) + '?width=800';

window.PD_PAT_CHAPTERS = [
  { id: 'intro', t: 'Introduction, Cell & Techniques', ar: 'مقدمة: الخلية وتقنيات الباثولوجي', c: 'pat' },
  { id: 'adapt', t: 'Cellular Adaptation & Cell Injury', ar: 'تكيّف الخلية وإصابتها', c: 'pat' },
  { id: 'death', t: 'Necrosis, Apoptosis & Deposits', ar: 'النخر والموت المبرمج والترسبات', c: 'pat' },
  { id: 'acute', t: 'Acute Inflammation', ar: 'الالتهاب الحاد', c: 'pat' },
  { id: 'chronic', t: 'Mediators, Outcomes & Chronic Inflammation', ar: 'الوسائط والنتائج والالتهاب المزمن', c: 'pat' },
  { id: 'fluid', t: 'Edema, Congestion & Hemorrhage', ar: 'الوذمة والاحتقان والنزيف', c: 'pat' },
  { id: 'thrombo', t: 'Thrombosis, Embolism, Infarction & Shock', ar: 'الخثار والانصمام والاحتشاء والصدمة', c: 'pat' },
  { id: 'neo1', t: 'Neoplasia: Nomenclature & Behaviour', ar: 'الأورام: التسمية والسلوك', c: 'pat' },
  { id: 'neo2', t: 'Carcinogenesis, Tumor Immunity & Diagnosis', ar: 'مسببات السرطان والمناعة والتشخيص', c: 'pat' }
];

// pictures for the notes, from Wikimedia Commons (CC / public domain); shown with their caption
window.PD_PAT_IMG = {
  lvh: [800, 600, 'تضخم البطين الأيسر (hypertrophy) بسبب ارتفاع الضغط', 'Left ventricular hypertrophy', W('Gross_pathology_of_left_ventricular_hypertrophy.jpg')],
  barrett: [800, 600, 'Barrett: طلائية عمودية فيها goblet cells مكان الحرشفية (metaplasia)', "Barrett's esophagus", W("Histopathology_of_Barrett's_esophagus,_annotated.jpg")],
  coag: [800, 600, 'نخر تخثري بالكلية: شكل الخلايا ظاهر بس بدون أنوية', 'Coagulative necrosis, kidney', W('Renal_cortical_infarction_showing_coagulative_necrosis_40X.jpg')],
  fatnec: [800, 600, 'نخر دهني بالتهاب البنكرياس الحاد', 'Fat necrosis in pancreatitis', W('Tryptic_fat_tissue_necrosis_in_severe_pancreatitis,_HE_1.JPG')],
  amyloid: [800, 600, 'أميلويد مصبوغ بالـ Congo red', 'Amyloid, Congo red stain', W('Amyloid_Liver_Congo_Red_Bar=100um.jpg')],
  appendix: [800, 600, 'التهاب حاد: الـ neutrophils مالية جدار الزائدة', 'Acute appendicitis, neutrophils', W('Acute_Appendicitis,_HE_1.jpg')],
  abscess: [800, 600, 'خراج (abscess): صديد من neutrophils ميتة', 'Abscess', W('Histopathology_of_abscess.jpg')],
  langhans: [800, 600, 'خلية Langhans العملاقة: أنوية على شكل حدوة حصان (السل)', 'Langhans giant cell', W('Langhans_Giant_Cell_(10189844503).jpg')],
  pitting: [800, 600, 'وذمة انطباعية (pitting edema): الإصبع بيترك حفرة', 'Pitting edema', W('Pitting_Edema2008.jpg')],
  nutmeg: [800, 600, 'كبد جوزة الطيب (nutmeg liver): احتقان مزمن', 'Nutmeg liver', W('Nutmeg_liver.jpg')],
  petechiae: [800, 600, 'نزيف نقطي (petechiae) 1–2 ملم', 'Petechiae', W('Petechial_rash.JPG')],
  ecchymosis: [800, 600, 'كدمة (ecchymosis) أكبر من 1–2 سم', 'Ecchymosis', W('Echymosis.jpg')],
  zahn: [800, 600, 'خطوط Zahn: طبقات صفائح وفيبرين بالتناوب مع كريات حمراء', 'Lines of Zahn', W('Histopathology_showing_lines_of_Zahn_in_a_thrombus.jpg')],
  organize: [800, 600, 'خثرة بتتنظّم (organization) وبتنفتح فيها قنوات', 'Organizing thrombus', W('Histopathology_of_organizing_thrombus.jpg')],
  scc: [800, 600, 'سرطان حرشفي جيد التمايز فيه keratin pearls', 'Well-differentiated SCC', W('Squamous_cell_carcinoma_skin,_Well_differentiated_10X.jpg')],
  teratoma: [800, 600, 'ورم مسخي ناضج بالمبيض (dermoid cyst) فيه شعر', 'Mature cystic teratoma', W('Mature_cystic_teratoma_of_ovary.jpg')],
  cin3: [800, 600, 'CIN 3 / carcinoma in situ: الخلايا الشاذة مالية السماكة والغشاء القاعدي سليم', 'CIN 3 (carcinoma in situ)', W('Histopathology_of_CIN_3.jpg')],
  livermets: [800, 600, 'نقائل كثيرة بالكبد من سرطان البنكرياس', 'Liver metastases', W('Secondary_tumor_deposits_in_the_liver_from_a_primary_cancer_of_the_pancreas.jpg')],
  metsites: [800, 600, 'أشهر أماكن النقائل للسرطانات الشائعة', 'Metastasis sites', W('Metastasis_sites_for_common_cancers.svg')]
};

window.PD_PAT_QBANK = [
  /* ---------- 1. Introduction, cell & techniques ---------- */
  Q('intro', 1, 1, 'Pathology is best defined as the study of:', ['Normal tissue structure', 'Disease: its causes, mechanisms and the changes it produces', 'Drugs and their actions', 'Microorganisms only'], 1, 'الباثولوجي = دراسة المرض: سببه، تطوّره، والتغيّرات اللي بيعملها.'),
  Q('intro', 1, 1, 'The study of the CAUSE of a disease is called:', ['Pathogenesis', 'Etiology', 'Morphology', 'Epidemiology'], 1, 'Etiology = السبب. Pathogenesis = خطوات تطوّر المرض.'),
  Q('intro', 1, 2, 'The most commonly used fixative in histopathology is:', ['Alcohol', '10% neutral buffered formalin', 'Xylene', 'Paraffin wax'], 1, 'الـ formalin 10% هو المثبّت الأساسي؛ الـ xylene للـ clearing والـ paraffin للـ embedding.'),
  Q('intro', 1, 1, 'Which organelle is the "powerhouse" of the cell, producing ATP?', ['Golgi apparatus', 'Lysosome', 'Mitochondria', 'Nucleus'], 2, 'الميتوكوندريا بتنتج ATP بالتنفس الهوائي.'),
  Q('intro', 2, 2, 'The correct order of routine tissue processing is:', ['Embedding → fixation → clearing → sectioning', 'Fixation → dehydration → clearing → embedding → sectioning', 'Clearing → fixation → staining → embedding', 'Sectioning → fixation → embedding → staining'], 1, 'تثبيت ← تجفيف بالكحول ← clearing بالـ xylene ← شمع ← تقطيع بالـ microtome.'),
  Q('intro', 2, 2, 'Why are surgical margins inked before sectioning?', ['To fix the tissue faster', 'To show under the microscope whether the tumor reaches the cut edge', 'To stain the nuclei', 'To make the tissue harder'], 1, 'الحبر بيبيّن حافة القطع؛ إذا الورم واصل للحبر = margin positive.'),
  Q('intro', 2, 3, 'A Pap smear is an example of:', ['Histopathology', 'Cytopathology', 'Electron microscopy', 'Autopsy'], 1, 'الـ Pap smear = خلايا مفردة مكشوطة، يعني cytology.'),
  Q('intro', 2, 1, 'Lysosomes contain:', ['Hemoglobin', 'Hydrolytic enzymes working best at acidic pH (~5)', 'DNA', 'Ribosomes'], 1, 'إنزيمات هاضمة شغّالة بوسط حامضي تقريباً pH 5.'),
  Q('intro', 3, 3, 'During surgery the surgeon needs an answer within minutes about whether a margin is free of tumor. The best technique is:', ['Electron microscopy', 'Frozen section', 'Flow cytometry', 'Routine paraffin section'], 1, 'الـ frozen section بيعطي نتيجة خلال دقائق وهو المريض بالعملية.'),
  Q('intro', 3, 3, 'An undifferentiated tumor stains positive for HMB-45 by immunohistochemistry. It is most likely a:', ['Lymphoma', 'Melanoma', 'Carcinoma', 'Sarcoma'], 1, 'HMB-45 (و S100) ماركرات للخلايا الصبغية = melanoma. CD20 للـ B-cell lymphoma.'),
  Q('intro', 3, 3, 'Congo red-stained amyloid shows apple-green birefringence with:', ['Fluorescent microscopy', 'Polarized light microscopy', 'Electron microscopy', 'Phase-contrast microscopy'], 1, 'الضوء المستقطب بيطلّع اللون الأخضر التفاحي للأميلويد.'),
  Q('intro', 3, 3, 'Antinuclear antibodies (ANA) in autoimmune disease are detected by:', ['Polarized microscopy', 'Immunofluorescence (fluorescent microscopy)', 'Gram stain', 'Frozen section'], 1, 'الـ ANA بيندرس بالـ immunofluorescence، وبيطلع بأنماط (diffuse, nucleolar...).'),
  Q('intro', 4, 3, 'A child has nephrotic syndrome; light microscopy of the glomeruli looks normal. Which technique shows the diagnostic change (effacement of podocyte foot processes)?', ['Polarized microscopy', 'Electron microscopy', 'Congo red stain', 'Frozen section'], 1, 'بالـ minimal change disease الضوئي طبيعي، والتشخيص بالـ EM (foot process effacement).'),
  Q('intro', 4, 2, 'A biopsy is left on the bench for hours before being put in formalin. The main harm is:', ['Better staining', 'Autolysis: the cells digest themselves before fixation', 'Overfixation', 'Calcification'], 1, 'التثبيت بيوقف الـ autolysis؛ التأخير بيخرّب التفاصيل.'),
  Q('intro', 4, 1, 'Which step of studying a disease describes the "step by step evolution" from cause to lesion?', ['Etiology', 'Pathogenesis', 'Clinical significance', 'Prognosis'], 1, 'Pathogenesis = آلية تطوّر المرض خطوة بخطوة.'),
  Q('intro', 4, 3, 'Under the light microscope, how many primary cell components are visible?', ['2', '3: plasma membrane, cytoplasm and nucleus', '4', '5'], 1, 'الغشاء والسيتوبلازم والنواة؛ العضيّات الدقيقة بدها EM.'),

  /* ---------- 2. Cellular adaptation & cell injury ---------- */
  Q('adapt', 1, 1, 'Hypertrophy is:', ['Increase in cell number', 'Increase in cell size, enlarging the organ', 'Decrease in cell size', 'Change of one cell type to another'], 1, 'Hypertrophy = كِبَر حجم الخلية. Hyperplasia = زيادة العدد.'),
  Q('adapt', 1, 1, 'Hyperplasia is:', ['Increase in cell number by cell division', 'Increase in cell size', 'Cell death', 'Loss of differentiation'], 0, 'زيادة عدد الخلايا بالانقسام؛ بتصير بالأنسجة اللي بتقدر تنقسم.'),
  Q('adapt', 1, 1, 'Atrophy is:', ['Increase in organ size', 'Decrease in cell size and function', 'Replacement of epithelium', 'Increased cell number'], 1, 'Atrophy = صِغَر حجم الخلية ونقص وظيفتها.'),
  Q('adapt', 1, 1, 'Metaplasia is:', ['Irreversible change', 'Replacement of one adult cell type by another adult cell type', 'Cell death', 'Increased cell number'], 1, 'نوع خلية ناضجة بيتبدّل بنوع ناضج ثاني أقدر يتحمّل الضغط، وهو reversible.'),
  Q('adapt', 2, 1, 'Cardiac muscle responds to increased workload mainly by:', ['Hyperplasia', 'Hypertrophy', 'Metaplasia', 'Atrophy'], 1, 'خلايا القلب ما بتنقسم، فبتكبر = hypertrophy.'),
  Q('adapt', 2, 1, 'Squamous metaplasia most commonly occurs in:', ['The stomach', 'The respiratory epithelium of smokers', 'Kidney tubules', 'Cardiac muscle'], 1, 'الطلائية العمودية الهدبية بالقصبات بتتبدّل لحرشفية عند المدخنين.'),
  Q('adapt', 2, 2, 'The most common cause of cell injury is:', ['Infection', 'Hypoxia', 'Aging', 'Immunologic reaction'], 1, 'نقص الأكسجين (أشهره ischemia) أشيع سبب.'),
  Q('adapt', 2, 3, 'The earliest manifestation of reversible cell injury is:', ['Fatty change', 'Cell swelling (hydropic change)', 'Necrosis', 'Apoptosis'], 1, 'أول إشي بيبيّن: انتفاخ الخلية من فشل مضخات الأيونات.'),
  Q('adapt', 3, 3, 'Cell swelling (hydropic change) results mainly from:', ['Lipid accumulation', 'Failure of ATP-dependent Na⁺/K⁺ pumps', 'Protein denaturation', 'Nuclear fragmentation'], 1, 'نقص ATP ← المضخة بتوقف ← Na وماي بيدخلوا الخلية.'),
  Q('adapt', 3, 2, 'Endometrial hyperplasia is usually caused by:', ['Progesterone excess', 'Unopposed estrogen excess', 'Androgen deficiency', 'Infection'], 1, 'الإستروجين بدون بروجسترون بيضل يحفّز البطانة.'),
  Q('adapt', 3, 1, 'A long-term smoker\'s bronchial biopsy shows stratified squamous epithelium instead of ciliated columnar. If the smoking continues, this change may progress to:', ['Atrophy', 'Hyperplasia', 'Dysplasia and then carcinoma', 'Hypertrophy'], 2, 'الـ metaplasia المستمرة ممكن تصير dysplasia ثم سرطان حرشفي.'),
  Q('adapt', 3, 3, 'Fatty change (steatosis) is most commonly seen in:', ['Brain', 'Liver and heart', 'Skin', 'Bone'], 1, 'الكبد أهم مكان (الكحول، السمنة)، وبعده القلب.'),
  Q('adapt', 4, 1, 'In Barrett esophagus, the squamous epithelium of the lower esophagus is replaced by:', ['Keratinized squamous epithelium', 'Columnar (intestinal-type) epithelium with goblet cells', 'Transitional epithelium', 'Fibrous tissue'], 1, 'من الـ reflux: حرشفي ← عمودي معوي (metaplasia)، وبيزيد خطر adenocarcinoma.'),
  Q('adapt', 4, 1, 'A patient\'s leg is in a cast for 8 weeks; the muscle shrinks. This is:', ['Denervation atrophy', 'Disuse atrophy from decreased workload', 'Ischemic necrosis', 'Hypoplasia'], 1, 'قلّة الاستخدام = disuse atrophy، وبترجع بالحركة.'),
  Q('adapt', 4, 2, 'Which target of injury is MOST critical in ischemic injury because it ends aerobic ATP production?', ['Golgi apparatus', 'Mitochondria', 'Ribosomes', 'Centrioles'], 1, 'الميتوكوندريا هي مصنع ATP؛ تضررها بيوقف الطاقة.'),
  Q('adapt', 4, 1, 'The uterus enlarges during pregnancy by:', ['Hypertrophy only', 'Hyperplasia only', 'Both hypertrophy and hyperplasia (hormonal)', 'Metaplasia'], 2, 'العضلات الملساء بالرحم بتكبر وبتزيد عددها تحت تأثير الهرمونات.'),

  /* ---------- 3. Necrosis, apoptosis & deposits ---------- */
  Q('death', 1, 1, 'Pyknosis means:', ['Nuclear dissolution', 'Nuclear fragmentation', 'Nuclear shrinkage and condensation', 'Nuclear swelling'], 2, 'Pyknosis = انكماش وتكثّف. Karyorrhexis = تفتّت. Karyolysis = ذوبان.'),
  Q('death', 1, 1, 'Karyorrhexis refers to:', ['Nuclear condensation', 'Nuclear fragmentation', 'Nuclear fading', 'Nuclear enlargement'], 1, 'rhexis = تمزّق/تفتّت.'),
  Q('death', 1, 2, 'Liquefactive necrosis is characteristic of infarction in the:', ['Heart', 'Brain', 'Kidney', 'Spleen'], 1, 'الدماغ بيصير سائل بعد الاحتشاء؛ باقي الأعضاء الصلبة coagulative.'),
  Q('death', 1, 3, 'Apoptosis is:', ['Accidental cell death with inflammation', 'Programmed cell death without inflammation', 'Cell swelling', 'Fatty change'], 1, 'موت مبرمج، الخلية بتنكمش وما في التهاب.'),
  Q('death', 2, 2, 'Caseous necrosis is typical of:', ['Myocardial infarction', 'Tuberculosis', 'Acute pancreatitis', 'Brain infarct'], 1, 'cheese-like: أبيض طري، بالسل (granuloma).'),
  Q('death', 2, 2, 'Fat necrosis is classically associated with:', ['Acute pancreatitis', 'Myocardial infarction', 'Stroke', 'Tuberculosis'], 0, 'إنزيمات البنكرياس (lipase) بتهضم الدهون ← بقع طباشيرية (saponification).'),
  Q('death', 2, 3, 'Apoptotic cells are cleared mainly by:', ['Neutrophils', 'Macrophages (phagocytosis)', 'Platelets', 'Fibroblasts'], 1, 'الـ apoptotic bodies بتنبلع بسرعة من الـ macrophages بدون التهاب.'),
  Q('death', 2, 4, 'Calcification in damaged or dead tissue with NORMAL serum calcium is:', ['Metastatic calcification', 'Dystrophic calcification', 'Hypercalcemia', 'Ossification'], 1, 'dystrophic = بنسيج ميت والكالسيوم طبيعي (مثل الصمام الأبهري). metastatic = بنسيج سليم والكالسيوم عالي.'),
  Q('death', 3, 2, 'A 60-year-old dies 3 days after a myocardial infarction. Microscopy shows eosinophilic myocytes with preserved outlines but no nuclei. This is:', ['Liquefactive necrosis', 'Coagulative necrosis', 'Caseous necrosis', 'Apoptosis'], 1, 'المعالم محفوظة والأنوية مختفية = coagulative، شكل كل الاحتشاءات بالأعضاء الصلبة إلا الدماغ.'),
  Q('death', 3, 2, 'Fibrinoid necrosis is seen mainly in:', ['Muscle tissue', 'Immune-mediated vascular injury (vasculitis)', 'The brain', 'The liver'], 1, 'ترسّب complexes وfibrin بجدار الأوعية، مثل polyarteritis nodosa وارتفاع الضغط الخبيث.'),
  Q('death', 3, 3, 'Which is NOT a cause of apoptosis?', ['DNA damage', 'ER stress (misfolded proteins)', 'Severe ATP depletion', 'Radiation'], 2, 'النقص الشديد بالـ ATP بيعمل necrosis؛ الـ apoptosis نفسه بده طاقة.'),
  Q('death', 3, 4, 'Amyloid is identified by Congo red giving:', ['Red fluorescence', 'Apple-green birefringence under polarized light', 'Blue color with H&E', 'Black deposits'], 1, 'Congo red ← أحمر عادي، وأخضر تفاحي بالضوء المستقطب (β-pleated sheets).'),
  Q('death', 4, 3, 'Removal of the webbing between fingers during embryogenesis is an example of:', ['Necrosis', 'Physiologic apoptosis', 'Atrophy', 'Pathologic apoptosis'], 1, 'موت مبرمج طبيعي أثناء التطوّر.'),
  Q('death', 4, 2, 'A diabetic foot becomes black, swollen and foul-smelling with bacterial infection. This is:', ['Dry gangrene', 'Wet gangrene: coagulative necrosis plus liquefaction by bacteria', 'Caseous necrosis', 'Fat necrosis'], 1, 'gangrene = coagulative؛ لما تنضاف العدوى والتسييل بتصير wet gangrene.'),
  Q('death', 4, 1, 'Which feature best distinguishes necrosis from apoptosis?', ['Cell shrinkage', 'Membrane rupture with an inflammatory response', 'Apoptotic bodies', 'Intact plasma membrane'], 1, 'Necrosis: الخلية بتنتفخ وبتنفجر وبتعمل التهاب. Apoptosis: بتنكمش والغشاء سليم.'),
  Q('death', 4, 4, 'A patient with hyperparathyroidism develops calcium deposits in normal lungs and kidneys. This is:', ['Dystrophic calcification', 'Metastatic calcification due to hypercalcemia', 'Caseation', 'Amyloidosis'], 1, 'كالسيوم الدم عالي ← بيترسّب بأنسجة سليمة = metastatic.'),

  /* ---------- 4. Acute inflammation ---------- */
  Q('acute', 1, 1, 'Inflammation is best defined as:', ['A type of tumor', 'A protective host response to injury', 'A genetic disorder', 'Programmed cell death'], 1, 'رد فعل دفاعي هدفه يتخلص من السبب والخلايا الميتة ويبدأ الإصلاح.'),
  Q('acute', 1, 1, 'The medical term for redness is:', ['Dolor', 'Tumor', 'Calor', 'Rubor'], 3, 'Rubor أحمر، Calor حرارة، Tumor انتفاخ، Dolor ألم، Functio laesa فقد الوظيفة.'),
  Q('acute', 1, 3, 'The predominant leukocyte in acute inflammation is the:', ['Eosinophil', 'Lymphocyte', 'Neutrophil', 'Plasma cell'], 2, 'الـ neutrophils أول وأكثر خلايا بالالتهاب الحاد (أول 6–24 ساعة).'),
  Q('acute', 1, 2, 'An exudate is:', ['Protein-poor fluid', 'Protein-rich inflammatory fluid with cells', 'Pure water', 'Blood'], 1, 'exudate: بروتين عالي وخلايا، من زيادة النفاذية. transudate: فقير بالبروتين.'),
  Q('acute', 2, 2, 'The earliest vascular change in acute inflammation, after a brief vasoconstriction, is:', ['Stasis', 'Vasodilation (arteriolar)', 'Thrombosis', 'Fibrosis'], 1, 'توسّع الشرينات ← زيادة الدم ← احمرار وحرارة.'),
  Q('acute', 2, 3, 'The correct sequence of leukocyte recruitment is:', ['Adhesion → rolling → margination → migration', 'Margination & rolling → firm adhesion → transmigration → chemotaxis', 'Chemotaxis → rolling → phagocytosis → adhesion', 'Migration → adhesion → rolling'], 1, 'Rolling (selectins) ← adhesion (integrins) ← diapedesis ← chemotaxis.'),
  Q('acute', 2, 3, 'Rolling of leukocytes on the endothelium is mediated by:', ['Integrins', 'Selectins', 'Immunoglobulins', 'Collagen'], 1, 'Selectins = تدحرج ضعيف. Integrins = التصاق قوي.'),
  Q('acute', 2, 1, 'Which of the following is NOT a cause of inflammation?', ['Infection', 'Trauma', 'Foreign bodies', 'Hypertension'], 3, 'الضغط مش سبب مباشر للالتهاب.'),
  Q('acute', 3, 2, 'Fluid with protein 4 g/dL, specific gravity 1.025 and many neutrophils is aspirated from a joint. It is:', ['A transudate from high hydrostatic pressure', 'An exudate from increased vascular permeability', 'Lymph', 'Edema of heart failure'], 1, 'بروتين عالي + SG > 1.020 + خلايا = exudate، يعني التهاب.'),
  Q('acute', 3, 3, 'The firm adhesion of leukocytes is mediated by integrins whose expression is increased by:', ['Albumin', 'Cytokines such as TNF and IL-1', 'Insulin', 'Hemoglobin'], 1, 'TNF وIL-1 بيرفعوا ligands على البطانة وبيفعّلوا الـ integrins.'),
  Q('acute', 3, 4, 'Phagocytosis involves:', ['Recognition and attachment', 'Engulfment', 'Killing and degradation', 'All of the above'], 3, 'التعرّف ← البلع ← القتل (ROS، إنزيمات اللايسوسوم).'),
  Q('acute', 3, 2, 'Loss of function in an inflamed joint is caused mainly by:', ['Pain and swelling', 'Fever', 'Anemia', 'Fibrosis only'], 0, 'الألم والانتفاخ بيحدّوا الحركة.'),
  Q('acute', 4, 4, 'A child has recurrent bacterial infections; his neutrophils engulf bacteria but cannot kill them because NADPH oxidase is missing. The defect is in:', ['Rolling', 'Production of reactive oxygen species (oxidative burst)', 'Chemotaxis', 'Diapedesis'], 1, 'NADPH oxidase بيعمل superoxide، أساس القتل (chronic granulomatous disease).'),
  Q('acute', 4, 2, 'Why does edema at a site of infection help the host?', ['It brings fewer white cells', 'It dilutes toxins and brings antibodies, complement and more white cells', 'It stops blood flow', 'It removes oxygen'], 1, 'السائل بيخفّف السموم وبيجيب أجسام مضادة وخلايا بيضا.'),
  Q('acute', 4, 1, 'Robbins\' "five Rs" of the inflammatory response, in order, are:', ['Rolling, Recruitment, Removal, Repair, Rest', 'Recognition, Recruitment, Removal, Regulation, Resolution (repair)', 'Recruitment, Recognition, Regulation, Removal, Rubor', 'Resolution, Removal, Recruitment, Regulation, Recognition'], 1, 'التعرّف ← تجنيد الخلايا ← إزالة السبب ← تنظيم الرد ← الحل والإصلاح.'),
  Q('acute', 4, 3, 'Neutrophils move toward bacteria along a gradient of chemical attractants (C5a, IL-8, LTB4, bacterial peptides). This is:', ['Diapedesis', 'Chemotaxis', 'Margination', 'Opsonization'], 1, 'chemotaxis = حركة باتجاه تركيز المادة الجاذبة.'),

  /* ---------- 5. Mediators, outcomes & chronic inflammation ---------- */
  Q('chronic', 1, 1, 'Histamine is released mainly from:', ['Neutrophils', 'Mast cells', 'Macrophages', 'Lymphocytes'], 1, 'الـ mast cells (وكمان basophils والصفائح) أهم مصدر للهستامين.'),
  Q('chronic', 1, 1, 'Histamine mainly causes:', ['Coagulation', 'Vasodilation and increased venular permeability', 'Hemolysis', 'Bone formation'], 1, 'أول وسيط سريع: توسّع ونفاذية فورية.'),
  Q('chronic', 1, 3, 'Chronic inflammation is dominated by:', ['Neutrophils', 'Lymphocytes, macrophages and plasma cells', 'Red blood cells', 'Platelets'], 1, 'خلايا وحيدة النواة + تخريب أنسجة + محاولة إصلاح (تليّف وأوعية جديدة).'),
  Q('chronic', 1, 2, 'Pus is composed mainly of:', ['Red blood cells', 'Plasma only', 'Dead neutrophils, necrotic debris and fluid', 'Platelets'], 2, 'الصديد = neutrophils ميتة + بقايا + سائل (suppurative).'),
  Q('chronic', 2, 1, 'Most inflammatory mediators are:', ['Long-lived', 'Short-lived (quickly degraded)', 'Genetic', 'Permanent'], 1, 'عمرها قصير، فالالتهاب بيخفّ لما السبب يروح.'),
  Q('chronic', 2, 1, 'Fever in inflammation is mediated mainly by:', ['Histamine', 'IL-1 and TNF (via prostaglandins in the hypothalamus)', 'Bradykinin', 'Serotonin'], 1, 'IL-1 وTNF ← PGE2 بالهايبوثالامس ← رفع الحرارة (لهيك الأسبرين بينزّلها).'),
  Q('chronic', 2, 1, 'Pain in inflammation is produced mainly by:', ['Bradykinin and prostaglandins', 'Histamine only', 'Albumin', 'Fibrinogen'], 0, 'bradykinin وPGE2 بيحسّسوا نهايات الأعصاب.'),
  Q('chronic', 2, 3, 'Granulomatous inflammation is characterized by:', ['Neutrophils', 'Eosinophils', 'Aggregates of activated macrophages (epithelioid cells) ± giant cells', 'Mast cells'], 2, 'الـ granuloma = macrophages مفعّلة شكلها طلائي، وحواليها lymphocytes، وأحياناً giant cells.'),
  Q('chronic', 3, 2, 'A blister after a burn contains clear, protein-poor watery fluid. This is:', ['Fibrinous inflammation', 'Serous inflammation', 'Suppurative inflammation', 'Ulcer'], 1, 'serous = سائل خفيف؛ مثل الفقاعات.'),
  Q('chronic', 3, 2, 'A "bread-and-butter" appearance of the pericardium after MI reflects:', ['Serous inflammation', 'Fibrinous inflammation', 'Suppurative inflammation', 'Catarrhal inflammation'], 1, 'فيبرين على الغشاء المصلي = fibrinous pericarditis.'),
  Q('chronic', 3, 3, 'Tuberculosis typically produces which type of inflammation?', ['Acute', 'Suppurative', 'Granulomatous with caseous necrosis', 'Allergic'], 2, 'السل = granuloma فيها caseation وخلايا Langhans.'),
  Q('chronic', 3, 4, 'The acute-phase response raises which plasma proteins made by the liver?', ['Albumin and transferrin', 'C-reactive protein, fibrinogen and serum amyloid A', 'Insulin', 'Hemoglobin'], 1, 'IL-6 بيحفّز الكبد يعمل CRP وfibrinogen (فيرتفع الـ ESR).'),
  Q('chronic', 4, 3, 'A surgical wound heals but a nodule forms around a suture. Biopsy shows macrophages and giant cells around the thread. This is:', ['Immune granuloma', 'Foreign-body granuloma', 'Abscess', 'Caseous necrosis'], 1, 'جسم غريب ما بينهضم ← granuloma حواليه بدون مناعة متخصصة.'),
  Q('chronic', 4, 4, 'Acute inflammation heals by fibrosis (scar) rather than resolution when:', ['The injury is mild and short', 'There is extensive tissue destruction or the tissue cannot regenerate', 'Neutrophils disappear quickly', 'The stimulus is removed early'], 1, 'تخريب كبير أو نسيج ما بيتجدد (مثل القلب) ← ندبة.'),
  Q('chronic', 4, 2, 'Gout is an example of inflammation caused by:', ['Infection', 'A metabolic disorder: urate crystals acting as an irritant', 'Trauma', 'Autoimmunity only'], 1, 'بلورات اليورات بتفعّل الالتهاب (inflammasome).'),
  Q('chronic', 4, 1, 'Classically activated (M1) macrophages are activated by IFN-γ and mainly:', ['Promote fibrosis and repair', 'Kill microbes', 'Produce antibodies', 'Release histamine'], 1, 'M1 (IFN-γ) = قتل الميكروبات. M2 (IL-4, IL-13) = إصلاح وتليّف.'),

  /* ---------- 6. Edema, congestion & hemorrhage ---------- */
  Q('fluid', 1, 1, 'Edema is:', ['Increased red cells', 'Increased fluid in the interstitial tissue spaces', 'Decreased lymph flow only', 'Fibrosis'], 1, 'تجمّع سائل بالمسافات بين الخلايا.'),
  Q('fluid', 1, 1, 'A transudate is caused by:', ['Increased vascular permeability', 'Inflammation', 'Increased hydrostatic pressure or decreased oncotic pressure', 'Infection'], 2, 'transudate = وذمة غير التهابية من فرق الضغوط.'),
  Q('fluid', 1, 2, 'Hyperemia differs from congestion because hyperemia is:', ['Passive, from impaired venous outflow', 'Active, from arteriolar dilation', 'Always chronic', 'Caused by thrombosis'], 1, 'hyperemia نشط (أحمر فاتح، مثل التمرين والالتهاب). congestion سلبي من انسداد الوريد (لون مزرق).'),
  Q('fluid', 1, 3, 'Pinpoint (1–2 mm) hemorrhages in skin or mucosa are called:', ['Purpura', 'Ecchymoses', 'Petechiae', 'Hematoma'], 2, 'petechiae 1–2 ملم، purpura ≥ 3 ملم، ecchymosis > 1–2 سم.'),
  Q('fluid', 2, 1, 'Edema caused by reduced plasma oncotic pressure is typical of:', ['Congestive heart failure', 'Nephrotic syndrome', 'Deep vein thrombosis', 'Acute inflammation'], 1, 'خسارة الألبومين بالبول ← ضغط أسموزي قليل ← وذمة عامة.'),
  Q('fluid', 2, 1, 'Lymphatic obstruction by filarial worms produces:', ['Pitting edema', 'Elephantiasis', 'Ascites only', 'Hydrocephalus'], 1, 'انسداد اللمف المزمن ← تضخم وتليّف الجلد = elephantiasis.'),
  Q('fluid', 2, 2, 'The gross appearance of the chronically congested liver is called:', ['Yellow liver', 'Nutmeg liver', 'Fatty liver', 'Cirrhotic nodules'], 1, 'مركز الفصيص أحمر محتقن والحواف فاتحة = جوزة الطيب (فشل القلب الأيمن).'),
  Q('fluid', 2, 3, 'Bleeding into joints (hemarthrosis) is most characteristic of defects in:', ['Platelet number', 'Capillary fragility', 'Primary hemostasis', 'Secondary hemostasis (coagulation factors, e.g., hemophilia)'], 3, 'نزيف عميق بالمفاصل والعضلات = عوامل التخثر. نزيف سطحي (petechiae) = صفائح.'),
  Q('fluid', 3, 2, 'Chronic pulmonary congestion from left heart failure shows hemosiderin-laden macrophages in alveoli called:', ['Langhans cells', 'Heart failure cells', 'Foam cells', 'Reed-Sternberg cells'], 1, 'كريات حمراء نزلت بالحويصلات ← macrophages بتبلعها ← heart failure cells.'),
  Q('fluid', 3, 3, 'Which hemorrhage can be rapidly fatal even with a small volume of blood?', ['Subcutaneous', 'Skin', 'Skeletal muscle', 'Intracranial'], 3, 'الجمجمة مغلقة؛ كمية قليلة بترفع الضغط وبتعمل herniation.'),
  Q('fluid', 3, 2, 'In cerebral edema, the brain surface typically shows:', ['Widened sulci and narrow gyri', 'Narrowed sulci and flattened, broad gyri', 'Cavities only', 'Cerebellar atrophy'], 1, 'الدماغ بينتفخ فبتنضغط الأخاديد والتلافيف بتتسطح.'),
  Q('fluid', 3, 1, 'A patient with generalized edema is suspected of heart failure. Besides routine tests, the most useful test is:', ['D-dimer', 'Serum BNP', 'Lower limb ultrasound', 'Serum albumin'], 1, 'BNP بيرتفع مع تمدد البطين بفشل القلب.'),
  Q('fluid', 4, 3, 'The most immediately life-threatening complication of severe brain edema is:', ['Pulmonary fibrosis', 'Deep vein thrombosis', 'Iron deficiency anemia', 'Tonsillar herniation compressing the brainstem'], 3, 'انفتاق اللوزتين المخيخيتين بيضغط مراكز التنفس.'),
  Q('fluid', 4, 1, 'Breast cancer blocking the skin lymphatics gives dimpled skin over swollen tissue called:', ['Pitting edema', 'Peau d\'orange', 'Ecchymosis', 'Anasarca'], 1, 'جلد قشرة البرتقالة من انسداد اللمف بالخلايا السرطانية.'),
  Q('fluid', 4, 2, 'Severe generalized edema involving the whole body is called:', ['Ascites', 'Anasarca', 'Hydrothorax', 'Hematoma'], 1, 'Anasarca = وذمة عامة شديدة.'),
  Q('fluid', 4, 3, 'A collection of blood within tissue that may form a mass, often after trauma, is a:', ['Petechia', 'Hematoma', 'Purpura', 'Effusion'], 1, 'hematoma = دم متجمع بالنسيج، ممكن يكون صغير أو قاتل (مثل بالدماغ).'),

  /* ---------- 7. Thrombosis, embolism, infarction & shock ---------- */
  Q('thrombo', 1, 1, 'Virchow\'s triad consists of:', ['Endothelial injury, abnormal blood flow (stasis/turbulence), hypercoagulability', 'Hypertension, smoking, diabetes', 'Fever, pain, swelling', 'Platelets, RBCs, WBCs'], 0, 'الثلاثة اللي بتأهّب للخثرة.'),
  Q('thrombo', 1, 2, 'The most common source of pulmonary thromboembolism is:', ['Left atrial thrombus', 'Portal vein', 'Coronary arteries', 'Deep vein thrombosis of the legs'], 3, 'أكثر من 95% من الأوردة العميقة بالرجل (فوق الركبة).'),
  Q('thrombo', 1, 3, 'Pale (white) infarcts occur in solid organs with end-arterial supply such as the:', ['Lung', 'Small intestine', 'Kidney, heart and spleen', 'Liver'], 2, 'الأبيض بالأعضاء الصلبة اللي إلها شريان نهائي؛ الأحمر بالرئة والأمعاء (دورة مزدوجة/أنسجة رخوة).'),
  Q('thrombo', 1, 4, 'Septic shock is classified as:', ['Obstructive shock', 'Distributive shock', 'Cardiogenic shock', 'Hypovolemic shock'], 1, 'توسّع أوعية واسع من الالتهاب الجهازي = distributive.'),
  Q('thrombo', 2, 1, 'Lines of Zahn indicate:', ['A postmortem clot', 'A thrombus formed in flowing blood (antemortem), typical of heart and arteries', 'An embolus of fat', 'Amyloid'], 1, 'طبقات صفائح/فيبرين مع كريات حمراء ← تكوّن والدم ماشي = خثرة قبل الوفاة.'),
  Q('thrombo', 2, 1, 'Arterial thrombosis is caused primarily by:', ['Hypercoagulability', 'Endothelial injury (e.g., atherosclerosis)', 'Blood loss', 'Infection'], 1, 'بالشرايين الأهم أذية البطانة؛ بالأوردة الأهم الركود.'),
  Q('thrombo', 2, 2, 'Fat embolism syndrome typically appears:', ['During pregnancy', 'After viral infection', 'Immediately after MI', '1–3 days after long bone fractures'], 3, 'بعد كسور العظام الطويلة: ضيق نفس، أعراض عصبية، petechiae.'),
  Q('thrombo', 2, 3, 'Which tissue is MOST vulnerable to ischemia?', ['Skeletal muscle', 'Connective tissue', 'Brain (neurons)', 'Fibroblasts'], 2, 'الخلايا العصبية بتموت بعد 3–4 دقائق؛ الـ fibroblasts بتتحمل ساعات.'),
  Q('thrombo', 3, 1, 'A 45-year-old woman, 5 days after hip surgery, has a swollen, warm, tender right calf with pitting edema. The most likely diagnosis is:', ['Chronic venous insufficiency', 'Deep venous thrombosis', 'Nephrotic syndrome', 'Right heart failure'], 1, 'عملية + جمود (stasis) + رجل وحدة منتفخة ومؤلمة = DVT؛ التشخيص بالـ Doppler ultrasound.'),
  Q('thrombo', 3, 2, 'A man with a ventricular septal defect develops a stroke from a leg DVT. This is:', ['Fat embolism', 'Paradoxical embolism', 'Air embolism', 'Septic embolism'], 1, 'الخثرة الوريدية عبرت من اليمين لليسار من الثقب ← دوران جهازي.'),
  Q('thrombo', 3, 2, 'A diver ascends too quickly and develops joint pain and dyspnea. The cause is:', ['Carbon dioxide accumulation', 'Nitrogen bubbles coming out of solution (decompression sickness)', 'Pulmonary edema', 'Coronary thrombosis'], 1, 'الضغط بيقل فجأة ← النيتروجين بيطلع فقاعات بالدم والأنسجة (the bends).'),
  Q('thrombo', 3, 4, 'Organ failure in shock is caused primarily by:', ['Increased vascular resistance', 'Excess blood flow', 'Systemic hypoperfusion and cellular hypoxia', 'Hypertension'], 2, 'نقص التروية العام ← نقص أكسجين الخلايا ← فشل الأعضاء.'),
  Q('thrombo', 4, 2, 'A woman dies suddenly during labour with dyspnea, cyanosis and shock; the lungs show fetal squamous cells and mucin in capillaries. This is:', ['Fat embolism', 'Amniotic fluid embolism', 'Air embolism', 'Saddle embolus'], 1, 'السائل الأمنيوسي دخل الدورة؛ الخلايا الجنينية بالشعيرات هي الدليل.'),
  Q('thrombo', 4, 1, 'DIC (disseminated intravascular coagulation) is characterized by:', ['Localized thrombosis only', 'Widespread fibrin microthrombi with consumption of clotting factors and bleeding', 'Isolated platelet deficiency', 'Selective arterial thrombosis'], 1, 'تخثر منتشر بيستهلك الصفائح والعوامل ← نزيف بنفس الوقت؛ الـ PT وD-dimer بيرتفعوا.'),
  Q('thrombo', 4, 3, 'A saddle embolus at the bifurcation of the pulmonary trunk usually kills by causing:', ['Renal failure', 'Left ventricular rupture', 'Acute right heart failure (acute cor pulmonale)', 'Cerebral infarction'], 2, 'البطين الأيمن ما بيقدر يضخ ضد الانسداد المفاجئ.'),
  Q('thrombo', 4, 2, 'Recurrent small pulmonary emboli over years most likely lead to:', ['Systemic hypertension', 'Pulmonary hypertension with right heart failure', 'Acute liver failure', 'Cerebral hemorrhage'], 1, 'انسداد تدريجي للأوعية الصغيرة ← ضغط رئوي ← فشل القلب الأيمن المزمن.'),

  /* ---------- 8. Neoplasia: nomenclature & behaviour ---------- */
  Q('neo1', 1, 1, 'A malignant tumor of epithelial origin is called a:', ['Sarcoma', 'Carcinoma', 'Lymphoma', 'Hamartoma'], 1, 'Carcinoma = خبيث طلائي. Sarcoma = خبيث من النسيج الضام.'),
  Q('neo1', 1, 1, 'A benign tumor of glandular epithelium is called:', ['Adenocarcinoma', 'Adenoma', 'Papilloma', 'Fibroma'], 1, 'adeno- = غدي، -oma = حميد غالباً.'),
  Q('neo1', 1, 2, 'The single most reliable feature proving malignancy is:', ['Necrosis', 'Metastasis', 'Capsule', 'Fibrosis'], 1, 'النقائل بتأكد الخباثة 100% (الحميد ما بينتقل).'),
  Q('neo1', 1, 2, 'Which is a characteristic of benign tumors?', ['Lack of differentiation', 'Encapsulation and slow growth', 'Invasion of local tissues', 'Metastasis'], 1, 'الحميد: محاط بكبسولة، بطيء، متمايز، ما بيغزو.'),
  Q('neo1', 2, 1, 'Exception to the naming rules: which of these is MALIGNANT despite ending in "-oma"?', ['Lipoma', 'Melanoma', 'Adenoma', 'Leiomyoma'], 1, 'melanoma وlymphoma وseminoma خبيثة رغم اللاحقة.'),
  Q('neo1', 2, 1, 'A tumor containing tissues from more than one germ layer (hair, teeth, skin) is a:', ['Choristoma', 'Teratoma', 'Hamartoma', 'Adenoma'], 1, 'Teratoma من خلايا germ cell بتعطي كل الطبقات؛ الحميد بالمبيض = dermoid cyst.'),
  Q('neo1', 2, 2, 'Anaplasia (lack of differentiation) is suggested by:', ['Uniform small nuclei', 'Pleomorphism, hyperchromasia and high N/C ratio', 'A thick capsule', 'Low mitotic rate'], 1, 'تفاوت الأشكال، أنوية غامقة كبيرة، انقسامات شاذة.'),
  Q('neo1', 2, 3, 'The most common route of spread of carcinomas is:', ['Hematogenous', 'Lymphatic', 'Transcoelomic', 'CSF'], 1, 'Carcinoma ← لمفاوي غالباً. Sarcoma ← دموي غالباً.'),
  Q('neo1', 3, 2, 'Severe dysplasia involving the full thickness of the epithelium but with an intact basement membrane is:', ['Invasive carcinoma', 'Carcinoma in situ', 'Metaplasia', 'Hamartoma'], 1, 'ما اخترق الغشاء القاعدي = in situ، ما بيعمل نقائل لسا.'),
  Q('neo1', 3, 1, 'A disorganized but mature mass of lung cartilage and bronchial epithelium native to the lung is a:', ['Teratoma', 'Hamartoma', 'Choristoma', 'Chondrosarcoma'], 1, 'hamartoma = أنسجة العضو نفسه بس بترتيب فوضوي. choristoma = نسيج طبيعي بمكان غلط.'),
  Q('neo1', 3, 3, 'Sarcomas typically metastasize first to the:', ['Lymph nodes', 'Lungs via the bloodstream', 'Peritoneum', 'Skin'], 1, 'السركوما بتنتشر دموياً، والرئة أول مصفاة.'),
  Q('neo1', 3, 3, 'Mucinous tumors spreading through the peritoneal cavity with jelly-like ascites cause:', ['Peau d\'orange', 'Pseudomyxoma peritonei', 'Elephantiasis', 'Hydrocephalus'], 1, 'seeding بالتجويف البريتوني ← مخاط كثير.'),
  Q('neo1', 4, 2, 'A breast mass is hard and gritty on cutting because of abundant stromal collagen produced in response to the tumor. This reaction is called:', ['Encapsulation', 'Desmoplasia', 'Metaplasia', 'Amyloidosis'], 1, 'desmoplasia = تكاثر النسيج الضام حوالين الورم، فبيصير قاسي (scirrhous).'),
  Q('neo1', 4, 1, 'Pleomorphic adenoma of the parotid is called a "mixed tumor" because:', ['It contains all three germ layers', 'Epithelial cells and myxoid/chondroid stroma come from one neoplastic clone', 'It is both benign and malignant', 'It arises in two organs'], 1, 'نوع خلية واحد بيتمايز لاتجاهين؛ مش teratoma.'),
  Q('neo1', 4, 3, 'The first lymph node to receive drainage from a tumor, biopsied to stage breast cancer, is the:', ['Virchow node', 'Sentinel lymph node', 'Hilar node', 'Peyer patch'], 1, 'إذا الـ sentinel نظيف غالباً باقي العقد نظيفة.'),
  Q('neo1', 4, 2, 'The neoplastic cells of a tumor, which determine its behaviour, are called the:', ['Stroma', 'Parenchyma', 'Capsule', 'Basement membrane'], 1, 'Parenchyma = الخلايا الورمية. Stroma = النسيج الضام والأوعية الداعمة.'),

  /* ---------- 9. Carcinogenesis, tumor immunity & diagnosis ---------- */
  Q('neo2', 1, 1, 'High-risk HPV types 16 and 18 are associated with:', ['Colon adenoma', 'Cervical squamous cell carcinoma', 'Lipoma', 'Osteoma'], 1, 'HPV 16/18 ← سرطان عنق الرحم (بروتينات E6/E7 بتعطّل p53 وRB).'),
  Q('neo2', 1, 2, 'Which tumor marker is used for hepatocellular carcinoma?', ['CEA', 'CA-125', 'AFP', 'PSA'], 2, 'AFP ← الكبد وأورام الخصية. CEA ← القولون. CA-125 ← المبيض. PSA ← البروستات.'),
  Q('neo2', 1, 3, 'Which immune cell can kill tumor cells without prior sensitization?', ['B cell', 'Natural killer (NK) cell', 'Eosinophil', 'Plasma cell'], 1, 'الـ NK بيقتل الخلايا اللي فقدت MHC I بدون تحسيس مسبق.'),
  Q('neo2', 1, 4, 'Tumor grading is based mainly on:', ['Tumor size', 'Microscopic differentiation and mitoses', 'Lymph node spread', 'Patient age'], 1, 'Grade = تحت المجهر. Stage = الحجم والانتشار (TNM)، وهو أهم للإنذار.'),
  Q('neo2', 2, 2, 'Epstein–Barr virus is associated with:', ['Burkitt lymphoma and nasopharyngeal carcinoma', 'Cervical cancer', 'Kaposi sarcoma', 'Hepatocellular carcinoma'], 0, 'EBV ← Burkitt (أفريقيا) والبلعوم الأنفي وبعض Hodgkin.'),
  Q('neo2', 2, 2, 'Helicobacter pylori is linked to:', ['Gastric adenocarcinoma and gastric MALT lymphoma', 'Colon cancer', 'Liver cancer', 'Skin cancer'], 0, 'التهاب مزمن بالمعدة ← سرطان غدي وlymphoma من نوع MALT.'),
  Q('neo2', 2, 3, 'Hypercalcemia as a paraneoplastic syndrome is most often due to:', ['Insulin', 'PTH-related protein (PTHrP)', 'PSA', 'TSH'], 1, 'PTHrP، خصوصاً بالسرطان الحرشفي بالرئة.'),
  Q('neo2', 2, 4, 'Flow cytometry is especially useful for:', ['Diagnosing fractures', 'Classifying leukemias and lymphomas', 'Measuring calcium', 'Detecting bone cysts'], 1, 'بيقرأ الـ CD markers على الخلايا المعلّقة.'),
  Q('neo2', 3, 1, 'Tumor suppressor genes (e.g., p53, RB) normally:', ['Increase cell division', 'Repair DNA damage or induce apoptosis and stop the cell cycle', 'Promote angiogenesis', 'Prevent inflammation'], 1, 'الفرامل؛ لازم يتعطلوا الاثنين (two-hit) عشان يصير سرطان.'),
  Q('neo2', 3, 1, 'Oncogenes in cancer:', ['Repair DNA', 'Promote uncontrolled cell growth', 'Stimulate apoptosis', 'Suppress tumors'], 1, 'نسخة مفعّلة من proto-oncogene = دعسة البنزين (مثل RAS، MYC).'),
  Q('neo2', 3, 2, 'A 30-year-old woman whose mother and sister had breast cancer at young ages wants to know her inherited risk. The most useful test is:', ['CA-125', 'BRCA1/BRCA2 mutation testing', 'Flow cytometry', 'Bone scan'], 1, 'BRCA بيحدد الاستعداد الوراثي لسرطان الثدي والمبيض.'),
  Q('neo2', 3, 3, 'Cancer cachexia is characterized by:', ['Weight gain', 'Progressive loss of fat and lean body mass with weakness (wasting)', 'Polycythemia', 'Hypertension'], 1, 'TNF وغيره بيعملوا هزال مش بس من قلة الأكل.'),
  Q('neo2', 4, 4, 'Two tumors have the same grade, but one has spread to lymph nodes. For prognosis, the more important factor is:', ['Grade', 'Stage', 'Patient blood type', 'Number of mitoses only'], 1, 'الـ stage (TNM) أهم من الـ grade بتحديد الإنذار والعلاج.'),
  Q('neo2', 4, 1, 'Chemical carcinogens like aflatoxin B1 act mainly by:', ['Causing inflammation only', 'Damaging DNA (mutations) — they are initiators', 'Producing hormones', 'Blocking angiogenesis'], 1, 'aflatoxin بيعمل طفرة بـ p53 ← سرطان الكبد. الـ initiator بيعمل طفرة، والـ promoter بيحفّز التكاثر.'),
  Q('neo2', 4, 3, 'A 65-year-old smoker has a lung tumor and develops hyponatremia with concentrated urine. The paraneoplastic cause is:', ['PTHrP from squamous carcinoma', 'ADH (SIADH) from small cell carcinoma', 'ACTH from adenoma', 'Insulin from insulinoma'], 1, 'small cell carcinoma (neuroendocrine) بيفرز ADH أو ACTH.'),
  Q('neo2', 4, 3, 'Tumor cells escape immune destruction by:', ['Increasing MHC class I', 'Loss of MHC class I, PD-L1 expression and immunosuppressive factors (immune evasion)', 'Producing more antigens', 'Activating NK cells'], 1, 'الـ PD-L1 بيطفي الـ T cells؛ عشان هيك أدوية anti-PD-1 بترجّع المناعة.')
];

window.PD_PAT_LESSONS = {
  intro: {
    sum: 'شو يعني **pathology**، أجزاء الخلية الأساسية، وكيف العينة بتوصل من غرفة العمليات للتقرير: **fixation** و **processing** والصبغ، وبعدها التقنيات الخاصة (**frozen section**, **IHC**, الضوء المستقطب، الفلورسنت، الـ **EM**).',
    sec: [
      { h: 'علم الأمراض والخلية', en: 'Pathology & the cell', idea: 'الباثولوجي بتدرس المرض من سببه لأثره، والخلية هي الوحدة اللي بيصير فيها كل شي.',
        blocks: [
          { k: 'terms', t: 'Pathology = دراسة المرض؛ أربع جوانب', i: [
            ['Etiology', 'السبب'], ['Pathogenesis', 'التطوّر خطوة بخطوة'],
            ['Morphology', 'التغيّرات الشكلية'], ['Clinical significance', 'الأثر الوظيفي']] },
          { k: 'vs', th: ['', 'شو بتدرس'], rows: [
            ['General pathology', 'تغيّرات عامة بكل الأنسجة: إصابة، التهاب، أورام'],
            ['Systemic pathology', 'تغيّرات خاصة بكل عضو']] },
          { k: 'terms', t: 'الخلية تحت المجهر الضوئي: 3 أجزاء', i: [
            ['plasma membrane', 'شبه منفذ'],
            ['cytoplasm', 'حوالين النواة'],
            ['nucleus', 'مركز التحكم؛ فيها الـ chromatin = المادة الوراثية']] },
          { k: 'terms', t: 'العضيّات', i: [
            ['mitochondria', 'ATP'], ['ER', 'نقل وتصنيع'], ['Golgi', 'حبيبات إفراز'],
            ['lysosomes', 'إنزيمات هاضمة؛ pH ≈ 5'], ['ribosomes', 'فيها rRNA']] },
          { k: 'chips', t: 'الأنسجة الأساسية 4', i: ['epithelial', 'connective', 'muscle', 'nervous'] },
          { k: 'key', b: 'الـ endocrine **مش** من الأنسجة الأساسية.' },
          { k: 'chips', t: 'العضلات 3', i: ['skeletal', 'cardiac', 'smooth'] },
          { k: 'pts', i: ['الخلايا بتتخصّص بالـ **differentiation**.'] }
        ] },
      { h: 'من العينة للشريحة', en: 'Histotechnology: from specimen to slide', idea: 'العينة بتتوصف، بتتثبّت، بتمرّ بالـ processing، بتنقطع وبتنصبغ، وبعدين التقرير.',
        blocks: [
          { k: 'steps', i: [
            ['وصف ووزن وقياس العينة، وأخذ قطع', 'Gross examination'],
            ['تلوين الحواف لنعرف إذا الورم واصل لحافة القطع', 'inking the margins'],
            ['التثبيت', '10% formalin'],
            ['سحب الماء بالكحول', 'dehydration'],
            ['تنظيف', 'clearing · xylene'],
            ['الطمر', 'embedding · paraffin'],
            ['التقطيع 3–5 µm', 'sectioning · microtome'],
            ['الصبغ، وبعده coverslip وتقرير', 'H&E']] },
          { k: 'key', b: 'الـ **Fixation** بيوقف الـ autolysis وبيحفظ الشكل. **التأخير** قبل التثبيت بيخرّب الأنسجة.' },
          { k: 'terms', i: [['Cytopathology', 'فحص خلايا مفردة؛ أسرع وأرخص، بس ما بيبيّن ترتيب النسيج']] },
          { k: 'chips', t: 'أمثلة', i: ['Pap smear', 'FNA'] }
        ] },
      { h: 'التقنيات الخاصة', en: 'Special techniques', idea: 'لكل سؤال تقنية: سرعة أثناء العملية، بروتين معيّن، بلورات، أو تفاصيل دقيقة.',
        blocks: [
          { k: 'terms', i: [
            ['Frozen section', 'تجميد وتقطيع خلال دقائق أثناء العملية؛ لتقييم الـ margins أو طبيعة الورم'],
            ['Immunohistochemistry (IHC)', 'أجسام مضادة لبروتينات معيّنة'],
            ['Polarized microscopy', 'الأميلويد بالـ Congo red ← apple-green، وبلورات اليورات'],
            ['Fluorescent microscopy', 'ANA والـ immune complexes بالكلية'],
            ['Electron microscopy', 'تفاصيل دقيقة']] },
          { k: 'vs', t: 'IHC: شو بيكشف', th: ['الصبغة', 'الورم'], rows: [
            ['HMB-45/S100', 'melanoma'], ['CD20', 'B-cell lymphoma'],
            ['cytokeratin', 'الخلايا الطلائية (carcinoma)'], ['ER/PR/HER2', 'الثدي'], ['PSA', 'البروستات']] },
          { k: 'chips', t: 'الـ EM بيبيّن', i: ['foot process effacement بالـ minimal change disease', 'deposits بالـ membranous GN', 'الحبيبات العصبية الصماوية'] }
        ] }
    ],
    tip: 'ترتيب المعالجة: **F**ix → **D**ehydrate → **C**lear → **E**mbed → **S**ection → **S**tain. والـ frozen section = جواب خلال دقائق.'
  },
  adapt: {
    sum: 'كيف الخلية بتتكيّف مع الضغط (**hypertrophy, hyperplasia, atrophy, metaplasia**)، أسباب الإصابة وآلياتها، والإصابة القابلة للرجوع (**cell swelling** و **fatty change**).',
    sec: [
      { h: 'تكيّف الخلايا', en: 'Cellular adaptations', scene: 'adapt', img: ['lvh', 'barrett'], idea: 'الخلية تحت الضغط بتكبر، بتتكاثر، بتصغر، أو بتتبدّل بنوع ثاني.',
        blocks: [
          { k: 'vs', th: ['التكيّف', 'شو هو', 'أمثلة'], rows: [
            ['Hypertrophy', 'كِبَر حجم الخلايا', 'فسيولوجي: عضلات الرياضيين · مرضي: LVH من ارتفاع الضغط'],
            ['Hyperplasia', 'زيادة العدد بالانقسام', 'فسيولوجي: الثدي بالحمل، تجدد الكبد · مرضي: endometrial hyperplasia من الإستروجين الزائد'],
            ['Atrophy', 'صِغَر الحجم والوظيفة', 'disuse، denervation، نقص التروية، الشيخوخة (senile)'],
            ['Metaplasia', 'خلية ناضجة بتتبدّل بنوع ناضج ثاني', 'squamous metaplasia بالقصبات عند المدخنين']] },
          { k: 'key', b: 'الـ **Hypertrophy** بالخلايا اللي ما بتنقسم: القلب والعضلات الهيكلية.' },
          { k: 'pts', i: ['الرحم بالحمل: hypertrophy و hyperplasia مع بعض.'] },
          { k: 'chips', t: 'أسباب الـ atrophy', i: ['قلة الاستخدام (disuse)', 'فقد التعصيب (denervation)', 'نقص التروية', 'سوء التغذية', 'فقد الهرمونات', 'الضغط', 'الشيخوخة (senile)'] },
          { k: 'pts', i: [
            'الـ **endometrial hyperplasia** بتأهّب للسرطان.',
            'الـ metaplasia **reversible**. مثال: **Barrett esophagus**: حرشفي ← عمودي معوي من الـ reflux.'] },
          { k: 'flow', i: ['metaplasia مستمرة', 'dysplasia', 'سرطان'] }
        ] },
      { h: 'أسباب إصابة الخلية وآلياتها', en: 'Causes & mechanisms of cell injury', idea: 'نقص الأكسجين أشيع سبب، والميتوكوندريا والغشاء أول الضحايا.',
        blocks: [
          { k: 'chips', t: 'الأسباب', i: ['hypoxia (أشيعها؛ أشهرها ischemia)', 'عوامل فيزيائية وكيميائية', 'عدوى', 'مناعة', 'وراثة', 'سوء تغذية', 'شيخوخة'] },
          { k: 'chips', t: 'الأهداف', i: ['mitochondria (ATP)', 'غشاء الخلية', 'تصنيع البروتين', 'DNA'] },
          { k: 'chips', t: 'الآليات', i: ['نقص ATP', 'تضرر الميتوكوندريا', 'دخول Ca²⁺', 'reactive oxygen species (ROS)', 'تضرر الأغشية', 'تضرر DNA والبروتينات'] }
        ] },
      { h: 'الإصابة القابلة للرجوع', en: 'Reversible injury', idea: 'الخلية بتنتفخ أو بتتجمّع فيها دهون، وإذا راح السبب بترجع طبيعية.',
        blocks: [
          { k: 'steps', t: 'Cell swelling (hydropic change): أول علامة', i: [
            ['نقص ATP', ''], ['وقوف المضخة', 'Na⁺/K⁺'], ['دخول Na وماي', '']] },
          { k: 'terms', i: [['Fatty change (steatosis)', 'فجوات دهون (triglycerides) بالسيتوبلازم، خصوصاً **الكبد** والقلب']] },
          { k: 'chips', t: 'أسباب الـ fatty change', i: ['الكحول', 'السكري والسمنة', 'السموم', 'نقص الأكسجين', 'سوء التغذية'] },
          { k: 'chips', t: 'بالـ EM', i: ['انتفاخ الميتوكوندريا والـ ER', 'blebs بالغشاء', 'تفكك الريبوسومات'] },
          { k: 'key', b: 'إذا السبب راح، الخلية **بترجع طبيعية**.' }
        ] }
    ],
    tip: 'الخلايا اللي ما بتنقسم (القلب) بتعمل **hypertrophy** بس. والـ **metaplasia** خطوة ممكن تقود للـ dysplasia.'
  },
  death: {
    sum: 'الإصابة اللي ما بترجع: تغيّرات النواة، أنواع الـ **necrosis** الستة، الفرق بينه وبين الـ **apoptosis**، والترسبات (**calcification** و **amyloid**).',
    sec: [
      { h: 'الإصابة اللي ما بترجع', en: 'Irreversible injury', idea: 'الميتوكوندريا ما بتقدر تعمل ATP والأغشية بتتضرر، فبتموت الخلية.',
        blocks: [
          { k: 'pts', i: ['علاماتها: عجز الميتوكوندريا عن إنتاج ATP، وتضرر الأغشية (البلازمية والـ lysosomes).', 'تحت المجهر: سيتوبلازم **أحمر وردي** (eosinophilic).'] },
          { k: 'steps', t: 'تغيّرات النواة', i: [
            ['انكماش وتكثّف', 'pyknosis'], ['تفتّت', 'karyorrhexis'], ['ذوبان واختفاء', 'karyolysis']] },
          { k: 'terms', i: [
            ['Necrosis', 'التغيّرات الشكلية بعد موت الخلية بالجسم الحي'],
            ['autolysis', 'هضم الخلية بإنزيماتها'],
            ['heterolysis', 'هضمها بإنزيمات الـ leukocytes']] },
          { k: 'key', b: 'الـ necrosis دايماً بيرافقه **التهاب**.' }
        ] },
      { h: 'أنواع النخر', en: 'Patterns of necrosis', scene: 'death', img: ['coag', 'fatnec'], idea: 'ستة أنواع، وكل نوع إله أعضاؤه.',
        blocks: [
          { k: 'vs', th: ['النوع', 'شكله', 'وين'], rows: [
            ['Coagulative', 'شكل الخلية محفوظ بس بدون نواة', 'احتشاء الأعضاء الصلبة: القلب، الكلية، الطحال'],
            ['Liquefactive', 'النسيج بيتحوّل سائل', 'احتشاء **الدماغ** والخراجات البكتيرية'],
            ['Gangrenous', 'coagulative بالأطراف (dry)', 'مع عدوى وتسييل = wet gangrene'],
            ['Caseous', 'أبيض طري زي الجبنة', 'الـ TB جوّا granuloma'],
            ['Fat necrosis', 'بقع طباشيرية (saponification)', 'acute pancreatitis (lipase)، والثدي بعد الصدمات'],
            ['Fibrinoid', 'بجدار الأوعية', 'أمراض المناعة (vasculitis) وارتفاع الضغط الخبيث']] },
          { k: 'key', b: 'الـ coagulative بكل الأعضاء الصلبة **إلا الدماغ**.' }
        ] },
      { h: 'الموت المبرمج', en: 'Apoptosis', scene: 'death:apo', idea: 'موت منظّم ونظيف: الخلية بتنكمش وبتنبلع بدون التهاب.',
        blocks: [
          { k: 'steps', i: [
            ['الخلية بتنكمش والكروماتين بيتكثّف', ''],
            ['بتتفتت لأجسام والغشاء سليم', 'apoptotic bodies'],
            ['بتنبلع **بدون التهاب**', 'macrophages']] },
          { k: 'vs', th: ['', 'Necrosis', 'Apoptosis'], rows: [['حجم الخلية', 'انتفاخ', 'انكماش'], ['الغشاء', 'بيتمزّق', 'سليم'], ['الالتهاب', 'موجود', 'ما في'], ['النوع', 'دايماً مرضي', 'فسيولوجي أو مرضي']] },
          { k: 'chips', t: 'فسيولوجي', i: ['تشكيل الجنين (بين الأصابع)', 'الخلايا المناعية الزائدة', 'فقد الهرمونات (بطانة الرحم)'] },
          { k: 'chips', t: 'مرضي', i: ['تضرر DNA', 'ER stress (بروتينات مطوية غلط)', 'العدوى الفيروسية', 'الإشعاع'] },
          { k: 'key', b: 'النقص الشديد بالـ ATP بيعمل **necrosis** مش apoptosis.' }
        ] },
      { h: 'التكلّس والأميلويد', en: 'Calcification & amyloid', img: ['amyloid'], idea: 'نوعين تكلّس حسب حالة النسيج والكالسيوم، والأميلويد بروتين مطوي غلط.',
        blocks: [
          { k: 'vs', th: ['', 'Dystrophic', 'Metastatic'], rows: [
            ['النسيج', 'ميت أو متضرر', '**سليم**'],
            ['الكالسيوم', '**طبيعي**', '**عالي**'],
            ['أسباب أو أمثلة', 'الصمام الأبهري، الـ atheroma، السل، سرطان الثدي (microcalcifications)', 'hyperparathyroidism، تكسّر العظام، فيتامين D'],
            ['وين', '—', 'الرئة والكلية والأوعية']] },
          { k: 'terms', i: [['Amyloid', 'بروتين مطوي بشكل β-pleated sheet بيترسّب خارج الخلايا']] },
          { k: 'key', b: 'الأميلويد بالـ **Congo red** أحمر، وبالضوء المستقطب **أخضر تفاحي**.' },
          { k: 'terms', t: 'أنواعه', i: [['AL', 'من الـ plasma cells'], ['AA', 'التهاب مزمن']] }
        ] }
    ],
    tip: 'الدماغ = **liquefactive**، السل = **caseous**، البنكرياس = **fat**، الأوعية = **fibrinoid**، والباقي **coagulative**.'
  },
  acute: {
    sum: 'تعريف الالتهاب وأسبابه، العلامات الخمس، التغيّرات الوعائية (**vasodilation** و **permeability**)، الفرق بين **exudate** و **transudate**، تجنيد الخلايا البيضا، والـ **phagocytosis**.',
    sec: [
      { h: 'التعريف والأسباب والعلامات', en: 'Definition, causes & cardinal signs', idea: 'الالتهاب استجابة دفاعية بتجيب خلايا الدفاع لمكان الإصابة لتنظّف وتبدأ الإصلاح.',
        blocks: [
          { k: 'pts', i: ['الالتهاب = **protective response**: بيجيب خلايا وجزيئات الدفاع، بيتخلص من السبب والخلايا الميتة، وبيبدأ الإصلاح.'] },
          { k: 'chips', t: 'أسبابه', i: ['عدوى', 'نخر', 'أجسام غريبة', 'مناعة', 'مش الضغط'] },
          { k: 'vs', th: ['', 'acute', 'chronic'], rows: [['المدة', 'سريع، دقائق لأيام', 'طويل'], ['الخلايا', 'neutrophils', 'lymphocytes و macrophages'], ['الشكل', 'سائل', 'تليّف']] },
          { k: 'terms', t: 'العلامات', i: [
            ['Rubor', 'احمرار، من توسّع الأوعية'], ['Calor', 'حرارة، من توسّع الأوعية'],
            ['Tumor', 'انتفاخ، من الـ exudate'], ['Dolor', 'ألم، من bradykinin و PGE2'], ['Functio laesa', 'فقد الوظيفة']] },
          { k: 'flow', t: 'الـ 5 Rs', i: ['Recognition', 'Recruitment', 'Removal', 'Regulation', 'Resolution (repair)'] }
        ] },
      { h: 'التغيّرات الوعائية', en: 'Vascular events', scene: 'inflam', idea: 'الأوعية بتتوسّع وبتصير نفّاذة، فبيطلع سائل غني بالبروتين.',
        blocks: [
          { k: 'steps', i: [
            ['انقباض قصير بالبداية', 'vasoconstriction'],
            ['توسّع الشرينات ← احمرار وحرارة', 'vasodilation · histamine, NO'],
            ['بروتين وسائل بيطلع ← انتفاخ', 'Increased permeability · exudate'],
            ['الدم بيتركّز وبيبطأ', 'stasis'],
            ['الـ leukocytes بتتجه للأطراف', 'margination']] },
          { k: 'terms', t: 'ليش بتزيد النفاذية', i: [['انقباض خلايا البطانة', 'histamine؛ فوري وقصير'], ['أذية البطانة المباشرة', '—']] },
          { k: 'vs', th: ['', 'Transudate', 'Exudate'], rows: [['السبب', 'ضغط هيدروستاتيكي ↑ أو أسموزي ↓', 'نفاذية ↑ (التهاب)'], ['البروتين', 'قليل', 'عالي'], ['الثقل النوعي', '< 1.012', '> 1.020'], ['الخلايا', 'قليلة', 'كثيرة']] },
          { k: 'pts', i: ['الـ **lymph flow** بيزيد وبيصرّف السائل والخلايا؛ ممكن يصير **lymphangitis** و **lymphadenitis**.'] }
        ] },
      { h: 'تجنيد الخلايا البيضا', en: 'Leukocyte recruitment', scene: 'leuko', img: ['appendix'], idea: 'الخلية البيضا بتتدحرج، بتلتصق، بتعبر الجدار، وبتلحق الإشارة.',
        blocks: [
          { k: 'steps', i: [
            ['تتدحرج على البطانة', 'Margination & rolling · selectins'],
            ['تلتصق بقوة', 'firm adhesion · integrins'],
            ['تعبر من بين خلايا البطانة بالـ venules', 'transmigration (diapedesis)'],
            ['تلحق الإشارة الكيميائية', 'chemotaxis']] },
          { k: 'chips', t: 'مين بيفعّل الـ integrins', i: ['TNF', 'IL-1', 'chemokines'] },
          { k: 'chips', t: 'جواذب الـ chemotaxis', i: ['C5a', 'IL-8', 'LTB4', 'منتجات البكتيريا'] },
          { k: 'key', b: 'الـ **neutrophils** أول 6–24 ساعة، بعدها الـ **monocytes/macrophages** خلال 24–48 ساعة.' }
        ] },
      { h: 'البلعمة والقتل', en: 'Phagocytosis & killing', scene: 'leuko:phago', idea: 'تعرّف، بلع، وقتل بالجذور الحرة.',
        blocks: [
          { k: 'steps', t: '3 خطوات', i: [
            ['التعرّف والالتصاق بمساعدة الـ opsonins: IgG و C3b', 'recognition & attachment'],
            ['البلع: الـ phagosome بيندمج مع lysosome', 'engulfment'],
            ['القتل والهضم', 'killing & degradation']] },
          { k: 'flow', t: 'القتل بالـ reactive oxygen species', i: ['NADPH oxidase', 'superoxide (O₂⁻)', 'MPO', 'hypochlorite'] },
          { k: 'pts', i: ['كمان NO وإنزيمات الـ lysosomes.'] },
          { k: 'key', b: 'نقص الـ NADPH oxidase = **chronic granulomatous disease**: البلع شغّال بس القتل لا.' }
        ] }
    ],
    tip: 'ترتيب التجنيد: **R**oll (selectins) ← **A**dhere (integrins) ← **M**igrate ← **C**hemotaxis. والـ neutrophil أول خلية.'
  },
  chronic: {
    sum: 'الوسائط الكيميائية للالتهاب، الأشكال الشكلية (serous, fibrinous, suppurative, ulcer)، نتائج الالتهاب الحاد، الالتهاب المزمن والـ **granuloma**، والتأثيرات الجهازية.',
    sec: [
      { h: 'الوسائط الكيميائية', en: 'Chemical mediators', idea: 'وسائط عمرها قصير من الخلايا أو البلازما، فالالتهاب بيخف لما يروح السبب.',
        blocks: [
          { k: 'pts', i: ['مصدرها الخلايا (mast cells، macrophages، الصفائح) أو البلازما (complement، kinins، التخثر).', '**عمرها قصير**، فالالتهاب بيخف لما السبب يروح.'] },
          { k: 'vs', th: ['الوسيط', 'شو بيعمل'], rows: [
            ['Histamine (mast cells)', 'توسّع ونفاذية فورية'],
            ['Prostaglandins', 'توسّع، ألم، حرارة'],
            ['Leukotrienes', 'LTB4 جاذب؛ والباقي تقلّص قصبات ونفاذية'],
            ['TNF و IL-1', 'تفعيل البطانة، حرارة'],
            ['IL-6', 'acute phase'],
            ['chemokines مثل IL-8', 'جذب'],
            ['Bradykinin', 'ألم ونفاذية'],
            ['NO', 'توسّع أوعية']] },
          { k: 'terms', t: 'Complement', i: [['C3a/C5a', 'هستامين'], ['C5a', 'جذب'], ['C3b', 'opsonin'], ['MAC', 'قتل']] },
          { k: 'chips', t: 'Cytokines', i: ['TNF', 'IL-1', 'IL-6', 'chemokines'] }
        ] },
      { h: 'أشكال الالتهاب ونتائجه', en: 'Morphologic patterns & outcomes', img: ['abscess'], idea: 'شكل الالتهاب بيعتمد على شو بيطلع، ونهايته يا شفاء يا تليّف يا مزمن.',
        blocks: [
          { k: 'terms', i: [
            ['Serous', 'سائل خفيف؛ فقاعات الحروق'],
            ['Fibrinous', 'فيبرين على الأغشية؛ التهاب التامور "bread and butter"'],
            ['Suppurative/purulent', 'صديد (neutrophils ميتة)؛ المحصور = abscess'],
            ['Ulcer', 'فقد للطلائية'],
            ['Catarrhal', 'مخاط؛ الرشح']] },
          { k: 'vs', t: 'النتائج', th: ['النتيجة', 'متى'], rows: [
            ['complete resolution', 'الأفضل؛ الإصابة خفيفة والنسيج بيتجدد'],
            ['healing by fibrosis', 'تخريب كبير أو نسيج ما بيتجدد'],
            ['chronic inflammation', 'السبب ما راح']] },
          { k: 'chips', t: 'الـ resolution بدها', i: ['إزالة السبب', 'تنظيف البقايا', 'رجوع النفاذية', 'تصريف اللمف', 'التجدد'] }
        ] },
      { h: 'الالتهاب المزمن والحبيبوم', en: 'Chronic inflammation & granuloma', img: ['langhans'], idea: 'التهاب طويل فيه تخريب وإصلاح مع بعض، والـ macrophage هو النجم.',
        blocks: [
          { k: 'chips', t: 'متى بيصير', i: ['عدوى مستمرة (TB، فيروسات)', 'تعرّض طويل (سيليكا)', 'أمراض مناعة ذاتية'] },
          { k: 'pts', i: ['شكله: **lymphocytes, macrophages, plasma cells** + تخريب أنسجة + إصلاح (**angiogenesis** و **fibrosis**).'] },
          { k: 'vs', t: 'الـ macrophage', th: ['', 'بيتفعّل بـ', 'شو بيعمل'], rows: [['M1', 'IFN-γ', 'بيقتل'], ['M2', 'IL-4/IL-13', 'بيصلّح وبيعمل تليّف']] },
          { k: 'key', b: '**Granulomatous inflammation**: تجمّع **epithelioid macrophages** وحواليها lymphocytes، وأحياناً **giant cells**.' },
          { k: 'terms', t: 'الـ giant cells', i: [['Langhans', 'أنوية حدوة حصان؛ بالسل'], ['foreign body', 'حول جسم غريب']] },
          { k: 'chips', t: 'أمثلة', i: ['TB (مع caseation)', 'sarcoidosis', 'خيوط الجراحة'] }
        ] },
      { h: 'التأثيرات الجهازية', en: 'Systemic effects', idea: 'الالتهاب بيأثر على كل الجسم: حرارة، بروتينات من الكبد، وكريات بيضا.',
        blocks: [
          { k: 'flow', t: 'Fever: 1–4 درجات', i: ['IL-1 و TNF', 'PGE2', 'الهايبوثالامس'] },
          { k: 'chips', t: 'Acute-phase proteins من الكبد (IL-6)', i: ['CRP', 'fibrinogen (بيرفع الـ ESR)', 'serum amyloid A'] },
          { k: 'vs', t: 'Leukocytosis', th: ['النوع', 'السبب'], rows: [['neutrophilia', 'البكتيريا'], ['lymphocytosis', 'الفيروسات'], ['eosinophilia', 'الحساسية والطفيليات']] },
          { k: 'key', b: 'بالحالات الشديدة **sepsis** وصدمة؛ وبالمزمن **cachexia** (هزال بسبب TNF).' }
        ] }
    ],
    tip: 'الـ granuloma = macrophages مفعّلة (**epithelioid**) ± giant cells. السل = granuloma + **caseous necrosis**.'
  },
  fluid: {
    sum: 'توازن السوائل: **edema** وأسبابها الأربعة، **hyperemia** مقابل **congestion** (الرئة والكبد)، وأنواع النزيف (**petechiae, purpura, ecchymoses, hematoma**).',
    sec: [
      { h: 'الوذمة', en: 'Edema', img: ['pitting'], idea: 'سائل زائد بين الخلايا، وسببه يا ضغط زايد، يا بروتين ناقص، يا تصريف مسدود.',
        blocks: [
          { k: 'terms', i: [
            ['Edema', 'سائل زائد بالمسافات بين الخلايا'],
            ['hydrothorax', 'بالصدر'], ['hydropericardium', 'بالتامور'], ['ascites', 'بالبطن'],
            ['anasarca', 'وذمة عامة شديدة']] },
          { k: 'vs', t: 'الأسباب', th: ['السبب', 'أمثلة'], rows: [
            ['(1) ↑ hydrostatic pressure', 'فشل القلب، DVT'],
            ['(2) ↓ plasma oncotic pressure', 'nephrotic syndrome، تشمّع الكبد، سوء التغذية'],
            ['(3) Lymphatic obstruction', "فيلاريا (elephantiasis)، سرطان الثدي (peau d'orange)، بعد الجراحة والإشعاع"],
            ['(4) Na⁺ retention', '—'],
            ['(5) inflammation', 'exudate']] },
          { k: 'terms', t: 'تحت الجلد', i: [
            ['dependent', 'بالرجلين مع الجاذبية؛ فشل القلب'],
            ['pitting', 'الإصبع بيترك حفرة'],
            ['حوالين العينين', 'كلوي']] },
          { k: 'terms', t: 'بالأعضاء', i: [
            ['Pulmonary edema', 'فشل القلب الأيسر؛ رئة ثقيلة وزبد'],
            ['Cerebral edema', 'انتفاخ، أخاديد ضيقة وتلافيف مسطحة']] },
          { k: 'key', b: 'خطر الـ cerebral edema هو الـ **herniation**.' },
          { k: 'pts', i: ['بالالتهاب الوذمة **مفيدة**: بتخفّف السموم وبتجيب أجسام مضادة وخلايا بيضا.'] }
        ] },
      { h: 'الاحتقان النشط والسلبي', en: 'Hyperemia & congestion', img: ['nutmeg'], idea: 'الـ hyperemia دم داخل زيادة، والـ congestion دم ما عم يطلع.',
        blocks: [
          { k: 'vs', th: ['', 'Hyperemia', 'Congestion'], rows: [
            ['العملية', '**نشطة**: توسّع الشرينات', '**سلبية**: تصريف الوريد ضعيف'],
            ['اللون', 'أحمر فاتح وحرارة', 'مزرق (cyanosis)'],
            ['أمثلة', 'التمرين، الالتهاب مثل conjunctivitis', 'موضعية: انسداد وريد؛ عامة: فشل القلب']] },
          { k: 'terms', t: 'الاحتقان المزمن', i: [
            ['Pulmonary congestion', 'جدران سميكة وحويصلات فيها heart failure cells (macrophages مليانة hemosiderin)'],
            ['Hepatic congestion', 'فشل القلب الأيمن ← nutmeg liver']] },
          { k: 'key', b: 'الـ **nutmeg liver**: مراكز الفصيصات حمرا محتقنة وأحياناً نخر، والأطراف فاتحة.' }
        ] },
      { h: 'النزيف', en: 'Hemorrhage', img: ['petechiae', 'ecchymosis'], idea: 'حجم البقعة بيدلّ على السبب، والمكان أهم من الكمية.',
        blocks: [
          { k: 'pts', i: ['النزيف = خروج الدم من الأوعية. **Hematoma** = تجمّع دم بالنسيج.'] },
          { k: 'vs', th: ['النوع', 'الحجم', 'ملاحظة'], rows: [
            ['Petechiae', '1–2 ملم', 'مشاكل **الصفائح** أو البطانة'],
            ['Purpura', '≥ 3 ملم', '—'],
            ['Ecchymoses', '> 1–2 سم', 'كدمات؛ اللون بيتغيّر أحمر ← أزرق ← أخضر ← بني']] },
          { k: 'chips', t: 'بالتجاويف', i: ['hemothorax', 'hemopericardium', 'hemoperitoneum', 'hemarthrosis'] },
          { k: 'pts', i: ['الـ **hemarthrosis** بالمفاصل بمشاكل **عوامل التخثر**، مثل الهيموفيليا.', 'لون الكدمة بيتغيّر مع تكسّر الهيموجلوبين.'] },
          { k: 'key', b: 'الأهمية بتعتمد على الكمية والسرعة والمكان: كمية قليلة **داخل الجمجمة** ممكن تقتل.' }
        ] }
    ],
    tip: 'النزيف السطحي (petechiae) = **صفائح**. النزيف العميق (المفاصل) = **عوامل التخثر**.'
  },
  thrombo: {
    sum: 'الإرقاء الطبيعي، **Virchow triad**، شكل الخثرات ومصيرها، أنواع الـ **embolism**، الـ **infarction** الأحمر والأبيض، والـ **shock** بأنواعه ومراحله.',
    sec: [
      { h: 'الإرقاء والتخثّر', en: 'Hemostasis & thrombosis', img: ['zahn', 'organize'], idea: 'الإرقاء بيسكّر الجرح، والخثرة هي نفس العملية بالمكان الغلط.',
        blocks: [
          { k: 'steps', t: 'بعد أذية الوعاء', i: [
            ['انقباض الوعاء', 'vasoconstriction · endothelin'],
            ['الصفائح بتلتصق بالكولاجين عبر vWF وبتتجمّع بالفيبرينوجين', 'primary · GPIb, GPIIb/IIIa'],
            ['التخثر بالـ tissue factor والثرومبين', 'secondary hemostasis'],
            ['الفيبرين بيثبّت السدادة', 'fibrin'],
            ['انحلال', 'plasmin']] },
          { k: 'terms', t: 'Thrombosis = خثرة داخل وعاء بالجسم الحي · Virchow triad', i: [
            ['endothelial injury', 'الأهم بالقلب والشرايين'],
            ['abnormal flow', 'stasis = بطء أو وقوف، بالأوردة؛ أو turbulence'],
            ['hypercoagulability', 'حمل، حبوب منع الحمل، سرطان، طفرة Factor V Leiden، جراحة']] },
          { k: 'vs', th: ['', 'خثرة بالجسم الحي', 'Postmortem clots'], rows: [['الشكل', 'lines of Zahn: طبقات بالتناوب', 'جيلاتينية بلون "chicken fat"'], ['المعنى', 'تكوّنت والدم ماشي', 'ما فيها خطوط']] },
          { k: 'chips', t: 'مصير الخثرة', i: ['propagation', 'embolization', 'dissolution', 'organization & recanalization'] },
          { k: 'pts', i: ['الوريدية (**DVT**) أشيعها بالأوردة العميقة بالرجل.', 'القلبية بعد الـ MI: أذية بطانة + حركة غير طبيعية.'] },
          { k: 'key', b: '**DIC**: تخثرات دقيقة منتشرة بتستهلك الصفائح والعوامل ← **نزيف**.' }
        ] },
      { h: 'الانصمام', en: 'Embolism', idea: 'كتلة متحركة بالدم، وغالباً خثرة طايرة.',
        blocks: [
          { k: 'pts', i: ['**Embolus** = كتلة متحركة بالدم؛ 99% خثرة.'] },
          { k: 'terms', t: 'Pulmonary thromboembolism: من DVT غالباً', i: [
            ['saddle embolus', 'الكبيرة؛ موت مفاجئ بـ acute right heart failure'],
            ['الصغيرة المتكررة', 'pulmonary hypertension'],
            ['paradoxical', 'بتعبر لليسار من ثقب بالقلب']] },
          { k: 'pts', i: ['**Systemic thromboembolism**: 80% من خثرات **القلب الأيسر** (بعد MI، الرجفان الأذيني) ← الرجلين والدماغ.'] },
          { k: 'vs', t: 'أنواع غير الخثرة', th: ['النوع', 'متى وشو'], rows: [
            ['Fat embolism', 'بعد **كسور العظام الطويلة** بـ 1–3 أيام: ضيق نفس، أعراض عصبية، petechiae، فقر دم'],
            ['Air embolism', 'هواء بالدم'],
            ['decompression sickness', 'فقاعات **nitrogen** بالغوص'],
            ['Amniotic fluid embolism', 'وقت الولادة؛ **خلايا حرشفية جنينية** بشعيرات الرئة']] }
        ] },
      { h: 'الاحتشاء', en: 'Infarction', idea: 'منطقة ميتة من نقص التروية؛ لونها بيعتمد على نوع العضو.',
        blocks: [
          { k: 'pts', i: ['**Infarct** = منطقة نخر من نقص التروية، غالباً خثرة أو embolus شرياني.'] },
          { k: 'vs', th: ['', 'White (pale)', 'Red (hemorrhagic)'], rows: [
            ['متى', 'أعضاء صلبة بشريان نهائي', 'انسداد وريدي، أنسجة رخوة، دورة دموية مزدوجة، أو رجوع الدم'],
            ['أمثلة', '**الكلية، القلب، الطحال**', '**الرئة، الأمعاء**']] },
          { k: 'pts', i: ['شكله إسفيني (wedge) والقمة باتجاه الانسداد.', 'الـ **septic infarct** بيصير خراج.'] },
          { k: 'key', b: 'تحت المجهر **coagulative necrosis**، إلا **الدماغ = liquefactive**.' },
          { k: 'vs', t: 'حساسية النسيج', th: ['النسيج', 'بيتحمل'], rows: [['الأعصاب', '3–4 دقائق'], ['القلب', '20–30 دقيقة'], ['الـ fibroblasts', 'ساعات']] },
          { k: 'chips', t: 'عوامل ثانية', i: ['نوع التروية', 'سرعة الانسداد', 'مستوى الأكسجين'] }
        ] },
      { h: 'الصدمة', scene: 'shock', en: 'Shock', idea: 'نقص تروية بكل الجسم، فبتجوع الخلايا للأكسجين وبتفشل الأعضاء.',
        blocks: [
          { k: 'flow', i: ['نقص تروية عام', 'نقص أكسجين الخلايا', 'فشل الأعضاء'] },
          { k: 'pts', i: ['الأعراض: **نبض سريع وضغط واطي**، وجلد بارد (إلا بالبداية بالـ septic).'] },
          { k: 'terms', t: 'الأنواع', i: [
            ['cardiogenic', 'فشل الضخ، MI'],
            ['hypovolemic', 'فقد السوائل أو الدم'],
            ['septic/distributive', 'توسّع أوعية من الالتهاب الجهازي؛ أشيع سببه **البكتيريا**'],
            ['neurogenic', '—'], ['anaphylactic', '—']] },
          { k: 'steps', t: 'المراحل', i: [
            ['تعويض: tachycardia، تضيّق الأوعية، الكلية بتحافظ على السوائل', 'non-progressive'],
            ['لاكتيك أسيد و acidosis', 'progressive'],
            ['موت الخلايا وفشل الأعضاء', 'irreversible']] }
        ] }
    ],
    tip: 'خثرة الشريان = **أذية البطانة**. خثرة الوريد = **stasis**. والـ embolus الرئوي من **DVT** بالرجل.'
  },
  neo1: {
    sum: 'لغة الأورام: **benign** و **malignant**، قواعد التسمية واستثناءاتها، الـ **differentiation** والـ **anaplasia** والـ **dysplasia**، الغزو، والنقائل وطرقها.',
    sec: [
      { h: 'التسمية', en: 'Nomenclature', img: ['teratoma'], idea: 'الاسم بيقول من وين الورم وإذا حميد أو خبيث، مع استثناءات لازم تنحفظ.',
        blocks: [
          { k: 'terms', i: [
            ['Neoplasm', 'نمو شاذ غير منسّق مع الأنسجة حواليه، وبيستمر بعد ما يروح السبب'],
            ['parenchyma', 'الخلايا الورمية؛ بتحدد السلوك'],
            ['stroma', 'نسيج ضام وأوعية']] },
          { k: 'vs', th: ['الورم', 'الاسم', 'أمثلة'], rows: [
            ['حميد', 'اسم الخلية + -oma', 'adenoma، papilloma، lipoma، leiomyoma'],
            ['خبيث طلائي', 'carcinoma', 'squamous cell carcinoma، adenocarcinoma'],
            ['خبيث من النسيج الضام', 'sarcoma', '—']] },
          { k: 'key', b: 'الاستثناءات: **melanoma، lymphoma، seminoma** خبيثة رغم الـ -oma.' },
          { k: 'terms', t: 'أورام خاصة', i: [
            ['Mixed tumor', 'pleomorphic adenoma بالغدة النكفية'],
            ['Teratoma', 'من خلايا germ cell فيها 3 طبقات؛ الحميد بالمبيض = dermoid cyst'],
            ['Blastomas', 'من خلايا جنينية: retinoblastoma، nephroblastoma عند الأطفال'],
            ['Hamartoma', 'أنسجة العضو نفسه بترتيب فوضوي، مثل hamartoma الرئة'],
            ['Choristoma', 'نسيج طبيعي بمكان غلط، مثل بنكرياس بجدار المعدة']] }
        ] },
      { h: 'حميد أو خبيث: التمايز وخلل التنسّج', en: 'Benign vs malignant: differentiation & dysplasia', img: ['scc', 'cin3'], idea: 'كل ما الخلايا أبعد عن شكلها الطبيعي، كل ما الورم أخبث.',
        blocks: [
          { k: 'pts', i: [
            '**Differentiation** = قديش الخلايا شبه الطبيعية.',
            'الحميد متمايز؛ الخبيث من **well** لـ **poorly differentiated**.'] },
          { k: 'chips', t: 'Anaplasia = فقد التمايز', i: ['pleomorphism', 'hyperchromasia (DNA كثير)', 'N/C ratio عالي', 'انقسامات شاذة', 'خلايا عملاقة'] },
          { k: 'terms', i: [
            ['Dysplasia', 'نمو غير منظم وفقد الترتيب، خصوصاً بالطلائية'],
            ['carcinoma in situ', 'dysplasia مالية السماكة كلها والغشاء القاعدي سليم'],
            ['CIN', 'مثال بعنق الرحم']] },
          { k: 'key', b: 'الـ **SCC** جيد التمايز فيه **keratin pearls**.' },
          { k: 'vs', th: ['', 'Benign', 'Malignant'], rows: [['التمايز', 'جيد', 'من جيد لمعدوم'], ['النمو', 'بطيء', 'سريع غالباً'], ['الكبسولة', 'موجودة', 'لا، بيغزو'], ['النقائل', 'ما في', 'موجودة']] }
        ] },
      { h: 'الغزو والنقائل', en: 'Invasion & metastasis', img: ['livermets', 'metsites'], idea: 'النقائل أقوى دليل على الخباثة، ولكل نوع ورم طريقه المفضّل.',
        blocks: [
          { k: 'pts', i: [
            'الحميد غالباً **encapsulated**.',
            'الخبيث بيغزو وبيعمل **desmoplasia**: تكاثر النسيج الضام فبيصير قاسي.'] },
          { k: 'key', b: '**Metastasis** = أقوى دليل على الخباثة. استثناء: **basal cell carcinoma** غازي موضعياً بس نادراً بينتقل.' },
          { k: 'vs', t: 'طرق الانتشار', th: ['الطريق', 'لمين', 'ملاحظة'], rows: [
            ['(1) lymphatic', 'أشيع للـ **carcinoma**', 'الـ sentinel lymph node أول عقدة'],
            ['(2) hematogenous', 'أشيع للـ **sarcoma**', 'الكبد والرئة أكثر أعضاء بتستقبل'],
            ['(3) seeding', 'بالتجاويف', 'سرطان المبيض بالبريتون، pseudomyxoma peritonei']] },
          { k: 'pts', i: ['سرطان الثدي أكثر ما بينتقل لـ **العظم** (وكمان الرئة والكبد والدماغ).'] }
        ] }
    ],
    tip: 'Carcinoma ← **لمفاوي**، Sarcoma ← **دموي**. وأي "-oma" خبيث لازم تحفظه: melanoma، lymphoma، seminoma.'
  },
  neo2: {
    sum: 'شو بيسبب السرطان (الجينات، الكيماويات، الإشعاع، الميكروبات)، الوراثة والآفات قبل السرطانية، مناعة الأورام، التأثيرات السريرية، والـ **grading** و **staging** وطرق التشخيص والـ **tumor markers**.',
    sec: [
      { h: 'جينات السرطان والمسرطنات', en: 'Cancer genes & carcinogens', idea: 'السرطان طفرات: بنزين دايس وفرامل معطّلة.',
        blocks: [
          { k: 'vs', t: 'السبب الأساسي: طفرات جينية', th: ['', 'الدور', 'أمثلة'], rows: [
            ['oncogenes', 'دعسة البنزين', 'RAS، MYC، HER2'],
            ['tumor suppressor genes', 'الفرامل', 'p53، RB، BRCA']] },
          { k: 'pts', i: ['كمان جينات إصلاح الـ DNA والـ apoptosis.'] },
          { k: 'chips', t: 'علامات السرطان', i: ['نمو ذاتي', 'مقاومة إشارات الوقف', 'evasion of apoptosis', 'limitless replicative potential', 'angiogenesis', 'invasion & metastasis', 'تغيير الأيض', 'تجنّب المناعة'] },
          { k: 'terms', t: 'Chemical carcinogens', i: [
            ['initiators', 'بتعمل طفرة: التدخين ← **الرئة**، aflatoxin ← الكبد، benzene'],
            ['promoters', 'بتحفّز التكاثر']] },
          { k: 'terms', t: 'Radiation', i: [
            ['UV', 'سرطانات الجلد: BCC أشيعها، SCC، melanoma'],
            ['Ionizing', 'اللوكيميا والغدة الدرقية']] }
        ] },
      { h: 'الميكروبات والوراثة ومؤشرات الأورام', en: 'Microbes, heredity & tumor markers', idea: 'فيروسات وبكتيريا بتسبب سرطانات معيّنة، والعمر أهم عامل خطر.',
        blocks: [
          { k: 'vs', th: ['الميكروب', 'السرطان'], rows: [
            ['HPV 16/18', 'عنق الرحم وأورام الفم والحلق'],
            ['EBV', 'Burkitt lymphoma والبلعوم الأنفي'],
            ['HBV/HCV', 'الكبد'],
            ['KSHV (HHV-8)', 'Kaposi sarcoma'],
            ['H. pylori', 'سرطان المعدة و MALT lymphoma']] },
          { k: 'key', b: '**العمر** أهم عامل خطر: أغلب السرطانات بعد 55.' },
          { k: 'chips', t: 'عوامل ثانية', i: ['الجغرافيا والبيئة', 'الوراثة: BRCA1/2، retinoblastoma، MEN، FAP', 'آفات قبل سرطانية: leukoplakia، metaplasia، التهاب مزمن'] },
          { k: 'pts', i: ['سرطان الثدي أشيع سرطان عند النساء بالعالم؛ عوامل خطره: التاريخ العائلي، الهرمونات، الكحول.'] },
          { k: 'vs', t: 'Tumor markers', th: ['الـ marker', 'الورم'], rows: [['CEA', 'القولون'], ['AFP', 'الكبد والخصية'], ['CA-125', 'المبيض'], ['PSA', 'البروستات'], ['hCG', 'أورام المشيمة'], ['S100', 'melanoma']] }
        ] },
      { h: 'مناعة الأورام وتأثيراتها السريرية', en: 'Tumor immunity & clinical effects', idea: 'المناعة بتحارب الورم، والورم بيتهرّب، وتأثيراته بتطلع بعيد عن مكانه.',
        blocks: [
          { k: 'pts', i: ['**Tumor antigens** بيتعرّفلها **CD8+ T cells**.'] },
          { k: 'chips', t: 'الدفاع', i: ['CTLs', 'NK cells (بدون تحسيس مسبق)', 'macrophages'] },
          { k: 'chips', t: 'الهروب (immune evasion)', i: ['فقد MHC I', 'PD-L1', 'إفرازات مثبطة (TGF-β)'] },
          { k: 'key', b: 'الهروب المناعي هو أساس أدوية **checkpoint inhibitors**.' },
          { k: 'chips', t: 'التأثيرات', i: ['الموقع والضغط', 'الهرمونات', 'cachexia (هزال، TNF)'] },
          { k: 'vs', t: 'paraneoplastic syndromes', th: ['المتلازمة', 'السبب'], rows: [['hypercalcemia', 'PTHrP، SCC'], ['SIADH و Cushing', 'small cell carcinoma'], ['تخثر', 'Trousseau']] }
        ] },
      { h: 'الدرجة والمرحلة والتشخيص', en: 'Grading, staging & diagnosis', idea: 'الدرجة من المجهر، والمرحلة من الانتشار، والمرحلة أهم.',
        blocks: [
          { k: 'vs', th: ['', 'شو هو'], rows: [
            ['Grade', 'درجة التمايز تحت المجهر'],
            ['Stage (TNM)', 'حجم الورم (T)، العقد (N)، النقائل (M)']] },
          { k: 'key', b: 'الـ **Stage** هو **الأهم** للإنذار والعلاج.' },
          { k: 'terms', t: 'التشخيص', i: [
            ['histology', 'biopsy، frozen section'],
            ['cytology', 'FNA، Pap smear'],
            ['IHC', 'cytokeratin = carcinoma، CD markers، PSA'],
            ['EM', '—'],
            ['flow cytometry', 'اللوكيميا والـ lymphoma'],
            ['molecular', 'PCR، FISH، microarray']] },
          { k: 'chips', t: 'الكشف المبكر بيحسّن فرص العلاج', i: ['Pap smear لعنق الرحم', 'mammography للثدي', 'colonoscopy للقولون'] },
          { k: 'pts', i: ['الـ **palliative care** هدفه تحسين جودة الحياة.'] }
        ] }
    ],
    tip: 'Grade = **المجهر**. Stage = **الانتشار** (وهو الأهم). والـ markers: CEA قولون، AFP كبد، CA-125 مبيض، PSA بروستات.'
  }
};

/* Past-exam questions (quizzes, midterm, final 2025, final April 2026), each kept once.
   Fixed: "NOT a type of shock" had "Neural shock" (neurogenic shock is real) → "Hypertensive shock";
   "a tumor with low-grade differentiation" was ambiguous → "a low-grade (well-differentiated) tumor";
   "which ORGAN is most resistant to ischemia" listed fibroblasts → "which cell type". */
window.PD_PAT_QUIZ = [
  /* ---------- the cell, tissues & techniques ---------- */
  Z('cell', 'The cell is:', ['The smallest functional unit of life', 'An organ', 'The largest unit of life', 'A tissue'], 0, 'أصغر وحدة بتعيش لحالها.'),
  Z('cell', 'Cells are capable of:', ['Digestion only', 'Photosynthesis only', 'Respiration only', 'Self-reproduction'], 3, 'الخلية بتتكاثر لحالها.'),
  Z('cell', 'All cells have the ability to:', ['Produce hormones only', 'Form bones only', 'Fly', 'Exchange materials with the environment'], 3, 'كل خلية بتبادل مواد مع محيطها عبر الغشاء.'),
  Z('cell', 'All cells obtain energy from:', ['Organic nutrients', 'Minerals only', 'Oxygen only', 'Water'], 0, 'من أكسدة المواد العضوية (جلوكوز، دهون).'),
  Z('cell', 'Under the light microscope, how many primary cell components are visible?', ['2', '3', '4', '5'], 1, 'الغشاء، السيتوبلازم، والنواة.'),
  Z('cell', 'Which is NOT a primary component of the cell?', ['Cytoplasm', 'Nucleus', 'Plasma membrane', 'Ribosome'], 3, 'الريبوسوم عضيّة جوّا السيتوبلازم، مش من الأجزاء الثلاثة الأساسية.'),
  Z('cell', 'The plasma membrane is:', ['Completely permeable', 'Semi-permeable', 'Impermeable', 'Nonfunctional'], 1, 'شبه منفذ: بيسمح لمواد ويمنع غيرها.'),
  Z('cell', 'The cytoplasm:', ['Contains no organelles', 'Contains only DNA', 'Is outside the cell', 'Surrounds the nucleus'], 3, 'بين الغشاء والنواة، وفيه العضيّات.'),
  Z('cell', 'The control center of the cell is the:', ['Golgi apparatus', 'Cytoplasm', 'Lysosome', 'Nucleus'], 3, 'النواة فيها الـ DNA.'),
  Z('cell', 'Chromatin contains:', ['Enzymes', 'Genetic material', 'ATP', 'Lipids'], 1, 'DNA ملفوف على بروتينات (histones).'),
  Z('cell', 'Which organelle is known as the powerhouse of the cell?', ['Mitochondria', 'Golgi apparatus', 'Lysosome', 'Nucleus'], 0, 'بتنتج معظم الـ ATP.'),
  Z('cell', 'Mitochondria produce:', ['ATP', 'Glycogen', 'DNA', 'RNA'], 0, 'ATP بالتنفس الهوائي.'),
  Z('cell', 'The endoplasmic reticulum mainly functions in:', ['Transporting substances within the cell', 'Cell division', 'Blood formation', 'DNA storage'], 0, 'شبكة نقل وتصنيع (الخشن للبروتين، الأملس للدهون).'),
  Z('cell', 'The Golgi apparatus produces:', ['ATP', 'DNA', 'Secretory granules', 'Chromosomes'], 2, 'بيعدّل البروتينات وبيغلّفها بحبيبات إفراز.'),
  Z('cell', 'Lysosomes contain:', ['Hemoglobin', 'Hydrolytic enzymes', 'DNA', 'ATP'], 1, 'إنزيمات هاضمة.'),
  Z('cell', 'Lysosomal enzymes function best at a pH of approximately:', ['1', '3', '5', '9'], 2, 'وسط حامضي تقريباً 5.'),
  Z('cell', 'Which RNA forms part of ribosomes?', ['DNA', 'mRNA', 'rRNA', 'tRNA'], 2, 'r = ribosomal.'),
  Z('cell', 'Reactive oxygen species are abbreviated as:', ['RNA', 'ATP', 'DNA', 'ROS'], 3, 'Reactive Oxygen Species.'),
  Z('cell', 'Cells become specialized through:', ['Mutation', 'Aging', 'Necrosis', 'Differentiation'], 3, 'التمايز بيعطي كل خلية وظيفتها.'),
  Z('cell', 'Tissues combine to form:', ['Organelles', 'Organs', 'Cells', 'Molecules'], 1, 'خلية ← نسيج ← عضو ← جهاز.'),
  Z('cell', 'The four basic tissue types include all EXCEPT:', ['Nervous', 'Epithelial', 'Connective', 'Endocrine'], 3, 'الأربعة: epithelial, connective, muscle, nervous.'),
  Z('cell', 'The three types of muscle tissue are:', ['Skeletal, cardiac, smooth', 'Cardiac, nervous, smooth', 'Skeletal, epithelial, smooth', 'Connective, cardiac, skeletal'], 0, 'هيكلية، قلبية، ملساء.'),
  Z('cell', 'Homeostasis refers to:', ['Cell division', 'Cell death', 'Maintenance of a steady intracellular balance', 'Tissue regeneration'], 2, 'الحفاظ على بيئة داخلية ثابتة.'),
  Z('cell', 'According to Virchow, disease results from:', ['Genetic mutations only', 'Organ failure', 'Abnormalities of cells (cellular pathology)', 'Inflammation only'], 2, 'Virchow أبو الـ cellular pathology: المرض بيبدأ من الخلايا.'),
  Z('cell', 'The fastest intraoperative method to assess surgical margins is:', ['Flow cytometry', 'PCR', 'Cytology brush', 'Frozen section'], 3, 'نتيجة خلال دقائق والمريض بالعملية.'),
  Z('cell', 'Fine needle aspiration (FNA) is primarily a:', ['Cytological method', 'Culture method', 'Serological assay', 'Molecular test'], 0, 'بيسحب خلايا مفردة للفحص.'),

  /* ---------- cell injury, adaptation & death ---------- */
  Z('injury', 'Hypertrophy is defined as:', ['Increase in cell number', 'Increase in cell size', 'Decrease in cell size', 'Cell death'], 1, 'كِبَر الخلايا.'),
  Z('injury', 'Atrophy is defined as:', ['Increase in cell number', 'Increase in organ size', 'Decrease in cell size and function', 'Cell proliferation'], 2, 'صِغَر الخلية ونقص وظيفتها.'),
  Z('injury', 'Metaplasia is:', ['An irreversible change', 'Replacement of one adult cell type by another', 'Cell death', 'Increased cell number'], 1, 'تبديل نوع ناضج بنوع ناضج ثاني، وهو reversible.'),
  Z('injury', 'Which is NOT a type of cellular adaptation?', ['Hypertrophy', 'Hyperplasia', 'Necrosis', 'Metaplasia'], 2, 'النخر موت، مش تكيّف.'),
  Z('injury', 'Cells that commonly undergo hypertrophy include:', ['Epithelial cells', 'Cardiac muscle cells', 'Lymphocytes', 'Fibroblasts'], 1, 'ما بتنقسم، فبتكبر.'),
  Z('injury', 'Pathologic cardiac hypertrophy is commonly caused by:', ['Exercise', 'Pregnancy', 'Hypertension', 'Aging'], 2, 'الضغط بيزيد شغل البطين الأيسر. الرياضة = فسيولوجي.'),
  Z('injury', 'Which tissue can undergo hyperplasia?', ['Cardiac muscle', 'Skeletal muscle', 'Epithelium', 'Neurons'], 2, 'الطلائية بتنقسم.'),
  Z('injury', 'Hyperplasia occurs due to:', ['Increased cell size', 'Increased cell division', 'Decreased workload', 'Loss of innervation'], 1, 'زيادة الانقسام.'),
  Z('injury', 'Endometrial hyperplasia is usually caused by:', ['Progesterone excess', 'Estrogen excess', 'Androgen deficiency', 'Infection'], 1, 'إستروجين بدون بروجسترون.'),
  Z('injury', 'Pathologic hyperplasia may predispose to:', ['Atrophy', 'Metaplasia', 'Neoplasia', 'Necrosis'], 2, 'الانقسام الزائد أرض خصبة للطفرات والسرطان.'),
  Z('injury', 'Disuse atrophy is caused by:', ['Hormonal excess', 'Decreased workload', 'Aging', 'Infection'], 1, 'قلة الاستخدام (جبس، شلل مؤقت).'),
  Z('injury', 'Squamous metaplasia commonly occurs in:', ['Stomach', 'Respiratory epithelium of smokers', 'Kidney tubules', 'Cardiac muscle'], 1, 'القصبات عند المدخنين.'),
  Z('injury', 'Persistent metaplasia may progress to:', ['Atrophy', 'Hyperplasia', 'Dysplasia', 'Hypertrophy'], 2, 'وبعدها ممكن سرطان.'),
  Z('injury', 'The most common cause of cell injury is:', ['Infection', 'Hypoxia', 'Aging', 'Immunologic reaction'], 1, 'نقص الأكسجين، وأشهره ischemia.'),
  Z('injury', 'Hypoxia leads to:', ['Increased ATP production', 'ATP depletion', 'Increased protein synthesis', 'Cell proliferation'], 1, 'بدون أكسجين ما في تنفس هوائي ← ATP بينزل.'),
  Z('injury', 'The earliest manifestation of cell injury is:', ['Fatty change', 'Cell swelling', 'Necrosis', 'Apoptosis'], 1, 'الانتفاخ أول إشي.'),
  Z('injury', 'Reversible cell injury is characterized by:', ['Nuclear dissolution', 'Cell swelling', 'Karyorrhexis', 'Necrosis'], 1, 'تغيّرات النواة علامة إصابة ما بترجع.'),
  Z('injury', 'Hydropic change (cell swelling) results from:', ['Lipid accumulation', 'Protein denaturation', 'Failure of ion pumps', 'Nuclear fragmentation'], 2, 'مضخة Na⁺/K⁺ بتوقف من نقص ATP.'),
  Z('injury', 'Fatty change commonly affects the:', ['Brain', 'Heart and liver', 'Skin', 'Bone'], 1, 'الكبد أولاً، والقلب.'),
  Z('injury', 'Fatty change is caused by:', ['Hypoxia', 'Toxins', 'Metabolic injury', 'All of the above'], 3, 'كلها، وأشهرها الكحول.'),
  Z('injury', 'Necrosis is defined as:', ['Programmed cell death', 'Morphologic changes after cell death in living tissue', 'Cell adaptation', 'Cell regeneration'], 1, 'التغيّرات اللي بتصير بعد موت الخلايا بالجسم الحي.'),
  Z('injury', 'A key feature of necrosis is:', ['No inflammation', 'Cell shrinkage', 'Inflammation', 'Intact membrane'], 2, 'الغشاء بيتمزق والمحتوى بيعمل التهاب.'),
  Z('injury', 'Nuclear pyknosis means:', ['Nuclear dissolution', 'Nuclear fragmentation', 'Nuclear condensation', 'Nuclear swelling'], 2, 'انكماش وتكثّف.'),
  Z('injury', 'Karyorrhexis refers to:', ['Nuclear condensation', 'Nuclear fragmentation', 'Nuclear fading', 'Nuclear enlargement'], 1, 'تفتّت.'),
  Z('injury', 'Karyolysis refers to:', ['Nuclear fragmentation', 'Nuclear condensation', 'Nuclear dissolution', 'Nuclear repair'], 2, 'ذوبان (lysis) واختفاء.'),
  Z('injury', 'Heterolysis refers to digestion of dead cells by:', ['Lysosomes of the same cell', 'Enzymes of leukocytes', 'Mitochondria', 'Ribosomes'], 1, 'hetero = من غيرها (خلايا الالتهاب). auto = إنزيماتها.'),
  Z('injury', 'Coagulative necrosis is most commonly seen in:', ['Brain infarction', 'Lung abscess', 'Myocardial infarction', 'Pancreatitis'], 2, 'احتشاء الأعضاء الصلبة.'),
  Z('injury', 'Liquefactive necrosis is characteristic of:', ['Heart infarct', 'Brain infarct', 'Kidney infarct', 'Splenic infarct'], 1, 'الدماغ.'),
  Z('injury', 'Fat necrosis is commonly associated with:', ['Acute pancreatitis', 'Myocardial infarction', 'Stroke', 'Tuberculosis'], 0, 'lipase البنكرياس.'),
  Z('injury', 'Fibrinoid necrosis occurs mainly in:', ['Muscle tissue', 'Immune-mediated vascular injury', 'Brain', 'Liver'], 1, 'جدار الأوعية بالـ vasculitis.'),
  Z('injury', 'Apoptosis differs from necrosis by being:', ['Accompanied by inflammation', 'Associated with cell swelling', 'Programmed cell death', 'Associated with membrane rupture'], 2, 'مبرمج، بدون التهاب.'),
  Z('injury', 'A feature of apoptosis is:', ['Cell swelling', 'Nuclear lysis', 'Apoptotic bodies', 'Inflammation'], 2, 'أجسام apoptotic مغلّفة بالغشاء.'),
  Z('injury', 'Which does NOT cause apoptosis?', ['DNA damage', 'ER stress', 'Severe ATP depletion', 'Radiation'], 2, 'النقص الشديد بالطاقة بيعمل necrosis.'),
  Z('injury', 'Apoptosis is commonly seen in:', ['Acute inflammation', 'Myocardial infarction', 'Embryogenesis', 'Gangrene'], 2, 'موت مبرمج طبيعي بالتطوّر.'),
  Z('injury', 'Apoptotic cells are removed by:', ['Neutrophils', 'Macrophages', 'Platelets', 'Fibroblasts'], 1, 'بلع سريع بدون التهاب.'),
  Z('injury', 'Fibrosis results from:', ['Excess collagen deposition', 'Cell swelling', 'Apoptosis', 'Necrosis only'], 0, 'الـ fibroblasts بتحط كولاجين.'),

  /* ---------- inflammation ---------- */
  Z('inflam', 'Inflammation is best defined as:', ['A type of tumor', 'A genetic disorder', 'A disease process only', 'A protective host response to injury'], 3, 'رد دفاعي.'),
  Z('inflam', 'The two main types of inflammation are:', ['Acute and chronic', 'Mild and severe', 'Local and systemic', 'Bacterial and viral'], 0, 'حاد ومزمن.'),
  Z('inflam', 'Which of the following is NOT a cause of inflammation?', ['Infection', 'Trauma', 'Foreign bodies', 'Hypertension'], 3, 'الضغط مش سبب.'),
  Z('inflam', 'Gout is an example of:', ['Infectious disease', 'Foreign body reaction', 'Trauma', 'A genetic/metabolic disorder causing inflammation'], 3, 'بلورات اليورات من خلل أيضي.'),
  Z('inflam', 'Which is NOT a cardinal sign of acute inflammation?', ['Pain', 'Hypertension', 'Heat', 'Redness'], 1, 'العلامات: احمرار، حرارة، انتفاخ، ألم، فقد وظيفة.'),
  Z('inflam', 'The cardinal signs of inflammation include all EXCEPT:', ['Heat', 'Pain', 'Pallor', 'Swelling'], 2, 'الشحوب عكس الاحمرار.'),
  Z('inflam', 'The medical term for redness is:', ['Dolor', 'Tumor', 'Calor', 'Rubor'], 3, 'Rubor.'),
  Z('inflam', 'The medical term for pain is:', ['Calor', 'Rubor', 'Tumor', 'Dolor'], 3, 'Dolor.'),
  Z('inflam', 'Acute inflammation has how many major components?', ['2', '3', '4', '5'], 0, 'اثنين: التغيّرات الوعائية والأحداث الخلوية.'),
  Z('inflam', 'Which is the first of the five Rs of inflammation?', ['Recruitment', 'Resolution', 'Removal', 'Recognition'], 3, 'Recognition ← Recruitment ← Removal ← Regulation ← Resolution.'),
  Z('inflam', 'The fifth R of inflammation is:', ['Regulation', 'Resolution', 'Recruitment', 'Recognition'], 1, 'Resolution (repair) آخر وحدة.'),
  Z('inflam', 'Vascular changes in inflammation include:', ['Vasoconstriction only', 'Vasodilation and increased permeability', 'Thrombosis only', 'Ischemia'], 1, 'توسّع + نفاذية.'),
  Z('inflam', 'Vasodilation causes:', ['Redness and heat', 'Necrosis', 'Fibrosis', 'Pain only'], 0, 'دم أكثر ← أحمر وسخن.'),
  Z('inflam', 'Histamine is released mainly from:', ['Neutrophils', 'Mast cells', 'Macrophages', 'Platelets'], 1, 'الـ mast cells.'),
  Z('inflam', 'Histamine is responsible mainly for:', ['Coagulation', 'Vasodilation', 'Hemolysis', 'Bone formation'], 1, 'توسّع ونفاذية.'),
  Z('inflam', 'Prostaglandins mainly cause:', ['Vasodilation, pain and fever', 'Vasoconstriction', 'Clot formation', 'Apoptosis'], 0, 'لهيك الـ NSAIDs بتخفف الألم والحرارة.'),
  Z('inflam', 'Most inflammatory mediators are:', ['Short-lived', 'Long-lived', 'Genetic', 'Permanent'], 0, 'بتتكسّر بسرعة.'),
  Z('inflam', 'Increased permeability of the microvasculature leads to:', ['Reduced blood flow', 'Fibrosis', 'Swelling', 'Decreased edema'], 2, 'سائل بيطلع للنسيج.'),
  Z('inflam', 'Increased vascular permeability results in:', ['Calcification', 'Thrombosis', 'Atrophy', 'Exudation'], 3, 'خروج exudate.'),
  Z('inflam', 'Leakage of fluid from blood vessels produces:', ['Fibrosis', 'Edema', 'Necrosis', 'Atrophy'], 1, 'وذمة.'),
  Z('inflam', 'An exudate is characterized by:', ['High protein concentration', 'Lack of edema', 'Low protein concentration', 'Absence of cells'], 0, 'بروتين عالي وخلايا.'),
  Z('inflam', 'A transudate is:', ['Edema rich in inflammatory cells', 'Non-inflammatory edema', 'Inflammatory edema', 'Purulent exudate'], 1, 'من فرق الضغوط، فقير بالبروتين.'),
  Z('inflam', 'Cytokines promote endothelial expression of:', ['Albumin', 'Hemoglobin', 'Selectins and integrin ligands', 'Insulin'], 2, 'TNF وIL-1 بيجهزوا البطانة لالتصاق الخلايا.'),
  Z('inflam', 'The first step of leukocyte recruitment is:', ['Firm adhesion', 'Phagocytosis', 'Rolling on endothelium', 'Migration through gaps'], 2, 'margination وrolling.'),
  Z('inflam', 'The second step of leukocyte recruitment is:', ['Resolution', 'Phagocytosis', 'Rolling', 'Firm attachment'], 3, 'بعد الـ rolling الالتصاق القوي بالـ integrins.'),
  Z('inflam', 'Acute inflammation is characterized by:', ['Lymphocytes', 'Plasma cells', 'Neutrophils', 'Fibrosis'], 2, 'neutrophils.'),
  Z('inflam', 'The predominant leukocyte in acute inflammation is the:', ['Eosinophil', 'Lymphocyte', 'Neutrophil', 'Monocyte'], 2, 'neutrophil.'),
  Z('inflam', 'Phagocytosis involves:', ['Recognition', 'Engulfment', 'Killing', 'All of the above'], 3, 'التعرّف، البلع، القتل.'),
  Z('inflam', 'Microbes and dead cells are eliminated by:', ['Filtration', 'Osmosis', 'Phagocytosis', 'Calcification'], 2, 'البلع.'),
  Z('inflam', 'The main role of macrophages in inflammation is:', ['Antibody production', 'Phagocytosis', 'Vasodilation', 'Clotting'], 1, 'بلع وتنظيف وتنظيم الالتهاب.'),
  Z('inflam', 'Pus is composed mainly of:', ['RBCs', 'Plasma', 'Dead neutrophils', 'Platelets'], 2, 'neutrophils ميتة وبقايا.'),
  Z('inflam', 'How can edema be beneficial?', ['By bringing fewer white cells to the area', 'By bringing more white cells, antibodies and diluting toxins', 'By bringing hemoglobin to fight infection', 'By stopping blood flow'], 1, 'بيجيب دفاعات وبيخفّف السموم.'),
  Z('inflam', 'Acute inflammation usually ends by:', ['Necrosis', 'Resolution', 'Fibrosis always', 'Metaplasia'], 1, 'الأشيع إنه يرجع طبيعي.'),
  Z('inflam', 'One possible outcome of acute inflammation is:', ['Resolution', 'Healing by fibrosis', 'Chronic inflammation', 'All of the above'], 3, 'الثلاثة ممكنين.'),
  Z('inflam', 'Resolution of inflammation requires:', ['Removal of the stimulus', 'Clearance of debris', 'Regeneration', 'All of the above'], 3, 'كلهم.'),
  Z('inflam', 'Chronic inflammation differs from acute by:', ['Short duration', 'Neutrophil dominance', 'Tissue destruction and repair occurring together', 'Absence of cells'], 2, 'تخريب وإصلاح مع بعض، بخلايا وحيدة النواة.'),
  Z('inflam', 'Chronic inflammation is dominated by:', ['Neutrophils', 'Lymphocytes and macrophages', 'RBCs', 'Platelets'], 1, 'lymphocytes، macrophages، plasma cells.'),
  Z('inflam', 'During chronic inflammation, neutrophils are replaced mainly by:', ['Basophils', 'Platelets', 'Monocytes and macrophages', 'Eosinophils'], 2, 'الـ monocytes بتصير macrophages.'),
  Z('inflam', 'Chronic inflammation may lead to:', ['Resolution only', 'Tissue destruction', 'No cellular changes', 'Edema only'], 1, 'تخريب وتليّف.'),
  Z('inflam', 'Granulomatous inflammation is characterized by:', ['Neutrophils', 'Eosinophils', 'Activated macrophages', 'Mast cells'], 2, 'epithelioid macrophages ± giant cells.'),
  Z('inflam', 'Tuberculosis produces which type of inflammation?', ['Acute', 'Suppurative', 'Granulomatous', 'Allergic'], 2, 'granuloma مع caseation.'),

  /* ---------- hemodynamic disorders ---------- */
  Z('hemo', 'Hemodynamic disorders primarily affect which system?', ['Cardiovascular', 'Respiratory', 'Nervous', 'Digestive'], 0, 'القلب والأوعية والسوائل.'),
  Z('hemo', 'Edema is due to:', ['Increased RBCs', 'Increased interstitial fluid', 'Decreased lymph flow only', 'Fibrosis'], 1, 'سائل زائد بين الخلايا.'),
  Z('hemo', 'A transudate is caused by:', ['Increased vascular permeability', 'Inflammation', 'Increased hydrostatic pressure', 'Infection'], 2, 'ضغط هيدروستاتيكي عالي (مثل فشل القلب).'),
  Z('hemo', 'Edema caused by reduced plasma oncotic pressure is mainly associated with:', ['Congestive heart failure', 'Nephrotic syndrome', 'Deep vein thrombosis', 'Acute inflammation'], 1, 'خسارة الألبومين.'),
  Z('hemo', 'Brain edema caused by hypertensive encephalopathy typically shows:', ['Widened sulci and narrow gyri', 'Narrowed sulci and broad gyri', 'Cavitary lesions only', 'Cerebellar atrophy'], 1, 'الدماغ منتفخ ← أخاديد ضيقة وتلافيف عريضة.'),
  Z('hemo', 'Which complication of brain edema is MOST immediately life-threatening?', ['Pulmonary fibrosis', 'Deep vein thrombosis', 'Iron deficiency anemia', 'Tonsillar herniation compressing the brainstem'], 3, 'بيضغط مراكز التنفس.'),
  Z('hemo', 'In a patient with generalized edema and suspected heart failure, which test is most appropriate in addition to standard blood tests?', ['D-dimer', 'Serum BNP', 'Lower extremity ultrasound', 'Serum albumin'], 1, 'BNP لفشل القلب.'),
  Z('hemo', 'When monitoring drugs used to treat edema in elderly patients, which finding does NOT require adjusting or stopping therapy?', ['Orthostatic hypotension', 'Hyperkalemia', 'Hypokalemia', 'Pedal edema'], 3, 'وذمة الرجلين هي اللي عم نعالجها؛ الباقي أعراض جانبية للمدرّات.'),
  Z('hemo', 'Which is NOT a clinical sign of severe dehydration?', ['Sunken eyes', 'Dry mucous membranes', 'Increased salivation', 'Low urine output'], 2, 'الجفاف بيقلل اللعاب.'),
  Z('hemo', 'Which statement best distinguishes hyperemia from congestion?', ['Both result from identical mechanisms', 'Hyperemia is passive while congestion is active', 'Hyperemia is due to arteriolar dilation, whereas congestion results from impaired venous outflow', 'Hyperemia results from venous obstruction'], 2, 'hyperemia نشط شرياني، congestion سلبي وريدي.'),
  Z('hemo', 'The gross appearance of a chronically congested liver is classically described as:', ['Yellow liver', 'Nutmeg liver', 'Fatty liver', 'Cirrhotic nodules'], 1, 'جوزة الطيب.'),
  Z('hemo', 'What term refers to blood accumulation outside the blood vessels, within a tissue?', ['Hemoptysis', 'Hematoma', 'Edema', 'Effusion'], 1, 'Hemoptysis = سعال دم.'),
  Z('hemo', 'Petechiae are most commonly associated with abnormalities of:', ['Platelets', 'Endothelial nitric oxide production', 'Secondary hemostasis', 'Fibrinolysis only'], 0, 'نقص أو خلل الصفائح.'),
  Z('hemo', 'Bleeding into joints is most characteristic of defects in:', ['Platelet number', 'Capillary fragility', 'Primary hemostasis', 'Secondary hemostasis involving coagulation factors'], 3, 'مثل الهيموفيليا.'),
  Z('hemo', 'Which hemorrhage location can be rapidly fatal despite a relatively small volume of blood?', ['Subcutaneous tissue', 'Skin', 'Skeletal muscle', 'Intracranial space'], 3, 'الجمجمة ما بتتمدد.'),
  Z('hemo', 'The most common inherited bleeding disorder, usually causing mild bleeding, is:', ['von Willebrand disease', 'Vitamin K deficiency', 'Hemophilia A', 'Disseminated intravascular coagulation'], 0, 'vWD أشيع اضطراب نزيف وراثي، وغالباً خفيف.'),
  Z('hemo', 'Which occurs FIRST following vascular injury during normal hemostasis?', ['Activation of plasmin', 'Fibrin polymerization', 'Platelet aggregation', 'Arteriolar vasoconstriction mediated by endothelin'], 3, 'أول إشي التضيّق، بعدها الصفائح، بعدها الفيبرين.'),
  Z('hemo', 'Platelet adhesion to exposed collagen requires:', ['Tissue plasminogen activator', 'von Willebrand factor', 'Antithrombin III', 'Protein C'], 1, 'vWF جسر بين الكولاجين وGPIb.'),
  Z('hemo', 'The receptor responsible for fibrinogen-mediated platelet aggregation is:', ['GPIb', 'GPIa', 'GPVI', 'GPIIb/IIIa'], 3, 'الفيبرينوجين بيربط الصفائح ببعض عبر GPIIb/IIIa (وهو هدف أدوية مثل abciximab).'),
  Z('hemo', 'Which blood component plays a crucial role in clot formation?', ['Platelets', 'Plasma', 'Red blood cells', 'Leukocytes'], 0, 'الصفائح.'),
  Z('hemo', 'Thrombosis is the formation of:', ['A rupture of a blood vessel', 'An inflammation of a vein', 'A plaque in an artery', 'A blood clot within a blood vessel'], 3, 'خثرة داخل الوعاء بالجسم الحي.'),
  Z('hemo', 'What is the role of fibrin in thrombosis?', ['Breaking platelets', 'Dissolving clots', 'Stabilizing the thrombus', 'Transporting oxygen'], 2, 'شبكة بتثبّت سدادة الصفائح.'),
  Z('hemo', 'What is Virchow\'s triad?', ['Stages of hemostasis', 'Risk factors for thrombosis', 'Causes of embolism', 'Three types of veins'], 1, 'العوامل الثلاثة المؤهّبة للخثرة.'),
  Z('hemo', 'Which of the following is a component of Virchow\'s triad?', ['Blood stasis', 'Endothelial injury', 'Hypercoagulability', 'All of the above'], 3, 'الثلاثة.'),
  Z('hemo', 'Which condition is NOT part of Virchow\'s triad?', ['Hypertension', 'Endothelial injury', 'Hypercoagulability', 'Stasis of blood flow'], 0, 'الضغط مش منها (رغم إنه بيأذي البطانة).'),
  Z('hemo', 'What does stasis of blood flow mean?', ['Slowing or stoppage of blood flow', 'Acceleration of blood flow', 'Turbulence of blood flow', 'Change in blood color'], 0, 'بطء أو وقوف.'),
  Z('hemo', 'In hypercoagulable states, the clotting system shows:', ['Complete cessation of clotting', 'No change', 'Increased clotting', 'Decreased clotting'], 2, 'تخثر زيادة.'),
  Z('hemo', 'The primary cause of arterial thrombosis is:', ['Hypercoagulability', 'Endothelial injury', 'Blood loss', 'Infection'], 1, 'أذية البطانة (atherosclerosis).'),
  Z('hemo', 'Atherosclerosis mainly increases the risk of:', ['Neither arterial nor venous thrombosis', 'Arterial thrombosis', 'Venous thrombosis', 'Both equally'], 1, 'اللويحة بالشريان بتأذي البطانة ← خثرة شريانية.'),
  Z('hemo', 'Which is NOT a major risk factor for thrombosis?', ['Smoking', 'Obesity', 'Prolonged immobility', 'Regular exercise'], 3, 'الرياضة بتحرّك الدم.'),
  Z('hemo', 'Which condition predisposes to deep vein thrombosis by promoting venous stasis?', ['Acute appendicitis', 'Iron deficiency anemia', 'Hyperthyroidism', 'Prolonged immobilization'], 3, 'الجمود (عمليات، سفر طويل، فراش).'),
  Z('hemo', 'Which conditions can increase the risk of thrombosis?', ['Cancer', 'Pregnancy', 'Surgery', 'All of the above'], 3, 'الثلاثة.'),
  Z('hemo', 'Pregnancy increases the risk of thrombosis mainly due to:', ['Dehydration', 'Obesity', 'Hypercoagulability', 'Endothelial injury'], 2, 'الهرمونات بترفع عوامل التخثر.'),
  Z('hemo', 'Which medication can increase the risk of thrombosis?', ['Aspirin (low dose)', 'Antibiotics', 'Antihistamines', 'Some birth control pills'], 3, 'الإستروجين بالحبوب.'),
  Z('hemo', 'Lines of Zahn are most commonly found in:', ['Postmortem clots', 'Venous thrombi only', 'Capillary thrombi', 'Cardiac and arterial thrombi'], 3, 'تكوّنت والدم ماشي بسرعة.'),
  Z('hemo', 'Cardiac thrombi commonly develop after myocardial infarction because of:', ['Hyperalbuminemia', 'Excess nitric oxide', 'Endothelial injury and abnormal intracardiac blood flow', 'Increased lymphatic drainage'], 2, 'البطانة متأذية والجزء الميت ما بيتحرك.'),
  Z('hemo', 'The presence of a thrombus in the deep veins is commonly called:', ['Hematoma', 'Ischemia', 'Arterial embolism', 'Deep vein thrombosis (DVT)'], 3, 'DVT.'),
  Z('hemo', 'The most common site of deep vein thrombosis is the:', ['Arms', 'Abdomen', 'Neck', 'Legs'], 3, 'أوردة الرجل العميقة.'),
  Z('hemo', 'Which diagnostic test is commonly used to detect DVT?', ['MRI', 'X-ray', 'CT scan', 'Ultrasound (Doppler)'], 3, 'الـ duplex ultrasound.'),
  Z('hemo', 'A patient has acute pitting edema and pain in his right lower limb for 24 h, with redness, warmth and tenderness. The most likely diagnosis is:', ['Deep venous thrombosis', 'Chronic venous insufficiency', 'Nephrotic syndrome', 'Right heart failure'], 0, 'رجل وحدة حادة = DVT؛ الكلوي وفشل القلب بيعملوا الرجلين.'),
  Z('hemo', 'Which outcome of a thrombus involves ingrowth of endothelial cells and fibroblasts with restoration of flow?', ['Septic transformation', 'Propagation', 'Embolization', 'Organization and recanalization'], 3, 'التنظيم وفتح قنوات جديدة.'),
  Z('hemo', 'Which is NOT a potential complication of thrombosis?', ['Organ damage', 'Heart attack', 'Stroke', 'Increased blood pressure'], 3, 'الخثرة بتعمل احتشاء، مش ضغط.'),
  Z('hemo', 'Which is NOT a typical treatment for thrombosis?', ['Thrombolytic therapy', 'Antiplatelet medications', 'Anticoagulants', 'Antibiotics'], 3, 'المضادات الحيوية للعدوى.'),
  Z('hemo', 'Which anticoagulant is commonly used for thrombosis treatment?', ['Aspirin', 'Ibuprofen', 'Paracetamol', 'Heparin'], 3, 'heparin مضاد تخثر؛ الأسبرين مضاد صفائح.'),
  Z('hemo', 'Which medication is commonly used for long-term prevention of pulmonary embolism?', ['Antibiotics', 'Paracetamol', 'Beta-blockers', 'Warfarin'], 3, 'warfarin (أو DOACs) فموي طويل الأمد.'),
  Z('hemo', 'Which condition is often treated with thrombolytic therapy?', ['Chronic venous insufficiency', 'Acute ischemic stroke', 'Chronic hypertension', 'Aneurysm'], 1, 'tPA خلال الساعات الأولى.'),
  Z('hemo', 'Which laboratory test is prolonged/elevated in DIC?', ['Fibrinogen level', 'Prothrombin time (PT)', 'Platelet count', 'White blood cell count'], 1, 'العوامل بتنستهلك ← PT طويل؛ الصفائح والفيبرينوجين بينزلوا وD-dimer بيرتفع.'),
  Z('hemo', 'Disseminated intravascular coagulation (DIC) is:', ['A hypertension-related disorder', 'A condition of simultaneous clotting and bleeding', 'Excessive bleeding only', 'Increased oxygenation of blood'], 1, 'تخثر منتشر بيستهلك العوامل فبيصير نزيف.'),
  Z('hemo', 'DIC is characterized by:', ['Localized thrombosis only', 'Isolated platelet deficiency', 'Selective arterial thrombosis', 'Widespread fibrin microthrombi with consumption of clotting factors'], 3, 'consumption coagulopathy.'),
  Z('hemo', 'What is the term for a moving blood clot?', ['Coagulum', 'Hematoma', 'Embolus', 'Thrombus'], 2, 'embolus = متحرك.'),
  Z('hemo', 'The most common source of pulmonary thromboembolism is:', ['Left atrial thrombus', 'Portal vein thrombosis', 'Coronary artery thrombosis', 'Deep vein thrombosis of the lower limbs'], 3, 'DVT.'),
  Z('hemo', 'Pulmonary embolism is a complication of:', ['Deep vein thrombosis', 'Vasculitis', 'Arterial thrombosis', 'Hypertension'], 0, 'الخثرة الوريدية بتطلع للرئة.'),
  Z('hemo', 'Which organ is most commonly affected by venous thromboembolism?', ['Liver', 'Lungs', 'Heart', 'Kidneys'], 1, 'الأوردة بتصب بالقلب الأيمن ← الرئة.'),
  Z('hemo', 'What happens to blood oxygen levels in pulmonary embolism?', ['They increase', 'They decrease', 'No change', 'They stabilize'], 1, 'جزء من الرئة بدون تروية ← hypoxemia.'),
  Z('hemo', 'A saddle embolus most commonly causes death by producing:', ['Renal failure', 'Left ventricular rupture', 'Acute right heart failure', 'Cerebral infarction'], 2, 'acute cor pulmonale.'),
  Z('hemo', 'Recurrent small pulmonary emboli are most likely to result in:', ['Systemic hypertension', 'Pulmonary hypertension with right heart failure', 'Acute liver failure', 'Massive cerebral hemorrhage'], 1, 'ضغط رئوي تدريجي.'),
  Z('hemo', 'A paradoxical embolism occurs when a venous embolus:', ['Dissolves spontaneously', 'Originates from the aorta', 'Travels to the lungs', 'Crosses from the right to the left side of the heart through a septal defect'], 3, 'بيوصل للدورة الجهازية.'),
  Z('hemo', 'The MOST common origin of systemic thromboemboli is:', ['Left-sided cardiac chambers following myocardial infarction', 'Right ventricle', 'Inferior vena cava', 'Portal vein'], 0, 'خثرات جدارية بالقلب الأيسر (MI، رجفان).'),
  Z('hemo', 'What type of embolism can occur after a long bone fracture?', ['Fat embolism', 'Amniotic embolism', 'Air embolism', 'Septic embolism'], 0, 'دهون نخاع العظم.'),
  Z('hemo', 'Fat embolism syndrome typically develops:', ['During pregnancy', 'Following viral infections', 'Immediately after myocardial infarction', 'Several days after long bone fractures'], 3, 'بعد 1–3 أيام.'),
  Z('hemo', 'Which feature is LEAST characteristic of fat embolism syndrome?', ['Petechial hemorrhages', 'Breathlessness', 'Seizures', 'Severe hypertension'], 3, 'الثلاثية: رئة، دماغ، petechiae.'),
  Z('hemo', 'Which microscopic finding strongly supports amniotic fluid embolism?', ['Foam cells', 'Fetal squamous cells within pulmonary capillaries', 'Amyloid deposition', 'Giant cells'], 1, 'خلايا جلد الجنين بشعيرات الرئة.'),
  Z('hemo', 'Decompression sickness results from:', ['Pulmonary edema', 'Coronary artery thrombosis', 'Carbon dioxide accumulation', 'Nitrogen bubbles forming during rapid ascent from deep water'], 3, 'النيتروجين بيطلع فقاعات.'),
  Z('hemo', 'Which statement regarding infarction is CORRECT?', ['Brain infarcts undergo coagulative necrosis', 'Red infarcts never occur in the lung', 'Brain infarcts undergo liquefactive necrosis', 'Myocardial infarcts heal by gliosis'], 2, 'الدماغ liquefactive؛ والقلب بيلتئم بندبة ليفية مش gliosis.'),
  Z('hemo', 'White (anemic) infarcts are MOST likely to occur in the:', ['Kidney', 'Small intestine', 'Liver', 'Lung'], 0, 'عضو صلب بشريان نهائي.'),
  Z('hemo', 'Which tissue is MOST vulnerable to ischemia?', ['Skeletal muscle', 'Connective tissue', 'Brain tissue', 'Fibroblasts'], 2, 'الخلايا العصبية دقائق.'),
  Z('hemo', 'Which cell type is MOST resistant to ischemia?', ['Fibroblasts', 'Myocardium', 'Renal tubular epithelium', 'Neurons'], 0, 'الـ fibroblasts بتتحمل ساعات. (بالامتحان السؤال كان "which organ" وعدّلناه لأن الخيارات خلايا.)'),
  Z('hemo', 'Which is NOT a type of shock?', ['Cardiogenic shock', 'Hypovolemic shock', 'Septic shock', 'Hypertensive shock'], 3, 'ما في صدمة من ارتفاع الضغط. (بالامتحان كان الخيار "Neural shock"، بس الـ neurogenic shock نوع حقيقي، فعدّلناه.)'),
  Z('hemo', 'Which is a major symptom of shock?', ['High fever', 'Swelling of joints', 'Persistent cough', 'Rapid pulse and low blood pressure'], 3, 'tachycardia وhypotension.'),
  Z('hemo', 'The primary cause of hypovolemic shock is:', ['Heart failure', 'Fluid or blood loss', 'Vasodilation', 'Infection'], 1, 'نقص حجم الدم.'),
  Z('hemo', 'The most common cause of septic shock is:', ['Parasitic infection', 'Bacterial infection', 'Viral infection', 'Fungal infection'], 1, 'بكتيريا (موجبة وسالبة غرام).'),
  Z('hemo', 'Septic shock is primarily classified as:', ['Obstructive shock', 'Distributive shock', 'Cardiogenic shock', 'Hypovolemic shock'], 1, 'توسّع أوعية عام.'),
  Z('hemo', 'The primary cause of organ failure in shock is:', ['Heart rupture', 'Increased vascular resistance', 'Excess blood flow', 'Hypoperfusion'], 3, 'نقص التروية.'),

  /* ---------- neoplasia ---------- */
  Z('neo', 'What is the definition of a neoplasm?', ['Abnormal tissue growth, uncoordinated with the surrounding tissue', 'Infection of tissue', 'Inflammation of tissue', 'Normal tissue growth'], 0, 'نمو شاذ مستقل بيستمر بعد زوال السبب.'),
  Z('neo', 'Which term is synonymous with "tumor"?', ['Atrophy', 'Neoplasm', 'Ischemia', 'Edema'], 1, 'tumor = neoplasm.'),
  Z('neo', 'The two major classifications of neoplasms are:', ['Primary and secondary', 'Benign and malignant', 'Congenital and acquired', 'Acute and chronic'], 1, 'حميد وخبيث.'),
  Z('neo', 'The primary cause of neoplasms is:', ['Genetic mutations', 'Nutritional deficiency', 'Hormonal imbalance', 'Bacterial infections'], 0, 'السرطان مرض جيني.'),
  Z('neo', 'The neoplastic cells that determine tumor behaviour are called the:', ['Parenchyma', 'Capsule', 'Basement membrane', 'Stroma'], 0, 'الخلايا الورمية.'),
  Z('neo', 'The supporting connective tissue and blood vessels of a tumor form the:', ['Capsule', 'Clone', 'Parenchyma', 'Stroma'], 3, 'الـ stroma.'),
  Z('neo', 'A tumor that invades surrounding tissue and spreads to other parts of the body is termed:', ['Benign', 'Malignant', 'Hyperplastic', 'Metastatic'], 1, 'خبيث.'),
  Z('neo', 'Which is a benign tumor?', ['Melanoma', 'Lymphoma', 'Seminoma', 'Lipoma'], 3, 'الثلاثة الأولى خبيثة رغم "-oma".'),
  Z('neo', 'Which is a characteristic of benign tumors?', ['Lack of differentiation', 'Encapsulation', 'Invasion of local tissues', 'Metastasis'], 1, 'كبسولة.'),
  Z('neo', 'Benign tumors usually grow:', ['By lymphatics only', 'Slowly', 'Only after metastasis', 'Rapidly'], 1, 'ببطء.'),
  Z('neo', 'Which type of neoplasm arises from muscle tissue?', ['Myoma', 'Lymphoma', 'Osteoma', 'Lipoma'], 0, 'myo = عضل.'),
  Z('neo', 'A malignant epithelial tumor is called:', ['Lymphoma', 'Hamartoma', 'Sarcoma', 'Carcinoma'], 3, 'carcinoma.'),
  Z('neo', 'Which type of cancer originates from epithelial tissue?', ['Sarcoma', 'Leukemia', 'Lymphoma', 'Carcinoma'], 3, 'carcinoma.'),
  Z('neo', 'A malignant tumor of mesenchymal origin is generally called:', ['Papilloma', 'Adenoma', 'Carcinoma', 'Sarcoma'], 3, 'sarcoma.'),
  Z('neo', 'What type of malignant tumor arises from connective tissue?', ['Carcinoma', 'Leukemia', 'Sarcoma', 'Lymphoma'], 2, 'sarcoma.'),
  Z('neo', 'The oral cavity is a common site for:', ['Osteosarcoma', 'Retinoblastoma', 'Nephroblastoma', 'Squamous papilloma'], 3, 'ورم حليمي حرشفي حميد.'),
  Z('neo', 'Squamous papilloma in the oral cavity is considered a:', ['Metastatic lesion', 'Primitive fetal tumor', 'Benign epithelial tumor', 'Malignant mesenchymal tumor'], 2, 'حميد طلائي.'),
  Z('neo', 'A tumor containing tissues from more than one germ layer is a:', ['Choristoma', 'Adenoma', 'Teratoma', 'Hamartoma'], 2, 'teratoma.'),
  Z('neo', 'The common benign ovarian teratoma is also known as:', ['Fibroadenoma', 'Dermoid cyst', 'Blastoma', 'Papilloma'], 1, 'dermoid cyst فيه شعر وجلد وأسنان.'),
  Z('neo', 'Nephroblastoma (Wilms tumor) commonly occurs in:', ['Middle-aged adults only', 'Infants and children', 'Pregnant women', 'The elderly only'], 1, 'ورم جنيني بالأطفال.'),
  Z('neo', 'Which feature strongly suggests anaplasia?', ['Low N/C ratio', 'Pleomorphism', 'Uniform nuclei', 'Capsule formation'], 1, 'تفاوت الأشكال والأحجام.'),
  Z('neo', 'Hyperchromasia indicates:', ['Abundant DNA', 'More collagen', 'Fat accumulation', 'Less DNA'], 0, 'النواة غامقة من الـ DNA الكثير.'),
  Z('neo', 'Tumor cells in dysplasia show an increased:', ['N/C ratio', 'Capsule thickness', 'Blood supply', 'Cytoplasmic glycogen only'], 0, 'النواة كبيرة نسبةً للسيتوبلازم.'),
  Z('neo', 'Severe dysplasia confined above the basement membrane is:', ['Carcinoma in situ', 'Sarcoma', 'Metastatic carcinoma', 'Hamartoma'], 0, 'ما اخترق الغشاء القاعدي.'),
  Z('neo', 'A low-grade (well-differentiated) tumor usually shows:', ['Highly aggressive behaviour', 'High metastatic potential', 'Cells that resemble normal cells, with slower growth', 'Complete lack of differentiation'], 2, 'الـ grade الواطي = متمايز. (بالامتحان الصياغة كانت "low-grade differentiation" وكانت محيّرة، فوضّحناها.)'),
  Z('neo', 'A keratin pearl is a feature of:', ['Lipoma', 'Adenocarcinoma', 'Squamous cell carcinoma', 'Lymphoma'], 2, 'الـ SCC جيد التمايز.'),
  Z('neo', 'The single most important feature proving malignancy is:', ['Necrosis', 'Metastasis', 'Capsule', 'Fibrosis'], 1, 'النقائل.'),
  Z('neo', 'Basal cell carcinoma is notable because it rarely:', ['Metastasizes', 'Invades locally', 'Ulcerates', 'Occurs on skin'], 0, 'غازي موضعياً بس نادراً بينتقل.'),
  Z('neo', 'Which of the following is the most common type of skin cancer?', ['Squamous cell carcinoma', 'Basal cell carcinoma', 'Melanoma', 'Kaposi sarcoma'], 1, 'الـ BCC الأشيع؛ الـ melanoma الأخطر.'),
  Z('neo', 'Which is NOT a common route of cancer metastasis?', ['Blood vessels', 'Lymphatic system', 'Respiratory system', 'Direct seeding of body cavities'], 2, 'الطرق: لمفاوي، دموي، تجاويف.'),
  Z('neo', 'The most common route of metastasis of carcinomas is:', ['Transcoelomic spread', 'Lymphatic system', 'Hematogenous spread', 'Direct invasion'], 1, 'لمفاوي.'),
  Z('neo', 'The most characteristic route of spread for carcinoma is:', ['Direct implantation only', 'Neural spread only', 'CSF spread', 'Lymphatic spread'], 3, 'لمفاوي.'),
  Z('neo', 'The most common site of metastasis of breast cancer is:', ['Bone', 'Lungs', 'Brain', 'Liver'], 0, 'العظم أولاً.'),
  Z('neo', 'Which hallmark is NOT associated with cancer?', ['Evasion of apoptosis', 'Limited replicative potential', 'Sustained angiogenesis', 'Tissue invasion and metastasis'], 1, 'السرطان قدرته على الانقسام غير محدودة.'),
  Z('neo', 'Tumor suppressor genes are responsible for:', ['Increasing cell division', 'Repairing damaged DNA or inducing apoptosis', 'Promoting angiogenesis', 'Preventing inflammation'], 1, 'الفرامل.'),
  Z('neo', 'What is the role of oncogenes in cancer?', ['Repairing DNA', 'Stimulating apoptosis', 'Suppressing tumors', 'Promoting uncontrolled cell growth'], 3, 'دعسة البنزين.'),
  Z('neo', 'What process allows tumor cells to avoid destruction by the immune system?', ['Necrosis', 'Angiogenesis', 'Apoptosis', 'Immune editing (evasion)'], 3, 'الخلايا اللي المناعة بتشوفها بتموت، واللي بتختبي بتعيش وبتكثر.'),
  Z('neo', 'CD8+ T cells recognize:', ['Mucin only', 'Tumor antigens', 'Fibrin', 'Collagen'], 1, 'antigens على MHC I.'),
  Z('neo', 'Which immune cell can kill tumor cells without prior sensitization?', ['B cell', 'NK cell', 'Eosinophil', 'Plasma cell'], 1, 'natural killer.'),
  Z('neo', 'Cancer incidence generally increases with:', ['Exercise', 'Vaccination', 'Sleep', 'Age'], 3, 'العمر أهم عامل.'),
  Z('neo', 'Smoking is strongly associated with carcinoma of the:', ['Skin', 'Thyroid', 'Lung', 'Prostate'], 2, 'الرئة (وكمان الفم والحنجرة والمثانة).'),
  Z('neo', 'For oral pathology, tobacco-related oral SCC is most closely associated with:', ['UVB only', 'Smoking', 'H. pylori', 'Low-risk HPV types'], 1, 'التدخين (والكحول).'),
  Z('neo', 'UV radiation most strongly predisposes to:', ['Leukemia', 'Gastric lymphoma', 'Skin cancer', 'Colon cancer'], 2, 'سرطانات الجلد.'),
  Z('neo', 'Which factor is strongly associated with the risk of skin cancer?', ['Frequent exercise', 'High intake of vitamin D', 'Excessive sun exposure', 'High-fiber diet'], 2, 'الشمس (UV).'),
  Z('neo', 'High-risk HPV types 16 and 18 are associated with:', ['Colon adenoma', 'Lipoma', 'Cervical squamous cell carcinoma', 'Osteoma'], 2, 'عنق الرحم.'),
  Z('neo', 'The most common cancer in women worldwide is:', ['Endometrial cancer', 'Ovarian cancer', 'Breast cancer', 'Cervical cancer'], 2, 'الثدي.'),
  Z('neo', 'Which is a risk factor for breast cancer?', ['Regular exercise', 'High-fiber diet', 'Low-fat diet', 'Family history of breast cancer'], 3, 'التاريخ العائلي (BRCA).'),
  Z('neo', 'BRCA1 mutation testing helps identify:', ['Hereditary cancer predisposition', 'Bone necrosis', 'Hyperplasia', 'Acute inflammation'], 0, 'الاستعداد الوراثي لسرطان الثدي والمبيض.'),
  Z('neo', 'Hypercalcemia as a paraneoplastic syndrome is often due to:', ['Insulin secretion', 'PTHrP production', 'PSA elevation', 'TSH excess'], 1, 'PTHrP.'),
  Z('neo', 'Cancer cachexia is characterized by:', ['Polycythemia only', 'Hypertension only', 'Wasting syndrome', 'Weight gain'], 2, 'هزال.'),
  Z('neo', 'CEA is commonly associated with:', ['Retinoblastoma', 'Colorectal carcinoma', 'Papilloma', 'Osteoma'], 1, 'القولون والمستقيم.'),
  Z('neo', 'Which is a diagnostic marker for hepatocellular carcinoma?', ['CEA', 'CA-125', 'AFP', 'PSA'], 2, 'alpha-fetoprotein.'),
  Z('neo', 'Which is a tumor marker for ovarian cancer?', ['CEA', 'AFP', 'CA-125', 'PSA'], 2, 'CA-125.'),
  Z('neo', 'Which biomarker is commonly elevated in prostate cancer?', ['CA-125', 'AFP', 'PSA', 'CEA'], 2, 'prostate-specific antigen.'),
  Z('neo', 'S100 is useful in identifying:', ['Colon adenoma', 'Osteoma', 'Prostate carcinoma', 'Melanocytic lesions'], 3, 'melanoma (وأورام الأعصاب).'),
  Z('neo', 'Cytokeratin positivity supports a diagnosis of:', ['Carcinoma', 'Melanoma only', 'Lymphoma', 'Sarcoma'], 0, 'الـ keratin بالخلايا الطلائية.'),
  Z('neo', 'Tumor grading is based mainly on:', ['Geographic location', 'Microscopic differentiation', 'Patient age', 'Clinical symptoms'], 1, 'تحت المجهر.'),
  Z('neo', 'The prognosis of a neoplasm is often based on its:', ['Number of treatments received', 'Genetic mutations alone', 'Patient age', 'Size and histological type'], 3, 'الحجم والنوع والانتشار.'),
  Z('neo', 'Which is a significant prognostic factor for most cancers?', ['Tumor size and extent of spread', 'Family history of cancer', 'Number of treatments received', 'Patient\'s blood type'], 0, 'الـ stage.'),
  Z('neo', 'PCR is useful for detecting:', ['Gene rearrangements', 'Capsule thickness', 'Gross morphology', 'Keratin pearls only'], 0, 'تحليل جزيئي للـ DNA.'),
  Z('neo', 'Flow cytometry is especially useful in:', ['Diagnosing fractures', 'Classifying leukemia and lymphoma', 'Measuring calcium only', 'Detecting bone cysts'], 1, 'CD markers.'),
  Z('neo', 'Early detection of cervical cancer commonly uses:', ['Pap smear', 'Colonoscopy', 'Bone scan', 'PSA'], 0, 'مسحة عنق الرحم.'),
  Z('neo', 'What is the significance of early cancer detection?', ['It guarantees a cure', 'It has no significant impact on outcomes', 'It improves the chances of successful treatment', 'It eliminates the need for treatment'], 2, 'بيحسّن فرص النجاح، بس ما بيضمن الشفاء.'),
  Z('neo', 'The primary function of radiation therapy in cancer treatment is:', ['To remove tumors surgically', 'To prevent the spread of infection', 'To kill cancer cells with high-energy radiation', 'To increase blood flow'], 2, 'تخريب الـ DNA بالخلايا السرطانية.'),
  Z('neo', 'The primary role of palliative care in cancer treatment is:', ['To improve the quality of life for patients', 'To cure the cancer', 'To conduct cancer research', 'To prevent the spread of cancer'], 0, 'تخفيف الأعراض وتحسين جودة الحياة.')
];
})();
