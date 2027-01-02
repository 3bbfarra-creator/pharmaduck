/* مشهد «تصنيع الكوليسترول» (2026-12-24)، لفصل الكوليسترول (biochem2-data.js chol 4–5): acetyl CoA ← HMG CoA reductase (البوابة) ← الكوليسترول، والتغذية الراجعة، والـ statin */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const way = [[14, 46], [54, 46], [96, 46], [138, 46], [170, 58], [170, 84], [146, 104], [126, 104]];
  const open = (s) => (s.key === 'fb' ? 1 - 0.85 * P.k(s.t, 7.4, 9.4) : 1 - 0.9 * P.k(s.t, 3.4, 4.6)), pile = (s) => (s.key === 'fb' ? P.lerp(3, 20, (s.t - 2) / 6) : s.t < 4 ? 18 : P.lerp(18, 6, (s.t - 4.6) / 5));
  const trav = (s) => { const a = s.key === 'fb' ? 7.4 : 3.4; return s.t < a ? s.t : a + (s.t - a) * 0.22; };
  function paint(g, s) {
    const t = s.t, o = open(s), u = trav(s); P.stripes(g, 0, 132, '#3b2412', '#432a16', 6); for (let i = 0; i < 9; i += 1) P.blob(g, 12 + i * 22, 122 + (i % 2) * 6, 12, 6, '#4f3219', '#3b2412');
    for (let q = 0; q <= 1; q += 0.006) { const [x, y] = P.along(way, q); P.disc(g, Math.round(x), Math.round(y), 9, '#1f1309'); } for (let q = 0; q <= 1; q += 0.006) { const [x, y] = P.along(way, q); P.disc(g, Math.round(x), Math.round(y), 7, '#6b4423'); }
    const col = (k) => (k < 0.2 ? '#38bdf8' : k < 0.36 ? '#a78bfa' : k < 0.62 ? '#34d399' : k < 0.82 ? '#fb923c' : '#facc15');
    for (let i = 0; i < 11; i += 1) { const k = (u * 0.13 + i / 11) % 1, [x, y] = P.along(way, k); P.blob(g, x, y, 4, 4, col(k), '#1c1917', '#fff'); }
    if (o < 0.5) for (let i = 0; i < 6; i += 1) P.blob(g, 78 - (i % 3) * 8, 42 + (i % 2) * 9, 4, 4, '#a78bfa', '#1c1917', '#fff');
    // the gate
    const d = Math.round(o * 11); P.blob(g, 96, 34 - d * 0.6, 12, 12, '#f43f5e', '#881337', '#ffe4e6'); P.blob(g, 96, 58 + d * 0.6, 12, 12, '#e11d48', '#881337', '#ffe4e6'); if (o < 0.5) P.glow(g, 96, 46, 20, '248,113,113', 0.5);
    if (s.key === 'statin') { const k = P.k(t, 1.4, 3.6); P.blob(g, P.lerp(96, 92, k), P.lerp(-10, 46, k), 8, 6, '#e0f2fe', '#0369a1', '#fff'); }
    // the store
    P.cell(g, 30, 80, 92, 40, '#2a1a0c', '#a16207'); const n = Math.round(pile(s)); for (let i = 0; i < n; i += 1) P.blob(g, 38 + (i % 9) * 9.5, 113 - Math.floor(i / 9) * 10, 4, 4, '#facc15', '#854d0e', '#fef9c3');
    if (s.key === 'fb' && t > 6) { P.arrow(g, 76, 80, 94, 66, P.k(t, 6, 7.4), -6, '#f87171'); }
  }
  const tags = { ac: T('Acetyl CoA', '', 20, 44, 26, 24), hm: T('HMG CoA', '', 58, 44, 58, 24), re: T('HMG CoA reductase', 'الخطوة المحدّدة', 96, 30, 116, 18), me: T('Mevalonate', '', 136, 46, 152, 30), sq: T('Squalene', '30 كربون', 170, 72, 140, 80), ch: T('Cholesterol', '', 60, 112, 60, 94), no: T('بيوقف جين الإنزيم', 'Represses its gene', 86, 74, 30, 72), st: T('Statin', 'مثبّط تنافسي', 92, 44, 42, 20), dn: T('كوليسترول أقل', 'Less cholesterol', 70, 114, 76, 98) };
  const scenes = { fb: { tab: ['المصنع والبوابة', 'Path & feedback'], end: 13, focus: false, ev: [cap(0, 'كل كربونات الكوليسترول جاية من acetyl CoA. تلاتة منه بيعطوا HMG CoA.', 'All its carbons come from acetyl CoA. Three of them make HMG CoA.'), [0.3, 'tag', 'ac'], [1.4, 'tag', 'hm'], cap(3, 'البوابة HMG CoA reductase: بتعطي mevalonate بـ 2 NADPH، وبتحدّد السرعة.', 'The gate, HMG CoA reductase, makes mevalonate with 2 NADPH and sets the pace.'), [3.2, 'tag', 're'], [4, 'tag', 'me'],
      cap(5.6, 'بعدها squalene، وبالآخر الكوليسترول.', 'Then squalene, and finally cholesterol.'), [5.6, 'tag', 'sq'], [6.4, 'tag', 'ch'], cap(7.8, 'لما الكوليسترول يكتر، بيوقف جين الإنزيم، فالبوابة بتبطّئ.', 'When cholesterol piles up it represses the enzyme’s gene: the gate slows.'), [8, 'tag', 'no'], cap(10.8, 'وكمان الفسفرة بتوقّف الإنزيم، والإنسولين بيزيد نشاطه.', 'Phosphorylation also switches it off; insulin raises its activity.')] },
    statin: { tab: ['Statin', 'Statin'], end: 11, focus: false, ev: [cap(0, 'البوابة شغّالة والكوليسترول بيزيد.', 'The gate is working and cholesterol builds up.'), [0.3, 'tag', 're'], cap(2, 'الـ statin بيقعد مكان HMG CoA: مثبّط تنافسي.', 'A statin sits in the place of HMG CoA: a competitive inhibitor.'), [3.8, 'tag', 'st'], cap(6, 'الطريق بيبطّئ، وكوليسترول الدم بينزل.', 'The path slows, and blood cholesterol falls.'), [7.4, 'tag', 'dn']] } };
  S.def('cholsyn', { dive: 'body:liver', figure: true, title: 'تصنيع الكوليسترول', order: ['fb', 'statin'], scenes, tags, paint });
})();
