/* مشهد «جهاز توصيل سمّ الأفعى» (2026-12-11), for tox-data.js (classes chapter, section 4):
   venom — رأس أفعى بالمقطع: غدة السمّ ورا العين، قناة بتوصل للناب، وناب مجوّف مطوي على سقف الفم.
           وقت العضّ الناب بينفرد، العضلة بتعصر الغدة، والسمّ بينزل بالقناة وبينحقن بالنسيج.
           والسمّ كوكتيل إنزيمات وبروتينات غير إنزيمية بتشلّ الفريسة وبتبلّش تهضمها.
   من شرائح 76 و79. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const GX = 62, GY = 42, FX = 128, FY = 70;      // gland centre, fang tip hinge

  const fresh = (key) => P.base({ key, open: 0, squeeze: 0, flow: [], inject: 0, spread: 0, spawn: 0 });

  function step(s, dt) {
    const t = s.t;
    if (t > 4.5) s.open = Math.min(1, s.open + dt * 0.9);           // fang swings down
    if (t > 6.4) s.squeeze = 0.5 + 0.5 * Math.sin((t - 6.4) * 5);   // muscle squeezes the gland
    if (t > 6.6) {
      s.spawn += dt * 9;
      while (s.spawn > 1) { s.spawn -= 1; s.flow.push({ p: 0, k: Math.floor(Math.random() * 3) }); }
    }
    s.flow.forEach((f) => { f.p += dt * 0.55; if (f.p > 1) { f.dead = 1; s.inject = Math.min(1, s.inject + 0.03); } });
    s.flow = s.flow.filter((f) => !f.dead);
    if (s.inject > 0.1) s.spread = Math.min(1, s.spread + dt * 0.22);
  }

  // the duct path: gland → along the jaw → down the fang
  function duct(p, s) {
    const a = { x: GX + 10, y: GY + 4 }, b = { x: 104, y: 52 }, c = { x: FX, y: FY - 10 };
    const tip = { x: FX + s.open * 10, y: FY + 14 + s.open * 22 };
    if (p < 0.4) { const k = p / 0.4; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
    if (p < 0.65) { const k = (p - 0.4) / 0.25; return { x: b.x + (c.x - b.x) * k, y: b.y + (c.y - b.y) * k }; }
    const k = (p - 0.65) / 0.35; return { x: c.x + (tip.x - c.x) * k, y: c.y + (tip.y - c.y) * k };
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#1b2414', '#23301a', 6);
    // the snake head in profile
    P.blob(g, 74, 52, 56, 30, '#4d7c0f', '#1a2e05', '#a3e635');
    P.blob(g, 74, 50, 52, 26, '#65a30d', '#365314');
    for (let x = 28; x < 124; x += 9) for (let y = 34; y < 66; y += 7) P.px(g, x + (y % 14 ? 4 : 0), y, 4, 3, 'rgba(26,46,5,.3)');  // scales
    P.blob(g, 50, 40, 6, 5, '#fde047', '#713f12', '#fef9c3'); P.px(g, 49, 38, 2, 5, '#1c1917');                                      // eye
    // upper jaw and the roof of the mouth
    P.line(g, 96, 62, 142, 72, '#365314', 2);
    P.blob(g, 150, 74, 14, 10, '#4d7c0f', '#1a2e05', '#a3e635');
    // the venom gland behind the eye, squeezed by muscle
    const gr = 14 - s.squeeze * 2;
    P.blob(g, GX, GY, gr + 4, gr, '#a16207', '#422006', '#fcd34d');
    P.blob(g, GX, GY, gr, gr - 3, P.mix('#ca8a04', '#eab308', s.squeeze), '#854d0e');
    if (s.squeeze > 0.4) { P.px(g, GX - 16, GY - 8, 6, 2, '#f87171'); P.px(g, GX - 16, GY + 6, 6, 2, '#f87171'); }
    // the duct, drawn as a thin tube
    for (let p = 0; p <= 1; p += 0.02) { const q = duct(p, s); P.px(g, q.x, q.y, 2, 2, 'rgba(250,204,21,.25)'); }
    // the fang: folded until the strike
    const tipx = FX + s.open * 10, tipy = FY + 14 + s.open * 22;
    P.line(g, FX, FY - 8, tipx, tipy, '#f5f5f4', 3);
    P.line(g, FX + 1, FY - 8, tipx + 1, tipy, '#d6d3d1', 1);
    P.blob(g, FX, FY - 8, 4, 4, '#fafaf9', '#78716c');
    // venom moving down the duct
    s.flow.forEach((f) => { const q = duct(f.p, s); P.mol(g, q.x, q.y, ['#facc15', '#fb923c', '#a3e635'][f.k], { r: 1.5 }); });
    // the prey tissue below, taking the injection
    P.tissue(g, 96, 112, 96, 20, { cw: 12, ch: 8, fill: P.mix('#f9c6d3', '#c084fc', s.spread * 0.5), edge: '#9d4b6a' });
    if (s.inject > 0) { P.glow(g, tipx, tipy + 6, 10 + s.spread * 26, '250,204,21', 0.3);
      for (let i = 0; i < Math.round(s.spread * 10); i += 1) P.px(g, tipx - 30 + i * 7, 116 + ((s.t * 7 + i * 5) % 12), 2, 2, 'rgba(250,204,21,.65)'); }
    // the venom as a cocktail: three kinds of component
    if (s.t > 11) for (let i = 0; i < 3; i += 1) P.mol(g, 16 + i * 12, 118, ['#facc15', '#fb923c', '#a3e635'][i], { r: 3 });
  }

  const tags = {
    gland: { ar: 'غدة السمّ ورا العين', en: 'Venom gland behind the eye', x: () => GX, y: () => GY, lx: 34, ly: 12 },
    duct: { ar: 'قناة السمّ', en: 'Venom duct', x: () => 104, y: () => 52, lx: 96, ly: 32 },
    fold: { ar: 'الناب مطوي على سقف الفم', en: 'Fang folded against the palate', x: () => FX, y: () => FY, lx: 158, ly: 52 },
    fang: { ar: 'ناب مجوّف بينفرد', en: 'A hollow fang swings down', x: () => FX + 8, y: () => FY + 24, lx: 158, ly: 72 },
    sq: { ar: 'العضلة بتعصر الغدة', en: 'Muscle squeezes the gland', x: () => GX - 14, y: () => GY, lx: 34, ly: 52 },
    inj: { ar: 'بينحقن بنسيج الفريسة', en: 'Injected into the prey', x: () => FX + 10, y: () => 112, lx: 96, ly: 112 },
    mix: { ar: 'كوكتيل إنزيمات وبروتينات', en: 'A cocktail of enzymes and proteins', x: () => 28, y: () => 118, lx: 34, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    venom: { tab: ['الناب والغدة', 'Fang and gland'], end: 16, ev: [
      cap(0, 'رأس أفعى بالمقطع، وغدة السمّ ورا العين.', 'A snake head in profile, with the venom gland behind the eye.'), [0.5, 'tag', 'gland'],
      cap(2, 'من الغدة بتطلع قناة بتمشي للفك العلوي.', 'A duct leaves the gland and runs forward in the upper jaw.'), [2.2, 'tag', 'duct'],
      cap(3.4, 'والناب مجوّف ومطوي على سقف الفم وقت الراحة.', 'The fang is hollow and folded against the palate at rest.'), [3.6, 'tag', 'fold'],
      cap(4.8, 'وقت العضّ بينفرد الناب.', 'At the strike the fang swings down.'), [5.2, 'tag', 'fang'],
      cap(6.6, 'العضلة بتعصر الغدة، فالسمّ بينزل بالقناة.', 'Muscle squeezes the gland and venom runs down the duct.'), [6.8, 'tag', 'sq'],
      cap(9, 'وبينحقن مباشرة بنسيج الفريسة — ولهيك اسمه venom مش poison.', 'It is injected straight into the prey — that is why it is venom, not poison.'), [9.2, 'tag', 'inj'],
      cap(11.4, 'والسمّ كوكتيل إنزيمات وبروتينات غير إنزيمية.', 'The venom is a cocktail of enzymes and non-enzymatic proteins.'), [11.6, 'tag', 'mix'],
      cap(13.6, 'بتشلّ الفريسة وبتبلّش تهضمها بنفس الوقت.', 'They immobilize the prey and begin digesting it at the same time.')] },
  };
  S.def('venom', { dive: 'people', title: 'سمّ الأفعى', W, H, order: ['venom'], scenes, tags, fresh, step, paint });
})();
