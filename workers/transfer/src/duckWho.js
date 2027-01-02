// Which patient of the talk a message is about (owner, 2027-01-02: «صلح البطاقة»). The card held one patient only, so after a man with heart failure and a woman
// with a penicillin allergy, «بالنسبة لمريض القلب، بنفع naproxen؟» was answered for both, and «طيب والحامل؟» made the man on rivaroxaban pregnant. Now every patient
// of a talk keeps his own card (`prev` in duckCard.js) and a number, and this file reads which one is meant:
//   refer(cur, prev, q) → { to: card } the one it names, the one in hand included · { ask: [cards] } nobody can tell · null: it names none
//   · { fresh: 1, w, twin } another one, though nothing in its words says so: «وأخوه معه ربو» · { to, hold: 1 } his, and what is told is of his family
//   saidWho(wait, all, q) → what he answered to «عن أي مريض بتسأل؟»: { to } · { fresh: 1 } a new one · null: he went on to something else
// A new patient is not told here but in fill(). When two fit, he is asked: a guess gives one patient the other's drug.
import { ar, found } from './duckFamily.js';
import { illsOf } from './duckGroup.js';
import { chipsOf, facts, full, illOf, sayCard, someone } from './duckCard.js';
import { optionsOf } from './duckParts.js';
import { digits } from './duckTrust.js';

const B = '(?<![\\p{L}\\d])', Z = '(?![\\p{L}\\d])', re = (s, f = 'iu') => new RegExp(s, f);
/* ---------- by number ---------- */
const NUM = [['اول', 'اولي', 'اولاني', 'اولانيه', 'first', '1st'], ['ثاني', 'تاني', 'ثانيه', 'تانيه', 'second', '2nd'], ['ثالث', 'تالت', 'ثالثه', 'تالته', 'third', '3rd'], ['رابع', 'رابعه', 'fourth', '4th'], ['خامس', 'خامسه', 'fifth', '5th'], ['سادس', 'سادسه', 'sixth', '6th'], ['سابع', 'سابعه', 'seventh'], ['ثامن', 'تامن', 'ثامنه', 'تامنه', 'eighth']];
const WORDS = NUM.flat().filter((w) => !/[a-z]/.test(w)).join('|'), EN = NUM.flat().filter((w) => /[a-z]/.test(w)).join('|');
const LASTW = 'سابق|سابقه|قديم|قديمه|ماضي|ماضيه|اخير|اخيره', P = 'مريض|مريضه|حاله|زبون|زبونه|شخص|كيس';
const nOf = (w) => (/^\d+$/.test(w) ? +w : NUM.findIndex((l) => l.includes(String(w).toLowerCase().replace(/^ال/, ''))) + 1);
const GO = '(?:و|ف)?(?:خلينا |خلص |بدي |هلا |طيب )*(?:نرجع|بنرجع|منرجع|ارجع|برجع|رجعنا|رجعت|رجوعا|بالرجوع|بالعوده|عوده|نعود|رجعني|ارجعلي)(?:\\s+(?:كمان مره|هلا|شوي))?';
const BACK = re(`${B}${GO}\\s+(?=ل|الي|ع)|\\b(?:back to|return(?:ing)? to|go(?:ing)? back to)\\b`);
const BY_N = [
  // «مريض تاني» is another one; «المريض التاني», «مريض رقم 2» is the second
  re(`${B}(?:و|ف)?(?:(?:ال|لل|بال|عال|هال)(?:${P})\\s*(?:رقم|#)?\\s*(?:ال)?(${WORDS}|\\d{1,2})|(?:ل|ب)?(?:${P})\\s*(?:ال(${WORDS})|(?:رقم|#)?\\s*(\\d{1,2})))${Z}(?!\\s*(?:سن|شهر|اسبوع|يوم|كيلو|kg|year|عام))`),
  re(`${B}${GO}\\s+(?:ل|الي|ع)\\s*(?:ل|ال|لل)?(?:${P}|سؤال)?\\s*(?:ال)?(${WORDS}|\\d{1,2})${Z}`),
  re(`\\b(${EN})\\s+(?:patient|case|one)\\b|\\b(?:patient|case)\\s*(?:no\\.?|number|#)?\\s*(\\d{1,2})\\b(?!\\s*-?\\s*(?:year|y\\/?o|kg|month|week))`)];
const PREV = re(`${B}(?:و|ف)?(?:ال|لل|بال|عال)(?:${P})\\s+(?:(?:ال)(?:${LASTW})|(?:اللي|الي|يلي)\\s+(?:كان\\s+)?قبل\\S*|قبله|قبلها)${Z}|${B}${GO}\\s+(?:ل|الي|ع)\\s*(?:لل|ال|ل)?(?:${LASTW}|قبل\\S*|اللي قبل\\S*|الي قبل\\S*)${Z}|\\b(?:previous|earlier|last|prior)\\s+(?:patient|case|one)\\b`);
// «والأول؟», «الأول بنفع ياخد ibuprofen؟»: the first patient, or the first drug of a list
const BARE = re(`^(?:و?(?:طيب|طب|بس|هلا|بالنسبه|بخصوص)\\s+)*(?:و|ف)?(?:ال|لل)(${WORDS})${Z}(?=\\s*(?:[؟?،,.]|$|ب?[يت]?نفع|شو|كم|قديش|معه|معها|عنده|عندها|بياخ|بتاخ|بيقدر|بتقدر|ممكن|صار))`);

/* ---------- by what he is ---------- */
const D = '(?:و|ف)?(?:ال|لل|عال|بال|هال|هاد ال|هاي ال|هديك ال|هداك ال)';
const sexOf = (c) => c.sex || (c.preg || c.lact ? 'f' : '');
const kid = (c) => (c.age != null ? c.age < 156 : !!c.child), old = (c) => (c.age != null ? c.age >= 720 : c.old ? true : null);
const y = (b) => (b ? 2 : 0);
// each: the words, and how well a card fits them: 2 yes, 1 it may, 0 no
const KIND = [
  [`حامل|حبلي`, (c) => y(c.preg)], [`مرضع|مرضعه`, (c) => y(c.lact)],
  [`طفل|رضيع|ولد`, (c) => (kid(c) ? (sexOf(c) === 'f' ? 1 : 2) : 0)], [`مولود|بيبي|ولاد`, (c) => y(kid(c))], [`طفله|رضيعه`, (c) => (kid(c) ? (sexOf(c) === 'f' ? 2 : sexOf(c) === 'm' ? 0 : 1) : 0)],
  [`كبير (?:ب?ال)?(?:سن|عمر)|كبيره (?:ب?ال)?(?:سن|عمر)`, (c) => (kid(c) ? 0 : old(c) == null ? 1 : y(old(c)))], [`ختيار|مسن|حج|زلمه الكبير|رجل الكبير`, (c) => (kid(c) || sexOf(c) === 'f' ? 0 : old(c) == null ? 1 : y(old(c)))], [`ختياره|عجوز|مسنه|حجه`, (c) => (kid(c) || c.preg || c.lact ? 0 : old(c) == null ? 1 : y(old(c)))],
  [`رجل|رجال|زلمه|شب|شاب|سيد`, (c) => (kid(c) || sexOf(c) === 'f' ? 0 : sexOf(c) === 'm' ? 2 : 1)],
  [`ست(?!\\s*(?:ساعات|ايام|سنين|شهور|اشهر|حبات|مرات|اسابيع))|سيده|مره(?= ال| اللي| الحامل|\\s*[؟?])|مرا|امراه|صبيه|شابه|بنت|مريضه(?=\\s*(?:[؟?،,.]|$|اللي|الي |يلي))`, (c) => (sexOf(c) === 'f' ? (kid(c) ? 1 : 2) : sexOf(c) === 'm' ? 0 : 1)],
].map(([w, fit]) => [re(`${B}${D}(?:${w})${Z}`), fit]);
const KIND_EN = [[/\bpregnant\b/i, (c) => y(c.preg)], [/\b(?:breast-?feeding|lactating|nursing)\b/i, (c) => y(c.lact)], [/\b(?:child|kid|infant|baby|toddler|newborn)\b/i, (c) => y(kid(c))],
  [/\b(?:elderly|old(?:er)?)\b/i, (c) => (kid(c) ? 0 : old(c) == null ? 1 : y(old(c)))], [/\b(?:woman|lady|girl|female)\b/i, (c) => (sexOf(c) === 'f' ? 2 : sexOf(c) === 'm' ? 0 : 1)], [/\b(?:man|guy|gentleman|boy|male)\b/i, (c) => (sexOf(c) === 'm' ? 2 : sexOf(c) === 'f' ? 0 : 1)]];
const KIN = re(`${B}(?:و|ل|ف)?(امي|ابوي|ابني|بنتي|اخوي|اختي|جدي|ستي|سيدي|زوجي|جوزي|مرتي|زوجتي|جاري|جارتي|خالتي|عمتي|عمي|خالي|صاحبي|صاحبتي|صديقي|صديقتي)${Z}|\\bmy\\s+(father|mother|dad|mom|son|daughter|wife|husband|brother|sister|friend|uncle|aunt|grandfather|grandmother)\\b`);
const KIN_AR = { father: 'ابوي', dad: 'ابوي', mother: 'امي', mom: 'امي', son: 'ابني', daughter: 'بنتي', brother: 'اخوي', sister: 'اختي', grandfather: 'جدي', grandmother: 'ستي' };
export const KIN_OF = (s) => { const m = KIN.exec(s), w = m ? (m[1] || m[2]).toLowerCase() : ''; return w === 'سيدي' ? 'جدي' : KIN_AR[w] || w; };
// «مريض القلب», «تبع النقرس», «صاحب القرحة», «اللي بياخد warfarin», «اللي عمره 70», «the one on warfarin», «the gout patient»
const STOP = '(?=\\s*(?:[،,؟?.:؛\\n]|$)|\\s+(?:شو|ايش|كم|قديش|هل|متي|كيف|ليش|ممكن|ب?[يتن]?نفع|[بيتن]*قدر|[بيتن]*صير|ب?[نيت]?عطي\\S*|بنعطي\\S*|نعطي\\S*|صار|صارت|لازم|في اشي|what|which|can|could|should|is|does|how|may|would)(?![\\p{L}]))';
const OF = [re(`${B}(?:و|ف)?(?:(?:ل|ب|عن |مع |عند )?(?:مريض|مريضه|زبون|زبونه|زلمه|رجل|ست|شب)\\s+(?=ال\\s*(?!${WORDS}|${LASTW})\\p{L}|[a-z])|(?:ال|لل|عال)(?:مريض|مريضه|زبون|زبونه)\\s+(?=ال\\s*(?!${WORDS}|${LASTW}|لي)\\p{L})|ل(?:مريض|مريضه)\\s+(?!${WORDS}|جديد|عمر|وزن|مع|عند|صار|بيا|بتا|كان))([^؟?،,]{2,60}?)${STOP}`),
  re(`${B}(?:و|ف)?(?:ل|ال|لل)?(?:صاحب|صاحبه|ابو|ام|تبع|تبعت|تاع|تاعت|بتاع)\\s+(?=ال)([^؟?،,]{2,50}?)${STOP}`),
  re(`${B}(?:ل|ال)?(?:اللي|يلي|الي|للي)\\s+(?:كان\\s+|كانت\\s+)?((?:مع|عند)(?:ه|ها)|[بي]*[يت]اخ[دذ]|ماشي\\S*|علي|عمره|عمرها|وزنه|وزنها|حامل|مرضع)\\s*([^؟?،,]{0,50}?)${STOP}`),
  /\b(?:the|that)\s+(?:one|patient|man|woman|lady|guy|child|boy|girl|case)\s+((?:with|on|taking|who|that)\s+[^?,.]{2,60}?)(?=\s*(?:[?,.]|$)|\s+(?:what|which|can|could|should|is|does|how|may|would)\b)/iu,
  /\b(?:the|for the|about the)\s+((?!first|second|third|fourth|fifth|same|new|next|other|last|previous|earlier)[a-z][a-z\d -]{2,40}?)\s+(?:patient|case|man|woman|lady|guy|one)\b/iu];
const DULL = re(`^(?:ال)?(?:مريض\\S*|زبون\\S*|اللي|الي|يلي|مع|معه|معها|عند|عنده|عندها|عمره|عمرها|وزنه|وزنها|علي|دوا|ادويه|بياخد|بتاخد|ياخد|كان|كانت|هاد|هاي|هداك|هديك|من|في|عن|كمان|نفسه|نفسها|هلا|سنه|سنين|كيلو|شهر|شهور|مرض|قبل|شوي|حكينا|حكيت|سالت|سالتك|عنه|عنها|with|who|has|have|had|takes?|taking|that|the|one|on|and|for|is|was|a|an|patient|disease|years?|old|his|her)$`);
const stem = (w) => w.replace(/^(?:و?ال|و?لل|بال)(?=\p{L}{3})/u, '').replace(/(?:ات|ه)$/u, '');
const textOf = (c) => ar(digits([...(c.s || []), sayCard({ ...c, s: undefined }), ...chipsOf(c).map((x) => x.t), ...chipsOf(c, true).map((x) => x.t)].join(' '))).toLowerCase();
// how well a card fits «القلب», «بياخد warfarin», «عمره 70 سنة»: all its words are of him
export function fits(c, words) {
  const s = ar(digits(words)).toLowerCase(), f = facts(`مريض معه ${s}`), t = textOf(c), has = (a, b) => (a || []).every((x) => (b || []).includes(x));
  if (f.age != null) return c.age == null ? 1 : Math.abs(c.age - f.age) < 12 ? 2 : 0;
  if (f.kg) return !c.kg ? 1 : c.kg === f.kg ? 2 : 0;
  if (f.cr) return !c.cr ? 1 : c.cr === f.cr ? 2 : 0;
  if (f.old) return kid(c) ? 0 : old(c) == null ? 1 : y(old(c));
  if (f.preg && !c.preg) return 0; if (f.lact && !c.lact) return 0;
  if (f.al) return c.al && ([...f.al.f].some((k) => (c.al.f || []).includes(k)) || f.al.d.some((k) => (c.al.d || []).includes(k))) ? 2 : 0;
  if (/حساسي|allerg/.test(s) && !/موسم|season/.test(s)) return c.al ? 2 : 0;
  if (/كلي|كلوي|kidney|renal/.test(s)) return (c.g || []).includes('renal') || c.cr || c.dial || c.stage ? 2 : 0;
  if (/^(?:ال)?قلب|heart/.test(s.trim())) return (c.g || []).includes('hf') || /قلب|heart/.test(t) ? 2 : 0;
  if (/مميع|مسيل|سيول|blood thinner|anticoag/.test(s)) return (c.meds || []).some((w) => /warfarin|xaban|dabigatran|parin|مميع/i.test(w)) ? 2 : 0;
  const fact = [[f.g, c.g], [f.has, c.has], [f.meds, c.meds]].filter(([a]) => (a || []).length);
  if (fact.length) return fact.every(([a, b]) => has(a, b)) ? 2 : 0;
  const ws = s.replace(/[^\p{L}\d\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 2 && !DULL.test(w));
  return ws.length ? (ws.every((w) => t.includes(stem(w))) ? 2 : 0) : -1;
}
/* ---------- which one ---------- */
// «شو المضادات الآمنة للحوامل؟», «اشرح السكري عند الأطفال» are about nobody
const STUDY = re(`${B}(?:اشرح\\S*|شرح|اليه|ميكانيكي\\S*|تصنيف\\S*|تعريف|عرف\\S*|شو يعني|شو هو|شو هي|الفرق|فرق|قارن\\S*|لخص\\S*|ملخص|كويز|شابتر|محاضره|سلايد\\S*|جدول|بطاقات|برزنتيشن|حوامل|الحوامل|للحوامل|الاطفال|للاطفال|المرضعات|للمرضعات)${Z}|^\\s*\\/|\\b(?:explain|mechanism|define|definition|difference|compare|summar\\w+|quiz|chapter|lecture|slides?|flashcards?)\\b`);
// told as somebody not met yet: «مريضة عمرها 50 معها جلوكوما»; the number before it is the student's own count
const INTRO = re(`${B}(?:و|ل)?(?:مريض|مريضه|رجل|زلمه|شب|شاب|شابه|زبون|زبونه|ولد|عجوز|ختيار|ختياره|امراه|شخص|سيده|واحد|وحده|صبيه|بنت|ست|طفل|طفله|رضيع|رضيعه|حامل|مرضع)\\s+(?:حامل |مرضع |كبير\\S* )?(?:عمر|معه|معها|عنده|عندها|بياخ|بتاخ|وزن|لدي|بال(?:شهر|اسبوع))|\\b(?:an?)\\s+(?:[\\w-]+\\s+){0,4}?(?:patient|man|woman|lady|boy|girl|child|infant|baby)\\b|(?<!\\b(?:the|that|this|other|for)\\s)\\b\\d{1,3}\\s*-?\\s*(?:y\\/?o|years?[- ]old)\\b`);
const BABY = /(?:[يت]?اثر|effect|affect|harm|safe|[يت]?ضر|خطر|يوصل|بوصل|ينتقل|بينتقل|حليب|امن علي|امان|رضاع)/i;
const SHE = re(`${B}(?:و)?(?:وزنها|عمرها|عندها|ب?[يتن]?عطيها|بنعطيها|نعطيها|الها|هي)${Z}|\\b(?:she|her)\\b`), HE = re(`${B}(?:و)?(?:وزنه|عمره|عنده|هو)${Z}|\\b(?:he|his|him)\\b`);
const BOTH = re(`${B}(?:و|ل)?(?:المريضين|للمريضين|المريضتين|الحالتين|للحالتين|لكل المرضي|كل المرضي|المرضي التنين|مين فيهم|اي واحد فيهم)${Z}|\\b(?:both|all) (?:the )?(?:patients|cases|of them)\\b`);
const same = (a, b) => !!a && !!b && a.id === b.id;
/* ---------- two of the same description (2027-01-02) ---------- */
// «والطفل اللي عمره 6 سنين معه ربو» after a boy of 6 with a fever, «والطفل التاني», «وأخوه معه ربو»: all went to the boy in hand
const KW = 'طفل|طفله|ولد|بنت|رضيع|رضيعه|بيبي|حامل|مرضع|مرضعه|رجل|زلمه|شب|ست|سيده|صبيه|ختيار|ختياره|عجوز|مسن|مسنه';
const ORDK = re(`${B}(?:و|ف)?(?:ال|لل|عال|بال)(${KW})\\s+(?:ال(${WORDS})|رقم\\s*(\\d))${Z}`);
const AGED = [re(`${B}(?:و|ف)?(?:(?:ال|لل|عال|بال|ل)?(?:${KW}|مريض|مريضه)\\s+)?(?:ل)?(?:(?:اللي|يلي|الي|للي)\\s+(?:كان\\s+|كانت\\s+)?عمر(?:ه|ها)|(?<=ال\\S+\\s)(?:ابو|ام)(?:\\s+ال)?)\\s*\\d{1,3}\\s*(?:سن\\S*|شه\\S*|اشهر|اسبوع|اسابيع|يوم|ايام|عام)?`),
  /\b(?:the|that)\s+(?!other)(?:[a-z]+\s+){0,2}?\d{1,3}\s*-?\s*(?:year|month|week|day)s?\s*-?\s*old\b(?:\s+(?:child|kid|boy|girl|man|woman|patient|lady|one)\b)?/iu];
const OTHER_EN = /\bthe other\s+((?:[\w-]+\s+){0,3}?(?:patient|one|child|kid|boy|girl|man|woman|lady|infant|baby|guy|(?:\d{1,3}\s*-?\s*(?:year|month|week|day)s?\s*-?\s*old))(?:\s+(?:child|kid|boy|girl|man|woman|patient|lady))?)\b/iu;
// «كمان مريض عمره 60»
const AGAIN = re(`^(?:[^\\p{L}]*(?:طيب|طب|هلا|و|في|عندي|هسا)\\s+)*[^\\p{L}]*(?:و|في )?(?:كمان|برضو)\\s+(?:في\\s+|عندي\\s+)?(?:واحد|وحده|مريض|مريضه|زبون|زبونه|شخص|حاله|${KW})\\s+(?!ال|نفس)(?=\\S)`);
const RELW = 'اخوه|اخوها|اخته|اختها|ابنه|ابنها|بنته|بنتها|طفلها|امه|امها|ابوه|ابوها|زوجها|جوزها|زوجته|مرته|توامه|توامها|جده|جدها|جدته|جدتها', TWIN = '(?:ال)?توام';
const REL = re(`^(?:(?:طيب|طب|هلا|هسا|بس|كمان|و|بالنسبه ل?|بخصوص|عن)\\s*)*(?:و|ل|ف)?(${RELW})((?:\\s+(?:${TWIN}|ال(?:صغير|كبير|صغيره|كبيره)|كمان|برضو))*)(?=\\s*[؟?،,]|\\s+(?:مع|عند|عمر|وزن|ب[يت]?[يت]?اخ|حامل|مرضع|بد|ب?[يت]?نفع|[بيت]*قدر|شو|ايش|كم|صار|مريض|ممكن|نعطي|بنعطي)|\\s*$)|^(?:(?:and|ok|so|now|what about|how about|as for|but)\\s+)*(?:his|her)\\s+(twin\\s+)?(?:\\w+\\s+)?(brother|sister|mother|father|son|daughter|husband|wife|mom|dad|twin)\\b`);
const REL_F = /^(?:اخته|اختها|بنته|بنتها|امه|امها|زوجته|مرته|جدته|جدتها|sister|mother|mom|daughter|wife)$/, REL_BABY = /^(?:ابنها|بنتها|طفلها|son|daughter)$/;
const relOf = (s) => { const m = REL.exec(s); return m ? { w: (m[1] || m[4]).toLowerCase(), twin: !!m[3] || /توام|twin/i.test(`${m[1] || ''}${m[2] || ''}${m[4] || ''}`), all: m[0] } : null; };
// told of him later: «الطفل اللي عمره 6 سنين صار معه إسهال» is the same one
const LATER = re(`${B}(?:و|ف)?(?:صار|صارت|طلع|طلعت|ظهر|كمان|برضو|هلا|اليوم|رجع|رجعت|نسيت|لسا|زاد|نفس\\S*)${Z}|\\b(?:now|also|later|turned|developed|still|same)\\b`);
// something told that is not in his card
const news = (c, s, ill = true) => { const f = facts(`مريض ${s}`); return ['g', 'has', 'meds'].some((k) => (f[k] || []).some((x) => !(c[k] || []).includes(x))) || !!(f.al && (!c.al || f.al.f.some((k) => !c.al.f.includes(k)) || f.al.d.some((k) => !c.al.d.includes(k)))) || !!(f.preg && !c.preg) || !!(f.lact && !c.lact) || (ill && illOf({ s: [s] }).some((x) => fits(c, x) === 0)); };
const kindFit = (w) => (KIND.find(([r]) => r.test(`ال${w}`)) || [0, () => 0])[1], byId = (l) => l.slice().sort((a, b) => a.id - b.id);
function twin(cur, prev, all, s) {
  // «وأخوه معه ربو، شو نعطيه؟»: another one. «أخوه معه G6PD، بنفع نعطيه nitrofurantoin؟» may be asked for either
  const r = relOf(s);
  if (r && cur) {
    const was = all.filter((c) => c.w === r.w); if (was.length === 1) return { to: was[0] };
    const rest = s.slice(s.indexOf(r.all) + r.all.length), f = REL_F.test(r.w), mine = sexOf(cur), she = /(?<!\p{L})(?:ب?ت(?:اخ[دذ]|قدر|ستعمل|ستخدم)|ب?[ن]?عطيها|الها|علاجها|جرعتها)(?!\p{L})|\b(?:she|her)\b/u.test(rest), he = /(?<!\p{L})(?:ب?ي(?:اخ[دذ]|قدر|ستعمل|ستخدم)|ب?[ن]?عطيه|اله|علاجه|جرعته)(?!\p{L})|\b(?:he|him|his)\b/u.test(rest), baby = REL_BABY.test(r.w) && (cur.lact || cur.preg);
    // «طفلها عمره شهر، بنفع تاخد codeine؟» is hers, and so is «بضر ابنها؟»
    if (baby && ((she && !he && !f) || (!she && !he && BABY.test(rest)))) return { to: cur, hold: 1 };
    if (mine && she !== he && (mine === 'f') === she && f !== she) return { to: cur, hold: 1 };
    if (!/(?:شو|ايش|كم|قديش|علاج|دوا|جرعه|what|which|how much|dose|treat)/iu.test(rest) && /(?:نفع|قدر|ممكن|مسموح|can|may|should|safe)/iu.test(rest) && !(r.twin || (mine && f === (mine === 'm')))) return { ask: [cur] };
    return { fresh: 1, w: r.w, ...(/توام|twin/.test(r.w) ? {} : { sex: f ? 'f' : 'm' }), ...(r.twin ? { twin: 1 } : {}) };
  }
  if (cur && AGAIN.test(s) && Object.keys(facts(s)).some((k) => k !== 'sex')) return { fresh: 1 };
  // «الطفل التاني»: the second child of the talk, whatever his number; also «the other one», when the second is in hand
  const o = ORDK.exec(s); if (o) {
    const l = byId(all.filter((c) => kindFit(o[1])(c) === 2)), n = o[3] ? +o[3] : nOf(o[2]), c = l[n - 1]; if (!l.length) return null;
    if (c) return (n === 2 && l.length === 2 && same(c, cur)) || (news(c, s) && !LATER.test(s)) ? { ask: l } : { to: c };
    return n === l.length + 1 && news(l[l.length - 1], s) ? { fresh: 1 } : { ask: l };
  }
  const e = OTHER_EN.exec(s); if (e && cur) {
    const k = KIND_EN.filter(([r]) => r.test(e[1])), a = facts(`a ${e[1]} patient`).age, l = prev.filter((c) => k.every(([, f]) => f(c) > 0) && (a == null || (c.age != null && Math.abs(c.age - a) < 12)));
    if (!l.length) return Object.keys(facts(s)).some((x) => !['sex', 'age', 'child'].includes(x)) || illOf({ s: [s] }).length ? { fresh: 1 } : all.length > 1 ? { ask: all } : null;
    return l.length > 1 || (news(l[0], s) && !LATER.test(s)) ? { ask: l } : { to: l[0] };
  }
  // by his age: one whose card says all that is told now is he. With none, it is a new one of the same age or something new in him, and he is asked
  const a = AGED.map((r) => r.exec(s)).find(Boolean); if (a && !STUDY.test(s)) {
    const f = facts(`مريض ${a[0]}`), who = a[0].replace(/\d{1,3}\s*-?\s*[a-z]*\s*-?\s*old\b/iu, ' '), g = [...KIND, ...KIND_EN].filter(([r]) => r.test(who)).map(([, x]) => x); if (f.age == null) return null;
    const l = all.filter((c) => c.age != null && Math.abs(c.age - f.age) < 12 && g.every((x) => x(c) > 0)), told = s.replace(a[0], ' '), yes = l.filter((c) => !news(c, told));
    if (!l.length) return null;
    if (yes.length) return yes.length === 1 ? { to: yes[0] } : { ask: yes };
    return LATER.test(told) && l.length === 1 ? { to: l[0] } : { ask: l };
  }
  return null;
}
export function refer(cur, prev, q0) {
  const q = digits(q0), s = ar(q), all = [...prev, ...(cur ? [cur] : [])];
  if (!all.length || optionsOf(q).length > 2 || q.length > 400) return null;
  const two = twin(cur, prev, all, s); if (two) return two;
  // one patient so far: «مريض الـ warfarin بنفع ياخد paracetamol؟» is he, with no «ال» on «مريض»
  if (!prev.length) { if (STUDY.test(s) || INTRO.test(s)) return null;
    for (const r of OF) { const m = r.exec(s), w = m && m.slice(1).filter(Boolean).join(' ').trim(); if (w && !/(?:عند|تبع)(?:ه|ها)|\d/u.test(w) && fits(cur, w) === 2 && !news(cur, s, false)) return { to: cur }; }
    return null; }
  const back = BACK.test(s), study = STUDY.test(s) && !back, intro = INTRO.test(s.replace(/^.{0,30}?(?:الي|ل)\s*(?=مريض)/u, ''));
  if (BOTH.test(s)) return { ask: all };
  const to = [], add = (c) => { if (c && !to.some((x) => same(x, c))) to.push(c); };
  // 1. by number
  for (const r of BY_N) { const m = r.exec(s); if (!m) continue;
    const k = nOf(m.slice(1).find(Boolean)), c = all.find((x) => x.id === k), rest = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length);
    if (!c) { if (back) return { ask: all }; if (cur && k === Math.max(...all.map((x) => x.id || 0)) + 1 && news(cur, rest)) return { fresh: 1 }; continue; }   // «والمريض التالت معه صداع», with two so far
    if (!back && (INTRO.test(rest) || clash(c, facts(rest)) || (/^\s*(?:و|طيب |طب )*\s*(?:ال)?(?:حاله|case|سؤال)/iu.test(s) && Object.keys(facts(rest)).filter((x) => x !== 'sex').length > 1))) return null;
    add(c); break; }
  if (!to.length && PREV.test(s)) { if (!intro || back) add(prev[prev.length - 1]); }
  if (!to.length && !study) { const m = BARE.exec(s); if (m) { const c = all.find((x) => x.id === nOf(m[1])); if (c) return { ask: same(c, cur) ? all : [c, ...all.filter((x) => !same(x, c))] }; } }
  if (study || (intro && !back && !to.length)) return null;
  // 2. by kin
  const kin = KIN.exec(s); if (kin) { const w = KIN_OF(s), l = all.filter((c) => c.w === w || re(`${B}(?:و|ل)?${w}${Z}`).test(ar((c.s || []).join(' ')).toLowerCase())); if (l.length === 1) add(l[0]); else if (!l.length) return null; }
  // 3. by what he is: every word of it has to fit
  const marks = [], baby = (w) => /طفل|رضيع|مولود|بيبي|baby|infant|child/.test(w) && cur && (cur.preg || cur.lact);
  for (const [r, fit] of KIND) for (const m of s.matchAll(re(r.source, 'giu'))) {
    // «وجع بالرجل» is a leg, «بضر الطفل؟» in the talk of a nursing mother is her own
    if (/رجل$/u.test(m[0]) && (/بال/.test(m[0]) || /(?:وجع|جلط\S*|تورم|الم|التهاب|كسر|حك\S*|تحت|اصابع|كاحل)\s*$/u.test(s.slice(0, m.index)))) continue;
    if (baby(m[0])) { if (!prev.some(kid) || BABY.test(s)) continue; }
    // «الست الحامل» is one
    const near = !/^و/.test(m[0]) && marks.find((x) => Math.abs(m.index - x.end) < 3 || Math.abs(x.at - m.index - m[0].length) < 3); if (near) { const f = near.fit; near.fit = (c) => Math.min(f(c), fit(c)); near.at = Math.min(near.at, m.index); near.end = Math.max(near.end, m.index + m[0].length); } else marks.push({ at: m.index, end: m.index + m[0].length, fit }); }
  if (/\b(?:the|that|for the|about the)\b/i.test(s)) for (const m of s.matchAll(/\b(?:the|that)\s+((?:[\w-]+\s+){0,3}?(?:woman|man|lady|guy|girl|boy|child|kid|infant|baby|female|male|patient|one|toddler|gentleman))\b/gi)) { const l = KIND_EN.filter(([r]) => r.test(m[1])); if (l.length && !(baby(m[1]) && (!prev.some(kid) || BABY.test(s)))) marks.push({ at: m.index, end: m.index + m[0].length, fit: (c) => Math.min(...l.map(([, f]) => f(c))) }); }
  for (const r of OF) for (const m of s.matchAll(re(r.source, 'giu'))) { const words = m.slice(1).filter(Boolean).join(' ').trim(); if (!words || fits(all[0], words) < 0) continue;
    // «مريض السكر عنده 250»: his sugar, and nobody met
    if (/^(?:و|ف)?(?:ل)?(?:مريض|زبون)/u.test(m[0]) && /(?:عند|تبع)(?:ه|ها)|\d/u.test(words)) continue;
    const at = m.index, end = at + m[0].length, near = marks.find((x) => x.at <= at && at - x.end < 3);
    // a patient with no «ال», and more than one thing told of him, is a new one
    if (!near && /^(?:و|ف)?(?:ل)?(?:مريض|مريضه|زبون|زبونه)\s+(?!ال)/u.test(m[0]) && (/^(?:و|ف)?(?:مريض|مريضه|زبون)/u.test(m[0]) || Object.keys(facts(s)).filter((k) => k !== 'sex').length > 1)) continue;
    if (near) { const f = near.fit; near.end = end; near.fit = (c) => Math.min(f(c), fits(c, words)); near.d = 1; } else if (!marks.some((x) => at < x.end && x.at < end)) marks.push({ at, end, d: 1, one: /^(?:و|ف)?(?:ب|عن |ال)?(?:مريض|زبون|زلمه|رجل|ست|شب|صاحب|ابو)/u.test(m[0]), fit: (c) => fits(c, words) }); }
  let unsure = null;
  for (const x of marks) {
    const here = cur ? x.fit(cur) : 0, yes = prev.filter((c) => x.fit(c) === 2), may = prev.filter((c) => x.fit(c) === 1);
    // «اللي معها حساسية», and two of them have one: it was said to tell them apart
    if (x.d && here === 2 && yes.length && !back) { unsure = [...yes, cur]; continue; }
    if (here === 2 && !(back && yes.length)) { add(cur); continue; }
    if (yes.length === 1 && here !== 2) { add(yes[0]); continue; }
    if (yes.length === 1 && back) { add(yes[0]); continue; }
    if (yes.length > 1) { unsure = yes; continue; }
    if (here === 1) continue;
    if (may.length) { unsure = may.length > 1 ? may : all; continue; }
    // «مريض السبعين»: one of them, and no word of it is in a card
    if (back || x.one) unsure = all; }
  if (to.length > 1) return { ask: to };
  if (to.length) return { to: to[0] };
  if (unsure) return { ask: unsure.length > 1 ? unsure : all };
  if (back && /^.{0,60}(?:مريض|حاله|patient|case)/iu.test(s)) return { ask: all };
  // 4. «وزنها 70», «شو نعطيها؟» while a man is in hand and a woman was there before him
  if (!marks.length && cur && !intro && !someone(s)) { const sx = sexOf(cur), she = SHE.test(s), he = HE.test(s);
    if (sx && she !== he && ((she && sx === 'm') || (he && sx === 'f'))) { const l = prev.filter((c) => sexOf(c) === (she ? 'f' : 'm')); if (l.length) return { ask: [...l, cur] }; } }
  return null;
}
// what cannot be of the same one: his age, his sex with a case around it
export function clash(c, f) {
  return (f.age != null && c.age != null && Math.abs(f.age - c.age) >= 12) || (f.age != null && c.age == null && ['g', 'has', 'meds', 'al', 'preg'].some((k) => f[k]) && !['g', 'has', 'meds'].some((k) => (f[k] || []).some((x) => (c[k] || []).includes(x))));
}
/* ---------- about nobody of the talk ---------- */
// «بنفع aspirin للأطفال؟» and «شو جرعة nefopam للبالغ؟» right after a diabetic with a glucose of 55 got his low sugar warning on top (his try on the site, 2027-01-02).
// A whole question (its drug or illness is in it) that says for whom, and he is not one of them: it is read with no patient and no turns. 1: for another kind of
// person, so the gate leaves the patient out too · 2: for any adult, and the gate still knows him · 0: it may be of him
const HIS = re(`${B}(?:[نيتب]*عطي(?:ه|ها)|اله|الها|معها?|هالمريض\\S*|لهالمريض\\S*|المريض\\S*|نفس\\S*|كمان|لو|اذا)${Z}|\\b(?:him|her|he|she|this patient|the patient|also|if)\\b`);
const FOR = [[re(`${B}(?:لل|ل|عند (?:ال)?|بال)(?:اطفال|طفل|طفله|رضع|رضيع|ولاد|بيبي)${Z}|\\b(?:in|for|to) (?:a |an |the )?(?:child\\w*|kids?|infants?|bab(?:y|ies)|newborns?|toddlers?)\\b|\\bp(?:a)?ediatric`), (c) => kid(c)],
  [re(`${B}(?:لل|ل|عند (?:ال)?)(?:حامل|حوامل)${Z}|${B}(?:ب|اثناء |خلال |في )(?:ال)?حمل${Z}|\\b(?:in|during|for) (?:a )?pregnan\\w*`), (c) => !!c.preg],
  [re(`${B}(?:لل|ل|عند (?:ال)?)(?:مرضع|مرضعات|مرضعه)${Z}|${B}(?:ب|اثناء |خلال )(?:ال)?رضاع\\S*${Z}|\\b(?:in|during|for|while) (?:a )?(?:breast-?feeding|lactati\\w*|nursing)`), (c) => !!c.lact],
  [re(`${B}(?:لل|ل|عند (?:ال)?)(?:كبار (?:ب?ال)?(?:سن|عمر)|مسنين|ختياريه)${Z}|\\b(?:in|for) (?:the )?(?:elderly|older (?:adults|people|patients))\\b`), (c) => old(c) !== false && !kid(c)]];
const ADULT = re(`${B}(?:لل|ل|عند (?:ال)?)(?:بالغ|بالغين|كبار|بالغ\\S*)${Z}(?! (?:ب?ال)?(?:سن|عمر))|\\b(?:in|for) (?:an )?adults?\\b|\\badult dos`);
const ANY = re(`${B}(?:ل|لا?ي |عند |عند اي )(?:حد|حدا|واحد|وحده|شخص|مريض|مريضه|مرضي|ناس|اللي|الي|يلي)${Z}|${B}للي${Z}|\\b(?:for|to|in) (?:someone|anyone|somebody|a (?:patient|person)|patients|people)\\b`);
export function apart(c, q0) {
  const q = digits(q0), s = ar(q); if (!full(c) || q.length > 200 || HIS.test(s) || !(found(q).length || illsOf(q).length)) return 0;
  const l = FOR.filter(([r]) => r.test(s)); if (l.length) return l.some(([, his]) => his(c)) ? 0 : 1;
  if (ADULT.test(s)) return 2;
  const m = ANY.exec(s); if (!m) return 0;
  const f = facts(`مريض ${s.slice(m.index + m[0].length)}`), k = Object.keys(f).filter((x) => x !== 'sex'), his = (a, b) => (Array.isArray(a) ? a.some((x) => (b || []).includes(x)) : a && typeof a === 'object' ? !!b : a === b || (b != null && Math.abs(a - b) < 12));
  return k.length && !k.some((x) => his(f[x], c[x])) ? 1 : 0;
}
/* ---------- asked ---------- */
const NTH = ['', 'الأول', 'التاني', 'التالت', 'الرابع', 'الخامس', 'السادس', 'السابع', 'التامن'];
export const nameOf = (c, en = false) => (en ? `Patient ${c.id}` : NTH[c.id] ? `المريض ${NTH[c.id]}` : `المريض رقم ${c.id}`);
// what tells him from the others he is asked about comes first: two children of 6 are «6 سنين، حرارة» and «6 سنين، ربو»
const brief = (c, en, l = []) => { const t = (x) => chipsOf(x, en).map((y) => y.t.replace(/^(?:العمر|الوزن|دوا):\s*/, '')), a = t(c), o = l.filter((x) => x.id !== c.id).map(t), own = a.filter((x) => !o.every((y) => y.includes(x)));
  const say = (o.length && a.length > 3 ? [...new Set([a[0], ...own, ...a])] : a).slice(0, 3).join(en ? ', ' : '، '), twin = o.some((y) => y.join() === a.join()); return (!twin && say) || one((c.s || [''])[0]) || say; };
const one = (x) => String(x).replace(/\s*(?:شو|ايش|كم|ب?[يت]نفع|what|which|can)\s.*$/iu, '').slice(0, 60);
export const whoAsk = (l0, en = false) => { const l = byId(l0).slice(-5); return { ask: en ? 'Which patient do you mean?' : 'عن أي مريض بتسأل؟', quick: [...l.map((c) => `${nameOf(c, en)}: ${brief(c, en, l)}`), en ? 'A new patient' : 'مريض جديد'] }; };
export function saidWho(of, all, q0) {
  const s = ar(digits(q0)).trim(); if (!s || s.length > 200) return null;
  const l = all.filter((c) => of.includes(c.id)), k = [false, true].map((en) => whoAsk(l, en).quick.slice(0, -1).findIndex((x) => s === ar(digits(x)))).find((i) => i >= 0), hit = k === undefined ? null : byId(l).slice(-5)[k];
  if (hit) return { to: hit };
  if (/^(?:و?(?:لا|عن)\s*)?(?:مريض|حاله|واحد)\s+(?:جديد|جديده|تاني غير\S*|غيرهم)\S*$|^(?:a )?new (?:patient|one)$/iu.test(s)) return { fresh: 1 };
  const m = s.match(re(`^(?:عن |لل|ل|ال)*(?:المريض |مريض |patient |the )?(?:ال)?(${WORDS}|${EN}|\\d{1,2})(?:\\s+(?:patient|one|مريض))?[.!،,]?$`));
  if (m) { const c = all.find((x) => x.id === nOf(m[1])); if (c) return { to: c }; }
  if (/^(?:ال)?(?:حالي|اخير|هاد|هاي|نفسه|نفسها|the last one|this one|the current one)$/iu.test(s)) return { to: all[all.length - 1] };
  if (s.split(/\s+/).length > 7 || /[؟?]/.test(s)) return null;
  const r = refer(null, all, s) || refer(null, all, `ال${s.replace(/^(?:ال|لل|عن |ل)/, '')}`) || refer(null, all, `المريض اللي معه ${s}`) ; return r && r.to ? { to: r.to } : null;
}
// «نرجع للأول، شو البديل؟» → «شو البديل؟»: his number says nothing to the search or to the writer, who see his card
export function noNumber(q0) {
  let q = digits(q0).replace(/[\u064B-\u0652\u0640]/g, '');
  const r = relOf(ar(q)); if (r) return asOne(q);
  for (const r of [BY_N[1], BY_N[0], BY_N[2], PREV]) { const m = r.exec(ar(q)); if (!m) continue;
    const a = q.slice(0, m.index), z = q.slice(m.index + m[0].length).replace(/^[\s،,:؛.-]+/, ''), lead = !ar(a).replace(LEADS, ' ').replace(/[^\p{L}]/gu, '');
    const out = lead ? z : `${a}${/[a-z]/i.test(m[0]) ? 'this patient' : 'لهالمريض'} ${z}`; return out.replace(/[^\p{L}]/gu, '').length > 2 ? out.replace(/\s+([؟?])/g, '$1').trim() : q0; }
  return q0;
}
// «وأخوه معه ربو، شو نعطيه؟» → «مريض معه ربو، شو نعطيه؟»: he is the patient now, and «his brother» would be read as somebody's family history
export const isRel = (q0) => !!relOf(ar(digits(q0)));
export const asOne = (q0) => { const q = digits(q0).replace(/[\u064B-\u0652\u0640]/g, ''), r = relOf(ar(q)); return r ? `${/[a-z]/.test(r.w) ? 'A patient' : REL_F.test(r.w) ? 'مريضة' : 'مريض'} ${q.slice(ar(q).indexOf(r.all) + r.all.length).trim()}`.trim() : q0; };
// «طيب والحامل؟», «والأول؟»: the patient alone, with no question of its own. «نرجع للمريض الأول»: not even that
const LEADS = re(`${B}(?:طيب|طب|بس|هلا|هسا|و|ف|بالنسبه|بخصوص|عن|خلص|خلينا|اه|اوك|ل|لل|الي|رجوع|كمان|مره|شوي|يعني|هو|هي|ok|okay|so|and|but|what about|how about|as for|regarding|now|the|to|of|about)${Z}`, 'giu');
export function onlyNames(q0) {
  let s = ar(digits(q0)).trim(); if (s.length > 90) return '';
  const go = BACK.test(s) && !/[؟?]/.test(s);
  for (const r of [REL, ORDK, ...AGED, OTHER_EN, ...BY_N, PREV, BARE, ...OF, ...KIND.map(([x]) => x), KIN, re(GO), /\b(?:back to|return(?:ing)? to|go(?:ing)? back to|let'?s|can we)\b/iu, /\b(?:the|that)\s+(?:[\w-]+\s+){0,2}?(?:woman|man|lady|guy|girl|boy|child|kid|infant|baby|patient|one)\b/iu]) s = s.replace(re(r.source, 'giu'), ' ');
  return s.replace(LEADS, ' ').replace(re(`${B}(?:ال|لل|ل)?(?:${P}|patient|case)${Z}`, 'giu'), ' ').replace(/[^\p{L}]/gu, '').length < 2 ? (go ? 'go' : 'ask') : '';
}
export const backSay = (c, en = false) => (en ? `OK, back to ${nameOf(c, true).toLowerCase()} (${brief(c, true)}). What would you like to know?` : `تمام، رجعنا لـ${nameOf(c).replace(/^ال/, 'لم')} (${brief(c, false)}). شو بدك تعرف؟`).replace('لـلم', 'للم');
