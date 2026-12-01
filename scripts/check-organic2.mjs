// Checks the الكيمياء العضوية (2) data, its exam pictures and the links with medicinal chemistry: node scripts/check-organic2.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../apps/web/public/challenge/', import.meta.url).pathname;
const w = {};
for (const f of ['organic2-notes.js', 'organic2-past.js', 'medchem-notes.js', 'organic2-data.js', 'organic2-quiz.js']) vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { window: w });
let bad = 0; const err = (m) => { bad++; console.log('ERROR', m); };
const N = w.PD_ORG2_NOTES, P = w.PD_ORG2_PAST, MN = w.PD_MED_NOTES;
const ids = new Set(N.map((c) => c.id).concat(['basics'])), mids = new Set(MN.map((c) => c.id));
for (const c of N) {
  if (c.sl[0] < 1 || c.sl[1] > 324) err(c.id + ' chapter outside the 324 slides');
  for (const x of c.secs) { if (!x.pts.length) err(c.id + ' empty section'); if (x.sl[0] < c.sl[0] || x.sl[x.sl.length - 1] > c.sl[1]) err(`${c.id}: ${x.h} slides outside chapter`); }
  for (const g of c.go || []) if (g.s !== 'med' || !mids.has(g.ch)) err(`${c.id}: bad link ${g.s}:${g.ch}`);
}
for (const c of MN) for (const g of c.go || []) if (g.s === 'org2' && (!ids.has(g.ch) || g.ch === 'basics')) err(`med ${c.id}: bad link org2:${g.ch}`);
const seen = new Map(), num = new Set();
for (const q of P) {
  const t = q.src + q.n;
  if (num.has(t)) err(t + ' duplicate number'); num.add(t);
  if (!w.PD_ORG2_PAST_SRC[q.src]) err(t + ' unknown source');
  if (!ids.has(q.ch)) err(t + ' unknown chapter ' + q.ch);
  if (!(q.c >= 0 && q.c < q.o.length)) err(t + ' answer out of range');
  if (!q.why) err(t + ' no explanation');
  if (q.sl.some((x) => x < 1 || x > 324)) err(t + ' slide out of range');
  if (q.pic && !fs.existsSync(dir + q.pic.replace('/challenge/', ''))) err(t + ' missing picture ' + q.pic);
  if (/\*\*/.test(q.why + (q.chk || ''))) err(t + ' ** shows as text in explanations');
  const k = q.q.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (seen.has(k)) err(`${t} repeats ${seen.get(k)}`); seen.set(k, t);
}
// 3D section: molecules, their chapters, part labels, comparison questions
const M = w.PD_ORG2_MOLS, byId = new Map(M.map((m) => [m.id, m])), fams = new Set(w.PD_ORG2_FAMS.map(([k]) => k)), F = w.PD_ORG2_FEAT;
for (const f of fams) if (!ids.has(f)) err('tab ' + f + ' is not a chapter');
for (const m of M) {
  if (!fams.has(m.fam)) err(m.id + ' unknown tab ' + m.fam);
  if (!m.g) err(m.id + ' has no 2D drawing');
  for (const pid of Object.keys(m.p)) if (!F[pid]) err(`${m.id}: part ${pid} has no label in organic2-quiz.js`);
}
for (const c of N) for (const id of c.mols) if (!byId.has(id)) err(`${c.id}: unknown molecule ${id}`);
for (const k of Object.keys(w.PD_ORG2_OVR)) { const [mid, pid] = k.split(':'); if (!byId.has(mid) || !byId.get(mid).p[pid]) err('OVR ' + k + ' matches nothing'); }
for (const q of w.PD_ORG2_PAIRS) {
  const t = q.a + '/' + q.b;
  if (!byId.has(q.a) || !byId.has(q.b)) err(t + ' unknown molecule');
  if (!(q.c >= 0 && q.c < q.o.length) || !q.why) err(t + ' bad answer');
  for (const [s, pids] of Object.entries(q.hl || {})) for (const pid of pids) if (!(byId.get(q[s]) || { p: {} }).p[pid]) err(`${t}: ${pid} not on ${q[s]}`);
}
console.log(`${M.length} molecules · ${Object.keys(F).length} parts · ${w.PD_ORG2_PAIRS.length} pairs`);
const pics = fs.readdirSync(dir + 'organic2-pics'), used = new Set(P.map((q) => q.pic).filter(Boolean).map((p) => p.split('/').pop()));
for (const f of pics) if (!used.has(f)) err('unused picture ' + f);
console.log(`${N.length} chapters · ${P.length} questions (${P.filter((q) => q.chk).length} to check, ${used.size} with a picture) · ` + [...ids].map((i) => i + ':' + P.filter((q) => q.ch === i).length).join(' '));
process.exit(bad ? 1 : 0);
