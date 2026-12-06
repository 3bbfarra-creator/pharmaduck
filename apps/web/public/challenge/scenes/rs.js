/* مشهد «تحديد R وS» (2026-12-05) على CHBrClF:
   1 رتّب الأولويات بالعدد الذري: Br (1) > Cl (2) > F (3) > H (4).  2 لفّ الجزيء لحد ما تصير الأقل أولوية (H) لورا.
   3 امشِ 1 ← 2 ← 3: مع عقارب الساعة = R، عكسها = S. الاتجاه هون بينحسب من مكان الذرات عالشاشة، مش مكتوب. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CX = 80, CY = 66, R = 34;
  // tetrahedral directions (x right, y down, z towards you)
  const DIR = [[0, -1, 0], [0.94, 0.33, 0], [-0.47, 0.33, 0.82], [-0.47, 0.33, -0.82]];
  const GROUPS = { // which direction each atom sits on, per enantiomer
    R: { H: 0, Br: 1, Cl: 3, F: 2 },
    S: { H: 0, Br: 1, Cl: 2, F: 3 },
  };
  const COL = { Br: '#a16207', Cl: '#22c55e', F: '#38bdf8', H: '#e2e8f0' };
  const RAD = { Br: 7, Cl: 6, F: 5, H: 4 };
  const PRI = ['Br', 'Cl', 'F', 'H'];
  const fresh = (key) => P.base({ key, rot: 0, arc: 0, show: 0 });
  const pos = (s, atomName) => {
    const [x, y, z] = DIR[GROUPS[s.key][atomName]], th = s.rot * Math.PI / 2;      // rotate about x until H points away
    const y2 = y * Math.cos(th) - z * Math.sin(th), z2 = y * Math.sin(th) + z * Math.cos(th);
    const k = 1 + z2 * 0.18;
    return { x: CX + x * R * k, y: CY + y2 * R * k, z: z2 };
  };
  const sense = (s) => {   // >0 clockwise on screen (y down) for 1 → 2 → 3
    const a = pos(s, 'Br'), b = pos(s, 'Cl'), c = pos(s, 'F');
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  };
  function step(s) {
    s.rot = P.ease((s.t - 3) / 2.2);
    s.arc = P.ease((s.t - 6) / 2.5);
    s.show = s.t > 8.8 ? 1 : 0;
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#141d2b', '#172133', 6);
    const atoms = PRI.map((n) => Object.assign({ n }, pos(s, n))).sort((a, b) => a.z - b.z);
    atoms.forEach((a) => {
      if (a.z < -0.3) for (let i = 0; i <= 10; i += 2) P.px(g, P.lerp(CX, a.x, i / 10), P.lerp(CY, a.y, i / 10), 2, 2, '#64748b');   // dashed: behind
      else P.line(g, CX, CY, a.x, a.y, a.z > 0.3 ? '#e2e8f0' : '#94a3b8', a.z > 0.3 ? 3 : 2);                                  // wedge: in front
    });
    P.blob(g, CX, CY, 6, 6, '#334155', 'rgba(0,0,0,.5)');
    atoms.forEach((a) => { const r = Math.round(RAD[a.n] * (1 + a.z * 0.15)); P.disc(g, a.x, a.y, r, a.z < -0.3 ? '#475569' : COL[a.n]); });
    // the arrow 1 → 2 → 3 drawn along the atoms
    if (s.arc > 0) {
      const pts = ['Br', 'Cl', 'F'].map((n) => pos(s, n)); const n = 40, m = Math.round(n * s.arc);
      for (let i = 0; i < m; i += 1) { const u = i / n * 2, j = Math.min(1, Math.floor(u)), k = u - j, a = pts[j], b = pts[j + 1]; P.px(g, P.lerp(a.x, b.x, k), P.lerp(a.y, b.y, k), 2, 2, '#facc15'); }
    }
    // the answer
    if (s.show) { const r = sense(s) > 0; P.rect(g, 150, 46, 30, 30, r ? '#16a34a' : '#7c3aed'); }
  }
  const at = (n, i) => ({ ar: n, en: `(${i})`, always: true, x: (s) => pos(s, n).x, y: (s) => pos(s, n).y - RAD[n] - 7 });
  const tags = {
    br: at('Br', 1), cl: at('Cl', 2), f: at('F', 3), h: at('H', 4),
    ans: { ar: '', en: '', always: true, x: () => 165, y: () => 61 },
    back: { ar: 'الـ H لورا', en: 'Lowest priority away', x: (s) => pos(s, 'H').x, y: (s) => pos(s, 'H').y, lx: 150, ly: 110 },
    cw: { ar: 'اتجاه 1 ← 2 ← 3', en: '1 → 2 → 3', x: (s) => pos(s, 'Cl').x, y: (s) => pos(s, 'Cl').y, lx: 150, ly: 16 },
  };
  // the big letter in the square comes from the geometry, so it is right whichever way the atoms sit
  tags.ans.ar = ''; Object.defineProperty(tags.ans, 'ar', { get() { return S._rsLast || ''; } });
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const ev = (k) => [cap(0, 'الأولويات بالعدد الذري: Br (1) > Cl (2) > F (3) > H (4).', 'Priorities by atomic number: Br > Cl > F > H.'),
    cap(3, 'منلفّ الجزيء لحد ما تصير الـ H (الأقل) لورا.', 'Turn the molecule until H (lowest) points away.'), [4.5, 'tag', 'back'],
    cap(6, 'منمشي 1 ← 2 ← 3…', 'Trace 1 → 2 → 3…'), [6.5, 'tag', 'cw'],
    [8.8, 'do', (s) => { S._rsLast = sense(s) > 0 ? 'R' : 'S'; }],
    [8.8, 'do', (s) => { s.cap = sense(s) > 0 ? ['مع عقارب الساعة: R.', 'Clockwise → R.'] : ['عكس عقارب الساعة: S.', 'Counter-clockwise → S.']; }]];
  const scenes = {
    R: { tab: ['المتماكب الأول', 'Enantiomer 1'], end: 11, ev: ev('R') },
    S: { tab: ['صورته بالمراية', 'Mirror image'], end: 11, ev: ev('S') },
  };
  S.def('rs', { dive: 'flask', title: 'تحديد R وS', W, H, order: ['R', 'S'], scenes, tags, fresh: (k) => { S._rsLast = ''; return fresh(k); }, step, paint });
})();
