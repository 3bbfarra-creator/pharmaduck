/* مشهد «الديجوكسين» (2026-12-24)، لفصل فشل القلب بالفارما (lessons.js p1/hf):
   normal — المضخة Na⁺/K⁺ بتطلّع الصوديوم، والكالسيوم بيطلع بعد كل انقباض. dig — الدوا بيسكّر المضخة ← ↑Ca²⁺ جوّا ← انقباض أقوى. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, MY = 40, PX = 48, NX = 120;
  const off = (s) => (s.key === 'dig' ? P.k(s.t, 2.4, 3.6) : 0);          // how far the pump is shut
  const ca = (s) => (s.key === 'dig' ? P.lerp(0.35, 1, P.k(s.t, 4.6, 8)) : 0.35);   // calcium inside
  const beat = (s) => Math.pow(Math.max(0, Math.sin(s.t * 4)), 1.5) * P.lerp(6, 17, (ca(s) - 0.35) / 0.65);

  function paint(g, s) {
    const t = s.t, o = off(s), c = ca(s), b = beat(s);
    P.stripes(g, 0, MY, '#10353d', '#123c45', 6); P.grad(g, 0, MY, 192, 132, '#5b1f2e', '#3d1420');
    P.membrane(g, MY, 0, 192);
    // Na⁺/K⁺ pump: three sodium out, two potassium in, while it runs
    P.blob(g, PX, MY + 6, 15, 13, P.mix('#38bdf8', '#64748b', o), '#0c4a6e', '#e0f2fe'); P.blob(g, PX, MY + 6 + (o < 0.5 ? Math.sin(t * 5) * 3 : 0), 5, 4, '#0c4a6e', '#082f49');
    for (let i = 0; i < 3; i += 1) { const k = ((t * 0.55 * (1 - o) + i / 3) % 1); if (o < 0.9) P.mol(g, PX - 8 + i * 3, P.lerp(MY + 34, MY - 24, k), '#facc15'); }
    for (let i = 0; i < 2; i += 1) { const k = ((t * 0.55 * (1 - o) + i / 2 + 0.2) % 1); if (o < 0.9) P.mol(g, PX + 6 + i * 4, P.lerp(MY - 24, MY + 34, k), '#a78bfa'); }
    if (s.key === 'dig') { const k = P.k(t, 0.8, 2.6), x = P.lerp(6, PX, k), y = P.lerp(8, MY - 7, k); P.blob(g, x, y, 7, 4, '#34d399', '#065f46', '#d1fae5'); P.px(g, x + 6, y - 1, 5, 2, '#065f46'); }
    // sodium left behind inside
    const na = Math.round(3 + (s.key === 'dig' ? P.k(t, 3.4, 6) * 9 : 0)); for (let i = 0; i < na; i += 1) P.mol(g, 12 + (i * 29) % 74, MY + 26 + (i * 11) % 20 + Math.sin(t * 2 + i), '#facc15');
    // the way out for calcium: open, and slower once sodium has piled up inside
    P.blob(g, NX, MY + 6, 11, 11, '#fb923c', '#7c2d12', '#ffedd5');
    const v = P.lerp(1, 0.25, o); for (let i = 0; i < 3; i += 1) { const k = (t * 0.5 * v + i / 3) % 1; if (v > 0.5 || i === 0) P.mol(g, NX + Math.sin(k * 6) * 2, P.lerp(MY + 30, MY - 26, k), '#22d3ee'); }
    const n = Math.round(c * 22); for (let i = 0; i < n; i += 1) P.mol(g, 98 + (i * 17) % 86, MY + 22 + (i * 7) % 24 + Math.sin(t * 3 + i), '#22d3ee');
    // the sarcomere: thin filaments slide in over the thick one
    const y0 = 94; P.rect(g, 14, y0 - 6, 164, 38, '#4a1626');
    for (let r = 0; r < 3; r += 1) { const y = y0 + r * 10; P.rect(g, 62, y + 3, 68, 3, '#c084fc'); for (let i = 0; i < 11; i += 1) P.px(g, 64 + i * 6, y + (i % 2 ? 1 : 6), 2, 2, '#e9d5ff');
      P.rect(g, 24 + b, y, 58, 2, '#fda4af'); P.rect(g, 110 - b, y, 58, 2, '#fda4af'); P.rect(g, 24 + b, y + 7, 58, 2, '#fda4af'); P.rect(g, 110 - b, y + 7, 58, 2, '#fda4af'); }
    P.rect(g, 21 + b, y0 - 4, 3, 34, '#fef3c7'); P.rect(g, 168 - b, y0 - 4, 3, 34, '#fef3c7');
  }
  const T = P.tag, cap = P.cap, tags = {
    pump: T('مضخة Na⁺/K⁺', 'Na⁺/K⁺-ATPase', PX, MY + 6, 52, 86), ex: T('الكالسيوم بيطلع', 'Ca²⁺ leaves', NX, MY - 6, 154, 18),
    mus: T('الـ sarcomere بيقصر', 'Sarcomere shortens', 96, 104, 140, 86), dig: T('Digoxin', 'Digoxin', (s) => P.lerp(6, PX, P.k(s.t, 0.8, 2.6)), (s) => P.lerp(8, MY - 7, P.k(s.t, 0.8, 2.6)), 84, 18),
    na: T('الصوديوم بيتجمّع', 'Na⁺ builds up', 44, MY + 34, 48, 90), ca: T('كالسيوم أكتر جوّا', '↑ intracellular Ca²⁺', 140, MY + 32, 142, 24), inot: T('انقباض أقوى', 'Positive inotropic', 96, 104, 138, 88),
  };
  const scenes = {
    normal: { tab: ['الطبيعي', 'Normal'], end: 9, ev: [cap(0, 'عضلة القلب: المضخة بتطلّع الصوديوم وبتدخّل البوتاسيوم.', 'Heart muscle: the pump moves Na⁺ out and K⁺ in.'), [0.5, 'tag', 'pump'],
      cap(3.4, 'وبعد كل انقباض الكالسيوم بيطلع من الخلية.', 'After each beat, calcium leaves the cell.'), [3.8, 'tag', 'ex'],
      cap(6.4, 'الكالسيوم هو اللي بيخلّي الألياف تنزلق وتنقبض.', 'Calcium is what makes the filaments slide.'), [6.8, 'tag', 'mus']] },
    dig: { tab: ['مع Digoxin', 'With digoxin'], end: 14, ev: [cap(0, 'الـ Digoxin بيسكّر مضخة Na⁺/K⁺.', 'Digoxin blocks the Na⁺/K⁺-ATPase.'), [0.8, 'tag', 'dig'],
      cap(3.8, 'الصوديوم بيتجمّع جوّا، فالكالسيوم ما بيطلع زي قبل.', 'Na⁺ builds up inside, so less Ca²⁺ gets out.'), [4.2, 'tag', 'na'],
      cap(7, 'الكالسيوم بيزيد جوّا الخلية.', 'Intracellular calcium rises.'), [7.6, 'tag', 'ca'],
      cap(10.6, 'فالعضلة بتنقبض أقوى: positive inotropic.', 'So the muscle contracts harder: positive inotropic.'), [11, 'tag', 'inot']] },
  };
  S.def('digoxin', { dive: 'body:heart', figure: true, title: 'الديجوكسين ومضخة الصوديوم', order: ['normal', 'dig'], scenes, tags, paint });
})();
