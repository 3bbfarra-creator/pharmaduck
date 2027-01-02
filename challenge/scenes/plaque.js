/* مشهد «من اللويحة للاحتشاء» (2026-12-05): مقطع طولي بالشريان التاجي.
   build — الـ LDL بيدخل البطانة المتأذية وبيتأكسد، البلاعم بتبلعه وبتصير خلايا رغوية (fatty streak)، والعضلات الملساء
           بتعمل غطاء ليفي فوق قلب دهني: اللويحة بتضيّق الشريان.
   mi    — الغطاء الرقيق بيتمزّق، الصفيحات بتلزق وبتعمل خثرة بتسكّر الشريان، فالعضلة القلبية بعده بتنقص أكسجينها
           (إقفار) وبعد حوالي 20–30 دقيقة بتبلّش تموت (احتشاء). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const TOP = 30, BOT = 76, PX = 84, PW = 40;          // vessel walls · plaque centre and half-width
  const fresh = (key) => P.base({ key, ldl: [], mac: [], foam: 0, capF: 0, grow: key === 'mi' ? 1 : 0, rbc: [], plt: [], clot: 0, rupt: 0, cells: [], spawn: 0, tissue: 1 });
  const plaqueH = (s, x) => { const k = 1 - Math.min(1, Math.abs(x - PX) / PW); return Math.round((k * k * (3 - 2 * k)) * 26 * s.grow); };
  function step(s, dt) {
    const mi = s.key === 'mi';
    if (!mi) {
      if (s.t > 1 && Math.random() < dt * 6 && s.ldl.length < 18) s.ldl.push({ x: P.rnd(PX - 30, PX + 30), y: P.rnd(TOP + 6, BOT - 6), in: 0, ox: 0 });
      s.ldl.forEach((l) => { if (!l.in) { l.y += (BOT - 2 - l.y) * dt * 1.5; if (l.y > BOT - 3) l.in = 1; } else { l.ox = Math.min(1, l.ox + dt * 0.7); } });
      if (s.t > 4 && s.mac.length < 3 && Math.random() < dt * 1.5) s.mac.push({ x: PX - 20 + s.mac.length * 20, y: BOT + 14, ate: 0 });
      s.mac.forEach((m) => { m.y += (BOT + 4 - m.y) * dt * 1.2; const l = s.ldl.find((q) => q.in && q.ox > 0.6 && !q.gone && Math.abs(q.x - m.x) < 16); if (l && Math.random() < dt * 2) { l.gone = 1; m.ate += 1; } });
      s.ldl = s.ldl.filter((l) => !l.gone);
      if (s.t > 6) s.grow = Math.min(1, s.grow + dt * 0.16);
      if (s.t > 9) s.capF = Math.min(1, s.capF + dt * 0.5);
    } else {
      s.capF = 1;
      if (s.t > 2) s.rupt = Math.min(1, s.rupt + dt * 2);
      if (s.t > 3) s.clot = Math.min(1, s.clot + dt * 0.22);
      if (s.rupt && s.plt.length < 30 && Math.random() < dt * 14) s.plt.push({ x: P.rnd(PX - 10, PX + 10), y: P.rnd(TOP + 4, BOT - 30) });
    }
    // blood: slower and fewer past a narrow or blocked spot
    const open = mi ? 1 - s.clot : 1 - s.grow * 0.55;
    s.spawn -= dt;
    if (s.spawn <= 0) { s.spawn = 0.18; s.rbc.push({ x: -4, y: P.rnd(TOP + 6, BOT - 6), v: P.rnd(34, 42) }); }
    s.rbc.forEach((r) => {
      const room = BOT - plaqueH(s, r.x) - TOP;
      if (r.x > PX - PW && r.x < PX) { r.y = Math.min(r.y, BOT - plaqueH(s, r.x) - 4); if (mi && s.clot > 0.85 && r.x > PX - 14) { r.stop = 1; } }
      if (!r.stop) r.x += r.v * dt * (r.x > PX ? Math.max(0.15, open) : 1) * (room < 14 ? 0.7 : 1);
    });
    s.rbc = s.rbc.filter((r) => r.x < W + 4).slice(-60);
    // the muscle after the artery: its oxygen follows the flow
    s.tissue += ((mi ? Math.max(0, 1 - s.clot * 1.15) : 1) - s.tissue) * dt * (mi ? 0.35 : 1);
  }
  function paint(g, s) {
    const mi = s.key === 'mi';
    P.stripes(g, 0, TOP - 6, '#3a1630', '#44193a', 6);
    // the vessel: wall · lumen · wall
    P.stripes(g, BOT + 8, H, '#3a1630', '#44193a', 6);
    P.tissue(g, 0, TOP - 7, W, 7, { cw: 10, ch: 3, fill: '#fbcfe8', edge: '#be185d', nuc: null });
    P.tissue(g, 0, BOT, W, 12, { cw: 12, ch: 5, fill: '#f9a8d4', edge: '#9d174d', nuc: '#a21caf' });
    P.grad(g, 0, TOP, W, BOT, '#7f1d1d', '#4a0f1a');
    // the plaque: fatty core under a fibrous cap
    for (let x = PX - PW; x <= PX + PW; x += 1) {
      const h = plaqueH(s, x); if (!h) continue;
      P.rect(g, x, BOT - h, 1, h, (x * 7) % 5 === 0 ? '#e9c46a' : '#f5d98b'); P.px(g, x, BOT - h, 1, 1, '#a16207');
      if (s.capF > 0 && h > 3) P.rect(g, x, BOT - h, 1, mi ? 2 : Math.ceil(3 * s.capF), '#f1f5f9');
    }
    if (s.grow > 0.3) for (let i = 0; i < 10; i += 1) P.disc(g, PX - 18 + i * 4, BOT - 6 - (i % 3) * 3, 1, '#d4a24c');   // foam cells
    s.ldl.forEach((l) => P.disc(g, l.x, l.y, 1, l.ox > 0.6 ? '#a16207' : '#facc15'));
    s.mac.forEach((m) => { P.body(g, m.x, m.y, 4, m.ate > 1 ? '#fde68a' : '#bfdbfe', m.ate > 1 ? '#a16207' : '#1e40af', '#1e3a8a'); if (m.ate > 1) P.px(g, m.x - 2, m.y + 1, 2, 2, '#fef9c3'); });
    if (mi && s.rupt) { P.line(g, PX - 3, BOT - 26, PX + 3, BOT - 22, '#ef4444', 2); }
    if (mi && s.clot) {   // the clot growing from the tear across the lumen
      const h = Math.round((BOT - 26 - TOP) * s.clot);
      P.rect(g, PX - 8, BOT - 26 - h, 18, h, '#7f1d1d');
      for (let i = 0; i < h; i += 4) P.line(g, PX - 8, BOT - 26 - i, PX + 9, BOT - 28 - i, '#fca5a5');
      s.plt.forEach((p) => P.px(g, p.x, p.y, 2, 2, '#fde68a'));
    }
    s.rbc.forEach((r) => P.rbc(g, r.x, r.y, 3));
    // heart muscle fed by this artery (right side, below)
    for (let x = 128; x < W - 4; x += 8) for (let y = BOT + 16; y < H - 4; y += 7) {
      const k = s.tissue, dead = mi && k < 0.25 && ((x + y) % 3 === 0 || k < 0.1);
      P.cell(g, x, y, 7, 6, dead ? '#57534e' : k > 0.7 ? '#dc2626' : k > 0.35 ? '#b45309' : '#78716c', '#450a0a');
      P.px(g, x + 2, y + 2, 2, 1, dead ? '#44403c' : '#fca5a5');
    }
    P.rect(g, 124, BOT + 12, 2, H - BOT - 12, '#e8a1a1');
  }
  const tags = {
    ldl: { ar: 'الـ LDL بيدخل الجدار', en: 'LDL enters the wall', x: () => PX - 10, y: () => BOT + 2, lx: 40, ly: 108 },
    mac: { ar: 'خلايا رغوية', en: 'Foam cells', x: (s) => (s.mac[1] ? s.mac[1].x : PX), y: () => BOT + 4, lx: 60, ly: 122 },
    plaque: { ar: 'اللويحة', en: 'Plaque', x: () => PX, y: () => BOT - 12, lx: 130, ly: 16 },
    cap: { ar: 'غطاء ليفي', en: 'Fibrous cap', x: () => PX + 6, y: () => BOT - 24, lx: 150, ly: 46 },
    clot: { ar: 'خثرة', en: 'Thrombus', x: () => PX, y: () => TOP + 12, lx: 40, ly: 16 },
    heart: { ar: 'العضلة القلبية', en: 'Myocardium', x: () => 156, y: () => BOT + 30, lx: 70, ly: 116 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    build: { tab: ['تكوّن اللويحة', 'Plaque forms'], end: 14, ev: [cap(0, 'البطانة بتتأذى (ضغط، تدخين، سكر)، والـ LDL بيدخل للجدار وبيتأكسد.', 'Damaged endothelium lets LDL in; it gets oxidized.'), [1.5, 'tag', 'ldl'],
      cap(4.2, 'البلاعم بتبلعه وبتصير خلايا رغوية: هاي البقعة الدهنية.', 'Macrophages eat it → foam cells (fatty streak).'), [5, 'tag', 'mac'],
      cap(7.5, 'اللويحة بتكبر وبتضيّق الشريان، فالدم بيمرّ أقل.', 'The plaque grows and narrows the artery.'), [7.5, 'tag', 'plaque'],
      cap(10.5, 'والعضلات الملساء بتعمل غطاء ليفي فوق القلب الدهني.', 'Smooth muscle builds a fibrous cap over the fatty core.'), [10.5, 'tag', 'cap']] },
    mi: { tab: ['التمزّق والاحتشاء', 'Rupture → MI'], end: 14, ev: [cap(0, 'لويحة هشّة غطاها رقيق.', 'A vulnerable plaque with a thin cap.'), [0.3, 'tag', 'plaque'],
      cap(2, 'الغطاء بيتمزّق، والصفيحات بتلزق وبتعمل خثرة.', 'The cap tears; platelets stick and a clot forms.'), [3, 'tag', 'clot'],
      cap(6, 'الخثرة بتسكّر الشريان، فالعضلة بعدها بتنقص أكسجين: إقفار.', 'The clot blocks the artery → ischemia downstream.'), [6.5, 'tag', 'heart'],
      cap(10, 'وبعد حوالي 20 لـ 30 دقيقة بتبلّش الخلايا تموت: احتشاء.', 'After ~20–30 minutes the cells start to die: infarction.')] },
  };
  S.def('plaque', { dive: 'body:heart', title: 'من اللويحة للاحتشاء', W, H, order: ['build', 'mi'], scenes, tags, fresh, step, paint });
})();
