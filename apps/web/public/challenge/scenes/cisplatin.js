/* مشهد «Cisplatin بينحبس» (2026-12-24)، لمضادات الأورام بالكيمياء الطبية (medchem3-notes.js 5/7): بيدخل ← الكلوريد بيطلع ومكانه ماء ← شحنة ← ما بيقدر يطلع */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const Q = [[0, 60, 20], [1, 60, 20], [4.4, 96, 90], [9.4, 96, 90], [10.4, 96, 74], [11, 96, 90], [12, 96, 75], [12.8, 96, 90]], C = [[0, 0, 0], [5.4, 0, 0], [7.6, 70, 22]], W = [[0, -78, 26], [5.6, -78, 26], [7.8, 0, 0]];
  function paint(g, s) {
    const t = s.t, [x, y] = P.key(t, Q); P.stripes(g, 0, 44, '#10353d', '#123c45', 6); P.grad(g, 0, 44, 192, 132, '#4a2256', '#2e1440'); P.membrane(g, 44, 0, 192);
    for (let i = 0; i < 22; i += 1) P.mol(g, (i * 37 + t * 3) % 190, 6 + (i * 13) % 34, '#22c55e'); for (let i = 0; i < 4; i += 1) P.mol(g, (i * 53 + 20 + t * 2) % 190, 66 + (i * 19) % 60, '#22c55e');
    if (t > 7.8) P.glow(g, x, y, 34, '96,165,250', 0.35 + 0.1 * Math.sin(t * 5)); if (t > 10 && t < 12.6) P.glow(g, 96, 56, 16, '248,113,113', 0.5);
    const at = { a: [x - 17, y - 11], b: [x - 17, y + 11], d: [x + 17, y + 11] }, c = P.key(t, C), w = P.key(t, W); P.bond(g, x, y, at.a[0], at.a[1]); P.bond(g, x, y, at.b[0], at.b[1]); P.bond(g, x, y, at.d[0], at.d[1]); if (t < 5.6) P.bond(g, x, y, x + 17, y - 11); if (t > 7.6) P.bond(g, x, y, x + 17, y - 11);
    P.atom(g, at.a[0], at.a[1], 'NH3', 8); P.atom(g, at.b[0], at.b[1], 'NH3', 8); P.atom(g, at.d[0], at.d[1], 'Cl', 7); P.atom(g, x + 17 + c[0], y - 11 + c[1], 'Cl', 7); if (t > 4.6) P.atom(g, x + 17 + w[0], y - 11 + w[1], 'OH2', 8); P.atom(g, x, y, 'Pt', 9); if (t > 7.6) P.txt(g, x, y - 16, '+', '#dbeafe', 2);
  }
  const at = (d) => (s) => P.key(s.t, Q)[d];
  const tags = { ci: T('Cisplatin', 'متعادل', at(0), at(1), 136, 26), out: T('Cl⁻ كتير برّا', 'High Cl⁻', 150, 30, 154, 22), inn: T('Cl⁻ قليل جوّا', 'Low Cl⁻', 44, 80, 32, 78), aq: T('Aquation', 'ماء مكان Cl⁻', 113, 80, 152, 70), tr: T('انحبس', 'Trapped', 96, 70, 34, 80) };
  const scenes = { trap: { tab: ['دخل وما طلع', 'In, not out'], end: 14, focus: false, ev: [cap(0, 'الـ cisplatin بيدخل بالانتشار السلبي أو بحامل.', 'Cisplatin enters by passive diffusion or a carrier.'), [0.4, 'tag', 'ci'], cap(4.4, 'جوّا الخلية الكلوريد أقل بكتير.', 'Inside the cell chloride is much lower.'), [4.4, 'tag', 'inn'], cap(6.2, 'فـ Cl بيطلع، وماء بياخد مكانه: aquation.', 'So a Cl leaves and water takes its place: aquation.'), [7.6, 'tag', 'aq'],
    cap(9.4, 'صار عليه شحنة، فما بيقدر يرجع يعبر الغشاء.', 'Now charged, it cannot cross back.'), [10.4, 'tag', 'tr'], cap(12, 'الـ carboplatin بيعمل نفس الإشي، بس أبطأ 100 مرة وسمّيته أقل.', 'Carboplatin does the same 100 times slower, with less toxicity.')] } };
  S.def('cisplatin', { dive: 'body:liver', figure: true, title: 'Cisplatin بينحبس', order: ['trap'], scenes, tags, paint });
})();
