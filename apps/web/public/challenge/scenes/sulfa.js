/* مشهد «السلفا والتريميثوبريم» (2026-12-05): البكتيريا بتصنع الفولات بنفسها، والإنسان بياخده من الأكل:
   PABA ←(dihydropteroate synthase)← حمض ثنائي هيدرو الفوليك ←(DHFR)← رباعي هيدرو الفوليك ← قواعد الـ DNA.
   sulfa — السلفوناميد بيشبه الـ PABA وبينافسه على الإنزيم الأول (تثبيط تنافسي)، فالفولات بيقل: كابح للنمو.
   cotri — مع التريميثوبريم اللي بيثبّط DHFR: حصار متتالي، تأثير تآزري (co-trimoxazole). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const E1 = [64, 40], E2 = [128, 40];
  const ST = [[18, 40], [96, 40], [160, 40], [160, 96]];   // PABA → DHF → THF → DNA
  const fresh = (key) => P.base({ key, m: [], made: 0, rate: 0, last: 0, sul: [], tmp: [] });
  function step(s, dt) {
    const k = s.key, t = s.t;
    if (Math.random() < dt * 4) s.m.push({ x: 8, y: 40 + P.rnd(-6, 6), st: 0 });
    if (k !== 'normal' && t > 2 && s.sul.length < 7 && Math.random() < dt * 3) s.sul.push({ x: P.rnd(10, 60), y: P.rnd(60, 80), on: 0 });
    if (k === 'cotri' && t > 4.5 && s.tmp.length < 4 && Math.random() < dt * 3) s.tmp.push({ x: P.rnd(100, 150), y: P.rnd(64, 84), on: 0 });
    const e1Blocked = () => s.sul.some((q) => q.on);
    const e2Blocked = () => s.tmp.some((q) => q.on);
    // the inhibitors take turns sitting on their enzyme (competitive: they come and go)
    s.sul.forEach((q) => { if (!q.on) { q.x += (E1[0] - q.x) * dt * 0.8; q.y += (E1[1] + 8 - q.y) * dt * 0.8; if (Math.hypot(E1[0] - q.x, E1[1] + 8 - q.y) < 4 && !e1Blocked() && Math.random() < dt * 1.2) q.on = 0.8; } else { q.on -= dt; if (q.on <= 0) { q.on = 0; q.x += P.rnd(-30, 30); q.y += 24; } } });
    s.tmp.forEach((q) => { if (!q.on) { q.x += (E2[0] - q.x) * dt * 0.8; q.y += (E2[1] + 8 - q.y) * dt * 0.8; if (Math.hypot(E2[0] - q.x, E2[1] + 8 - q.y) < 4 && !e2Blocked()) q.on = 2.5; } else { q.on -= dt; if (q.on <= 0) { q.on = 0; q.y += 14; } } });
    s.m.forEach((q) => {
      const tgt = ST[q.st + 1]; if (!tgt) { q.gone = 1; s.made += 1; return; }
      const gate = q.st === 0 ? E1 : q.st === 1 ? E2 : null;
      const blocked = (q.st === 0 && e1Blocked()) || (q.st === 1 && e2Blocked());
      const tx = gate && blocked ? gate[0] - 8 : tgt[0], ty = gate && blocked ? gate[1] : tgt[1];
      q.x += Math.sign(tx - q.x) * Math.min(Math.abs(tx - q.x), 30 * dt); q.y += Math.sign(ty - q.y) * Math.min(Math.abs(ty - q.y), 30 * dt);
      if (Math.abs(q.x - tgt[0]) < 1 && Math.abs(q.y - tgt[1]) < 1) q.st += 1;
    });
    s.m = s.m.filter((q) => !q.gone).slice(-50);
    s.rate += ((s.made - s.last) / Math.max(dt, 1e-3) - s.rate) * Math.min(1, dt * 0.5); s.last = s.made;
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#14232b', '#172830', 6);
    P.line(g, 18, 40, 160, 40, 'rgba(255,255,255,.15)', 2); P.line(g, 160, 40, 160, 96, 'rgba(255,255,255,.15)', 2);
    [E1, E2].forEach(([x, y], i) => { const b = i ? s.tmp.some((q) => q.on) : s.sul.some((q) => q.on); P.disc(g, x, y, 8, b ? '#64748b' : '#38bdf8'); P.rect(g, x - 3, y - 8, 6, 5, '#14232b'); });
    const COL = ['#facc15', '#fb923c', '#4ade80', '#a78bfa'];
    s.m.forEach((q) => P.rect(g, q.x - 2, q.y - 2, 4, 4, COL[q.st]));
    s.sul.forEach((q) => { P.rect(g, q.x - 2, q.y - 2, 4, 4, '#ef4444'); P.px(g, q.x + 2, q.y - 1, 3, 2, '#fca5a5'); });
    s.tmp.forEach((q) => { P.disc(g, q.x, q.y, 2, '#f472b6'); });
    // DNA being built at the end
    const n = Math.min(14, Math.round(s.rate * 4));
    for (let i = 0; i < 14; i += 1) { P.rect(g, 150 + (i % 7) * 4, 104 + Math.floor(i / 7) * 8, 3, 6, i < n ? '#a78bfa' : 'rgba(255,255,255,.1)'); }
  }
  const node = (i, ar, en) => ({ ar, en, always: true, x: () => ST[i][0], y: () => ST[i][1] - 14 });
  const tags = {
    n0: node(0, 'PABA', 'PABA'), n1: node(1, 'ثنائي هيدرو الفولات', 'Dihydrofolate'), n2: node(2, 'رباعي هيدرو الفولات', 'Tetrahydrofolate'),
    dna: { ar: 'قواعد DNA', en: 'Purines · DNA', always: true, x: () => 164, y: () => 126 },
    e1: { ar: 'إنزيم 1', en: 'Dihydropteroate synthase', x: () => E1[0], y: () => E1[1], lx: 64, ly: 70 },
    e2: { ar: 'إنزيم DHFR', en: 'Dihydrofolate reductase', x: () => E2[0], y: () => E2[1], lx: 110, ly: 104 },
    sul: { ar: 'السلفا بتشبه PABA', en: 'Sulfonamide mimics PABA', x: (s) => (s.sul[0] ? s.sul[0].x : 40), y: (s) => (s.sul[0] ? s.sul[0].y : 70), lx: 40, ly: 108 },
    tmp: { ar: 'تريميثوبريم', en: 'Trimethoprim', x: (s) => (s.tmp[0] ? s.tmp[0].x : 120), y: (s) => (s.tmp[0] ? s.tmp[0].y : 70), lx: 100, ly: 120 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    normal: { tab: ['صنع الفولات', 'Folate synthesis'], end: 9, ev: [cap(0, 'البكتيريا بتصنع الفولات من PABA بإنزيمين، وبتحتاجه لتصنع DNA.', 'Bacteria build folate from PABA in two enzyme steps, for DNA.'), [0.5, 'tag', 'e1'], [2.5, 'tag', 'e2'],
      cap(5, 'الإنسان ما بيصنعه، بياخده من الأكل؛ عشان هيك هالطريق هدف آمن.', 'Humans take folate from food — so this route is a safe target.')] },
    sulfa: { tab: ['السلفا', 'Sulfonamide'], end: 12, ev: [cap(0, 'السلفوناميد بيشبه الـ PABA…', 'The sulfonamide looks like PABA…'), [2.2, 'tag', 'sul'],
      cap(3.5, '…فبينافسه على الإنزيم الأول: تثبيط تنافسي.', '…and competes for the first enzyme (competitive).'), [3.5, 'tag', 'e1'],
      cap(7, 'الفولات بيقل، والبكتيريا بتوقف نمو: كابح للنمو.', 'Less folate → growth stops (bacteriostatic).')] },
    cotri: { tab: ['+ تريميثوبريم', '+ Trimethoprim'], end: 13, ev: [cap(0, 'السلفا على الإنزيم الأول…', 'Sulfonamide on the first enzyme…'), [2.2, 'tag', 'sul'],
      cap(4.5, '…والتريميثوبريم على الـ DHFR: حصار بخطوتين ورا بعض.', '…and trimethoprim on DHFR: a sequential blockade.'), [5, 'tag', 'tmp'],
      cap(8.5, 'التأثير مع بعض أقوى بكتير (co-trimoxazole).', 'Together they are synergistic (co-trimoxazole).')] },
  };
  S.def('sulfa', { dive: 'dish', title: 'السلفا والتريميثوبريم', W, H, order: ['normal', 'sulfa', 'cotri'], scenes, tags, fresh, step, paint });
})();
