// Checks the «تدريب» data: bridge questions (chem-bridge.js), the R/S trainer lists (*-train.js) and the R/S values in the
// data files, and that every past question has its own review key (pdchem_review). Run: node scripts/check-train.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../apps/web/public/challenge/', import.meta.url).pathname;
const w = {};
for (const f of ['medchem-notes.js', 'medchem-past.js', 'medchem-data.js', 'medchem-train.js', 'organic-notes.js', 'organic-past.js', 'organic-data.js', 'organic-train.js',
  'organic2-notes.js', 'organic2-past.js', 'organic2-data.js', 'chem-bridge.js']) vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { window: w });
let bad = 0; const err = (m) => { bad++; console.log('ERROR', m); };
const S = { med: 'MED', org: 'ORG', org2: 'ORG2' };
const chs = (s) => new Set(w[`PD_${S[s]}_NOTES`].map((c) => c.id));

// bridge questions
const ids = new Set();
for (const b of w.PD_CHEM_BRIDGE) {
  if (ids.has(b.id)) err(b.id + ' duplicate id'); ids.add(b.id);
  if (!chs('med').has(b.med)) err(`${b.id}: unknown medicinal chapter ${b.med}`);
  if (!b.org || !S[b.org.s] || b.org.s === 'med' || !chs(b.org.s).has(b.org.ch)) err(`${b.id}: bad organic link`);
  if (!b.medl || !b.org.l) err(b.id + ': missing link label');
  if (!(b.c >= 0 && b.c < b.o.length) || b.o.length < 2) err(b.id + ': answer out of range');
  if (new Set(b.o).size !== b.o.length) err(b.id + ': repeated option');
  if (!b.q || !b.why) err(b.id + ': no question or explanation');
}

// R/S
for (const s of Object.keys(S)) {
  const mols = w[`PD_${S[s]}_MOLS`] || [], by = new Map(mols.map((m) => [m.id, m]));
  let n = 0;
  for (const m of mols) {
    if (!m.rs) continue;
    const el = m.el.split(' '), nb = el.map(() => new Set());
    for (let i = 0; i < m.b.length; i += 3) { nb[m.b[i]].add(m.b[i + 1]); nb[m.b[i + 1]].add(m.b[i]); }
    for (const c of m.rs) {
      n++;
      const [at, d, ...p] = c;
      if (d !== 'R' && d !== 'S') err(`${m.id}: bad descriptor ${d}`);
      if (p.length !== 4 || new Set(p).size !== 4 || p.some((x) => !nb[at].has(x))) err(`${m.id} atom ${at + 1}: priorities are not its 4 neighbours`);
      if (m.d2) err(`${m.id}: R/S on a flat (2D-only) model`);
    }
  }
  const T = w[`PD_${S[s]}_TRAIN`];
  for (const id of (T && T.rs) || []) { const m = by.get(id); if (!m) err(`${s} train: unknown molecule ${id}`); else if (!m.rs) err(`${s} train: ${id} has no R/S centre`); }
  console.log(`${s}: ${n} R/S centres, ${(T && T.rs || []).length} trainer molecules`);
}
// known values from the slides and the course
const rsOf = (s, id) => w[`PD_${S[s]}_MOLS`].find((m) => m.id === id).rs.map((c) => c[1]).sort().join('');
for (const [s, id, want] of [['med', 'benzylpenicillin', 'RRS'], ['med', 'cefalexin', 'RRR'], ['med', 'levofloxacin', 'S'], ['med', 'ethambutol', 'SS'], ['med', 'chloramphenicol', 'RR'],
  ['org', 'l-alanine', 'S'], ['org', 'd-lactic-acid', 'R'], ['org', 'l-tartaric-acid', 'RR'], ['org', 'meso-tartaric-acid', 'RS'], ['org', 's-carvone', 'S'], ['org', 'cholesterol', 'RRRRSSSS']]) {
  if (rsOf(s, id) !== want) err(`${s} ${id}: R/S ${rsOf(s, id)}, expected ${want}`);
}

// review keys: src + number must be unique per subject (also against the bridge ids, which use the prefix b)
for (const s of Object.keys(S)) {
  const k = new Set();
  for (const q of w[`PD_${S[s]}_PAST`]) { const key = 'p' + (q.src || 'a') + q.n; if (k.has(key)) err(`${s}: review key ${key} repeats`); k.add(key); }
}
console.log(`${w.PD_CHEM_BRIDGE.length} bridge questions`);
console.log(bad ? `${bad} problem(s)` : 'all good');
process.exit(bad ? 1 : 0);
