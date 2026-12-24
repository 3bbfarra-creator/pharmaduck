// TEMPORARY, never merged: where a question's time goes, with every model free (A) and with the small allowances used up (B, only pretended)
import fs from 'node:fs';
import { EXAM, mark } from '../../../apps/web/src/lib/duckUnderstand.js';
const WEB = new URL('../../../apps/web/', import.meta.url), src = fs.readFileSync(new URL('src/lib/duck.js', WEB), 'utf8');
const { words } = await import('data:text/javascript,' + encodeURIComponent(src.slice(src.indexOf('const STOP'), src.indexOf('let idx = null'))));
const docs = JSON.parse(fs.readFileSync(new URL('public/duck/search.json', WEB), 'utf8')), df = new Map();
const toks = docs.map((d) => { const l = [...words(`${d.h} ${d.en} ${d.c}`), ...words(`${d.h} ${d.en}`), ...words(d.t)], tf = new Map(); l.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)); return { tf, len: l.length }; });
const avg = toks.reduce((n, x) => n + x.len, 0) / toks.length;
const search = (q, n) => toks.map(({ tf, len }, i) => [[...new Set(words(q))].reduce((s, w) => { const f = tf.get(w); return f ? s + Math.log(1 + (docs.length - df.get(w) + 0.5) / (df.get(w) + 0.5)) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * len / avg)) : s; }, 0), i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => docs[x[1]].i);

const DRAIN = ['gemini2', 'gemini36', 'gemini3p', 'hydrogen', 'helium', 'groq', 'groq2', 'qwen', 'openrouter', 'openrouter2', 'clod', 'glyph', 'beam'];
const mcq = (q, ...o) => `${q}\n${o.map((x, k) => `${'ABCD'[k]}) ${x}`).join('\n')}`;
const A = [
  ['easy', 'ليش الـ loop diuretics بتنزل البوتاسيوم؟'],
  ['risk', 'قديش الجرعة القصوى للـ paracetamol لمريض كبده تعبان؟'],
  ['two', 'كيف بيشتغل الـ omeprazole وشو أعراضه الجانبية؟'],
  ['hard', mcq('A 70-year-old man on prednisone for COPD is treated with levofloxacin for pneumonia and suddenly feels a snap and pain at the back of his ankle. What happened?', 'Achilles tendon rupture caused by the quinolone', 'Gout attack', 'DVT', 'Hypokalemic cramp'), 'A'],
  ['easy', 'what is the mechanism of action of metformin?'],
  ['risk', 'وحدة حامل بالشهر الرابع معها UTI، شو المضاد المناسب إلها؟'],
  ['easy', 'شو الفرق بين الـ zero-order والـ first-order elimination؟'],
  ['hard', mcq('A Phase II study in 200 patients shows a clear benefit. Why is this not enough to prove efficacy?', 'The study is too small; efficacy must be confirmed in thousands of patients in Phase III', 'Phase II does not measure efficacy at all', 'Phase II uses only healthy volunteers', 'Efficacy is proven in Phase 0'), 'A'],
  ['two', 'شو هو الـ emulsion وكيف بنمنع الـ cracking فيه؟'],
  ['easy', 'شو أعراض نقص فيتامين د؟'],
];
const B = [
  ['easy', 'ليش الـ ACE inhibitors بتعمل سعلة ناشفة؟'],
  ['risk', 'قديش جرعة الـ enoxaparin لمريض كلاه تعبانة؟'],
  ['two', 'كيف بيشتغل الـ spironolactone وشو أعراضه الجانبية؟'],
  ['hard', mcq('A patient has recurrent bloody diarrhea with mucus and lower abdominal cramps eased by defecation; colonoscopy shows continuous lesions from the rectum upward. Most likely:', 'Crohn disease', 'Ulcerative colitis', 'Microscopic colitis', 'Peptic ulcer'), 'B'],
  ['easy', 'what is the mechanism of action of allopurinol?'],
  ['risk', 'مريضة صار معها anaphylaxis من البنسلين قبل، ومعها هلأ التهاب حلق بكتيري، شو المضاد المناسب إلها؟'],
  ['easy', 'شو الفرق بين الـ competitive والـ noncompetitive antagonist؟'],
  ['hard', mcq('Compound X (Kd 10 nM, 40 heavy atoms) and compound Y (Kd 1 μM, 15 heavy atoms). Which statement fits ligand efficiency?', 'Y can have higher LE despite lower potency, because it is much smaller', 'X always has higher LE because it is more potent', 'LE cannot compare them', 'LE depends only on molecular weight'), 'A'],
  ['two', 'شو هو الـ suspension وكيف بنمنع الـ caking فيه؟'],
  ['easy', 'شو أعراض فقر الدم بنقص الحديد؟'],
];
let spent = 0;
const wait = (s) => new Promise((ok) => setTimeout(ok, s * 1000)), out = (k, o) => console.log(`${k} ${JSON.stringify(o)}`);
async function post(path, b) {
  const t0 = Date.now(), r = await fetch(process.env.BASE + path, { method: 'POST', headers: { origin: 'https://test.pharmaduck.com', 'content-type': 'application/json' }, body: JSON.stringify({ ...b, probe: process.env.KEY, token: undefined }) });
  let j, st = r.status, first = 0;
  if (/ndjson/.test(r.headers.get('content-type') || '')) {
    let buf = ''; const dec = new TextDecoder();
    for await (const c of r.body) { buf += dec.decode(c, { stream: true }); const l = buf.split('\n'); buf = l.pop(); for (const x of l) if (x.trim()) { const y = JSON.parse(x); if (y.r) { st = y.s; j = y.r; } else if (!first && (y.d || y.t)) first = Date.now() - t0; } }
    if (buf.trim()) { const y = JSON.parse(buf); if (y.r) { st = y.s; j = y.r; } }
  } else { const t = await r.text(); try { j = JSON.parse(t); } catch { j = { error: t.slice(0, 120) }; } }
  j = j || { error: 'cut' };
  if (!j.probe) { out('NOPROBE', { path, st, e: j.error }); process.exit(); }   // another deploy took the worker over
  const u = j.probe.ai.reduce((s, x) => s + (x.u || (x.i * 4119 + x.o * 34868) / 1e6), 0); spent += u;
  if (spent > 880) { out('STOP', { spent }); process.exit(); }
  return { ...j, parts_ms: j.ms, st, first, ms: Date.now() - t0 };
}
async function one(state, kind, q, right) {
  const id = `lat${Date.now().toString(36)}`, drain = state === 'B' ? DRAIN : [], s0 = spent;
  const r = await post('/duck/route', { id, q, fresh: 1, drain }), st = (r.steps || [])[0] || {}, parts = st.find || [];
  const ls = [search(st.mean ? (q.length > 80 ? q + ' ' : '') + st.mean : q, 8), ...parts.map((p) => search(p, 4))], ids = [...new Set(Array.from({ length: 8 }, (_, k) => ls.map((l) => l[k])).flat().filter((i) => i != null))].slice(0, 16);
  const a = await post('/duck/ask', { id, q, ids, parts: parts.length ? parts : undefined, mean: st.mean, hard: st.hard, study: st.study || 1, check: st.teach, fresh: 1, live: 1, drain, tk: 1 });
  out('Q', { state, kind, q: q.slice(0, 90), right, route: { ms: r.ms, do: r.say ? 'say' : st.do, sure: r.sure, hard: st.hard, parts: parts.length, ev: r.probe.ev, ai: r.probe.ai },
    st: a.st, by: a.by, err: a.error, total: r.ms + a.ms, ask: a.ms, first: a.first ? r.ms + a.first : 0, parts_ms: a.parts_ms, steps: a.steps, why: a.why, ran: a.probe.ran, ev: a.probe.ev, srv: a.probe.ms, ai: a.probe.ai, tk: a.tk, v: a.chk && a.chk.v, ver: a.chk && a.chk.ver, unrev: a.chk && a.chk.unrev, n: +(spent - s0).toFixed(1) });
  out('ANS', { q: q.slice(0, 40), a: a.a, src: (a.src || []).map((x) => x.h).slice(0, 8) });
}
async function understand() {
  const ar = EXAM.filter((x) => /[\u0600-\u06FF]/.test(x[0])), l = [5, 11, 15, 18, 19, 25, 31, 35, 45, 54, 57, 62, 68, 77, 81, 84, 88, 93, 102, 115].map((k) => ar[k]);
  let ok = 0; const t = [];
  for (const x of l) {
    const [q, want, o = {}] = x, r = await post('/duck/rtest', { q, h: o.h, cards: o.cards, how: o.set, file: o.file }), m = mark(x, r.out);
    ok += m.ok ? 1 : 0; t.push(r.ms);
    out('R', { ok: !!m.ok, ms: r.ms, q, want, got: m.got, small: r.first, smart: r.smart, need: r.need, why: r.why, ev: r.probe.ev, out: r.out });
    await wait(4);
  }
  t.sort((a, b) => a - b); out('ROUTER', { ok, of: l.length, median: t[10], slowest: t[19] });
}
const run = process.argv.slice(2);
for (const w of run) {
  if (w === 'smoke') { await one('A', ...A[1]); await one('B', ...B[0]); const x = await post('/duck/rtest', { q: 'مرحبا' }); out('R', { ms: x.ms, out: x.out, first: x.first, ev: x.probe.ev }); }
  if (w === 'A' || w === 'B') { for (const x of w === 'A' ? A : B) { await one(w, ...x); await wait(20); } await wait(45); }
  if (w === 'R') await understand();
}
out('SPENT', { neurons: +spent.toFixed(0) });
