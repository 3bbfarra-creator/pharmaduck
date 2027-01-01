// The Drive library's word index (owner, 2026-12-22: «اه ابدأ ابني الفهرس»). D1's full-text search goes over every piece that has any of
// the question's words, up to all 21,000, and D1's free plan counts each one. Here the pieces of every word are written down before
// (duck-read.mjs, in GitHub Actions), so a search reads one row for each word and one for each piece it takes.
//   duck_piece  id = file number × PER_FILE + the piece's place in the file · s c h r t as the chat shows them
//   duck_near   h = a section of the notes (its hash) · v = its closest pieces' ids, best first (duckRows.mjs bridge())
//   duck_word   b = bucketOf(word) · v = lines «word postings»; row -1 holds how many pieces there are
// A posting is the piece's id (what it adds to the one before it, base 36), then one letter for the word's weight in that piece: the
// BM25 of SQLite's own search, in 32 steps. No DOM and no Node here: the worker and the Action share it.
export const PER_FILE = 1000;
const BUCKETS = 4096, K1 = 1.2, B = 0.75, STEP = (K1 + 1) / 31;
export const bucketOf = (w) => { let h = 2166136261; for (let i = 0; i < w.length; i++) h = Math.imul(h ^ w.charCodeAt(i), 16777619); return (h >>> 0) % BUCKETS; };

// [[id, [words…]], …] in the order of the ids → Map(bucket → text)
export function buildIndex(pieces) {
  const avg = pieces.reduce((n, p) => n + p[1].length, 0) / (pieces.length || 1), at = new Map();
  for (const [id, ws] of pieces) {
    const tf = new Map();
    for (const w of ws) tf.set(w, (tf.get(w) || 0) + 1);
    for (const [w, n] of tf) {
      const x = at.get(w) || { last: 0, s: '' }, weight = (n * (K1 + 1)) / (n + K1 * (1 - B + (B * ws.length) / avg));
      x.s += (id - x.last).toString(36) + String.fromCharCode(64 + Math.max(0, Math.min(31, Math.round(weight / STEP))));
      x.last = id; at.set(w, x);
    }
  }
  const out = new Map([[-1, String(pieces.length)]]);
  for (const w of Array.from(at.keys()).sort()) { const b = bucketOf(w); out.set(b, (out.get(b) || '\n') + w + ' ' + at.get(w).s + '\n'); }
  return out;
}
// one place for each piece's score and count, used again by every search (nothing waits between filling and clearing them): a Map was
// four times slower, and the worker's free plan counts milliseconds
let score = new Float64Array(0), hits = new Uint8Array(0);
// the best pieces for these words: { id, hits }, those with at least `need` of the words, best first. get: buckets → rows [{ b, v }]
export async function searchIndex(get, ws, need, n) {
  const rows = new Map((await get(Array.from(new Set([-1, ...ws.map(bucketOf)])))).map((r) => [r.b, r.v]));
  const all = +rows.get(-1) || 0, seen = [], ids = [], ts = [];
  for (const w of ws) {
    const v = rows.get(bucketOf(w)) || '', from = v.indexOf('\n' + w + ' ');
    if (from < 0) continue;
    ids.length = 0; ts.length = 0;
    let id = 0;
    for (let i = from + w.length + 2, d = 0; ; i++) {
      const c = v.charCodeAt(i);
      if (c >= 97) d = d * 36 + c - 87;
      else if (c >= 64) { id += d; d = 0; ids.push(id); ts.push(c - 64); } else if (c >= 48) d = d * 36 + c - 48;
      else break;   // the end of the line
    }
    if (id >= hits.length) { const s = new Float64Array(id + 50000), h = new Uint8Array(id + 50000); s.set(score); h.set(hits); score = s; hits = h; }
    const df = ids.length, idf = Math.max(1e-6, Math.log((all - df + 0.5) / (df + 0.5))) * STEP;
    for (let k = 0; k < df; k++) { const p = ids[k]; if (!hits[p]++) seen.push(p); score[p] += idf * ts[k]; }
  }
  const out = [];
  for (const p of seen) { if (hits[p] >= need) out.push({ id: p, hits: hits[p], s: score[p] }); hits[p] = 0; score[p] = 0; }
  return out.sort((a, z) => z.s - a.s || a.id - z.id).slice(0, n);
}

// a chosen piece with the one before it and after it in its file, when they go on about the same thing: they hold at least half of the
// question's words that the piece holds (owner, 2026-12-22). near: the neighbours' rows. The piece stays one source, with its own number
export const besides = (id) => [id - 1, id + 1].filter((x) => x >= 0 && Math.floor(x / PER_FILE) === Math.floor(id / PER_FILE));
export function withNear(d, id, near, ws, words) {
  const has = (t) => { const h = new Set(words(t)); return ws.filter((w) => h.has(w)); };
  const mine = has(d.t); if (!mine.length) return d;
  const [a, z] = [id - 1, id + 1].map((k) => { const x = near.get(k), h = x && besides(id).includes(k) ? new Set(has(x.t)) : null; return h && mine.filter((w) => h.has(w)).length * 2 >= mine.length ? x : null; });
  return a || z ? { ...d, t: [a && `(${a.h}) ${a.t.slice(-NEAR_T)}`, a ? `(${d.h}) ${d.t}` : d.t, z && `(${z.h}) ${z.t.slice(0, NEAR_T)}`].filter(Boolean).join('\n') } : d;
}
const NEAR_T = 1200;
