/* Quack's tools (owner, 2026-12-21: «شو كمان ممكن يطلب المستخدم غير البرزنتيشن» → «ابدا فيهم كلهم بالترتيب»).
   toolAsk() reads what a message asks for. Two kinds:
   - TEXT tools are an answer in words with its own shape: the chat sends the question with mode = the tool's id, and the
     worker's MODES line for it (workers/transfer/src/duck.js) says how to answer (hot, mnemo, calc, ddi, report, soap).
   - CARD tools open a card in the chat (components/DuckTool.jsx), kept as { tool } with the chat: a setup (free), then
     requests with mode = the tool's id answered as JSON under the worker's TOOL_SYS, then the result to use, hide parts
     of, and download: exam (mock exam, with the site's own past questions), sum (summary → PDF), cards (flashcards with
     spaced review), table (comparison → Excel), flow (diagram → PNG), patient (a patient to talk to, then a grade),
     viva (discussion questions), poster (→ PDF), plan (a study plan made here, without the AI, → calendar).
   Every request to the worker counts as one question of the day; each card says how many before it starts.
   Pictures and drawings are never made up: a diagram is drawn here from the AI's steps, as boxes and arrows. */
import { searchNotes, broad, findChapter, wholeOf, placeOf, subjName, ownWords, words } from '@/lib/duck';

/* ---------- what a message asks for ---------- */
const T = [
  ['plan', /(خط[ةه] (دراس[ةه]|مذاكر[ةه]|مراجع[ةه])|جدول (دراس[ةه]|مذاكر[ةه]|مراجع[ةه])|study (plan|schedule)|revision (plan|timetable)|نظ[ّ]?م(لي)? (دراستي|وقتي)|عندي امتحان .{0,30}(بعد|كمان|خلال) )/i],
  ['patient', /(جر[ّ]?بني بحال[ةه]|العب دور (ال)?مريض|كأنك مريض|كإنك مريض|مريض افتراضي|role ?-?play|simulate (a )?patient|be (the|a) patient|patient simulation)/i],
  ['soap', /(\bSOAP\b|حل[ّ]?ل(ي|لي)? (هاي |هالـ? ?)?(ال)?حال[ةه]|case analysis|analy[sz]e (this|the|a|my) case)/i],
  ['viva', /(مناقش[ةه] (ال)?مشروع|(أسئل[ةه]|اسئل[ةه]) (ال)?(دكتور|لجن[ةه]|مناقش[ةه])|شو (ممكن|بدو|رح) يسألني|حضر(لي|ني)? (لل)?مناقش[ةه]|\bviva\b|defen[cs]e questions|oral exam|prepare me for (the|my) (defen[cs]e|discussion))/i],
  ['poster', /(بوستر|ملصق علمي|\bposter\b)/i],
  ['cards', /(فلاش ?كاردز?|فلاشكاردز?|flash ?-?cards?|بطاقات (حفظ|مراجع[ةه]|مذاكر[ةه])|\bcards\b|كروت (حفظ|مراجع[ةه]))/i],
  ['exam', /(امتحان تجريبي|امتحن[ّ]?(ي?ني|ي)(?![ء-ي])|اختبرني|اختبار تجريبي|اعمل(ي|لي)? (لي )?(امتحان|اختبار|كويز)|سو[ّ]?ي?(لي)? (امتحان|اختبار|كويز)|بدي (امتحان|اختبار|كويز)|mock (exam|test)|practice (exam|test)|quiz me|test me|make (me )?(a )?(quiz|exam|test))/i],
  ['sum', /(لخ[ّ]?ص|ملخص|تلخيص|summar(y|i[sz]e))/i],
  ['table', /(جدول (مقارن[ةه]|بين|يقارن|بقارن)|قارن.{0,60}(بجدول|ب جدول|كجدول|table)|comparison table|compare .{0,60}(in|as) a table)/i],
  ['flow', /(مخطط|فلو ?تشارت|flow ?-?chart|\bdiagram\b|خريط[ةه] ذهني[ةه]|mind ?-?map|ارسم(لي)? (ال)?(آلي[ةه]|مسار|خطوات|مخطط))/i],
  ['hot', /(شو (ال)?مهم|شو (أ|ا)هم|(أ|ا)هم (ال)?(نقاط|اشي|إشي|اشياء|أشياء|معلومات)|بي?(جي|يجي|تيجي) بالامتحان|بي?نسأل|بتنسأل|high[ -]?yield|what'?s important|most (important|tested))/i],
  ['mnemo', /(طريق[ةه] (أ|ا)حفظ|كيف (أ|ا)حفظ|بدي (أ|ا)حفظ|سهل(لي)? (ال)?حفظ|حيل[ةه] (لل)?حفظ|\bmnemonics?\b|how (to|can i|do i) (memori[sz]e|remember))/i],
  ['calc', /(احسب(لي)?|حساب (ال)?جرع|كم (ال)?جرع[ةه]|\bcalculate\b|\bCrCl\b|creatinine clearance|dose calculation|\bBSA\b|infusion rate)/i],
  ['ddi', /(تداخل|تداخلات|تفاعل(ات)? (بين )?(ال)?(أ|ا)دوي[ةه]|بتتفاعل|interactions?|\binteract\b)/i],
  ['report', /(ريبورت|(اكتب|كتاب[ةه]|هيكل|ساعدني ب|اعمل|سو[ّ]?ي|حضر|جهز|بدي|بدنا|بد[ّ]?ي ياك|اريد|أريد|ابغى|بغيت|عايز|محتاج|ممكن|اعطيني|عطيني)(ي|لي)? ?(ال)?(تقرير|بحث|ريسيرش)|(بحث|تقرير|ريسيرش) (عن|حول|بعنوان|بخصوص|ع)\s|research (paper|on|about)|(a |my )?(term |research )?paper (on|about)|essay (on|about)|lab report|write (a |my )?(report|paper)|reference (list|style)|\bvancouver\b|\bAPA\b|citations?|\bcite\b)/i],
];
// how two things differ: only for the chat's fallback when the router fails, so the answer still offers «اعرضه كجدول»
// what is compared, or ''
export const cmpAsk = (q) => (/(شو|ما|ايش|إيش) (ال)?فرق|فرق بين|differences? between|\bvs\.?\b|\bversus\b/i.test(q) ? String(q).replace(/^.*?((ال)?فرق( بين)?|differences? between)\s+/i, '').replace(/[؟?.\s]+$/, '') : '');
// a sum to work out, or a question that needs a source first: «كم جرعة … لطفل 14 كيلو؟» has no mg/kg to multiply, and one with an allergy is
// about whether he takes it at all (owner, 2026-12-27). Those go the usual way, where the dose and the ban are looked up
// «pregnant, week 20, UTI: which antibiotic?» was read as a sum for its 20, and no drug came (2026-12-30): asked which drug, or whether one
// suits him, the numbers are of the patient, unless he says to work it out
const AMOUNT = /[0-9٠-٩]\s*(?:mg|mcg|µg|μg|g|ml|units?|iu|%|mmol|meq|l|ملغ\S*|ملجم|مجم|غرام|مل|وحدة)(?![\p{L}])/iu;
// «what does she take?», «how do we treat him?» ask it too (the same day), but for an amount to work with («the vial has 250 mg/5 mL, what do I give?»)
const GIVE = /(?<!\p{L})(?:شو|[أإا]يش|وش|بشو)\s+(?:(?:لازم|ممكن|بقدر|بنقدر)\s+)?ب?[تينأا]?(?:[أا]?خ[دذ]|وخ[دذ]|عطي|وصف|صرف)|(?<!\p{L})(?:كيف|شلون|بشو)\s+(?:لازم\s+)?ب?[تينأا]?عالج|\bwhat\s+(?:should|can|could|do|does|would|may|must)\s+(?:\p{L}+\s+){1,3}(?:take|give|use|prescribe|get|receive|recommend|start)\b|\bhow\s+(?:to|(?:should|can|do|would)\s+(?:\p{L}+\s+){1,2})(?:treat|manage)\b/iu;
const asksWhich = (q) => !/احسب|calculat/i.test(q) && ((GIVE.test(q) && !AMOUNT.test(q)) || /(?<!\p{L})(?:شو|[أا]ي|[أإا]يش|وش)\s+(?:هو\s+|هي\s+)?(?:ال)?(?:[أآا]{0,2}(?:نسب|فضل|من|حسن)(?!\p{L})|دوا|[أا]دوي|مضاد|علاج|بديل|مسكن|منوم|خيار|ب?نعطي)|\b(?:which|what)\s+(?:(?:is|are|would be)\s+)?(?:the\s+)?(?:(?:best|safest|safe|right|appropriate|suitable|preferred|first|first-line|recommended|alternative)\s+)*(?:antibiotics?|drugs?|medicines?|medications?|treatments?|analgesics?|agents?|options?|choice)\b/iu.test(q)
  || (/(?<!\p{L})(?:ب?[يت]?نفع|[أآا]من|مسموح|ممنوع|ب?[يت]ناسب)(?!\p{L})|\b(?:safe|suitable|contraindicated|allowed)\b/iu.test(q) && !/(?<!\p{L})(?:كم|قد ?[أا]?يش|معدل)(?!\p{L})|جرع|\bdos(?:e|es|age)\b|how (?:much|many|long)|\brate\b/iu.test(q)));
export const isSum = (q) => !asksWhich(q) && !/حساسي|تحسس|allerg/i.test(q) && !(/جرع|\bdos(?:e|es|age|ing)\b/i.test(q) && !AMOUNT.test(q));
/* «طب لو وزنه 80؟» under a sum (owner's trial, 2026-12-30: it was read as a question of its own and answered about the brain's weight):
   the same sum with that value changed. → the question to work out, the new value first since the first one written is the one taken; '' when
   the message is not that. A new thing about the patient (pregnant, a kidney) is a question, not a value */
export function calcNext(was, q) {
  const s = String(q || '').trim(), n = s.split(/\s+/).length;
  if (!was || n > 12 || !/[0-9٠-٩]/.test(s)) return '';
  if (!/^(?:(?:و?طب|و?طيب|اه|أه|اوك|تمام|ok(?:ay)?|and|so|then|now|هلأ)[\s،,]+)*(?:و?(?:لو|ل[وّ]|[إا]ذا|[إا]ن|بدل|خلي\S*|غي[ّ]?ر\S*|مع)|what if|if|with|for|change|make)(?!\p{L})/iu.test(s)) return '';
  if (/حامل|مرضع|حساسي|تحسس|الكل[ىو]|كلوي|الكبد|كبدي|renal|kidney|liver|hepatic|pregnan|breast|allerg|dialysis/i.test(s)) return '';
  return `${s}\n(${/[\u0600-\u06FF]/.test(s) ? 'نفس الحساب اللي قبله وباقي قيمه زي ما هي' : 'the same sum as before, its other values unchanged'}: ${String(was).slice(0, 700)})`;
}
export const TEXT = new Set(['hot', 'mnemo', 'calc', 'ddi', 'report', 'soap']);
// stopped for now (owner, 2026-12-29): the tools with a medium mistake in that day's exam. Cards already made keep working; empty it to bring them back
export const OFF = new Set(['exam', 'sum', 'table', 'soap']);
// «اشرحلي الـ insulin types باختصار» went to the summary tool, which is stopped, and no answer came (exam, 2026-12-31): a stopped tool is
// told of only when his words ask for that tool; any other question is answered as a question
const ITS_NAME = { exam: /امتحان|[اأإ]?ختب[ا]?ر|[اأإ]?متحن|كويز|[أا]سئل[ةه]|quiz|\bexam|\btest\b|\bmcqs?\b|questions/i, sum: /لخ[ّ]?ص|ملخص|تلخيص|summar/i, table: /جدول|\btable/i, soap: /حال[ةه]|\bsoap\b|\bcase\b/i };
export const stopped = (k, text) => OFF.has(k) && (/^\s*\//.test(text) || !ITS_NAME[k] || ITS_NAME[k].test(text));
export function toolAsk(q) {
  for (const [k, re] of T) if (re.test(q)) return k;
  return null;
}

/* «لخصلي هالفقرة بنقاط» (owner, 2026-12-24): a text pasted in the message. hasText: the message carries one, and is not only a request.
   briefAsk: the request stands apart from it (its first or last line, or what is before «:») and wants nothing but a summary, so no router
   is asked. Any other wording is read by the router (`sum`, and `own` when the text came in the message before). */
export const hasText = (q) => String(q).split(/\s+/).length >= 35;
export function briefAsk(q) {
  const s = String(q).trim(), a = s.match(/^[^\n:]{4,90}(?=[\n:])/), z = s.match(/\n[^\n]{4,90}$/);
  const sum = T.find((x) => x[0] === 'sum')[1];
  const r = [a && [a[0], s.slice(a[0].length)], z && [z[0], s.slice(0, -z[0].length)]].find((x) => x && sum.test(x[0]));
  return !!r && hasText(r[1]) && !/جدول|\btable\b/i.test(r[0]) && !toolAsk(r[0].replace(new RegExp(sum.source, 'gi'), ' '));
}

/* ---------- the topic and the chapter ---------- */
const ASKW = /(^|\s)[وبلف]?(اعمل(ي|لي)?|سو[ّ]?ي(لي)?|ابني(لي)?|حضر(لي)?|جهز(لي)?|بدي|ساعدني|اكتب(لي)?|ممكن|لو سمحت|please|pls|make|create|build|prepare|give me|i need|i want|me|a|an|the|عن|على|عليه|عليها|فيه|فيها|حول|بخصوص|موضوع|لموضوع|ل|لي|في|من|بين|about|on|of|for|with|between|هاد|هاي|هذا|هذه|هدول|هيك|this|these|that)(?=\s|$)/gi;
export function topicOf(q, kind) {
  if (kind === 'plan') q = String(q).replace(/(خط[ةه]|جدول)(\s+(?:دراس[ةه]|مذاكر[ةه]|مراجع[ةه]))?\s+لل?(?=[\u0600-\u06FF]{4})/, '$1$2 ');   // «خطة لمضادات التخثر»: the ل is «for»
  const [, re] = T.find(([k]) => k === kind) || [0, /$^/];
  let t = NWORD.reduce((s, [re]) => s.replace(re, ' '), String(q)).replace(/[٠-٩\d]{1,3}\s*(سؤال|أسئل[ةه]|اسئل[ةه]|بطاق[ةه]|بطاقات|questions?|cards?|يوم|أيام|ايام|days?)/gi, ' ');
  t = t.replace(re, ' ').replace(/(امتحان|اختبار|كويز|تجريبي[ةه]?|بطاقات|جدول|مقارن[ةه]|سؤال|أسئل[ةه]|اسئل[ةه]|النقاط|questions?|cards?|exam|quiz|test|شابتر|chapter)/gi, ' ');
  t = t.replace(/[؟?!.،,:]+/g, ' ');
  for (let k = 0; k < 3; k++) t = t.replace(ASKW, ' ');
  return t.replace(/\s+/g, ' ').trim().slice(0, 140);
}
// a report request about a real topic (the research itself) and not about how to write one: its topic, or ''
const META = new Set('كيف شو كيفية كيفيه بكتب نكتب يكتب اكتب المراجع مراجع صيغة صيغه بصيغة توثيق هيكل شكل طريقة طريقه تقرير بحث ريبورت reference references style format structure how to write paper report cite citation citations vancouver apa lab'.split(' '));
export function paperTopic(q) {
  const t = topicOf(q, 'report');
  return t.split(' ').filter((w) => w && !META.has(w.toLowerCase().replace(/^ال(?=مراجع)/, ''))).join(' ').length >= 3 ? t : '';
}
export const numOf = (q, re) => { const m = String(q).replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).match(re); return m ? +m[1] : 0; };

// how many questions or cards a message asks for, in digits or in words («سؤالين»، «تلات أسئلة»); 0 when it does not say
const NWORD = [['سؤال واحد|سؤال وحيد|(?:one|a single) question', 1], ['سؤالين|two questions', 2], ['(?:ثلاث|تلات|ثلث|تلت)[ةه]?', 3], ['(?:أ|ا)ربع[ةه]?', 4], ['خمس[ةه]?', 5], ['ست[ةه]?', 6], ['سبع[ةه]?', 7], ['(?:ثمان|تمان|تمن)(?:ي?[ةه]?|ي)', 8], ['تسع[ةه]?', 9], ['عشر[ةه]?', 10], ['three', 3], ['four', 4], ['five', 5], ['six', 6], ['seven', 7], ['eight', 8], ['nine', 9], ['ten', 10]]
  .map(([w, n]) => [new RegExp(`(?<![\\p{L}])(?:${w})${n < 3 ? '' : '\\s+(?:أسئل[ةه]|اسئل[ةه]|بطاقات|questions|cards)'}(?![\\p{L}])`, 'iu'), n]);
export function askedN(q) {
  const n = numOf(q, /(\d{1,3})\s*(?:MCQs?\s*)?(سؤال|أسئل|اسئل|بطاق|question|card|mcq|q\b)/i);
  return n || (NWORD.find(([re]) => re.test(String(q))) || [0, 0])[1];
}
// «سؤال واحد»، «سؤالين»، «3 أسئلة»، «11 سؤال»
export function countQ(n, en) {
  if (en) return `${n} question${n === 1 ? '' : 's'}`;
  return n === 0 ? 'ولا سؤال' : n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالين' : n % 100 >= 3 && n % 100 <= 10 ? `${n} أسئلة` : `${n} سؤال`;
}

const sid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export async function newTool(kind, q, route, docName) {
  let ch = null, subj = '';
  const topic = topicOf(q, kind);
  try {
    const f = await findChapter(q, route, topic);
    if (kind === 'plan' && f && f.list && new Set(f.list.map((x) => x.s)).size === 1) subj = f.list[0].s;   // a plan for the whole subject
    // a chapter only when it is clearly the one asked for: most of the topic's words are in its title («beta blockers» is
    // not «beta oxidation»)
    if (f && f.pick) {
      const tw = words(topic), cw = new Set(words(`${f.pick.c} ${f.pick.ce || ''}`));
      if (!tw.length || tw.filter((w) => cw.has(w)).length / tw.length >= 0.6 || /شابتر|فصل|chapter/i.test(q) || f.pick.at) ch = placeOf(f.pick);
    }
  } catch { /* no index */ }
  const n = askedN(q);
  const base = { id: sid(), kind, st: 'setup', topic, ch, doc: docName || '', hid: [], lang: 'en' };
  const more = {
    exam: { n: n ? Math.max(1, Math.min(30, n)) : 10, src: 'mix', time: 0 },
    sum: { len: 'l', lang: 'mix' },
    cards: { n: n ? Math.max(5, Math.min(60, n)) : 20 },
    table: { aspects: '' },
    flow: {},
    viva: { n: n ? Math.max(5, Math.min(20, n)) : 10, aud: /شفوي|دكتور|oral|شابتر|فصل|محاضر[ةه]|chapter|lecture/i.test(q) ? 'doc' : 'grad', lang: /[\u0600-\u06FF]/.test(q) ? 'ar' : 'en' },
    poster: { who: '' },
    patient: { lvl: 'm' },
    plan: { days: numOf(q, /(\d{1,2})\s*(يوم|أيام|ايام|day)/i) || 7, mins: 120, subj: ch ? ch.s : subj, pick: ch && !(ch.at && ch.c === subjName(ch.s)) ? [ch.c] : [] },
  }[kind] || {};
  return { ...base, ...more };
}

/* ---------- sections, chunks and the site's past questions ---------- */
export const chapterOf = (ch) => wholeOf(ch, true);
// the sections a tool reads, in groups of `size` for one request each
// wide: one group, for a tool that makes one request
export async function sectionGroups(t, route, size = 6, wide = false) {
  let ch = await chapterOf(t.ch);
  // a topic the notes do not have, written on the card itself: its slides
  if (!ch && t.topic) { try { const f = await findChapter(t.topic, route, t.topic); if (f && f.pick && f.pick.at) ch = await chapterOf(f.pick); } catch { /* none */ } }
  if (ch && ch.ids) {
    // one request on a whole chapter: sections from all along it, not its first ones
    if (wide && ch.ids.length > 8) { const at = Array.from({ length: 8 }, (_, k) => Math.round((k * (ch.ids.length - 1)) / 7)); return [{ ids: at.map((k) => ch.ids[k]), hs: at.map((k) => ch.hs[k]) }]; }
    const out = [];
    // a whole subject of slides: parts from all along it, as only the first few are asked
    if (ch.at && ch.ids.length > size * 6) { const step = ch.ids.length / 6; return Array.from({ length: 6 }, (_, k) => Math.floor(k * step)).map((k) => ({ ids: ch.ids.slice(k, k + size), hs: ch.hs.slice(k, k + size) })); }
    for (let k = 0; k < ch.ids.length; k += size) out.push({ ids: ch.ids.slice(k, k + size), hs: ch.hs.slice(k, k + size) });
    return out;
  }
  let found = [];
  try { found = await broad(t.topic || (t.ch && t.ch.c) || '', wide ? 8 : size * 2); } catch { /* none */ }
  const of = (l) => ({ ids: l.map((x) => x.i), hs: l.map((x) => x.h) });
  // the two requests take turns over the list, so both have the nearest ones
  return wide || found.length <= size ? [of(found.slice(0, 8))] : [0, 1].map((k) => of(found.filter((_, j) => j % 2 === k)));
}
export const nameOf = (t) => (t.ch ? (t.ch.c === subjName(t.ch.s) ? t.ch.c : `${t.ch.c} (${subjName(t.ch.s)})`) : '') || t.topic || t.doc || '';

// route of a challenge → its bank in lib/xpDoors.js QBANKS
const BANK = [['/challenge', 'pharma'], ['/organic', 'org'], ['/medchem', 'med'], ['/toxicology', 'tox'], ['/drug-design', 'dd'], ['/genetics', 'gen'], ['/pathophys', 'phys'], ['/pharmacotherapy', 'rx']];
const bankOf = (r) => (BANK.find(([p]) => r === p || String(r).startsWith(p + '/')) || [])[1] || '';
// the bank keeps the right answer first (owner, 2026-12-27): its options are mixed, unless their order means something («A and B», «all of the
// above», an explanation that names a letter). The years' own exams stay as they were
export function mixed(x, rnd = Math.random) {
  if (x.kind === 'past' || x.o.length < 3 || x.o.some((o) => /\b(?:all|none|both|neither|any)\b.{0,20}\b(?:above|below|these|them|options?|answers?)\b|^\W*(?:both|neither)\b|كل ما (?:سبق|ذكر)|جميع ما|لا شيء مما|(?:^|\W)[a-e]\s*(?:&|\+|,|and|or|و)\s*[a-e](?:\W|$)|^\s*(?:true|false|صح|خط[أا])\b/i.test(o))
    || /(?<!\p{L})(?:options?|choices?|answers?|(?:ال)?(?:خيار|جواب))\s*\(?[a-e1-5أبجدهـ]\)?(?![\p{L}\d])|(?:^|\s)\(?[A-E]\)/iu.test(x.e || '')) return x;
  const at = x.o.map((_, i) => i);
  for (let i = at.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [at[i], at[j]] = [at[j], at[i]]; }
  return { ...x, o: at.map((i) => x.o[i]), a: at.indexOf(x.a) };
}
/* the site's questions on a topic or chapter: its subject's bank and past exams, the ones sharing the most words with it */
export async function siteQuestions(t, route, n) {
  let r = t.ch ? t.ch.r : '';
  let look = `${t.topic} ${t.ch ? t.ch.c : ''}`;
  const ch = await chapterOf(t.ch);
  if (ch && ch.at) return [];   // no challenge, so no bank of questions
  if (ch) look += ' ' + ch.hs.join(' ') + ' ' + ch.en.join(' ');
  if (!r) { try { const f = await searchNotes(t.topic, route, 12), k = f.find((x) => bankOf(x.r)); /* the nearest subject that has a bank: «warfarin» is first in the interactions game, which has none */ if (k) { r = k.r; look += ' ' + f.filter((x) => x.r === r).slice(0, 3).map((x) => x.h).join(' '); } } catch { /* none */ } }
  const key = bankOf(r);
  if (!key) return [];
  let all = [];
  try { const { questionsFor } = await import('@/lib/xpDoors'); all = await questionsFor(key); } catch { return []; }
  const want = new Set(words(look)), own = Array.from(new Set(words(t.topic || '')));
  if (!want.size) return [];
  const mine = ch ? await ownWords(ch) : null;
  const scored = all.map((x) => {
    // on the topic by its question, its right answer or its explanation: a wrong option that names it is not enough (owner,
    // 2026-12-23: contrast nephropathy in an exam on beta blockers)
    const w = new Set(words(`${x.q} ${x.o[x.a]} ${x.e || ''}`));
    let s = 0; want.forEach((y) => { if (w.has(y)) s++; });
    const on = !ch && own.length ? own.filter((y) => w.has(y)).length >= Math.ceil(own.length * 0.6) && (own.length > 2 || own.every((y) => w.has(y))) 
      // a chapter's: it names something that chapter alone is about, in its question or its right answer (2026-12-28: 4 of 10 of an exam on anticoagulants
      // were on other drugs, by words like «contraindicated»)
      : s >= 2 && (!mine.size || words(`${x.q} ${x.o[x.a]}`).some((y) => mine.has(y)));
    return [on ? s + (x.kind === 'past' ? 0.5 : 0) : 0, x];
  }).filter(([s]) => s > 0).sort((a, z) => z[0] - a[0]);
  // azithromycin is not offered for a pregnant woman's UTI (workers/transfer/src/duckKeep.js); the bank itself stays as it is
  return scored.slice(0, n).map(([, x]) => mixed(x)).map((x) => (/pregnan|حامل/i.test(x.q) && /cystitis|\buti\b|urinary|بول|مثانة/i.test(x.q) && /azithromycin/i.test(x.e || '') ? { ...x, e: x.e.replace(/\s*(?:أو|،|,|or)\s*azithromycin/gi, '') } : x));
}
// which way a text reads: by most of it, not by its first letter («β-blockers بتقلل النبض» came out left to right; owner, 2026-12-27)
export const dirOf = (t) => { const s = String(t || '').replace(/\([^)]*\)/g, ' '), a = (s.match(/[\u0600-\u06FF]/g) || []).length, l = (s.match(/[a-z]/gi) || []).length; return a && a >= l * 0.25 ? 'rtl' : l ? 'ltr' : 'auto'; };
// two cards that say one thing: the same front, or most of the shorter one's words
const cardWords = (c) => new Set(words(`${c.f} ${c.b}`).filter((w) => w.length > 2));
export const sameCard = (list, c) => { const w = cardWords(c), f = words(c.f).join(' '); return list.some((x) => { if (words(x.f).join(' ') === f) return true; const y = cardWords(x), n = Math.min(w.size, y.size); return n > 3 && [...w].filter((z) => y.has(z)).length >= n * 0.75; }); };
// two at a time, in order; the first that fails stops the rest
export async function inPairs(list, fn) {
  let k = 0, bad = null;
  const one = async () => { while (k < list.length && !bad) { const i = k++; try { await fn(list[i], i); } catch (e) { bad = bad || e; } } };
  await Promise.all([one(), one()]);
  if (bad) throw bad;
}
// «شو المهم» (a TEXT tool): the question goes with the stems of the site's past questions on it
export async function hotExtra(q, route) {
  const t = { topic: topicOf(q, 'hot'), ch: null };
  try { const f = await findChapter(q, route, t.topic); if (f && f.pick) t.ch = placeOf(f.pick); } catch { /* none */ }
  const [qs, g] = await Promise.all([siteQuestions(t, route, 15), sectionGroups(t, route, 8, true)]);
  return { ids: g[0].ids, more: qs.length ? '\n\nأسئلة من الموقع عن الموضوع:\n' + qs.map((x, k) => `${k + 1}. ${x.q.replace(/\s+/g, ' ').slice(0, 220)}${x.kind === 'past' ? ' (امتحان سابق)' : ''}`).join('\n') : '' };
}
// a question of a past year's exam (owner, 2026-12-27): those are left out of Quack's sources on purpose, so he says so, says where they are, and
// offers ones like them. Not when he sends one to be solved or explained
export const pastAsk = (q) => q.length < 140 && /(?:سؤال|(?:أ|ا)سئل[ةه]|امتحان\S*).{0,18}(?:سابق|سنوات|السنين|قديم)|past (?:exams?|papers?|questions?)|previous (?:years?|exams?)/i.test(q) && /(?:أ|ا)?عطي|جيب|هات|بدي|بدنا|ورج|في عند|عندك|اعرض|طلع|give|show|get|have|want|find/i.test(q) && !/حل[ّ]?|اشرح|ليش|solve|explain|راجع/i.test(q);
export const pastTopic = (q) => topicOf(q, 'exam').replace(/(?:سابق\S*|سنوات|السنين|قديم\S*|من|past|previous|years?|papers?)/gi, ' ').replace(/(?<!\p{L})(?:(?:أ|ا)?عطي\S*|جيب\S*|هات\S*|بدنا|ورجيني|عندك|اعرض\S*|show|get|have|want|find|any)(?!\p{L})/giu, ' ').replace(/\s+/g, ' ').trim();

/* ---------- the requests (JSON shapes the worker's TOOL_SYS answers) ---------- */
const LANG = { en: 'بالإنجليزي كله', ar: 'بالعربي البسيط والمصطلحات بالإنجليزي', mix: 'العناوين والمصطلحات بالإنجليزي، والشرح بالعربي البسيط' };
const doc = (t) => (t.doc ? `\nملف الطالب «${t.doc}» هو الأساس.` : '');
export const Q = {
  exam: (t, n, avoid) => [
    `اكتب ${countQ(n)} اختيار من متعدد (MCQ) عن ${nameOf(t)}، بمستوى امتحان جامعي، بالإنجليزي زي الامتحانات.${doc(t)}`,
    'لكل سؤال 4 خيارات، واحد بس صح، ووزّع مكان الجواب الصح. نوّع حسب المادة: تعريفات، آليات، أدوية وحالات قصيرة، مسائل، أرقام.',
    'كل سؤال عن الموضوع نفسه، بنصه أو بجوابه الصح. المقاطع فيها كمان إشي تاني جنب الموضوع: ما تسأل عنه لحاله.',
    'السؤال إله جواب واحد واضح: وصفه ما بينطبق على خيار تاني، ولا بيأشّر على خيار غير الصح. الخيار اسم أو جملة قصيرة بس، بدون تعليق عليه (مدى الدليل عليه، سببه، حكم عليه). الخيارات الغلط من نفس نوع الصح وقريبة بطوله وبأسلوبه، وكل واحد منها ممكن طالب مش دارس يصدّقه: معلومة صحيحة عن إشي قريب، مش مبالغة ولا جملة بتكشف حالها.',
    'e: ليش الجواب صح بجملة، وإذا بيساعد ليش أقرب خيار غلط غلط. اشرح العلم نفسه: الطالب ما بيشوف المقاطع، فما تذكر مصدر ولا نص ولا رقم مقطع.',
    avoid.length ? `ما تكرر هاي الأسئلة:\n${avoid.map((x) => '- ' + x).join('\n')}` : '',
    'الصيغة بالضبط:\n{"qs":[{"q":"...","o":["...","...","...","..."],"a":0,"e":"..."}]}',
  ].filter(Boolean).join('\n\n'),
  sum: (t, g) => [
    `لخّص ${nameOf(t)}${g.hs.length ? `، الأجزاء: ${g.hs.join('، ')}` : ''}، ${LANG[t.lang] || LANG.mix}.${doc(t)}`,
    t.len === 's' ? 'ملخص قصير للمراجعة السريعة: 3–4 نقاط لكل قسم.' : 'ملخص كامل للدراسة: كل المعلومات المهمة والأرقام والأمثلة، 4–8 نقاط لكل قسم. مرض أو تسمم: مراحله وأعراضه وعلاجه بأسماء الأدوية، من نفس الموضوع بس.',
    'لكل قسم: h عنوانه، en عنوانه بالإنجليزي، idea الفكرة بجملة، pts النقاط، وإذا فيه مقارنة حطها بـ table (head و rows)، و key جملة «انتبه» إذا فيه فخ امتحان. خلي table و key فاضيين إذا ما في.',
    'الصيغة بالضبط:\n{"secs":[{"h":"...","en":"...","idea":"...","pts":["..."],"table":{"head":[],"rows":[]},"key":""}]}',
  ].join('\n\n'),
  cards: (t, n, avoid) => [
    `اكتب ${n} بطاقة حفظ (flashcards) عن ${nameOf(t)}.${doc(t)}`,
    'f وجه البطاقة: مصطلح أو اسم دواء أو سؤال قصير. b ظهرها: الجواب بسطر أو سطرين (التعريف، الآلية، الاستخدام، الأثر الجانبي المهم، أو الرقم). بالإنجليزي مع كلمة عربي إذا بتوضّح.',
    avoid.length ? '' : 'إذا الموضوع دواء أو صنف، أول بطاقة عن آلية العمل: على شو بيشتغل بالزبط ووين. كل بطاقة معلومة غير الباقي بالمعنى، مش بس بالكلمات.',
    avoid.length ? `ما تكرر هدول:\n${avoid.map((x) => '- ' + x).join('\n')}` : '',
    'الصيغة بالضبط:\n{"cards":[{"f":"...","b":"..."}]}',
  ].filter(Boolean).join('\n\n'),
  table: (t) => [
    `اعمل جدول مقارنة: ${t.topic}.${doc(t)}`,
    t.aspects ? `قارن من ناحية: ${t.aspects}.` : 'اختار أهم نواحي المقارنة للامتحان (الآلية، الاستخدام، الآثار الجانبية، الجرعة، الميزات… حسب الموضوع)، 5–9 صفوف. إذا بنقارن أدوية، أول الصفوف: مكان العمل والآلية.',
    'head: أول خانة «وجه المقارنة» وبعدها أسماء اللي بنقارنهم. rows: كل صف أول خانة اسم الناحية وبعدها قيمة لكل واحد، قصيرة، بدون إعادة اسم الناحية جوّاها. قيمة مش بالمقاطع اكتبها «—». note: أهم فرق بجملة.',
    'الصيغة بالضبط:\n{"title":"...","head":["","A","B"],"rows":[["...","...","..."]],"note":"..."}',
  ].join('\n\n'),
  flow: (t) => [
    `ارسم مخطط (خطوات أو آلية أو مسار) لـ: ${t.topic}.${doc(t)}`,
    'nodes: 4–12 مربع، t كلام قصير (لحد 6 كلمات)، s سطر صغير تحته إذا بيلزم. edges: [من، لـ، كلمة على السهم أو ""]. الترتيب علمي صح، والتفرعات بس إذا حقيقية. مخطط علاج: كل خطوط العلاج بترتيبها ووقتها إذا مذكور، وكل خط مع أسماء أدويته نفسها من المقاطع (اسم العيلة لحاله ما بيكفي)، وما تنط عن خط.',
    'الصيغة بالضبط:\n{"title":"...","nodes":[{"id":"a","t":"...","s":""}],"edges":[["a","b",""]]}',
  ].join('\n\n'),
  pcase: (t) => [
    `اعمل حالة مريض واقعية للتدريب عن ${nameOf(t) || 'موضوع من العلاج الدوائي'}، ${t.lvl === 'h' ? 'صعبة فيها مشكلة دوائية مخفية' : 'متوسطة'}.${doc(t)}`,
    'who: العمر والجنس. say: أول جملة بيقولها المريض للصيدلي بالعامية. hx, meds, allergy, vitals, labs: المعلومات المخفية اللي بتطلع بس لما يسأل. dx: التشخيص. plan: الخطة الصحيحة. keys: 4–6 أسئلة لازم الطالب يسألها.',
    'الصيغة بالضبط:\n{"title":"...","who":"...","say":"...","hx":"...","meds":"...","allergy":"...","vitals":"...","labs":"...","dx":"...","plan":"...","keys":["..."]}',
  ].join('\n\n'),
  viva: (t) => [
    t.aud === 'doc' ? `اكتب ${countQ(t.n)} ممكن الدكتور يسألها بالامتحان الشفوي عن ${nameOf(t)}، مع جواب نموذجي قصير لكل سؤال.${doc(t)}`
      : `اكتب ${countQ(t.n)} ممكن لجنة المناقشة تسألها للطالب عن مشروع تخرجه: «${nameOf(t)}»، مع جواب نموذجي قصير لكل سؤال.${doc(t)}`,
    t.aud === 'doc' ? 'نوّع: أسئلة أساسية، ليش ومش كيف، نقاط ضعف وحدود، وأسئلة «شو لو».'
      : `الأسئلة عن المشروع نفسه: ليش هالموضوع، سؤال البحث، تصميم الدراسة وليش هو، العينة وحجمها وكيف انختارت، أداة جمع البيانات وصدقها، التحيّز وكيف قللوه، الأخلاقيات والموافقة، التحليل الإحصائي، حدود الدراسة، وشو بتضيف.${t.doc ? ' خدها من الملف نفسه: أرقامه وعينته وتصميمه.' : ' تفاصيل ما بتعرفها عن مشروعه (رقم العينة، المكان) ما تخترعها: خلي الجواب يقول وين يحط رقمه هو.'}`,
    `a جواب 2–3 جمل. tip نصيحة قصيرة لكيف يجاوب. السؤال والجواب والنصيحة كلهم ${LANG[t.lang === 'en' ? 'en' : 'ar']}.`,
    'الصيغة بالضبط:\n{"qs":[{"q":"...","a":"...","tip":"..."}]}',
  ].join('\n\n'),
  poster: (t) => [
    `اكتب محتوى بوستر علمي عن ${nameOf(t)}، ${t.lang === 'ar' ? 'بالعربي والمصطلحات بالإنجليزي' : 'بالإنجليزي'}.${doc(t)}`,
    'الأقسام: Introduction، Objectives، ثم 2–4 أقسام المحتوى (Mechanism / Methods / Results / Management… حسب الموضوع)، Conclusion. كل قسم 3–5 نقاط قصيرة. إذا الموضوع علاج مرض، لازم قسم للأدوية بأسمائها ومتى بينستعمل كل واحد. key: 3 رسائل أساسية. refs: مراجع حقيقية بس (كتب معروفة أو سلايدات المادة).',
    'الصيغة بالضبط:\n{"title":"...","sub":"...","secs":[{"h":"...","pts":["..."]}],"key":["..."],"refs":["..."]}',
  ].join('\n\n'),
};

// what the student asked to change on a card (lib/duckEdit.js), after the request itself
export const noteQ = (d) => (d.note ? `\n\nطلب الطالب على هالنسخة (أهم من اللي فوق إذا اختلفوا، بس الصيغة بتضل نفسها): ${d.note}` : '');

/* ---------- reading the answers ---------- */
export function jsonOf(a) {
  let t = String(a || '').replace(/```(?:json)?/gi, '').trim();
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i < 0 || j <= i) return null;
  t = t.slice(i, j + 1);
  try { return JSON.parse(t); } catch { /* again */ }
  try { return JSON.parse(t.replace(/,\s*([}\]])/g, '$1').replace(/[\u201C\u201D]/g, '"')); } catch { return null; }
}
const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
const arr = (x) => (Array.isArray(x) ? x : []);
const shuffle = (a) => { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
// the sources' numbers are Quack's own: a student has no list of them beside a question (owner, 2026-12-23: «source [8]»)
const REF = '(?:sources?|passages?|sections?|(?:ال)?مصدر|(?:ال)?مصادر|(?:ال)?مقطع|(?:ال)?مقاطع)?\\s*(?:\\[\\d{1,2}(?:\\s*[,،–-]\\s*\\d{1,2})*\\]\\s*(?:(?:,|and|و)\\s*(?=\\[))?)+';
const unSrc = (s) => { const t = s
  .replace(new RegExp(`(?:according to|based on|as (?:stated|mentioned|noted) in|per|حسب|بحسب|وفق)\\s+(?:the\\s+)?${REF}\\s*[,،:]?\\s*`, 'gi'), '')
  .replace(new RegExp(`(?:the\\s+)?${REF}\\s*(?:(?:clearly |explicitly |specifically )?(?:states?|says?|mentions?|notes?|shows?|indicates?|explains?)(?: that)?|(?:بيقول|بيحكي|بيذكر|يذكر|ذكر)(?: انه| إنه| أن)?)\\s*[,:]?\\s*`, 'gi'), '')
  .replace(new RegExp(`\\s*\\(\\s*${REF}\\s*\\)`, 'gi'), '').replace(new RegExp(`\\s*${REF}`, 'gi'), ' ').replace(/\s+([.,،؛;:])/g, '$1').replace(/\s{2,}/g, ' ').trim();
return t.replace(/(^|[.!?]\s+)([a-z])(?=[a-z]+[\s,])/g, (m, b, c) => b + c.toUpperCase()); };
// a cell without its row's name said again («Pregnancy: safe» in the row Pregnancy); a dash is an empty cell, and the card says so
const cellOf = (c, row) => { const t = String(c || '').trim(), n = String(row || '').trim().toLowerCase(), k = t.toLowerCase().startsWith(n) && n ? t.slice(n.length).match(/^\s*[:：–-]\s*(.+)$/s) : null; return /^[\s—–\-.]*$|^(?:n\/?a|not (?:mentioned|stated|available)|غير مذكور|مش مذكور)\.?$/i.test(t) ? '' : k ? k[1] : t; };
export const READ = {
  // AI questions get their options shuffled (a model tends to put the answer first)
  exam: (j) => arr(j && j.qs).map((x) => {
    const o = arr(x && x.o).map((y) => str(y, 300)).filter(Boolean);
    const a = Math.floor(+(x && x.a));
    if (!x || !str(x.q, 10) || o.length < 2 || !(a >= 0 && a < o.length)) return null;
    const order = shuffle(o.map((_, k) => k));
    return { q: str(x.q, 900), o: order.map((k) => o[k]), a: order.indexOf(a), e: unSrc(str(x.e, 600)), by: 'ai' };
  }).filter(Boolean),
  sum: (j) => arr(j && j.secs).map((x) => ({
    h: str(x && x.h, 120), en: str(x && x.en, 120), idea: str(x && x.idea, 300), pts: arr(x && x.pts).map((y) => str(y, 400)).filter(Boolean).slice(0, 12),
    table: x && x.table && arr(x.table.head).length > 1 && arr(x.table.rows).length ? { head: x.table.head.map((y) => str(y, 80)), rows: x.table.rows.slice(0, 12).map((r) => arr(r).map((y) => str(y, 200))) } : null,
    key: str(x && x.key, 300),
  })).filter((x) => x.h && (x.pts.length || x.table)),
  cards: (j) => arr(j && j.cards).map((x) => ({ f: str(x && x.f, 200), b: str(x && x.b, 500), box: 0, due: 0 })).filter((x) => x.f && x.b),
  table: (j) => {
    const head = arr(j && j.head).map((y) => str(y, 80));
    const rows = arr(j && j.rows).map((r) => arr(r).map((y) => str(y, 300))).filter((r) => r.length >= 2).slice(0, 20);
    return head.length >= 3 && rows.length ? { title: str(j.title, 140), head, rows: rows.map((r) => head.map((_, k) => (k ? cellOf(r[k], r[0]) : r[0]))), rsrc: arr(j.rsrc).map(arr), note: str(j.note, 300) } : null;
  },
  flow: (j) => {
    const nodes = arr(j && j.nodes).map((x) => ({ id: str(x && x.id, 20), t: str(x && x.t, 60), s: str(x && x.s, 120) })).filter((x) => x.id && x.t).slice(0, 16);
    const ids = new Set(nodes.map((x) => x.id));
    const edges = arr(j && j.edges).map((e) => [str(arr(e)[0], 20), str(arr(e)[1], 20), str(arr(e)[2], 30)]).filter(([a, b]) => ids.has(a) && ids.has(b) && a !== b);
    return nodes.length >= 2 ? { title: str(j.title, 120), nodes, edges } : null;
  },
  pcase: (j) => (j && str(j.say, 10) && str(j.dx, 3) ? {
    title: str(j.title, 120), who: str(j.who, 80), say: str(j.say, 400), hx: str(j.hx, 800), meds: str(j.meds, 500), allergy: str(j.allergy, 200),
    vitals: str(j.vitals, 300), labs: str(j.labs, 600), dx: str(j.dx, 200), plan: str(j.plan, 800), keys: arr(j.keys).map((y) => str(y, 160)).filter(Boolean).slice(0, 8),
  } : null),
  viva: (j) => arr(j && j.qs).map((x) => ({ q: str(x && x.q, 400), a: str(x && x.a, 800), tip: str(x && x.tip, 300) })).filter((x) => x.q && x.a),
  poster: (j) => (j && str(j.title, 3) && arr(j.secs).length ? {
    title: str(j.title, 160), sub: str(j.sub, 200), secs: arr(j.secs).map((x) => ({ h: str(x && x.h, 80), pts: arr(x && x.pts).map((y) => str(y, 300)).filter(Boolean).slice(0, 7) })).filter((x) => x.h && x.pts.length).slice(0, 8),
    key: arr(j.key).map((y) => str(y, 200)).filter(Boolean).slice(0, 4), refs: arr(j.refs).map((y) => str(y, 240)).filter(Boolean).slice(0, 8),
  } : null),
};

export const thinPoster = (p) => !p || p.secs.length < 3 || p.secs.reduce((n, s) => n + s.pts.length, 0) < 6;

/* ---------- the study plan (made here, no AI) ---------- */
const DAY = 864e5;
// what a chapter takes, in minutes: its text read slowly (60 letters a minute), then as long again by half to go over it and be asked on it
export const minsOf = (c) => Math.max(30, Math.round((c.ls.reduce((a, x) => a + x, 0) / 60) * 1.5 / 5) * 5);
// ph: 'learn' | 'again' | 'ask' when a chapter has several days (owner, 2026-12-27: «مضادات التخثر بـ 3 أيام» gave the 32 chapters of the subject)
export function makePlan(chs, days, mins) {
  const n = Math.max(1, Math.min(60, days)), study = Math.max(1, n - (n >= 6 ? 2 : n >= 3 ? 1 : 0));
  const need = chs.map(minsOf), total = need.reduce((a, x) => a + x, 0), per = total / study;
  const out = Array.from({ length: study }, () => []), put = (k, c, x) => out[Math.min(study - 1, k)].push({ c: c.c, r: c.r, s: c.s, part: '', ...x, k: 'ch' });
  if (chs.length < study) {
    // fewer chapters than days: each has days of its own, by its length: understood, gone over, then asked on
    const own = chs.map(() => 1);
    for (let left = study - chs.length; left > 0; left--) own[need.reduce((b, x, k) => (x / own[k] > need[b] / own[b] ? k : b), 0)]++;
    let at = 0;
    chs.forEach((c, k) => {
      const m = own[k], learn = Math.max(1, m - 2), each = Math.max(15, Math.round(need[k] / m / 5) * 5);
      for (let i = 0; i < m; i++) put(at + i, c, { m: each, ...(m === 1 ? {} : i === m - 1 ? { ph: 'ask' } : i >= learn ? { ph: 'again' } : { ph: 'learn', part: learn > 1 ? `${i + 1}/${learn}` : '' }) });
      at += m;
    });
  } else {
    let gone = 0;
    chs.forEach((c, k) => {
      // a chapter bigger than a day takes several days, in parts
      const parts = Math.max(1, Math.round(need[k] / per)), one = need[k] / parts;
      for (let p = 0; p < parts; p++, gone += one) put(Math.floor((gone + one / 2) / per), c, { m: Math.max(15, Math.round(one / 5) * 5), part: parts > 1 ? `${p + 1}/${parts}` : '' });
    });
  }
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const plan = out.filter((x) => x.length).map((tasks) => ({ tasks }));
  if (n >= 6) plan.push({ tasks: [{ k: 'mock' }] }, { tasks: [{ k: 'review' }] });
  else if (n >= 3) plan.push({ tasks: [{ k: 'mock' }, { k: 'review' }] });
  return plan.map((d, i) => ({ ...d, at: start.getTime() + i * DAY, mins, done: [] }));
}
// more than the days hold → { need, have } in hours, else null
export function tooTight(chs, days, mins) {
  const study = Math.max(1, days - (days >= 6 ? 2 : days >= 3 ? 1 : 0)), need = chs.map(minsOf).reduce((a, x) => a + x, 0), have = study * mins;
  return need > have * 1.1 ? { need: Math.round(need / 60), have: Math.round((have / 60) * 10) / 10 } : null;
}

/* ---------- files ---------- */
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
export const safeName = (s, ext) => (String(s || 'quack').replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 60) || 'quack') + ext;
export function downloadCsv(rows, name) {
  const q = (x) => `"${String(x == null ? '' : x).replace(/"/g, '""')}"`;
  save(new Blob(['\ufeff' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), name);
}
export function downloadIcs(plan, title, name) {
  const d8 = (ms) => new Date(ms).toISOString().slice(0, 10).replace(/-/g, '');
  const esc = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const ev = plan.map((d, i) => [
    'BEGIN:VEVENT', `UID:quack-${d.at}-${i}@pharmaduck.com`, `DTSTAMP:${d8(Date.now())}T000000Z`,
    `DTSTART;VALUE=DATE:${d8(d.at + 12 * 36e5)}`, `DTEND;VALUE=DATE:${d8(d.at + 36 * 36e5)}`,
    `SUMMARY:${esc(title(d, i))}`, 'END:VEVENT',
  ].join('\r\n'));
  save(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PharmaDuck//Quack//AR', ...ev, 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' }), name);
}
export function downloadSvg(svg, name) {
  const xml = new XMLSerializer().serializeToString(svg);
  const img = new Image();
  const w = svg.viewBox.baseVal.width, h = svg.viewBox.baseVal.height;
  return new Promise((ok, no) => {
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
      const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.scale(2, 2); g.drawImage(img, 0, 0, w, h);
      c.toBlob((b) => { if (b) { save(b, name); ok(); } else no(new Error('png')); }, 'image/png');
    };
    img.onerror = () => no(new Error('svg'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
  });
}
/* a page to print or save as PDF: a new window with the site's font, opened from the student's tap */
export function printPage(title, body, { rtl = true, css = '' } = {}) {
  const w = window.open('', '_blank');
  if (!w) return false;
  const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  w.document.write(`<!DOCTYPE html><html lang="${rtl ? 'ar' : 'en'}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${e(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box}body{font-family:'Readex Pro',Arial,sans-serif;color:#10231a;margin:0;padding:24px;line-height:1.65;font-size:13.5px}
h1{font-size:24px;color:#065f46;margin:0 0 4px}h2{font-size:17px;color:#065f46;margin:18px 0 4px;border-bottom:2px solid #a7f3d0;padding-bottom:3px}
.en{font-size:12px;color:#6b7280;direction:ltr;unicode-bidi:isolate}.idea{background:#ecfdf5;border-inline-start:4px solid #10b981;padding:6px 10px;border-radius:6px;margin:6px 0}
ul{margin:4px 0;padding-inline-start:20px}li{margin:2px 0}table{border-collapse:collapse;width:100%;margin:8px 0;font-size:12.5px}th,td{border:1px solid #cbd5e1;padding:5px 7px;text-align:start;vertical-align:top}th{background:#d1fae5}
.key{background:#fef3c7;border-radius:6px;padding:6px 10px;margin:6px 0}.foot{margin-top:24px;font-size:11px;color:#6b7280;text-align:center}
@media print{body{padding:0}h2{break-after:avoid}table,li{break-inside:avoid}}${css}</style></head><body>${body}
<p class="foot">Quack · PharmaDuck</p></body></html>`);
  w.document.close();
  // printed from here, once the font is in (a «Save as PDF» on phones and computers alike)
  const go = () => { try { w.focus(); w.print(); } catch { /* closed */ } };
  if (w.document.fonts && w.document.fonts.ready) w.document.fonts.ready.then(() => setTimeout(go, 300)); else setTimeout(go, 900);
  return true;
}

/* «البحث بالإنترنت» (owner, 2026-12-21): the student asks for the web by name; the answer comes from web results
   (mode 'web' in the worker, workers/transfer/src/duckWeb.js), each source a link */
const WEB_RE = /((دو?ّ?ر|ابحث|إبحث|فتّ?ش|شوف|جيب)[^\n]{0,30}(النت|الانترنت|الإنترنت|انترنت|إنترنت|جوجل|غوغل|google|المواقع)|عالنت|عالانترنت|عالإنترنت|بالانترنت|بالإنترنت|من النت|\bsearch (the )?(web|internet|online)|\bgoogle it|\bfrom the (web|internet)|\bonline sources?)/i;
export const webAsk = (q) => WEB_RE.test(String(q));
