/* مشهد «الـ mucilage بينتفخ» (2026-12-24)، للمركبات الأولية بالنباتية (botany-data.js primary 2): بيشرب ماء وبيصير كتلة لزجة */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function paint(g, s) {
    const t = s.t, k = P.k(t, 2.6, 9.4); P.stripes(g, 0, 132, '#12303c', '#163a48', 6); P.grad(g, 0, 18, 192, 132, '#1f6f8b', '#134a63'); P.rect(g, 0, 18, 192, 1, '#bae6fd');
    const R = 15 + k * 37; P.blob(g, 96, 78, R + 3, R * 0.86 + 2, P.mix('#a16207', '#5fa8a0', k), P.mix('#713f12', '#99f6e4', k), '#ecfeff'); if (k > 0.1) P.glow(g, 96, 78, R + 12, '153,246,228', 0.3 * k);
    // long sugar chains: coiled tight, then loosened
    for (let c = 0; c < 5; c += 1) { let prev = null; for (let i = 0; i < 22; i += 1) { const u = i / 21 * 2 - 1, tx = 96 + Math.cos(i * 1.9 + c * 1.26) * 10, ty = 78 + Math.sin(i * 2.3 + c * 1.26) * 9, ox = 96 + u * 44 * Math.sqrt(Math.max(0.1, 1 - ((c - 2) / 3.2) ** 2)), oy = 78 + (c - 2) * 14 + Math.sin(i * 0.8 + c + t * 0.9) * 5, x = P.lerp(tx, ox, k), y = P.lerp(ty, oy, k); if (prev) P.line(g, prev[0], prev[1], x, y, '#fde68a'); prev = [x, y]; if (i % 2 === 0) P.blob(g, x, y, 2, 2, '#fbbf24', '#78350f'); } }
    // water: free outside, then held between the chains
    for (let i = 0; i < 46; i += 1) { const a = i * 2.4, r1 = Math.sqrt((i + 0.5) / 46), x1 = 96 + Math.cos(a) * r1 * R * 0.92, y1 = 78 + Math.sin(a) * r1 * R * 0.78, x0 = (i * 43 + Math.sin(t + i) * 6) % 188 + 2, y0 = 24 + (i * 29) % 104, q = P.k(t, 2.4 + (i % 23) * 0.26, 4 + (i % 23) * 0.26), wob = Math.sin(t * (q > 0.9 ? 1.2 : 4) + i) * (q > 0.9 ? 0.6 : 2); P.mol(g, P.lerp(x0, x1, q) + wob, P.lerp(y0, y1, q), '#38bdf8', { r: 2 }); }
  }
  const tags = { d: T('Polysaccharide طويل', 'ملفوف وناشف', 96, 78, 40, 44), w: T('ماء', 'Water', 150, 60, 164, 40), h: T('ماء محبوس', 'Held water', 118, 78, 166, 84), m: T('كتلة لزجة', 'Viscous mass', 70, 90, 28, 112) };
  const scenes = { swell: { tab: ['بيشرب وبينتفخ', 'It swells'], end: 12.5, focus: false, ev: [cap(0, 'الـ mucilage: polysaccharides طويلة، زي اللي بجذر marshmallow والحلبة.', 'Mucilage: long polysaccharides, as in marshmallow root and fenugreek.'), [0.5, 'tag', 'd'], cap(2.8, 'بتتحد مع الماء، والماء بيدخل بين السلاسل.', 'They combine with water, which enters between the chains.'), [3, 'tag', 'w'], cap(6, 'السلاسل بتبعد عن بعض والماء بينحبس جوّاها.', 'The chains move apart and hold the water inside.'), [6.8, 'tag', 'h'], cap(9.4, 'فبتصير كتلة لزجة.', 'It becomes a viscous mass.'), [9.6, 'tag', 'm']] } };
  S.def('mucilage', { dive: 'plant:root', title: 'الـ mucilage بينتفخ', order: ['swell'], scenes, tags, paint });
})();
