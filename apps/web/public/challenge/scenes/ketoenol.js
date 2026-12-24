/* مشهد «من ألكاين لكيتون» (2026-12-24)، لفصل الألكاينات (organic-notes.js 3/3): الماء بيضيف ← enol ← H بينتقل ← keto */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const A = { r: ['R', 8, [[0, 34, 76]]], a: ['C', 8, [[0, 72, 76]]], b: ['C', 8, [[0, 112, 76]]], h: ['H', 5, [[0, 142, 76], [3, 142, 76], [4.4, 134, 60]]],
    x: ['H', 5, [[0, 58, -14], [1.6, 58, -14], [3.4, 90, 40], [4.4, 134, 94]]], o: ['O', 8, [[0, 70, -20], [1.6, 70, -20], [4, 72, 44]]], y: ['H', 5, [[0, 82, -14], [1.6, 82, -14], [4, 90, 34], [8.4, 90, 34], [10, 112, 104]]] };
  const B = [['r', 'a'], ['a', 'b', 3, 0, 3.8], ['a', 'b', 2, 3.8, 9], ['a', 'b', 1, 9], ['b', 'h'], ['o', 'x', 1, 0, 2.6], ['o', 'y', 1, 0, 8.6], ['a', 'o', 1, 3.8, 9], ['a', 'o', 2, 9], ['b', 'x', 1, 4.3], ['b', 'y', 1, 9.8]];
  function paint(g, s) { const t = s.t; P.stripes(g, 0, 132, '#0f2b36', '#13333f', 6); if (t > 7 && t < 9.8) { P.arrow(g, 96, 34, 118, 66, P.k(t, 7.2, 8.4), -14); } if (t > 10) P.glow(g, 80, 60, 34, '74,222,128', 0.3); P.react(g, t, A, B); }
  const tags = { al: T('Alkyne', 'رابطة ثلاثية', 92, 74, 122, 40), w: T('H₂O', 'مع Hg²⁺', 72, 38, 32, 24), en: T('Enol', 'مش ثابت', 90, 60, 146, 36), ke: T('Keto', 'الأثبت', 74, 48, 128, 32), mk: T('CH₃', 'methyl', 116, 88, 162, 116) };
  const scenes = { hyd: { tab: ['الإماهة', 'Hydration'], end: 13, focus: false, ev: [cap(0, 'ألكاين طرفي.', 'A terminal alkyne.'), [0.3, 'tag', 'al'], cap(1.8, 'الماء بيضيف مع Hg²⁺: الـ OH على الكربون الأكثر تفرّعاً (ماركوفنيكوف).', 'Water adds with Hg²⁺: OH goes to the more substituted carbon (Markovnikov).'), [2.8, 'tag', 'w'],
    cap(4.8, 'بيطلع enol: رابطة مزدوجة عليها OH.', 'This gives an enol: a double bond carrying OH.'), [5, 'tag', 'en'], cap(7.4, 'الـ H بينتقل من الأكسجين للكربون: keto-enol tautomerism.', 'H moves from oxygen to carbon: keto-enol tautomerism.'),
    cap(10, 'وبيطلع الـ keto لأنه أثبت. هون methyl ketone.', 'The more stable keto form wins: here, a methyl ketone.'), [10.2, 'tag', 'ke'], [10.4, 'tag', 'mk']] } };
  S.def('ketoenol', { dive: 'flask', title: 'من ألكاين لكيتون', order: ['hyd'], scenes, tags, paint });
})();
