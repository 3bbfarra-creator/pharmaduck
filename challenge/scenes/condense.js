/* مشهد «البناء والتكسير» (2026-12-24)، لمقدمة الكيمياء الحيوية 1 (biochem-data.js intro 2): التكاثف بيطلّع ماء، والتحلّل المائي بيدخّله */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const hex = (g, x, y, c, e) => { for (let d = -17; d <= 17; d += 1) { const w = Math.round(20 - Math.max(0, Math.abs(d) - 5) * 0.75); P.rect(g, x - w, y + d, w * 2 + 1, 1, e); if (Math.abs(d) < 16) P.rect(g, x - w + 2, y + d, w * 2 - 3, 1, c); } P.rect(g, x - 12, y - 14, 16, 2, 'rgba(255,255,255,.45)'); };
  const water = (g, x, y) => { P.bond(g, x, y, x - 7, y + 6); P.bond(g, x, y, x + 7, y + 6); P.atom(g, x - 8, y + 7, 'H', 4); P.atom(g, x + 8, y + 7, 'H', 4); P.atom(g, x, y, 'O', 6); };
  function paint(g, s) {
    const t = s.t, hy = s.key === 'hydro', k = hy ? 1 - P.k(t, 5, 7.4) : P.k(t, 1, 3.6), d = P.lerp(56, 34, k), y = 62; P.stripes(g, 0, 132, '#0f2f3a', '#133843', 6); P.specks(g, t, 22, 4, 128, 'rgba(186,230,253,.4)');
    const bound = hy ? t < 5 : t > 4.4, L = 96 - d, R = 96 + d;
    if (bound) { P.bond(g, L + 18, y, 90, y, 1, '#fde68a'); P.bond(g, 102, y, R - 18, y, 1, '#fde68a'); P.atom(g, 96, y, 'O', 6); P.glow(g, 96, y, 18, '253,224,71', 0.35 + 0.2 * Math.sin(t * 5)); }
    hex(g, L, y, '#38bdf8', '#0c4a6e'); hex(g, R, y, '#a78bfa', '#4c1d95');
    if (!bound) { P.bond(g, L + 19, y, L + 25, y); P.atom(g, L + 28, y, 'O', 5); P.atom(g, L + 35, y - 6, 'H', 4); P.bond(g, R - 19, y, R - 25, y); P.atom(g, R - 28, y + (hy || k > 0.8 ? 0 : 0), 'O', 5); P.atom(g, R - 35, y + 6, 'H', 4); }
    if (hy) { const q = P.k(t, 1.4, 4.6); if (t < 5) water(g, P.lerp(150, 96, q), P.lerp(-10, y - 24, q)); } else if (t > 4.4) { const q = P.k(t, 4.4, 7.6); water(g, P.lerp(96, 140, q), P.lerp(y - 4, 16, q)); }
    if (!hy && t > 8) { const n = Math.min(5, Math.floor((t - 8) / 0.6) + 1); for (let i = 0; i < n; i += 1) { P.blob(g, 34 + i * 28, 114, 9, 8, i % 2 ? '#a78bfa' : '#38bdf8', '#1e1b4b'); if (i) P.bond(g, 34 + i * 28 - 18, 114, 34 + i * 28 - 10, 114, 1, '#fde68a'); } }
    if (hy && t > 1.4) { const x = P.lerp(-20, 96, P.k(t, 1.4, 4)); P.blob(g, x, y + 28, 24, 10, '#4ade80', '#14532d', '#dcfce7'); P.blob(g, x, y + 21, 9, 5, '#166534', '#14532d'); }
  }
  const tags = { m1: T('Monomer', 'مونومر', 40, 60, 36, 30), m2: T('Monomer', 'مونومر', 152, 60, 156, 30), wo: T('طلع ماء', 'H₂O out', (s) => P.lerp(96, 140, P.k(s.t, 4.4, 7.6)), (s) => P.lerp(58, 16, P.k(s.t, 4.4, 7.6)), 96, 18), bo: T('رابطة جديدة', 'New bond', 96, 64, 96, 92), po: T('Polymer', 'بوليمر', 62, 114, 150, 94), ob: T('الرابطة', 'The bond', 96, 64, 96, 92), wi: T('دخل ماء', 'H₂O in', 96, 36, 48, 20), en: T('إنزيم', 'Enzyme', 96, 92, 96, 116) };
  const scenes = {
    cond: { tab: ['التكاثف', 'Condensation'], end: 12.5, focus: false, ev: [cap(0, 'مونومرين، وكل واحد عليه OH.', 'Two monomers, each carrying an OH.'), [0.3, 'tag', 'm1'], [0.3, 'tag', 'm2'], cap(3.8, 'بنشيل جزيء ماء، وهمّ بيرتبطوا: condensation.', 'One water is removed as they join: condensation.'), [4.6, 'tag', 'bo'], [5.6, 'tag', 'wo'], cap(8, 'وكل ما تكرّرت، السلسلة بتطول وبيطلع بوليمر.', 'Repeat it, and the chain grows into a polymer.'), [8.6, 'tag', 'po']] },
    hydro: { tab: ['التحلّل المائي', 'Hydrolysis'], end: 11, focus: false, ev: [cap(0, 'العكس: بنبلّش من الرابطة.', 'The reverse: start from the bond.'), [0.3, 'tag', 'ob'], cap(1.8, 'الماء بيدخل بمساعدة إنزيم.', 'Water comes in, helped by an enzyme.'), [2.8, 'tag', 'wi'], [3.4, 'tag', 'en'], cap(5.4, 'والرابطة بتنكسر، فبيرجعوا مونومرين: hydrolysis.', 'The bond breaks back into two monomers: hydrolysis.'), [7.4, 'tag', 'm1'], [7.4, 'tag', 'm2']] },
  };
  S.def('condense', { dive: 'flask', title: 'البناء والتكسير', order: ['cond', 'hydro'], scenes, tags, paint });
})();
