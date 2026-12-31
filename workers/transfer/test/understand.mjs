// «امتحان الفهم» before and after a change to the router, in one run: the messages of lib/duckUnderstand.js read by the code of an older commit and by
// this one (route() itself, no counts and no D1). A request both send alike is asked once, so only what the change does can differ.
//   node test/understand.mjs <old commit>[,every n-th] [usual|out]   in GitHub Actions (quack-exam.yml); `out` = Cloudflare played as used up, which costs no neurons
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { registerHooks } from 'node:module';
import { aiProxy } from './ai.mjs';

const LIB = new URL('../../../apps/web/src/lib/', import.meta.url).href;
registerHooks({ resolve: (s, c, next) => {
  if (!s.startsWith('@/lib/')) return next(s, c);
  const f = s.slice(6);
  if (/^duck(Tools|Deck|Prop|Hint|Understand)$/.test(f)) return { url: LIB + f + '.js', shortCircuit: true };
  // the rest of the browser's code is not needed for the keyword rules
  return { url: 'data:text/javascript,' + encodeURIComponent('const f=()=>[];export { f as searchNotes, f as broad, f as findChapter, f as wholeOf, f as placeOf, f as subjName, f as chapters, f as words, f as ownWords, f as freshDes, f as lastInfo, f as coverLines, f as post, f as currentAccount }'), shortCircuit: true };
} });
const { EXAM, mark } = await import('@/lib/duckUnderstand'), { hintOf } = await import('@/lib/duckHint');
const [old, step] = (process.argv[2] || '').split(',');
const list = EXAM.filter((_, k) => k % (+step || 1) === 0).map((r) => ({ r, hint: hintOf(r[0]) || undefined }));
if (!old) { console.log(`${list.length} messages, ${list.filter((x) => x.hint).length} with a hint`); process.exit(); }

const OLD = '/tmp/quack-old';
execSync(`git fetch -q --depth=1 origin ${old} && git worktree add -f ${OLD} ${old}`, { stdio: 'ignore' });
const load = async (dir) => {
  fs.writeFileSync(`${dir}/src/duck.exam.js`, fs.readFileSync(`${dir}/src/duck.js`, 'utf8') + '\nexport { routeSmart };\n');
  return { smart: (await import(`${dir}/src/duck.exam.js`)).routeSmart, route: (await import(`${dir}/src/duckRoute.js`)).route };
};
const HERE = new URL('..', import.meta.url).pathname.replace(/\/$/, ''), was = await load(`${OLD}/workers/transfer`), is = await load(HERE);
const net = globalThis.fetch, memo = new Map(), nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
let google = {};
globalThis.fetch = async (u, o = {}) => {
  if (!/generativelanguage/.test(String(u))) return net(u, o);
  const k = String(u) + (o.body || '');
  if (memo.has(k)) return new Response(memo.get(k));
  const r = await net(u, o), t = await r.text();
  if (o.body) { const m = String(u).match(/models\/([^:]+)/)[1]; google[`${m} ${r.status}`] = (google[`${m} ${r.status}`] || 0) + 1; }
  if (r.ok) memo.set(k, t);
  return new Response(t, { status: r.status });
};
const { run, stop } = await aiProxy(); let neurons = 0, out = false;
const AI = { run: async (m, b) => { if (out) throw new Error('4006: you have used up your daily free allocation'); const k = m + JSON.stringify(b); if (!memo.has(k)) { const r = await run(m, b); neurons += (r.usage || {}).neurons || 0; memo.set(k, r); } return memo.get(k); } };
const DB = { prepare: () => { const o = { bind: () => o, first: async () => ({ n: 1 }), run: async () => ({}), all: async () => ({ results: [] }) }; return o; }, batch: async () => [] };
globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
const read = async (S, [q, , o = {}], hint) => {
  const why = [], at = Date.now(), env = { ...process.env, AI, DB, U: { kind: 'dev' } };
  const x = (await S.route({ q, h: o.h, cards: o.cards, file: o.file, hint, how: o.set, id: 'exam' }, env, Date.now(), async () => 1, S.smart(env, new Date().toISOString().slice(0, 10), why, 'rt:'), null, { exam: 1, why }))[1];
  return { x, ms: Date.now() - at };
};
const score = (row, hint, x) => { const plain = x.out && x.out.sure !== 2 && x.out.steps && x.out.steps.length === 1 && x.out.steps[0].do === 'answer'; return mark(row, plain && hint ? { steps: [{ do: hint }] } : x.out); };
for (const mode of process.argv[3] ? [process.argv[3]] : ['usual', 'out']) {
  out = mode === 'out'; google = {};
  const sum = {};
  for (const { r, hint } of list) for (const [name, S] of [['before', was], ['after', is]]) {
    const s = sum[name] ||= { ok: 0, smart: 0, alone: 0, ms: [], bad: [] };
    let g = await read(S, r, hint);
    // a minute's limit is waited for: it is the reading that is measured
    for (let k = 0; k < 2 && g.x.need && !g.x.smart; k++) { await nap(Math.min(60000, (g.x.wait || 20000) + 1000)); g = await read(S, r, hint); }
    const m = score(r, hint, g.x);
    if (m.ok) s.ok++; else s.bad.push(`${r[0].slice(0, 60)} → ${m.got}`);
    if (g.x.smart) s.smart++; else if (g.x.need) s.alone++;
    s.ms.push(g.ms);
    // two Gemmas of 16K tokens a minute, and Google's own limits
    await nap(name === 'after' ? (out ? 11000 : 3000) : 0);
  }
  for (const [name, s] of Object.entries(sum)) console.log(`${mode} · ${name}: right ${s.ok} of ${list.length} · confirmed ${s.smart} · not confirmed ${s.alone}${name === 'after' ? ` · median ${s.ms.sort((a, b) => a - b)[s.ms.length >> 1]} ms` : ''}\n   ${s.bad.join('\n   ')}`);
  console.log(`${mode} · neurons ${Math.round(neurons)} · Google: ${JSON.stringify(google)}`);
}
stop(); process.exit();
