/* مشهد «Spray dryer» (2026-12-24)، لفصل التجفيف (ceutics3-data.js dry 6): رذاذ ← هوا دافي ← بودرة بتتجمّع */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function paint(g, s) {
    const t = s.t, on = t > 1; P.stripes(g, 0, 132, '#182733', '#1c2e3c', 6); const wall = (y) => (y < 70 ? 40 : Math.max(8, 40 - (y - 70) * 0.8));
    for (let y = 14; y < 112; y += 1) { const w = wall(y); P.rect(g, 84 - w - 2, y, w * 2 + 5, 1, '#94a3b8'); P.rect(g, 84 - w, y, w * 2 + 1, 1, P.mix('#7c2d12', '#1e293b', (y - 14) / 90)); } P.rect(g, 44, 12, 82, 3, '#cbd5e1'); P.rect(g, 78, 0, 13, 20, '#64748b'); P.rect(g, 81, 18, 7, 5, '#e2e8f0');
    P.rect(g, 4, 20, 40, 12, '#64748b'); P.rect(g, 4, 22, 42, 8, '#7c2d12'); P.cell(g, 0, 14, 16, 24, '#f97316', '#7c2d12'); P.glow(g, 10, 26, 18, '251,146,60', 0.6);
    P.rect(g, 116, 88, 32, 10, '#64748b'); P.rect(g, 114, 90, 36, 6, '#1e293b'); for (let y = 50; y < 112; y += 1) { const w = y < 84 ? 17 : Math.max(5, 17 - (y - 84) * 0.45); P.rect(g, 162 - w - 1, y, w * 2 + 3, 1, '#94a3b8'); P.rect(g, 162 - w, y, w * 2 + 1, 1, '#1e293b'); } P.rect(g, 157, 28, 11, 24, '#94a3b8'); P.rect(g, 159, 28, 7, 24, '#1e293b');
    // hot air sweeps through, and leaves from the top of the cyclone
    for (let i = 0; i < 22; i += 1) { const [x, y] = P.along([[6, 26], [48, 26], [62, 56], [82, 86], [128, 93], [156, 80], [162, 40], [162, 26]], (t * 0.3 + i / 22) % 1); P.px(g, x, y + Math.sin(i * 3) * 4, 3, 1, i % 2 ? '#fdba74' : '#fb923c'); }
    if (on) for (let i = 0; i < 34; i += 1) { const k = ((t - 1) * 0.36 + i / 34) % 1; if (k > (t - 1) * 0.36) continue; const a = ((i * 13) % 34 / 34 - 0.5) * 2, y = P.lerp(24, 108, k), x = 84 + a * Math.min(wall(y) - 4, 6 + k * 70), dry = P.k(k, 0.15, 0.62), r = Math.round(P.lerp(4, 2, dry)); P.blob(g, x, y, r, r, dry > 0.6 ? '#f8fafc' : '#38bdf8', dry > 0.6 ? '#94a3b8' : '#0c4a6e', '#fff'); if (dry > 0.1 && dry < 0.7) P.px(g, x + 3, y - 4 - (t * 9 + i) % 5, 1, 2, '#e0f2fe'); }
    P.cell(g, 66, 112, 38, 19, '#334155', '#94a3b8'); const h = Math.min(13, Math.max(0, (t - 3.4) * 1.5)); for (let x = 0; x < 34; x += 1) { const u = Math.round(h * (0.65 + 0.35 * Math.cos((x - 17) / 9))); if (u > 0) P.rect(g, 68 + x, 129 - u, 1, u, '#f8fafc'); } P.cell(g, 152, 112, 20, 14, '#334155', '#94a3b8'); const h2 = Math.min(8, Math.max(0, (t - 5) * 0.8)); P.rect(g, 154, 124 - h2, 16, h2, '#e2e8f0');
  }
  const tags = { no: T('Nozzle', 'أهم جزء', 84, 20, 122, 14), dr: T('رذاذ', 'Atomization', 78, 40, 134, 44), ho: T('هوا ساخن', 'Hot air', 20, 28, 24, 54), ev: T('المذيب بيتبخّر', 'Solvent evaporates', 66, 62, 24, 84), po: T('بودرة جافة', 'Dry powder', 78, 124, 36, 116), cy: T('بيجمّع الغبار', 'Dust collector', 162, 76, 158, 22) };
  const scenes = { run: { tab: ['من سائل لبودرة', 'Liquid to powder'], end: 13, focus: false, ev: [cap(0, 'المحلول أو المعلّق بيدخل من الـ nozzle، وهو أهم جزء.', 'The solution or suspension enters through the nozzle, the key part.'), [0.4, 'tag', 'no'], cap(2.4, 'بينرذّ لقطرات صغيرة، فمساحة السطح بتكبر كتير.', 'It is atomized into fine droplets, so surface area grows a lot.'), [2.6, 'tag', 'dr'], cap(4.6, 'هوا ساخن بيمرق عليها، والمذيب بيتبخّر.', 'Hot air passes over them and the solvent evaporates.'), [4.8, 'tag', 'ho'], [6, 'tag', 'ev'],
    cap(7.6, 'وبينزل مسحوق جاف ناعم.', 'A fine dry powder falls out.'), [7.8, 'tag', 'po'], cap(10, 'جزء من الغبار بيطلع مع الهوا، فلازم نظام تجميع.', 'Some dust leaves with the air, so a collector is needed.'), [10.2, 'tag', 'cy']] } };
  S.def('spraydry', { dive: 'flask', title: 'Spray dryer', order: ['run'], scenes, tags, paint });
})();
