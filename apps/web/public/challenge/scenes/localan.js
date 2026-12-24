/* مشهد «المخدّر الموضعي» (2026-12-24)، لفصل التخدير بالفارما (lessons.js p2/anesth):
   block — الإشارة بتمشي بالعصب، والمخدّر بيسكّر قنوات Na⁺ المعطّلة (inactivated) فبتوقف.
   epi — وعاء جنب العصب بيسحب الدوا؛ مع epinephrine الوعاء بيضيق فالدوا بيضل مدة أطول. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, CH = [30, 74, 118, 162], MY = 46;
  const blk = (s) => P.k(s.t, 4.2, 5.8);
  function nerve(g, s) {
    const t = s.t, b = blk(s);
    P.stripes(g, 0, MY, '#10353d', '#123c45', 6); P.grad(g, 0, MY, 192, 100, '#5a4a1c', '#3f3312'); P.stripes(g, 100, 132, '#10353d', '#123c45', 6);
    P.membrane(g, MY, 0, 192); P.membrane(g, 94, 0, 192);
    const x = ((t * 46) % 250) - 20, stop = b > 0.5 ? CH[1] - 12 : 999, w = Math.min(x, stop), live = x < stop + 24;
    if (live) { P.glow(g, w, 76, 34, '250,204,21', x > stop ? 0.25 : 0.75); P.glow(g, w, 76, 16, '255,255,255', 0.35); }
    CH.forEach((c, i) => {
      const near = Math.abs(w - c) < 16 && live, shut = b > 0.5 && (i === 1 || i === 2);
      P.chan(g, c, MY + 6, 22, near && !shut ? 1 : 0, '#f59e0b', '#78350f');
      for (let j = 0; j < 4; j += 1) P.mol(g, c - 14 + j * 9, 18 + ((j * 7 + i * 5) % 16) + Math.sin(t * 2 + j + i), '#facc15');
      if (near && !shut) for (let j = 0; j < 3; j += 1) P.mol(g, c, P.lerp(MY - 12, MY + 26, (t * 2 + j / 3) % 1), '#facc15');
      // the inactivation gate hangs under the channel and swings shut
      P.line(g, c + 7, MY + 18, c + (near || shut ? 0 : 9), MY + (near || shut ? 19 : 26), '#fde68a', 2);
    });
    // the drug crosses the membrane and plugs the channel from the inside
    [1, 2].forEach((i, j) => { const k = P.k(t, 2.2 + j * 0.3, 5.2 + j * 0.3); if (t < 2) return; const [dx, dy] = P.along([[CH[i] - 22, 6], [CH[i] - 22, MY + 34], [CH[i], MY + 34], [CH[i], MY + 14]], k); P.blob(g, dx, dy, 4, 4, '#34d399', '#065f46', '#d1fae5'); });
  }
  const left = (s) => { const v = s.key === 'epi' ? P.k(s.t, 6.4, 7.4) : 0; const t = s.t; return t < 6.4 ? Math.max(0.12, 1 - t * 0.14) : P.lerp(0.12, 1, v) * (1 - Math.max(0, t - 7.6) * 0.03); };
  function tissue(g, s) {
    const t = s.t, e = P.k(t, 6.6, 8), n = Math.round(left(s) * 30);
    P.tissue(g, 0, 0, 192, 132, { cw: 18, ch: 12, fill: '#f3c9b0', edge: '#b98163', nuc: '#b45309' }); P.rect(g, 0, 0, 192, 132, 'rgba(40,16,10,.45)');
    P.rect(g, 0, 26, 192, 22, '#a16207'); P.rect(g, 0, 28, 192, 18, '#fde68a'); for (let y = 31; y < 45; y += 4) P.rect(g, 0, y, 192, 1, '#ca8a04');
    const h = Math.round(P.lerp(17, 7, e)); P.vessel(g, 96 - h, 96 + h, t, { v: P.lerp(34, 14, e), n: e > 0.5 ? 5 : 10 });
    if (e > 0) for (let i = 0; i < 10; i += 1) { P.rect(g, 8 + i * 19, 96 - h - 3, 9, 3, '#be123c'); P.rect(g, 8 + i * 19, 96 + h, 9, 3, '#be123c'); }
    for (let i = 0; i < 30; i += 1) { const x = 60 + (i * 31) % 76, y = 34 + (i * 13) % 30; if (i < n) P.mol(g, x + Math.sin(t * 2 + i) * 2, y, '#34d399', { r: 2 }); }
    if (e < 0.6) for (let i = 0; i < 4; i += 1) { const k = (t * 0.6 + i / 4) % 1; P.mol(g, 80 + i * 12 + k * k * 60, P.lerp(56, 96, Math.min(1, k * 1.6)), '#34d399', { r: 2 }); }
    if (t > 6.4) for (let i = 0; i < 6; i += 1) P.mol(g, 24 + i * 28, 70 + Math.sin(t * 3 + i) * 2, '#fb7185', { r: 2 });
    P.cell(g, 180, 60, 8, 60, '#0f172a', '#e2e8f0'); const b = Math.round(left(s) * 56); P.rect(g, 182, 118 - b, 4, b, '#34d399');
  }
  const paint = (g, s) => (s.key === 'block' ? nerve : tissue)(g, s);
  const T = P.tag, cap = P.cap, tags = {
    sig: T('الإشارة بتمشي', 'Impulse travels', (s) => Math.min(((s.t * 46) % 250) - 20, 180), 76, 96, 120), na: T('قناة الصوديوم', 'Na⁺ channel', CH[2], MY + 4, 118, 22), la: T('Lidocaine', 'Lidocaine', CH[1] - 22, 30, 42, 24),
    stop: T('الإشارة وقفت', 'Impulse blocked', CH[1] - 12, 76, 66, 122), ref: T('Refractory أطول', 'Longer refractory period', CH[2], MY + 14, 136, 122),
    nv: T('العصب', 'Nerve', 24, 36, 26, 22), ves: T('الدم بيسحب الدوا', 'Blood carries it away', 120, 96, 118, 128), ep: T('Epinephrine', 'Epinephrine', 52, 70, 46, 64), vc: T('الوعاء بيضيق', 'Vasoconstriction', 130, 90, 126, 126), lng: T('الدوا بيضل أطول', 'Longer duration', 96, 52, 98, 20),
  };
  const scenes = {
    block: { tab: ['قناة الصوديوم', 'Na⁺ channel'], end: 11, focus: false, ev: [cap(0, 'إشارة الألم بتمشي بالعصب لما قنوات Na⁺ تفتح ورا بعض.', 'The pain impulse travels as Na⁺ channels open one after another.'), [0.5, 'tag', 'na'], [0.7, 'tag', 'sig'],
      cap(3, 'المخدّر الموضعي بيعبر الغشاء وبيسكّر القناة المعطّلة (inactivated).', 'The local anesthetic crosses and blocks inactivated channels.'), [3.2, 'tag', 'la'],
      cap(6.4, 'ما في صوديوم بيدخل، فالإشارة بتوقف.', 'No Na⁺ gets in, so the impulse stops.'), [6.8, 'tag', 'stop'],
      cap(9, 'والـ refractory period بيطول.', 'And the refractory period gets longer.'), [9, 'tag', 'ref']] },
    epi: { tab: ['مع epinephrine', 'With epinephrine'], end: 14, focus: false, ev: [cap(0, 'المخدّر جنب العصب، بس الدم بيسحبه شوي شوي.', 'The drug sits by the nerve, but blood carries it off.'), [0.4, 'tag', 'nv'], [1.6, 'tag', 'ves'],
      cap(5.8, 'نعيد الجرعة مع epinephrine: الوعاء بيضيق.', 'Repeat the dose with epinephrine: the vessel narrows.'), [6.6, 'tag', 'ep'], [7.8, 'tag', 'vc'],
      cap(10.4, 'فالمفعول أطول، والسمّية بالجسم أقل.', 'So it lasts longer, with less systemic toxicity.'), [10.8, 'tag', 'lng']] },
  };
  S.def('localan', { dive: 'body:nerve', figure: true, title: 'المخدّر الموضعي', order: ['block', 'epi'], scenes, tags, paint });
})();
