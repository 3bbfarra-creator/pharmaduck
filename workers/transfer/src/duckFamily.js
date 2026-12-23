// The families of drugs, and what a patient is allergic to (owner, 2026-12-22: «الحساسية من أي دوا أو عيلة بتمنع الدوا نفسه وعيلته كبديل»).
// Used by duckGroup.js.
import { drugsOf, one, SAME, subsOf } from './duckNames.js';

export const ar = (s) => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

// key: [how the family itself is written (after ar()), its members by name, what it is called]
export const FAMS = {
  pen: [/penicillins?|بنس[يل]*ين(?:ات)?/i, /cillin|clavulan|amoxiclav|augmentin|tazobactam|sulbactam/i, 'البنسلين', 'penicillin'],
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
  [`${A}موكسيسيلين|${A}موكسيسلين`, 'amoxicillin'], [`${A}مبيسيلين`, 'ampicillin'],
  ['Keflex|كيفلكس|سيفالكسين', 'cephalexin'], ['Rocephin|سيفترياكسون', 'ceftriaxone'], ['Zinnat|سيفوروكسيم', 'cefuroxime'],
  ['Cipro(?:bay)?|سيبروفلوكساسين|سيبرو', 'ciprofloxacin'], ['ليفوفلوكساسين', 'levofloxacin'], ['موكسيفلوكساسين', 'moxifloxacin'],
  ['Zithromax|[اأ]زيثروم[اي]*سين', 'azithromycin'], [`Klacid|كلاريثروم[اي]*سين`, 'clarithromycin'], [`[اإ]ريثروم[اي]*سين`, 'erythromycin'],
  ['Macrobid|Macrodantin|نيتروفورانتوين', 'nitrofurantoin'], ['Gantrisin', 'sulfisoxazole'], ['Monurol|فوسفوم[اي]*سين', 'fosfomycin'],
  [`${A}سبرين|ASA|acetylsalicylic acid`, 'aspirin'], [`Brufen|Advil|Motrin|Nurofen|${A}يبوبروفين|بروفين`, 'ibuprofen'], ['Voltaren|ديكلوفيناك|فولتارين', 'diclofenac'], ['نابروكسين', 'naproxen'],
  // Arabic spellings nobody can list one by one: by the ending of the family
  ['تر[اي]*ميث[اوي]*بريم[-–\\s]*(?:و\\s*)?(?:ال)?سلفا\\p{L}+', 'trimoxazole'], ['تر[اي]*ميث[اوي]*بريم', 'trimethoprim'], ['سلفا\\p{L}{5,}', 'sulfamethoxazole'],
  ['سيف(?!الوسبور)\\p{L}{2,}(?:ين|يم|ون|ام)', 'cefuroxime'], ['\\p{L}{2,}سيل+ين', 'amoxicillin'], ['\\p{L}{2,}فلوكساسين', 'ciprofloxacin'], ['(?!\\p{L}*بروستا)\\p{L}{2,}س[اي]+كلين', 'doxycycline'], ['\\p{L}{3,}بروفين', 'ibuprofen'],
  ['دابسون', 'dapsone'], ['بريماكين', 'primaquine'], ['methylene blue', 'methylene blue'],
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
  ...drugsOf(s).filter((d) => subsOf(d.w).size).map((d) => ({ ...d, id: idOf(d.w) })),
].sort((a, b) => a.at - b.at).filter((d, i, l) => !l.some((x, k) => k !== i && x.at <= d.at && x.end >= d.end && (x.end - x.at > d.end - d.at || k < i)));
// a combination is each of its parts
export const partsOf = (d) => (/trimoxazole/i.test(d.w) ? ['trimethoprim', 'sulfamethoxazole'] : [d.w]);

/* ---------- allergies ---------- */
export const ALLERGIC = /حساسي|تحسس|متحسس|allerg|hypersensitiv|anaphyla/i;
const NO = /(?:^|\s)(?:ما (?:عند|مع|في)\S*|ما\s*ب\S*|بدون|بلا|no|not|without|denies|non)(?:\s+(?:known|اي|any|drug|history of))*\s*$/i;
const AFTER = /(?:حساسي\p{L}*|(?:ت|ب?ت?ت|ب?ي?ت|م)?تحسس\p{L}*|(?:allerg(?:y|ies|ic)|hypersensitiv\p{L}*|anaphyla\p{L}*)(?:\s+reactions?)?\s+(?:to|from|with|من(?!\s*قبل)|عال?|علي|ل(?=ل)))/giu;
const BEFORE = /((?:[\w/-]+\s+(?:and|or)\s+)?[\w/-]+(?:\s+(?:drugs?|antibiotics?|class))?)[\s-]+(?:allerg|hypersensitiv|anaphyla|induced asthma|sensitive asthma|exacerbated)/giu;
const AR_BEFORE = /(\S+(?:\s+و\s*\S+)?)\s+(?:ب(?:ي|ت)?(?:عمل|سبب)\S*\s+(?:ل\S+\s+)?|عند\S*\s+(?:منه\S*\s+)?|(?:صار|بيصير|بصير)\S*\s+(?:مع\S+\s+)?)(?:حساسي|تحسس|anaphyla)/giu;
const STOP = /[،,.؟?\n؛:()]|\s(?:و|ف)?(?:شو|هل|ممكن|بينفع|بتنفع|بد\S*|مع|معها|معه|عند\S*|حامل|بقدر|بيقدر|بتقدر|(?:ب)?نعطي\S*|قديش|ايش|what|can|which|who|with|for|but|has|needs?|is|asks?|suitable|safe|treatment)(?=\s|$)/iu;
// how bad it was: an adjective in the allergy's own words («التهاب شديد وحساسية خفيفة» is not one), or what it did to him, right after it
const SEVERE = /(?<!(?:مش|مو|غير|ليست|not|non)[\s-]*)(?:شديد|قوي[هة]?(?!\p{L})|خطير|severe|serious|life.?threat)/iu;
const SHOCK = /صدم|anaphyla|ضيق\S* (?:ب?ال)?(?:نفس|تنفس)|تورم|انتفاخ|اختناق|angio-?o?edema|swelling|short(?:ness)? of breath|dyspn|bronchospasm|hypotension/i;
const PART = /[،,؛;.؟?!\n]|\s(?:و(?:مع|عند)\S*|مع\S*|and|with|but|has)\s/giu;
function severeAt(s, at, end) {
  let from = 0; for (const m of s.slice(0, at).matchAll(PART)) from = m.index + m[0].length;
  const own = s.slice(from, end), rest = s.slice(end, end + 70), k = rest.search(new RegExp(PART.source, 'iu'));
  return SEVERE.test(own + (k < 0 ? rest : rest.slice(0, k))) || SHOCK.test(own + rest);
}
// → [{ id, w }] drugs and [{ fam }] families the patient of the question is allergic to
export function allergyOf(q) {
  const s = ar(q), ids = new Set(), fams = new Set(), names = [];
  let severe = false;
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
    if (ids.size + fams.size > was) severe = severe || severeAt(s, m.index, m.index + m[0].length);
  }
  for (const re of [BEFORE, AR_BEFORE]) for (const m of s.matchAll(re)) if (!NO.test(s.slice(Math.max(0, m.index - 30), m.index)) && !/^(?:no|non|not|without)\b/i.test(m[1])) { read(m[1], false); if (ids.size + fams.size) severe = severe || severeAt(s, m.index, m.index + m[0].length); }
  return { ids, fams, severe, any: ids.size + fams.size > 0, name: (en) => [...Array.from(fams).map((k) => (en ? `${FAMS[k][3]} allergy` : `لحساسية ${FAMS[k][2]}`)), ...(fams.size ? [] : names.map((n) => (en ? `${n} allergy` : `لحساسية الـ ${n}`)))] };
}
// the drug itself or one of its family; a member of another family is not («penicillin» and a cephalosporin)
export const isAllergen = (al, d) => al.ids.has(d.id) || Array.from(al.fams).some((k) => inFam(k, d.w));
// close enough for a warning, not a ban
const CROSS = { pen: ['ceph', 'penem'], ceph: ['pen', 'penem'], penem: ['pen', 'ceph'] };
export const crossFams = (al) => Array.from(al.fams).filter((k) => CROSS[k]);
export const crossOf = (al, w) => Array.from(al.fams).filter((k) => (CROSS[k] || []).some((x) => inFam(x, w)));
