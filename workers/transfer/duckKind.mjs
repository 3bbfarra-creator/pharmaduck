// Is a piece of the Drive library a slide or an exam? (owner, 2026-12-23: «زيادة الوزن» with metformin came from the wrong option of an
// exam's question.) By the folder, the file's name and the shape of the text; a mixed file is marked piece by piece, and what is not
// sure is an exam. Only the count so far (`node duck-read.mjs kinds`): nothing in D1 or in an answer changes by it yet.
const EXAM = /\b(?:past|previous|old) (?:papers?|years?)\b|\bexams?\b|\bquiz(?:zes)?\b|\bmcqs?\b|\btest ?banks?\b|\bquestions?\b|\bq ?bank\b|[إا]متحان|[إا]ختبار|سنوات|[أا]سئل[ةه]|كويز|بنك/iu;
// «final», «midterm»: an exam, unless the folder or the name says it is what is studied for one («تلخيصات نهائي»)
const TERM = /\bmid(?:term)?s?\b|\bfinals?\b|فاينل|نهائي|نصفي|(?<!\p{L})ميد(?!\p{L})/iu, STUDY = /سلايد|ملخص|تلخيص|محاضر|شرح|تقرير|تقارير|بحث|\bslides?\b|\blectures?\b|\bsummary\b|\bnotes\b|\bchapter\b/iu;
const NOT_NAMED = /physical exam|patient exam|clinical exam|exam(?:ination)? (?:room|of the)/i;
const plain = (s) => String(s || '').replace(/[_\-.]+/g, ' ').replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').replace(/(\p{L})(\d)/gu, '$1 $2').replace(/(\d)(\p{L})/gu, '$1 $2');

// a run of options A, B, C close after each other: letters or numbers in brackets, each on its line or one after another.
// A slide lists a, b, c too («Causes: a. … b. … c. …»): a run counts when something is asked before it, or there are three of four options and more
const ASKED = /[?؟]|_{3,}|\.{5,}|\b(?:which|following|except|incorrect|correct|true|false|not|select|choose|statements?)\b|[أا]ي من|ما عدا|التالي|يلي|صحيح|خاطئ|اختر/i;
const OPT = /(?:^|[\s(])([a-eA-E]|[أابجده])\s?[).\-–:]\s*(?=\S)/gmu, ORDER = ['abcde', 'أبجده'];
export function runsOf(t) {
  let n = 0, four = 0, want = 0, last = -999, set = ORDER[0], from = 0, asked = false;
  for (const m of String(t).matchAll(OPT)) {
    const c = m[1].toLowerCase().replace('ا', 'أ'), o = ORDER.find((x) => x.includes(c)), k = o.indexOf(c);
    if (k === 0) { want = 1; set = o; asked = ASKED.test(String(t).slice(Math.max(from, m.index - 260), m.index)); } else if (o === set && k === want && m.index - last < 260) { want++; if (want === 3 && asked) n++; if (want === 4 && !asked) four++; } else want = 0;
    last = from = m.index;
  }
  return n + (four > 2 ? four : 0);
}
const TF = /\b(?:true|false)\s*(?:\/|or|\\)\s*(?:true|false)\b|\(\s*(?:T|F)\s*\)|صح\s*(?:\/|أو|او|أم)\s*خط[أا]/i;
const STEM = /^\s*(?:Q(?:uestion)?\s*)?\d{1,3}\s*[).\-:]\s*.{8,}(?:\?|:|؟|\bexcept\b|\bis\b|\bare\b)\s*$/gim, KEY = /(?:^|\s)\d{1,3}\s*[-.):]\s*[A-Ea-e](?=\s|$)/g;
// why a text looks like an exam: 'options', 'truefalse', 'stems', 'key', or ''
export function shapeOf(t) {
  if (runsOf(t)) return 'options';
  if (TF.test(t)) return 'truefalse';
  if ((String(t).match(STEM) || []).length > 2) return 'stems';
  return (String(t).match(KEY) || []).length > 7 ? 'key' : '';
}
// f: { path: folder names, name } · texts of its pieces → [[kind: 'slide' | 'exam', why], …]
export function kindsOf(f, texts) {
  // the year, the term and the subject are the first three folders; what kind of files it holds comes after them
  const dir = plain((f.path || []).slice(3).join(' / ')), name = plain(f.name), study = STUDY.test(`${dir} ${name}`), last = plain((f.path || []).slice(3).at(-1));
  const by = EXAM.test(name) && !NOT_NAMED.test(name) ? 'name' : !STUDY.test(dir) && EXAM.test(dir) ? 'folder' : EXAM.test(last) && !STUDY.test(last) ? 'folder' : !study && TERM.test(`${dir} ${name}`) ? 'term' : '', shape = texts.map(shapeOf), n = shape.filter(Boolean).length;
  // named so: all of it. A third of it or more in questions: the pieces between are their answers and stems cut in two
  if (by) return shape.map((s) => ['exam', [by, s].filter(Boolean).join('+')]);
  if (n > 1 && n >= texts.length / 3) return shape.map((s) => ['exam', s || 'most']);
  return shape.map((s, i) => (s ? ['exam', s] : shape[i - 1] && shape[i + 1] ? ['exam', 'between'] : ['slide', '']));
}
