/* مشهد «شحنة الحمض الأميني» (2026-12-24)، لفصل الأحماض الأمينية (biochem-data.js amino 5): شريط pH بيتحرك، والجزيء بيمرق بالـ zwitterion */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const ph = (t) => (t < 3 ? 1 : t < 6 ? P.lerp(1, 6, P.k(t, 3, 5.4)) : t < 9 ? 6 : P.lerp(6, 12.5, P.k(t, 9, 11.6)));
  function paint(g, s) {
    const t = s.t, p = ph(t), a = P.k(p, 1.8, 3), b = P.k(p, 9, 10.4), q = (p < 2.4 ? 1 : 0) - (p > 9.7 ? 1 : 0); P.stripes(g, 0, 132, '#10303c', '#143945', 6);
    P.glow(g, 96, 52, 62, q > 0 ? '96,165,250' : q < 0 ? '248,113,113' : '74,222,128', 0.28);
    const C = [96, 54]; P.bond(g, 96, 54, 62, 54); P.bond(g, 96, 54, 130, 54); P.bond(g, 96, 54, 96, 28); P.bond(g, 96, 54, 96, 80); P.bond(g, 130, 54, 142, 38, 2); P.bond(g, 130, 54, 144, 68);
    P.atom(g, C[0], C[1], 'C', 8); P.atom(g, 96, 26, 'H', 6); P.blob(g, 96, 82, 8, 8, '#f59e0b', '#78350f'); P.txt(g, 96, 82, 'R', '#451a03');
    P.atom(g, 130, 54, 'C', 8); P.atom(g, 143, 36, 'O', 7); P.atom(g, 146, 70, 'O', 7); P.atom(g, 58, 54, 'N', 8);
    P.bond(g, 58, 46, 58, 38); P.bond(g, 58, 62, 58, 70); P.atom(g, 58, 35, 'H', 5); P.atom(g, 58, 73, 'H', 5);
    // the proton of COOH leaves first, the third proton of NH3+ last
    if (a < 1) { P.atom(g, P.lerp(160, 186, a), P.lerp(74, 96, a), 'H', 5); if (a < 0.1) P.bond(g, 152, 71, 156, 73); } if (b < 1) { if (b < 0.1) P.bond(g, 50, 54, 44, 54); P.atom(g, P.lerp(40, 8, b), P.lerp(54, 20, b), 'H', 5); }
    if (b < 0.5) { P.glow(g, 66, 40, 10, '96,165,250', 0.6); P.txt(g, 69, 41, '+', '#dbeafe', 2); } if (a > 0.5) { P.glow(g, 160, 62, 10, '248,113,113', 0.6); P.txt(g, 160, 62, '-', '#fee2e2', 2); }
    for (let x = 0; x < 160; x += 1) P.rect(g, 16 + x, 112, 1, 8, x < 70 ? P.mix('#ef4444', '#facc15', x / 70) : P.mix('#22c55e', '#6366f1', (x - 70) / 90)); P.rect(g, 16, 112, 160, 1, 'rgba(255,255,255,.4)');
    const X = 16 + p / 14 * 160; P.rect(g, X - 1, 108, 3, 16, '#fff'); P.txt(g, 10, 127, '0', '#cbd5e1'); P.txt(g, 180, 127, '14', '#cbd5e1'); P.txt(g, X, 128, 'PH', '#fff');
  }
  const tags = { n: T('NH₃⁺', 'موجبة', 58, 54, 26, 84), co: T('COOH', 'متعادلة', 140, 60, 164, 22), cm: T('COO⁻', 'سالبة', 144, 60, 164, 22), z: T('Zwitterion', 'الشحنة الصافية صفر', 96, 54, 40, 16), nn: T('NH₂', 'متعادلة', 58, 54, 26, 84) };
  const scenes = { ph: { tab: ['pH والشحنة', 'pH & charge'], end: 14, focus: false, ev: [cap(0, 'بوسط حمضي قوي: NH₃⁺ وCOOH، فالشحنة موجبة.', 'Strongly acidic: NH₃⁺ and COOH, so the net charge is positive.'), [0.4, 'tag', 'n'], [0.4, 'tag', 'co'],
    cap(3.4, 'الـ pH بيرتفع، فالـ COOH بيعطي H⁺ وبيصير COO⁻.', 'pH rises: COOH gives up H⁺ and becomes COO⁻.'), [5, 'tag', 'cm'],
    cap(6.2, 'zwitterion: شحنة موجبة وشحنة سالبة، والصافي صفر. هاد شكله العادي بالمحلول.', 'The zwitterion: one plus, one minus, net zero. Its usual form in solution.'), [6.4, 'tag', 'z'],
    cap(9.4, 'بوسط قاعدي الـ NH₃⁺ كمان بيخسر H⁺، فالشحنة بتصير سالبة.', 'In base NH₃⁺ also loses H⁺: the net charge is negative.'), [11.2, 'tag', 'nn'],
    cap(12, 'فهو amphoteric: بيتصرّف كحمض وكقاعدة.', 'So it is amphoteric: it acts as an acid and as a base.')] } };
  S.def('zwitter', { dive: 'flask', title: 'شحنة الحمض الأميني', order: ['ph'], scenes, tags, paint });
})();
