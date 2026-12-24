/* مشهد «Fischer esterification» (2026-12-24)، لفصل الأحماض الكربوكسيلية (organic2-notes.js 0/6): الآلية خطوة خطوة، والاتزان اللي بيمشي رايح جاي */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const A = { r: ['R', 8, [[0, 36, 82]]], c: ['C', 8, [[0, 74, 74]]], o: ['O', 8, [[0, 74, 42]]], p: ['H', 5, [[0, 150, 10], [0.8, 150, 10], [2.6, 92, 32], [9.8, 92, 32], [11, 150, 14]]], q: ['O', 8, [[0, 108, 86], [7.4, 108, 86], [9.4, 156, 100]]], h: ['H', 5, [[0, 126, 96], [7.4, 126, 96], [9.4, 174, 108]]],
    a: ['O', 8, [[0, 96, 156], [3, 96, 156], [5, 74, 106]]], e: ['R', 8, [[0, 124, 164], [3, 124, 164], [5, 44, 116]]], z: ['H', 5, [[0, 80, 166], [3, 80, 166], [5, 92, 116], [5.8, 92, 116], [7.2, 112, 104], [7.4, 112, 104], [9.4, 156, 118]]] };
  const B = [['r', 'c'], ['c', 'o', 2, 0, 4.8], ['c', 'o', 1, 4.8, 8.4], ['c', 'o', 2, 8.4], ['o', 'p', 1, 2.5, 10], ['c', 'q', 1, 0, 7.8], ['q', 'h'], ['a', 'e'], ['c', 'a', 1, 4.8], ['a', 'z', 1, 0, 6.2], ['q', 'z', 1, 7]], Q = [['p', '+', 0, 2.5], ['o', '+', 2.6, 4.8], ['a', '+', 4.9, 6.2], ['q', '+', 7, 7.9], ['o', '+', 8.4, 10], ['p', '+', 10.2]];
  const dry = (t) => P.k(t, 5, 6.4);
  function paint(g, s) {
    const t = s.t; P.stripes(g, 0, 132, '#0f2b36', '#13333f', 6); if (s.key === 'mech') { P.react(g, t, A, B, Q); return; }
    // the balance: molecules hop both ways; taking water out leaves only the way to the ester
    const n = 12, est = t < 5 ? 6 : 6 + Math.round(5 * P.k(t, 5.6, 9.6)), f = P.lerp(0, 8, (est - 6) / 5); P.rect(g, 94, 60, 4, 56, '#94a3b8'); P.rect(g, 80, 114, 32, 4, '#94a3b8'); P.line(g, 34, 62 - f, 158, 62 + f, '#e2e8f0', 3);
    P.cell(g, 8, 26 - f, 62, 36, '#0b1f26', '#38bdf8'); P.cell(g, 122, 26 + f, 62, 36, '#0b1f26', '#4ade80');
    for (let i = 0; i < n; i += 1) { const e = i < est, k = i < 6 ? i : i - 6, x = (e ? 122 : 8) + 10 + (k % 3) * 19, y = (e ? f : -f) + 36 + Math.floor(k / 3) * 14 + Math.sin(t * 3 + i) * 1.5; P.blob(g, x, y, 5, 5, e ? '#4ade80' : '#38bdf8', '#0f172a', '#fff'); P.blob(g, x + 7, y, 3, 3, e ? '#facc15' : '#f472b6', '#0f172a'); }
    P.arrow(g, 76, 18, 116, 18, (t * 0.7) % 1.4, 6, '#4ade80'); if (dry(t) < 0.5) P.arrow(g, 116, 30, 76, 30, (t * 0.7 + 0.5) % 1.4, 6, '#38bdf8');
    if (t > 5) for (let i = 0; i < 7; i += 1) { const k = (t * 0.5 + i / 7) % 1; P.mol(g, 134 + i * 7, P.lerp(68, 126, k), '#7dd3fc', { r: 3 }); }
  }
  const tags = { h: T('H⁺ على الكربونيل', 'Protonation', 78, 40, 38, 24), al: T('الكحول بيهاجم', 'Alcohol attacks', 74, 104, 146, 74), te: T('وسيط رباعي', 'Tetrahedral', 78, 74, 146, 62), wa: T('H₂O', 'طلع', 158, 98, 158, 80), es: T('Ester', 'إستر', 74, 98, 124, 60), l: T('حمض + كحول', 'Acid + alcohol', 40, 60, 40, 92), r: T('إستر + ماء', 'Ester + water', 152, 60, 152, 92), w: T('بنشيل الماء', 'Water removed', 158, 100, 60, 108) };
  const scenes = { mech: { tab: ['الآلية', 'Mechanism'], end: 13, focus: false, ev: [cap(0, 'حمض كربوكسيلي، ومعه حمض محفّز.', 'A carboxylic acid, with an acid catalyst.'), cap(1.6, 'H⁺ على الكربونيل أول، لأن الكحول نيوكليوفيل ضعيف.', 'H⁺ goes on the carbonyl first: alcohol is a weak nucleophile.'), [2.6, 'tag', 'h'], cap(3.8, 'الكحول بيضيف، وبيطلع وسيط رباعي.', 'The alcohol adds, giving a tetrahedral intermediate.'), [4.2, 'tag', 'al'], [6.2, 'tag', 'te'],
      cap(7.4, 'مجموعة OH أخدت H⁺، فبتطلع ماء.', 'The OH picks up H⁺ and leaves as water.'), [9.2, 'tag', 'wa'], cap(10, 'وبيطلع الإستر، والـ H⁺ بيرجع. كل الخطوات عكسية.', 'The ester forms and H⁺ returns. Every step is reversible.'), [10.4, 'tag', 'es']] },
    shift: { tab: ['الاتزان', 'Equilibrium'], end: 11.5, focus: false, ev: [cap(0, 'التفاعل بيمشي رايح جاي، وبيوصل لاتزان.', 'It runs both ways and reaches equilibrium.'), [0.4, 'tag', 'l'], [0.4, 'tag', 'r'], cap(5, 'لما نشيل الماء، الرجعة بتوقف.', 'Take the water out, and the way back stops.'), [5.4, 'tag', 'w'], cap(8, 'فالميزان بيميل لجهة الإستر.', 'So the balance tips toward the ester.'), [8.2, 'tag', 'r']] } };
  S.def('fischer', { dive: 'flask', title: 'Fischer esterification', order: ['mech', 'shift'], scenes, tags, paint });
})();
