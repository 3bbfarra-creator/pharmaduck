/* مشهد «الخلايا T و B» (2026-12-05), for pathophys-data.js (immune chapter):
   mhc2 — a macrophage eats a germ and shows a piece of it on MHC class II; a CD4+ helper T cell recognises it and
          sends cytokines that switch on B cells and macrophages.
   mhc1 — a virus-infected cell shows viral peptide on MHC class I; a CD8+ cytotoxic T cell binds and kills it.
   ab   — a B cell meets its antigen, becomes a plasma cell, and pours out one kind of antibody that coats the virus. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;

  const fresh = (key) => P.base({ key, eat: 0, show: 0, tx: 200, bind: 0, cyto: [], kill: 0, plasma: 0, ab: [], vir: [] });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'mhc2') {
      s.eat = Math.min(1, t / 2.5); s.show = t < 3 ? 0 : Math.min(1, (t - 3) / 1.2);
      s.tx = t < 4.4 ? 200 : Math.max(116, 200 - (t - 4.4) * 50); s.bind = s.tx <= 117 ? Math.min(1, s.bind + dt * 2) : 0;
      if (s.bind > 0.6 && t > 7 && Math.random() < dt * 14) s.cyto.push({ x: 140, y: 66, vx: P.rnd(-10, 26), vy: P.rnd(-26, 26), life: 0 });
    } else if (s.key === 'mhc1') {
      s.show = Math.min(1, t / 2);
      s.tx = t < 2.6 ? 200 : Math.max(116, 200 - (t - 2.6) * 50); s.bind = s.tx <= 117 ? Math.min(1, s.bind + dt * 2) : 0;
      if (s.bind > 0.8 && t > 5.6) s.kill = Math.min(1, s.kill + dt * 0.35);
      if (s.kill > 0 && s.kill < 0.6 && Math.random() < dt * 24) s.cyto.push({ x: 104, y: 66, vx: P.rnd(-40, -10), vy: P.rnd(-20, 20), life: 0 });
    } else {
      s.plasma = t < 3 ? 0 : Math.min(1, (t - 3) / 2);
      if (!s.vir.length) for (let i = 0; i < 7; i += 1) s.vir.push({ x: P.rnd(120, 184), y: P.rnd(14, 118), stuck: 0 });
      if (s.plasma > 0.8 && s.ab.length < 46 && Math.random() < dt * 9) s.ab.push({ x: 58, y: 66, vx: P.rnd(20, 40), vy: P.rnd(-30, 30), on: null });
      s.ab.forEach((a) => {
        if (a.on) { a.x = a.on.x + a.dx; a.y = a.on.y + a.dy; return; }
        a.x += a.vx * dt; a.y += a.vy * dt; if (a.y < 6 || a.y > 126) a.vy *= -1;
        const v = s.vir.find((q) => Math.hypot(q.x - a.x, q.y - a.y) < 7);
        if (v) { a.on = v; a.dx = a.x - v.x; a.dy = a.y - v.y; v.stuck += 1; }
      });
      s.ab = s.ab.filter((a) => a.x < W + 6);
      s.vir.forEach((v) => { if (v.stuck < 3) { v.x += Math.sin(t * 2 + v.y) * 6 * dt; v.y += Math.cos(t * 1.7 + v.x) * 6 * dt; } });
    }
    s.cyto.forEach((c) => { c.life += dt; c.x += c.vx * dt; c.y += c.vy * dt; }); s.cyto = s.cyto.filter((c) => c.life < 1.4);
  }

  const tcell = (g, x, y, c, lab) => { P.blob(g, x, y, 15, 15, c, '#1e1b4b'); P.blob(g, x + 2, y, 10, 9, '#3b2f6b', '#1e1b4b', 'rgba(255,255,255,.25)'); for (let i = 0; i < 5; i += 1) P.px(g, x - 2 + i * 2, y - 3 + (i % 2) * 5, 1, 1, '#a5b4fc'); P.rect(g, x - 17, y - 3, 4, 6, lab); P.px(g, x - 18, y - 4, 2, 2, lab); P.px(g, x - 18, y + 2, 2, 2, lab); };
  const mhcDraw = (g, x, y, c, pep) => { P.rect(g, x, y - 5, 4, 3, c); P.rect(g, x, y + 2, 4, 3, c); if (pep) P.rect(g, x + 4, y - 2, 3, 4, pep); };

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    const t = s.t;
    if (s.key === 'mhc2') {
      // macrophage (APC) with the germ going in
      P.body(g, 70, 66, 30, '#fde68a', '#a16207'); P.blob(g, 58, 60, 9, 8, '#a16207', '#713f12', '#facc15'); [[48, 40], [92, 44], [44, 88]].forEach(([x, y]) => P.blob(g, x, y, 3, 3, '#c084fc', '#6b21a8'));   // lysosomes
      if (s.eat < 1) { const gx = P.lerp(30, 66, s.eat); P.rect(g, gx - 5, 92 - s.eat * 20, 10, 5, '#84cc16'); }
      else if (s.show < 1) for (let i = 0; i < 5; i += 1) P.px(g, 70 + (i * 5) % 12, 70 + (i * 3) % 8, 3, 2, '#84cc16');
      if (s.show > 0) mhcDraw(g, 96 + Math.round((1 - s.show) * -10), 66, '#38bdf8', '#84cc16');
      tcell(g, s.tx + 16, 66, '#a78bfa', '#38bdf8');
      if (s.bind > 0.5) P.ring(g, 104, 66, 9, `rgba(250,204,21,${s.bind})`);
      s.cyto.forEach((c) => P.px(g, c.x, c.y, 2, 2, '#f472b6'));
      if (t > 8) { P.glow(g, 176, 18, 14, '147,197,253', 0.4); P.glow(g, 176, 114, 16, '253,230,138', 0.4); P.body(g, 176, 18, 8, '#bfdbfe', '#1e40af', '#1e3a8a'); P.body(g, 176, 114, 10, '#fde68a', '#a16207', '#a16207'); }       // B cell and macrophage switched on
    } else if (s.key === 'mhc1') {
      // an infected body cell, viruses inside, viral peptide on MHC I
      const a = 1 - s.kill;
      g.globalAlpha = 0.3 + a * 0.7; P.body(g, 70, 66, 30, '#f2c6a0', '#9b6b4f'); g.globalAlpha = 1; P.disc(g, 66, 64, 10, `rgba(124,58,237,${a})`);
      for (let i = 0; i < 6; i += 1) { const x = 56 + (i * 9) % 30, y = 52 + (i * 11) % 30; P.ring(g, x, y, 2, `rgba(248,113,113,${a})`); }
      if (s.show > 0 && s.kill < 0.9) mhcDraw(g, 96, 66, '#4ade80', '#f87171');
      if (s.kill > 0.4) for (let i = 0; i < 12; i += 1) { const an = i * 0.52; P.px(g, 70 + Math.cos(an) * (30 + s.kill * 14), 66 + Math.sin(an) * (30 + s.kill * 14), 3, 3, 'rgba(242,198,160,.6)'); }
      tcell(g, s.tx + 16, 66, '#f87171', '#4ade80');
      if (s.bind > 0.5) P.ring(g, 104, 66, 9, `rgba(250,204,21,${s.bind})`);
      s.cyto.forEach((c) => P.px(g, c.x, c.y, 2, 2, '#fde047'));
    } else {
      // B cell → plasma cell (bigger, full of ER), antibodies flying to the viruses
      const r = Math.round(16 + s.plasma * 10);
      P.blob(g, 46, 66, r, r, '#bfdbfe', '#1e40af', '#ffffff'); P.blob(g, 40, 66, 8, 8, '#1e40af', '#172554', '#60a5fa');
      if (s.plasma > 0.3) for (let i = 0; i < 4; i += 1) P.rect(g, 48, 56 + i * 6, Math.round(14 * s.plasma), 2, '#3b82f6');
      if (s.plasma < 0.2) { P.ring(g, 80, 40, 4, '#f87171'); P.line(g, 80, 44, 60, 58, 'rgba(248,113,113,.6)'); }
      s.vir.forEach((v) => { P.blob(g, v.x, v.y, 4, 4, v.stuck >= 3 ? '#7f1d1d' : '#f87171', '#450a0a', '#fecaca'); for (let i = 0; i < 6; i += 1) P.px(g, v.x + Math.cos(i) * 6, v.y + Math.sin(i) * 6, 1, 1, '#fecaca'); });
      s.ab.forEach((a) => { P.line(g, a.x, a.y, a.x - 2, a.y - 3, '#fde047'); P.line(g, a.x, a.y, a.x + 2, a.y - 3, '#fde047'); P.line(g, a.x, a.y, a.x, a.y + 3, '#fde047'); });
    }
  }

  const tags = {
    apc: { ar: 'بلعم بيعرض قطعة', en: 'Macrophage presents a piece', x: () => 70, y: () => 66, lx: 50, ly: 16 },
    m2: { ar: 'MHC class II', en: 'MHC class II', x: () => 98, y: () => 62, lx: 96, ly: 112 },
    cd4: { ar: 'CD4+ helper', en: 'CD4+ helper', x: (s) => s.tx + 16, y: () => 66, lx: 160, ly: 40 },
    cyt: { ar: 'سيتوكينات ← B والبلاعم', en: 'Cytokines → B cells & macrophages', x: () => 150, y: () => 60, lx: 140, ly: 124 },
    inf: { ar: 'خلية مصابة بفيروس', en: 'Virus-infected cell', x: () => 66, y: () => 64, lx: 40, ly: 16 },
    m1: { ar: 'MHC class I', en: 'MHC class I', x: () => 98, y: () => 62, lx: 96, ly: 112 },
    cd8: { ar: 'CD8+ بتقتلها مباشرة', en: 'CD8+ kills it directly', x: (s) => s.tx + 16, y: () => 66, lx: 160, ly: 40 },
    b: { ar: 'B بتلاقي مستضدّها', en: 'B cell meets its antigen', x: () => 46, y: () => 66, lx: 40, ly: 16 },
    pl: { ar: 'خلية بلازمية: مصنع أضداد', en: 'Plasma cell: antibody factory', x: () => 50, y: () => 60, lx: 50, ly: 120 },
    ig: { ar: 'نفس الضدّ بالملايين', en: 'Millions of one antibody', x: () => 150, y: () => 66, lx: 150, ly: 16 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    mhc2: { tab: ['CD4 و MHC II', 'CD4 · MHC II'], end: 11, ev: [
      cap(0, 'البلعم بياكل الجرثومة وبيعرض قطعة منها على MHC class II.', 'A macrophage eats the germ and shows a piece on MHC class II.'), [0.6, 'tag', 'apc'], [3.4, 'tag', 'm2'],
      cap(4.6, 'الخلية T ما بتشوف المستضدّ الحرّ، بس المعروض. الـ CD4+ بتلقطه.', 'T cells only see presented peptide; a CD4+ helper picks it up.'), [5.6, 'tag', 'cd4'],
      cap(7.2, 'وبتطلّع سيتوكينات بتشغّل الخلايا B والبلاعم.', 'It releases cytokines that switch on B cells and macrophages.'), [7.6, 'tag', 'cyt']] },
    mhc1: { tab: ['CD8 و MHC I', 'CD8 · MHC I'], end: 10, ev: [
      cap(0, 'خلية مصابة بفيروس بتعرض قطعة منه على MHC class I.', 'An infected cell shows viral peptide on MHC class I.'), [0.5, 'tag', 'inf'], [1.6, 'tag', 'm1'],
      cap(3.2, 'الـ CD8+ (cytotoxic) بتتعرّف عليها...', 'A CD8+ cytotoxic T cell recognises it...'), [4.2, 'tag', 'cd8'],
      cap(5.8, '...وبتقتلها مباشرة، قبل ما الفيروس يكمّل.', '...and kills it directly, before the virus spreads.')] },
    ab: { tab: ['الأضداد', 'Antibodies'], end: 12, ev: [
      cap(0, 'كل خلية B مبرمجة لضدّ واحد، وبتلاقي مستضدّها.', 'Each B cell is set for one antibody and meets its antigen.'), [0.5, 'tag', 'b'],
      cap(3, 'بتصير خلية بلازمية، مصنع أضداد.', 'It becomes a plasma cell, an antibody factory.'), [3.8, 'tag', 'pl'],
      cap(5.5, 'بتطلّع ملايين نسخ من نفس الضدّ، وبتغلّف الفيروسات.', 'Millions of copies of one antibody coat the viruses.'), [6, 'tag', 'ig'],
      cap(9, 'IgG الأكتر (75%) وبيعبر المشيمة، IgA بالإفرازات، IgE مع التحسّس.', 'IgG most (75%), crosses placenta; IgA in secretions; IgE in allergy.')] },
  };
  S.def('mhc', { dive: 'body:vessel', title: 'الخلايا T و B', W, H, order: ['mhc2', 'mhc1', 'ab'], scenes, tags, fresh, step, paint });
})();
