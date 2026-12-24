/* مشهد «فرد أو مجتمع» (2026-12-24)، للجرعة والاستجابة بالسموم (tox-data.js drc 1–2): فرد شدّته بتزيد، ومجتمع كل واحد فيه يا بيستجيب يا لأ، وبيطلع LD50 */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const sig = (x) => 1 / (1 + Math.exp(-(x - 0.5) * 11)), TH = []; for (let i = 0; i < 20; i += 1) TH.push(0.5 + Math.log((i + 0.5) / (19.5 - i)) / 11); const ORD = [11, 3, 17, 8, 0, 14, 6, 19, 10, 2, 13, 5, 18, 9, 1, 15, 7, 12, 4, 16];
  const mouse = (g, x, y, z, c, dead, j = 0) => { const e = P.mix(c, '#1c1917', 0.6); x += j; P.line(g, x + 4 * z, y, x + 8 * z, y - 2 * z, '#f9a8b4'); P.blob(g, x, y, 5 * z, 3 * z, c, e, dead ? c : '#fff'); P.blob(g, x - 5 * z, y - z, 3 * z, 2 * z, c, e); P.blob(g, x - 4 * z, y - 3 * z, Math.max(1, 1.5 * z), Math.max(1, 1.5 * z), '#f9a8b4', e); if (dead) { P.line(g, x - 7 * z, y - 2 * z, x - 5 * z, y, '#0f172a'); P.line(g, x - 5 * z, y - 2 * z, x - 7 * z, y, '#0f172a'); } else P.px(g, x - 6 * z, y - z, Math.max(1, z / 2), Math.max(1, z / 2), '#0f172a'); };
  function paint(g, s) {
    const t = s.t, ind = s.key === 'ind', d = P.k(t, 1.6, 9.4) * 0.98 + 0.01, D = P.lerp(0.02, 0.98, (t - 1.6) / 7.8 < 0 ? 0 : Math.min(1, (t - 1.6) / 7.8)), v = sig(D); P.stripes(g, 0, 132, '#12232f', '#162a38', 6);
    // the dose climbs in the syringe
    P.cell(g, 6, 20, 12, 78, '#e0f2fe', '#64748b'); P.rect(g, 8, 96 - D * 72, 8, D * 72, '#a78bfa'); P.rect(g, 11, 98, 2, 12, '#cbd5e1');
    if (ind) { const j = v > 0.15 ? Math.sin(t * (10 + v * 26)) * v * 4 : 0, c = P.mix('#e2e8f0', '#ef4444', v); if (v > 0.1) P.glow(g, 62, 62, 42, '239,68,68', v * 0.6); mouse(g, 64, 64, 4, c, false, j); for (let i = 0; i < Math.round(v * 6); i += 1) P.line(g, 40 + i * 9, 34 - (i % 2) * 4 + j, 42 + i * 9, 40 - (i % 2) * 4 + j, '#fde047'); }
    else ORD.forEach((o, i) => { const dead = D > TH[o], x = 36 + (i % 4) * 18, y = 26 + Math.floor(i / 4) * 19; mouse(g, x, y, 1, dead ? '#ef4444' : '#e2e8f0', dead); });
    // the curve it draws
    P.rect(g, 114, 16, 1, 88, '#94a3b8'); P.rect(g, 114, 104, 70, 1, '#94a3b8'); const X = (u) => 115 + u * 68, f = (x) => 103 - sig((x - 115) / 68) * 82; P.plot(g, 115, X(D), f, ind ? '#fbbf24' : '#f87171', 2);
    if (!ind) for (let k = 1; k <= 5; k += 1) { const u = k / 6; if (u < D) P.blob(g, X(u), f(X(u)), 3, 3, '#fff', '#7f1d1d'); } else P.blob(g, X(D), f(X(D)), 3, 3, '#fff', '#78350f');
    if (!ind && t > 10) { const q = P.k(t, 10, 11.4), x5 = X(0.5); for (let x = 115; x < P.lerp(115, x5, Math.min(1, q * 2)); x += 4) P.rect(g, x, 62, 2, 1, '#fde047'); for (let y = 62; y < P.lerp(62, 104, Math.max(0, q * 2 - 1)); y += 4) P.rect(g, x5, y, 1, 2, '#fde047'); if (q > 0.95) { P.txt(g, x5, 112, 'LD50', '#fde047'); P.glow(g, x5, 104, 12, '253,224,71', 0.6); } } P.txt(g, 105, 22, ind ? '' : '100', '#cbd5e1'); if (!ind) P.txt(g, 107, 62, '50', '#cbd5e1');
  }
  const tags = { d: T('الجرعة', 'Dose', 12, 60, 24, 120), i: T('شدة الاستجابة', 'Intensity', 152, 54, 148, 118), g1: T('Graded', 'فرد واحد', 64, 74, 66, 96), q: T('Quantal', 'all or none', 60, 100, 72, 120), n: T('% ماتوا', 'Responders', 140, 74, 158, 42), l: T('LD50', 'الجرعة اللي بتقتل 50%', 149, 104, 140, 124) };
  tags.l = T('الجرعة اللي بتقتل 50%', 'LD50', 149, 62, 146, 14);
  const scenes = { ind: { tab: ['فرد: graded', 'Graded'], end: 12, focus: false, ev: [cap(0, 'حيوان واحد، والجرعة بتزيد شوي شوي.', 'One animal, and the dose climbs step by step.'), [0.4, 'tag', 'd'], [0.8, 'tag', 'g1'], cap(4, 'كل ما زادت الجرعة، شدة استجابته بتزيد: قياس مستمر.', 'As dose rises, so does the intensity of its response: a continuous measure.'), [7, 'tag', 'i'], cap(9, 'السبب: تغيّر بعملية كيميائية حيوية معيّنة.', 'The reason: a change in a specific biochemical process.')] },
    pop: { tab: ['مجتمع: quantal', 'Quantal'], end: 14, focus: false, ev: [cap(0, 'هون مجموعة، وكل واحد يا بيستجيب يا لأ: all or none.', 'Here a group, and each one responds or does not: all or none.'), [0.6, 'tag', 'q'], cap(4, 'حساسيتهم مختلفة، فمع كل جرعة بيزيد عدد اللي استجابوا.', 'They differ in sensitivity, so more respond at each dose.'), [6.4, 'tag', 'n'], cap(10, 'الجرعة اللي بتقتل 50% منهم هي LD50، وبتيجي من دراسة سمّية حادة.', 'The dose that kills 50% of them is the LD50, from an acute toxicity study.'), [11.4, 'tag', 'l']] } };
  S.def('dosepop', { dive: 'people', title: 'فرد أو مجتمع', order: ['ind', 'pop'], scenes, tags, paint });
})();
