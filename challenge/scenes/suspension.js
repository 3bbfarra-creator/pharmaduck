/* مشهد «المعلّقات: ستوكس والتلبّد» (2026-12-05): ثلاث قناني جنب بعض.
   stokes — سرعة الترسيب ∝ d²(ρ₁−ρ₂)/η: حبيبات صغيرة، كبيرة، وكبيرة بوسط لزج.
   floc   — غير المتلبّد: حبة حبة، ببطء، السائل فوق عكر، والراسب مضغوط (hard cake) ما بيرجع بالرج.
            المتلبّد: تجمعات رخوة بتنزل بسرعة، السائل صافي، والراسب منفوش (F عالي) بيرجع بالرج. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const BOT = 116, TOP = 22;
  const fresh = (key) => {
    const s = P.base({ key, jars: [] });
    const jar = (x, cfg) => { const j = Object.assign({ x, w: 46, p: [], shake: 0 }, cfg); for (let i = 0; i < cfg.n; i += 1) j.p.push({ x: x + P.rnd(4, j.w - 4), y: P.rnd(TOP + 4, BOT - 30), v: 0, rest: 0 }); s.jars.push(j); };
    if (key === 'stokes') { jar(10, { n: 36, d: 1, eta: 1, lab: 'small' }); jar(72, { n: 36, d: 2.6, eta: 1, lab: 'big' }); jar(134, { n: 36, d: 2.6, eta: 4, lab: 'thick' }); }
    else { jar(22, { n: 70, d: 1.4, eta: 1, floc: 0 }); jar(118, { n: 70, d: 1, eta: 1, floc: 1 }); }
    return s;
  };
  function step(s, dt) {
    s.jars.forEach((j) => {
      // Stokes: speed grows with d² and falls with viscosity; a floc settles like one big particle
      const v = 2.2 * (j.floc ? 9 : j.d * j.d) / j.eta;
      let level = BOT - 1;
      const settled = j.p.filter((q) => q.rest).length;
      // how high the sediment is: a cake packs tight, flocs stay fluffy
      const per = j.floc ? 0.62 : j.floc === 0 ? 0.16 : 0.3;
      level = BOT - 1 - settled * per;
      j.p.forEach((q, i) => {
        if (j.shake > 0) { q.rest = 0; q.y = P.rnd(TOP + 4, BOT - 8); return; }
        if (q.rest) return;
        const jitter = j.floc === 0 ? P.rnd(-0.6, 0.6) : 0;
        q.y += (v + (j.floc ? 0 : P.rnd(-1, 1))) * dt; q.x += jitter * dt * 4;
        if (j.floc && i % 7) { const lead = j.p[i - (i % 7)]; q.x = lead.x + ((i % 7) % 3) * 2 - 2; q.y = lead.y + Math.floor((i % 7) / 3) * 2; }   // flocs move together
        if (q.y >= level) { q.y = level - P.rnd(0, 2); q.rest = 1; }
      });
      if (j.shake > 0) j.shake -= dt;
    });
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#14232b', '#172830', 6);
    s.jars.forEach((j) => {
      const thick = j.eta > 1;
      P.rect(g, j.x - 2, TOP - 6, j.w + 4, BOT - TOP + 10, '#cbd5e1'); P.rect(g, j.x, TOP - 4, j.w, BOT - TOP + 5, thick ? '#3f6f86' : '#1e4256');
      // a cloudy liquid above the sediment when the particles are loose (deflocculated)
      const floating = j.p.filter((q) => !q.rest).length;
      if (j.floc === 0 && floating) P.rect(g, j.x, TOP - 4, j.w, BOT - TOP + 5, `rgba(255,255,255,${Math.min(0.25, floating / 200).toFixed(2)})`);
      j.p.forEach((q) => { const r = j.floc ? 1 : Math.round(j.d) - 1; if (r > 0) P.blob(g, q.x, q.y, r, r, '#fde68a', '#a16207', '#fffbeb'); else P.px(g, q.x, q.y, 2, 2, '#fde68a'); });
      // a hard cake: packed band at the bottom
      if (j.floc === 0) { const n = j.p.filter((q) => q.rest).length; if (n > 30) P.rect(g, j.x, BOT - Math.round(n * 0.16), j.w, Math.round(n * 0.16), '#d6b45a'); }
    });
  }
  const tags = {
    small: { ar: 'حبيبات صغيرة: أبطأ', en: 'Small d → slower', x: () => 33, y: () => 70, lx: 33, ly: 12 },
    big: { ar: 'كبيرة: أسرع (d²)', en: 'Large d → much faster', x: () => 95, y: () => 100, lx: 95, ly: 12 },
    thick: { ar: 'وسط لزج: أبطأ', en: 'Higher viscosity η → slower', x: () => 157, y: () => 70, lx: 157, ly: 12 },
    defl: { ar: 'غير متلبّد', en: 'Deflocculated', always: ['floc'], x: () => 45, y: () => 10 },
    fl: { ar: 'متلبّد', en: 'Flocculated', always: ['floc'], x: () => 141, y: () => 10 },
    cake: { ar: 'راسب مضغوط: hard cake', en: 'Caking', x: () => 45, y: () => BOT - 4, lx: 70, ly: 70 },
    clear: { ar: 'سائل صافي وراسب منفوش', en: 'Clear liquid · fluffy sediment', x: () => 141, y: () => 50, lx: 110, ly: 40 },
    shake: { ar: 'رج', en: 'Shake', x: () => 96, y: () => 66, lx: 96, ly: 66 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const shake = (t, which) => [t, 'do', (s) => { s.jars.forEach((j, i) => { if (which.includes(i)) { j.shake = 0.6; } }); }];
  const scenes = {
    stokes: { tab: ['قانون ستوكس', 'Stokes’ law'], end: 11, ev: [cap(0, 'سرعة الترسيب بتزيد مع مربّع حجم الحبيبة ومع فرق الكثافة.', 'Settling speed rises with d² and the density difference.'), [0.5, 'tag', 'small'], [2, 'tag', 'big'],
      cap(5, 'وبتقل كل ما زادت لزوجة الوسط.', 'And falls as the viscosity rises.'), [5, 'tag', 'thick'],
      cap(8, 'فبنقلّل الترسيب بحبيبات أصغر ووسط أكثف ولزوجة أعلى.', 'So: smaller particles, closer densities, a thicker vehicle.')] },
    floc: { tab: ['متلبّد وغير متلبّد', 'Floc vs defloc'], end: 15, ev: [cap(0, 'غير المتلبّد حبة حبة وببطء؛ المتلبّد تجمعات رخوة بتنزل بسرعة.', 'Deflocculated: one by one, slowly. Flocculated: loose flocs, fast.'),
      cap(5, 'غير المتلبّد: السائل عكر، والراسب بينضغط لـ hard cake.', 'Deflocculated: cloudy liquid, a packed cake forms.'), [6, 'tag', 'cake'],
      cap(8, 'المتلبّد: السائل صافي والراسب منفوش.', 'Flocculated: clear liquid, a fluffy sediment.'), [8, 'tag', 'clear'],
      cap(11, 'منرجّ: المتلبّد بيرجع بسهولة، والكعكة المضغوطة لا.', 'Shake: the flocs redisperse; the cake does not.'), shake(11.2, [1]), [11.2, 'do', (s) => { const j = s.jars[0]; j.p.forEach((q, i) => { if (q.rest && i % 4 === 0) { q.rest = 0; q.y -= 10; } }); }]] },
  };
  S.def('suspension', { dive: 'bottle', title: 'المعلّقات: ستوكس والتلبّد', W, H, order: ['stokes', 'floc'], scenes, tags, fresh, step, paint });
})();
