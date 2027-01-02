/* مشهد «هلجنة الألكان» (2026-12-24)، لفصل الألكانات بالعضوية (organic-notes.js 0/4): الضوء بيكسر Cl–Cl لجذرين، والكلور بياخد مكان H */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const A = { h1: ['H', 5, [[0, 62, 38], [5, 62, 38], [6, 58, 44]]], h2: ['H', 5, [[0, 32, 72]]], h3: ['H', 5, [[0, 62, 104], [5, 62, 104], [6, 58, 98]]], h4: ['H', 5, [[0, 92, 72], [5, 92, 72], [7, 130, 30]]], c: ['C', 8, [[0, 62, 72]]],
    a: ['Cl', 8, [[0, 130, 72], [2.4, 130, 72], [4.6, 108, 72], [5, 108, 72], [7, 146, 30]]], b: ['Cl', 8, [[0, 148, 72], [2.4, 148, 72], [4.6, 176, 112]]], d: ['Cl', 8, [[0, 230, 72], [7.2, 230, 72], [9.4, 86, 72]]], e: ['Cl', 8, [[0, 248, 72], [7.2, 248, 72], [9.4, 104, 72], [9.6, 104, 72], [11.4, 142, 92]]] };
  const B = [['c', 'h1'], ['c', 'h2'], ['c', 'h3'], ['c', 'h4', 1, 0, 5], ['a', 'b', 1, 0, 2.5], ['a', 'h4', 1, 5], ['d', 'e', 1, 0, 9.5], ['c', 'd', 1, 9.5]], Q = [['a', '•', 2.6, 5], ['b', '•', 2.6], ['c', '•', 5.1, 9.5], ['e', '•', 9.7]];
  function paint(g, s) { const t = s.t; P.stripes(g, 0, 132, '#0f2b36', '#13333f', 6); if (t > 0.9 && t < 3) { P.rays(g, t, { x0: 96, y0: 0, n: 5, gap: 9, a: 0.5, len: 84, ang: 0.3 }); P.glow(g, 139, 72, 26, '253,224,71', 0.6 * P.k(t, 1.2, 2.4)); } P.react(g, t, A, B, Q); }
  const tags = { x: T('الهالوجين', 'Cl₂', 140, 66, 156, 48), me: T('CH₄', 'ألكان', 62, 66, 30, 32), r: T('جذر حر', 'Free radical', 178, 106, 160, 60), hcl: T('HCl', 'طلع H', 138, 28, 156, 16), cr: T('CH₃•', 'جذر كربون', 62, 72, 30, 32), p: T('CH₃Cl', 'الكلور مكان H', 84, 70, 100, 48) };
  const scenes = { sub: { tab: ['الاستبدال الجذري', 'Radical substitution'], end: 13.5, focus: false, ev: [cap(0, 'ألكان مع هالوجين: بالعتمة ما بيصير إشي.', 'An alkane with a halogen: nothing happens in the dark.'), [0.2, 'tag', 'me'], [0.2, 'tag', 'x'],
    cap(1, 'الضوء أو الحرارة بيكسر الرابطة بالنص: كل Cl صار جذر حر.', 'Light or heat splits the bond evenly: each Cl is now a free radical.'), [3.2, 'tag', 'r'],
    cap(4.6, 'الجذر بياخد H من الألكان، فبيضل جذر على الكربون.', 'A radical takes an H, leaving a radical on carbon.'), [5.4, 'tag', 'cr'], [7, 'tag', 'hcl'],
    cap(7.8, 'جذر الكربون بيهاجم Cl₂ تاني وبياخد منه Cl.', 'The carbon radical takes Cl from another Cl₂.'), [9.9, 'tag', 'p'],
    cap(10.6, 'النتيجة: Cl مكان H، وجذر جديد بيكمّل السلسلة.', 'Result: Cl in place of H, and a new radical carries on.')] } };
  S.def('radhal', { dive: 'flask', title: 'هلجنة الألكان', order: ['sub'], scenes, tags, paint });
})();
