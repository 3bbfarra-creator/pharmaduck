/* English share links (2026-11-18): pharmaduck.com/year4.sem1.pathophysiology(.slides)
   One English word per level: year → semester → subject → (section, only when one is open).
   Years and semesters are read from their Arabic names; subjects come from the list below;
   sections from the kind of name (slides, exams-2025, summaries…). A subject that is not in the list
   (a new one added to the sheet) still works with a 5-letter code until it is added here. */

const SUBJECTS = {
  'مقدمة في الصيدلة': 'intro-to-pharmacy', 'فيزياء طبية': 'medical-physics', 'كيمياء عامة': 'general-chemistry',
  'أحياء عامة': 'general-biology', 'مختبر كيمياء عامة': 'general-chemistry-lab', 'مختبر أحياء عامة': 'general-biology-lab',
  'لغة إنجليزية': 'english', 'دراسات اسلامية': 'islamic-studies', 'كيمياء تحليلية صيدلانية': 'analytical-chemistry',
  'مختبر كيمياء تحليلية صيدلانية': 'analytical-chemistry-lab', 'علم التشريح ووظائف الأعضاء (1)': 'anatomy-1',
  'مختبر علم التشريح ووظائف الأعضاء (1)': 'anatomy-1-lab', 'اللغة العربية': 'arabic', 'مهارات اتيكيت وبروتوكول': 'etiquette',
  'مهارات الإسعاف والطوارئ': 'first-aid', 'مهارات الحاسوب': 'computer-skills', 'رياضيات تطبيقية': 'applied-math',
  'مصطلحات طبية': 'medical-terminology', 'كيمياء عضوية صيدلانية (1)': 'organic-chemistry-1',
  'مختبر كيمياء عضوية صيدلانية (1)': 'organic-chemistry-1-lab', 'علم الأحياء الدقيقة الصيدلانية': 'microbiology',
  'مختبر علم الأحياء الدقيقة الصيدلانية': 'microbiology-lab', 'علم التشريح ووظائف الأعضاء (2)': 'anatomy-2',
  'مختبر علم التشريح ووظائف الأعضاء (2)': 'anatomy-2-lab', 'دراسات فلسطينية وعربية': 'palestinian-studies',
  'مهارات الاتصال والقيادة': 'communication-skills', 'مختبر علم النبات': 'botany-lab', 'علم النبات': 'botany',
  'صيدلة فيزيائية': 'physical-pharmacy', 'كيمياء عضوية صيدلانية (2)': 'organic-chemistry-2', 'مختبر صيدلة فيزيائية': 'physical-pharmacy-lab',
  'مختبر كيمياء عضوية صيدلانية (2)': 'organic-chemistry-2-lab', 'كيمياء حيوية (1)': 'biochemistry-1', 'علم الجينات الجزيئي': 'molecular-genetics',
  'مختبر علم الجينات الجزيئي': 'molecular-genetics-lab', 'احصاء حيوي': 'biostatistics', 'علم الأدوية (1)': 'pharmacology-1',
  'صيدلانيات (2)': 'pharmaceutics-2', 'كيمياء صيدلانية وطبية (1)': 'medicinal-chemistry-1', 'الهندسة الوراثية': 'genetic-engineering',
  'العقاقير وكيمياء العقاقير (2)': 'pharmacognosy-2', 'مختبر الهندسة الوراثية': 'genetic-engineering-lab',
  'مختبر العقاقير وكيمياء العقاقير (2)': 'pharmacognosy-2-lab', 'مختبر صيدلانيات (2)': 'pharmaceutics-2-lab',
  'مختبر كيمياء صيدلانية وطبية (1)': 'medicinal-chemistry-1-lab', 'مختبر صيدلانيات (1)': 'pharmaceutics-1-lab',
  'مختبر كيمياء حيوية': 'biochemistry-lab', 'علم الوراثة الجزيئي والعلاج الجيني': 'gene-therapy',
  'مختبر العقاقير وكيمياء العقاقير (1)': 'pharmacognosy-1-lab', 'صيدلانيات (1)': 'pharmaceutics-1',
  'التكنولوجيا الحيوية الصيدلانية': 'biotechnology', 'كيمياء حيوية (2)': 'biochemistry-2', 'العقاقير وكيمياء العقاقير (1)': 'pharmacognosy-1',
  'أساليب البحث العلمي والإحصاء التطبيقي': 'research-methods', 'اخلاقيات وتشريعات صيدلانية': 'ethics-and-law',
  'فيسيولوجيا الأمراض': 'pathophysiology', 'تحليل آلي صيدلانى': 'instrumental-analysis', 'علم الأدوية (2)': 'pharmacology-2',
  'علم الأمراض والأنسجة': 'pathology', 'مختبر تحليل آلي صيدلانى': 'instrumental-analysis-lab', 'مختبر صيدلانيات (3)': 'pharmaceutics-3-lab',
  'مختبر كيمياء صيدلانية وطبية (2)': 'medicinal-chemistry-2-lab', 'صيدلانيات (3)': 'pharmaceutics-3',
  'كيمياء صيدلانية وطبية (2)': 'medicinal-chemistry-2', 'تدريب صيدلاني': 'pharmacy-training',
  'علاج دوائي - باطنة 1': 'internal-medicine-1', 'صيدلة حيوية وحركية الدواء': 'pharmacokinetics',
  'كيمياء صيدلانية وطبية (3)': 'medicinal-chemistry-3', 'علم الأدوية (3)': 'pharmacology-3',
  'مختبر صيدلة المستشفيات والمجتمع': 'hospital-pharmacy-lab', 'صيدلة المستشفيات والمجتمع': 'hospital-pharmacy',
  'مختبر علم الأدوية': 'pharmacology-lab', 'أخلاقيات وتشريعات صيدلانية': 'ethics-and-law',
  'تكنولوجيا الجينات في العلوم الصيدلانية والصحية': 'gene-technology', 'حالات مداواة (2)': 'therapeutic-cases-2',
  'علاج دوائي - طب الأطفال': 'pediatrics', 'علاج دوائي - جلدية': 'dermatology', 'العناية الذاتية والأدوية اللاوصفية': 'self-care-otc',
  'علاج دوائي - أورام': 'oncology', 'العلاج بالأدوية الطبيعية': 'herbal-medicine', 'التشخيص الجزيئي والعلاج الجيني': 'molecular-diagnostics',
  'مختبر الصيدلة السريرية': 'clinical-pharmacy-lab', 'قضايا معاصرة في التكنولوجيا الحيوية الحديثة': 'modern-biotechnology',
  'الصيدلة السريرية': 'clinical-pharmacy', 'ضمان وضبط جودة التصنيع الدوائي': 'quality-control',
  'علاج دوائي- الاضطرابات النفسية': 'psychiatry', 'علاج دوائي - باطنة 2': 'internal-medicine-2', 'حالات المداواة 1': 'therapeutic-cases-1',
  'المضادات الحيوية السريرية': 'clinical-antibiotics', 'علم السموم وكيمياء الطب الشرعي': 'toxicology', 'العلاجيات الدوائية': 'therapeutics',
  'تقنية صيدلانية': 'pharmaceutical-technology', 'إدارة صيدلانية': 'pharmacy-management', 'تصميم الدواء': 'drug-design',
  'الأدوية المصنعة بالتكنولوجيا الحيوية': 'biotech-drugs', 'التغذية العلاجية والمحاليل الوريدية': 'clinical-nutrition',
  'مستحضرات تجميل': 'cosmetics', 'صحة وتغذية': 'health-and-nutrition', 'رعاية صيدلانية': 'pharmaceutical-care', 'التثقيف الصحي': 'health-education',
  'تسويق صيدلاني': 'pharmacy-marketing', 'علم النفس الاجتماعي': 'social-psychology', 'تنمية بشرية': 'human-development',
  'مناعة ومدري شو': 'immunology', 'اقتصاديات صيدلانية': 'pharmacoeconomics', 'تدريب سريري قلب': 'cardiology-training',
};

// same name whatever the spelling: no notes in brackets (د.بلال، منهج قديم…) except numbers, one kind of alef/ya/ta
const norm = (s) => String(s || '')
  .replace(/\((?!\s*\d+\s*\))[^)]*\)/g, ' ')
  .replace(/pharm\s*d/gi, ' ')
  .replace(/[\u064B-\u0652\u0640]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^\u0621-\u064A0-9a-z]+/gi, '');
const SUBJ = Object.fromEntries(Object.entries(SUBJECTS).map(([ar, en]) => [norm(ar), en]));

export const shortCode = (name) => { let h = 5381; for (const ch of String(name || '')) h = ((h << 5) + h + ch.codePointAt(0)) >>> 0; return (h % 60466176).toString(36).padStart(5, '0'); };

const YEARS = [/اولى|أولى|year ?1\b/i, /ثانية|year ?2\b/i, /ثالثة|year ?3\b/i, /رابعة|year ?4\b/i, /خامسة|year ?5\b/i];
const yearSlug = (n) => {
  const i = YEARS.findIndex((r) => r.test(n));
  if (i >= 0) return `year${i + 1}`;
  if (/متطلب/.test(n)) return 'requirements';
  if (/تدريب|سريري/.test(n)) return 'clinical-training';
  return shortCode(n);
};
const semSlug = (name, i) => {
  const n = name.includes('فصل') ? name.slice(name.lastIndexOf('فصل')) : name; // "سنة ثالثة فصل ثاني" → "فصل ثاني"
  return /ثالث|صيف/.test(n) ? 'sem3' : /ثاني/.test(n) ? 'sem2' : /اول|أول/.test(n) ? 'sem1' : `sem${i + 1}`;
};
const subjectSlug = (n) => SUBJ[norm(n)] || shortCode(n);
const latin = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/, '');
const catSlug = (n) => {
  if (/[a-z]/i.test(n) && !/[\u0621-\u064A]/.test(n)) { // an English name ("Exams", "Ch 3 : Plant divisions") is kept as it is
    const l = latin(n); if (l) return /^power-?point$/.test(l) ? 'slides' : l;
  }
  const kind = /اسايمنت|اسسايمنت|واجب/.test(n) ? 'assignments' : /بربوزال/.test(n) ? 'proposal' : /بحث/.test(n) ? 'research' : /معشب/.test(n) ? 'herbarium' : /حلول/.test(n) ? 'solutions' : /تسجيل/.test(n) ? 'recordings' : /سلايد/.test(n) ? 'slides' : /ملخص|تلخيص/.test(n) ? 'summaries'
    : /محاضر/.test(n) ? 'lectures' : /تقرير|تقارير/.test(n) ? 'reports' : /كويز/.test(n) ? 'quizzes'
    : /اختبار|امتحان|نهائي|نصفي/.test(n) ? 'exams' : /اسئل|أسئل/.test(n) ? 'questions' : /مختبر|عملي/.test(n) ? 'lab'
    : /كتاب|كتب|مرجع|مراجع/.test(n) ? 'books' : /شرح/.test(n) ? 'explanations' : /مهم/.test(n) ? 'important' : 'files';
  const yr = String(n).match(/20\d\d/);
  return yr ? `${kind}-${yr[0]}` : kind;
};
const FN = [yearSlug, semSlug, subjectSlug, catSlug];

// English slugs for one level's list, never twice the same (a second "exams" becomes "exams-2")
export const levelSlugs = (list, level) => {
  const seen = {};
  return (list || []).map((x, i) => {
    const base = FN[level](String(x?.name ?? ''), i);
    seen[base] = (seen[base] || 0) + 1;
    return seen[base] > 1 ? `${base}-${seen[base]}` : base;
  });
};

// the item of `list` that a link part points to (English slug, or the older 5-letter code)
export const findBySlug = (list, level, part) => {
  if (!part || !list) return null;
  const i = levelSlugs(list, level).indexOf(part);
  if (i >= 0) return list[i];
  return list.find((x) => shortCode(String(x?.name ?? '')) === part) || null;
};

// "year4.sem1.pathophysiology" for the open items (objects from the hierarchy), stopping at the first empty one
export const slugPath = (hierarchy, items) => {
  const parts = []; let list = hierarchy;
  const kids = ['semesters', 'subjects', 'categories'];
  for (let lv = 0; lv < 4; lv++) {
    const it = items[lv]; if (!it || !list) break;
    const i = list.indexOf(it); if (i < 0) break;
    parts.push(levelSlugs(list, lv)[i]);
    list = it[kids[lv]];
  }
  return parts.join('.');
};

// a link looks like this (also used by the /year4.sem1… route)
export const isSlugPath = (s) => /^[a-z0-9-]+(\.[a-z0-9-]+){0,3}$/.test(String(s || ''));
