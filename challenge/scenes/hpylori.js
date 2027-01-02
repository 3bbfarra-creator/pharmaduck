/* مشهد «جرثومة المعدة» (2026-12-08), for pharmacotherapy-data.js (PUD chapter):
   urease — H. pylori, a gram-negative spiral rod with sheathed flagella, swims fast through the mucus; its urease breaks
            urea into ammonia, which raises the pH around it; it holds on to the epithelium (BabA on Lewis b) and its
            toxins (vacA, cagA) start a chronic gastritis (228–233).
   ubt    — the urea breath test: the patient swallows urea with a labelled carbon; the bacterium's urease splits it, the
            labelled CO₂ goes into the blood and is breathed out within minutes (245–246).
   triple — eradication: a PPI with two antibiotics for 14 days (omeprazole + clarithromycin + amoxicillin or
            metronidazole), then the PPI for 4–6 weeks; if it fails, the bismuth quadruple (264, 267–269). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MUC = [52, 96], EPI = 96;
  const bugs = (k) => Array.from({ length: k === 'urease' ? 1 : 3 }, (_, i) => ({ x: k === 'urease' ? 40 : 40 + i * 50, y: k === 'urease' ? 30 : 84, a: Math.PI / 2.6, alive: 1, k: 0 }));
  const fresh = (key) => P.base({ key, hpk: key, hp: bugs(key), urea: [], nh3: [], inf: 0, wbc: [], co2: [], ppi: 0, ab: [], dead: 0, ph: 2 });

  function spiral(g, x, y, t, o = {}) {
    const c = o.c || '#a3e635', e = o.e || '#365314', a = o.a || 0, dx = Math.cos(a), dy = Math.sin(a);
    for (let k = -6; k <= 6; k += 1) {
      const w = Math.sin(k * 0.9 + t * 8) * 2, px = x + dx * k - dy * w, py = y + dy * k + dx * w;
      P.disc(g, Math.round(px), Math.round(py), 2, e); P.disc(g, Math.round(px), Math.round(py), 1, c);
    }
    for (let f = 0; f < 3; f += 1) for (let k = 0; k < 6; k += 1) P.px(g, x - dx * (8 + k) + (f - 1) * 2 * dy + Math.sin(t * 10 + k + f) * dy, y - dy * (8 + k) - (f - 1) * 2 * dx, 1, 1, '#d9f99d');
  }

  function step(s, dt) {
    const t = s.t, k = s.key;
    if (s.hpk !== k) { s.hp = bugs(k); s.hpk = k; }
    if (k === 'urease') {
      const b = s.hp[0];
      if (t < 5) { b.x += (96 - b.x) * dt * 0.5; b.y += (EPI - 8 - b.y) * dt * 0.5; }
      if (t > 1.5 && s.urea.length < 16 && Math.random() < dt * 6) s.urea.push({ x: P.rnd(10, 182), y: P.rnd(56, 90), k: 0 });
      s.urea.forEach((u) => { const d = Math.hypot(u.x - b.x, u.y - b.y); if (d < 30) { u.x += (b.x - u.x) * dt * 1.5; u.y += (b.y - u.y) * dt * 1.5; } if (d < 6 && !u.k) { u.k = 1; for (let n = 0; n < 2; n += 1) s.nh3.push({ x: b.x, y: b.y, vx: P.rnd(-14, 14), vy: P.rnd(-14, 14), life: 3 }); } });
      s.urea = s.urea.filter((u) => !u.k);
      s.nh3.forEach((n) => { n.x += n.vx * dt; n.y += n.vy * dt; n.vx *= 0.95; n.vy *= 0.95; n.life -= dt * 0.5; });
      s.nh3 = s.nh3.filter((n) => n.life > 0);
      if (t > 7.5) s.inf = Math.min(1, s.inf + dt * 0.3);
      if (t > 8.5 && s.wbc.length < 4 && Math.random() < dt * 2) s.wbc.push({ x: 70 + s.wbc.length * 18, y: 136, ty: 112 });
      s.wbc.forEach((w) => { w.y += (w.ty - w.y) * dt * 1.5; });
    } else if (k === 'ubt') {
      const b = s.hp[1];
      if (t > 1 && s.urea.length < 10 && Math.random() < dt * 6) s.urea.push({ x: 70 + P.rnd(-20, 20), y: 30, k: 0 });
      s.urea.forEach((u) => { if (!u.k) { u.x += (b.x - u.x) * dt * 1.2; u.y += (b.y - u.y) * dt * 1.2; if (Math.hypot(u.x - b.x, u.y - b.y) < 6) { u.k = 1; s.co2.push({ ph: 0, x: b.x, y: b.y }); } } });
      s.urea = s.urea.filter((u) => !u.k);
      // the CO₂ path: stomach wall → blood (right) → lungs (top right) → out of the mouth
      s.co2.forEach((c) => { c.ph += dt * 0.35; const pts = [[c.x, c.y], [150, 110], [164, 48], [176, 18], [196, 6]]; const f = Math.min(3.999, c.ph * 4), i = Math.floor(f), q = f - i; c.px = P.lerp(pts[i][0], pts[i + 1][0], q); c.py = P.lerp(pts[i][1], pts[i + 1][1], q); });
      s.co2 = s.co2.filter((c) => c.ph < 1);
    } else {
      if (t > 1) s.ppi = Math.min(1, s.ppi + dt * 0.4);
      s.ph = 2 + s.ppi * 4;
      if (t > 4 && s.ab.length < 18 && Math.random() < dt * 8) s.ab.push({ x: P.rnd(10, 182), y: 40, c: Math.random() < 0.5 ? '#f472b6' : '#facc15', tgt: Math.floor(Math.random() * 3) });
      s.ab.forEach((a) => { const b = s.hp[a.tgt]; a.x += (b.x - a.x) * dt * 1.3; a.y += (b.y - a.y) * dt * 1.3; });
      s.hp.forEach((b, i) => { if (b.alive && t > 7 + i * 0.8) { b.alive = 0; b.k = 0; } if (!b.alive) b.k += dt; });
      s.ab = s.ab.filter((a) => s.hp[a.tgt].alive);
    }
    s.hp.forEach((b) => { if (b.alive && k !== 'urease') b.x += Math.sin(t * 2 + b.y) * 4 * dt; });
  }

  function layers(g, s, acid) {
    P.rect(g, 0, 0, W, MUC[0], P.mix('#7f1d1d', '#1e3a8a', acid));            // the acid lumen
    for (let i = 0; i < 10; i += 1) P.px(g, (i * 37 + s.t * 10) % W, 8 + (i * 13) % 36, 2, 2, acid > 0.5 ? '#93c5fd' : '#fca5a5');
    P.rect(g, 0, MUC[0], W, MUC[1] - MUC[0], 'rgba(226,232,240,.35)');           // the mucus layer
    for (let x = 0; x < W; x += 9) P.px(g, x, MUC[0] + ((x * 7) % 40), 4, 1, 'rgba(255,255,255,.25)');
    for (let x = 0; x < W; x += 16) P.cell(g, x + 1, EPI, 14, 22, P.mix('#fbcfe8', '#fb7185', s.inf), '#9d174d', '#a855f7');
    P.rect(g, 0, EPI + 22, W, H - EPI - 22, '#4c0519');
    if (s.inf) P.glow(g, 96, EPI + 10, 60, '244,63,94', 0.3 * s.inf);
  }

  function paint(g, s) {
    const k = s.key;
    if (k === 'ubt') {
      layers(g, s, 0);
      P.rect(g, 140, 0, 52, H, '#1f1625');
      for (let y = 0; y < H; y += 1) P.px(g, 146, y, 10, 1, y % 6 ? '#9f1239' : '#be123c');
      P.blob(g, 172, 50, 12, 18, '#fda4af', '#9f1239');      // lung
      P.blob(g, 180, 12, 8, 6, '#fcd5b5', '#9a6b4f');        // mouth
      s.hp.forEach((b, i) => spiral(g, b.x, b.y, s.t + i, { a: b.a }));
      s.urea.forEach((u) => { P.mol(g, u.x, u.y, '#e5e7eb', { r: 1 }); P.px(g, u.x + 2, u.y - 2, 1, 1, '#facc15'); });
      s.co2.forEach((c) => { if (c.px == null) return; P.glow(g, c.px, c.py, 4, '250,204,21', 0.6); P.mol(g, c.px, c.py, '#facc15', { r: 1 }); });
      return;
    }
    layers(g, s, k === 'triple' ? s.ppi : 0);
    if (k === 'urease') {
      const b = s.hp[0];
      s.nh3.forEach((n) => P.glow(g, n.x, n.y, 8, '125,211,252', 0.35 * Math.min(1, n.life)));
      if (s.t > 2.5) P.glow(g, b.x, b.y, 22, '125,211,252', 0.28);
      s.urea.forEach((u) => P.mol(g, u.x, u.y, '#e5e7eb', { r: 1 }));
      spiral(g, b.x, b.y, s.t, { a: b.a });
      s.wbc.forEach((w) => P.wbc(g, w.x, w.y, 5));
      return;
    }
    // triple
    for (let x = 6; x < W; x += 32) {                                          // proton pumps on the lining cells, and their H⁺
      P.rect(g, x, EPI - 1, 6, 3, s.ppi > 0.5 ? '#64748b' : '#fbbf24');
      if (s.ppi < 0.6) for (let i = 0; i < 3; i += 1) { const y = EPI - 4 - ((s.t * 24 + i * 30 + x) % 90); P.px(g, x + 2, y, 2, 2, '#fde047'); }
    }
    s.ab.forEach((a) => P.mol(g, a.x, a.y, a.c, { r: 1 }));
    s.hp.forEach((b, i) => {
      if (b.alive) spiral(g, b.x, b.y, s.t + i, { a: b.a });
      else if (b.k < 1.5) { g.globalAlpha = Math.max(0, 1 - b.k / 1.5); spiral(g, b.x, b.y, 0, { a: b.a, c: '#78716c', e: '#292524' }); g.globalAlpha = 1; for (let n = 0; n < 6; n += 1) P.px(g, b.x + Math.cos(n) * b.k * 8, b.y + Math.sin(n) * b.k * 8, 1, 1, '#a8a29e'); }
    });
  }

  const hb = (s, i) => s.hp[i] || { x: 96, y: 70 };
  const tags = {
    acid: { ar: 'حمض المعدة', en: 'Gastric acid', x: () => 160, y: () => 26, lx: 160, ly: 15 },
    swim: { ar: 'حلزونية بأسواط: سريعة بالمخاط', en: 'Spiral, flagella: fast in mucus', x: (s) => hb(s, 0).x, y: (s) => hb(s, 0).y, lx: 70, ly: 15 },
    ure: { ar: 'Urease: يوريا ← أمونيا', en: 'Urease: urea → ammonia', x: (s) => hb(s, 0).x + 10, y: (s) => hb(s, 0).y - 6, lx: 150, ly: 40 },
    ph: { ar: 'غيمة متعادلة حواليها', en: 'A neutral cloud around it', x: (s) => hb(s, 0).x - 16, y: (s) => hb(s, 0).y, lx: 40, ly: 40 },
    gast: { ar: 'سموم vacA وcagA: التهاب مزمن', en: 'vacA, cagA: chronic gastritis', x: () => 96, y: () => EPI + 12, lx: 96, ly: 126 },
    drink: { ar: 'يوريا بكربون معلّم', en: 'Urea with labelled carbon', x: (s) => (s.urea[0] ? s.urea[0].x : 70), y: (s) => (s.urea[0] ? s.urea[0].y : 30), lx: 60, ly: 15 },
    split: { ar: 'الـ urease بيكسّرها', en: 'Urease splits it', x: (s) => hb(s, 1).x, y: (s) => hb(s, 1).y, lx: 90, ly: 120 },
    out: { ar: 'CO₂ معلّم بيطلع بالنفس', en: 'Labelled CO₂ is breathed out', x: () => 176, y: () => 18, lx: 120, ly: 30 },
    ppi: { ar: 'PPI بيوقف المضخّات: الحمض بيقلّ', en: 'PPI stops the pumps: less acid', x: () => 38, y: () => EPI, lx: 96, ly: 15 },
    ab: { ar: 'Clarithromycin + amoxicillin', en: 'Two antibiotics', x: (s) => (s.ab[0] ? s.ab[0].x : 90), y: (s) => (s.ab[0] ? s.ab[0].y : 60), lx: 140, ly: 34 },
    gone: { ar: '14 يوم، وبعدها PPI لـ 4–6 أسابيع', en: '14 days, then PPI 4–6 weeks', x: () => 90, y: () => 84, lx: 96, ly: 126 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    urease: { tab: ['كيف بتعيش؟', 'How it survives'], end: 12, ev: [
      cap(0, 'H. pylori: عصية حلزونية سالبة الغرام، بأسواط سريعة بالمخاط.', 'H. pylori: a gram-negative spiral rod, flagella make it fast in mucus.'), [0.4, 'tag', 'acid'], [1, 'tag', 'swim'],
      cap(2.6, 'الـ urease بيكسّر اليوريا لأمونيا…', 'Its urease breaks urea into ammonia…'), [3, 'tag', 'ure'],
      cap(4.8, '…والأمونيا بترفع الـ pH حواليها، فالحمض ما بيأذيها.', '…which raises the pH around it, so the acid cannot harm it.'), [5.2, 'tag', 'ph'],
      cap(7.4, 'بتلزق بالظهارة وسمومها بتعمل التهاب معدة مزمن.', 'It holds on to the epithelium; its toxins cause chronic gastritis.'), [8, 'tag', 'gast']] },
    ubt: { tab: ['فحص النَّفَس', 'Breath test'], end: 12, ev: [
      cap(0, 'المريض بيشرب يوريا بكربون معلّم.', 'The patient swallows urea with a labelled carbon.'), [1.4, 'tag', 'drink'],
      cap(3, 'إذا الجرثومة موجودة، الـ urease تبعها بيكسّر اليوريا.', 'If the bacterium is there, its urease splits the urea.'), [3.4, 'tag', 'split'],
      cap(5.6, 'الـ CO₂ المعلّم بينمتصّ للدم وبيطلع بالنفس خلال دقايق.', 'The labelled CO₂ enters the blood and is breathed out within minutes.'), [7, 'tag', 'out'],
      cap(9.6, 'فحص غير غازي؛ والنتيجة غالباً بيومين.', 'A non-invasive test; the result usually takes about 2 days.')] },
    triple: { tab: ['العلاج التلاثي', 'Triple therapy'], end: 12, ev: [
      cap(0, 'العلاج التلاثي: PPI مع مضادّين حيويين.', 'Triple therapy: a PPI with two antibiotics.'),
      cap(1.2, 'الـ omeprazole بيوقف مضخّات البروتون: الحمض بيقلّ والمضاد بيشتغل أحسن.', 'Omeprazole stops the proton pumps: less acid, the antibiotics work better.'), [1.6, 'tag', 'ppi'],
      cap(4.2, 'Clarithromycin مع amoxicillin (أو metronidazole) بيقتلوا الجرثومة.', 'Clarithromycin with amoxicillin (or metronidazole) kill the bacterium.'), [4.8, 'tag', 'ab'],
      cap(8.4, '14 يوم، وبعدها PPI لـ 4–6 أسابيع؛ وإذا فشل: الرباعي بالبزموت.', '14 days, then PPI 4–6 weeks; if it fails, the bismuth quadruple.'), [8.8, 'tag', 'gone']] },
  };
  S.def('hpylori', { dive: 'body:stomach', title: 'جرثومة المعدة', W, H, order: ['urease', 'ubt', 'triple'], scenes, tags, fresh, step, paint,
    badge: (s) => (s.key === 'triple' ? `pH ${s.ph.toFixed(1)}` : '') });
})();
