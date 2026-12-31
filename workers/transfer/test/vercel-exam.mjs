// «امتحان الفهم» (apps/web/src/lib/duckUnderstand.js) read by Vercel's small models as if Cloudflare's day were over, through the test
// worker's /duck/admin/vercel: which model reads the router's instructions well enough, and how fast (owner, 2026-12-26).
//   WORKER_URL=… PUSH_ADMIN_TOKEN=… node test/vercel-exam.mjs <model>[,<model>…] [every n-th]
// Each message costs one request of the $5 (about $0.0005 on Llama 3.1 8B, $0.00007 on Mistral Nemo): run it on a sample.
import { registerHooks } from 'node:module';

const LIB = new URL('../../../apps/web/src/lib/', import.meta.url).href;
registerHooks({ resolve: (s, c, next) => {
  if (!s.startsWith('@/lib/')) return next(s, c);
  const f = s.slice(6);
  if (/^duck(Tools|Deck|Prop|Hint|Understand)$/.test(f)) return { url: LIB + f + '.js', shortCircuit: true };
  return { url: 'data:text/javascript,' + encodeURIComponent('const f=()=>[];export { f as searchNotes, f as findChapter, f as wholeOf, f as placeOf, f as subjName, f as chapters, f as words, f as freshDes, f as lastInfo, f as coverLines, f as post, f as currentAccount }'), shortCircuit: true };
} });
const { EXAM, mark } = await import('@/lib/duckUnderstand'), { hintOf } = await import('@/lib/duckHint');
const models = (process.argv[2] || 'meta/llama-3.1-8b').split(','), step = +process.argv[3] || 1;
const list = EXAM.filter((_, k) => k % step === 0), gap = +process.env.VG_GAP || 13000, nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
for (const model of models) {
  let right = 0, ms = 0, lost = 0;
  const wrong = [];
  for (const row of list) {
    await nap(gap);   // the free tier allows a few requests a model at a time
    const o = row[2] || {};
    const r = await fetch(`${process.env.WORKER_URL}/duck/admin/vercel`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.PUSH_ADMIN_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, exam: { q: row[0], h: o.h, cards: o.cards, file: o.file, hint: hintOf(row[0]) || undefined, how: o.set || undefined } }) }).then((x) => x.json()).catch((e) => ({ why: String(e) }));
    ms += r.ms || 0;
    if (r.by !== 'vercel') lost++;
    const m = mark(row, r.out);
    if (m.ok) right++; else wrong.push(`${row[0].slice(0, 50)} → ${m.got} (want ${row[1]})${r.by !== 'vercel' ? ` [${String(r.why || 'no reply').slice(0, 260)}]` : ''}`);
  }
  console.log(`${model}: ${right} of ${list.length} right · ${Math.round(ms / list.length)} ms a message · ${lost} not answered by Vercel`);
  wrong.forEach((w) => console.log('  ✗ ' + w));
}
