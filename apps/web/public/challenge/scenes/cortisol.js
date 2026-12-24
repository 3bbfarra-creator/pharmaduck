/* مشهد «محور الكورتيزول» (2026-12-24)، لفصل هرمونات الكظرية (biochem-data.js adr 3): CRF ← ACTH ← الكورتيزول، التغذية الراجعة، وساعة اليوم */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const level = (h) => 0.12 + 0.88 * Math.exp(-(((h - 7) / 4.2) ** 2)) + 0.5 * Math.exp(-(((h - 13) / 5) ** 2)) * 0.6, hour = (t) => (t * 1.9) % 24;
  function paint(g, s) {
    const t = s.t; P.stripes(g, 0, 132, '#2a1b3d', '#312047', 6);
    if (s.key === 'axis') {
      const f = P.k(t, 8.4, 10.4), v = 1 - f * 0.75; P.vessel(g, 56, 84, t, { n: 8, v: 14 });
      P.blob(g, 60, 22, 26, 14, '#f9a8d4', '#831843', '#fdf2f8'); P.rect(g, 58, 34, 5, 8, '#f9a8d4'); P.blob(g, 60, 46, 11, 7, '#c084fc', '#581c87', '#f3e8ff');
      P.blob(g, 60, 114, 24, 14, '#9f4a3a', '#4c1d14'); P.blob(g, 60, 100, 17, 8, '#facc15', '#854d0e', '#fef9c3'); P.blob(g, 60, 102, 9, 4, '#fb923c', '#7c2d12');
      const flow = (x, y0, y1, c, from, n) => { if (t < from) return; for (let i = 0; i < n; i += 1) { const k = ((t - from) * 0.5 * v + i / n) % 1; if (k > (t - from) * 0.5) continue; P.mol(g, x + Math.sin(k * 7 + i) * 4, P.lerp(y0, y1, k), c); } };
      flow(60, 30, 42, '#38bdf8', 0.8, 3); flow(60, 52, 94, '#c084fc', 2.8, Math.round(6 * (1 - f * 0.5)));
      if (t > 5) for (let i = 0; i < 9; i += 1) { const k = ((t - 5) * 0.32 + i / 9) % 1; if (k > (t - 5) * 0.32) continue; const [x, y] = P.along([[76, 100], [104, 96], [128, 70], [186, 70]], k); P.mol(g, x, y + Math.sin(i * 2) * 3, '#fbbf24', { r: 3 }); }
      if (t > 7.4) { const k = P.k(t, 7.4, 8.8); P.arrow(g, 126, 62, 74, 46, k, 14, '#f87171'); P.arrow(g, 130, 60, 88, 22, k, 22, '#f87171'); if (k > 0.9) { P.txt(g, 100, 47, '-', '#fecaca', 2); } }
    } else {
      const h = hour(t), l = level(h), day = h > 6 && h < 18, sun = [96 + Math.cos(Math.PI * (1 - (h - 6) / 12)) * 78, 50 - Math.sin(Math.PI * (h - 6) / 12) * 38], mo = [96 + Math.cos(Math.PI * (1 - ((h + 6) % 24) / 12)) * 78, 50 - Math.sin(Math.PI * ((h + 6) % 24) / 12) * 38];
      P.grad(g, 0, 0, 192, 56, day ? '#38bdf8' : '#0f172a', day ? '#bae6fd' : '#312e81'); if (day) { P.blob(g, sun[0], sun[1], 8, 8, '#fde047', '#f59e0b'); P.glow(g, sun[0], sun[1], 26, '253,224,71', 0.5); } else { P.blob(g, mo[0], mo[1], 7, 7, '#e2e8f0', '#94a3b8'); for (let i = 0; i < 14; i += 1) P.px(g, (i * 41) % 190, (i * 13) % 44, 1, 1, '#fff'); }
      P.rect(g, 0, 56, 192, 76, '#0b1f26'); const X = (x) => (x - 12) / 168 * 24, Y = (q) => 116 - q * 50; for (let i = 0; i <= 4; i += 1) { P.rect(g, 12 + i * 42, 62, 1, 56, 'rgba(255,255,255,.12)'); P.txt(g, 12 + i * 42 + (i === 4 ? -4 : i ? 0 : 2), 125, i * 6, '#94a3b8'); } P.rect(g, 12, 118, 168, 1, '#64748b');
      const px = 12 + h / 24 * 168; P.plot(g, 12, 180, (x) => Y(level(X(x))), 'rgba(251,191,36,.35)'); if (t < 24 / 1.9) P.plot(g, 12, px, (x) => Y(level(X(x))), '#fbbf24', 2); else P.plot(g, 12, 180, (x) => Y(level(X(x))), '#fbbf24', 2); P.rect(g, px, 60, 1, 58, 'rgba(255,255,255,.5)'); P.blob(g, px, Y(l), 4, 4, '#fde68a', '#92400e'); P.glow(g, px, Y(l), 14, '251,191,36', 0.6);
    }
  }
  const tags = { hy: T('Hypothalamus', 'CRF', 66, 22, 124, 20), pi: T('Anterior pituitary', 'ACTH', 66, 47, 130, 46), ad: T('قشرة الكظر', 'Adrenal cortex', 64, 100, 130, 116), co: T('Cortisol', 'كورتيزول', 134, 70, 150, 104), fb: T('تغذية راجعة سلبية', 'Negative feedback', 100, 48, 146, 32), hi: T('أعلى إشي الصبح', 'Highest early', 61, 66, 108, 78), lo: T('أقل إشي بالليل', 'Lowest at night', 174, 108, 142, 88) };
  const scenes = { axis: { tab: ['المحور', 'The axis'], end: 13, focus: false, ev: [cap(0, 'تحت المهاد بيطلّع CRF.', 'The hypothalamus releases CRF.'), [0.4, 'tag', 'hy'], cap(2.6, 'النخامية الأمامية بترد بـ ACTH، وبيمشي بالدم.', 'The anterior pituitary answers with ACTH into the blood.'), [2.8, 'tag', 'pi'], cap(5, 'الـ ACTH بيوصل قشرة الكظر، فبتطلّع كورتيزول.', 'ACTH reaches the adrenal cortex, which releases cortisol.'), [5, 'tag', 'ad'], [6.6, 'tag', 'co'],
      cap(8, 'لما الكورتيزول يزيد، بيرجع بيوقّف الـ ACTH، فالإفراز بيقل.', 'When cortisol rises it holds ACTH back, and release drops.'), [8.8, 'tag', 'fb']] },
    day: { tab: ['ساعة اليوم', 'Through the day'], end: 13, focus: false, ev: [cap(0, 'إفراز الكورتيزول مش ثابت طول اليوم.', 'Cortisol is not steady through the day.'), cap(2.6, 'أعلى إشي الصبح بكير.', 'It is highest early in the morning.'), [3, 'tag', 'hi'], cap(6.6, 'وبعدها بينزل مع النهار.', 'Then it falls through the day.'), cap(10, 'وأقل إشي بالليل.', 'And it is lowest at night.'), [10.2, 'tag', 'lo']] } };
  S.def('cortisol', { dive: 'body:kidney', figure: true, title: 'محور الكورتيزول', order: ['axis', 'day'], scenes, tags, paint });
})();
