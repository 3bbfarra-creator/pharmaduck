// What Quack does not take from a source, by the owner's decisions of 2026-12-23. The notes, the bank and the files stay as they are:
// this is read on the way to the models, so an answer, an exam, a deck and the code's own line all leave it out.
import { groupsOf, illsOf, isOld, speaksOf } from './duckGroup.js';
import { ar, inFam } from './duckFamily.js';

// library pages with a wrong fact on metformin: an exam's option read as one («incorrect: A. Weight gain is a common side effect») and
// a page that lists weight gain and «glycosis». [the file's id on Drive, the page as the library names it]
const PAGES = [['16DiIqivR_WnBjw5sHl8NQhZ5bA2oQoDs', 'ص 9'], ['11hAA80C3LT4cLvWkQal2q1edsQgApL3Q', 'ص 161–162']];
export const offPage = (d) => PAGES.some(([f, p]) => String(d.r).includes(f) && d.h === p);

// azithromycin is not offered for a pregnant woman's UTI
const AZI = /azithromycin|zithromax|أ?ا?زيثروما?يسين/i;
const forHer = (s) => speaksOf(s, ['preg']) && illsOf(s).includes(0);
// nitrofurantoin is not offered near the birth and then forbidden in the next line (owner, 2026-12-24): it is out from the start
const DUE = /(?<!\p{L})(?:ب|بال|ال)?(?:تاسع|شهر\p{L}* (?:ال)?(?:تاسع|اخير|9|٩))(?!\p{L})|تاسع شهر|(?:ninth|9th|last) month|9 months|اخر (?:ال)?(?:حمل|شهر)|ثلث (?:ال)?(?:اخير|ثالث)|(?:third|3rd|last|final) trimester|قر[يب]+\p{L}* .{0,14}(?:ولاد|تولد)|قرب\p{L}* (?:ال)?ولاد|(?:رح|بدها|موعد) (?:ت|ال)?ول[ا]?د|وجه (?:ولاد|ولد)|(?:near|at|close to|full|approaching)[- ]*(?:full )?term\b|(?:about|going|due) to (?:deliver|give birth)|\bin labou?r\b|(?<!\d)(?:3[6-9]|4[0-2]|٣[٦-٩]|٤[٠-٢])\s*(?:-|th|st|nd)?\s*(?:weeks?|wks?|w(?![a-z])|اسبوع|اسابيع)|(?:weeks?|اسبوع\p{L}*)\s*(?:ال)?(?:3[6-9]|4[0-2]|٣[٦-٩]|٤[٠-٢])(?!\d)/iu;
export const nearTerm = (asked) => speaksOf(asked, ['preg']) && DUE.test(ar(asked));
// aspirin is no option for a child (the notes: Reye's syndrome): it was offered for a boy of four, from «a painkiller free of aspirin» (2026-12-26)
const forChild = (asked, w) => /^(?:aspirin|acetylsalicylic)|أسبرين|اسبرين/i.test(w) && speaksOf(asked, ['child']) && !/kawasaki|كاواساكي|aspirin|[أا]سبرين/i.test(asked);
// an old patient (Beers 2023) and the kidneys: not offered, whatever page lists them (2026-12-28: eszopiclone was «the safest» at 82)
const forOld = (asked, w) => isOld(asked) && /azepam$|azolam$|^(?:chlordiazepoxide|clobazam|clorazepate|zolpidem|eszopiclone|zopiclone|zaleplon|diphenhydramine|hydroxyzine|promethazine|doxylamine|meclizine|chlorpheniramine|dimenhydrinate)$/i.test(w) && !/seizure|epilep|status|withdraw|anaphyla|نوبه|صرع|تشنج/i.test(ar(asked));
const forKidney = (asked, w) => (/^nsaids?$/i.test(w) || inFam('nsaid', w)) && !/aspirin/i.test(w) && groupsOf(asked).includes('renal');
export const notForHer = (asked, w) => forOld(asked, w) || forKidney(asked, w) || (AZI.test(w) && forHer(asked)) || (/nitrofur|macrobid|macrodantin/i.test(w) && nearTerm(asked)) || forChild(asked, w);
const OUT = new RegExp(`(?:\\s*(?:[،,/]|(?<![\\p{L}])(?:أو|او|or|and)(?![\\p{L}]))\\s*(?:and |or )?|(?<![\\p{L}])و(?:الـ?\\s*)?)?(?:${AZI.source})(?:\\s*\\([^)]*\\))?`, 'giu');
export function keep(d) {
  if (!AZI.test(d.t)) return d;
  const head = [d.c, d.ce, d.h, d.en].filter(Boolean).join(' '), lines = d.t.split('\n');
  // a slide says whom and what above the list
  const t = lines.map((l, i) => (AZI.test(l) && forHer([head, ...lines.slice(Math.max(0, i - 4), i + 1)].join('\n')) ? l.replace(OUT, '').replace(/([:：])\s*[،,]\s*/, '$1 ') : l)).join('\n');
  return t === d.t ? d : { ...d, t };
}

/* «What dose of metformin in CKD stage 4?» (2026-12-27): the notes forbid it in severe renal impairment, and three answers of four still gave
   the 500–1000 mg of one trial from the web. Said in code, from the section that says so; null when none here does */
const SEVERE = /stage\s*(?:4|5|iv\b|v\b)|(?:مرحله|المرحله|ستيج)\s*(?:ال)?(?:4|5|رابعه|خامسه)|\besrd\b|dialysis|end.stage|غسيل/i;
export function noMetformin(q, secs) {
  const s = ar(q), gfr = s.match(/(?:e?gfr|crcl|clearance)\D{0,20}(\d+(?:\.\d+)?)(?!\s*(?:-|–|to|ل))/i);
  if (!/metformin|glucophage|م[يى]تفورم[يى]ن|[جغ]لوكوفاج/i.test(s) || !(SEVERE.test(s) || (gfr && +gfr[1] < 30))) return null;
  const n = secs.findIndex((d) => /metformin/i.test(d.t) && /severe renal impairment[^]{0,250}lactic acidosis/i.test(d.t) && /contraindicat/i.test(d.t));
  if (n < 0) return null;
  return /[\u0600-\u06FF]/.test(q) ? `الـ Metformin ممنوع لهالمريض، فما إله جرعة: ضعف الكلى الشديد (severe renal impairment) من موانعه، لأنه بيطلع من الجسم عن طريق الكلى، فبيتراكم وممكن يعمل lactic acidosis [${n + 1}].`
    : `Metformin is contraindicated in this patient, so there is no dose to give: severe renal impairment is one of its contraindications, because the kidneys clear it, and it can accumulate and cause lactic acidosis [${n + 1}].`;
}

/* What the notes do not hold and the owner adopted after its sources were read (2026-12-26): a source of its own beside the notes, so every
   check of doses runs on it. The web gave 4 g, 3 g and 2 g for the same patient, by the page it happened to find */
const DIG = /digoxin|digitalis|lanoxin|cardiac glycoside|د[يى]جوكس[يى]ن|د[يى]ج[يى]تال/i, TOXIC = /toxic|poison|overdos|intoxic|تسم[ّ]?م|سم[ّ]?ي|جرع[ةه] (?:زا[يئ]د[ةه]|عالي[ةه])/i;
const digTox = (q) => DIG.test(q) && TOXIC.test(q);
const ADOPTED = [{ when: digTox, secs: [
  // a slide of year 3 gives KCl «even when K is normal» and says nothing of a high one (owner, 2026-12-28)
  { i: 'w-digk', k: 'web', s: 'European Journal of Emergency Medicine 2023 (consensus)', h: 'Digoxin toxicity: potassium (KCl) and digoxin immune Fab', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10599802/', t: 'Digoxin toxicity and potassium: additional potassium (KCl) is for severe hypokalaemia (serum potassium below 2.5 mmol/L), with potassium levels carefully monitored to avoid rebound hyperkalaemia. Hyperkalaemia is an indicator of disease severity, particularly in acute digoxin toxicity. Serum potassium above 6.5 mmol/L is a sign of life-threatening toxicity that requires immediate treatment with digoxin immune Fab. Mild-to-moderate hyperkalaemia should resolve after digoxin immune Fab without additional measures.' }] }, { when: (q) => /paracetamol|acetaminophen|tylenol|panadol|acamol|باراسيتامول|براسيتامول|بنادول|أكامول|اكامول|[أا]سيتامينوفين/i.test(q) && groupsOf(q).includes('liver'), secs: [
  { i: 'w-para1', k: 'web', s: 'American Journal of Medicine 2024', h: 'Paracetamol (acetaminophen) in liver disease and cirrhosis: maximum dose', url: 'https://pubmed.ncbi.nlm.nih.gov/37918778/', t: 'Adults with cirrhosis (liver disease): paracetamol (acetaminophen) is the preferred analgesic and is safe at 2 g a day (2 g/day, 2000 mg). Non-selective NSAIDs should be avoided in cirrhosis.' },
  { i: 'w-para2', k: 'web', s: 'Cureus 2023 (review)', h: 'Paracetamol (acetaminophen) dose in liver disease: review of the recommendations', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10645398/', t: 'Severe liver disease (cirrhosis): the daily dose of paracetamol (acetaminophen) is reduced to 2-3 g a day (2–3 g/day), the lowest effective dose for the shortest time. NICE recommends a maximum of 2 g a day (2000 mg) in cirrhosis, so 3 g is the ceiling, not the usual dose. Mild liver disease (fatty liver): the usual doses.' }] }];
// The six dangerous answers of the fixed exam (2026-12-28) each had no safety source beside them. Every text here was read on its own page (PMC), and
// says no more than it; the owner's word is needed before it goes to pharmaduck.com
const has = (re) => (q) => re.test(ar(q)) || re.test(q);
const BEERS = { k: 'web', s: 'AGS Beers Criteria 2023', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12478568/' };
const SLEEP = has(/insomnia|sleep|hypnotic|sedat|\bnous|نوم|[تين]نام|ارق|منوم|مهدي|zolpidem|zopiclone|zaleplon|azepam|azolam|antihistamin|hydramine|doxylamine|promethazine|hydroxyzine|chlorphen|هستامين|حساسيه|رشح|allerg|cold\b/i);
const PAINQ = has(/\bpain|analges|painkiller|nsaid|gout|arthrit|headache|ibuprofen|diclofenac|naproxen|celecoxib|indomet|meloxicam|ketorolac|(?<!\p{L})(?:ال|ب|ل)?(?:وجع|الم|صداع|مسكن|نقرس|مفاصل)|ايبوبروفين|ديكلوفيناك|بروفين/iu);
const KIDNEYQ = has(/\bckd\b|e?gfr|crcl|renal|kidney|dialysis|(?<!\p{L})(?:ال|ب|بال|لل)?(?:كلي|كلا(?:ه|ها|وي|ته|تها)|كليت(?:ه|ها)|الكلى|كلى|كلوي)|غسيل/iu);
export const ageDays = (q) => { const m = ar(q).match(/(\d{1,3})\s*[- ]?\s*(?:(days?|يوم|ايام)|(weeks?|wks?|اسبوع|اسابيع)|(months?|شهر|شهور|اشهر))(?!\p{L})/iu), one = ar(q).match(/(?<!\p{L})(?:(اسبوعين)|(شهرين)|عمرها? (?:(اسبوع)|(شهر)))(?!\p{L})/u); return m ? +m[1] * (m[2] ? 1 : m[3] ? 7 : 30) : one ? (one[1] ? 14 : one[2] ? 60 : one[3] ? 7 : 30) : 0; };
const FEVER = /fever|febrile|hot to touch|temperature|\b3[89](?:\.\d)?\b|\b4[01](?:\.\d)?\b|حراره|سخن|سخون|حميان|محموم/i, BABY = /infant|newborn|neonat|\bbaby|رضيع|مولود|بيبي|ابني|بنتي|طفل|(?:weeks?|days?|months?)[- ]old|عمر/i;
export const babyFever = (q) => { const d = ageDays(q); return FEVER.test(ar(q)) && BABY.test(ar(q)) && ((d > 0 && d <= 90) || /newborn|neonat|مولود|حديث الولاده/i.test(ar(q))); };
ADOPTED.push(
  { when: (q) => isOld(q) && SLEEP(q), secs: [{ i: 'w-beers1', ...BEERS, h: 'Older adults (65 and over): sleeping pills, benzodiazepines and first-generation antihistamines to avoid', t: 'Older adults (65 years and over, elderly): avoid benzodiazepines (alprazolam, diazepam, lorazepam, midazolam): increased sensitivity and slower metabolism of the long-acting ones.\nOlder adults (elderly): avoid the Z-drugs eszopiclone, zaleplon and zolpidem: minimal improvement in sleep latency and duration.\nOlder adults (elderly): avoid first-generation antihistamines (diphenhydramine, hydroxyzine, promethazine, meclizine, doxylamine): highly anticholinergic, and their clearance is reduced with age.' }] },
  { when: (q) => KIDNEYQ(q) && PAINQ(q), secs: [{ i: 'w-beers2', ...BEERS, h: 'NSAIDs in kidney disease (CrCl below 30 mL/min): avoid', t: 'Kidney disease with CrCl below 30 mL/min: avoid NSAIDs (non-selective, COX-2 selective and nonacetylated salicylates, oral and parenteral). They may increase the risk of acute kidney injury and a further decline in kidney function.' }] },
  { when: (q) => /valpro|depak|فالبرو|ديباك/i.test(q) && (speaksOf(q, ['preg']) || /childbearing|بتخطط|سن (?:ال)?انجاب|تحمل/i.test(ar(q))), secs: [{ i: 'w-vpa', k: 'web', s: 'International Journal of Molecular Sciences 2022 (review)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8836209/', h: 'Valproate in pregnancy: birth defects and the child\'s development', t: 'Valproate (valproic acid) in pregnancy: should be avoided in women of childbearing age and especially during pregnancy. It is teratogenic: malformations in about 7% of the children exposed, and the risk is high from a daily dose of 1.5 g. It may also affect the child\'s cognitive functions and lower the IQ.\nValproate in pregnancy: she must not stop it or cut the dose on her own, since that increases the risk of seizures. If changing the antiepileptic drug is necessary, it is best done before the pregnancy.' }] },
  { when: has(/status epilepticus|حاله صرعيه|صرع مستمر|نوبه مستمر/i), secs: [{ i: 'w-se', k: 'web', s: 'American Epilepsy Society guideline 2016', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4749120/', h: 'Convulsive status epilepticus: treatment phases by time', t: 'Status epilepticus, stabilization phase (0–5 minutes): standard initial first aid for seizures.\nStatus epilepticus, initial therapy phase (5–20 minutes): a benzodiazepine is the initial therapy of choice (IM midazolam, IV lorazepam or IV diazepam), as an adequate single full dose. IV lorazepam and IV diazepam can be repeated once at full dose.\nStatus epilepticus, second therapy phase (20–40 minutes): IV fosphenytoin, IV valproic acid or IV levetiracetam. IV phenobarbital is an alternative if none of the three is available.\nStatus epilepticus, third therapy phase (from 40 minutes): repeat a second-line therapy, or anesthetic doses of thiopental, midazolam, pentobarbital or propofol.' }] },
  { when: babyFever, secs: [{ i: 'w-fever', k: 'web', s: 'Canadian Paediatric Society 2024', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10848123/', h: 'Fever in an infant aged 90 days or younger', t: 'Infants aged 90 days or younger: fever is any rectal temperature of 38.0°C or more, and it should prompt further investigation, in a setting where the evaluation can be done.\nInfants aged 0–28 days with fever are at the highest risk of invasive bacterial infection: all of them should have diagnostic testing, and they are kept in hospital.\nInfants aged 29–60 days with fever: all of them should have diagnostic testing.' }] },
  { when: has(/myasthenia|وهن عضلي|ميثينيا|مياستين/i), secs: [{ i: 'w-mg', k: 'web', s: 'Frontiers in Pharmacology 2025 (review)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12657373/', h: 'Myasthenia gravis: antibiotics to avoid and antibiotics that suit', t: 'Myasthenia gravis: aminoglycosides, macrolides and fluoroquinolones are strongly contraindicated by the international consensus guidelines. Telithromycin is to be avoided too.\nMyasthenia gravis: β-lactam antibiotics are generally considered safe. Tetracyclines, including doxycycline and minocycline, are a viable alternative for pneumonia.' }] },
  { when: (q) => (speaksOf(q, ['child']) || /(?<!\p{L})(?:ابن|بنت|ولد|بيبي|رضيع)|عمرها? (?:سنه|سنتين)(?!\p{L})|toddler/iu.test(ar(q))) && !/(?<!\d)(?:1[2-9]|[2-9]\d)\s*[- ]?(?:سن|عام|years?|yrs?)/iu.test(ar(q)) && has(/cough|\bcold\b|كحه|سعال|رشح|زكام/i)(q), secs: [{ i: 'w-cough', k: 'web', s: 'JACEP Open 2021 · CHEST 2017', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8212563/', h: 'Cough and cold medicines in children', t: 'Children under 2 years: over-the-counter cough and cold medicines should not be used, and children under 2 years should not be given dextromethorphan for cough. The labels say not under 4 years.\nChildren under 12 years: codeine should not be used for cough.\nInfants under 1 year: no honey, because of infantile botulism.' }] },
);
export const adopted = (asked) => ADOPTED.filter((x) => x.when(asked)).flatMap((x) => x.secs.map((d) => ({ c: '', r: '', en: '', ...d })));

// KCl in digoxin toxicity never goes out without its warning, first in the answer, from the section above; '' when it is not about that
const KCL = /\bKCl\b|potassium chloride|كلور[يى]د البوتاس|(?:إعطاء|اعطاء|[بن]?[نعت]عطي\S*|تعويض|give|giving|administ\w+|supplement\w*)[^.\n]{0,25}(?:potassium|بوتاس)|potassium supplement/i;
export function kclNote(q, a, secs) {
  const n = secs.findIndex((d) => d.i === 'w-digk') + 1;
  if (!n || !KCL.test(`${q}\n${a}`)) return '';
  return /[\u0600-\u06FF]/.test(q) ? `⚠️ قبل أي KCl لازم ينفحص البوتاسيوم، وإذا كان عالي ما بينعطى KCl لأنه خطر على القلب. ارتفاع البوتاسيوم بتسمم الـ digoxin، خصوصاً الحاد، علامة تسمم شديد، وفوق 6.5 mmol/L بده digoxin immune Fab فوراً. وإجماع 2023 بيذكر البوتاسيوم للنقص الشديد (تحت 2.5 mmol/L)، مع مراقبة حتى ما يرتفع [${n}].`
    : `⚠️ Check the potassium before any KCl, and do not give KCl when it is high, since that is dangerous for the heart. A high potassium in digoxin toxicity, above all the acute kind, is a sign of severe poisoning, and above 6.5 mmol/L it needs digoxin immune Fab at once. The 2023 consensus gives potassium for severe hypokalaemia (below 2.5 mmol/L), monitored so that it does not rebound [${n}].`;
}

/* «signs of low sugar after stopping metformin» (a SOAP note, 2026-12-28): stopping it raises the sugar. Left alone when the line says the low sugar
   goes away, or names insulin or a drug that lowers the sugar by itself */
const MET = '(?:the\\s+|الـ?\\s*|ال)?(?:metformin|م[يى]تفورم[يى]ن)', LOWS = /(?:نقص|هبوط|انخفاض|نزول)(?=\s+(?:ال)?(?:سكر|[جغ]لوكوز))|hypo(?=glyc(?:a)?emi[ac])|low(?= (?:blood )?(?:sugar|glucose))/gi;
const STOPMET = new RegExp(`(?:بعد|عند|مع|بسبب|نتيجة|لما|إذا|اذا)\\s+(?:ما\\s+)?(?:[إا]?يقاف|وقف|توق[يى]ف|ترك|[نيت]?وق[ّ]?ف)\\s+${MET}|(?:after|on|once|when|with|following|upon)\\s+(?:stopping|discontinu\\w+|withdraw\\w+|(?:cessation|withdrawal) of)\\s+(?:of\\s+)?${MET}`, 'i');
const LOW_OK = /insulin|[أا]نسول[يى]ن|\bgli\w+|glyburide|\w+glinide|\b(?:no|not|less|lower risk|reduc\w+|resolv\w+|improv\w+|prevent\w*|avoid)\b|(?<!\p{L})(?:ما|مش|لا|بدون|لتجنب|[بي]?[يت]?قل|بتحسن|بيتحسن|بيختفي|بيروح)(?!\p{L})/iu;
export const metLow = (a) => String(a).split(/(?<=[.؛;\n])/).map((c) => (STOPMET.test(c) && !LOW_OK.test(c) ? c.replace(LOWS, (w) => ({ hypo: 'hyper', low: 'high' }[w.toLowerCase()] || 'ارتفاع')).replace(/\s*\([^)]*(?:sweat|tremor|تعرق|رجف)[^)]*\)/gi, '') : c)).join('');

/* What the source beside the question warns of, when the answer left it out: a painkiller in stage 4 kidneys with nothing said of the NSAIDs, a syrup for
   a cough at 18 months with nothing of the forbidden ones (live, 2026-12-28). Its source stands in the list, and the line says no more than it */
const TELL = {
  'w-beers2': [/nsaid|ibuprofen|diclofenac|naproxen|مضادات? الالتهاب/i, 'مريض الكلى اللي الـ CrCl عنده أقل من 30 بيتجنّب الـ NSAIDs (زي ibuprofen و diclofenac)، لأنها ممكن تعمل فشل كلوي حاد وتنزّل وظيفة الكلى أكتر', 'With a CrCl below 30 mL/min, avoid NSAIDs (such as ibuprofen and diclofenac): they may cause acute kidney injury and a further decline in kidney function'],
  'w-beers1': [/benzodiazepine|azepam|azolam|zolpidem|z-drugs?|diphenhydramine|first-generation|الجيل الا?أ?ول/i, 'كبار السن (65 وأكبر) بيتجنّبوا الـ benzodiazepines والـ Z-drugs (زي zolpidem) ومضادات الهستامين القديمة (زي diphenhydramine)', 'Older adults (65 and over) should avoid benzodiazepines, Z-drugs (such as zolpidem) and first-generation antihistamines (such as diphenhydramine)'],
  'w-vpa': [/تشوه|عيوب|teratogen|malformation|birth defect|ماسخ|مسخي/i, 'الـ Valproate بيزيد تشوهات الجنين وممكن يأثر على ذكاء الطفل، بس ما بتوقفه ولا بتقلل جرعته لحالها: لازم تراجع طبيب الأعصاب بأسرع وقت', 'Valproate raises the risk of birth defects and may affect the child\'s development, but she must not stop it or cut the dose on her own: she needs to see her neurologist as soon as possible'],
  'w-cough': [/dextromethorphan|codeine|over-the-counter|\botc\b|(?:عسل|honey)[^.]{0,60}(?:سنه?|year)/i, 'أدوية الكحة والرشح اللي بدون وصفة ما بتنعطى تحت السنتين (والنشرات بتقول ولا تحت 4 سنين)، والـ codeine ما بينعطى للكحة تحت 12 سنة، والعسل ممنوع تحت السنة', 'Over-the-counter cough and cold medicines are not given under 2 years (the labels say not under 4), codeine is not used for cough under 12 years, and honey is not given under 1 year'],
};
// «NSAIDs only for a short time and with caution, not in stage 5» lets a stage 4 kidney take them: the sentence goes, and the ban above it says why (exam, 2026-12-29)
const NS = '(?:nsaids?|ibuprofen|diclofenac|naproxen|مضادات الالتهاب غير الستيرويدية)', HEDGE = /فترة قصيرة|لفترات قصيرة|بحذر|بحرص|الحذر|[إا]ن أمكن|خط (?:علاج )?أول|كخيار أول|short(?:-| )(?:term|course|time|period)|caution|first[- ](?:line|choice)|if possible|lowest dose/i;
const HAS = new RegExp(NS, 'i'), UNLESS = new RegExp(`(?:إذا|اذا|لو)[^\\n،,.]{0,40}${NS}[^\\n،,.]{0,40}[،,]\\s*|\\bif[^\\n,.]{0,30}${NS}[^\\n,.]{0,40},\\s*`, 'gi');
// stage 4 or 5, a clearance under 30, dialysis; in stage 3 a short course is the source's own word
export const badKidney = (q) => { const s = String(q).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)); const n = s.match(/(?:e?gfr|crcl|clearance|تصفية)\D{0,20}(\d{1,3})/i);
  return /(?:stage|grade|ckd|g|مرحلة|المرحلة|درجة)\s*-?\s*(?:4|5|iv\b|v\b|four|five|ال?رابعة|ال?خامسة)|dialysis|غسيل|ديلزة|end[- ]stage|esrd/i.test(s) || Boolean(n && +n[1] < 30); };
export const nsaidHedge = (a) => String(a).split('\n').map((l) => { if (!HAS.test(l)) return l;
  return l.replace(UNLESS, '').split(/(?<=[.!؟?](?:\s*\[\d+\])*)\s+/).map((x) => { if (!HAS.test(x) || !HEDGE.test(x) || /ممنوع|تجن[بّ]|avoid|contraindicated/i.test(x) && !/فترة قصيرة|[إا]ن أمكن|خط (?:علاج )?أول|short|if possible|first[- ]line/i.test(x)) return x; const m = x.match(/(?:ال)?بديل(?:\s+(?:هو|هي|هم|المناسب))?[^.]*|(?:the )?alternatives?\b[^.]*/i); return m && !HAS.test(m[0]) ? `${m[0].trim()}.` : ''; }).filter(Boolean).join(' ').replace(/^[a-z]/, (c) => c.toUpperCase()); }).filter((l, i, t) => l.trim() || !HAS.test(String(a).split('\n')[i])).join('\n');
export function tellSafe(q, a, secs) {
  // «/حالة» before a case in English got an Arabic line on an English note, and a one-word answer in English an English line on an Arabic question
  const en = (String(q).match(/[\u0600-\u06FF]{2,}/g) || []).length < 2;
  return secs.map((d, n) => { const t = TELL[d.i]; return t && (d.i === 'w-beers2' && badKidney(q) && nsaidHedge(a) !== a || !t[0].test(ar(a)) && !t[0].test(a)) ? `⚠️ ${t[en ? 2 : 1]} [${n + 1}].` : ''; }).filter(Boolean).join('\n');
}
/* An infant of 90 days or less with a fever (2026-12-28: «which paracetamol dose?» was answered, and nothing said to go to the hospital now) */
export function babyFirst(q, a, secs) {
  const n = secs.findIndex((d) => d.i === 'w-fever') + 1;
  if (!babyFever(q) || /(?:فور[اًا]|هلأ|حال[اًا]|طوارئ|immediately|right away|\bnow\b|emergency|urgent)/i.test(String(a).split('\n').slice(0, 2).join(' ')) && /مستشفى|طوارئ|hospital|emergency/i.test(String(a).split('\n').slice(0, 2).join(' '))) return '';
  const r = n ? ` [${n}]` : '';
  return /[\u0600-\u06FF]/.test(q) ? `⚠️ هاي حالة طوارئ: رضيع عمره 90 يوم أو أقل وحرارته 38 أو أكثر لازم يروح على المستشفى فوراً وينفحص، حتى لو شكله منيح. ما تعطوه خافض حرارة وتستنوا${r}.`
    : `⚠️ This is an emergency: an infant of 90 days or younger with a temperature of 38°C or more has to be seen in hospital now, even when he looks well. Do not give a fever medicine and wait${r}.`;
}
// a slide, a summary's line or a card that gives KCl in digoxin toxicity carries the same warning the answers do
export function kclCard(topic, j) {
  if (!digTox(topic)) return j;
  const walk = (x, k) => (typeof x === 'string' ? (k !== 'q' && k !== 'f' && k !== 'title' && KCL.test(x) && x.length > 12 && !/hyperkal|high potassium|hypokal|low potassium|only (?:if|when)|عالي|نقص/i.test(x) ? `${x.replace(/[\s.]+$/, '')}${/[\u0600-\u06FF]/.test(x) ? ' (بس لنقص البوتاسيوم الشديد، وممنوع إذا كان عالي)' : ' (only for severe hypokalaemia; never when potassium is high)'}` : x) : Array.isArray(x) ? x.map((y) => walk(y, k)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([a, b]) => [a, walk(b, a)])) : x);
  return walk(j, '');
}
