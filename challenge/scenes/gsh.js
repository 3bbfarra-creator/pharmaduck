/* مشهد «NADPH والكرية الحمرا» (2026-12-24)، لمسار HMP (biochem2-data.js hmp 4): NADPH بيشحن الجلوتاثيون، والجلوتاثيون بيحمي الغشاء. وبنقص G6PD الكرية بتنحلّ */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function paint(g, s) {
    const t = s.t, bad = s.key === 'g6pd', out = bad ? P.k(t, 3.4, 5.6) : 0, br = bad ? P.k(t, 7.4, 9.6) : 0; P.stripes(g, 0, 132, '#5c1a26', '#661f2c', 6); for (let i = 0; i < 5; i += 1) P.rbc(g, (i * 47 + t * 9) % 210 - 8, i % 2 ? 8 : 126, 4);
    P.blob(g, 96, 66, 78, 56, br > 0.4 ? '#c98a90' : '#ef4444', '#7f1d1d', '#fca5a5'); P.blob(g, 96, 66, 66, 45, br > 0.4 ? '#b9777f' : '#dc2626', br > 0.4 ? '#b9777f' : '#dc2626');
    // the membrane, its shields of reduced glutathione, and the holes when they are gone
    for (let i = 0; i < 30; i += 1) { const a = i * 0.2094, x = 96 + Math.cos(a) * 75, y = 66 + Math.sin(a) * 53; if (br > 0.1 && i % 5 === 2) { P.disc(g, Math.round(x), Math.round(y), Math.round(2 + br * 5), '#5c1a26'); for (let k = 0; k < 3; k += 1) { const q = (t * 0.6 + k / 3) % 1; if (br > 0.4) P.blob(g, x + Math.cos(a) * q * 26, y + Math.sin(a) * q * 20, 2, 2, '#ef4444', '#7f1d1d'); } } else P.blob(g, x, y, 3, 3, i % 3 ? '#fda4af' : '#fecdd3', '#9f1239'); }
    const sh = bad ? 1 - P.k(t, 4.2, 7) : 1; for (let i = 0; i < 12; i += 1) if (i / 12 < sh) { const a = i * 0.5236 + 0.2; P.blob(g, 96 + Math.cos(a) * 62, 66 + Math.sin(a) * 41, 4, 4, '#4ade80', '#14532d', '#dcfce7'); }
    // oxidants come at the membrane
    for (let i = 0; i < (bad ? 7 : 5); i += 1) { const k = (t * 0.35 + i * 0.21) % 1, a = i * 1.3 + 0.4, r = P.lerp(1.5, sh > 0.4 ? 0.86 : 0.5, k), x = 96 + Math.cos(a) * 75 * r, y = 66 + Math.sin(a) * 53 * r; if (sh > 0.4 && k > 0.85) { P.glow(g, x, y, 10, '134,239,172', 0.7); continue; } P.blob(g, x, y, 3, 3, '#fde047', '#7f1d1d'); P.glow(g, x, y, 8, '253,224,71', 0.5); }
    // the charger in the middle: NADPH gives, GSSG becomes GSH
    P.blob(g, 74, 66, 14, 10, P.mix('#38bdf8', '#64748b', out), '#0c4a6e', '#e0f2fe'); P.txt(g, 74, 66, out > 0.6 ? 'NADP' : 'NADPH', '#082f49'); P.blob(g, 118, 66, 14, 10, sh > 0.4 ? '#4ade80' : '#94a3b8', '#14532d', '#dcfce7'); P.txt(g, 118, 66, sh > 0.4 ? 'GSH' : 'GSSG', '#052e16');
    if (out < 0.5) { for (let i = 0; i < 3; i += 1) { const k = (t * 0.8 + i / 3) % 1; P.mol(g, P.lerp(86, 106, k), 56 - Math.sin(k * 3.14) * 6, '#fef08a'); } } else { P.line(g, 92, 60, 102, 72, '#ef4444', 2); P.line(g, 102, 60, 92, 72, '#ef4444', 2); }
  }
  const tags = { n: T('NADPH', 'من مسار HMP', 74, 64, 44, 26), gs: T('GSH', 'جلوتاثيون مختزل', 118, 64, 148, 28), ox: T('مؤكسدات', 'Oxidants', 160, 104, 150, 122), ok: T('الغشاء محمي', 'Membrane protected', 96, 14, 96, 38), pr: T('Primaquine', 'دوا مؤكسد', 34, 24, 40, 20), g6: T('نقص G6PD', 'ما في NADPH', 74, 66, 50, 96), he: T('انحلال الكرية', 'Hemolysis', 148, 100, 100, 112) };
  const scenes = { safe: { tab: ['الحماية', 'Protection'], end: 11.5, focus: false, ev: [cap(0, 'مسار HMP بالكرية الحمرا بيعطي NADPH.', 'The HMP shunt in the red cell makes NADPH.'), [0.4, 'tag', 'n'], cap(3, 'الـ NADPH بيشحن الجلوتاثيون لشكله المختزل GSH.', 'NADPH recharges glutathione to its reduced form, GSH.'), [3.2, 'tag', 'gs'], cap(6, 'الـ GSH بيتخلّص من المؤكسدات قبل ما تأذي الغشاء.', 'GSH clears oxidants before they hurt the membrane.'), [6.2, 'tag', 'ox'], cap(8.8, 'فالكرية بتضل سليمة.', 'So the cell stays whole.'), [9, 'tag', 'ok']] },
    g6pd: { tab: ['نقص G6PD', 'G6PD deficiency'], end: 12.5, focus: false, ev: [cap(0, 'هون في نقص G6PD، وإجا دوا مؤكسد زي primaquine.', 'Here G6PD is deficient, and an oxidant drug like primaquine arrives.'), [0.4, 'tag', 'pr'], cap(3.4, 'ما في NADPH كفاية، فالجلوتاثيون ما بيتجدّد.', 'Too little NADPH, so glutathione is not renewed.'), [3.8, 'tag', 'g6'], cap(7, 'المؤكسدات بتوصل الغشاء وبتخرّبه.', 'Oxidants reach the membrane and damage it.'), cap(9.4, 'والكريات بتنحلّ.', 'The red cells hemolyze.'), [9.6, 'tag', 'he']] } };
  S.def('gsh', { dive: 'body:heart', figure: true, title: 'NADPH والكرية الحمرا', order: ['safe', 'g6pd'], scenes, tags, paint });
})();
