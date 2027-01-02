/* مشهد «مستقبل μ» (2026-12-24)، للأفيونات بالفارما (lessons.js p2/opioids) وبالكيمياء الطبية (medchem2-notes.js).
   pain — إشارة الألم بتعبر المشبك. mu — الأفيون على μ: قبل المشبك Ca²⁺ بيتسكّر، وبعده K⁺ بيطلع، فالإشارة بتخف. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, TY = 56, BY = 88;
  const on = (s) => (s.key === 'mu' ? P.k(s.t, 2.4, 3.6) : 0), pot = (s) => (s.key === 'mu' ? P.k(s.t, 6.6, 8) : 0);
  function paint(g, s) {
    const t = s.t, o = on(s), k2 = pot(s), str = s.key === 'pain' ? 1 : 1 - 0.8 * o;
    P.stripes(g, 0, 132, '#10353d', '#123c45', 6);
    // the terminal above, the next neuron below
    P.cell(g, 76, -6, 40, 20, '#c084fc', '#581c87'); P.blob(g, 96, 34, 70, 23, '#c084fc', '#581c87', '#f3e8ff'); P.rect(g, 78, -4, 36, 20, '#c084fc');
    P.rect(g, 0, BY, 192, 44, '#9a3412'); P.grad(g, 0, BY + 2, 192, 132, '#fdba74', '#c2763a');
    const im = (t * 0.8) % 1.6; if (im < 1) { P.glow(g, 96, P.lerp(-4, 40, im), 16, '253,224,71', 0.9); }
    // calcium channel on the left of the terminal
    P.blob(g, 34, 40, 5, 6, o > 0.5 ? '#64748b' : '#22d3ee', '#155e75'); P.blob(g, 42, 47, 5, 5, o > 0.5 ? '#64748b' : '#22d3ee', '#155e75');
    for (let i = 0; i < 5; i += 1) P.mol(g, 8 + (i * 9) % 26, 48 + (i * 7) % 22 + Math.sin(t * 2 + i), '#67e8f9');
    if (o < 0.6) for (let i = 0; i < 3; i += 1) { const k = (t * 0.9 + i / 3) % 1; P.mol(g, P.lerp(24, 66, k), P.lerp(54, 32, k), '#67e8f9'); }
    if (o > 0.6) { P.line(g, 30, 36, 46, 52, '#ef4444', 2); P.line(g, 46, 36, 30, 52, '#ef4444', 2); }
    // vesicles and what they spill
    for (let i = 0; i < 7; i += 1) { const x = 60 + i * 12, y = 34 + (i % 2) * 8 + (i % 3 === 0 && str > 0.5 ? Math.max(0, Math.sin(t * 3 + i)) * 6 : 0); P.blob(g, x, y, 5, 5, '#f5d0fe', '#86198f'); P.px(g, x - 1, y - 1, 3, 3, '#facc15'); }
    const n = Math.round(14 * str); for (let i = 0; i < n; i += 1) { const k = (t * 0.7 + i / 14) % 1; P.mol(g, 60 + (i * 29) % 72, P.lerp(TY, BY - 3, k), '#facc15'); }
    for (let i = 0; i < 4; i += 1) { const x = 66 + i * 20; P.rect(g, x - 4, BY - 3, 3, 9, '#b45309'); P.rect(g, x + 2, BY - 3, 3, 9, '#b45309'); }
    // μ receptors, before and after
    [[148, 46, 0], [160, BY + 2, 1]].forEach(([x, y, d]) => { P.blob(g, x, y, 6, 6, '#4ade80', '#14532d', '#dcfce7'); P.rect(g, x - 2, y - 7, 5, 4, '#14532d');
      if (s.key === 'mu') { const k = P.k(t, d ? 4.8 : 0.8, d ? 6.4 : 2.4); if (t > (d ? 4.6 : 0.6)) { P.blob(g, P.lerp(186, x, k), P.lerp(68, y - 7, k), 4, 4, '#fb7185', '#881337', '#ffe4e6'); if (k > 0.95) P.glow(g, x, y, 12, '74,222,128', 0.5); } } });
    // potassium channel after the synapse
    P.chan(g, 30, BY + 4, 18, k2, '#a78bfa', '#4c1d95'); for (let i = 0; i < 7; i += 1) P.mol(g, 10 + (i * 11) % 44, BY + 20 + (i * 7) % 20, '#ddd6fe');
    if (k2 > 0.4) for (let i = 0; i < 4; i += 1) { const k = (t * 0.9 + i / 4) % 1; P.mol(g, 30 - k * 8, P.lerp(BY + 22, BY - 22, k), '#ddd6fe'); }
    // the pain signal that goes on
    const y = 118, a = P.lerp(9, 1.5, s.key === 'pain' ? 0 : Math.max(o * 0.6, k2)); P.rect(g, 72, y - 11, 112, 23, 'rgba(15,23,42,.75)'); P.plot(g, 74, 182, (x) => { const u = ((x - t * 40) % 28 + 28) % 28; return y + 3 - (u < 6 ? Math.sin(u / 6 * Math.PI) * a : 0); }, '#fde047', 1);
  }
  const T = P.tag, cap = P.cap, tags = {
    ca: T('Ca²⁺ بيدخل', 'Ca²⁺ enters', 38, 44, 34, 20), nt: T('الناقل بينزل', 'Transmitter release', 84, 72, 150, 82), pain: T('إشارة الألم', 'Pain signal', 128, 116, 128, 106),
    mu: T('مستقبل μ', 'μ receptor', 148, 44, 152, 20), cab: T('Ca²⁺ مسكّر', 'Ca²⁺ blocked', 38, 44, 34, 20), less: T('ناقل أقل', 'Less transmitter', 96, 70, 124, 84), k: T('K⁺ بيطلع', 'K⁺ opens: IPSP', 30, BY + 2, 36, 78), weak: T('الإشارة خفّت', 'Weaker signal', 128, 118, 128, 106),
  };
  const scenes = {
    pain: { tab: ['إشارة الألم', 'Pain signal'], end: 9, focus: false, ev: [cap(0, 'إشارة الألم بتوصل لآخر العصب، والكالسيوم بيدخل.', 'The pain signal reaches the terminal and Ca²⁺ enters.'), [0.5, 'tag', 'ca'],
      cap(3.4, 'فالنواقل بتنزل على العصب اللي بعده.', 'Transmitter is released onto the next neuron.'), [3.8, 'tag', 'nt'], cap(6.2, 'والإشارة بتكمّل للدماغ.', 'And the signal goes on to the brain.'), [6.4, 'tag', 'pain']] },
    mu: { tab: ['مع الأفيون', 'With an opioid'], end: 14, focus: false, ev: [cap(0, 'الأفيون بيشغّل مستقبلات μ على الجهتين.', 'The opioid activates μ receptors on both sides.'), [0.8, 'tag', 'mu'],
      cap(3.4, 'قبل المشبك: قنوات Ca²⁺ بتتسكّر، فالناقل بيقل.', 'Presynaptic: Ca²⁺ channels are blocked, less transmitter.'), [3.4, 'tag', 'cab'], [4.2, 'tag', 'less'],
      cap(7, 'بعد المشبك: قنوات K⁺ بتفتح، فالعصب بيهدا.', 'Postsynaptic: K⁺ channels open, inhibiting the neuron.'), [7.8, 'tag', 'k'],
      cap(11, 'فإشارة الألم بتخف.', 'So the pain signal fades.'), [11.2, 'tag', 'weak']] },
  };
  S.def('opioidmu', { dive: 'body:nerve', figure: true, title: 'مستقبل μ والألم', order: ['pain', 'mu'], scenes, tags, paint });
})();
