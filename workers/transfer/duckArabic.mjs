// Arabic in the library's PDFs (owner, 2027-01-02: «المواد اللي بالعربي هيك بيطلع الكلام»). A page can look right and hold other letters
// inside: a font with a wrong letter table («نمنالنرح» for «المناطق»), words broken into letters, or «لا» turned round («خالل» for «خلال»),
// which no search finds. Such a page is read as a picture, in Arabic, by duck-read.mjs. apps/web/src/lib/builder/read.js keeps a copy of garbled()
const COMMON = new Set('من في على إلى الى أو او عن أن ان هذا هذه التي الذي ما لا كان كانت مع بين كل هو هي ذلك قد ثم بعد قبل كما حيث لم غير عند أي لها له فيها بها به'.split(' '));
const wordsOf = (t) => (String(t).replace(/[\u064B-\u0652\u0640]/g, '').match(/[\u0621-\u064A]{2,}/g) || []);
const common = (ws) => ws.filter((w) => COMMON.has(w)).length / (ws.length || 1);
const count = (t, re) => (String(t).match(re) || []).length;
// most of its letters are Arabic
export const isArabic = (t) => count(t, /[\u0621-\u064A]/g) > count(t, /[A-Za-z]/g);
// real Arabic has such a word in every ten or so; the broken pages 0 to 4 in a hundred
// «ى» ends a word in Arabic: in the middle of three words it stands for a space («المػاومظىالغلدطونوظ»)
export const garbled = (t) => { const ws = wordsOf(t); return isArabic(t) && ((ws.length >= 15 && common(ws) < 0.05) || count(t, /[\u0621-\u064A\u0640]ى[\u0621-\u064A]{2}/g) > 2); };
const TURNED = /ا[أإآ]ل|(?<![\u0621-\u064A])[وفبك]?اال|هللا/;
export const badArabic = (t) => isArabic(t) && (garbled(t) || TURNED.test(t));
// what the English reader makes of an Arabic page: Latin letters with hardly an English word among them
const ENGLISH = new Set('the of and in to is are for with or by on as at from be that this an it can which not may has have was were but if than when also between into used use their after other more all its'.split(' '));
export const notEnglish = (t) => { const ws = (String(t).match(/[A-Za-z]{2,}/g) || []).map((w) => w.toLowerCase()); return ws.length >= 15 && ws.filter((w) => ENGLISH.has(w)).length / ws.length < 0.05; };
// the picture's reading is taken when it is Arabic that reads well. was: a page whose own text is known to be broken, so a short one or a
// list of names (few common words) is taken too, as long as not much is lost
export const betterArabic = (ocr, was) => { const ws = wordsOf(ocr); return isArabic(ocr) && (was ? ws.length >= 3 && ws.length >= wordsOf(was).length * 0.4 && (garbled(was) || ws.length < 15 || common(ws) >= 0.05) : ws.length >= 8 && common(ws) >= 0.05); };
// a page with a map or a picture: its reading is half junk, so only the Arabic lines of it are kept, in the place of letters known to be wrong
export const arabicLines = (t) => String(t).split('\n').filter((l) => isArabic(l) && wordsOf(l).length > 1).join('\n');
// a page that opens a chapter: «الفصل الثاني» on a line of its own, or nearly
export const opensChapter = (t) => /^(?:الفصل|الباب|الوحدة)\s+(?:ال[أا]ول[ىي]?|الثاني[ةه]?|الثالث[ةه]?|الرابع[ةه]?|الخامس[ةه]?|السادس[ةه]?|السابع[ةه]?|الثامن[ةه]?|التاسع[ةه]?|العاشر[ةه]?)(?![\u0621-\u064A])/.test(String(t).trim()) && String(t).trim().split('\n')[0].length < 60;
// The drawn letters of a chapter's title page, read twice (with its frame and without): «الأطمام» in one is «الأطماع» in the other, and the book itself
// writes the second far more often. Words of that page only: in the whole text such a rule turned اختبار into اختيار, and both are words.
// An ending read «بة» for «ية» is put right by the book too («التسوبة»)
export function mendTitle(text, other, book) {
  const n = new Map(), two = (w) => new Set(Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2)));
  for (const t of book) for (const w of wordsOf(t)) n.set(w, (n.get(w) || 0) + 1);
  const of = (w) => (n.get(w) || 0) + (/^و.{5}/.test(w) ? n.get(w.slice(1)) || 0 : 0), near = (a, b) => { const x = two(a), y = two(b); return 2 * [...x].filter((c) => y.has(c)).length >= 0.6 * (x.size + y.size); };
  const seen = wordsOf(other).filter((v) => v.length > 3), lines = text.split('\n');
  // the title is in the first lines; a word beginning with another letter is another word (وتاريخية, التاريخية)
  return [lines.slice(0, 3).join('\n').replace(/[\u0621-\u064A]{4,}/g, (w) => {
    const end = w.endsWith('بة') ? w.slice(0, -2) + 'ية' : '', v = [...seen.filter((x) => x[0] === w[0] && Math.abs(x.length - w.length) < 3 && near(w, x)), ...(end ? [end] : [])].sort((x, y) => of(y) - of(x))[0];
    return v && of(v) > 4 && of(v) >= (v === end ? 2 : 3) * of(w) ? v : w;
  }), ...lines.slice(3)].join('\n');
}
export const noMarks = (t) => String(t).replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '');
// a book's running title, on top of every page: kept on the first page that has it, or every part of the book is called by it
// (the picture's reading of it differs a little from page to page, so a line is the same when most of its pairs of letters are)
export function oneHeader(pages) {
  const pairs = (l) => { const c = opensChapter(l) && l.trim().split(/\s+/).slice(0, 2).join(' '); if (c) return new Set([c]);   // «الفصل الثالث» is not «الفصل الثاني» read badly
    const k = l.replace(/[^\p{L}]+/gu, ''); return new Set(Array.from({ length: Math.max(0, k.length - 1) }, (_, i) => k.slice(i, i + 2))); };
  const like = (a, b) => 2 * [...a].filter((x) => b.has(x)).length >= 0.65 * (a.size + b.size);
  const tops = pages.map((p) => (isArabic(p.text) ? p.text.split('\n').filter((l) => l.trim()).slice(0, 3).map((l) => [l, pairs(l)]).filter((x) => x[1].size > 4 || opensChapter(x[0])) : []));
  const on = (b, i, n) => tops.slice(Math.max(0, i - n), i).some((t) => t.some((x) => like(x[1], b)));
  return pages.map((p, i) => {
    // on one of the four pages before it, and on two more around it: a running title, not a line said twice
    const out = new Set(tops[i].filter(([, b]) => on(b, i, 4) && tops.slice(Math.max(0, i - 8), i + 9).filter((t) => t.some((x) => like(x[1], b))).length > 3).map((x) => x[0]));
    return out.size ? { ...p, text: p.text.split('\n').filter((l) => !out.has(l)).join('\n') } : p;
  });
}
