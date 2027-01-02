/* مشهد «الزهرة طبقة طبقة» (2026-12-24)، لأعضاء النبات (botany-data.js organs 4): بتتفتّح من calyx لـ gynoecium */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const CX = 96, CY = 64, ell = (g, a, r, len, wid, c, e, open) => { for (let u = 0; u <= 1; u += 0.06) { const R = r + len * u, w = Math.max(1, Math.round(wid * Math.sin(Math.PI * Math.min(0.97, 0.12 + u * 0.88)))); P.disc(g, Math.round(CX + Math.cos(a) * R), Math.round(CY + Math.sin(a) * R * 0.86), w + 1, e); } for (let u = 0; u <= 1; u += 0.06) { const R = r + len * u, w = Math.max(1, Math.round(wid * Math.sin(Math.PI * Math.min(0.97, 0.12 + u * 0.88)))); P.disc(g, Math.round(CX + Math.cos(a) * R), Math.round(CY + Math.sin(a) * R * 0.86), w, typeof c === 'string' ? c : P.mix(c[0], c[1], u)); } if (open > 0.4) P.line(g, CX + Math.cos(a) * (r + 3), CY + Math.sin(a) * (r + 3) * 0.86, CX + Math.cos(a) * (r + len * 0.8), CY + Math.sin(a) * (r + len * 0.8) * 0.86, 'rgba(255,255,255,.35)'); };
  function paint(g, s) {
    const t = s.t, k1 = P.k(t, 0.8, 2.6), k2 = P.k(t, 3.4, 5.6), k3 = P.k(t, 6.4, 8), k4 = P.k(t, 9.2, 10.6), sway = Math.sin(t * 0.8) * 0.02; P.grad(g, 0, 0, 192, 132, '#143d3a', '#0f2c33'); P.specks(g, t, 'rgba(253,224,71,.4)', 16, 2); P.line(g, 96, 72, 92, 132, '#15803d', 5);
    // seen from above, the outer whorl first
    for (let i = 0; i < 5; i += 1) ell(g, i * 1.2566 + 0.63 + sway, 4, P.lerp(12, 44, k1), 6, ['#15803d', '#4ade80'], '#14532d', k1);
    for (let i = 0; i < 5; i += 1) ell(g, i * 1.2566 - Math.PI / 2 + sway, 3, P.lerp(9, 42, k2), P.lerp(5, 15, k2), ['#be185d', '#f9a8d4'], '#831843', k2);
    if (k2 > 0.5) P.blob(g, CX, CY, 11, 10, '#9d174d', '#831843', '#9d174d');
    if (k3 > 0.02) for (let i = 0; i < 10; i += 1) { const a = i * 0.6283 + 0.3 + sway, r = P.lerp(4, 23, k3); P.line(g, CX + Math.cos(a) * 5, CY + Math.sin(a) * 4, CX + Math.cos(a) * r, CY + Math.sin(a) * r * 0.86, '#fef9c3'); P.blob(g, CX + Math.cos(a) * r, CY + Math.sin(a) * r * 0.86, 3, 2, '#facc15', '#854d0e', '#fff'); if (t > 8) P.px(g, CX + Math.cos(a) * r + Math.sin(t * 3 + i) * 5, CY + Math.sin(a) * r * 0.86 - 4 - ((t * 4 + i * 3) % 8), 1, 1, '#fde68a'); }
    if (k4 > 0.02) { P.blob(g, CX, CY, 3 + k4 * 5, 3 + k4 * 5, '#86efac', '#166534', '#fff'); P.blob(g, CX, CY - k4 * 2, 1 + k4 * 3, 1 + k4 * 2, '#d9f99d', '#4d7c0f', '#fff'); P.glow(g, CX, CY, 16, '217,249,157', k4 * 0.4); }
  }
  const tags = { c: T('Calyx', 'Sepals', 132, 88, 160, 104), p: T('Corolla', 'Petals: بتلات', 124, 40, 158, 24), a: T('Androecium', 'Stamens', 76, 56, 34, 40), gy: T('Gynoecium', 'Pistil', 96, 64, 34, 96) };
  const scenes = { open: { tab: ['من برّا لجوّا', 'Outside in'], end: 13.5, focus: false, ev: [cap(0, 'أول طبقة من برّا: الـ calyx، وهي الـ sepals.', 'The outermost whorl: the calyx, made of sepals.'), [1.6, 'tag', 'c'], cap(3.6, 'التانية: الـ corolla، وهي البتلات. خمس بتلات يعني dicot.', 'Next the corolla, the petals. Five petals means a dicot.'), [5, 'tag', 'p'], cap(6.6, 'التالتة: الـ androecium: كل stamen فيها filament وanther.', 'Third the androecium: each stamen has a filament and an anther.'), [7.8, 'tag', 'a'],
    cap(9.4, 'وبالنص الـ gynoecium: stigma وstyle وovary.', 'At the centre the gynoecium: stigma, style and ovary.'), [10.2, 'tag', 'gy'], cap(12, 'فيها الأربعة؟ يعني complete flower.', 'All four present? A complete flower.')] } };
  S.def('flower', { dive: 'plant', title: 'الزهرة طبقة طبقة', order: ['open'], scenes, tags, paint });
})();
