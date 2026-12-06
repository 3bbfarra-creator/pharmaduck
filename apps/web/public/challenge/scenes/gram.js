/* مشهد «صبغة غرام» (2026-12-05): خليتين جنب بعض — موجبة غرام (ببتيدوغليكان سميك) وسالبة غرام (ببتيدوغليكان
   رقيق + غشاء خارجي). الخطوات: 1 كريستال فيوليت (الكل بنفسجي) · 2 اليود مثبّت (معقّد CV–I) · 3 الكحول بيزيل اللون
   (السالبة بتفقده لأن جدارها رقيق وغشاها الخارجي بيذوب؛ الموجبة بتحبسه) · 4 السافرانين (السالبة بتصير زهري/أحمر). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CELLS = [{ x: 52, pos: 1 }, { x: 140, pos: 0 }];
  const STEP = [['كريستال فيوليت', 'Crystal violet'], ['اليود', 'Iodine (mordant)'], ['الكحول', 'Decolorizer'], ['السافرانين', 'Safranin']];
  const fresh = (key) => P.base({ key, st: -1, drops: [], col: CELLS.map(() => [200, 200, 205]), wash: 0 });
  const PURPLE = [109, 40, 217], PINK = [236, 72, 153], CLEAR = [226, 232, 240];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, k))));
  function step(s, dt) {
    const st = s.t < 1 ? -1 : s.t < 3.5 ? 0 : s.t < 6 ? 1 : s.t < 9.5 ? 2 : 3;
    if (st !== s.st) { s.st = st; if (st >= 0) for (let i = 0; i < 26; i += 1) s.drops.push({ x: P.rnd(20, 172), y: P.rnd(-30, 0), st, vy: P.rnd(40, 60) }); }
    s.drops.forEach((d) => { d.y += d.vy * dt; }); s.drops = s.drops.filter((d) => d.y < 90);
    CELLS.forEach((c, i) => {
      let want = s.col[i];
      if (st === 0) want = PURPLE;
      if (st === 1) want = mix(PURPLE, [76, 29, 149], 1);                     // CV–I complex: deeper
      if (st === 2) want = c.pos ? [76, 29, 149] : CLEAR;                    // alcohol: only the thin wall loses it
      if (st === 3) want = c.pos ? [76, 29, 149] : PINK;
      s.col[i] = mix(s.col[i], want, dt * 1.6);
    });
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#1a2430', '#1e2a37', 6);
    P.rect(g, 6, 95, W - 12, 6, '#94a3b8'); P.rect(g, 6, 96, W - 12, 4, '#e2e8f0'); P.rect(g, 8, 96, W - 40, 1, '#ffffff');   // the slide
    CELLS.forEach((c, i) => {
      const [r, gg, b] = s.col[i], fill = `rgb(${r},${gg},${b})`;
      const y = 66;
      // wall: thick peptidoglycan for Gram+, thin + outer membrane for Gram−
      if (c.pos) { P.rect(g, c.x - 30, y - 18, 60, 36, '#a16207'); for (let k = 0; k < 6; k += 1) P.rect(g, c.x - 30, y - 18 + k * 6, 60, 1, '#ca8a04'); P.rect(g, c.x - 26, y - 14, 52, 28, fill); }
      else { P.rect(g, c.x - 30, y - 18, 60, 36, '#94a3b8'); P.rect(g, c.x - 28, y - 16, 56, 32, '#a16207'); P.rect(g, c.x - 27, y - 15, 54, 30, fill); if (s.st >= 2) for (let k = 0; k < 6; k += 1) P.px(g, c.x - 30 + k * 11, y - 18, 3, 1, '#1a2430'); }
      P.disc(g, c.x - 8, y - 2, 3, `rgba(0,0,0,.25)`); P.disc(g, c.x + 9, y + 4, 2, 'rgba(0,0,0,.25)');
    });
    const DC = ['#7c3aed', '#a16207', '#e2e8f0', '#ec4899'];
    s.drops.forEach((d) => P.rect(g, d.x, d.y, 2, 4, DC[d.st]));
    for (let k = 0; k < 4; k += 1) P.rect(g, 8 + k * 14, 112, 10, 8, k <= s.st ? DC[k] : 'rgba(255,255,255,.12)');
  }
  const tags = {
    gp: { ar: 'موجبة غرام', en: 'Gram-positive', always: true, x: () => 52, y: () => 36 },
    gn: { ar: 'سالبة غرام', en: 'Gram-negative', always: true, x: () => 140, y: () => 36 },
    thick: { ar: 'ببتيدوغليكان سميك', en: 'Thick peptidoglycan', x: () => 24, y: () => 60, lx: 40, ly: 112 },
    om: { ar: 'غشاء خارجي + جدار رقيق', en: 'Outer membrane · thin wall', x: () => 168, y: () => 50, lx: 140, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    stain: { tab: ['خطوات الصبغة', 'The 4 steps'], end: 13, ev: [cap(0, 'خليتين: الموجبة جدارها ببتيدوغليكان سميك، والسالبة رقيق ومعه غشاء خارجي.', 'Gram+: thick peptidoglycan. Gram−: thin wall + outer membrane.'), [0.2, 'tag', 'thick'], [0.6, 'tag', 'om'],
      cap(1, '١. كريستال فيوليت: الكل بيصير بنفسجي.', '1. Crystal violet: everything turns purple.'),
      cap(3.5, '٢. اليود: بيثبّت الصبغة بمعقّد كبير.', '2. Iodine: locks the dye in a big complex.'),
      cap(6, '٣. الكحول: السالبة بتفقد اللون، والموجبة بتحبسه بجدارها السميك.', '3. Alcohol: Gram− loses the colour; Gram+ keeps it.'),
      cap(9.5, '٤. السافرانين: السالبة بتصير زهري، والموجبة بتضل بنفسجي.', '4. Safranin: Gram− turns pink; Gram+ stays purple.')] },
  };
  S.def('gram', { dive: 'dish', title: 'صبغة غرام', W, H, order: ['stain'], scenes, tags, fresh, step, paint });
})();
