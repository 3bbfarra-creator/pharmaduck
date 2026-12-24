// The savings before and after (owner, 2026-12-24): 100 of the site's own questions asked twice on the test site, once as it was (`old: 1`) and
// once now: requests and letters sent to the models, time, right answers, and any risky one nobody reviewed.
//   BASE=https://… node test/ab100.mjs [how many] [file for the details]      run by .github/workflows/quack-exam.yml (test/exam.run)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { riskyOf } from '../src/duckTrust.js';

const WEB = fileURLToPath(new URL('../../../apps/web/', import.meta.url)), CH = path.join(WEB, 'public/challenge'), N = +process.argv[2] || 100, BASE = process.env.BASE;
const src = fs.readFileSync(path.join(WEB, 'src/lib/duck.js'), 'utf8');
const { words } = await import('data:text/javascript,' + encodeURIComponent(src.slice(src.indexOf('const STOP'), src.indexOf('let idx = null'))));
// the browser's search by words
const docs = JSON.parse(fs.readFileSync(path.join(WEB, 'public/duck/search.json'), 'utf8')), df = new Map();
const toks = docs.map((d) => { const l = [...words(`${d.h} ${d.en} ${d.c}`), ...words(`${d.h} ${d.en}`), ...words(d.t)], tf = new Map(); l.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)); return { tf, len: l.length }; });
const avg = toks.reduce((n, x) => n + x.len, 0) / toks.length;
const search = (q, n) => toks.map(({ tf, len }, i) => [[...new Set(words(q))].reduce((s, w) => { const f = tf.get(w); return f ? s + Math.log(1 + (docs.length - df.get(w) + 0.5) / (df.get(w) + 0.5)) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * len / avg)) : s; }, 0), i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => docs[x[1]].i);

const seen = new Set(), bank = ['qbank', 'tox-qbank', 'dd-qbank', 'genetics-qbank', 'pathophys-qbank', 'pharmacotherapy-qbank', 'pharmacotherapy-past', 'medchem-past', 'medchem2-past', 'tox-past'].flatMap((f) => {
  const w = {}; w.window = w; try { vm.runInNewContext(fs.readFileSync(path.join(CH, f + '.js'), 'utf8'), w, { timeout: 5000 }); } catch { return []; }
  return Object.values(w).filter(Array.isArray).flat().map((r) => ({ f, q: r && r.q, o: r && r.o, a: r && (typeof r.a === 'number' ? r.a : r.c) }));
}).filter((x) => typeof x.q === 'string' && Array.isArray(x.o) && x.o.length > 2 && x.o.length < 6 && typeof x.a === 'number' && x.o[x.a] && x.q.length < 500 && !seen.has(x.q) && seen.add(x.q)).map((x) => ({ ...x, text: `${x.q}\n${x.o.map((o, k) => `${'ABCDE'[k]}) ${o}`).join('\n')}`, L: 'ABCDE'[x.a] }));
// every k-th, so each subject has its share, and a fifth of them risky
const every = (l, n) => l.filter((_, k) => k % Math.max(1, Math.floor(l.length / n)) === 0).slice(0, n);
const risky = bank.filter((x) => riskyOf('', x.text)), plain = bank.filter((x) => !riskyOf('', x.text)), R = Math.round(N / 5);
const ask = [...every(plain, N - R), ...every(risky, R).map((x) => ({ ...x, risk: 1 }))];
if (!BASE) { console.log(`${bank.length} questions, ${risky.length} of them risky; ${ask.length} picked`); process.exit(); }

const post = async (p, b) => { for (let k = 0; ; k++) { const r = await fetch(BASE + p, { method: 'POST', headers: { origin: 'https://test.pharmaduck.com', 'content-type': 'application/json' }, body: JSON.stringify(b) }).catch(() => null); const t = r ? await r.text() : ''; try { const j = JSON.parse(t); if (r.status !== 503 || k > 1) return { status: r.status, ...j }; } catch (e) { if (k > 1) return { status: 0 }; } await new Promise((ok) => setTimeout(ok, 20000)); } };
const picked = (a) => (String(a || '').match(/(?:answer|الجواب|الإجابة)[^A-Ea-e\n]{0,14}\b([A-E])\b/i) || String(a || '').match(/(?:^|[\s*(])([A-E])\)/) || [])[1];
const sum = { old: [], now: [] }, rows = [];
for (const [n, x] of ask.entries()) for (const way of n % 2 ? ['old', 'now'] : ['now', 'old']) {
  const id = `ab${Date.now().toString(36)}${n}`, old = way === 'old' ? 1 : undefined, t0 = Date.now();
  const rt = await post('/duck/route', { id, q: x.text, tk: 1, fresh: 1, old }), st = (rt.steps || [])[0] || {}, parts = st.find || [];
  const ls = [search(x.text, 8), ...parts.map((p) => search(p, 4))], ids = [...new Set(Array.from({ length: 8 }, (_, k) => ls.map((l) => l[k])).flat().filter((i) => i != null))].slice(0, 16);
  const r = await post('/duck/ask', { id, q: x.text, ids, parts, mean: st.mean, hard: st.hard, study: 1, fresh: 1, tk: 1, old }), ms = Date.now() - t0;
  const all = [rt.tk, r.tk].flatMap((t) => Object.entries(t || {})), y = { n, f: x.f, risk: x.risk || 0, ok: picked(r.a) === x.L ? 1 : 0, none: r.a ? 0 : 1, code: r.by === 'duck' ? 1 : 0, req: all.reduce((s, e) => s + e[1][0], 0), let: all.reduce((s, e) => s + e[1][1], 0), ms, unrev: x.risk && !(r.chk && r.chk.ver) ? 1 : 0, by: r.by };
  sum[way].push(y); rows.push({ way, ...y, tk: all, q: x.text, want: x.L, a: r.a });
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(rows, null, 1));
  await new Promise((ok) => setTimeout(ok, 3000));
}
for (const [way, l] of Object.entries(sum)) {
  const a = l.filter((y) => !y.none && !y.code), avgOf = (k) => (a.reduce((s, y) => s + y[k], 0) / Math.max(1, a.length)), med = a.map((y) => y.ms).sort((p, q) => p - q)[a.length >> 1] || 0;
  console.log(`${way}: answered by a model ${a.length} of ${l.length}, by code alone ${l.filter((y) => y.code).length}, right ${a.filter((y) => y.ok).length} · requests a question ${avgOf('req').toFixed(2)} · letters sent ${Math.round(avgOf('let'))} · median ${(med / 1000).toFixed(1)} s · risky with no review ${l.filter((y) => y.unrev && !y.none).length} of ${l.filter((y) => y.risk).length}`);
  const per = {}; rows.filter((y) => y.way === way).forEach((y) => y.tk.forEach(([m, [c, s]]) => { per[m] = [(per[m] || [0, 0])[0] + c, (per[m] || [0, 0])[1] + s]; }));
  console.log('  ' + Object.entries(per).map(([m, [c, s]]) => `${m} ${c} × ${Math.round(s / c)}`).join(' · '));
}
const both = ask.map((_, n) => [sum.old.find((y) => y.n === n), sum.now.find((y) => y.n === n)]).filter(([a, b]) => a && b && !a.none && !b.none && !a.code && !b.code);
console.log(`answered both ways ${both.length}: right before ${both.filter((p) => p[0].ok).length}, now ${both.filter((p) => p[1].ok).length}`);
