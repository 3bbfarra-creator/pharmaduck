// Quack's trust checks (owner, 2026-12-21: «كيف ممكن نخليه مضمون لحد عالي» → «سوي الخطوات ال8»). Everything here is code,
// not AI, except verify(), which asks a second model. Used by src/duck.js:
//   lineCheck()  1. every line of an answer by what backs it: a cited section that says it (ok), a cited one that doesn't
//                   share its words (weak), the «من برّا شرح الموقع:» part (out), or nothing (none); citations to sections
//                   that were never sent are dropped
//   numCheck()   2. every number (a dose, a value, a time) that is not in the sources the AI was given
//   riskyOf()    5. a dose, a calculation, an interaction, a patient: these go to the stronger model first and are verified
//   VERIFY_*     8. a second model, from another provider, reads the sources and the answer and names the wrong lines
//   semantic()   4. search by meaning (Workers AI bge-m3, Arabic and English), merged with the browser's word search
//   reports      7. «بلّغ عن غلط»: duck_report; a developer's correction goes in duck_fix and is answered before the cache
import { counted } from './duckNeurons.js';
import { subsOf, drugsOf, meet } from './duckNames.js';
import { words } from './duckText.js';
import { NO_FUS, folkOf } from './duckFamily.js';
import { noMol } from './duckMol.js';

export async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 40);
}
export const digits = (s) => String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g, '.');

/* ---------- 1. what backs each line ---------- */
export const OUT_RE = /^\s*[-•*]?\s*\**\s*(من برّ?ا شرح الموقع|من برا الشرح|outside (the )?site'?s? notes)/i;
export const NONE_RE = /^\s*\**\s*(⚠️?\s*)?(مش موجود بشرح الموقع|not in the site'?s? notes)/i;
// lines that only frame the answer: «الجواب: b», «✅ صح», «الخلاصة:», a heading, the sources line
const FRAME_RE = /^\s*(\**\s*)?(الجواب\s*[:：]|✅|❌|الخلاصة\s*[:：]?\s*$|يعني بالمختصر|من الشرح\s*[:：]|answer\s*:|المصادر)/i;
// «[1, 3]» and «[1،3]» → «[1][3]»
// the source numbers taken off a text, with the space before them («بتكفي [1].» → «بتكفي.»)
export const noRefs = (a) => tidyRefs(a).replace(/[ \t]*\[\d{1,2}\]/g, '');
export const hasRefs = (a) => /\[\d{1,2}\]/.test(tidyRefs(a));
export const tidyRefs = (a) => String(a).replace(/\[(\d{1,2}(?:\s*[,،]\s*\d{1,2})+)\]/g, (_, x) => x.split(/\s*[,،]\s*/).map((n) => `[${n}]`).join(''));

/* ---------- 0. an answer as plain text ---------- */
// what a model leaves in an answer that the chat can't draw: LaTeX («$C_{max}$» → «Cmax»), one star around a phrase
const TEX = { times: '×', cdot: '·', div: '÷', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', approx: '≈', sim: '~', to: '→', rightarrow: '→', longrightarrow: '→', Rightarrow: '⇒', leftarrow: '←', leftrightarrow: '↔', rightleftharpoons: '⇌', uparrow: '↑', downarrow: '↓', infty: '∞', circ: '°', degree: '°', propto: '∝', sqrt: '√', sum: 'Σ', int: '∫', partial: '∂',
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', kappa: 'κ', lambda: 'λ', mu: 'µ', nu: 'ν', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Omega: 'Ω', ln: 'ln', log: 'log', exp: 'exp', min: 'min', max: 'max', quad: ' ', qquad: ' ', left: '', right: '', displaystyle: '' };
const DIG = '0123456789+-', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', SUB = '₀₁₂₃₄₅₆₇₈₉₊₋';
const small = (x, to) => (/^[0-9+-]+$/.test(x) ? Array.from(x).map((c) => to[DIG.indexOf(c)]).join('') : null);
function untex(x) {
  let s = x;
  for (let k = 0; k < 4; k++) {
    s = s.replace(/\\(?:text|mathrm|mathbf|textbf|textit|mathit|mathsf|operatorname|ce|boxed|bar|hat|overline|vec)\s*\{([^{}]*)\}/g, '$1')
      .replace(/([_^])\{([^{}]*)\}/g, (_, c, v) => (v = v.trim(), small(v, c === '^' ? SUP : SUB) || (c === '_' ? v : /^\\circ$/.test(v) ? '°' : `^(${v})`)))
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_, n, d) => `${/[\s+−-]/.test(n.trim()) ? `(${n.trim()})` : n.trim()} / ${/[\s+−×-]/.test(d.trim()) ? `(${d.trim()})` : d.trim()}`);
  }
  return s.replace(/\^\s*\\circ/g, '°').replace(/([_^])([0-9A-Za-z])/g, (_, c, v) => small(v, c === '^' ? SUP : SUB) || (c === '_' ? v : `^${v}`))
    .replace(/\\([A-Za-z]+)/g, (m, w) => (w in TEX ? TEX[w] : w)).replace(/\\[,;:! ]/g, ' ').replace(/\\([%$&#_{}])/g, '$1').replace(/[{}]/g, '').replace(/ {2,}/g, ' ').trim();
}
export function tidyText(a) {
  return noMol(String(a == null ? '' : a).replace(/(?:\\n){2}|\\n(?=[\s*•\u0600-\u06FF-])/g, '\n'))   // a line break written as two signs (2027-01-01)
    // GPT-OSS's own hyphens: «non‑β‑lactam» was not seen as one word (2026-12-26)
    .replace(/[\u2010\u2011]/g, '-')
    .replace(/【(\d{1,2})[^】\n]*】/g, '[$1]')   // GPT-OSS's own marks
    // «بالشهر التالت (third trimester)»: a trimester is three months (2026-12-27)
    .replace(/شهر(?=\s+(?:ال)?\p{L}+\s*\((?:the )?(?:first|second|third) trimester)/giu, 'ثلث')
    // the model talking to itself: «Wait, let's check the exact options…»
    .replace(/(^|\n|[.!?:)]\s+)(?:wait|hold on|hmm+)\b[,.…][^\n]*/gi, '$1')
    .replace(/\$\$([^$]+)\$\$/g, (_, x) => untex(x)).replace(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g, (_, x, y) => untex(x || y))
    // «$5 to $10» is money: a formula has a letter command, a sub/superscript, or stands tight between its signs
    .replace(/\$([^$\n]{1,200}?)\$/g, (m, x) => (/[\\_^{}=]/.test(x) || /^[A-Za-z][A-Za-z0-9+\-]*$/.test(x) || /^\d(?:[\d.,\s]*\d)?$/.test(x) ? untex(x) : m))
    .replace(/\\(?:text|mathrm|frac)\s*\{[^\n]*?\}(?:\s*\{[^\n]*?\})?/g, (m) => untex(m))
    .split('\n').map((l) => l.replace(/(^|[\s(«:،.])\*(?![\s*])([^*\n]+?)\*(?=$|[\s).،:»!?؟])/g, '$1$2').replace(/^\s*#{1,6}\s+(.+)$/, '**$1**').replace(/\*{4}/g, '**')).join('\n');
}
// «Answer:» once: an English question in two parts had it on each (owner, 2026-12-26). The lines keep their count
// «نعم، ممنوع» on «is propranolol suitable?» (2026-12-27): the word goes with what is said after it
export const noYes = (a) => String(a).replace(/^(\s*\**)(?:نعم|[أا]ه|[أا]يوا?|yes)(\**\s*[،,.:]\s*\**)(?=(?:هو |it is |it's )?(?:ممنوع|ما بي?نفع|غير (?:مناسب|آمن)|مش (?:مناسب|آمن)|لا ي|contraindicated|not |avoid))/i, (m, s, e) => s + (/yes/i.test(m) ? 'No' : 'لأ') + e);
// a writer that stopped in the middle of a word and began its lines again, in one reply: the first of the two goes
export function restarted(a) {
  let t = String(a);
  for (const l of t.split('\n')) { const k = l.trim().slice(0, 50), i = k.length < 50 ? -1 : t.indexOf(k), j = i < 0 ? -1 : t.indexOf(k, i + 50); if (j > 0) t = t.slice(0, i) + t.slice(j); }
  return t;
}
export function onceSaid(a) {
  let n = 0;
  return String(a).split('\n').map((l) => l.replace(/^(\s*(?:[-•]\s+)?)\**(?:answer|الجواب)\**\s*[:：]\**\s*/i, (m, s) => (n++ ? s : m))).join('\n');
}
// «heparin works directly on thrombin [1]», where [1] has it through antithrombin III (owner, 2026-12-26): how a drug acts is «directly» only when
// a source of that line says so of the same drug and of what it acts on; else the word goes and the rest stays
const DIRECT = /(?<!غير\s)(?<!مش\s)(?<!ليس\s)(?<!not\s)(?<![\p{L}])(?:بشكل\s+مباشر|مباشرةً?|مباشره|directly)(?![\p{L}])(?!\s+(?:بعد|قبل|after|before)(?![\p{L}]))/giu, SAYS = /مباشر|(?<!in)direct/i;
const ACTS = /يشتغل|يعمل على|ي?ثب[يّ]?ط|ي?عط[يّ]?ل|يمنع|ي?سك[يّ]?ر|ي?وق[يّ]?ف|يأثر|يؤثر|يرتبط|يحفز|ينشط|\b(?:acts?|works?|inhibits?|blocks?|binds?|activates?|stimulates?|affects?)\b/i;
export function notDirect(a, secs) {
  return String(a).split('\n').map((l) => {
    const cited = (l.match(/\[(\d{1,2})\]/g) || []).map((x) => secs[+x.slice(1, -1) - 1]).filter(Boolean);
    if (!cited.length || l.search(DIRECT) < 0) return l;
    const said = cited.flatMap((d) => String(d.t).split(/\n|(?<=[.؛;])\s+/)).filter((x) => SAYS.test(x));
    return l.split(/((?<=[.؛;،])\s+|\s+(?=بينما|أما|while\b|whereas\b))/).map((p) => {
      const of = subsOf(p), w = words(p.replace(DIRECT, ' '));
      if (p.search(DIRECT) < 0 || !of.size || !ACTS.test(p)) return p;
      return said.some((x) => { const h = new Set(words(x)); return meet(of, subsOf(x)) && w.some((y) => h.has(y) && !subsOf(y).size); }) ? p : p.replace(DIRECT, '').replace(/ {2,}/g, ' ').replace(/ +(?=[،,.؛;]|$)/g, '');
    }).join('');
  }).join('\n');
}
// how an answer speaks to the student (owner, 2026-12-22). The rules are in SYSTEM; a model that forgets them is put right here:
//   no greeting or praise before the answer; no «المقطع», which is only the prompt's word for a section («مقطع عرضي» stays, and
//   so does the word when the student or the notes use it); and no «2: …» line numbers when one thing was asked (`many`)
const HELLO = /^\s*\**\s*(?:(?:يا\s+)?(?:أهلا|اهلا|أهلين|اهلين|هلا|مرحبا|مرحبتين|hi|hello|hey|welcome)ً?(?![\p{L}])(?:\s+(?:بك[مي]?|فيك[يم]?|وسهلا|وسهلاً|يا|والله|دكتور(?:ة|ه|\/ة)?|صيدلان(?:ي|ية)(?:\/ة)?|صديق(?:ي|تي)|بطل[ةه]?|زميل(?:ي|تي)|there|doctor|doc))*\s*(?:[،,.!:؛]+\s*|\n+))/iu;
const PRAISE = /^\s*\**\s*(?:(?:هاد|هذا)\s+)?(?:(?:سؤالك|سؤال)(?:\s+(?:هاد|كتير|جداً|جدا|فعلاً|سريري|و?(?:مهم|ممتاز|رائع|حلو|جميل|ذكي|منيح|قوي|حساس|مفيد|بمحله)))+|(?:that'?s a )?(?:great|good|excellent|important) question)\s*(?:[،,.!:؛]+\s*|\n+)(?:\**\s*)/iu;
const OTHER = '(?!\\s+(?:ال)?(?:عرضي|طولي|نسيجي|فيديو|صوتي|شعري))';
const SAID = new RegExp(`(حسب|وفق|بحسب)\\s+(?:ال)?(?:مقاطع|مقطع)(?![\\p{L}])${OTHER}(?:\\s+(?:رقم\\s*)?\\d{1,2}(?![\\d\\]]))?`, 'gu');
const PASSAGE = new RegExp(`(?<![\\p{L}])([وف]?)([بلكه])?(ال|ل)?(?:مقاطع|مقطع)(?![\\p{L}])${OTHER}(\\s+(?:رقم\\s*)?(?:\\d{1,2}(?![\\d\\]])|الأول|التاني|الثاني|التالت|الثالث|المرفقة?|المعطاة|المعطى|اللي تحت)(?![\\p{L}]))?(\\s+(?:ما\\s+)?بت(?=\\p{L}))?`, 'gu');
export function plainSay(a, { given = '', many = false } = {}) {
  let s = String(a);
  for (let k = 0; k < 3; k++) { const x = s.replace(HELLO, '').replace(PRAISE, ''); if (x === s || x.trim().length < 12) break; s = x; }
  s = s.replace(/مقاطع الشرح|مقطع الشرح/g, 'الشرح').replace(SAID, '$1 الشرح');
  if (!/مقطع|مقاطع/.test(given)) {
    s = s.replace(PASSAGE, (m, w, pre = '', art = '', num = '', verb = '') => (!art && !num ? m : `${w}${pre === 'ل' || art === 'ل' ? 'للشرح' : pre + 'الشرح'}${verb.replace(/بت$/, 'بي')}`));
  }
  // the instructions said back («جاوبني باللهجة الفلسطينية…»، «الموقع بيحسب الجرعة لحاله»), and a writer that got stuck («ل ل ل ل ل»; exam, 2026-12-31)
  s = s.split('\n').filter((l) => !/^\s*(?:جاوبني|جاوب|احكي) باللهجة|الموقع بيحسب(?:ها| الجرعة| الناتج)?[^\n]*(?:تحت الجواب|تحت جوابك)|^\s*لـ [a-z]{2,5}\s*$/iu.test(l)).join('\n').replace(/[^.\n؛]*(?<!\S)(\S{1,12})(?:\s+\1){3,}(?!\S)[^\n]*/gu, '').replace(/\n{3,}/g, '\n\n');
  if (!many) s = s.split('\n').map((l) => l.replace(/^(\s*\**)\d{1,2}\s*:\s+(?=[\p{L}*«])/u, '$1')).join('\n');
  return s;
}
// more than one question in the message: two question marks, or its own numbers (a flattened message, or a picture's text)
export const manyAsked = (q, parts = []) => parts.length > 1 || (String(q).match(/[؟?]/g) || []).length > 1 || (String(q).match(/(?:^|\s)\d{1,2}\s*[.):\-]\s*\p{L}/gu) || []).length > 1;
// the [دردشة] mark, wherever a model left it (owner, 2026-12-22: it showed at the end of an MCQ's answer), with the chatty
// sentence after it. At the start it is only the mark: what follows is the reply
const TAG = /\**\s*\[\s*دردش[ةه]\s*\]\s*\**\s*[:：]?[ \t]*/gu;
const TAG0 = /^\s*\**\[?\s*دردش[ةه](?![\p{L}])\s*\]?\**[ \t]*[:：]?\s*/u;
const CHATTY = /أهل|اهلا|مرحب|هلا|بساعد|أساعد|اساعد|نساعد|ابعت|إبعت|جاهز|تحت أمر|أي سؤال|اي سؤال|بالتوفيق|احكيلي|تفضل/;
export const tagged = (a) => TAG0.test(String(a));
export function noTag(a) {
  let s = String(a);
  const first = tagged(s);
  s = s.replace(TAG0, '');
  if (first) {
    // «[دردشة] أهلاً، بساعدك.» on a line of its own, and then the answer
    const i = s.indexOf('\n'), l = i < 0 ? '' : s.slice(0, i);
    if (l && l.length < 160 && CHATTY.test(l) && !/\[\d/.test(l) && s.slice(i).trim().length > 12) s = s.slice(i);
  }
  for (let m = s.match(TAG); m; m = s.match(TAG)) {
    const i = s.search(TAG), after = s.slice(i + m[0].length), end = after.search(/\n/), line = end < 0 ? after : after.slice(0, end);
    // what follows on its line goes with it, unless it is part of the answer
    const keep = /\[\d/.test(line) || (line.length > 160 && !CHATTY.test(line)) ? line : '';
    s = `${s.slice(0, i).replace(/[ \t]+$/, '')}${keep ? ' ' + keep : ''}${end < 0 ? '' : after.slice(end)}`;
  }
  return s.replace(/\n{3,}/g, '\n\n').trim();
}
// a word in a script nobody used here («عمر ნახევری»): a slip of the model's. Not when the student asked for a translation, wrote in
// that script himself, or there are too many for a slip. → the words
const ODD = /(?![\p{Script=Latin}\p{Script=Arabic}\p{Script=Greek}\p{Script=Common}\p{Script=Inherited}])\p{L}/u;
export function strayWords(a, given = '') {
  if (ODD.test(given) || /ترجم|translat/i.test(given)) return [];
  const ws = String(a).split(/\s+/), odd = ws.filter((w) => ODD.test(w));
  return odd.length && odd.length <= Math.max(3, ws.length * 0.05) ? odd : [];
}
export const dropWords = (a, odd) => odd.reduce((s, w) => s.replace(w, ''), String(a)).replace(/[ \t]{2,}/g, ' ').replace(/ +([.،,:؛])/g, '$1');

// what a line takes from the student's own picture or file ends with this mark (duck.js promptOf); it is never shown
export const MINE = '[مرفق]';
const MINE_RE = /\s*\[\s*(?:من\s+)?(?:ال)?(?:مرفق|صورة|صورتك|ملف|ملفك)\s*\]/g;
// the outside label written on a line itself, instead of one heading above them all
const OUT_TAG = /\s*[[(]\s*من برّ?ا (?:شرح الموقع|الشرح)\s*:?\s*[\])]\s*:?/g;

// own: the text of the student's picture or file. Lines from it are `mine`: neither the notes nor unsourced
// isNote: a line the site wrote itself (duckDose.js)
// an Arabic line taken from an English source (or the other way) shares no words with it: the substances and the numbers are compared instead
const latin = (s) => (s.match(/[a-z]/gi) || []).length > (s.match(/[\u0600-\u06FF]/g) || []).length;
function sameThing(l, ds) {
  const t = ds.map((d) => `${d.h} ${d.en || ''} ${d.t}`).join('\n'), s = noRefs(l);
  if (latin(s) === latin(t)) return false;
  const nums = digits(s).match(/\d+(?:\.\d+)?/g) || [], have = new Set(digits(t).match(/\d+(?:\.\d+)?/g) || []);
  // no substance named in it («مريض الكبد: 3 g/day»): its numbers have to be there
  const subs = subsOf(s), ens = Array.from(new Set((s.match(/[A-Za-z]{5,}/g) || []).map((w) => w.toLowerCase())));
  return (subs.size ? meet(subs, subsOf(t)) : nums.length > 0 || (ens.length > 0 && ens.every((w) => t.toLowerCase().includes(w)))) && nums.every((n) => have.has(n));
}
export function lineCheck(a0, secs, own = '', isNote = () => false) {
  let cut = 0;
  const n = secs.length;
  const ownBag = new Set(words(own));
  const tag = [];
  const a = tidyRefs(a0).replace(/[ \t]*\[(\d{1,2})\]/g, (m, k) => (+k >= 1 && +k <= n ? m : (cut++, ''))).split('\n').map((l, i) => {
    const mine = l.replace(MINE_RE, ''), x = mine.replace(OUT_TAG, ' ');
    // a mark on a line that shares nothing with the picture is not believed
    tag[i] = x !== mine ? 'out' : mine !== l && words(mine).some((w) => ownBag.has(w)) ? 'mine' : '';
    return x === l ? l : x.replace(/ {2,}/g, ' ').replace(/ +([.،,:])/g, '$1').replace(/^ (?=[^\s-])/, '').trimEnd();
  }).join('\n');
  const bag = secs.map((d) => new Set(words(`${d.h} ${d.en || ''} ${d.t}`)));
  // said by the student's picture or file, though the writer left the mark out (owner, 2026-12-23): its numbers are all there, and its
  // English words too. An Arabic line about an English file shares only those with it
  const ownText = digits(own).toLowerCase(), ownNums = new Set(ownText.match(/\d+(?:\.\d+)?/g) || []);
  const fromOwn = (l) => {
    if (!own) return false;
    const s = noRefs(l), ns = digits(s).match(/\d+(?:\.\d+)?/g) || [], en = Array.from(new Set((s.match(/[A-Za-z][A-Za-z0-9-]{2,}/g) || []).map((w) => w.toLowerCase())));
    const ws = Array.from(new Set(words(s))), hit = en.filter((w) => ownText.includes(w)).length;
    return ns.every((n) => ownNums.has(n)) && (ns.length ? hit >= Math.max(1, en.length * 0.6) || ws.filter((w) => ownBag.has(w)).length >= 2 : (hit >= 2 && hit >= en.length * 0.6) || ws.filter((w) => ownBag.has(w)).length >= Math.max(3, ws.length * 0.5));
  };
  let out = false, any = 0, ok = 0, bad = 0, mine = 0, none = false, all = null, odd = 0;
  // «tetracycline» of «Tetracyclines», «ACE» of a class: the root of the word is enough
  const low = secs.map((d) => `${d.h} ${d.en || ''} ${d.t}`).join('\n').toLowerCase(), roots = (l) => drugsOf(noRefs(l)).map((d) => d.w.toLowerCase().slice(0, 7));
  const there = () => (all = all || subsOf(secs.map((d) => `${d.h} ${d.en || ''} ${d.t}`).join('\n')));
  const lines = a.split('\n').map((l, i) => {
    if (i < 3 && NONE_RE.test(l)) { none = true; return 'out'; }
    if (isNote(l)) return '';
    if (OUT_RE.test(l)) { out = true; return 'out'; }
    const refs = Array.from(l.matchAll(/\[(\d{1,2})\]/g)).map((m) => +m[1] - 1);
    const ws = Array.from(new Set(words(l.replace(/\[\d{1,2}\]/g, ''))));
    if (!refs.length && tag[i]) { any++; if (tag[i] === 'mine') mine++; return tag[i]; }
    if (!refs.length && (ws.length < 4 || FRAME_RE.test(l))) return '';
    any++;
    if (refs.length) {
      const have = new Set(); refs.forEach((k) => bag[k] && bag[k].forEach((w) => have.add(w)));
      const share = ws.filter((w) => have.has(w)).length / Math.max(1, ws.length);
      // a cited line that hardly shares a word with what it cites: the citation does not back it
      if (ws.length >= 6 && share < 0.2 && !sameThing(l, refs.map((k) => secs[k]).filter(Boolean))) { if (fromOwn(l)) { mine++; return 'mine'; } bad++; return 'weak'; }
      // a substance none of the passages names is not said by them, however many other words they share: an example of the writer's own
      // stood with a source's number (owner, 2026-12-27)
      const named = subsOf(noRefs(l));
      if (named.size && !meet(named, there()) && !roots(l).some((w) => low.includes(w)) && !fromOwn(l)) { bad++; odd++; return 'weak'; }
      ok++; return 'ok';
    }
    if (out) return 'out';
    if (fromOwn(l)) { mine++; return 'mine'; }
    bad++; return 'none';
  });
  const outs = lines.filter((x) => x === 'out').length;
  // from the picture or file: alone, or with what is outside the notes
  // an answer with nothing in it has no source (owner, 2026-12-22: a blank answer said «من شرح الموقع»); a word or two with no
  // citation says nothing of where it is from
  const v = blank(a, isNote) ? 'none' : mine && !ok ? (!outs && bad / any <= 0.2 ? 'mine' : 'mineOut') : none || !n ? 'none' : !any ? '' : ok && !outs && bad / any <= 0.2 ? 'site' : ok ? 'mixed' : 'out';
  return { a, lines, v, cut, odd };
}

// a risky answer keeps no line its source does not say (owner, 2026-12-22): cited to the section that does say it, or left out. Every line
// goes back through lineCheck after
// a list that lost an item is counted again, and the heading of a list that lost them all goes (before: the answer as it was written)
const ITEM = /^\s*(?:[-•*]|\d{1,2}[.)])\s/, HEAD = /[:：]\**\s*$/;
export function recount(a, before = a) {
  let no = 0;
  const was = before.split('\n').filter((l) => l.trim()), next = (ls, i) => ls.slice(i + 1).find((x) => x.trim()) || '';
  return a.split('\n').filter((l, i, ls) => { const k = HEAD.test(l) ? was.findIndex((x) => x.trim() === l.trim()) : -1; return k < 0 || !ITEM.test(next(was, k)) || ITEM.test(next(ls, i)); }).map((l) => {
    const m = l.match(/^\s*(\d{1,2})[.)]\s/);
    if (!m) { if (/[:：]\**\s*$/.test(l)) no = 0; return l; }
    no = +m[1] === 1 ? 1 : no + 1;
    return l.replace(/\d{1,2}/, no);
  }).join('\n');
}
// …but the verdict on an option («الخيار c صح: …») speaks the question's words, not the source's: with no drug and no number in it, it stays (2026-12-24)
const OF_OPTION = /^[\s\-*•✅❌]*(?:(?:(?:ال)?(?:خيار|جواب)|option|answer)[\s:*]*\(?[a-e](?![\p{L}\p{N}])|\(?[a-e][).:])/iu;
// «no, diclofenac is forbidden for you at week 32 [1]»: short, in Arabic over an English source, it shares too few words with it and was cut, and the answer had
// no verdict left (live, 2026-12-29). It stays when the source it cites forbids the same drug, and it holds no amount
const FORBIDS = new RegExp(`${/ممنوع|تجنب|ما بي?نفع|مضاد استطباب|\bavoid|contraindicat|should not|must not|not (?:be )?(?:recommended|used|given)|do not/.source}|${NO_FUS}`, 'i'), AMOUNT = /\d\s*(?:mg|mcg|g\b|ml|ملغ|مجم|غرام|units?)/i;
const sameBan = (l, secs) => { const d = subsOf(noRefs(l)); return d.size > 0 && FORBIDS.test(ar(l)) && !AMOUNT.test(l) && Array.from(l.matchAll(/\[(\d{1,2})\]/g)).some((m) => { const s = secs[+m[1] - 1]; return s && String(s.t).split(/(?<=[.؛;!?])\s+|\n/).some((x) => FORBIDS.test(ar(x)) && meet(subsOf(x), d)); }); };
export function dropWeak(lc, secs) {
  if (!lc.lines.includes('weak')) return lc.a;
  const bag = secs.map((d) => new Set(words(`${d.h} ${d.en || ''} ${d.t}`)));
  return lc.a.split('\n').map((l, i) => {
    if (lc.lines[i] !== 'weak' || sameBan(l, secs) || (OF_OPTION.test(l) && !/\d/.test(noRefs(l)) && !subsOf(l).size)) return l;
    const ws = Array.from(new Set(words(l.replace(/\[\d{1,2}\]/g, ''))));
    const best = bag.map((b, k) => [ws.filter((w) => b.has(w)).length / ws.length, k]).sort((x, y) => y[0] - x[0])[0];
    return best && best[0] >= 0.4 ? `${l.replace(/[ \t]*\[\d{1,2}\]/g, '').trimEnd()} [${best[1] + 1}]` : null;
  }).filter((l, i, all) => l !== null && !(/[:：]\**\s*$/.test(l) && i + 1 < all.length && all.slice(i + 1).every((x) => x === null || !x.trim()))).join('\n').trim();
}

// what is left of an answer once its marks, titles and the site's own notes are off: '' when it says nothing
const FRAME_ONLY = /^(?:من برّ?ا (?:شرح الموقع|الشرح)|مش موجود بشرح الموقع|من الإنترنت|not in the site'?s? notes|outside the (?:site'?s? )?notes|الخلاصة|(?:ال)?جواب(?: النموذجي)?|model answer|answer|يعني بالمختصر|المصادر)[\s:：.]*$/i;
export const coreOf = (a, isNote = () => false) => String(a || '').split('\n').filter((l) => !isNote(l)).map((l) => l.replace(MINE_RE, '').replace(/\[\d{1,2}\]/g, '').replace(/^[\s\-•*#>.:،,]+|[\s*]+$/g, '').trim())
  .filter((l) => l && /[\p{L}\p{N}]/u.test(l) && !FRAME_ONLY.test(l) && !/[:：]$/.test(l)).join('\n');
export const blank = (a, isNote) => !coreOf(a, isNote);
// does an answer still answer, after the review took lines out of it? (was: before it)
const QTY_Q = /قديش|(?:^|\s)كم(?:\s|$)|جرع|القصوى|الحد الاعلى|تركيز|نص عمر|how (?:much|many|often|long)|dose|dosing|maximum|half[- ]?life/i;
const BUT = /^[\s\-•*]*(?:بس|لكن|ولكن|بالمقابل|but|however)(?=[\s,،])(?!\s+(?:إذا|اذا|if|when))/i;
const HANGS = /^[\s\-•*\d.)]*(?:و?ب?(?:هذا|هاد|هيك|هالطريقة|ذلك)(?: (?:الإجراء|الاجراء|الإشي|الاشي|الشي))?(?=\s+(?:ي|ب|ت|ف))|لذلك|ولذلك|لهيك|بالإضافة (?:إلى|ل)\s*ذلك|كذلك|this (?:action|effect|way)\b|thereby|therefore|as a result|in addition\b|also,)/i;
// the reviewer's order to the writer went in as the correction and out as the whole answer: «الجواب يجب أن يرد على السؤال مباشرة: هل يعطى…» (last round, 2026-12-31)
export const ORDER = /^[\s\-•*\d:.)]*(?:(?:ال)?(?:جواب|رد|إجابة|اجابة)|the (?:answer|reply|response))\s+(?:يجب|لازم|ينبغي|should|must|has to|needs? to)\s+(?:[أا]ن\s+|be\s+)?(?:يرد|ي?جاوب|يجيب|يذكر|يحتوي|يبد|answer|address|state|mention|say|begin|start|include|direct)/iu;
export function hollow(a, was, q, isNote) {
  const now = coreOf(a, isNote), old = coreOf(was, isNote);
  if (!now || ORDER.test(now)) return true;
  // «but note: celecoxib has other cautions», with nothing before it: the wrong «no problem with a sulfa allergy» above it was taken out (2026-12-31)
  if (BUT.test(now) && !BUT.test(old)) return true;
  if (now.length >= old.length) return false;
  // its first line went, and what is left hangs on it: «بهذا الإجراء يُخفض الضغط…» (2026-12-28)
  if (HANGS.test(now) && !HANGS.test(old)) return true;
  if (words(now).length < 4 && words(old).length >= 8) return true;
  // asked how much, and every number it gave is gone
  return QTY_Q.test(ar(q)) && /\d/.test(digits(old)) && !/\d/.test(digits(now)) && !isNoteIn(a, isNote);
}
const isNoteIn = (a, isNote = () => false) => String(a).split('\n').some((l) => isNote(l));

/* ---------- 2. numbers that are not in the sources ---------- */
const UNIT = '(?:mg\\/kg\\/day|mg\\/kg\\/dose|mg\\/kg|mcg\\/kg\\/min|mcg\\/kg|mg\\/m2|mg\\/dl|mg\\/l|mcg\\/ml|ng\\/ml|mmol\\/l|meq\\/l|ml\\/min|ml\\/h|mg|mcg|µg|μg|ng|kg|g|ml|l|meq|mmol|iu|units?|%|hours?|hrs?|hr|h|min|minutes?|days?|weeks?|years?|yrs?|ساع[ةه]|ساعات|يوم|أيام|ايام|دقيق[ةه]|دقايق|ملغ|ملغم|ملجم|مليغرام|غرامات|غرام|جرامات|جرام|غم|جم|كغ|كيلو|مل|سنة|سنين|أسبوع|اسبوع)';
const NUM_RE = new RegExp(`(\\d+(?:,\\d{3})*(?:\\.\\d+)?)(\\s*${UNIT}(?![\\p{L}]))?`, 'giu');
const plain = (x) => x.replace(/,(?=\d{3}\b)/g, '');
// what needs checking: a decimal, a number over 10, or any number with a unit; not «[1]» marks, list numbers or numbered steps
function numsOf(line) {
  const l = digits(line).replace(/\[\d{1,2}\]/g, ' ');
  const out = [];
  for (const m of l.matchAll(NUM_RE)) {
    const v = plain(m[1]);
    const lead = l.slice(0, m.index);
    if (/^\s*([-•*]\s*)?\**$/.test(lead) && /^[.)\-:]/.test(l.slice(m.index + m[1].length))) continue;
    if (!m[2] && !/\./.test(v) && +v <= 10) continue;
    out.push({ v, raw: (m[1] + (m[2] || '')).trim() });
  }
  return out;
}
// the same amount in another unit («1 L» in the question, «1000 mL» in the answer), or a plain equality («1 g = 1000 mg»), is not a
// new number
const BASE = { mcg: ['m', 0.001], 'µg': ['m', 0.001], 'μg': ['m', 0.001], mg: ['m', 1], 'ملغ': ['m', 1], 'ملغم': ['m', 1], 'ملجم': ['m', 1], g: ['m', 1e3], 'غرام': ['m', 1e3], 'غرامات': ['m', 1e3], 'جرام': ['m', 1e3], 'جرامات': ['m', 1e3], 'غم': ['m', 1e3], 'جم': ['m', 1e3], 'مليغرام': ['m', 1], kg: ['m', 1e6], 'كغ': ['m', 1e6], 'كيلو': ['m', 1e6],
  ml: ['v', 1], 'مل': ['v', 1], l: ['v', 1e3], 'لتر': ['v', 1e3], min: ['t', 1], minute: ['t', 1], minutes: ['t', 1], 'دقيقة': ['t', 1], 'دقيقه': ['t', 1], h: ['t', 60], hr: ['t', 60], hrs: ['t', 60], hour: ['t', 60], hours: ['t', 60], 'ساعة': ['t', 60], 'ساعه': ['t', 60], 'ساعات': ['t', 60], day: ['t', 1440], days: ['t', 1440], 'يوم': ['t', 1440] };
const QTY = new RegExp(`(\\d+(?:,\\d{3})*(?:\\.\\d+)?)\\s*(${Object.keys(BASE).sort((x, y) => y.length - x.length).join('|')})(?![\\p{L}/])`, 'giu');
const qtys = (txt) => Array.from(digits(txt).matchAll(QTY)).map((m) => { const b = BASE[m[2].toLowerCase()]; return { v: plain(m[1]), at: m.index, end: m.index + m[0].length, k: b[0] + Number((+plain(m[1]) * b[1]).toPrecision(8)) }; });
const sameAs = (l, have) => {
  const qs = qtys(l), d = digits(l);
  return new Set(qs.filter((x, i) => have.has(x.k) || [qs[i - 1], qs[i + 1]].some((y) => y && y.k === x.k && /^\s*=\s*$/.test(d.slice(Math.min(x.end, y.end), Math.max(x.at, y.at))))).map((x) => x.v));
};
// thousands by a comma or by a space, as a journal writes them: «1 025 255» is the answer's «1,025,255»
const srcNums = (txt) => new Set(Array.from(digits(txt).matchAll(/\d+(?:[,\u00a0\u202f ]\d{3})*(?:\.\d+)?/g)).flatMap((m) => {
  const v = plain(m[0].replace(/[\u00a0\u202f ](?=\d{3}\b)/g, '')); const f = String(+v);
  return [v, f, v.startsWith('0.') ? v.slice(1) : v];
}));
// → [{ k: line index, n: the text as written }] for numbers the sources never say (a sum the answer worked out is also listed:
// the chat says «تأكد منه», not «غلط»)
export function numCheck(a, srcText) {
  const have = srcNums(srcText), haveQ = new Set(qtys(srcText).map((x) => x.k));
  const out = [], seen = new Set();
  String(a).split('\n').forEach((l, k) => {
    if (OUT_RE.test(l)) return;
    const same = sameAs(l, haveQ);
    numsOf(l).forEach(({ v, raw }) => {
      if (same.has(v) || have.has(v) || have.has(String(+v)) || seen.has(k + ':' + raw)) return;
      seen.add(k + ':' + raw);
      // as written in the answer (Arabic digits kept), so the chat can find it
      const shown = (() => { const at = digits(l).indexOf(raw); return at >= 0 ? l.slice(at, at + raw.length) : raw; })();
      out.push({ k, n: shown });
    });
  });
  return out.slice(0, 30);
}

/* ---------- 5. what goes to the stronger model and is verified ---------- */
const RISKY_MODES = new Set(['calc', 'calcx', 'ddi', 'soap', 'pgrade']);
// read with one spelling of أ/ا and ة/ه (ar): «مسنّة» and «مسنه» are one
const ar = (s) => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const RISKY_RE = /(?:بياخد|بتاخد|ماشي عل[يى]|\b(?:on|takes?|taking|receiving)) (?:ال)?(?:warfarin|وارفارين|digoxin|ديجوكسين|lithium|ليثيوم|methotrexate|ميثوتركسات)|جرع|dose|dosing|mg\/kg|crcl|clearance|creatinine|كرياتينين|حامل|حمل|pregnan|lactat|رضاع|breastfeed|تداخل|interact|contraindicat|ممنوع|اطفال|طفل|رضيع|مرضع|بترضع|ترضع|القصوي|الحد الاعلي|اعلي جرع|كبار السن|كبير (?:ب?ال)?سن|كبيره بالسن|(?:^|[^\p{L}])(?:ال|لل|و)?مسن(?:ه|ين|ات)?(?![\p{L}])|elderly|geriatric|older adult|حساسي|تحسس|allerg|قصور (?:ب?ال)?قلب|فشل (?:ب?ال)?قلب|heart failure|g6pd|تفول|انيميا (?:ال)?فول|pediatric|paediatric|child|infant|neonat|renal|kidney|dialys|\b(?:ckd|aki|esrd|e?gfr)\b|hepatic|\bliver\b|cirrho|تليف|تشمع|كلي(?![\p{L}])|كلوي|كلاوي|كبد|overdose|toxic dose|antidote|ترياق|maximum|max dose|max daily|اقصي/iu;
// a patient told with his story, and a choice to make for him: read over by a second model too (a β2 agonist was chosen for a man who had
// had a ventricular tachycardia, as the one «without cardiac risks», 2026-12-24)
export const caseOf = (q) => /\b\d{1,3}\s*-?\s*(?:years?|yrs?|months?)\s*-?\s*old\b|\b\d{1,3}\s*(?:yo|y\/o)\b|\b(?:an?|the|this) (?:[a-z-]+ ){0,3}(?:patient|man|woman|lady|boy|girl|child) (?:with|who|has|had|presents?|comes|(?:is|was) (?:admitted|brought|seen|started|given|taking|diagnosed))\b|(?<!\p{L})(?:مريض(?:ه|ة)?|رجل|زلمه|زلمة|ست|واحد|واحده|واحدة) (?:عمر|عند|مع|صار|كان)\p{L}*|(?<!\p{L})مريض(?:ه|ة)?(?: [^\s؟?،,.]+){0,2} (?:بد|عمر|عند|بياخد|بيستعمل|ماشي)\p{L}*/iu.test(String(q));
// the letter an answer chose: «Answer: B) …»
export const pickOf = (a) => ((String(a).match(/(?:^|\n)[\s*]*(?:answer|الجواب)[\s*:]*\(?([A-Ea-e])[).\]]/i) || [])[1] || '').toUpperCase();
// a multiple-choice question on doses as a subject («increasing dosing frequency»): no drug, no amount, no patient in it, so nothing risky (2026-12-24)
export const doseTalk = (q) => !/\d/.test(q) && !caseOf(q) && !subsOf(q).size && !RISKY_RE.test(ar(q).replace(/جرع\p{L}*|\bdos(?:e|es|ing|age)\b|\bclearance\b|\bmaximum\b|(?:ال)?(?:ا?قصي|قصوي)/giu, ' '));
export const riskyOf = (mode, q) => RISKY_MODES.has(mode) || (!mode && RISKY_RE.test(ar(q) + folkOf(q)));

/* ---------- 8. a second model reads the answer against the sources ---------- */
const VERIFY = [
  'إنت مراجع علمي صارم لأجوبة مساعد دراسة لطلاب الجامعة. ما تكتب جواب جديد.',
  'ردّك JSON بس، كائن واحد بالشكل: {"bad":[{"n":رقم السطر,"why":"السبب بجملة قصيرة","fix":"السطر نفسه مصحّح كامل، بنفس لغته وشكله وأرقام مقاطعه","quote":"جملة منسوخة حرفياً من المصادر بتثبت التصحيح"}]} بدون أي كلام قبله أو بعده وبدون ```.',
  'أول إشي: هل الجواب عن نفس الإشي اللي سأله الطالب؟ إذا فهم السؤال أو كلمة فيه بمعنى تاني (كلمة إلها معنيين)، زيد بالكائن "off":"شو قصد الطالب فعلاً، بجملة كاملة واضحة". إذا الجواب عن السؤال نفسه، ما تكتب off.',
  'إذا مع المصادر «نص صورة الطالب» أو «ملف الطالب»: السؤال عنه هو. راجع الجواب عليه سطر سطر: كل صف بالجدول وكل خيار، والوحدة قبل الرقم (mcg مش mg). إذا الجواب ناقصه صف لازم يكون فيه، أو حاطه بالمكان الغلط، صحّح السطر من النص نفسه.',
  'quote لازم يكون نسخ حرفي من نص المصادر (مش ترجمة ولا إعادة صياغة). إذا التصحيح مش من المصادر، خلي quote فاضي "".',
  'حط بـ bad بس السطر اللي فيه غلط علمي أكيد: معلومة بتناقض المصادر، رقم أو جرعة أو وحدة غلط، دواء غلط، دواء مقترح والمصدر كاتبه لمرض تاني مش للمرض اللي بالسؤال، أو استنتاج غلط.',
  'إذا السؤال عن مريض: اقرا قصته كلها. دوا مختار إله ومن أعراضه الجانبية أو موانعه نفس المشكلة اللي صارت معه أو معه هلأ، وفي خيار تاني بيعالج مرضه بدونها: الاختيار غلط، وكمان كل سطر بيحكي إنه آمن إله.',
  'سؤال اختيارات: خيار مش مذكور بالمصادر مش غلط لهالسبب، والمصدر ممكن يقوله بكلمة وحدة أو بصيغة تانية. الغلط هو اللي بيناقضها.',
  'سطر صح، أو مش متأكد منه، أو ناقص بس مش غلط: ما تحطه. إذا كله صح: {"bad":[]}.',
  'المصادر هي المرجع الأول؛ إذا السطر من برّا المصادر احكم عليه من المعلومات الثابتة بكتب المادة.',
];
export const VERIFY_SYS = VERIFY.join('\n');
// for an ordinary question: without the rules on an attachment and on a patient
export const VERIFY_LIGHT = VERIFY.filter((x) => !/^إذا مع المصادر|^إذا السؤال عن مريض/.test(x)).join('\n');
// short: only the passages the answer cites
export function verifyPrompt(q, a, secs, extra = '', how = '', short = false) {
  const ctx = secs.map((d, k) => (short && hasRefs(a) && !String(a).includes(`[${k + 1}]`) ? '' : `[${k + 1}] ${d.s} · ${d.h}\n${d.t}`)).filter(Boolean).join('\n\n');
  const num = String(a).split('\n').map((l, k) => (l.trim() ? `${k + 1}: ${l}` : '')).filter(Boolean).join('\n');
  return `المصادر:\n${ctx || '(ما في)'}\n${extra ? '\n' + extra + '\n' : ''}\nسؤال الطالب:\n${q}${how ? `\n\nطريقة المساعدة اللي طلبها الطالب: ${how}. إذا طلب تلميحات بس، الجواب مخبّى عن قصد: ما تعتبره ناقص ولا off، وما تكتب الجواب النهائي بأي fix.` : ''}\n\nالجواب (كل سطر برقمه):\n${num}`;
}
// → [{ k: line index, why }]
export function verifyOf(txt, a) {
  const raw = String(txt || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '');
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  let j; try { j = JSON.parse(m[0]); } catch (e) { return null; }
  const n = String(a).split('\n').length;
  const bad = (Array.isArray(j.bad) ? j.bad : []).map((x) => ({ k: Math.floor(+x.n) - 1, why: String(x.why || '').replace(/\s+/g, ' ').slice(0, 200),
    fix: String(x.fix || '').replace(/\s+/g, ' ').trim().slice(0, 600), quote: String(x.quote || '').replace(/\s+/g, ' ').trim().slice(0, 400) }))
    .filter((x) => x.k >= 0 && x.k < n).slice(0, 12);
  // the answer is about something else than what was asked: what the student meant (duck.js answers again by it)
  if (typeof j.off === 'string' && j.off.trim().length > 7) bad.off = j.off.replace(/\s+/g, ' ').trim().slice(0, 300);
  return bad;
}

/* ---------- 4. search by meaning ---------- */
// The notes' sections (apps/web/tools/build-duck-index.mjs) have a hash each in /duck/vh.json, by id; their vectors are kept in
// duck_vec by that hash, so a section that did not change is never embedded again. /duck/embed (run by the deploy until
// it says left: 0) embeds the missing ones, EMB_BATCH at a time. Vectors are kept as int8 (normalised × 127): 1 KB each.
// Every new worker needs them all, and D1 counts each row, so the live ones are also kept together in duck_meta «vec:<n>», PACK a row
// (owner, 2026-12-29). A section the pack does not have: duck_vec is read as before, and embedMissing() writes the pack again.
export const EMB = '@cf/baai/bge-m3';
const EMB_BATCH = 40, PACK = 500;   // 500 vectors: 0.7 MB, and a D1 row holds 2
const VH_TTL = 10 * 60 * 1000;
let vh = null, vhAt = 0;
let mem = null, memAt = 0;   // hash → Int8Array, read from duck_vec (again after a minute while some are missing)
export async function hashes(origin) {
  if (vh && Date.now() - vhAt < VH_TTL) return vh;
  // no edge cache: right after a deploy the site may still answer with its page, which must not be kept
  const r = await fetch(`${origin}/duck/vh.json?t=${Math.floor(Date.now() / VH_TTL)}`);
  const j = r.ok && /json/.test(r.headers.get('content-type') || '') ? await r.json().catch(() => null) : null;
  if (!Array.isArray(j)) return vh || [];
  vh = j; vhAt = Date.now();
  return vh;
}
const b64 = (u8) => { let s = ''; for (let k = 0; k < u8.length; k += 0x8000) s += String.fromCharCode(...u8.subarray(k, k + 0x8000)); return btoa(s); };
const unb64 = (s) => { const b = atob(s); const u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); return new Int8Array(u.buffer); };
function quant(v) {
  const norm = Math.sqrt(v.reduce((a, x) => a + x * x, 0)) || 1;
  return Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round((x / norm) * 127))));
}
const holds = (m, hs) => !!m && hs.every((h) => !h || m.has(h));
const rowsIn = async (env, sql) => { try { return (await env.DB.prepare(sql).all()).results || []; } catch (e) { return []; } };   // no table yet
async function packed(env) {
  const m = new Map();
  for (const x of await rowsIn(env, "SELECT v FROM duck_meta WHERE k >= 'vec:' AND k < 'vec;'")) for (const l of x.v.split('\n')) { const k = l.indexOf(' '); m.set(l.slice(0, k), unb64(l.slice(k + 1))); }
  return m;
}
async function pack(env, hs) {
  const live = new Set(hs), l = (await rowsIn(env, 'SELECT h, v FROM duck_vec')).filter((x) => live.has(x.h)).map((x) => `${x.h} ${x.v}`);
  if (!l.length) return;
  const put = env.DB.prepare('INSERT INTO duck_meta (k, v) VALUES (?, ?)'), rows = [];
  for (let k = 0; k < l.length; k += PACK) rows.push(put.bind('vec:' + k / PACK, l.slice(k, k + PACK).join('\n')));
  await env.DB.batch([env.DB.prepare("DELETE FROM duck_meta WHERE k >= 'vec:' AND k < 'vec;'"), ...rows]);
}
async function vectors(env, hs) {
  if (holds(mem, hs) || (mem && Date.now() - memAt < 60000)) return mem;
  let m = await packed(env);
  if (!holds(m, hs)) m = new Map((await rowsIn(env, 'SELECT h, v FROM duck_vec')).map((x) => [x.h, unb64(x.v)]));
  mem = m; memAt = Date.now();
  return m;
}
async function embed(env, texts, job) {
  const out = await counted(env, job, EMB, { text: texts });
  return (out && out.data) || [];
}
export async function embedMissing(env, origin, SHARD) {
  if (!env.AI) return { left: -1 };
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_vec (h TEXT PRIMARY KEY, v TEXT NOT NULL)').run();
  const hs = await hashes(origin), kept = hs.length ? await packed(env) : null;
  if (kept && holds(kept, hs)) return { done: hs.length, left: 0, all: hs.length };
  // which are stored is read from the table each time: another isolate may have stored some since
  const stored = new Set(((await env.DB.prepare('SELECT h FROM duck_vec').all()).results || []).map((x) => x.h));
  const have = mem || new Map();
  const miss = hs.map((h, i) => [h, i]).filter(([h]) => h && !stored.has(h));
  const take = miss.slice(0, EMB_BATCH);
  if (take.length) {
    const shards = {};
    for (const [, i] of take) { const s = Math.floor(i / SHARD); if (!shards[s]) { const r = await fetch(`${origin}/duck/s/${s}.json`); shards[s] = r.ok ? await r.json() : []; } }
    const docs = take.map(([, i]) => (shards[Math.floor(i / SHARD)] || []).find((d) => d.i === i)).filter(Boolean);
    const vs = await embed(env, docs.map((d) => `${d.s} · ${d.c || ''} · ${d.h}${d.en ? ' (' + d.en + ')' : ''}\n${d.t}`.slice(0, 2000)), 'notes');
    const st = env.DB.prepare('INSERT OR REPLACE INTO duck_vec (h, v) VALUES (?, ?)');
    const rows = [];
    docs.forEach((d, k) => { if (vs[k]) { const q = quant(vs[k]); have.set(hs[d.i], q); rows.push(st.bind(hs[d.i], b64(new Uint8Array(q.buffer)))); } });
    if (rows.length) await env.DB.batch(rows);
  }
  if (hs.length && miss.length <= take.length) await pack(env, hs).catch(() => {});   // the rows are still there
  return { done: hs.length - miss.length + take.length, left: Math.max(0, miss.length - take.length), all: hs.length };
}
// → [{ i, s }] the best sections by meaning, s the cosine
// (or, for a list of questions, one list each: a single request to the model)
export async function semantic(env, origin, qs, n = 6) {
  const many = Array.isArray(qs), texts = (many ? qs : [qs]).map((q) => q.slice(0, 1500));
  const none = many ? texts.map(() => []) : [];
  if (!env.AI) return none;
  const hs = await hashes(origin);
  const have = await vectors(env, hs);
  if (!have.size) return none;
  const vs = await embed(env, texts, 'mean');
  const all = texts.map((_, k) => near(vs[k], hs, have, n));
  return many ? all : all[0];
}
function near(v, hs, have, n) {
  if (!v) return [];
  const norm = Math.sqrt(v.reduce((a, x) => a + x * x, 0)) || 1;
  const qv = Float32Array.from(v, (x) => x / norm / 127);
  const out = [];
  hs.forEach((h, i) => {
    const d = have.get(h);
    if (!d) return;
    let s = 0;
    for (let k = 0; k < d.length; k++) s += qv[k] * d[k];
    out.push({ i, s });
  });
  out.sort((a, z) => z.s - a.s);
  const top = out.length ? out[0].s : 0;
  // bge-m3: a related section is ~0.55 and up, an unrelated one ~0.3–0.45
  return out.filter((x) => x.s >= Math.max(0.5, top - 0.08)).slice(0, n);
}
/* ---------- 7. «بلّغ عن غلط» and the corrections ---------- */
export async function ensureTrust(env) {
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_report (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, k TEXT NOT NULL, q TEXT NOT NULL, a TEXT NOT NULL, by TEXT, mode TEXT, note TEXT, who TEXT, state TEXT NOT NULL DEFAULT \'new\')'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_fix (k TEXT PRIMARY KEY, q TEXT NOT NULL, mode TEXT, a TEXT NOT NULL, at INTEGER NOT NULL, who TEXT)'),
  ]);
}
// the same question in other words of no weight («شو هو»، «؟») finds the same correction
export const fixKey = (q, mode) => sha(words(q).join(' ') + '|' + (mode || ''));
let fixReady = false;
export async function fixOf(env, q, mode) {
  try {
    if (!fixReady) { await ensureTrust(env); fixReady = true; }
    return await env.DB.prepare('SELECT a, at FROM duck_fix WHERE k = ?').bind(await fixKey(q, mode)).first();
  } catch (e) { return null; }
}

/* The student gets one answer, not two models arguing (owner, 2026-12-21: «والطالب شو هيعتمد؟ صح هيك بصير خربطة»).
   The site's notes decide: a line the second model calls wrong is replaced by its correction only when the model quotes the
   sources word for word and code finds that quote there (fixed). With no quote that checks out, neither model is believed
   and the line is left out (doubt). The student sees only the final answer, with no mark of the review (owner,
   2026-12-21: «The student doesn't have to see the marked ones… only give the correct explanation or answer»). */
export const flat = (s) => digits(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}.%/]+/gu, ' ').trim();
const lineNo = (n) => new RegExp(`^(\\s*(?:[-•*]\\s+)?\\**)(?:سطر\\s*|line\\s*)?${n}\\s*[:：]\\s*`, 'i');
// only the line's own number, and only with «:» («2. …» and «2) …» are a list's)
const dropNo = (fix, n) => { const m = digits(fix).match(lineNo(n)); return m ? m[1] + fix.slice(m[0].length) : fix; };
const BANS = new RegExp(`(?<!مش )(?<!غير )ممنوع|(?<!not )contraindicated|must not|should not be (?:used|taken|given)|تشوه|birth defects?|خطر علي|${NO_FUS}`, 'i');
// «eGFR 30 to 60: 50 mg daily» stands in a source as it is, and the reviewer put another table's row in its place (allopurinol, 2026-12-27):
// its numbers in their order and close to each other
const asSaid = (was, src) => { const n = digits(noRefs(was)).match(/\d+(?:\.\d+)?/g) || []; const d = n.length === 2 ? Array.from(subsOf(was))[0] : ''; if (n.length < 2 || (n.length === 2 && !d)) return false;   // two numbers («750 mg every 48 hours»): under the drug's own name
  return new RegExp(`${d ? d.replace(/[^\p{L}\d]/gu, '.') + '[^]{0,250}?' : ''}(?<![\\d.])${n.map((x) => x.replace('.', '\\.')).join('(?![\\d.])\\D{1,40}?')}(?!\\.?\\d)`, 'i').test(digits(src)); };
const stepSaid = (was, a, src) => { const n = digits(noRefs(was)).match(/\d+(?:\.\d+)?/g) || []; return n.length === 2 && MG.test(digits(was)) && (a.match(/[A-Za-z][A-Za-z-]{4,}/g) || []).filter((w) => subsOf(w).size).some((w) => new RegExp(`${w}[^]{0,600}?(?<![\\d.])${n.map((x) => x.replace('.', '\\.')).join('(?![\\d.])\\D{1,40}?')}(?!\\.?\\d)`, 'i').test(digits(src))); };
const STEPS = /(?:\d|ثلاث|تلات|جرعتين|two|three|four)\S*\s*(?:دفعات|جرعات|دوزات|[أا]كياس|مراحل|doses|bags|infusions|steps|stages)/i;
const MG = /\d\s*(?:mg|mcg|ml|g|units?|ملغ\S*|مل)(?![\p{L}])/iu;
const onlyDose = (was, fix) => {
  const w = flat(noRefs(was)).split(/\s+/), f = flat(noRefs(String(fix || '').replace(/^\s*\d+\s*:\s*/, ''))).split(/\s+/), off = w.filter((x, i) => x !== f[i]);
  if (w.length !== f.length || !off.length || !off.every((x) => /^\d/.test(x))) return '';
  const parts = was.split(/(?<=[,،؛;]|(?<!\d)\.)\s+/), left = parts.filter((c) => !(MG.test(digits(c)) && off.some((n) => flat(c).split(/\s+/).includes(n))));
  return left.length < parts.length && left.some((c) => MG.test(digits(c)) && subsOf(c).size) ? left.join(' ') : '';
};
// «60 mg 3 مرات باليوم [1]. … [2]. بالإبر 20 mg … [5].», and a correction of its last sentence alone: it took the place of the whole line, and the dose by
// mouth, right and sourced, was gone (nefopam, live, 2027-01-02). → which sentence of the line it is about, or -1. One that only leaves a sentence out is none
const ENDS = /(?<=(?<!\b[A-Za-z])[.؟!؛](?:\s*\[\d+\])*)\s+(?=\S)|(?<=\](?:\s*\[\d+\])*\.)\s+(?=\S)/;
const oneOf = (parts, fix) => {
  const f = flat(noRefs(fix)).split(/\s+/).filter(Boolean); if (parts.length < 2 || f.length < 5 || fix.trim().split(ENDS).length > 1) return -1;
  const at = parts.map((p) => { const w = new Set(flat(noRefs(p)).split(/\s+/)); return f.filter((x) => w.has(x)).length / f.length; }), k = at.indexOf(Math.max(...at));
  return at[k] >= 0.6 && !flat(noRefs(parts[k])).includes(f.join(' ')) && at.every((x, i) => i === k || x < 0.5) ? k : -1;
};
export function applyVer(a, bad, srcText, own = '') {
  const mineQ = flat(own);
  const src = flat(srcText);
  const lines = String(a).split('\n');
  const fixed = [], doubt = [];
  bad.forEach((b) => {
    const was = lines[b.k];
    if (was === undefined) return;
    if (b.fix && ORDER.test(b.fix)) b.fix = '';
    const parts = was.split(ENDS), fix1 = b.fix && !lineNo(b.k + 1).test(digits(was)) ? dropNo(b.fix, b.k + 1) : b.fix, at = fix1 ? oneOf(parts, fix1) : -1;
    if (at >= 0) {
      const r = applyVer(parts.join('\n'), [{ ...b, k: at, fix: fix1 }], srcText, own);
      if (r.fixed.length || r.doubt.length) { lines[b.k] = r.a.split('\n').join(' '); fixed.push({ k: b.k, was: was.replace(/^\s*[-•*]\s+/, '').slice(0, 400) }); }
      return;
    }
    // an option copied from his picture is no claim of the answer: a source's sentence was put in the place of its text (2026-12-24)
    const same = (l) => { const t = flat(noRefs(l).split(MINE).join('')); return t.length > 20 && mineQ.includes(t); };
    if (same(was) && !same(b.fix)) return;
    // the unit of the line's own numbers is no other dose («75–100» of ceftriaxone, whose table is in mg/kg, 2026-12-27)
    const nums = (t) => digits(t).replace(/\[\d+\]/g, ' ').replace(/^\s*\d+\s*:/, ' ').match(/\d+(?:\.\d+)?/g) || [], own1 = new Set(nums(was));
    const unit = b.fix && MG.test(digits(b.fix)) && !MG.test(digits(was)) && own1.size > 0 && nums(b.fix).every((n) => own1.has(n));
    if (!unit && asSaid(was, srcText)) return;
    // one step of a schedule told in steps («100 mg/kg over 16 hours», the last of three) has no drug's name of its own: without it the patient gets
    // two bags of three (exam, 2026-12-29)
    if (!unit && STEPS.test(a) && !subsOf(was).size && stepSaid(was, a, srcText)) return;
    // the line had no dose and the correction adds one: a boy of 6 was given the row of 8 to 17 years (2026-12-27)
    if (b.fix && MG.test(digits(b.fix)) && !MG.test(digits(was)) && !unit) return;
    // a drug the quoted words do not name («amoxicillin», for a boy allergic to penicillin) is the reviewer's own: the line stays when the sources
    // hold its drugs (2026-12-27)
    const had = subsOf(was), said = subsOf(b.quote), inSrc = subsOf(srcText);
    if (b.fix && had.size && [...subsOf(b.fix)].some((d) => !had.has(d) && !said.has(d)) && [...had].every((d) => inSrc.has(d))) return;
    const q = flat(b.quote), arN = (t) => (t.match(/[\u0600-\u06FF]/g) || []).length;
    // a whole English sentence in an Arabic answer is the source pasted in, not a correction: the wrong line goes (2026-12-25)
    if (arN(was) > 15 && !arN(b.fix) && b.fix.length > 40) b.fix = '';
    // it only takes something out («and zolpidem may be used», for a cirrhotic patient): nothing new is said, so no quote is needed (2026-12-27)
    const w0 = flat(noRefs(was)), less = b.fix && flat(b.fix).length < flat(was).length && b.fix.split(/(?<=[.؛;!])\s+/).map((x) => flat(noRefs(x.replace(/^\s*\d+\s*:\s*/, '')))).filter((x) => x.trim()).every((x) => w0.includes(x));
    // …nor when it takes one clause out of a sentence: a doubt on one drug's dose took the line with every alternative (2026-12-30). Never a «not»
    const w1 = w0.trim().split(/\s+/), f1 = flat(noRefs(String(b.fix || '').replace(/^\s*\d+\s*:\s*/, ''))).trim().split(/\s+/), cutN = w1.length - f1.length;
    let p0 = 0, s0 = 0;
    while (p0 < f1.length && f1[p0] === w1[p0]) p0++;
    while (s0 < f1.length - p0 && f1[f1.length - 1 - s0] === w1[w1.length - 1 - s0]) s0++;
    const clause = b.fix && cutN > 0 && cutN <= w1.length / 2 && p0 + s0 === f1.length && !/(?<!\p{L})(?:not?|never|avoid\w*|except|unless|only|contraindicated|if|مش|لا|ما|بدون|الا|بس|اذا|ممنوع\S*|نتجنب\S*|تجنب\S*)(?!\p{L})/iu.test(w1.slice(p0, p0 + cutN).join(' '));
    if (less || clause || (b.fix && q.length >= 12 && src.includes(q))) {
      // the reviewer reads the lines numbered («2: السبب…») and may hand the number back with its correction
      if (!lineNo(b.k + 1).test(digits(was))) b.fix = dropNo(b.fix, b.k + 1);
      // the source is the same one: without its number «metformin is forbidden» had no source, and a dose was looked for (2026-12-27)
      if (hasRefs(was) && !hasRefs(b.fix)) b.fix = b.fix.replace(/[\s.]*$/, ` ${Array.from(new Set(was.match(/\[\d{1,2}\]/g))).join('')}.`);
      const lead = (was.match(/^\s*[-•*]\s+/) || [''])[0];
      // «Amlodipine: …» corrected into a sentence that no longer says which drug (exam, 2026-12-29)
      const lab = (was.match(/^\s*(?:[-•*]\s+)?\**([^:：\n*]{3,60})\**\s*[:：]/) || [])[1];
      if (lab && subsOf(lab).size && !meet(subsOf(b.fix), subsOf(lab))) b.fix = `${lab.trim()}: ${b.fix.trim()}`;
      lines[b.k] = (lead && !/^\s*[-•*]\s+/.test(b.fix) ? lead + b.fix : b.fix) + (mineQ.includes(q) ? ' ' + MINE : '');
      fixed.push({ k: b.k, was: was.replace(/^\s*[-•*]\s+/, '').slice(0, 400) });
    // …only a number of it is doubted: that drug's dose goes, and the others of the line stay (2026-12-30)
    } else if (onlyDose(was, b.fix)) { lines[b.k] = onlyDose(was, b.fix); fixed.push({ k: b.k, was: was.slice(0, 400) });
    // a sourced «forbidden» is never lost on a doubt nobody proved: «not in the third trimester» of ibuprofen was (2026-12-27)
    } else if (!(hasRefs(was) && BANS.test(ar(was)))) doubt.push({ k: b.k });
  });
  const drop = new Set(doubt.map((x) => x.k));
  return { a: lines.filter((_, k) => !drop.has(k)).join('\n'), fixed, doubt };
}
