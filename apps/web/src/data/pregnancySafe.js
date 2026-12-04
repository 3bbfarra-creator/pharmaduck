/* «أدوية آمنة للحامل» data (2026-11-28). Rule for the over-the-counter part: a drug is listed only when at least two of the
   four obstetrics sources below list it as safe, and no source in the set contradicts it; each item keeps every condition its
   sources attach. Left out on purpose: bismuth subsalicylate (a salicylate, only UCLA lists it), ranitidine (withdrawn in 2020),
   items with one source only (fexofenadine, mometasone, bisacodyl, pyrethrins, ginger).
   Chlorpheniramine was in that list until 2026-12-04, when the owner asked for it (Egyptian brand Anallerge): it now rests
   on the NHS page and the UK Teratology Information Service leaflet, which both say it can be used in pregnancy.
   The prescription part uses NHS pages that state the medicine's use in pregnancy one by one.
   guide = the drug guide's active names (src/data/drugs.json) whose brands fill the «الاسم التجاري» tab; forms = only brands
   that come in these forms (e.g. vaginal miconazole, not the oral gel). No guide entry = no trade names shown. */

export const PREG_SRC = {
  unc: ['UNC OB-GYN: Safe Supplements and OTC Meds in Pregnancy (2023)', 'https://www.med.unc.edu/obgyn/wp-content/uploads/sites/1360/2023/08/Safe-Supplements-and-OTC-Meds-in-Pregnancy-2-2-23-1.pdf'],
  umich: ['Michigan Medicine OB-GYN: Medications Safe for Use During Pregnancy (2023)', 'https://www.med.umich.edu/1libr/Gyn/WHP/MedicationsSafeForPregnancy'],
  cc: ['Cleveland Clinic: Pregnancy-safe medications (2023)', 'https://health.clevelandclinic.org/pregnancy-safe-medications'],
  ucla: ['UCLA Health: Medication use during pregnancy', 'https://www.uclahealth.org/medical-services/birthplace/pregnancy-newborn-health/prenatal-education/your-pregnancy/medication-use-during-pregnancy'],
  nhsAmox: ['NHS: Amoxicillin in pregnancy', 'https://www.nhs.uk/medicines/amoxicillin/pregnancy-breastfeeding-and-fertility-while-taking-amoxicillin'],
  nhsCefa: ['NHS: Cefalexin in pregnancy', 'https://www.nhs.uk/medicines/cefalexin/pregnancy-breastfeeding-and-fertility-while-taking-cefalexin'],
  nhsLevo: ['NHS: Levothyroxine', 'https://www.nhs.uk/medicines/levothyroxine/'],
  nhsGdm: ['NHS: Gestational diabetes treatment', 'https://www.nhs.uk/conditions/gestational-diabetes/treatment/'],
  gstt: ["Guy's and St Thomas' NHS: Antenatal hypertension", 'https://guysandstthomas.nhs.uk/health-information/antenatal-hypertension'],
  nhsClot: ['NHS: Clotrimazole for thrush in pregnancy', 'https://www.nhs.uk/medicines/clotrimazole-for-thrush/pregnancy-breastfeeding-and-fertility-while-using-clotrimazole-for-thrush'],
  nhsVit: ['NHS: Vitamins, supplements and nutrition in pregnancy', 'https://www.nhs.uk/pregnancy/keeping-well/vitamins-supplements-and-nutrition/'],
  nhsChlor: ['NHS: Chlorphenamine in pregnancy', 'https://www.nhs.uk/medicines/chlorphenamine-including-piriton/pregnancy-breastfeeding-and-fertility-while-taking-chlorphenamine'],
  uktisChlor: ['UKTIS (medicinesinpregnancy.org): Chlorphenamine (2025)', 'https://medicinesinpregnancy.org/Medicine--pregnancy/Chlorphenamine/'],
  allergyUk: ['Allergy UK: FAQs about allergy medications (2024) — chlorphenamine near delivery', 'https://www.allergyuk.org/wp-content/uploads/2024/01/Frequently-asked-Questions-about-Allergy-Medications.pdf'],
};

const ALL4 = ['unc', 'umich', 'cc', 'ucla'];

// rx: true = only with a doctor's prescription
export const PREG_GROUPS = [
  { id: 'pain', ar: 'الألم والحرارة', icon: '🌡️', items: [
    { g: 'Paracetamol (acetaminophen)', ar: 'باراسيتامول', guide: ['Paracetamol'], note: 'بالجرعة المكتوبة على العلبة، وبدون ما تزيدي عن الحد اليومي', src: ALL4 },
  ] },
  { id: 'allergy', ar: 'الحساسية والعطس', icon: '🤧', items: [
    { g: 'Loratadine', ar: 'لوراتادين', guide: ['Loratadine'], src: ALL4 },
    { g: 'Cetirizine', ar: 'سيتريزين', guide: ['Cetirizine'], src: ['unc', 'umich', 'cc'] },
    { g: 'Diphenhydramine', ar: 'ديفينهيدرامين', guide: ['Diphenhydramine'], note: 'بيعمل نعس', src: ALL4 },
    { g: 'Chlorpheniramine (chlorphenamine)', ar: 'كلورفينيرامين', guide: ['Chlorpheniramine'], note: 'بيعمل نعس، والأفضل بنصيحة الطبيب أو الصيدلي، وخصوصاً قرب الولادة', src: ['nhsChlor', 'uktisChlor', 'allergyUk'] },
    { g: 'Fluticasone nasal spray', ar: 'فلوتيكازون بخاخ أنف', guide: ['Fluticasone'], forms: /Nasal|^Spray$/, src: ['unc', 'umich', 'cc'] },
  ] },
  { id: 'cold', ar: 'الرشح والكحة والزور', icon: '🤒', items: [
    { g: 'Dextromethorphan', ar: 'ديكستروميثورفان', guide: [], note: 'لحاله، مش بخلطات الرشح', src: ALL4 },
    { g: 'Guaifenesin', ar: 'غوايفينيسين', guide: ['Guaifenesin'], note: 'لحاله، مش بخلطات الرشح', src: ALL4 },
    { g: 'Benzocaine throat lozenges', ar: 'أقراص مص للزور فيها بنزوكايين', guide: [], src: ['unc', 'umich'] },
    { g: 'Sodium chloride nasal spray / drops', ar: 'محلول ملحي للأنف', guide: ['Sodium chloride'], forms: /Nasal|^Spray$|^Drops$/, src: ['cc', 'ucla'] },
  ] },
  { id: 'gi', ar: 'الحموضة والغازات', icon: '🔥', items: [
    { g: 'Calcium carbonate', ar: 'كربونات الكالسيوم', guide: ['Calcium carbonate'], note: 'بدون ما تزيدي عن المكتوب على العلبة', src: ALL4 },
    { g: 'Famotidine', ar: 'فاموتيدين', guide: ['Famotidine'], src: ['unc', 'umich', 'cc'] },
    { g: 'Aluminium hydroxide + Magnesium hydroxide', ar: 'هيدروكسيد الألمنيوم والمغنيسيوم', guide: ['Aluminium hydroxide + Magnesium hydroxide'], src: ['cc', 'ucla'] },
    { g: 'Simethicone', ar: 'سيميثيكون', guide: ['Simethicone'], src: ['umich', 'ucla'] },
  ] },
  { id: 'const', ar: 'الإمساك', icon: '🚽', items: [
    { g: 'Polyethylene glycol (macrogol)', ar: 'بولي إيثيلين غلايكول (ماكروغول)', guide: ['Polyethylene glycol'], note: 'وقت الحاجة', src: ['unc', 'umich', 'cc'] },
    { g: 'Docusate', ar: 'دوكيوسات (ملين للبراز)', guide: ['Docusate'], src: ALL4 },
    { g: 'Psyllium (ispaghula)', ar: 'سيليوم (قشر الإسبغول)', guide: ['Ispaghula (psyllium) husk'], src: ALL4 },
    { g: 'Magnesium hydroxide', ar: 'هيدروكسيد المغنيسيوم', guide: [], note: 'وقت الحاجة', src: ['unc', 'ucla'] },
    { g: 'Methylcellulose', ar: 'ميثيل سيلولوز', guide: [], src: ['cc', 'ucla'] },
  ] },
  { id: 'nausea', ar: 'الغثيان والاستفراغ', icon: '🤢', items: [
    { g: 'Pyridoxine (vitamin B6)', ar: 'بيريدوكسين (فيتامين B6)', guide: [], src: ['unc', 'umich', 'cc'] },
    { g: 'Doxylamine + Pyridoxine', ar: 'دوكسيلامين + بيريدوكسين', guide: ['Doxylamine + Vitamin B6', 'Doxylamine'], note: 'بيعمل نعس', src: ['unc', 'umich'] },
  ] },
  { id: 'hem', ar: 'البواسير والحكة', icon: '🩹', items: [
    { g: 'Hydrocortisone 1% (cream / ointment)', ar: 'هيدروكورتيزون 1% كريم أو مرهم', guide: ['Hydrocortisone'], forms: /Cream|Ointment/, src: ['unc', 'cc', 'ucla'] },
    { g: 'Witch hazel pads', ar: 'فوط بندق الساحرة (Witch hazel)', guide: [], src: ALL4 },
    { g: 'Phenylephrine hemorrhoidal gel', ar: 'فينيليفرين جل للبواسير', guide: [], note: 'الجل الموضعي للبواسير بس', src: ['umich', 'cc', 'ucla'] },
  ] },
  { id: 'yeast', ar: 'الفطريات المهبلية', icon: '🌸', items: [
    { g: 'Miconazole (vaginal)', ar: 'ميكونازول مهبلي', guide: ['Miconazole'], forms: /Vaginal/, src: ALL4 },
    { g: 'Clotrimazole (vaginal)', ar: 'كلوتريمازول مهبلي', guide: ['Clotrimazole'], forms: /Vaginal/, note: 'اسألي الصيدلي أو الطبيب أول', src: ['ucla', 'nhsClot'] },
  ] },
  { id: 'vit', ar: 'فيتامينات الحمل', icon: '💊', items: [
    { g: 'Folic acid', ar: 'حمض الفوليك', guide: ['Folic acid'], note: '400 ميكروغرام يومياً من قبل الحمل لحد الأسبوع 12 (الطبيب بيحدد إذا بدها 5 ملغم)', src: ['nhsVit', 'unc'] },
    { g: 'Iron', ar: 'حديد', guide: ['Iron', 'Iron + Folic acid'], note: 'إذا الطبيب لقى الحديد واطي', src: ['nhsVit', 'unc'] },
  ] },
  // with a prescription only
  { id: 'rx', ar: 'بوصفة طبيب بس', icon: '🩺', rx: true, items: [
    { g: 'Amoxicillin', ar: 'أموكسيسيلين', guide: ['Amoxicillin'], src: ['nhsAmox'] },
    { g: 'Cephalexin (cefalexin)', ar: 'سيفاليكسين', guide: ['Cephalexin'], note: 'بأي مرحلة من الحمل', src: ['nhsCefa'] },
    { g: 'Levothyroxine', ar: 'ليفوثيروكسين', guide: ['Levothyroxine'], note: 'بتحتاجي فحوصات دم لضبط الجرعة', src: ['nhsLevo'] },
    { g: 'Metformin', ar: 'ميتفورمين', guide: ['Metformin'], note: 'أول خيار لسكري الحمل', src: ['nhsGdm'] },
    { g: 'Insulin', ar: 'إنسولين', guide: ['Insulin'], note: 'لسكري الحمل إذا الميتفورمين ما كفى', src: ['nhsGdm'] },
    { g: 'Labetalol', ar: 'لابيتالول', guide: ['Labetalol'], note: 'للضغط بالحمل، مش مع الربو', src: ['gstt'] },
    { g: 'Nifedipine', ar: 'نيفيديبين', guide: ['Nifedipine'], note: 'للضغط بالحمل', src: ['gstt'] },
    { g: 'Methyldopa', ar: 'ميثيل دوبا', guide: ['Methyldopa'], note: 'للضغط بالحمل، ممكن يعمل نعس', src: ['gstt'] },
  ] },
];

// safe only with a condition
export const PREG_CAUTION = [
  { g: 'Pseudoephedrine', ar: 'سودوإيفيدرين', note: 'مش بأول 12 أسبوع، ومش إذا الضغط عالي', src: ['umich', 'cc', 'ucla', 'unc'] },
  { g: 'Loperamide', ar: 'لوبيراميد', note: 'لإسهال أكتر من يوم وبدون حرارة، والمراجع مختلفة على أول 3 شهور: اسألي الطبيب', src: ['unc', 'umich', 'cc'], guide: ['Loperamide'] },
];

// the sources say to avoid these
export const PREG_AVOID = [
  { g: 'Ibuprofen, Naproxen, Aspirin', ar: 'إيبوبروفين، نابروكسين، أسبرين', note: 'إلا إذا الطبيب وصفها', src: ['umich', 'cc', 'ucla'] },
  { g: 'Vitamin A (retinol) supplements, cod liver oil', ar: 'مكملات فيتامين A (ريتينول) وزيت كبد السمك', note: 'الكمية الزايدة بتضر الجنين', src: ['nhsVit'] },
  { g: 'Multi-symptom / "D" / night cold products', ar: 'خلطات الرشح المتعددة، وأنواع D والليلية', note: 'عالجي كل عرض لحاله', src: ['cc'] },
];
