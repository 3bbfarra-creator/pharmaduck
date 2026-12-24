/* مشهد «Rotary press» (2026-12-24)، لتصنيع الأقراص (ceutics2-data.js tabm 3): الطاولة بتلفّ: تعبئة ← كبس ← إخراج */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  // the round die table unrolled into a strip: every station passes left → right
  function paint(g, s) {
    const t = s.t, v = Math.min(1, t / 1.5) * 15; P.stripes(g, 0, 132, '#1b2a38', '#203142', 6); P.cell(g, -4, 66, 200, 16, '#94a3b8', '#334155'); P.rect(g, 0, 67, 192, 2, '#cbd5e1');
    P.cell(g, 18, 6, 40, 34, '#64748b', '#1e293b'); for (let y = 40; y < 62; y += 1) { const w = 18 - (y - 40) * 0.4; P.rect(g, 38 - w, y, w * 2, 1, '#64748b'); } for (let i = 0; i < 40; i += 1) P.px(g, 22 + (i * 17) % 32, 12 + (i * 11) % 46, 2, 2, '#fef3c7'); P.rect(g, 28, 62, 22, 4, '#fde68a');
    P.blob(g, 102, 16, 17, 16, '#475569', '#0f172a', '#cbd5e1'); P.blob(g, 102, 16, 4, 4, '#cbd5e1', '#0f172a'); P.blob(g, 102, 124, 17, 16, '#475569', '#0f172a', '#cbd5e1');
    const off = (t * v) % 24;
    for (let i = -2; i < 9; i += 1) {
      const x = i * 24 + off, sq = Math.exp(-(((x - 102) / 13) ** 2)), ej = P.k(x, 128, 150), full = x > 40, up = 46 + sq * 17 - (x < 60 ? 6 : 0), lo = 84 - sq * 4 - ej * 17;
      P.rect(g, x - 6, 66, 12, 16, '#1e293b'); if (full && ej < 0.98) { const h = P.lerp(12, 6, P.k(x, 88, 104)); P.rect(g, x - 5, lo - h - 2, 10, h, x > 102 ? '#f8fafc' : '#fde68a'); if (x <= 102) for (let q = 0; q < 6; q += 1) P.px(g, x - 4 + (q * 5) % 9, lo - h + (q * 3) % Math.max(1, h - 2), 1, 1, '#b45309'); }
      if (!full && x > 26) { const f = (x - 26) / 14; P.rect(g, x - 5, 82 - f * 12, 10, f * 12, '#fde68a'); }
      P.cell(g, x - 5, up - 26, 10, 28, '#cbd5e1', '#475569'); P.cell(g, x - 5, lo - 1, 10, 30, '#cbd5e1', '#475569'); if (sq > 0.75) P.glow(g, x, 72, 18, '253,224,71', 0.7 * sq);
    }
    P.line(g, 154, 63, 172, 58, '#f59e0b', 3); const n = Math.floor(Math.max(0, t - 4) * 0.62); for (let i = 0; i < n; i += 1) P.blob(g, 176 + (i % 2) * 9, 126 - Math.floor(i / 2) * 6, 5, 3, '#f8fafc', '#64748b'); if (t > 5) { const k = (t * 0.62) % 1; P.blob(g, P.lerp(156, 180, k), P.lerp(60, 118, k * k), 5, 3, '#f8fafc', '#64748b', '#fff'); }
  }
  const tags = { f: T('التعبئة', 'Fill', 40, 64, 66, 26), c: T('الكبس', 'Compression', 102, 72, 138, 20), e: T('الإخراج', 'Ejection', 152, 64, 160, 42), d: T('Die table', 'طاولة دوّارة', 126, 74, 134, 108) };
  const scenes = { turn: { tab: ['لفّة وحدة', 'One turn'], end: 13, focus: false, ev: [cap(0, 'طاولة الـ dies بتلفّ، وعليها لحد 60 punch. فردناها عشان نشوفها.', 'The die table turns with up to 60 punches; here it is unrolled.'), [0.8, 'tag', 'd'], cap(3, 'التعبئة: البودرة بتنزل من الـ hopper للـ die.', 'Fill: powder drops from the hopper into the die.'), [3.2, 'tag', 'f'], cap(5.6, 'الكبس: الـ punch العلوي والسفلي بيضغطوا مع بعض.', 'Compression: the upper and lower punches press together.'), [5.8, 'tag', 'c'],
    cap(8.4, 'الإخراج: الـ punch السفلي بيرفع القرص لبرّا.', 'Ejection: the lower punch lifts the tablet out.'), [8.6, 'tag', 'e'], cap(10.8, 'لحد 10,000 قرص بالدقيقة، والـ single-punch حوالي 200.', 'Up to 10,000 tablets a minute; a single punch makes about 200.')] } };
  S.def('rotary', { dive: 'pill', title: 'Rotary press', order: ['turn'], scenes, tags, paint });
})();
