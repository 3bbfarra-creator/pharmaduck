/* مشهد «جهد الفعل والـ QT» (2026-12-24)، لفصل اضطراب النظم بالفارما (lessons.js p1/arrhythmia):
   norm — جهد الفعل فوق وشريط التخطيط تحته بنفس الوقت. c3 — Class III بيسكّر قنوات K⁺ ← عودة الاستقطاب أبطأ ← QT أطول. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, X0 = 14, X1 = 134, UP = 34;
  const g0 = (x, m, w, h) => h * Math.exp(-(((x - m) / w) ** 2));
  const rep = (s) => (s.key === 'c3' ? P.lerp(76, 104, P.k(s.t, 3.6, 6.4)) : 76);    // where repolarization sits
  const ap = (x, r) => (x < UP ? 66 : x < UP + 3 ? P.lerp(66, 18, (x - UP) / 3) : x < UP + 8 ? P.lerp(18, 25, (x - UP - 3) / 5) : P.lerp(25, 66, P.ease((x - r + 18) / 28) * 0.94 + ((x - UP) / 100) * 0.06));
  const ecg = (x, r) => 110 - (g0(x, 22, 4, 5) + g0(x, UP + 0.5, 1.6, 22) - g0(x, UP - 3.5, 1.3, 4) - g0(x, UP + 4.5, 1.5, 6) + g0(x, r + 2, 7, 9));
  const head = (s) => X0 + ((s.t * 34) % (X1 - X0 + 14));

  function paint(g, s) {
    const r = rep(s), h = head(s), t = s.t;
    P.stripes(g, 0, 132, '#0d2230', '#102838', 6);
    [[10, 74], [82, 126]].forEach(([a, b]) => { P.cell(g, 8, a, 130, b - a, '#0a1a22', '#334155'); for (let y = a + 8; y < b - 2; y += 8) P.rect(g, 10, y, 126, 1, 'rgba(148,163,184,.12)'); });
    if (s.key === 'c3') { P.plot(g, X0, X1, (x) => ap(x, 76), 'rgba(148,163,184,.45)'); P.plot(g, X0, X1, (x) => ecg(x, 76), 'rgba(148,163,184,.45)'); }
    P.plot(g, X0, X1, (x) => ap(x, r), '#38bdf8', 2); P.plot(g, X0, X1, (x) => ecg(x, r), '#4ade80', 2);
    if (h < X1) { P.glow(g, h, ap(h, r), 9, '186,230,253', 0.9); P.blob(g, h, ap(h, r), 2, 2, '#fff', '#38bdf8'); P.glow(g, h, ecg(h, r), 9, '187,247,208', 0.9); P.blob(g, h, ecg(h, r), 2, 2, '#fff', '#4ade80'); }
    // the QT ruler
    P.rect(g, UP - 4, 121, r + 14 - UP, 1, '#facc15'); P.rect(g, UP - 4, 119, 1, 5, '#facc15'); P.rect(g, r + 10, 119, 1, 5, '#facc15');
    P.txt(g, (UP + r + 6) / 2, 115, 'QT', '#facc15');
    // a potassium channel seen close up
    P.cell(g, 143, 10, 44, 116, '#3b1626', '#7f1d1d'); P.rect(g, 144, 11, 42, 48, '#10353d');
    for (let x = 146; x < 184; x += 4) { P.blob(g, x, 60, 2, 2, '#f2c6a0', '#9a6b4f'); P.blob(g, x, 71, 2, 2, '#f2c6a0', '#9a6b4f'); }
    P.chan(g, 165, 66, 24, 0.7, '#a78bfa', '#4c1d95');
    const out = h > r - 16 && h < r + 14, bl = s.key === 'c3' ? P.k(t, 1.6, 3) : 0;
    for (let i = 0; i < 9; i += 1) P.mol(g, 150 + (i * 13) % 32, 84 + (i * 9) % 36 + Math.sin(t * 2 + i), '#c4b5fd');
    if (bl < 0.9 || out) for (let i = 0; i < (bl > 0.9 ? 1 : 4); i += 1) { const k = (t * 1.2 + i / 4) % 1; if (out) P.mol(g, 165, P.lerp(88, 22, k), '#c4b5fd'); }
    if (s.key === 'c3') { const x = P.lerp(180, 165, bl), y = P.lerp(18, 55, bl); P.blob(g, x, y, 5, 4, '#fb7185', '#881337', '#ffe4e6'); }
  }
  const T = P.tag, cap = P.cap, tags = {
    ap: T('جهد الفعل', 'Action potential', 50, 26, 72, 18), ek: T('شريط التخطيط', 'ECG', UP, 90, 80, 96), k: T('K⁺ بيطلع', 'K⁺ leaves', 165, 90, 116, 88),
    rep: T('Repolarization', 'عودة الاستقطاب', (s) => rep(s), 48, 112, 34),
    drug: T('Class III: amiodarone', 'sotalol', 165, 52, 100, 22), slow: T('K⁺ بيطلع أقل', 'Less K⁺ out', 165, 80, 112, 54), long: T('QT أطول', 'Prolonged QT', (s) => rep(s) + 10, 121, 96, 102),
  };
  const scenes = {
    norm: { tab: ['الطبيعي', 'Normal'], end: 11, focus: false, ev: [cap(0, 'كل نبضة: جهد فعل بعضلة القلب، وتحته شريط التخطيط بنفس الوقت.', 'Each beat: the action potential, with the ECG under it in step.'), [0.5, 'tag', 'ap'], [1.6, 'tag', 'ek'],
      cap(4.6, 'بالآخر البوتاسيوم بيطلع من الخلية، فالجهد بيرجع لمكانه.', 'At the end K⁺ leaves the cell and the potential returns.'), [5, 'tag', 'k'], [5.2, 'tag', 'rep'],
      cap(8.4, 'الـ QT بيقيس من أول QRS لآخر موجة T.', 'QT runs from the start of QRS to the end of the T wave.')] },
    c3: { tab: ['Class III', 'Class III'], end: 13, focus: false, ev: [cap(0, 'أدوية Class III بتسكّر قنوات K⁺.', 'Class III drugs block K⁺ channels.'), [1, 'tag', 'drug'],
      cap(4, 'البوتاسيوم بيطلع أبطأ، فعودة الاستقطاب بتطوّل.', 'K⁺ leaves more slowly, so repolarization takes longer.'), [4.4, 'tag', 'slow'],
      cap(7.4, 'وعلى الشريط الـ QT بيمتد (الرمادي هو الطبيعي).', 'On the ECG the QT stretches (grey is normal).'), [7.8, 'tag', 'long'],
      cap(10.6, 'وطول الـ QT ممكن يعمل torsades de pointes.', 'A long QT can lead to torsades de pointes.')] },
  };
  S.def('qtlong', { dive: 'body:heart', figure: true, title: 'جهد الفعل والـ QT', order: ['norm', 'c3'], scenes, tags, paint });
})();
