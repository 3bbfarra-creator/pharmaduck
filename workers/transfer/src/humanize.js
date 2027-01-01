// Quack's writing without the marks of a machine (owner, 2026-12-22). The rules are a short version of
//   https://github.com/blader/humanizer (SKILL.md 5.0.2) · MIT License · Copyright (c) 2025 Siqi Chen
//   (the whole notice: workers/transfer/licenses/humanizer-LICENSE.txt)
// with rules of our own for Arabic, since the skill is for English. For text a student hands in or reads out: the proposal, a research
// or report, the summary, a deck's speaker notes. Not for MCQs, calculations or flashcards, and never on JSON itself.
//   humanRules()  goes in the writing prompt
//   styleFlags()  finds the repeated patterns in code
//   polish()      has the flagged paragraphs only written again, free, and keeps a new one only when sameFacts() holds:
//                 the same numbers, units, [references] in their places, names, quotations and certainty. No model → the first version
import { digits } from './duckTrust.js';
import { subsOf } from './duckNames.js';
import { readJson } from './duckProof.js';

const EN = `Style rules (they outrank any writing voice given):
- Academic and plain: no slang, no contractions, no jokes, no sales words, no praise of the topic.
- State the point. No run-up ("It is worth noting that", "What is known is that", "It is important to"), no "not only X but also Y", no closing sentence that repeats the paragraph or says why it matters in general ("This highlights the importance of…", "Overall…").
- A linking word only where the logic needs one, and never the same one twice in a part. Most sentences need none.
- Vary how sentences and paragraphs open: neighbouring sentences never start with the same words, and paragraphs do not all make the same moves in the same order.
- Use is, are, has. Avoid: crucial, pivotal, vital role, landscape, delve, underscore, showcase, robust, testament, comprehensive (unless it is the exact term). No "-ing" comment at the end of a sentence (", highlighting…"). No lists of three made to sound full. No dashes joining clauses.
- Keep the strength of every claim as the source has it: "suggests" stays "suggests", an association is not a cause. One hedge is enough.`;
const AR = `قواعد الأسلوب بالعربي (أهم من أي أسلوب كتابة تاني مطلوب):
- فصحى أكاديمية بسيطة، بلا عامية ولا مبالغة ولا مدح للموضوع.
- ادخل بالمعلومة مباشرة. ممنوع: «مما لا شك فيه»، «تجدر الإشارة»، «من الجدير بالذكر»، «في هذا السياق»، «في ضوء ما سبق»، «يلعب دوراً محورياً/حيوياً»، «لا يقتصر … بل».
- أداة الربط («بالإضافة إلى ذلك»، «علاوة على ذلك»، «وعليه»، «من ناحية أخرى»، «كما أن») بس لما يحتاجها المعنى، ونفس الأداة ما بتتكرر بالقسم.
- بلا ترجمة حرفية من الإنجليزي: «أُجريت الدراسة» مش «تم إجراء الدراسة»، «تقيس» مش «تقوم بقياس»، «بوصفه» أو «هو» مش «يعتبر بمثابة».
- نوّع بدايات الجمل والفقرات، وبلا جملة أخيرة فاضية («وهذا يؤكد أهمية…»، «وخلاصة القول…»).
- درجة التأكيد زي المصدر: «تشير» بتضل «تشير»، والارتباط مش سبب.`;
export const humanRules = (lang) => (lang === 'en' ? EN : lang === 'ar' ? AR : `${EN}\n\n${AR}`);

const isAr = (s) => (String(s).match(/[\u0600-\u06FF]/g) || []).length > (String(s).match(/[A-Za-z]/g) || []).length * 0.6;
// «Smith et al. [S1] أن 11.6%»: that point ends no sentence. In Arabic it cut each finding from its [S#], so no number after an
// author's name was checked, and one study's results stood under another's name (2026-12-23)
export const sentsOf = (t) => String(t).split(/(?<=[.!?؟](?:\s?\[[^\]]*\])?)(?<!\bet al\.(?:\s?\[[^\]]*\])?)\s+(?=["«(]?[\p{Lu}\u0600-\u06FF])/u).map((x) => x.trim()).filter(Boolean);

/* ---------- the patterns ---------- */
// a run-up that says nothing: it can go with no other change (`cutStock`), and is flagged wherever it stands
const STOCK = [
  /(?<![\p{L}])(?:what is known is that|it is (?:worth|important to|essential to|crucial to) (?:not(?:e|ing)|mention(?:ing)?|recogni[sz]e|highlight(?:ing)?)(?: here)? that|it should be noted that|it is well known that|needless to say,|in today's world,)\s*/giu,
  /(?<![\p{L}])و?(?:مما لا شك فيه أن|مما لا شك فيه،|لا شك أن|تجدر الإشارة إلى أن|تجدر الاشارة الى ان|والجدير بالذكر أن|من الجدير بالذكر أن|الجدير بالذكر أن|من المهم الإشارة إلى أن)\s*/gu,
];
const WORDY = /\b(?:not only\b[^.]{3,80}\bbut also|(?:crucial|pivotal|vital|key|significant) role in|underscor(?:e|es|ing)|delv(?:e|es|ing)|testament to|landscape of|showcas(?:e|es|ing)|in the realm of)\b|,\s+(?:highlighting|underscoring|emphasi[sz]ing|reflecting|showcasing|demonstrating)\b|(?:يلعب|تلعب|يؤدي|تؤدي) دور(?:اً|ا)? (?:محوري|حيوي|هام|مهم|بارز|أساسي)|في هذا السياق|يعتبر بمثابة|تعتبر بمثابة|لا يقتصر[^.]{3,80}بل/iu;
const CLOSER = /^(?:overall|in conclusion|in summary|ultimately|taken together|to sum up|(?:this|these findings?|these results?|such (?:findings|evidence)) (?:highlights?|underscores?|emphasi[sz]es?|demonstrates? the (?:need|importance)|shows? the importance)|this matters|و?خلاصة القول|و?في الختام|و?في المحصلة|و?(?:هذا|هذه النتائج|ذلك) (?:ما )?(?:يؤكد|تؤكد|يبرز|تبرز|يعكس|تعكس) (?:على )?(?:أهمية|الحاجة|ضرورة))/iu;
const LINKS = ['in addition', 'additionally', 'moreover', 'furthermore', 'accordingly', 'consequently', 'therefore', 'thus', 'on the other hand', 'in contrast', 'conversely', 'nevertheless', 'however', 'notably', 'importantly', 'similarly', 'likewise', 'in the same vein', 'finally',
  'بالإضافة إلى ذلك', 'إضافة إلى ذلك', 'علاوة على ذلك', 'وعليه', 'بناء على ذلك', 'بناءً على ذلك', 'من ناحية أخرى', 'من جهة أخرى', 'في المقابل', 'ومع ذلك', 'كما أن', 'كذلك', 'وبالتالي', 'لذلك', 'وفي السياق ذاته', 'وفي هذا الصدد'];
// these add nothing when they repeat, so the code may take one out by itself; «however» or «therefore» carries the logic
const ADDS = new Set(['in addition', 'additionally', 'moreover', 'furthermore', 'notably', 'importantly', 'in the same vein', 'بالإضافة إلى ذلك', 'إضافة إلى ذلك', 'علاوة على ذلك', 'وفي السياق ذاته', 'وفي هذا الصدد']);
const CONTRACT = /\b(?:do|does|did|is|are|was|were|have|has|had|would|could|should|ca|wo)n['’]t\b|\b(?:it|that|there|we|they)['’](?:s|re|ve|ll)\b/i;
const linkOf = (s) => { const l = s.toLowerCase().replace(/^و(?=بالإضافة|إضافة|علاوة|من (?:ناحية|جهة)|في المقابل|كذلك|كما أن)/, ''); return LINKS.find((x) => l.startsWith(x) && !/^[\p{L}]/u.test(l.slice(x.length))) || ''; };
const opening = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const PROSE = (l) => l.trim().length >= 60 && !/^\s*(?:#|\||\d+[.)]\s|>)/.test(l);

// texts → [{ i: text, k: line, l, why: [] }], only the paragraphs with something to put right
export function styleFlags(texts) {
  const out = new Map(), links = new Map(), opens = new Map();
  const add = (i, k, l, why) => { const id = `${i}:${k}`; if (!out.has(id)) out.set(id, { i, k, l, why: [] }); const x = out.get(id); if (!x.why.includes(why)) x.why.push(why); };
  texts.forEach((t, i) => String(t || '').split('\n').forEach((l, k) => {
    if (!PROSE(l)) return;
    const ss = sentsOf(l);
    if (STOCK.some((re) => l.search(re) >= 0)) add(i, k, l, 'an empty run-up before the point');
    if (WORDY.test(l)) add(i, k, l, 'a stock phrase or an empty comment');
    if (CONTRACT.test(l)) add(i, k, l, 'a contraction');
    if ((l.match(/—| – /g) || []).length > 1) add(i, k, l, 'dashes joining clauses');
    if ((l.match(/(?<![\p{L}])[وس]?(?:تم|يتم|سيتم|ستتم|تتم) /gu) || []).length > 2) add(i, k, l, '«تم/سيتم + مصدر» مكررة: استعمل الفعل نفسه');
    let last = '';
    ss.forEach((s, n) => {
      const link = linkOf(s);
      if (link) { if (links.has(link)) add(i, k, l, `"${link}" again`); links.set(link, 1); }
      const o = opening(s);
      if (o.split(' ').length === 3) { const c = (opens.get(o) || 0) + 1; opens.set(o, c); if (o === last || c > 2) add(i, k, l, `sentences that all start "${o}"`); }
      last = o;
      if (n && n === ss.length - 1 && CLOSER.test(s) && !/\[[^\]]+\]|\d/.test(s)) add(i, k, l, 'a last sentence that says nothing new');
    });
    if (ss.length > 2 && ss.filter(linkOf).length > ss.length / 2) add(i, k, l, 'a linking word at the start of most sentences');
  }));
  return Array.from(out.values());
}

/* ---------- nothing but the style may change ---------- */
const UNIT = '%|٪|mg\\/kg|mg\\/dL|mcg|µg|μg|mg|kg|g|mL|ml|L|IU|units?|mmol(?:\\/L|\\/mol)?|°C|hours?|days?|weeks?|months?|years?|ساعات?|ساعة|أيام|يوماً?|أسابيع|أسبوعاً?|أشهر|شهراً?|سنوات|سنة|عاماً?';
const NUM = new RegExp(`\\d+(?:[.,]\\d+)*(?:\\s*(?:${UNIT})(?![\\p{L}]))?`, 'gu');
const nums = (s) => (digits(s).replace(/\[[^\]]*\]/g, ' ').match(NUM) || []).map((x) => x.replace(/\s+/g, '').replace(/٪/, '%').toLowerCase().replace(/(hour|day|week|month|year|unit)s$/, '$1')).sort().join('|');
const marks = (s) => (String(s).match(/\[[^\]]+\]/g) || []).map((x) => x.replace(/\s+/g, '')).join('|');
const quotes = (s) => (String(s).match(/"[^"]{3,}"|“[^”]{3,}”|«[^»]{3,}»/g) || []).sort().join('|');
// a name: written with capitals or digits inside, or a capital in the middle of a sentence
const names = (s) => new Set(sentsOf(String(s).replace(/\[[^\]]*\]/g, ' ')).flatMap((x) => { const ws = x.match(/[A-Za-z][A-Za-z0-9-]*/g) || []; const first = /^[^A-Za-z\u0600-\u06FF]*[A-Za-z]/.test(x); return ws.filter((w, k) => /.[A-Z0-9]/.test(w) || (/^[A-Z]/.test(w) && (k || !first) && w.length > 2)); }).map((w) => w.toLowerCase()));
const SENSE = [
  /\b(?:may|might|could|suggest\w*|possibl\w+|likely|appear(?:s|ed)?|seem(?:s|ed)?|indicat\w+)\b|(?<![\p{L}])(?:قد|ربما|[يت]شير|أشارت?|[يت]حتمل|من المحتمل)(?![\p{L}])/iu,
  /\b(?:associat\w+|correlat\w+|link(?:s|ed)?)\b|ارتبط|[يت]رتبط|ارتباط/iu, /\b(?:caus(?:e|es|ed)|prov(?:e|es|ed|en)|led to|leads to|result(?:s|ed) in)\b|(?<![\p{L}])(?:سبّ?بت?|[يت]سبب|أثبتت?|أدّ?ت? إلى|[يت]ؤدي إلى)(?![\p{L}])/iu,
  /\bsignifican\w+|دال(?:ة)? إحصائي|دلالة إحصائية|ملحوظ|معنوي/iu, /\b(?:increas\w+|higher|rose|rise)\b|زاد|زيادة|ارتفع|ارتفاع|أعلى/iu, /\b(?:decreas\w+|reduc\w+|lower\w*|declin\w+|fell)\b|انخف|خفض|قلل|تقليل|أقل/iu, /\b(?:improv\w+|better)\b|تحسّ?ن|تحسين|أفضل/iu,
];
const NOT = /\b(?:not|no|never|neither|nor|without|cannot|lack(?:s|ed|ing)?|limited|insufficient)\b|(?<![\p{L}])(?:لم|لا|لن|ليست?|غير|دون|بدون|عدم|محدودة?)(?![\p{L}])/giu;
const cutStock = (l) => STOCK.reduce((s, re) => s.replace(re, (m, at) => (at === 0 || /[.!?؟]\s*$/.test(s.slice(0, at)) ? '\u0001' : '')), l).replace(/\u0001(\p{L})/gu, (_, c) => c.toUpperCase()).replace(/\u0001/g, '');
const bag = (s) => new Set((String(s).toLowerCase().replace(/\[[^\]]*\]/g, ' ').match(/[\p{L}]{4,}/gu) || []).map((w) => w.replace(/^(?:و|ف)?(?:ب|ل|ك)?ال/, '').slice(0, 5)));
export function sameFacts(a0, b) {
  const a = cutStock(a0), eq = (f) => f(a) === f(b);
  if (!b || !eq(nums) || !eq(marks) || !eq(quotes)) return false;
  // each reference keeps its own numbers
  const seg = (s) => String(s).split(/\[[^\]]+\]/).map(nums).join('#');
  if (seg(a) !== seg(b)) return false;
  const A = names(a), B = names(b), low = (s) => s.toLowerCase();
  if ([...A].some((w) => !low(b).includes(w)) || [...B].some((w) => !low(a).includes(w))) return false;
  const sa = subsOf(a), sb = subsOf(b);
  if (sa.size !== sb.size || [...sa].some((x) => !sb.has(x))) return false;
  if (SENSE.some((re) => re.test(a) !== re.test(b)) || (a.match(NOT) || []).length !== (b.match(NOT) || []).length) return false;
  if (b.length > a.length * 1.3 || b.length < a.length * 0.5) return false;
  const wa = bag(a), wb = [...bag(b)];
  return !wb.length || wb.filter((w) => !wa.has(w)).length / wb.length <= 0.4;
}

const FIX_SYS = (lang) => `You edit paragraphs of a student's academic text. Each comes with what is wrong in its style. Rewrite only the style, in the paragraph's own language.
Never change, add, drop or move: numbers, units, doses, names of drugs, studies, tools and places, quotations, anything in square brackets such as [S3] or [2] (each stays right after the same claim), the meaning of a finding or how certain it is. Add no fact, example or opinion. A sentence that says nothing may go.
${humanRules(lang)}
Reply with JSON only: {"p":[[paragraph number,"the whole paragraph rewritten"]]}`;
const MANY = 8;   // paragraphs in one request
// ask(sys, prompt) → text or null · → { t: texts, n: paragraphs flagged, ok: rewritten, back: refused by sameFacts }
export async function polish(texts, ask) {
  const flags = styleFlags(texts).slice(0, MANY * 3), rows = texts.map((t) => String(t || '').split('\n'));
  const r = { n: flags.length, ok: 0, back: 0 };
  const parts = [];
  for (let k = 0; k < flags.length; k += MANY) parts.push(flags.slice(k, k + MANY));
  await Promise.all(parts.map(async (p) => {
    let j = null;
    try { j = readJson(await ask(FIX_SYS(p.every((x) => isAr(x.l)) ? 'ar' : p.some((x) => isAr(x.l)) ? '' : 'en'), p.map((x, k) => `${k + 1}. (${x.why.join('; ')})\n${x.l}`).join('\n\n'))); } catch (e) { /* the first version */ }
    (j && Array.isArray(j.p) ? j.p : []).forEach((y) => {
      const x = Array.isArray(y) && p[Math.floor(+y[0]) - 1], b = x && String(y[1] || '').replace(/\s+/g, ' ').trim();
      if (!x || !b || b === x.l) return;
      if (sameFacts(x.l, b)) { rows[x.i][x.k] = b; r.ok++; } else r.back++;
    });
  }));
  // what is left that code can take out with no other change: an empty run-up, and an adding word that comes again
  const had = new Set();
  const t = rows.map((ls) => ls.map((l) => {
    if (!PROSE(l)) return l;
    let s = cutStock(l);
    sentsOf(s).forEach((x) => {
      const link = linkOf(x);
      if (!ADDS.has(link)) return;
      if (had.has(link)) { const y = x.replace(new RegExp(`^و?\\s*${link}\\s*[,،]?\\s*`, 'iu'), ''); if (y.length > 20) s = s.replace(x, y[0].toUpperCase() + y.slice(1)); }
      had.add(link);
    });
    return s;
  }).join('\n'));
  return { t, ...r };
}
