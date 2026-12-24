/* مشهد «GnRH نبضي ومستمر» (2026-12-24)، لفصل النخامية بالفارما (lessons.js p3/pituitary):
   pulse — GnRH بنبضات بيشغّل LH وFSH. cont — leuprolide المستمر: ارتفاع مؤقت بالأول، وبعدين LH وFSH بينزلوا. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P;
  const lh = (key, t) => (key === 'pulse' ? 0.55 + 0.35 * Math.pow(Math.max(0, Math.sin((t - 0.5) * 2.1)), 3) : t < 1.5 ? 0.5 : t < 4 ? P.lerp(0.5, 0.95, P.k(t, 1.5, 3.4)) : P.lerp(0.95, 0.06, P.k(t, 4, 8)));
  function paint(g, s) {
    const t = s.t, c = s.key === 'cont', v = lh(s.key, t), down = c ? P.k(t, 4.4, 7.4) : 0;
    P.stripes(g, 0, 132, '#2a1a3a', '#302044', 6);
    // hypothalamus, stalk and the two lobes of the pituitary
    P.blob(g, 56, 14, 46, 20, '#c4b5fd', '#5b21b6', '#f5f3ff'); P.rect(g, 48, 32, 16, 20, '#5b21b6'); P.rect(g, 50, 30, 12, 22, '#a78bfa');
    P.blob(g, 80, 74, 20, 20, '#fca5a5', '#991b1b', '#fee2e2'); P.blob(g, 42, 74, 32, 26, '#fdba74', '#9a3412', '#ffedd5');
    [[34, 12], [56, 18], [76, 12]].forEach(([x, y], i) => P.blob(g, x, y, 5, 4, !c && Math.sin((t) * 2.1) > 0.4 ? '#fde047' : '#ddd6fe', '#5b21b6', i ? '#fff' : '#fff'));
    // pituitary cells with their GnRH receptors
    const cells = [[28, 68], [46, 62], [34, 84], [54, 80]];
    cells.forEach(([x, y], i) => { P.body(g, x, y, 8, '#fed7aa', '#9a3412', '#7c2d12'); const n = down > (i + 0.5) / 4 ? 0 : 3; for (let j = 0; j < 3; j += 1) { const a = -1.9 + j * 0.7; if (j < n || down < 0.2) P.blob(g, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 2, 2, '#22c55e', '#14532d'); else P.blob(g, x + (j - 1) * 3, y + 3, 1, 1, '#64748b', '#334155'); } });
    // GnRH: in bursts from above, or the drug all the time
    if (!c) { const w = (t * 2.1) / (Math.PI * 2) % 1; for (let i = 0; i < 7; i += 1) { const k = w * 1.5 - i * 0.035; if (k > 0 && k < 1) { const [x, y] = P.along([[46 + i * 3, 20], [54, 34], [54, 50], cells[i % 4]], k); P.mol(g, x, y, '#facc15'); } } }
    else for (let i = 0; i < 16; i += 1) { const k = (t * 0.5 + i / 16) % 1; if (t > 1 || k < t) { const [x, y] = P.along([[2, 40 + (i % 5) * 4], [20, 50], cells[i % 4]], k); P.mol(g, x, y, '#38bdf8', { r: 2 }); } }
    // LH and FSH into the blood
    P.vessel(g, 106, 130, t, { v: 20, n: 7 });
    const m = Math.round(v * 10); for (let i = 0; i < m; i += 1) { const k = (t * 0.5 + i / 10) % 1; P.mol(g, 40 + (i % 5) * 6 + k * 90, P.lerp(94, 118, Math.min(1, k * 2)), i % 2 ? '#f472b6' : '#4ade80'); }
    // the level over time
    P.cell(g, 110, 22, 76, 56, '#150e20', '#6d28d9'); P.rect(g, 114, 72, 68, 1, '#94a3b8'); P.rect(g, 114, 26, 1, 46, '#94a3b8');
    const T0 = Math.min(t, 11); P.plot(g, 116, 116 + T0 * 6, (x) => 71 - lh(s.key, (x - 116) / 6) * 42, '#f472b6', 2);
  }
  const T = P.tag, cap = P.cap, tags = {
    hy: T('الوطاء', 'Hypothalamus', 56, 14, 128, 14), pit: T('النخامية الأمامية', 'Anterior pituitary', 42, 88, 124, 100), gn: T('GnRH بنبضات', 'Pulsatile GnRH', 54, 42, 142, 52), lv: T('LH وFSH', 'LH & FSH', (s) => 116 + Math.min(s.t, 11) * 6, (s) => 71 - lh(s.key, Math.min(s.t, 11)) * 42, 150, 20),
    leu: T('Leuprolide مستمر', 'Continuous leuprolide', 20, 48, 40, 36), rec: T('المستقبلات بتقل', 'Fewer receptors', 34, 76, 82, 104), fl: T('ارتفاع مؤقت', 'Initial flare', 137, 33, 150, 20), off: T('LH وFSH بينزلوا', 'LH & FSH suppressed', 172, 68, 144, 98),
  };
  const scenes = {
    pulse: { tab: ['نبضات', 'Pulsatile'], end: 11, focus: false, ev: [cap(0, 'الوطاء بيطلّع GnRH بنبضات.', 'The hypothalamus releases GnRH in pulses.'), [0.4, 'tag', 'hy'], [1.4, 'tag', 'gn'], cap(4.4, 'مع كل نبضة النخامية بتفرز LH وFSH.', 'With each pulse the pituitary secretes LH and FSH.'), [4.6, 'tag', 'pit'], [5, 'tag', 'lv']] },
    cont: { tab: ['Leuprolide مستمر', 'Continuous leuprolide'], end: 13, focus: false, ev: [cap(0, 'الـ Leuprolide محفّز للـ GnRH، بس بنعطيه بشكل مستمر.', 'Leuprolide is a GnRH agonist, given continuously.'), [1, 'tag', 'leu'], cap(3.2, 'أول أسابيع في ارتفاع مؤقت (flare).', 'In the first weeks there is a flare.'), [3.4, 'tag', 'fl'],
      cap(6.6, 'بعدين النخامية بتبطّل تستجيب.', 'Then the pituitary stops responding.'), [6.8, 'tag', 'rec'], cap(9.8, 'فالـ LH والـ FSH بينطفوا.', 'So LH and FSH are suppressed.'), [10, 'tag', 'off']] },
  };
  S.def('gnrh', { dive: 'body:brain', figure: true, title: 'GnRH نبضي ومستمر', order: ['pulse', 'cont'], scenes, tags, paint });
})();
