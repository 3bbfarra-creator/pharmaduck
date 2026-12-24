/* مشهد «التانين بيرسّب البروتين» (2026-12-24)، للمركبات الثانوية بالنباتية (botany-data.js secondary 3) */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const PR = []; for (let i = 0; i < 9; i += 1) PR.push([26 + (i % 5) * 35 + (i > 4 ? 17 : 0), i > 4 ? 72 : 44, 60 + (i % 5) * 17 + (i > 4 ? 9 : 0), i > 4 ? 108 : 95 + (i % 2) * 4]);
  function paint(g, s) {
    const t = s.t, br = P.k(t, 3, 5.6), fall = P.k(t, 6.4, 10); P.stripes(g, 0, 132, '#2b2018', '#33261c', 6); P.rect(g, 10, 14, 3, 106, '#cbd5e1'); P.rect(g, 179, 14, 3, 106, '#cbd5e1'); P.rect(g, 10, 119, 172, 3, '#cbd5e1'); P.grad(g, 13, 24, 166, 119, '#a67c42', '#6e4a20'); g.globalAlpha = fall * 0.8; P.grad(g, 13, 24, 166, 119, '#5f8ea3', '#3f6b80'); g.globalAlpha = 1; P.rect(g, 13, 24, 166, 1, '#fde68a');
    const at = PR.map((p, i) => [P.lerp(p[0], p[2], fall) + Math.sin(t * 1.2 + i) * 2.5 * (1 - br), P.lerp(p[1], p[3], fall) + Math.cos(t * 1.4 + i) * 2.5 * (1 - br)]);
    const T8 = []; for (let i = 0; i < 9; i += 1) { const a = at[i], b = at[(i + (i > 4 ? 5 : 1)) % 9], q = P.k(t, 1.4 + i * 0.25, 3 + i * 0.25), x1 = (a[0] + b[0]) / 2, y1 = (a[1] + b[1]) / 2; T8.push([P.lerp(20 + i * 19, x1, q), P.lerp(-8, y1, q), a, b]); }
    if (br > 0.1) T8.forEach(([x, y, a, b]) => { for (const p of [a, b]) for (let k = 0.15; k < 0.9; k += 0.22) P.px(g, P.lerp(x, p[0], k), P.lerp(y, p[1], k), 2, 1, `rgba(255,255,255,${br})`); });
    at.forEach(([x, y], i) => { P.blob(g, x, y, 11, 9, '#fca5a5', '#7f1d1d', '#fff1f2'); P.blob(g, x - 3, y + 1, 4, 3, '#f87171', '#dc2626'); });
    T8.forEach(([x, y]) => { for (let k = 0; k < 4; k += 1) { const u = x + [-5, 5, 0, 0][k], v = y + [0, 0, -5, 5][k]; P.line(g, x, y, u, v, '#78350f'); P.blob(g, u, v, 3, 3, '#d97706', '#451a03', '#fde68a'); } P.px(g, x, y, 2, 2, '#451a03'); });
  }
  const tags = { p: T('بروتين', 'Protein', 96, 44, 110, 14), ta: T('Tannin', 'Polyphenol كبير', 96, 58, 154, 98), c: T('معقّد', 'Complex', 78, 48, 40, 98), pr: T('ترسّب', 'Precipitate', 96, 98, 96, 44) };
  const scenes = { bind: { tab: ['بيمسك وبيرسّب', 'Bind & precipitate'], end: 13, focus: false, ev: [cap(0, 'بروتينات ذايبة بالمحلول.', 'Proteins dissolved in solution.'), [0.3, 'tag', 'p'], cap(1.8, 'التانين polyphenol كبير، وإله أكتر من مكان بيمسك فيه.', 'Tannin is a large polyphenol with many places to bind.'), [3, 'tag', 'ta'], cap(4.4, 'فبيربط البروتينات ببعضها وبيعمل معقّد.', 'It ties proteins together into a complex.'), [4.8, 'tag', 'c'], cap(7, 'المعقّد بيثقل وبيترسّب.', 'The complex grows heavy and precipitates.'), [9, 'tag', 'pr'],
    cap(10.4, 'هاد سبب القبض astringency، وبه بندبغ الجلود.', 'This is the cause of astringency, and how leather is tanned.')] } };
  S.def('tannin', { dive: 'plant:leaf', title: 'التانين والبروتين', order: ['bind'], scenes, tags, paint });
})();
