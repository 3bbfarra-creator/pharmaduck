// A question with two parts gets both (owner, 2026-12-23: «شو بصير وشو بعمل؟» was answered with what happens only). The router had read
// both, but what it sends (`find`) is words to search with, and the writer was given those as «the parts». So the parts are cut from the
// question itself, the writer sees them, and before the answer goes a small model says which one it leaves out: that one is written, or
// the student is told there is no source for it.
import { aiSmall, jsonIn } from './duckRoute.js';
import { fold, words } from './duckText.js';
import { meet, subsOf } from './duckNames.js';
import { ar, NO_FUS } from './duckFamily.js';
import { verdict } from './duckGroup.js';

const ASK = /(?<![\p{L}\p{N}])(?:و|ف)?(?:شو|ا?[إا]?يش|كيف|ليش|لماذا|قد[يّ]*ش|كم|متى|[إا]يمت[ىا]|وين|مين|هل|ما\s+(?:هو|هي|هم)|بأ?ي|[أا]ي|اشرح\p{L}*|[إا]?ذكر\p{L}*|عدّ?د\p{L}*|احكيل\p{L}*|what|why|how|when|which|where|who|should|explain|list|describe)(?![\p{L}])/giu;
const MCQ = /(?:^|\s)[a-dA-D][).]\s|\n\s*\d+\s*[).]/;
// «مريض على X وبلش Y، شو بصير وشو بعمل؟» → ['شو بصير', 'شو بعمل']; one question, an MCQ, or a page of questions → []
export function asksOf(q) {
  const s = String(q || '').replace(/\s+/g, ' ').trim();
  if (s.length > 500 || MCQ.test(q)) return [];
  const at = Array.from(s.matchAll(ASK)).map((m) => m.index);
  // «شو الفرق وكيف…» is two; «ليش وكيف بيشتغل» is one: a piece with nothing in it goes with the next
  const cut = at.filter((i, k) => k === at.length - 1 || s.slice(i, at[k + 1]).trim().split(/\s+/).length > 1);
  const l = cut.map((i, k) => s.slice(i, cut[k + 1]).replace(/^(?:و|ف)(?=\p{L}{2})/u, '').replace(/[\s،,؟?.؛;]+$/, '').replace(/\s(?:and|then|و)$/i, '').trim()).filter((x) => x.split(' ').length > 1);
  return l.length > 1 ? l.slice(0, 4) : [];
}
// worth looking whether something was left out: two asks, or one with things joined in it
export const joined = (q, parts) => asksOf(q).length > 1 || (parts.length > 1 && !MCQ.test(q) && q.length < 300 && /(?:^|\s)و\p{L}{3}|\band\b|[؟?].*[؟?]/iu.test(q));

// «ليش ما حدا بيعرف، شو بياخد؟», «they never said what happened. What drug…»: words of the patient's story, with the question after a pause
export const inStory = (q, x) => { const i = q.toLowerCase().indexOf(x.toLowerCase().replace(/[\s?؟.،,]+$/, '')), m = i < 0 ? [0, asksOf(q).length ? q : ''] : q.slice(i + x.length - 1).match(/^[^?؟]*?[،,.؛]\s*([^]+)$/); return !!m && m[1].search(ASK) >= 0; };

const LEFT_SYS = `You check whether an answer leaves out a part of a student's question. Read the question, find each separate thing it asks for, and look for each one in the answer. A part is covered when the answer says anything that answers it, in any words or language, or says plainly that there is no source for it. What a question tells about the patient is not a part. Reply with JSON only: {"left":["<the part that nothing in the answer covers, copied from the question>"]}, and {"left":[]} when every part is covered.`;
export async function leftOut(env, q, a) {
  const asks = asksOf(q), ws = new Set(q.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
  try {
    const { out } = await aiSmall(env, LEFT_SYS, `Question: ${q}${asks.length ? `\nIts parts:\n${asks.map((x) => '- ' + x).join('\n')}` : ''}\n\nAnswer:\n${a}`, { job: 'left', max: 160, ms: 4000, tries: 2, read: (t) => { const j = jsonIn(t); return j && Array.isArray(j.left) ? j.left : null; } });
    // only words of the question itself
    const l = out.map((x) => String(x || '').trim().slice(0, 160)).filter((x) => { const w = x.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; return w.length > 1 && w.filter((y) => ws.has(y)).length >= w.length * 0.6; });
    return l.length <= Math.max(1, asks.length - 1) ? l : [];
  } catch (e) { return []; }
}
// The small model called a part missing that the answer says in the part's own words, and writing it again took 2 to 5 s (owner, 2026-12-25):
// one sentence with a source holds every word of the part but the question's own, and says something besides
const ASKING = new Set(words('شو هو هي كيف ليش هل ما ماذا لماذا وشو وكيف وليش فيه فيها منه منها عنه عنها إله إلها له لها what is are the how why does do which'));
// «بنمنع» and «نمنع», «أعراضه الجانبية» and «الأعراض الجانبية»
const bare = (w) => (/^[\u0600-\u06FF]+$/.test(w) ? w.replace(/^(?:[وف]?(?:بال|ال|لل)|ب(?=[نيت]\p{L}{3}))/u, '').replace(/^[نيت](?=\p{L}{3})/u, '').replace(/(?:ها|هم|ه|ة)$/, '') : w);
// «what is asthma?» has its answer in the sourced line that starts «asthma is …», and «how does it differ from warfarin?» in the one that sets the
// two side by side: both were written twice under the answer (owner, 2026-12-26)
const DEFINE = /^\s*(?:و|and\s+)?(?:شو\s+(?:هو|هي|هم|يعني)|ما\s+(?:هو|هي|هم|معنى)|ما\s+المقصود|what\s+(?:is|are|does)|define|عرّ?ف)(?![\p{L}])/iu, IS = /(?<![\p{L}])(?:هو|هي|هم|يعني|عبارة|مرض|حالة|is|are|means|refers)(?![\p{L}])/iu;
const DIFFER = /(?<![\p{L}])(?:و?(?:ال)?(?:فرق|اختلاف)|ب?[يت]?ختلف\p{L}*|بي?فرق\p{L}*|differ\p{L}*|compar\p{L}*)(?![\p{L}])/giu, SIDE = /(?<![\p{L}])(?:بينما|أما|اما|بعكس|على عكس|whereas|while|unlike|than)(?![\p{L}])/iu;
const SMALL = new Set(words('عن من بين مع وبين it they from between and with the of').map(bare));
const setApart = (x, a) => {
  const def = DEFINE.test(x), dif = !def && x.search(DIFFER) >= 0;
  if (!def && !dif) return false;
  const w = words(x.replace(def ? DEFINE : DIFFER, ' ')).map(bare).filter((y) => !ASKING.has(y) && !SMALL.has(y));
  return w.length > 0 && w.length < 5 && String(a).split(/(?<=[.؛;!])\s+|\n/).some((l) => {
    if (!/\[\d+\]/.test(l) || /مش موجود|ما لقيت|not in the/i.test(l)) return false;
    const h = words(l).map(bare), at = def ? h.slice(0, w.length + 1) : h;
    return w.every((y) => at.includes(y)) && h.length >= w.length + 4 && (def ? IS.test(l.slice(0, 80)) : SIDE.test(l) || l.search(DIFFER) >= 0);
  });
};
// «what dose of metformin?», and the answer says with its source that he takes none (2026-12-27)
export const refused = (x, a) => /جرع|\bdos(?:e|es|age|ing)\b/i.test(x) && String(a).split('\n').some((l) => /\[\d+\]/.test(l) && l.split(/[،,.؛;]\s/).some((c) => {
  // «with co-trimoxazole it is forbidden» is a ban on the pair, not on methotrexate (2026-12-30)
  const mine = subsOf(x); return BAN.test(ar(c)) && [...mine].some((d) => subsOf(l).has(d)) && ![...subsOf(c)].some((d) => !mine.has(d));
}));
// «what do we do?», «what do we give him?» with nothing else in it: a sourced line that acts is its answer (exam, 2026-12-29)
const BARE_ACT = /^[^\p{L}]*(?:(?:طيب|و?شو|ايش|كيف|لازم|الحل|هلا|هلأ|ب?[نتي]?(?:عمل|سو[يى]|عط[يى]\S*|اخد|تصرف|عرف|نتبه)\S*|know|له|اله|لها|الها|هو|what|how|should|do|does|i|we|you|to|he|she|him|her|give|is|the|plan|next|now)[^\p{L}]*)+$/iu;
const DOES = /وق[ّ]?ف|[اأإ]يقاف|بنعط|نعط|ينعط|بياخد|ت[اأ]خد|بد[ّ]?ل|حو[ّ]?ل|ابدا|راقب|دواء مناسب|(?:is|are) (?:given|used|treated)|\b(?:give|stop|hold|start|switch|replace)/i;
export const covered = (x, a) => {
  if (BARE_ACT.test(ar(x)) && String(a).split('\n').some((l) => /\[\d+\]/.test(l) && DOES.test(ar(l)))) return true;
  if (setApart(x, a)) return true;
  if (refused(x, a) || verdict(x, a)) return true;
  // «how much» is answered by a line with a number, and is no word to look for in it
  const much = /^\s*(?:ب?كم|قديش|how (?:much|many))(?=\s)/i, w = words(String(x).replace(much, ' ')).filter((y) => !ASKING.has(y)).map(bare);
  return w.length > 1 && String(a).replace(/:\s*\n\s*[-•*]\s*/g, ': ').split(/(?<=[.؛;!])\s+|\n/).some((l) => { if (!/\[\d+\]/.test(l) || /مش موجود|ما لقيت|not in the/i.test(l) || much.test(x) && !/\d/.test(l.replace(/\[\d+\]/g, ''))) return false; const h = new Set(words(l).map(bare)); return w.every((y) => h.has(y)) && h.size >= w.length + (much.test(x) ? 2 : 4); });
};
/* One thing said once (owner, 2026-12-27: «شو نعمل» came three times in one answer, and «the notes give no steps» beside it). A line most of whose words
   are in one line before it goes; never one with a number or a ban that line does not have, nor a table's or a list's head */
const ACTS = /شو (?:نعمل|بنعمل|لازم)|what to do|بديل|بدائل|alternative|راقب|مراقبة|monitor/i, NOACT = /(?:الشرح|المصادر?|المقاطع|notes?|sources?)[^.\n]{0,30}(?:ما (?:ذكر|حكى|حكت|فيه)|do(?:es)? not (?:mention|give|say))[^.\n]{0,40}(?:إجراء|اجراء|خطوات|شو نعمل|steps|what to do|action)/i;
export function noTwice(a) {
  const seen = [], ls = String(a).split('\n'), acts = ls.some((l) => ACTS.test(l) && !NOACT.test(l));
  return ls.filter((l) => {
    if (acts && NOACT.test(l)) return false;
    const t = l.replace(/\[\d+\]/g, ''), w = Array.from(new Set(words(t).map(bare))), nums = t.match(/\d+(?:\.\d+)?/g) || [], ban = BAN.test(ar(t)), label = (t.match(/^[\s\-•*]*([^:\n]{3,30}?)\**\s*:/) || [])[1] || '';
    if (w.length < 4 || /\||×.*=/.test(l) || /:\s*\**\s*$/.test(t)) return true;
    const lat = t.toLowerCase().match(/[a-z]{4,}/g) || [];   // the same sentence about another drug is another thing
    const again = seen.some((x) => lat.every((n) => x.lat.has(n)) && nums.every((n) => x.nums.includes(n)) && (!ban || x.ban) && w.filter((y) => x.w.has(y)).length >= w.length * (label && label === x.label ? 0.55 : 0.8));
    if (!again) seen.push({ w: new Set(w), lat: new Set(lat), nums, ban, label });
    return !again;
  }).join('\n');
}
// «❌ غلط» alone over an answer to a question that had nothing to mark (the test site, 2026-12-27)
export const noMark = (q, a) => (TF.test(q) || /صح|غلط|خط[أا]|true|false|right|wrong|correct/i.test(q) ? a : String(a).replace(/^\s*\**[✅❌]?\s*(?:صح|غلط|خط[أا]|true|false|correct|wrong)\**\s*[.:،]?\s*(?:\n+|$)(?=\S)/i, ''));
export const noPart = (x, en) => (en ? `"${x}": I found no reliable source for this part, so ask your doctor or lecturer.` : `«${x}»: ما لقيت مصدر موثوق لهالجزء، فاسأل فيه الدكتور أو الصيدلي.`);

/* A page of questions (owner, 2026-12-24: five pasted from Moodle: searched as the first one only, one lost in the review, the rest numbered
   1 to 4 in place of their own numbers). Cut in code, so each is searched by itself, keeps its number, and none goes out unanswered.
   → { head: what is written before them, items: [{ n, t }] }; fewer than two questions → no items */
const START = /(?:^|\n)[ \t]*(?:(?:question|q|السؤال|سؤال|س)\s*)?(\d{1,3})\s*[.):\-][ \t]*(?=[^\s\d])/gi;
const START2 = /(?:^|\n)[ \t]*(?:question|السؤال|سؤال)\s*(\d{1,3})(?!\d)/gi;   // Moodle's own line, when the questions have no number
const TF = /true\s*(?:or|\/|and|&)?\s*false|صح\s*(?:و|أو|او|ولا|\/)?\s*(?:ال)?(?:غلط|خط)/i;
const ASKS = /(?:^|\n)\s*(?:[a-eA-E]|[أبجده])\s*[.)\-]|[?؟]|\btrue\b[\s\S]*\bfalse\b|\bfalse\b[\s\S]*\btrue\b|\s\(?[aA]\s*[.)]\s*\S[\s\S]*\s\(?[bB]\s*[.)]\s*\S/i;
// asked for without a question mark: «2) Suggest a monitoring plan»
const TASK = /^\s*(?:(?:and|و)\s*)?(?:what|why|how|which|when|who|list|name|identify|explain|describe|suggest|recommend|mention|state|define|compare|discuss|calculate|give|classify|interpret|شو|ليش|كيف|أي|اي|مين|وين|هل|قديش|كم|ما هو|ما هي|اذكر|اشرح|اقترح|حدد|حدّد|عدد|عدّد|احسب|قارن|علل|عرّف|عرف|فسر|فسّر)(?![\p{L}])/iu;
const OPT = /^\s*[-•*]?\s*(?:[a-fA-F]|[أابجده])\s*[.)\-](?=\s*\S)/;
// questions with no numbers, five or more (two in a long case, or with choices): each line, or each sentence with a question mark, with the choices under it
function loose(text) {
  const s = String(text || '').replace(MOODLE, '\n').trim(), items = [], ls = s.split('\n').flatMap((x) => (OPT.test(x) ? [x] : x.match(/[^?؟]+[?؟]+|[^?؟]+$/g) || [])).map((x) => x.trim()).filter(Boolean);
  // «The drug of choice is:» with its choices under it is a question too
  const first = (k) => !!ls[k + 1] && !OPT.test(ls[k]) && /^\W*[aAأا]\s*[.)\-]/.test(ls[k + 1]), min = s.length > 500 || ls.filter((_, k) => first(k)).length > 1 ? 2 : 5;
  let head = '';
  ls.forEach((t, k) => {
    const last = items[items.length - 1];
    // the story told before a question on the same line is the case's, not the question's
    const at = Math.max(...Array.from(t.matchAll(/[.؛!:]\s+(?=\S)/g), (m) => m.index + m[0].length), 0), tail = t.slice(at), ask = !OPT.test(t) && (/[?؟]$/.test(t) || TASK.test(t) || first(k));
    if (!ask) { if (last) last.t += `\n${t}`; else head += `${head ? '\n' : ''}${t}`; } else if (!items.length && tail.length > 7 && at > 60) { head += `${head ? '\n' : ''}${t.slice(0, at).trim()}`; items.push({ t: tail }); } else items.push({ t });
  });
  return items.length < min ? { head: '', items: [] } : { head, items: items.map((x, k) => ({ n: k + 1, t: x.t })) };
}
const MOODLE = /question\s*\d+\s*answer|not yet\s+answered|flag question|clear my choice|غير مجاب عليه بعد|علّ?م هذا السؤال|أخل اختياري/gi;
export function pageOf(text) {
  const s = String(text || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), none = { head: '', items: [] };
  const cut = (re) => {
    const at = Array.from(s.matchAll(re)), head = at.length ? s.slice(0, at[0].index) : '', all = TF.test(head), out = [];
    at.forEach((m, k) => {
      const t = s.slice(m.index + m[0].length, k + 1 < at.length ? at[k + 1].index : undefined).replace(MOODLE, '\n');
      // numbered options, or the numbered facts of a case, belong to the question before them
      if (all || ASKS.test(t) || TASK.test(t)) out.push({ n: +m[1], t }); else if (out.length) out[out.length - 1].t += `\n${m[1]}) ${t}`;
    });
    return { head: head.replace(MOODLE, ' ').trim(), items: out.map((x) => ({ n: x.n, t: x.t.trim() })) };
  };
  const p0 = [cut(START), cut(START2), loose(text)].find((x) => x.items.length > 1);
  if (!p0) return none;
  // raw: its choices still one a line, for a page cut into batches (batchOf)
  const p = { head: p0.head, items: p0.items.map((x) => ({ n: x.n, t: x.t.replace(/\s+/g, ' ').trim(), raw: x.t.trim() })).filter((x) => x.t.length > 7) };
  if (new Set(p.items.map((x) => x.n)).size < p.items.length) p.items.forEach((x, k) => { x.n = k + 1; });
  return p;
}
// more than ten: five or six at a time, each its own request (Cloudflare gives a request 50 calls out). → the k-th batch's text and how many there are
export function batchOf(text, k = 0) {
  const p = pageOf(text), N = p.items.length;
  if (N <= 10) return null;
  const of = Math.ceil(N / 6), size = Math.ceil(N / of), l = p.items.slice(k * size, (k + 1) * size);
  return l.length ? { of, items: l, q: [p.head, ...l.map((x) => `${x.n}. ${x.raw}`)].filter(Boolean).join('\n') } : null;
}
const LABEL = /^[\s\-•*#>]*(?:(?:question|q|السؤال|سؤال|س)\s*)?\**(\d{1,3})\**\s*[.):\-–](?!\d)/i, VERDICT = /^[\s\-•*]*(?:✅|❌|الجواب|answer\b|true\b|false\b|صح|غلط)/i;
const labelOf = (l) => +(l.match(LABEL) || [])[1];
export const unanswered = (items, a) => { const had = new Set(String(a).split('\n').map(labelOf)); return items.filter((x) => !had.has(x.n)); };
// the answers of a page one by one: [[its question or null, its lines]]
export function blocksOf(items, a) {
  const out = [];
  for (const l of String(a).split('\n')) { const x = items.find((y) => y.n === labelOf(l)); if (x || !out.length) out.push([x || null, l]); else out[out.length - 1][1] += `\n${l}`; }
  return out;
}
// is a question of the page answered by its lines? Not by its own words again, nor by a line that only says what was cut (`isNote`), nor by «not in the
// notes»: that one may be a miss of the writer's, so it is asked once more (2026-12-24); none: that one will do
const NOT_THERE = /مش (?:مذكور|موجود|وارد)|غير (?:مذكور|موجود)|not (?:mentioned|found|covered|stated|in the (?:site|notes|passages))/i;
export const blockOf = (items, a, x) => blocksOf(items, a).filter((b) => b[0] === x).map((b) => b[1].trim()).join('\n');
export function answered(x, t, isNote, none = false) {
  const key = (s) => fold(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), own = key(x.t), echo = (k) => k.split(' ').length > 3 && own.startsWith(k);
  const ls = t.split('\n').map((l) => l.replace(LABEL, '').trim()).filter((l) => l && !echo(key(l)) && !isNote(l));
  return ls.length > 0 && (none || !(NOT_THERE.test(t) && !/\[\d+\]/.test(t)));
}
// each answer under its question's own number, when the writer counted 1, 2, 3 or gave no number at all
export function numbered(items, a) {
  if (!unanswered(items, a).length) return a;
  const ls = String(a).split('\n'), ns = ls.map(labelOf), own = new Set(items.map((x) => x.n)), had = ns.filter(Boolean);
  if (had.length === items.length && had.every((n, k) => n === k + 1) && !had.every((n) => own.has(n))) return ls.map((l, i) => (ns[i] ? l.replace(/\d{1,3}/, items[ns[i] - 1].n) : l)).join('\n');
  if (!had.length && ls.filter((l) => VERDICT.test(l)).length === items.length) { let k = 0; return ls.map((l) => (VERDICT.test(l) ? `${items[k++].n}. ${l.replace(/^[\s\-•*]+(?=[^\s\-•*])/, '')}` : l)).join('\n'); }
  return a;
}
export const PAGE_ASK = (items) => `بالرسالة ${items.length} أسئلة، أرقامها بالترتيب: ${items.map((x) => x.n).join('، ')}. جاوبهم كلهم وما تترك ولا واحد. كل سؤال بسطر واحد بيبدأ برقمه هو زي ما هو مكتوب («${items[0].n}. »)، وبعده الجواب (صح/غلط أو True/False، ولسؤال الخيارات حرف الخيار مع نصه، وللسؤال المفتوح جملة لتلات جمل)، وبعده ليش بجملة قصيرة مع رقم مقطعها [n]. ما تشرح باقي الخيارات. سؤال مش بالمقاطع: جاوبه بمكانه وبرقمه بدون رقم مقطع، وما تكتب «مش موجود بشرح الموقع».`;
export const noItem = (x, en) => (en ? `${x.n}. I am not sure enough of this one to give you an answer: check it with your lecturer.` : `${x.n}. هاد السؤال مش متأكد من جوابه، فاسأل فيه الدكتور.`);

// the «yes» or the «no» an answer opens with: 'y', 'n' or ''
export const saysYN = (t) => { const m = String(t).match(/^[\s*✅❌]*(?:(?:answer|الجواب)[\s*]*[:：][\s*]*)?(?:(لأ|لا|كلا|no)|(اه|آه|أه|[اأإ]يوه|[اأ]يوا|نعم|yes))(?!\p{L})(?!\s+(?:بأس|باس|يوجد|توجد|شك|بد)(?!\p{L}))/iu); return m ? (m[1] ? 'n' : 'y') : ''; };
// the lines of `add` that `a` does not already say: most of their words are not in it. The question's own words (q) say nothing new: the ban on
// metformin came twice, the second time with its CrCl (owner, 2026-12-26). A number or a ban that `a` does not have always stays.
// plain: an ordinary question; a line from the same sources, with no English word of its own, is the answer again when half of it is there
const BAN = new RegExp(`${/ممنوع|ممنوعة|بنتجنب|تجنّ?ب|ما بن(?:فع|عطي)|\bavoid|contraindicat|should not|must not/.source}|${NO_FUS}`, 'i');
export function newIn(a, add, q = '', plain = false) {
  const drugs = subsOf(`${a} ${q}`);
  const latin = (t) => t.toLowerCase().match(/[a-z]{3,}/g) || [], refs = (t) => t.match(/\[\d+\]/g) || [], old = new Set([...latin(`${a} ${q}`), ...refs(a)]), has = new Set(words(a)), asked = new Set(words(q)), nums = new Set(`${a} ${q}`.match(/\d+(?:\.\d+)?/g)), HEAD = /^[\s*]*(?:answer|الجواب)[\s*]*[:：]/im, twice = HEAD.test(a);
  return String(add).split('\n').filter((l) => {
    // «grapefruit with amlodipine?», and a line on simvastatin alone under its answer (2026-12-28)
    if (subsOf(q).size && subsOf(l).size && !meet(subsOf(l), subsOf(q)) && !/بديل|بدال|alternative|instead|which|شو (?:ال)?(?:دوا|مناسب)|أنسب|انسب/i.test(q) && refs(l).every((x) => a.includes(x))) return false;
    if (twice && HEAD.test(l)) return false;   // the answer again, in other words
    const t = l.replace(/^\s*(?:answer|الجواب)\s*:/i, '').replace(/\[\d+\]/g, '');
    // «no, he cannot take it» a second time, from the same source, with no number of its own (owner, 2026-12-30)
    const yn = saysYN(l) || (BAN.test(ar(t)) ? 'n' : '');
    if (yn && yn === saysYN(a) && refs(l).length && [...subsOf(t)].every((x) => drugs.has(x)) && refs(l).every((x) => a.includes(x)) && !(t.match(/\d+(?:\.\d+)?/g) || []).some((x) => !nums.has(x))) return false;
    if (q && words(t).length && ((BAN.test(ar(t)) && !BAN.test(ar(a))) || (t.match(/\d+(?:\.\d+)?/g) || []).some((x) => !nums.has(x)))) return true;
    // for a dose or a patient too: the same drugs from the same source, and no new number or ban (2026-12-27)
    if (plain && refs(l).length && refs(l).every((x) => a.includes(x)) && [...subsOf(t)].every((x) => drugs.has(x)) && !(BAN.test(ar(t)) && !BAN.test(ar(a))) && words(t).filter((x) => has.has(x)).length >= Math.max(4, words(t).length * 0.4)) return false;   // the whole answer came twice (2026-12-28)
    if (!plain && subsOf(t).size && refs(l).length && [...subsOf(t)].every((x) => drugs.has(x)) && refs(l).some((x) => a.includes(x)) && !BAN.test(ar(t)) && words(t).filter((x) => has.has(x) || asked.has(x)).length >= words(t).length * 0.4) return false;
    const all = Array.from(new Set(words(t))), w0 = all.filter((x) => !asked.has(x) || has.has(x)), w = w0.length ? w0 : all; const same = plain && refs(l).length && [...latin(t), ...refs(l)].every((x) => old.has(x)); return w.length && w.filter((x) => has.has(x)).length < w.length * (same ? 0.5 : 0.7); }).join('\n');
}

/* The options of a question: [{ l: 'B', t }] ; fewer than three → []. «أ) ب) ج)» are A, B, C too (2026-12-24) */
const AR_L = { أ: 'A', ا: 'A', ب: 'B', ج: 'C', د: 'D', ه: 'E' }, letterOf = (x) => AR_L[x] || ('12345'.includes(x) ? 'ABCDE'['12345'.indexOf(x)] : x.toUpperCase());
export function optionsOf(q, re = /(?<=^|[\s(])([a-fA-F])\s*[).\-:]\s*(?=\S)/g) {
  const s = String(q || ''), at = Array.from(s.matchAll(re)), out = [];
  if (at.length < 3 && re.source.includes('a-f')) return optionsOf(q, /(?<=^|[\s(])([أابجده])ـ?\s*[).\-:]\s*(?=\S)/g);
  // «… is called a:» and «… regarding a-adrenergic blockers» are the question's own words: the A under them is the first option (2026-12-24)
  const top = (i) => /(?:^|\n)[ \t(]*$/.test(s.slice(0, i));
  at.forEach((m) => {
    const l = letterOf(m[1]), a = out[0], o = { l, from: m.index + m[0].length, at: Math.max(0, m.index - 1), i: m.index };
    if (out.length === 1 && l === 'A' && ((s[a.i + 1] === ':' && !s.slice(a.from, m.index).trim()) || (!top(a.i) && top(m.index)))) out[0] = o;
    else if (l === 'ABCDEF'[out.length]) out.push(o);
  });
  return out.length < 3 ? [] : out.map((o, k) => ({ l: o.l, at: o.at, t: s.slice(o.from, k + 1 < out.length ? out[k + 1].at : undefined).split('\n')[0].trim() })).filter((o) => o.t);
}
// the question without its options: «Kidney failure» among them is no patient with a kidney disease (2026-12-25)
export const stemOf = (q) => { const o = optionsOf(q); return o.length > 2 ? String(q).slice(0, o[0].at) : String(q || ''); };
// The answer chosen is none of them: «Montelukast» for a list that holds zafirlukast, since the notes name the first (owner, 2026-12-24)
export function offOptions(q, a) {
  const o = optionsOf(q), head = String(a || '').split('\n').find((l) => l.trim()) || '';
  if (o.length < 3 || !/^[\s*]*(?:answer|الجواب|الإجابة)/i.test(head)) return false;
  const has = new Set(words(head)), said = (x) => { const w = words(x.t); return !w.length || w.some((y) => has.has(y)); };
  const l = ((head.match(/[:：]\W*([A-Ea-e])(?![\p{L}\p{N}])/u) || [])[1] || '').toUpperCase(), mine = o.find((x) => x.l === l);
  // its letter, alone or with the words of that option
  if (l) return !mine || (words(head.replace(/^[^:：]*[:：]/, '')).filter((w) => w.length > 3).length > 0 && !said(mine));
  return !o.some(said);
}
// An answer that leaves the student with no right option (owner, 2026-12-24: a right choice was called wrong since the notes say it as one bare word,
// «repatenting», and «the right answer is not in the options»). `picked`: the mark of the student's choice; ❌ on it has to name another
const NONE_ABOVE = /none of (?:the )?(?:above|these|them)|neither|ولا واحد|ليس مما|لا شيء مما|ولا إشي مما|غير ذلك/i;
const NO_RIGHT = /(?:مش|غير|ليس|ليست|مو) (?:موجود|مذكور|وارد|من ضمن|من بين|ضمن|بين|من)\p{L}*\s*(?:(?:ب|في |من |بين |ضمن )\s*)?(?:هال|ال)?خيارات|(?:ولا|ما في(?:ه)?(?: ولا)?) (?:خيار|واحد)\p{L}*[^.\n]{0,25}(?:صح|صحيح)|(?:كل|جميع) (?:هال|ال)?خيارات[^.\n]{0,15}(?:غلط|خط[أا]|خاطئة)|\b(?:none|neither) of (?:the|these|your)[^.\n]{0,15}(?:options|choices)|\bnot (?:among|in|one of|listed (?:in|among)) (?:the|these|your)[^.\n]{0,10}(?:options|choices)|\bno (?:correct|right) (?:option|choice|answer)|\ball (?:the |of the |four )*(?:options|choices) are (?:wrong|incorrect)/iu;
const NAMED = /(?:جواب|إجابة|اجابة|(?<!\p{L})ال?صح|صحيح|أصح|أقرب|أنسب|خيار|answer|correct|right|best|closest|option)\p{L}*(?:(?!مش|غلط|not|wrong)[^\n.،,؛]){0,20}?(?<![\p{L}\p{N}])\(?([A-Ea-eأابجده1-5])ـ?(?=[).:\]\s،,*]|$)(?!\s*(?:و\s|,|،|and\b)\s*[A-Ea-eأابجده1-5](?![\p{L}\p{N}]))/giu;
// the options of one question, lettered or numbered (when the numbers are not a page's questions)
const choices = (q) => { const l = optionsOf(q); return l.length || pageOf(q).items.length > 1 ? l : optionsOf(q, /(?:^|\n)\s*\(?([1-5])\s*[).\-:]\s*(?=\S)/g); };
// one question with one choice marked → that option { l, t }
export function pickedOf(q, picked) {
  const at = String(q).split('\n').filter((l) => l.includes(picked));
  if (at.length !== 1 || pageOf(q).items.length > 1) return null;
  const bare = (x) => x.split(picked).join('').trim();
  return choices(q).find((x) => bare(x.t) && at[0].includes(bare(x.t))) || null;
}
// The verdict on his choice is code's: the model gives the right option, and this compares (2026-12-24: «❌ في غلط بـ c», then «الجواب: c»,
// since it wrote the verdict before it had solved). The model's own verdict goes, and so does a ❌ line on the option it calls right
const CHOSE = /^[\s*✅❌]*(?:الجواب|الإجابة|answer)(?:\s+(?:الصح\p{L}*|is))?\s*\**\s*[:：]?\s*\**\s*(?:الخيار\s+|option\s+)?\(?([A-Ea-eأابجده1-5])ـ?(?![\p{L}\p{N}])/iu;
const JUDGED = /^[\s*]*(?:✅|❌)\s*(?:حلّ?ك|في غلط|اختيارك|your (?:answer|choice))/i;
export function judge(a, his, en) {
  const ls = String(a).split('\n'), m = ls.map((l) => l.match(CHOSE)).find(Boolean);
  if (!m) return a;
  const right = letterOf(m[1].toLowerCase()), of = (l) => { const x = l.match(/^[\s\-•*✅❌]*(?:الخيار\s+|option\s+)?\(?([A-Ea-eأابجده1-5])ـ?\s*[).:\-]/iu); return x ? letterOf(x[1].toLowerCase()) : ''; };
  const rest = ls.filter((l) => !JUDGED.test(l) && !(of(l) === right && l.includes('❌'))).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return `${right === his.l ? (en ? '✅ Your answer is right' : '✅ حلّك صح') : en ? '❌ Your answer is wrong' : '❌ حلّك غلط'}\n${rest}`;
}
export function noRight(q, a, picked) {
  const o = choices(q), s = String(a || '').replace(/\[\d+\]/g, '');
  if (o.length < 3 || o.some((x) => NONE_ABOVE.test(x.t))) return false;
  const his = (pickedOf(q, picked) || {}).l;
  const wrong = !!his && /^\s*❌/.test(s);
  const named = Array.from(s.matchAll(NAMED), (m) => ({ l: letterOf(m[1]), bad: /^[^\p{L}\n]{0,4}(?:(?:هو|هي|اللي \p{L}+|برضو|كمان|is|you chose)\s+)*(?:غلط|خط[أا]|مش |wrong|incorrect|not\b)/iu.test(s.slice(m.index + m[0].length)) })).filter((x) => !x.bad && !(wrong && x.l === his));
  if (named.length) return false;
  if (NO_RIGHT.test(s)) return true;
  // the right one may be there by its words
  const has = new Set(words(s.split('\n').filter((l, k) => !k || !l.includes('❌')).join('\n')));
  return wrong && !o.some((x) => { const w = Array.from(new Set(words(x.t))); return x.l !== his && w.length > 0 && w.filter((y) => has.has(y)).length >= w.length * 0.6; });
}
// The answer the file gives beside the question («جوابه C», «Answer: B»): [its letter, its option]. When ours is another, both are shown (owner, 2026-12-24)
const MARKED = /(?:(?<!\p{L})(?:[Aa]nswer|ANSWER)(?:\s+(?:key|is|was|marked|written|given|in the file))*|(?<!\p{L})(?:و?ال)?(?:جواب|إجابة|اجابة|حل)(?:ه|ها|و)?(?:\s+(?:المكتوبة?|المعلّ?مة?|هو|هي|بالملف|جنبه|جنبها|عليه|عليها|عندهم|كان))*)\s*[:：=]?\s*\(?([A-E]|[a-e](?=\s*(?:[).:\n]|$)))(?![\p{L}\p{N}'’])/gu;
export function markedOf(q) {
  const s = String(q || ''), o = optionsOf(s);
  for (const m of o.length ? s.matchAll(MARKED) : []) {
    const l = m[1], at = m.index + m[0].length - 1, rest = s.slice(0, at) + '\n' + s.slice(at + 1), x = optionsOf(rest).find((y) => y.l === l.toUpperCase());
    if (/[A-Ea-e]/.test(l) && x && optionsOf(rest).length >= o.length) return [x.l, x.t];   // the options are whole without it: it is not one of them
  }
  return null;
}
const WROTE = /^[\s*•-]*(?:الجواب المكتوب|(?:the )?(?:written|given|marked) answer|answer (?:given|written|marked))/i;
// the answer with that line in it, written here and not by the model: one wrote «الجواب المكتوب: B» of a C. `lines`: the check of each line, kept in step
export function markedLine(q, a, lines, mine, en) {
  const m = markedOf(q), o = optionsOf(q).find((x) => x.l === mine);
  if (!m || !o || m[0] === mine) return null;
  const w = m[1].replace(/\s*(?:answer|الجواب).*$/i, '').replace(/[.\s]+$/, ''), ls = String(a).trimEnd().split('\n'), on = ls.map((l) => !WROTE.test(l));
  const say = en ? `The answer written with the question is ${m[0]}) ${w}; by the notes it is ${mine}.` : `الجواب المكتوب مع السؤال: ${m[0]}) ${w}، بس حسب الشرح هو ${mine}.`;
  return { a: [...ls.filter((_, k) => on[k]), say].join('\n'), lines: lines && [...lines.filter((_, k) => on[k] !== false), ''] };
}

// «A or B?» asks which one, unless the words say together
export const eitherOf = (q) => /[a-z]{5,}\)?\s+(?:or|ولا|أو|او)\s+(?:الـ?\s*)?[a-z]{5,}/i.test(String(q)) && !/(?:^|\s)(?:(?<!\b(?:patients?|man|woman|child|boy|girl|adult|infant|people|someone|old|female|male)\s)with|together|interact\S*|و?مع(?:ه|ها)?|سوا|تداخل\S*|\+)(?=[\s?؟,،.]|$)/i.test(String(q));
