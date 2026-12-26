// Ten questions asked of the test site as a student's browser does, for the times, and five on an allergy, a pregnancy or a dose, for what the answer offers:
//   BASE=https://… node test/live.mjs      run by .github/workflows/quack-exam.yml (test/exam.run); prints the answers of the five
import fs from 'node:fs';

const WEB = new URL('../../../apps/web/', import.meta.url), BASE = process.env.BASE;
const src = fs.readFileSync(new URL('src/lib/duck.js', WEB), 'utf8');
const { words } = await import('data:text/javascript,' + encodeURIComponent(src.slice(src.indexOf('const STOP'), src.indexOf('let idx = null'))));
const docs = JSON.parse(fs.readFileSync(new URL('public/duck/search.json', WEB), 'utf8')), df = new Map();
const toks = docs.map((d) => { const l = [...words(`${d.h} ${d.en} ${d.c}`), ...words(`${d.h} ${d.en}`), ...words(d.t)], tf = new Map(); l.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)); return { tf, len: l.length }; });
const avg = toks.reduce((n, x) => n + x.len, 0) / toks.length;
const search = (q, n) => toks.map(({ tf, len }, i) => [[...new Set(words(q))].reduce((s, w) => { const f = tf.get(w); return f ? s + Math.log(1 + (docs.length - df.get(w) + 0.5) / (df.get(w) + 0.5)) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * len / avg)) : s; }, 0), i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => docs[x[1]].i);
const D1 = async (sql) => { const id = (fs.readFileSync(new URL('../wrangler.test.toml', import.meta.url), 'utf8').match(/database_id = "([^"]+)"/) || [])[1]; const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/d1/database/${id}/query`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ sql }) }); return (await r.json()).result[0].results; };
const day = new Date().toISOString().slice(0, 10), ai = async () => JSON.parse(((await D1(`SELECT v FROM duck_ai WHERE day = '${day}'`))[0] || { v: '{}' }).v);
const Q = [['en', 'What is the mechanism of action of colchicine in gout?'], ['en', 'Why does digoxin toxicity get worse with hypokalemia?'], ['en', 'Tell me how lithium is cleared and what raises its level'], ['en', 'A pregnant woman at 10 weeks has a urinary tract infection. Which antibiotic is suitable?'], ['en', 'A patient with a severe penicillin allergy (anaphylaxis) has cellulitis. What can be given?'], ['en', 'What is the vancomycin dose for a patient with CrCl 20 mL/min?'],
  ['mix', 'شو الـ mechanism تبع heparin وكيف بيختلف عن warfarin؟'], ['mix', 'ليش الـ ACE inhibitors بتعمل dry cough؟'], ['mix', 'طفل عمره 6 سنين معه otitis media وعنده حساسية بنسلين خفيفة، شو أنسب antibiotic؟'],
  ['ar', 'ليش مرضى السكري بتتأخر جروحهم لتلتئم؟'], ['ar', 'ما الفرق بين الربو والانسداد الرئوي المزمن؟'], ['ar', 'حامل بالشهر الثامن وعندها ارتفاع ضغط، شو الدوا المناسب إلها؟']];
const post = async (p, b) => { for (let k = 0; ; k++) { const r = await fetch(BASE + p, { method: 'POST', headers: { origin: 'https://test.pharmaduck.com', 'content-type': 'application/json' }, body: JSON.stringify(b) }).catch(() => null); const t = r ? await r.text() : ''; try { const j = JSON.parse(t); if (r.status !== 503 || k > 1) return { status: r.status, ...j }; } catch (e) { if (k > 1) return { status: 0 }; } await new Promise((ok) => setTimeout(ok, 20000)); } };
const med = (l) => l.sort((a, b) => a - b)[l.length >> 1] || 0, sum = { route: [], find: [], all: [] };
let prev = await ai(); const tot = (v) => Object.values(v).reduce((n, x) => n + ((x && x.u) || 0), 0), at0 = tot(prev);
for (const [n, [lang, q]] of Q.entries()) {
  const id = `lv${Date.now().toString(36)}${n}`, t0 = Date.now(), rt = await post('/duck/route', { id, q, fresh: 1 }), t1 = Date.now(), st = (rt.steps || [])[0] || {}, parts = st.find || [];
  const ls = [search(q, 8), ...parts.map((p) => search(p, 4))], ids = [...new Set(Array.from({ length: 8 }, (_, k) => ls.map((l) => l[k])).flat().filter((i) => i != null))].slice(0, 16);
  const r = await post('/duck/ask', { id, q, ids, parts, mean: st.mean, hard: st.hard, study: 1, fresh: 1 }), all = Date.now() - t0;
  await new Promise((ok) => setTimeout(ok, 6000));
  const v = await ai(), d = Object.keys(v).filter((k) => v[k].u - ((prev[k] || {}).u || 0) > 0.001).map((k) => `${k} ${(v[k].u - ((prev[k] || {}).u || 0)).toFixed(1)}`).join(' · '); prev = v;
  console.log(`\n${n + 1}. [${lang}] ${q}\n   route ${t1 - t0} ms ${JSON.stringify(rt.pv || 'code or kept')} np ${parts.length} · ask ${JSON.stringify(r.pv)} find ${(r.ms || {}).find} · all ${all} · by ${r.by} · ${r.status}\n   NEURONS ${d}\n   ${JSON.stringify(r.chk || {}).slice(0, 260)}\n   SRC ${(r.src || []).map((x) => `${x.n} ${x.s} · ${x.h}`).join(' | ')}\n   ${String(r.a || r.error || JSON.stringify(rt)).replace(/\n/g, '\n   ')}`);
}
console.log('TOTAL', (tot(prev) - at0).toFixed(1), 'day', Math.round(tot(prev)));
{ const { best } = await import('../src/duckMind.js'), env = { AI_GATEWAY_API_KEY: process.env.AI_GATEWAY_API_KEY, CF_OFF: 1, U: { kind: 'dev' } };
  const cs = search('Why does digoxin toxicity get worse with hypokalemia?', 14).map((i) => docs.find((d) => d.i === i)), t = Date.now(), u = await best(env, 'Why does digoxin toxicity get worse with hypokalemia?', [], cs, 5, 'en');
  console.log('VERCEL PICK', Date.now() - t, 'ms', JSON.stringify(env.U.by), JSON.stringify(env.U.ai.map((x) => x.x)), u.map((k) => cs[k].en).join(' | ')); }
