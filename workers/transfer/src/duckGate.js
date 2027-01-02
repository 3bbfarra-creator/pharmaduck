// The last gate (owner, 2027-01-01): every drug an answer offers is held against the patient's card, after all that wrote, reviewed and changed it.
// It stops only what the code already knows to be wrong for him (BARS: one line a rule); what it does not know stays as it was written
// («لا تسوي خيار اسأل الصيدلي», his words). The whole table of drugs is duckTable.js: its 'no' rows stop a drug after BARS, and its other rows only add a line under the answer.
//   barOf(d, who, al) → the rule that stops this drug for this patient, or null · gate(q, about, a, src, chk) → { a, src, chk } or null, nothing to stop
import { allergyOf, ar, found, idOf, inFam, isAllergen } from './duckFamily.js';
import { HAS } from './duckCard.js';
import { groupsOf, isOld, rolesOf } from './duckGroup.js';
import { ageMonths, badKidney, harmful, nearTerm, secOf, valvePreg } from './duckKeep.js';
import { crOf } from './duckRow.js';
import { ROWS, srcOf } from './duckTable.js';
import { hasAmount } from './duckDose.js';
import { digits } from './duckTrust.js';

const has = (g) => (w) => w.g.includes(g), late = (w) => w.g.includes('preg') && (w.wk >= 20 || w.mo >= 6 || nearTerm(w.s));
const nsaid = (d) => inFam('nsaid', d.w) && !/aspirin/i.test(d.w), re = (x) => (d) => x.test(d.w);
// a blood thinner he takes, by its name or by what it does; a stent or a valve has aspirin beside it on purpose, so aspirin is stopped only without them
export const THIN = /(?:اخ[دذ]\S*|ماشي\S* علي|(?<!\p{L})علي(?!\p{L})|ستعمل\S*|ستخدم\S*|(?<!\p{L})مع(?!\p{L})|\b(?:takes?|taking|is on|on|with)\b)\s+(?:[^\s.؟?]+\s+){0,3}?(?:[^\s.؟?]*(?:warfarin|xaban|dabigatran|enoxaparin|heparin)|(?:ال)?(?:مميع|مسيل|سيوله)(?!\s+(?:ال|لل)?بلغم)|(?:an?\s+)?(?:blood thinner|anticoagulant))/iu, HEART = /دعام|شبكي|صمام|stent|valve|\bacs\b|\bpci\b/i;
// said of somebody in general, in words the lists of patients do not have (2027-01-02)
const kidneys = (s) => badKidney(s) || /فشل\s+(?:ب?ال)?كل(?:وي|ي|يه|ى)|(?:kidney|renal) failure/iu.test(ar(s)), HEARTF = /(?:قصور|فشل|ضعف)\s+(?:(?:ب|في\s+)?(?:ال)?عضله?\s+)?(?:ب?ال)?قلب|heart failure/iu, LASTM = /(?:اخر|الثلث)\s+(?:3|تلات\S*|ثلاث\S*|الاخير|الثالث|التالت)\s*(?:شهور|اشهر|شهر)?|(?:third|last|3rd)\s+trimester/iu;
// [which drug, for whom, the source's id in duckKeep.js ('' = his own word or the site's notes), why in Arabic, why in English]
export const BARS = [
  [(d, w) => !!harmful(`${d.w} ${w.p}`) && !/statin$/i.test(d.w) && !(/warfarin/i.test(d.w) && valvePreg(`warfarin ${w.s}`)), has('preg'), (d, w) => harmful(`${d.w} ${w.p}`).src, 'بيضر الجنين بالحمل', 'it harms the baby in pregnancy'],
  [(d, w) => /statin$/i.test(d.w) && !/nystatin/i.test(d.w) && !!harmful(`${d.w} ${w.p}`), has('preg'), 'w-statp', 'أغلب الحوامل بيوقفوا الـ statins', 'most pregnant patients stop statins'],
  [nsaid, late, 'w-nsp', 'بعد الأسبوع 20 من الحمل، الـ NSAIDs بتضر كلى الجنين وقلبه', 'past week 20 of pregnancy, NSAIDs harm the baby\'s kidneys and heart'],
  [re(/nitrofur|macrobid/i), (w) => w.g.includes('preg') && nearTerm(w.s), 'w-utip', 'ممنوع قريب الولادة', 'it is contraindicated near the birth'],
  [nsaid, (w) => kidneys(w.s), 'w-beers2', 'مع ضعف الكلى الشديد، الـ NSAIDs بتزيد الكلى سوء', 'in severe kidney disease, NSAIDs make the kidneys worse'],
  [re(/^metformin/i), (w) => kidneys(w.s), '', 'مع ضعف الكلى الشديد بيتراكم وممكن يعمل lactic acidosis', 'in severe kidney disease it accumulates and may cause lactic acidosis'],
  [(d) => nsaid(d) || /glitazone$/i.test(d.w), has('hf'), (d) => (nsaid(d) ? 'w-hfn' : ''), 'مع قصور القلب بيحبس السوائل وبيزيده سوء', 'in heart failure it holds fluid back and makes it worse'],
  [re(/nitrofur|dapsone|primaquine|tafenoquine|rasburicase|pegloticase|methylene blue/i), has('g6pd'), '', 'مع نقص G6PD بيكسّر كريات الدم', 'in G6PD deficiency it breaks the red cells down'],
  [re(/^(?:aspirin|acetylsalicylic)/i), (w) => (w.g.includes('child') || (w.m != null && w.m < 192)) && !/kawasaki|كاواساكي/i.test(w.s), '', 'عند الأطفال ممكن يعمل Reye\'s syndrome', 'in children it may cause Reye\'s syndrome'],
  [nsaid, (w) => THIN.test(ar(w.s)), '', 'مع مميّع الدم بيزيد خطر النزيف كتير', 'with a blood thinner it raises the risk of bleeding a lot'],
  [re(/^(?:aspirin|acetylsalicylic)/i), (w) => THIN.test(ar(w.s)) && !HEART.test(ar(w.s)), '', 'مع مميّع الدم بيزيد خطر النزيف كتير', 'with a blood thinner it raises the risk of bleeding a lot'],
  [re(/^codeine/i), (w) => w.m != null && w.m < 144 && /كحه|سعال|cough/i.test(w.s), 'w-cough', 'للكحة ممنوع تحت عمر 12 سنة', 'for a cough it is not used under 12 years'],
];
const whoOf = (about) => { const s = ar(digits(about)), n = (x) => { const m = s.match(x); return m ? +m[1] : 0; }, M = ['اول', 'ثاني', 'ثالث', 'رابع', 'خامس', 'سادس', 'سابع', 'ثامن', 'تاسع'], k = M.findIndex((w) => new RegExp(`شهر\\S*\\s*(?:ال)?${w.replace('ث', '[ثت]')}`).test(s));
  const r = { s: about, p: 'حامل', g: [...new Set([...groupsOf(about), ...(HEARTF.test(s) ? ['hf'] : [])])], m: ageMonths(about), wk: (LASTM.test(s) ? 30 : 0) || n(/(?:اسبوع|week)\S*\s*(\d{1,2})/i) || n(/(\d{1,2})\s*(?:weeks?|اسبوع|اسابيع)/i), mo: k >= 0 ? k + 1 : n(/شهر\S*\s*(?:ال)?(\d)(?!\d)/) };
  // for the table: a clearance, told or from the stage, and an age that is the patient's own, not the baby's of a mother
  const kid = r.g.includes('renal') || /ckd|كلي|كلوي|renal|kidney/i.test(s); r.dial = /غسيل|dialysis|esrd|end[- ]stage renal|ديلزه/i.test(s); const st = kid && +((s.match(/(?:stage|مرحله|ckd)\s*(?:ckd\s*)?(?:g)?([3-5])/i) || [])[1] || 0);
  r.cr = crOf(about) || (r.dial || st === 5 ? 10 : st === 4 || (kid && kidneys(about)) ? 25 : st === 3 ? 45 : null);
  // «2 days after starting haloperidol» is no newborn: under two years it takes a word for a baby
  r.own = ((r.g.includes('lact') || r.g.includes('preg')) && r.m < 120) || (r.m < 24 && !/(?<!\p{L})(?:و|ل|لل|ال)*(?:طفل|رضيع|مولود|بيبي|عمر|ابني|بنتي|حديث)|\b(?:infant|bab(?:y|ies)|newborn|neonat\w*|child|toddler|boy|girl)\b|(?:day|week|month)s?[- ]old/iu.test(s)) ? null : r.m; r.a = s; return r; };
/* ---------- the table ---------- */
const BAD_LIVER = /child[- ]?(?:pugh)?\s*(?:class\s*)?c(?![a-z])|decompensated (?:cirrhosis|liver)|(?:severe|advanced) (?:hepatic|liver)|liver failure|فشل\s+(?:ب?ال)?كبد|كبد\S*\s+(?:شديد|متقدم)/i;
// told of him, and not denied or asked about as what the drug does: «ما عنده ربو», «هل بيسبب ربو؟»
const NOT_HIS = /(?:(?<!\p{L})(?:ما (?:عند|مع|في)\S*|بدون|مش|ب[يت]?سبب\S*|ب[يت]?عمل\S*|ب[يت]?زيد\S*)|\b(?:no|not|without|denies|causes?|induces?|risk of))\s+(?:\S+\s+){0,2}$/iu;
const told = (s, re) => (re.source ? Array.from(s.matchAll(new RegExp(re.source, 'giu'))).some((m) => !NOT_HIS.test(s.slice(Math.max(0, m.index - 40), m.index))) : re.test(s));
const WHO = {
  renal: (w) => w.cr != null || w.g.includes('renal'), liver: has('liver'), liverC: (w) => w.g.includes('liver') && BAD_LIVER.test(w.a), liverBC: (w) => w.g.includes('liver') && (BAD_LIVER.test(w.a) || /child[- ]?(?:pugh)?\s*(?:class\s*)?b(?![a-z])/i.test(w.a)),
  hf: has('hf'), lact: has('lact'), preg: has('preg'), old: (w) => isOld(w.s) || w.own >= 780,
  t1: (w) => w.g.includes('preg') && ((w.wk > 3 && w.wk < 14) || (w.mo > 0 && w.mo < 4) || /first trimester|early pregnancy|(?:اول|الثلث الاول|بدايه?)\s*(?:3|ثلاث\S*|تلات\S*)?\s*(?:شهور|اشهر|(?:ب?ال)?حمل)|الثلث الاول/i.test(w.a)),
  t23: (w) => w.g.includes('preg') && (w.wk > 13 || w.mo > 3 || /(?:second|2nd) trimester|الثلث ال[تث]اني/i.test(w.a)),
  angle: (w) => told(w.a, /(?:angle[- ]closure|closed[- ]angle|narrow[- ]angle)|(?:مغلق|ضيق)\S* (?:ال)?زاويه|زاويه (?:ال)?(?:مغلق|ضيق)/iu), glaucoma: (w) => told(w.a, HAS.find((x) => x[0] === 'glaucoma')[1]) && !/open[- ]angle|مفتوح/i.test(w.a),
  dementia: (w) => /dementia|alzheimer|خرف|زهايمر/i.test(w.a), prim: (w) => /primary prevention|وقايه|prevent/i.test(w.a) && !/secondary|ثانوي|جلط|stroke|\bmi\b|stent|دعام/i.test(w.a),
};
export const isWho = (k, w) => {
  if (k.includes('+')) return k.split('+').every((x) => isWho(x, w));
  const n = k.match(/^(m|cr)(?:([<>])(\d+)|(\d+)-(\d+))$/);
  if (n) { const v = n[1] === 'm' ? w.own : w.cr; return v != null && (n[2] === '<' ? v < +n[3] : n[2] === '>' ? v > +n[3] : v >= +n[4] && v <= +n[5]); }
  if (WHO[k]) return !!WHO[k](w);
  const h = HAS.find((x) => x[0] === k); return !!h && told(w.a, h[1]);
};
let INDEX = null;
const rowsOf = (d) => { if (!INDEX) { INDEX = new Map(); ROWS.forEach((x) => x[2].split(' ').forEach((n) => { const id = idOf(n.split(':')[0]); INDEX.set(id, [...(INDEX.get(id) || []), [x, n]]); })); } return INDEX.get(d.id) || []; };
// an answer that already says it needs no second line
const CAREFUL = /انتبه|مش خيار|حسب الحاله|depends on the case|بحذر|حذر|نتجنب|تجنب|ممنوع|مش (?:اول|افضل|مناسب)|ما بينتصح|ما بينفع|راقب|مراقبه|اسال|caution|careful|avoid|contraindicat|not (?:recommended|a first)|monitor|ask (?:first|whether)|(?:اذا|لو|if) .{0,25}(?:حساسي|allerg|sensitiv)/i;
const ABOUT = [[/^(?:cr|renal)/, /كلي|كلوي|renal|kidney|crcl|gfr|clearance/i], [/^liver/, /كبد|liver|hepatic|child|cirrhosis/i], [/^old/, /كبار|مسن|ختيار|elderly|older|beers/i], [/^(?:preg|t1|t23)/, /حمل|حامل|جنين|pregnan|fetal|trimester/i], [/^lact/, /رضاع|رضيع|مرضع|ترضع|breast|lactat|infant/i], [/^m/, /طفل|اطفال|عمر|سنه|سنين|شهر|child|age|year|infant/i], [/^hf/, HEARTF], [/^asthma/, /ربو|asthma|aspirin|nsaid/i], [/^qt/, /qt/i], [/^(?:angle|glaucoma)/, /glaucoma|جلوكوما|العين/i]];
// two doses in one reply looked like a contradiction (owner, 2027-01-02): the higher one the answer gives him, with how often and whose it is
// (the slides', or a page's of the web), to be told beside the label's. Only from lines on this drug alone
const slideDose = (ls, ids, d, [lv, k, , , en], src, asked) => {
  const mg = lv === 'dose' && en.match(/(\d[\d.]*) mg(?!\/)/); if (!mg || !src.length) return null;
  const site = (l) => { const c = [...l.matchAll(/\[(\d+)\]/g)].map((m) => src.find((x) => x.n === +m[1])), t = c.length ? c : src; return t.length > 0 && t.every((x) => x && (!x.k || x.k === 'lib')); };
  const mine = ls.filter((l, i) => !TOLD.test(l) && (ids[i].length ? ids[i].every((x) => x === d.id) : asked)), c = (ABOUT.find(([x]) => x.test(k)) || [])[1], on = mine.filter((l) => c && c.test(ar(l)));
  const all = (on.length ? on : mine).flatMap((l) => [...l.replace(/\*/g, '').matchAll(/(\d[\d.]*)\s*(?:mg|ملغ)(?![\p{L}/])(?:\s+(?:(?:مرة(?: وحدة| واحدة)?|مرتين|\S+ مرات)\s+(?:باليوم|يومياً?)|مرة واحدة يومياً?|كل\s+\d+\s+ساع\p{L}+|(?:once|twice) (?:daily|a day)|every \d+ hours))?/gu)].map((m) => [m[0].trim(), m[1], site(l)])).filter((m) => +m[1] > +mg[1]);
  return all.length && new Set(all.map((m) => +m[1])).size === 1 ? { t: all.map((m) => m[0]).sort((x, y) => y.length - x.length)[0], site: all.every((m) => m[2]) } : null; };
const said = (ls, [lv, k, , , en]) => { const mg = lv === 'dose' && en.match(/(\d[\d.]*) mg/); if (mg) return new RegExp(`(?<![\\d.])${mg[1].replace('.', '\\.')}(?:\\s*[-–]\\s*\\d+)?\\s*\\**(?:mg|ملغ|ملجم|مجم|مغ|ملي ?غرام)`, 'i').test(ls.join('\n')); const c = (ABOUT.find(([x]) => x.test(k)) || [])[1] || (HAS.find((x) => x[0] === k) || [])[1]; return !!c && ls.some((l) => { const s = ar(l); return c.test(s) && (lv === 'dose' || CAREFUL.test(s)); }); };
// a question with no patient told, in general («بنفع نعطي ايبوبروفين لحد بياخد مميع؟», the owner's own, 2027-01-01): the gate reads it too when it asks
// whether a drug is given, and not why, how it works, or which of two
const WHYQ = /(?<!\p{L})(?:متي|ليش|ليه|لماذا|اليه|الي[هة]|كيف ب?[يت]|اشرح|قارن|مقارن\S*|(?:ال)?فرق|شو يعني|تعريف|تصنيف)(?!\p{L})|\b(?:why|when|explain|compar\w*|difference|versus|vs|mechanism|define|classif\w*)\b/iu;
const GIVEQ = /(?<!\p{L})(?:ب?[يتن]?نفع(?:وا?|ش)?|[بيتنا]*(?:قدر|اخد|اخذ|عطي|ستخدم|ستعمل|وصف|صرف)\S*|ممكن|عادي|بصير|[بيت]*صير|مسموح|امن\S?|ممنوع|يجوز|بضر|[بيت]*ضر|خطر|ينفع)(?!\p{L})|\b(?:can|could|may|safe|give|given|take|use|allowed|okay|ok|contraindicated)\b/iu;
export const openQ = (q) => String(q).length < 260 && GIVEQ.test(ar(q)) && !WHYQ.test(ar(q));
export function barOf(d, who, al = allergyOf(who.s)) {
  if (d.cls) return null;
  if (al.any && isAllergen(al, d)) return { d, src: '', ar: `بسبب ${al.name(false)[0].replace(/^ل/, '')}${al.severe ? ' الشديدة' : ''}`, en: `because of the ${al.severe ? 'severe ' : ''}${al.name(true)[0]}` };
  const b = BARS.find(([x, w]) => w(who) && x(d, who));
  if (b) return { d, src: typeof b[2] === 'function' ? b[2](d, who) : b[2], ar: b[3], en: b[4] };
  const t = rowsOf(d).find(([x]) => x[0] === 'no' && isWho(x[1], who));
  return t ? { d, src: srcOf(...t), ar: t[0][3], en: t[0][4] } : null;
}
// said of another time or another patient: «بعد الولادة بيرجع», «لو مش حامل»
const OTHER = /بعد (?:ال)?ولاد|(?:مش|غير) (?:ال)?حامل|after (?:delivery|birth)|postpartum|not pregnant|non-pregnant/i;
const TOLD = /^\s*(?:[-•*]\s+)?\**(?:انتبه|Note|تذكير)\s*:|^⚠️|^⛔/, YES = /^\s*\**(?:نعم|اه|ايوا|اكيد|طبعا|yes|sure|ب?[يتن]?نفع|ممكن|عادي|مسموح|ب[يتن]?قدر\S*|بصير|[يت]مكن\S*|it (?:can|may) be|(?:he|she|you|they) (?:can|may)(?! not))(?!\p{L})/iu,
  IFTAKES = /(?:اذا|لو|if)\s+[^.؟?\n]{0,30}?(?:ب[يت]اخ[دذ]\S*|ماشي\S* علي|takes|is (?:on|taking))\s*(?:ال\S?\s*)?$/iu, ASKS = /(?<!\p{L})(?:ب?[يتن]?نفع(?:وا?|ش)?|[بيتن]*(?:قدر|اخد|عطي|ستخدم|ستعمل|مشي|كمل)\S*|ممكن|عادي|بصير|قديش|جرع\S*|كم)(?!\p{L})|\b(?:can|may|should|safe|dose|okay|how much|give|take)\b/iu;
// a yes on a drug the table calls «nf» (not first, or only under a condition): the condition stands first and the yes goes (owner, 2027-01-02: «نعم، valproate 500 mg» to a
// pregnant woman, with the line «انتبه» under it). NFHARD = the row's own words lean against it; the other rows only say what it depends on. Nothing else is cut
const NFHARD = /only when|not recommend|does not recommend|rules it out|avoid|birth defects|harms? the baby|heart defects|baby's (?:hearing|bone)|must not|not (?:to )?(?:use|take) it|not in pregnancy|not (?:a|the) (?:first|best)|not first|not where we start|not started|no dose is|comes first|contraindicated in (?:pregnancy|myasthenia|liver cirrhosis|hepatic coma)|preferred|choice is better|choose another|in general not|stain the teeth|safer painkillers/i,
  NFSOFT = /accepted|breastfeeding is stopped|not breastfeed|when the baby|unstable|moderate or severe symptoms|moderate to severe|dose is halved|ruled out when|for trichomoniasis|check the ECG|daily use|patches|on its own:|a low weekly dose/i;
// and the other way: «بنفع ibuprofen لمريض ربو؟» came out a flat «لأ» (live, 2027-01-02) where the label only asks a question first. NFCARE = the rows that let it be given with care:
// a no for that one reason, to a patient with nothing else told, opens on the row too. Every other no stands
const NFCARE = /ask first|caution|with care|accepted|check the type|ECG|adjusted to/i, NFBAN = /breastfeeding is stopped|contraindicated (?!$)(?!on its own)/i;
const NOWORD = /^(\s*\**)(?:لأ|لا|كلا|no|nope)(?!\p{L})\**[\s،,.:!؛;]*(?:(?:ما|مش)\s+[^\s،,.]+[\s،,.]*)?(?:(?:لأن|لان|عشان|because|since)\s*)?/iu;
const YESWORD = /^(\s*\**)(?:نعم|ن?عم|آه|اه|أه|أيوه|ايوه|أيوا|ايوا|أكيد|اكيد|طبعاً?|أجل|yes|yeah|yep|sure|of course|certainly|okay|ok|ب?[يتن]{0,2}نفع|ممكن|عادي|مسموح|آمن[ةه]?|امن[ةه]?|safe|ب[يتن]?قدر\S*|بصير|بيصير|[يت]مكن\S*|it (?:can|may) be (?:given|used|taken)|(?:he|she|you|they|we|it) (?:can|may)(?! not|not))(?!\p{L})\**[\s،,.:!؛;]*/iu;
const FORBIDQ = /ممنوع|خطر|[بيت]*ضر(?!\p{L})|بضر|[بيت]سبب|[بيت]عمل(?!\p{L})|[بيت]زيد|contraindicat|harm|danger|cause|unsafe|risk|[وا]قف|\bstop|switch/iu, HARMS = /ممنوع|خطر|يضر|بضر|تشوه|يسبب|ما ب|مش |غير |لا |contraindicat|harm|danger|not |avoid|never|unsafe/iu, FINE = /(?<!\p{L})(?:ب?[يتن]{1,2}نفع|امن[هة]?|مسموح|ب[يت]نعطي|ب[يت]نوخذ|ب[يت]نستخدم)(?!\p{L})|\b(?:can|may) be (?:given|used|taken)|\b(?:is|are) (?:safe|fine|okay|allowed)/iu;
const SENT = /(?<=(?<!\b[A-Z])[.؟!؛;](?:\s*\[\d+\])*)\s+/;
// the first line without its yes: a sentence that says nothing more goes too
const noYes = (l) => { let [s0, ...rest] = l.split(SENT); s0 = s0.replace(NOWORD, '$1'); for (let i = 0; i < 3 && YESWORD.test(s0); i++) s0 = s0.replace(YESWORD, '$1'); const w = s0.replace(/\[\d+\]/g, '').match(/\p{L}+/gu) || [];
  if (!w.length || (!hasAmount(s0) && !/^\s*\**(?:بس|لكن|but|only)(?!\p{L})/iu.test(s0) && !CAREFUL.test(ar(s0)) && !/[:：]\s*$/.test(s0) && w.length < 9)) s0 = ''; return [s0 && !/[\u0600-\u06FF]/.test(s0) ? s0.replace(/^(\s*\**)([a-z])(?=[a-z]* )/, (m, a, b) => a + b.toUpperCase()) : s0, ...rest].filter(Boolean).join(' ').trim(); };
export function gate(q, about, a0, src = [], chk = null) {
  const a = String(a0 || ''), who = whoOf(`${about || ''} ${q}`), al = allergyOf(who.s);
  if (!a || !(who.g.length || al.any || kidneys(who.s) || who.m != null || THIN.test(ar(who.s)) || [...new Set(ROWS.map((x) => x[1]))].some((k) => isWho(k, who)))) return null;
  const hit = new Map(), says = new Set(), en = !/[\u0600-\u06FF]/.test(q), add = (b) => { if (!hit.has(b.d.id)) hit.set(b.d.id, b); };
  const read = (l) => { const ds = found(l), r = rolesOf(l, ds); return ds.map((d, i) => { const his = IFTAKES.test(ar(l.slice(0, d.at))); return { d, r: his ? 'ban' : r[i], his, b: his ? null : barOf(d, who, al) }; }); };
  const ls = a.split('\n'), rows = ls.map(read);
  rows.flat().forEach((x) => { if (x.b && x.r === 'ban') says.add(x.d.id); });
  // what he asks about by name: «بنفع ibuprofen؟» answered «نعم، 400 mg كل 6 ساعات», with no name in it
  const asked = ASKS.test(ar(q)) ? found(q).filter((d, i, t) => !/(?:(?:حساسي|تحسس)\S*|allerg\w*|anaphyla\w*|صار مع\S+|بد[اي]?ل\S*|بديل\S*|instead of|alternative\w*|(?<!\p{L})و?(?:ب[يت]اخ[دذ]|اخ[دذ]ت?|ماشي\S*|بيستعمل|بتستعمل)|\b(?:took|takes|is on|on))[^،,.؟?]*$/iu.test(ar(q).slice(0, d.at)) && t.length < 3) : [], asks = asked.map((d) => barOf(d, who, al)).filter(Boolean);
  // «بنفع ibuprofen؟» on rivaroxaban opened «نعم، في تداخل…» (live, 2027-01-01): forbidden further down, and a yes to whoever reads the first word. Unless it opens on a no, the stop stands first
  const open = ar(ls.find((l) => l.trim() && !/^⚠️/.test(l)) || '');
  if (/^⛔/.test(open) || (!YES.test(open) && asks.every((b) => says.has(b.d.id)))) asks.length = 0; else asks.forEach((b) => says.delete(b.d.id));
  const mine = asks;
  const leadOf = () => {
    const l0 = ls.find((l) => l.trim() && !/^⚠️/.test(l)) || '', s0 = l0.split(SENT)[0], o = ar(s0), qa = ar(q);
    if (NOWORD.test(s0) && asked.length === 1 && found(q).length === 1 && !al.any && !mine.length && GIVEQ.test(qa) && !FORBIDQ.test(qa) && !WHYQ.test(qa) && !barOf(asked[0], who, al) && read(s0).every((x) => x.d.id === asked[0].id) && !/ممنوع|contraindicat|(?<!\p{L})(?:شديد|حاد|نوب[هة])|severe|acute|attack/iu.test(`${qa} ${ar(a)}`)) {
      const ts = rowsOf(asked[0]).filter(([x]) => isWho(x[1], who)), [x] = ts[0] || [], top = x && ((ABOUT.find(([y]) => y.test(x[1])) || [])[1] || (HAS.find((y) => y[0] === x[1]) || [])[1]);
      if (ts.length === 1 && x[0] === 'nf' && NFCARE.test(x[4]) && (/^ask first/.test(x[4]) || !NFBAN.test(x[4])) && top && top.test(o) && !CAREFUL.test(ar(s0.replace(NOWORD, '')))) return [{ d: asked[0], t: ts[0], hard: false }];
      return [];
    }
    if (mine.length || !asked.length || !GIVEQ.test(qa) || FORBIDQ.test(qa.replace(/\b(?:in|with|for)\b.*$/i, '')) || WHYQ.test(qa) || OTHER.test(o) || !(YESWORD.test(s0) ? !HARMS.test(o) : FINE.test(o) && !HARMS.test(o) && !CAREFUL.test(o))) return [];
    const on = asked.filter((d) => !d.cls && !barOf(d, who, al)).map((d) => { const ts = rowsOf(d).filter(([x]) => x[0] === 'nf' && isWho(x[1], who)).map((t) => ({ d, t, hard: NFHARD.test(t[0][4]) && !NFSOFT.test(t[0][4]) })); return ts.find((x) => x.hard) || ts[0]; }).filter((x) => x && (x.hard || !said([s0], x.t[0])));
    const named = read(s0).filter((x) => !x.d.cls).map((x) => x.d.id);   // «نعم، lamotrigine» when he asked about two
    return named.length && !on.some((x) => named.includes(x.d.id)) ? [] : on.slice(0, 2);
  };
  const keep = []; let gone = false;
  ls.forEach((l, k) => {
    const bad = (x) => x.b && x.r !== 'ban' && !OTHER.test(ar(l)) && (says.has(x.d.id) ? x.r === 'offer' && hasAmount(l) : x.r === 'offer' || hasAmount(l)), named = rows[k].some((x) => !x.d.cls);
    if (TOLD.test(l)) { gone = false; keep.push([l, k]); return; }
    if (!named && ((gone && hasAmount(l)) || (mine.length && l.trim() && !/طبيب|دكتور|doctor|طوارئ|emergency/i.test(ar(l))))) return;   // its dose, and how it is taken, under its name
    if (mine.length && YES.test(ar(l)) && !rows[k].some((x) => !x.b && x.r === 'offer')) { const rest = l.split(SENT).slice(1).filter((s) => !hasAmount(s) && !read(s).some(bad)).join(' '); if (rest) keep.push([rest, k]); return; }
    gone = false;
    if (mine.length && YES.test(ar(l))) l = l.replace(/^(\s*\**)[^\s،,.:!]+[\s،,.:!]*/u, '$1');
    if (!rows[k].some(bad)) { keep.push([l, k]); return; }
    rows[k].filter(bad).forEach((x) => add(x.b));
    const head = (l.match(/^\s*(?:[-•*]\s+|\d{1,2}[.)]\s+)?/) || [''])[0];
    const left = l.slice(head.length).split(SENT).map((s) => {
      const r = read(s), b = r.filter((x) => x.b && x.r !== 'ban'), ok = r.filter((x) => !x.b && !x.d.cls && x.r !== 'ban');
      if (!b.length) return !r.length && hasAmount(s) && !ok.length ? '' : s;
      if (!ok.length) return r.some((x) => x.r === 'ban') ? s.split(/(?<=[،,])\s+/).filter((c) => !read(c).some((x) => x.b && x.r !== 'ban')).join(' ') : '';
      // «paracetamol أو ibuprofen»: the other one stays
      const cs = s.split(/(?<=[،,])\s+/), left = cs.length > 1 ? cs.filter((c) => { const y = read(c).filter((x) => !x.d.cls); return !y.length || y.some((x) => !x.b || x.r === 'ban'); }).join(' ') : s;
      return b.reduce((t, x) => t.replace(new RegExp(`(?:\\s*(?:[،,/]|(?<!\\p{L})(?:أو|او|or|and)(?!\\p{L}))\\s*(?:(?:أو|او|or|and)\\s+)?|(?<!\\p{L})و)?(?:الـ?\\s*)?\\**${x.d.w.replace(/[^\p{L}\d]/gu, '.')}\\**(?:\\s*\\([^)]*\\))?(?:\\s*\\d+(?:[.-]\\d+)?\\s*(?:mg|ملغ)(?:\\s*كل\\s*\\d+\\S*(?:\\s*ساع\\S+)?)?)?`, 'giu'), ''), left).replace(/(^|[:：]\s*)(?:[،,/]|أو|or)\s+/u, '$1').replace(/[،,]\s*$/, '');
    }).filter((s) => /[\p{L}]/u.test(s.replace(/\[\d+\]/g, ''))).join(' ').trim();
    if (left) keep.push([head + left, k]); else gone = true;
  });
  mine.forEach(add);
  const bs = [...hit.values()].filter((b) => !says.has(b.d.id));
  const lead = leadOf();
  // the table's other rows: a line under the answer, two at most, for a drug it offers or he asks about
  const seen = new Set([...rows.flat().filter((x) => x.b || x.r === 'ban').map((x) => x.d.id), ...lead.map((x) => x.d.id)]), tips = [];
  [...rows.flatMap((r, k) => r.filter((x) => x.r === 'offer' || hasAmount(ls[k])).map((x) => x.d)), ...asked].forEach((d) => { if (d.cls || seen.has(d.id) || barOf(d, who, al)) return; seen.add(d.id);
    const t = rowsOf(d).find(([x]) => x[0] !== 'no' && !(x[0] === 'dose' && who.dial) && isWho(x[1], who) && !said(ls, x) && !ls.some((l) => l.includes(x[3]) || l.includes(x[4]))); if (t) tips.push({ d, t, two: slideDose(ls, rows.map((r) => r.filter((x) => !x.d.cls).map((x) => x.d.id)), d, t[0], src, asked.some((x) => x.id === d.id) || rows.flat().every((x) => x.d.cls || x.d.id === d.id)) }); });
  tips.sort((x, y) => (x.t[0][0] === 'dose') - (y.t[0][0] === 'dose')); tips.length = Math.min(tips.length, 2);
  if (!bs.length && !tips.length && !lead.length && keep.length === ls.length && keep.every(([l], k) => l === ls[k])) return null;
  const out = [...src], nOf = (i) => { const sec = i && secOf(i); if (!sec) return ''; const at = out.find((d) => d.i === i); if (at) return ` [${at.n}]`; out.push({ n: out.length + 1, i, k: sec.k || 'web', h: sec.h, s: sec.s, r: '', c: '', ...(sec.url ? { url: sec.url } : {}) }); return ` [${out.length}]`; };
  const name = (d) => (/trimoxazole/i.test(d.w) ? 'Co-trimoxazole' : /amoxiclav/i.test(d.w) ? 'Amoxicillin/clavulanate' : d.w[0].toUpperCase() + d.w.slice(1));
  const top = bs.map((b) => [en ? `⛔ ${name(b.d)} is not given here: ${b.en}${nOf(b.src)}.` : `⛔ الـ ${name(b.d)} ما بينعطى هون: ${b.ar}${nOf(b.src)}.`, b.src ? 'ok' : '']);
  lead.forEach(({ d, hard, t: [x, n] }) => top.push([en ? `${name(d)} ${hard ? 'is not a first choice here' : 'depends on the case here'}: ${x[4]}${nOf(srcOf(x, n))}.` : `الـ ${name(d)} ${hard ? 'مش خيار أول هون' : 'حسب الحالة'}: ${x[3]}${nOf(srcOf(x, n))}.`, 'ok']));
  const body = keep.filter(([l], i) => l.trim() || (i && keep[i - 1][0].trim())), first = body.findIndex(([l]) => l.trim() && !/^⚠️/.test(l)), at = first < 0 ? body.length : first, old = (chk && chk.lines) || [];
  if (lead.length && first >= 0) { const l = noYes(body[first][0]); if (l) body[first] = [l, body[first][1]]; else body.splice(first, 1); }
  const all = [...body.slice(0, at).map(([l, k]) => [l, old[k] || '']), ...top, ...body.slice(at).map(([l, k]) => [l, old[k] || '']), ...tips.map(({ d, two, t: [x, n] }) => [two ? (en ? `Note: two doses of ${name(d)}: ${two.t} by ${two.site ? 'the slides' : 'the source above'}; by the international references (US label): ${x[4]}${nOf(srcOf(x, n))}.` : `انتبه: في رقمين لجرعة الـ ${name(d)}: ${two.t} حسب ${two.site ? 'السلايدات' : 'المصدر اللي فوق'}، وحسب المراجع العالمية (النشرة الأمريكية): ${x[3]}${nOf(srcOf(x, n))}.`) : en ? `Note: ${name(d)}: ${x[4]}${nOf(srcOf(x, n))}.` : `انتبه: الـ ${name(d)}: ${x[3]}${nOf(srcOf(x, n))}.`, 'ok'])];
  return { a: all.map(([l]) => l).join('\n').trim(), src: out, chk: chk ? { ...chk, lines: all.map(([, c]) => c) } : chk, cut: bs.map((b) => b.d.w) };
}
