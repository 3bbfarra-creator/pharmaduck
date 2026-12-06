/* مشهد «Hexokinase مقابل Glucokinase» (2026-12-06), for biochem2-data.js («Hexokinase vs glucokinase»):
   one tab: two saturation curves, rate against blood glucose. Hexokinase (all tissues, Km ~0.01 mmol/L, high
   affinity) is already full at fasting glucose, so the brain and muscle always get their share. Glucokinase (liver
   only, Km ~20 mmol/L, induced by insulin) barely works when fasting and speeds up only after a meal, so the liver
   takes the extra sugar and stores it as glycogen. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const X0 = 22, X1 = 180, Y0 = 104, YT = 22, GMAX = 30;        // plot: glucose 0..30 mmol/L
  const hk = (c) => c / (0.4 + c);                                // drawn Km stretched to be visible
  const gk = (c) => c / (20 + c) * 1.6;
  const xg = (c) => X0 + (c / GMAX) * (X1 - X0);
  const yv = (v) => Y0 - Math.min(1, v) * (Y0 - YT);

  const fresh = (key) => P.base({ key, glc: 5, g: [] });
  function step(s, dt) {
    const t = s.t;
    // fasting → meal → back down
    s.glc = t < 4 ? 5 : t < 8 ? P.lerp(5, 22, P.ease((t - 4) / 3)) : P.lerp(22, 6, P.ease(Math.min(1, (t - 9) / 3)));
    if (Math.random() < dt * 20 * gk(s.glc)) s.g.push({ x: 150, y: 118, k: 0 });
    s.g.forEach((q) => { q.k += dt; }); s.g = s.g.filter((q) => q.k < 1.2);
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    P.rect(g, X0, YT - 6, 1, Y0 - YT + 8, '#475569'); P.rect(g, X0, Y0 + 2, X1 - X0, 1, '#475569');
    // fasting and after-meal zones
    P.rect(g, xg(4), YT - 4, xg(6) - xg(4), Y0 - YT + 6, 'rgba(56,189,248,.08)');
    P.rect(g, xg(15), YT - 4, xg(25) - xg(15), Y0 - YT + 6, 'rgba(251,191,36,.08)');
    // Km markers
    P.px(g, xg(20), Y0 - 2, 1, 6, '#fbbf24');
    let a = null, b = null;
    for (let x = X0; x <= X1; x += 1) {
      const c = ((x - X0) / (X1 - X0)) * GMAX, ya = yv(hk(c)), yb = yv(gk(c));
      if (a != null) { P.line(g, x - 1, a, x, ya, '#38bdf8', 2); P.line(g, x - 1, b, x, yb, '#fbbf24', 2); }
      a = ya; b = yb;
    }
    // the moving glucose line and the two dots on it
    const x = xg(s.glc);
    for (let y = YT - 4; y < Y0; y += 4) P.px(g, x, y, 1, 2, 'rgba(255,255,255,.5)');
    P.disc(g, x, yv(hk(s.glc)), 4, '#38bdf8'); P.disc(g, x, yv(gk(s.glc)), 4, '#fbbf24');
    // liver storing glycogen while glucokinase runs
    P.blob(g, 150, 120, 8, 8, '#7c2d12', 'rgba(0,0,0,.5)');
    s.g.forEach((q) => P.px(g, 150 + Math.cos(q.k * 6) * q.k * 10, 120 - q.k * 8, 2, 2, '#fde68a'));
    // a little brain getting its share all along
    P.blob(g, 40, 120, 7, 7, '#c4b5fd', 'rgba(0,0,0,.5)'); P.px(g, 36, 118, 8, 2, '#7c3aed');
  }

  const tags = {
    hk: { ar: 'Hexokinase: كل الأنسجة، ألفة عالية', en: 'Hexokinase: all tissues, high affinity', x: () => xg(3), y: () => yv(hk(3)), lx: 70, ly: 12 },
    full: { ar: 'مليان حتى والسكر واطي', en: 'Full even at low sugar', x: () => xg(5), y: () => yv(hk(5)), lx: 40, ly: 40 },
    brain: { ar: 'الدماغ والعضل بياخدوا حصّتهم', en: 'Brain and muscle get their share', x: () => 40, y: () => 120, lx: 70, ly: 126 },
    gk: { ar: 'Glucokinase: الكبد بس، Km ≈ 20', en: 'Glucokinase: liver only, Km ≈ 20', x: () => xg(20), y: () => yv(gk(20)), lx: 150, ly: 46 },
    meal: { ar: 'بعد الأكل: الكبد بيشتغل', en: 'After a meal: the liver steps in', x: (s) => xg(s.glc), y: (s) => yv(gk(s.glc)), lx: 120, ly: 12 },
    store: { ar: 'بيخزّن جلايكوجين، والإنسولين بيحفّزه', en: 'Stores glycogen; insulin induces it', x: () => 150, y: () => 120, lx: 110, ly: 126 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    curves: { tab: ['المنحنيين', 'Two curves'], end: 13, ev: [
      cap(0, 'نفس الخطوة الأولى (جلوكوز ← G6P) بإنزيمين مختلفين.', 'The same first step (glucose → G6P), two different enzymes.'),
      cap(1.4, 'الـ Hexokinase بكل الأنسجة، ألفته عالية فبيتشبّع بسرعة.', 'Hexokinase, in every tissue, has high affinity and saturates early.'), [1.6, 'tag', 'hk'], [2.8, 'tag', 'full'], [3.4, 'tag', 'brain'],
      cap(4.4, 'الـ Glucokinase بالكبد بس، Km عالي، فبالصيام بالكاد بيشتغل.', 'Glucokinase is in the liver only; high Km, so it barely works when fasting.'), [4.6, 'tag', 'gk'],
      cap(7.4, 'بعد الأكل (فوق 100 مغ/دل) بيسرّع، والكبد بيخزّن الزيادة.', 'After a meal (above 100 mg/dL) it speeds up and the liver stores the extra.'), [7.6, 'tag', 'meal'], [8.6, 'tag', 'store']] },
  };
  S.def('kinase', { title: 'Hexokinase مقابل Glucokinase', W, H, order: ['curves'], scenes, tags, fresh, step, paint });
})();
