/* مشهد «رحلة الليمف» (2026-12-24)، لفصل الجهاز اللمفاوي بالأناتومي (anatomy.js lymph 2): السائل الزايد ← شعيرة لمفاوية ← عقدة ← الوريد */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const L = [[34, 78], [62, 84], [84, 92], [112, 92], [140, 84], [156, 62], [164, 40]];
  function paint(g, s) {
    const t = s.t; P.stripes(g, 0, 132, '#4a2a3f', '#522f46', 6);
    for (let i = 0; i < 14; i += 1) P.body(g, 8 + (i * 31) % 120, 36 + (i % 3) * 34 + (i * 7) % 9, 6, '#e8a7bb', '#8a4560', '#a855f7');
    P.vessel(g, 0, 24, t, { w: 132, n: 7, v: 16 });
    P.rect(g, 150, 0, 34, 62, '#1e3a8a'); P.grad(g, 153, 0, 28, 62, '#3b62c9', '#26479e'); P.rect(g, 150, 0, 3, 62, '#a5b4fc'); P.rect(g, 181, 0, 3, 62, '#a5b4fc'); for (let i = 0; i < 5; i += 1) P.rbc(g, 160 + (i * 9) % 18, (i * 15 + t * 14) % 62, 3);
    // the lymph vessel: blind end on the left, flaps at the start, valves along the way
    for (let q = 0; q <= 1; q += 0.004) { const [x, y] = P.along(L, q), r = 8 + (q < 0.12 ? 1.5 * Math.sin(t * 2) : 0); P.disc(g, Math.round(x), Math.round(y), Math.round(r), '#166534'); }
    for (let q = 0; q <= 1; q += 0.004) { const [x, y] = P.along(L, q); P.disc(g, Math.round(x), Math.round(y), 6, '#bbf7d0'); }
    for (const q of [0.3, 0.66, 0.82]) { const [x, y] = P.along(L, q), [x2, y2] = P.along(L, q + 0.02), a = Math.atan2(y2 - y, x2 - x), o = 0.55 + 0.35 * Math.sin(t * 3 + q * 9); for (const d of [-1, 1]) P.line(g, x - Math.sin(a) * 6 * d, y + Math.cos(a) * 6 * d, x + Math.cos(a) * 6 - Math.sin(a) * 6 * d * o * 0.6, y + Math.sin(a) * 6 + Math.cos(a) * 6 * d * o * 0.6, '#15803d', 2); }
    // the node
    P.blob(g, 98, 94, 19, 16, '#4ade80', '#14532d', '#dcfce7'); P.blob(g, 98, 94, 14, 11, '#86efac', '#22c55e'); for (let i = 0; i < 9; i += 1) P.wbc(g, 98 + Math.cos(i * 2.4) * (3 + i), 94 + Math.sin(i * 2.4) * (2 + i * 0.7), 3, { lobes: 1 });
    // fluid leaves the blood capillary and finds the blind end
    for (let i = 0; i < 9; i += 1) { const k = (t * 0.22 + i / 9) % 1, x0 = 14 + i * 12; P.mol(g, P.lerp(x0, 32, Math.max(0, k * 2 - 1)) + Math.sin(i + t) * 2, k < 0.5 ? P.lerp(24, 56, k * 2) : P.lerp(56, 74, k * 2 - 1), '#7dd3fc'); }
    if (t > 3) for (let i = 0; i < 10; i += 1) { const q = ((t - 3) * 0.13 + i / 10) % 1; if (q > (t - 3) * 0.13) continue; const [x, y] = P.along(L, q); P.mol(g, x, y + Math.sin(i * 3) * 2, '#38bdf8'); }
    if (t > 10) for (let i = 0; i < 4; i += 1) P.mol(g, 160 + i * 5, 40 - ((t * 14 + i * 9) % 40), '#7dd3fc');
  }
  const tags = { cap: T('Blood capillary', 'شعيرة دم', 70, 20, 70, 40), fl: T('سائل زايد', 'Interstitial fluid', 40, 58, 34, 56), blind: T('شعيرة لمفاوية', 'بدايتها مسكّرة', 30, 78, 34, 112), valve: T('صمّامات', 'Valves', 70, 87, 70, 66), node: T('Lymph node', 'بتنقّي الليمف', 98, 96, 56, 122), vein: T('وريد تحت الترقوة', 'Subclavian vein', 158, 30, 118, 46) };
  const scenes = { flow: { tab: ['رحلة الليمف', 'Lymph flow'], end: 14, focus: false, ev: [cap(0, 'شعيرات الدم بيطلع منها سائل للنسيج، وجزء منه بيضل زايد.', 'Fluid leaves blood capillaries, and some stays in the tissue.'), [0.4, 'tag', 'cap'], [1.4, 'tag', 'fl'],
    cap(3, 'حوالي 3 لتر باليوم بيدخلوا شعيرات لمفاوية: خلاياها متداخلة فالدخول باتجاه واحد.', 'About 3 L a day enters lymphatic capillaries through one-way flaps.'), [3.4, 'tag', 'blind'],
    cap(6, 'الصمّامات بتمشّيه لقدّام، مع العضلات والتنفس.', 'Valves keep it moving forward, with muscles and breathing.'), [6, 'tag', 'valve'],
    cap(8, 'بيمرق بالعقد اللمفاوية، والخلايا المناعية بتفحصه.', 'It passes through lymph nodes, where immune cells check it.'), [8.2, 'tag', 'node'],
    cap(10.6, 'وبالآخر القنوات بتصبّه عند التقاء الوريد الوداجي الداخلي وتحت الترقوة.', 'Ducts empty it where the internal jugular and subclavian veins meet.'), [10.8, 'tag', 'vein']] } };
  S.def('lymph', { dive: 'body:lung', figure: true, title: 'رحلة الليمف', order: ['flow'], scenes, tags, paint });
})();
