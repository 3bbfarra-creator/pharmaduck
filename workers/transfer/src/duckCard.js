// The patient's card (owner, 2027-01-01: «اه ابنيه عالتجريبي»): what the student said of the patient, read once by code and kept for the whole talk, above the chat, where he can
// take a fact off or add one. Every question, search and check gets it, so «شو البديل؟» is about this patient whatever its wording. It replaces looking back over
// the talk's last turns (patientOf in duckFollow.js, which stays for a request with no card). No name is kept, and it lives in the chat, not on the server.
//   fill(card, q)     → the card after this message: the same one, with more in it, a new one for another patient, or an earlier one's, when it goes back to him
//   prev, id          → the other patients of the talk, each with his own card, the last one left at the end, and his number in it (2027-01-02; duckWho.js)
//   sayCard(card)     → its facts as a sentence that every check of a patient reads (groupsOf, allergyOf, weightOf, crOf, ageDays)
//   chipsOf(card, en) → [{ k, t }] for the page · drop(card, k) → without that fact
//   need(card, q)     → what is asked before a dose that hangs on it, { f, ask, quick } or null · answered(card, q) → its reply, read
import { allergyOf, ar, FAMS, found, isAllergen } from './duckFamily.js';
import { groupsOf, isSpecial } from './duckGroup.js';
import { ageMonths, badKidney, LONGQT } from './duckKeep.js';
import { crOf } from './duckRow.js';
import { digits } from './duckTrust.js';
import { weightOf } from './duckWeight.js';
import { optionsOf } from './duckParts.js';
import { apart, asOne, isRel, KIN_OF, refer, saidWho } from './duckWho.js';

const PERSON = /(?<!\p{L})و?(?:مريض|مريضه|شاب|شابه|زبون|زبونه|مراهق|مراهقه|امراه|شخص|كهل|مسن|مسنه|واحد|وحده|رجل|رجال|زلمه|شب|صبيه|بنت|ست|ختيار\S*|عجوز|حامل|مرضع|طفل|طفله|رضيع|رضيعه|مولود|سيده|عامل|عامله|طالب|طالبه|ولد|مزارع|مزارعه|معلم|معلمه|موظف|موظفه|سواق|رياضي|لاعب|امي|ابوي|ابني|بنتي|اخوي|اختي|جدي|ستي|سيدي|زوجي|جوزي|مرتي|زوجتي|جاري|جارتي|خالتي|عمتي|عمي|خالي|صاحبي|صاحبتي|صديقي|صديقتي)(?!\p{L})|\b(?:an?|my|the|this)\s+(?:[\w-]+\s+){0,4}?(?:patient|man|woman|lady|boy|girl|child|infant|baby|mother|father|son|daughter|wife|husband)\b|(?<![a-z])(?:male|female)(?![a-z])|\b\d{1,3}\s*-?\s*(?:y\/?o|yo|years?[- ]old|yrs?[- ]old|months?[- ]old)\b/iu;
/* One case after another (owner, 2027-01-01: «لو الطالب بيحل اسئلة مرضى ورا بعض شو بصير»): a wrong allergy kept and a real one lost both harm, so the
   rules here are for both ways (item 320). NEXT: he says it is another one. NOUN: a person not met yet. DEF: the one in hand. */
const ORD = '(?:ال)?(?:[تث]اني|[تث]انيه|[تث]ال[تث]|[تث]ال[تث]ه|رابع|رابعه|خامس|خامسه|سادس|سادسه|سابع|سابعه|[تث]امن|[تث]امنه|تاسع|تاسعه|عاشر|عاشره|اخر|اخري|جديد|جديده|تالي|تاليه|غيره|غيرها|\\d{1,2})';
const NEXT = new RegExp(`(?<!\\p{L})و?(?:ال|لل|ل)?(?:مريض|مريضه|حاله|سؤال|كيس|case)\\s*(?:رقم|number|no\\.?|#)?\\s*${ORD}(?![\\p{L}\\d])(?!\\s*(?:سن|شهر|اسبوع|يوم|year|kg|كيلو))|\\b(?:another|next|new|second|third|fourth|fifth|different|other)\\s+(?:patient|case|question|one)\\b|\\b(?:patient|case|question|q)\\s*(?:no\\.?|number|#)?\\s*\\d{1,2}(?!\\s*(?:year|y\\/o|kg|month|week))\\b|^\\s*(?:q|س)?\\s*\\d{1,2}\\s*[).:\\-/]\\s`, 'iu');
const SAME = /نفس (?:ال)?(?:مريض|حاله|مريضه|شخص)|same (?:patient|case|man|woman)|صار(?:ت)? عمر/i, COND = /(?<!\p{L})(?:و|ف)?(?:لو|اذا|طلع\S*|فرضا|افترض\S*)(?!\p{L})|\b(?:if|suppose|what if|turns out)\b/iu;
const FIX = /^\s*(?:لا|لاء|عفوا|sorry|no|actually)(?![\p{L}])(?!\s+يعاني)|(?<!\p{L})(?:قصدي|غلطت|بالاصح|اقصد|تصحيح|مش \d)(?!\p{L})|\b(?:i mean|correction|not \d)\b/iu;
const NOUN = /^(?:[^\p{L}]*(?:طيب|طب|هلا|هسا|بس|في|فيه|عندي|عنا|اجاني|اجا|اجت|عن|و|لو)\s+)*[^\p{L}]*و?(?:واحد|وحده)\s+(?=(?:معه|معها|عنده|عندها|عمر|وزن|ب[يت]|اخ[دذ]|صار|كان|مصاب|حامل))|(?<!\p{L})(?:و|ل)?(?:مريض|مريضه|رجل|رجال|زلمه|شب|شاب|شابه|زبون|زبونه|ولد|عجوز|ختيار|ختياره|مراهق|مراهقه|امراه|شخص|سيد|حاله|كهل|مسن|مسنه|صبيه|بنت|ست|طفل|طفله|رضيع|رضيعه|مولود|سيده|عامل|عامله|طالب|طالبه|مزارع|مزارعه|معلم|معلمه|موظف|موظفه|سواق|رياضي|لاعب)(?!\p{L})|\b(?:an?)\s+(?:[\w-]+\s+){0,4}?(?:patient|man|woman|lady|boy|girl|child|infant|baby)\b|(?<![a-z])(?:male|female)(?![a-z])|\b\d{1,3}\s*-?\s*(?:y\/?o|yo|years?[- ]old|yrs?[- ]old|months?[- ]old)\b/iu;
const HE = /(?<!\p{L})و?(?:هو|هي)\s+(?:مريض|مريضه|حامل|رجل|طفل|بنت|ست)|\b(?:he|she)(?:'s| is)\b|(?<!و)(?<!\p{L})(?:كمان|برضو|ايضا|also)(?!\p{L})/iu, DEF = /(?<!\p{L})(?:و|ل|ب)?(?:ال|لل|هال|هاي ال|هاد ال)(?:مريض|مريضه|طفل|طفله|رجل|ست|بنت|شب|رضيع|حامل)(?!\p{L})|\b(?:the|this|that)\s+(?:[\w-]+\s+){0,2}?(?:patient|man|woman|lady|boy|girl|child|infant|baby)\b|\b(?:he|she|his|her)\b/iu;
// a whole case told at once, «رجل عمره 66 معه ضغط ونقرس وصار عنده…» (the three talks, 2027-01-01: he was taken for the pregnant woman before him): a person not met
// yet with his age, whatever «he», «the patient» or «also» comes after it
const fresh = (s, f) => { const m = NOUN.exec(s); return !!m && f.age != null && !HE.test(s.slice(0, m.index + m[0].length + 1)) && !DEF.test(s.slice(0, m.index + m[0].length)); };
// the family, and «my father»: another one than the last, unless the card's story already speaks of him
const KIN = /(?<!\p{L})و?(?:امي|ابوي|ابني|بنتي|اخوي|اختي|جدي|ستي|سيدي|زوجي|جوزي|مرتي|زوجتي|جاري|جارتي|خالتي|عمتي|عمي|خالي|صاحبي|صاحبتي|صديقي|صديقتي)(?!\p{L})|\bmy\s+(?:father|mother|dad|mom|son|daughter|wife|husband|brother|sister|friend|uncle|aunt|grandfather|grandmother|neighbou?r)\b/iu;
// «كم مريض بيصير معه هيك؟», «عطيني مثال مريض»: nobody. «34F», «Mrs K, 48,» : somebody
const bareQ = (q) => String(q || '').replace(/(?<!\p{L})(?:كم|مثال|مثل|[أاإ]ي|ل?كل|ل[أا]ي)\s+(?:مريض|حال[ةه]|شخص|واحد)\p{L}*/gu, ' ').replace(/(\p{L}{3,})\s+(?:واحد|وحد[ةه])(?!\p{L})/gu, (m, w) => (/^(?:طيب|هلأ|هلا|هسا|عندي|عنا|[اإ]جاني|[اإ]جا|[اإ]جت|شفت|بالنسبة)$/u.test(w) ? m : w)).replace(/\b(\d{2})\s?-?\s?([MF])\b/g, (_, n, x) => `${n}-year-old ${x === 'F' ? 'female' : 'male'}`)
  .replace(/\b(Mr|Mrs|Ms|Miss)\.?\s+[A-Z]\w*\.?,?\s+(?:is\s+)?(?:an?\s+)?(\d{1,3})(?=[\s,.-])(?!\s*-?\s*year)/g, (_, t, n) => `a ${n}-year-old ${t === 'Mr' ? 'male' : 'female'}`).replace(/^\s*patient\s*:/i, 'a patient:');
const SEX = (s) => (/(?<!\p{L})و?(?:ال|لل)?(?:مريضه|بنت|ست|صبيه|سيده|حامل|مرضع|امراه|طفله|رضيعه|عامله|امي|ستي|مرتي|زوجتي|اختي|بنتي)(?!\p{L})|عمرها|\b(?:female|woman|lady|girl|she|her)\b/iu.test(s) ? 'f' : /(?<!\p{L})و?(?:ال)?(?:رجل|زلمه|شب|ولد|ابوي|سيدي|جدي|جوزي|زوجي|اخوي|ابني)(?!\p{L})|عمره(?!ا)|\b(?:male|man|gentleman|boy|he|his)\b/iu.test(s) ? 'm' : '');
const LEAD = /^\s*(?:طيب|طب|و|اذا|لو|بس|يعني|what if|and|but|if|so)(?!\p{L})|^\s*و(?=\p{L})/iu;
// a study question says «حامل» too: «شو المضادات الآمنة للحامل؟», «ليش ممنوع للأطفال؟». That is no patient to keep
const GENERAL = /(?<!\p{L})(?:لل?(?:حامل|حوامل|اطفال|مرضع|مرضعات|طفل)|عند (?:ال)?(?:حوامل|اطفال|حامل|مرضي)|مرضي|بالحمل|بالرضاعه|الحوامل|الاطفال|المرضي)(?!\p{L})|\b(?:in|during|for)\s+(?:pregnancy|breastfeeding|children|pregnant women|patients)\b/iu;
const STUDY = /(?<!\p{L})(?:اشرح\S*|شرح|اليه|تصنيف\S*|تعريف|عرف\S*|شو يعني|شو هو|شو هي|الفرق|قارن\S*|لخص\S*|ملخص|كويز|شابتر|محاضره|سلايد\S*|جدول|بطاقات|برزنتيشن)(?!\p{L})|^\s*\/|\b(?:explain|mechanism|define|definition|difference|compare|summar\w+|quiz|chapter|lecture|slides?|flashcards?)\b/iu;
const TAKES = /(?<!\p{L})(?:و)?(?:[بي]*[بي]?[يت]?ب?[يت]اخ[دذ]|ماشي\S* علي|بيستعمل|بتستعمل|بيستخدم|بتستخدم|علي)(?!\p{L})|\b(?:takes|taking|is on|on|uses|using|prescribed)\b/giu;
const ASKED = /(?<!\p{L})(?:ب?[يت]?نفع|بقدر|[بيت]*قدر|ممكن|بصير|شو|ايش|قديش|كم|جرع\S*|[بن]*عطي\S*|بدل\S*|بديل\S*)(?!\p{L})|\b(?:can|may|should|dose|which|what|give|is(?!\s+(?:on|taking|using)))\b/giu;

// what he has, said by name: [key, what says it, Arabic, English]
export const HAS = [
  ['asthma', /(?<!\p{L})(?:و|ف)?(?:ال|بال)?ربو(?!\p{L})|asthma/iu, 'ربو', 'asthma'],
  ['ulcer', /قرحه|نزيف (?:ب?ال)?معده|peptic ulcer|gastric ulcer|gi bleed/iu, 'قرحة معدة', 'peptic ulcer'],
  ['bph', /بروستات|\bbph\b|prostat/iu, 'تضخم بروستات', 'enlarged prostate (BPH)'],
  ['glaucoma', /glaucoma|جلوكوما|غلوكوما|ماء زرقاء|ميه زرقا/iu, 'glaucoma', 'glaucoma'],
  ['seizure', /صرع|epilep|seizure/iu, 'صرع', 'epilepsy'],
  ['htn', /ضغط(?! منخفض| نازل)|hypertens|high blood pressure/iu, 'ضغط', 'hypertension'],
  ['dm', /سكري|diabet/iu, 'سكري', 'diabetes'],
  ['gout', /نقرس|\bgout\b/iu, 'نقرس', 'gout'],
  ['hyperk', /(?:ارتفاع|عالي|زياده)\s*(?:ب?ال)?(?:بوتاسيوم|potassium)|hyperkal/iu, 'ارتفاع بوتاسيوم', 'hyperkalemia'],
  ['angio', /angioedema|انجيوديما|وذمه وعائيه/iu, 'angioedema', 'angioedema'],
  ['block', /heart block|av block|bradycard|نبض(?:ه|ها)? بطيء|بطء (?:ب?ال)?(?:قلب|نبض)/iu, 'نبض بطيء أو heart block', 'bradycardia or heart block'],
  ['clot', /\bdvt\b|\bvte\b|pulmonary embol|جلطه (?:ب?ال)?(?:رجل|ساق|رئه)|blood clot/iu, 'جلطة وريدية', 'venous clot'],
  ['myas', /myasthen/iu, 'myasthenia gravis', 'myasthenia gravis'],
  ['qt', { test: (s) => LONGQT.test(s) }, 'QT طويل (long QT)', 'long QT'],
  ['aura', /migraine with aura|شقيقه مع (?:aura|هاله)/iu, 'شقيقة مع aura', 'migraine with aura'],
];
const GRP = { renal: ['مريض كلى', 'kidney disease'], liver: ['مريض كبد', 'liver disease'], g6pd: ['نقص G6PD', 'G6PD deficiency'], hf: ['قصور قلب (heart failure)', 'heart failure'] };
const MONTH = { اول: 1, ثاني: 2, تاني: 2, ثالث: 3, تالت: 3, رابع: 4, خامس: 5, سادس: 6, سابع: 7, ثامن: 8, تامن: 8, تاسع: 9 };
const one = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u001f<>{}]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const noName = (s) => String(s).replace(/(?<!\p{L})(?:و?[إا]?سم(?:ه|ها|و|ي))\s+\p{L}+(?:\s+\p{Lu}\p{L}+)?/giu, ' ').replace(/\b(?:named|called|name is)\s+\p{L}+/giu, ' ').replace(/[+\d][\d\s-]{6,}\d/g, ' ').replace(/\s+/g, ' ').trim();

// the facts of one message
export const someone = (s) => PERSON.test(s) && !DEF.test(s);
export function facts(q0) {
  const q = digits(bareQ(q0)), s = ar(q), g = groupsOf(q), c = {};
  if (g.includes('preg') && !/(?:مش|مو|ما (?:هي|طلعت)|طلعت مش) حامل|not pregnant/i.test(s)) {
    c.preg = 1;
    const w = s.match(/(?:اسبوع|weeks?)\s*(?:ال)?\s*(\d{1,2})|(\d{1,2})\s*(?:th|st|nd|rd)?\s*(?:-\s*)?(?:اسبوع|اسابيع|weeks?)/i), m = s.match(/(?:شهر\S*)\s*(?:ال)?(\d)|(\d)\s*(?:شهور|اشهر|شهر|months?)/i), n = s.match(new RegExp(`شهر\\S*\\s*(?:ال)?(${Object.keys(MONTH).join('|')})`));
    if (w) c.wk = +(w[1] || w[2]); else if (m) c.mo = +(m[1] || m[2]); else if (n) c.mo = MONTH[n[1]];
  }
  if (g.includes('lact')) c.lact = 1;
  const sx = SEX(s); if (sx) c.sex = sx;
  // «عمرها 65», with no unit, is years
  const bare = s.match(/عمر(?:ه|ها|ي)\s*(\d{1,3})(?!\s*(?:[.\d]|يوم|ايام|اسبوع|اسابيع|شهر|شهور|اشهر))/), a = ageMonths(q) ?? (bare && +bare[1] < 115 ? +bare[1] * 12 : null);
  if (a != null && !c.lact && !(c.preg && a < 120)) c.age = a; else if (g.includes('child') && !c.preg && !c.lact) c.child = 1;
  else if (/ختيار|عجوز|كبير (?:ب?ال)?(?:سن|عمر)|elderly/i.test(s)) c.old = 1;
  const w = weightOf(q); if (w) c.kg = Math.round(w * 10) / 10;
  const cr = crOf(q); if (cr) c.cr = cr;
  if (/غسيل|dialysis|esrd|ديلزه/i.test(s)) c.dial = 1;
  const st = s.match(/(?:stage|مرحله|المرحله|ckd)\s*(?:ال)?(\d|خامسه|رابعه|ثالثه|تالته)/i); if (st && g.includes('renal')) c.stage = { خامسه: 5, رابعه: 4, ثالثه: 3, تالته: 3 }[st[1]] || +st[1];
  const gs = ['renal', 'liver', 'g6pd', 'hf'].filter((k) => g.includes(k)); if (gs.length) c.g = gs;
  const has = HAS.filter(([, re]) => re.test(s)).map(([k]) => k); if (has.length) c.has = has;
  const al = allergyOf(q);
  if (al.any) c.al = { f: [...al.fams].filter((k) => FAMS[k]), d: found(q).filter((d) => !d.cls && al.ids.has(d.id)).map((d) => d.w), ...(al.severe ? { sev: 1 } : {}) };
  // the drugs he takes, not the one asked about: the last verb before its name says which
  const ds = found(s).filter((d) => !d.cls && !(al.any && isAllergen(al, d))), last = (t, re) => Math.max(-1, ...Array.from(t.matchAll(re), (m) => m.index));
  const meds = ds.filter((d) => { const b = s.slice(0, d.at).split(/[؟?.\n]/).pop().replace(/(?<!\p{L})(?:ب?[يت]?نفع|ب?[يتن]?قدر|ممكن|ب?[يت]?صير|لازم|مسموح(?: اله| الها)?)\s+(?:(?:ال)?(?:مريض|مريضه|حامل|طفل|مرضع)\s+)?[يت](?:اخ[دذ]|ستعمل|ستخدم)/gu, 'ممكن'), t = last(b, TAKES); return t >= 0 && last(b, ASKED) < t; }).map((d) => d.w);
  // «بياخد مميع دم», with no name: it counts as one (duckGate.js THIN)
  if (/(?<!\p{L})(?:و?[بيت]{0,3}[اأ]?خ[دذ]|ماشي\S* علي|علي|ستعمل|[بيت]{1,2}ستعمل|[بيت]{1,2}ستخدم)\s+(?:دوا|دواء|حب\S*|ادويه|علاج|ابر)?\s*(?:ال|لل)?(?:مميع\S*|مسيل\S*|سيوله)(?!\p{L})|\b(?:takes?|taking|on)\s+(?:an?\s+)?(?:blood thinner|anticoagulant)/iu.test(s) && !meds.some((w) => /warfarin|xaban|dabigatran|enoxaparin|heparin/i.test(w))) meds.push('مميع دم');
  if (meds.length) c.meds = [...new Set(meds)].slice(0, 8);
  return c;
}
const KEYS = ['preg', 'wk', 'mo', 'lact', 'age', 'child', 'old', 'kg', 'cr', 'dial', 'stage'];
export const full = (c) => !!c && (KEYS.some((k) => c[k]) || ['g', 'has', 'meds', 'ill'].some((k) => (c[k] || []).length) || !!c.al || !!(c.s || []).length);
// what comes from the browser: only these fields, short
export function clean(c, deep = true) {
  if (!c || typeof c !== 'object') return null;
  const o = {}, l = (x, n) => (Array.isArray(x) ? x.filter((y) => typeof y === 'string').map((y) => one(y, n)).filter(Boolean).slice(0, 8) : []);
  for (const k of KEYS) if (Number.isFinite(+c[k]) && +c[k] > 0) o[k] = +c[k];
  if (+c.age === 0 && c.age !== null && c.age !== undefined) o.age = 0;
  if (c.sex === 'f' || c.sex === 'm') o.sex = c.sex;
  const g = l(c.g, 8).filter((k) => GRP[k]), has = l(c.has, 10).filter((k) => HAS.some((h) => h[0] === k)), meds = l(c.meds, 40), ill = l(c.ill, 60), s = l(c.s, 220).slice(0, 2);
  if (g.length) o.g = g; if (has.length) o.has = has; if (meds.length) o.meds = meds; if (ill.length) o.ill = ill; if (s.length) o.s = s;
  if (c.al && typeof c.al === 'object') { const f = l(c.al.f, 12).filter((k) => FAMS[k]), d = l(c.al.d, 40); if (f.length || d.length) o.al = { f, d, ...(c.al.sev ? { sev: 1 } : {}) }; }
  if (c.no && typeof c.no === 'object') o.no = Object.fromEntries(['kg', 'cr', 'mo'].filter((k) => c.no[k]).map((k) => [k, 1]));
  if (c.wait && typeof c.wait === 'object' && ['kg', 'cr', 'mo', 'who'].includes(c.wait.f)) o.wait = { f: c.wait.f, q: one(c.wait.q, 400), ...(c.wait.got ? { got: 1 } : {}), ...(c.wait.f === 'who' ? { of: (Array.isArray(c.wait.of) ? c.wait.of : []).filter((x) => Number.isInteger(x) && x > 0 && x < 100).slice(0, 8) } : {}) };
  if (typeof c.b === 'string' && c.b) o.b = one(c.b, 120); if (c.nw) o.nw = 1;
  if (Number.isInteger(c.id) && c.id > 0 && c.id < 100) o.id = c.id; if (typeof c.w === 'string' && c.w) o.w = one(c.w, 20); if (deep && typeof c.ok === 'string' && c.ok) o.ok = one(c.ok, 120);
  const prev = deep && Array.isArray(c.prev) ? c.prev.slice(-KEEP).map((x) => clean(x, false)).filter((x) => x && full(x) && x.id).map(({ wait, ...x }) => x) : []; if (prev.length) o.prev = prev;
  return full(o) || o.wait || prev.length ? o : null;
}
const KEEP = 6;   // patients kept beside the one in hand
const KIND = (c) => (c.age != null && c.age < 144) || c.child ? 'child' : c.preg ? 'preg' : c.lact ? 'lact' : '';
const join = (a, b) => [...new Set([...(a || []), ...(b || [])])].slice(0, 8);
// «معي التهاب بول», «وصار معه طفح», not «عندي سؤال»
const ILLY = /(?<!\p{L})و?(?:صار )?(?:معي|عندي|معه|معها|عنده|عندها)\s+(?!سؤال|اسئله|امتحان|كويز|مشروع|بحث|محاضره|ماده|عرض|شابتر|وقت|مشكله|فكره|موعد|شك)\p{L}{3,}/iu;
// does the message tell of a patient, and of another one than the card's?
export const tells = (q, f = facts(q)) => q.length < 700 && optionsOf(q).length < 3 && !STUDY.test(ar(q)) && (((DEF.test(ar(q)) || NEXT.test(ar(q))) && Object.keys(f).some((k) => !['sex', 'preg', 'lact', 'child'].includes(k)) && !GENERAL.test(ar(q))) || (PERSON.test(ar(q)) ? !GENERAL.test(ar(q)) || KEYS.some((k) => k !== 'preg' && k !== 'lact' && k !== 'child' && f[k]) : (f.al || ILLY.test(ar(q)) || f.kg || f.cr || f.age != null || f.dial || ((f.preg || f.lact) && LEAD.test(ar(q)))) ? !GENERAL.test(ar(q)) : false));
function merge(n, f) {
  for (const k of KEYS) if (f[k] != null) n[k] = f[k];
  if (f.sex) n.sex = f.sex;
  if (f.age != null) { delete n.child; if (f.age < 720) delete n.old; }
  if (f.wk) delete n.mo; else if (f.mo) delete n.wk;
  for (const k of ['g', 'has', 'meds']) if (f[k]) n[k] = join(n[k], f[k]);
  if (f.al) n.al = { f: join((n.al || {}).f, f.al.f), d: join((n.al || {}).d, f.al.d), ...((n.al || {}).sev || f.al.sev ? { sev: 1 } : {}) };
  return n;
}
/* a fact typed in the card's own box: «الوزن 70», «بترضع», a drug's name alone is one he takes, and what is none of these stays in his words */
export function put(c0, q0) {
  const q = noName(q0).slice(0, 160), c = told2facts(clean(c0) || {}), f = facts(q), ds = found(ar(q)).filter((d) => !d.cls);
  if (!f.al && !f.meds && ds.length && !KEYS.some((k) => f[k] != null)) f.meds = ds.map((d) => d.w);
  if (!Object.keys(f).length) { if (q.length > 1) c.ill = join(c.ill, [q.slice(0, 60)]); } else merge(c, f);
  return clean(c);
}
/* The message and every patient of the talk. One before is taken up again with his own card, and the one in hand waits beside the others; the patient of a
   question nobody can place is asked for (wait.f 'who'; duck.js sends it) */
export function fill(card, q0) {
  const { prev = [], ok, ...c0 } = card || {}, cur = full(c0) || c0.wait ? c0 : null, q = bareQ(q0), top = Math.max(0, ...prev.map((x) => x.id || 0)), had = (cur && cur.id) || (cur ? top + 1 : 0);
  if (cur) cur.id = had;
  // he has just said which one it is
  const r = ok && ok === keyOf(q0) ? { to: cur, hold: isRel(q) && full(cur) ? 1 : 0 } : refer(cur && full(cur) ? cur : null, prev, q);
  if (r && r.ask) return { ...(cur || {}), ...(prev.length ? { prev } : {}), wait: { f: 'who', q: one(q0, 400), of: r.ask.map((x) => x.id) } };
  const on = r && r.to ? r.to : r && r.fresh ? null : cur, n = r && r.hold ? { ...on } : fillOne(on, isRel(q) && (!on || (r && r.to)) ? asOne(q0) : q0, !!(r && r.to));
  if (n && r && r.fresh) { n.b = keyOf(q0); if (r.w) n.w = r.w; if (r.sex && !n.preg && !n.lact) n.sex = r.sex; if (r.twin && cur) for (const k of ['age', 'child']) if (cur[k] != null && n[k] == null) n[k] = cur[k];
    // a child's brother with no age told: a child, until it is
    else if (r.w && cur && KIND(cur) === 'child' && n.age == null && /^(?:اخ|توام|brother|sister|twin)/.test(r.w)) n.child = 1; }
  const rest = (x) => [...prev.filter((y) => !x || y.id !== x.id), ...(cur && full(cur) && (!x || x.id !== cur.id) ? [cur] : [])].map(({ wait, ...y }) => ({ ...y })).slice(-KEEP);
  if (!n) return (cur && full(cur)) || prev.length ? { prev: rest(null) } : null;
  // the same story told again word for word is the same patient: «طفل عمره 6 سنين معه حرارة، كم جرعة ibuprofen؟» after «…، شو نعطيه؟»
  if (!r && n !== on && (!on || n.b !== on.b) && !NEXT.test(ar(q))) { const k = (x) => `${x.sex || ''}|${chipsOf(x).map((y) => y.t).sort()}`, was = chipsOf(n).length > 1 && [...prev, ...(cur && full(cur) ? [cur] : [])].filter((x) => k(x) === k(n)); if (was && was.length === 1) { const { wait, ...x } = was[0], o = rest(x); return { ...x, hit: 1, ...(o.length ? { prev: o, nw: 1 } : {}) }; } }
  const fresh = !on || (n.b !== on.b) || n.id == null, me = { ...n, id: fresh ? Math.max(top, had) + 1 : n.id }, others = rest(me);
  delete me.hit; delete me.gen; const gen = (r && r.to) || fresh ? 0 : apart(me, q0); if (gen) me.gen = gen; return { ...me, ...(r && r.to ? { hit: 1 } : {}), ...(others.length ? { prev: others, nw: 1 } : {}) };   // hit: this message names him, so it is of him whatever its words
}
function fillOne(card, q0, his = false) {
  let q = bareQ(q0);
  let c = card ? { ...card } : null;
  // a question with options: its own patient, read from before the options. With none in it the card waits for the next question
  if (optionsOf(q).length > 2) { q = q.split(/(?:^|[\n\s])(?:[aA]|أ|ا|1)\s*[).:\-]\s*/)[0]; if (q.length < 8 || !(PERSON.test(ar(q)) || facts(q).age != null)) return c; c = null; }
  // several cases in one message belong to nobody
  if (q.split(/\n+/).filter((l) => NEXT.test(ar(l)) && (PERSON.test(ar(l)) || facts(l).age != null)).length > 1) return null;
  const s = ar(q), f = facts(q);
  if (c) {
    // taken back: «طلعت مش حامل», «ولدت», «ما عندها حساسية»
    if (/(?:مش|مو|طلعت مش|ما طلعت) حامل|(?<!\p{L})(?:ولدت|خلفت)(?!\p{L})|not pregnant|gave birth/iu.test(s)) { delete c.preg; delete c.wk; delete c.mo; c = told2facts(c); }
    if (/ما (?:عنده|عندها|معه|معها|في)\s*(?:اي\s*)?حساسي|no (?:known )?allerg/i.test(s)) { delete c.al; c = told2facts(c); }
  }
  // what a question on the patient in hand adds to him: «وزنها 70 كيلو», «وإذا طلعت حامل؟»
  const own = Object.keys(f).some((k) => k !== 'sex'), next = c && !his && !SAME.test(s) && NEXT.test(s) && (own || PERSON.test(s));
  if (next && !tells(q, f) && !STUDY.test(s)) c = null;
  if (!tells(q, f)) return c;
  const kin = (KIN.exec(s) || [''])[0].trim().replace(/^و(?=\p{L}{3})/u, '').toLowerCase(), met = !!kin && !!c && (!(c.s || []).length || ar(c.s.join(' ')).toLowerCase().includes(kin));
  const keeps = his || met || SAME.test(s) || FIX.test(s) || COND.test(s), rich = Object.keys(f).filter((k) => k !== 'sex' && k !== 'age').length > 0 || ILLY.test(s);
  // an age or a sex that cannot be his, told with a case around it
  const clash = c && !keeps && rich && ((f.age != null && c.age != null && Math.abs(f.age - c.age) >= 12) || (f.sex && (c.sex || (c.preg ? 'f' : '')) && f.sex !== (c.sex || 'f') && (f.age != null || PERSON.test(s))));
  const young = c && !keeps && KIND(f) === 'child' && KIND(c) !== 'child' && !c.lact && DEF.test(s) && f.age != null;
  const other = c && (next || clash || young || (kin && !met && !keeps && !HE.test(s)) || (!keeps && !DEF.test(s) && ((NOUN.test(s) || kin) ? !HE.test(s) : !LEAD.test(s) && PERSON.test(s))) || (!keeps && fresh(s, f)));
  const kind = c && f.age == null ? KIND(f) : KIND({ ...f }), was = c ? KIND(c) : '';
  // «وطفل عمره 5 سنين؟» after a pregnant woman
  const swap = c && !his && kind && was && kind !== was && !(was === 'preg' && kind === 'lact') && !/(?<!\p{L})(?:لو|اذا|طلع\S*|صار\S*|كان\S*)(?!\p{L})|\bif\b/iu.test(s);
  // b: the message he began with; nw: another patient was there before him (since(), below)
  const kw = (KIN_OF(s) || ''), n = !c || other || swap ? { b: keyOf(q), ...(c ? { nw: 1 } : {}), ...(kw ? { w: kw } : {}) } : c;
  // a number put right («CrCl 24 مش 70», «لا، عمره 50»): the story still says the old one, so the facts alone go on
  const fixed = n === c && ['age', 'kg', 'cr', 'wk', 'mo', 'stage'].some((k) => f[k] != null && n[k] != null && f[k] !== n[k]);
  if (fixed) { const t = told2facts(n); Object.keys(n).forEach((k) => { delete n[k]; }); Object.assign(n, t); }
  merge(n, f);
  // his story, in the words it was told in: what has no field of its own («عم ينزف من أنفه والـ INR 9») is not lost
  if (!fixed && q.length > 12 && !(c && !other && !swap && q.length < 25)) n.s = [...new Set([...(n.s || []), noName(q).slice(0, 220)])].slice(-2);
  return full(n) ? n : c;
}
// the turns that are about him: a follow-up on the customer on warfarin was answered for the pregnant woman two turns above it,
// since his card was right and the chat still told of her (live, 2027-01-01). The folded memory may hold her too
const keyOf = (q) => one(noName(q), 120);
// p: the number of the patient each turn was about, which the page keeps with it (0: «عن أي مريض بتسأل؟»); qs: the student's own messages, from a page that keeps no
// card, told again from the first one
export function since(c, h, read = (x) => x, qs = null) {
  const l = Array.isArray(h) ? h : []; if (c && c.gen) return { h: [], all: false }; if (!c || !(c.nw || (c.prev || []).length)) return { h: l, all: true };
  const q = (x) => read(String((x && x.q) || '').slice(0, 700));
  if (l.some((x) => x && Number.isInteger(x.p))) return { h: l.filter((x) => x && x.p === c.id), all: false };
  if ((c.prev || []).length) {
    const on = new Map(), all = [c, ...c.prev], say = (Array.isArray(qs) ? qs.map((x) => read(String(x || ''))) : l.map(q)); let k = null;
    for (const x of say) { k = fill(k, x); const me = k && k.b && all.find((y) => y.b === k.b); on.set(x, k && k.wait ? 0 : me ? me.id : c.hit ? -1 : c.id); }   // one nobody knows is of the one in hand, unless he was just gone back to
    return { h: l.filter((x) => on.get(q(x)) === c.id), all: false };
  }
  let i = l.length - 1;
  while (i >= 0 && keyOf(q(l[i])) !== c.b) i--;
  // his first message is not among them as it was: the last turn that opens somebody new
  if (i < 0) { i = l.length - 1; while (i >= 0 && fillOne({ has: ['asthma'], b: '-' }, q(l[i]))?.b === '-') i--; }
  return { h: i < 0 ? l : l.slice(i), all: false };
}
// the patient began with this very message: the turns before it are on somebody else, and the writer took «رجل عمره 66» for the pregnant woman they spoke of
export const starts = (c, q) => !!c && (c.s || []).length === 1 && one(c.s[0], 220) === one(noName(q).slice(0, 220), 220) && !/نفس|same|(?<!\p{L})(?:متل|زي) (?:ما|اللي|قبل)|السؤال اللي قبل/iu.test(q);
// a fact taken off or changed by hand: the story still says the old one, so what is left are the facts
const told2facts = (c) => { const o = { ...c, ill: join(c.ill, illOf(c)) }; delete o.s; if (!o.ill.length) delete o.ill; return o; };
// his complaint, out of the story: what follows «معه»
export const illOf = (c) => (c.s || []).flatMap((s) => Array.from(digits(s).matchAll(/(?<!\p{L})و?(?:صار )?(?:(?:معه|معها|معي|عنده|عندها|عندي|بيشكي من|has|with)|(بلعت?|[أا]خ[دذ]ت?|شربت?|swallowed|took))\s+((?:(?!\s+و(?:مع|عند|صار|ب[يت]?ت?ا?خ[دذ]|وزن|عمر)|\s+(?:and|with|who|needs?|takes?)\b)(?:[^،,.؟?\n]|\.(?=\d))){3,50})/giu), (m) => (m[1] ? m[1] + ' ' : '') + m[2].split(/\s+و(?=مع|عند|صار|ب[يت]?ت?ا?خ[دذ]|وزن|عمر|ضغط)/)[0].replace(/^(?:an?|the)\s+/i, '').replace(/\s*(?:شو|ايش|قديش|كم|ب?[يت]?نفع|بقدر|what|which|can).*$/iu, '').trim())).filter((x) => x.length > 2 && !/حساسي|allerg|crcl|gfr|كيلو|\bkg\b|^\d/i.test(x) && !HAS.some((h) => h[1].test(ar(x)) && ar(x).length < 22) && !(x.length < 22 && groupsOf(`مريض عنده ${x}`).some((k) => GRP[k])) && (!found(x).length || /^(?:بلع|[أا]خ[دذ]|شرب|swallow|took)/i.test(x)) && !isSpecial(x)).slice(0, 3);
const P = (en, a, b) => (en ? b : a);
const ageSay = (m, en) => (m >= 24 ? P(en, m >= 132 ? `${Math.floor(m / 12)} سنة` : `${Math.floor(m / 12)} سنين`, `${Math.floor(m / 12)} years old`) : m < 1 ? P(en, 'أقل من شهر', 'under 1 month') : P(en, m === 1 ? 'شهر' : m === 2 ? 'شهرين' : `${m} ${m > 10 ? 'شهر' : 'شهور'}`, `${m} months old`));
// { k, t }: k is what drop() takes off
export function chipsOf(c, en = false) {
  if (!c) return [];
  const l = [], add = (k, t) => l.push({ k, t });
  if (c.preg) add('preg', P(en, 'حامل', 'pregnant') + (c.wk ? P(en, `، أسبوع ${c.wk}`, `, week ${c.wk}`) : c.mo ? P(en, `، شهر ${c.mo}`, `, month ${c.mo}`) : ''));
  if (c.lact) add('lact', P(en, 'مرضع', 'breastfeeding'));
  if (c.age != null) add('age', P(en, 'العمر: ', '') + ageSay(c.age, en)); else if (c.child) add('child', P(en, 'طفل', 'child')); else if (c.old) add('old', P(en, 'كبير بالعمر', 'older adult'));
  if (c.kg) add('kg', P(en, `الوزن: ${c.kg} كيلو`, `${c.kg} kg`));
  (c.g || []).forEach((k) => { if (!(k === 'renal' && (c.dial || c.stage || c.cr))) add('g:' + k, GRP[k][en ? 1 : 0]); });
  if (c.dial) add('dial', P(en, 'غسيل كلى', 'dialysis')); else if (c.stage) add('stage', P(en, `كلى مرحلة ${c.stage}`, `CKD stage ${c.stage}`));
  if (c.cr) add('cr', `CrCl ${c.cr}`);
  (c.has || []).forEach((k) => { const h = HAS.find((x) => x[0] === k); if (h) add('has:' + k, h[en ? 3 : 2]); });
  (c.ill || illOf(c)).forEach((x, k) => add('ill:' + k, x));
  if (c.al) { [...c.al.f.map((k) => ['f', k, FAMS[k][en ? 3 : 2]]), ...c.al.d.filter((w) => !c.al.f.some((k) => FAMS[k][1].test(w))).map((w) => ['d', w, w])].forEach(([t, k, say]) => add(`al:${t}:${k}`, P(en, `حساسية ${say}${c.al.sev ? ' شديدة' : ''}`, `${c.al.sev ? 'severe ' : ''}${say} allergy`))); }
  (c.meds || []).forEach((w) => add('med:' + w, P(en, `دوا: ${w}`, `takes ${w}`)));
  const al = (x) => x.k.startsWith('al:'), n = l.findIndex((x) => !/^(?:preg|lact)$/.test(x.k));   // an allergy is seen without pulling the row
  return n < 0 ? l : [...l.slice(0, n), ...l.filter(al), ...l.slice(n).filter((x) => !al(x))];
}
export function drop(c0, k) {
  let c = told2facts(clean(c0) || {});
  const [a, b, d] = String(k).split(':');
  if (a === 'g') { c.g = (c.g || []).filter((x) => x !== b); if (b === 'renal') ['cr', 'dial', 'stage'].forEach((x) => delete c[x]); } else if (a === 'has') c.has = (c.has || []).filter((x) => x !== b); else if (a === 'med') c.meds = (c.meds || []).filter((x) => x !== b); else if (a === 'ill') c.ill = (c.ill || []).filter((_, i) => i !== +b);
  else if (a === 'al' && c.al) { c.al = { ...c.al, f: b === 'f' ? c.al.f.filter((x) => x !== d) : c.al.f, d: c.al.d.filter((x) => (b === 'd' ? x !== d : !FAMS[d] || !FAMS[d][1].test(x))) }; if (!c.al.f.length && !c.al.d.length) delete c.al; }
  else if (KEYS.includes(a)) { delete c[a]; if (a === 'preg') { delete c.wk; delete c.mo; } if (['cr', 'dial', 'stage'].includes(a) && !['cr', 'dial', 'stage'].some((x) => c[x])) c.g = (c.g || []).filter((x) => x !== 'renal'); }
  return clean(c);
}
// the facts as a sentence, in the words the checks read; before it the story, while nothing was changed by hand
export function sayCard(c) {
  if (!c) return '';
  const l = [], al = c.al ? [...c.al.f.map((k) => FAMS[k][2]), ...c.al.d.filter((w) => !c.al.f.some((k) => FAMS[k][1].test(w)))] : [], s = (c.s || []).join(' ');
  if (c.preg) l.push('حامل' + (c.wk ? ` بالأسبوع ${c.wk}` : c.mo ? ` بالشهر ${Object.keys(MONTH).find((k) => MONTH[k] === c.mo) ? 'ال' + Object.keys(MONTH).find((k) => MONTH[k] === c.mo) : c.mo}` : ''));
  if (c.lact) l.push('مرضع');
  if (c.age != null) l.push(`${c.age < 144 ? 'طفل ' : ''}عمره ${c.age >= 24 ? `${Math.floor(c.age / 12)} سنين` : c.age < 1 ? '20 يوم' : `${c.age} شهور`}`); else if (c.child) l.push('طفل'); else if (c.old) l.push('ختيار');
  if (c.kg) l.push(`وزنه ${c.kg} كيلو`);
  if (c.dial) l.push('مريض غسيل كلى'); else if (c.stage) l.push(`مريض كلى CKD stage ${c.stage}`); else if ((c.g || []).includes('renal') || (c.cr && c.cr < 60)) l.push('مريض كلى');
  if (c.cr) l.push(`CrCl ${c.cr}`);
  (c.g || []).filter((k) => k !== 'renal').forEach((k) => l.push({ liver: 'مريض كبد', g6pd: 'مريض G6PD', hf: 'مريض عنده قصور قلب' }[k]));
  (c.has || []).forEach((k) => { const h = HAS.find((x) => x[0] === k); if (h) l.push(`معه ${h[2]}`); });
  (c.ill || []).forEach((x) => l.push(`معه ${x}`));
  if (al.length) l.push(`عنده حساسية ${c.al.sev ? 'شديدة (anaphylaxis) ' : ''}من ${al.join(' ومن ')}`);
  if ((c.meds || []).length) l.push(`بياخد ${c.meds.join(' وبياخد ')}`);
  // a fact the story already tells is not said twice
  const left = s ? l.filter((x) => { const f = facts(x), g = facts(s); return KEYS.some((k) => f[k] != null && f[k] !== g[k]) || ['g', 'has', 'meds'].some((k) => (f[k] || []).some((y) => !(g[k] || []).includes(y))) || (f.al && !g.al); }) : l;
  return [s, left.join('، ')].filter(Boolean).join(' ').slice(0, 520);
}
// what of him the question does not say itself
export const aboutOf = (c, q) => { if (!c) return ''; const me = noName(q).slice(0, 220), s = (c.s || []).filter((x) => x !== me), same = s.length < (c.s || []).length; if (!same) return sayCard(c);
  const d = { ...c }; if (s.length) d.s = s; else { delete d.s; const f = facts(q); for (const k of KEYS) if (f[k] === d[k]) delete d[k]; for (const k of ['g', 'has', 'meds']) if (d[k]) d[k] = d[k].filter((x) => !(f[k] || []).includes(x)); if (f.al) delete d.al; } return sayCard(d); };
/* ---------- what is missing and would change the dose ---------- */
const DOSEQ = /(?<!\p{L})(?:(?:ال)?جرع(?:ه|ت\S*)?|قديش|كم (?:مل|حبه|مره|ملغ\S*))(?!\p{L})|\b(?:dose|dosage|how much|how many)\b/iu;
const ONE = (c) => c.kg || c.age != null || (c.s || []).some((x) => PERSON.test(ar(x)) && !GENERAL.test(ar(x)));
export function need(c, q, told = false) {
  if (!c || told || !DOSEQ.test(ar(q)) || !ONE(c) || q.length > 300 || optionsOf(q).length > 1 || GENERAL.test(ar(q))) return null;
  const en = !/[\u0600-\u06FF]/.test(q), no = c.no || {}, r = (f, a, b) => ({ f, ask: P(en, a, b), quick: [P(en, 'ما بعرف', "I don't know")] });
  if (KIND(c) === 'child' && !c.kg && !no.kg) return r('kg', 'كم وزنه بالكيلو؟ جرعة الطفل بتنحسب عالوزن.', 'What does the child weigh, in kg? A child\'s dose goes by weight.');
  if ((c.g || []).includes('renal') && !c.cr && !c.dial && !badKidney(sayCard(c)) && !no.cr) return r('cr', 'كم الـ CrCl أو الـ eGFR عنده؟ الجرعة بتتغيّر حسبه.', 'What is the CrCl or eGFR? The dose changes with it.');
  return null;
}
// «16», «16 كيلو», «ما بعرف» after that question: { card, q } with the first question back, or null when he went on to something else
export function answered(c, q, named = (x) => x) {
  if (!c || !c.wait) return null;
  if (c.wait.f === 'who') {
    const { prev = [], wait, ok, ...me } = c, all = [...prev, ...(full(me) ? [me] : [])], r = saidWho(wait.of || [], all, q); if (!r) return null;
    const rest = all.filter((x) => !r.to || x.id !== r.to.id), on = { ...(r.to || {}), ...(rest.length ? { prev: rest } : {}), ok: keyOf(wait.q) }, n = fill(on, named(wait.q));
    return { card: { ...(n || {}), ok: keyOf(wait.q) }, q: wait.q };
  }
  const s = digits(ar(q)).trim(), f = c.wait.f, n = s.match(/^\D{0,24}?(\d{1,3}(?:\.\d+)?)\D{0,18}$/), o = { ...c }; delete o.wait;
  if (/^(?:ما بعرف|مش عارف\S*|ما عندي\S*|مش معروف|لا|i do ?n.?t know|not sure|unknown|no)\b|^(?:ما بعرف|مش عارف\S*|مش معروف)/iu.test(s)) return { card: { ...o, no: { ...(o.no || {}), [f]: 1 } }, q: c.wait.q };
  if (!n || s.length > 40) return null;
  const v = +n[1]; if (f === 'kg' ? !(v >= 0.5 && v < 200) : !(v > 0 && v < 200)) return null;
  return { card: { ...o, [f]: v, ...(f === 'cr' ? { g: join(o.g, ['renal']) } : {}) }, q: c.wait.q };
}
