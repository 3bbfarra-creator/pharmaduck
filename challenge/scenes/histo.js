/* مشهد «من العينة للشريحة» (2026-12-24)، لمقدمة الباثو (patho-data.js intro 2): formalin ← alcohol ← xylene ← paraffin ← microtome ← H&E */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const ST = 2.6, LIQ = ['#a7f3d0', '#bae6fd', '#ddd6fe', '#fef3c7'], LIQ2 = ['#5fae92', '#6ba6c4', '#9a90c9', '#d6b95c'];
  function sample(g, x, y, c, k) { P.cell(g, x - 13, y - 9, 26, 18, c, '#7c2d12'); for (let i = 0; i < 8; i += 1) P.px(g, x - 10 + (i * 7) % 21, y - 6 + (i * 5) % 13, 2, 2, `rgba(124,45,18,${k})`); }
  function paint(g, s) {
    const t = s.t, n = Math.min(5, Math.floor(t / ST)), q = t - n * ST; P.stripes(g, 0, 96, '#12333a', '#153b43', 6); P.grad(g, 0, 96, 192, 132, '#a8a29e', '#78716c'); P.rect(g, 0, 96, 192, 1, '#e7e5e4');
    // where we are, as six dots
    for (let i = 0; i < 6; i += 1) P.blob(g, 56 + i * 16, 124, i === n ? 4 : 3, i === n ? 4 : 3, i <= n ? '#facc15' : '#57534e', '#292524');
    if (n < 4) {
      const y = 70 - 46 * (1 - P.k(q, 0, 0.7)) , out = q > ST - 0.35 ? (q - ST + 0.35) * 100 : 0;
      P.rect(g, 58, 36, 76, 62, '#e2e8f0'); P.rect(g, 60, 36, 72, 60, '#12333a'); P.grad(g, 60, 46, 72, 96, LIQ[n], LIQ2[n]); P.rect(g, 60, 46, 72, 1, '#fff'); P.rect(g, 62, 48, 2, 42, 'rgba(255,255,255,.5)');
      const col = ['#c2745a', '#b98068', '#dca995', '#eec9b6'][n]; sample(g, 96, y - out, col, 0.5 - n * 0.1);
      if (n === 0) for (let i = 0; i < 8; i += 1) { const k = P.k(q, 0.5 + i * 0.1, 1.8 + i * 0.1); P.mol(g, P.lerp(66 + (i % 2) * 60, 88 + (i % 4) * 5, k), P.lerp(52 + i * 5, 64 + (i >> 2) * 8, k), '#34d399'); }
      if (n === 1) for (let i = 0; i < 9; i += 1) { const k = P.k(q, 0.6 + i * 0.1, 2 + i * 0.1), a = i * 0.7; P.mol(g, 96 + Math.cos(a) * P.lerp(6, 34, k), 70 + Math.sin(a) * P.lerp(4, 20, k), '#38bdf8'); }
      if (n === 2) P.glow(g, 96, 70, 26, '255,255,255', 0.35 * P.k(q, 0.8, 2));
      if (n === 3) { const k = P.k(q, 1.1, 2.2); g.globalAlpha = k; P.cell(g, 72, 52, 48, 40, '#fff7e0', '#ca8a04'); g.globalAlpha = 1; sample(g, 96, 72, '#eec9b6', 0.2); }
    } else if (n === 4) {
      const m = Math.sin(t * 6) * 10; P.cell(g, 66, 26 + m, 46, 36, '#fff7e0', '#ca8a04'); sample(g, 89, 44 + m, '#eec9b6', 0.2); P.rect(g, 104, 62, 52, 5, '#cbd5e1'); for (let i = 0; i < 8; i += 1) P.rect(g, 104 - i, 62 + i * 0.6, 1, 4 - i * 0.4, '#f8fafc');
      for (let i = 0; i < Math.floor(q * 3); i += 1) P.cell(g, 74 - i * 9, 78 + i * 2, 9, 8, '#fdeedd', '#ca8a04', '#eec9b6');
    } else {
      const k = P.k(q, 0.6, 1.8); P.cell(g, 26, 34, 140, 48, '#e0f2fe', '#7dd3fc'); P.cell(g, 142, 36, 22, 44, '#f8fafc', '#cbd5e1');
      for (let y = 40; y < 76; y += 9) for (let x = 40; x < 130; x += 11) { const w = ((x * 7 + y * 3) % 5); P.blob(g, x + w * 0.5, y + (w % 3), 5, 4, P.mix('#fdeedd', '#f9a8d4', k), P.mix('#e7d5c4', '#db2777', k)); P.blob(g, x + w * 0.5, y + (w % 3), 2, 2, P.mix('#ecd9c9', '#5b21b6', k), P.mix('#ecd9c9', '#4c1d95', k)); }
    }
  }
  const tags = { f: T('10% formalin', 'تثبيت', 108, 66, 154, 24), a: T('كحول', 'Dehydration', 84, 66, 32, 24), x: T('Xylene', 'Clearing', 108, 66, 160, 24), p: T('بارافين', 'Embedding', 80, 60, 32, 24), m: T('Microtome', '3–5 µm', 140, 64, 160, 42), h: T('H&E', 'Hematoxylin & eosin', 70, 52, 60, 18), nu: T('النواة بنفسجي', 'Nuclei', 84, 58, 134, 18) };
  const scenes = { trip: { tab: ['رحلة العينة', 'Tissue processing'], end: ST * 6 + 1.4, focus: false, ev: [cap(0, 'التثبيت بـ 10% formalin: بيوقف الـ autolysis وبيحفظ الشكل.', 'Fixation in 10% formalin stops autolysis and keeps the shape.'), [0.6, 'tag', 'f'],
    cap(ST, 'الكحول بيسحب الماء من العينة.', 'Alcohol pulls the water out.'), [ST + 0.4, 'tag', 'a'], cap(ST * 2, 'الـ xylene بيحلّ مكان الكحول وبيجهّزها للبارافين.', 'Xylene clears the alcohol, ready for paraffin.'), [ST * 2 + 0.4, 'tag', 'x'],
    cap(ST * 3, 'البارافين بيطمرها فبتصير قالب قاسي.', 'Paraffin embeds it into a firm block.'), [ST * 3 + 0.4, 'tag', 'p'], cap(ST * 4, 'الـ microtome بيقطع شرائح 3–5 مايكرومتر.', 'The microtome cuts 3–5 µm sections.'), [ST * 4 + 0.3, 'tag', 'm'],
    cap(ST * 5, 'صبغة H&E، وبعدها coverslip والتقرير.', 'H&E stain, then the coverslip and the report.'), [ST * 5 + 0.6, 'tag', 'h'], [ST * 5 + 1.6, 'tag', 'nu']] } };
  S.def('histo', { dive: 'flask', title: 'من العينة للشريحة', order: ['trip'], scenes, tags, paint });
})();
