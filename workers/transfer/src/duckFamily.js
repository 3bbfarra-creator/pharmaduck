// The families of drugs, and what a patient is allergic to (owner, 2026-12-22: «الحساسية من أي دوا أو عيلة بتمنع الدوا نفسه وعيلته كبديل»).
// Used by duckGroup.js.
import { drugsOf, one, SAME, subsOf } from './duckNames.js';

export const ar = (s) => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

// «كلاها تعبانة», «قلبه ضعيف»: how people say it (owner, 2026-12-30). Only of a patient in a question, so the sources are read as before
const SICK = '(?:تعبان|ضعيف|ضعاف|مضروب|خربان|عاطل|معطل|واقف|موقف|بطيئ|قصرت|مقصر|(?:مش|مو|ما) (?:ب?تشتغل|ب?يشتغل|شغال|منيح|سليم))\\p{L}*';
const saidOf = (organ, sick = SICK) => new RegExp(`(?<!\\p{L})[وب]?(?:${organ})(?: \\p{L}+)? ${sick}|${sick} (?:\\p{L}+ )?(?:ب|من )?(?:${organ})(?!\\p{L})`, 'iu');
const FOLK = [[new RegExp(`${saidOf('(?:ال)?كلي|كلاه|كلاها|كلاوي|كلاويه|كلاويها|كليته|كليتها|كليتي').source}|(?<!\\p{L})(?:ب?[يت]?غسل|غسيل) (?:ال)?(?:كلي|كلاوي)`, 'iu'), 'مريض كلي'],
  [saidOf('(?:ال)?كبد|كبده|كبدها|كبدي'), 'مريض كبد'], [saidOf('(?:عضله )?(?:ال)?قلب(?:ه|ها|ي)?', '(?:ضعيف|ضعاف|تعبان)\\p{L}*'), 'مريض قصور القلب'], [/(?<!\p{L})حبل(?:ي|ه|انه)(?!\p{L})/iu, 'حامل'],
  [/(?<!\p{L})(?:فوال|مرض (?:ال)?فول|حساسي\S* (?:من )?(?:ال)?فول(?! (?:ال)?(?:سوداني|صويا)))(?!\p{L})/iu, 'مريض تفول']];
export const folkOf = (q) => FOLK.filter(([re]) => re.test(ar(q))).map(([, w]) => ' ' + w).join('');

// «not for him» in standard Arabic, after ar(): GPT-OSS writes it since 2026-12-26, and «Metformin لا يُفضَّل» was read as an offer. «يمنع» alone is
// also how a drug works, so it needs the use after it
export const NO_FUS = 'لا [يتن](?:فضل|نصح|وصي|جوز|ستخدم|ستعمل|عطي|نبغي|ناسب|صلح|مكن (?:استخدام|استعمال|اعطاء))|لا [يت]ع(?:تبر|د) (?:امن|مناسب|خيار)|(?<!لا )[يت]منع (?:تماما |منعا باتا )?(?:استخدام|استعمال|اعطاء|تناول|وصف)|[يت]منع (?:تماما|نهائيا|منعا باتا)|محظور|غير (?:مفضل|مناسب|موصي|مسموح|مذكور كخيار)|(?:ب|يجب |ال)?عدم (?:استخدام|استعمال|اعطاء|تناول)|ليست? (?:من )?(?:ال)?(?:مناسب|امن)|(?:بي|بت|ب|ي|ت)نمنع|ما بنفع|(?<!\\p{L})(?:ما )?ب?[ين]?نفعش';

// key: [how the family itself is written (after ar()), its members by name, what it is called]
export const FAMS = {
  pen: [/penicillins?|\bpcn\b|\bpen[\s-]?v(?:k)?\b|بنس[يل]*ين(?:ات)?/i, /cillin|clavulan|amoxiclav|augmentin|tazobactam|sulbactam/i, 'البنسلين', 'penicillin'],
  ceph: [/cephalosporins?|سيفالوسبورين|سيفالوسبورينات/i, /^cef|^ceph/i, 'الـ cephalosporins', 'cephalosporin'],
  penem: [/carbapenems?|كاربابينيم/i, /penem/i, 'الـ carbapenems', 'carbapenem'],
  sulfa: [/sulfa(?![a-z])|sulfonamides?|sulpha(?![a-z])|sulphonamides?|سلفا|سولفا|سلفوناميد/i, /^sul(?:f|ph)(?:a(?!nilic|mate|te|zecin)|isox|onamide)|trimoxazole/i, 'السلفا', 'sulfa'],
  quin: [/quinolones?|كينولون|كوينولون/i, /floxacin|nalidixic|quinolone/i, 'الـ quinolones', 'quinolone'],
  macro: [/macrolides?|ماكروليد|ماكرولايد/i, /ithromycin|erythromycin|spiramycin|macrolide/i, 'الـ macrolides', 'macrolide'],
  tetra: [/tetracyclines?|تتراسيكلين|تتراسايكلين/i, /cycline/i, 'الـ tetracyclines', 'tetracycline'],
  amino: [/aminoglycosides?|امينوغليكوزيد|امينوجليكوسيد/i, /^(?:gentam|amikac|tobram|neomyc|streptomycin|netilmic|plazomic|aminoglyc)/i, 'الـ aminoglycosides', 'aminoglycoside'],
  nsaid: [/nsaids?|مضادات الالتهاب|non-?steroidal/i, /profen|fenac$|oxicam$|napro[xk]|indomet|coxib$|ketorolac|aspirin|acetylsalicylic|salicylate|mefenamic|etodolac|nabumetone|sulindac|diflunisal|nsaid/i, 'الـ aspirin والـ NSAIDs', 'aspirin/NSAID'],
  acei: [/ace\s*-?(?:inhibitors?|i)(?![a-z])|مثبطات ace/i, /[a-z]pril$|ace inhib/i, 'الـ ACE inhibitors', 'ACE inhibitor'],
  arb: [/(?<![a-z])arbs?(?![a-z])/i, /sartan$|^arbs?$/i, 'الـ ARBs', 'ARB'],
  statin: [/(?<![a-z])statins?(?![a-z])|ستاتين/i, /(?<!ny|cila|somato|pento)statin$|^statins$/i, 'الـ statins', 'statin'],
  opioid: [/opioids?|opiates?|افيون/i, /morphin|codeine|codone|tramadol|fentanyl|meperidine|pethidine|methadone|^opi/i, 'الـ opioids', 'opioid'],
};
const LACTAM = /β-?\s?lactam|beta-?\s?lactam|بيتا لاكتام/i;
export const inFam = (k, w) => FAMS[k][1].test(w) && !/ases?$/i.test(w) && !(k === 'sulfa' && /sulindac|sulfon[iy]lurea/i.test(w));
// the other drugs built on a sulfonamide group: never told as the way out of a sulfa allergy («thiazide or acetazolamide are options», from a slide that
// warns of them; exam, 2026-12-31). Ethacrynic acid is not one of them
export const SULFA_KIN = /thiazid|thalidone$|indapamide|metolazone|furosemide|frusemide|bumetanide|tor[as]+emide|acetazolamide|methazolamide|dorzolamide|brinzolamide|coxib$|zonisamide|probenecid|^gl[iy](?:benclamide|buride|pizide|mepiride|clazide)$|sulfasalazine/i;
// a drug or a family is named here
export const names = (s) => found(s).length > 0 || Object.values(FAMS).some(([re]) => re.test(ar(s)));
export const famsOf = (w) => Object.keys(FAMS).filter((k) => inFam(k, w));
// the text names this drug's family: «الـ β-lactams آمنة للحامل» is about amoxicillin too
export const saysFam = (w, s) => { const k = famsOf(w), x = ar(s); return k.some((f) => FAMS[f][0].test(x)) || (k.some((f) => ['pen', 'ceph', 'penem'].includes(f)) && LACTAM.test(x)); };

/* ---------- the drugs a text names ---------- */
// combinations as one name, brands and the usual Arabic spellings: [how it is written, the name it is read as]
const TMP = '(?:trimethoprim|TMP)', SMX = '(?:sul(?:f|ph)amethoxazole|SMX|SMZ)', JOIN = '\\s*(?:[-/–+]|and|with|و|مع)\\s*(?:الـ?\\s*)?';
const A = '[اأإآ]';
const ALIAS = [
  [`${TMP}${JOIN}${SMX}|${SMX}${JOIN}${TMP}|co-?trimoxazole|Bactrim|Septr(?:in|a)|باكتريم|سب?ترين|كو-?تريموكسازول`, 'trimoxazole'],
  ['TMP', 'trimethoprim'], ['SMX|SMZ', 'sulfamethoxazole'],
  [`amox[iy]cillin${JOIN}(?:potassium )?clavulan(?:ate|ic acid)|co-?amoxiclav|Augmentin|${A}وجمنتين|${A}وغمنتين`, 'amoxiclav'],
  [`(?:piper|ticar)acillin${JOIN}tazobactam|Tazocin`, 'piperacillin'], [`ampicillin${JOIN}sulbactam`, 'ampicillin'],
  [`${A}موكسيسيلين|${A}موكسيسلين|Amoxil|${A}موكسيل`, 'amoxicillin'], [`Curam|كيورام|كورام`, 'amoxiclav'], [`Ospen|${A}و?سبن`, 'phenoxymethylpenicillin'], [`${A}مبيسيلين`, 'ampicillin'],
  ['Keflex|كيفلكس|سيفالكسين', 'cephalexin'], ['Rocephin|سيفترياكسون', 'ceftriaxone'], ['Zinnat|سيفوروكسيم', 'cefuroxime'],
  ['Cipro(?:bay)?|سيبروفلوكساسين|سيبرو', 'ciprofloxacin'], ['ليفوفلوكساسين', 'levofloxacin'], ['موكسيفلوكساسين', 'moxifloxacin'],
  ['Zithromax|[اأ]زيثروم[اي]*سين', 'azithromycin'], [`Klacid|كلاريثروم[اي]*سين`, 'clarithromycin'], [`[اإ]ريثروم[اي]*سين`, 'erythromycin'],
  ['Macrobid|Macrodantin|نيتروفورانتوين', 'nitrofurantoin'], ['Gantrisin', 'sulfisoxazole'], ['Monurol|فوسفوم[اي]*سين', 'fosfomycin'],
  [`${A}سبرين|ASA|acetylsalicylic acid`, 'aspirin'], [`Brufen|Advil|Motrin|Nurofen|${A}يبوبروفين|بروفين`, 'ibuprofen'], ['Voltaren|ديكلوفيناك|فولتارين', 'diclofenac'], ['نابروكسين', 'naproxen'],
  // the local brands of the site's drug guide whose name does not tell the family (a cefdinir brand was offered in a penicillin allergy; owner, 2026-12-30)
  ['Adcef|(?<!\\d\\s?)Dinar|Merbactadin|Omnicef|Maxdinir|Cefimed|Cefathird|Cefdin', 'cefdinir'], ['Rizacef|Ozacef|Doraceph|Flavicef|Cefix|Suprax', 'cefixime'], ['Velosef', 'cefradine'], ['Fortum', 'ceftazidime'], ['Claforani?|Clafoxim|Cefotax', 'cefotaxime'], ['Metoxim|Cefpo', 'cefpodoxime'],
  ['Biodroxil|Duricef|Cefadrox', 'cefadroxil'], ['Bacticlor|Ceklar', 'cefaclor'], ['Zinacef|Zinaxim|Zinex', 'cefuroxime'], ['Keftriaxon|Kempoxone|Tixon|Cefaxone|Cefixon', 'ceftriaxone'], ['Ceporex|Ceprex|Jeflex|Keflexim|Cefalex|Cefovit|Cefacare', 'cephalexin'],
  ['Moxypen|Moxypharm|Moxyvit|Moxepharm|Amoxicare|Amoxim|Amoxitid|E[- ]?Mox', 'amoxicillin'], ['Augram|Clamoxin|Clavimox|Deltaclav|E-?moxclav|Hibiotic|Megamox|Moclav|New-?clav|Ogmin|Amoxiclav', 'amoxiclav'], ['Pen-?Rafa|Bepen', 'phenoxymethylpenicillin'], ['Pencitard|Benzetacil', 'penicillin'], ['Magnacillin|Megacare|Ampipharm', 'ampicillin'], ['Flumox|Cloxabal', 'flucloxacillin'], ['Meronem', 'meropenem'],
  ['Diseptyl|Megaprime?|Resprim|Septazole|Sulfaprim|Sulprim', 'trimoxazole'],
  // Arabic spellings nobody can list one by one: by the ending of the family
  ['تر[اي]*ميث[اوي]*بريم[-–\\s]*(?:و\\s*)?(?:ال)?سلفا\\p{L}+', 'trimoxazole'], ['تر[اي]*ميث[اوي]*بريم', 'trimethoprim'], ['سلفا\\p{L}{5,}', 'sulfamethoxazole'],
  ['سيف(?!الوسبور)\\p{L}{2,}(?:ين|يم|ون|ام)', 'cefuroxime'], ['\\p{L}{2,}سيل+ين', 'amoxicillin'], ['\\p{L}{2,}فلوكساسين', 'ciprofloxacin'], ['(?!\\p{L}*بروستا)\\p{L}{2,}س[اي]+كلين', 'doxycycline'], ['\\p{L}{3,}بروفين', 'ibuprofen'],
  ['دابسون', 'dapsone'], ['valproic acid|Depa(?:kine|kote)', 'valproate'], ['بريماكين', 'primaquine'], ['methylene blue', 'methylene blue'],
];
const ALIAS_RE = new RegExp(`(?<![\\p{L}\\d])(?:ال|وال|بال|لل|و)?(?:${ALIAS.map(([re], i) => `(?<a${i}>${re})`).join('|')})(?![\\p{L}\\d])`, 'giu');
const CLASS_RE = /(?<![\p{L}\d-])(?:fluoroquinolones?|quinolones?|tetracyclines|macrolides?|sul(?:f|ph)onamides?|sulfa (?:drugs?|antibiotics?)|aminoglycosides?|cephalosporins?|carbapenems?|penicillins|statins|NSAIDs?|ACE inhibitors?|ARBs|(?:ال)?(?:سلفا|سيفالوسبورين(?:ات)?|كينولون(?:ات)?|ماكروليد(?:ات)?|بنسلينات))(?![\p{L}\d])/giu;
export const idOf = (w) => { const l = w.toLowerCase(), g = SAME.find((x) => x.includes(l)); return one(g ? g[0] : l); };
const NO_FAM = /^(?:nystatin|april|(?:penicillin|cephalosporin|carbapenem|sulfonamide|sulphonamide|sulfa|quinolone|fluoroquinolone|macrolide|tetracycline|aminoglycoside|statin|opioid|opiate|opium|nsaid)s?)$/i;
export const found = (s) => [
  ...Array.from(s.matchAll(ALIAS_RE)).map((m) => { const w = ALIAS[+Object.keys(m.groups).find((k) => m.groups[k] !== undefined).slice(1)][1]; return { w, id: idOf(w), at: m.index, end: m.index + m[0].length }; }),
  ...Array.from(s.matchAll(CLASS_RE)).map((m) => { const k = Object.keys(FAMS).find((x) => FAMS[x][0].test(ar(m[0]))), w = k ? FAMS[k][3] + 's' : m[0]; return { w, id: 'class ' + (k || one(m[0])), cls: m[0], at: m.index, end: m.index + m[0].length }; }),
  // a member of a family the drug list does not know (celecoxib)
  ...Array.from(s.matchAll(/(?<![A-Za-z\d-])[A-Za-z]{5,}(?![A-Za-z\d])/g)).filter((m) => !NO_FAM.test(m[0]) && famsOf(m[0]).length).map((m) => ({ w: m[0], id: idOf(m[0]), at: m.index, end: m.index + m[0].length })),
  ...drugsOf(s).filter((d) => subsOf(d.w).size && !/^sul(?:f|ph)oxide$/i.test(d.w)).map((d) => ({ ...d, id: idOf(d.w) })),
].sort((a, b) => a.at - b.at).filter((d, i, l) => !l.some((x, k) => k !== i && x.at <= d.at && x.end >= d.end && (x.end - x.at > d.end - d.at || k < i)));
// a combination is each of its parts
export const partsOf = (d) => (/trimoxazole/i.test(d.w) ? ['trimethoprim', 'sulfamethoxazole'] : [d.w]);

/* ---------- allergies ---------- */
export const ALLERGIC = /حساسي|تحسس|متحسس|allerg|hypersensitiv|anaphyla/i;
const NO = /(?:^|\s)(?:(?:مش|مو)(?: عند\S*)?|ما (?:عند|مع|في)\S*|ما\s*ب\S*|بدون|بلا|no|not|without|denies|non)(?:\s+(?:known|اي|any|drug|history of))*\s*$/i;
const AFTER = /(?:حساسي\p{L}*|(?:ت|ب?ت?ت|ب?ي?ت|م)?تحسس\p{L}*|(?:allerg(?:y|ies|ic)|hypersensitiv\p{L}*|anaphyla\p{L}*)(?:\s+reactions?|\s+(?:قديمه|شديده|سابقه|قويه|قبل))?\s+(?:to|from|with|من(?!\s*قبل)|عال?|علي|ل(?=ل)))/giu;
const BEFORE = /((?:[\w/-]+\s+(?:and|or)\s+)?[\w/-]+(?:\s+(?:drugs?|antibiotics?|class))?)[\s-]+(?:allerg|hypersensitiv|anaphyla|induced asthma|sensitive asthma|exacerbated)/giu;
const AR_BEFORE = /(\S+(?:\s+و\s*\S+)?)\s+(?:ب(?:ي|ت)?(?:عمل|سبب)\S*\s+(?:ل\S+\s+)?|عند\S*\s+(?:منه\S*\s+)?|(?:صار|بيصير|بصير)\S*\s+(?:مع\S+\s+)?)(?:حساسي|تحسس|anaphyla)/giu;
const STOP = /[،,.؟?\n؛:()]|\s(?:و|ف)?(?:شو|هل|ممكن|بينفع|بتنفع|بد\S*|مع|معها|معه|عند\S*|حامل|بقدر|بيقدر|بتقدر|(?:ب)?نعطي\S*|ا?عطي\S*|قديش|ايش|what|can|which|who|with|for|but|has|needs?|is|asks?|suitable|safe|treatment)(?=\s|$)/iu;
// how bad it was: an adjective in the allergy's own words («التهاب شديد وحساسية خفيفة» is not one), or what it did to him, right after it
const SEVERE = /(?<!(?:مش|مو|غير|ليست|not|non)[\s-]*)(?:شديد|قوي[هة]?(?!\p{L})|خطير|severe|serious|life.?threat)/iu;
// What a severe reaction looks like, by the body it touches (owner, 2026-12-24: «rash and wheeze» after a penicillin was offered a
// cephalosporin): the airway, the face and throat, hives, the pressure, fainting, the skin that peels, DRESS. After ar(), so «شرى» is «شري»
const W = (x) => `(?<!\\p{L})(?:و|ف|ب|ل)?(?:ال)?(?:${x})(?!\\p{L})`;
const SIGNS = new RegExp([
  `anaphyla\\w*|epinephrine|adrenalin\\w*|epi-?pen|intubat\\w*|${W('صدمه|تاق|تاقي\\p{L}*|ادرينالين')}`,
  'wheez\\w*|stridor|broncho-?spasm\\w*|bronchoconstrict\\w*|(?:short(?:ness)?|out) of breath|breathless\\w*|dyspn\\w*|\\bSOB\\b|(?:trouble|difficult\\w*|hard|problems?|struggl\\w+)(?: \\w+){0,2} breath\\w*|breath\\w*(?: \\w+)? (?:difficult\\w*|problems?|trouble)|(?:can(?:no|\')?t|couldn\'?t|could not|unable to)(?: \\w+)? breath\\w*|chok(?:ed|ing)|suffocat\\w*|chest tight\\w*|tight\\w*(?: \\w+){0,3} (?:chest|throat)|(?:throat|airway)s?(?: \\w+){0,2} (?:clos|tight|swell|swoll|constrict)\\w*',
  `${W('صفير|تصفير|صفر صدر\\p{L}*|[بيت]{0,2}صف+ر|[بيت]{0,2}زي+ق|تزييق|زييق')}|(?:ضيق|صعوبه|ضاق|انقطع|انقطاع|انكتم|كتمه|قطع|راح)\\S*(?: (?:عليه|عليها|معه|معها|ب?ال))? ?\\S*(?:نفس|تنفس|صدر)\\p{L}*|نفس\\p{L}* (?:ضاق|انقطع|انكتم|قطع|راح|ضيق)|(?:مش|ما)\\s+(?:ع?[مب]?\\s*)?(?:قادر\\p{L}*|[بيتا]*قدر\\p{L}*|عرف\\p{L}*|[بيت]*عرف)\\s+(?:\\S+\\s+)?\\S*(?:تنفس|نفس)\\p{L}*|اختن\\p{L}*|انخن\\p{L}*|خنق\\p{L}*|تشنج (?:ب?ال)?قصبات|(?:حلق|زور|بلعوم)\\p{L}* (?:سكر|انسد|ضاق|تسكر|قفل)\\p{L}*`,
  'angio-?\\s?o?edema\\w*|وذمه وعائيه',
  `\\bhives?\\b|urticari\\w*|\\bwelts?\\b|${W('شري|شرا|ارتيكاريا|اورتيكاريا|يورتيكاريا')}`,
  `hypotensi\\w*|(?:low|drop\\w*|fall\\w*|fell|crash\\w*)(?: \\w+){0,3} (?:blood pressure|bp\\b)|(?:blood pressure|\\bbp)(?: \\w+){0,2} (?:drop|fell|fall|crash|low)\\w*|(?:هبوط|هبط|هبطت|انخفاض|انخفض|نزول|نزل|وقع)(?: \\S+)? ?(?:ب?ال)?ضغط\\p{L}*|ضغط\\p{L}* (?:نزل|هبط|وقع|انخفض|واطي)`,
  `faint(?:ed|ing|s)\\b|(?:felt|feels?|feeling|went) faint|syncop\\w*|collaps\\w*|pass(?:ed|es|ing)? out|black(?:ed)? out|(?:los[et]|loss of|losing)(?: \\w+)? consciousness|unconscious|${W('اغماء|اغمي|اغما|غمي|انغمي|سخسخ\\p{L}*|غشي')}|مغمي|(?:فقد|غاب)\\p{L}*(?: عن)? (?:ال)?وعي\\p{L}*|(?:فقدان|غياب) (?:ال)?وعي`,
  `stevens|ستيف(?:ن|ين)|\\bsjs\\b|epidermal necrolysis|\\bTEN\\b|(?:skin|جلد\\p{L}*)(?: \\w+){0,2} (?:peel|blister|slough|detach)\\w*|(?:peel|blister|slough)\\w*(?: \\w+){0,2} (?:skin|rash|mouth)|(?:mouth|oral|mucos\\w*)(?: \\w+){0,2} (?:ulcer|sore|lesion|erosion)s?|(?:جلد\\p{L}*) (?:\\S+ )?(?:تقشر|قشر|تسلخ|انسلخ|سلخ|[بيت]+[ت]?قشر|[بيت]+سلخ)\\p{L}*|(?:تقشر|تسلخ|انسلاخ|تقشير) (?:ب?ال)?جلد\\p{L}*|فقاعات|فقاقيع|تنخر`,
  '\\bDRESS\\b|متلازمه دريس|eosinophilia|drug[- ]induced hypersensitivity syndrome',
].join('|'), 'iu');
// swelling counts anywhere but where it is another illness's («cellulitis with a swollen leg»)
const SWELL = /(?:swell\w*|swoll\w*|puff(?:y|ed)\w*|(?<!\p{L})(?:و|ب|ال)*(?:تورم\p{L}*|ورم\p{L}*|و[ر]+م\p{L}*|انتفا?خ\p{L}*|نفخ\p{L}*|منفخ\p{L}*|منفوخ\p{L}*|متورم\p{L}*))/iu;
const LIMB = /\b(?:legs?|ankles?|foot|feet|gums?|joints?|knees?|calf|arms?|lymph\w*|glands?|tonsils?)\b|ساق|رجل(?!\p{L})|رجله|رجلها|كاحل|قدم|لثه|مفصل|مفاصل|ركبه|لوز|غدد|بطن/iu;
// «TEN» and «SOB», «DRESS» are signs in capitals only: the number ten and a dress are not
const CAPS = /\b(?:ten|dress|sob)\b/g;
// a sign he did not have
const NEG = new RegExp(`(?:\\b(?:no|without|denies|denied|never had|not have|did(?:n't| not) (?:have|get|develop))|(?<!\\p{L})(?:بدون|بلا|من غير|ما\\s+(?:صار|كان|في|عند|مع|اجا|طلع|سبب)\\p{L}*|ولا))\\s+(?:(?!but|and|بس|و)\\S+\\s+){0,2}?(?:${SIGNS.source}|${SWELL.source})(?:(?:\\s*,|\\s+(?:or|nor|او|ولا))+\\s+(?:\\S+\\s+)?(?:${SIGNS.source}|${SWELL.source}))*`, 'giu');
const yes = (s) => s.replace(CAPS, ' ').replace(NEG, ' ');
const bad = (s) => { const x = yes(s), m = x.match(SWELL); return SIGNS.test(x) || (!!m && !LIMB.test(x.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30))); };
// said to be a mild one: only then is a drug of the family next to it an option (owner, 2026-12-24)
const MILD = /(?<!(?:مش|مو|غير|ليست|not|non)[\s-]*)(?:خفيف|بسيط|\bmild\b|\bminor\b)|(?:مش|مو|غير|ليست|not|non)[\s-]*(?:شديد|خطير|severe|serious)|maculopapular|morbilliform|\brash\b|طفح|حكه|\bitch|intoleran|غثيان|اسهال|nausea|diarrh?ea|stomach upset/iu;
const PART = /[،,؛;.؟?!\n]|\s(?:و(?:مع|عند)\S*|مع\S*|and|with|but|has)\s/giu;
// → 'severe', 'mild' or '' (not said, which is no reason to call it mild)
function gradeAt(s, at, end) {
  let from = 0; for (const m of s.slice(0, at).matchAll(PART)) from = m.index + m[0].length;
  const own = s.slice(from, end), rest = s.slice(end, end + 90), k = rest.search(new RegExp(PART.source, 'iu'));
  if (SEVERE.test(own + (k < 0 ? rest : rest.slice(0, k))) || bad(own + rest)) return 'severe';
  return MILD.test(own + rest.split(/[.؟?!\n]/)[0]) && !bad(s) ? 'mild' : '';   // «…allergy. Mild cystitis»
}
// a reaction told without the word: «rash and wheeze with penicillin», «اخد أموكسيسيلين وصار وجهه منفخ». A sign and the drug that did it,
// in one sentence, with what ties the two between them
const RASH = /\brash\w*|\bitch\w*|\breact(?:ed|ion|s)\b|طفح|حكه|حبوب حمر|تفاعل|هرش|(?<!\p{L})[يبت]{0,2}نفخ/iu;
const TIE = /\b(?:after|from|to|with|when(?:ever)?|every time|each time|once|on|following|caused|causes?|gave|gives?|makes?|made|develop\w*|then|got|gets?|had|within|minutes?|hours?)\b|(?<!\p{L})(?:بعد|لما|من|كل ما|اخر مره|مره|صار|صارت|بيصير|بصير|عمل|بيعمل|بعمل|سبب|بيسبب|طلع|طلعت|بيطلع|اجا|اجاه|اجاها|خلا|علي|عال|مع|و?(?:اخد|اخذ|اكل|بلع|شرب)\p{L}*|بياخد|باخد|بتاخد|ورم\p{L}*|نفخ\p{L}*|انتفخ\p{L}*|و\p{L}+)(?!\p{L})/iu;
const TREATS = /(?:\bfor\b|treat|indicat|عشان|لعلاج|يعالج)/iu;
function reactions(s, read) {
  let g = '';
  s.split(/[.؟?!\n]/).forEach((u) => {
    if (ALLERGIC.test(u)) return;
    const x = yes(u), hit = bad(u), m = x.match(SIGNS) || x.match(SWELL) || x.match(RASH);
    if (!m || (!hit && !RASH.test(x))) return;
    const ds = [...found(x).filter((d) => d.cls || famsOf(d.w).length), ...Object.keys(FAMS).map((k) => { const y = x.match(FAMS[k][0]); return y ? { fam: k, w: y[0], at: y.index, end: y.index + y[0].length } : null; }).filter(Boolean)];
    for (const d of ds) {
      const [a, b] = d.at > m.index ? [m.index + m[0].length, d.at] : [d.end, m.index], gap = x.slice(a, Math.max(a, b)), first = d.at < m.index;
      const tie = first ? x.slice(Math.max(0, d.at - 16), d.at) + ' ' + gap : gap;
      // «…with penicillin», «penicillin gave her…»: near, and nothing says it was given for the sign
      if (gap.length > 90 || TREATS.test(gap) || !(TIE.test(tie + ' ') || (first && !gap.trim())) || (ASK.test(gap) && !/took|taking|اخد|اخذ/i.test(gap))) continue;
      read(d.w); if (hit) g = 'severe'; else if (MILD.test(x)) g = g || 'mild';   // «a reaction» alone does not say which
      return;
    }
  });
  return g;
}
// is the question which drug to give?
const ASK = /علاج|[نيب]عالج|بديل|(?:شو|اي|انو|ايش|وش)\s+(?:ال)?(?:دوا|دواء|مضاد|خيار)|(?<![\p{L}])[بن]?(?:ت|ن)?(?:عطي|وصف|ناخد|تاخد|صرف)|بينفع|مناسب|treat|\b(?:antibiotic|drug|medicine)s? (?:for|of choice)|(?:which|what)\s+(?:\w+\s+)?(?:drug|antibiotic|medic|option|agent|alternative|is safe)|\b(?:give|prescribe|suits?|recommend)/iu;
// «what can he take instead?»
const ALTS = /instead|\b(?:best|safest|safer|first[- ]line)\b|(?:drug|antibiotic|treatment) for|alternative|\b(?:can|could|should|may|safe|use|take|options?|choose|pick)\b|بدال|بدل|انسب|احسن|افضل|\bpick\b|\bwhat for\b|ممكن|[بيتن]*(?:ا?خد|ا?خذ|نعطي|عطي)|ينفع|امن|شو (?:ال)?(?:حل|بنعمل|نعمل|اعمل)|اختيار|خيار/iu;
export const asksDrug = (q) => ASK.test(ar(q));
/* No list holds every way a story is told («ضربوه إبرة بنسلين دار فيه الدنيا ووقع», owner's rule: no stored phrases), so a small model reads it
   too (readAllergy in duck.js), and the worse of the two readings counts. Kept by the question's words */
const told = new Map();
// a brand is in no list either: a thing that came after something he took is worth the reading
// «بقدر آخد paracetamol؟» is «may I take», not «he took» (2026-12-30: a pregnant woman was told she is allergic to it)
const STORY = /allerg|(?<!\p{L})(?:ال)?(?:حساس|تحسس|يتحسس|بيتحسس|بتتحسس)|\b(?:after|when|once|got|gave|sent)\b|(?<!\p{L})[وف]?(?:بعد|لما|من ورا|صار|صارت|بسبب|(?<!(?:قدر|ممكن|بصير|يصير|بزبط|نفع|فيني|في|لازم|بد\S{1,3}|شو|ايش|اني|هل|عادي|مسموح|اذا|لو|بلاش|امن|احسن|ما)\s+)اخد|اخدت|اخذ|شرب|شربت|بلع|ا?عطيت\S*|ا?عطينا\S*)(?!\p{L})/iu;
export const mayBeAllergic = (q) => { const s = ar(q); return Object.values(FAMS).some((f) => f[0].test(s)) || found(s).some((d) => famsOf(d.w).length) || STORY.test(s); };
export const ALLERGY_SYS = `You read a pharmacy question, in English or in Arabic of any dialect, and say whether the patient in it had a bad reaction to a drug before (or is recorded as allergic to one, or was told to keep away from one or cannot take it, even when nobody knows why). A drug that treats the illness now, or that is only asked about, is not one. So "to" is empty when: the reaction came from a sting, a bite, a food or latex (never name the medicine that treats it); the question does not name the drug; he took too much of a drug, was poisoned by it or bleeds on it (an overdose is no allergy); the drug is an antidote or an emergency medicine whose dose is asked for. Reply with JSON only: {"to":"<the generic name in English of that drug, or its family (for a brand, what is in it), or empty when there is none>","word":"<the word of the question that names that drug or family, copied exactly, or empty when no word of it does>","quote":"<the words of the question that tell what happened to him, copied exactly, or empty when they do not say>","how":"severe | mild | unknown"}
severe: anything of the breathing, the throat, swelling of the face, lips, tongue or eyes, hives or welts, low blood pressure, dizziness, collapse, fainting or shock, epinephrine given, a blistering or peeling skin, fever with organs involved, in whatever words, slang included. mild: he says what happened and it was only a small rash, itching or an upset stomach. unknown: allergic, or told to avoid it, but not what happened.`;
/* The model's reading is believed only when the question itself ties that drug to what happened (owner, 2026-12-30: a boy in anaphylaxis was «allergic to
   epinephrine», the drug that saves him, and one bleeding on heparin «allergic» to it). Each place that names the drug is read by the words around it:
   taken before («اخد», «بعد», «after»), said to have caused it, or forbidden to him. A drug asked for («كم جرعة», «بنعطيه», «X ولا Y أول») is none of these */
const TAKEN = /(?<!\p{L})(?:[وف]?(?:بعد|لما|كل ما|من|بسبب|علي|عال|مع|(?<!(?:قدر|ممكن|بصير|يصير|بزبط|نفع|فيني|في|لازم|بد\S{1,3}|شو|ايش|اني|انا|هل|عادي|مسموح|لو|بلاش|امن|احسن|ما|قديش|كم)\s+)ا?[خ]د|اخدت|اخدنا|اخذ|اخذت|شرب\S*|بلع\S*|ا?عطيت\S*|ا?عطينا\S*|ا?عطو\S*|ا?نعطي(?:ت|لها|له|لو)?|ضربو\S*|ا?نضرب\S*|حقنو\S*|ا?نحقن\S*|كتبول\S*|وصفول\S*|ا?بره|جرب\S*))(?!\p{L})|\b(?:after|when|once|every time|each time|whenever|got|gets|gave|given|received|injected|took|taken|had|has|from|to|with|on|by|of)\b/giu;
const WANTED = /(?<!\p{L})(?:(?:ال)?جرع\S*|كم|قديش|[بنتي]{1,2}ا?عطي\S*|اعطي(?:ه|ها|هم|له|لها)?|علاج\S*|[بن]*عالج\S*|بد[ينهك]\S*|[بن]*ستخدم\S*|[بن]*ستعمل\S*|[بن]*(?:بد|بلش)ا|بي?نفع|بت?[يا]?قدر|ممكن|بصير|امن|احسن|افضل|انسب|شو|ايش|اول|ولا|لازم(?:ه|ها)?|مكتوب\S*|انوصف\S*|بديل|الترياق|عادي)(?!\p{L})|\b(?:dos(?:e|es|age|ing)|how much|give|giving|start|treat\w*|use|using|can|may|should|could|safe|what|which|first|or|prescribed|need\w*|antidote|instead|alternative)\b/giu;
const DID = /^[^،,.؟?\n]{0,14}?(?:(?<!\p{L})(?:ب(?:ي|ت)?|ي|ت)?(?:عمل|سبب|خلا)\p{L}*|\b(?:made|gave|gives|makes|caused?s?|sent|put)\b|[\s-](?:induced|reaction)|(?:حساسي|تحسس|allerg))|^\s*[-–:]\s|^[^؟?\n]{0,40}?(?<!\p{L})و?(?:صار|طلع|نفخ|ورم|وقع|دار|تخربط|انخنق|راح)\p{L}*/iu;
const FORBID = /ممنوع|منع|[يت]قرب|(?:مش|ما) لازم|حذر\p{L}*|بلاش|\b(?:avoid|cannot|can't|never|forbid\w*|not allowed|told (?:not|never)|stay away|keep away)\b/iu;
// too much of a drug, or bleeding on it, is no allergy to it; and a sting, a nut or a snake is a cause of its own
const TOXIC = /overdos|too much|too many|toxic|poison|antidote|intoxicat|جرع\S* (?:زايد|زياد|عالي|كبير)\S*|كميه كبير\S*|تسمم|ترياق|\d+\s*(?:حبه|حبات|pills|tablets)|بالغلط/iu, BLEED = /bleed\w*|h(?:a)?emorrhag\w*|نزيف|بينزف|نزف/iu;
const CAUSE = /(?:لسع|لدغ|قرص)\S*|نحل[هة]|دبور|افع[يا]|عقرب|فستق|مكسرات|(?<!\p{L})بيض(?!\p{L})|سمك|جمبري|حليب|لاتكس|\b(?:latex|bee|wasp|stings?|stung|snakes?|scorpion|peanuts?|nuts?|eggs?|shellfish|shrimp|fish|seafood|milk|food)\b/iu;
// → how the question speaks of the drug at `at`..`end`: 'did' (it did it, or is forbidden to him), 'took', 'ask' or ''
export function roleAt(s, at, end) {
  let from = 0; for (const m of s.slice(0, at).matchAll(/[،,؛;:.؟?!\n]/g)) from = m.index + 1;
  const pre = s.slice(Math.max(from, at - 60), at), post = s.slice(end, end + 60).split(/[،,؛;.؟?!\n]/)[0], last = (re) => { const m = Array.from(pre.matchAll(re)).pop(); return m && pre.slice(m.index + m[0].length).trim().split(/\s+/).filter(Boolean).length <= 5 ? m.index : -1; };
  if (DID.test(post) || FORBID.test(pre)) return 'did';
  const t = last(TAKEN), w = last(WANTED);
  // «dose of X», «alternative to X»: «of» and «to» are of the asking word before them
  if (w >= 0 && (w > t || /^(?:of|to|with|on|from|من|علي|مع)$/i.test((pre.slice(t).match(/^\S+/) || [''])[0]) && pre.slice(w, t).trim().split(/\s+/).length <= 3)) return 'ask';
  if (/^\s*(?:ولا|او|or|first|اول|dos\w*|جرع\S*)(?!\p{L})/iu.test(post)) return 'ask';
  return t >= 0 ? 'took' : '';
}
// stem: the question without its options, where a gentamicin is no drug he took (2026-12-25)
export function tellAllergy(q, j, stem = q) {
  const s = ar(stem).trim(), to = ar((j && j.to) || '').trim(), word = ar((j && j.word) || '').trim();
  if (!s || !to || /^(?:none|empty|no)$/.test(to)) return;
  const famIn = Object.keys(FAMS).flatMap((k) => { const m = s.match(FAMS[k][0]); return m ? [{ id: 'class ' + k, at: m.index, end: m.index + m[0].length, f: [k] }] : []; });
  const all = [...found(s).map((d) => ({ id: d.id, at: d.at, end: d.end, w: d.w, f: d.cls ? [d.id.slice(6)] : famsOf(d.w) })), ...famIn];
  const ds = found(to), fams0 = new Set([...Object.keys(FAMS).filter((k) => FAMS[k][0].test(to)), ...ds.flatMap((d) => famsOf(d.w))]), ids0 = new Map(ds.filter((d) => !d.cls).map((d) => [d.id, d.w]));
  if (!fams0.size && !ids0.size) return;
  let mine = all.filter((d) => ids0.has(d.id) || d.f.some((k) => fams0.has(k)));
  // a family he does not name, when the question names another («كلوكساسيلين» was read as a cephalosporin): the one in the question
  if (!mine.length && fams0.size) { const k = new Set(all.flatMap((d) => d.f)); if (k.size === 1) { mine = all.filter((d) => d.f.length); fams0.clear(); ids0.clear(); k.forEach((x) => fams0.add(x)); } else if (k.size) return; }
  // a brand no list has: the word of the question that names it, and never the nut or the wasp
  if (!mine.length && word.length > 2 && s.includes(word) && !CAUSE.test(word) && !ALLERGIC.test(word) && !all.some((d) => d.w && s.indexOf(word) < d.end && s.indexOf(word) + word.length > d.at)) mine = [{ at: s.indexOf(word), end: s.indexOf(word) + word.length, f: [...fams0] }];
  if (!mine.length) return;
  const risk = (d) => d.f.some((k) => ['pen', 'ceph', 'sulfa'].includes(k)), x = yes(s), told1 = ALLERGIC.test(x.replace(/anaphyla\w*/gi, ' ')), skin = RASH.test(x) || SWELL.test(x) || /\bhives?\b|urticari|شري/i.test(x), sign = told1 || skin || bad(s), quote = ar(j.quote || '').trim(), said = quote.length > 3 && s.includes(quote) && s.replace(quote, '').length > 8;
  // «penicillin upset her stomach»: what the model copied stands right after the drug, in words no list has
  const hurt = mine.map((d) => { const r = roleAt(s, d.at, d.end); return { ...d, r: r || (said && !/did(?:n't| not) (?:work|help)|no better|ما (?:تحسن|نفع|ساعد|استفاد)/iu.test(quote) && s.slice(d.end).trim().startsWith(quote) ? 'did' : risk(d) && (sign || said) ? 'took' : '') }; }).filter((d) => d.r && d.r !== 'ask');
  if (!hurt.length) return;
  const did = hurt.some((d) => d.r === 'did'), risky = hurt.some(risk);
  if (!told1 && !skin && (TOXIC.test(s) || BLEED.test(s))) return;
  if (CAUSE.test(s) && !did && !(risky && sign)) return;
  // only taken: something has to have come of it, in the words the code knows, or in those the model copied from beside it
  if (!did && !sign && !said && !risky) return;
  // a drug he is given for the sign comes after it, with nothing that says «from it»: «وجهه نفخ واعطيناه epinephrine»
  if (!did && !risky) { const at = sign ? (x.match(SIGNS) || x.match(SWELL) || x.match(RASH) || [''])[0] : '', p = at ? s.indexOf(at) : -1; if (p >= 0 && hurt.every((d) => d.at > p && !/(?<!\p{L})(?:بعد|لما|كل ما|من|بسبب|علي|عال)(?!\p{L})|\b(?:after|when|once|time|from|to|with|on|by)\b/iu.test(s.slice(p, d.at)))) return; }
  // of a list («penicillin and other beta-lactams (cephalosporins)») only what he had
  const kept = new Set(hurt.flatMap((d) => d.f)), fams = new Set([...fams0].filter((k) => kept.has(k))), ids = new Map([...ids0].filter(([id]) => hurt.some((d) => d.id === id) || !all.some((d) => d.id === id)));
  if (!fams.size && !ids.size) return;
  // «mild» opens the neighbouring family, so it needs his own words, with no sign in them
  const mild = j.how === 'mild' && quote.length > 5 && s.includes(quote) && !bad(quote);
  if (told.size > 200) told.delete(told.keys().next().value);
  told.set(ar(q).trim(), { fams, ids, grade: j.how === 'severe' ? 'severe' : mild ? 'mild' : '' });
}
// no model could read it: a penicillin, a cephalosporin or a sulfa named by someone who tells of a patient is taken as an allergy not told of,
// never as nothing (2026-12-24: of 20 new tellings the code alone saw 4)
const HIS = /\b(?:he|she|his|her|patient|child|label|chart|form|letter|your (?:choice|pick)|options)\b|(?<!\p{L})(?:و?(?:معه|معها|عنده|عندها)|مريض\p{L}*|حامل|طفل\p{L}*|حس|حست|[نا]عطي(?:ه|ها)|بياخد|بتاخد)(?!\p{L})/iu;
export function unreadAllergy(q) {
  const s = ar(q).trim(), k = ['pen', 'ceph', 'sulfa'].find((x) => FAMS[x][0].test(s) || found(s).some((d) => famsOf(d.w).includes(x))), had = allergyOf(q), m = s.match(ALLERGIC);
  if (!had.any && m && NO.test(s.slice(Math.max(0, m.index - 30), m.index))) return;   // «ما عندها حساسية»
  if (had.any || (k && s.length > 55 && HIS.test(s))) told.set(s, { fams: had.any ? had.fams : new Set([k]), ids: new Map(), grade: '', unread: true });
}
// → [{ id, w }] drugs and [{ fam }] families the patient of the question is allergic to
/* «…the dose for a child with otitis, and what if he is allergic to penicillin?» is two patients: read as one, the right dose of the first was cut and the
   answer written three times (2026-12-30). → what is asked before the «what if», or ''. Only with a joining word («and if», «وإذا»): «شو نعطيه إذا
   عنده حساسية؟» is one question, on an allergic patient */
const WHAT_IF = /(?:[\s،,.؟?؛;]+(?:طيب\s+)?(?:و\s*(?:شو\s+)?(?:إذا|اذا|لو)|شو\s+(?:إذا|اذا|لو))|[\s,.?;]+(?:and\s+|but\s+)?what (?:about )?if|[\s,.?;]+(?:and|but) if)(?=\s)([^.؟?\n]{0,60}?)(?:حساسي|تحسس|متحسس|allerg)/iu;
export function beforeIf(q) {
  const s = String(q || ''), m = s.match(WHAT_IF), base = m ? s.slice(0, m.index).trim() : '';
  if (!m || base.split(/\s+/).length < 4 || /(?<!\p{L})(?:ما|مش|بدون|no|not|without)(?!\p{L})/iu.test(m[1]) || ALLERGIC.test(ar(base)) || !allergyOf(s).any || !/[؟?]|كم|قديش|شو|ايش|جرع|dose|what|which|how/i.test(base)) return '';
  return base;
}
// the answer's lines on the one who has no allergy, and those from the allergy on; null when it never comes to the allergy
export function ifParts(a) {
  const ls = String(a).replace(/([.؛;](?:\s*\[\d+\])*)[ \t]+(?=(?:[أا]ما\s+|و)?(?:إذا|اذا|لو|if|for|in)(?=\s)[^.\n]{0,70}(?:حساسي|allerg))/giu, '$1\n').split('\n'), one = [], two = [];
  let on = false;
  // «إذا البكتيريا حساسة إله» in a culture is no allergy
  ls.forEach((l) => { const x = ar(l).replace(/(?:culture|مزرع|زراع|بكتيريا|susceptib)[^.\n]{0,60}?حساس\S*|حساس\S*(?=[^.\n]{0,30}(?:culture|مزرع|زراع|بكتيريا))/giu, ' '); if (ALLERGIC.test(x)) on = !/(?<!\p{L})و?(?:ما (?:عنده|معه|في|عندها|معها)|بدون|بلا|no|not|without|isn't)\s+(?:\S+\s+){0,2}?(?:ال)?(?:حساسي|متحسس|allerg)/iu.test(x); (on ? two : one).push(l); });
  return one.join('').trim() && two.length ? [one.join('\n').trim(), two.join('\n').trim()] : null;
}
const HIT = /\bHIT\b|heparin[- ]induced thrombocytop|(?:نقص|هبوط)\S* (?:ال)?صفائح[^.\n]{0,30}(?:heparin|هيبارين)/i, HAD_HIT = /(?:صار|طلع|عنده|عندها|معه|معها|مريض|اخد)(?!\p{L})|\b(?:patient|he|she|has|had|got|developed|history)\b/iu;
export function allergyOf(q) {
  // «اللي معها حساسية بنفع تاخد ibuprofen؟»: what comes after the question is no allergen of hers
  const s = ar(q).replace(/((?:ال)?حساسيه)\s+(?=(?:ب?[يتن]?نفع|ب?[يتن]?قدر|ممكن|شو|ايش|كم|قديش|ب?نعطي\S*)(?!\p{L}))/gu, '$1؟ '), ids = new Set(), fams = new Set(), names = [];
  let grade = '';
  const up = (g) => { grade = grade === 'severe' || g === 'severe' ? 'severe' : grade || g; };
  const read = (x, chain) => {
    const l = [...found(x), ...Object.keys(FAMS).map((k) => { const m = x.match(FAMS[k][0]); return m ? { fam: k, w: m[0], at: m.index, end: m.index + m[0].length } : null; }).filter(Boolean)].sort((a, b) => a.at - b.at);
    let end = -1;
    for (const d of l) {
      // «حساسية من السلفا والبنسلين» is two; «حساسية بنسلين cefalexin…» is one, and a drug asked about
      const gap = x.slice(Math.max(end, 0), d.at);
      if (chain && end >= 0 && d.at >= end && !/^\s*(?:و|او|and|or|\/|\+)\s*(?:من\s*)?(?:ال)?\s*$/i.test(gap) && !(d.at === end)) break;
      if (chain && end < 0 && d.at > 28) break;
      end = Math.max(end, d.end);
      if (d.fam || d.cls) { const k = d.fam || d.id.slice(6); if (FAMS[k]) fams.add(k); } else { ids.add(d.id); names.push(d.w); famsOf(d.w).forEach((k) => fams.add(k)); }
    }
  };
  for (const m of s.matchAll(AFTER)) {
    if (NO.test(s.slice(Math.max(0, m.index - 30), m.index))) continue;
    const rest = s.slice(m.index + m[0].length, m.index + m[0].length + 60), k = rest.search(STOP);
    const was = ids.size + fams.size;
    read(k < 0 ? rest : rest.slice(0, k), true);
    if (ids.size + fams.size > was) up(gradeAt(s, m.index, m.index + m[0].length));
  }
  for (const re of [BEFORE, AR_BEFORE]) for (const m of s.matchAll(re)) if (!NO.test(s.slice(Math.max(0, m.index - 30), m.index)) && !/^(?:no|non|not|without)\b/i.test(m[1])) { read(m[1], false); if (ids.size + fams.size) up(gradeAt(s, m.index, m.index + m[0].length)); }
  if (ASK.test(s) || ALTS.test(s)) up(reactions(s, (w) => read(w, false)));
  told.forEach((x, k) => {
    if (!s.includes(k)) return;
    const had = ids.size + fams.size > 0;
    x.fams.forEach((f) => fams.add(f)); x.ids.forEach((w, id) => { if (!ids.has(id)) { ids.add(id); names.push(w); } });
    // «fever, swollen glands and a rash»: the code sees only the rash, and with nobody to read it only the word itself makes it mild
    if (x.unread && grade === 'mild' && !/خفيف|بسيط|\bmild\b|\bminor\b/iu.test(s)) grade = '';
    grade = grade === 'severe' || x.grade === 'severe' ? 'severe' : x.grade || (had ? grade : '');
  });
  // HIT keeps every heparin from him, and is told by its own name: it is no «heparin allergy» (owner, 2026-12-30)
  const hit = HIT.test(q) && HAD_HIT.test(s);
  if (hit) { ['heparin', 'enoxaparin', 'dalteparin', 'tinzaparin'].forEach((w) => ids.add(idOf(w))); names.splice(0, names.length, ...names.filter((n) => !/heparin|parin$/i.test(n))); }
  const severe = grade === 'severe';
  // near: the family next to it is no option, since the reaction was severe or nobody said what it was
  return { ids, fams, severe, hit, near: grade !== 'mild', any: ids.size + fams.size > 0, name: (en) => [...Array.from(fams).map((k) => (en ? `${FAMS[k][3]} allergy` : `لحساسية ${FAMS[k][2]}`)), ...(hit ? [en ? 'HIT (heparin-induced thrombocytopenia)' : 'لمريض صار معه HIT من الـ heparin'] : []), ...(fams.size ? [] : names.map((n) => (en ? `${n} allergy` : `لحساسية الـ ${n}`)))] };
}
// the drug itself or one of its family; a member of another family is not («penicillin» and a cephalosporin)
export const isAllergen = (al, d) => al.ids.has(d.id) || Array.from(al.fams).some((k) => inFam(k, d.w));
// close enough for a warning, not a ban
const CROSS = { pen: ['ceph', 'penem'], ceph: ['pen', 'penem'], penem: ['pen', 'ceph'] };
export const inFamily = (al, w) => Array.from(al.fams).find((k) => inFam(k, w));
export const crossFams = (al) => Array.from(al.fams).filter((k) => CROSS[k]);
export const crossOf = (al, w) => Array.from(al.fams).filter((k) => (CROSS[k] || []).some((x) => inFam(x, w)));
