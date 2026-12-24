/* مشهد «الخشب واللحاء» (2026-12-05), for the botany challenge (botany-data.js «Complex permanent tissues»):
   xylem  — dead, empty pipes: water pulled up from the roots to the leaves. Tracheids are narrow and pointed and
            water seeps through pits; vessel elements are wide, stacked, and open to each other (perforations).
   phloem — living sieve tubes carrying sugar from the leaf down to a store. A sieve tube has no nucleus, so the
            companion cell beside it (big nucleus) does the loading and unloading through plasmodesmata. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const XT = 14, XB = 118;                       // the pipes run top (leaf) to bottom (root)
  const TR = 54, VE = 120;                       // tracheid column · vessel column
  const ST = 60, CC = 92;                        // sieve tube · companion cell

  const fresh = (key) => P.base({ key, w: [], s: [], pull: 0, load: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'xylem') {
      s.pull = t < 2 ? 0 : Math.min(1, (t - 2) / 2);
      // water drops rise in both columns; in the tracheid column they pause at every pit
      if (s.pull > 0 && Math.random() < dt * 7) s.w.push({ x: Math.random() < 0.5 ? TR : VE, y: XB - 4, v: 0 });
      s.w.forEach((d) => {
        const slow = d.x === TR && Math.abs(((d.y - 20) % 26)) < 3;    // crossing a pit wall
        d.y -= (slow ? 7 : 26) * s.pull * dt;
      });
      s.w = s.w.filter((d) => d.y > XT - 2);
    } else {
      s.load = Math.min(1, t / 2.5);
      if (t > 1.4 && Math.random() < dt * 6) s.s.push({ y: XT + 8, k: 0 });
      s.s.forEach((g) => { g.y += 24 * dt; if (g.y > 70 && g.k < 1) g.k = Math.min(1, g.k + dt); });
      s.s = s.s.filter((g) => g.y < XB - 6);
    }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#14281c', '#163020', 6);
    // leaf at the top, root at the bottom
    P.rect(g, 0, 0, W, XT - 2, '#166534');
    for (let x = 6; x < W; x += 14) P.blob(g, x, 6, 5, 5, '#22c55e', 'rgba(0,0,0,.5)');
    P.rect(g, 0, XB + 2, W, H - XB - 2, '#78350f');
    for (let x = 8; x < W; x += 16) for (let y = XB + 6; y < H; y += 6) P.px(g, x + (y % 12), y, 3, 1, '#a16207');

    if (s.key === 'xylem') {
      // left column: tracheids — narrow, pointed, closed end walls with pits
      P.rect(g, TR - 9, XT, 18, XB - XT, '#d6c3a5');
      for (let y = XT + 6; y < XB; y += 26) {
        P.rect(g, TR - 9, y, 18, 2, '#8b6f47');                       // the slanted end wall
        P.px(g, TR - 9, y - 2, 4, 2, '#8b6f47'); P.px(g, TR + 5, y + 2, 4, 2, '#8b6f47');
        [-5, 0, 5].forEach((d) => P.px(g, TR + d - 1, y, 2, 2, '#f5efe2'));   // pits
      }
      P.rect(g, TR - 7, XT + 2, 14, XB - XT - 4, 'rgba(125,211,252,.10)');
      // right column: vessel elements — wide, with holes (perforations) between them
      P.rect(g, VE - 13, XT, 26, XB - XT, '#d6c3a5');
      for (let y = XT + 8; y < XB; y += 30) {
        P.rect(g, VE - 13, y, 26, 2, '#8b6f47');
        P.rect(g, VE - 7, y, 14, 2, 'rgba(125,211,252,.35)');          // the perforation: an open hole
        [-11, 11].forEach((d) => P.px(g, VE + d - 1, y - 12, 2, 3, '#f5efe2'));
      }
      P.rect(g, VE - 11, XT + 2, 22, XB - XT - 4, 'rgba(125,211,252,.10)');
      s.w.forEach((d) => { P.disc(g, d.x, d.y, d.x === VE ? 3 : 2, '#38bdf8'); P.px(g, d.x - 1, d.y - 2, 1, 1, '#bae6fd'); });
      // the pull from the leaf
      if (s.pull > 0.2) for (let i = 0; i < 4; i += 1) { const y = XT + 4 - ((s.t * 14 + i * 5) % 10); P.px(g, 24 + i * 44, y, 2, 3, '#7dd3fc'); }
    } else {
      // one sieve tube with its sieve plates, the companion cell beside it, and a store below
      P.rect(g, ST - 11, XT, 22, XB - XT, '#bbf7d0');
      P.rect(g, ST - 9, XT + 2, 18, XB - XT - 4, '#dcfce7');
      for (let y = XT + 20; y < XB; y += 28) { P.rect(g, ST - 11, y, 22, 3, '#4d7c0f'); for (let d = -8; d <= 8; d += 4) P.px(g, ST + d, y, 2, 3, '#dcfce7'); }
      P.rect(g, CC - 8, XT + 10, 16, 70, '#86efac'); P.rect(g, CC - 6, XT + 12, 12, 66, '#bbf7d0');
      P.blob(g, CC, 52, 6, 6, '#15803d', 'rgba(0,0,0,.5)');                                  // the big nucleus
      for (let y = 30; y < 76; y += 10) P.rect(g, ST + 11, y, CC - 8 - (ST + 11), 2, '#4d7c0f');   // plasmodesmata
      // sugar being loaded in from the leaf, then carried down
      if (s.load > 0.2) for (let i = 0; i < 5; i += 1) P.px(g, 100 + i * 14, XT + 4 + ((s.t * 10 + i * 4) % 8), 2, 2, '#fbbf24');
      s.s.forEach((x2) => P.px(g, ST - 4 + ((x2.y * 7) % 9), x2.y, 3, 3, '#f59e0b'));
      P.blob(g, 150, 104, 13, 13, '#a16207', 'rgba(0,0,0,.5)'); P.blob(g, 150, 104, 10, 10, '#ca8a04', 'rgba(0,0,0,.5)');
      for (let i = 0; i < Math.round(s.load * 6); i += 1) P.px(g, 144 + (i % 3) * 5, 100 + (i >> 1) * 5, 3, 3, '#fde68a');
    }
  }

  const tags = {
    tr: { ar: 'tracheid: ضيقة، pits بس', en: 'Tracheid: narrow, pits only', x: () => TR, y: () => 40, lx: 46, ly: 126 },
    ve: { ar: 'vessel: أعرض، perforations', en: 'Vessel: wider, perforations', x: () => VE, y: () => 44, lx: 140, ly: 126 },
    up: { ar: 'ماء وأملاح لفوق', en: 'Water & salts upward', x: () => 96, y: () => 20, lx: 96, ly: 6 },
    dead: { ar: 'خلايا ميتة وفاضية', en: 'Dead, empty cells', x: () => TR, y: () => 90, lx: 20, ly: 60 },
    st: { ar: 'sieve tube: حية، بلا نواة', en: 'Sieve tube: living, no nucleus', x: () => ST, y: () => 40, lx: 30, ly: 126 },
    cc: { ar: 'companion cell: نواة كبيرة', en: 'Companion cell: big nucleus', x: () => CC, y: () => 52, lx: 150, ly: 20 },
    pd: { ar: 'plasmodesmata', en: 'Plasmodesmata', x: () => (ST + CC) / 2, y: () => 62, lx: 140, ly: 60 },
    down: { ar: 'غذاء للأعضاء المخزّنة', en: 'Food to storage organs', x: () => 150, y: () => 104, lx: 120, ly: 126 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    xylem: { tab: ['الخشب', 'Xylem'], end: 12, ev: [
      cap(0, 'الخشب أنابيب من خلايا ميتة وفاضية، فما في شي بيعيق الماء.', 'Xylem: dead, empty cells, so nothing blocks the water.'), [0.8, 'tag', 'dead'],
      cap(2.4, 'التبخّر من الأوراق بيسحب الماء والأملاح من الجذور لفوق.', 'Evaporation from the leaves pulls water and salts up from the roots.'), [2.6, 'tag', 'up'],
      cap(5.5, 'الـ tracheid ضيقة ومدببة، والماء بيرشح من الـ pits.', 'A tracheid is narrow and pointed; water seeps through pits.'), [5.7, 'tag', 'tr'],
      cap(8.2, 'الـ vessel element أعرض ومفتوح على اللي بعده بـ perforations، فالمرور أسرع.', 'A vessel element is wider and open through perforations: faster flow.'), [8.4, 'tag', 've']] },
    phloem: { tab: ['اللحاء', 'Phloem'], end: 12, ev: [
      cap(0, 'اللحاء خلايا حية: الـ sieve tube بتنقل الغذاء من الورقة لتحت.', 'Phloem is living: sieve tubes carry food down from the leaf.'), [0.8, 'tag', 'st'],
      cap(3, 'بس هي بتفقد نواتها عند النضج، فمين بيشتغل؟', 'It loses its nucleus when mature, so who does the work?'),
      cap(5, 'الـ companion cell بنواتها الكبيرة بتحمّل وبتفرّغ المواد العضوية.', 'The companion cell, with its big nucleus, loads and unloads.'), [5.2, 'tag', 'cc'], [6.6, 'tag', 'pd'],
      cap(8.5, 'الغذاء بيوصل للأعضاء المخزّنة (وبالـ gymnosperms: sieve cells و albuminous cells).', 'Food reaches storage organs (gymnosperms: sieve cells + albuminous cells).'), [8.7, 'tag', 'down']] },
  };
  S.def('vascular', { dive: 'plant:stem', title: 'الخشب واللحاء', W, H, order: ['xylem', 'phloem'], scenes, tags, fresh, step, paint });
})();
