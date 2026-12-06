/* مشهد «التعقيم» (2026-12-05): الحجرة يسار فيها قوارير وميكروبات (عصيات خضرا، وأبواغ مدوّرة أصعب)، ويمين منحنى عدد
   الأحياء (لوغاريتمي) مع الوقت:
   moist  — الأوتوكلاف: بخار تحت ضغط (15 psi) بيوصل لـ 121 °C، بيمسخ البروتينات، 20 دقيقة بعد فترة التأخّر (لحد ما
            توصل الحرارة لجوّا المنتج). للمحاليل المائية الثابتة حرارياً.
   dry    — الفرن: تجفيف ثم أكسدة؛ فعاليته أقل، فبدّه حرارة أعلى ووقت أطول (المنحنى الأبطأ، وقبله منحنى الرطبة).
   filter — الترشيح بمرشّح 0.22 مايكرومتر: بيشيل الميكروبات وما بيقتلها، للمحاليل اللي ما بتتحمّل الحرارة. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const GX = 106, GY = 12, GW = 80, GH = 74, LAG = 2.5;
  const fresh = (key) => {
    const s = P.base({ key, temp: 25, logN: 6, pts: [], bugs: Array.from({ length: 22 }, (_, i) => ({ x: P.rnd(14, 88), y: P.rnd(20, 84), spore: i % 6 === 0, dead: 0 })), steam: [], drops: [], trapped: 0 });
    if (key === 'filter') s.bugs = Array.from({ length: 16 }, () => ({ x: P.rnd(20, 80), y: P.rnd(14, 40), stop: 0 }));
    return s;
  };
  const slope = (k) => (k === 'moist' ? 0.62 : 0.24);      // log10 per second once hot
  function step(s, dt) {
    const k = s.key;
    if (k === 'filter') {
      s.bugs.forEach((b) => { if (!b.stop) { b.y += 10 * dt; if (b.y >= 62) { b.y = 62; b.stop = 1; s.trapped += 1; } } });
      if (Math.random() < dt * 12) s.drops.push({ x: P.rnd(26, 76), y: 66, vy: 18 });
      s.drops.forEach((d) => { d.y += d.vy * dt; }); s.drops = s.drops.filter((d) => d.y < 100);
      return;
    }
    const top = k === 'moist' ? 121 : 170;
    s.temp += (s.t > 0.4 ? (top - s.temp) * dt * 1.3 : 0);
    if (s.t > LAG) s.logN = Math.max(-1, s.logN - slope(k) * dt);
    const alive = Math.max(0, Math.round(22 * (s.logN / 6)));
    s.bugs.forEach((b, i) => { b.dead = i >= alive ? 1 : 0; if (!b.dead) { b.x += P.rnd(-4, 4) * dt; b.y += P.rnd(-4, 4) * dt; } });
    if (k === 'moist' && Math.random() < dt * 10) s.steam.push({ x: P.rnd(10, 90), y: 92, life: 0 });
    s.steam.forEach((p) => { p.life += dt; p.y -= 16 * dt; }); s.steam = s.steam.filter((p) => p.life < 3);
    s.pts.push([s.t, s.logN]);
  }
  const tx = (t) => GX + 1 + (t / 14) * (GW - 2), ty = (l) => GY + GH - 2 - ((l + 1) / 7) * (GH - 4);
  function paint(g, s) {
    P.stripes(g, 0, H, '#141c22', '#162027', 6);
    if (s.key === 'filter') {
      P.rect(g, 16, 6, 70, 56, '#1e3a5f'); P.rect(g, 18, 8, 66, 54, '#24476f');                 // unfiltered solution
      for (let x = 14; x < 90; x += 2) P.rect(g, x, 62, 1, 3, x % 4 ? '#e5e7eb' : '#94a3b8');   // the membrane
      P.rect(g, 30, 66, 42, 34, 'rgba(147,197,253,.12)'); P.rect(g, 28, 100, 46, 22, '#cbd5e1'); P.rect(g, 30, 102, 42, 18, '#93c5fd');   // sterile container
      s.drops.forEach((d) => P.px(g, d.x, d.y, 1, 2, '#93c5fd'));
      s.bugs.forEach((b, i) => P.bacterium(g, b.x, b.y, s.t + i, { len: 4, r: 1, flag: false }));
      P.rect(g, 104, 24, 82, 60, 'rgba(0,0,0,.25)');
      for (let i = 0; i < 16; i += 1) P.rect(g, 110 + (i % 8) * 9, 36 + Math.floor(i / 8) * 10, 5, 2, i < s.trapped ? '#84cc16' : '#334155');
      P.rect(g, 110, 66, 70, 6, '#0f172a'); P.rect(g, 110, 66, 2, 6, '#4ade80');
      return;
    }
    // chamber
    P.rect(g, 6, 10, 90, 88, s.key === 'moist' ? '#334155' : '#3f2d1d'); P.rect(g, 9, 13, 84, 82, s.key === 'moist' ? '#1e293b' : '#2a1c10');
    const glow = Math.max(0, (s.temp - 25) / 150);
    P.rect(g, 9, 13, 84, 82, `rgba(${s.key === 'moist' ? '147,197,253' : '251,146,60'},${(glow * 0.25).toFixed(2)})`);
    for (let i = 0; i < 4; i += 1) { P.rect(g, 18 + i * 20, 66, 10, 22, '#cbd5e1'); P.rect(g, 19 + i * 20, 72, 8, 15, '#7dd3fc'); }
    s.steam.forEach((p) => P.px(g, p.x + Math.sin(p.life * 4) * 2, p.y, 2, 2, `rgba(226,232,240,${(0.6 - p.life * 0.2).toFixed(2)})`));
    s.bugs.forEach((b) => { if (b.spore) P.disc(g, b.x, b.y, 2, b.dead ? '#57534e' : '#fde047'); else P.rect(g, b.x - 2, b.y - 1, 5, 2, b.dead ? '#57534e' : '#84cc16'); });
    // thermometer
    P.rect(g, 98, 14, 4, 80, '#0f172a'); P.rect(g, 98, 94 - Math.round(76 * Math.min(1, (s.temp - 20) / 160)), 4, Math.round(76 * Math.min(1, (s.temp - 20) / 160)), '#ef4444');
    // graph
    P.rect(g, GX, GY, 1, GH, '#94a3b8'); P.rect(g, GX, GY + GH, GW, 1, '#94a3b8');
    P.rect(g, tx(0), GY, tx(LAG) - tx(0), GH, 'rgba(250,204,21,.10)');
    if (s.key === 'dry') for (let t = LAG; t < 14; t += 0.3) P.px(g, tx(t), ty(Math.max(-1, 6 - slope('moist') * (t - LAG))), 1, 1, '#60a5fa88');
    for (let i = 1; i < s.pts.length; i += 1) P.line(g, tx(s.pts[i - 1][0]), ty(s.pts[i - 1][1]), tx(s.pts[i][0]), ty(s.pts[i][1]), s.key === 'moist' ? '#60a5fa' : '#fb923c');
    P.rect(g, GX, ty(0), GW, 1, 'rgba(74,222,128,.6)');
  }
  const tags = {
    lag: { ar: 'فترة التأخّر', en: 'Lag period', x: () => tx(LAG / 2), y: () => GY + GH + 8, always: ['moist', 'dry'] },
    axis: { ar: 'عدد الأحياء (لوغاريتمي)', en: 'log survivors', always: ['moist', 'dry'], x: () => GX + 44, y: () => GY + GH + 20 },
    spore: { ar: 'الأبواغ أصعب', en: 'Spores resist most', x: (s) => { const b = s.bugs.find((q) => q.spore); return b ? b.x : 20; }, y: (s) => { const b = s.bugs.find((q) => q.spore); return b ? b.y : 20; }, lx: 50, ly: 112 },
    steam: { ar: 'بخار تحت ضغط', en: 'Steam under pressure', x: () => 50, y: () => 40, lx: 50, ly: 112 },
    kill: { ar: 'مسخ البروتينات', en: 'Protein coagulation', x: () => tx(5), y: () => ty(4.2), lx: 162, ly: 34 },
    slow: { ar: 'أبطأ: حرارة أعلى ووقت أطول', en: 'Slower — hotter & longer', x: () => tx(8), y: () => ty(4.6), lx: 158, ly: 34 },
    mem: { ar: 'مرشّح 0.22 مايكرومتر', en: '0.22 µm membrane', always: ['filter'], x: () => 86, y: () => 63, lx: 140, ly: 104 },
    cnt: { ar: 'اللي انحصر بالمرشّح', en: 'Retained on the filter', always: ['filter'], x: () => 145, y: () => 30 },
    zero: { ar: 'ميكروبات بالمحلول: 0', en: 'In the filtrate: none', always: ['filter'], x: () => 145, y: () => 80 },
    trap: { ar: 'الميكروبات بتنحصر', en: 'Microbes retained', x: () => 50, y: () => 60, lx: 50, ly: 110 },
    out: { ar: 'محلول عقيم', en: 'Sterile filtrate', x: () => 50, y: () => 110, lx: 140, ly: 126 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    moist: { tab: ['حرارة رطبة', 'Moist heat'], end: 14, ev: [cap(0, 'الأوتوكلاف: بخار تحت ضغط 15 psi.', 'Autoclave: steam at 15 psi.'), [0.5, 'tag', 'steam'],
      cap(1, 'أول شي فترة تأخّر لحد ما توصل الحرارة لجوّا المنتج.', 'First a lag period until the heat reaches the product.'),
      cap(LAG, 'على 121 °C البخار بيمسخ بروتينات الميكروب، والعدد بينزل خط مستقيم (لوغاريتمي).', 'At 121 °C steam coagulates proteins; counts fall log-linearly.'), [LAG + 1, 'tag', 'kill'],
      cap(8, 'الأبواغ آخر شي بتموت؛ 20 دقيقة على 121 °C بتكفي.', 'Spores die last; 20 minutes at 121 °C is enough.'), [8, 'tag', 'spore']] },
    dry: { tab: ['حرارة جافة', 'Dry heat'], end: 14, ev: [cap(0, 'الفرن: حرارة جافة بدون بخار.', 'Oven: dry heat, no steam.'),
      cap(LAG, 'بيقتل بالتجفيف ثم الأكسدة، وفعاليته أقل من الرطبة…', 'It kills by drying then oxidation — less effective than moist…'),
      cap(6, '…فبدّه حرارة أعلى ووقت أطول (المنحنى الأزرق = الرطبة للمقارنة).', '…so it needs higher temperatures and longer times (blue = moist, for comparison).'), [6, 'tag', 'slow']] },
    filter: { tab: ['الترشيح', 'Filtration'], end: 10, ev: [cap(0, 'محلول ما بيتحمّل الحرارة بيمرّ بمرشّح مسامه 0.22 مايكرومتر.', 'A heat-sensitive solution passes a 0.22 µm filter.'),
      cap(3, 'الميكروبات أكبر من المسام فبتنحصر: بتنشال وما بتموت.', 'Microbes are too big: they are removed, not killed.'), [3.5, 'tag', 'trap'],
      cap(6.5, 'والمحلول بينزل عقيم، وبعدين بينعبى ويتسكّر.', 'The filtrate is sterile, then filled and sealed.'), [6.5, 'tag', 'out']] },
  };
  S.def('steril', { dive: 'bottle', title: 'التعقيم', W, H, order: ['moist', 'dry', 'filter'], scenes, tags, fresh, step, paint,
    badge: (s) => (s.key === 'filter' ? `TRAPPED ${s.trapped}` : s.key === 'moist' ? `${Math.round(s.temp)} °C · 15 psi` : 'DRY HEAT') });
})();
