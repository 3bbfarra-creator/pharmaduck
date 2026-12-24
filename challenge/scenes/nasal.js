/* مشهد «بخّاخ الأنف» (2026-12-24)، لفصل الأنف والأذن (ceutics2-data.js nose 1): الرذاذ على المخاط، الـ cilia بتزحّه، وجزء بيدخل الدم بدون first-pass */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function paint(g, s) {
    const t = s.t; P.stripes(g, 0, 132, '#3a1f33', '#43253b', 6); P.grad(g, 0, 50, 192, 62, '#a7f3d0', '#6ee7b7'); P.rect(g, 0, 49, 192, 1, '#ecfdf5');
    // cilia beat to one side
    for (let c = 0; c < 9; c += 1) { P.cell(g, c * 22 - 4, 76, 21, 28, '#f7a8b8', '#9d4b6a', '#a855f7'); for (let i = 0; i < 6; i += 1) { const x = c * 22 - 1 + i * 3, a = Math.sin(t * 6 - (c * 6 + i) * 0.35) * 5; P.line(g, x, 76, x + a, 63, '#fecdd3'); } }
    P.vessel(g, 108, 132, t, { n: 8, v: 24 });
    for (let i = 0; i < 26; i += 1) {
      const t0 = 0.6 + (i % 13) * 0.16, x0 = 30 + (i * 29) % 130, k = P.k(t, t0, t0 + 1.4); if (t < t0) continue; let x = P.lerp(-8, x0, k), y = P.lerp(8, 54, k); const inn = i % 3 === 0;
      if (k >= 1) { const u = t - t0 - 1.4; if (inn && u > 2.2) { const q = P.k(u, 2.2, 4.8); y = P.lerp(54, 120, q); x += u * 2 + (q >= 1 ? (u - 4.8) * 24 : 0); } else x += u * (inn ? 2 : 9); }
      if (x < 196) P.blob(g, x, y, 3, 3, '#38bdf8', '#0c4a6e', '#e0f2fe');
    }
    if (t < 3.4) for (let i = 0; i < 16; i += 1) { const k = (t * 1.6 + i / 16) % 1; P.px(g, k * 120, 8 + k * 40 + Math.sin(i * 2) * k * 16, 1, 1, '#bae6fd'); }
  }
  const tags = { sp: T('الرذاذ', 'Spray', 70, 30, 100, 20), mu: T('المخاط', 'Mucus', 40, 54, 40, 40), ci: T('Cilia', 'أهداب', 90, 68, 90, 40), bl: T('للدم مباشرة', 'No first-pass', 110, 118, 128, 100) };
  const scenes = { path: { tab: ['من الأنف للدم', 'Nose to blood'], end: 13, focus: false, ev: [cap(0, 'رذاذ مائي بيوصل بطانة الأنف.', 'An aqueous spray reaches the nasal lining.'), [1, 'tag', 'sp'], cap(3, 'القطرات بتعلق بطبقة المخاط.', 'Droplets land in the mucus layer.'), [3.2, 'tag', 'mu'], cap(5, 'الـ cilia بتزحّ المخاط باستمرار ومعه جزء من الدواء. لهيك ما بنستعمل vehicles غير مائية.', 'Cilia keep sweeping mucus and some drug away; so no non-aqueous vehicles, which stop them.'), [5.2, 'tag', 'ci'],
    cap(8.6, 'وجزء بيدخل الدم بسرعة بدون first-pass، زي sumatriptan وdesmopressin.', 'Some enters the blood fast, with no first-pass, like sumatriptan and desmopressin.'), [8.8, 'tag', 'bl']] } };
  S.def('nasal', { dive: 'bottle', title: 'بخّاخ الأنف', order: ['path'], scenes, tags, paint });
})();
