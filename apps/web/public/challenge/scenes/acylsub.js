/* مشهد «الاستبدال على الأسيل» (2026-12-24)، لفصل مشتقات الأحماض (organic2-notes.js 2/2): إضافة ← وسيط رباعي ← المجموعة المغادرة بتطلع */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const A = { r: ['R', 8, [[0, 58, 88]]], c: ['C', 8, [[0, 92, 74], [3.4, 92, 74], [4.4, 92, 70], [7, 92, 70], [8.4, 92, 74]]], o: ['O', 8, [[0, 92, 42], [3.4, 92, 42], [4.4, 92, 36], [7, 92, 36], [8.4, 92, 42]]], l: ['Cl', 9, [[0, 126, 88], [6.8, 126, 88], [9, 176, 112]]], n: ['Nu', 9, [[0, -16, 40], [1, -16, 40], [4.2, 92, 106], [7, 92, 106], [8.4, 124, 92]]] };
  A.n[2] = [[0, 172, 20], [1, 172, 20], [4.2, 94, 104], [7, 94, 104], [8.4, 124, 90]];
  const B = [['r', 'c'], ['c', 'o', 2, 0, 4], ['c', 'o', 1, 4, 7.4], ['c', 'o', 2, 7.4], ['c', 'l', 1, 0, 7.2], ['c', 'n', 1, 4]], Q = [['n', '-', 0, 4], ['o', '-', 4.1, 7.4], ['l', '-', 7.4]];
  function paint(g, s) { const t = s.t; P.stripes(g, 0, 132, '#0f2b36', '#13333f', 6); if (t > 4 && t < 7.4) P.glow(g, 92, 70, 44, '251,146,60', 0.3 + 0.12 * Math.sin(t * 7)); if (t > 2 && t < 4) P.arrow(g, 98, 60, 104, 40, P.k(t, 2.6, 3.6), 6); if (t > 5.8 && t < 7.2) P.arrow(g, 100, 40, 104, 62, P.k(t, 5.9, 6.8), -8); P.react(g, t, A, B, Q); }
  const tags = { ac: T('Acid chloride', 'مشتق حمض', 92, 74, 36, 40), nu: T('Nucleophile', 'بيهاجم C=O', 98, 98, 40, 118), te: T('وسيط رباعي', 'Tetrahedral', 92, 66, 38, 40), lg: T('مجموعة مغادرة', 'Leaving group', 172, 108, 156, 66), pr: T('مشتق جديد', 'New derivative', 108, 82, 150, 44) };
  const scenes = { sub: { tab: ['إضافة ثم طلوع', 'Add, then leave'], end: 11.5, focus: false, ev: [cap(0, 'كربونيل عليه مجموعة مغادرة، هون Cl.', 'A carbonyl with a leaving group, here Cl.'), [0.4, 'tag', 'ac'], cap(2, 'النيوكليوفيل بيضيف على الكربونيل. هاي الخطوة البطيئة.', 'The nucleophile adds to the carbonyl. This is the slow step.'), [3.4, 'tag', 'nu'], cap(4.6, 'بيطلع وسيط رباعي غير ثابت.', 'An unstable tetrahedral intermediate forms.'), [4.8, 'tag', 'te'],
    cap(7, 'الـ C=O بترجع، والمجموعة المغادرة بتطلع.', 'C=O comes back and the leaving group goes.'), [8, 'tag', 'lg'], cap(9.2, 'النتيجة استبدال. الألدهيد والكيتون ما عندهم مجموعة مغادرة، فبيضلّوا على الإضافة.', 'Net result: substitution. Aldehydes and ketones have no leaving group, so they stop at addition.'), [9.4, 'tag', 'pr']] } };
  S.def('acylsub', { dive: 'flask', title: 'الاستبدال على الأسيل', order: ['sub'], scenes, tags, paint });
})();
