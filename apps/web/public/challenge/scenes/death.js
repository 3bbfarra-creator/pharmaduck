/* مشهد «النخر مقابل الموت المبرمج» (2026-12-05):
   necrosis  — أذى شديد (نقص أكسجين، سموم): الخلية بتنتفخ، الغشاء بيتمزّق، المحتوى بيتسرّب لبرّا، فبيجي التهاب.
   apoptosis — موت مبرمج بالطاقة (ATP): الخلية بتنكمش، الكروماتين بيتكثّف، الغشاء بيعمل فقاعات، وبتتقسّم لأجسام
               صغيرة مغلّفة، والبلعم بياكلها بهدوء، بدون التهاب. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CX = 96, CY = 64;
  const fresh = (key) => P.base({ key, r: 26, nuc: 9, leak: [], bodies: [], wbc: [], mac: null, k: 0 });
  function step(s, dt) {
    const t = s.t;
    if (s.key === 'necro') {
      if (t > 1 && t < 5) s.r = Math.min(34, s.r + dt * 2.2);
      if (t > 5 && !s.burst) { s.burst = 1; for (let i = 0; i < 40; i += 1) { const a = P.rnd(0, 6.28); s.leak.push({ x: CX + Math.cos(a) * s.r, y: CY + Math.sin(a) * s.r, vx: Math.cos(a) * P.rnd(8, 22), vy: Math.sin(a) * P.rnd(8, 22) }); } }
      s.leak.forEach((l) => { l.x += l.vx * dt; l.y += l.vy * dt; l.vx *= 1 - dt * 0.8; l.vy *= 1 - dt * 0.8; });
      s.nuc = t > 5 ? Math.max(2, s.nuc - dt * 2) : s.nuc;
      if (t > 7 && s.wbc.length < 6 && Math.random() < dt * 2) s.wbc.push({ x: Math.random() < 0.5 ? -4 : W + 4, y: P.rnd(20, 110) });
      s.wbc.forEach((w) => { w.x += (CX - w.x) * dt * 0.5; w.y += (CY - w.y) * dt * 0.3; });
    } else {
      if (t > 1 && t < 5) s.r = Math.max(17, s.r - dt * 2.4);
      s.k = Math.min(1, Math.max(0, (t - 2) / 3));           // chromatin condensing
      if (t > 6 && !s.split) { s.split = 1; for (let i = 0; i < 5; i += 1) { const a = i * 1.26; s.bodies.push({ x: CX, y: CY, tx: CX + Math.cos(a) * 16, ty: CY + Math.sin(a) * 14, r: 5 }); } }
      s.bodies.forEach((b) => { b.x += (b.tx - b.x) * dt * 2; b.y += (b.ty - b.y) * dt * 2; });
      if (t > 8.5) { if (!s.mac) s.mac = { x: W + 10, y: CY }; s.mac.x += (CX + 4 - s.mac.x) * dt * 0.8; s.bodies.forEach((b) => { if (Math.abs(b.x - s.mac.x) < 14) b.gone = 1; }); }
    }
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#1d2b2f', '#213237', 6);
    // neighbouring cells
    [[24, 30], [168, 34], [26, 104], [166, 100]].forEach(([x, y]) => { P.disc(g, x, y, 14, '#f2c6a0'); P.disc(g, x, y, 4, '#7c3aed'); });
    if (s.key === 'necro') {
      if (!s.burst) { P.disc(g, CX, CY, s.r, '#f9a8d4'); P.disc(g, CX, CY, s.r - 2, '#fbcfe8'); }
      else { for (let a = 0; a < 6.28; a += 0.18) if (Math.sin(a * 5) > -0.2) P.px(g, CX + Math.cos(a) * s.r, CY + Math.sin(a) * s.r, 2, 2, '#f9a8d4'); }
      P.disc(g, CX, CY, Math.round(s.nuc), s.burst ? '#a78bfa' : '#7c3aed');
      s.leak.forEach((l) => P.px(g, l.x, l.y, 2, 2, '#fde68a'));
      s.wbc.forEach((w) => { P.disc(g, w.x, w.y, 4, '#e0f2fe'); P.disc(g, w.x - 1, w.y, 1, '#6366f1'); P.disc(g, w.x + 2, w.y + 1, 1, '#6366f1'); });
      if (s.t > 7) for (let i = 0; i < 6; i += 1) P.ring(g, CX, CY, 38 + i * 2 + (s.t * 8) % 6, 'rgba(239,68,68,.35)');
    } else {
      if (!s.split) {
        P.disc(g, CX, CY, Math.round(s.r), '#f2c6a0');
        if (s.t > 4) for (let a = 0; a < 6.28; a += 1.05) P.disc(g, CX + Math.cos(a + s.t) * s.r, CY + Math.sin(a + s.t) * s.r, 3, '#f2c6a0');   // blebs
        P.disc(g, CX, CY, Math.round(9 - s.k * 3), s.k > 0.5 ? '#4c1d95' : '#7c3aed');
        if (s.k > 0.6) [[-2, -2], [2, 1], [-1, 3]].forEach(([dx, dy]) => P.disc(g, CX + dx, CY + dy, 1, '#1e1b4b'));
      }
      s.bodies.forEach((b) => { if (b.gone) return; P.disc(g, b.x, b.y, b.r, '#f2c6a0'); P.px(g, b.x - 1, b.y - 1, 2, 2, '#4c1d95'); });
      if (s.mac) { P.disc(g, s.mac.x, s.mac.y, 15, '#93c5fd'); P.disc(g, s.mac.x + 6, s.mac.y, 4, '#1e3a8a'); s.bodies.filter((b) => b.gone).forEach((b, i) => P.disc(g, s.mac.x - 6 + i * 3, s.mac.y - 3 + (i % 2) * 5, 2, '#f2c6a0')); }
    }
  }
  const tags = {
    swell: { ar: 'الخلية بتنتفخ', en: 'Cell swelling', x: () => CX + 26, y: () => CY - 18, lx: 150, ly: 66 },
    leak: { ar: 'المحتوى بيتسرّب', en: 'Contents leak out', x: () => CX + 40, y: () => CY + 20, lx: 150, ly: 122 },
    infl: { ar: 'التهاب', en: 'Inflammation', x: (s) => (s.wbc[0] ? s.wbc[0].x : CX), y: (s) => (s.wbc[0] ? s.wbc[0].y : CY), lx: 40, ly: 66 },
    shrink: { ar: 'انكماش وتكثّف الكروماتين', en: 'Shrinkage · condensed chromatin', x: () => CX, y: () => CY, lx: 120, ly: 120 },
    bodies: { ar: 'أجسام مبرمجة', en: 'Apoptotic bodies', x: () => CX + 16, y: () => CY, lx: 150, ly: 70 },
    mac: { ar: 'بلعم، بدون التهاب', en: 'Phagocyte, no inflammation', x: (s) => (s.mac ? s.mac.x : CX), y: () => CY + 12, lx: 60, ly: 122 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    necro: { tab: ['النخر', 'Necrosis'], end: 11, ev: [cap(0, 'أذى شديد زي نقص الأكسجين: المضخّات بتوقف والمي بتدخل.', 'Severe injury (e.g. hypoxia): pumps fail, water rushes in.'),
      [1.5, 'tag', 'swell'], cap(5, 'الغشاء بيتمزّق والمحتوى بيتسرّب لبرّا.', 'The membrane bursts; the contents leak out.'), [5.2, 'tag', 'leak'],
      cap(7.5, 'المحتوى المتسرّب بيجذب خلايا الالتهاب.', 'The leaked contents call in inflammatory cells.'), [8, 'tag', 'infl']] },
    apo: { tab: ['الموت المبرمج', 'Apoptosis'], end: 12, ev: [cap(0, 'موت منظّم بيحتاج طاقة: الخلية بتنكمش والكروماتين بيتكثّف.', 'Programmed, energy-using death: the cell shrinks, chromatin condenses.'),
      [2.5, 'tag', 'shrink'], cap(5, 'الغشاء بيعمل فقاعات، والخلية بتتقسّم لأجسام مغلّفة.', 'The membrane blebs; the cell breaks into wrapped bodies.'), [6.5, 'tag', 'bodies'],
      cap(8.5, 'البلعم بياكلها بهدوء، فما في التهاب.', 'A phagocyte eats them quietly: no inflammation.'), [9.5, 'tag', 'mac']] },
  };
  S.def('death', { dive: 'body:heart', title: 'النخر والموت المبرمج', W, H, order: ['necro', 'apo'], scenes, tags, fresh, step, paint });
})();
