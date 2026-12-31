// A question that leans on the one before it, made whole by code before anything reads it (owner, 2026-12-31). After a talk on vancomycin he asked
// «طيب لو المريض عنده حساسية بنسلين بنفع نعطيه؟»: with no drug in it, every check read «which drug suits a penicillin allergy?» and the answer was that no
// alternative was found, though vancomycin is given there. The router's own reading comes only when a second model confirms it, so it can't be all there is.
//   whole(q, hist, mean) → { q, about }   the question with its drug, and the patient it is still about · { ask } when nobody can tell which drug
//   sureOf(q)                             «متأكد؟»: the question before it is answered again from the start, not defended
import { allergyOf, ar, found, isAllergen } from './duckFamily.js';
import { groupsOf, illsOf, isSpecial, isGroupNote } from './duckGroup.js';
import { latin } from './duckArab.js';

export const named = (s) => latin(s, (w) => found(w).length > 0);
const drugsIn = (s) => { const al = allergyOf(s), m = new Map(); found(String(s || '')).forEach((d) => { if (!isAllergen(al, d)) m.set(d.id, d.cls || d.w); }); return Array.from(m.values()); };
// he asks which one, or for another one: that is the question itself, and no drug is missing from it
const WHICH = /(?<!\p{L})(?:شو|ايش|وش|اي|انو|انهي|مين|بديل\S*|بدايل|بدائل|بداله\S*|اشي|شي|غير\S*|تاني|ثاني|احسن|افضل|انسب)(?!\p{L})|\b(?:which|what (?!about|if)|alternatives?|instead|other|else|something|best)\b/iu;
const GIVE = /(?<!\p{L})(?:[بنيتا]{0,3}عطي\S*|[بنيت]{0,2}ا?خ[دذ]\S{0,3}|[بيت]{0,2}نفع\S*|[بيت]{0,2}زبط\S*|[بنيت]{0,2}وصف\S*|[بيت]{0,2}صير|ممكن|مسموح|امن\S{0,2}|[بيت]{0,2}ضر\S*|خطر|[بنيت]{0,2}ستخدم\S*|[بنيت]{0,2}ستعمل\S*|[بيت]{0,2}ناسب\S*)(?!\p{L})|\b(?:give|given|take|taken|use|used|safe|ok|okay|suitable|allowed)\b/iu;
// it is the drug itself that is given and not said: «نعطيه», «بنفع معه؟»
const TAKE = /(?<!\p{L})(?:[بنيتا]{0,3}عطي(?!ني|نا|كم)\S*|[بنيت]{0,2}[ا]?خ[دذ]\S{0,3}|[بنيت]{0,2}وصف\S*|[بنيت]{0,2}ستخدم\S*|[بنيت]{0,2}ستعمل\S*)(?!\p{L})|\b(?:give|given|take|taken|use|used)\b/iu;
const YES = /(?<!\p{L})(?:[بيت]{0,2}نفع\S*|[بيت]{0,2}زبط\S*|[بيت]{0,2}صير|ممكن|مسموح|امن\S{0,2}|[بنيت]{0,2}قدر\S*|هل)(?!\p{L})|\b(?:can|could|may|is|safe|okay|ok)\b/iu;
const DOSE = /(?<!\p{L})(?:(?:ال)?جرع\S*|كم مره|قديش|كم (?:مل|حبه))(?!\p{L})|\b(?:dose|dosage|how (?:much|often))\b/iu;
const LEAD = /^\s*(?:(?:طيب|طب|اه|اوك|اوكي|تمام|ok|okay|so|and|but)\s*[،,]?\s*)*(?:و(?=ال|لو|اذا|عند|مع|ل)|ف(?=لو))?/iu;
const isAr = (s) => /[\u0600-\u06FF]/.test(s);
// short, with a patient in it and no question of its own: «والحامل؟», «ولو عنده فشل كلوي؟», «what about pregnancy?»
const swap = (q) => q.split(/\s+/).length <= 9 && isSpecial(q) && !WHICH.test(ar(q)) && !illsOf(q).length && /[؟?]\s*$|^\s*(?:طيب|طب|و|what about|how about|and |if )/iu.test(q);
const leans = (q) => { const x = ar(q); return q.length < 160 && !drugsIn(q).length && !WHICH.test(x.replace(/(?:شو|ايش|what)(?='?s?\s+(?:is )?(?:the )?(?:(?:ال)?جرع|dos))/iu, '')) && ((GIVE.test(x) && (isSpecial(q) || (TAKE.test(x) && YES.test(x))) && q.split(/\s+/).length <= 16) || DOSE.test(x) || swap(q)); };

// «والحامل» → «للحامل», «what about pregnancy» → «in pregnancy»
const forWho = (q) => { const c = q.replace(/[\s؟?!.]+$/, '').replace(LEAD, '').replace(/^(?:what|how) about\s*/i, '').trim(); return !isAr(q) ? (/^(?:in|if|with|for)\b/i.test(c) ? c : `in ${c}`) : /^ال/.test(c) ? 'ل' + c.slice(1) : /^(?:لو|اذا|إذا|ل|مع|عند)/.test(c) ? c : `لـ ${c}`; };

export function whole(q0, hist = [], mean = '') {
  const q = String(q0 || '').trim();
  if (!hist.length || !leans(q)) return { q };
  const x = ar(q), own = isSpecial(q), of = drugsIn(mean).filter((d) => !(allergyOf(q).any && isAllergen(allergyOf(q), found(d)[0] || { w: d })));
  let ds = of.length === 1 ? of : [], last = null;
  for (let k = hist.length - 1; k >= 0 && !ds.length; k--) {
    const h = named(hist[k].q);
    ds = drugsIn(h);
    // «شو علاج MRSA؟» answered with one drug: it is that one
    if (!ds.length && !leans(h)) { const a = drugsIn(named(hist[k].a)); if (a.length === 1) ds = a; else break; }
  }
  for (let k = hist.length - 1; k >= 0 && !last; k--) { const h = named(hist[k].q); if (isSpecial(h)) last = h; else if (!leans(h)) break; }
  // told of one patient, then «شو الجرعة؟»: still of him
  const about = !own && last ? last : '';
  if (ds.length !== 1) {
    // «شو علاج التهاب البول؟» ← «طيب والحامل؟»: the same question, for her
    const w = named(hist.at(-1).q).replace(/[\s؟?!.]+$/, '');
    if (!ds.length && swap(q) && illsOf(w).length && !isSpecial(w) && w.length < 160) return { q: isAr(q) ? `${w} ${forWho(q)}؟` : `${w} ${forWho(q)}?`, about };
    // yes or no on a drug that is nowhere in the talk, or on one of several: he is asked, not answered on another thing
    if (own && GIVE.test(x) && YES.test(x) && !illsOf(q).length && !of.length) return { q, about, ask: isAr(q) ? (ds.length > 1 && ds.length < 5 ? `قصدك ${ds.join(' ولا ')}؟` : 'أي دوا قصدك؟ اكتبلي اسمه وبجاوبك.') : ds.length > 1 && ds.length < 5 ? `Do you mean ${ds.join(' or ')}?` : 'Which drug do you mean? Write its name and I will answer.' };
    return { q, about };
  }
  const d = ds[0], end = q.replace(/[\s؟?!.]+$/, '');
  if (!isAr(q)) {
    const it = end.replace(/\b(?:it|this|that)\b(?!.*\b(?:it|this|that)\b)/i, d);
    return { q: `${GIVE.test(x) || DOSE.test(x) ? (it !== end ? it : `${end} (${d})`) : `Can ${d} be given ${forWho(q)}`}?`, about };
  }
  const core = end.replace(LEAD, '').trim(), was = named(hist.at(-1).q);
  if (DOSE.test(x)) return { q: `${core} لـ ${d}؟`, about };
  if (!GIVE.test(x)) return { q: DOSE.test(ar(was)) ? `شو جرعة ${d} ${forWho(q)}؟` : `بنفع نعطي ${d} ${forWho(q)}؟`, about };
  // «بنفع نعطيه؟»، «بيصير تاخده؟»
  return { q: /(?:[بنيتا]{0,3}عطي\S*|[بنيت]{0,2}ا?خ[دذ]\S{0,3}|وصف\S*|ستخدم\S*|ستعمل\S*)$/iu.test(ar(core)) ? `${core} ${d}؟` : `${core} (${d})؟`, about };
}

/* ---------- «متأكد؟» ---------- */
const SURE = /^[^\p{L}]*(?:(?:طيب|طب|يعني|هل|انت|انتي|عن جد|والله|بس)\s+)*(?:متاكد\S*|اكيد|عن جد|صح هيك|جوابك صح|الجواب صح|هاد صح|شو مدي تاكدك|تاكد\S*|اتاكد\S*|راجع (?:ال)?جواب\S*|راجع حالك|are you (?:sure|certain)|you sure|sure|really|is that (?:right|correct)|double[- ]?check(?: (?:it|that|this))?|check again)(?:\s+(?:انت|انتي|من (?:هاد|هالحكي|هالجواب|جوابك|الجواب|هالمعلومه|كلامك|حكيك)|كمان مره|مره تانيه|about (?:that|this|it)|of (?:that|this|it)|انه صح|هيك))*[^\p{L}]*$/iu;
export const sureOf = (q) => String(q || '').length < 70 && SURE.test(ar(q).replace(/[؟?!.،,]+/g, ' ').trim());
const head = (a) => { const t = String(a || '').trim(); return !t || isGroupNote(t.split('\n')[0]) || /^(?:⛔|ما لقي)|لقي[تن]ا? (?:مصدر|بديل)|found no/i.test(t.slice(0, 120)) ? 'x' : /^[\s*✅❌]*(?:لأ|لا|no)(?!\p{L})/iu.test(t) ? 'n' : /^[\s*✅❌]*(?:اه|آه|نعم|yes)(?!\p{L})/iu.test(t) ? 'y' : ''; };
// what the new look came to, said before it: the same, or that the first one was wrong
export function again(q, was, now) {
  const en = !isAr(q), a = head(was), b = head(now);
  if (b === 'x') return en ? 'I looked again from the start:' : 'رجعت دوّرت من الأول:';
  if (a === 'x') return en ? 'I looked again from the start, and this time I found it. My first answer was not good enough:' : 'رجعت دوّرت من الأول ولقيته. جوابي الأول ما كان كافي:';
  if (a && b && a !== b) return en ? 'I checked again from the start, and my first answer was wrong. The right one:' : 'راجعته من الأول، وجوابي الأول كان غلط. الصح:';
  return en ? 'I checked it again from the start, against the sources:' : 'راجعته من الأول على المصادر:';
}
