// A drug for a patient of a special group (owner, 2026-12-22: «وحدة حامل معها UTI…» was offered TMP-SMX, from a section on UTI in
// general that never speaks of pregnancy). When the question is about a pregnant or breastfeeding woman, a child, the kidneys or
// the liver, a drug the answer suggests must be in a source that speaks of the same group and does not forbid it there. What is
// not goes out, with one line that says so. A warning («ممنوع للحامل») stays: it points the safe way. The same for a G6PD deficiency and
// heart failure, and what the patient is allergic to goes out with its family (duckFamily.js).
import { subsOf, meet } from './duckNames.js';
import { SULFA_KIN, inFamily, ar, folkOf, found, names as named1, idOf, partsOf, inFam, famsOf, saysFam, allergyOf, isAllergen, crossOf, crossFams, FAMS, ALLERGIC, roleAt, asksDrug as drugAsked, NO_FUS } from './duckFamily.js';
import { MINE } from './duckTrust.js';
import { mend, CLAUSE, hasAmount } from './duckDose.js';
import { notForHer, nearTerm } from './duckKeep.js';

const word = (x) => `(?:^|[^\\p{L}])(?:و|ف)?(?:ال|لل|بال|عال|ل|ب)?(?:${x})(?![\\p{L}])`;
const GROUPS = {
  preg: [new RegExp(`${word('حامل|حوامل|حمل|حملها')}|pregnan|gestation|trimester`, 'iu'), 'للحامل', 'pregnancy'],
  lact: [/مرضع|رضاع|(?:^|\s)(?:و)?(?:ب)?ترضع|breast[- ]?fe|lactati|nursing (?:mother|woman|women)/iu, 'للمرضعة', 'breastfeeding'],
  child: [new RegExp(`${word('طفل|طفله|اطفال|رضيع|رضع|مولود|مواليد|اولاد')}|child(?!hood|birth|bearing)|p(?:a)?ediatric|infant|neonat|newborn`, 'iu'), 'للأطفال', 'children'],
  renal: [new RegExp(`${word('كلي|كليه|كلاوي|كلوي|كلويه')}|creatinine clearance|(?<!ad)renal|kidney|\\bckd\\b|crcl|egfr|dialysis`, 'iu'), 'لمريض الكلى', 'kidney disease'],
  liver: [/كبد|تشمع|hepati[c]|(?<!de)liver|cirrho/iu, 'لمريض الكبد', 'liver disease'],
  g6pd: [/g-?6-?pd|glucose[- ]6[- ]phosphate|favism|تفول|انيميا (?:ال)?فول/iu, 'لنقص G6PD', 'G6PD deficiency'],
  hf: [/(?:heart|cardiac) failure|hfr?p?ef|(?<![a-z])c?hf(?![a-z])(?!\s*(?:acid|burn|exposure))|(?:قصور|فشل|ضعف)(?: عضله)? (?:ب?ال)?قلب/iu, 'لمريض قصور القلب', 'heart failure'],
};
// the kidneys and the liver are also places a drug works in: only a patient with a disease of them counts
const ILL = /مريض|مرضي|مرضا|قصور|فشل|عنده|عندها|معه|معها|patient|impair|failure|insuffic|disease|cirrho|ckd/i;
// «شو علاج قصور القلب؟» is about the disease; a patient who has it is a group
const HAS = /مريض|مرضي|عند|معه|معها|patient|(?<![a-z])(?:has|with|who)(?![a-z])/i;
// what a source may list for the infection or the pain and still harms these two
const ITS_DOSE = /^\s*[:：]?\s*\(?\d[\d.,/–-]*\s*(?:mg|mcg|g|غم?|جم|ملغ[\p{L}]*|غرام[\p{L}]*)(?![\p{L}])\)?(?:\s*(?:مرتين|مره|مرة|\d+ مرات|كل \d+ ساع\S*|twice|once|daily|يومي\S*|باليوم|باليوم الواحد|PO|IV))*/iu;
const NEVER = { g6pd: (w) => /nitrofur|dapsone|primaquine|tafenoquine|rasburicase|pegloticase|methylene blue/i.test(w), hf: (w) => (inFam('nsaid', w) && !/aspirin/i.test(w)) || /glitazone$/i.test(w) };
const INFECTED = /التهاب\S* (?:ب?ال)?كلي\S*|kidney infections?/gi;   // an infection there is not a kidney disease
export function groupsOf(q) {
  // «مرضع وبدها مانع حمل»: she wants no pregnancy (2026-12-27: her answer was held to what suits a pregnant woman)
  const s = ar(q).replace(/(?:مانع|موانع|منع|يمنع|تمنع|لمنع)\s+(?:ال|لل)?حمل|contracepti\w*|birth control|(?:prevent|avoid)\w*\s+pregnancy/gi, ' ') + folkOf(q);
  const l = Object.keys(GROUPS).filter((k) => GROUPS[k][0].test(k === 'renal' ? s.replace(INFECTED, ' ') : s) && (!['renal', 'liver'].includes(k) || ILL.test(s)) && (k !== 'hf' || HAS.test(s)));
  // «safe in breastfeeding, for the infant»: her own baby is no second patient (2026-12-27)
  return l.includes('child') && (l.includes('lact') || l.includes('preg')) && !/(?<!\p{L})(?:طفله?|اطفال|\d+ (?:years?|سن\S+))(?!\p{L})|child(?!hood|birth|bearing)|p(?:a)?ediatric/iu.test(s) ? l.filter((k) => k !== 'child') : l;
}
// «not listed as a contraindication in the notes» settles nothing
const UNSAID = /not (?:explicitly |specifically |directly |clearly )?(?:listed|mentioned|stated|addressed|covered|specified)|no (?:information|mention|data)|(?<!\p{L})(?:ما|لم|مش|غير) (?:ب?[يت]?ذكر\S*|انذكر\S*|مذكور\S*|موجود\S*|بيحكي)/iu;

const BAN = new RegExp(`${/ممنوع|(?:مش|غير|مو)\s+منصوح|ما (?:ب|م)?ينصح|ما لازم [يتن]?(?:اخد|عط|نعط)|غير مناسب|مش مناسب|تجنب|ما بينفع|ما بنعطي|ما بيتعطي|ما بتاخد|ما بناخد|مضاد استطباب|خطر|غير امن|مش امن|يضر|مضر|تشوه|غلط|خطا|avoid|contraindicat|not (?:be |generally |usually |considered |regarded as |an? )*(?:recommended|safe|used|suitable|appropriate|advised)|should not|do not|unsafe|teratogen|harmful|risk|wrong|incorrect|❌/.source}|${NO_FUS}`, 'i');
const SAFE = /امن(?:ه|ين)?(?![\p{L}])|مناسب|بينفع|الاختيار|خط اول|الخط الاول|الافضل|(?<!\p{L})(?:ال)?مفضل|\bsafe\b|first[- ](?:line|choice)|preferred|drugs? of choice|recommended|compatible|acceptable/iu;
const NOSAFE = /(?:غير|مش|مو|ليست?|لا [يت]ع(?:تبر|د)|ما في|not|un)\s*(?:(?:be|the|a|generally|usually|considered|regarded as)\s+)*(?:هو\s+|هي\s+)?(?:(?:ال)?(?:دواء?|خيار|علاج)\s+)?(?:امن|المفضل|المناسب|الامن\p{L}*|مناسب\p{L}*|مفضل\p{L}*|safe|recommended|preferred|compatible)|ما بينفع/giu;
// it forbids, and does not also recommend
const bans = (s) => { const x = ar(s); return BAN.test(x) && !SAFE.test(x.replace(NOSAFE, ' ')); };

const CLASS_ANY = /lactam|بيتا لاكتام|(?<![a-z])(?:arbs?|statins?|nsaids?)(?![a-z])|مضادات الالتهاب|مثبطات ace|ستاتين/i;
// what the sources say of each drug for this group → (drug) → true when one of them allows it
// «أوتار للكينولونات، وG6PD للسلفا»: the group is said of the drug in its own part, with a list that runs into it («A, B and C are safe in …»)
// «Sulfonamides: hemolytic anemia بنقص G6PD» forbids without the word
const HARM = /h[ae]+moly|انحلال|تكسر|تنحل|worsen|exacerbat|fluid retention|احتباس|(?<!\p{L})(?:ب)?[يت]زيد/iu;
const partOf = (s, has) => {
  const ps = s.split(/[،,]/), k = ps.findIndex(has);
  if (s.includes('|') || k < 0 || !named1(ps[k])) return s;
  let i = k; while (i && named1(ps[i - 1]) && ps[i - 1].trim().split(/\s+/).length <= 3) i--;
  return ps.slice(i, k + 1).join('،');
};
// «nitrofurantoin 100 mg bd, avoid at term»: a limit in time beside a drug it gives, not a ban of it
const TIMED = /[,،(؛;–-]\s*(?:but |بس |لكن |و)?(?:avoid\w*|not|نبعد|ابعد|نتجنب\S*|يتجنب|تجنب\S*|ما عدا|except)[^,،()\n]{0,40}?(?:\bterm\b|trimester|delivery|labou?r|الولاده|الولادة|الثلث)[^,،()\n]{0,20}/gi;
// a guide lists many infections, and each drug is there for its own (2026-12-23: erythromycin, given for a sore throat, was offered to a
// pregnant woman with a UTI). A drug belongs to the infection named in its sentence, else to the last one named before it
const ILLS = [/\buti\b|\burin|cystitis|pyelon|bacteriuria|(?:bladder|kidney) infection|حرق\S* (?:ب?ال)?بول|التهاب\S* (?:ب?ال)?(?:بول|مسالك|مثانه|كليه|كلي)|المسالك البوليه/i, /pneumonia|bronchi|\bcopd\b|chest infection|respiratory tract|ذات (?:ال)?رئه|التهاب\S* (?:ب?ال)?(?:رئه|رئوي|صدر|قصبات)/i,
  /sinusitis|otitis|pharyngitis|tonsil|(?:sore|strep) throat|throat infection|scarlet|جيوب|التهاب\S* (?:ب?ال)?(?:اذن|حلق|لوز)/i, /cellulitis|impetigo|(?<!(?:brain|lung|liver|dental) )abscess|دمل|خراج(?! (?:ب?ال)?(?:دماغ|رئه|كبد|سن))|erysipelas|\bbites?\b|mastitis|acne|leg ulcer|(?:skin|wound|soft tissue)\w*(?: \w+){0,2} infect|infected (?:\w+ )?(?:wound|skin|cut|burn)|(?:جلد|جرح)\S*(?: \S+){0,2} (?:ملتهب|ملوث)|التهاب\S* (?:ب?ال)?جرح|التهاب\S* (?:ب?ال)?(?:جلد|نسيج)/i,
  /chlamydia|gonorrh|syphilis|trichomon|vaginosis|pelvic inflam|سيلان|زهري|كلاميديا/i, /pylori|clostrid|c\. ?diff|gastroenteritis|diarrh|campylobacter|اسهال|جرثومه المعده/i, /meningitis|سحايا/i, /dental|gingivitis|اسنان/i];
// the other conditions the notes treat, after the infections: what a section's title is about, in both languages (owner, 2026-12-23: the
// notes on a pregnant woman came only for an infection). Not for forIll: «β-blockers: avoid in asthma» does not make them asthma's drugs
const CONDS = [/ضغط(?! (?:ال)?عين)|hypertens|blood pressure/i, /سكري|(?<!\p{L})(?:ال)?سكر(?!\p{L})|diabet|insulin/iu, /(?<!\p{L})(?:ال|ب|بال|لل)?(?:الم|الام|وجع|اوجاع|صداع)(?!\p{L})|مسكن|مضادات الالتهاب|\bpain|analges|headache|nsaid|opioid/iu,
  /صرع|نوبات|تشنج|epilep|seizure|convuls/i, /(?<!\p{L})(?:و|ف)?(?:ال|بال)?ربو(?!\p{L})|asthma/iu, /تخثر|خثار|جلط|مميع|thromb|anticoag|embol|\bdvt\b/i, /شقيقه|migraine/i, /اكتئاب|قلق|depress|anxiety/i, /درقيه|thyroid/i, /غثيان|استفراغ|تقي[وا]|ترجيع|nausea|vomit|emesis/i,
  /حموضه|حرقه|ارتجاع|قرحه|reflux|gerd|ulcer|heartburn/i, /كوليسترول|دهون|lipid|cholest/i, /ذبحه|شريان التاجي|شرايين القلب|angina|coronary/i, /فقر (?:ال)?دم|انيميا|an(?:a)?emia/i, /فصام|ذهان|psychosis|psychotic|schizo/i, /نقرس|\bgout/i, /باركنسون|parkinson/i];
export const condsOf = (s) => { const x = ar(s); return [...illsOf(s), ...CONDS.map((re, i) => (re.test(x) ? ILLS.length + i : -1)).filter((i) => i >= 0)]; };
export const isInfection = (k) => k < ILLS.length;
export const illsOf = (s) => { const x = ar(s); return ILLS.map((re, i) => (re.test(x) ? i : -1)).filter((i) => i >= 0); };
// what an antibiotic cannot reach, whatever a passage says of its safety («aztreonam suits a penicillin allergy» made it the drug for a skin
// infection): the notes have aztreonam «Gram-ve only» and nitrofurantoin for the urine only; daptomycin is inactive in the lung; a strep throat is not treated
// with a tetracycline or TMP-SMX (their row in the notes is for the sinuses)
const UPPER = /pyelo|kidney infection|upper (?:uti|urinary)|(?:التهاب|عدوي)\S* (?:ب?ال)?(?:حوض|كلي)/i;
// clindamycin: none of the usual Gram-negative bacteria of the urine
const OUT_OF = [[/clindamycin/i, (w) => w.length === 1 && w[0] === 0], [/aztreonam|tigemonam|monobactam/i, (w) => w.some((i) => i >= 1 && i <= 3)], [/nitrofuran|fosfomycin|methenamine/i, (w, q) => !w.includes(0) || UPPER.test(ar(q))], [/doxycyclin|minocyclin|tetracyclin|trimoxazole|sulfameth/i, (w, q) => w.includes(2) && /throat|pharyn|tonsil|حلق|لوز/i.test(ar(q)) && !/sinus|otitis|جيوب|اذن/i.test(ar(q))], [/daptomycin/i, (w) => w.includes(0) || w.includes(1)], [/vancomycin|telavancin|moxifloxacin|gemifloxacin/i, (w) => w.includes(0)]];
// an infection, in a patient with an allergy: the drug is what he asks for, however he says it («بشو نعالجه», «شو بتاخد»), unless he asks
// why, how or for the signs
// «she is allergic to penicillin. What is cellulitis?» asks what it is: only its drug was told (owner, 2026-12-30)
const NOT_WHICH = /(?<!\p{L})(?:شو|ما|ايش|وش)\s+(?:هو|هي|يعني|المقصود)(?!\p{L})|(?<!\p{L})(?:عرف|عرفلي|تعريف|معني)(?!\p{L})|\bdefin\w+|\bwhat(?:['’]s| is| are)\s+(?:an? |the )?(?!best|first|safe|right|choice|treat|drug|antibiotic|option|altern|medic|prefer|appropr|suitable|recommend|most)|ليش|كيف|اعراض|علامات|سبب|\b(?:why|how|symptoms?|signs?|causes?|mechanism|cross-?\s?react\w*)\b/iu;
// told as a story, the reaction took the search and the illness was not found («clindamycin» is in the slides on skin infections; 2026-12-25):
// one line of search on the illness itself, in the slides' words
const ILL_EN = ['urinary tract infection', 'pneumonia', 'pharyngitis otitis sinusitis', 'cellulitis', 'sexually transmitted infection', 'gastrointestinal infection', 'meningitis', 'dental infection'];
export const illLine = (q) => { const l = illsOf(q); return l.length && !NOT_WHICH.test(ar(q)) ? `${ILL_EN[l[0]]} penicillin allergy` : ''; };
// «what is it?», «why?» with no drug asked for: a line on treatment that was taken out took nothing from its answer
export const asksWhat = (q) => NOT_WHICH.test(ar(q)) && !asksDrug(q);
// «which antibiotics do we keep away from in…?»: what is forbidden is the answer, and no drug is asked for (2026-12-28: «no alternative for…»)
export const asksAvoid = (q) => { const x = ar(q); return /(?<!\p{L})(?:شو|اي|ايش|انو|وش|مين)(?!\p{L})[^؟?.\n]{0,60}(?:نتجنب|بتجنب|تجنب|نبعد|ممنوع|بنمنع|ما (?:لازم )?(?:ب?[نيت]?عطي|ب?[نيت]?نفع|ياخد|تاخد)|ما بصير|بضر|بسوء)|(?:نتجنب|ممنوع\p{L}*|نبعد عن)\s*(?:شو|اي|ايش|\?|؟|$)|\b(?:which|what)\b[^?.\n]{0,70}\b(?:avoid\w*|contraindicated|not be (?:given|used|taken)|worsen|unsafe|forbidden|harmful)|\bto avoid\b/iu.test(x) && !/بدال|بديل|instead|alternative/i.test(x); };
export const asksDrug = (q) => !asksAvoid(q) && (drugAsked(q) || (illsOf(q).length > 0 && !NOT_WHICH.test(ar(q)) && allergyOf(q).any));
/* The notes' own words for an allergic patient with this infection: first their row on this allergy («حساسية بنسلين | Doxycycline or
   clindamycin»), else the antibiotics they list for the infection which are not of that family or the one next to it */
// clindamycin or a macrolide alone does not cover Pasteurella (PMC11124134), so a bite takes neither without a partner, and no list for the skin
const BITE = /\bbit(?:e|es|ten)\b|(?<!\p{L})(?:ال|ب)?عض(?:ه|ة|ته|ها|ني|و)?(?!\p{L})/iu, ALONE = /clindamycin|thromycin/i, PARTNER = /floxacin|cyclin|trimox|trimeth|sulfameth/i;
const ANTIB = /floxacin|cycline$|thromycin|^(?:clindamycin|linezolid|tedizolid|vancomycin|nitrofurantoin|trimethoprim|trimoxazole|fosfomycin)$/i;
export function allergyRow(asked, secs) {
  const al = allergyOf(asked), want = illsOf(asked), en = !/[\u0600-\u06FF]/.test(asked), who = al.name(en).join(en ? ' and ' : ' و');
  if (!al.any || !want.length || groupsOf(asked).length || BITE.test(ar(asked))) return '';
  const fits = (d) => !d.cls && !isAllergen(al, d) && !crossOf(al, d.w).length && forIll(asked, secs)(d);
  const names = (t) => Array.from(new Map(found(t).filter(fits).map((x) => [x.id, x.w === 'trimoxazole' ? 'TMP-SMX' : t.slice(x.at, x.end).replace(/^[a-z]/, (c) => c.toUpperCase())])).values());
  const hits = secs.map((d, n) => ({ d, n })).filter(({ d }) => !d.k && !SIDE.test(ar(`${d.h || ''} ${d.en || ''}`)) && !groupsOf(`${d.h || ''} ${d.en || ''}`).length && !/وقاي|بترجع|prophyla|prevent|recurr/i.test(`${d.h || ''} ${d.en || ''}`) && illsOf(`${d.h || ''} ${d.en || ''}`.replace(/\b[CHV]AP\b/g, 'pneumonia')).some((i) => want.includes(i)));
  const deep = (x) => UPPER.test(ar(`${x.d.h || ''} ${x.d.en || ''}`)) === UPPER.test(ar(asked));
  hits.sort((a, z) => deep(z) - deep(a) || a.n - z.n);
  for (const { d, n } of hits) for (const u of String(d.t || '').split(/\n|(?<=[.؛;])\s+|؛/)) {
    const m = u.match(/^([^:=|]{2,70})[:=|]\s*([^|]+)/), l = m && ALLERGIC.test(ar(m[1])) && !BAN.test(ar(u)) && Array.from(al.fams).some((k) => FAMS[k][0].test(ar(m[1]))) ? names(m[2]) : [];
    if (l.length) return `- ${l.join(en ? ' or ' : ' أو ')} ${en ? (l.length > 1 ? 'are options' : 'is an option') : 'من الخيارات'} ${en ? 'in ' : ''}${who} [${n + 1}].`;
  }
  for (const { d, n } of hits) {
    const l = Array.from(new Set(String(d.t || '').split(/\n|(?<=[.؛;])\s+|؛/).filter((u) => !bans(u.split('|')[0])).flatMap(names).filter((w) => w === 'TMP-SMX' || found(w).some((x) => ANTIB.test(x.w)))));
    if (l.length > 1 || (l.length && /علاج|treat|therap|المعقد/i.test(ar(`${d.h || ''} ${d.en || ''}`)))) return en ? `- ${l.join(', ')}: listed in the notes for this infection, and not of the family he is allergic to [${n + 1}]. The culture and the doctor decide between them.` : `- ${l.join('، ')}: من أدوية هالالتهاب بالشرح، ومش من العيلة اللي عنده حساسية منها [${n + 1}]. الاختيار بينهم حسب المزرعة والطبيب.`;
  }
  // a slide of the library is called «ص 101–102»: its own lines say which infection they are on (2026-12-26). Not for the throat, the ear
  // and the sinuses, which are one kind here and not one treatment
  if (!want.includes(2)) for (const [n, d] of secs.entries()) {
    const l = new Set(); let on = false, treats = false;
    if (d.k === 'lib' && !groupsOf(d.h || '').length) for (const u of String(d.t || '').split(/\n|(?<=[.؛;])\s+|؛/)) {
      const here = illsOf(u); if (here.length) { on = here.some((i) => want.includes(i)); treats = false; }
      const x = ar(u); if (/علاج|treat|therap|choice|first[- ]line|drugs? of|antibiotics?|alternative|خيار/i.test(x)) treats = true;
      if (!on || !treats || bans(u) || SIDE.test(x) || /resistan|prophyla|prevent|مقاوم|وقاي|after|following|بعد/i.test(x) || Object.values(GROUPS).some(([re]) => re.test(x))) continue;
      names(u).filter((w) => w === 'TMP-SMX' || found(w).some((y) => ANTIB.test(y.w))).forEach((w) => l.add(w));
    }
    const all = Array.from(l);
    if (all.length) return en ? `- ${all.join(', ')}: listed in the course slides for this infection, and not of the family of the allergy [${n + 1}]. The culture and the doctor decide.` : `- ${all.join('، ')}: من أدوية هالالتهاب بسلايدات المادة، ومش من عيلة الحساسية [${n + 1}]. الاختيار حسب المزرعة والطبيب.`;
  }
  return '';
}
function forIll(asked, secs, a = '') {
  const lone = BITE.test(ar(asked)) && !PARTNER.test(a);
  const want = illsOf(asked), seen = new Map();
  if (!want.length) return () => true;
  secs.forEach((d) => {
    let last = illsOf(`${d.h || ''} ${d.en || ''}`);
    String(d.t || '').split(/[\n;؛]|(?<!\b[A-Z])\.(?=\s)/).forEach((u) => {
      const here = illsOf(u); if (here.length) last = here;
      found(u).forEach((x) => seen.set(x.id, seen.get(x.id) || !last.length || last.some((i) => want.includes(i))));
    });
  });
  return (d) => !(lone && ALONE.test(d.w || '')) && seen.get(d.id) !== false && !OUT_OF.some(([re, no]) => re.test(d.w || d.cls || '') && no(want, asked));
}
// a table whose columns are drugs («| Heparin | Warfarin ؛ متى | الآمن بالحمل | —»): each cell said again beside its own drug, or the notes' own
// «safe in pregnancy» was no source for heparin (2026-12-24)
export const cols = (t) => String(t || '').split('\n').flatMap((l) => {
  const rows = l.split(' ؛ ').map((r) => r.split('|').map((c) => c.trim())), hd = rows[0];
  if (rows.length < 2 || hd.length < 3 || hd.slice(1).filter((c) => found(c).length).length < 2) return [l];
  return [l, ...hd.slice(1).flatMap((h, k) => rows.slice(1).filter((r) => found(h).length && r.length === hd.length && /\p{L}/u.test(r[k + 1])).flatMap((r) => r[k + 1].split('؛').map((c) => `${h} = ${groupsOf(r[0]).length ? r[0] + '، ' : ''}${c.trim()}`)))];
}).join('\n');
// «the EMA recommends avoiding ginger during pregnancy»: as much a no as «contraindicated»; not «avoid high doses», «unless needed» (2026-12-27)
const AVOIDS = /(?:avoid\w*|not (?:be )?(?:recommended|used)|تجنب\S*|لا ينصح\S*|ما بينصح\S*)[^.؛;\n]{0,70}(?:pregnan|حامل|الحمل|حوامل)|(?:pregnan\w*|حامل|الحمل|حوامل)[^.؛;\n]{0,40}(?:avoid\w*|not (?:be )?(?:recommended|used)|تجنب\S*|لا ينصح|ما بينصح)/i;
const PARTLY = /unless|high[- ]?dose|large|if possible|excessive|prolonged|long[- ]term|الا اذا|عاليه|كبيره|طويل|عند الامكان/i;
// an answer that says of a drug, with its source, «better avoided in pregnancy» does not offer it to her, and the review may have taken that
// line out and left the offer (2026-12-27). → rows for the sources, one for each such drug
// loose: a source's own text, where «it is preferable to avoid it during pregnancy» is of the drug the sentences before were on
export function selfNo(text, groups, loose = false) {
  if (!groups.includes('preg')) return [];
  let last = null; const out = new Map();
  (loose ? String(text || '').replace(/([^.:;\n])\n(?=[a-z])/g, '$1 ') : String(text || '')).split(/\n|(?<=[.؛;])\s+/).forEach((u) => {
    const x = ar(u), m = AVOIDS.exec(x), ds = found(u);
    if (m && (loose ? !ds.length && /\b(?:it|its)\b/i.test(u) : /\[\d/.test(u)) && !PARTLY.test(x) && !/شهور|شهر|الثلث|الولاده|trimester|\bterm\b|delivery|labou?r/i.test(x)) { const d = ds.length ? ds.length === 1 ? ds[0] : null : last; if (d && !d.cls) out.set(d.id, d.w); }
    if (ds.length) last = ds[ds.length - 1];
  });
  return Array.from(out.values()).map((w) => ({ h: '', t: `${w}: contraindicated in pregnancy` }));
}
function backer(res, secs, own, strict = []) {
  const has = (re, s) => re.test(ar(s));
  const rows = [];   // { g: which groups the row speaks of, s, ban }
  [...secs.map((d) => ({ h: `${d.h || ''} ${d.en || ''}`, t: d.t, c: d.c })), ...(own ? [{ h: '', t: own }] : [])].forEach(({ h, t, c }) => {
    const inTitle = res.map((re) => has(re, h));
    const was = new Set(String(t || '').split('\n')), units = cols(t).split('\n').flatMap((l) => {
      const title = (l.match(/^([^:|؛]{2,60}):/) || [])[1] || '', us = l.split(/؛|;|(?<!\b[A-Z])\.(?=\s)/), head = us[0].includes('|') ? us[0] : '';
      return us.map((s, k) => ({ s, title, head: k ? head : '', table: l.includes('|') || !was.has(l) }));
    });
    let above = '';   // the last short line with no drug in it: a heading
    units.forEach((u, i) => {
      const some = found(u.s).length;
      if (u.table) above = '';   // a cell is no heading for what comes after the table: rivaroxaban would take heparin's «safe in pregnancy»
      else if (!some && u.s.trim() && u.s.length < 80) above = u.s;
      if (!some && !CLASS_ANY.test(ar(u.s))) return;
      const by = u.table ? [] : [units[i - 1], units[i + 1]].filter((x) => x && !x.table).map((x) => x.s);
      // G6PD and heart failure: the row itself, or a heading or the chapter's name that is about them alone («…للكينولونات، وG6PD للسلفا» backs no quinolone)
      const alone = [c, h, u.title, above].filter((x) => x && !named1(x));
      const g = res.map((re, k) => (strict.includes(re) ? has(re, u.s) || alone.some((x) => has(re, x)) : inTitle[k] || [u.s, u.title, above, ...by].some((x) => has(re, x))));
      const inRow = res.some((re) => has(re, u.s));
      const of = strict.length ? partOf(u.s, (x) => strict.some((re) => has(re, x))) : u.s;
      // a slide's sentence runs over its lines: «…the direct renin inhibitor aliskiren are» / «known teratogens and contraindicated» (2026-12-27)
      const nx = units[i + 1], on = !u.table && nx && !nx.table && /^\s*[a-z]/.test(nx.s) && !/[.;:!?]\s*$/.test(u.s) && !found(nx.s).length ? `${u.s} ${nx.s}` : u.s;
      rows.push({ g, inRow, s: of, on, ids: found(of).map((x) => x.id), ban: bans(on.replace(TIMED, ' ')) || (strict.length > 0 && inRow && HARM.test(ar(of))) || bans(u.title) || (inRow && bans(u.head)) });
    });
  });
  const about = (r, d) => r.ids.includes(d.id) || saysFam(d.w, r.s);
  // strict: what forbids it there wins over a row that only lists it
  // and so does «ممنوع» for the whole of a pregnancy («Trimethoprim: ممنوع، خصوصاً أول 3 شهور»), not «avoid near term»: TMP-SMX came back
  // as an option with that very line under it (2026-12-24)
  const whole = (r) => { const x = ar(strict.length ? r.s : r.on); return r.ban && (/ممنوع|contraindicated/i.test(x) || (AVOIDS.test(x) && !PARTLY.test(x))) && (!/شهور|شهر|الثلث|الولاده|trimester|\bterm\b|delivery|labou?r/i.test(x) || /خصوص|especially|particularly/i.test(x)); };
  const banned = (d) => (strict.length > 0 && rows.some((r) => r.ban && r.inRow && strict.some((re) => has(re, r.s)) && about(r, d)))
    || (res.length === 1 && res[0] === GROUPS.preg[0] && rows.some((r) => r.g[0] && whole(r) && (about(r, d) || partsOf(d).some((w) => r.ids.includes(idOf(w))))));
  const by = (d) => res.map((_, k) => rows.some((r) => r.g[k] && !r.ban && about(r, d)));
  return Object.assign((d) => !banned(d) && by(d).every(Boolean), { banned, by });
}

// the groups the question names and the answer never speaks of
// (the adult too, when he is asked about beside them)
const ADULT = [/بالغ|كبار|الكبير|adult/i, 'للبالغ', 'adults'], G2 = { ...GROUPS, adult: ADULT };
// «15–20 mg/kg for adults with normal kidneys», to someone who asked of a kidney failure: his own dose was not said (2026-12-31)
const NORMAL_KIDNEY = /(?:وظ\p{L}+ (?:ال)?كل\p{L}+|(?:ال)?كل\p{L}+)(?: \p{L}+){0,2} (?:ال)?(?:طبيعي\p{L}*|سليم\p{L}*)|normal (?:renal|kidney)(?: function)?|normal kidneys/giu;
export const missed = (a0, q) => { const a = ar(a0).replace(NORMAL_KIDNEY, ' '), g = groupsOf(q); return (g.length && ADULT[0].test(ar(q)) ? ['adult', ...g] : g).filter((k) => !G2[k][0].test(ar(a))); };
export const speaksOf = (s, groups) => groups.some((k) => GROUPS[k][0].test(ar(s)));
export const groupEn = (k) => G2[k][2];
export const groupAr = (k) => G2[k][1];
const NOTE = /^(?:في دوا ما لقينا مصدر بيحكي عنه ل.+، فما كتبناه\.|A drug with no source that speaks of .+ was left out\.)$/;
const HALF = /: المصادر بتذكره .+، وما لقينا مصدر بيحكي عنه .+، فالقرار للطبيب|: the sources give it in .+, and none found speaks of it in .+, so it is the doctor's decision/;
const NOTE_AL = /^(?:في دوا ما بينفع ل.+، فما كتبناه\.|A drug that does not suit .+ was left out\.)$/;
const NOTE_PREG = /^(?:المصدر ما ذكر تحذيرات الحمل \(.+\)\.|The source gives no pregnancy warnings \(.+\)\.)$/;
const NOTE_NONE = /^(?:ما لقينا بديل ل.+ بمصدر موثوق، .+\.|I found no alternative for .+ in a reliable source.+)$/;
// what to avoid is known, and nothing to give is: said, with the warnings kept
export const noAlt = (asked) => { const en = !/[\u0600-\u06FF]/.test(asked);
  if (nearTerm(asked) && illsOf(asked).includes(0)) return en ? 'There is no safe alternative for her in the site\'s notes: nitrofurantoin is avoided near term, since it breaks down the newborn\'s blood. She has to see the doctor, who chooses the antibiotic.' : 'ما في بديل مناسب إلها بشرح الموقع: الـ Nitrofurantoin بنتجنّبه قرب الولادة لأنه بيكسّر دم المولود. لازم تراجع الطبيب، وهو بيختار المضاد.';
  const g = groupsOf(asked), al = allergyOf(asked), of = (YESNO.test(ar(asked)) || !asksDrug(asked)) && !WHICH1.test(ar(asked)) ? found(asked).filter((d) => !isAllergen(al, d))[0] : null;
  if (of) return en ? `I found no reliable source that settles whether ${of.w} suits this patient: ask the doctor or pharmacist.` : `ما لقينا مصدر موثوق بيحسم إذا الـ ${of.w} بيناسب هالمريض، فاسأل الطبيب أو الصيدلي.`;
  const n = [...g.map((k) => GROUPS[k][en ? 2 : 1]), ...al.name(en)].join(en ? ' and ' : ' و') || (en ? 'this patient' : 'لهالمريض'); return en ? `I found no alternative for ${n} in a reliable source: ask the doctor or pharmacist.` : `ما لقينا بديل ${n} بمصدر موثوق، فالاختيار للطبيب أو الصيدلي.`; };
export const isGroupNote = (l) => [NOTE, NOTE_AL, NOTE_PREG, NOTE_NONE].some((re) => re.test(String(l).trim()));

// a suggested drug that a source limits for this group («avoid in the first trimester»), when the answer does not say so: the source's own
// words. What is said of the family («Sulfonamides: avoid near term») is said of the drug, and of each part of a combination
const LIMIT = /ممنوع|تجنب|مضاد استطباب|ما بينفع|ما بيصير|قرب الولاده|avoid|contraindicat|not (?:be |generally |usually |considered |regarded as |an? )*(?:recommended|used|given)|should not|do not (?:use|give)|only if|kernicterus|neural tube|malformation|birth defect|teratogen|h[ae]+moly|caution|(?:first|1st|third|3rd|last) trimester|(?:at|near) (?:full )?term/iu;
const BEFORE = /(?:avoid|تجنب\S*|ممنوع\S*|contraindicat\w*)[^.؛;:]{0,60}$/iu;
const TWIN = { trimethoprim: 'sulfamethoxazole', sulfamethoxazole: 'trimethoprim' };
const same = (p, w) => (TWIN[p.toLowerCase()] === w.toLowerCase() ? false : idOf(p) === idOf(w));
// where a sentence names this drug or its family, up to the next drug
const spots = (u, w) => {
  const ds = found(u), hit = (x) => partsOf(x).some((p) => same(p, w)) || (x.cls && saysFam(w, x.cls));
  return ds.filter(hit).map((x) => { const next = ds.find((y) => y.at >= x.end && !hit(y)); return { at: x.at, to: next ? next.at : u.length }; });
};
const unitsOf = (t) => String(t || '').split(/\n|\s*\[\.\.\.\]\s*|\s#{1,4}\s|(?<=[.؛;])\s+/);
const limited = (u, x) => LIMIT.test(ar(u.slice(x.at, x.to))) || BEFORE.test(ar(u.slice(0, x.at)));
const quote = (u, x) => {
  let s = u.replace(/\[\d+\]|#+\s/g, '').trim();
  if (u.length >= 260) { const from = Math.max(0, BEFORE.test(ar(u.slice(0, x.at))) ? x.at - 60 : x.at); s = u.slice(from, Math.min(x.to, x.at + 200)).replace(from ? /^\S*\s/ : /^/, (m) => (from === x.at ? m : '')).replace(/\s+\S*$/, '') + '…'; }
  return s.replace(/^[\s•*-]+/, '').trim();
};
const inGroup = (groups, { h = '', en = '' }, u) => groups.some((k) => GROUPS[k][0].test(ar(`${h} ${en} ${u}`)) || (k === 'preg' && /trimester|\bterm\b/i.test(u)));
// the drugs an answer suggests, not those the question asked about
export const offered = (a, asked) => { const mine = subsOf(asked), done = new Set(); return found(a).filter((d) => !d.cls && !meet(subsOf(d.w), mine) && !done.has(d.id) && done.add(d.id)); };
// What a source says of a penicillin allergy and the families near it (cephalosporins, carbapenems), of the drug or only of its family
// (owner, 2026-12-23): the best sentence, { u, n, x }. The notes have none, so duck.js brings one (`crossSrc`)
const XTALK = /cross|تصالب/i, XBAD = /anaphyla|severe|immediate|side.chain|avoid|caution|شديد|تجنب|حذر|%/gi;
const REP = { pen: 'penicillin', ceph: 'cephalexin', penem: 'meropenem' };
const NEAR = { pen: ['ceph'], ceph: ['pen'], penem: ['pen', 'ceph'] };
// «→Has no cross-reactivity with penicillin or cephalosporins», of aztreonam: both families are what it is not close to, so it says nothing
// of the two together (the live site gave it as the reason a cephalosporin is fine after anaphylaxis, 2026-12-23)
const NOX = /(?:\bno|\bnot|n't|without|lacks?|ما (?:في|اله|الها|عنده|عندها|ب\S+)|بدون|لا \S+|ليس (?:له|لها|هناك|بين\S*))\s+(?:\S+\s+){0,3}\(?(?:cross|\S*تصالب|\S*متصالب)|cross[- ]?\S*\s+(?:\S+\s+){0,4}(?:not|unlikely|لا|ما|غير)(?![\p{L}])/iu, NOX_WITH = /(?:\bno|without|lacks?|ما (?:في|اله|الها)|بدون|لا يوجد|ليس له)\s+(?:\S+\s+){0,3}(?:cross[- ]?\S*|تصالب\S*)\s+(?:with|to|مع)(?![\p{L}])/iu;
// a page of the web comes as one long line: the part that speaks of the two, not its head
const around = (u) => { const from = Math.max(0, u.search(XTALK) - 140), t = u.slice(from, from + 300); return (from ? '…' + t.replace(/^\S*\s/, '') : t).replace(/\s+\S*$/, '') + '…'; };
export function crossSays(al, secs, w = '') {
  let best = null;
  for (const k of crossFams(al)) secs.forEach((d, n) => String(d.t || '').split(/\n|(?<=[.؛])\s+/).forEach((u) => {
    const all = `${d.h || ''} ${d.en || ''} ${u}`, other = NEAR[k].find((f) => saysFam(REP[f], u) && FAMS[f][0].test(ar(u))) || (w && found(u).some((x) => idOf(x.w) === idOf(w)));
    const nox = ar(u).match(NOX_WITH), before = nox ? ar(u).slice(0, nox.index) : '';
    if (nox && !Object.values(FAMS).some((f) => f[0].test(before)) && !found(before).some((d) => famsOf(d.w).some((f) => f === k || NEAR[k].includes(f)))) return;
    if (al.near && NOX.test(ar(u))) return;   // no reason to take it after a reaction nobody calls mild
    if (!other || !saysFam(REP[k], all) || !(XTALK.test(ar(u)) || (ALLERGIC.test(ar(u)) && /anaphyla|severe|شديد/i.test(ar(u))))) return;
    // a sentence with a number, or that says when to avoid it, before one that only names the thing
    const v = (XTALK.test(ar(u)) ? 3 : 0) + (/\d ?%/.test(u) ? 1 : 0) + new Set((ar(u).match(XBAD) || []).map((x) => x.toLowerCase())).size - (u.length > 320 ? 2 : 0) - (/[?؟]\s*$/.test(u) || u.length < 50 || /\bwe (?:\w+ )?(?:focus|review|aim|describe|discuss|sought|evaluate)|\bthis (?:review|article|paper|study)|\bobjective/i.test(u) ? 4 : 0);
    if (!best || v > best.v) best = { v, u: u.trim(), n };
  }));
  return best;
}
// both parts of TMP-SMX have a limit in pregnancy, each at its own time: one of them said does not say the other
const TERM = /ولاد|اخر|\bterm\b|third|3rd|deliver|labou?r|newborn|neonat|مولود/i;
const TIME = { trimethoprim: /اول|first|1st|folic|فوليك|neural/i, sulfamethoxazole: /ولاد|اخر|term|third|3rd|kernicterus|jaundice|يرقان/i };
// crossed: the drugs groupGuard took out of the options, since the allergy is severe
export function cautions(a, groups, secs, asked, crossed = []) {
  const al = allergyOf(asked), out = [], lead = /[\u0600-\u06FF]/.test(asked) ? 'انتبه' : 'Note', lines = String(a).split('\n');
  const en0 = lead === 'Note';
  // an English answer says the limit in English; the source's own words otherwise
  const inEn = (s, w) => { const x = ar(s), when = [/ولاد|اخر (?:ال)?حمل/.test(x) && 'near term', /اول|الثلث الاول/.test(x) && 'in the first trimester'].filter(Boolean); return en0 && /[\u0600-\u06FF]/.test(s) && when.length ? `${w[0].toUpperCase() + w.slice(1)} is avoided ${when.join(' and ')}` : ''; };
  const add = (s, n, w) => { const e = groups.includes('preg') ? inEn(s, w) : ''; out.push(e ? `${lead}: ${e} [${n + 1}].` : `${lead}: «${s.replace(/\s*\|\s*/g, ': ').replace(/[\s؛;:]+$/, '')}» [${n + 1}]`); };
  if (!groups.length && !al.fams.size) return [];
  const sugg = offered(a, asked), nit = groups.includes('preg') && found(a).find((d) => /nitrofurantoin/i.test(d.w));
  if (nit && !sugg.some((d) => d.id === nit.id)) sugg.push(nit);   // named in the question too
  if (groups.length) sugg.forEach((d) => partsOf(d).forEach((w) => {
    if (out.length > 4) return;
    const time = !groups.includes('preg') ? null : nit && d.id === nit.id ? TERM : partsOf(d).length > 1 ? TIME[w] : null;
    const full = lines.some((l) => LIMIT.test(ar(l)) && (!time || time.test(ar(l))) && spots(l, w).length);
    if (full) return;
    for (let n = 0; n < secs.length; n++) for (const u of unitsOf(cols(secs[n].t)).flatMap((x) => (/^[^•]*:\s*•/.test(x) ? [x] : x.split(/\s•\s/)))) {   // «• oral ginger • avoiding iron-containing preparations»: two things
      // a row of a table with its cells run together, or a line on pregnancy for someone who is not pregnant, is no warning to quote
      if (!inGroup(groups, secs[n], u) || (u.match(/\|/g) || []).length > 5 || (!groups.includes('preg') && /pregnan|حامل|الحمل/i.test(u))) continue;
      const x = spots(u, w).find((y) => limited(u, y) && (!time || time.test(ar(u))));
      if (x) { add(quote(u, x), n, w); return; }
    }
    // always said, also when no source here does (owner, 2026-12-23; the site's past exam: it breaks down the newborn's blood)
    if (time === TERM) out.push(en0 ? 'Note: Nitrofurantoin is avoided near term.' : 'انتبه: الـ Nitrofurantoin بنتجنّبه قرب الولادة.');
  }));
  // a cephalosporin with a penicillin allergy is not forbidden: what a source says of the two comes with it, in the first answer. A severe
  // allergy is said as one, with the drugs that are no ordinary option in it
  const near = [...crossed, ...offered(a, asked).map((d) => d.w).filter((w) => crossOf(al, w).length)];
  if (near.length && !lines.some((l) => XTALK.test(ar(l)) && /\[\d/.test(l) && near.some((w) => spots(l, w).length || saysFam(w, l)) && !crossed.length)) {
    const en = lead === 'Note', x = near.map((w) => crossSays(al, secs, w)).find(Boolean), kin = al.name(en)[0], l = Array.from(new Set((near.some((w) => !/s$|^cephalospor/i.test(w)) ? near.filter((w) => !/^(?:cephalospor\w*|cefalosporins|penicillins)$/i.test(w)) : near.map((w) => (/^cephalospor/i.test(w) ? 'cephalosporins' : w))).map((w) => w[0].toUpperCase() + w.slice(1)))).join(en ? ', ' : '، ');
    const say = x ? `«${(x.u.length > 300 ? around(x.u) : x.u).replace(/#+\s/g, '').replace(/\[\d+\]|\(#[^)]*\)/g, '').replace(/^[\s•*-]+/, '')}» [${x.n + 1}]` : '';
    // the answer says itself that they are out
    const says = lines.some((x) => { const ds = found(x), rs = rolesOf(x, ds); return near.every((w) => ds.some((y, i) => rs[i] === 'ban' && (idOf(y.w) === idOf(w) || (y.cls && saysFam(w, y.cls))))); });
    if (al.near && says && !say) return Array.from(new Set(out));
    // the kind of the reaction decides, and it was not told: asked for, not taken as mild (owner, 2026-12-24)
    if (al.near && !al.severe) out.push(en ? `Note: the question does not say what the reaction was, so ${l} is not a suitable option until it is known. After wheeze, trouble breathing, swelling of the face or throat, hives, low blood pressure, fainting or a peeling rash, it is the doctor's decision${say ? `: ${say}` : '.'}` : `انتبه: نوع الحساسية مش مذكور، فـ ${l} مش خيار مناسب قبل ما نعرف شو صار معه. إذا كان صفير، ضيق نفس، تورم بالوجه أو الحلق، urticaria، هبوط ضغط، إغماء أو تقشّر بالجلد، القرار للطبيب${say ? `: ${say}` : '.'}`);
    else if (al.severe) out.push(en ? `Note: ${l} ${/, /.test(l) || /s$/.test(l) ? 'are not ordinary options' : 'is not an ordinary option'} in a severe ${kin}: ${say || 'I found no reliable source on the cross-reactivity, so it is the doctor\'s decision.'}` : `انتبه: ${l} مش خيار عادي مع حساسية شديدة ${kin.replace(/^لحساسية /, 'من ')}، والقرار للطبيب: ${say || 'ما لقيت مصدر موثوق بيحكي عن الـ cross-reactivity بينهم.'}`);
    else out.push(say ? `${lead}: ${say}` : en ? `Note: ${l} may cross-react in a ${kin}, and I found no reliable source on it: check with the doctor.` : `انتبه: في احتمال cross-reactivity بين ${l} والبنسلين، وما لقيت مصدر موثوق عنها، فاسأل الطبيب.`.replace('والبنسلين', `و${kin.replace(/^لحساسية /, '')}`));
  }
  return Array.from(new Set(out));
}
const NOT_ONE = /(?:\b(?:not|neither)\s+(?:an?\s+|of the\s+|from the\s+|(?:belong|related) to (?:the\s+)?)?|\bnon-?|(?:مش|ليس|ليست|مو|غير)\s+(?:من\s+|تابع\s+ل?)?(?:عيله\s+|عائله\s+|مجموعه\s+|نوع\s+)?(?:الـ?)?)[^\p{L}]*(?:(?:β|beta|بيتا)[^\p{L}]*)?$/iu;
// is a drug still offered in what is left of the answer? One beside a severe allergy's own family is no offer
// the question itself names a drug to choose or to judge; the one he reacted to is not one
export function hasChoice(q) { const al = allergyOf(q), ds = found(q), r = rolesOf(q, ds); return ds.some((d, i) => !d.cls && r[i] !== 'ban' && !(al.any && isAllergen(al, d))); }
// what treats the reaction, not the infection
const RESCUE = /epinephrine|adrenalin|antihistamine|diphenhydramine|chlorphen|loratadine|cetirizine|hydrocortisone|prednis|salbutamol|albuterol/i;
export function offersAny(a, asked) {
  const mine = subsOf(asked), al = allergyOf(asked);
  return String(a).split('\n').some((l) => { if (isGroupNote(l) || /^(?:انتبه|Note): /.test(l)) return false; const ds = found(l), r = rolesOf(l, ds); return ds.some((d, i) => r[i] !== 'ban' && !(al.any && (isAllergen(al, d) || RESCUE.test(d.w))) && !(al.near && crossOf(al, d.w).length) && !meet(subsOf(d.w), mine) && !(d.cls && r[i] !== 'offer')); });
}
// «في حال عدم فعالية الخيارات السابقة، …» as the first line, once what stood before it was cut
export function startsHere(a) {
  const ls = String(a).split('\n'), i = ls.findIndex((l) => l.trim()), l = ls[i] || '', k = l.search(/[،,]\s/);
  if (k < 0 || k > 90 || found(l.slice(0, k)).length || !found(l.slice(k)).length || !/(?:ال)?(?:خيارات|ادويه|بدائل|علاجات|options?|drugs?|choices?)\s+(?:السابق|المذكور|اللي فوق|above|mentioned)|(?:previous|above|these|other)\s+(?:options?|drugs?|choices?)/i.test(ar(l.slice(0, k)))) return a;
  ls[i] = l.slice(k + 1).trim().replace(/^[a-z]/, (c) => c.toUpperCase());
  return ls.join('\n');
}
/* What was said of a drug goes with it, whichever check took it out (owner, 2026-12-23: «…quinolones are contraindicated in pregnancy.
   making it a suitable option…», where «it» was the drug that went). A piece that points back, or starts in the middle of a sentence,
   stays only when what stood before it in the first answer still stands before it. */
const BACK = /^(?:\*\*)?(?:(?:and|but|so|then|also|thus|therefore|however|moreover|additionally|in addition)?,?\s*(?:it|its|this|these|those|they|their|them|such|which|that|who|making|making it|being|as (?:it|they|this)|because (?:it|they|of)|since (?:it|they|this)|due to its)(?![a-z])|و?(?:هو|هي|هاد|هاي|هذا|هذه|هدول|ذلك|مما|لانه|لانها|لانهم|كونه|كونها|حيث|اللي|الذي|التي|جرعته|جرعتها|فعاليته|فعاليتها)(?![\p{L}])|ف(?:هو|هي)(?![\p{L}]))/iu;
const bareOf = (t) => ar(t).toLowerCase().replace(/\[\d+\]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');
const ADDS = /(?:^|\s)(?:ممكن |بنقدر |بتقدر |ف|و)*(?:ن|ت|ي|بن|بت|بي)?(?:ضيف|ضاف)\S*\s.*?(?:معاه|معه|معها|اله|عليه)(?!\p{L})|\badd(?:ed|ing)?\b.*?\b(?:to|with) (?:it|this)\b/iu;
export function orphans(now, first) {
  if (now === first) return now;
  const was = bareOf(first);
  let before = '', named = false;
  return String(now).split('\n').flatMap((l) => {
    const head = (l.match(/^\s*(?:[-•*]\s+|\d{1,2}[.)]\s+)?/) || [''])[0];
    let hit = false;
    const kept = l.slice(head.length).split(CLAUSE).filter((c, i, all) => {
      const x = bareOf(c), opens = i === 0 || /[.؛;]\s*(?:\[\d+\]\s*)*$/.test(all[i - 1]);
      if (BACK.test(ar(c)) || (opens && /^[a-z]{3}/.test(c) && !found(c.slice(0, 30)).some((d) => d.at === 0))) {
        const at = x.length > 5 ? was.indexOf(x.slice(0, 30)) : -1;
        // a line's own note («انتبه: …») is not in the first answer: not judged
        if (at > 0 && was.slice(Math.max(0, at - 10), at) !== before.slice(-Math.min(10, at))) { hit = true; return false; }
      }
      // «ممكن تضيف vancomycin معاه»: the drug it is added to was taken out (2026-12-25)
      const ds = found(c);
      if (!named && ds.length && ADDS.test(ar(c)) && found(first)[0].id !== ds[0].id) { hit = true; return false; }
      named = named || ds.length > 0; before += x; return true;
    }).join(' ').replace(/[،,]\s*((?:\[\d+\]\s*)*)$/, '. $1').trim();
    return hit && !kept.replace(/\[\d+\]|[\s.،,]/g, '') ? [] : [hit ? head + kept : l];
  }).join('\n');
}
/* The site's own row for this patient, when the written answer offers nothing: «أدوية الاختيار: A، B» of a section on this group and
   this illness, as a sentence with its source. groupGuard then takes out what does not suit her. */
// a section's own row on this patient, in its uses and never in its side effects: «بالحمل: A، B»، «حامل | A | what to avoid»،
// «A = بالحمل» → { ds: its drugs, more: its other English words («Absence», «first trimester»), row } or null
const SIDE = /اعراض|تداخلات|آليه|اليه|side effect|adverse|interaction|mechanism|toxicity/i;
export function rowOf(d, gs) {
  if (SIDE.test(ar(`${d.h || ''} ${d.en || ''}`))) return null;
  for (const u of cols(d.t).split(/\n|(?<=[.؛;])\s+|؛/)) {
    const m = u.match(/^([^:=|]{2,70})([:=|])\s*(.+)$/);
    if (!m) continue;
    const l = m[1], r = m[2] === '|' ? m[3].split('|')[0] : m[3], hers = (x) => { const g = groupsOf(x); return gs.every((k) => g.includes(k)); };
    const [who, what] = hers(l) ? [l, r] : m[2] === '=' && hers(r) ? [r, l] : [];
    if (!who || /[؟?]\s*$/.test(who) || BAN.test(ar(`${who} ${what}`)) || HARM.test(ar(what))) continue;   // «ليش بدها حامل؟» is a carrier of lipids
    const ds = found(what).filter((x) => !x.cls);
    if (!ds.length) continue;
    const more = (who.match(/[A-Za-z][A-Za-z-]+(?: [a-z][a-z-]+)*/g) || []).filter((x) => !groupsOf(x).length && !found(x).length);
    return { ds: ds.map((x) => ({ ...x, s: what.slice(x.at, x.end) })), more, row: u.replace(/^[\s🔑]+|[\s.؛]+$/gu, '').replace(/\s*\|\s*/, ': ').split('|')[0].trim() };
  }
  return null;
}
// an infection is asked about: albuterol, of the pregnant asthmatic's row, was told for her pneumonia (2026-12-27)
const ANTI = /cillin|cef|ceph|m[iy]cin|floxacin|cyclin|penem|bactam|trimox|trimeth|sulfa|nitrofur|metronid|tinidazole|linezolid|tedizolid|aztreonam|[ck]onazole|vir$|colistin|nystatin|amphotericin|rifa/i;
// «Acetaminophen» and «paracetamol» of one row are one drug (live, 2026-12-28)
const once = (l, w) => l.filter((x, i) => !l.slice(0, i).some((y) => meet(subsOf(w(y)), subsOf(w(x)))));
export function fromNotes(asked, secs) {
  // an antiviral of the flu's page was told for her pneumonia, and with no illness in the question the drugs of a pregnant woman's urine were (read through, 2027-01-01)
  const sick = illsOf(asked).length > 0, flu = /\bflu\b|influenza|انفلونزا|فيروس|viral|virus|herpes|هربس|covid|كورونا/i.test(ar(asked)), forIt = (x) => !sick || (ANTI.test(x.w) && (flu || !/vir$/i.test(x.w)) && !OUT_OF.some(([re, no]) => re.test(x.w) && no(illsOf(asked), asked)));
  const gs = groupsOf(asked), want = condsOf(asked), en = !/[\u0600-\u06FF]/.test(asked);
  if (!gs.length) return allergyRow(asked, secs);
  // a drug she takes, with no illness named: only a section that knows this drug («albuterol suits a pregnant woman», for one on carbimazole; exam, 2026-12-29)
  const hers = !sick && !want.length && !allergyOf(asked).any ? subsOf(asked) : new Set();
  if (!sick && !want.length && !hers.size) return '';   // for what? a patient with no illness told of is offered nothing
  const his = (x) => !hers.size || meet(subsOf(x.w), hers) || (!yesOf(asked) && !ANTI.test(x.w));   // «is X fine?» is on X, never on its neighbours
  for (let n = 0; n < secs.length; n++) {
    const d = secs[n], t = `${d.c || ''} ${d.ce || ''} ${d.h || ''} ${d.en || ''}`, title = ar(`${d.h || ''} ${d.en || ''}`);
    if (want.length && !condsOf(t).some((i) => want.includes(i))) continue;
    if (hers.size && !meet(subsOf(`${t} ${d.t}`), hers)) continue;
    if (!gs.every((k) => GROUPS[k][0].test(title))) {
      const r = want.length && !d.k ? rowOf(d, gs) : null, al = allergyOf(asked), g = gs.map((k) => GROUPS[k][2]).join(' and ');
      const ok = r ? r.ds.filter((x) => forIt(x) && his(x) && !notForHer(asked, x.w) && !isAllergen(al, x) && !(al.near && crossOf(al, x.w).length)) : [];
      if (!ok.length) continue;
      // the row as it stands, unless an allergy took a drug out of it
      if (!en && ok.length === r.ds.length) return `- ${r.row} [${n + 1}].`;
      return once(ok, (x) => x.s).map((x) => (en ? `- ${x.s} is an option in ${g}${r.more.length ? ` (${r.more.join(', ')})` : ''} [${n + 1}].` : `- ${x.s} من الخيارات ${gs.map((k) => GROUPS[k][1]).join(' و')}${r.more.length ? ` (${r.more.join('، ')})` : ''} [${n + 1}].`)).join('\n');
    }
    const u = String(d.t || '').split(/\n|(?<=[.؛;])\s+/).find((x) => SAFE.test(ar(x)) && !BAN.test(ar(x)) && found(x).some((y) => !y.cls));
    if (!u) continue;
    const al = allergyOf(asked), ds = Array.from(new Map(found(u).filter((x) => forIt(x) && his(x) && !x.cls && !notForHer(asked, x.w) && !isAllergen(al, x) && !(al.near && crossOf(al, x.w).length)).map((x) => [x.id, u.slice(x.at, x.end)])).values());
    if (!ds.length) continue;
    const g = gs.map((k) => GROUPS[k][en ? 2 : 1]).join(en ? ' and ' : ' و');
    return once(ds, (w) => w).map((w) => (en ? `- ${w} is an option in ${g} [${n + 1}].` : `- ${w} من أدوية الاختيار ${g} [${n + 1}].`)).join('\n');
  }
  return '';
}
/* «Which drug?» is answered by the drug first, not by what is forbidden (owner, 2026-12-24): when the first sentence offers none, a line of
   its own says the ones the answer does offer, with their source */
export function drugFirst(a, asked) {
  const en = !/[\u0600-\u06FF]/.test(asked), al = allergyOf(asked), who = [...groupsOf(asked).map((k) => GROUPS[k][en ? 2 : 1]), ...al.name(en)].join(en ? ' and ' : ' و');
  // what another line of the same answer forbids is not told as an option on top of it (cough syrup for a child of one year, exam, 2026-12-31)
  // «hydralazine if there is no labetalol» does not forbid labetalol: the second choice stood on top of the first (last check, 2027-01-01)
  const no = new Set(String(a).replace(/(?:إذا|اذا|لو) ما (?:في|توفر|كان في|لقينا)\s+(?:ال\S*\s+)?\S+|if (?:there is no|no) \S+(?: is available)?/giu, ' ').split('\n').flatMap((l) => { const ds = found(l), r = rolesOf(l, ds); return ds.filter((d, i) => r[i] === 'ban').map((d) => d.id); }));
  const offers = (l) => { if (isGroupNote(l) || /^(?:انتبه|Note): /.test(l)) return []; const ds = found(l), r = rolesOf(l, ds); return ds.filter((d, i) => !d.cls && !no.has(d.id) && !/^lactam/i.test(d.w) && r[i] !== 'ban' && !isAllergen(al, d) && !(al.fams.has('sulfa') && SULFA_KIN.test(d.w)) && !(al.near && crossOf(al, d.w).length)); };
  const ls = String(a).split('\n').filter((l) => l.trim()), i = ls.findIndex((l) => !/[:：]\**\s*$/.test(l));
  if (i < 0) return a;
  // «he goes to the hospital, and gets it by vein»: a list of drugs on top of that says less than it (an infant of 2 months, 2026-12-27)
  if (/مستشفى|وريدي|طوارئ|hospital|emergency|intravenous/i.test(ls[i])) return a;
  const one = (ls[i].match(/^.*?(?:[.؛;](?=\s|$)|$)/) || [''])[0], ds = found(one), good = offers(one);
  if (good.length && good[0].at === ds.filter((d) => !d.cls)[0].at) return a;
  const l = ls.find((x) => offers(x).length);
  if (!l) return a;
  // it is there already, as a line of its own
  if (/^[^.]{0,160}(?:من الخيارات|options? in)[^.]*\.$/.test(l)) return [l, ...String(a).split('\n').filter((x) => x !== l)].join('\n');
  const n = Array.from(new Set(offers(l).map((d) => (d.w === 'trimoxazole' ? 'TMP-SMX' : d.w[0].toUpperCase() + d.w.slice(1))))), refs = Array.from(new Set(l.match(/\[\d{1,2}\]/g) || [])).join('');
  const say = `${en ? `${n.join(' or ')} ${n.length > 1 ? 'are options' : 'is an option'} in ${who}` : `${n.join(' أو ')} من الخيارات ${who}`}${refs ? ' ' + refs : ''}.`;
  // the sentence may be there already, told again by the code after a cut
  return `${say}\n${String(a).split(say).join('')}`.split('\n').filter((l) => /[\p{L}\p{N}]/u.test(l)).join('\n');
}
// «في دوا ما بينفع…، فما كتبناه» is of no use beside the drug that does suit
export const noNotes = (a) => String(a).split('\n').filter((l) => !NOTE.test(l.trim()) && !NOTE_AL.test(l.trim())).join('\n').trim();
// «Is doxycycline safe in pregnancy?» has its answer in a sourced line that forbids it, or in a «no» or a «yes» that starts it: with no drug left
// to offer, that answer was put aside, and «I found no alternative» came in its place (2026-12-27)
const WHICH1 = /(?<!\p{L})(?:شو|اي|ايش)\s+(?:ال)?(?:انسب|افضل|امن|احسن|دوا|دواء|مضاد|علاج|بديل|نعطي\S*|بنعطي\S*)|\b(?:which|what)\b|\bbest\b/iu;
const YESNO = /(?<!\p{L})(?:ب?[يت]?نفع|ب[يت]?قدر|[يت]قدر|بصير|بزبط|ممكن|امن|مسموح)(?!\p{L})|\b(?:can|may|is|are|safe|should|okay)\b/iu;
export function verdict(q, a) {
  const s = ar(q), ids = new Set(found(q).filter((d) => !d.cls || /nsaid/i.test(d.w)).map((d) => d.id));
  if (!ids.size || !YESNO.test(s) || /جرع|\bdos(?:e|es|age|ing)\b/iu.test(s) || WHICH1.test(s)) return false;
  return String(a).split('\n').some((l) => { if (isGroupNote(l) || /^(?:انتبه|Note): /.test(l) || !/\[\d/.test(l) || UNSAID.test(ar(l))) return false; if (/^[\s*✅❌]*(?:لأ|لا|اه|آه|نعم|no|yes)(?!\p{L})/iu.test(l)) return true; const f = found(l), r = rolesOf(l, f); return f.some((d, i) => ids.has(d.id) && r[i] === 'ban'); });
}
// the reviewer turned the answer round: a drug it forbade is no more forbidden, the drug it chose gave way to another, or the one asked about is
// not in it any more («PTU» in the first trimester became methimazole, 2026-12-27)
/* the reviewer's correction may not lift what is never this patient's (notForHer): «no nitrofurantoin at 39 weeks» came back from it as «it can be
   used when the others fail», with a true quote on pregnancy as a whole (2026-12-30) */
export const lifts = (asked, was, fix) => { const ban = (t) => { const f = found(t), r = rolesOf(t, f); return new Set(f.filter((d, i) => r[i] === 'ban').map((d) => d.id)); }; const now = ban(String(fix || '')); const mine = ban(was); return found(was).some((d) => mine.has(d.id) && notForHer(asked, d.w) && !now.has(d.id)); };
export function turned(q, was, now) {
  const read = (t) => { const o = { ban: new Set(), offer: new Set(), all: new Set() }; String(t).split('\n').forEach((l) => { if (isGroupNote(l)) return; const f = found(l), r = rolesOf(l, f); f.forEach((d, i) => { o.all.add(d.id); if (r[i]) o[r[i]].add(d.id); }); }); return o; };
  const a = read(was), b = read(now), only = (o) => [...o.offer].filter((d) => !o.ban.has(d)), x = only(a), y = only(b);
  return [...a.ban].some((d) => !a.offer.has(d) && b.all.has(d) && !b.ban.has(d)) || (x.length > 0 && y.length > 0 && !x.some((d) => b.offer.has(d))) || found(q).some((d) => a.all.has(d.id) && !b.all.has(d.id));
}
/* «شو بنعطيه؟»: the answer names what to give, and not only what to keep away from (owner, 2026-12-27) */
const PICK = /(?<!\p{L})(?:شو|اي|ايش)\s+(?:هو\s+|هي\s+)?(?:ال)?(?:انسب|افضل|ا?امن|احسن|دوا|دواء|مضاد|علاج|بديل|مسكن|ب?نعطي\S*|ب?ن?عطي\S*|بياخد|ياخد|تاخد)|\b(?:which|what)\s+(?:is\s+)?(?:the\s+)?(?:(?:most\s+)?\w+\s+){0,2}?(?:drugs?|antibiotics?|treatment|medicines?|medications?|options?|alternatives?|agents?|choice|anticoagulants?|painkillers?|analgesics?|diuretics?)\b|\b(?:which|what)\s+(?:should|can|could)\s+(?:we|i|he|she|they|you)\s+(?:give|take|use|prescribe)/iu;
/* «allopurinol or febuxostat in stage 3 CKD: compare»: the drugs are the question's own, so what is left of them with a source is the answer, not «no
   alternative was found» (live, 2026-12-28). What is forbidden to him was cut before this; never with an allergy */
export const ownPair = (q, a) => { const ds = new Set(found(q).filter((d) => !d.cls).map((d) => d.id)), mine = subsOf(q); return ds.size > 1 && !allergyOf(q).any && /مقارن|قارن|فرق|افضل|احسن|ولا|\bcompar\w*|\bdifference|\bversus\b|\bvs\b|\bor\b|\bbetter\b/iu.test(ar(q)) && [...mine].filter((x) => String(a).split('\n').some((l) => /\[\d/.test(l) && meet(subsOf(l), new Set([x])))).length > 1; };
export const asksPick = (q) => (PICK.test(ar(q)) || (asksDrug(q) && isSpecial(q) && !YESNO.test(ar(q)))) && !/جرع|\bdos(?:e|es|age|ing)\b|\bavoid|نتجنب|نبعد/iu.test(ar(q));
const PLAIN = /\bantacids?\b|\bORS\b|oral rehydration|\blaxatives?\b|desensiti[sz]ation|\bLMWH\b|\bIVIG\b|immune fab|\bfab\b|antivenom|antitoxin|charcoal|مضادات الحموضه|محلول (?:ال)?(?:جفاف|اماهه)/iu;
export const names = (a, asked) => offersAny(a, asked) || String(a).split('\n').some((l) => { const x = ar(l); return /\[\d/.test(l) && PLAIN.test(x) && !bans(x); });
// «is X safe for her?», with a drug and a patient: only a sourced yes or no answers it
/* The ban comes first (owner, 2026-12-27: amoxicillin for a severe penicillin allergy was forbidden in the middle of a dose calculation, and cephalexin
   stood as «the suggested treatment»). The drug he was prescribed or asks for, when he is allergic to it or it is of the family next to it in a
   severe allergy: the answer's own line that forbids it goes on top, else one written here, and no other line offers it */
const WANTS = /(?<!\p{L})(?:و?(?:وصف|كتب|انكتب|انوصف|مكتوب|بد[وه]|بدها|جرع|نعطي|بنعطي|بي?نفع|ب?تنفع|ينفع|ب?[يت]?قدر|ب?[ياتن]?اخد|ب?[يت]?صير|مسموح|امن|ممكن|اعطي)\S*)|\b(?:dos(?:e|es|age|ing)|prescribed|give|given|take|can|may|is|safe|wants?|start\w*)\b/giu;
export const isBanLine = (l) => /^⛔ /.test(l);
export function banFirst(q, a) {
  const s = ar(q), al = allergyOf(q), en = !/[\u0600-\u06FF]/.test(q);
  if (!al.any || optionsLike(q)) return a;
  const asked = found(s).filter((d) => { if (d.cls) return false; const cut = Math.max(0, d.at - 50), cue = Array.from(s.slice(cut, d.at).matchAll(WANTS)).pop(); return cue && !(/^و?[اأ]?خد|took|taken/i.test(cue[0]) && roleAt(s, d.at, d.end) !== 'ask') && !/حساس|تحسس|allerg/i.test(s.slice(cut + cue.index, d.at)); });
  const d = asked.find((x) => isAllergen(al, x)) || (al.severe ? asked.find((x) => crossOf(al, x.w).length) : null);
  if (!d) return a;
  // a reader's «beta-lactams» brings the families beside it in too: cephalexin is not «of the same family» as penicillin
  const same = al.ids.has(d.id) || (isAllergen(al, d) && (inFamily(al, d.w) === Array.from(al.fams)[0]));
  if (!same && !al.severe) return a;
  const w = d.w === 'trimoxazole' ? 'Co-trimoxazole' : d.w[0].toUpperCase() + d.w.slice(1), roles = (l) => { const ds = found(l), r = rolesOf(l, ds); return ds.map((x, i) => [x.id === d.id, r[i], x.cls]); };
  let ls = String(a).split('\n');
  const at = ls.findIndex((l) => l.trim() && !/^(?:من الإنترنت:|From the web:)/.test(l)), its = ls.findIndex((l) => isBanLine(l) || (roles(l).some(([me, r]) => me && r === 'ban') && (/\[\d/.test(l) || /^(?:انتبه|Note): /.test(l)) && l.length < 320));
  // a line that offers it, and nothing else, goes
  const offers = (l) => { const r = roles(l); return !/^(?:انتبه|Note): /.test(l) && r.some(([me, x]) => me && x !== 'ban') && !r.some(([me, x, c]) => !me && !c && x !== 'ban') && (/\d\s*(?:mg|g|ملغ|غم)\b/i.test(l) || r.some(([me, x]) => me && x === 'offer') || /مقترح|suggested|العلاج\s*:/i.test(l)); };
  const top = its >= 0 ? ls[its].replace(/^\s*(?:[-•*]|\d+[.)])\s+/, '') : al.hit && /parin$/i.test(w) ? (en ? `⛔ ${w} is not given: he had HIT (heparin-induced thrombocytopenia).` : `⛔ ما بنعطيه ${w}: صار معه HIT من الـ heparin.`) : same
    ? (en ? `⛔ ${w} is not given: the patient has ${al.severe ? 'a severe ' : 'a '}${al.name(true)[0]}, and it is ${al.ids.has(d.id) ? 'the drug itself' : 'of the same family'}.` : `⛔ ما بنعطيه ${w}: عنده ${al.name(false)[0].replace(/^ل/, '')}${al.severe ? ' (شديدة)' : ''}، وهو ${al.ids.has(d.id) ? 'نفس الدوا' : 'من نفس العيلة'}.`)
    : en ? `⛔ ${w} is not given in a severe ${al.name(true)[0]} unless the doctor decides so: the two families are close.` : `⛔ ما بنعطيه ${w} مع ${al.name(false)[0].replace(/^ل/, '')} الشديدة إلا بقرار الطبيب: العيلتين قراب من بعض.`;
  ls = ls.filter((l, i) => i !== its && (i < at || !offers(l)));
  return [...ls.slice(0, Math.max(at, 0)), top, ...ls.slice(Math.max(at, 0))].join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
const optionsLike = (q) => (String(q).match(/(?:^|\s)[a-eA-Eأ-ه][).]\s/g) || []).length > 2;
/* An old patient asked about by name: diphenhydramine at 80 was «a good choice» one time in three, from a page that says only that it makes one
   sleep (owner, 2026-12-27). The answer stands when a source it cites speaks of older adults */
const OLD = /كبار السن|كبير\S* (?:ب?ال)?سن|كبير\S* بالعمر|(?<!\p{L})(?:ال|لل|و)?مسن(?:ه|ين|ات)?(?!\p{L})|(?<!\p{L})(?:ختيار|عجوز)\S*|elderly|geriatric|older (?:adult|patient|people|person)|(?:عمر\S*|\baged?)\s+(?:6[5-9]|[789]\d)(?!\d|\s*(?:شهر|يوم|اسبوع|days?|weeks?|months?))|(?<!\d)(?:6[5-9]|[789]\d)[- ]?(?:years?|yrs?|y\/?o|سن[ةه]|عام)/iu, OLD_SAYS = /elderly|geriatric|older|\bbeers\b|aged|\b65\b|كبار السن|كبير\S* (?:ب?ال)?سن|مسن/iu;
export const isOld = (q) => OLD.test(ar(q)) || OLD.test(q);
export const yesOf = (q) => YESNO.test(ar(q)) && !WHICH1.test(ar(q)) && !/جرع|\bdos(?:e|es|age|ing)\b/iu.test(ar(q)) && found(q).some((d) => !d.cls);
// the part written after the answer forbids the drug he asked about while the answer allows it («it can be used if…», then «not recommended»,
// 2026-12-27): the ban is the answer, and what allowed the drug goes. → the text, or '' when the two agree
const ALLOWS = /(?<!\p{L})(?:و?(?:ب?[يت]?مكن|ممكن|بينفع|بيقدر|بتقدر|مسموح|لا مانع|ما في مانع|بناء على ما سبق|(?:ليس|مش|غير) (?:محظور|ممنوع)\S*))(?!\p{L})|\b(?:can|may|could) (?:be|take|use)\b|\bis (?:safe|suitable|acceptable)\b/iu;
const UNWISE = /(?:ليس من|غير|مش|لا ي|ما ب?ي) ?(?:ال)?(?:مستحسن|ستحسن|نصح|محبذ|فضل)|not (?:advis|recommend)|poor choice/iu;
const NOT_BAN = /(?:ليس|مش|غير) (?:محظور|ممنوع)|not (?:strictly |absolutely )?(?:contraindicated|forbidden)/i;
export function banWins(q, a, more) {
  if (!yesOf(q) || !more) return '';
  const ids = new Set(found(q).filter((d) => !d.cls).map((d) => d.id)), bans = (l) => { const f = found(l), r = rolesOf(l, f); return !NOT_BAN.test(ar(l)) && f.some((d, i) => ids.has(d.id) && (r[i] === 'ban' || UNWISE.test(ar(l)))); };
  const ls = String(a).split('\n'), ok = (l) => ALLOWS.test(ar(l)) && !bans(l);
  if (!String(more).split('\n').some(bans) || ls.some(bans) || !ls.some(ok)) return '';
  const heads = ls.filter((l) => isHead(l)), rest = ls.filter((l) => !isHead(l) && !ok(l));
  return [...heads, ...String(more).split('\n').map((l) => l.replace(HEAD_IN, '')).filter((l) => l.trim()), ...rest].join('\n');
}
const HEAD_IN = /^\s*(?:من الإنترنت|From the web)\s*:\s*/i, isHead = (l) => /^\s*(?:من الإنترنت|From the web)\s*:\s*$/i.test(l);
export const oldSaid = (a, secs) => (String(a).match(/\[(\d{1,2})\]/g) || []).some((r) => { const d = secs[+r.slice(1, -1) - 1]; return d && OLD_SAYS.test(`${d.h} ${d.t}`); });
export const asksSafe = (q) => isSpecial(q) && YESNO.test(ar(q)) && !WHICH1.test(ar(q)) && !/جرع|\bdos(?:e|es|age|ing)\b/iu.test(ar(q)) && found(q).some((d) => !d.cls);
export const illRe = (q) => { const i = illsOf(q)[0]; return i === undefined ? null : ILLS[i]; };
export const isSpecial = (asked) => groupsOf(asked).length > 0 || allergyOf(asked).any;
// a drug offered to a pregnant woman whose sources give its dose and nothing of its safety: said
const SPEAKS = /امن(?:ه|ين)?(?![\p{L}])|الاختيار|الخط الاول|\bsafe(?:ty|ly)?\b|first[- ](?:line|choice)|preferred|drugs? of choice|compatible|acceptable|category [abcdx]\b|fetal|foetal|fetus|foetus/iu;
export function silent(a, groups, secs, asked) {
  if (!groups.includes('preg')) return '';
  const lines = String(a).split('\n');
  const al = allergyOf(asked), l = offered(a, asked).filter((d) => !isAllergen(al, d) && !(al.near && crossOf(al, d.w).length) && !lines.some((x) => LIMIT.test(ar(x)) && partsOf(d).some((w) => spots(x, w).length)) && !secs.some((d2) => unitsOf(cols(d2.t)).some((u) => inGroup(['preg'], d2, u)
    && partsOf(d).some((w) => spots(u, w).some((x) => limited(u, x) || (!TIME[w.toLowerCase()] && SPEAKS.test(ar(u.length < 260 ? u : u.slice(x.at, x.to)))))))));
  // a slide's sentence runs over its lines, and the one before it says whose it is («…predates pregnancy.» «Labetalol … is recommended as first-line»)
  const told = (d) => secs.some((x) => { const ss = String(x.t || '').replace(/\s*\n\s*/g, ' ').split(/(?<=[.؛;•])\s+/); return ss.some((u, i) => u.length < 260 && SPEAKS.test(ar(u)) && partsOf(d).some((w) => !TIME[w.toLowerCase()] && spots(u, w).length) && inGroup(['preg'], x, `${ss[i - 1] || ''} ${u}`)); });
  const rolls = lines.map((x) => { const ds = found(x); return [ds, rolesOf(x, ds)]; }), no = (d) => rolls.some(([ds, r]) => ds.some((y, i) => y.id === d.id && r[i] === 'ban'));   // «not recommended», the answer says itself
  if (l.every((d) => told(d) || no(d))) return '';
  const names = l.filter((d) => !told(d) && !no(d) && !/lactam/i.test(d.w)).map((d) => d.w[0].toUpperCase() + d.w.slice(1)).join(/[\u0600-\u06FF]/.test(asked) ? '، ' : ', ').replace('Trimoxazole', 'TMP-SMX');
  if (!names) return '';
  return /[\u0600-\u06FF]/.test(asked) ? `المصدر ما ذكر تحذيرات الحمل (${names}).` : `The source gives no pregnancy warnings (${names}).`;
}

// what a patient is allergic to stays in an answer only as what it is: named, or forbidden; never offered
const HARD = new RegExp(`${/ممنوع|تجنب|ما بينفع|ما ب?نعطي|ما بتاخد|(?:مش|غير) (?:مناسب|امن)|مضاد استطباب|avoid|contraindicat|should not|do not|not (?:be )?(?:recommended|safe|used|suitable|appropriate|advised)/.source}|${NO_FUS}`, 'i');
const OFFER = /ممكن|(?<!ما )(?<!ما ب)نعطي|البديل|البدايل|البدائل|الخيار|بديل مناسب|يمكن|(?<!not )(?:can|may) be|alternative/i;
// aspirin: another NSAID only when a source says it of this same allergy, in so many words
const ASPIRIN = /(?:aspirin|nsaid|salicylate|اسبرين|مضادات الالتهاب).{0,80}(?:allerg|hypersens|sensitiv|intoleran|induced|exacerbat|حساسي|تحسس)|(?:allerg|hypersens|sensitiv|intoleran|حساسي|تحسس).{0,80}(?:aspirin|nsaid|salicylate|اسبرين|مضادات الالتهاب)/iu;
const TOLERATED = /tolerat|(?:is|are|be|considered) (?:generally )?(?:safe|used|given)|بينفع|بيتحمل|امن/i;
const nsaidOk = (d, secs) => !/aspirin/i.test(d.w) && !d.cls && secs.some((x) => unitsOf(x.t).some((u) => ASPIRIN.test(ar(`${x.h || ''} ${u}`)) && TOLERATED.test(ar(u)) && !HARD.test(ar(u)) && spots(u, d.w).length));

const GIVEN = /^[\s*]*(?:(?:may|can|could|might) (?:still |also )?be (?:given|used|prescribed|considered|tried)|(?:و?(?:ممكن|يمكن|بيقدر|قد))\s+(?:ان\s+)?(?:[يبنت]\S*(?:عط|ستخدم|ستعمل|وخذ|وصف)|استخدام|اعطا))/i;
const ENDS = /[.؛;]\s*(?:\[\d+\]\s*)*$/;
const FOLLOWS = /^\s*(?:[-•*]\s+)?\**(?:و)?(?:ال)?(?:جرعه|مده|لان|ليش|السبب|بياخد|بتاخد|لمده|dose|duration|because|for \d)/i;
// → { a, cut, left: how many suggested drugs stay }
// What a line says of each drug in it: 'ban', 'offer' or ''. One sentence may do both («بنقدر نعطي A، بس نتجنب B»), and a word in brackets
const OF_GONE = /^(\s*(?:[-•*]\s+)?)((?:و?(?:إذا|اذا|لو|في حال)\s[^،,\n]*(?:فع[ّ]?ال|ناجح|مناسب|متوفر|متاح|[تين]نفع|زبط|تنجح|ينجح|مانع)[^،,\n]*[،,]|(?:if|when|where)\s[^,\n]*\b(?:effective|suitable|available|tolerated|appropriate|contraindicated|works?|fails?|an option)\b[^,\n]*,)\s*)/i;
const ofGone = (l) => l.replace(OF_GONE, (m, h, c) => (found(c).length ? m : h));
// is about something else («(ممنوع لو عنده فشل كلوي)»), so it is read around the drug: what follows it, else the last such word before it
const OUT_M = new RegExp(`${HARD.source}|${BAN.source}|بدل(?:ا)?(?![\\p{L}])|instead of|rather than|(?<![\\p{L}])(?:مش|not|without|free of|بدون|بلا|خالي\\p{L}*\\s+من)(?=\\s+(?:الـ?)?\\s*$)`, 'giu');
const IN_M = new RegExp(`${OFFER.source}|${SAFE.source}|ستخد|بناخد|ياخد|نختار|خيار|(?<![a-z])(?:use[ds]?|using|give|choose|take|options?)(?![a-z])`, 'giu');
const JOINS = /(?:^|[\s،,/+(])(?:و|او|or|and|زي|مثل|و?(?:اهمها|منها|خصوصا|خاصه)|including|especially|like|such as|[،,/+:])\s*(?:الـ?\s*|ال)?$|^\s*(?:و|او|or|and)?\s*$/iu;
const CLS = '(?:(?:direct |renin |beta |alpha )*(?:inhibitors?|blockers?|antagonists?)|ACE ?i(?:nhibitors?|s)?|ACE|[A-Z]{2,}s?)';
const CLS_END = new RegExp(`(?:^|[\\s*])${CLS}[\\s*]*$`), CLS_LIST = new RegExp(`^[\\s*]*(?:(?:و|او|or|and)?[\\s*]*(?:الـ?\\s*)?(?:${CLS}[\\s*]*)*[،,]?[\\s*]*)*(?:و|او|or|and)?[\\s*]*(?:الـ?|the)?[\\s*]*$`);
// «لأنه ما بيزيد خطر النزيف» speaks for the drug (2026-12-27: paracetamol, beside warfarin)
const NOHARM = /(?:(?<!\p{L})(?:ما|لا|بدون(?: ما)?)|\b(?:does|do|did|is|are)(?: not|n't)|\bwithout|\bno)\s+(?:ب?[يت]?(?:زيد|سبب|عمل|اثر)\S*|increas\w*|rais\w*|caus\w*|affect\w*)[^،,.؛;]*/giu;
export function rolesOf(l, ds) {
  // «يُمنع استخدام الـ X»: ar() takes the marks out, so the places of the names move with them (2026-12-27: with one mark nothing was folded)
  const marks = /[\u064B-\u0652\u0640]/g, back = (n) => n - (l.slice(0, n).match(marks) || []).length;
  if (l.search(marks) >= 0) { ds = ds.map((d) => ({ ...d, at: back(d.at), end: back(d.end) })); l = l.replace(marks, ''); }
  const x = ar(l).length === l.length ? ar(l) : l, y = x.replace(/\([^()]*\)|\*/g, (m) => ' '.repeat(m.length)), edge = (t) => t.search(/[،,.؛;](?:\s|$)|\n/);
  const last = (t, re) => { let m = null; for (const k of t.matchAll(re)) m = k; return m; };
  return ds.map((d, i) => {
    // «A وB ممنوعين»: over the names joined to it
    let k = i; while (ds[k + 1] && JOINS.test(y.slice(ds[k].end, ds[k + 1].at))) k++;
    const rest = y.slice(ds[k].end, ds[k + 1] ? ds[k + 1].at : y.length), e = edge(rest), after = e < 0 ? rest : rest.slice(0, e);
    // the word before the next drug is the next drug's: «A بس نتجنب B»
    const own0 = ds[k + 1] && e < 0 ? after.replace(/\s(?:و(?=\S)|بس|لكن|ولكن|but|and|or|او)[\s\S]*$/iu, '') : after, own = own0.replace(NOHARM, ' ');
    // «ممنوع في حالات معينة، لكنه خيار متاح للحوامل»: what comes after the «but» is the verdict
    const but = (rest.match(/^[^.؛;\n]*?\s(?:و?لكن\S*|but)\s+([^.؛;\n]*)/i) || [])[1];
    if (but && !ds[k + 1] && new RegExp(`^(?:ممنوع|contraindicated|not (?:safe|recommended)|${NO_FUS})`, 'i').test(but.trim())) return 'ban';
    if (/^-?\s?free(?![a-z])/i.test(own)) return 'ban';
    if (bans(own) || HARM.test(own)) return but && !BAN.test(but) && /خيار|بديل|\boption\b|\bcan be\b/i.test(but) || (but && SAFE.test(but.replace(NOSAFE, ' '))) ? 'offer' : 'ban';
    // back over a list, not into another sentence
    for (let j = i; ; j--) {
      const start = j > 0 ? ds[j - 1].end : 0, gap = y.slice(start, ds[j].at);
      // «يُمنع ACE inhibitors، ARBs، وaliskiren»: a comma between names of a list opens no new sentence
      const cutAt = Math.max(...Array.from(gap.matchAll(/[،,.؛;](?=\s|$)/g)).filter((m) => !(/[،,]/.test(m[0]) && CLS_END.test(gap.slice(0, m.index)) && CLS_LIST.test(gap.slice(m.index + 1)))).map((m) => m.index + 1), -1);
      const near = cutAt < 0 ? gap : gap.slice(cutAt);
      // «if she cannot take labetalol»: a condition, not a ban; but «if allergic: avoid cephalexin» is one, after its colon (2026-12-30)
      if (/(?:اذا|لو|عند وجود|في حال|\bif|\bwhen|in case)(?![\p{L}])[^،,.]*(?:موانع|مانع|تحسس|حساسيه|contraindicat|allerg|intoleran)[^،,.:]*$/iu.test(near)) break;
      const o = last(near, OUT_M), n = last(near, IN_M);
      if (o && (!n || n.index <= o.index + o[0].length || !/[،,.؛;]/.test(near.slice(o.index, n.index)))) { if (!n || n.index < o.index + o[0].length + 14) return 'ban'; }
      if (n) return 'offer';
      // a colon opens a list: «ممنوع: A، B»
      if (j === 0 || !JOINS.test(cutAt < 0 ? gap : near) || /[.؛;](?:\s|$)/.test(gap)) break;
    }
    // «A is still an option», «A خيار مناسب»: said after the name
    return SAFE.test(own.replace(NOSAFE, ' ')) || /^\s*(?:\S+\s+){0,2}?(?:(?:is|are|remains?)\s+(?:still\s+)?(?:[a-z]+\s+){0,3}(?:options?|alternatives?|choices?)(?![a-z])|(?:هو\s+)?(?:خيار|بديل)(?!\p{L}))/iu.test(own) ? 'offer' : '';
  });
}
export function groupGuard(a, groups, secs, own, asked) {
  const al = allergyOf(asked);
  if (!groups.length && !al.any && !illsOf(asked).length) return { a, cut: 0, left: 0, crossed: [] };
  const strict = groups.filter((k) => NEVER[k]).map((k) => GROUPS[k][0]);
  const allows = groups.length ? backer(groups.map((k) => GROUPS[k][0]), secs, own, strict) : Object.assign(() => true, { banned: () => false });
  const allergen = (d) => al.any && isAllergen(al, d) && !(al.fams.has('nsaid') && inFam('nsaid', d.w) && !al.ids.has(d.id) && nsaidOk(d, secs));
  const ill = forIll(asked, secs, a);
  const ofAllergen = (l) => (l.match(/\[\d{1,2}\]/g) || []).some((r) => {
    const t = String((secs[+r.slice(1, -1) - 1] || {}).t || ''), m = l.match(/\d+(?:\.\d+)?(?=\s*(?:mg|ملغ))/i), at = m ? t.search(new RegExp(`(?<![\\d.])${m[0].replace('.', '\\.')}\\s*mg`, 'i')) : -1, d = at < 0 ? null : found(t.slice(0, at)).pop();
    return !!d && isAllergen(al, d);
  });
  // «erythromycin (in pregnancy)», in a guide on children: hers, not this patient's (2026-12-27)
  const hers = (d) => !groups.includes('preg') && secs.some((x) => new RegExp(`${d.w.replace(/[^\p{L}\d -]/gu, '.')}\\s*\\((?:(?:if|in|for|when|during)\\s+)?(?:pregnan|(?:ال|لل|بال)?(?:حامل|حمل))`, 'iu').test(ar(x.t)));
  const ok = (d) => ill(d) && !hers(d) && !notForHer(asked, d.w) && !groups.some((k) => NEVER[k] && NEVER[k](d.w)) && allows(d), mine = new Set(found(`${asked}\n${own}`).map((d) => d.id)), said = subsOf(`${asked}\n${own}`);   // «باراسيتامول» too
  const isMine = (d) => mine.has(d.id) || meet(subsOf(d.w), said);
  // «which of his drugs worsen it?»: what is named is what harms, unless the sentence offers it (2026-12-24)
  const askBan = bans(asked), askHarm = /worsen|exacerbat|aggravat|precipitat|(?<!\p{L})(?:بت|بي|ب)(?:سوء|سيء|سو|ضر|زيد\S* سوء|اذي|أذي)(?!\p{L})/iu.test(asked.trim().split('\n').pop());
  const en = !/[\u0600-\u06FF]/.test(asked), and = en ? ' and ' : ' و', names = groups.map((k) => GROUPS[k][en ? 2 : 1]).join(and), alN = al.name(en).join(and);
  // forbidden there by name or by the source, not only unmentioned
  const never = (d) => notForHer(asked, d.w) || groups.some((k) => NEVER[k] && NEVER[k](d.w)) || allows.banned(d);
  // a severe allergy: the family next to it (crossOf) is taken out of the options, and `cautions` says why
  const crossed = new Set(), cross = (d, l) => al.near && crossOf(al, d.w).length > 0 && !(XTALK.test(ar(l)) && HARD.test(ar(l)));
  // the drugs of a sentence that still stand, as a sentence of its own: those that suit him, then those to keep away from
  const say = (d) => { const w = d.cls || d.w.replace('trimoxazole', 'TMP-SMX'); return /^[a-z]/.test(w) && !d.cls ? w[0].toUpperCase() + w.slice(1) : w; };
  const list = (ds, or) => { const l = Array.from(new Set(ds.map(say))); return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(en ? ', ' : '، ')}${en ? (or ? ' or ' : ' and ') : or ? ' أو ' : ' و'}${l[l.length - 1]}`; };
  // «allergic to sulfa, can he take celecoxib?»: the other drugs of the page are not what he asks for, unless the drug itself is the allergen
  const onOne = al.any && asksSafe(asked) && !found(asked).some((d) => !d.cls && isAllergen(al, d));
  const retold = (s, ds) => {
    // a web page's sentence is not told again as an option: «gentamicin», of newborns there, became a drug for a child's pneumonia (2026-12-25)
    const yes = secs.some((x) => x.k === 'web') || onOne ? [] : ds.filter(({ d, r }) => r !== 'ban' && !(al.fams.has('sulfa') && SULFA_KIN.test(d.w)) && !d.cls && !/^lactam/i.test(d.w) && !allergen(d) && !cross(d, '') && ok(d) && !(isMine(d) && r !== 'offer')).map((x) => x.d), no = ds.filter(({ d, r }) => r === 'ban' && !(al.any && isAllergen(al, d)) && (never(d) || cross(d, ''))).map((x) => x.d);   // not one the sentence only seemed to forbid
    const who = [names, alN].filter(Boolean).join(and), refs = Array.from(new Set(s.match(/\[\d{1,2}\]/g) || [])).join('');
    return [yes.length ? (en ? `${list(yes, true)} ${new Set(yes.map(say)).size > 1 ? 'are options' : 'is an option'} in ${who}` : `${list(yes, true)} من الخيارات ${who}`) : '',
      no.length ? (en ? `${yes.length ? 'avoid' : 'Avoid'} ${list(no)}${yes.length ? '' : ` in ${who}`}` : `بنتجنّب ${list(no)}${yes.length ? '' : ` ${who}`}`) : ''].filter(Boolean).join(en ? '; ' : '، و') + (yes.length || no.length ? `${refs ? ' ' + refs : ''}.` : '');
  };
  let cut = 0, cutAl = 0, cutNo = 0, left = 0, ban = false, gone = false, broken = false;
  // a patient with two diseases, and a drug that has its source for one of them: said by its name, not offered (2026-12-25: «which diuretic
  // suits his swelling?» in heart failure and an eGFR of 26 was left with «a drug … was left out»)
  const half = (d) => { if (groups.length < 2 || !allows.by || never(d) || al.any) return ''; const b = allows.by(d), n = (v) => groups.filter((_, k) => b[k] === v).map((k) => GROUPS[k][en ? 2 : 1]).join(and); return b.includes(true) && b.includes(false) ? (en ? `${say(d)}: the sources give it in ${n(true)}, and none found speaks of it in ${n(false)}, so it is the doctor's decision.` : `${say(d)}: المصادر بتذكره ${n(true)}، وما لقينا مصدر بيحكي عنه ${n(false)}، فالقرار للطبيب.`) : ''; };
  const out = [];
  String(a).split('\n').forEach((l0) => {
    // «إذا لم يكن فعالاً…» was said of the drug cut just before it
    const l = gone ? ofGone(l0) : l0;
    if (NOTE_PREG.test(l.trim())) return;
    if (NOTE_AL.test(l.trim())) { if (alN && l.includes(alN)) cutAl++; if (names && l.includes(names)) cutNo++; return; }
    if (isGroupNote(l)) { cut++; return; }
    if (HALF.test(l)) { out.push(l); return; }
    const all = found(l);
    // «الممنوع:» and the list under it
    if (/[:：]\**\s*$/.test(l) && !all.length) { ban = bans(l); gone = false; out.push(l); return; }
    if (!l.trim()) { ban = false; out.push(l); return; }
    // «Dosage: 125 mg three times a day [2]», whose source gives it for amoxicillin, under another drug's name
    if (!all.length && al.any && hasAmount(l) && ofAllergen(l)) { cut++; cutAl++; return; }
    if (!all.length) { if (!(gone && (FOLLOWS.test(ar(l)) || hasAmount(l)))) {   // its doses under it too: amoxicillin's stayed with no name, for a boy allergic to it (2026-12-27)
 gone = false; out.push(l); } return; }
    let lost = false, open = false;
    const cut0 = cut;
    // «does not belong to the penicillin or cephalosporin classes»: the second of them too
    const notOne = (d, c) => { const ds = found(c); for (let k = ds.findIndex((y) => y.at === d.at); k >= 0; k--) { if (NOT_ONE.test(c.slice(Math.max(0, ds[k].at - 34), ds[k].at).replace(/عيلة|عائلة|مجموعة/g, (w) => ar(w)))) return true; if (!k || !JOINS.test(c.slice(ds[k - 1].end, ds[k].at))) return false; } return false; };
    const roles = rolesOf(l, all), mark = new Map(all.map((d, i) => [`${d.at}`, roles[i]]));
    let at = 0;
    const head = (l.match(/^\s*(?:[-•*]\s+|\d{1,2}[.)]\s+)?/) || [''])[0];
    const pieces = l.slice(head.length).split(CLAUSE), read1 = (c) => {
      at = l.indexOf(c, Math.max(at, head.length));
      const base = at; at += c.length;
      const ds = found(c), role = (d) => mark.get(`${base + d.at}`) || '';
      const was = open; if (/\.\s*(?:\[\d+\]\s*)*$/.test(c)) open = false;   // «Nitrofurantoin…؛ ما بيشتغل على Proteus»
      // the rest of a sentence whose drug went goes with it
      // «…is flucloxacillin [3]. The dosage is 500 mg to 1 g»: the name went and its dose stayed, for a severe penicillin allergy (2026-12-30)
      if (!ds.length) return was || (dropped && (hasAmount(c) || FOLLOWS.test(ar(c)))) ? null : c;
      open = false;
      if (ban) return c;
      const x = ar(c), dosed = hasAmount(c);
      // «حساسية الأسبرين» in the answer names the allergy, and so does the family of it
      // «who has anaphylaxis to penicillin»: his allergy by name, not a drug offered (2026-12-27)
      // «amoxicillin may be given in low-risk allergy, with immunology», under «it is not given» and with the kind of reaction unknown (2026-12-30)
      const given = (d) => al.near && allergen(d) && GIVEN.test(x.slice(d.end, d.end + 45));
      const named = (d) => !given(d) && ((allergen(d) && /(?:allerg\w*|anaphyla\w*|hypersensitiv\w*|reactions?|حساسي\S*|تحسس\S*)[\s*]+(?:(?:to|من|ل|لل|ضد|تجاه)[\s*]+)?(?:the |ال(?:ـ)?\s*)?\**$/i.test(x.slice(Math.max(0, d.at - 45), d.at))) || (al.ids.has(d.id) || d.cls || isMine(d)) && !dosed && (role(d) !== 'offer' || ALLERGIC.test(x.slice(Math.max(0, d.at - 25), d.end + 14))));
      // «لكنه بيضل خطر على اللي عندهم حساسية NSAIDs»: the rest of what was said of the drug that went
      if (was && /^(?:لكن|بس |كون|لان|حيث|but |because )/i.test(x.trim()) && ds.every((d) => named(d) && role(d) !== 'ban')) { open = !/\.\s*(?:\[\d+\]\s*)*$/.test(c); return null; }
      // the family itself, offered after a severe allergy or said to have no cross-reactivity, goes as its drugs do
      const near = al.near && NOX.test(x) ? ds.filter((d) => crossOf(al, d.w).length && !allergen(d)) : [];
      if (near.length) { near.forEach((d) => crossed.add(d.w)); lost = true; open = !/\.\s*(?:\[\d+\]\s*)*$/.test(c); return null; }
      const sick = ds.filter((d) => given(d) || role(d) !== 'ban' && !notOne(d, c) && (d.cls && cross(d, c) && !allergen(d) ? role(d) === 'offer' || NOX.test(x) || !(XTALK.test(x) || ALLERGIC.test(x) || bans(c)) : (allergen(d) || (!d.cls && cross(d, l))) && !named(d)));
      if (!sick.length && bans(c) && !ds.some((d) => role(d) === 'offer')) return c;
      const safe = SAFE.test(ar(c).replace(NOSAFE, ' ')) || (!askHarm && groups.length > 0 && GROUPS[groups[0]][0].test(ar(c)));
      // «تأكد من حساسية السيفالوسبورين» offers nothing
      // and neither does «it is not a β-lactam»
      const told = (d) => (d.cls && role(d) !== 'offer' && ALLERGIC.test(x.slice(Math.max(0, d.at - 40), d.at))) || notOne(d, c);
      // «she takes warfarin for a valve, and warfarin is forbidden in pregnancy»: her own drug, forbidden in the same breath. The whole warning went with its first name (2027-01-01)
      const barred = (d) => isMine(d) && role(d) !== 'offer' && ds.some((y) => y.id === d.id && role(y) === 'ban') && !ds.some((y) => y.id === d.id && role(y) === 'offer');
      const bad = ds.filter((d) => sick.includes(d) || (role(d) !== 'ban' && !barred(d) && !told(d) && !(isMine(d) ? !safe : (askBan || (askHarm && role(d) !== 'offer')) && !safe) && !(al.any && isAllergen(al, d)) && !ok(d)));
      left += ds.length - bad.length - ds.filter((d) => !bad.includes(d) && ((isMine(d) && !safe) || role(d) === 'ban')).length;
      if (!bad.length) return c;
      sick.forEach((d) => { if (allergen(d)) cutAl++; else crossed.add(d.w); });
      const rest = bad.filter((d) => !sick.includes(d)), no = rest.filter(never);
      if (no.length) cutNo++;
      if (rest.length > no.length) cut++;
      lost = true;
      if (ds.every((d) => bad.includes(d) || (role(d) === '' && named(d)))) { open = !/\.\s*(?:\[\d+\]\s*)*$/.test(c); return null; }
      // «Aztreonam is known to have the least cross-allergenicity»: with its subject gone, the rest would be said of the drug before it
      { const f = bad.reduce((m, y) => (y.at < m.at ? y : m)); if (!ds.some((y) => y.at < f.at) && !JOINS.test(c.slice(f.end, (ds.find((y) => y.at > f.at) || { at: f.end }).at)) && /^\s*(?:\([^)]*\)\s*)?(?:is|are|was|has|have|can|may|does|should|could|will|اله|الها|هو|هي|بي\S+|بت\S+|ما بي\S+|يعتبر|تعتبر|يعد)(?!\p{L})/iu.test(ar(c.slice(f.end)))) { open = !/\.\s*(?:\[\d+\]\s*)*$/.test(c); return null; } }
      // «Nitrofurantoin أو TMP-SMX»: only the one with no source
      return bad.sort((x, y) => y.at - x.at).reduce((s, d) => {
        const pre = s.slice(0, d.at).replace(/(?:\s*(?:أو|او|or|and|و|\/|\+)\s*)?(?:الـ?\s*)?$/iu, '').replace(ds.some((y) => y.at > d.at && !bad.includes(y)) ? /$^/ : /[,،]?\s*(?<![\p{L}])(?:such as|like|including|for example|e\.g\.,?|زي|مثل|متل)\s*$/iu, ''), post = s.slice(d.end).replace(/^\s*\([^)]*\)/, '').replace(ITS_DOSE, '');
        return ds.some((y) => y.at < d.at && !bad.includes(y)) ? pre + post : (pre.trim() ? pre + ' ' : pre) + post.replace(/^\s*(?:أو|او|or|and|و|\/|\+)\s*/iu, '');
      }, c);
    };
    let dropped = false;
    const res = pieces.map((c) => { const r = read1(c); if (found(c).length) dropped = r === null; return r; });
    if (!lost) { gone = false; out.push(l); return; }
    // a sentence that lost something is not patched: what still stands in it is said again, whole (owner, 2026-12-24)
    const whole = [];
    let named2 = true;   // all that went from the line is said by its name (half)
    for (let i = 0, from = head.length; i < pieces.length;) {
      let k = i; while (k < pieces.length - 1 && !ENDS.test(pieces[k])) k++;
      const was = pieces.slice(i, k + 1), to = l.indexOf(pieces[k], from) + pieces[k].length, same = was.every((c, j) => res[i + j] === c);
      const ds = all.filter((d, j) => d.at >= from && d.at < to && roles[j] !== 'ban' && !d.cls && !isMine(d) && !ok(d)), h = same ? '' : ds.map(half).filter(Boolean).join(' ');
      if (!same) { broken = true; if (!h) named2 = false; }
      whole.push(same ? was.join(' ') : h || retold(l.slice(from, to), all.map((d, j) => ({ d, r: roles[j] })).filter(({ d }) => d.at >= from && d.at < to)));
      from = to; i = k + 1;
    }
    if (named2) cut = cut0;
    let x = ofGone(mend(whole.filter(Boolean).join(' '), false));
    if (!x.replace(/\[\d{1,2}\]|[\s.،,]/g, '')) x = '';
    // with every drug of the line gone, its dose, or a piece no source is named for, says nothing
    if (!found(x).length && (hasAmount(x) || !/\[\d/.test(x))) x = '';
    // «إذا المريض عنده حساسية خفيفة» with nothing after it
    if (/^(?:و|ف)?(?:في حال|اذا|لو |if |when |in case)/i.test(ar(x)) && !CLAUSE.test(x)) x = '';
    gone = !found(x).length;
    if (!x || /[:：]\**\s*$/.test(x)) return;
    const refs = Array.from(new Set(l.match(/\[\d{1,2}\]/g) || [])).filter((r) => !x.includes(r)).join('');
    if (refs) x = HALF.test(x) ? x.replace(/\.$/, ` ${refs}.`) : `${x} ${refs}`;
    x = x.replace(/(\[\d{1,2}\])(?:\s*\1)+/g, '$1');
    x = x.replace(/(?<!\p{L})(هي|هم|هو|هن)\s+(?:و|أو|او)\s*(?=(?:الـ?\s*)?[A-Z])/gu, '$1 ').replace(/(?<!\p{L})(الـ)(?:\s+الـ)+(?!\p{L})/gu, '$1');   // «المسموحة هي و Nitrofurantoin»
    x = x.replace(/,?\s+(?:when|where|if|because|since|as)\s+(?:is|are|was|were)\b[^.,;\n[]*?(?=\s*(?:[.,;[]|$))/gi, '');   // its drug went
    // the first of two options went: «التهاب بول، أو Nitrofurantoin» starts its list there
    { const m = x.match(/[،,]\s+(?:أو|او|or)\s+/i); if (m && !found(x.slice(0, m.index)).length && found(x.slice(m.index)).length) x = `${x.slice(0, m.index)}: ${x.slice(m.index + m[0].length)}`; }
    // «في حالات الحساسية الشديدة، رغم أن…»: the middle, what to do, was cut
    if (/^(?:في حالات?|in (?:cases?|patients))\s[^،,]*[،,]\s*(?:رغم|مع ان|although|though|even)/i.test(ar(x.trim()))) return;
    // «Since this involves a pregnant patient [8]» with its other half cut
    if (/^(?:since|because|as|given that|بما ا?أ?ن|لانه?|لأنه?)\s/i.test(x.trim()) && !found(x).length && !/[,،]/.test(x)) return;
    if (l.includes(MINE) && !x.includes(MINE)) x += ' ' + MINE;
    out.push(head + x);
  });
  if (!cut && !cutAl && !cutNo && !crossed.size && !broken) return { a, cut, left, crossed: [] };
  // a title with nothing left under it
  const kept = out.filter((l, i) => !(/[:：]\**\s*$/.test(l) && !out.slice(i + 1).some((x) => x.trim() && !/[:：]\**\s*$/.test(x))));
  const unfit = [cutAl ? alN : '', cutNo ? names : ''].filter(Boolean).join(and);
  return { a: [kept.join('\n').replace(/\n{3,}/g, '\n\n').trim(),
    unfit ? (en ? `A drug that does not suit ${unfit} was left out.` : `في دوا ما بينفع ${unfit}، فما كتبناه.`) : '',
    cut && names ? (en ? `A drug with no source that speaks of ${names} was left out.` : `في دوا ما لقينا مصدر بيحكي عنه ${names}، فما كتبناه.`) : ''].filter(Boolean).join('\n'), cut: cut + cutAl + cutNo, left, broken, crossed: Array.from(crossed) };
}
