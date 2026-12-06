/* مشهد «مستقبل GABAA والبنزوديازيبينات» (2026-12-05): المستقبل قناة كلورايد.
   gaba  — الـ GABA بيرتبط فالقناة بتنفتح لحظة، الكلورايد بيدخل، والخلية بتصير سالبة أكتر (فرط استقطاب): أهدأ.
   bzd   — البنزوديازيبين بيرتبط بمكان تاني (بين ألفا وغاما) وبيزيد تكرار انفتاح القناة مع الـ GABA: كلورايد أكتر، تهدئة.
   alone — البنزوديازيبين لحاله، بدون GABA، ما بيفتح القناة؛ عشان هيك أأمن من الباربيتيورات. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MT = 54, MB = 70, CX = [64, 128];
  const fresh = (key) => P.base({ key, ch: CX.map((x) => ({ x, open: 0, g: 0, b: key !== 'gaba' })), cl: [], inn: 0, v: 0, gaba: [] });
  function step(s, dt) {
    const k = s.key;
    if (s.cl.length < 40 && Math.random() < dt * 20) s.cl.push({ x: P.rnd(6, W - 6), y: P.rnd(6, MT - 6), vx: P.rnd(-10, 10), vy: P.rnd(-10, 10), inside: 0 });
    if (k !== 'alone' && Math.random() < dt * 2.2) s.gaba.push({ x: P.rnd(10, W - 10), y: 4, to: Math.floor(Math.random() * 2), life: 0 });
    s.gaba.forEach((q) => { const c = s.ch[q.to]; q.life += dt; q.x += (c.x - 8 - q.x) * dt * 2; q.y += (MT - 6 - q.y) * dt * 2; if (q.life > 1 && !q.used) { q.used = 1; c.g = 1; } });
    s.gaba = s.gaba.filter((q) => q.life < 1.6);
    s.ch.forEach((c) => {
      c.g = Math.max(0, c.g - dt * 0.8);
      // with GABA on it opens now and then; a benzodiazepine on it makes it open much more often
      const p = c.g > 0 ? (c.b && k !== 'alone' ? 6 : 1.8) : 0;
      if (c.open <= 0 && Math.random() < dt * p) c.open = 0.5;
      c.open -= dt;
    });
    s.cl.forEach((q) => {
      if (q.inside) { q.y += 10 * dt; q.x += P.rnd(-6, 6) * dt; if (q.y > H - 4) q.gone = 1; return; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.vx += P.rnd(-20, 20) * dt; q.vy += P.rnd(-20, 20) * dt + 4 * dt;
      const oc = s.ch.find((o) => o.open > 0 && Math.abs(o.x - q.x) < 34 && q.y > MT - 30); if (oc) { q.vx += (oc.x - q.x) * dt * 3; q.vy += 30 * dt; }   // an open pore draws the ions in (down their gradient)
      if (q.x < 4 || q.x > W - 4) q.vx = -q.vx; if (q.y < 4) q.vy = Math.abs(q.vy);
      if (q.y > MT - 3) {
        const c = s.ch.find((o) => o.open > 0 && Math.abs(o.x - q.x) < 8);
        if (c) { q.inside = 1; q.x = c.x; q.y = MB + 2; s.inn += 1; } else { q.y = MT - 3; q.vy = -Math.abs(q.vy); }
      }
    });
    s.cl = s.cl.filter((q) => !q.gone);
    s.v += ((s.inn - (s.lastIn || 0)) / Math.max(dt, 1e-3) - s.v) * Math.min(1, dt * 0.5); s.lastIn = s.inn;
  }
  function paint(g, s) {
    P.stripes(g, 0, MT, '#13283a', '#163044', 6); P.stripes(g, MB, H, '#3a1630', '#44193a', 6);
    for (let x = 0; x < W; x += 4) { P.disc(g, x + 1, MT + 1, 1, '#f2c6a0'); P.disc(g, x + 1, MB - 2, 1, '#d99c76'); P.px(g, x + 1, MT + 3, 1, MB - MT - 6, '#b46a5a'); }
    s.ch.forEach((c) => {
      const o = c.open > 0 ? 3 : 0;
      P.rect(g, c.x - 10 - o, MT - 6, 8, MB - MT + 12, '#38bdf8'); P.rect(g, c.x + 2 + o, MT - 6, 8, MB - MT + 12, '#0ea5e9');
      if (c.g > 0) P.rect(g, c.x - 12, MT - 8, 4, 4, '#facc15');                 // GABA on its site
      if (c.b) P.rect(g, c.x + 8, MT - 8, 4, 4, '#a78bfa');                       // benzodiazepine on its own site
    });
    s.gaba.forEach((q) => { if (!q.used) P.rect(g, q.x - 1, q.y - 1, 3, 3, '#facc15'); });
    s.cl.forEach((q) => P.disc(g, q.x, q.y, 1, '#4ade80'));
    // membrane potential: more Cl⁻ in → more negative
    const neg = Math.min(1, s.v / 6);
    P.rect(g, 10, 118, 80, 6, 'rgba(0,0,0,.4)'); P.rect(g, 10, 118, Math.round(20 + 60 * neg), 6, '#60a5fa');
  }
  const tags = {
    ch: { ar: 'قناة كلورايد (GABAA)', en: 'Cl⁻ channel · GABAA', x: () => CX[0], y: () => MT + 8, lx: 30, ly: 90 },
    gaba: { ar: 'GABA', en: 'GABA', x: () => CX[0] - 10, y: () => MT - 6, lx: 30, ly: 20 },
    bzd: { ar: 'البنزوديازيبين: موقع تاني', en: 'BZD site (α/γ)', x: () => CX[1] + 10, y: () => MT - 6, lx: 150, ly: 20 },
    cl: { ar: 'الكلورايد بيدخل', en: 'Cl⁻ flows in', x: () => CX[1], y: () => MB + 6, lx: 150, ly: 96 },
    hyp: { ar: 'فرط استقطاب: الخلية أهدأ', en: 'Hyperpolarization', x: () => 50, y: () => 121, lx: 150, ly: 118 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    gaba: { tab: ['GABA لحاله', 'GABA alone'], end: 10, ev: [cap(0, 'مستقبل GABAA قناة كلورايد بالغشاء.', 'The GABAA receptor is a chloride channel.'), [0.4, 'tag', 'ch'],
      cap(2.5, 'الـ GABA بيرتبط، فالقناة بتنفتح لحظة والكلورايد بيدخل.', 'GABA binds; the channel opens briefly and Cl⁻ enters.'), [2.5, 'tag', 'gaba'], [4.5, 'tag', 'cl'],
      cap(6.5, 'الخلية بتصير سالبة أكتر، فبتصعب إثارتها.', 'The cell becomes more negative — harder to fire.'), [6.5, 'tag', 'hyp']] },
    bzd: { tab: ['+ بنزوديازيبين', '+ Benzodiazepine'], end: 10, ev: [cap(0, 'البنزوديازيبين بيرتبط بموقع تاني بين ألفا وغاما.', 'A benzodiazepine binds its own site (between α and γ).'), [0.4, 'tag', 'bzd'],
      cap(3, 'مع الـ GABA، القناة بتنفتح أكتر بكتير.', 'With GABA, the channel opens much more often.'), [3.5, 'tag', 'cl'],
      cap(6.5, 'كلورايد أكتر جوّا: تهدئة، نوم، ومضاد قلق وتشنّج.', 'More Cl⁻ in: calming, sleep, anti-anxiety, anticonvulsant.'), [6.5, 'tag', 'hyp']] },
    alone: { tab: ['بدون GABA', 'Without GABA'], end: 9, ev: [cap(0, 'البنزوديازيبين موجود، بس ما في GABA.', 'Benzodiazepine on board, but no GABA.'), [0.4, 'tag', 'bzd'],
      cap(3, 'القناة ما بتنفتح لحالها: بيحتاج GABA ليشتغل.', 'The channel stays shut: it needs GABA to work.'), [3, 'tag', 'ch'],
      cap(6, 'عشان هيك أأمن من الباربيتيورات، اللي بجرعات عالية بتفتحها لحالها.', 'Safer than barbiturates, which at high doses open it alone.')] },
  };
  S.def('gaba', { dive: 'body:brain', title: 'مستقبل GABAA والبنزوديازيبينات', W, H, order: ['gaba', 'bzd', 'alone'], scenes, tags, fresh, step, paint });
})();
