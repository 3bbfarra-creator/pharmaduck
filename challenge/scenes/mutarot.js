/* مشهد «ألفا وبيتا» (2026-12-24)، لفصل الكربوهيدرات 1 (biochem-data.js carb1 3): الحلقة بتفتح وبتسكّر، والدوران الضوئي بيتغيّر */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const A = { c6: ['C', 7, [[0, 48, 18]]], c5: ['C', 7, [[0, 48, 42]]], c4: ['C', 7, [[0, 28, 64]]], c3: ['C', 7, [[0, 46, 86]]], c2: ['C', 7, [[0, 80, 86]]], o5: ['O', 7, [[0, 78, 42], [3.2, 78, 42], [4.6, 74, 32], [7, 74, 32], [8.2, 78, 42]]],
    c1: ['C', 7, [[0, 98, 64], [3.2, 98, 64], [4.6, 108, 68], [7, 108, 68], [8.2, 98, 64]]], o1: ['O', 7, [[0, 98, 92], [3.2, 98, 92], [4.6, 128, 56], [7, 128, 56], [8.2, 100, 36]]], h: ['H', 4, [[0, 112, 98], [3.2, 112, 98], [4.6, 88, 24], [7, 88, 24], [8.2, 114, 30]]] };
  const B = [['c6', 'c5'], ['c5', 'c4'], ['c4', 'c3'], ['c3', 'c2'], ['c2', 'c1'], ['c5', 'o5'], ['o5', 'c1', 1, 0, 3.4], ['o5', 'c1', 1, 8], ['c1', 'o1', 1, 0, 3.8], ['c1', 'o1', 2, 3.8, 7.6], ['c1', 'o1', 1, 7.6], ['o1', 'h', 1, 0, 3.4], ['o5', 'h', 1, 4.4, 7.2], ['o1', 'h', 1, 8]];
  function paint(g, s) {
    const t = s.t; P.stripes(g, 0, 132, '#10303c', '#143945', 6); if (t > 3.6 && t < 7.6) P.glow(g, 112, 62, 26, '253,224,71', 0.35); P.react(g, t, A, B);
    if (t > 9) for (let i = 0; i < 9; i += 1) { const b = (i * 5 + Math.floor(t * 1.5)) % 9 < 6; P.blob(g, 14 + i * 13, 118, 5, 4, b ? '#f472b6' : '#38bdf8', '#0f172a'); }
    // the polarimeter: the plane of light turns by less and less, then settles
    const a = P.lerp(1.95, 0.92, P.k(t, 3.4, 12)); P.blob(g, 162, 74, 24, 24, '#0b1f26', '#94a3b8'); for (let i = 0; i < 12; i += 1) P.px(g, 162 + Math.cos(i * 0.524) * 21, 74 + Math.sin(i * 0.524) * 21, 1, 1, '#64748b');
    P.line(g, 162, 95, 162, 53, 'rgba(255,255,255,.25)'); const x = Math.sin(a) * 19, y = -Math.cos(a) * 19; P.line(g, 162 - x, 74 - y, 162 + x, 74 + y, '#facc15', 2); P.glow(g, 162, 74, 18, '253,224,71', 0.35);
  }
  const tags = { a: T('α-D-glucose', 'OH لتحت', 98, 92, 122, 122), op: T('سلسلة مفتوحة', 'Open chain', 110, 66, 126, 34), b: T('β-D-glucose', 'OH لفوق', 102, 38, 124, 20), pol: T('الدوران الضوئي', 'Optical rotation', 162, 56, 160, 40), mix: T('α ⇌ β', 'خليط', 66, 118, 66, 108) };
  const scenes = { turn: { tab: ['α ⇌ β', 'Mutarotation'], end: 13.5, focus: false, ev: [cap(0, 'هاد شكل ألفا: الـ OH على كربون 1 لتحت.', 'The α form: OH on carbon 1 points down.'), [0.3, 'tag', 'a'], [0.8, 'tag', 'pol'], cap(3.4, 'الحلقة بتفتح لسلسلة، وكربون 1 بيصير C=O.', 'The ring opens into a chain; carbon 1 becomes C=O.'), [4.4, 'tag', 'op'],
    cap(7, 'وبتسكّر من جديد، وهالمرة الـ OH لفوق: بيتا.', 'It closes again, this time with OH up: β.'), [8.2, 'tag', 'b'], cap(9.8, 'بالمحلول بيضلّوا يتحوّلوا لبعض، فالدوران الضوئي بيتغيّر مع الوقت.', 'In solution they keep converting, so optical rotation changes with time.'), [10, 'tag', 'mix'], cap(12, 'هاد هو الـ mutarotation.', 'This is mutarotation.')] } };
  S.def('mutarot', { dive: 'flask', title: 'ألفا وبيتا', order: ['turn'], scenes, tags, paint });
})();
