/* مشهد «التوزيع العشوائي» (2026-12-24)، لفصل التجارب (research-data.js exper 1): ناس بينتوزّعوا عشوائي على مجموعتين متوازنتين */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const N = 24, C = ['#f59e0b', '#38bdf8', '#f472b6'], ORD = [7, 18, 2, 13, 21, 5, 10, 16, 0, 23, 9, 14, 4, 19, 12, 1, 22, 6, 17, 11, 3, 20, 8, 15], SIDE = [], cnt = {};
  for (let i = 0; i < N; i += 1) { const c = i % 6 < 3 ? 0 : i % 6 < 5 ? 1 : 2; cnt[c] = (cnt[c] || 0) + 1; SIDE.push([c, (cnt[c] + (c === 1 ? 1 : 0)) % 2]); }
  const slot = [0, 0], POS = []; ORD.forEach((i) => { const d = SIDE[i][1]; POS[i] = [(d ? 124 : 20) + (slot[d] % 4) * 14, 98 + Math.floor(slot[d] / 4) * 14 - 14]; slot[d] += 1; });
  function paint(g, s) {
    const t = s.t; P.stripes(g, 0, 132, '#152536', '#1a2d41', 6); P.cell(g, 8, 64, 68, 60, '#14352f', '#34d399'); P.cell(g, 112, 64, 68, 60, '#2b2145', '#a78bfa');
    const spin = t > 2.4 && t < 8.6, a = spin ? t * 9 : 0; P.glow(g, 96, 56, 22, '253,224,71', spin ? 0.6 : 0.25); P.blob(g, 96, 56, 11, 11, '#fde047', '#713f12', '#fff'); P.rect(g, 96 - Math.abs(Math.cos(a)) * 6, 55, Math.abs(Math.cos(a)) * 12 + 1, 2, '#713f12'); P.txt(g, 96, 56, '?', '#713f12');
    ORD.forEach((i, k) => { const t0 = 2.6 + k * 0.24, q = P.k(t, t0, t0 + 1), x0 = 20 + (i % 12) * 13.4, y0 = 24 + Math.floor(i / 12) * 15, [x1, y1] = POS[i], p = P.along([[x0, y0], [96, 50], [x1, y1]], q); P.man(g, p[0], p[1], C[SIDE[i][0]], { w: q > 0 && q < 1 ? t * 14 : 0 }); });
    if (t > 11.2) for (let i = 0; i < 6; i += 1) { P.blob(g, 14 + i * 11, 120, 3, 2, '#fff', '#047857'); P.blob(g, 118 + i * 11, 120, 3, 2, '#cbd5e1', '#6d28d9'); }
  }
  const tags = { p: T('ناس مختلفين', 'Study population', 46, 30, 60, 52), r: T('Random allocation', 'توزيع عشوائي', 96, 54, 96, 90), a: T('Treatment', 'العلاج', 42, 72, 40, 56), b: T('Control', 'placebo أو أفضل علاج', 146, 72, 146, 56), e: T('نفس التوزيعة', 'Balanced', 76, 96, 94, 108) };
  const scenes = { deal: { tab: ['مجموعتين متوازنتين', 'Balanced groups'], end: 14, focus: false, ev: [cap(0, 'ناس مختلفين بالعمر والصفات، كل لون صفة.', 'People who differ in age and traits; each colour is a trait.'), [0.4, 'tag', 'p'], cap(2.6, 'مش الباحث ولا المريض بيختار: كل واحد مكانه عشوائي.', 'Neither researcher nor patient chooses: each place is random.'), [3, 'tag', 'r'], cap(8.8, 'فالألوان بتتوزّع متقاربة بالمجموعتين، حتى الـ confounders.', 'So the colours, confounders included, come out similar in both groups.'), [9, 'tag', 'e'], cap(11.2, 'وحدة بتاخد العلاج والتانية control، وبعد المتابعة بنقارن النتائج.', 'One gets the treatment, the other is control; after follow-up we compare.'), [11.4, 'tag', 'a'], [11.4, 'tag', 'b']] } };
  S.def('randomize', { dive: 'people', title: 'التوزيع العشوائي', order: ['deal'], scenes, tags, paint });
})();
