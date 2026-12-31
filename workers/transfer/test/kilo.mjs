// The trial of Kilo's free models written from the student's browser (owner, 2026-12-31; apps/web/src/lib/duckKilo.js): the same steps as his page, the worker's
// prompt out, the model's text back through the same checks, on the dose questions of the fixed exam; «ours» is what he gets today with Kado's day full.
//   node test/kilo.mjs list                                 the free models, and whether a page of ours may ask
//   node test/kilo.mjs <from> <to> ours|<model id> …         run by .github/workflows/quack-exam.yml (test/exam.run)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const BASE = process.env.BASE || 'https://pharmaduck-transfer-test.pharmaduck.workers.dev', K = 'https://api.kilo.ai/api/gateway', FROM = 'https://test.pharmaduck.com';
if (process.argv[2] === 'list') {
  const j = await (await fetch(`${K}/models`)).json();
  console.log((j.data || j).filter((m) => /:free$/.test(m.id) || (m.pricing && +m.pricing.prompt === 0 && +m.pricing.completion === 0)).map((m) => `${m.id} · ${m.context_length} · ${String(m.description || '').replace(/\s+/g, ' ').slice(0, 160)}`).join('\n'));
  const o = await fetch(`${K}/chat/completions`, { method: 'OPTIONS', headers: { origin: FROM, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type' } });
  console.log('preflight', o.status, o.headers.get('access-control-allow-origin'), o.headers.get('access-control-allow-headers'));
  process.exit();
}
const WEB = fileURLToPath(new URL('../../../apps/web/', import.meta.url)), src = fs.readFileSync(path.join(WEB, 'src/lib/duck.js'), 'utf8');
const { words } = await import('data:text/javascript,' + encodeURIComponent(src.slice(src.indexOf('const STOP'), src.indexOf('let idx = null'))));
const docs = JSON.parse(fs.readFileSync(path.join(WEB, 'public/duck/search.json'), 'utf8')), df = new Map();
const toks = docs.map((d) => { const l = [...words(`${d.h} ${d.en} ${d.c}`), ...words(`${d.h} ${d.en}`), ...words(d.t)], tf = new Map(); l.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)); return { tf, len: l.length }; });
const avg = toks.reduce((n, x) => n + x.len, 0) / toks.length;
const search = (q, n) => toks.map(({ tf, len }, i) => [[...new Set(words(q))].reduce((s, w) => { const f = tf.get(w); return f ? s + Math.log(1 + (docs.length - df.get(w) + 0.5) / (df.get(w) + 0.5)) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * len / avg)) : s; }, 0), i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => docs[x[1]].i);
const post = async (p, b) => { try { const r = await fetch(BASE + p, { method: 'POST', headers: { origin: FROM, 'content-type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(110000) }); return { status: r.status, ...JSON.parse((await r.text()).trim().split('\n').pop()) }; } catch (e) { return { status: 0, error: e.message }; } };
const [, , from, to, ...models] = process.argv, Q = JSON.parse(fs.readFileSync(new URL('./fixed100.json', import.meta.url))).q;
for (let n = +from; n <= +to; n++) {
  const q = String([Q[n - 1][1]].flat()[0]), rt = await post('/duck/route', { id: `k${Date.now()}`, q, tk: 2, fresh: 1 }), st = (rt.steps || [])[0] || {}, parts = st.find || [];
  const ls = [search(q, 8), ...parts.map((p) => search(p, 4))], ids = [...new Set(Array.from({ length: 8 }, (_, k) => ls.map((l) => l[k])).flat().filter((i) => i != null))].slice(0, 16);
  const body = { q, ids, parts, mean: st.mean, hard: st.hard, study: 1, fresh: 1, tk: 2 };
  let out = `\n##### ${n} ${q}\nKEY: ${Q[n - 1][2]}`;
  for (const m of models) {
    const t0 = Date.now(), id = `k${t0}`;
    let r, ms = 0, raw = '', err = '';
    if (m === 'ours') r = await post('/duck/ask', { ...body, id });
    else {
      r = await post('/duck/ask', { ...body, id, bw: 1 });
      if (r.need) {
        const t1 = Date.now();
        try {
          const x = await fetch(`${K}/chat/completions`, { method: 'POST', headers: { origin: FROM, 'content-type': 'application/json' }, signal: AbortSignal.timeout(40000), body: JSON.stringify({ model: m, messages: [{ role: 'system', content: r.need.sys }, { role: 'user', content: r.need.prompt }], temperature: 0.2, max_tokens: r.need.max || 1800 }) }), t = await x.text();
          if (!x.ok) err = `${x.status} ${t.slice(0, 200)}`; else raw = String(((JSON.parse(t).choices || [{}])[0].message || {}).content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
        } catch (e) { err = e.message; }
        ms = Date.now() - t1;
        r = raw ? await post('/duck/ask', { ...body, id, bw: 1, wrote: raw, model: m }) : { error: err || 'empty' };
      } else r.by = `${r.by} (no model needed)`;
    }
    out += `\n--- ${m} · ${((Date.now() - t0) / 1000).toFixed(1)} s${ms ? ` (writing ${(ms / 1000).toFixed(1)} s)` : ''} · by ${r.by || ''} · ${r.steps ? r.steps.map((s) => s.do || s).join(', ') : ''} · ${(r.chk || {}).v || ''}\n${r.a || r.error}${raw && (r.a || '').slice(0, 80) !== raw.slice(0, 80) ? `\n   [raw] ${raw.slice(0, 500).replace(/\n/g, ' / ')}` : ''}`;
  }
  console.log(out);
}
