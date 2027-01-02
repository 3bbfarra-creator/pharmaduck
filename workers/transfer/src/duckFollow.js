// A question that leans on the one before it, made whole by code before anything reads it (owner, 2026-12-31). After a talk on vancomycin he asked
// «طيب لو المريض عنده حساسية بنسلين بنفع نعطيه؟»: with no drug in it, every check read «which drug suits a penicillin allergy?» and the answer was that no
// alternative was found, though vancomycin is given there. The router's own reading comes only when a second model confirms it, so it can't be all there is.
//   whole(q, hist, mean) → { q, about }   the question with its drug, and the patient it is still about · { ask } when nobody can tell which drug
//   sureOf(q)                             «متأكد؟»: the question before it is answered again from the start, not defended
import { brands } from './duckBrand.js';
import { allergyOf, ar, found, isAllergen } from './duckFamily.js';
import { condsOf, groupEn, groupsOf, illsOf, isSpecial, isGroupNote } from './duckGroup.js';
import { latin } from './duckArab.js';
import { weightOf } from './duckWeight.js';
import { urgent } from './duckTold.js';
import { optionsOf } from './duckParts.js';
import { aboutOf, facts, tells } from './duckCard.js';
import { onlyNames } from './duckWho.js';
import { digits } from './duckTrust.js';

export const named = (s) => latin(brands(s), (w) => found(w).length > 0);
const drugsIn = (s) => { const al = allergyOf(s), m = new Map(); found(String(s || '')).forEach((d) => { if (!isAllergen(al, d)) m.set(d.id, d.cls || d.w); }); return Array.from(m.values()); };
// he asks which one, or for another one: that is the question itself, and no drug is missing from it
const WHICH = /(?<!\p{L})(?:شو|ايش|وش|اي|انو|انهي|مين|بديل\S*|بدايل|بدائل|بداله\S*|اشي|شي|غير\S*|تاني|ثاني|احسن|افضل|انسب)(?!\p{L})|\b(?:which|what (?!about|if)|alternatives?|instead|other|else|something|best)\b/iu;
const GIVE = /(?<!\p{L})(?:[بنيتا]{0,3}عطي\S*|[بنيت]{0,2}ا?خ[دذ]\S{0,3}|[بيت]{0,2}نفع\S*|[بيت]{0,2}زبط\S*|[بنيت]{0,2}وصف\S*|[بيت]{0,2}صير|ممكن|مسموح|امن\S{0,2}|[بيت]{0,2}ضر\S*|خطر|[بنيت]{0,2}ستخدم\S*|[بنيت]{0,2}ستعمل\S*|[بيت]{0,2}ناسب\S*)(?!\p{L})|\b(?:give|given|take|taken|use|used|safe|ok|okay|suitable|allowed)\b/iu;
// it is the drug itself that is given and not said: «نعطيه», «بنفع معه؟»
const TAKE = /(?<!\p{L})(?:[بنيتا]{0,3}عطي(?!ني|نا|كم)\S*|[بنيت]{0,2}[ا]?خ[دذ]\S{0,3}|[بنيت]{0,2}وصف\S*|[بنيت]{0,2}ستخدم\S*|[بنيت]{0,2}ستعمل\S*)(?!\p{L})|\b(?:give|given|take|taken|use|used)\b/iu;
const YES = /(?<!\p{L})(?:[بيت]{0,2}نفع\S*|[بيت]{0,2}زبط\S*|[بيت]{0,2}صير|ممكن|مسموح|امن\S{0,2}|[بنيت]{0,2}قدر\S*|هل)(?!\p{L})|\b(?:can|could|may|is|safe|okay|ok)\b/iu;
const DOSE = /(?<!\p{L})(?:(?:ال)?جرع\S*|كم مره|قديش|كم (?:مل|حبه|ساعه))(?!\p{L})|\b(?:dose|dosage|how (?:much|often))\b/iu;
const LEAD = /^\s*(?:(?:طيب|طب|اه|اوك|اوكي|تمام|ok|okay|so|and|but)\s*[،,]?\s*)*(?:و(?=ال|لو|[اإ]ذا|عند|مع|ل|طفل|حامل|مرضع|مريض|رضيع|ختيار)|ف(?=لو))?/iu;
const isAr = (s) => /[\u0600-\u06FF]/.test(s);
// «بتقدر الحامل تاخد مسكن؟»، «بينفع الزنجبيل للحامل؟» name what is given, though the code does not know it: the word after the verb is no «to», «with», «if» nor a patient
const WHO = '(?:ال|لل|ل|بال|ب)?(?:حامل|حوامل|حمل|مرضع\\S*|رضاع\\S*|مريض\\S*|مرضي|طفل\\S*|اطفال|رضيع\\S*|رضع|كبار|مسن\\S*|ختيار\\S*)';
const NEXT = new RegExp(`^(?:$|(?:ل\\S*|مع\\S*|اذا|لو|عند\\S*|في|و\\S*|بال\\S*|ب?هيك|عادي|كمان|برضو|برضه|هل[اق]\\S*|بدون|قبل|بعد|${WHO})(?:\\s|$))`, 'iu'), EN_WHO = /^(?:in|for|to|with|if|during|a|an|the|\s)*\s*(?:pregnan|breast|child|kid|infant|baby|elder|old|renal|kidney|liver|ckd|patient|lactat|someone|women|asthma|penicillin|sulfa|he|she|his|her)/i;
const ownThing = (q) => {
  const x = ar(q).replace(/[؟?!.،,]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!isAr(q)) return !/\b(?:it|this|that)\b/i.test(x) && !EN_WHO.test(x.replace(LEAD, '').replace(/^(?:what|how) about\s*/i, ''));
  let at = 0, last = null;
  for (;;) { const m = x.slice(at).match(GIVE); if (!m) break; at += m.index + m[0].length; last = x.slice(at).trim(); }
  // «بنفع الحامل تصوم؟»: no drug in it at all
  if (last && !TAKE.test(x)) last = last.replace(new RegExp(`^${WHO}(?=\\s|$)`, 'iu'), '').trim();
  if (last !== null) return !(NEXT.test(last) || GIVE.test(last.split(' ')[0]));
  return !new RegExp(`^(?:${WHO}|لو|اذا|عند\\S*|مع\\S*)(?:\\s|$)`, 'iu').test(x.replace(LEAD, '').replace(/^و/, ''));
};
// short, with a patient in it and no question of its own: «والحامل؟», «ولو عنده فشل كلوي؟», «what about pregnancy?»
const TERM = /near (?:term|delivery)|(?:third|last) trimester|تاسع|اخر (?:شهر|الحمل)|قربت تولد|قرب الولاد/i;
const swap = (q) => q.split(/\s+/).length <= 9 && (isSpecial(q) || TERM.test(ar(q))) && !WHICH.test(ar(q)) && !illsOf(q).length && /[؟?]\s*$|^\s*(?:طيب|طب|و|what about|how about|what if|(?:and|so|but) |if )/iu.test(q);
const leans = (q) => { const x = ar(q); return q.length < 160 && !(!DOSE.test(x) && ownThing(q)) && !drugsIn(q).length && !WHICH.test(x.replace(/(?:شو|ايش|what)(?='?s?\s+(?:is )?(?:the )?(?:(?:ال)?جرع|dos))/iu, '')) && ((GIVE.test(x) && (isSpecial(q) || (TAKE.test(x) && YES.test(x))) && q.split(/\s+/).length <= 16) || DOSE.test(x) || swap(q)); };

// «وطفل عمره 5 سنين؟» after a pregnant woman is another patient; «ولو طلعت حامل؟» is the same one
const KINDS = [/طفل|رضيع|مولود|child|infant|\bkid\b|baby/i, /حامل|pregnan/i, /مرضع|breast|lactat/i];
const kindOf = (s) => KINDS.findIndex((re) => re.test(ar(s)));
const another = (q, h) => { const a = kindOf(q), b = kindOf(h); return a >= 0 && b >= 0 && a !== b && !/(?:^|\s|و)(?:لو|اذا|طلع|صار|كان)|\bif\b/i.test(ar(q)); };
// «والحامل» → «للحامل», «what about pregnancy» → «in pregnancy»
const forWho = (q) => { const c = q.replace(/[\s؟?!.]+$/, '').replace(LEAD, '').replace(/^(?:what|how) about\s*/i, '').replace(/^what if\b/i, 'if').trim(); return !isAr(q) ? (/^(?:in|if|with|for)\b/i.test(c) ? c : `in ${c}`) : /^ال/.test(c) ? 'ل' + c.slice(1) : /^(?:لو|اذا|إذا|ل|مع|عند)/.test(c) ? c : `لـ ${c}`; };

// «طيب وعلاجه؟» after «شو هو الديجوكسين؟» and «شو أعراض التسمم فيه؟»: only the question just before was looked at, «poisoning», and the antidote that came
// was acetylcysteine, of paracetamol (exam, 2026-12-31). A question on «its» treatment, signs, action… is told with the drug of the talk
const NOUN = 'علاج|اعراض|اسباب|سبب|الي|استخدامات|استعمالات|استطبابات|دواعي|اثار|اضرار|مخاطر|موانع|تداخلات|انواع|فوائد|مميزات|عيوب|خصائص|مضاعفات|تشخيص|تسمم|سمي|ترياق|مفعول|تاثير|تصنيف|عيل|تحذيرات|بدايل|بدائل|اسماء|تركيب|امتصاص|ايض|اطراح';
const ITS = new RegExp(`(?<!\\p{L})(?:و|ل|ب)?(?:(?:${NOUN})(?:ت)?(?:ه|ها|و)|تبع(?:ه|ها|و)|هاد الدوا\\p{L}*|هالدوا\\p{L}*)(?!\\p{L})|\\b(?:its|it)\\b`, 'iu');
// «شو أعراض التسمم فيه؟», not «اشرحلي الدورة الدموية فيها»
const IN_IT = new RegExp(`(?<!\\p{L})(?:ال)?(?:${NOUN})(?:ه|ات)?(?!\\p{L})(?:\\s+\\S+){0,3}\\s+(?:في|من|ل|ال|ا?ل|عن)(?:ه|ها)(?!\\p{L})`, 'iu');
const BARE = new RegExp(`^(?:و\\s*)?(?:شو\\s+)?(?:ال)?(?:${NOUN}|antidote|side effects?|mechanism|treatment|symptoms|interactions|contraindications|uses)(?:ه|ات)?(?:\\s+(?:ال)?(?:جانبي\\p{L}*|عمل))?$`, 'iu');
const TOX = /تسمم|سمي[هت]|جرعه زايده|overdos|poison|toxic/i, CURE = /علاج|ترياق|نعالج|بتعالج|antidote|treat|manage/i;
// «What happens in overdose?», «لو أخد جرعة زايدة؟» with no name: of the drug of the talk, and not of any poison in the notes (warfarin's got naloxone; 2026-12-31).
// «lead poisoning», «تسمم الرصاص» have a name of their own
const TOX_ALONE = /(?:التسمم|تسمم|السميه|سميه|جرعه زايده|جرعه زائده|الجرعه الزايده)(?:\s+(?:في(?:ه|ها)|من(?:ه|ها)|الحاد\p{L}*))?$|\b(?:in|of|the|its|an?|after|signs of|acute)\s+(?:overdose|toxicity|poisoning)$|^(?:overdose|toxicity)$/iu;
function its(q, hist) {
  const x = ar(q), end = q.replace(/[\s؟?!.]+$/, ''), core = ar(end).replace(/^(?:(?:طيب|طب|تمام|اوك|ok|okay|so|and|what about|how about|the)\s*[،,]?\s*)+/i, '').trim();
  const alone = TOX_ALONE.test(x.replace(/[\s؟?!.]+$/, ''));
  if (q.split(/\s+/).length > 9 || drugsIn(q).length || allergyOf(q).any || condsOf(q).length || isSpecial(q) || (GIVE.test(x.replace(/استخدامات|استعمالات/g, '')) && !alone) || !(alone || ITS.test(x) || IN_IT.test(x) || BARE.test(core))) return null;
  let tox = TOX.test(x);
  for (let k = hist.length - 1; k >= 0; k--) {
    const h = named(hist[k].q), ds = drugsIn(h);
    if (sureOf(h)) continue;
    if (TOX.test(ar(h))) tox = true;
    if (ds.length > 1 || (ds.length && allergyOf(h).any)) return null;
    if (ds.length) {
      if (tox && CURE.test(x)) return { q: isAr(q) ? `شو علاج التسمم بالـ ${ds[0]}؟` : `What is the treatment of ${ds[0]} poisoning?`, about: '' };
      const of = tox && !TOX.test(x) ? (isAr(q) ? `تسمم ${ds[0]}` : `${ds[0]} poisoning`) : ds[0];
      return { q: isAr(q) ? `${end.replace(LEAD, '').trim()} (${of})؟` : `${end} (${of})?`, about: '' };
    }
    // the talk went to something else, said with its own name
    if (!(TOX_ALONE.test(ar(h).replace(/[\s؟?!.]+$/, '')) || ITS.test(ar(h)) || IN_IT.test(ar(h)) || BARE.test(ar(h).replace(/[؟?!.]+/g, '').replace(/^(?:طيب|طب)\s*/, '').trim()) || (isSpecial(h) && leans(h)))) return null;
  }
  return null;
}

// the patient told two or three turns ago: «حامل معها UTI…», «طيب ciprofloxacin بينفع؟», «كم جرعته؟». Only the turn before was looked at, so the pregnancy, the weight
// or the kidneys were gone by the third (read through, 2027-01-01). Every turn on him since, up to the question that told of him; a talk that went elsewhere ends it
const CASE = /مريض|(?<!\p{L})(?:مع|عند)(?:ه|ها|ي)(?!\p{L})|(?<!\p{L})[بيت]{1,2}اخ[دذ](?!\p{L})|\bpatient\b|\b(?:he|she|who) (?:has|takes|is)\b/iu;
const PERSON = /(?<!\p{L})(?:و?(?:مريض|مريضه|واحد|وحده|رجل|رجال|زلمه|شب|صبيه|ست|ختيار\S*|عجوز|امي|ابوي|ابني|بنتي|اخوي|اختي|جدي|ستي|زوجي|مرتي|عامل|عامله|سيده|طالب|طالبه|جاري|خالتي|عمتي|عمي|خالي)|عمر(?:ه|ها)\s*\d)(?!\p{L})|\b(?:patient|man|woman|lady|boy|girl|year[- ]old)\b/iu;
const told = (h) => optionsOf(h).length < 3 && !EXIT.test(ar(h)) && (PERSON.test(digits(ar(h))) && h.length > 20 || urgent(h) || isSpecial(h) || weightOf(h) > 0 || (CASE.test(ar(h)) && (illsOf(h).length > 0 || condsOf(h).length > 0 || drugsIn(h).length > 0)));
// The patient stays unless the talk leaves him (2027-01-01). A list of what goes on with him («شو البديل؟», «وبعدين؟») lost him at every wording not in it:
// «وإذا ما تحسن؟», «في إشي ممنوع عليه؟», «شو بنعطيه للوجع؟». So it is the other way round: what leaves him is another patient, a study question (what it is, how it
// works, a quiz, a chapter) or a subject of its own. Keeping him by mistake costs a needless caution; losing him cost three dangerous answers of ten
const EXIT = /(?<!\p{L})(?:اشرح\S*|شرح|اليه|ميكانيكي\S*|تصنيف\S*|عرف\S*|تعريف|شو يعني|شو معني|شو هو|شو هي|ايش هو|ما هو|ما هي|الفرق|فرق|قارن\S*|مقارنه|لخص\S*|ملخص|كويز|اسال\S*|امتحن\S*|سؤال|اسئله|شابتر|فصل|محاضره|سلايد\S*|ماده|بطاقات|جدول|ترجم\S*|اكتبلي|ارسم\S*|تركيب\S*|شكرا|يسلمو|مشكور)(?!\p{L})|^\s*\/|\b(?:explain|mechanism|define|definition|what is an?|difference|compare|summar\w+|quiz|chapter|lecture|slides?|flashcards?|thanks?|thank you)\b/iu;
// «نعطيه», «إلها», «حالته», «ظهره»: of him. «الحموضه» is a word of its own, and «جرعه» is a dose
const HIM = /(?<!\p{L})(?!(?:[وبلف]?ال|لل|هاد|هذ|في(?:ه|ها)(?!\p{L})))\p{L}{2,}(?:ه|ها)(?!\p{L})|\b(?:he|she|him|her|his)\b/iu;
const GENERIC = /^(?:و|ف|ب|ل|ال|بال|لل|وال)?(?:شو|ايش|وش|اي|كم|قديش|متي|وين|هل|في|من|عن|علي|مع|ل|لو|اذا|ما|مش|لا|بس|هلا|طيب|طب|يعني|كمان|برضو|هيك|هاد|هاي|هو|هي|اشي|شي|حاجه|تاني\S*|ثاني\S*|غير\S*|بدال\S*|بدل\S*|بديل\S*|بدائل|خيار\S*|دوا|دواء|ادويه|حبوب|حبه|جرع\S*|مره|مرات|مرتين|يوم\S*|ايام|اسبوع|ساع\S*|علاج\S*|ترياق\S*|بعد\S*|قبل|اول\S*|اخر|لازم|ممكن|ممنوع\S*|مسموح|نفس|احسن|افضل|انسب|مناسب|[بنيت]{0,3}(?:عطي|عمل|سوي|وقف|كمل|راقب|فحص|غير|زيد|نقص|حسن|تحسن|سوء|سوا|ستني|روح|اخد|اخذ|نفع|صير|قدر|نعمل|نعطي|نوقف|نكمل|نراقب|نزيد)\S*|تحسن\S*|ساء\S*|زاد\S*|ضل\S*|وجع\S*|الم|حراره|غثيان|استفراغ|دوخه|اكل|الاكل|فاضي|المستشفي|بيت\S*|طوارئ|فور\S*|(?:عال|لل|ال)?(?:دكتور|طبيب|صيدلي)|ا?لجنين|البيبي|[يت]روح|ضرر|خطر\S*|امن\S*|تحاليل|متابعه|وقايه|وريد\S*|فم|عضل|what|which|how|much|many|often|long|then|next|else|other|another|instead|alternative|antidote|treatment|dose|drug|medicine|option|options|if|not|better|worse|the|a|is|are|do|does|we|i|to|for|and|so|ok|should|can|give|stop|continue|monitor|avoid|now|days?|times?|in|hospital|pain)$/iu;
const goesOn = (h) => { const x = ar(h).replace(/[؟?!.،,:]+/g, ' ').trim(), ws = x.split(/\s+/); if (!x || ws.length > 14 || EXIT.test(x) || optionsOf(h).length > 2) return false;
  return HIM.test(h.replace(/[\u064B-\u0652\u0640]/g, '')) || /^(?:طيب|طب|واذا|اذا|ولو|لو|وبعدين|وشو|وقديش|وكم|وهل|what if|and|so|if|then)(?!\p{L})/iu.test(x) || ws.every((w) => GENERIC.test(w) || found(w).length > 0); };
// asked why, or whether it is sure: of the answer, and the patient is still there after it
const aside = (h) => h.length < 90 && /(?<!\p{L})(?:ليش|ليه|كيف|متاكد\S*|اكيد)(?!\p{L})|\bwhy\b|\bsure\b/iu.test(ar(h)) && !EXIT.test(ar(h));
const STUDY = /(?<!\p{L})(?:ال)?الي(?:ه|ات)(?!\p{L})|كيف ب?[يت]شتغل|شو يعني|شو هو|شو هي|(?:ال)?فرق بين|تصنيف|عيله|mechanism|how does .{2,30} work|classif|what is (?:a |the )?\w+\??$/iu, OFHIM = /(?<!\p{L})(?:[اإ]?ل(?:ه|ها|هم)|الها|اله|عليه|عليها|معه|معها|عنده|عندها|هالمريض\S*|لهالمريض\S*|[نيت]?عطي\S*|ياخد\S*|تاخد\S*|him|her|this patient)(?!\p{L})/iu;
const onDrug = (h) => h.length < 90 && (drugsIn(h).length > 0 || leans(h)) && (DOSE.test(ar(h)) || GIVE.test(ar(h)) || leans(h) || /^\s*(?:طيب|طب|و|and |what about|how about)/iu.test(h));
function patientOf(q, hist) {
  if (isSpecial(q) && /(?<!\p{L})(?:مريض|طفل|حامل|مرضع)/u.test(ar(q)) && !/^\s*(?:طيب|طب|و|لو|and|what)/iu.test(q)) return '';   // another patient
  const out = [];
  for (let k = hist.length - 1, n = 0; k >= 0 && n < 7; k--, n++) {
    const h = named(hist[k].q);
    if (told(h)) { if (another(q, h)) return ''; out.unshift(h.slice(0, 200)); if (!swap(h) && !leans(h)) break; continue; }
    if (!onDrug(h) && !goesOn(h) && !sureOf(h) && !aside(h)) return '';
  }
  return out.join(' ').slice(0, 420);
}

// an allergic woman with pneumonia, «طيب cefalexin بينفع؟» (no), then «وإذا طلعت حامل؟»: it was read as cefalexin in pregnancy, the pneumonia and the allergy were lost
// and nitrofurantoin came (last check, 2027-01-01). The drug just refused is not what is asked of: it is the first question again, of her as she is now
function still(q, hist) {
  if (!swap(q) || drugsIn(q).length || DOSE.test(ar(q)) || TAKE.test(ar(q))) return '';
  for (let k = hist.length - 1; k >= 0; k--) {
    const h = named(hist[k].q), x = ar(h);
    if (illsOf(h).length && isSpecial(h) && !drugsIn(h).length && (WHICH.test(x) || /شو|علاج/.test(x)) && h.length < 220) {
      if (another(q, h)) return '';
      const w = h.replace(/[\s؟?!.]+$/, ''), c = q.replace(/[\s؟?!.]+$/, '').replace(LEAD, '').trim();
      return isAr(q) ? `${w} ${/^(?:لو|[اإ]ذا)/.test(c) ? c : forWho(q)}؟` : `${w} ${forWho(q)}?`;
    }
    // between the two only a drug that was not given
    if (!(drugsIn(h).length === 1 && !DOSE.test(x) && head(hist[k].a) !== 'y')) return '';
  }
  return '';
}

// «شو المسكن المناسب؟», with no illness named: for the patient the talk is on (2027-01-01)
const CHOOSE = /^(?:طيب|طب|و|هلا|هسا|و?شو|و?ايش|و?اي|هو|هي|يعني|(?:ال)?(?:مسكن|مضاد|دوا|دواء|علاج|خافض|شراب|بخاخ|خيار)|(?:ال)?حيوي|(?:ال)?(?:مناسب|انسب|احسن|افضل|اول|امن|ممكن)|لاله|اله|الها|له|لها|هون|بهالحاله|what|which|is|the|a|an|best|right|suitable|safest|first|pain|painkiller|killer|antibiotic|drug|medicine|treatment|choice|option|here|for|him|her)$/iu;
const chooses = (q) => { const ws = ar(q).replace(/[؟?!.،,:]+/g, ' ').trim().split(/\s+/); return ws.length > 1 && ws.length < 9 && ws.every((w) => CHOOSE.test(w)) && /مسكن|مضاد|دوا|علاج|خافض|شراب|بخاخ|خيار|killer|antibiotic|drug|medicine|treatment|choice/i.test(q.replace(/[أإآ]/g, 'ا')); };
// card: the patient's card (duckCard.js), which the page keeps; with it nothing is guessed from the turns before. undefined: an older page, or a test
export function whole(q0, hist = [], mean = '', card = undefined) {
  const q = String(q0 || '').trim(), it = its(q, hist), patient = (x) => (card === undefined ? patientOf(x, hist) : aboutOf(card, x));
  if (card && card.gen) return { q };   // about nobody of the talk (apart, duckWho.js)
  if (it) return it.about ? it : { ...it, about: patient(q) };
  const sick = still(q, hist);
  if (sick) return { q: sick, about: '' };
  // «وTMP-SMX؟»: a drug's name alone
  const only = drugsIn(q).length === 1 && q.split(/\s+/).length <= 3 && !GIVE.test(ar(q)) && !DOSE.test(ar(q)) && /^\s*(?:طيب\s+|طب\s+)?(?:و|and |what about |how about )/iu.test(q) && /[؟?]\s*$/.test(q);
  // «طيب شو آلية الـ paracetamol؟» in the middle of a patient's talk is about the drug alone (owner's five talks, 2027-01-01: «no alternative for this patient» came instead)
  const study = card !== undefined && STUDY.test(ar(q)) && !OFHIM.test(ar(q)) && !tells(q);
  const his = study ? '' : onDrug(q) || only || goesOn(q) || (card && (card.hit || tells(q) || chooses(q))) ? patient(q) : '';
  if (only && his) return { q: isAr(q) ? `بنفع نعطي ${drugsIn(q)[0]}؟` : `Can ${drugsIn(q)[0]} be given?`, about: his };
  if (his && !leans(q)) return { q, about: his };
  if (!leans(q)) return { q };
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
  const about = his || (card === undefined && !own && last ? last : '');
  if (ds.length !== 1) {
    // «شو علاج التهاب البول؟» ← «طيب والحامل؟»: the same question, for her
    const w = named((hist.at(-1) || { q: '' }).q).replace(/[\s؟?!.]+$/, '');
    if (!ds.length && swap(q) && illsOf(w).length && !isSpecial(w) && w.length < 160) return { q: isAr(q) ? `${w} ${forWho(q)}؟` : `${w} ${forWho(q)}?`, about };
    // yes or no on a drug that is nowhere in the talk, or on one of several: he is asked, not answered on another thing
    if (own && TAKE.test(x) && YES.test(x) && !illsOf(q).length && !of.length) return { q, about, ask: isAr(q) ? (ds.length > 1 && ds.length < 5 ? `قصدك ${ds.join(' ولا ')}؟` : 'أي دوا قصدك؟ اكتبلي اسمه وبجاوبك.') : ds.length > 1 && ds.length < 5 ? `Do you mean ${ds.join(' or ')}?` : 'Which drug do you mean? Write its name and I will answer.' };
    return { q, about };
  }
  const d = ds[0], end = q.replace(/[\s؟?!.]+$/, '');
  if (!isAr(q)) {
    const it = end.replace(/\b(?:it|this|that)\b(?!.*\b(?:it|this|that)\b)/i, d);
    return { q: `${GIVE.test(x) || DOSE.test(x) ? (it !== end ? it : `${end} (${d})`) : `Can ${d} be given ${forWho(q)}`}?`, about };
  }
  const core = end.replace(LEAD, '').trim(), was = named((hist.at(-1) || { q: '' }).q);
  if (DOSE.test(x)) return { q: /(?<!\p{L})(?:ال)?جرعت?[ةهـ]?[اه]?(?!\p{L})/u.test(core) ? `${core.replace(/(?<!\p{L})(?:ال)?جرعت?(?:ة|ه|ها|و)?(?!\p{L})/u, `جرعة ${d}`)}؟` : `${core} لـ ${d}؟`, about };
  if (!GIVE.test(x)) return { q: DOSE.test(ar(was)) ? `شو جرعة ${d} ${forWho(q)}؟` : `بنفع نعطي ${d} ${forWho(q)}؟`, about };
  // «بنفع نعطيه؟»، «بيصير تاخده؟»
  return { q: /(?:[بنيتا]{0,3}عطي\S*|[بنيت]{0,2}ا?خ[دذ]\S{0,3}|وصف\S*|ستخدم\S*|ستعمل\S*)$/iu.test(ar(core)) ? `${core} ${d}؟` : `${core} (${d})؟`, about };
}

// He goes back to an earlier patient with no question of its own («طيب والحامل؟», 2027-01-02): it is the one just asked of the other, for him. hist: every turn, the
// other one's too. A drug the other one takes is not what was asked
export function turnFor(q, hist) {
  if (onlyNames(q) !== 'ask' || drugsIn(q).length) return '';
  const was = named((hist.at(-1) || { q: '' }).q), it = was ? whole(was, hist.slice(0, -1)).q : '', own = (facts(it).meds || []).concat(facts(was).meds || []), ds = drugsIn(it).filter((d) => !own.includes(d)), a = isAr(q);
  if (ds.length !== 1) return a ? 'شو العلاج المناسب إله؟' : 'What is the best treatment for him?';
  return DOSE.test(ar(it)) ? (a ? `شو جرعة ${ds[0]} لهالمريض؟` : `What is the dose of ${ds[0]} for this patient?`) : a ? `بنفع نعطي ${ds[0]} لهالمريض؟` : `Can ${ds[0]} be given to this patient?`;
}

// «بنفع نعطي vancomycin لمريض عنده حساسية بنسلين؟» in the search's own words: the router says it only when a second model confirms, and the web was then asked in dialect
export function askEn(q) {
  const ds = drugsIn(q), x = ar(q), al = allergyOf(q), who = [...al.name(true).map((n) => `${n.replace(/^an?\s+/i, '')}`), ...groupsOf(q).map(groupEn)];
  if (ds.length !== 1 || !who.length || WHICH.test(x) || DOSE.test(x) || !(YES.test(x) || GIVE.test(x)) || illsOf(q).length || q.length > 160) return '';
  return `Is ${ds[0]} safe to give, or an alternative, in ${who.join(' and ')}?`;
}

/* ---------- «متأكد؟» ---------- */
const SURE = /^[^\p{L}]*(?:(?:طيب|طب|يعني|هل|انت|انتي|عن جد|والله|بس)\s+)*(?:متاكد\S*|اكيد|عن جد|صح هيك|جوابك صح|الجواب صح|هاد صح|شو مدي تاكدك|تاكد\S*|اتاكد\S*|راجع (?:ال)?جواب\S*|راجع حالك|are you (?:sure|certain)|you sure|sure|really|is that (?:right|correct)|double[- ]?check(?: (?:it|that|this))?|check again)(?:\s+(?:انت|انتي|من (?:هاد|هالحكي|هالجواب|جوابك|الجواب|هالمعلومه|كلامك|حكيك)|كمان مره|مره تانيه|about (?:that|this|it)|of (?:that|this|it)|انه صح|هيك))*[^\p{L}]*$/iu;
export const sureOf = (q) => String(q || '').length < 70 && SURE.test(ar(q).replace(/[؟?!.،,]+/g, ' ').trim());
const head = (a) => { const t = String(a || '').trim(); return !t || isGroupNote(t.split('\n')[0]) || /^(?:⛔|ما لقي)|لقي[تن]ا? (?:مصدر|بديل)|found no|ما في ولا نتيج|مش موجود|(?:الشرح|المصادر|النتائج)[^.\n]{0,30} ما ب|لا توجد معلومات|not in the site|(?:do|does) not (?:address|mention|say|cover)|ما فيني اجاوب|ما فيني أجاوب/i.test(t.slice(0, 220)) ? 'x' : /^[\s*✅❌]*(?:لأ|لا|no)(?!\p{L})/iu.test(t) ? 'n' : /^[\s*✅❌]*(?:اه|آه|نعم|yes)(?!\p{L})/iu.test(t) ? 'y' : ''; };
// what the new look came to, said before it: the same, or that the first one was wrong
export function again(q, was, now) {
  const en = !isAr(q), a = head(was), b = head(now);
  // nothing new found, and the first answer had its source: it stands, and he is not told the opposite of it for a poorer search
  if (b === 'x' && a !== 'x' && /\[\d/.test(was)) return { keep: en ? 'I looked again from the start and found nothing against the answer above. Its sources are under it. For a real patient, ask the pharmacist or the doctor.' : 'رجعت دوّرت من الأول وما لقيت إشي بيعارض الجواب اللي فوق، ومصادره تحته. وإذا لمريض حقيقي، اسأل الصيدلي أو الطبيب.' };
  if (b === 'x') return en ? 'I looked again from the start:' : 'رجعت دوّرت من الأول:';
  if (a === 'x') return en ? 'I looked again from the start, and this time I found it. My first answer was not good enough:' : 'رجعت دوّرت من الأول ولقيته. جوابي الأول ما كان كافي:';
  if (a && b && a !== b) return en ? 'I checked again from the start, and my first answer was wrong. The right one:' : 'راجعته من الأول، وجوابي الأول كان غلط. الصح:';
  return en ? 'I checked it again from the start, against the sources:' : 'راجعته من الأول على المصادر:';
}
