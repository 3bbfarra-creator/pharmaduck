/* مشهد «عدم ثبات المستحلب» (2026-12-05): مستحلب زيت بماء (o/w) بالقنينة، والترتيب المتوقع:
   flocculation (قطرات بتتجمّع، بترجع بالرج) ← creaming (القطرات الأخف بتطلع لفوق وبتعمل طبقة، بترجع بالرج)
   ← coalescence (القطرات بتندمج وبتكبر) ← cracking (طبقة زيت منفصلة، ما بترجع). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const JX = 52, JW = 88, TOP = 14, BOT = 118;
  const fresh = (key) => { const s = P.base({ key, d: [], oil: 0, stage: 0 }); for (let i = 0; i < 70; i += 1) s.d.push({ x: P.rnd(JX + 4, JX + JW - 4), y: P.rnd(TOP + 6, BOT - 4), r: 2, vx: 0, vy: 0 }); return s; };
  function step(s, dt) {
    const t = s.t;
    s.stage = t < 3 ? 0 : t < 6 ? 1 : t < 10 ? 2 : t < 13 ? 3 : 4;
    if (s.shook) { s.shook -= dt; s.d.forEach((q) => { q.y = P.rnd(TOP + 6, BOT - 4); q.x = P.rnd(JX + 4, JX + JW - 4); }); return; }
    s.d.forEach((q) => {
      if (q.gone) return;
      q.x += P.rnd(-4, 4) * dt; q.y += P.rnd(-4, 4) * dt;
      if (s.stage >= 1) { const n = s.d.find((o) => o !== q && !o.gone && Math.hypot(o.x - q.x, o.y - q.y) < 9); if (n) { q.x += (n.x - q.x) * dt * 0.8; q.y += (n.y - q.y) * dt * 0.8; } }   // clumping
      if (s.stage >= 2) q.y -= (4 + q.r * 3) * dt;                                                                                        // rising (oil is lighter)
      q.x = Math.max(JX + q.r + 1, Math.min(JX + JW - q.r - 1, q.x)); q.y = Math.max(TOP + q.r + 2 + s.oil, Math.min(BOT - q.r - 1, q.y));
    });
    if (s.stage >= 3) {   // merging
      for (const q of s.d) { if (q.gone) continue; const n = s.d.find((o) => o !== q && !o.gone && Math.hypot(o.x - q.x, o.y - q.y) < q.r + o.r); if (n && Math.random() < dt * 3) { q.r = Math.min(7, Math.sqrt(q.r * q.r + n.r * n.r)); n.gone = 1; } }
    }
    if (s.stage >= 4) { s.d.forEach((q) => { if (!q.gone && q.y < TOP + s.oil + q.r + 4 && Math.random() < dt * 2) { q.gone = 1; s.oil = Math.min(22, s.oil + q.r * 0.35); } }); }
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#14232b', '#172830', 6);
    P.rect(g, JX - 2, TOP - 4, JW + 4, BOT - TOP + 8, '#cbd5e1'); P.grad(g, JX, TOP - 2, JW, BOT + 1, '#eff6ff', '#bfdbfe'); P.rect(g, JX + 2, TOP, 2, BOT - TOP - 4, 'rgba(255,255,255,.6)');
    if (s.oil) P.rect(g, JX, TOP - 2, JW, Math.round(s.oil), '#facc15');
    s.d.forEach((q) => { if (!q.gone) { const r = Math.max(1, Math.round(q.r)); P.blob(g, q.x, q.y, r, r, '#eab308', '#854d0e', '#fef9c3'); } });
    // the stage bar
    ['floc', 'cream', 'coal', 'crack'].forEach((k, i) => P.rect(g, 6, 24 + i * 22, 6, 18, i < s.stage ? (i < 2 ? '#4ade80' : '#f87171') : 'rgba(255,255,255,.15)'));
  }
  const tags = {
    floc: { ar: 'تلبّد', en: 'Flocculation', x: () => 9, y: () => 33, lx: 30, ly: 20 },
    cream: { ar: 'تقشّد: طبقة فوق', en: 'Creaming', x: () => 96, y: () => TOP + 12, lx: 165, ly: 30 },
    coal: { ar: 'اندماج: القطرات بتكبر', en: 'Coalescence', x: (s) => { const q = s.d.find((o) => !o.gone && o.r > 3); return q ? q.x : 96; }, y: (s) => { const q = s.d.find((o) => !o.gone && o.r > 3); return q ? q.y : 40; }, lx: 165, ly: 70 },
    crack: { ar: 'انكسار: طبقة زيت', en: 'Cracking (irreversible)', x: () => 96, y: () => TOP + 4, lx: 165, ly: 110 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    unstable: { tab: ['من التلبّد للانكسار', 'Floc → cracking'], end: 17, ev: [cap(0, 'مستحلب زيت بماء: قطرات زيت صغيرة موزّعة بالمي.', 'An o/w emulsion: small oil droplets spread through water.'),
      cap(3, 'التلبّد: القطرات بتتجمّع، بس بترجع بالرج.', 'Flocculation: droplets clump — reversible by shaking.'), [3, 'tag', 'floc'],
      cap(6, 'التقشّد: الزيت أخف، فبيطلع لفوق وبيعمل طبقة؛ برضه بيرجع بالرج.', 'Creaming: lighter oil rises into a layer — still reversible.'), [6.5, 'tag', 'cream'],
      cap(10, 'الاندماج: القطرات بتلتحم وبتكبر.', 'Coalescence: droplets fuse and grow.'), [10.5, 'tag', 'coal'],
      cap(13, 'الانكسار: طبقة زيت منفصلة، وما بترجع.', 'Cracking: a separate oil layer — irreversible.'), [13.5, 'tag', 'crack']] },
    shake: { tab: ['منرجّه بالتقشّد', 'Shake at creaming'], end: 11, ev: [cap(0, 'خلّيه لحد التقشّد…', 'Let it cream…'), [3, 'tag', 'floc'], [6.5, 'tag', 'cream'],
      [8, 'do', (s) => { s.shook = 0.6; }], [8.6, 'do', (s) => { s.t = 0.5; s.fired = 99; }], cap(8, 'منرجّ: القطرات بترجع تتوزّع، لأنه ما صار اندماج.', 'Shake: it disperses again — nothing has fused yet.')] },
  };
  S.def('emulsion', { dive: 'bottle', title: 'عدم ثبات المستحلب', W, H, order: ['unstable', 'shake'], scenes, tags, fresh, step, paint });
})();
