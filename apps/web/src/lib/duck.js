/* «اسأل البطة» (2026-12-20): searches the site's «شرح» (/duck/search.json, made by tools/build-duck-index.mjs) for a
   student's question and sends the ids of the best sections with it to the worker (workers/transfer/src/duck.js), which
   reads those sections from the site's files and has the AI answer from them only. BM25 over Arabic + English words:
   Arabic is folded (no tashkeel, أإآ→ا، ة→ه، ى→ي, «ال» and a leading و/ب/ل/ف dropped) so «المستقبلات» finds «مستقبلات»;
   English is lower-cased and loses a plural s (the same as workers/transfer/src/duckText.js: keep them alike). A section of
   the challenge the student is on counts a little more. Uploaded challenges come from the worker's /duck/extra (ids
   'u:<slug>:<n>'); the Drive library is searched by the worker itself. */
import { deviceId } from '@/lib/leaderboard';
import { currentAccount } from '@/lib/account';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
export const duckAvailable = !!URL_BASE;

const STOP = new Set(('شو ما هو هي هاد هاي هدا هذا هذه في من على عن الى إلى او أو و ثم لما ليش كيف وين ايش إيش يعني بين مع كل بس اذا إذا ' +
  'لو انو إنو انه إنه شي اشي كان بيكون بدي صح غلط خطا صحيح العبارات التاليه اختر الجواب ' +
  'the a an of in on to and or is are was what why how which does do for with by vs between true false correct incorrect following all none above except statement choose answer').split(' ').map(fold));

function fold(w) {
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

let idx = null;
let loading = null;
async function load() {
  if (idx) return idx;
  if (!loading) {
    const extra = URL_BASE
      ? fetch(URL_BASE + '/duck/extra', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
        .then((r) => (r.ok ? r.json() : { docs: [] })).then((j) => (Array.isArray(j.docs) ? j.docs : [])).catch(() => [])
      : Promise.resolve([]);
    loading = Promise.all([fetch('/duck/search.json').then((r) => { if (!r.ok) throw new Error('index'); return r.json(); }), extra]).then(([base, more]) => {
      const docs = [...base, ...more];
      const df = new Map();
      const toks = docs.map((d) => {
        // title words count twice: a section named after the thing asked is usually the right one
        const t = [...words(`${d.h} ${d.en} ${d.c}`), ...words(`${d.h} ${d.en}`), ...words(d.t)];
        const tf = new Map();
        t.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1));
        tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1));
        return { tf, len: t.length };
      });
      const avg = toks.reduce((a, x) => a + x.len, 0) / Math.max(1, toks.length);
      idx = { docs, toks, df, avg };
      return idx;
    }).catch((e) => { loading = null; throw e; });
  }
  return loading;
}

export async function searchNotes(q, route = '', n = 4) {
  const { docs, toks, df, avg } = await load();
  const qs = Array.from(new Set(words(q)));
  if (!qs.length) return [];
  const N = docs.length, k1 = 1.2, b = 0.75;
  const here = route.split('?')[0];
  const scored = [];
  toks.forEach(({ tf, len }, i) => {
    let s = 0;
    for (const w of qs) {
      const f = tf.get(w);
      if (!f) continue;
      const idf = Math.log(1 + (N - df.get(w) + 0.5) / (df.get(w) + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * (len / avg)));
    }
    if (s > 0) {
      const r = docs[i].r;
      if (here && (here === r || here.startsWith(r + '/') || r.startsWith(here + '/'))) s *= 1.35;
      scored.push([s, i]);
    }
  });
  scored.sort((a, z) => z[0] - a[0]);
  const top = scored.length ? scored[0][0] : 0;
  return scored.filter(([s]) => s >= top * 0.35).slice(0, n).map(([, i]) => docs[i]);
}

// hist: the chat's earlier turns [{ q, a }]; a short follow-up («وليش؟») is searched together with the question before it
export async function askDuck(q, route, hist = []) {
  const h = hist.slice(-2).map((x) => ({ q: String(x.q).slice(0, 600), a: String(x.a).slice(0, 900) }));
  if (!URL_BASE) { const e = new Error('net'); e.code = 'net'; throw e; }
  let found = [];
  try { found = await searchNotes(q.length < 40 && h.length ? h[h.length - 1].q + ' ' + q : q, route); } catch { /* no index: the duck still says it found nothing */ }
  let r;
  try {
    r = await fetch(URL_BASE + '/duck/ask', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q, ids: found.map((d) => d.i), route, id: deviceId(), h, token: (currentAccount() || {}).token || undefined }),
    });
  } catch { const e = new Error('net'); e.code = 'net'; throw e; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || 'busy'); e.code = j.error || 'busy'; throw e; }
  return j;
}
