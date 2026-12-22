// «اسأل البطة» (2026-12-20): turning the site's notes into plain text, and the word folding used for search.
// Shared by the worker (src/duck.js), apps/web/tools/build-duck-index.mjs and workers/transfer/duckRows.mjs.
// apps/web/src/lib/duck.js keeps its own copy of fold()/words(): keep the two the same.

export const clean = (s) => String(s).replace(/\*\*/g, '').replace(/\|/g, ' / ').replace(/\s+/g, ' ').trim();

function textOf(x, out = []) {
  if (x == null || typeof x === 'number') return out;
  if (typeof x === 'string') { if (x.trim()) out.push(clean(x)); return out; }
  if (Array.isArray(x)) { x.forEach((y) => textOf(y, out)); return out; }
  if (typeof x === 'object') {
    for (const k of Object.keys(x)) { if (!['k', 'sl', 'scene', 'tpl', 'img'].includes(k)) textOf(x[k], out); }
  }
  return out;
}
// one notes block (public/challenge/notes-blocks.js) → one line
export function lineOf(b) {
  if (!b || typeof b !== 'object') return '';
  const head = b.t ? clean(b.t) + ': ' : '';
  if (b.k === 'terms' || b.k === 'steps') return head + (b.i || []).map((p) => (Array.isArray(p) ? p.filter(Boolean).map(clean).join(' = ') : clean(p))).join('؛ ');
  if (b.k === 'vs') return head + [b.th, ...(b.rows || [])].filter(Boolean).map((r) => r.map(clean).join(' | ')).join(' ؛ ');
  if (b.k === 'key') return '🔑 ' + clean(b.b || '');
  return head + textOf(b.i || b.b || '').join('، ');
}
// a section { h, en, idea, blocks } → its text, at most `max` characters
export function sectionText(x, max = 1400) {
  const t = [x.idea && clean(x.idea), ...(x.blocks || []).map(lineOf)].filter(Boolean).join('\n');
  return t.length > max ? t.slice(0, max) + '…' : t;
}

const STOP = new Set(('شو ما هو هي هاد هاي هدا هذا هذه في من على عن الى إلى او أو و ثم لما ليش كيف وين ايش إيش يعني بين مع كل بس اذا إذا ' +
  'لو انو إنو انه إنه شي اشي كان بيكون بدي صح غلط خطا صحيح العبارات التاليه اختر الجواب ' +
  'the a an of in on to and or is are was what why how which does do for with by vs between true false correct incorrect following all none above except statement choose answer').split(' ').map(fold));
// Arabic: no tashkeel, أإآ→ا، ة→ه، ى→ي, «ال» and a leading و/ب/ل/ف/ك+ال dropped, a plural ات/ين/ون dropped;
// English: lower case, a plural s dropped
export function fold(w) {
  w = w.replace(/[\u064B-\u0652\u0640]/g, '');
  const aa = /^آ/.test(w);   // «آلية» starts with آ, not with the article «ال»
  w = w.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  if (/[\u0600-\u06FF]/.test(w) && !aa) {
    if (w.length > 4 && /^[وبلفك]ال/.test(w)) w = w.slice(3);
    else if (w.length > 3 && w.startsWith('ال')) w = w.slice(2);
    if (w.length > 4 && /(ات|ين|ون)$/.test(w)) w = w.slice(0, -2);
  } else {
    w = w.toLowerCase();
    if (w.length > 4 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  }
  return w;
}
export const words = (s) => String(s || '').split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(fold).filter((w) => w.length > 1 && !STOP.has(w));
