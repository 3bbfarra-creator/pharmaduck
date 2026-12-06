/* مشهد «الاستبدال النيوكليوفيلي SN2 وSN1» (2026-12-05):
   sn2 — خطوة وحدة: النيوكليوفيل (OH⁻) بيهجم من الخلف (180° عن المجموعة المغادرة Br)، حالة انتقالية بخمس روابط،
         والـ Br بيطلع، والمظلة بتنقلب (انقلاب والدن). السرعة = k[RX][Nu]؛ أسهل بالكربون الأولي (عائق فراغي أقل).
   sn1 — خطوتين: الـ Br بيطلع أول (الخطوة البطيئة) فبيضل كاربوكاتيون مسطّح، والنيوكليوفيل بيهجم من الجهتين، فبيطلع
         خليط راسيمي. السرعة = k[RX]؛ أسهل بالكربون الثالثي (كاربوكاتيون أثبت). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CX = 96, CY = 64;
  const fresh = (key) => P.base({ key, k: 0, nu: [], lg: { x: CX + 30, y: CY }, flip: 0, plan: 0, prods: [] });
  // the three groups on carbon: an umbrella that points left before, right after (sn2) or flat (sn1 cation)
  const umb = (s) => {
    const sp = s.key === 'sn2' ? 1 - 2 * s.flip : (1 - s.plan);   // +1 = pointing left (towards the back side), −1 right, 0 flat
    return [[-10 * sp, -20], [-10 * sp - 4, 16], [-10 * sp + 6, 6]].map(([dx, dy]) => [CX + dx, CY + dy]);
  };
  function step(s, dt) {
    const t = s.t;
    if (s.key === 'sn2') {
      // OH⁻ comes in from the left, Br⁻ leaves to the right at the same time
      const k = P.ease((t - 2) / 4);
      s.nuX = P.lerp(12, CX - 26, k); s.flip = P.ease((t - 4.2) / 1.8);
      s.lg.x = P.lerp(CX + 26, CX + 70, P.ease((t - 4.4) / 2));
      s.ts = t > 3.6 && t < 5.4;
    } else {
      s.lg.x = P.lerp(CX + 26, CX + 76, P.ease((t - 1.5) / 2.5));        // slow: leaving group goes first
      s.plan = P.ease((t - 2) / 2.5);
      if (t > 5.5 && !s.prods.length) { s.prods.push({ side: -1, x: 10, done: 0 }, { side: 1, x: W - 10, done: 0 }); }
      s.prods.forEach((p) => { p.x = P.lerp(p.side < 0 ? 10 : W - 10, CX + p.side * 26, P.ease((t - 5.5) / 3)); });
    }
  }
  function atom(g, x, y, r, c) { P.disc(g, x, y, r, c); P.disc(g, x - Math.round(r / 3), y - Math.round(r / 3), Math.max(1, Math.round(r / 3)), 'rgba(255,255,255,.35)'); }
  function paint(g, s) {
    P.stripes(g, 0, H, '#141d2b', '#172133', 6);
    const u = umb(s);
    u.forEach(([x, y], i) => { P.line(g, CX, CY, x, y, '#94a3b8', 2); atom(g, x, y, i === 0 ? 5 : 3, i === 0 ? '#64748b' : '#e2e8f0'); });
    if (s.key === 'sn2') {
      const bond = s.ts ? 'dash' : s.t < 4.4 ? 'lg' : 'nu';
      if (bond !== 'nu') { if (bond === 'dash') for (let x = CX; x < s.lg.x; x += 4) P.px(g, x, CY, 2, 2, '#94a3b8'); else P.line(g, CX, CY, s.lg.x, s.lg.y, '#94a3b8', 2); }
      if (bond !== 'lg') { if (bond === 'dash') for (let x = s.nuX; x < CX; x += 4) P.px(g, x, CY, 2, 2, '#94a3b8'); else P.line(g, s.nuX, CY, CX, CY, '#94a3b8', 2); }
      atom(g, s.nuX, CY, 6, '#ef4444'); atom(g, s.lg.x, s.lg.y, 7, '#a16207');
      if (s.ts) for (let i = 0; i < 4; i += 1) P.ring(g, CX, CY, 34 + i, 'rgba(250,204,21,.25)');
    } else {
      if (s.t < 1.5) P.line(g, CX, CY, s.lg.x, s.lg.y, '#94a3b8', 2);
      atom(g, s.lg.x, s.lg.y, 7, '#a16207');
      if (s.plan > 0.5 && !s.prods.length) { P.ring(g, CX, CY, 11, '#facc15'); }
      s.prods.forEach((p) => { atom(g, p.x, CY + p.side * 2, 6, '#ef4444'); P.line(g, p.x + (p.side < 0 ? 6 : -6), CY, CX + p.side * 6, CY, 'rgba(148,163,184,.6)', 1); });
    }
    atom(g, CX, CY, 7, '#334155');
  }
  const atomTag = (ar, fx, fy, keys) => ({ ar, en: '', always: keys, x: fx, y: fy });
  const tags = {
    c: atomTag('C', () => CX, () => CY, true),
    br: atomTag('Br', (s) => s.lg.x, (s) => s.lg.y, true),
    oh: atomTag('OH⁻', (s) => s.nuX || 12, () => CY, ['sn2']),
    oh1: atomTag('Nu⁻', (s) => (s.prods[0] ? s.prods[0].x : -99), () => CY - 2, ['sn1']),
    oh2: atomTag('Nu⁻', (s) => (s.prods[1] ? s.prods[1].x : -99), () => CY + 2, ['sn1']),
    back: { ar: 'هجوم من الخلف', en: 'Backside attack (180°)', x: (s) => (s.nuX || 20) + 8, y: () => CY, lx: 40, ly: 20 },
    ts: { ar: 'حالة انتقالية', en: 'Transition state', x: () => CX, y: () => CY - 34, lx: 150, ly: 14 },
    inv: { ar: 'انقلاب المظلة', en: 'Walden inversion', x: () => CX + 10, y: () => CY - 20, lx: 150, ly: 110 },
    cat: { ar: 'كاربوكاتيون مسطّح', en: 'Planar carbocation', x: () => CX, y: () => CY - 11, lx: 150, ly: 14 },
    rac: { ar: 'من الجهتين: راسيمي', en: 'Both faces → racemic', x: () => CX - 26, y: () => CY, lx: 50, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    sn2: { tab: ['SN2', 'SN2'], end: 9, ev: [cap(0, 'SN2: النيوكليوفيل بيهجم من الخلف، عكس جهة الـ Br.', 'SN2: the nucleophile attacks from the back, opposite Br.'), [2, 'tag', 'back'],
      cap(3.6, 'بخطوة وحدة: رابطة بتتشكّل ورابطة بتنكسر بنفس الوقت.', 'One step: a bond forms as the other breaks.'), [3.7, 'tag', 'ts'],
      cap(5.5, 'المظلة بتنقلب (انقلاب والدن)؛ السرعة = k[RX][Nu]، وأسهل بالأولي.', 'Inversion; rate = k[RX][Nu]; best at 1° carbons.'), [5.8, 'tag', 'inv']] },
    sn1: { tab: ['SN1', 'SN1'], end: 10, ev: [cap(0, 'SN1: الـ Br بيطلع لحاله أول: هاي الخطوة البطيئة.', 'SN1: Br leaves first — the slow step.'),
      cap(3.5, 'بيضل كاربوكاتيون مسطّح؛ أثبت بالكربون الثالثي.', 'A flat carbocation remains; most stable at 3° carbons.'), [3.6, 'tag', 'cat'],
      cap(6, 'النيوكليوفيل بيهجم من الجهتين، فبيطلع خليط راسيمي؛ السرعة = k[RX].', 'Attack from both faces → racemic; rate = k[RX].'), [6.5, 'tag', 'rac']] },
  };
  S.def('sn', { dive: 'flask', title: 'الاستبدال النيوكليوفيلي', W, H, order: ['sn2', 'sn1'], scenes, tags, fresh, step, paint });
})();
