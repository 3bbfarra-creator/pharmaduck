/* مشهد «المدرّات بالنيفرون» (2026-12-05): الصوديوم بيمشي بالنيفرون من الكبيبة للقناة الجامعة، وكل قطعة بترجع
   جزء منه للدم. كل صنف مدرّ بيسكّر ناقل بمكانه، فبيضل صوديوم (ومعه مي) بالبول:
   العروة → NKCC2 بالطرف الصاعد الثخين (الأقوى)، الثيازايد → NCC بالأنبوب البعيد، الحافظة للبوتاسيوم → ENaC
   بالقناة الجامعة (amiloride) أو مستقبل الألدوستيرون (spironolactone)، وهي الوحيدة اللي بتقلّل إفراز البوتاسيوم. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  // the tubule as a path: glomerulus → PCT → descending limb → loop → thick ascending limb → DCT → collecting duct
  const PATH = [[33, 26], [42, 21], [50, 29], [58, 21], [66, 29], [74, 26], [78, 34], [78, 110], [81, 117], [86, 117], [89, 110],
    [89, 44], [94, 38], [102, 44], [110, 36], [118, 44], [126, 38], [140, 38], [140, 126]];
  const LEN = []; let tot = 0;
  PATH.forEach((p, i) => { if (i) tot += Math.hypot(p[0] - PATH[i - 1][0], p[1] - PATH[i - 1][1]); LEN.push(tot); });
  const at = (u) => {   // point at a fraction of the way along
    const d = u * tot; let i = 1; while (i < LEN.length - 1 && LEN[i] < d) i += 1;
    const k = (d - LEN[i - 1]) / (LEN[i] - LEN[i - 1] || 1), a = PATH[i - 1], b = PATH[i];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  const uAt = (i) => LEN[i] / tot;
  // the segments, as fractions of the path, and the share of the sodium each one takes back normally
  const SEG = {
    pct: { u0: 0, u1: uAt(6), take: 0.65, ar: 'الأنبوب القريب', en: 'PCT' },
    tal: { u0: uAt(10), u1: uAt(12), take: 0.7, ar: 'الطرف الصاعد الثخين', en: 'Thick ascending limb' },
    dct: { u0: uAt(12), u1: uAt(17), take: 0.55, ar: 'الأنبوب البعيد', en: 'DCT' },
    cd: { u0: uAt(17), u1: 0.97, take: 0.6, ar: 'القناة الجامعة', en: 'Collecting duct' },
  };
  const BLOCK = { normal: null, loop: 'tal', thiazide: 'dct', ksparing: 'cd' };
  // the share of what reaches each segment that it takes back. A blocked carrier takes almost nothing, and the
  // segments after it can only take back a limited amount more, so the urine gets about: normal ~1%, loop ~20%,
  // thiazide ~6%, K-sparing ~3% of the filtered sodium (fractional excretion).
  const TAKE = {
    normal: { pct: 0.65, tal: 0.75, dct: 0.6, cd: 0.7 },
    loop: { pct: 0.65, tal: 0.03, dct: 0.25, cd: 0.2 },
    thiazide: { pct: 0.65, tal: 0.75, dct: 0.03, cd: 0.3 },
    ksparing: { pct: 0.65, tal: 0.75, dct: 0.6, cd: 0.1 },
  };
  const KRATE = { normal: 0.2, loop: 0.9, thiazide: 0.75, ksparing: 0.05 };   // K⁺ secreted grows with the Na⁺ reaching the duct
  const C = { bg1: '#2a1622', bg2: '#30192a', wall: '#f3c6a8', wall2: '#c98d6d', lumen: '#5a2c3a', blood: '#b3263a', blood2: '#e0485c', na: '#ffe066', k: '#7dd3fc', x: '#ff4d4d' };

  const fresh = (k) => P.base({ key: k, ions: [], back: [], kk: [], out: 0, outK: 0, rate: 0, rateK: 0, spawn: 0, kspawn: 0, blk: BLOCK[k] });
  function step(s, dt) {
    s.spawn -= dt;
    if (s.spawn <= 0) { s.spawn = 0.09; s.ions.push({ u: 0, v: P.rnd(0.15, 0.18), j: P.rnd(-1.2, 1.2), seen: {} }); }
    s.ions.forEach((n) => {
      n.u += n.v * dt;
      for (const key of Object.keys(SEG)) {
        const g = SEG[key];
        if (n.u > (g.u0 + g.u1) / 2 && !n.seen[key]) {
          n.seen[key] = 1;
          const take = TAKE[s.key][key];
          if (Math.random() < take) { const [x, y] = at(n.u); n.gone = 1; s.back.push({ x, y, dx: key === 'pct' ? 0 : (key === 'tal' ? -1 : 1), dy: key === 'pct' ? -1 : 0, life: 0 }); }
        }
      }
      if (n.u >= 1) { n.gone = 1; s.out += 1; }
    });
    s.ions = s.ions.filter((n) => !n.gone);
    s.back.forEach((b) => { b.life += dt; b.x += (b.dx * 14 + (b.dx === 0 ? 0 : 0)) * dt; b.y += (b.dy ? b.dy * 14 : 0) * dt; });
    s.back = s.back.filter((b) => b.life < 0.9);
    // potassium secreted into the collecting duct: more when more sodium reaches it, little with K-sparing drugs
    s.kspawn -= dt;
    const kRate = KRATE[s.key];
    if (s.kspawn <= 0) { s.kspawn = 0.12; if (Math.random() < kRate) s.kk.push({ x: 152, y: P.rnd(70, 116), u: null, life: 0 }); }
    s.kk.forEach((k) => {
      k.life += dt;
      if (k.u == null) { k.x -= 16 * dt; if (k.x <= 141) k.u = 0.86 + (k.y - 70) / 600; }
      else { k.u += 0.16 * dt; const [x, y] = at(Math.min(1, k.u)); k.x = x + 1; k.y = y; if (k.u >= 1) { k.gone = 1; s.outK += 1; } }
    });
    s.kk = s.kk.filter((k) => !k.gone);
    s.rate += ((s.out - (s.lastOut || 0)) / Math.max(dt, 1e-3) - s.rate) * Math.min(1, dt * 0.6); s.lastOut = s.out;
    s.rateK += ((s.outK - (s.lastK || 0)) / Math.max(dt, 1e-3) - s.rateK) * Math.min(1, dt * 0.8); s.lastK = s.outK;
  }
  function tube(g, c, w) { for (let i = 1; i < PATH.length; i += 1) P.line(g, PATH[i - 1][0] - (w >> 1), PATH[i - 1][1] - (w >> 1), PATH[i][0] - (w >> 1), PATH[i][1] - (w >> 1), c, w); }
  function paint(g, s) {
    P.stripes(g, 0, H, C.bg1, C.bg2, 6);
    // capillaries around the tubule
    P.line(g, 30, 8, 132, 8, C.blood, 3); P.line(g, 66, 60, 66, 112, C.blood, 3); P.line(g, 100, 58, 100, 112, C.blood, 3); P.line(g, 156, 40, 156, 124, C.blood, 3);
    for (let x = 30; x < 132; x += 7) P.px(g, x + ((s.t * 20) % 7), 8, 2, 2, C.blood2);
    // glomerulus (a knot of capillary in Bowman's capsule)
    P.blob(g, 24, 26, 10, 10, C.wall2, '#3f1d2b', '#ffffff'); P.disc(g, 24, 26, 8, C.lumen);
    [[21, 23], [26, 24], [23, 29], [28, 28], [20, 27]].forEach(([x, y]) => P.disc(g, x, y, 2, C.blood2));
    tube(g, C.wall2, 7); tube(g, C.wall, 5); tube(g, C.lumen, 3);
    // the blocked carrier: a red cross on its segment
    if (s.blk) {
      const g2 = SEG[s.blk], [x, y] = at((g2.u0 + g2.u1) / 2), on = Math.floor(s.t * 3) % 2;
      P.rect(g, x - 6, y - 6, 13, 13, on ? 'rgba(255,77,77,.25)' : 'rgba(255,77,77,.12)');
      P.line(g, x - 4, y - 4, x + 4, y + 4, C.x, 2); P.line(g, x + 4, y - 4, x - 4, y + 4, C.x, 2);
    }
    s.ions.forEach((n) => { const [x, y] = at(n.u); P.px(g, x - 1 + n.j * 0.4, y - 1, 2, 2, C.na); });
    s.back.forEach((b) => P.px(g, b.x - 1, b.y - 1, 2, 2, b.life > 0.6 ? 'rgba(255,224,102,.45)' : C.na));
    s.kk.forEach((k) => P.px(g, k.x - 1, k.y - 1, 2, 2, C.k));
    // urine meters: sodium and potassium leaving
    // bars: sodium as a share of what was filtered (full bar = 25%), potassium against its most
    const na = Math.min(1, s.rate / 11 / 0.25), kk = Math.min(1, s.rateK / 8);
    P.rect(g, 168, 22, 7, 70, 'rgba(0,0,0,.4)'); P.rect(g, 169, 91 - Math.round(68 * na), 5, Math.round(68 * na), C.na);
    P.rect(g, 179, 22, 7, 70, 'rgba(0,0,0,.4)'); P.rect(g, 180, 91 - Math.round(68 * kk), 5, Math.round(68 * kk), C.k);
    // drops of urine at the bottom
    if (s.out && Math.floor(s.t * 4) % 2) P.px(g, 139, 127, 3, 3, '#fde68a');
  }
  const seg = (k, lx, ly) => ({ ar: SEG[k].ar, en: SEG[k].en, x: () => at((SEG[k].u0 + SEG[k].u1) / 2)[0], y: () => at((SEG[k].u0 + SEG[k].u1) / 2)[1], lx, ly });
  const tags = {
    glom: { ar: 'الكبيبة', en: 'Glomerulus', x: () => 24, y: () => 26, lx: 18, ly: 60 },
    pct: seg('pct', 50, 62), tal: seg('tal', 116, 92), dct: seg('dct', 118, 70), cd: seg('cd', 118, 112),
    na: { ar: 'صوديوم بالبول', en: 'Urine Na⁺', x: () => 171, y: () => 60, lx: 160, ly: 16 },
    k: { ar: 'بوتاسيوم', en: 'K⁺ lost', x: () => 182, y: () => 80, lx: 172, ly: 120 },
  };
  const scenes = {
    normal: { tab: ['الطبيعي', 'Normal'], end: 12, ev: [
      [0, 'cap', 'الدم بيترشّح بالكبيبة، والصوديوم بيمشي بالنيفرون.', 'Filtered Na⁺ travels along the nephron.'], [0.2, 'tag', 'glom'],
      [2.5, 'cap', 'الأنبوب القريب بيرجّع حوالي ثلثي الصوديوم للدم.', 'The PCT takes back about two thirds.'], [2.6, 'tag', 'pct'],
      [5.5, 'cap', 'والعروة والأنبوب البعيد والقناة الجامعة بيرجّعوا الباقي تقريباً كله.', 'The loop, DCT and collecting duct take nearly all the rest.'], [5.6, 'tag', 'tal'], [7, 'tag', 'cd'],
      [9, 'cap', 'فبيطلع صوديوم قليل كتير بالبول.', 'So very little Na⁺ ends up in the urine.'], [9, 'tag', 'na'],
    ] },
    loop: { tab: ['العروة', 'Loop'], end: 12, ev: [
      [0, 'cap', 'الفيوروسيمايد بيسكّر ناقل NKCC2 بالطرف الصاعد الثخين.', 'Furosemide blocks NKCC2 in the thick ascending limb.'], [0.3, 'tag', 'tal'],
      [4, 'cap', 'هون كان بيرجع ربع الصوديوم تقريباً، فبيضل كتير بالأنبوب: أقوى إدرار.', 'About 25% of Na⁺ is taken back here → the strongest diuresis.'], [4, 'tag', 'na'],
      [8, 'cap', 'وصوديوم أكتر بيوصل للقناة الجامعة، فبيطلع بوتاسيوم أكتر: نقص بوتاسيوم.', 'More Na⁺ reaches the collecting duct → more K⁺ lost (hypokalemia).'], [8, 'tag', 'k'],
    ] },
    thiazide: { tab: ['الثيازايد', 'Thiazide'], end: 12, ev: [
      [0, 'cap', 'الثيازايد بيسكّر ناقل NCC بالأنبوب البعيد.', 'Thiazides block NCC in the distal convoluted tubule.'], [0.3, 'tag', 'dct'],
      [4, 'cap', 'هون بيرجع جزء أصغر من الصوديوم، فالإدرار متوسط، أخف من العروة.', 'Less Na⁺ is handled here → a moderate diuresis, milder than loop.'], [4, 'tag', 'na'],
      [8, 'cap', 'وكمان بيزيد فقدان البوتاسيوم.', 'K⁺ loss goes up too.'], [8, 'tag', 'k'],
    ] },
    ksparing: { tab: ['الحافظة للبوتاسيوم', 'K⁺-sparing'], end: 12, ev: [
      [0, 'cap', 'الأميلورايد بيسكّر ENaC، والسبيرونولاكتون بيحجب الألدوستيرون، بالقناة الجامعة.', 'Amiloride blocks ENaC; spironolactone blocks aldosterone.'], [0.3, 'tag', 'cd'],
      [4, 'cap', 'هون بيرجع شوية صوديوم بس، فالإدرار ضعيف.', 'Only a little Na⁺ is taken back here → a weak diuresis.'], [4, 'tag', 'na'],
      [8, 'cap', 'بس البوتاسيوم ما بيطلع، فبتحافظ عليه، وانتبه لارتفاعه.', 'K⁺ stays in → K⁺-sparing (watch for hyperkalemia).'], [8, 'tag', 'k'],
    ] },
  };
  S.def('diuretics', { dive: 'body:kidney', title: 'المدرّات بالنيفرون', W, H, order: ['normal', 'loop', 'thiazide', 'ksparing'], scenes, tags, fresh, step, paint,
    keep: ['na', 'k'] });
})();
