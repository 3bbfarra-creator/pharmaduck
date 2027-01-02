/* مشهد «الربو وموسّعات القصبات» (2026-12-05): قصبة هوائية بالطول، جدارها عضل أملس (أحمر) وبطانة (زهري)، والهوا
   بيمشي من الشمال لليمين. عدّاد PEF = قديش هوا بيعدّي:
   attack — مثير (غبار، حساسية) ← العضل بينقبض، البطانة بتلتهب وبتنفخ، والمخاط بيسدّ ← الهوا بيقلّ وبيصفّر.
   saba   — بخاخ الإسعاف (β2 agonist زي السالبوتامول): بيرخّي العضل خلال دقايق فالقصبة بتوسع؛ ما بيعالج الالتهاب.
   ics    — الستيرويد المستنشق (التحكّم اليومي): بيهدّي الالتهاب والمخاط على أيام، فالنوبات بتقلّ؛ مش للإسعاف. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CY = 60, R0 = 24, X0 = 50, X1 = 142;            // tube centre, open radius, the reactive segment
  const fresh = (key) => {
    const s = P.base({ key, sq: 0, sw: 0, muc: 0, air: Array.from({ length: 40 }, () => ({ x: P.rnd(0, W), y: P.rnd(-1, 1) })), pef: 100, drug: [], trig: [], pass: 0, acc: 0 });
    if (key === 'saba') { s.sq = 0.75; s.sw = 0.4; s.muc = 0.4; }
    if (key === 'ics') { s.sq = 0.35; s.sw = 0.8; s.muc = 0.8; }
    return s;
  };
  const rad = (s, x) => { const inSeg = x > X0 && x < X1 ? Math.sin(((x - X0) / (X1 - X0)) * Math.PI) : 0; return R0 * (1 - inSeg * (0.55 * s.sq + 0.18 * s.sw + 0.12 * s.muc)); };
  function step(s, dt) {
    const k = s.key, t = s.t;
    if (k === 'attack') {
      if (t > 2 && t < 4 && Math.random() < dt * 20) s.trig.push({ x: 0, y: P.rnd(-10, 10) });
      if (t > 3.5) { s.sq = Math.min(0.8, s.sq + dt * 0.25); }
      if (t > 6) { s.sw = Math.min(0.5, s.sw + dt * 0.12); s.muc = Math.min(0.5, s.muc + dt * 0.12); }
    }
    if (k === 'saba') {
      if (t > 2 && t < 3.5 && Math.random() < dt * 30) s.drug.push({ x: 0, y: P.rnd(-8, 8), c: '#60a5fa' });
      if (t > 4) s.sq = Math.max(0.05, s.sq - dt * 0.22);
    }
    if (k === 'ics') {
      if (Math.floor(t / 3) !== Math.floor((t - dt) / 3) && t < 12) for (let i = 0; i < 8; i += 1) s.drug.push({ x: P.rnd(-6, 0), y: P.rnd(-8, 8), c: '#f472b6' });   // one puff a "day"
      if (t > 3) { s.sw = Math.max(0.05, s.sw - dt * 0.06); s.muc = Math.max(0.05, s.muc - dt * 0.06); s.sq = Math.max(0.1, s.sq - dt * 0.02); }
    }
    // air: speed depends on the narrowest point
    let rmin = R0; for (let x = X0; x < X1; x += 4) rmin = Math.min(rmin, rad(s, x));
    const flow = Math.pow(rmin / R0, 2);
    s.pef += (flow * 100 - s.pef) * dt * 2;
    s.air.forEach((a) => { const r = rad(s, a.x); a.x += (20 + 60 * flow) * dt * (R0 / Math.max(6, r)) * 0.5; if (a.x > W) { a.x = 0; a.y = P.rnd(-1, 1); } });
    [s.drug, s.trig].forEach((L) => L.forEach((d) => { d.x += 30 * dt; const r = rad(s, d.x) - 3; if (Math.abs(d.y) > r) d.y = Math.sign(d.y) * r; }));
    s.drug = s.drug.filter((d) => d.x < X1 + 10); s.trig = s.trig.filter((d) => d.x < X1);
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#1c1520', '#201824', 6);
    for (let x = 0; x < W; x += 2) {
      const r = Math.round(rad(s, x)), inSeg = x > X0 && x < X1;
      const sw = inSeg ? Math.round(3 + 6 * s.sw) : 3;
      // smooth muscle (outside), mucosa (inside), lumen
      P.rect(g, x, CY - r - sw - 6, 2, 6, inSeg && s.sq > 0.3 ? '#dc2626' : '#b45353');
      P.rect(g, x, CY + r + sw, 2, 6, inSeg && s.sq > 0.3 ? '#dc2626' : '#b45353');
      P.rect(g, x, CY - r - sw, 2, sw, s.sw > 0.3 && inSeg ? '#f9a8d4' : '#fbcfe8');
      P.rect(g, x, CY + r, 2, sw, s.sw > 0.3 && inSeg ? '#f9a8d4' : '#fbcfe8');
      P.rect(g, x, CY - r, 2, r * 2, '#0f2330');
      if (inSeg && s.muc > 0.15 && (x % 9) < 4) { const m = Math.round(s.muc * 7); P.rect(g, x, CY - r, 2, m, '#bef264'); P.rect(g, x, CY + r - m, 2, m, '#bef264'); }
    }
    if (s.sw > 0.25) for (let i = 0; i < 10; i += 1) P.px(g, X0 + 8 + i * 8, CY - rad(s, X0 + 8 + i * 8) - 4, 2, 2, '#a855f7');   // inflammatory cells
    s.air.forEach((a) => { const r = rad(s, a.x) - 2; P.px(g, a.x, CY + a.y * r, 2, 1, '#e0f2fe'); });
    s.trig.forEach((d) => P.mol(g, d.x, CY + d.y, '#a16207', { r: 1 }));
    s.drug.forEach((d) => { P.glow(g, d.x, CY + d.y, 4, '255,255,255', 0.25); P.px(g, d.x - 1, CY + d.y - 1, 2, 2, d.c); });
    if (s.pef < 45 && Math.floor(s.t * 3) % 2) for (let i = 0; i < 3; i += 1) P.px(g, 150 + i * 6, 20 - i * 3, 4, 1, '#fde68a');   // wheeze
    P.rect(g, 6, 118, 100, 6, 'rgba(0,0,0,.45)'); P.rect(g, 6, 118, Math.round(s.pef), 6, s.pef > 70 ? '#4ade80' : s.pef > 40 ? '#facc15' : '#f87171');
  }
  const tags = {
    mus: { ar: 'عضل أملس', en: 'Smooth muscle', always: true, x: () => 176, y: () => CY - R0 - 6, lx: 170, ly: 16 },
    pef: { ar: 'الهوا اللي بيعدّي', en: 'Peak flow', always: true, x: () => 56, y: () => 112 },
    trig: { ar: 'مثير: غبار أو حساسية', en: 'Trigger', x: () => 20, y: () => CY, lx: 26, ly: 98 },
    sq: { ar: 'العضل بينقبض', en: 'Bronchoconstriction', x: () => 96, y: () => CY - 14, lx: 110, ly: 14 },
    inf: { ar: 'التهاب ومخاط', en: 'Inflammation + mucus', x: () => 110, y: () => CY + 10, lx: 150, ly: 110 },
    wz: { ar: 'صفير', en: 'Wheeze', x: () => 156, y: () => 18, lx: 170, ly: 44 },
    saba: { ar: 'سالبوتامول (β2)', en: 'SABA → relaxes muscle', x: () => 30, y: () => CY, lx: 26, ly: 98 },
    open: { ar: 'القصبة بتوسع', en: 'Bronchodilation', x: () => 96, y: () => CY - 20, lx: 110, ly: 14 },
    ics: { ar: 'ستيرويد مستنشق', en: 'Inhaled corticosteroid', x: () => 20, y: () => CY, lx: 26, ly: 98 },
    calm: { ar: 'الالتهاب بيهدى على أيام', en: 'Less inflammation over days', x: () => 110, y: () => CY + 14, lx: 150, ly: 110 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    attack: { tab: ['النوبة', 'The attack'], end: 13, ev: [cap(0, 'قصبة طبيعية: الهوا بيعدّي بسهولة.', 'A normal airway: air flows freely.'),
      cap(2, 'مثير زي الغبار أو مادة حساسية بيدخل…', 'A trigger (dust, allergen) comes in…'), [2, 'tag', 'trig'],
      cap(4, '…العضل الأملس بينقبض والقصبة بتضيق.', '…smooth muscle contracts: bronchoconstriction.'), [4.5, 'tag', 'sq'],
      cap(7, 'والبطانة بتلتهب وبتطلّع مخاط، فالهوا بيقلّ وبيطلع صفير.', 'Inflamed lining + mucus → less air, wheeze.'), [7.5, 'tag', 'inf'], [9.5, 'tag', 'wz']] },
    saba: { tab: ['بخاخ الإسعاف', 'Reliever (SABA)'], end: 12, ev: [cap(0, 'نوبة: القصبة ضيقة.', 'During an attack the airway is narrow.'),
      cap(2, 'بخّة سالبوتامول (β2 agonist قصير المفعول)…', 'A puff of salbutamol (short-acting β2 agonist)…'), [2.2, 'tag', 'saba'],
      cap(5, '…بترخّي العضل خلال دقايق والقصبة بتوسع.', '…relaxes the muscle within minutes: bronchodilation.'), [6, 'tag', 'open'],
      cap(9, 'بس الالتهاب والمخاط لسا موجودين: الإسعاف ما بيعالج السبب.', 'Inflammation and mucus remain: relief, not control.')] },
    ics: { tab: ['الستيرويد اليومي', 'Controller (ICS)'], end: 14, ev: [cap(0, 'ربو مش مضبوط: التهاب ومخاط مزمنين.', 'Uncontrolled asthma: chronic inflammation and mucus.'),
      cap(2.5, 'بخّة ستيرويد كل يوم…', 'An inhaled steroid every day…'), [2.5, 'tag', 'ics'],
      cap(6, '…بتهدّي الالتهاب على أيام وأسابيع، فالنوبات بتقلّ.', '…calms the inflammation over days–weeks: fewer attacks.'), [7, 'tag', 'calm'],
      cap(10.5, 'مش للإسعاف، وبعدها بنغسل الفم عشان الفطريات.', 'Not for rescue; rinse the mouth to avoid thrush.')] },
  };
  S.def('asthma', { dive: 'body:lung', title: 'الربو وموسّعات القصبات', W, H, order: ['attack', 'saba', 'ics'], scenes, tags, fresh, step, paint,
    badge: (s) => `PEF ${Math.round(s.pef)}%` });
})();
