/* مشهد «الهيموغلوبين والأكسجين» (2026-12-05): أربع وحدات (2 ألفا و2 بيتا)، بكل وحدة هيم بيمسك O2.
   lungs — ضغط O2 عالي: أول جزيء بيرتبط بصعوبة، وكل واحد بيسهّل اللي بعده (التعاونية، منحنى S): بيوصل ~98%.
   tissue — ضغط O2 واطي، ومعه CO2 وH+ (تأثير بور): بيقلّ تمسّكه فبيعطي الأكسجين للأنسجة.
   co    — أول أكسيد الكربون بيرتبط بالهيم أقوى من O2 بحوالي 200 مرة، فبيحتل المكان والأنسجة بتجوع. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const HX = 96, HY = 66;
  const SITES = [[-14, -12], [14, -12], [-14, 12], [14, 12]];
  const fresh = (key) => P.base({ key, site: SITES.map(() => (key === 'tissue' ? 'o2' : null)), gas: [], co2: [], sat: key === 'tissue' ? 1 : 0, spawn: 0, coN: 0 });
  function step(s, dt) {
    const k = s.key;
    const pO2 = k === 'lungs' ? 1 : k === 'tissue' ? 0.25 : 1;
    s.spawn -= dt;
    if (s.spawn <= 0 && s.gas.length < 16 * pO2 + 2) { s.spawn = 0.15; s.gas.push({ t: 'o2', x: P.rnd(6, W - 6), y: P.rnd(6, H - 6), vx: P.rnd(-12, 12), vy: P.rnd(-12, 12) }); }
    if (k === 'co' && s.t > 2.5 && s.coN < 3 && Math.random() < dt * 2.5) { s.coN += 1; s.gas.push({ t: 'co', x: P.rnd(6, W - 6), y: 6, vx: P.rnd(-10, 10), vy: 12 }); }
    if (k === 'tissue' && s.co2.length < 10 && Math.random() < dt * 3) s.co2.push({ x: P.rnd(6, W - 6), y: H - 6, vx: P.rnd(-8, 8), vy: -P.rnd(6, 12) });
    const bound = s.site.filter((x) => x === 'o2').length;
    s.gas.forEach((g2) => {
      if (g2.gone) return;
      if (g2.t === 'co') { g2.vx += (HX - g2.x) * dt * 0.6; g2.vy += (HY - g2.y) * dt * 0.6; }
      g2.x += g2.vx * dt; g2.y += g2.vy * dt; g2.vx += P.rnd(-25, 25) * dt; g2.vy += P.rnd(-25, 25) * dt;
      if (g2.x < 4 || g2.x > W - 4) g2.vx = -g2.vx; if (g2.y < 4 || g2.y > H - 4) g2.vy = -g2.vy;
      const i = SITES.findIndex(([dx, dy], j) => !s.site[j] && Math.hypot(HX + dx - g2.x, HY + dy - g2.y) < 13);
      if (i >= 0) {
        // cooperative: each O2 already on makes the next easier; carbon monoxide sticks at once
        const p = g2.t === 'co' ? 1 : k === 'tissue' ? 0.05 : 0.25 + bound * 0.5;
        if (Math.random() < dt * 22 * p) { s.site[i] = g2.t; g2.gone = 1; }
      }
    });
    s.gas = s.gas.filter((g2) => !g2.gone);
    // O2 also comes off now and then everywhere (it is a balance); in the lungs it is back at once, but carbon monoxide
    // never lets go, so with CO around the sites slowly fill with CO
    if (k !== 'tissue') s.site.forEach((v, j) => { if (v === 'o2' && Math.random() < dt * (k === 'co' && s.t > 3 ? 0.35 : 0.03)) s.site[j] = null; });
    // in the tissues O2 lets go (the more CO2 and acid around, the easier)
    if (k === 'tissue') s.site.forEach((v, j) => { if (v === 'o2' && Math.random() < dt * (0.25 + s.co2.length * 0.05)) { s.site[j] = null; const [dx, dy] = SITES[j]; s.gas.push({ t: 'o2', x: HX + dx * 2, y: HY + dy * 2, vx: dx * 2, vy: dy * 2, out: 1 }); } });
    s.co2.forEach((c) => { c.x += c.vx * dt; c.y += c.vy * dt; if (c.y < 20) c.vy = Math.abs(c.vy); });
    s.sat += (s.site.filter((x) => x === 'o2').length / 4 - s.sat) * Math.min(1, dt * 2);
  }
  function paint(g, s) {
    const k = s.key;
    P.stripes(g, 0, H, k === 'tissue' ? '#3a1630' : '#13283a', k === 'tissue' ? '#44193a' : '#163044', 6);
    // the four subunits
    SITES.forEach(([dx, dy], j) => {
      const v = s.site[j], c = j < 2 ? '#dc2626' : '#b91c1c';
      P.blob(g, HX + dx, HY + dy, 13, 13, v ? (j < 2 ? '#ef4444' : '#dc2626') : '#7f1d1d', '#450a0a', v ? '#fecaca' : '#b91c1c'); for (let i = 0; i < 4; i += 1) P.line(g, HX + dx - 8 + i * 4, HY + dy - 6, HX + dx - 6 + i * 4, HY + dy + 6, 'rgba(0,0,0,.18)');   // helices
      P.blob(g, HX + dx, HY + dy, 4, 3, '#fbbf24', '#92400e', '#fef3c7'); P.px(g, HX + dx - 1, HY + dy - 1, 2, 2, '#92400e'); if (v) P.glow(g, HX + dx, HY + dy, 7, '251,191,36', 0.3);   // heme + iron
      if (v === 'o2') P.mol(g, HX + dx - 2, HY + dy - 6, '#93c5fd', { pair: '#93c5fd' });
      if (v === 'co') { P.disc(g, HX + dx - 2, HY + dy - 6, 2, '#111827'); P.disc(g, HX + dx + 2, HY + dy - 6, 2, '#ef4444'); }
      void c;
    });
    s.gas.forEach((g2) => { if (g2.t === 'o2') { P.px(g, g2.x - 2, g2.y, 2, 2, '#93c5fd'); P.px(g, g2.x, g2.y, 2, 2, '#93c5fd'); } else { P.px(g, g2.x - 2, g2.y, 2, 2, '#111827'); P.px(g, g2.x, g2.y, 2, 2, '#ef4444'); } });
    s.co2.forEach((c) => { P.px(g, c.x - 2, c.y, 2, 2, '#9ca3af'); P.px(g, c.x, c.y, 2, 2, '#111827'); P.px(g, c.x + 2, c.y, 2, 2, '#9ca3af'); });
    // saturation meter
    P.rect(g, 10, 116, 100, 7, 'rgba(0,0,0,.45)'); P.rect(g, 10, 116, Math.round(100 * s.sat), 7, '#60a5fa');
  }
  const tags = {
    hb: { ar: 'الهيموغلوبين: 2α + 2β', en: 'Hemoglobin α2β2', x: () => HX, y: () => HY - 26, lx: 50, ly: 12 },
    heme: { ar: 'الهيم والحديد', en: 'Heme · Fe²⁺', x: () => HX + 14, y: () => HY + 12, lx: 156, ly: 100 },
    sat: { ar: 'التشبّع بالأكسجين', en: 'O₂ saturation', x: () => 60, y: () => 119, lx: 150, ly: 122 },
    co2: { ar: 'CO2 وحموضة', en: 'CO₂ · H⁺ (Bohr)', x: (s) => (s.co2[0] ? s.co2[0].x : 40), y: (s) => (s.co2[0] ? s.co2[0].y : 100), lx: 150, ly: 14 },
    co: { ar: 'أول أكسيد الكربون', en: 'Carbon monoxide', x: () => HX - 14, y: () => HY - 18, lx: 150, ly: 14 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    lungs: { tab: ['بالرئة', 'In the lungs'], end: 10, ev: [cap(0, 'الهيموغلوبين أربع وحدات، بكل وحدة هيم بيمسك O2.', 'Four subunits, each heme holds one O₂.'), [0.3, 'tag', 'hb'], [1.5, 'tag', 'heme'],
      cap(3.5, 'أول O2 بيرتبط بصعوبة، وكل واحد بيسهّل اللي بعده: تعاونية.', 'The first O₂ binds slowly; each makes the next easier (cooperative).'),
      cap(7, 'بالرئة الضغط عالي، فبيتشبّع تقريباً كله.', 'High pO₂ in the lungs → almost fully saturated.'), [7, 'tag', 'sat']] },
    tissue: { tab: ['بالأنسجة', 'In the tissues'], end: 10, ev: [cap(0, 'بالأنسجة الضغط واطي، وفي CO2 وحموضة.', 'Low pO₂ in tissues, with CO₂ and acid.'), [1, 'tag', 'co2'],
      cap(4, 'تمسّكه بالأكسجين بيقل (تأثير بور)، فبيعطيه للخلايا.', 'Its grip loosens (Bohr effect) → O₂ goes to the cells.'), [5, 'tag', 'sat']] },
    co: { tab: ['أول أكسيد الكربون', 'CO poisoning'], end: 11, ev: [cap(0, 'بالرئة عادي…', 'In the lungs as usual…'),
      cap(2.8, 'بس CO بيرتبط بالهيم أقوى من O2 بحوالي 200 مرة.', 'CO binds heme ~200× more tightly than O₂.'), [3.2, 'tag', 'co'],
      cap(7, 'بيحتل المكان، فالتشبّع بالأكسجين بيقل والأنسجة بتجوع.', 'It takes the sites → less O₂ carried; tissues starve.'), [7, 'tag', 'sat']] },
  };
  S.def('hemoglobin', { dive: 'body:blood', title: 'الهيموغلوبين والأكسجين', W, H, order: ['lungs', 'tissue', 'co'], scenes, tags, fresh, step, paint, keep: ['sat'] });
})();
