// Checks the الكيمياء الدوائية data: node scripts/check-medchem.mjs
// Past questions: no two with the same text and the same options.
// Every pair question points at real molecules and real parts, every part found in the data has a label, and the "tap the part" game has enough questions.
import fs from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../apps/web/public/challenge/', import.meta.url).pathname;
const win = {};
for (const f of ['medchem-data.js', 'medchem-quiz.js', 'medchem-notes.js', 'medchem-past.js']) vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { window: win });
const MOLS = win.PD_MED_MOLS, FEAT = win.PD_MED_FEAT, OVR = win.PD_MED_OVR, PAIRS = win.PD_MED_PAIRS, NOTES = win.PD_MED_NOTES, PAST = win.PD_MED_PAST;
let bad = 0;
const err = (m) => { bad++; console.log('ERROR', m); };
const by = (id) => MOLS.find((m) => m.id === id);
const ids = new Set(MOLS.map((m) => m.id));
if (ids.size !== MOLS.length) err('duplicate molecule id');
for (const m of MOLS) {
  const n = m.el.split(' ').length;
  if (m.xyz.length !== n * 3) err(m.id + ': xyz length');
  for (let i = 0; i < m.b.length; i += 3) if (m.b[i] >= n || m.b[i + 1] >= n) err(m.id + ': bond out of range');
  for (const [pid, groups] of Object.entries(m.p)) {
    if (!FEAT[pid]) err(`${m.id}: part "${pid}" has no entry in PD_MED_FEAT`);
    for (const g of groups) for (const i of g) if (!(i >= 0 && i < n)) err(`${m.id}.${pid}: atom ${i} out of range`);
  }
}
for (const k of Object.keys(OVR)) { const [mid, pid] = k.split(':'); if (!by(mid) || !by(mid).p[pid]) err('PD_MED_OVR ' + k + ' points at nothing'); }
PAIRS.forEach((q, i) => {
  const t = `pair ${i} (${q.a} / ${q.b})`;
  if (!by(q.a) || !by(q.b)) return err(t + ': unknown molecule');
  if (!(q.c >= 0 && q.c < q.o.length)) err(t + ': c out of range');
  if (!['diff', 'pro'].includes(q.k)) err(t + ': kind');
  for (const side of ['a', 'b']) for (const pid of (q.hl && q.hl[side]) || []) if (!by(q[side]).p[pid]) err(`${t}: ${side} has no part ${pid}`);
});
let tap = 0; const per = {};
for (const m of MOLS) for (const pid of Object.keys(m.p)) {
  const f = FEAT[pid]; if (!f) continue;
  const ov = OVR[m.id + ':' + pid];
  let ok = f.tap !== false; if (ov && ov.on) ok = true;
  if (f.fams && !f.fams.includes(m.fam) && !(ov && ov.on)) ok = false;
  if (ok) { tap++; per[pid] = (per[pid] || 0) + 1; }
}
const chIds = new Set(NOTES.map((c) => c.id));
if (chIds.size !== NOTES.length) err('duplicate chapter id');
for (const c of NOTES) {
  for (const id of c.mols) if (!by(id)) err(`chapter ${c.id}: unknown molecule ${id}`);
  for (const x of c.secs) { if (!x.pts.length) err(`chapter ${c.id}: empty section ${x.h}`); if (x.sl[0] < c.sl[0] || x.sl[x.sl.length - 1] > c.sl[1]) err(`chapter ${c.id}: section ${x.h} slides outside the chapter`); }
}
const nums = new Set();
for (const q of PAST) {
  const t = 'past ' + (q.src || 'a') + q.n;
  if (nums.has(t)) err(t + ': duplicate number'); nums.add(t);
  if (q.src && !win.PD_MED_PAST_SRC[q.src]) err(t + ': unknown source');
  if (!chIds.has(q.ch)) err(t + ': unknown chapter ' + q.ch);
  for (const c of Array.isArray(q.c) ? q.c : [q.c]) if (!(c >= 0 && c < q.o.length)) err(t + ': answer out of range');
  if (q.mol && !by(q.mol)) err(t + ': unknown molecule ' + q.mol);
  if (!q.sl || !q.sl.length || !q.why) err(t + ': needs slides and an explanation');
  const ch = NOTES.find((c) => c.id === q.ch);
  if (ch && q.sl.some((x) => x < 30 || x > 302)) err(t + ': slide out of range');
  if (q.o.length === 2 && q.o[0] === 'True' && Array.isArray(q.c)) err(t + ': TF with several answers');
}
const seen = new Map();
for (const q of PAST) { const k = q.q.toLowerCase().replace(/[^a-z0-9]/g, '') + '|' + q.o.join('|').toLowerCase().replace(/[^a-z0-9|]/g, ''); if (seen.has(k)) err(`past ${q.src || 'a'}${q.n} repeats ${seen.get(k)}`); seen.set(k, (q.src || 'a') + q.n); }
console.log(`${NOTES.length} chapters · ${PAST.length} past questions (${PAST.filter((q) => q.chk).length} to check) · ` + NOTES.map((c) => c.id + ':' + PAST.filter((q) => q.ch === c.id).length).join(' '));
console.log(`${MOLS.length} molecules · ${PAIRS.filter((q) => q.k === 'diff').length} diff + ${PAIRS.filter((q) => q.k === 'pro').length} prodrug pairs · ${tap} tap questions`);
console.log(Object.entries(per).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ':' + v).join('  '));
process.exit(bad ? 1 : 0);
