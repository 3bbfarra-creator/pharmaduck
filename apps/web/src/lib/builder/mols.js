/* The «الجزيئات 3D» tab of a built challenge (owner, 2026-12-13), with no AI and nothing packed by hand:
   - the drugs are the ones RxClass knew in the slides (the «Which class?» questions of drugqs.js);
   - each one's 3D conformer comes from PubChem (PUG REST, an SDF), in the developer's browser while «ابني التحدي كامل» runs;
   - its key parts are found from the bonds themselves (below), the way scripts/pack-molecules.py does for the medchem pages.
   Hydrogens are dropped (only their count per atom is kept, to tell an OH from an ether), so a molecule is a few KB in the
   challenge: ch.mols = [{ d, cid, sec, a: [[el, x, y, z, nH]], b: [[i, j, order]], p: [[ar, en, [atom, ...]]] }].
   The viewer is components/BuiltGames.jsx (Mol3D). */

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const PUG = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound';

export function parseSdf(text) {
  const L = String(text || '').split(/\r?\n/);
  const c = L[3] || '';
  const na = parseInt(c.slice(0, 3), 10), nb = parseInt(c.slice(3, 6), 10);
  if (!(na > 0)) return null;
  const all = [];
  for (let i = 0; i < na; i++) {
    const l = L[4 + i] || '';
    all.push({ x: parseFloat(l.slice(0, 10)), y: parseFloat(l.slice(10, 20)), z: parseFloat(l.slice(20, 30)), el: l.slice(31, 34).trim() });
  }
  const bonds = [];
  for (let i = 0; i < nb; i++) {
    const l = L[4 + na + i] || '';
    bonds.push([parseInt(l.slice(0, 3), 10) - 1, parseInt(l.slice(3, 6), 10) - 1, parseInt(l.slice(6, 9), 10) || 1]);
  }
  const cid = (String(text).match(/> {1,2}<PUBCHEM_COMPOUND_CID>\s*\n(\d+)/) || [])[1];
  // heavy atoms only, each with how many H it carried
  const keep = [], idx = new Map();
  all.forEach((a, i) => { if (a.el !== 'H') { idx.set(i, keep.length); keep.push({ ...a, h: 0 }); } });
  const b = [];
  bonds.forEach(([i, j, o]) => {
    if (idx.has(i) && idx.has(j)) b.push([idx.get(i), idx.get(j), o]);
    else if (idx.has(i)) keep[idx.get(i)].h += 1;
    else if (idx.has(j)) keep[idx.get(j)].h += 1;
  });
  // centre it, and round to 0.01 Å so the challenge stays small
  const n = keep.length || 1, cx = keep.reduce((s, a) => s + a.x, 0) / n, cy = keep.reduce((s, a) => s + a.y, 0) / n, cz = keep.reduce((s, a) => s + a.z, 0) / n;
  const r = (v) => Math.round(v * 100) / 100;
  return { cid: cid ? Number(cid) : null, a: keep.map((x) => [x.el, r(x.x - cx), r(x.y - cy), r(x.z - cz), x.h]), b };
}

/* ---- the key parts, from the bond graph ---- */
export function partsOf(m) {
  const N = m.a.length, el = (i) => m.a[i][0], H = (i) => m.a[i][4] || 0;
  const nb = Array.from({ length: N }, () => []);
  m.b.forEach(([i, j, o]) => { nb[i].push([j, o]); nb[j].push([i, o]); });
  const dbl = (i, e) => nb[i].filter(([j, o]) => o === 2 && el(j) === e).map(([j]) => j);
  const sgl = (i, e) => nb[i].filter(([j, o]) => o === 1 && el(j) === e).map(([j]) => j);
  // rings of 4 to 6 (small search: molecules here have at most ~80 heavy atoms)
  const rings = [], seen = new Set();
  const walk = (start, at, path) => {
    if (path.length > 6) return;
    for (const [j] of nb[at]) {
      if (j === start && path.length >= 4) { const k = path.slice().sort((a, b) => a - b).join(','); if (!seen.has(k)) { seen.add(k); rings.push(path.slice()); } continue; }
      if (path.includes(j) || j < start) continue;
      walk(start, j, [...path, j]);
    }
  };
  for (let i = 0; i < N; i++) walk(i, i, [i]);
  const inRing = new Set(rings.flat());
  const bondO = (i, j) => (nb[i].find(([k]) => k === j) || [0, 0])[1];
  // aromatic: a 6-ring of C/N where every atom has its double bond to a ring atom (Kekulé, fused rings too), 2+ of them inside
  const ringDbl = (i) => nb[i].some(([j, o]) => (o === 2 || o === 4) && inRing.has(j));
  const arom = rings.filter((r) => r.length === 6 && r.every((i) => ['C', 'N'].includes(el(i)) && ringDbl(i))
    && r.filter((i, k) => [2, 4].includes(bondO(i, r[(k + 1) % 6]))).length >= 2);
  const aromAt = new Set(arom.flat());
  const P = [], used = new Set();
  const add = (ar, en, at) => { const k = at.slice().sort().join(','); if (used.has(k)) return; used.add(k); P.push([ar, en, at]); };
  for (let i = 0; i < N; i++) {
    const e = el(i);
    if (e === 'C') {
      const o2 = dbl(i, 'O');
      if (o2.length) {
        const oh = sgl(i, 'O'), nn = sgl(i, 'N');
        if (oh.length) {
          const o = oh[0];
          if (H(o) >= 1 || nb[o].length === 1) add('مجموعة كربوكسيل (حمض)', 'Carboxylic acid (COOH)', [i, o2[0], o]);
          else add('إستر', 'Ester', [i, o2[0], o]);
        } else if (nn.length) add('أميد', 'Amide', [i, o2[0], nn[0]]);
        else if (H(i) >= 1) add('ألدهيد', 'Aldehyde (CHO)', [i, o2[0]]);
        else if (nb[i].filter(([j]) => el(j) === 'C').length === 2) add('كيتون', 'Ketone (C=O)', [i, o2[0]]);
      }
    } else if (e === 'O') {
      const cs = nb[i].filter(([j]) => el(j) === 'C').map(([j]) => j);
      const carbonyl = cs.some((c) => dbl(c, 'O').length);
      if (nb[i].length === 1 && H(i) >= 1 && cs.length === 1 && !carbonyl) add(aromAt.has(cs[0]) ? 'هيدروكسيل فينولي' : 'هيدروكسيل', aromAt.has(cs[0]) ? 'Phenol OH' : 'Hydroxyl (OH)', [i, cs[0]]);
      else if (nb[i].length === 2 && cs.length === 2 && !carbonyl && !inRing.has(i)) add('إيثر', 'Ether (C–O–C)', [cs[0], i, cs[1]]);
    } else if (e === 'N') {
      const amide = nb[i].some(([j]) => el(j) === 'C' && dbl(j, 'O').length) || nb[i].some(([j]) => el(j) === 'S' && dbl(j, 'O').length);
      if (!amide && !aromAt.has(i) && nb[i].every(([, o]) => o === 1)) {
        const deg = nb[i].length;
        const kind = deg >= 4 ? ['أمين رباعي', 'Quaternary ammonium'] : H(i) >= 2 ? ['أمين أولي', 'Primary amine (NH2)'] : H(i) === 1 ? ['أمين ثانوي', 'Secondary amine (NH)'] : ['أمين ثالثي', 'Tertiary amine'];
        add(kind[0], kind[1], [i, ...nb[i].map(([j]) => j)]);
      }
    } else if (e === 'S') {
      const o2 = dbl(i, 'O'), nn = sgl(i, 'N');
      if (o2.length >= 2 && nn.length) add('سلفوناميد', 'Sulfonamide (SO2N)', [i, ...o2, nn[0]]);
    } else if (['F', 'Cl', 'Br', 'I'].includes(e)) add('هالوجين', `Halogen (${e})`, [i]);
  }
  rings.filter((r) => r.length === 4 && r.some((i) => el(i) === 'N') && r.some((i) => el(i) === 'C' && dbl(i, 'O').length))
    .forEach((r) => add('حلقة بيتا لاكتام', 'β-Lactam ring', [...r, ...r.flatMap((i) => (el(i) === 'C' ? dbl(i, 'O') : []))]));
  arom.forEach((r) => add('حلقة عطرية', r.some((i) => el(i) === 'N') ? 'Aromatic ring (pyridine-like)' : 'Aromatic ring (benzene)', r));
  rings.filter((r) => r.length >= 5 && !arom.includes(r) && r.some((i) => el(i) !== 'C')).forEach((r) => add('حلقة غير متجانسة', `Heterocycle (${r.length}-membered)`, r));
  // the same kind of part twice (two OH): one entry with all their atoms, so «اضغط على الجزء» accepts any of them
  const by = new Map();
  P.forEach(([ar, en, at]) => { const k = ar + '|' + en; if (by.has(k)) by.get(k)[2].push(...at); else by.set(k, [ar, en, at.slice()]); });
  return [...by.values()].map(([ar, en, at]) => [ar, en, [...new Set(at)]]).slice(0, 10);
}

export async function sdfOf(name) {
  for (const t of ['3d', '2d']) {
    try {
      const r = await fetch(`${PUG}/name/${encodeURIComponent(name)}/SDF?record_type=${t}`);
      if (r.ok) { const x = await r.text(); if (/M {2}END/.test(x)) return x; }
    } catch { /* offline or not found */ }
  }
  return null;
}

/* the drugs RxClass knew (the class questions), each fetched once */
export async function molsFor(ch, say) {
  const CLASSQ = /^(.+?) belongs to which pharmacologic class\?$/;
  const drugs = [];
  ch.questions.forEach((q) => { const m = q.kind === 'drug' && q.q.match(CLASSQ); if (m && !drugs.some((d) => d.d === m[1].toLowerCase())) drugs.push({ d: m[1].toLowerCase(), sec: q.sec }); });
  const out = [];
  for (const [k, g] of drugs.slice(0, 16).entries()) {
    if (say && k % 4 === 0) say(`عم بجيب الجزيئات من PubChem… (${k + 1} من ${Math.min(16, drugs.length)})`);
    const x = parseSdf(await sdfOf(g.d));
    if (!x || x.a.length < 3 || x.a.length > 90) continue;
    out.push({ d: g.d, sec: g.sec, cid: x.cid, a: x.a, b: x.b, p: partsOf(x) });
  }
  return out;
}

export const molName = (m) => norm(m.d).replace(/^./, (c) => c.toUpperCase());
