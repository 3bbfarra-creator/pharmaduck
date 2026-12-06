/* مشهد «أكسدة بيتا» (2026-12-05): السيتوبلازم يسار، غشائين الميتوكوندريا بالنص، والحشوة يمين. الحمض الدهني
   (16 كربون: كل نقطة = كربونتين):
   shuttle — التنشيط بالسيتوبلازم: ثايوكاينيز بيعمل أسيل CoA (بيصرف ATP). الأسيل CoA الطويل ما بيقطع الغشاء الداخلي،
             فـ CAT-I بيبدّل الـ CoA بكارنيتين، الترانسلوكيز بيعبّره، وCAT-II بيرجّعه أسيل CoA بالحشوة.
   spiral  — كل لفّة (أكسدة، إضافة ماء، أكسدة، قطع عند كربون بيتا) بتقصّ كربونتين كأسيتيل CoA، وبتعطي FADH2 وNADH.
             البالميتات (16 ك): 7 لفّات ← 8 أسيتيل CoA و7 FADH2 و7 NADH. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const OUT = 86, INN = 102, CY = 54;                    // membranes, chain row
  const fresh = (key) => P.base({ key, x: key === 'shuttle' ? 12 : 104, coa: key === 'spiral' ? 1 : 0, car: 0, n: 8, acs: [], fad: 0, nad: 0, turn: 0, phase: 0, atp: 0, back: null });
  function step(s, dt) {
    if (s.key === 'shuttle') {
      const t = s.t;
      if (t > 1.5) s.coa = 1;
      if (t > 1.5 && !s.atp) s.atp = 1;
      if (t > 3) s.x = P.lerp(12, OUT - 70, (t - 3) / 1.5);              // to the outer membrane
      if (t > 5) { s.coa = 0; s.car = 1; }                                  // CAT-I: CoA → carnitine
      if (t > 6.5) s.x = P.lerp(OUT - 70, INN + 4, (t - 6.5) / 2);        // through the translocase
      if (t > 9) { s.car = 0; s.coa = 1; if (!s.back) s.back = { x: INN - 4, y: CY + 16 }; }   // CAT-II
      if (s.back) s.back.x = Math.max(OUT - 6, s.back.x - 8 * dt);         // carnitine goes back out
    } else {
      // one turn every 1.6 s: cut 2 carbons off the CoA end
      s.phase += dt;
      if (s.t > 1.5 && s.n > 1 && s.phase > 1.6) {
        s.phase = 0; s.turn += 1; s.fad += 1; s.nad += 1;
        s.n -= 1; s.acs.push({ x: s.x + s.n * 7 + 4, y: CY, k: 0 });
        if (s.n === 1) s.acs.push({ x: s.x + 4, y: CY, k: 0, last: 1 });   // the last two carbons are acetyl CoA too
      }
      // acetyl CoA drifts up into the TCA wheel and is used there
      s.acs.forEach((a) => { a.k = Math.min(1, a.k + dt * 0.6); a.x += (146 - a.x) * dt * 1.4; a.y += (24 - a.y) * dt * 1.4; }); s.done = (s.done || 0) + s.acs.filter((a) => a.k >= 1).length; s.acs = s.acs.filter((a) => a.k < 1);
    }
  }
  function chain(g, x, y, n, coa, car) {
    for (let i = 0; i < n; i += 1) { P.disc(g, x + i * 7, y, 2, '#fde68a'); if (i) P.rect(g, x + i * 7 - 5, y, 3, 1, '#a16207'); }
    const hx = x + (n - 1) * 7 + 5;
    P.rect(g, hx, y - 2, 3, 5, '#f87171');                                       // the carboxyl end
    if (coa) P.rect(g, hx + 3, y - 3, 7, 7, '#60a5fa');
    if (car) P.rect(g, hx + 3, y - 3, 7, 7, '#4ade80');
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#1a1f2e', '#1d2333', 6);                                  // cytoplasm
    P.rect(g, OUT, 0, W - OUT, H, '#2a1416');                                    // intermembrane space
    P.rect(g, INN, 0, W - INN, H, '#3b1a10');
    for (let y = 0; y < H; y += 3) { P.rect(g, OUT, y, 3, 2, '#f2c6a0'); P.rect(g, INN, y, 3, 2, '#f2c6a0'); }
    for (let y = 6; y < H; y += 10) P.line(g, INN + 8, y, INN + 18, y + 4, '#7c2d12');   // cristae hints
    // the carriers on the membranes
    P.rect(g, OUT - 3, CY - 9, 9, 18, '#a78bfa'); P.rect(g, INN - 3, CY - 9, 9, 18, '#22d3ee'); P.rect(g, INN + 4, CY + 10, 9, 9, '#a78bfa');
    if (s.key === 'shuttle') {
      chain(g, Math.round(s.x), CY, 8, s.coa, s.car);
      if (s.atp && s.t < 3.5) P.blob(g, 40, CY - 18 - (s.t - 1.5) * 4, 3, 3, '#f87171', 'rgba(0,0,0,.5)');
      if (s.back) P.rect(g, Math.round(s.back.x), s.back.y, 7, 7, '#4ade80');
    } else {
      chain(g, s.x, CY, s.n, 1, 0);
      s.acs.forEach((a) => { P.disc(g, a.x, a.y, 2, '#facc15'); P.disc(g, a.x + 5, a.y, 2, '#facc15'); P.rect(g, a.x + 8, a.y - 2, 5, 5, '#60a5fa'); });
      // the cycle wheel turning once per cut
      const a0 = s.phase / 1.6 * 6.28;
      for (let i = 0; i < 8; i += 1) { const a = a0 + i * 0.785; P.px(g, 150 + Math.cos(a) * 14, 24 + Math.sin(a) * 9, 2, 2, i ? '#fb923c' : '#fde68a'); }
      for (let i = 0; i < s.fad; i += 1) P.rect(g, 112 + i * 9, 100, 7, 6, '#c084fc');
      for (let i = 0; i < s.nad; i += 1) P.rect(g, 112 + i * 9, 110, 7, 6, '#38bdf8');
    }
  }
  const tags = {
    cyt: { ar: 'السيتوبلازم', en: 'Cytosol', always: true, x: () => 40, y: () => 118 },
    mat: { ar: 'الحشوة', en: 'Matrix', always: ['shuttle'], x: () => 160, y: () => 118 },
    tca: { ar: 'دورة كربس', en: 'TCA cycle', always: ['spiral'], x: () => 150, y: () => 42 },
    fa: { ar: 'حمض دهني', en: 'Fatty acid (16 C)', x: (s) => s.x + 20, y: () => CY, lx: 40, ly: 34 },
    tk: { ar: 'ثايوكاينيز: أسيل CoA', en: 'Thiokinase · −ATP', x: (s) => s.x + 60, y: () => CY - 2, lx: 50, ly: 92 },
    cat1: { ar: 'CAT-I: كارنيتين بدل CoA', en: 'Carnitine acyltransferase I', x: () => OUT, y: () => CY - 9, lx: 70, ly: 28 },
    tr: { ar: 'الترانسلوكيز', en: 'Translocase', x: () => INN, y: () => CY + 9, lx: 70, ly: 96 },
    cat2: { ar: 'CAT-II: رجع أسيل CoA', en: 'CAT-II', x: () => INN + 8, y: () => CY + 14, lx: 150, ly: 96 },
    car: { ar: 'الكارنيتين بيرجع', en: 'Carnitine returns', x: (s) => (s.back ? s.back.x : OUT), y: () => CY + 18, lx: 50, ly: 120 },
    cut: { ar: 'كل لفّة: −2 كربون', en: 'Each turn cuts 2 C', x: (s) => s.x + s.n * 7, y: () => CY, lx: 150, ly: 46 },
    ac: { ar: 'أسيتيل CoA لدورة كربس', en: 'Acetyl CoA → TCA', x: (s) => (s.acs[0] ? s.acs[0].x : 146), y: (s) => (s.acs[0] ? s.acs[0].y : 24), lx: 150, ly: 84 },
    fad: { ar: 'FADH2 وNADH', en: 'To the ETC', x: () => 112, y: () => 106, lx: 60, ly: 96 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    shuttle: { tab: ['الدخول للميتوكوندريا', 'Carnitine shuttle'], end: 12, ev: [cap(0, 'حمض دهني طويل بالسيتوبلازم، والأكسدة بتصير جوّا الميتوكوندريا.', 'A long fatty acid in the cytosol; oxidation happens in the matrix.'), [0.3, 'tag', 'fa'],
      cap(1.5, 'أول شي بيتنشّط: ثايوكاينيز بيضيف CoA وبيصرف ATP.', 'First activation: thiokinase adds CoA, using ATP.'), [1.8, 'tag', 'tk'],
      cap(4.5, 'الأسيل CoA الطويل ما بيقطع الغشاء الداخلي، فـ CAT-I بيبدّل الـ CoA بكارنيتين.', 'Long acyl CoA can’t cross: CAT-I swaps CoA for carnitine.'), [5, 'tag', 'cat1'],
      cap(6.5, 'الترانسلوكيز بيعبّر الأسيل كارنيتين للحشوة…', 'Translocase carries acyl-carnitine across…'), [6.8, 'tag', 'tr'],
      cap(9, '…وCAT-II بيرجّعه أسيل CoA، والكارنيتين بيرجع لبرّا.', '…CAT-II makes acyl CoA again; carnitine goes back.'), [9.2, 'tag', 'cat2'], [10, 'tag', 'car']] },
    spiral: { tab: ['اللفّات', 'The spiral'], end: 15, ev: [cap(0, 'أسيل CoA بالحشوة: 16 كربون (كل نقطة = كربونتين).', 'Acyl CoA in the matrix: 16 C (each dot = 2 C).'),
      cap(1.6, 'كل لفّة: أكسدة، ماء، أكسدة، وقطع عند كربون بيتا.', 'Each turn: oxidise, hydrate, oxidise, cleave at the β-carbon.'), [2, 'tag', 'cut'],
      cap(4.5, 'كل قطعة كربونتين بتطلع أسيتيل CoA لدورة كربس…', 'Each 2-C piece leaves as acetyl CoA → TCA…'), [4.5, 'tag', 'ac'],
      cap(7.5, '…وكل لفّة بتعطي FADH2 وNADH لسلسلة نقل الإلكترون.', '…and each turn gives FADH2 + NADH for the ETC.'), [7.5, 'tag', 'fad'],
      cap(12.5, 'البالميتات: 7 لفّات = 8 أسيتيل CoA و7 FADH2 و7 NADH.', 'Palmitate: 7 turns → 8 acetyl CoA, 7 FADH2, 7 NADH.')] },
  };
  S.def('betaox', { dive: 'body:liver', title: 'أكسدة بيتا', W, H, order: ['shuttle', 'spiral'], scenes, tags, fresh, step, paint,
    badge: (s) => (s.key === 'spiral' ? `TURN ${s.turn}  AcCoA ${s.turn ? s.turn + (s.n === 1 ? 1 : 0) : 0}` : '') });
})();
