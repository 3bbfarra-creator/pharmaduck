/* مشهد «الستيرويد والجينات» (2026-12-24)، لفصل الكظرية بالفارما (lessons.js p3/adrenal):
   على مستقبل جوّا الخلية ← النواة ← lipocortin (annexin-1) ← بيثبّط phospholipase A2 ← التهاب أقل. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, PL = [150, 40];
  const block = (s) => (s.key === 'on' ? P.k(s.t, 9.4, 10.6) : 0);
  function paint(g, s) {
    const t = s.t, on = s.key === 'on', b = block(s);
    P.stripes(g, 0, 28, '#10353d', '#123c45', 6); P.grad(g, 0, 28, 192, 132, '#7a4b63', '#4d2b40');
    P.membrane(g, 26, 0, 192);
    // nucleus with DNA
    P.blob(g, 58, 96, 50, 32, '#6d4aa8', '#2e1065', '#ddd6fe'); for (let x = 18; x < 98; x += 2) { const a = x * 0.22; P.px(g, x, 104 + Math.sin(a) * 5, 2, 2, '#93c5fd'); P.px(g, x, 104 - Math.sin(a) * 5, 2, 2, '#f9a8d4'); }
    // phospholipase A2 at the membrane and what it frees
    P.blob(g, PL[0], PL[1] + 4, 11, 9, b > 0.6 ? '#64748b' : '#fb923c', '#7c2d12', '#ffedd5'); P.blob(g, PL[0], PL[1] - 2, 4, 3, '#431407', '#431407');
    const n = b > 0.6 ? 0 : 6; for (let i = 0; i < n; i += 1) { const k = (t * 0.45 + i / 6) % 1; P.cell(g, P.lerp(PL[0] + 6, PL[0] - 6 + i * 6, k), P.lerp(52, 124, k), 6, 3, '#fde047', '#a16207'); }
    P.glow(g, 160, 126, 44, '248,113,113', 0.55 * (1 - b));
    if (on) {
      // the steroid crosses, meets its receptor and goes in
      const [x, y] = P.along([[44, 2], [44, 50], [44, 50], [52, 98]], t < 3 ? P.k(t, 0.4, 2.4) * 0.48 : P.lerp(0.48, 1, P.k(t, 3.6, 5.4)));
      const ry = t < 3.6 ? 54 : y + 4, rx = t < 3.6 ? 44 : x; P.blob(g, rx, ry, 9, 7, '#4ade80', '#14532d', '#dcfce7'); P.blob(g, x, y, 4, 4, '#38bdf8', '#0c4a6e', '#e0f2fe'); if (t > 5.2) P.glow(g, 52, 102, 16, '253,224,71', 0.5 + 0.2 * Math.sin(t * 6));
      // mRNA out, then the protein
      const m = P.k(t, 5.6, 7.2); if (t > 5.6) for (let i = 0; i < 16; i += 1) P.px(g, P.lerp(56, 112, m) + i * 1.6, P.lerp(98, 78, m) + Math.sin(i * 0.8 + t * 3) * 2, 2, 2, '#fef08a');
      if (t > 7) { P.blob(g, 122, 82, 7, 5, '#c4b5fd', '#4c1d95'); P.blob(g, 122, 76, 5, 4, '#a78bfa', '#4c1d95'); for (let i = 0; i < 4; i += 1) { const k = P.k(t, 7.4 + i * 0.5, 9.4 + i * 0.5); if (t > 7.4 + i * 0.5) P.blob(g, P.lerp(122, PL[0] - 9 + i * 6, k), P.lerp(72, PL[1] + 14 - (i === 1 || i === 2 ? 1 : 5), k), 4, 4, '#22d3ee', '#155e75', '#ecfeff'); } }
    }
  }
  const T = P.tag, cap = P.cap, tags = {
    pla: T('Phospholipase A2', 'بالغشاء', PL[0], PL[1] + 4, 146, 16), ara: T('Arachidonic acid', 'مادة الالتهاب', 156, 90, 112, 74), inf: T('التهاب', 'Inflammation', 160, 124, 160, 108),
    st: T('Glucocorticoid', 'بيعبر الغشاء', 44, 34, 82, 16), rec: T('مستقبل جوّا الخلية', 'Intracellular receptor', 44, 56, 112, 58), dna: T('بيشغّل جين', 'Gene transcription', 52, 102, 60, 84), lip: T('Lipocortin (annexin-1)', 'بروتين جديد', 130, 66, 142, 104), stop: T('PLA2 وقف', 'PLA2 inhibited', PL[0], PL[1] + 6, 146, 16),
  };
  const scenes = {
    before: { tab: ['قبل الستيرويد', 'Before'], end: 8, focus: false, ev: [cap(0, 'الـ Phospholipase A2 بيطلّع من الغشاء مادة بتبلّش الالتهاب.', 'Phospholipase A2 frees the starting material of inflammation.'), [0.4, 'tag', 'pla'], [2.6, 'tag', 'ara'], cap(4.8, 'فالالتهاب بيكمّل.', 'So inflammation goes on.'), [5, 'tag', 'inf']] },
    on: { tab: ['مع الستيرويد', 'With the steroid'], end: 14, focus: false, ev: [cap(0, 'الستيرويد بيعبر الغشاء وبيرتبط بمستقبل جوّا الخلية.', 'The steroid crosses and binds an intracellular receptor.'), [0.6, 'tag', 'st'], [2.4, 'tag', 'rec'],
      cap(4.6, 'بيدخلوا النواة وبيغيّروا نسخ الجينات.', 'They enter the nucleus and change gene transcription.'), [5.6, 'tag', 'dna'], cap(7.4, 'فبينصنع lipocortin (annexin-1).', 'Lipocortin (annexin-1) is made.'), [7.8, 'tag', 'lip'],
      cap(10.6, 'الـ lipocortin بيثبّط phospholipase A2، والالتهاب بيخف.', 'Lipocortin inhibits phospholipase A2; inflammation eases.'), [11, 'tag', 'stop']] },
  };
  S.def('steroidgene', { dive: 'body:lung', figure: true, title: 'الستيرويد والجينات', order: ['before', 'on'], scenes, tags, paint });
})();
