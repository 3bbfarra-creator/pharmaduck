/* مشهد «تجنيد الخلايا البيضا والبلعمة» (2026-12-05), for the pathology challenge (patho-data.js):
   recruit — margination & rolling (selectins) → firm adhesion (integrins, switched on by TNF/IL-1/chemokines) →
             transmigration between endothelial cells of the venule (diapedesis) → chemotaxis up the gradient
             (C5a, IL-8, LTB4, bacterial products).
   phago   — recognition & attachment with opsonins (IgG, C3b) → engulfment, phagosome + lysosome → killing by
             ROS: NADPH oxidase makes superoxide, MPO turns it into hypochlorite. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const ET = 58, LT = 61, LB = 99;             // endothelium on top of the lumen, lumen 61..99
  const MID = 80, BX = 150, BY = 20;           // lumen centre line · the bacteria up in the tissue
  const HERO = [{ d: 0, j: 96 }, { d: 2.6, j: 72 }, { d: 5.2, j: 120 }];   // start delay · the junction it squeezes through
  const fresh = (key) => P.base({ key, n: HERO.map((h) => ({ ...h, x: -8, y: MID, st: 'flow', sq: 0, fl: 0 })), bac: [], ck: [], k: 0 });

  function walk(n, t, dt) {
    const d = t - n.d;
    if (d < 0) return;
    const J = n.j;
    if (d < 1.8) { n.st = 'flow'; n.x = P.lerp(-8, J - 44, d / 1.8); n.y = P.lerp(MID, LT + 5, P.ease(d / 1.8)); }
    else if (d < 4.2) { n.st = 'roll'; n.x = P.lerp(J - 44, J - 4, (d - 1.8) / 2.4); n.y = LT + 5; }
    else if (d < 5.6) { n.st = 'stick'; n.x = P.lerp(J - 4, J, (d - 4.2) / 1.4); n.fl = Math.min(1, (d - 4.2) / 0.8); }
    else if (d < 7.8) { n.st = 'squeeze'; n.x = J; n.fl = 0; n.sq = Math.min(1, (d - 5.6) / 0.5); n.y = P.lerp(LT + 5, ET - 9, P.ease((d - 5.6) / 2.2)); }
    else {
      n.st = 'chase'; n.sq = Math.max(0, n.sq - dt * 3);
      const tx = BX - 10 + HERO.indexOf(HERO.find((h) => h.j === J)) * 8, ty = BY + 10;
      const k = Math.min(1, dt * 0.7);
      n.x += (tx - n.x) * k + Math.sin(t * 5 + J) * 0.25; n.y += (ty - n.y) * k;
    }
  }

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'recruit') {
      s.n.forEach((n) => walk(n, t, dt));
      // chemokines drift down from the bacteria
      if (Math.random() < dt * 14) s.ck.push({ x: BX + P.rnd(-10, 10), y: BY, vx: P.rnd(-14, 6), vy: P.rnd(8, 16), life: 0 });
      s.ck.forEach((c) => { c.life += dt; c.x += c.vx * dt; c.y += c.vy * dt; }); s.ck = s.ck.filter((c) => c.y < ET - 1 && c.life < 4);
    } else {
      // phagocytosis, zoomed in: one neutrophil, one bacterium
      s.bx = t < 3 ? P.lerp(172, 118, P.ease(t / 3)) : t < 6.5 ? P.lerp(118, 90, P.ease((t - 4.6) / 1.9)) : 90;
      s.ops = Math.min(1, t / 1.6);
      s.arm = t < 3 ? 0 : t < 6.5 ? P.ease((t - 3) / 2.2) : Math.max(0, 1 - (t - 6.5) / 0.8);
      s.lys = t < 6.5 ? 0 : Math.min(1, (t - 6.5) / 1.5);
      s.kill = t < 8.3 ? 0 : Math.min(1, (t - 8.3) / 3.2);
      if (s.kill > 0 && s.kill < 1 && Math.random() < dt * 30) s.bac.push({ a: P.rnd(0, 6.28), r: P.rnd(3, 9), life: 0 });
      s.bac.forEach((b) => { b.life += dt; }); s.bac = s.bac.filter((b) => b.life < 0.5);
    }
  }

  function neutro(g, n) {
    const fl = n.fl || 0, sq = n.sq || 0;
    const w = Math.round(4 + fl * 3 - sq * 2), h = Math.round(4 - fl * 1.5 + sq * 3);
    for (let y = -h; y <= h; y += 1) { const ww = Math.round(w * Math.sqrt(Math.max(0, 1 - (y * y) / (h * h + 0.01)))); P.px(g, n.x - ww, n.y + y, ww * 2 + 1, 1, '#e0f2fe'); }
    // the lobed nucleus
    P.px(g, n.x - 2, n.y - 1, 1, 1, '#6366f1'); P.px(g, n.x, n.y + 1, 1, 1, '#6366f1'); P.px(g, n.x + 2, n.y - 1, 1, 1, '#6366f1');
    if (n.st === 'roll') { const a = n.x * 0.5; P.px(g, n.x + Math.cos(a) * 3, n.y + Math.sin(a) * 3, 1, 1, '#93c5fd'); }
  }

  function paintRecruit(g, s) {
    // tissue
    P.stripes(g, 0, ET, '#3b2430', '#42283a', 6);
    for (let i = 0; i < 5; i += 1) { const y0 = 8 + i * 10; for (let x = 0; x < W; x += 1) P.px(g, x, y0 + Math.round(Math.sin(x * 0.07 + i) * 3), 1, 1, 'rgba(253,164,175,.18)'); }
    // bacteria
    P.glow(g, BX, BY + 2, 22, '250,204,21', 0.12);
    [[0, 0], [7, 3], [-6, 4], [3, -5], [-3, 8]].forEach(([dx, dy], i) => P.bacterium(g, BX + dx, BY + dy, s.t + i, { len: 6, r: 1.1, ang: i * 0.8, flag: false }));
    s.ck.forEach((c) => P.px(g, c.x, c.y, 1, 1, '#facc15'));
    // endothelium: a row of cells with junctions every 24px
    for (let x = 0; x < W; x += 24) {
      P.cell(g, x + 1, ET, 22, LT - ET + 1, '#fbcfe8', '#be185d'); P.blob(g, x + 12, ET + 1, 3, 1, '#a21caf', '#701a75');
    }
    // selectins and (after the chemokines arrive) switched-on integrin ligands on the luminal side
    for (let x = 4; x < W; x += 8) { P.px(g, x, LT, 1, 2, '#fde68a'); P.px(g, x - 1, LT + 2, 1, 1, '#fde68a'); P.px(g, x + 1, LT + 2, 1, 1, '#fde68a'); }
    // lumen
    P.grad(g, 0, LT + 2, W, LB, '#9f1239', '#7f1d1d');
    for (let i = 0; i < 12; i += 1) P.rbc(g, (i * 17 + s.t * 46) % (W + 8) - 4, MID + 4 + (i % 3) * 5, 3);
    P.rect(g, 0, LB, W, 2, '#fda4af'); P.rect(g, 0, LB - 1, W, 1, '#be185d');
    P.stripes(g, LB + 2, H, '#3b2430', '#42283a', 6);
    // neutrophils, bonds while sticking
    s.n.forEach((n) => {
      if (s.t < n.d) return;
      if (n.st === 'stick' || n.st === 'squeeze' && n.y > LT) for (let i = -1; i <= 1; i += 1) P.line(g, n.x + i * 4, n.y - 2, n.x + i * 5, LT + 1, '#facc15');
      neutro(g, n);
    });
    // the four steps along the bottom
    const n0 = s.n[0], st = ['roll', 'stick', 'squeeze', 'chase'].indexOf(n0.st === 'flow' ? 'roll' : n0.st);
    for (let i = 0; i < 4; i += 1) P.rect(g, 6 + i * 12, 124, 10, 4, i <= st ? '#4ade80' : 'rgba(255,255,255,.2)');
  }

  function paintPhago(g, s) {
    P.stripes(g, 0, H, '#1d2b2f', '#213237', 6);
    const CX = 70, CY = 64, R = 34;
    P.glow(g, CX, CY, R + 10, '186,230,253', 0.15);
    P.blob(g, CX, CY, R, R, '#e0f2fe', '#64748b', '#ffffff');
    for (let i = 0; i < 14; i += 1) P.px(g, CX - 20 + (i * 13) % 40, CY - 22 + (i * 17) % 44, 1, 1, '#c4b5fd');   // granules
    // receptors for IgG and C3b on the membrane facing the germ
    for (let a = -0.8; a <= 0.8; a += 0.27) { const x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R; P.px(g, x, y - 1, 2, 3, '#0ea5e9'); }
    // the arms (pseudopods) reaching round the germ
    if (s.arm > 0) for (const sgn of [-1, 1]) {
      const x0 = CX + R * Math.cos(0.55), y0 = CY + sgn * R * Math.sin(0.55), cx = s.bx + 2, cy = CY + sgn * 17, x1 = s.bx + 11, y1 = CY + sgn * 2;
      const N = Math.round(12 * s.arm);
      for (let i = 0; i <= N; i += 1) { const u = i / 12, v = 1 - u; P.disc(g, v * v * x0 + 2 * u * v * cx + u * u * x1, v * v * y0 + 2 * u * v * cy + u * u * y1, 4, '#e0f2fe'); }
    }
    // the lobed nucleus
    [[52, 50], [46, 64], [54, 78]].forEach(([x, y]) => P.disc(g, x, y, 6, '#6366f1'));
    P.line(g, 52, 54, 46, 60, '#6366f1', 2); P.line(g, 46, 68, 54, 74, '#6366f1', 2);
    // lysosomes on their way to the phagosome
    [[60, 36], [40, 90], [74, 98]].forEach(([x, y]) => { const lx = P.lerp(x, s.bx, s.lys), ly = P.lerp(y, CY, s.lys); if (s.lys < 1) P.disc(g, lx, ly, 3, '#a855f7'); });
    const bx = s.bx;
    if (bx < 100 || s.t > 5) { // phagosome / phagolysosome
      P.disc(g, bx, CY, 11, s.lys >= 1 ? 'rgba(168,85,247,.45)' : 'rgba(186,230,253,.9)'); P.ring(g, bx, CY, 11, s.lys >= 1 ? '#a855f7' : '#7dd3fc');
    }
    // the bacterium, coated with opsonins, breaking up once killed
    if (s.kill < 1) {
      const a = 1 - s.kill;
      g.globalAlpha = a; P.bacterium(g, bx, CY, s.t, { len: 11, r: 3, flag: s.t < 3 }); g.globalAlpha = 1;
      if (s.ops > 0) for (let i = 0; i < Math.round(s.ops * 8); i += 1) P.px(g, bx - 7 + (i * 5) % 15, i % 2 ? CY - 4 : CY + 4, 2, 1, `rgba(250,204,21,${a})`);
    } else for (let i = 0; i < 8; i += 1) P.px(g, bx - 6 + (i * 7) % 12, CY - 3 + (i * 5) % 7, 1, 1, '#65a30d');
    s.bac.forEach((b) => P.px(g, bx + Math.cos(b.a) * b.r, CY + Math.sin(b.a) * b.r, 1, 1, b.life < 0.25 ? '#fef08a' : '#f472b6'));
    for (let i = 0; i < 3; i += 1) P.rect(g, 6 + i * 12, 124, 10, 4, i <= (s.t < 3 ? 0 : s.t < 8.3 ? 1 : 2) ? '#4ade80' : 'rgba(255,255,255,.2)');
  }

  const paint = (g, s) => (s.key === 'recruit' ? paintRecruit(g, s) : paintPhago(g, s));
  const lead = (s) => s.n[0];
  const tags = {
    roll: { ar: 'تدحرج · selectins', en: 'Rolling · selectins', x: (s) => lead(s).x, y: (s) => lead(s).y - 5, lx: 50, ly: 108 },
    stick: { ar: 'التصاق · integrins', en: 'Firm adhesion · integrins', x: (s) => lead(s).x, y: (s) => lead(s).y + 2, lx: 120, ly: 112 },
    dia: { ar: 'عبور بين الخلايا', en: 'Transmigration (diapedesis)', x: (s) => lead(s).x, y: (s) => lead(s).y, lx: 52, ly: 30 },
    chemo: { ar: 'chemotaxis: C5a · IL-8 · LTB4', en: 'Chemotaxis: C5a · IL-8 · LTB4', x: () => BX - 14, y: () => BY + 16, lx: 96, ly: 14 },
    venule: { ar: 'وريد صغير (venule)', en: 'Post-capillary venule', x: () => 30, y: () => MID + 8, lx: 30, ly: 92 },
    ops: { ar: 'opsonins: IgG · C3b', en: 'Opsonins: IgG · C3b', x: (s) => s.bx, y: () => 60, lx: 160, ly: 40 },
    pso: { ar: 'phagosome + lysosome', en: 'Phagosome + lysosome', x: (s) => s.bx, y: () => 64, lx: 150, ly: 104 },
    ros: { ar: 'NADPH oxidase → O₂⁻ → MPO → HOCl', en: 'NADPH oxidase → O₂⁻ → MPO → HOCl', x: (s) => s.bx, y: () => 58, lx: 120, ly: 20 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    recruit: { tab: ['التجنيد', 'Recruitment'], end: 15, ev: [
      cap(0, '١. الخلية البيضا بتطلع لطرف الوعاء وبتتدحرج على الـ selectins.', '1. Margination & rolling on selectins.'), [0.4, 'tag', 'venule'], [2, 'tag', 'roll'],
      cap(4.2, '٢. TNF و IL-1 والـ chemokines بيشغّلوا الـ integrins، فبتلتصق بقوة.', '2. TNF, IL-1, chemokines switch on integrins: firm adhesion.'), [4.4, 'tag', 'stick'],
      cap(5.8, '٣. بتعصر حالها بين خلايا البطانة وبتطلع (diapedesis).', '3. It squeezes between endothelial cells (diapedesis).'), [6, 'tag', 'dia'],
      cap(8.2, '٤. بتلحق الإشارة لمصدرها: C5a و IL-8 و LTB4 ومنتجات البكتيريا.', '4. Chemotaxis up the gradient: C5a, IL-8, LTB4, bacterial products.'), [8.4, 'tag', 'chemo'],
      cap(12, 'الـ neutrophils أول 6–24 ساعة، بعدها الـ macrophages.', 'Neutrophils first (6–24 h), then macrophages (24–48 h).')] },
    phago: { tab: ['البلعمة والقتل', 'Phagocytosis'], end: 13, ev: [
      cap(0, '١. التعرّف: الـ opsonins (IgG و C3b) بتغلّف البكتيريا وبتمسك بمستقبلات الخلية.', '1. Recognition: IgG and C3b coat the germ and bind the cell.'), [0.8, 'tag', 'ops'],
      cap(3, '٢. البلع: الخلية بتمدّ أذرعها وبتسكّر على البكتيريا بـ phagosome.', '2. Engulfment: the cell wraps it into a phagosome.'),
      cap(6.5, 'الـ lysosome بيندمج مع الـ phagosome.', 'A lysosome fuses with the phagosome.'), [6.8, 'tag', 'pso'],
      cap(8.3, '٣. القتل بالجذور الحرة: NADPH oxidase بيعمل superoxide، والـ MPO بيحوّله hypochlorite.', '3. Killing by ROS: NADPH oxidase → superoxide; MPO → hypochlorite.'), [8.5, 'tag', 'ros'],
      cap(11.5, 'نقص الـ NADPH oxidase = chronic granulomatous disease.', 'No NADPH oxidase = chronic granulomatous disease.')] },
  };
  S.def('leuko', { dive: 'body:skin', title: 'تجنيد الخلايا البيضا والبلعمة', W, H, order: ['recruit', 'phago'], scenes, tags, fresh, step, paint });
})();
