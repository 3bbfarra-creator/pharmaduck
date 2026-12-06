/* مشهد «الالتهاب الحاد» (2026-12-05): جرح بيدخّل بكتيريا، والخطوات الخمسة (5 Rs):
   recognition — الخلايا الحارسة (البلاعم والخلايا البدينة) بتحسّ بالجرثوم وبتطلق وسائط (هيستامين، سيتوكينات).
   recruitment — الوعاء بيتوسّع وبتزيد نفاذيته (احمرار، سخونة، تورّم)، والعدلات بتتدحرج وبتلزق وبتطلع من الوعاء.
   removal — العدلات والبلاعم بتبلع البكتيريا.  regulation — الإشارات بتخفّ لما يروح السبب.
   resolution — الأنسجة بتتصلّح وبترجع طبيعية. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const VT = 92, VB = 116;                      // the small vessel at the bottom
  const fresh = (key) => P.base({ key, bac: [], neu: [], sig: [], dil: 0, leak: [], heal: 0, sentinel: 0, phase: 0, spawn: 0 });
  function step(s, dt) {
    const t = s.t;
    s.phase = t < 3 ? 1 : t < 7 ? 2 : t < 12 ? 3 : t < 15 ? 4 : 5;
    if (t < 1.2 && s.bac.length < 12 && Math.random() < dt * 20) s.bac.push({ x: P.rnd(80, 112), y: P.rnd(4, 14), vx: P.rnd(-6, 6), vy: P.rnd(8, 16) });
    s.bac.forEach((b) => { if (b.eaten) return; b.x += b.vx * dt; b.y += b.vy * dt; b.vx += P.rnd(-20, 20) * dt; if (b.y > 60) b.vy = -Math.abs(b.vy); if (b.y < 14) b.vy = Math.abs(b.vy); });
    // signals from the sentinel cells while germs are left
    const left = s.bac.filter((b) => !b.eaten).length;
    s.sentinel += ((t > 0.8 && left ? 1 : 0) - s.sentinel) * dt * 2;
    if (s.sentinel > 0.4 && Math.random() < dt * 10 * (left ? 1 : 0.1)) s.sig.push({ x: P.rnd(40, 150), y: P.rnd(30, 60), life: 0 });
    s.sig.forEach((q) => { q.life += dt; q.y += 18 * dt; }); s.sig = s.sig.filter((q) => q.life < 1.6);
    s.dil += ((t > 3 && t < 14 ? 1 : 0) - s.dil) * dt * 1.2;
    // neutrophils: roll along the vessel, stick, squeeze out, chase the germs
    s.spawn -= dt;
    if (t > 3 && t < 11 && s.spawn <= 0 && s.neu.length < 7) { s.spawn = 0.8; s.neu.push({ x: -4, y: VT + 12, st: 'roll', tgt: null }); }
    s.neu.forEach((n) => {
      if (n.st === 'roll') { n.x += 30 * dt; if (n.x > 60 + s.neu.indexOf(n) * 12) n.st = 'out'; }
      else if (n.st === 'out') { n.y -= 14 * dt; if (n.y < VT - 6) n.st = 'hunt'; }
      else if (n.st === 'hunt') {
        if (!n.tgt || n.tgt.eaten) n.tgt = s.bac.find((b) => !b.eaten && !b.claimed) || null;
        if (n.tgt) { n.tgt.claimed = 1; n.x += (n.tgt.x - n.x) * dt * 1.4; n.y += (n.tgt.y - n.y) * dt * 1.4; if (Math.hypot(n.tgt.x - n.x, n.tgt.y - n.y) < 3) { n.tgt.eaten = 1; n.full = (n.full || 0) + 1; n.tgt = null; } }
        else if (t > 13) { n.y += 10 * dt; n.fade = (n.fade || 0) + dt; }
      }
    });
    // plasma leaking out of the widened vessel (swelling)
    if (s.dil > 0.5 && Math.random() < dt * 8) s.leak.push({ x: P.rnd(10, 180), y: VT, life: 0 });
    s.leak.forEach((l) => { l.life += dt; l.y -= 10 * dt; }); s.leak = s.leak.filter((l) => l.life < 1.4);
    if (t > 15) s.heal = Math.min(1, s.heal + dt * 0.35);
  }
  function paint(g, s) {
    // tissue with the cut on top
    P.stripes(g, 0, VT - 2, '#5b2130', '#64243a', 6);
    P.rect(g, 0, 0, W, 4, '#f2c6a0');
    const gap = Math.round(30 * (1 - s.heal));
    if (gap) P.rect(g, 96 - gap / 2, 0, gap, 4, '#3b0a12');
    // cells of the tissue
    for (let x = 6; x < W; x += 16) for (let y = 12; y < VT - 6; y += 14) { P.rect(g, x, y, 12, 10, 'rgba(242,198,160,.12)'); }
    // sentinel cells (macrophage, mast cell)
    [[50, 40], [140, 46]].forEach(([x, y]) => { P.disc(g, x, y, 5, '#a78bfa'); P.disc(g, x, y, 2, '#5b21b6'); if (s.sentinel > 0.4) P.ring(g, x, y, 7 + (s.t * 6) % 4, 'rgba(250,204,21,.6)'); });
    s.sig.forEach((q) => P.px(g, q.x, q.y, 1, 1, '#facc15'));
    // the vessel, wider and redder while inflamed
    const d = Math.round(s.dil * 4);
    P.rect(g, 0, VT - 2 - d, W, 2, '#e8a1a1'); P.rect(g, 0, VB + d, W, 2, '#e8a1a1');
    P.stripes(g, VT - d, VB + d, s.dil > 0.5 ? '#9f1239' : '#7f1d1d', s.dil > 0.5 ? '#be123c' : '#881337', 6);
    P.stripes(g, VB + d + 2, H, '#3a1630', '#44193a', 6);
    for (let i = 0; i < 12; i += 1) P.disc(g, (i * 17 + s.t * 40) % W, VT + 8 + (i % 3) * 5, 2, '#ef4444');
    s.leak.forEach((l) => P.px(g, l.x, l.y, 1, 2, 'rgba(147,197,253,.7)'));
    s.bac.forEach((b) => { if (!b.eaten) { P.rect(g, b.x - 2, b.y - 1, 5, 3, '#84cc16'); P.px(g, b.x + 3, b.y, 2, 1, '#3f6212'); } });
    s.neu.forEach((n) => { if ((n.fade || 0) > 1.5) return; P.disc(g, n.x, n.y, 4, '#e0f2fe'); P.disc(g, n.x - 1, n.y, 1, '#6366f1'); P.disc(g, n.x + 2, n.y + 1, 1, '#6366f1'); if (n.full) P.px(g, n.x, n.y - 2, 2, 2, '#65a30d'); });
    // the five steps
    for (let i = 1; i <= 5; i += 1) P.rect(g, 6 + (i - 1) * 10, 124, 8, 4, i <= s.phase ? '#4ade80' : 'rgba(255,255,255,.2)');
  }
  const tags = {
    bac: { ar: 'بكتيريا', en: 'Bacteria', x: (s) => (s.bac[0] ? s.bac[0].x : 96), y: (s) => (s.bac[0] ? s.bac[0].y : 20), lx: 150, ly: 18 },
    sent: { ar: 'خلايا حارسة', en: 'Macrophage · mast cell', x: () => 50, y: () => 40, lx: 40, ly: 74 },
    ves: { ar: 'الوعاء بيتوسّع ويرشح', en: 'Vasodilation · leak', x: () => 120, y: () => VT + 4, lx: 140, ly: 76 },
    neu: { ar: 'العدلات', en: 'Neutrophils', x: (s) => (s.neu[0] ? s.neu[0].x : 60), y: (s) => (s.neu[0] ? s.neu[0].y : VT), lx: 30, ly: 70 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    acute: { tab: ['الخطوات الخمسة', 'The 5 Rs'], end: 18, ev: [
      cap(0, '١. التعرّف: الخلايا الحارسة بتحسّ بالبكتيريا وبتطلق وسائط.', '1. Recognition: sentinel cells sense the germs, release mediators.'), [0.6, 'tag', 'bac'], [1.4, 'tag', 'sent'],
      cap(3, '٢. الاستقطاب: الوعاء بيتوسّع وبيرشح (احمرار، حرارة، تورّم)، والعدلات بتطلع منه.', '2. Recruitment: vasodilation, leak; neutrophils leave the vessel.'), [3.2, 'tag', 'ves'], [5, 'tag', 'neu'],
      cap(7.5, '٣. الإزالة: العدلات بتبلع البكتيريا.', '3. Removal: neutrophils engulf the bacteria.'),
      cap(12, '٤. الضبط: لما يروح السبب، الإشارات بتخفّ.', '4. Regulation: signals fade once the cause is gone.'),
      cap(15, '٥. الانحلال والإصلاح: النسيج بيتصلّح وبيرجع طبيعي.', '5. Resolution & repair: the tissue heals.')] },
  };
  S.def('inflam', { dive: 'body:skin', title: 'الالتهاب الحاد', W, H, order: ['acute'], scenes, tags, fresh, step, paint });
})();
