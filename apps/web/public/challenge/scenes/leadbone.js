/* مشهد «الرصاص والعظم» (2026-12-11), for tox-data.js (metals chapter, section 6):
   leadbone — الرصاص بالدم بيحلّ محلّ الكالسيوم بملح فوسفات الكالسيوم، وهو المادة البلّورية الأساسية بالعظم.
              فبترسّب بالعظم وقت النمو وإعادة التشكّل، وبتظهر حزم مشاشية عاتمة بالعظام الأنبوبية النامية.
              وبعدين، وقت امتصاص العظم (resorption)، بينطلق الرصاص رجوع للدم — فالعظم مخزن بيفضي لحاله.
   من شريحة 341 (والحزم المشاشية منها كمان). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const BX = 56, BW = 80;                          // the bone shaft box

  const fresh = (key) => P.base({ key, pb: [], slots: [], out: [], phase: 0, band: 0, res: 0, spawn: 0 });

  function init(s) {
    if (s.slots.length) return;
    // the crystalline lattice: calcium-phosphate slots in rows
    for (let r = 0; r < 7; r += 1) for (let c = 0; c < 6; c += 1) {
      s.slots.push({ x: BX + 8 + c * 12 + (r % 2 ? 6 : 0), y: 30 + r * 12, pb: 0 });
    }
  }

  function step(s, dt) {
    init(s);
    const t = s.t;
    if (t > 1.5 && t < 9) {
      s.spawn += dt * 4;
      while (s.spawn > 1) { s.spawn -= 1; s.pb.push({ x: P.rnd(4, 40), y: P.rnd(96, 122), target: null }); }
    }
    s.pb.forEach((p) => {
      if (!p.target) {
        const free = s.slots.filter((q) => !q.pb);
        if (free.length) p.target = free[Math.floor(Math.random() * free.length)];
      }
      if (p.target) {
        p.x += (p.target.x - p.x) * dt * 1.1; p.y += (p.target.y - p.y) * dt * 1.1;
        if (Math.abs(p.x - p.target.x) < 1.5 && Math.abs(p.y - p.target.y) < 1.5) { p.target.pb = 1; p.dead = 1; }
      }
    });
    s.pb = s.pb.filter((p) => !p.dead);
    const filled = s.slots.filter((q) => q.pb).length;
    s.band = Math.min(1, filled / 22);
    // bone remodelling from 11 s: lead comes back out into the blood
    if (t > 11) {
      s.res = Math.min(1, s.res + dt * 0.3);
      if (Math.random() < dt * 3.5) {
        const occ = s.slots.filter((q) => q.pb);
        if (occ.length) { const q = occ[Math.floor(Math.random() * occ.length)]; q.pb = 0; s.out.push({ x: q.x, y: q.y, vx: -P.rnd(14, 24), vy: P.rnd(10, 18) }); }
      }
    }
    s.out.forEach((o) => { o.x += o.vx * dt; o.y += o.vy * dt; });
    s.out = s.out.filter((o) => o.y < H + 6 && o.x > -8);
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#1d1a14', '#262118', 6);
    // the bone: cortex, marrow cavity, and the growing metaphysis at the top
    P.rect(g, BX - 6, 18, BW + 12, 100, '#d6d3d1');
    P.rect(g, BX - 2, 22, BW + 4, 92, '#f5f5f4');
    P.rect(g, BX + 4, 26, BW - 8, 84, '#e7e5e4');
    for (let i = 0; i < 5; i += 1) P.px(g, BX - 6, 22 + i * 22, BW + 12, 1, 'rgba(120,113,108,.35)');
    // the crystalline lattice slots
    s.slots.forEach((q) => {
      if (q.pb) { P.blob(g, q.x, q.y, 3, 3, '#52525b', '#18181b', '#a1a1aa'); }
      else { P.blob(g, q.x, q.y, 3, 3, '#bae6fd', '#0369a1', '#e0f2fe'); }
    });
    // the dense metaphyseal band once enough lead is deposited
    if (s.band > 0.25) {
      const a = Math.min(0.85, s.band);
      P.rect(g, BX - 4, 24, BW + 8, 5, `rgba(63,63,70,${a})`);
      P.rect(g, BX - 4, 112, BW + 8, 4, `rgba(63,63,70,${a * 0.8})`);
    }
    // the blood below and to the left
    P.vessel(g, 96, 126, s.t, { x0: 0, w: 46, v: 18, n: 3, lumen: ['#9f1239', '#7f1d1d'] });
    s.pb.forEach((p) => P.mol(g, p.x, p.y, '#52525b', { r: 2 }));
    s.out.forEach((o) => P.mol(g, o.x, o.y, '#71717a', { r: 2 }));
    // osteoclasts chewing the bone during remodelling
    if (s.res > 0.1) {
      for (let i = 0; i < 2; i += 1) {
        const x = BX + 10 + i * 48, y = 34 + (i ? 58 : 0) + Math.sin(s.t * 2 + i) * 3;
        P.wbc(g, x, y, 6, { c: '#fecaca', edge: '#991b1b', nuc: '#7f1d1d', lobes: 4 });
        P.ring(g, x, y, 8 + ((s.t * 7 + i * 3) % 4), 'rgba(248,113,113,.4)');
      }
      P.glow(g, 96, 68, 30 * s.res, '248,113,113', 0.12);
    }
  }

  const tags = {
    bone: { ar: 'عظم أنبوبي نامي', en: 'A growing tubular bone', x: () => 96, y: () => 20, lx: 158, ly: 12 },
    ca: { ar: 'ملح فوسفات الكالسيوم', en: 'Calcium-phosphate lattice', x: () => 96, y: () => 66, lx: 158, ly: 52 },
    blood: { ar: 'رصاص بالدم', en: 'Lead in the blood', x: () => 22, y: () => 110, lx: 34, ly: 112 },
    swap: { ar: 'الرصاص بيحلّ محلّ الكالسيوم', en: 'Lead replaces calcium', x: () => 80, y: () => 54, lx: 34, ly: 12 },
    band: { ar: 'حزم مشاشية عاتمة', en: 'Opaque metaphyseal bands', x: () => 96, y: () => 26, lx: 158, ly: 32 },
    remod: { ar: 'إعادة تشكّل العظم', en: 'Bone remodelling', x: () => 66, y: () => 34, lx: 34, ly: 32 },
    out: { ar: 'بينطلق رجوع للدم', en: 'Released back into the blood', x: () => 40, y: () => 100, lx: 34, ly: 92 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    leadbone: { tab: ['الرصاص بالعظم', 'Lead in bone'], end: 18, ev: [
      cap(0, 'عظم أنبوبي نامي، وبنيته البلّورية ملح فوسفات الكالسيوم.', 'A growing tubular bone; its crystalline matrix is calcium phosphate.'), [0.4, 'tag', 'bone'], [1.2, 'tag', 'ca'],
      cap(2.4, 'بالدم رصاص، وحجمه وشحنته قريبين من الكالسيوم.', 'There is lead in the blood, close to calcium in size and charge.'), [2.6, 'tag', 'blood'],
      cap(4.4, 'فبيحلّ محلّ الكالسيوم جوّا الشبكة البلّورية.', 'So it replaces calcium inside the crystal lattice.'), [4.6, 'tag', 'swap'],
      cap(7, 'بيترسّب وقت نمو العظم وإعادة تشكّله.', 'It is deposited during bone growth and remodelling.'),
      cap(9, 'وبالصورة بتظهر حزم مشاشية عاتمة بالعظام النامية.', 'On X-ray, opaque metaphyseal bands appear in growing bones.'), [9.2, 'tag', 'band'],
      cap(11.2, 'بس العظم مش خزنة مقفولة: بينعاد امتصاصه باستمرار.', 'But bone is not a sealed vault: it is constantly resorbed.'), [11.4, 'tag', 'remod'],
      cap(13.4, 'ووقت الامتصاص بينطلق الرصاص رجوع للدم.', 'During resorption, the lead is released back into the blood.'), [13.6, 'tag', 'out'],
      cap(16, 'ولهيك التسمّم المزمن بالرصاص بيضلّ يرجع بعد سنين.', 'That is why chronic lead poisoning keeps coming back years later.')] },
  };
  S.def('leadbone', { dive: 'body:bone', figure: true, title: 'الرصاص والعظم', W, H, order: ['leadbone'], scenes, tags, fresh, step, paint });
})();
