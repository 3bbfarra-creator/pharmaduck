/* Smart search for the file list (approved 2026-11-17).
   - Arabic letters that students type in different ways count as the same (أ إ آ ٱ → ا, ة → ه, ى/ئ → ي, ؤ → و),
     tashkeel and tatweel are ignored, Arabic-Indic digits and Roman numerals (II, III) become 1 2 3.
   - Every word of the query must be found somewhere (file name, subject, category, year, semester), in any order.
   - Nicknames: فارما = فارماكولوجي = pharmacology, بيوكيم = كيمياء حيوية, اناتومي = تشريح, …
   - Small typos are forgiven (one wrong/missing letter, two in long words).
   Results are ranked: file-name and subject matches first, exact matches before typo matches. */

const TASHKEEL = /[ً-ٰٟۖ-ۭـ]/g;
const AR_DIGITS = /[٠-٩۰-۹]/g;
const ROMAN = { i: '1', ii: '2', iii: '3', iv: '4', v: '5' };

export function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(TASHKEEL, '')
    .replace(AR_DIGITS, (d) => String((d.charCodeAt(0) & 0xf) % 10))
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ىئ]/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/\.(pdf|docx?|pptx?|xlsx?)\b/g, ' ')
    .replace(/([a-z؀-ۿ])(\d)/g, '$1 $2')
    .replace(/(\d)([a-z؀-ۿ])/g, '$1 $2')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

// words without the Arabic article, Roman numerals as digits
const words = (norm) => norm.split(' ').filter(Boolean).map((w) => {
  if (ROMAN[w]) return ROMAN[w];
  if (w.length > 4 && w.startsWith('ال')) return w.slice(2);
  if (w.length > 5 && /^(وال|بال|لل|فال)/.test(w)) return w.replace(/^(وال|بال|فال|لل)/, '');
  return w;
});

// nickname groups (written normalized). The first spelling of a group is just a label.
const GROUPS = [
  ['فارماكولوجي', 'فارما', 'فارماكولوجيا', 'ادويه', 'علم ادويه', 'pharmacology', 'pharma', 'pharmaco', 'pharmac'],
  ['كيمياء حيويه', 'بيوكيم', 'بيوكيمستري', 'بايوكيم', 'biochemistry', 'biochem', 'bio chem'],
  ['تشريح', 'اناتومي', 'اناتومى', 'anatomy', 'anat'],
  ['وظائف', 'فسيولوجي', 'فسيو', 'فيزيولوجي', 'فيسيولوجيا', 'فسيولوجيا', 'فسيولوجية', 'physiology', 'physio'],
  ['احياء دقيقه', 'ميكرو', 'ميكروبيولوجي', 'ميكروبايولوجي', 'microbiology', 'micro'],
  ['عضويه', 'اورجانيك', 'اورغانيك', 'organic'],
  ['تحليليه', 'اناليتكال', 'analytical', 'analysis'],
  ['صيدلانيات', 'فارماسيوتكس', 'pharmaceutics'],
  ['علاجيات', 'علاج دوائي', 'ثيرابيوتكس', 'therapeutics'],
  ['سموم', 'توكس', 'توكسيكولوجي', 'toxicology', 'tox'],
  ['تصميم الدواء', 'تصميم دواء', 'تصميم ادويه', 'ديزاين', 'دراغ ديزاين', 'drug design', 'design'],
  ['سريريه', 'كلينكال', 'كلينيكال', 'clinical'],
  ['دوائيه', 'كيمياء صيدلانيه وطبيه', 'ميديسنال', 'medicinal', 'medchem'],
  ['حركيه دواء', 'كاينتكس', 'فارماكوكاينتكس', 'بايوفارم', 'pharmacokinetics', 'kinetics', 'biopharmaceutics'],
  ['امراض', 'باثو', 'باثولوجي', 'pathology', 'patho'],
  ['عقاقير', 'فارماكوجنوزي', 'pharmacognosy', 'cognosy'],
  ['مناعه', 'امينولوجي', 'immunology', 'immuno'],
  ['امتحانات', 'امتحان', 'اختبار', 'اختبارات', 'exam', 'exams', 'final', 'finals', 'فاينل', 'ميد', 'mid', 'midterm', 'كويز', 'quiz'],
  ['ملخصات', 'ملخص', 'تلخيص', 'summary', 'summaries', 'notes'],
  ['سلايدات', 'سلايد', 'محاضرات', 'محاضره', 'slides', 'slide', 'lecture', 'lectures', 'lec'],
  ['مختبر', 'لاب', 'عملي', 'lab', 'practical'],
  ['انجليزي', 'انجليزيه', 'english'],
  ['فيزياء', 'فيزيا', 'physics'],
  ['كيمياء', 'كيميا', 'كمستري', 'chemistry', 'chem'],
  ['احياء', 'بيولوجي', 'biology', 'bio'],
].map((g) => g.map((x) => words(normalize(x)).join(' ')));

const ALT = new Map();
GROUPS.forEach((g) => g.forEach((w) => { ALT.set(w, g); }));

// the spellings a query word may match (itself + its nickname group)
function alternatives(w) {
  const out = new Set([w]);
  if (ALT.has(w)) ALT.get(w).forEach((x) => out.add(x));
  else if (w.length >= 4) {
    GROUPS.forEach((g) => { if (g.some((x) => x.length >= 4 && x.startsWith(w))) g.forEach((x) => out.add(x)); });
    // a nickname typed with a small typo (فارماكولجي)
    if (out.size === 1 && w.length >= 5 && !/\d/.test(w)) {
      const max = w.length >= 8 ? 2 : 1;
      GROUPS.forEach((g) => { if (g.some((x) => !x.includes(' ') && x.length >= 5 && distance(w, x, max) <= max)) g.forEach((x) => out.add(x)); });
    }
  }
  return [...out];
}

// edit distance with an early stop (allows one swap of neighbouring letters)
function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2 = new Array(b.length + 1), prev = new Array(b.length + 1), cur = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i; let best = cur[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v; if (v < best) best = v;
    }
    if (best > max) return max + 1;
    for (let j = 0; j <= b.length; j++) { prev2[j] = prev[j]; prev[j] = cur[j]; }
  }
  return prev[b.length];
}

// how well one query word matches a field: 3 whole word, 2 start of a word, 1 inside, 0.6 typo, 0 no
function wordScore(alts, fieldWords, fieldText) {
  let best = 0;
  for (const a of alts) {
    if (a.includes(' ')) { if (fieldText.includes(a)) return 3; continue; }
    for (const fw of fieldWords) {
      if (fw === a) return 3;
      if (fw.startsWith(a)) best = Math.max(best, /^\d+$/.test(a) ? 0 : 2);
      else if (a.length >= 3 && fw.includes(a)) best = Math.max(best, 1);
    }
  }
  if (best) return best;
  const w = alts[0];
  if (w.length < 5 || /\d/.test(w)) return 0;
  const max = w.length >= 8 ? 2 : 1;
  for (const fw of fieldWords) {
    if (fw.length < 4) continue;
    if (distance(w, fw, max) <= max || (fw.length > w.length && distance(w, fw.slice(0, w.length), max) <= max)) return 0.6;
  }
  return 0;
}

const FIELDS = [['name', 3], ['subject', 2.5], ['category', 1.2], ['year', 1], ['semester', 1]];
// a number in the query (فارما 2) is mostly about the subject or the year, not lecture numbers in file names
const NUM_W = [1.2, 4, 1, 2.5, 1];
const prepCache = new WeakMap();
function prep(item) {
  let p = prepCache.get(item);
  if (!p) {
    p = FIELDS.map(([k]) => { const n = normalize(item[k]); return { text: words(n).join(' '), words: words(n) }; });
    prepCache.set(item, p);
  }
  return p;
}

/* Speed on phones (2026-12-06, owner: «لما تفتح البار تبع البحث بصير فيه لاق عالجوال»):
   - one shared collator: String.localeCompare(…, 'ar') builds the Arabic rules again on every call, and a short query
     sorts a thousand matches (that sort was most of each key press)
   - warmSearch: the files are prepared (normalized words) in idle moments after the list arrives, so the first letter
     typed doesn't prepare 2,000+ files at once */
const COLL = typeof Intl !== 'undefined' && Intl.Collator ? new Intl.Collator('ar', { numeric: true }) : null;
const byName = (a, b) => (COLL ? COLL.compare(a, b) : a.localeCompare(b, 'ar', { numeric: true }));
export function warmSearch(data) {
  if (!Array.isArray(data) || typeof window === 'undefined') return () => {};
  let i = 0, stop = false;
  const ric = window.requestIdleCallback ? (cb) => window.requestIdleCallback(cb, { timeout: 2000 }) : (cb) => setTimeout(() => cb({ timeRemaining: () => 8, didTimeout: false }), 60);
  const step = (dl) => {
    if (stop) return;
    const end = performance.now() + Math.max(4, Math.min(12, dl.timeRemaining()));
    while (i < data.length && performance.now() < end) { const it = data[i++]; if (it && it.name) prep(it); }
    if (i < data.length) ric(step);
  };
  ric(step);
  return () => { stop = true; };
}

/** Search the flat file list. Returns { results, total } with the best `limit` results first. */
export function searchFiles(data, query, limit = 50) {
  const q = words(normalize(query));
  if (!q.length || !Array.isArray(data)) return { results: [], total: 0 };
  const altList = q.map(alternatives);
  const scored = [];
  for (const item of data) {
    if (!item || !item.name) continue;
    const fields = prep(item);
    let total = 0, ok = true;
    for (const alts of altList) {
      let best = 0;
      const wt = /^\d+$/.test(alts[0]) ? NUM_W : FIELDS.map((f) => f[1]);
      fields.forEach((f, i) => { const s = wordScore(alts, f.words, f.text); if (s * wt[i] > best) best = s * wt[i]; });
      if (!best) { ok = false; break; }
      total += best;
    }
    if (ok) scored.push({ item, score: total });
  }
  scored.sort((a, b) => b.score - a.score || byName(String(a.item.name), String(b.item.name)));
  return { results: scored.slice(0, limit).map((x) => x.item), total: scored.length };
}
