/* مشهد «شدّ الحلقات» (2026-12-24)، لفصل الألكانات الحلقية (organic-notes.js 1/3): من 3 لـ 6 كربونات، والشد بينزل لحد وضعية chair */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const ST = 3, poly = (n, r) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n + (n === 4 ? Math.PI / 4 : 0); return [76 + Math.cos(a) * r, 74 + Math.sin(a) * r]; });
  const R = [poly(3, 27), poly(4, 31), poly(5, 34), [[38, 62], [66, 72], [100, 58], [114, 86], [86, 76], [52, 90]]], AN = ['60°', '90°', '108°', '109.5°'], LV = [1, 0.8, 0.22, 0.03], CO = ['#ef4444', '#fb923c', '#facc15', '#4ade80'];
  function paint(g, s) {
    const n = Math.min(3, Math.floor(s.t / ST)), q = s.t - n * ST, lv = n ? P.lerp(LV[n - 1], LV[n], P.k(q, 0, 0.9)) : LV[0], L = R[n]; P.stripes(g, 0, 132, '#0f2b36', '#13333f', 6);
    const sh = lv > 0.5 ? Math.sin(s.t * 26) * lv : 0; P.glow(g, 76, 74, 54, n < 2 ? '248,113,113' : '74,222,128', 0.12 + lv * 0.25);
    L.forEach(([x, y], i) => { const [u, v] = L[(i + 1) % L.length]; P.bond(g, x + sh, y, u + sh, v, 1, CO[n]); }); L.forEach(([x, y]) => { P.atom(g, x + sh, y, 'C', 7); });
    P.txt(g, 76 + (n === 3 ? 0 : 0), n === 3 ? 108 : 76, AN[n], CO[n], n === 3 ? 1 : 2);
    P.cell(g, 158, 24, 14, 92, '#0b1f26', '#94a3b8'); const y = Math.round(114 - lv * 86); P.grad(g, 160, y, 10, 114, n < 2 ? '#f87171' : '#a3e635', n < 2 ? '#b91c1c' : '#3f6212');
  }
  const tags = { a: T('Cyclopropane', 'الأكبر شدّ', 76, 50, 34, 24), b: T('Cyclobutane', 'شد عالي', 90, 54, 74, 26), c: T('Cyclopentane', 'شد قليل', 60, 52, 32, 28), d: T('Chair', 'cyclohexane', 100, 58, 84, 30), m: T('Angle strain', 'الشد', 165, 30, 160, 18) };
  const scenes = { size: { tab: ['من 3 لـ 6', 'From 3 to 6'], end: ST * 4 + 1.6, focus: false, ev: [cap(0, 'الكربون sp³ بيحب زاوية 109.5°، وبالمثلث الزاوية 60°.', 'sp³ carbon wants 109.5°, but a triangle gives 60°.'), [0.3, 'tag', 'a'], [0.3, 'tag', 'm'],
    cap(ST, 'الرباعية 90°: لسا الشد عالي، زي حلقة β-lactam.', 'Four carbons, 90°: still strained, like the β-lactam ring.'), [ST + 0.4, 'tag', 'b'], cap(ST * 2, 'الخماسية 108°: قريبة، والشد قليل.', 'Five carbons, 108°: close, little strain.'), [ST * 2 + 0.4, 'tag', 'c'],
    cap(ST * 3, 'السداسية بتنطوي لوضعية chair، والشد تقريباً ولا إشي.', 'Six carbons fold into a chair: almost no strain.'), [ST * 3 + 0.4, 'tag', 'd']] } };
  S.def('ringstrain', { dive: 'flask', title: 'شدّ الحلقات', order: ['size'], scenes, tags, paint });
})();
