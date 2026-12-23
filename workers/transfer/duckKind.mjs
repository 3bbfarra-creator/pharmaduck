// Is a piece of the Drive library a slide or an exam? (owner, 2026-12-23: «زيادة الوزن» with metformin came from the wrong option of an
// exam's question.) By the folder, the file's name and the shape of the text; a mixed file is marked piece by piece, and what is not
// sure is an exam. Only the count so far (`node duck-read.mjs kinds`): nothing in D1 or in an answer changes by it yet.
const NAMED = /\b(?:past|previous|old) (?:exams?|papers?|years?|questions?)\b|\bexams?\b|\bmid(?:term)?s?\b|\bfinals?\b|\bquiz(?:zes)?\b|\bmcqs?\b|\btest ?banks?\b|\bquestions?\b|\bq ?bank\b|\bassess?ments?\b|امتحان|إمتحان|سنوات|اسئل[ةه]|أسئل[ةه]|سابق|كويز|فاينل|نهائي|نصفي|(?<!\p{L})ميد(?!\p{L})|بنك/iu;
const NOT_NAMED = /physical exam|patient exam|clinical exam|exam(?:ination)? (?:room|of the)/i;
const named = (s) => { const x = String(s || '').replace(/[_\-.]+/g, ' ').replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').replace(/(\p{L})(\d)/gu, '$1 $2'); return NAMED.test(x) && !NOT_NAMED.test(x); };

// a run of options A, B, C close after each other: letters or numbers in brackets, each on its line or one after another
const OPT = /(?:^|[\s(])([a-eA-E]|[أابجده])\s?[).\-–:]\s*(?=\S)/gmu, ORDER = ['abcde', 'أبجده'];
export function runsOf(t) {
  let n = 0, want = 0, last = -999, set = ORDER[0];
  for (const m of String(t).matchAll(OPT)) {
    const c = m[1].toLowerCase().replace('ا', 'أ'), o = ORDER.find((x) => x.includes(c)), k = o.indexOf(c);
    if (k === 0) { want = 1; set = o; } else if (o === set && k === want && m.index - last < 260) { want++; if (want === 3) n++; } else want = 0;
    last = m.index;
  }
  return n;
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
  const by = (f.path || []).some(named) ? 'folder' : named(f.name) ? 'name' : '', shape = texts.map(shapeOf), n = shape.filter(Boolean).length;
  // named so: all of it. A third of it or more in questions: the pieces between are their answers and stems cut in two
  if (by) return shape.map((s) => ['exam', [by, s].filter(Boolean).join('+')]);
  if (n > 1 && n >= texts.length / 3) return shape.map((s) => ['exam', s || 'most']);
  return shape.map((s, i) => (s ? ['exam', s] : shape[i - 1] && shape[i + 1] ? ['exam', 'between'] : ['slide', '']));
}
