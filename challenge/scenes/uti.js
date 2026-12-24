/* مشهد «التهاب المسالك البولية» (2026-12-08), for pharmacotherapy-data.js (UTI chapter):
   asc  — the three routes (slide 102). Ascending, by far the commonest: E. coli first colonises the area round the urethral
          opening, climbs the short urethra into the bladder (cystitis) and can go on up a ureter to the kidney
          (pyelonephritis). Blood-borne: bacteria reach the kidney from the blood, as in S. aureus septicaemia. Lymphatic.
   cran — on the bladder lining: E. coli holds on to the cells with its fimbriae and multiplies; cranberry stops the bacteria
          sticking to the surface cells, so urine washes them out. It causes no resistance, but it interacts with warfarin
          (bleeding). Night-time prophylaxis for frequent recurrences: trimethoprim 100 mg or nitrofurantoin 50 mg (127–128). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const KL = [56, 30], KR = [136, 30], BL = [96, 84];
  // the climbing path: opening → urethra → bladder → left ureter → left kidney
  const PATH = [[96, 124], [96, 104], [94, 86], [80, 72], [68, 52], [60, 34]];
  const along = (u) => { const n = PATH.length - 1, f = Math.min(n - 0.001, Math.max(0, u) * n), i = Math.floor(f), k = f - i;
    return [P.lerp(PATH[i][0], PATH[i + 1][0], k), P.lerp(PATH[i][1], PATH[i + 1][1], k)]; };
  const fresh = (key) => P.base({ key, bug: [], cocci: [], cyst: 0, pyelo: 0, cran: [], wash: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'asc') {
      if (!s.bug.length) for (let i = 0; i < 8; i += 1) s.bug.push({ u: -i * 0.03, ox: P.rnd(-4, 4), oy: P.rnd(-3, 3), a: P.rnd(0, 6), stop: i < 5 ? 0.42 : 1 });
      s.bug.forEach((b) => { if (t > 2) b.u = Math.min(b.stop, b.u + dt * (t < 6 ? 0.09 : 0.08)); if (t < 6 && b.stop > 0.5) b.u = Math.min(b.u, 0.42); });
      if (t > 4.5) s.cyst = Math.min(1, s.cyst + dt * 0.4);
      if (t > 8.5) s.pyelo = Math.min(1, s.pyelo + dt * 0.4);
      if (t > 10 && s.cocci.length < 8 && Math.random() < dt * 6) s.cocci.push({ x: 190, y: 50 + P.rnd(-2, 2) });
      s.cocci.forEach((c) => { c.x += (KR[0] + 14 - c.x) * dt * 1.2; c.y += (KR[1] + 4 - c.y) * dt * 1.2; });
    } else {
      if (!s.bug.length) for (let i = 0; i < 4; i += 1) s.bug.push({ x: 10 + i * 30, y: 30 + i * 10, stuck: 0, a: P.rnd(-0.3, 0.3) });
      if (s.bug.length < 16 && Math.random() < dt * 2.2) s.bug.push({ x: -6, y: P.rnd(24, 70), stuck: 0, a: P.rnd(-0.3, 0.3) });
      // attached bacteria multiply on the lining until cranberry arrives
      if (t < 6 && Math.random() < dt * 1.2) { const m = s.bug.find((b) => b.stuck); if (m && s.bug.filter((b) => b.stuck).length < 9) s.bug.push({ x: Math.min(186, m.x + P.rnd(8, 14)), y: 80, stuck: 1, a: 0 }); }
      const protect = t > 6;
      if (protect && s.cran.length < 26 && Math.random() < dt * 10) s.cran.push({ x: P.rnd(4, 188), y: P.rnd(10, 80), ph: P.rnd(0, 6) });
      s.bug.forEach((b) => {
        if (b.stuck) return;
        b.x += 20 * dt;
        const nearWall = b.y > 74;
        if (!protect && b.x > 10) b.y += 22 * dt;                      // swimming down to the lining
        if (!protect && nearWall && b.x > 20) { b.stuck = 1; b.y = 80; }
        if (protect) b.y += Math.sin(t * 2 + b.a * 9) * 4 * dt;
      });
      s.bug = s.bug.filter((b) => b.x < 200);
      if (protect) s.wash = Math.min(1, s.wash + dt * 0.3);
    }
  }

  function paintAsc(g, s) {
    P.stripes(g, 0, H, '#1c1427', '#20172d', 6);
    // kidneys, ureters, bladder, urethra
    const kid = (c, sick) => { P.blob(g, c[0], c[1], 14, 20, sick > 0.2 ? P.mix('#b45309', '#ef4444', sick) : '#b45309', '#451a03', '#fdba74');
      if (sick) P.glow(g, c[0], c[1], 24, '239,68,68', 0.35 * sick); };
    kid(KL, s.pyelo); kid(KR, s.cocci.length ? Math.min(1, s.cocci.length / 8) : 0);
    P.line(g, 66, 46, 84, 74, '#fcd34d', 2); P.line(g, 126, 46, 108, 74, '#fcd34d', 2);
    P.blob(g, BL[0], BL[1], 22, 16, s.cyst > 0.2 ? P.mix('#fde68a', '#fca5a5', s.cyst) : '#fde68a', '#be185d', '#fff7ed');
    if (s.cyst) P.glow(g, BL[0], BL[1], 26, '248,113,113', 0.3 * s.cyst);
    P.rect(g, 94, 100, 4, 22, '#f9a8d4'); P.rect(g, 95, 100, 2, 22, '#fde68a');
    P.rect(g, 80, 122, 32, 3, '#fbcfe8');
    // the renal artery and the blood-borne cocci
    if (s.t > 9.8) { P.line(g, 150, 30, 192, 50, '#dc2626', 3); s.cocci.forEach((c) => P.blob(g, c.x, c.y, 2, 2, '#facc15', '#854d0e')); }
    s.bug.forEach((b, i) => { const [x, y] = along(b.u); P.bacterium(g, x + b.ox, y + b.oy, s.t + i, { len: 6, r: 1.5, c: '#a3e635', edge: '#365314', ang: -Math.PI / 2 + b.a * 0.2 }); });
  }

  function paintCran(g, s) {
    // urine above, the bladder lining below; flow to the right
    P.rect(g, 0, 0, W, 86, '#fde68a');
    for (let i = 0; i < 12; i += 1) P.px(g, (i * 29 + s.t * 30) % W, 10 + (i * 13) % 70, 5, 1, 'rgba(255,255,255,.5)');
    for (let x = 0; x < W; x += 16) P.cell(g, x + 1, 86, 14, 20, '#fbcfe8', '#9d174d', '#a855f7');
    P.rect(g, 0, 106, W, H - 106, '#7f1d1d');
    s.cran.forEach((c) => { P.glow(g, c.x, c.y, 3, '190,18,60', 0.4); P.mol(g, c.x, c.y + Math.sin(s.t * 2 + c.ph) * 2, '#be123c', { r: 1 }); });
    s.bug.forEach((b) => {
      P.bacterium(g, b.x, b.y, s.t, { len: 8, r: 2, c: '#a3e635', edge: '#365314', ang: b.stuck ? 0 : b.a, flag: !b.stuck });
      for (let k = -1; k <= 1; k += 1) {                                    // fimbriae
        const fy = b.stuck ? b.y + 6 : b.y + 5, fx = b.x + k * 3;
        P.line(g, fx, b.y + 3, fx, fy, s.t > 6 && !b.stuck ? '#be123c' : '#365314');
      }
    });
  }

  const tags = {
    open: { ar: 'بتستوطن حول الفتحة أول', en: 'Colonises the urethral opening', x: () => 96, y: () => 122, lx: 150, ly: 118 },
    ure: { ar: 'الإحليل القصير عند النساء', en: 'Short female urethra', x: () => 96, y: () => 110, lx: 46, ly: 112 },
    cyst: { ar: 'التهاب مثانة', en: 'Cystitis', x: () => BL[0], y: () => BL[1], lx: 150, ly: 86 },
    pyelo: { ar: 'صعدت للكلية: التهاب حوضة', en: 'Up the ureter: pyelonephritis', x: () => KL[0], y: () => KL[1], lx: 40, ly: 72 },
    blood: { ar: 'عن طريق الدم: العنقودية الذهبية', en: 'Blood-borne: S. aureus', x: () => KR[0] + 10, y: () => KR[1] + 4, lx: 150, ly: 66 },
    fim: { ar: 'بتلزق بالأهداب (fimbriae)', en: 'Holds on with fimbriae', x: () => 40, y: () => 84, lx: 60, ly: 15 },
    cran: { ar: 'التوت البري بيمنع الالتصاق', en: 'Cranberry blocks adhesion', x: (s) => (s.cran[0] ? s.cran[0].x : 100), y: (s) => (s.cran[0] ? s.cran[0].y : 40), lx: 140, ly: 15 },
    wash: { ar: 'البول بيغسلها لبرّا', en: 'Urine washes them out', x: () => 170, y: () => 40, lx: 150, ly: 70 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    asc: { tab: ['الطرق التلاتة', 'Three routes'], end: 13, ev: [
      cap(0, 'الطريق الصاعد هو الأشيع: الجرثومة بتستوطن حول فتحة الإحليل أول.', 'Ascending is commonest: the germ first colonises round the urethral opening.'), [0.4, 'tag', 'open'],
      cap(2.2, 'بتطلع بالإحليل القصير، فالنساء أكتر عرضة.', 'It climbs the short urethra, so women are at higher risk.'), [2.8, 'tag', 'ure'],
      cap(4.6, 'بالمثانة بتتكاثر: التهاب مثانة.', 'In the bladder it multiplies: cystitis.'), [5, 'tag', 'cyst'],
      cap(7, 'وممكن تكمّل بالحالب للكلية: التهاب حوضة وكلية.', 'It can go on up a ureter to the kidney: pyelonephritis.'), [8.8, 'tag', 'pyelo'],
      cap(10.2, 'أقل: من الدم للكلية، زي بتسمّم الدم بالعنقودية، أو عن طريق اللمف.', 'Less often: from the blood (S. aureus septicaemia), or via lymphatics.'), [10.8, 'tag', 'blood']] },
    cran: { tab: ['التوت البري', 'Cranberry'], end: 13, ev: [
      cap(0, 'الـ E. coli بتلزق بخلايا سطح المثانة وبتتكاثر.', 'E. coli sticks to the bladder’s surface cells and multiplies.'), [2.5, 'tag', 'fim'],
      cap(6, 'عصير التوت البري بيمنع البكتيريا تلزق بالسطح…', 'Cranberry juice stops the bacteria sticking to the surface…'), [6.6, 'tag', 'cran'],
      cap(8.2, '…فالبول بيغسل الجديدة لبرّا. وميزته: ما بيعمل مقاومة.', '…so urine washes new ones out. And it causes no resistance.'), [8.8, 'tag', 'wash'],
      cap(10.6, 'انتبه: بيتداخل مع الـ warfarin. وللمتكرّر كتير: nitrofurantoin 50 أو trimethoprim 100 بالليل.', 'Beware warfarin. Frequent recurrences: nitrofurantoin 50 or trimethoprim 100 mg at night.')] },
  };
  S.def('uti', { dive: 'body:kidney', title: 'التهاب المسالك البولية', W, H, order: ['asc', 'cran'], scenes, tags, fresh, step,
    paint: (g, s) => (s.key === 'asc' ? paintAsc(g, s) : paintCran(g, s)) });
})();
