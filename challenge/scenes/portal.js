/* مشهد «التشمّع ودوالي المريء» (2026-12-05): الدم من الأمعاء بيوصل للكبد بالوريد البابي، وبيطلع منه للقلب.
   normal    — الدم بيمرّ بالكبد بسهولة.
   cirrhosis — التليّف بيسكّر الطريق، فبيرتفع ضغط الوريد البابي (portal hypertension)، والدم بيدوّر على طرق جانبية،
               منها أوردة المريء اللي بتنتفخ (دوالي) وممكن تنفجر وتنزف (قيء دموي)، ومي بالبطن (حَبَن). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  // vessels as paths: portal vein (gut → liver), liver → heart, and the side route up the oesophagus
  const PORTAL = [[20, 120], [40, 104], [70, 92], [96, 84]];
  const OUT = [[132, 70], [150, 48], [158, 20], [160, 4]];
  const SIDE = [[40, 104], [36, 80], [40, 56], [38, 34], [42, 12], [150, 6]];
  const along = (path, u) => {
    const L = []; let tot = 0; path.forEach((p, i) => { if (i) tot += Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]); L.push(tot); });
    const d = u * tot; let i = 1; while (i < L.length - 1 && L[i] < d) i += 1;
    const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k];
  };
  const fresh = (key) => P.base({ key, cells: [], p: 0, vx: 0, drops: [], fib: 0, spawn: 0 });
  function step(s, dt) {
    const cir = s.key === 'cirrhosis';
    s.fib = Math.min(1, s.fib + (cir ? dt * 0.4 : 0));
    s.p += ((cir ? s.fib : 0) - s.p) * dt * 0.6;              // portal pressure
    s.vx += ((cir && s.t > 4 ? s.p : 0) - s.vx) * dt * 0.5;  // how swollen the varices are
    s.spawn -= dt;
    if (s.spawn <= 0) { s.spawn = 0.15; s.cells.push({ seg: 'portal', u: 0 }); }
    s.cells.forEach((c) => {
      if (c.seg === 'portal') { c.u += dt * 0.5 * (1 - s.p * 0.6); if (c.u >= 1) { if (cir && Math.random() < s.p * 0.8) { c.seg = 'side'; c.u = 0; } else { c.seg = 'liver'; c.u = 0; } } }
      else if (c.seg === 'liver') { c.u += dt * (cir ? 0.25 : 0.9); if (c.u >= 1) { c.seg = 'out'; c.u = 0; } }
      else { c.u += dt * (c.seg === 'side' ? 0.35 : 0.6); if (c.u >= 1) c.gone = 1; }
      if (c.seg === 'portal' && c.u > 0.15 && c.u < 0.2 && cir && Math.random() < s.p * 0.6 * dt * 10 && !c.tried) { c.tried = 1; c.seg = 'side'; c.u = 0; }
    });
    s.cells = s.cells.filter((c) => !c.gone);
    if (cir && s.t > 10 && s.vx > 0.6 && Math.random() < dt * 6) s.drops.push({ x: P.rnd(34, 44), y: P.rnd(30, 60), vy: P.rnd(6, 12) });
    s.drops.forEach((d) => { d.y += d.vy * dt; }); s.drops = s.drops.filter((d) => d.y < 70);
  }
  const path = (g, pts, w, c) => { for (let i = 1; i < pts.length; i += 1) P.line(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  function paint(g, s) {
    const cir = s.key === 'cirrhosis';
    P.stripes(g, 0, H, '#2a1622', '#30192a', 6);
    // oesophagus (left column) and its veins
    P.tissue(g, 28, 0, 22, 70, { cw: 7, ch: 5, fill: '#f2c6a0', edge: '#9b6b4f', nuc: null });
    path(g, SIDE, 2 + Math.round(s.vx * 3), '#7c3aed');
    if (s.vx > 0.3) [[38, 30], [40, 48], [37, 62]].forEach(([x, y]) => P.disc(g, x, y, Math.round(2 + s.vx * 3), '#8b5cf6'));
    // the liver, scarred in cirrhosis
    P.blob(g, 112, 78, 26, 26, cir ? '#78350f' : '#9a3412', '#431407', cir ? '#a16207' : '#c2410c'); P.blob(g, 132, 74, 16, 16, cir ? '#78350f' : '#9a3412', '#431407');
    if (!cir) for (let i = 0; i < 18; i += 1) P.px(g, 96 + (i * 11) % 44, 62 + (i * 7) % 30, 2, 2, 'rgba(0,0,0,.14)');   // lobules
    if (cir) for (let i = 0; i < 10; i += 1) { const a = i * 0.63; P.line(g, 112 + Math.cos(a) * 6, 78 + Math.sin(a) * 6, 112 + Math.cos(a) * 22 * s.fib, 78 + Math.sin(a) * 22 * s.fib, '#fde68a'); }
    if (cir) for (let i = 0; i < 7; i += 1) P.blob(g, 100 + (i % 4) * 9, 70 + Math.floor(i / 4) * 12, 3, 3, '#a16207', '#422006', '#fde68a');   // nodules
    path(g, PORTAL, 4, '#6d28d9'); path(g, OUT, 4, '#1d4ed8');
    // gut
    for (let x = 4; x < 40; x += 6) P.blob(g, x, 124, 3, 3, '#f9a8d4', '#9d174d');
    s.cells.forEach((c) => {
      const [x, y] = c.seg === 'portal' ? along(PORTAL, c.u) : c.seg === 'side' ? along(SIDE, c.u) : c.seg === 'out' ? along(OUT, c.u) : [96 + c.u * 36, 84 - c.u * 14];
      P.rbc(g, x, y, 2);
    });
    s.drops.forEach((d) => P.px(g, d.x, d.y, 1, 2, '#dc2626'));
    // portal pressure gauge
    P.rect(g, 172, 90, 6, 34, 'rgba(0,0,0,.45)'); const h = Math.round(32 * (0.2 + s.p * 0.8)); P.rect(g, 173, 123 - h, 4, h, s.p > 0.5 ? '#ef4444' : '#4ade80');
    if (cir && s.t > 7) { P.rect(g, 70, 112, 60, 14, `rgba(147,197,253,${Math.min(0.35, (s.t - 7) * 0.05).toFixed(2)})`); }   // ascites
  }
  const tags = {
    pv: { ar: 'الوريد البابي', en: 'Portal vein', x: () => 70, y: () => 92, lx: 70, ly: 116 },
    liver: { ar: 'الكبد', en: 'Liver', x: () => 120, y: () => 70, lx: 150, ly: 100 },
    fib: { ar: 'تليّف وعقيدات', en: 'Fibrosis · nodules', x: () => 112, y: () => 78, lx: 150, ly: 96 },
    pres: { ar: 'ضغط بابي عالي', en: 'Portal hypertension', x: () => 175, y: () => 100, lx: 150, ly: 74 },
    vx: { ar: 'دوالي المريء', en: 'Esophageal varices', x: () => 40, y: () => 48, lx: 84, ly: 30 },
    bleed: { ar: 'نزف: قيء دموي', en: 'Bleeding · hematemesis', x: () => 39, y: () => 60, lx: 90, ly: 50 },
    asc: { ar: 'حَبَن', en: 'Ascites', x: () => 100, y: () => 118, lx: 140, ly: 124 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    normal: { tab: ['الطبيعي', 'Normal'], end: 8, ev: [cap(0, 'دم الأمعاء بيوصل للكبد بالوريد البابي.', 'Gut blood reaches the liver via the portal vein.'), [0.3, 'tag', 'pv'],
      cap(3.5, 'وبيمرّ بالكبد بسهولة وبيطلع للقلب.', 'It passes easily through the liver to the heart.'), [3.5, 'tag', 'liver']] },
    cirrhosis: { tab: ['التشمّع', 'Cirrhosis'], end: 15, ev: [cap(0, 'التشمّع: تليّف وعقيدات بتسكّر طريق الدم بالكبد.', 'Cirrhosis: fibrosis and nodules block flow through the liver.'), [0.5, 'tag', 'fib'],
      cap(3.5, 'فبيرتفع ضغط الوريد البابي.', 'Portal pressure rises (portal hypertension).'), [3.8, 'tag', 'pres'],
      cap(6.5, 'الدم بيروح بطرق جانبية، فأوردة المريء بتنتفخ: دوالي.', 'Blood takes side routes → esophageal varices swell.'), [6.8, 'tag', 'vx'],
      cap(10, 'الدوالي ممكن تنفجر وتنزف، وبيتجمّع مي بالبطن.', 'Varices can rupture and bleed; ascites builds up.'), [10.3, 'tag', 'bleed'], [12.5, 'tag', 'asc']] },
  };
  S.def('portal', { dive: 'body:liver', title: 'التشمّع ودوالي المريء', W, H, order: ['normal', 'cirrhosis'], scenes, tags, fresh, step, paint, keep: ['pres'] });
})();
