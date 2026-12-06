/* مشهد «منحنى النمو» (2026-12-05): بكتيريا بوسط مغلق، وعددها (لوغاريتمي) بينرسم وإحنا ماشيين:
   lag — بتتأقلم وبتصنع إنزيمات، بدون انقسام · log — انقسام ثنائي منتظم، العدد بيتضاعف (أكتر وقت حساسة للمضادات)
   stationary — الغذاء بيخلص والفضلات بتتراكم، الانقسام = الموت · death — الموت أكتر من الانقسام. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const GX = 104, GY = 12, GW = 80, GH = 72;          // graph area
  const fresh = (key) => P.base({ key, cells: [{ x: 40, y: 60, a: 0, dead: 0 }], logN: 0, pts: [], food: 1, ph: 0 });
  const PH = (t) => (t < 2.5 ? 0 : t < 8 ? 1 : t < 12 ? 2 : 3);
  function step(s, dt) {
    const ph = PH(s.t); s.ph = ph;
    const rate = ph === 1 ? 0.55 : 0;                                // doublings per second (log phase)
    const die = ph === 3 ? 0.18 : 0;
    s.logN += (rate - die) * dt * 0.301;                             // log10
    s.food = Math.max(0, s.food - (ph >= 1 ? dt * 0.12 : 0));
    // the picture: up to ~70 drawn cells following the count
    const want = Math.min(70, Math.round(Math.pow(10, s.logN * 2.1)));   // drawn cells follow the count (scaled)
    const live = s.cells.filter((c) => !c.dead);
    if (live.length < want) { const m = live[Math.floor(Math.random() * live.length)]; if (m) s.cells.push({ x: Math.max(8, Math.min(92, m.x + P.rnd(-8, 8))), y: Math.max(20, Math.min(106, m.y + P.rnd(-8, 8))), a: 0, dead: 0 }); }
    if (ph === 3 && Math.random() < dt * 6) { const m = live[Math.floor(Math.random() * live.length)]; if (m) m.dead = 1; }
    s.cells.forEach((c) => { c.a += dt; c.x += P.rnd(-3, 3) * dt; c.y += P.rnd(-3, 3) * dt; });
    s.pts.push([s.t, s.logN]); if (s.pts.length > 900) s.pts.shift();
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#14232b', '#172830', 6);
    // flask
    P.rect(g, 6, 16, 92, 96, '#cbd5e1'); P.rect(g, 8, 18, 88, 92, `rgb(${Math.round(30 + (1 - s.food) * 60)},${Math.round(58 + s.food * 20)},${Math.round(80 - (1 - s.food) * 30)})`);
    s.cells.forEach((c, i) => P.bacterium(g, c.x, c.y, 0, { len: 3, r: 1, c: c.dead ? '#57534e' : '#84cc16', edge: c.dead ? '#292524' : '#365314', flag: false, ang: (i % 5) * 0.6 }));
    // graph: axes, phase bands, the curve
    P.rect(g, GX, GY, 1, GH, '#94a3b8'); P.rect(g, GX, GY + GH, GW, 1, '#94a3b8');
    const tx = (t) => GX + 1 + (t / 15) * (GW - 2), ty = (l) => GY + GH - 2 - (l / 1.9) * (GH - 6);
    [[0, 2.5], [2.5, 8], [8, 12], [12, 15]].forEach(([a, b], i) => P.rect(g, tx(a), GY, Math.max(1, tx(b) - tx(a)), GH, i === s.ph ? 'rgba(74,222,128,.12)' : 'rgba(255,255,255,.02)'));
    for (let i = 1; i < s.pts.length; i += 1) P.line(g, tx(s.pts[i - 1][0]), ty(s.pts[i - 1][1]), tx(s.pts[i][0]), ty(s.pts[i][1]), '#4ade80');
    P.rect(g, 8, 116, 88, 5, 'rgba(0,0,0,.4)'); P.rect(g, 8, 116, Math.round(88 * s.food), 5, '#facc15');   // nutrients left
  }
  const ph = (i, ar, en, a, b) => ({ ar, en, always: true, x: () => GX + 1 + (((a + b) / 2) / 15) * (GW - 2), y: () => GY + GH + 8 + (i % 2) * 9 });
  const tags = {
    p0: ph(0, 'تأخّر', 'Lag', 0, 2.5), p1: ph(1, 'لوغاريتمي', 'Log', 2.5, 8), p2: ph(2, 'ثبات', 'Stationary', 8, 12), p3: ph(3, 'موت', 'Death', 12, 15),
    food: { ar: 'الغذاء', en: 'Nutrients', x: () => 50, y: () => 118, lx: 50, ly: 8 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    curve: { tab: ['المراحل الأربعة', 'The 4 phases'], end: 15, ev: [cap(0, 'التأخّر: البكتيريا بتتأقلم وبتصنع إنزيمات، بدون انقسام.', 'Lag: adapting, making enzymes, no division yet.'),
      cap(2.5, 'اللوغاريتمي: انقسام ثنائي، العدد بيتضاعف بانتظام؛ أكتر وقت بتأثر فيه المضادات.', 'Log: binary fission, steady doubling — most sensitive to antibiotics.'),
      cap(8, 'الثبات: الغذاء بيخلص والفضلات بتتراكم، فالانقسام بيساوي الموت.', 'Stationary: food runs out, waste builds; division = death.'), [8, 'tag', 'food'],
      cap(12, 'الموت: الخلايا بتموت أسرع من ما بتنقسم.', 'Death: cells die faster than they divide.')] },
  };
  S.def('growth', { dive: 'dish', title: 'منحنى النمو', W, H, order: ['curve'], scenes, tags, fresh, step, paint });
})();
