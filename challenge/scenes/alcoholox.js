/* مشهد «مين بيتأكسد؟» (2026-12-24)، لفصل الكحولات (organic-notes.js 4/5): PCC مع 1° و2° و3° */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const base = (l, d, u) => ({ c: ['C', 8, [[0, 84, 74]]], o: ['O', 8, [[0, 84, 40]]], h: ['H', 5, [[0, 104, 30], [3, 104, 30], [4.6, 142, 40]]], l: [l, 8, [[0, 50, 86]]], d: [d, d === 'H' ? 5 : 8, [[0, 84, 108]]], u: [u, u === 'H' ? 5 : 8, u === 'H' ? [[0, 114, 84], [3, 114, 84], [4.6, 142, 74]] : [[0, 118, 84]]] });
  const M = { p: base('R', 'H', 'H'), s: base('R', 'R', 'H'), t: base('R', 'R', 'R') }; M.t.h[2] = [[0, 104, 30]];
  const B = [['c', 'l'], ['c', 'd'], ['c', 'o', 1, 0, 4], ['c', 'o', 2, 4], ['o', 'h', 1, 0, 3.6], ['c', 'u', 1, 0, 3.6]], BT = [['c', 'l'], ['c', 'd'], ['c', 'o'], ['o', 'h'], ['c', 'u']];
  function paint(g, s) { const t = s.t, no = s.key === 't', x = no ? 196 - 48 * Math.abs(Math.sin(Math.min(t, 7.2) * 1.3)) : P.lerp(212, 152, P.k(t, 0.8, 2.8)) + P.k(t, 7, 9) * 60; P.stripes(g, 0, 132, '#0f2b36', '#13333f', 6);
    P.blob(g, x, 57, 20, 30, '#fb923c', '#7c2d12', '#ffedd5'); P.txt(g, x + 2, 57, 'PCC', '#431407'); if (!no && t > 2.8 && t < 5) P.glow(g, 126, 56, 26, '253,186,116', 0.5); if (!no && t > 4.4) P.glow(g, 84, 56, 30, '74,222,128', 0.35);
    const m = M[s.key]; if (!no && t > 7) { m.h[2][3] = [7, 142, 40]; m.h[2][4] = [9, 204, 40]; m.u[2][3] = [7, 142, 74]; m.u[2][4] = [9, 204, 74]; } P.react(g, t, m, no ? BT : B); if (no && t > 3) { const k = P.k(t, 3, 3.6); P.line(g, 126, 76, 126 + 10 * k, 76 + 10 * k, '#ef4444', 2); P.line(g, 136, 76, 136 - 10 * k, 76 + 10 * k, '#ef4444', 2); } }
  const tags = { h: T('C–H', 'لازم يكون فيه', 100, 78, 116, 118), al: T('ألدهيد', 'Aldehyde', 84, 56, 40, 34), ke: T('كيتون', 'Ketone', 84, 56, 40, 34), no: T('ما في C–H', 'No C–H', 114, 84, 150, 118), pc: T('PCC', 'مؤكسد خفيف', 152, 34, 154, 16) };
  const mk = (tab, a, b, k) => ({ tab, end: 10, focus: false, ev: [cap(0, a[0], a[1]), [0.3, 'tag', 'h'], [1.8, 'tag', 'pc'], cap(3, 'الـ PCC بياخد H من الـ OH وH من الكربون.', 'PCC takes H from the OH and H from the carbon.'), cap(5, b[0], b[1]), [5.2, 'tag', k]] });
  const scenes = { p: mk(['1°', 'Primary'], ['كحول أولي: كربونه عليه اثنين H.', 'A primary alcohol: two H on the carbon.'], ['بيطلع ألدهيد وبيوقف هون. مؤكسد أقوى بيكمّله لحمض.', 'An aldehyde, and PCC stops there. A stronger oxidant goes on to the acid.'], 'al'),
    s: mk(['2°', 'Secondary'], ['كحول ثانوي: كربونه عليه H وحدة.', 'A secondary alcohol: one H on the carbon.'], ['بيطلع كيتون.', 'It gives a ketone.'], 'ke'),
    t: { tab: ['3°', 'Tertiary'], end: 9, focus: false, ev: [cap(0, 'كحول ثالثي: كربونه عليه ثلاث مجموعات R.', 'A tertiary alcohol: three R groups on the carbon.'), [0.4, 'tag', 'pc'], cap(3, 'ما في C–H، فالـ PCC ما إله إشي ياخده.', 'No C–H, so PCC has nothing to take.'), [3.2, 'tag', 'no'], cap(6.2, 'ما بيتأكسد.', 'No oxidation.')] } };
  S.def('alcoholox', { dive: 'flask', title: 'مين بيتأكسد؟', order: ['p', 's', 't'], scenes, tags, paint });
})();
