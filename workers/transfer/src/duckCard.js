// The patient's card (owner, 2027-01-01: «اه ابنيه عالتجريبي»): what the student said of the patient, read once by code and kept for the whole talk, above the chat, where he can
// take a fact off or add one. Every question, search and check gets it, so «شو البديل؟» is about this patient whatever its wording. It replaces looking back over
// the talk's last turns (patientOf in duckFollow.js, which stays for a request with no card). No name is kept, and it lives in the chat, not on the server.
//   fill(card, q)     → the card after this message: the same one, with more in it, or a new one for another patient
//   sayCard(card)     → its facts as a sentence that every check of a patient reads (groupsOf, allergyOf, weightOf, crOf, ageDays)
//   chipsOf(card, en) → [{ k, t }] for the page · drop(card, k) → without that fact
//   need(card, q)     → what is asked before a dose that hangs on it, { f, ask, quick } or null · answered(card, q) → its reply, read
import { allergyOf, ar, FAMS, found, isAllergen } from './duckFamily.js';
import { groupsOf, isSpecial } from './duckGroup.js';
import { ageMonths, badKidney } from './duckKeep.js';
import { crOf } from './duckRow.js';
import { digits } from './duckTrust.js';
import { weightOf } from './duckWeight.js';
import { optionsOf } from './duckParts.js';

const PERSON = /(?<!\p{L})و?(?:مريض|مريضه|واحد|وحده|رجل|رجال|زلمه|شب|صبيه|بنت|ست|ختيار\S*|عجوز|حامل|مرضع|طفل|طفله|رضيع|رضيعه|مولود|سيده|عامل|عامله|طالب|طالبه|امي|ابوي|ابني|بنتي|اخوي|اختي|جدي|ستي|سيدي|زوجي|جوزي|مرتي|زوجتي|جاري|جارتي|خالتي|عمتي|عمي|خالي|صاحبي|صاحبتي)(?!\p{L})|\b(?:an?|my|the|this)\s+(?:[\w-]+\s+){0,4}?(?:patient|man|woman|lady|boy|girl|child|infant|baby|mother|father|son|daughter|wife|husband)\b/iu;
const LEAD = /^\s*(?:طيب|طب|و|اذا|لو|بس|يعني|what if|and|but|if|so)(?!\p{L})|^\s*و(?=\p{L})/iu;
// a study question says «حامل» too: «شو المضادات الآمنة للحامل؟», «ليش ممنوع للأطفال؟». That is no patient to keep
const GENERAL = /(?<!\p{L})(?:لل?(?:حامل|حوامل|اطفال|مرضع|مرضعات|طفل)|عند (?:ال)?(?:حوامل|اطفال|حامل|مرضي)|مرضي|بالحمل|بالرضاعه|الحوامل|الاطفال|المرضي)(?!\p{L})|\b(?:in|during|for)\s+(?:pregnancy|breastfeeding|children|pregnant women|patients)\b/iu;
const STUDY = /(?<!\p{L})(?:اشرح\S*|شرح|اليه|تصنيف\S*|تعريف|عرف\S*|شو يعني|شو هو|شو هي|الفرق|قارن\S*|لخص\S*|ملخص|كويز|شابتر|محاضره|سلايد\S*|جدول|بطاقات|برزنتيشن)(?!\p{L})|^\s*\/|\b(?:explain|mechanism|define|definition|difference|compare|summar\w+|quiz|chapter|lecture|slides?|flashcards?)\b/iu;
const TAKES = /(?<!\p{L})(?:و)?(?:[بي]*[بي]?[يت]?ب?[يت]اخ[دذ]|ماشي\S* علي|بيستعمل|بتستعمل|بيستخدم|بتستخدم|علي)(?!\p{L})|\b(?:takes|taking|is on|on|uses|using|prescribed)\b/giu;
const ASKED = /(?<!\p{L})(?:ب?[يت]?نفع|بقدر|[بيت]*قدر|ممكن|بصير|شو|ايش|قديش|كم|جرع\S*|[بن]*عطي\S*|بدل\S*|بديل\S*)(?!\p{L})|\b(?:can|may|should|dose|which|what|give)\b/giu;

// what he has, said by name: [key, what says it, Arabic, English]
export const HAS = [
  ['asthma', /(?<!\p{L})(?:ال|بال)?ربو(?!\p{L})|asthma/iu, 'ربو', 'asthma'],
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
  ['aura', /migraine with aura|شقيقه مع (?:aura|هاله)/iu, 'شقيقة مع aura', 'migraine with aura'],
];
const GRP = { renal: ['مريض كلى', 'kidney disease'], liver: ['مريض كبد', 'liver disease'], g6pd: ['نقص G6PD', 'G6PD deficiency'], hf: ['قصور قلب (heart failure)', 'heart failure'] };
const MONTH = { اول: 1, ثاني: 2, تاني: 2, ثالث: 3, تالت: 3, رابع: 4, خامس: 5, سادس: 6, سابع: 7, ثامن: 8, تامن: 8, تاسع: 9 };
const one = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u001f<>{}]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const noName = (s) => String(s).replace(/(?<!\p{L})(?:و?[إا]?سم(?:ه|ها|و|ي))\s+\p{L}+(?:\s+\p{Lu}\p{L}+)?/giu, ' ').replace(/\b(?:named|called|name is)\s+\p{L}+/giu, ' ').replace(/[+\d][\d\s-]{6,}\d/g, ' ').replace(/\s+/g, ' ').trim();

// the facts of one message
export function facts(q0) {
  const q = digits(String(q0 || '')), s = ar(q), g = groupsOf(q), c = {};
  if (g.includes('preg') && !/(?:مش|مو|ما (?:هي|طلعت)|طلعت مش) حامل|not pregnant/i.test(s)) {
    c.preg = 1;
    const w = s.match(/(?:اسبوع|weeks?)\s*(?:ال)?\s*(\d{1,2})|(\d{1,2})\s*(?:th|st|nd|rd)?\s*(?:-\s*)?(?:اسبوع|اسابيع|weeks?)/i), m = s.match(/(?:شهر\S*)\s*(?:ال)?(\d)|(\d)\s*(?:شهور|اشهر|شهر|months?)/i), n = s.match(new RegExp(`شهر\\S*\\s*(?:ال)?(${Object.keys(MONTH).join('|')})`));
    if (w) c.wk = +(w[1] || w[2]); else if (m) c.mo = +(m[1] || m[2]); else if (n) c.mo = MONTH[n[1]];
  }
  if (g.includes('lact')) c.lact = 1;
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
  const meds = ds.filter((d) => { const b = s.slice(0, d.at).split(/[؟?.\n]/).pop(), t = last(b, TAKES); return t >= 0 && last(b, ASKED) < t; }).map((d) => d.w);
  if (meds.length) c.meds = [...new Set(meds)].slice(0, 8);
  return c;
}
const KEYS = ['preg', 'wk', 'mo', 'lact', 'age', 'child', 'old', 'kg', 'cr', 'dial', 'stage'];
const full = (c) => !!c && (KEYS.some((k) => c[k]) || ['g', 'has', 'meds', 'ill'].some((k) => (c[k] || []).length) || !!c.al || !!(c.s || []).length);
// what comes from the browser: only these fields, short
export function clean(c) {
  if (!c || typeof c !== 'object') return null;
  const o = {}, l = (x, n) => (Array.isArray(x) ? x.filter((y) => typeof y === 'string').map((y) => one(y, n)).filter(Boolean).slice(0, 8) : []);
  for (const k of KEYS) if (Number.isFinite(+c[k]) && +c[k] > 0) o[k] = +c[k];
  if (+c.age === 0 && c.age !== null && c.age !== undefined) o.age = 0;
  const g = l(c.g, 8).filter((k) => GRP[k]), has = l(c.has, 10).filter((k) => HAS.some((h) => h[0] === k)), meds = l(c.meds, 40), ill = l(c.ill, 60), s = l(c.s, 220).slice(0, 2);
  if (g.length) o.g = g; if (has.length) o.has = has; if (meds.length) o.meds = meds; if (ill.length) o.ill = ill; if (s.length) o.s = s;
  if (c.al && typeof c.al === 'object') { const f = l(c.al.f, 12).filter((k) => FAMS[k]), d = l(c.al.d, 40); if (f.length || d.length) o.al = { f, d, ...(c.al.sev ? { sev: 1 } : {}) }; }
  if (c.no && typeof c.no === 'object') o.no = Object.fromEntries(['kg', 'cr', 'mo'].filter((k) => c.no[k]).map((k) => [k, 1]));
  if (c.wait && typeof c.wait === 'object' && ['kg', 'cr', 'mo'].includes(c.wait.f)) o.wait = { f: c.wait.f, q: one(c.wait.q, 400), ...(c.wait.got ? { got: 1 } : {}) };
  return full(o) || o.wait ? o : null;
}
const KIND = (c) => (c.age != null && c.age < 144) || c.child ? 'child' : c.preg ? 'preg' : c.lact ? 'lact' : '';
const join = (a, b) => [...new Set([...(a || []), ...(b || [])])].slice(0, 8);
// «معي التهاب بول», «وصار معه طفح», not «عندي سؤال»
const ILLY = /(?<!\p{L})و?(?:صار )?(?:معي|عندي|معه|معها|عنده|عندها)\s+(?!سؤال|اسئله|امتحان|كويز|مشروع|بحث|محاضره|ماده|عرض|شابتر|وقت|مشكله|فكره|موعد|شك)\p{L}{3,}/iu;
// does the message tell of a patient, and of another one than the card's?
export const tells = (q, f = facts(q)) => q.length < 700 && optionsOf(q).length < 3 && !STUDY.test(ar(q)) && (PERSON.test(ar(q)) ? !GENERAL.test(ar(q)) || KEYS.some((k) => k !== 'preg' && k !== 'lact' && k !== 'child' && f[k]) : (f.al || ILLY.test(ar(q)) || f.kg || f.cr || f.age != null || f.dial || ((f.preg || f.lact) && LEAD.test(ar(q)))) ? !GENERAL.test(ar(q)) : false);
function merge(n, f) {
  for (const k of KEYS) if (f[k] != null) n[k] = f[k];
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
export function fill(card, q0) {
  const q = String(q0 || ''), s = ar(q), f = facts(q);
  let c = card ? { ...card } : null;
  if (c) {
    // taken back: «طلعت مش حامل», «ولدت», «ما عندها حساسية»
    if (/(?:مش|مو|طلعت مش|ما طلعت) حامل|(?<!\p{L})(?:ولدت|خلفت)(?!\p{L})|not pregnant|gave birth/iu.test(s)) { delete c.preg; delete c.wk; delete c.mo; c = told2facts(c); }
    if (/ما (?:عنده|عندها|معه|معها|في)\s*(?:اي\s*)?حساسي|no (?:known )?allerg/i.test(s)) { delete c.al; c = told2facts(c); }
  }
  // what a question on the patient in hand adds to him: «وزنها 70 كيلو», «وإذا طلعت حامل؟»
  if (!tells(q, f)) return c;
  const other = c && !LEAD.test(s) && PERSON.test(s) && !/(?<!\p{L})ال(?:مريض|مريضه|طفل|طفله)(?!\p{L})/u.test(s);
  const kind = c && f.age == null ? KIND(f) : KIND({ ...f }), was = c ? KIND(c) : '';
  // «وطفل عمره 5 سنين؟» after a pregnant woman
  const swap = c && kind && was && kind !== was && !(was === 'preg' && kind === 'lact') && !/(?<!\p{L})(?:لو|اذا|طلع\S*|صار\S*|كان\S*)(?!\p{L})|\bif\b/iu.test(s);
  const n = !c || other || swap ? {} : c;
  merge(n, f);
  // his story, in the words it was told in: what has no field of its own («عم ينزف من أنفه والـ INR 9») is not lost
  if (q.length > 12 && !(c && !other && !swap && q.length < 25)) n.s = [...new Set([...(n.s || []), noName(q).slice(0, 220)])].slice(-2);
  return full(n) ? n : c;
}
// a fact taken off or changed by hand: the story still says the old one, so what is left are the facts
const told2facts = (c) => { const o = { ...c, ill: join(c.ill, illOf(c)) }; delete o.s; if (!o.ill.length) delete o.ill; return o; };
// his complaint, out of the story: what follows «معه»
const illOf = (c) => (c.s || []).flatMap((s) => Array.from(digits(s).matchAll(/(?<!\p{L})و?(?:صار )?(?:(?:معه|معها|معي|عنده|عندها|عندي|بيشكي من|has|with)|(بلعت?|[أا]خ[دذ]ت?|شربت?|swallowed|took))\s+((?:[^،,.؟?\n]|\.(?=\d)){3,50})/giu), (m) => (m[1] ? m[1] + ' ' : '') + m[2].split(/\s+و(?=مع|عند|صار|ب[يت]?ت?ا?خ[دذ]|وزن|عمر|ضغط)/)[0].replace(/^(?:an?|the)\s+/i, '').replace(/\s*(?:شو|ايش|قديش|كم|ب?[يت]?نفع|بقدر|what|which|can).*$/iu, '').trim())).filter((x) => x.length > 2 && !/حساسي|allerg|crcl|gfr|كيلو|\bkg\b|^\d/i.test(x) && !HAS.some((h) => h[1].test(ar(x)) && ar(x).length < 22) && (!found(x).length || /^(?:بلع|[أا]خ[دذ]|شرب|swallow|took)/i.test(x)) && !isSpecial(x)).slice(0, 3);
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
  return l;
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
  if (c.dial) l.push('مريض غسيل كلى'); else if (c.stage) l.push(`مريض كلى CKD stage ${c.stage}`); else if ((c.g || []).includes('renal') || c.cr) l.push('مريض كلى');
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
export function answered(c, q) {
  if (!c || !c.wait) return null;
  const s = digits(ar(q)).trim(), f = c.wait.f, n = s.match(/^\D{0,24}?(\d{1,3}(?:\.\d+)?)\D{0,18}$/), o = { ...c }; delete o.wait;
  if (/^(?:ما بعرف|مش عارف\S*|ما عندي\S*|مش معروف|لا|i do ?n.?t know|not sure|unknown|no)\b|^(?:ما بعرف|مش عارف\S*|مش معروف)/iu.test(s)) return { card: { ...o, no: { ...(o.no || {}), [f]: 1 } }, q: c.wait.q };
  if (!n || s.length > 40) return null;
  const v = +n[1]; if (f === 'kg' ? !(v >= 0.5 && v < 200) : !(v > 0 && v < 200)) return null;
  return { card: { ...o, [f]: v, ...(f === 'cr' ? { g: join(o.g, ['renal']) } : {}) }, q: c.wait.q };
}
