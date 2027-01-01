/* Designs of what Quack makes (owner, 2026-12-22: «ينوع بأشكال الأبحاث وما يكونوا كلهم نفس الشكل (والبرزتيشن والبروبوزول
   كمان)… حتى لو غير ستايل الكتابة، يغير ستايل التصميم كمان»). Each new research, proposal and presentation draws a design
   that is not one of the last ones this student got (freshDes), and the student can change it: it costs nothing.
   PRO: the white academic paper (lib/paperDraw.js, and its Word file in lib/docxOut.js): [design].[ink colour]
   SITE: a paper in the site's look (lib/docDraw.js) · DECK: a presentation (lib/deckDraw.js), whose colours are its theme.
   No design saved (made before this) = the first one, the look it had. */
export const PRO = ['classic', 'band', 'side', 'cover', 'journal', 'modern'];
export const SITE = ['tiles', 'band', 'side', 'frame', 'count'];
export const DECK = ['tiles', 'split', 'frame', 'band', 'clean'];
export const INKS = ['#1D4E89', '#0F6B57', '#8A2B3A', '#5B3A8C', '#9A5B13', '#2F4858'];
const LISTS = { pro: PRO, site: SITE, deck: DECK };
const KEY = 'pd_duck_des';

export const desOf = (kind, v) => { const k = String(v || '').split('.')[0]; return LISTS[kind].includes(k) ? k : LISTS[kind][0]; };
export const inkOf = (v) => INKS[+String(v || '').split('.')[1]] || INKS[0];
// mostly Arabic
export const isAr = (t) => { const s = String(t || ''); return (s.match(/[\u0600-\u06FF]/g) || []).length > (s.match(/[A-Za-z]/g) || []).length * 0.6; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// a design away from the last three of its kind (and from `now`, the one on the card)
export function freshDes(kind, now = '') {
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* none */ }
  const last = Array.isArray(seen[kind]) ? seen[kind] : [];
  const no = new Set([...last.map((x) => String(x).split('.')[0]), ...(now ? [desOf(kind, now)] : [])]);
  let k = pick(LISTS[kind].filter((x) => !no.has(x)));
  if (!k) k = pick(LISTS[kind].filter((x) => x !== desOf(kind, now)));
  if (kind === 'pro') { const used = last.map((x) => String(x).split('.')[1]); k += '.' + pick(INKS.map((_, j) => String(j)).filter((j) => !used.includes(j))); }
  try { localStorage.setItem(KEY, JSON.stringify({ ...seen, [kind]: [k, ...last].slice(0, 3) })); } catch { /* full */ }
  return k;
}
