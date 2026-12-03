// Checks the «تدريب» data: bridge questions (chem-bridge.js), the R/S trainer lists (*-train.js) and the R/S values in the
// data files, that every past question has its own review key (pdchem_review), and (2026-12-01) the reaction map, «حوّل الجزيء»
// problems and mechanisms of organic-train.js / organic2-train.js (made by scripts/pack-train.py, which checks the chemistry with
// RDKit; here: links, chapters, drawings, arrow atoms). Run: node scripts/check-train.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../apps/web/public/challenge/', import.meta.url).pathname;
const w = {};
for (const f of ['medchem-notes.js', 'medchem-past.js', 'medchem-data.js', 'medchem-train.js', 'organic-notes.js', 'organic-past.js', 'organic-data.js', 'organic-train.js',
  'organic2-notes.js', 'organic2-past.js', 'organic2-data.js', 'organic2-train.js',
  'medchem2-notes.js', 'medchem2-past.js', 'medchem2-data.js', 'medchem2-quiz.js', 'medchem2-train.js', 'chem-bridge.js']) vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { window: w });
let bad = 0; const err = (m) => { bad++; console.log('ERROR', m); };
const S = { med: 'MED', med2: 'MED2', org: 'ORG', org2: 'ORG2' };
const chs = (s) => new Set(w[`PD_${S[s]}_NOTES`].map((c) => c.id));

// bridge questions
const ids = new Set();
for (const b of w.PD_CHEM_BRIDGE) {
  if (ids.has(b.id)) err(b.id + ' duplicate id'); ids.add(b.id);
  const ms = b.ms || 'med';   // 2026-12-02: 'med' (الطبية 1) or 'med2' (الطبية 2)
  if (ms !== 'med' && ms !== 'med2') err(`${b.id}: unknown medicinal page ${ms}`);
  else if (!chs(ms).has(b.med)) err(`${b.id}: unknown chapter ${b.med} in ${ms}`);
  if (!b.org || !S[b.org.s] || b.org.s.slice(0, 3) === 'med' || !chs(b.org.s).has(b.org.ch)) err(`${b.id}: bad organic link`);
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

// reaction map, problems, mechanisms
for (const s of ['org', 'org2']) {
  const T = w[`PD_${S[s]}_TRAIN`], C = chs(s), N = new Map(T.nodes.map((n) => [n.id, n])), E = new Map(T.edges.map((e) => [e.id, e]));
  const M = new Map(T.mechs.map((m) => [m.id, m]));
  if (N.size !== T.nodes.length || E.size !== T.edges.length || M.size !== T.mechs.length) err(`${s}: repeated id`);
  const mol = (id, where) => { const m = T.mols[id]; if (!m || !m.g || !m.d2) err(`${s} ${where}: no drawing ${id}`); return m; };
  for (const n of T.nodes) { if (!C.has(n.ch)) err(`${s} node ${n.id}: unknown chapter ${n.ch}`); mol(n.mol, n.id); }
  for (const e of T.edges) {
    if (!N.has(e.a) || !N.has(e.b)) err(`${s} edge ${e.id}: unknown molecule`);
    if (!C.has(e.ch)) err(`${s} edge ${e.id}: unknown chapter ${e.ch}`);
    if (e.m && !M.has(e.m)) err(`${s} edge ${e.id}: unknown mechanism ${e.m}`);
    if (!e.r || !e.t) err(`${s} edge ${e.id}: no reagent or note`);
  }
  if (new Set(T.edges.map((e) => e.ch)).size < 3) err(`${s}: map covers fewer than 3 chapters`);
  for (const p of T.probs) {
    let at = p.a;
    for (const id of p.s) { const e = E.get(id); if (!e) { err(`${s} ${p.id}: unknown step ${id}`); break; } if (e.a !== at) err(`${s} ${p.id}: step ${id} starts at ${e.a}, not ${at}`); at = e.b; }
    if (at !== p.b) err(`${s} ${p.id}: ends at ${at}, not ${p.b}`);
  }
  for (const m of T.mechs) {
    if (!C.has(m.ch)) err(`${s} mech ${m.id}: unknown chapter ${m.ch}`);
    m.steps.forEach((st, i) => {
      const d = mol(st.mol, m.id), nh = d.g.xy.length / 2;
      for (const a of st.ar) {
        if (a.length !== 5) err(`${s} ${m.id} step ${i + 1}: bad arrow`);
        if (a.slice(0, 4).some((x) => x < -1 || x >= nh) || a[0] < 0 || a[2] < 0) err(`${s} ${m.id} step ${i + 1}: arrow atom not drawn`);
      }
      if (!st.ar.length && i < m.steps.length - 1) err(`${s} ${m.id} step ${i + 1}: no arrows before the last step`);
    });
  }
  console.log(`${s}: ${T.nodes.length} molecules, ${T.edges.length} reactions, ${T.probs.length} problems, ${T.mechs.length} mechanisms`);
}

// مختبر SAR (medchem-train.js, medchem2-train.js): drugs exist, properties known, the parts that light up exist on the molecule
for (const s of ['med', 'med2']) {
  const SAR = w[`PD_${S[s]}_TRAIN`].sar, by = new Map(w[`PD_${S[s]}_MOLS`].map((m) => [m.id, m]));
  let n = 0;
  for (const d of SAR.drugs) {
    const m = by.get(d.id);
    if (!m || !m.g) { err(`sar: no drawing for ${d.id}`); continue; }
    if (!SAR.fams.some((f) => f[0] === d.fam)) err(`sar ${d.id}: unknown family ${d.fam}`);
    for (const [k, [v, why, parts]] of Object.entries(d.k)) {
      n++;
      if (!SAR.props[k]) err(`sar ${d.id}: unknown property ${k}`);
      if (k === 'gen' ? !(v >= 1 && v <= 5) : v !== 0 && v !== 1) err(`sar ${d.id} ${k}: bad value ${v}`);
      if (!why) err(`sar ${d.id} ${k}: no explanation`);
      for (const p of parts) if (!m.p[p]) err(`sar ${d.id} ${k}: part ${p} not on the molecule`);
    }
  }
  console.log(`${s} sar: ${SAR.drugs.length} drugs, ${n} questions`);
}

// الطبية (2): the key parts have a text, the OVR and pair links point at parts the molecule really has
{
  const M = w.PD_MED2_MOLS, F = w.PD_MED2_FEAT, by = new Map(M.map((m) => [m.id, m]));
  const used = new Set(M.flatMap((m) => Object.keys(m.p)));
  for (const k of used) if (!F[k]) err(`med2: part ${k} has no text in PD_MED2_FEAT`);
  for (const k of Object.keys(F)) if (!used.has(k)) err(`med2: PD_MED2_FEAT has ${k}, which no molecule has`);
  for (const k of Object.keys(w.PD_MED2_OVR)) {
    const [id, pid] = k.split(':'); const m = by.get(id);
    if (!m) err(`med2 OVR: unknown molecule ${id}`); else if (!m.p[pid]) err(`med2 OVR ${k}: the molecule has no such part`);
  }
  for (const q of w.PD_MED2_PAIRS) {
    const A = by.get(q.a), B = by.get(q.b);
    if (!A || !B) { err(`med2 pair: unknown molecule ${q.a} / ${q.b}`); continue; }
    if (!A.g || !B.g) err(`med2 pair ${q.a}/${q.b}: no 2D drawing`);
    if (!(q.c >= 0 && q.c < q.o.length)) err(`med2 pair ${q.a}/${q.b}: answer out of range`);
    if (q.hl && q.hl.a && !A.p[q.hl.a]) err(`med2 pair ${q.a}: no part ${q.hl.a}`);
    if (q.hl && q.hl.b && !B.p[q.hl.b]) err(`med2 pair ${q.b}: no part ${q.hl.b}`);
  }
  console.log(`med2: ${Object.keys(F).length} labelled parts, ${Object.keys(w.PD_MED2_OVR).length} drug-specific texts, ${w.PD_MED2_PAIRS.length} pairs`);
}

// review keys: src + number must be unique per subject (also against the bridge ids, which use the prefix b)
for (const s of Object.keys(S)) {
  const k = new Set();
  for (const q of w[`PD_${S[s]}_PAST`]) { const key = 'p' + (q.src || 'a') + q.n; if (k.has(key)) err(`${s}: review key ${key} repeats`); k.add(key); }
}
console.log(`${w.PD_CHEM_BRIDGE.length} bridge questions`);
console.log(bad ? `${bad} problem(s)` : 'all good');
process.exit(bad ? 1 : 0);
