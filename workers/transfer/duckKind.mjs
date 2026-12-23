// Is a piece of the Drive library a slide or an exam? (owner, 2026-12-23: «زيادة الوزن» with metformin came from the wrong option of an
// exam's question.) By the folder, the file's name and the shape of the text; a mixed file is marked piece by piece, and what is not
// sure is an exam. duck-read.mjs keeps an exam's pieces out of D1, so nothing Quack writes can come from one; `node duck-read.mjs kinds` counts them.
const EXAM = /\b(?:past|previous|old) (?:papers?|years?)\b|\bexams?\b|\bquiz(?:zes)?\b|\bmcqs?\b|\btest ?banks?\b|\bquestions?\b|\bq ?bank\b|[إا]متحان|[إا]ختبار|سنوات|[أا]سئل[ةه]|كويز|بنك|\banswers?\b|حلول|[إا]جابات|[أا]جوبة/iu;
// «final», «midterm»: an exam, unless the folder or the name says it is what is studied for one («تلخيصات نهائي»)
const TERM = /\bmid(?:term)?s?\b|\bfinals?\b|فاينل|نهائي|نصفي|(?<!\p{L})ميد(?!\p{L})/iu, STUDY = /سلايد|ملخص|تلخيص|محاضر|شرح|تقرير|تقارير|بحث|\bslides?\b|\blectures?\b|\bsummary\b|\bnotes\b|\bchapter\b/iu;
const NOT_NAMED = /physical exam|patient exam|clinical exam|exam(?:ination)? (?:room|of the)/i;
const plain = (s) => String(s || '').replace(/[_\-.]+/g, ' ').replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').replace(/(\p{L})(\d)/gu, '$1 $2').replace(/(\d)(\p{L})/gu, '$1 $2');

// a run of options A, B, C close after each other: letters or numbers in brackets, each on its line or one after another.
// A slide lists a, b, c too («Causes: a. … b. … c. …»): a run counts when something is asked before it, when one of its letters comes
// again after it (the answer: «D. "Wearing off"»), or when there are three of four options and more
const ASKED = /[?؟]|_{3,}|\.{5,}|\b(?:which|following|except|incorrect|correct|true|false|not|select|choose|statements?|most|best)\b|[أا]ي من|ما عدا|التالي|يلي|صحيح|خاطئ|اختر/i;
const OPT = /(?:^|[\s(])([a-eA-E]|[أابجده])\s?[).\-–:]\s*(?=\S)/gmu, ORDER = ['abcde', 'أبجده'];
export function runsOf(t) {
  let n = 0, four = 0, want = 0, last = -999, got = 0, set = ORDER[0], from = 0, asked = false;
  for (const m of String(t).matchAll(OPT)) {
    const c = m[1].toLowerCase().replace('ا', 'أ'), o = ORDER.find((x) => x.includes(c)), k = o.indexOf(c);
    if (k === 0) { want = 1; got = 0; set = o; asked = ASKED.test(String(t).slice(Math.max(from, m.index - 260), m.index)); } else if (o === set && k === want && m.index - last < 260) { want++; if (want === 3 && asked) n++; if (want === 4 && !asked) four++; got = want; } else { if (o === set && k < got && got > 2 && m.index - last < 400) n++; want = got = 0; }
    last = from = m.index;
  }
  return n + (four > 2 ? four : 0);
}
const TFS = /\btrue\b[\s.)]{1,4}\(?\bfalse\b/gi, NAMED = /\b(?:question|qu?)\s?[.#]?\s?\d{1,3}\b|\banswer\s?\d{0,3}\s?[:.]/gi;
const TF = /\b(?:true|false)\s*(?:\/|or|\\)\s*(?:true|false)\b|\(\s*(?:T|F)\s*\)|صح\s*(?:\/|أو|او|أم)\s*خط[أا]/i;
const STEM = /^\s*(?:Q(?:uestion)?\s*)?\d{1,3}\s*[).\-:]\s*.{8,}(?:\?|(?<=.{34}):|؟|\bexcept\b|\bis\b|\bare\b)\s*$/gim, KEY = /(?:^|\s)\d{1,3}\s*[-.):]\s*[A-Ea-e](?=\s|$)/g;
const SAYS = /\bmultiple[ -]choice\b|\bwhich (?:one )?of the follow|\b(?:choose|select|circle|indicate) (?:the|one|which)(?: \w+){0,2} (?:answer|statement|option|response|following)|[أا]سئل[ةه] (?:مهم[ةه]|سابق[ةه]|ال?سنوات|ال?شابتر|ال?امتحان)|اختر (?:ال)?[إا]جاب/iu;
// why a text looks like an exam: 'options', 'asks', 'truefalse', 'stems', 'key', or ''
export function shapeOf(t) {
  if (runsOf(t)) return 'options';
  if (SAYS.test(t)) return 'asks';
  if (TF.test(t) || (String(t).match(TFS) || []).length > 1) return 'truefalse';
  if ((String(t).match(STEM) || []).length > 2 || (String(t).match(NAMED) || []).length > 1) return 'stems';
  return (String(t).match(KEY) || []).length > 7 ? 'key' : '';
}
// Lectures read by eye whose lists look like options (owner, 2026-12-23): what is marked in them comes back, but never a piece that asks something
const LECTURES = ['ضمان وضبط جودة التصنيع الدوائي.pdf', 'Copy of العلاجات الدوائية.pdf', 'كيميا عامة.pdf'].map((x) => x.normalize('NFC'));
const ASKS = /[?؟]|\b(?:which|each) of the following\b/i;
// f: { path: folder names, name } · texts of its pieces, parts: their pages → [[kind: 'slide' | 'exam', why], …]
export function kindsOf(f, texts, parts = []) {
  // the year, the term and the subject are the first three folders; what kind of files it holds comes after them
  const dir = plain((f.path || []).slice(3).join(' / ')), name = plain(f.name), study = STUDY.test(`${dir} ${name}`), last = plain((f.path || []).slice(3).at(-1));
  const by = EXAM.test(name) && !NOT_NAMED.test(name) ? 'name' : !STUDY.test(dir) && EXAM.test(dir) ? 'folder' : EXAM.test(last) && !STUDY.test(last) ? 'folder' : !study && TERM.test(`${dir} ${name}`) ? 'term' : '';
  const shape = texts.map(shapeOf), at = shape.flatMap((s, i) => (s ? [i] : [])), many = at.length > 1 && at.length >= texts.length / 3;
  // named so, or a third of it and more in questions: all of it, as the pieces between are their answers and stems cut in two. A file kept
  // with the slides or the summaries goes piece by piece all the same (owner, 2026-12-23), and what is not sure there stays an exam: a
  // piece on a question's page, up to three between two questions, and one beside a question that has options or is in a file full of them
  if (by || (many && !study)) return shape.map((s) => ['exam', [by, s].filter(Boolean).join('+') || 'most']);
  const lecture = LECTURES.includes(String(f.name).normalize('NFC').trim());
  const pages = new Set(at.map((i) => parts[i]).filter(Boolean));
  return shape.map((s, i) => {
    if (lecture && !ASKS.test(texts[i]) && !SAYS.test(texts[i])) return ['slide', ''];
    if (s) return ['exam', s];
    const a = at.findLast((k) => k < i), z = at.find((k) => k > i), next = a === i - 1 || z === i + 1;
    if (z - a <= 4) return ['exam', 'between'];
    return pages.has(parts[i]) || (next && (many || (texts[i].match(OPT) || []).length > 1)) ? ['exam', 'beside'] : ['slide', ''];
  });
}
