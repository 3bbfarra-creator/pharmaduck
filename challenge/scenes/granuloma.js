/* مشهد «الحبيبوم» (2026-12-24)، لفصل الالتهاب المزمن بالباثو (patho-data.js chronic 3): macrophages ← epithelioid ← حواليها lymphocytes، وأحياناً giant cell */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const N = 14, spot = (i) => { const r = i < 5 ? 13 : 25, a = i < 5 ? i * 1.257 : (i - 5) * 0.698; return [92 + Math.cos(a) * r, 54 + Math.sin(a) * r * 0.82, a]; };
  function paint(g, s) {
    const t = s.t, ep = P.k(t, 5, 7.4), gi = P.k(t, 11, 12.6); P.stripes(g, 0, 132, '#4a2338', '#54293f', 6);
    for (let i = 0; i < 20; i += 1) P.body(g, 6 + (i * 41) % 184, 6 + (i * 23) % 92, 6, '#c98aa0', '#7a3c55', '#8b5cf6');
    P.vessel(g, 106, 132, t, { n: 8, v: 18 });
    // what will not go away
    for (let i = 0; i < 6; i += 1) P.bacterium(g, 92 + Math.cos(i * 1.9) * 7, 54 + Math.sin(i * 1.9) * 5, t, { len: 5, r: 1.5, ang: i * 1.1, flag: false, c: '#ef4444', edge: '#7f1d1d' });
    if (t > 3) P.glow(g, 92, 54, 40, '250,204,21', 0.14);
    for (let i = 0; i < N; i += 1) {
      const [x1, y1, a] = spot(i), k = P.k(t, 0.8 + i * 0.16, 3.6 + i * 0.16), x = P.lerp(20 + (i * 47) % 160, x1, k), y = P.lerp(116, y1, k); if (t < 0.8 + i * 0.16) continue;
      if (gi > 0.02 && i < 5) continue;
      if (ep < 0.5) { P.blob(g, x, y, 7, 6, '#fcd34d', '#92400e', '#fffbeb'); P.blob(g, x - 1, y, 2, 3, '#7c3aed', '#4c1d95'); P.px(g, x + 6 + Math.sin(t * 5 + i), y - 3, 3, 2, '#fcd34d'); }
      else { const dx = -Math.sin(a), dy = Math.cos(a); for (let q = -8; q <= 8; q += 1) P.disc(g, Math.round(x + dx * q), Math.round(y + dy * q * 0.8), Math.round(4.5 - Math.abs(q) * 0.3), '#fde68a'); for (let q = -3; q <= 3; q += 1) P.disc(g, Math.round(x + dx * q), Math.round(y + dy * q * 0.8), 1, '#a78bfa'); }
    }
    if (gi > 0.02) { P.blob(g, 92, 54, Math.round(8 + gi * 10), Math.round(7 + gi * 8), '#fde68a', '#92400e', '#fff'); for (let i = 0; i < 9; i += 1) { const a = 0.35 + i * 0.3; P.blob(g, 92 + Math.cos(a) * 12 * gi, 54 + Math.sin(a) * 9 * gi, 2, 2, '#7c3aed', '#4c1d95'); } }
    for (let i = 0; i < 26; i += 1) { const a = i * 0.2417, k = P.k(t, 7.6 + (i % 7) * 0.2, 9.8 + (i % 7) * 0.2); if (t < 7.6) break; P.blob(g, P.lerp((i * 53) % 192, 92 + Math.cos(a) * 41, k), P.lerp(118, 54 + Math.sin(a) * 35, k), 4, 4, '#60a5fa', '#1e3a8a', '#dbeafe'); P.blob(g, P.lerp((i * 53) % 192, 92 + Math.cos(a) * 41, k), P.lerp(118, 54 + Math.sin(a) * 35, k), 2, 2, '#1e3a8a', '#1e3a8a'); }
  }
  const tags = { bug: T('محفّز بيضل', 'Persistent agent', 92, 54, 156, 20), mac: T('Macrophages', 'جاية من الدم', 74, 60, 32, 26), ep: T('Epithelioid', 'خلايا متلاصقة', 116, 50, 160, 30), ly: T('Lymphocytes', 'حزام حواليها', 54, 66, 28, 88), gc: T('Giant cell', 'أنوية حدوة حصان', 92, 62, 154, 92) };
  const scenes = { build: { tab: ['بناء الـ granuloma', 'Granuloma'], end: 14.5, focus: false, ev: [cap(0, 'محفّز ما بيروح، زي بكتيريا السل، فالالتهاب بيطوّل.', 'An agent that will not go, like TB, keeps inflammation going.'), [0.3, 'tag', 'bug'],
    cap(2.2, 'الـ macrophages بتتجمّع حواليه.', 'Macrophages gather around it.'), [3, 'tag', 'mac'], cap(5, 'وبتتغيّر لخلايا epithelioid متلاصقة.', 'They turn into tightly packed epithelioid cells.'), [6, 'tag', 'ep'],
    cap(7.8, 'حواليها حزام من lymphocytes: هاد هو الـ granuloma.', 'A rim of lymphocytes surrounds them: a granuloma.'), [9, 'tag', 'ly'],
    cap(11, 'وأحياناً بيندمجوا لـ giant cell. بالسل اسمها Langhans.', 'Some fuse into a giant cell; in TB, the Langhans type.'), [12.2, 'tag', 'gc']] } };
  S.def('granuloma', { dive: 'body:lung', figure: true, title: 'الحبيبوم', order: ['build'], scenes, tags, paint });
})();
