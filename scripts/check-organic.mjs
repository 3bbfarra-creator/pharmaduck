// Checks the الكيمياء العضوية data and the links between the two chemistry pages: node scripts/check-organic.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../apps/web/public/challenge/', import.meta.url).pathname;
const w = {};
for (const f of ['organic-notes.js', 'organic-past.js', 'medchem-notes.js']) vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { window: w });
let bad = 0; const err = (m) => { bad++; console.log('ERROR', m); };
const N = w.PD_ORG_NOTES, P = w.PD_ORG_PAST, MN = w.PD_MED_NOTES;
const ids = new Set(N.map((c) => c.id).concat(['basics'])), mids = new Set(MN.map((c) => c.id));
for (const c of N) {
  for (const x of c.secs) { if (!x.pts.length) err(c.id + ' empty section'); if (x.sl[0] < c.sl[0] || x.sl[x.sl.length - 1] > c.sl[1]) err(`${c.id}: ${x.h} slides outside chapter`); }
  for (const g of c.go || []) if (g.s !== 'med' || !mids.has(g.ch)) err(`${c.id}: bad link ${g.s}:${g.ch}`);
}
for (const c of MN) for (const g of c.go || []) if (g.s !== 'org' || !ids.has(g.ch) || g.ch === 'basics') err(`med ${c.id}: bad link ${g.s}:${g.ch}`);
const seen = new Map(), num = new Set();
for (const q of P) {
  const t = q.src + q.n;
  if (num.has(t)) err(t + ' duplicate number'); num.add(t);
  if (!w.PD_ORG_PAST_SRC[q.src]) err(t + ' unknown source');
  if (!ids.has(q.ch)) err(t + ' unknown chapter ' + q.ch);
  if (!(q.c >= 0 && q.c < q.o.length)) err(t + ' answer out of range');
  if (!q.why) err(t + ' no explanation');
  if (q.sl.some((x) => x < 3 || x > 246)) err(t + ' slide out of range');
  const k = q.q.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (seen.has(k)) err(`${t} repeats ${seen.get(k)}`); seen.set(k, t);
}
console.log(`${N.length} chapters · ${P.length} questions (${P.filter((q) => q.chk).length} to check) · ` + [...ids].map((i) => i + ':' + P.filter((q) => q.ch === i).length).join(' '));
process.exit(bad ? 1 : 0);
