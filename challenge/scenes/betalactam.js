/* مشهد «البنسلين والبيتا لاكتاماز» (2026-12-05): جدار البكتيريا شبكة ببتيدوغليكان، وإنزيم الترانسببتيداز (PBP)
   بيربط السلاسل ببعض (cross-links).
   pen  — البنسلين بيشبه D-Ala-D-Ala وبيرتبط بالـ PBP بشكل دائم، فما في روابط جديدة، الجدار بيضعف والخلية بتنفجر.
   blac — بكتيريا بتفرز بيتا لاكتاماز: بيفتح حلقة البيتا لاكتام فالبنسلين بيبطل يشتغل، والجدار بيكمل.
   clav — حمض الكلافولانيك بيرتبط بالبيتا لاكتاماز وبيعطّله (مثبّط انتحاري)، فالأموكسيسيلين بيرجع يشتغل (co-amoxiclav). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const X0 = 20, X1 = 172, ROWS = [40, 52, 64, 76, 88];
  const fresh = (key) => P.base({ key, links: [], pbp: [{ x: 40, row: 0, dir: 1, dead: 0 }, { x: 120, row: 2, dir: -1, dead: 0 }, { x: 80, row: 3, dir: 1, dead: 0 }], pen: [], bla: [], cla: [], burst: 0, gap: 0, grow: 0 });
  function step(s, dt) {
    const k = s.key, t = s.t;
    // the wall keeps growing: old links wear out and the PBPs make new ones
    if (Math.random() < dt * 7 && s.links.length) s.links.splice(Math.floor(Math.random() * s.links.length), 1);
    s.pbp.forEach((p) => {
      if (p.dead) return;
      p.x += p.dir * 26 * dt; if (p.x > X1 - 4 || p.x < X0 + 4) { p.dir = -p.dir; p.row = (p.row + 1) % 4; }
      if (Math.random() < dt * 4 && s.links.length < 50) s.links.push({ x: Math.round(p.x), row: p.row });
    });
    if (!s.seeded) for (let i = 0; i < 40; i += 1) s.links.push({ x: Math.round(P.rnd(X0 + 4, X1 - 4)), row: Math.floor(P.rnd(0, 4)) });
    s.seeded = 1;
    // penicillin arrives
    if (t > 2 && s.pen.length < 8 && Math.random() < dt * 3) s.pen.push({ x: P.rnd(X0, X1), y: 6, st: 'go', open: 0 });
    // beta-lactamase in the 'blac' and 'clav' scenes; clavulanate arriving to block it
    if ((k === 'blac' || k === 'clav') && !s.bla.length) for (let i = 0; i < 3; i += 1) s.bla.push({ x: 40 + i * 56, y: 22, off: 0 });
    if (k === 'clav' && t > 1 && s.cla.length < 3 && Math.random() < dt * 2) s.cla.push({ x: P.rnd(X0, X1), y: 4, to: s.cla.length });
    s.cla.forEach((c) => { const b = s.bla[c.to]; if (!b) return; c.x += (b.x - c.x) * dt * 2; c.y += (b.y - c.y) * dt * 2; if (Math.hypot(b.x - c.x, b.y - c.y) < 3) b.off = 1; });
    s.pen.forEach((q) => {
      if (q.st !== 'go') return;
      q.y += 16 * dt;
      const b = s.bla.find((e) => !e.off && Math.abs(e.x - q.x) < 30 && Math.abs(e.y - q.y) < 8);
      if (b) { q.st = 'cut'; q.open = 1; return; }
      const p = s.pbp.find((e) => !e.dead && Math.abs(e.x - q.x) < 12 && Math.abs(ROWS[e.row] + 6 - q.y) < 8);
      if (p) { q.st = 'bound'; p.dead = 1; q.p = p; return; }
      if (q.y > 36) { const free = s.pbp.find((e) => !e.dead); if (free) { q.x += (free.x - q.x) * dt * 2; q.y = Math.min(q.y, ROWS[free.row] + 6); } }
    });
    s.pen.forEach((q) => { if (q.st === 'cut') q.y -= 6 * dt; if (q.p) { q.x = q.p.x; q.y = ROWS[q.p.row] + 6; } });
    s.gap = Math.max(0, 1 - s.links.length / 40);
    if (s.pbp.every((p) => p.dead) && s.gap > 0.6) s.burst = Math.min(1, s.burst + dt * 0.6);
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#14232b', '#172830', 6);
    if (s.bla.length) P.rect(g, X0, 16, X1 - X0, 14, 'rgba(147,197,253,.08)');   // periplasm with the enzyme
    // glycan strands
    ROWS.forEach((y, i) => { for (let x = X0; x < X1; x += 6) P.cell(g, x, y, 5, 5, i % 2 ? '#fbbf24' : '#a3e635', i % 2 ? '#92400e' : '#365314'); });   // NAG · NAM sugars
    // cross-links (between a row and the next)
    s.links.forEach((l) => P.rect(g, l.x, ROWS[l.row] + 4, 1, ROWS[l.row + 1] - ROWS[l.row] - 4, '#e2e8f0'));
    // the cell inside, swelling and bursting through a weak wall
    const bulge = Math.round(s.burst * 18);
    P.rect(g, X0, 96, X1 - X0, 30, '#365314');
    if (s.burst > 0) { P.disc(g, 96, 96 - bulge / 2, 10 + bulge, '#4d7c0f'); if (s.burst > 0.8) for (let i = 0; i < 12; i += 1) P.px(g, 96 + Math.cos(i) * (24 + s.t % 2 * 6), 70 + Math.sin(i) * 20, 2, 2, '#a3e635'); }
    s.pbp.forEach((p) => P.blob(g, p.x, ROWS[p.row] + 8, 4, 4, p.dead ? '#64748b' : '#38bdf8', '#0c4a6e', '#e0f2fe'));
    s.bla.forEach((b) => { P.blob(g, b.x, b.y, 5, 5, b.off ? '#64748b' : '#f472b6', '#831843', '#fce7f3'); if (!b.off && Math.floor(s.t * 4) % 2) P.px(g, b.x + 2, b.y - 1, 4, 3, '#14232b'); });
    s.cla.forEach((c) => P.mol(g, c.x, c.y, '#a78bfa'));
    // penicillin: the 4-membered beta-lactam ring (a square), opened when cut
    s.pen.forEach((q) => {
      if (q.open) { P.rect(g, q.x - 3, q.y - 2, 2, 5, '#ef4444'); P.rect(g, q.x + 2, q.y - 2, 2, 5, '#ef4444'); }
      else { P.rect(g, q.x - 3, q.y - 3, 6, 6, '#ef4444'); P.rect(g, q.x - 1, q.y - 1, 2, 2, '#14232b'); P.rect(g, q.x + 3, q.y - 1, 4, 2, '#fca5a5'); }
    });
  }
  const tags = {
    pg: { ar: 'ببتيدوغليكان', en: 'Peptidoglycan', x: () => 30, y: () => 42, lx: 30, ly: 112 },
    pbp: { ar: 'ترانسببتيداز (PBP)', en: 'Transpeptidase · PBP', x: (s) => s.pbp[0].x, y: (s) => ROWS[s.pbp[0].row] + 8, lx: 150, ly: 112 },
    pen: { ar: 'البنسلين', en: 'Penicillin · β-lactam ring', x: (s) => (s.pen[0] ? s.pen[0].x : 96), y: (s) => (s.pen[0] ? s.pen[0].y : 20), lx: 60, ly: 8 },
    lyse: { ar: 'الخلية بتنفجر', en: 'Lysis', x: () => 96, y: () => 80, lx: 150, ly: 30 },
    bla: { ar: 'بيتا لاكتاماز', en: 'β-lactamase', x: (s) => (s.bla[1] ? s.bla[1].x : 96), y: () => 22, lx: 150, ly: 8 },
    cla: { ar: 'حمض الكلافولانيك', en: 'Clavulanic acid', x: (s) => (s.cla[0] ? s.cla[0].x : 96), y: (s) => (s.cla[0] ? s.cla[0].y : 20), lx: 40, ly: 8 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    pen: { tab: ['البنسلين', 'Penicillin'], end: 15, ev: [cap(0, 'إنزيم PBP بيربط سلاسل الببتيدوغليكان ببعض، فالجدار بيضل قوي.', 'PBPs cross-link the peptidoglycan to keep the wall strong.'), [0.3, 'tag', 'pg'], [1.2, 'tag', 'pbp'],
      cap(2.5, 'البنسلين (ومثله السيفالوسبورين) بيشبه D-Ala-D-Ala، فبيرتبط بالـ PBP بشكل دائم.', 'Penicillin (like a cephalosporin) mimics D-Ala-D-Ala and binds the PBP for good.'), [3, 'tag', 'pen'],
      cap(7, 'ما في روابط جديدة، فالجدار بيضعف والخلية بتنتفخ وبتنفجر.', 'No new cross-links → a weak wall → the cell bursts.'), [9, 'tag', 'lyse']] },
    blac: { tab: ['بيتا لاكتاماز', 'β-lactamase'], end: 11, ev: [cap(0, 'هالبكتيريا بتفرز إنزيم بيتا لاكتاماز.', 'This bacterium makes β-lactamase.'), [0.4, 'tag', 'bla'],
      cap(3, 'بيفتح حلقة البيتا لاكتام، فالبنسلين بيبطل يشتغل.', 'It opens the β-lactam ring → penicillin is inactivated.'), [3.5, 'tag', 'pen'],
      cap(7, 'والـ PBP بيكمّل شغله، فالبكتيريا مقاومة.', 'The PBPs keep working: the bacterium is resistant.'), [7, 'tag', 'pbp']] },
    clav: { tab: ['+ كلافولانيك', '+ Clavulanate'], end: 16, ev: [cap(0, 'نفس البكتيريا، بس منعطي أموكسيسيلين مع حمض الكلافولانيك.', 'Same bacterium, now amoxicillin + clavulanic acid.'), [1.2, 'tag', 'cla'],
      cap(3, 'الكلافولانيك بيرتبط بالبيتا لاكتاماز وبيعطّله: مثبّط انتحاري.', 'Clavulanate binds and disables β-lactamase (suicide inhibitor).'), [3.5, 'tag', 'bla'],
      cap(6.5, 'فالبنسلين بيوصل للـ PBP وبيرجع يقتل البكتيريا.', 'Penicillin reaches the PBPs and kills again.'), [9.5, 'tag', 'lyse']] },
  };
  S.def('betalactam', { dive: 'dish', title: 'البنسلين والبيتا لاكتاماز', W, H, order: ['pen', 'blac', 'clav'], scenes, tags, fresh, step, paint });
})();
