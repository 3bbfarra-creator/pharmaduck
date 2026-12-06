/* مشهد «العلاج الجيني» (2026-12-06), for genetics-data.js (therapy, sec 3, 5, 6, 7):
   exvivo  — the 1990 ADA-SCID treatment: white blood cells are taken from the patient, grown in the laboratory, given
             the ADA gene by a disabled retrovirus, and infused back (slides 285, 291–292, 315).
   anti    — antisense therapy: a strand complementary to the disease mRNA binds it, the ribosome cannot read it, and the
             gene is effectively off (slide 289).
   suicide — a suicide gene in tumour cells turns the harmless prodrug into ganciclovir triphosphate, which kills them;
             the poison also reaches untransfected neighbours (bystander effect) (slide 319). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const DISH = [128, 96];

  const fresh = (key) => P.base({ key, out: 0, vir: 0, ins: 0, back: 0, ok: 0, rib: 20, anti: 0, prot: 2, drug: [], tox: [], dead: {}, cells: null });

  function cellsFor(s) {
    if (!s.cells) { s.cells = []; for (let r = 0; r < 3; r += 1) for (let c = 0; c < 6; c += 1) s.cells.push({ x: 36 + c * 24 + (r % 2) * 12, y: 40 + r * 28, gene: [2, 9, 14].includes(r * 6 + c), die: 0 }); }
    return s.cells;
  }

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'exvivo') {
      s.out = clamp((t - 1) / 1.8); s.vir = clamp((t - 3.6) / 1.6); s.ins = clamp((t - 5.4) / 1.2); s.back = clamp((t - 7.4) / 2); s.ok = clamp((t - 9.6) / 1);
    } else if (s.key === 'anti') {
      s.anti = clamp((t - 4) / 1.6);
      const stopAt = 84;
      if (s.anti < 1 || s.rib < stopAt - 14) { s.rib += dt * 16; if (s.rib > 170) { s.rib = 20; if (s.anti < 0.5) s.prot += 1; } }
      if (s.anti >= 1 && s.rib > stopAt - 14 && s.rib < stopAt) s.rib = stopAt - 14 + Math.sin(t * 16) * 0.6;
    } else {
      const cs = cellsFor(s);
      if (t > 2 && s.drug.length < 40 && Math.random() < dt * 20) s.drug.push({ x: P.rnd(10, 182), y: -2, vy: P.rnd(10, 18) });
      s.drug.forEach((d) => { d.y += d.vy * dt; });
      s.drug = s.drug.filter((d) => d.y < H);
      cs.forEach((c, i) => {
        if (c.gene && t > 4.5) c.die = Math.min(1, c.die + dt * 0.5);
        if (!c.gene && t > 7) { const near = cs.some((o) => o.gene && Math.hypot(o.x - c.x, o.y - c.y) < 30); if (near) c.die = Math.min(1, c.die + dt * 0.4); }
      });
    }
  }

  function person(g, x, y, glow) {
    P.blob(g, x, y - 26, 7, 7, '#fcd9b6', '#92400e'); P.cell(g, x - 9, y - 18, 18, 30, '#60a5fa', '#1e3a8a');
    P.rect(g, x - 7, y + 12, 5, 16, '#334155'); P.rect(g, x + 2, y + 12, 5, 16, '#334155');
    if (glow) P.glow(g, x, y, 30, '74,222,128', 0.35 * glow);
  }
  function virus(g, x, y) { P.blob(g, x, y, 4, 4, '#f472b6', '#9d174d'); for (let i = 0; i < 6; i += 1) P.px(g, x + Math.cos(i * 1.05) * 6, y + Math.sin(i * 1.05) * 6, 1, 1, '#f9a8d4'); P.px(g, x - 1, y, 3, 1, '#facc15'); }

  function paint(g, s) {
    const t = s.t;
    if (s.key === 'exvivo') {
      P.stripes(g, 0, H, '#14212e', '#172634', 6);
      person(g, 30, 74, s.ok);
      // the dish
      P.blob(g, DISH[0], DISH[1], 40, 12, 'rgba(186,230,253,.18)', '#7dd3fc');
      for (let i = 0; i < 5; i += 1) {
        const home = [30 + (i % 2) * 4, 70 + i * 3], dish = [DISH[0] - 28 + i * 14, DISH[1] - 2 + (i % 2) * 3];
        const k = s.back > 0 ? 1 - s.back : s.out;
        const x = P.lerp(home[0], dish[0], P.ease(k)), y = P.lerp(home[1], dish[1], P.ease(k)) - Math.sin(Math.PI * k) * 24;
        if (s.out > 0 && (s.back < 1)) { P.wbc(g, x, y, 5, s.ins > 0.5 ? { c: '#bbf7d0', edge: '#15803d' } : {}); if (s.ins > 0.5) P.px(g, x - 1, y - 1, 3, 1, '#22c55e'); }
      }
      if (s.vir > 0 && s.ins < 1) for (let i = 0; i < 4; i += 1) { const x = P.lerp(180, DISH[0] - 24 + i * 16, s.vir), y = P.lerp(20, DISH[1] - 10, s.vir); virus(g, x, y); }
    } else if (s.key === 'anti') {
      P.stripes(g, 0, H, '#1b1530', '#201936', 6);
      const MY = 76;
      for (let x = 10; x < 180; x += 2) P.px(g, x, MY, 2, 2, '#fb923c');
      for (let x = 10; x < 180; x += 6) P.px(g, x, MY + 2, 1, 3, ['#22c55e', '#f97316', '#facc15', '#3b82f6'][(x / 6 | 0) % 4]);
      if (s.anti > 0) { const y = P.lerp(30, MY - 5, P.ease(s.anti)); for (let x = 70; x < 100; x += 2) P.px(g, x, y, 2, 2, '#c084fc'); for (let x = 70; x < 100; x += 6) P.px(g, x, y + 2, 1, 2, '#e9d5ff'); }
      // ribosome
      P.blob(g, s.rib, MY - 8, 10, 7, 'rgba(129,140,248,.8)', '#3730a3'); P.blob(g, s.rib, MY + 7, 9, 4, '#c7d2fe', '#3730a3');
      // proteins made
      for (let i = 0; i < Math.min(5, s.prot); i += 1) for (let k = 0; k < 5; k += 1) P.blob(g, 20 + i * 30 + k * 4, 112 + Math.sin(t + k) * 1.5, 2, 2, '#34d399', '#065f46');
      if (s.anti >= 1) { P.blob(g, 150, 30, 7, 7, '#ef4444', '#7f1d1d'); P.rect(g, 146, 29, 9, 2, '#fff'); }
    } else {
      P.stripes(g, 0, H, '#241a2e', '#2a1f36', 6);
      cellsFor(s).forEach((c) => {
        if (c.die >= 1) { for (let i = 0; i < 4; i += 1) P.blob(g, c.x + Math.cos(i * 1.6) * 7, c.y + Math.sin(i * 1.6) * 7, 2, 2, '#6b7280', '#374151'); return; }
        const r = Math.round(10 - 4 * c.die);
        P.body(g, c.x, c.y, r, c.die > 0.3 ? '#9ca3af' : '#c084fc', '#581c87', '#3b0764');
        if (c.gene) P.px(g, c.x - 2, c.y + 4, 5, 1, '#22c55e');
        if (c.gene && s.t > 4.5 && c.die < 1) for (let i = 0; i < 5; i += 1) P.px(g, c.x + Math.cos(t * 2 + i) * (8 + (t * 6 + i * 3) % 14), c.y + Math.sin(t * 2 + i) * (8 + (t * 6 + i * 3) % 14), 2, 2, '#ef4444');
      });
      s.drug.forEach((d) => P.px(g, d.x, d.y, 2, 2, '#f1f5f9'));
    }
  }

  const tags = {
    pat: { ar: 'طفلة عندها ADA-SCID', en: 'A child with ADA-SCID', x: () => 30, y: () => 50, lx: 40, ly: 14 },
    wbc: { ar: 'خلايا دم بيضاء للمختبر', en: 'White cells to the lab', x: () => DISH[0] - 14, y: () => DISH[1], lx: 120, ly: 122 },
    vir: { ar: 'Retrovirus فيه جين ADA', en: 'Retrovirus carrying ADA', x: () => 160, y: () => 40, lx: 150, ly: 14 },
    ins: { ar: 'الجين دخل الخلايا', en: 'The gene is in', x: () => DISH[0], y: () => DISH[1] - 2, lx: 150, ly: 60 },
    back: { ar: 'رجعوا لدمها', en: 'Infused back', x: () => 40, y: () => 80, lx: 70, ly: 40 },
    res: { ar: '25% من ADA بخلايا T', en: '25% normal ADA in T cells', x: () => 30, y: () => 74, lx: 70, ly: 110 },
    mrna: { ar: 'mRNA جين المرض', en: 'Disease gene mRNA', x: () => 140, y: () => 76, lx: 150, ly: 110 },
    prot: { ar: 'بروتين ضار', en: 'Harmful protein', x: () => 30, y: () => 112, lx: 30, ly: 96 },
    anti: { ar: 'سلسلة antisense مكمّلة', en: 'Complementary antisense strand', x: () => 85, y: () => 70, lx: 90, ly: 22 },
    stop: { ar: 'الريبوسوم مسدود: الجين off', en: 'Ribosome blocked: gene off', x: () => 70, y: () => 68, lx: 40, ly: 40 },
    gene: { ar: 'خلايا فيها الـ suicide gene', en: 'Cells with the suicide gene', x: () => 84, y: () => 40, lx: 84, ly: 12 },
    drug: { ar: 'Prodrug غير سام', en: 'Harmless prodrug', x: () => 150, y: () => 20, lx: 160, ly: 12 },
    tox: { ar: 'Ganciclovir triphosphate سام', en: 'Toxic triphosphate', x: () => 84, y: () => 40, lx: 60, ly: 122 },
    by: { ar: 'Bystander: الجيران كمان', en: 'Bystander effect', x: () => 108, y: () => 40, lx: 150, ly: 122 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    exvivo: { tab: ['برّا الجسم: ADA-SCID', 'Ex vivo: ADA-SCID'], end: 12, focus: 'ins', ev: [
      cap(0, '1990: بنت عمرها 4 سنين، ما عندها إنزيم ADA، فمناعتها معطّلة.', '1990: a 4-year-old girl lacks the ADA enzyme, so her immunity fails.'), [0.4, 'tag', 'pat'],
      cap(1.2, 'أخدوا خلايا دمها البيضاء وكبّروها بالمختبر.', 'Her white blood cells were taken and grown in the lab.'), [2.6, 'tag', 'wbc'],
      cap(3.6, 'فيروس قهقري معطّل (ما بيتكاثر) بيحمل جين ADA سليم.', 'A disabled retrovirus (cannot reproduce) carries a working ADA gene.'), [4, 'tag', 'vir'],
      cap(5.4, 'الجين دخل الخلايا: transduction.', 'The gene enters the cells: transduction.'), [5.8, 'tag', 'ins'],
      cap(7.6, 'الخلايا المعدّلة رجعت لدمها.', 'The modified cells were infused back.'), [8.6, 'tag', 'back'],
      cap(9.8, 'رجع 25% من ADA الطبيعي، وبـ 2007 كانت بصحة منيحة وبالجامعة.', '25% normal ADA came back; in 2007 she was healthy and at college.'), [10, 'tag', 'res']] },
    anti: { tab: ['الـ antisense', 'Antisense therapy'], end: 10, ev: [
      cap(0, 'جين المرض عم يتنسخ mRNA، والريبوسوم بيعمل منه بروتين.', 'The disease gene makes mRNA, and ribosomes make protein from it.'), [0.6, 'tag', 'mrna'], [2.6, 'tag', 'prot'],
      cap(4, 'نصنع سلسلة مكمّلة للـ mRNA: antisense.', 'A strand complementary to the mRNA is made: antisense.'), [4.6, 'tag', 'anti'],
      cap(6, 'بتلزق بالـ mRNA، والريبوسوم ما بيقدر يكمّل: الجين عملياً off.', 'It binds the mRNA; the ribosome cannot read on: the gene is effectively off.'), [6.6, 'tag', 'stop']] },
    suicide: { tab: ['جين الانتحار', 'Suicide gene'], end: 12, ev: [
      cap(0, 'خلايا ورم، وبعضها أخد جين انتحار.', 'Tumour cells; some have received a suicide gene.'), [0.6, 'tag', 'gene'],
      cap(2.2, 'بنعطي prodrug غير سام لكل الخلايا.', 'A harmless prodrug is given to all cells.'), [2.6, 'tag', 'drug'],
      cap(4.6, 'جين الانتحار بيحوّله لـ ganciclovir triphosphate السام، والخلية بتموت.', 'The suicide gene turns it into toxic ganciclovir triphosphate; the cell dies.'), [5, 'tag', 'tox'],
      cap(7.2, 'السمّ بيوصل للجيران كمان: bystander effect. المشكلة: ممكن يوصل لخلايا طبيعية.', 'The poison reaches neighbours too: the bystander effect. Risk: normal cells too.'), [7.6, 'tag', 'by']] },
  };
  S.def('genether', { dive: 'body:blood', title: 'العلاج الجيني', W, H, order: ['exvivo', 'anti', 'suicide'], scenes, tags, fresh, step, paint });
})();
