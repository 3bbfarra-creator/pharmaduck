// What Quack does not take from a source, by the owner's decisions of 2026-12-23. The notes, the bank and the files stay as they are:
// this is read on the way to the models, so an answer, an exam, a deck and the code's own line all leave it out.
import { illsOf, speaksOf } from './duckGroup.js';

// library pages with a wrong fact on metformin: an exam's option read as one («incorrect: A. Weight gain is a common side effect») and
// a page that lists weight gain and «glycosis». [the file's id on Drive, the page as the library names it]
const PAGES = [['16DiIqivR_WnBjw5sHl8NQhZ5bA2oQoDs', 'ص 9'], ['11hAA80C3LT4cLvWkQal2q1edsQgApL3Q', 'ص 161–162']];
export const offPage = (d) => PAGES.some(([f, p]) => String(d.r).includes(f) && d.h === p);

// azithromycin is not offered for a pregnant woman's UTI
const AZI = /azithromycin|zithromax|أ?ا?زيثروما?يسين/i;
const forHer = (s) => speaksOf(s, ['preg']) && illsOf(s).includes(0);
export const notForHer = (asked, w) => AZI.test(w) && forHer(asked);
const OUT = new RegExp(`(?:\\s*(?:[،,/]|(?<![\\p{L}])(?:أو|او|or|and)(?![\\p{L}]))\\s*(?:and |or )?|(?<![\\p{L}])و(?:الـ?\\s*)?)?(?:${AZI.source})(?:\\s*\\([^)]*\\))?`, 'giu');
export function keep(d) {
  if (!AZI.test(d.t)) return d;
  const head = [d.c, d.ce, d.h, d.en].filter(Boolean).join(' '), lines = d.t.split('\n');
  // a slide says whom and what above the list
  const t = lines.map((l, i) => (AZI.test(l) && forHer([head, ...lines.slice(Math.max(0, i - 4), i + 1)].join('\n')) ? l.replace(OUT, '').replace(/([:：])\s*[،,]\s*/, '$1 ') : l)).join('\n');
  return t === d.t ? d : { ...d, t };
}
