/* مشهد «اختبار التسريب» (2026-12-24)، لضبط الجودة (ceutics3-data.js ipqc 9): أمبولة مشقوقة بصبغة methylene blue تحت التفريغ */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function amp(g, x, y, blue, crack, dry) { P.cell(g, x - 9, y - 18, 19, 42, '#e0f2fe', '#475569'); P.rect(g, x - 3, y - 34, 7, 18, '#475569'); P.rect(g, x - 2, y - 33, 5, 18, '#e0f2fe'); P.blob(g, x, y - 34, 4, 4, '#e0f2fe', '#475569', '#fff'); P.rect(g, x - 7, y - 8, 15, 30, P.mix('#fef9c3', '#1d4ed8', blue)); P.rect(g, x - 7, y - 8, 15, 1, '#fff'); P.rect(g, x - 6, y - 15, 2, 34, 'rgba(255,255,255,.7)'); if (crack) { P.line(g, x + 9, y - 2, x + 4, y + 2, '#dc2626'); P.line(g, x + 4, y + 2, x + 9, y + 7, '#dc2626'); } if (dry) P.px(g, x - 5, y - 20, 2, 2, '#fff'); }
  function paint(g, s) {
    const t = s.t, lift = P.k(t, 9.4, 10.8), vac = P.k(t, 2, 3.4) * (1 - P.k(t, 5.4, 5.9)), blue = P.k(t, 5.8, 9) * 0.9, y = 88 - lift * 34; P.stripes(g, 0, 132, '#1b2530', '#202c39', 6);
    P.rect(g, 20, 8, 128, 122, '#94a3b8'); P.rect(g, 23, 11, 122, 117, '#111c27'); P.rect(g, 14, 126, 140, 5, '#64748b'); P.grad(g, 23, 38, 122, 128, '#2563eb', '#1e3a8a'); P.rect(g, 23, 38, 122, 1, '#93c5fd');
    if (lift > 0.02) P.rect(g, 23, 11, 122, Math.round(27 + lift * 58), '#111c27'); if (lift > 0.02) P.grad(g, 23, Math.round(38 + lift * 58), 122, 128, '#2563eb', '#1e3a8a');
    amp(g, 52, y, 0, false, lift > 0.9); amp(g, 116, y, blue, true, lift > 0.9);
    // vacuum pulls air out of the cracked one; letting it go pushes the dye in
    if (vac > 0.3) { for (let i = 0; i < 7; i += 1) { const k = (t * 0.7 + i / 7) % 1; P.ring(g, Math.round(128 + Math.sin(i * 2 + t) * 3), P.lerp(y + 2, 40, k), 2, '#e0f2fe'); } for (let i = 0; i < 6; i += 1) { const k = (t * 0.9 + i / 6) % 1; P.px(g, P.lerp(70 + i * 8, 150, k), P.lerp(30, 18, k), 3, 1, '#cbd5e1'); } }
    if (t > 5.8 && t < 9) for (let i = 0; i < 9; i += 1) { const k = (t * 1.1 + i / 9) % 1; P.mol(g, P.lerp(142, 118, k), y + 2 + Math.sin(i * 2) * 8 * (1 - k), '#60a5fa'); }
    P.rect(g, 146, 14, 12, 6, '#94a3b8'); P.blob(g, 172, 28, 15, 15, '#f8fafc', '#475569'); const a = P.lerp(-2.4, 0.6, vac); P.line(g, 172, 28, 172 + Math.cos(a) * 10, 28 + Math.sin(a) * 10, '#dc2626', 2); P.blob(g, 172, 28, 2, 2, '#0f172a', '#0f172a'); P.txt(g, 172, 49, vac > 0.5 ? '27 IN' : '0', '#cbd5e1');
  }
  const tags = { ok: T('أمبولة سليمة', 'Sealed', 52, 76, 52, 28), cr: T('فيها شق', 'Cracked', 124, 88, 112, 28), dy: T('Methylene blue', 'صبغة', 34, 110, 66, 126), va: T('تفريغ', 'Vacuum', 172, 20, 170, 74), inn: T('الأزرق دخل', 'Dye enters', 124, 92, 168, 100), no: T('ختم ناقص: مرفوضة', 'Reject', 116, 60, 84, 116) };
  const scenes = { dye: { tab: ['الأزرق بيكشف', 'The dye tells'], end: 13.5, focus: false, ev: [cap(0, 'أمبولتين مغمورات كلياً بصبغة methylene blue. وحدة فيها شق دقيق.', 'Two ampoules fully under methylene blue. One has a fine crack.'), [0.4, 'tag', 'ok'], [0.4, 'tag', 'cr'], [1, 'tag', 'dy'], cap(2.6, 'بنعمل تفريغ 27 إنش زئبق أو أكتر، فالهوا بيطلع من الشق.', 'We draw a vacuum of 27 inches of mercury or more; air leaves through the crack.'), [2.8, 'tag', 'va'],
    cap(5.6, 'بنحرّر التفريغ فجأة، فالضغط الجوي بيدفع الصبغة لجوّا.', 'We release it sharply, and air pressure pushes the dye in.'), [6.4, 'tag', 'inn'], cap(9.4, 'بنغسلها من برّا وبنفحصها: الملوّنة ختمها ناقص.', 'Rinse and inspect: a coloured one has a bad seal.'), [10.8, 'tag', 'no']] } };
  S.def('leaktest', { dive: 'bottle', title: 'اختبار التسريب', order: ['dye'], scenes, tags, paint });
})();
