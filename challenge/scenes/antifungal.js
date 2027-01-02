/* مشهد «مضادات الفطريات» (2026-12-24)، لفصلها بالفارما (lessons.js p3/antifungal):
   ampho — Amphotericin B بيرتبط بالـ ergosterol وبيفتح ثقب. azole — بتثبّط lanosterol 14α-demethylase فـ ergosterol ما بينصنع. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P;
  function lipids(g, s, y, open, erg) {
    for (let i = 0; i < 29; i += 1) { let x = 2 + i * 7; const d = x < 96 ? -1 : 1; if (Math.abs(x - 96) < 40) x += d * open; const e = i % 4 === 1 && erg((i - 1) / 4), wob = Math.sin(s.t * 2 + i) * (s.key === 'azole' ? (1 - erg.k) * 2 : 0.5);
      [[y, 1], [y + 22, -1]].forEach(([yy, dir]) => { P.rect(g, x - 1, dir > 0 ? yy + 3 : yy - 9, 1, 7, '#e9c46a'); P.rect(g, x + 1, dir > 0 ? yy + 3 : yy - 9, 1, 7, '#e9c46a'); P.blob(g, x, yy + wob, 3, 3, '#f2c6a0', '#9a6b4f'); });
      if (e) { P.cell(g, x + 2, y + 5, 4, 12, '#facc15', '#854d0e'); } }
  }
  const all = () => true; all.k = 1;
  function ampho(g, s) {
    const t = s.t, op = P.k(t, 4, 5.4) * 9, d = P.k(t, 1, 3.8);
    P.stripes(g, 0, 60, '#10353d', '#123c45', 6); P.grad(g, 0, 62, 192, 132, '#5b2350', '#3a1434');
    lipids(g, s, 50, op, all);
    [-1, 1].forEach((k) => [0, 1].forEach((j) => { const x = 96 + k * P.lerp(46 + j * 12, op + 2 + j * 5, d), y = P.lerp(4, 47 - j, d); P.cell(g, x - 3, y, 6, 30, j ? '#10b981' : '#34d399', '#065f46'); P.rect(g, x - 1, y + 3, 1, 24, '#d1fae5'); }));
    for (let i = 0; i < 20; i += 1) { let x = 12 + (i * 37) % 168, y = 86 + (i * 17) % 40; const k = Math.max(0, Math.min(1, (t - 5.4 - i * 0.28) / 1.8)); if (k && i < 16) [x, y] = P.along([[x, y], [96, 84], [96, 42], [46 + i * 7, 10 + (i % 4) * 7]], k); P.mol(g, x + Math.sin(t * 3 + i), y, i % 2 ? '#c4b5fd' : '#7dd3fc'); }
  }
  function azole(g, s) {
    const t = s.t, b = s.key === 'azole' ? P.k(t, 3.4, 4.6) : 0, less = P.k(t, 5, 9);
    P.stripes(g, 0, 40, '#10353d', '#123c45', 6); P.grad(g, 0, 40, 192, 132, '#5b2350', '#3a1434');
    const erg = (i) => less < ((i * 3) % 7 + 0.5) / 7; erg.k = 1 - less; lipids(g, s, 26, 0, erg);
    P.blob(g, 96, 96, 20, 16, b > 0.5 ? '#64748b' : '#60a5fa', '#1e3a8a', '#dbeafe'); P.blob(g, 96, 92, 7, 5, '#1e293b', '#0f172a');
    for (let i = 0; i < 5; i += 1) { const run = b > 0.5 ? null : (t * 0.35 + i / 5) % 1; if (run == null) { P.cell(g, 16 + (i % 3) * 14, 78 + i * 9, 11, 6, '#fb923c', '#7c2d12'); continue; } const x = P.lerp(8, 184, run); const done = run > 0.5; P.cell(g, x - 5, 92 - Math.max(0, run - 0.75) * 160, 11, 6, done ? '#facc15' : '#fb923c', done ? '#854d0e' : '#7c2d12'); }
    const k = P.k(t, 1.6, 3.6); P.blob(g, P.lerp(150, 96, k), P.lerp(-6, 90, k), 5, 5, '#34d399', '#065f46', '#d1fae5');
    if (less > 0.6) for (let i = 0; i < 6; i += 1) { const q = (t * 0.45 + i / 6) % 1; P.mol(g, 24 + i * 28, P.lerp(56, 8, q), '#7dd3fc'); }
  }
  const paint = (g, s) => (s.key === 'ampho' ? ampho : azole)(g, s);
  const T = P.tag, cap = P.cap, tags = {
    erg: T('Ergosterol', 'بغشاء الفطر', 46, 60, 40, 42), am: T('Amphotericin B', 'Amphotericin B', (s) => 96 + P.lerp(46, 6, P.k(s.t, 1, 3.8)), (s) => P.lerp(14, 58, P.k(s.t, 1, 3.8)), 152, 38), pore: T('ثقب بالغشاء', 'Pore', 96, 56, 150, 36), leak: T('محتوى الخلية بيتسرّب', 'Contents leak out', 92, 26, 146, 100),
    enz: T('14α-demethylase', 'CYP450 تبع الفطر', 96, 94, 98, 130), lan: T('Lanosterol', 'Lanosterol', 24, 95, 32, 78), az: T('Azole', 'Azole', 96, 88, 138, 78), none: T('ergosterol بيقل', 'Less ergosterol', 60, 38, 64, 20),
  };
  const scenes = {
    ampho: { tab: ['Amphotericin B', 'Amphotericin B'], end: 12.5, focus: false, ev: [cap(0, 'غشاء الفطر فيه ergosterol (الأصفر).', 'The fungal membrane contains ergosterol (yellow).'), [0.4, 'tag', 'erg'],
      cap(2.4, 'الـ Amphotericin B بيرتبط بالـ ergosterol.', 'Amphotericin B binds ergosterol.'), [2.6, 'tag', 'am'], cap(5, 'وبيعمل ثقوب بالغشاء.', 'It forms pores in the membrane.'), [5.8, 'tag', 'pore'],
      cap(8, 'فمحتوى الخلية بيتسرّب لبرّا.', 'So the cell contents leak out.'), [9, 'tag', 'leak']] },
    azole: { tab: ['Azoles', 'Azoles'], end: 13, focus: false, ev: [cap(0, 'الفطر بيصنع ergosterol من lanosterol بإنزيم 14α-demethylase.', 'The fungus makes ergosterol from lanosterol with 14α-demethylase.'), [0.3, 'tag', 'enz'], [0.3, 'tag', 'lan'],
      cap(3.6, 'الـ Azoles بتثبّط هالإنزيم.', 'Azoles inhibit this enzyme.'), [3.9, 'tag', 'az'], cap(7.4, 'الـ ergosterol بيقل، والغشاء بيتخرّب.', 'Ergosterol runs short and the membrane fails.'), [7.8, 'tag', 'none'],
      cap(10.6, 'والـ Fluconazole أكتر انتقائية لإنزيمات الفطر من ketoconazole.', 'Fluconazole is more selective for fungal enzymes than ketoconazole.')] },
  };
  S.def('antifungal', { dive: 'body:lung', figure: true, title: 'مضادات الفطريات', order: ['ampho', 'azole'], scenes, tags, paint });
})();
