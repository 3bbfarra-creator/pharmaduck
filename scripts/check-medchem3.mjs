// Checks the الكيمياء الطبية (3) data: node scripts/check-medchem3.mjs
// Chapters: every section's slides sit inside the chapter's range, no empty section, no duplicate id.
// Past questions: a real chapter and source, an answer in range, slides and an explanation, an existing picture file,
// and no two questions with the same text and the same options.
// The molecules are not packed yet (medchem3-data.js does not exist): while that is so, `mol` and chapter `mols` are only
// checked against apps/web/molecules/medchem3/names.json, so a name typo is still caught. Once the SDF files are packed,
// the file below is picked up automatically and the ids are checked against the real molecules instead.
import fs from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../apps/web/public/challenge/', import.meta.url).pathname;
const mol2 = new URL('../apps/web/molecules/medchem3/', import.meta.url).pathname;
const win = {};
const files = ['medchem3-quiz.js', 'medchem3-notes.js', 'medchem3-past.js'];
if (fs.existsSync(dir + 'medchem3-data.js')) files.unshift('medchem3-data.js');
for (const f of files) vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { window: win });
const MOLS = win.PD_MED3_MOLS || null, NOTES = win.PD_MED3_NOTES, PAST = win.PD_MED3_PAST, FAMS = win.PD_MED3_FAMS || [];
let bad = 0;
const err = (m) => { bad++; console.log('ERROR', m); };

// which molecule ids are allowed: the packed data when it exists, otherwise the planned list
const planned = JSON.parse(fs.readFileSync(mol2 + 'names.json', 'utf8'));
// a molecule may be listed in a chapter before its SDF is packed (the viewer filters those out), so both count as known
const known = new Set([...planned.map((p) => p.id), ...(MOLS || []).map((m) => m.id)]);
const packed = new Set((MOLS || []).map((m) => m.id));
const famIds = new Set(FAMS.map((f) => f[0]));
for (const p of planned) if (!famIds.has(p.fam)) err(`names.json: ${p.id} has family "${p.fam}", which is not in PD_MED3_FAMS`);

const SL = [1, 233];   // pages of the slides PDF (Pharmaceutical Chemistry 3)
const chIds = new Set(NOTES.map((c) => c.id));
if (chIds.size !== NOTES.length) err('duplicate chapter id');
for (const c of NOTES) {
  if (c.sl[0] < SL[0] || c.sl[1] > SL[1]) err(`chapter ${c.id}: slides outside the deck`);
  for (const id of c.mols) if (!known.has(id)) err(`chapter ${c.id}: unknown molecule ${id}`);
  if (!c.secs.length) err(`chapter ${c.id}: no sections`);
  for (const x of c.secs) {
    if (!x.pts.length) err(`chapter ${c.id}: empty section ${x.h}`);
    if (x.sl[0] < c.sl[0] || x.sl[x.sl.length - 1] > c.sl[1]) err(`chapter ${c.id}: section ${x.h} slides outside the chapter`);
  }
  for (const g of c.go || []) if (!['org', 'org2', 'med'].includes(g.s)) err(`chapter ${c.id}: go to unknown subject ${g.s}`);
}

const nums = new Set();
for (const q of PAST) {
  const t = 'past ' + (q.src || 'a') + q.n;
  if (nums.has(t)) err(t + ': duplicate number'); nums.add(t);
  if (!q.src || !win.PD_MED3_PAST_SRC[q.src]) err(t + ': unknown source');
  if (!chIds.has(q.ch)) err(t + ': unknown chapter ' + q.ch);
  for (const c of Array.isArray(q.c) ? q.c : [q.c]) if (!(c >= 0 && c < q.o.length)) err(t + ': answer out of range');
  if (q.o.length < 2) err(t + ': needs options');
  if (q.mol && !known.has(q.mol)) err(t + ': unknown molecule ' + q.mol);
  if (!q.sl || !q.sl.length || !q.why) err(t + ': needs slides and an explanation');
  if (q.sl.some((x) => x < SL[0] || x > SL[1])) err(t + ': slide out of range');
  if (q.o.length === 2 && q.o[0] === 'True' && Array.isArray(q.c)) err(t + ': TF with several answers');
  if (q.pic) {
    if (!q.pic.startsWith('/challenge/medchem3-pics/')) err(t + ': picture outside medchem3-pics');
    else if (!fs.existsSync(new URL('../apps/web/public' + q.pic, import.meta.url).pathname)) err(t + ': picture file missing ' + q.pic);
  }
  if (q.rep !== undefined && !(q.rep >= 2)) err(t + ': rep should be 2 or more');
}
const seen = new Map();
for (const q of PAST) {
  const k = q.q.toLowerCase().replace(/[^a-z0-9]/g, '') + '|' + q.o.join('|').toLowerCase().replace(/[^a-z0-9|]/g, '');
  if (seen.has(k)) err(`past ${q.src}${q.n} repeats ${seen.get(k)}`);
  seen.set(k, q.src + q.n);
}
// every picture in the folder is used by a question
const used = new Set(PAST.map((q) => q.pic).filter(Boolean).map((p) => p.split('/').pop()));
const picDir = new URL('../apps/web/public/challenge/medchem3-pics/', import.meta.url).pathname;
if (fs.existsSync(picDir)) for (const f of fs.readdirSync(picDir)) if (!used.has(f)) err(`medchem3-pics/${f} is not used by any question`);

console.log(`${NOTES.length} chapters · ${NOTES.reduce((n, c) => n + c.secs.length, 0)} sections · ${PAST.length} past questions `
  + `(${PAST.filter((q) => q.chk).length} to check, ${PAST.filter((q) => q.rep).length} repeated, ${used.size} with a picture) · `
  + NOTES.map((c) => c.id + ':' + PAST.filter((q) => q.ch === c.id).length).join(' '));
const nomol = planned.filter((p) => !packed.has(p.id)).map((p) => p.id);
console.log(MOLS
  ? `${MOLS.length} molecules packed of ${planned.length} planned${nomol.length ? ' · no SDF yet: ' + nomol.join(', ') : ''}`
  : `0 molecules packed — ${planned.length} planned (apps/web/molecules/medchem3/PUBCHEM.md), the 3D section stays hidden`);
process.exit(bad ? 1 : 0);
