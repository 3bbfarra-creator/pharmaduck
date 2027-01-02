/* مشهد «التخثّر ومضادات التخثّر» (2026-12-05): جرح بجدار الوعاء بيكشف العامل النسيجي، فبيشتغل الشلال مختصراً:
   VIIa → Xa → الثرومبين (IIa) → الفيبرين، وخيوط الفيبرين بتمسك الكريات الحمرا فوق سدادة الصفيحات.
   الهيبارين بيقوّي مضاد الثرومبين (antithrombin) اللي بيوقف الثرومبين والعامل Xa بسرعة.
   الوارفارين بيمنع إعادة تفعيل فيتامين K بالكبد، فبتقل العوامل II وVII وIX وX، وتأثيره بيحتاج أيام. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const WALL = 96, CUT = [78, 118];                 // the wall's top · the injured stretch
  const NODES = [['VIIa', 24], ['Xa', 66], ['IIa', 108], ['Fb', 150]];
  const MODE = {
    normal: { lvl: [1, 1, 1, 1], block: [] },
    hep: { lvl: [1, 1, 1, 1], block: [1, 2] },                 // antithrombin + heparin catch Xa and thrombin
    warf: { lvl: [0.35, 0.35, 0.35, 1], block: [] },           // fewer vitamin-K factors (VII, X, II; IX too)
  };
  const fresh = (key) => P.base({ key, m: MODE[key], on: [0, 0, 0, 0], fib: [], rbc: [], plt: [], spawn: 0, thr: 0, at: [] });
  function step(s, dt) {
    const m = s.m, t = s.t;
    // the cascade switches on one step after another, each as strong as its factor level allows
    for (let i = 0; i < 4; i += 1) {
      const start = 1 + i * 1.3, want = t > start ? (i ? Math.min(s.on[i - 1], m.lvl[i]) : m.lvl[0]) * (m.block.includes(i) && t > 3 ? 0.12 : 1) : 0;
      s.on[i] += (want - s.on[i]) * Math.min(1, dt * 1.5);
    }
    // antithrombin molecules flying to Xa and thrombin
    if (m.block.length && t > 2.6 && s.at.length < 6 && Math.random() < dt * 3) { const n = m.block[s.at.length % 2]; s.at.push({ x: P.rnd(20, 170), y: 60, tx: NODES[n][1], ty: 14, life: 0 }); }
    s.at.forEach((a) => { a.life += dt; a.x += (a.tx - a.x) * Math.min(1, dt * 2.5); a.y += (a.ty - a.y) * Math.min(1, dt * 2.5); });
    // fibrin threads grow with the thrombin made
    s.thr += s.on[2] * dt;
    while (s.fib.length < Math.min(26, Math.floor(s.thr * 5))) {
      const x0 = P.rnd(CUT[0] - 4, CUT[1] + 4), y0 = P.rnd(WALL - 26, WALL - 2);
      s.fib.push({ x0, y0, x1: x0 + P.rnd(-16, 16), y1: y0 + P.rnd(-8, 8), g: 0 });
    }
    s.fib.forEach((f) => { f.g = Math.min(1, f.g + dt * 1.2); });
    // platelets settle on the cut from the start
    if (s.plt.length < 14 && Math.random() < dt * 6) s.plt.push({ x: P.rnd(CUT[0], CUT[1]), y: WALL - P.rnd(1, 8) });
    // red cells flow; with threads in place some get caught
    s.spawn -= dt;
    if (s.spawn <= 0) { s.spawn = 0.25; s.rbc.push({ x: -4, y: P.rnd(34, WALL - 6), v: P.rnd(26, 36), caught: 0 }); }
    const net = s.fib.filter((f) => f.g > 0.8).length;
    s.rbc.forEach((r) => {
      if (r.caught) return;
      r.x += r.v * dt;
      if (r.x > CUT[0] && r.x < CUT[1] && r.y > WALL - 26 && Math.random() < dt * net * 0.25) r.caught = 1;
    });
    s.rbc = s.rbc.filter((r) => r.x < W + 6);
  }
  function paint(g, s) {
    const m = s.m;
    P.stripes(g, 0, 26, '#17202e', '#1b2535', 6);
    // the cascade
    NODES.forEach(([, x], i) => {
      const v = s.on[i], c = i === 3 ? `rgba(250,204,21,${0.25 + v * 0.75})` : `rgba(56,189,248,${0.25 + v * 0.75})`;
      P.rect(g, x - 9, 8, 18, 12, c);
      if (i < 3) { for (let k = 0; k < 18; k += 3) P.px(g, x + 11 + k, 14, 2, 1, v > 0.4 ? '#e2e8f0' : '#475569'); P.px(g, x + 29, 13, 1, 3, '#e2e8f0'); }
      if (m.block.includes(i) && s.t > 3) { P.line(g, x - 8, 7, x + 8, 20, '#ef4444', 2); }
    });
    s.at.forEach((a) => { P.blob(g, a.x, a.y, 3, 3, '#818cf8', '#312e81', '#e0e7ff'); P.px(g, a.x + 2, a.y - 3, 4, 2, '#c4b5fd'); });
    // the vessel
    P.stripes(g, 26, WALL, '#4a0f1a', '#560f1e', 8);
    for (let x = 0; x < W; x += 8) { if (x + 8 > CUT[0] && x < CUT[1]) continue; P.cell(g, x, WALL, 8, 7, '#fbcfe8', '#be185d', '#a21caf'); }
    P.rect(g, CUT[0], WALL + 2, CUT[1] - CUT[0], 4, '#f59e0b');   // tissue factor exposed in the cut
    P.stripes(g, WALL + 6, H, '#3a1630', '#44193a', 6);
    // warfarin: the liver making fewer factors
    if (s.key === 'warf') { P.rect(g, 6, WALL + 12, 30, 16, '#7c2d12'); P.rect(g, 8, WALL + 14, 26, 12, '#9a3412'); P.px(g, 38, WALL + 18, 4, 2, s.t % 1 < 0.5 ? '#fde68a' : '#92400e'); }
    s.plt.forEach((p) => { P.px(g, p.x - 1, p.y, 3, 1, '#fde68a'); P.px(g, p.x, p.y - 1, 1, 3, '#fde68a'); P.px(g, p.x, p.y, 1, 1, '#a16207'); });
    s.rbc.forEach((r) => P.rbc(g, r.x, r.y, 3));
    s.fib.forEach((f) => { const x1 = P.lerp(f.x0, f.x1, f.g), y1 = P.lerp(f.y0, f.y1, f.g); P.line(g, f.x0, f.y0, x1, y1, '#fef08a'); });
  }
  const node = (i, ar, en) => ({ ar, en, always: true, x: () => NODES[i][1], y: () => 31 });
  const tags = {
    n0: node(0, 'العامل VIIa', 'VIIa'), n1: node(1, 'العامل Xa', 'Xa'), n2: node(2, 'الثرومبين', 'Thrombin (IIa)'), n3: node(3, 'الفيبرين', 'Fibrin'),
    cut: { ar: 'الجرح', en: 'Injury · tissue factor', x: () => 98, y: () => WALL + 4, lx: 140, ly: 122 },
    fib: { ar: 'شبكة الفيبرين', en: 'Fibrin mesh', x: () => 98, y: () => WALL - 14, lx: 150, ly: 52 },
    at: { ar: 'مضاد الثرومبين + هيبارين', en: 'Antithrombin + heparin', x: (s) => (s.at[0] ? s.at[0].x : 66), y: (s) => (s.at[0] ? s.at[0].y : 40), lx: 120, ly: 56 },
    liver: { ar: 'الكبد', en: 'Liver', x: () => 20, y: () => WALL + 20, lx: 60, ly: 124 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    normal: { tab: ['التخثّر', 'Clotting'], end: 10, ev: [cap(0, 'جرح بجدار الوعاء بيكشف العامل النسيجي، والصفيحات بتلزق.', 'An injury exposes tissue factor; platelets stick.'), [0.3, 'tag', 'cut'],
      cap(2.4, 'الشلال بيشتغل: VIIa ← Xa ← الثرومبين.', 'The cascade runs: VIIa → Xa → thrombin.'),
      cap(5.2, 'الثرومبين بيحوّل الفيبرينوجين لخيوط فيبرين بتمسك الكريات الحمرا.', 'Thrombin turns fibrinogen into fibrin that traps red cells.'), [5.4, 'tag', 'fib']] },
    hep: { tab: ['الهيبارين', 'Heparin'], end: 10, ev: [cap(0, 'نفس الجرح، بس المريض واخد هيبارين.', 'Same injury, on heparin.'),
      cap(2.8, 'الهيبارين بيسرّع مضاد الثرومبين، فبيوقف الثرومبين والعامل Xa.', 'Heparin speeds antithrombin, which stops thrombin and Xa.'), [3, 'tag', 'at'],
      cap(6.2, 'فخيوط الفيبرين قليلة والجلطة ما بتتكوّن، وتأثيره فوري.', 'Little fibrin forms; the effect is immediate.'), [6.4, 'tag', 'fib']] },
    warf: { tab: ['الوارفارين', 'Warfarin'], end: 10, ev: [cap(0, 'الوارفارين بيمنع إعادة تفعيل فيتامين K بالكبد.', 'Warfarin blocks vitamin K recycling in the liver.'), [0.3, 'tag', 'liver'],
      cap(3, 'فالكبد بيعمل عوامل II وVII وIX وX أقل.', 'So the liver makes less II, VII, IX and X.'),
      cap(6, 'الشلال أضعف والجلطة أصغر؛ بياخد أيام ليشتغل وبنتابعه بالـ INR.', 'A weaker cascade; it takes days, monitored by INR.'), [6.2, 'tag', 'fib']] },
  };
  S.def('coag', { dive: 'body:vessel', title: 'التخثّر ومضادات التخثّر', W, H, order: ['normal', 'hep', 'warf'], scenes, tags, fresh, step, paint });
})();
