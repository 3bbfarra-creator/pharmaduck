/* مشهد «البوغ الداخلي» (2026-12-05): عند Bacillus وClostridium. لما الغذاء يخلص، الخلية بتعمل بوغ جوّاها
   (تكوين البوغ)، بعدين الخلية بتنحل وبيطلع البوغ حر. البوغ بيتحمّل الحرارة والجفاف والمطهّرات (غلاف سميك،
   كالسيوم ديبيكولينات، مي قليلة)، ولما الظروف تتحسّن بينبت وبيرجع خلية نشطة. عشان هيك الأوتوكلاف (121 °س). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CX = 96, CY = 62;
  const fresh = (key) => P.base({ key, food: [], fk: 1, sp: 0, lyse: 0, free: 0, heat: 0, germ: 0, kill: [] });
  function step(s, dt) {
    const t = s.t;
    s.fk = t < 2.5 ? 1 - t / 2.5 * 0.9 : 0.1;
    if (t > 2.5 && t < 6) s.sp = Math.min(1, (t - 2.5) / 3);
    if (t > 6 && t < 8) s.lyse = Math.min(1, (t - 6) / 1.5);
    if (t > 7.5) s.free = 1;
    s.heat = t > 9 && t < 12 ? 1 : Math.max(0, s.heat - dt);
    if (t > 9 && t < 9.2 && !s.kill.length) for (let i = 0; i < 5; i += 1) s.kill.push({ x: P.rnd(20, 180), y: P.rnd(30, 100), d: 0 });
    s.kill.forEach((k) => { if (s.heat) k.d = Math.min(1, k.d + dt); });
    if (t > 12.5) { s.fk = Math.min(1, s.fk + dt * 0.6); s.germ = Math.min(1, (t - 12.5) / 2.5); }
  }
  function paint(g, s) {
    P.stripes(g, 0, H, s.heat ? '#3b1d0b' : '#14232b', s.heat ? '#45230d' : '#172830', 6);
    for (let i = 0; i < 30 * s.fk; i += 1) P.px(g, (i * 37) % W, 14 + (i * 23) % 100, 2, 2, '#facc15');   // food
    // other (vegetative) bacteria killed by heat
    s.kill.forEach((k, i) => P.bacterium(g, k.x, k.y, s.t + i, { len: 7, r: 2, c: k.d > 0.6 ? '#57534e' : '#84cc16', edge: k.d > 0.6 ? '#292524' : '#365314', flag: k.d < 0.6 }));
    // the cell
    if (s.germ > 0) { const w = Math.round(10 + s.germ * 20); P.bacterium(g, CX, CY, s.t, { len: w * 2 - 14, r: 8, c: '#a3e635', edge: '#365314', flag: s.germ > 0.8 }); }
    else if (s.lyse < 1) {
      const a = 1 - s.lyse;
      P.rect(g, CX - 30, CY - 11, 60, 22, `rgba(132,204,22,${a.toFixed(2)})`); P.rect(g, CX - 28, CY - 9, 56, 18, `rgba(163,230,53,${a.toFixed(2)})`);
      if (s.lyse > 0) for (let i = 0; i < 8; i += 1) P.px(g, CX - 30 + i * 8 + s.lyse * (i - 4) * 6, CY - 12 - s.lyse * 8 * (i % 2), 2, 2, '#a3e635');
    }
    if (s.sp > 0 && s.germ < 0.6) {   // the spore: a thick-coated oval
      const r = Math.round(3 + s.sp * 5);
      P.glow(g, CX + 14, CY, r + 8, '251,191,36', 0.25); P.blob(g, CX + 14, CY, r + 2, r + 2, '#78350f', '#451a03'); P.blob(g, CX + 14, CY, r, r, '#fbbf24', '#92400e', '#fef3c7'); P.disc(g, CX + 14, CY, Math.max(1, r - 3), '#f59e0b');
    }
    if (s.heat) { for (let i = 0; i < 10; i += 1) P.px(g, (i * 19 + s.t * 30) % W, 120 - ((s.t * 40 + i * 11) % 30), 2, 3, '#fb923c'); }
    P.rect(g, 6, 122, 60, 5, 'rgba(0,0,0,.4)'); P.rect(g, 6, 122, Math.round(60 * s.fk), 5, '#facc15');
  }
  const tags = {
    food: { ar: 'الغذاء بيخلص', en: 'Nutrients run out', x: () => 36, y: () => 124, lx: 60, ly: 104 },
    sp: { ar: 'بوغ داخلي', en: 'Endospore', x: () => CX + 14, y: () => CY, lx: 150, ly: 30 },
    free: { ar: 'البوغ حرّ', en: 'Free spore', x: () => CX + 14, y: () => CY, lx: 150, ly: 100 },
    heat: { ar: 'حرارة: الخلايا العادية بتموت', en: 'Heat kills vegetative cells', x: (s) => (s.kill[0] ? s.kill[0].x : 40), y: (s) => (s.kill[0] ? s.kill[0].y : 60), lx: 70, ly: 20 },
    germ: { ar: 'إنبات', en: 'Germination', x: () => CX, y: () => CY, lx: 40, ly: 100 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    cycle: { tab: ['دورة البوغ', 'Spore cycle'], end: 16, ev: [cap(0, 'باسيلس أو كلوستريديوم، والغذاء عم يخلص.', 'Bacillus or Clostridium, running out of food.'), [0.8, 'tag', 'food'],
      cap(2.5, 'الخلية بتعمل بوغ جوّاها: غلاف سميك ومي قليلة.', 'It builds an endospore inside: thick coat, little water.'), [3.5, 'tag', 'sp'],
      cap(6, 'الخلية بتنحل، والبوغ بيطلع حرّ.', 'The cell lyses; the spore is set free.'), [7.6, 'tag', 'free'],
      cap(9, 'البوغ بيتحمّل الحرارة والمطهّرات، والخلايا العادية بتموت؛ عشان هيك الأوتوكلاف.', 'Spores survive heat and disinfectants; hence the autoclave.'), [9.3, 'tag', 'heat'],
      cap(12.5, 'لما الظروف تتحسّن، بينبت وبيرجع خلية نشطة.', 'When things improve it germinates into an active cell.'), [13, 'tag', 'germ']] },
  };
  S.def('spore', { dive: 'dish', title: 'البوغ الداخلي', W, H, order: ['cycle'], scenes, tags, fresh, step, paint });
})();
