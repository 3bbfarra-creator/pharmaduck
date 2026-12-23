import { loadFile } from '@/lib/xpDoors';

/* «رسومات» in «امتحن Quack» (owner, 2026-12-23): questions whose answer is in the picture only, a drug's structure drawn from the
   medicinal chemistry challenges' own 2D data (`g` of medchem-data.js: xy, wedges, charges), so a model's eyes can be measured. */
const FILES = [['medchem-data', 'PD_MED_MOLS'], ['medchem2-data', 'PD_MED2_MOLS'], ['medchem3-data', 'PD_MED3_MOLS']];
let mols = null;
async function load() {
  if (mols) return mols;
  const all = [];
  for (const [f, g] of FILES) {
    if (!Array.isArray(window[g])) await loadFile(`/challenge/${f}.js`);
    all.push(...window[g].filter((m) => m.g && m.en).map((m) => ({ ...m, key: `${g}:${m.id}` })));
  }
  mols = all;
  return all;
}

// four drugs of one family, each with its own formula: mirror images look the same on paper, so they are never both options
export async function molQuestions() {
  const all = await load();
  return all.map((m, k) => {
    const others = all.filter((x) => x.fam === m.fam && x.key.split(':')[0] === m.key.split(':')[0] && x.key !== m.key);
    const o = [m];
    for (let i = 0; i < others.length && o.length < 4; i++) { const x = others[(i + k) % others.length]; if (!o.some((y) => y.f === x.f)) o.push(x); }
    const a = k % 4;
    [o[0], o[a]] = [o[a], o[0]];
    return o.length === 4 && o.every(Boolean) ? { q: 'Which drug has the structure drawn in the picture?', o: o.map((x) => x.en), a, mol: m.key } : null;
  }).filter(Boolean);
}

// the skeletal drawing as a JPEG, black on white like a slide
export async function molPic(key) {
  const m = (await load()).find((x) => x.key === key);
  const el = m.el.split(' '), { xy, w, q } = m.g, n = xy.length / 2, U = 60, PAD = 70;
  const xs = xy.filter((_, i) => i % 2 === 0), ys = xy.filter((_, i) => i % 2);
  const x0 = Math.min(...xs), y1 = Math.max(...ys);
  const X = (i) => (xy[i * 2] - x0) * U + PAD, Y = (i) => (y1 - xy[i * 2 + 1]) * U + PAD;
  const c = document.createElement('canvas');
  c.width = (Math.max(...xs) - x0) * U + PAD * 2; c.height = (y1 - Math.min(...ys)) * U + PAD * 2;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = g.fillStyle = '#000'; g.lineWidth = 2.5; g.lineCap = 'round';
  const bonds = [], h = Array(n).fill(0), nb = Array.from({ length: n }, () => []);
  for (let i = 0; i < m.b.length; i += 3) {
    const [a, b, o] = m.b.slice(i, i + 3);
    if (a < n && b < n) { bonds.push([a, b, o]); nb[a].push(b); nb[b].push(a); } else if (a < n && el[b] === 'H') h[a]++; else if (b < n && el[a] === 'H') h[b]++;
  }
  const charge = {}, wedge = {};
  for (let i = 0; i < q.length; i += 2) charge[q[i]] = q[i + 1];
  for (let i = 0; i < w.length; i += 3) wedge[`${w[i]},${w[i + 1]}`] = w[i + 2];
  const line = (ax, ay, bx, by) => { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); };
  for (const [a, b, o] of bonds) {
    const flip = wedge[`${b},${a}`], kind = wedge[`${a},${b}`] || flip, [s, e] = flip ? [b, a] : [a, b];
    const ax = X(s), ay = Y(s), bx = X(e), by = Y(e), L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux;
    if (kind === 1) { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx + nx * 6, by + ny * 6); g.lineTo(bx - nx * 6, by - ny * 6); g.fill(); continue; }
    if (kind === 6) { for (let k = 1; k <= 8; k++) { const t = k / 8, d = 6 * t; line(ax + ux * L * t + nx * d, ay + uy * L * t + ny * d, ax + ux * L * t - nx * d, ay + uy * L * t - ny * d); } continue; }
    line(ax, ay, bx, by);
    if (o === 3) for (const d of [7, -7]) line(ax + nx * d + ux * 8, ay + ny * d + uy * 8, bx + nx * d - ux * 8, by + ny * d - uy * 8);
    if (o === 2) {
      // the second line goes to the side with more of the molecule, so inside a ring
      const side = [...nb[s], ...nb[e]].filter((i) => i !== s && i !== e).reduce((t, i) => t + Math.sign(Math.round((X(i) - ax) * nx + (Y(i) - ay) * ny)), 0) < 0 ? -8 : 8;
      line(ax + nx * side + ux * 8, ay + ny * side + uy * 8, bx + nx * side - ux * 8, by + ny * side - uy * 8);
    }
  }
  g.font = '600 24px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const sub = (k) => (k > 1 ? String(k).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]) : '');
  for (let i = 0; i < n; i++) {
    if (el[i] === 'C' && !charge[i]) continue;
    const H = el[i] !== 'C' && h[i] ? `H${sub(h[i])}` : '', ch = charge[i] ? (charge[i] > 0 ? '⁺' : '⁻') : '';
    // H₂N– when its bonds go right, –NH₂ when they go left
    const left = H && nb[i].length && nb[i].every((j) => X(j) > X(i) + 5), t = left ? H + el[i] + ch : el[i] + H + ch;
    const full = g.measureText(t).width, own = g.measureText(el[i]).width, x = X(i) + (left ? own - full : full - own) / 2;
    g.fillStyle = '#fff'; g.fillRect(x - full / 2 - 3, Y(i) - 14, full + 6, 28);
    g.fillStyle = '#000'; g.fillText(t, x, Y(i) + 1);
  }
  return c.toDataURL('image/jpeg', 0.92);
}
