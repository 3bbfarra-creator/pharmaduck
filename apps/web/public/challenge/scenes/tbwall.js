/* مشهد «أدوية السل والجدار» (2026-12-24)، لفصل السل بالفارما (lessons.js p3/tb) وبالكيمياء الطبية (medchem-notes.js، أدوية السل):
   inh — isoniazid بينشّطه KatG وبيوقف mycolic acids. emb — ethambutol بيثبّط arabinosyl transferase. rif — rifampin بيثبّط RNA polymerase. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P;
  const lost = (s) => P.k(s.t, 5, 9);
  function paint(g, s) {
    const t = s.t, d = lost(s), my = s.key === 'inh' ? d : 0, ar = s.key === 'emb' ? d : 0;
    P.stripes(g, 0, 132, '#10353d', '#123c45', 6); P.grad(g, 0, 80, 192, 132, '#5a6b1f', '#38450f');
    // mycolic acids: the long waxy layer outside
    for (let i = 0; i < 32; i += 1) { const x = i * 6 + 2, gone = my > (((i * 7) % 32) / 32) || ar > (((i * 11) % 32) / 26); const f = gone ? Math.min(1, (s.key === 'inh' ? my : ar) * 1.6) : 0; if (f >= 1) continue;
      for (let y = 0; y < 22; y += 1) P.px(g, x + Math.sin(y * 0.6 + i + t) * 1.2 + f * 8, 18 + y - f * 26, 2, 1, f ? 'rgba(250,204,21,.4)' : i % 2 ? '#facc15' : '#eab308'); if (!f) P.blob(g, x + 1, 17, 2, 2, '#fde68a', '#a16207'); }
    // arabinogalactan, then peptidoglycan
    for (let i = 0; i < 24; i += 1) { const gone = ar > (((i * 5) % 24) / 24); if (!gone) { P.line(g, i * 8, 42, i * 8 + 5, 50, '#fb923c', 2); P.line(g, i * 8 + 5, 42, i * 8, 50, '#c2410c', 1); } }
    for (let r = 0; r < 2; r += 1) for (let i = 0; i < 20; i += 1) P.cell(g, i * 10 - r * 5, 53 + r * 6, 8, 4, '#a78bfa', '#4c1d95');
    P.membrane(g, 68, 0, 192);
    // the DNA and its polymerase inside
    for (let x = 6; x < 186; x += 2) { const a = x * 0.16; P.px(g, x, 116 + Math.sin(a) * 6, 2, 2, '#93c5fd'); P.px(g, x, 116 - Math.sin(a) * 6, 2, 2, '#f9a8d4'); if (x % 6 === 0) P.line(g, x, 116 + Math.sin(a) * 5, x, 116 - Math.sin(a) * 5, 'rgba(255,255,255,.25)'); }
    const stop = s.key === 'rif' ? P.k(t, 3.6, 4.4) : 0, run = s.key === 'rif' ? Math.min(t, 4.2) : t, px = 30 + (run * 14) % 130;
    P.blob(g, px, 114, 13, 11, stop ? '#64748b' : '#4ade80', '#14532d', '#dcfce7');
    for (let k = 0; k < Math.min(34, (px - 30) * 0.7); k += 1) P.px(g, px - 8 - k * 0.7, 104 - k * 0.35 + Math.sin(k * 0.7 + t * 2) * 2, 2, 1, '#fef08a');
    // the drug
    if (s.key === 'inh') { const k = P.k(t, 0.6, 2.4), k2 = P.k(t, 3, 4.8); P.blob(g, 96, 92, 11, 9, '#f472b6', '#831843', '#fce7f3'); for (let i = 0; i < 4; i += 1) { const x0 = 40 + i * 34; const [x, y] = t < 2.6 ? [P.lerp(x0, 96, k), P.lerp(4, 92, k)] : [P.lerp(96, x0, k2), P.lerp(92, 60, k2)]; if (t > 0.6) { P.blob(g, x, y, 3, 3, t < 2.7 ? '#94a3b8' : '#ef4444', '#450a0a', '#fff'); if (t > 2.6 && t < 4.8) P.glow(g, x, y, 8, '248,113,113', 0.7); } } }
    if (s.key === 'emb') for (let i = 0; i < 4; i += 1) { const x = 28 + i * 44, k = P.k(t, 0.8 + i * 0.2, 3.4 + i * 0.2); P.blob(g, x, 74, 7, 6, k > 0.95 ? '#64748b' : '#fb923c', '#7c2d12', '#ffedd5'); P.blob(g, x + 1, P.lerp(-6, 69, k), 4, 3, '#22d3ee', '#155e75', '#ecfeff'); }
    if (s.key === 'rif') { const k = P.k(t, 1, 3.8); P.blob(g, P.lerp(170, px + 4, k), P.lerp(-6, 107, k), 6, 5, '#f97316', '#7c2d12', '#ffedd5'); if (stop) P.glow(g, px, 112, 18, '249,115,22', 0.4); }
    // the wall gives way
    if (d > 0.7 && s.key !== 'rif') for (let i = 0; i < 8; i += 1) { const k = (t * 0.4 + i / 8) % 1; P.mol(g, 20 + i * 22, P.lerp(66, 6, k), '#bef264'); }
  }
  const T = P.tag, cap = P.cap, tags = {
    my: T('Mycolic acids', 'الطبقة الشمعية', 66, 26, 62, 14), kat: T('KatG', 'بينشّط الدوا', 96, 92, 150, 104), act: T('الشكل الفعّال', 'Active form', (s) => P.lerp(96, 142, P.k(s.t, 3, 4.8)), (s) => P.lerp(92, 60, P.k(s.t, 3, 4.8)), 160, 98),
    loose: T('الجدار بيتفكك', 'The wall falls apart', 96, 30, 100, 18), ag: T('Arabinogalactan', 'الطبقة الوسطى', 60, 46, 62, 16), at: T('Arabinosyl transferase', 'مثبَّط', 72, 74, 80, 104), hole: T('الطبقة ما بتنبنى', 'Layer not built', 100, 46, 102, 16),
    pol: T('RNA polymerase', 'بينسخ RNA', (s) => 30 + (Math.min(s.t, 4.2) * 14) % 130, 112, 122, 98), rifa: T('Rifampin', 'بيوقف الإنزيم', 92, 108, 136, 98),
  };
  const scenes = {
    inh: { tab: ['Isoniazid', 'Isoniazid'], end: 13, focus: false, ev: [cap(0, 'بكتيريا السل إلها طبقة شمعية من mycolic acids. الـ isoniazid بيدخل وهو prodrug.', 'TB has a waxy coat of mycolic acids. Isoniazid enters as a prodrug.'), [0.4, 'tag', 'my'],
      cap(3.2, 'إنزيم البكتيريا KatG بينشّطه.', 'The bacterial enzyme KatG activates it.'), [3.3, 'tag', 'kat'],
      cap(6, 'فبيوقف تصنيع mycolic acids.', 'It then stops mycolic acid synthesis.'),
      cap(8.8, 'والجدار بيتفكك.', 'And the wall falls apart.'), [9, 'tag', 'loose']] },
    emb: { tab: ['Ethambutol', 'Ethambutol'], end: 12, focus: false, ev: [cap(0, 'تحت الشمع طبقة سكر بتربطه بالجدار.', 'Under the wax, a sugar layer holds it to the wall.'), [0.4, 'tag', 'ag'],
      cap(3.6, 'الـ Ethambutol بيثبّط arabinosyl transferase.', 'Ethambutol inhibits arabinosyl transferase.'), [3.8, 'tag', 'at'],
      cap(7.4, 'فهالطبقة ما بتنبنى، واللي فوقها بيضعف معها.', 'So this layer is not built, and what sits on it weakens too.'), [7.8, 'tag', 'hole']] },
    rif: { tab: ['Rifampin', 'Rifampin'], end: 11, focus: false, ev: [cap(0, 'جوّا الخلية RNA polymerase بينسخ الـ DNA لـ RNA.', 'Inside, RNA polymerase copies DNA into RNA.'), [0.4, 'tag', 'pol'],
      cap(3.8, 'الـ Rifampin بيثبّط DNA-dependent RNA polymerase، فالنسخ بيوقف.', 'Rifampin inhibits DNA-dependent RNA polymerase; copying stops.'), [4.2, 'tag', 'rifa'],
      cap(7.6, 'كل دواء بيضرب هدف مختلف، وبنجمعهم لنمنع المقاومة.', 'Each drug hits another target; together they prevent resistance.')] },
  };
  S.def('tbwall', { dive: 'body:lung', figure: true, title: 'أدوية السل', order: ['inh', 'emb', 'rif'], scenes, tags, paint });
})();
