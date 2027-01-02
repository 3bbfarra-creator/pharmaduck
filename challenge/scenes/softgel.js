/* مشهد «الكبسولة الطرية» (2026-12-24)، لفصل الكبسولات (ceutics2-data.js caps 3): بتنفتح، والزيت مع Tween بيعمل قطرات صغيرة */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function paint(g, s) {
    const t = s.t, op = P.k(t, 2.6, 4), y = P.lerp(-24, 56, P.k(t, 0.2, 1.8)); P.grad(g, 0, 0, 192, 132, '#5b3a52', '#43263c'); for (let i = 0; i < 25; i += 1) P.blob(g, i * 8, 129, 6, 7, '#f7a8b8', '#9d4b6a'); P.grad(g, 0, 16, 192, 122, '#6d5a2f', '#5a4823'); P.rect(g, 0, 16, 192, 1, '#fde68a'); for (let i = 0; i < 20; i += 1) P.px(g, (i * 37 + t * 5) % 192, 20 + (i * 23) % 98, 1, 1, 'rgba(253,230,138,.5)');
    // the shell: whole, then two soft halves
    const half = (d) => { for (let q = 0; q <= 34; q += 1) { const h = Math.round(18 * Math.sqrt(Math.max(0, 1 - (q / 34) ** 2))), x = 96 + d * (q + op * 26), Y = y + op * 14 + (op ? Math.sin(t * 2 + d) * 1.5 : 0); if (op > 0.95 && t > 7) g.globalAlpha = 1 - P.k(t, 7, 9.5); P.rect(g, x, Y - h, 1, h * 2 + 1, '#b45309'); if (h > 2) P.rect(g, x, Y - h + 2, 1, h * 2 - 3, op > 0.1 ? '#fcd34d' : '#fbbf24'); if (h > 7) P.rect(g, x, Y - h + 4, 1, 3, '#fffbeb'); g.globalAlpha = 1; } }; if (t < 9.5) { half(-1); half(1); }
    // the oily fill breaks into ever smaller droplets, each with its coat of Tween
    if (op > 0.05) { const sp = P.k(t, 3, 6.4), fine = P.k(t, 5, 8); const n = Math.round(P.lerp(4, 34, fine)), r = Math.round(P.lerp(9, 3, fine)); for (let i = 0; i < n; i += 1) { const a = i * 2.4, R = Math.sqrt(i + 0.5) * 14 * sp, x = 96 + Math.cos(a) * R * 0.98 + Math.sin(t + i) * 2, Y = Math.max(24, Math.min(116, 68 + Math.sin(a) * R * 0.62 + Math.cos(t * 1.3 + i) * 2)); P.blob(g, x, Y, r + 1, r + 1, '#fde68a', '#38bdf8', '#fff'); if (r > 3) for (let k = 0; k < 8; k += 1) P.px(g, x + Math.cos(k * 0.785) * (r + 3), Y + Math.sin(k * 0.785) * (r + 3), 2, 2, '#7dd3fc'); P.px(g, x, Y, 2, 2, '#16a34a'); } }
    if (t > 9) for (let i = 0; i < 14; i += 1) { const k = ((t - 9) * 0.4 + i / 14) % 1; P.mol(g, 10 + i * 13, P.lerp(112, 130, k), '#34d399'); }
  }
  const tags = { sh: T('جيلاتين + ملدّن', 'Glycerol or sorbitol', 74, 48, 40, 30), oi: T('زيت + Tween', 'Self-emulsifying', 96, 70, 32, 104), sm: T('قطرات صغيرة', 'Fine droplets', 120, 74, 154, 30), ab: T('امتصاص أحسن', 'Better absorbed', 96, 122, 96, 112) };
  const scenes = { open: { tab: ['بتنفتح', 'It opens'], end: 12.5, focus: false, ev: [cap(0, 'الكبسولة الطرية: جيلاتين مع ملدّن زي glycerol أو sorbitol، فغلافها مرن.', 'A soft capsule: gelatin with a plasticiser, glycerol or sorbitol, so the shell flexes.'), [1.6, 'tag', 'sh'], cap(3, 'الغلاف بينفتح والتعبئة السائلة بتطلع: زيت مع Tween.', 'The shell opens and the liquid fill comes out: oil with Tween.'), [4, 'tag', 'oi'],
    cap(6, 'مع سائل المعدة بيعملوا قطرات صغيرة لحالهم.', 'With gastric fluid they form small droplets by themselves.'), [7.2, 'tag', 'sm'], cap(9, 'فالدواء قليل الذوبان بيذوب وبينمتص أحسن، والـ Cmax أعلى من الأقراص.', 'So a poorly soluble drug dissolves and absorbs better, with a higher Cmax than tablets.'), [9.4, 'tag', 'ab']] } };
  S.def('softgel', { dive: 'pill', title: 'الكبسولة الطرية', order: ['open'], scenes, tags, paint });
})();
