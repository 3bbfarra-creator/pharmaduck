/* مشهد «الخلية البدينة بالربو» (2026-12-08), for pharmacotherapy-data.js (asthma chapter):
   early — an inhaled allergen binds IgE on a mast cell; the cell releases histamine and eicosanoids, and within minutes
           the airway muscle contracts, mucus comes out and the leaky vessels make the wall swell: the lumen narrows (160).
   late  — hours later Th2 cells release IL-4, IL-5 and IL-13; eosinophils come in and release toxic proteins that strip
           the epithelium (more twitchy airways, poorer mucus clearance) and the goblet cells grow (161–164).
   omab  — omalizumab holds the free IgE in the blood, so it cannot bind the mast cells: the allergen finds nothing to hold
           and no mediators are released (199). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MC = [50, 66], MR = 24, AW = [146, 66], AR = 34;
  const fresh = (key) => P.base({ key, sent: 0, al: [], gran: [], ige: [], free: [], om: [], narrow: 0, eos: [], il: [], strip: 0, gob: 0, th: 0 });

  const ig = (g, x, y, a, c) => {             // an IgE (Y), stem pointing along angle a back to its anchor
    const dx = Math.cos(a), dy = Math.sin(a);
    P.line(g, x, y, x + dx * 4, y + dy * 4, c || '#38bdf8');
    P.line(g, x + dx * 4, y + dy * 4, x + dx * 4 + Math.cos(a - 0.6) * 3, y + dy * 4 + Math.sin(a - 0.6) * 3, c || '#38bdf8');
    P.line(g, x + dx * 4, y + dy * 4, x + dx * 4 + Math.cos(a + 0.6) * 3, y + dy * 4 + Math.sin(a + 0.6) * 3, c || '#38bdf8');
  };
  const pollen = (g, x, y, t) => { P.blob(g, x, y, 3, 3, '#facc15', '#854d0e'); for (let i = 0; i < 6; i += 1) { const a = i + t; P.px(g, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 1, 1, '#fde047'); } };

  function step(s, dt) {
    const t = s.t, k = s.key;
    if (k === 'early' || k === 'omab') {
      if (k === 'omab' && !s.free.length) for (let i = 0; i < 7; i += 1) s.free.push({ x: 10 + i * 26, y: 10 + (i % 2) * 8, a: P.rnd(0, 6), held: 0 });
      if (k === 'omab') {
        if (t > 1 && s.om.length < 7 && Math.random() < dt * 6) s.om.push({ x: P.rnd(0, 192), y: -4, i: s.om.length });
        s.om.forEach((o) => { const f = s.free[o.i]; o.x += (f.x + 3 - o.x) * dt * 1.5; o.y += (f.y + 3 - o.y) * dt * 1.5; if (Math.hypot(o.x - f.x, o.y - f.y) < 5) f.held = 1; });
        s.free.forEach((f) => { f.a += dt; });
      }
      if (t > (k === 'omab' ? 6 : 1.2) && s.al.length < 4) s.al.push({ x: 0, y: P.rnd(30, 100), tx: MC[0] + 18, ty: MC[1] - 18 + s.al.length * 12 });
      s.al.forEach((a) => { a.x += (a.tx - a.x) * dt * 1.1; a.y += (a.ty - a.y) * dt * 1.1; });
      const fire = k === 'early' && t > 3.5;
      if (fire && (s.sent || 0) < 70 && Math.random() < dt * 30) s.sent = (s.sent || 0) + 1, s.gran.push({ x: MC[0] + P.rnd(-8, 8), y: MC[1] + P.rnd(-8, 8), vx: P.rnd(30, 60), vy: P.rnd(-16, 16), c: Math.random() < 0.6 ? '#c084fc' : '#fb7185' });
      s.gran.forEach((q) => { q.x += q.vx * dt; q.y += q.vy * dt; });
      s.gran = s.gran.filter((q) => q.x < AW[0] - AR + 6);
      s.narrow = fire ? Math.min(1, s.narrow + dt * 0.35) : 0;
    } else {
      s.narrow = 0.55; s.th = 1;
      if (t > 1 && s.il.length < 20 && Math.random() < dt * 10) s.il.push({ x: 40, y: 66, vx: P.rnd(10, 40), vy: P.rnd(-24, 24), n: ['IL-4', 'IL-5', 'IL-13'][Math.floor(Math.random() * 3)] });
      s.il.forEach((q) => { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.99; });
      if (t > 3.5 && s.eos.length < 6 && Math.random() < dt * 2) {
        const a = Math.random() * Math.PI * 2;
        s.eos.push({ x: AW[0] + Math.cos(a) * (AR + 12), y: AW[1] + Math.sin(a) * (AR + 12), a });
      }
      s.eos.forEach((e) => { const r = AR - 6; e.x += (AW[0] + Math.cos(e.a) * r - e.x) * dt; e.y += (AW[1] + Math.sin(e.a) * r - e.y) * dt; });
      if (t > 6) s.strip = Math.min(1, s.strip + dt * 0.3);
      if (t > 8.5) s.gob = Math.min(1, s.gob + dt * 0.35);
    }
  }

  function airway(g, s) {
    const wall = Math.round(8 + s.narrow * 8), lum = Math.max(6, Math.round(AR - wall - s.narrow * 8));
    P.blob(g, AW[0], AW[1], AR + 4, AR + 4, '#7f1d1d', '#450a0a');                 // smooth muscle ring
    P.blob(g, AW[0], AW[1], AR, AR, s.narrow > 0.3 ? P.mix('#fda4af', '#fb7185', s.narrow) : '#fda4af', '#9f1239');  // swollen mucosa
    if (s.narrow > 0.3) P.glow(g, AW[0], AW[1], AR + 6, '244,63,94', 0.2 * s.narrow);
    P.blob(g, AW[0], AW[1], lum + 3, lum + 3, '#fbcfe8', '#be185d');               // epithelium
    P.blob(g, AW[0], AW[1], lum, lum, '#0f172a', '#0f172a');                       // lumen (air)
    // stripped epithelium: gaps in the pink ring
    if (s.strip) for (let i = 0; i < 10; i += 1) if (i % 2 && i / 10 < s.strip) { const a = i * 0.63; P.blob(g, AW[0] + Math.cos(a) * (lum + 1), AW[1] + Math.sin(a) * (lum + 1), 2, 2, '#fb7185', '#fb7185'); }
    // mucus plugs in the lumen
    const mu = s.key === 'early' ? s.narrow : s.key === 'late' ? 0.4 + s.gob * 0.6 : 0;
    for (let i = 0; i < Math.round(mu * 6); i += 1) P.blob(g, AW[0] - lum / 2 + (i * 7) % Math.max(4, lum), AW[1] - 4 + (i * 5) % 8, 2, 2, '#ecfccb', '#a3e635');
    // goblet cells growing into the wall
    if (s.gob) for (let i = 0; i < 6; i += 1) { const a = i * 1.05 + 0.3; P.blob(g, AW[0] + Math.cos(a) * (lum + 4), AW[1] + Math.sin(a) * (lum + 4), 2 + Math.round(s.gob), 2 + Math.round(s.gob), '#f0fdf4', '#65a30d'); }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#1e1b2e', '#221f35', 6);
    airway(g, s);
    if (s.key === 'late') {
      P.blob(g, 34, 66, 12, 12, '#e0e7ff', '#4338ca', '#ffffff'); P.blob(g, 34, 66, 7, 7, '#6366f1', '#312e81');   // Th2 lymphocyte
      s.il.forEach((q) => P.mol(g, q.x, q.y, q.n === 'IL-5' ? '#f97316' : q.n === 'IL-4' ? '#a78bfa' : '#22d3ee', { r: 1 }));
      s.eos.forEach((e) => P.wbc(g, e.x, e.y, 5, { c: '#fed7aa', edge: '#c2410c', nuc: '#be185d', lobes: 2 }));
      return;
    }
    // the mast cell with its granules and IgE
    const empty = s.key === 'early' && s.t > 3.5;
    P.blob(g, MC[0], MC[1], MR, MR, '#fde68a', '#b45309', '#fffbeb');
    for (let i = 0; i < (empty ? 10 : 26); i += 1) P.blob(g, MC[0] - 14 + (i * 11) % 28, MC[1] - 14 + (i * 7) % 28, 1, 1, '#c084fc', '#7e22ce');
    P.blob(g, MC[0] - 3, MC[1] + 2, 6, 5, '#a78bfa', '#6d28d9');
    const bound = s.key === 'early';
    for (let i = 0; i < 12; i += 1) { const a = (i / 12) * Math.PI * 2; if (bound) ig(g, MC[0] + Math.cos(a) * MR, MC[1] + Math.sin(a) * MR, a + Math.PI, '#38bdf8'); }
    if (s.key === 'omab') {
      // empty FcεRI receptors (small stubs) and the free IgE held by omalizumab
      for (let i = 0; i < 12; i += 1) { const a = (i / 12) * Math.PI * 2; P.px(g, MC[0] + Math.cos(a) * (MR + 1), MC[1] + Math.sin(a) * (MR + 1), 2, 2, '#94a3b8'); }
      s.free.forEach((f) => { ig(g, f.x, f.y, f.a, '#38bdf8'); });
      s.om.forEach((o) => { P.blob(g, o.x, o.y, 2, 2, '#4ade80', '#166534'); P.line(g, o.x - 3, o.y - 2, o.x + 3, o.y - 2, '#4ade80'); });
    }
    s.al.forEach((a) => pollen(g, a.x, a.y, s.t));
    s.gran.forEach((q) => P.blob(g, q.x, q.y, 1, 1, q.c, q.c));
  }

  const tags = {
    ige: { ar: 'IgE على الخلية البدينة', en: 'IgE on the mast cell', x: () => MC[0] - MR, y: () => MC[1], lx: 40, ly: 112 },
    al: { ar: 'مادة مثيرة مستنشقة', en: 'Inhaled allergen', x: (s) => (s.al[0] ? s.al[0].x : 50), y: (s) => (s.al[0] ? s.al[0].y : 50), lx: 50, ly: 16 },
    gran: { ar: 'هيستامين وإيكوسانويدات', en: 'Histamine, eicosanoids', x: (s) => (s.gran[3] ? s.gran[3].x : 90), y: (s) => (s.gran[3] ? s.gran[3].y : 66), lx: 100, ly: 16 },
    narrow: { ar: 'تشنّج ووذمة ومخاط: التجويف ضاق', en: 'Spasm, oedema, mucus: lumen narrows', x: () => AW[0], y: () => AW[1] - 10, lx: 146, ly: 116 },
    th2: { ar: 'خلية Th2: IL-4، IL-5، IL-13', en: 'Th2 cell: IL-4, IL-5, IL-13', x: () => 34, y: () => 66, lx: 40, ly: 26 },
    eos: { ar: 'حمضات ببروتينات سامّة', en: 'Eosinophils, toxic proteins', x: (s) => (s.eos[0] ? s.eos[0].x : AW[0]), y: (s) => (s.eos[0] ? s.eos[0].y : AW[1]), lx: 150, ly: 15 },
    strip: { ar: 'الظهارة بتتقشّر', en: 'Epithelium sheds', x: () => AW[0] + 8, y: () => AW[1] + 6, lx: 150, ly: 120 },
    gob: { ar: 'الخلايا الكأسية بتكبر: مخاط أكتر', en: 'Goblet cells grow: more mucus', x: () => AW[0] - 10, y: () => AW[1] + 8, lx: 60, ly: 120 },
    free: { ar: 'IgE حر بالدم', en: 'Free IgE in the blood', x: (s) => (s.free[2] ? s.free[2].x : 60), y: (s) => (s.free[2] ? s.free[2].y : 10), lx: 70, ly: 40 },
    om: { ar: 'Omalizumab بيمسكه', en: 'Omalizumab binds it', x: (s) => (s.om[4] ? s.om[4].x : 120), y: (s) => (s.om[4] ? s.om[4].y : 12), lx: 150, ly: 40 },
    empty: { ar: 'المستقبلات فاضية', en: 'Receptors left empty', x: () => MC[0] + MR, y: () => MC[1], lx: 40, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    early: { tab: ['المبكرة', 'Early phase'], end: 10, ev: [
      cap(0, 'عند المريض التحسّسي، الخلية البدينة لابسة IgE.', 'In an atopic patient the mast cell is coated with IgE.'), [0.4, 'tag', 'ige'],
      cap(1.4, 'المادة المثيرة بتنستنشق وبتربط بالـ IgE.', 'The inhaled allergen binds the IgE.'), [2, 'tag', 'al'],
      cap(3.6, 'الخلية بتفرّغ حبيباتها: هيستامين وإيكوسانويدات.', 'The cell releases its granules: histamine and eicosanoids.'), [4, 'tag', 'gran'],
      cap(6, 'خلال دقايق: تشنّج عضل، وذمة، ومخاط، والتجويف بيضيق.', 'Within minutes: muscle spasm, oedema and mucus narrow the lumen.'), [6.4, 'tag', 'narrow']] },
    late: { tab: ['المتأخرة', 'Late phase'], end: 12, ev: [
      cap(0, 'بعد ساعات: خلايا Th2 بتطلق IL-4 وIL-5 وIL-13.', 'Hours later Th2 cells release IL-4, IL-5 and IL-13.'), [0.6, 'tag', 'th2'],
      cap(3.6, 'الحمضات بتتجمّع بالجدار وبتطلق بروتينات سامّة.', 'Eosinophils gather in the wall and release toxic proteins.'), [4.4, 'tag', 'eos'],
      cap(6.2, 'الظهارة بتتقشّر: المجاري بتصير أحسّس وتنظيف المخاط أضعف.', 'The epithelium sheds: more twitchy airways, weaker mucus clearance.'), [6.8, 'tag', 'strip'],
      cap(8.8, 'والخلايا الكأسية بتكبر وبتكتر: مخاط أكتر.', 'Goblet cells grow and multiply: more mucus.'), [9.2, 'tag', 'gob']] },
    omab: { tab: ['أوماليزوماب', 'Omalizumab'], end: 12, ev: [
      cap(0, 'بالدم في IgE حر رايح يلزق بالخلايا البدينة.', 'Free IgE in the blood is on its way to the mast cells.'), [0.4, 'tag', 'free'],
      cap(1.4, 'الأوماليزوماب تحت الجلد بيمسك الـ IgE الحر.', 'Subcutaneous omalizumab binds the free IgE.'), [3, 'tag', 'om'],
      cap(5, 'فمستقبلات الخلية البدينة بتضل فاضية.', 'So the mast cell’s receptors stay empty.'), [5.2, 'tag', 'empty'],
      cap(7.6, 'المادة المثيرة بتوصل وما بتلاقي شي تمسكه: ما في هيستامين، والمجرى مفتوح.', 'The allergen finds nothing to hold: no histamine, the airway stays open.')] },
  };
  S.def('mastcell', { dive: 'body:lung', title: 'الخلية البدينة بالربو', W, H, order: ['early', 'late', 'omab'], scenes, tags, fresh, step, paint });
})();
