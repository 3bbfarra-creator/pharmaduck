/* مشهد «الساق بتميل للضوء» (2026-12-24)، لفصل النمو بالنباتية (botany-data.js growth 1): الضوء من جهة، auxin بيروح للضل، والساق بتميل */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const bendOf = (t) => P.k(t, 5, 11);
  function path(b) { const pts = []; let x = 112, y = 112, a = -Math.PI / 2; for (let i = 0; i < 24; i += 1) { pts.push([x, y, a]); const u = i / 23; a = -Math.PI / 2 - b * 1.05 * P.k(u, 0.3, 1); x += Math.cos(a) * 3.6; y += Math.sin(a) * 3.6; } return pts; }
  function paint(g, s) {
    const t = s.t, b = bendOf(t), pts = path(b), on = P.k(t, 1, 2); P.grad(g, 0, 0, 192, 112, '#0f2c3a', '#1d4a4a'); P.rect(g, 0, 112, 192, 20, '#5b3a1e'); for (let i = 0; i < 40; i += 1) P.px(g, (i * 37) % 192, 114 + (i * 7) % 16, 2, 1, i % 2 ? '#7a5230' : '#432a14');
    // light from the left
    P.blob(g, 14, 34, 11, 11, on > 0.5 ? '#fde047' : '#475569', '#854d0e', '#fff'); if (on > 0.1) { P.glow(g, 14, 34, 46, '253,224,71', on * 0.6); for (let i = 0; i < 9; i += 1) { const k = (t * 0.5 + i / 9) % 1; P.rect(g, P.lerp(26, 100, k), 26 + (i % 5) * 13, 6, 1, `rgba(253,224,71,${on * (1 - k) * 0.9})`); } }
    P.rect(g, 111, 112, 3, 14, '#d6c39a'); for (let i = 0; i < 5; i += 1) P.line(g, 112, 114 + i * 3, 112 + (i % 2 ? 12 : -12), 120 + i * 3, '#d6c39a');
    // two rows of cells: the shaded side stretches
    pts.forEach(([x, y, a], i) => { const nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2); for (let w = -8; w <= 8; w += 1) { P.rect(g, x + nx * w - 2, y + ny * w - 2, 4, 4, Math.abs(w) > 7 ? '#14532d' : w > 0 ? '#4ade80' : '#86efac'); } });
    pts.forEach(([x, y, a], i) => { const nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2); if (i % 3 === 0) P.line(g, x - nx * 7, y - ny * 7, x, y, '#166534'); if (i % (b > 0.4 && i > 7 ? 5 : 3) === 0) P.line(g, x, y, x + nx * 7, y + ny * 7, '#166534'); P.px(g, x, y, 1, 1, '#166534'); });
    // auxin: even at first, then it moves away from the light
    const mv = P.k(t, 2.6, 4.8); for (let i = 0; i < 26; i += 1) { const k = ((t * 0.12 + i / 26) % 1), j = 23 - k * 17, p = pts[Math.max(0, Math.min(23, Math.round(j)))], nx = Math.cos(p[2] + Math.PI / 2), ny = Math.sin(p[2] + Math.PI / 2), w0 = ((i * 5) % 13) - 6, w = P.lerp(w0, i % 7 === 0 ? w0 : 2 + (i % 4) * 1.4, mv); P.mol(g, p[0] + nx * w, p[1] + ny * w, '#ec4899'); }
    const tip = pts[23], c = Math.cos(tip[2]), d = Math.sin(tip[2]); [[-1, '#22c55e'], [1, '#16a34a']].forEach(([m, cl]) => { for (let i = 0; i < 20; i += 1) { const u = i / 19, w = Math.sin(u * Math.PI) * 5, bx = tip[0] + c * (2 + u * 12) - d * m * u * 18, by = tip[1] + d * (2 + u * 12) + c * m * u * 18; P.disc(g, Math.round(bx), Math.round(by), Math.max(1, Math.round(w)), cl); } }); P.blob(g, tip[0] + c * 4, tip[1] + d * 4, 5, 5, '#bbf7d0', '#14532d');
  }
  const tags = { l: T('الضوء', 'Light', 14, 34, 34, 60), a: T('Auxin', 'راح للضل', 118, 60, 156, 40), e: T('بتطول أكتر', 'Elongation', 116, 72, 160, 84), p: T('Positive phototropism', 'نحو الضوء', 80, 36, 90, 16) };
  const scenes = { bend: { tab: ['Phototropism', 'Phototropism'], end: 13.5, focus: false, ev: [cap(0, 'ساق نازل عليها auxin بالتساوي من القمة.', 'A stem with auxin coming down evenly from the tip.'), cap(1.4, 'إجا الضوء من جهة وحدة.', 'Light comes from one side.'), [1.6, 'tag', 'l'], cap(3, 'الـ auxin بيتجمّع بالجهة اللي بالضل.', 'Auxin gathers on the shaded side.'), [4, 'tag', 'a'], cap(5.6, 'خلايا الضل بتطول أكتر من خلايا الضوء.', 'Cells in the shade elongate more than those in the light.'), [6.6, 'tag', 'e'],
    cap(9, 'فالساق بتميل نحو الضوء: positive phototropism.', 'So the stem bends to the light: positive phototropism.'), [11, 'tag', 'p']] } };
  S.def('phototrop', { dive: 'plant:stem', title: 'الساق بتميل للضوء', order: ['bend'], scenes, tags, paint });
})();
