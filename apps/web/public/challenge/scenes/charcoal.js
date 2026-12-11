/* مشهد «الفحم المنشّط» (2026-12-11), for tox-data.js (clin chapter, section 11):
   charcoal — جوف الأمعاء: جزيئات السمّ عم تنمتصّ عبر الظهارة للدم. بيجي الفحم المنشّط بمساحة سطحه الهائلة
              (3000 متر مربّع للغرام) فبتلتصق عليه الجزيئات (امتزاز، adsorption مش absorption) وبتمشي معه
              برّا بدل ما تنمتصّ. وبالآخر: في مواد ما بيمسكها الفحم — حديد ومعادن ثقيلة وlithium وكحولات.
   من شرائح 260 و295 و345. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const EP = 92;                                   // top of the gut epithelium

  const fresh = (key) => P.base({ key, tox: [], coal: [], absorbed: 0, caught: 0, given: 0, spawn: 0 });

  function step(s, dt) {
    const t = s.t;
    s.spawn += dt * 7;
    while (s.spawn > 1) { s.spawn -= 1;
      // a few of them are substances charcoal cannot bind (iron, lithium, metals)
      const hard = t > 11 && Math.random() < 0.55;
      s.tox.push({ x: P.rnd(6, 186), y: P.rnd(16, 40), vy: P.rnd(10, 18), hard, stuck: 0 });
    }
    if (t > 4 && s.coal.length < 6) { s.given = 1; if (Math.random() < dt * 3) s.coal.push({ x: -16, y: P.rnd(52, 76), r: P.rnd(9, 13), v: P.rnd(16, 23), load: [] }); }
    s.coal.forEach((c) => { c.x += c.v * dt; });
    s.coal = s.coal.filter((c) => c.x < W + 30);

    s.tox.forEach((d) => {
      if (d.stuck) { const c = d.host; if (!c || c.x > W + 24) { d.dead = 1; return; }
        d.x = c.x + d.ox; d.y = c.y + d.oy; return; }
      d.y += d.vy * dt;
      // can a charcoal particle grab it on the way down?
      if (!d.hard) for (const c of s.coal) {
        const dx = d.x - c.x, dy = d.y - c.y;
        if (dx * dx + dy * dy < (c.r + 3) * (c.r + 3)) {
          d.stuck = 1; d.host = c; const a = Math.atan2(dy, dx);
          d.ox = Math.cos(a) * (c.r + 1); d.oy = Math.sin(a) * (c.r + 1); s.caught += 1; break;
        }
      }
      if (!d.stuck && d.y > EP) { d.dead = 1; s.absorbed += 1; }
    });
    s.tox = s.tox.filter((d) => !d.dead);
  }

  function paint(g, s) {
    // the gut lumen
    P.stripes(g, 0, EP, '#2a2113', '#352a18', 6);
    // epithelium with villi, and the blood beneath it
    P.tissue(g, 0, EP, W, 20, { cw: 13, ch: 9, fill: '#f9c6d3', edge: '#9d4b6a', nuc: '#a855f7' });
    for (let x = 4; x < W; x += 16) P.blob(g, x, EP - 4, 5, 7, '#fbcfe8', '#9d4b6a', '#fff1f2');   // villi
    P.vessel(g, EP + 20, H, s.t, { v: 22, n: 6, lumen: ['#9f1239', '#7f1d1d'] });

    // charcoal particles: dark porous blobs
    s.coal.forEach((c) => {
      P.blob(g, c.x, c.y, c.r, c.r, '#1f2937', '#0b0f16', '#4b5563');
      for (let i = 0; i < 9; i += 1) P.px(g, Math.round(c.x + Math.cos(i * 1.3) * c.r * 0.6), Math.round(c.y + Math.sin(i * 1.9) * c.r * 0.6), 2, 2, '#0b0f16');
    });
    // toxin molecules
    s.tox.forEach((d) => P.mol(g, d.x, d.y, d.hard ? '#f59e0b' : '#22d3ee', { r: 2 }));

    // two counters: absorbed into blood vs caught on charcoal
    P.rect(g, 8, 8, 40, 7, '#0f172a'); P.rect(g, 9, 9, Math.round(38 * Math.min(1, s.absorbed / 30)), 5, '#ef4444');
    P.rect(g, 144, 8, 40, 7, '#0f172a'); P.rect(g, 145, 9, Math.round(38 * Math.min(1, s.caught / 30)), 5, '#22c55e');
    if (s.given) P.glow(g, 96, 64, 30, '148,163,184', 0.1);
  }

  const tags = {
    lum: { ar: 'جوف الأمعاء', en: 'Gut lumen', x: () => 40, y: () => 26, lx: 34, ly: 12 },
    tox: { ar: 'جزيئات السمّ', en: 'Toxin molecules', x: () => 110, y: () => 30, lx: 158, ly: 12 },
    abs: { ar: 'بتنمتصّ للدم', en: 'Absorbed into the blood', x: () => 96, y: () => EP + 24, lx: 34, ly: 112 },
    coal: { ar: 'فحم منشّط', en: 'Activated charcoal', x: (s) => (s.coal[0] ? s.coal[0].x : 40), y: () => 64, lx: 34, ly: 52 },
    area: { ar: 'غرام واحد = 3000 متر مربّع', en: '3000 m² of surface per gram', x: () => 96, y: () => 64, lx: 96, ly: 52 },
    ads: { ar: 'امتزاز على السطح', en: 'Adsorption, not absorption', x: () => 120, y: () => 64, lx: 96, ly: 112 },
    out: { ar: 'بتطلع مع البراز', en: 'Carried out in the stool', x: () => 180, y: () => 64, lx: 158, ly: 52 },
    hard: { ar: 'الفحم ما بيمسك هدول', en: 'Charcoal does not bind these', x: () => 60, y: () => 36, lx: 34, ly: 32 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    charcoal: { tab: ['الفحم', 'Charcoal'], end: 18, ev: [
      cap(0, 'جوف الأمعاء، وجزيئات السمّ نازلة على الظهارة.', 'The gut lumen, with toxin molecules settling on the epithelium.'), [0.4, 'tag', 'lum'], [1.2, 'tag', 'tox'],
      cap(2.4, 'كل جزيء بيوصل الظهارة بينمتصّ وبيروح للدم.', 'Every molecule that reaches the epithelium is absorbed into the blood.'), [2.6, 'tag', 'abs'],
      cap(4.2, 'بنعطي فحم منشّط: حبيبات مسامية مساحتها هائلة.', 'We give activated charcoal: porous particles with an enormous surface.'), [4.6, 'tag', 'coal'], [5.6, 'tag', 'area'],
      cap(7, 'الجزيئات بتلتصق على سطحه — امتزاز مش امتصاص.', 'The molecules stick to its surface — adsorption, not absorption.'), [7.2, 'tag', 'ads'],
      cap(9.2, 'فبتطلع مع الفحم بالبراز بدل ما تفوت للدم.', 'They leave with the charcoal in the stool instead of entering the blood.'), [9.4, 'tag', 'out'],
      cap(11.2, 'بس في مواد الفحم ما بيمسكها أبداً.', 'But there are substances charcoal simply does not bind.'), [11.6, 'tag', 'hard'],
      cap(13.4, 'الحديد والمعادن الثقيلة والـ lithium والكحولات.', 'Iron, heavy metals, lithium and the alcohols.'),
      cap(15.4, 'هدول بدهم ري أمعاء كامل مش فحم.', 'Those need whole bowel irrigation, not charcoal.')] },
  };
  S.def('charcoal', { dive: 'body:gut', figure: true, title: 'الفحم المنشّط', W, H, order: ['charcoal'], scenes, tags, fresh, step, paint });
})();
