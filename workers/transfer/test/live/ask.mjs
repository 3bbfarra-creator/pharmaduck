// node ask.mjs '<question>' [n] ['{"mode":…}']: the browser's word search, then the worker, as the chat does
import fs from 'node:fs'; import { words as w0 } from '/home/user/pharmaduck/workers/transfer/src/duckText.js';
const G = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', κ: 'kappa' }, words = (s) => w0(String(s || '').replace(/[αβγδκ]/g, (c) => ` ${G[c]} `));
const docs = JSON.parse(fs.readFileSync('/home/user/pharmaduck/apps/web/public/duck/search.json'));
let idx; const load = () => idx || (idx = (() => { const df = new Map(); const toks = docs.map((d) => { const t = [...words(`${d.h} ${d.en} ${d.c}`), ...words(`${d.h} ${d.en}`), ...words(d.t)]; const tf = new Map(); t.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)); return { tf, len: t.length }; }); return { toks, df, avg: toks.reduce((a, x) => a + x.len, 0) / toks.length }; })());
export const search = (q, n = 8) => { const { toks, df, avg } = load(), qs = [...new Set(words(q))], N = docs.length; return toks.map(({ tf, len }, i) => [qs.reduce((s, w) => { const f = tf.get(w); return f ? s + Math.log(1 + (N - df.get(w) + .5) / (df.get(w) + .5)) * (f * 2.2) / (f + 1.2 * (.25 + .75 * len / avg)) : s; }, 0), i]).filter((x) => x[0]).sort((a, z) => z[0] - a[0]).slice(0, n).map(([, i]) => docs[i].i); };
export const post = async (p, b) => { for (let k = 0; ; k++) { const r = await fetch((process.env.BASE || process.env.L || 'http://localhost:8787') + p, { method: 'POST', headers: { Origin: process.env.BASE ? 'https://test.pharmaduck.com' : 'http://localhost:4173', 'content-type': 'application/json' }, body: JSON.stringify({ id: 't' + Math.random().toString(36).slice(2, 8), ...b }) }).then(async (x) => ({ status: x.status, ...(await x.json()) })); if (r.status !== 503 || k > 4) return r; await new Promise((ok) => setTimeout(ok, 9000)); } };
export async function chat(q, o = {}) {
  const r = o.noRoute ? {} : await post('/duck/route', { q, h: (o.h || []).slice(-2).map((x) => ({ q: x.q.slice(0, 300), a: x.a.slice(0, 300) })), ...(o.route || {}) }), s = (r.steps || [])[0] || {};
  if (r.say && !o.force) return { say: r.say, quick: r.quick, route: r };
  const parts = s.find || [], ids = [...new Set([...search(q), ...parts.flatMap((x) => search(x, 4))])].slice(0, 16);
  return { route: r, ...(await post('/duck/ask', { q, ids, h: o.h, parts, mean: s.mean, hard: s.hard, study: s.study, check: s.teach, ...(o.body || {}) })) };
}
if (process.argv[2] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  await Promise.all(Array.from({ length: +process.argv[3] || 1 }, async () => { const r = await chat(process.argv[2], JSON.parse(process.argv[4] || '{}')); console.log(process.argv[2]); console.log('ROUTE', JSON.stringify(r.route).slice(0, 500), '\n' + (r.a || r.say || r.error), '\nSRC', (r.src || []).map((x) => x.n + ':' + (x.url || x.h)).join(' | '), '\nCHK', JSON.stringify(r.chk), r.by, JSON.stringify(r.ms), (r.steps || []).join(', '), '\n======'); }));
}
