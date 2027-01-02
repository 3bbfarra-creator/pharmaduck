/* PharmaDuck: the 2D skeletal drawing of a packed molecule (window.pdMol2d), moved out of medchem.js (2026-12-29) so that Quack's structure cards
   (src/lib/moleculeIndex.js) draw a molecule without the whole chemistry page.
   svg2d(M, hl, ea, opt) returns the <svg> as text; M is medchem.js's prep(m), or read(m) here. paper(m) is the drawing alone, on white, as an image's address. */
(() => {
  if (window.pdMol2d) return;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* element: [colour, van der Waals radius in Å, Arabic name] */
  const EL = {
    H: ['#f1f5f3', 1.2, 'هيدروجين'], C: ['#8fa39a', 1.7, 'كربون'], N: ['#5b8cff', 1.55, 'نيتروجين'], O: ['#ff5d5d', 1.52, 'أكسجين'],
    F: ['#9be8a8', 1.47, 'فلورين'], P: ['#ff9f40', 1.8, 'فوسفور'], S: ['#f2d04a', 1.8, 'كبريت'], Cl: ['#2fcf5f', 1.75, 'كلور'],
    Br: ['#c4513a', 1.85, 'بروم'], I: ['#9a62dd', 1.98, 'يود'],
    /* 2026-12-01: drawings of the «تدريب» tab (reaction map, mechanisms): R groups, aryl and the metals of the reagents */
    R: ['#e8f5ee', 1.7, 'R (سلسلة كربونية)'], 'R′': ['#e8f5ee', 1.7, 'R′'], 'R″': ['#e8f5ee', 1.7, 'R″'], Ar: ['#e8f5ee', 1.7, 'Ar (حلقة أروماتية)'],
    Na: ['#ab5cf2', 2.27, 'صوديوم'], K: ['#8f40d4', 2.75, 'بوتاسيوم'], Li: ['#cc80ff', 1.82, 'ليثيوم'], Mg: ['#8aff00', 1.73, 'مغنيسيوم'],
    Al: ['#bfa6a6', 1.84, 'ألمنيوم'], B: ['#ffb5b5', 1.92, 'بورون'], Cu: ['#c88033', 1.4, 'نحاس'], Fe: ['#e06633', 1.94, 'حديد'], Hg: ['#b8b8d0', 1.55, 'زئبق'],
    /* 2026-12-03: platinum, for cisplatin and its relatives in الطبية (3) */
    Pt: ['#d0d0e0', 1.75, 'بلاتين']
  };
  const elOf = (s) => EL[s] || ['#cccccc', 1.7, s];

  // what svg2d reads of a molecule: its symbols, its bonds and who is beside whom
  const read = (m) => {
    const sym = m.el.split(' '), nbr = sym.map(() => []), bonds = [];
    for (let i = 0; i < m.b.length; i += 3) { const a = m.b[i], b = m.b[i + 1]; bonds.push([a, b, m.b[i + 2]]); nbr[a].push(b); nbr[b].push(a); }
    return { m, sym, nbr, bonds };
  };

  /* ---------- 2D drawing (skeletal formula) from the PubChem 2D record: same atom numbers as the 3D model ----------
     ea (2026-12-01, mechanisms of the «تدريب» tab): curly electron arrows [from atom, from bond end|-1, to atom, to bond end|-1, flip]:
     a lone pair (b = -1) or a bond (a–b) moving to an atom (d = -1) or to a bond c–d (new or existing). */
  /* opt (2026-12-07, التسمية): { num: atoms in locant order } draws the locant numbers next to the atoms,
     { lab: { atom: 'text' } } any small label (the numbering game) */
  function svg2d(M, hl, ea, opt) {
    const m = M.m, g = m.g;
    if (!g) return '';
    const nh = g.xy.length / 2, X = (i) => g.xy[i * 2], Y = (i) => -g.xy[i * 2 + 1];
    const q = {}; for (let i = 0; i < g.q.length; i += 2) q[g.q[i]] = g.q[i + 1];
    const wedge = {}; for (let i = 0; i < g.w.length; i += 3) wedge[g.w[i] + ',' + g.w[i + 1]] = g.w[i + 2];
    const heavyNb = (i) => M.nbr[i].filter((j) => j < nh);
    const hCount = (i) => M.nbr[i].filter((j) => j >= nh && M.sym[j] === 'H').length;   // drawn hydrogens (an arrow points at them) have their own label
    const lab = {};
    for (let i = 0; i < nh; i++) if (M.sym[i] !== 'C' || q[i]) lab[i] = true;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < nh; i++) { x0 = Math.min(x0, X(i)); x1 = Math.max(x1, X(i)); y0 = Math.min(y0, Y(i)); y1 = Math.max(y1, Y(i)); }
    const f = (v) => v.toFixed(2);
    const arrows = [];
    if (ea && ea.length) {
      let gx = 0, gy = 0; for (let i = 0; i < nh; i++) { gx += X(i) / nh; gy += Y(i) / nh; }
      const P = (i) => [X(i), Y(i)], mid = (a, b) => [(X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2];
      const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
      const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
      for (const [a, b, c, d, flip] of ea) {
        const ref = b >= 0 && d < 0 ? [P(a), P(b)] : [b >= 0 ? mid(a, b) : P(a), d >= 0 ? mid(c, d) : P(c)];
        const u = unit([ref[1][0] - ref[0][0], ref[1][1] - ref[0][1]]);
        let n = [-u[1], u[0]];
        const m0 = [(ref[0][0] + ref[1][0]) / 2, (ref[0][1] + ref[1][1]) / 2];
        if ((m0[0] - gx) * n[0] + (m0[1] - gy) * n[1] < 0) n = [-n[0], -n[1]];   // bulge away from the middle of the drawing
        if (flip) n = [-n[0], -n[1]];
        const off = (i) => (lab[i] ? 0.46 : 0.24);   // keep clear of the atom label
        let S, E;
        if (b >= 0 && d < 0) { S = mid(a, b); E = add(P(c), n, off(c) + 0.06); }                  // a bond breaks onto an atom
        else if (b < 0 && d >= 0 && c === a) { S = add(P(a), n, off(a)); E = mid(a, d); }          // a lone pair makes a π bond
        else {
          S = b >= 0 ? mid(a, b) : add(add(P(a), u, off(a) * 0.75), n, 0.2);
          E = d >= 0 ? mid(c, d) : add(P(c), u, -off(c));
        }
        const L = Math.hypot(E[0] - S[0], E[1] - S[1]), k = Math.max(0.45, L * 0.4);
        const Q = add([(S[0] + E[0]) / 2, (S[1] + E[1]) / 2], n, k);
        const t = unit([E[0] - Q[0], E[1] - Q[1]]), hw = 0.1, hl2 = 0.24;
        const base = add(E, t, -hl2);
        arrows.push(`<path d="M${f(S[0])} ${f(S[1])}Q${f(Q[0])} ${f(Q[1])} ${f(base[0])} ${f(base[1])}"/><polygon points="${f(E[0])},${f(E[1])} ${f(base[0] - t[1] * hw)},${f(base[1] + t[0] * hw)} ${f(base[0] + t[1] * hw)},${f(base[1] - t[0] * hw)}"/>`);
        for (const p of [S, E, Q]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      }
    }
    const nums = [];
    if (opt && (opt.num || opt.lab)) {
      const L = {}; if (opt.num) opt.num.forEach((a, k) => { L[a] = String(k + 1); }); if (opt.lab) Object.assign(L, opt.lab);
      for (const a of Object.keys(L)) {
        const i = +a; if (!(i < nh)) continue;
        // in the middle of the widest gap between the atom's bonds (outside a ring, clear of its branches)
        const an = heavyNb(i).map((j) => Math.atan2(Y(j) - Y(i), X(j) - X(i))).sort((p, q) => p - q);
        let dir = -Math.PI / 2;
        if (an.length === 1) dir = an[0] + Math.PI;
        else if (an.length > 1) { let best = -1; an.forEach((p, k) => { const q = k + 1 < an.length ? an[k + 1] : an[0] + 2 * Math.PI; if (q - p > best) { best = q - p; dir = (p + q) / 2; } }); }
        const d = lab[i] ? 0.62 : 0.44, px2 = X(i) + Math.cos(dir) * d, py2 = Y(i) + Math.sin(dir) * d;
        nums.push(`<text x="${f(px2)}" y="${f(py2 + 0.12)}" text-anchor="middle">${esc(L[a])}</text>`);
        x0 = Math.min(x0, px2 - 0.2); x1 = Math.max(x1, px2 + 0.2); y0 = Math.min(y0, py2 - 0.2); y1 = Math.max(y1, py2 + 0.2);
      }
    }
    const pad = 0.9;
    const hi = hl && hl.size ? hl : null;
    const under = [], lines = [], texts = [];
    const cut = (a, b, d) => { const dx = X(b) - X(a), dy = Y(b) - Y(a), l = Math.hypot(dx, dy) || 1; return [X(a) + dx / l * d, Y(a) + dy / l * d]; };
    for (const [a, b, order] of M.bonds) {
      if (a >= nh || b >= nh) continue;
      const [ax, ay] = lab[a] ? cut(a, b, 0.3) : [X(a), Y(a)];
      const [bx, by] = lab[b] ? cut(b, a, 0.3) : [X(b), Y(b)];
      if (hi && hi.has(a) && hi.has(b)) under.push(`<line x1="${f(X(a))}" y1="${f(Y(a))}" x2="${f(X(b))}" y2="${f(Y(b))}" class="hb"/>`);
      const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      const st = wedge[a + ',' + b] || 0, stR = wedge[b + ',' + a] || 0;
      if (order === 1 && (st || stR)) {
        const [p, r] = st ? [[ax, ay], [bx, by]] : [[bx, by], [ax, ay]], kind = st || stR, w = 0.16;
        if (kind === 1) lines.push(`<polygon points="${f(p[0])},${f(p[1])} ${f(r[0] + nx * w)},${f(r[1] + ny * w)} ${f(r[0] - nx * w)},${f(r[1] - ny * w)}" class="wd"/>`);
        else for (let k = 1; k <= 6; k++) { const t = k / 6, cx = p[0] + (r[0] - p[0]) * t, cy = p[1] + (r[1] - p[1]) * t, ww = w * t; lines.push(`<line x1="${f(cx + nx * ww)}" y1="${f(cy + ny * ww)}" x2="${f(cx - nx * ww)}" y2="${f(cy - ny * ww)}"/>`); }
        continue;
      }
      if (order === 1) { lines.push(`<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}"/>`); continue; }
      if (order === 3) { for (const o of [-0.14, 0, 0.14]) lines.push(`<line x1="${f(ax + nx * o)}" y1="${f(ay + ny * o)}" x2="${f(bx + nx * o)}" y2="${f(by + ny * o)}"/>`); continue; }
      // double bond: inner line on the side where the neighbours are (rings), or centred for C=O and the like
      const others = heavyNb(a).filter((j) => j !== b).concat(heavyNb(b).filter((j) => j !== a));
      let side = 0;
      for (const j of others) side += Math.sign((X(j) - X(a)) * nx + (Y(j) - Y(a)) * ny);
      if (!others.length || heavyNb(a).length === 1 || heavyNb(b).length === 1 || side === 0) {
        for (const o of [-0.09, 0.09]) lines.push(`<line x1="${f(ax + nx * o)}" y1="${f(ay + ny * o)}" x2="${f(bx + nx * o)}" y2="${f(by + ny * o)}"/>`);
      } else {
        const s2 = Math.sign(side) * 0.2, sh = 0.16;
        lines.push(`<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}"/>`);
        lines.push(`<line x1="${f(ax + nx * s2 + dx / l * sh)}" y1="${f(ay + ny * s2 + dy / l * sh)}" x2="${f(bx + nx * s2 - dx / l * sh)}" y2="${f(by + ny * s2 - dy / l * sh)}"/>`);
      }
    }
    for (let i = 0; i < nh; i++) {
      if (hi && hi.has(i)) under.push(`<circle cx="${f(X(i))}" cy="${f(Y(i))}" r="0.34" class="ha"/>`);
      if (!lab[i]) continue;
      const s = M.sym[i], h = hCount(i), c = q[i] || 0;
      const sub = h > 1 ? `<tspan class="sb" dy="0.12">${h}</tspan>` : '';
      const chg = c ? `<tspan class="sp" dy="${h > 1 ? -0.3 : -0.18}">${c > 0 ? '+' : '−'}</tspan>` : '';
      // put the H on the side away from the bonds (left when the bonds go right)
      const bx = heavyNb(i).reduce((t, j) => t + X(j) - X(i), 0);
      const txt = h && bx > 0.3 ? `H${sub}${s}` : `${s}${h ? 'H' + sub : ''}`;
      texts.push(`<text x="${f(X(i))}" y="${f(Y(i) + 0.15)}" fill="${elOf(s)[0] === '#8fa39a' ? '#e8f5ee' : elOf(s)[0]}" text-anchor="${h && bx > 0.3 ? 'end' : h ? 'start' : 'middle'}" dx="${h && bx > 0.3 ? 0.2 : h ? -0.2 : 0}">${txt}${chg}</text>`);
    }
    return `<svg direction="ltr" viewBox="${f(x0 - pad)} ${f(y0 - pad)} ${f(x1 - x0 + 2 * pad)} ${f(y1 - y0 + 2 * pad)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g>${under.join('')}</g><g class="bd">${lines.join('')}</g><g class="lb">${texts.join('')}</g>${arrows.length ? `<g class="ea">${arrows.join('')}</g>` : ''}${nums.length ? `<g class="nm">${nums.join('')}</g>` : ''}</svg>`;
  }

  // the page's atom colours are for a dark ground: these are the same on white, as in medchem.js's light theme
  const INK = { '#e8f5ee': '#0b2a1c', '#cccccc': '#0b2a1c', '#d0d0e0': '#475569', '#f1f5f3': '#334155', '#ff5d5d': '#dc2626', '#5b8cff': '#1d4ed8', '#f2d04a': '#a16207', '#2fcf5f': '#15803d', '#9be8a8': '#15803d', '#c4513a': '#9a3412', '#c88033': '#9a3412', '#9a62dd': '#7e22ce', '#ab5cf2': '#7e22ce', '#cc80ff': '#7e22ce', '#8f40d4': '#7e22ce', '#ff9f40': '#c2410c', '#e06633': '#c2410c', '#8aff00': '#4d7c0f', '#ffb5b5': '#be123c', '#bfa6a6': '#475569', '#b8b8d0': '#475569' };
  const CSS = 'line{stroke:#1f3b2f;stroke-width:.07;stroke-linecap:round}polygon{fill:#1f3b2f}text{font:600 .5px system-ui,sans-serif}.sb,.sp{font-size:.34px}';
  function paper(m) {
    const svg = svg2d(read(m), null);
    if (!svg) return '';
    const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    return 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${Math.round(w * 60)}" height="${Math.round(h * 60)}" `).replace('>', `><style>${CSS}</style>`).replace(/fill="(#\w{6})"/g, (x, c) => (INK[c] ? `fill="${INK[c]}"` : x)));
  }

  window.pdMol2d = { elOf, svg2d, read, paper };
})();
