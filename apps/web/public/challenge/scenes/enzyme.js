/* مشهد «الإنزيم والتثبيط» (2026-12-05): الركيزة بتدخل الموقع الفعّال وبتطلع نواتج.
   normal      — كل ما زادت الركيزة زادت السرعة لحد ما الإنزيمات تتشبّع (Vmax).
   competitive — المثبّط بيشبه الركيزة وبينافسها على الموقع الفعّال؛ لما نزيد الركيزة كتير بتغلبه: Vmax نفسه، Km بيزيد.
   noncomp     — المثبّط بيرتبط بمكان تاني وبيغيّر شكل الإنزيم؛ زيادة الركيزة ما بتفيد: Vmax بيقل، Km نفسه. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const EX = [40, 96, 152], EY = 84;
  const fresh = (key) => P.base({ key, enz: EX.map((x) => ({ x, by: null, inh: null, work: 0 })), sub: [], inh: [], prod: [], made: 0, rate: 0, last: 0, more: 0 });
  const add = (s, kind, n) => { for (let i = 0; i < n; i += 1) (kind === 'i' ? s.inh : s.sub).push({ x: P.rnd(8, W - 8), y: P.rnd(8, 50), vx: P.rnd(-14, 14), vy: P.rnd(-14, 14), st: 'free' }); };
  function step(s, dt) {
    const comp = s.key === 'competitive', non = s.key === 'noncomp';
    const move = (m) => { m.vy += 6 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vx += P.rnd(-30, 30) * dt; m.vy += P.rnd(-30, 30) * dt; if (m.x < 6 || m.x > W - 6) m.vx = -m.vx; if (m.y < 6 || m.y > EY - 10) m.vy = -m.vy; m.x = Math.max(6, Math.min(W - 6, m.x)); m.y = Math.max(6, Math.min(EY - 10, m.y)); };
    s.sub.forEach((m) => {
      if (m.st !== 'free') return; move(m);
      const e = s.enz.find((q) => !q.by && !(comp && q.inh) && Math.abs(q.x - m.x) < 14 && m.y > EY - 26);
      if (e && Math.random() < dt * 25) { e.by = m; m.st = 'in'; e.work = non && e.inh ? 99 : 0.6; }
    });
    s.inh.forEach((m) => {
      if (m.st !== 'free') { if (m.st === 'in' && Math.random() < dt * (comp ? 0.6 : 0.05)) { const e = s.enz.find((q) => q.inh === m); e.inh = null; m.st = 'free'; m.vy = -20; } return; }   // a competitive inhibitor lets go now and then
      move(m);
      const e = s.enz.find((q) => !q.inh && (non || !q.by) && Math.abs(q.x - m.x) < 9 && m.y > EY - 22);
      if (e && Math.random() < dt * (comp && s.more ? 2 : 8)) { e.inh = m; m.st = 'in'; }
    });
    s.enz.forEach((e) => {
      if (!e.by) return;
      if (non && e.inh) { e.work = 99; return; }       // a changed enzyme can't finish
      e.work -= dt;
      if (e.work <= 0) { s.sub.splice(s.sub.indexOf(e.by), 1); s.prod.push({ x: e.x - 3, y: EY - 12, vy: -16, vx: -8 }, { x: e.x + 3, y: EY - 12, vy: -16, vx: 8 }); e.by = null; s.made += 1; }
    });
    // keep the substrate topped up to the level of the scene
    const want = 6 + s.more;
    if (s.sub.filter((m) => m.st === 'free').length < want) add(s, 's', 1);
    s.prod.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; }); s.prod = s.prod.filter((p) => p.y > -4);
    s.rate += ((s.made - s.last) / Math.max(dt, 1e-3) - s.rate) * Math.min(1, dt * 0.4); s.last = s.made;
  }
  function paint(g, s) {
    const non = s.key === 'noncomp';
    P.stripes(g, 0, H, '#142a2e', '#173035', 6);
    s.enz.forEach((e) => {
      const bent = non && e.inh, c = bent ? '#64748b' : '#38bdf8', d = bent ? '#334155' : '#0369a1';
      P.blob(g, e.x, EY + 8, 15, 15, c, '#0f172a', 'rgba(255,255,255,.4)'); P.ring(g, e.x, EY + 8, 12, d); for (let i = 0; i < 6; i += 1) P.px(g, e.x - 8 + (i * 5) % 16, EY + 10 + (i * 3) % 8, 2, 1, d);   // folded chain
      // the active site: a notch on top (pinched shut when the shape changes)
      P.rect(g, e.x - (bent ? 2 : 5), EY - 8, bent ? 4 : 10, 9, '#142a2e');
      if (e.inh) { const m = e.inh; if (non) { P.rect(g, e.x + 10, EY + 12, 7, 6, '#ef4444'); } else { P.rect(g, e.x - 4, EY - 8, 8, 8, '#ef4444'); } m.x = non ? e.x + 13 : e.x; m.y = non ? EY + 15 : EY - 4; }
      if (e.by) { P.glow(g, e.x, EY - 4, 10, '250,204,21', 0.35); P.cell(g, e.x - 4, EY - 8, 8, 8, '#facc15', '#a16207'); }
    });
    s.sub.forEach((m) => { if (m.st === 'free') P.cell(g, m.x - 3, m.y - 3, 7, 7, '#facc15', '#a16207'); });
    s.inh.forEach((m) => { if (m.st === 'free') { if (non) P.rect(g, m.x - 3, m.y - 3, 7, 6, '#ef4444'); else P.rect(g, m.x - 3, m.y - 3, 6, 6, '#ef4444'); } });
    s.prod.forEach((p) => P.mol(g, p.x, p.y, '#fde68a'));
    // rate meter
    P.rect(g, W - 10, 8, 6, 50, 'rgba(0,0,0,.45)'); const h = Math.round(48 * Math.min(1, s.rate / 4)); P.rect(g, W - 9, 57 - h, 4, h, '#4ade80');
    P.rect(g, W - 12, 9, 10, 1, '#ffffff88');
  }
  const tags = {
    site: { ar: 'الموقع الفعّال', en: 'Active site', x: () => EX[1], y: () => EY - 4, lx: 60, ly: 120 },
    sub: { ar: 'الركيزة', en: 'Substrate', x: (s) => (s.sub[0] ? s.sub[0].x : 50), y: (s) => (s.sub[0] ? s.sub[0].y : 30), lx: 40, ly: 14 },
    inh: { ar: 'المثبّط', en: 'Inhibitor', x: (s) => (s.inh[0] ? s.inh[0].x : 96), y: (s) => (s.inh[0] ? s.inh[0].y : 40), lx: 120, ly: 14 },
    allo: { ar: 'موقع تاني', en: 'Allosteric site', x: () => EX[1] + 13, y: () => EY + 15, lx: 150, ly: 120 },
    rate: { ar: 'السرعة', en: 'Rate (v)', x: () => W - 7, y: () => 30, lx: 160, ly: 70 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const more = (t) => [t, 'do', (s) => { s.more = 22; }];
  const scenes = {
    normal: { tab: ['بدون مثبّط', 'No inhibitor'], end: 11, ev: [cap(0, 'الركيزة بتدخل الموقع الفعّال وبتطلع نواتج.', 'Substrate enters the active site → products.'), [0.5, 'tag', 'site'], [1.5, 'tag', 'sub'],
      cap(4, 'منزيد الركيزة…', 'Add more substrate…'), more(4), [4.5, 'tag', 'rate'],
      cap(7, 'السرعة بتزيد لحد ما كل الإنزيمات تنشغل: Vmax.', 'The rate rises until every enzyme is busy: Vmax.')] },
    competitive: { tab: ['تنافسي', 'Competitive'], end: 13, ev: [[0, 'do', (s) => add(s, 'i', 5)], cap(0, 'المثبّط بيشبه الركيزة وبيسكّر الموقع الفعّال نفسه.', 'The inhibitor looks like the substrate and takes the active site.'), [1, 'tag', 'inh'],
      cap(4, 'السرعة بتنزل… منزيد الركيزة كتير.', 'The rate drops… now add lots of substrate.'), [4, 'tag', 'rate'], more(5),
      cap(8.5, 'الركيزة الكتير بتغلبه: Vmax بيرجع زي ما هو، بس Km بيزيد.', 'Enough substrate wins: same Vmax, higher Km.')] },
    noncomp: { tab: ['غير تنافسي', 'Non-competitive'], end: 13, ev: [[0, 'do', (s) => add(s, 'i', 2)], cap(0, 'المثبّط بيرتبط بمكان تاني، فبيتغيّر شكل الإنزيم.', 'The inhibitor binds elsewhere and changes the enzyme’s shape.'), [1.2, 'tag', 'allo'],
      cap(4, 'الإنزيم المتغيّر ما بيشتغل… منزيد الركيزة.', 'The changed enzyme can’t work… add more substrate.'), more(5), [5, 'tag', 'rate'],
      cap(8.5, 'ما بتفيد: Vmax بيقل، وKm نفسه.', 'No help: lower Vmax, same Km.')] },
  };
  S.def('enzyme', { dive: 'body:liver', title: 'الإنزيم والتثبيط', W, H, order: ['normal', 'competitive', 'noncomp'], scenes, tags, fresh, step, paint, keep: ['rate'] });
})();
