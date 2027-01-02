/* مشهد «ذات الرئة» (2026-12-08), for pharmacotherapy-data.js (RTI chapter, «ذات الرئة: شو بيصير بالحويصلات؟»):
   alv  — three alveoli over a capillary. Inhaled bacteria reach the middle alveolus; oedema fluid fills it and spreads to the
          next alveoli through the pores of Kohn; neutrophils and red cells leave the capillary into the fluid, then
          macrophages come. The airspace is solid (consolidation), so oxygen cannot cross: SpO₂ falls (hypoxaemia).
   hep  — the infection spreads outwards: the newer, peripheral alveoli are red (red hepatization), the older central ones
          grey (grey hepatization, macrophages). Pneumococcus clears without lasting damage; S. aureus, gram-negative
          rods and anaerobes break the walls and leave a cavity (abscess). (Slide 3 of the RTI chapter.) */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const AL = [[44, 54], [96, 54], [148, 54]], R = 21, CAP = [92, 108];   // alveoli centres · capillary band

  const fresh = (key) => P.base({ key, fill: [0, 0, 0], stage: ['air', 'air', 'air'], bac: [], cells: [], mac: [], o2: 98, wall: 1, heal: 0 });

  function step(s, dt) {
    const t = s.t, k = s.key;
    if (k === 'alv') {
      if (t > 1 && t < 3 && Math.random() < dt * 10) s.bac.push({ x: 96 + P.rnd(-3, 3), y: 4, vy: P.rnd(14, 20), a: P.rnd(0, 6) });
      s.bac.forEach((b) => { if (b.y < AL[1][1] + 6) b.y += b.vy * dt; b.x += Math.sin(t * 3 + b.a) * 6 * dt; });
      if (t > 3.5) s.fill[1] = Math.min(1, s.fill[1] + dt * 0.28);                       // oedema in the first alveolus
      if (t > 6) { s.fill[0] = Math.min(0.85, s.fill[0] + dt * 0.2); s.fill[2] = Math.min(0.85, s.fill[2] + dt * 0.2); }   // through the pores of Kohn
      if (t > 5 && s.cells.length < 16 && Math.random() < dt * 6) {
        const i = [0, 1, 2][Math.floor(Math.random() * 3)];
        if (s.fill[i] > 0.3) s.cells.push({ i, x: AL[i][0] + P.rnd(-10, 10), y: CAP[0], ty: AL[i][1] + P.rnd(-6, 12), w: Math.random() < 0.55 });
      }
      s.cells.forEach((c) => { c.y += (c.ty - c.y) * dt * 1.6; });
      if (t > 9 && s.mac.length < 3) s.mac.push({ i: s.mac.length, x: AL[s.mac.length][0], y: AL[s.mac.length][1] + 4 });
      const solid = (s.fill[0] + s.fill[1] + s.fill[2]) / 3;
      s.o2 += ((98 - solid * 14) - s.o2) * dt * 1.5;
    } else {
      // centrifugal spread: centre grey first, periphery red later; then two outcomes
      s.fill = [1, 1, 1];
      s.stage = [t > 2 ? 'red' : 'air', t > 0.5 ? (t > 4 ? 'gray' : 'red') : 'air', t > 2 ? 'red' : 'air'];
      if (t > 4 && s.mac.length < 2) s.mac.push({ i: 1, x: 96 + (s.mac.length ? 8 : -8), y: 58 });
      if (t > 8) s.heal = Math.min(1, s.heal + dt * 0.4);
      s.wall = t > 8 ? Math.max(0, 1 - (t - 8) * 0.5) : 1;
    }
  }

  function alveolus(g, s, i) {
    const [cx, cy] = AL[i];
    const stage = s.stage[i];
    let fluid = '#7dd3fc';
    if (stage === 'red') fluid = '#e11d48'; else if (stage === 'gray') fluid = '#94a3b8';
    // the airspace, then the fluid level inside it (clipped to the sac)
    P.blob(g, cx, cy, R, R, '#0d2633', '#f9a8d4', 'rgba(255,255,255,.25)');
    const f = s.fill[i];
    if (f > 0) {
      g.save(); g.beginPath(); g.arc(cx, cy, R - 2, 0, Math.PI * 2); g.clip();
      const top = Math.round(cy + R - f * R * 2);
      P.rect(g, cx - R, top, R * 2, cy + R - top, fluid); P.rect(g, cx - R, top, R * 2, 1, 'rgba(255,255,255,.45)');
      if (stage === 'air') for (let k = 0; k < 4; k += 1) P.px(g, cx - 10 + k * 6, top + 3 + ((k * 3) % 5), 1, 1, 'rgba(255,255,255,.5)');
      if (stage !== 'air') for (let k = 0; k < 9; k += 1) P.rbc(g, cx - 12 + ((k * 7) % 24), cy - 6 + ((k * 5) % 16), 2);
      g.restore();
    }
    // alveolar wall: type I cells (flat nuclei) around the rim
    for (let a = 0; a < 6; a += 1) { const r = a * Math.PI / 3 + 0.3; P.px(g, cx + Math.cos(r) * (R - 1), cy + Math.sin(r) * (R - 1), 2, 1, '#be185d'); }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#0c1f27', '#10262f', 6);
    // the bronchiole branching down into the three alveoli
    P.rect(g, 92, 0, 8, 20, '#f9a8d4'); P.rect(g, 94, 0, 4, 20, '#0d2633');
    P.line(g, 96, 20, 44, 32, '#f9a8d4', 3); P.line(g, 96, 20, 148, 32, '#f9a8d4', 3); P.line(g, 96, 20, 96, 32, '#f9a8d4', 3);
    // the capillary underneath
    P.vessel(g, CAP[0], CAP[1], s.t, { v: 22, n: 10 });
    AL.forEach((_, i) => alveolus(g, s, i));
    // pores of Kohn between neighbours
    [70, 122].forEach((x) => { P.rect(g, x - 2, 52, 4, 5, s.fill[1] > 0.5 ? '#7dd3fc' : '#0d2633'); });
    s.bac.forEach((b) => { P.mol(g, b.x - 1, b.y, '#a3e635', { r: 1, pair: '#a3e635', edge: '#365314' }); });
    s.cells.forEach((c) => (c.w ? P.wbc(g, c.x, c.y, 3, { lobes: 3 }) : P.rbc(g, c.x, c.y, 2)));
    s.mac.forEach((m) => P.body(g, m.x, m.y, 5, '#fde68a', '#a16207', '#92400e'));
    if (s.key === 'alv') {
      // oxygen crossing (fades as the sacs fill)
      AL.forEach(([cx], i) => { const a = 1 - s.fill[i]; if (a > 0.15) for (let k = 0; k < 3; k += 1) { const y = 76 + ((s.t * 18 + k * 6) % 16); P.px(g, cx - 4 + k * 4, y, 2, 2, `rgba(56,189,248,${a})`); } });
    } else {
      // outcome: strep heals (air comes back) vs S. aureus: wall breaks into a cavity
      if (s.heal > 0) {
        g.save(); g.beginPath(); g.arc(AL[0][0], AL[0][1], R - 2, 0, Math.PI * 2); g.clip(); P.rect(g, AL[0][0] - R, AL[0][1] - R, R * 2, Math.round(R * 2 * s.heal), '#0d2633'); g.restore();
        if (s.wall < 1) { P.blob(g, AL[2][0], AL[2][1], R + 4, R + 2, '#3f1d2b', '#7f1d1d'); P.blob(g, AL[2][0], AL[2][1] + 4, R - 4, R - 8, '#a16207', '#713f12'); }
      }
    }
  }

  const tags = {
    alv: { ar: 'حويصلة هوائية', en: 'Alveolus', x: () => 44, y: () => 40, lx: 30, ly: 84 },
    bac: { ar: 'بكتيريا منشفطة', en: 'Inhaled bacteria', x: (s) => (s.bac[0] ? s.bac[0].x : 96), y: (s) => (s.bac[0] ? s.bac[0].y : 30), lx: 140, ly: 15 },
    ede: { ar: 'سائل وذمة', en: 'Oedema fluid', x: () => 96, y: () => 64, lx: 96, ly: 84 },
    kohn: { ar: 'فتحات كوهن', en: 'Pores of Kohn', x: () => 122, y: () => 54, lx: 160, ly: 24 },
    wbc: { ar: 'كريات بيضا وحمرا', en: 'PMNs + RBCs', x: (s) => (s.cells[0] ? s.cells[0].x : 44), y: (s) => (s.cells[0] ? s.cells[0].y : 60), lx: 30, ly: 84 },
    mac: { ar: 'بلاعم', en: 'Macrophages', x: (s) => (s.mac[0] ? s.mac[0].x : 44), y: (s) => (s.mac[0] ? s.mac[0].y : 58), lx: 30, ly: 84 },
    cons: { ar: 'تصلّد: ما في هوا', en: 'Consolidation', x: () => 96, y: () => 54, lx: 96, ly: 15 },
    o2: { ar: 'الأكسجين ما بيعبر', en: 'Hypoxaemia', x: () => 96, y: () => 84, lx: 150, ly: 122 },
    red: { ar: 'جديد بالأطراف: أحمر', en: 'Red hepatization', x: () => 148, y: () => 54, lx: 160, ly: 15 },
    gray: { ar: 'قديم بالمركز: رمادي', en: 'Gray hepatization', x: () => 96, y: () => 54, lx: 96, ly: 84 },
    heal: { ar: 'العقدية: بترجع طبيعية', en: 'Strep: no lasting damage', x: () => 44, y: () => 54, lx: 30, ly: 84 },
    cav: { ar: 'العنقودية: خراج وتجويف', en: 'S. aureus: abscess, cavity', x: () => 148, y: () => 60, lx: 150, ly: 122 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    alv: { tab: ['التصلّد', 'Consolidation'], end: 14, ev: [
      cap(0, 'تلات حويصلات فوق شعيرة دموية: الأكسجين بيعبر بسهولة.', 'Three alveoli over a capillary: oxygen crosses freely.'), [0.4, 'tag', 'alv'],
      cap(1.2, 'البكتيريا بتنشفط أو بتنتنفّس كقطيرات صغيرة…', 'Bacteria are aspirated or inhaled as small droplets…'), [1.6, 'tag', 'bac'],
      cap(3.6, '…وبتعمل وذمة بالحويصلة.', '…and cause oedema in the alveolus.'), [4, 'tag', 'ede'],
      cap(6, 'السائل بينتشر للحويصلات الجنب عبر فتحات كوهن.', 'The fluid spreads to neighbours through the pores of Kohn.'), [6.2, 'tag', 'kohn'],
      cap(7.5, 'كريات بيضا وحمرا بتطلع من الشعيرة، وبعدين البلاعم.', 'PMNs and red cells leave the capillary, then macrophages.'), [7.8, 'tag', 'wbc'], [9.4, 'tag', 'mac'],
      cap(11, 'الحويصلات صارت صلبة (تصلّد): الأكسجين ما بيعبر، فبيصير نقص أكسجة.', 'The airspace is solid (consolidation): oxygen cannot cross → hypoxaemia.'), [11, 'tag', 'cons'], [12, 'tag', 'o2']] },
    hep: { tab: ['أحمر ورمادي', 'Red → gray'], end: 13, ev: [
      cap(0, 'العدوى بتمتدّ من المركز للأطراف.', 'The infection spreads centrifugally.'),
      cap(2.2, 'المناطق الجديدة بالأطراف حمرا: دم وكريات بيضا.', 'Newer peripheral regions are red (red hepatization).'), [2.4, 'tag', 'red'],
      cap(4.5, 'المناطق القديمة بالمركز رمادية: بلاعم وخلايا ميتة.', 'Older central regions are gray (gray hepatization).'), [4.8, 'tag', 'gray'],
      cap(8, 'العقدية ما بتعمل تخريب دائم: الحويصلة بترجع.', 'Streptococcal pneumonia does not destroy tissue permanently.'), [8.4, 'tag', 'heal'],
      cap(10, 'العنقودية والسالبة واللاهوائيات بتكسّر الجدار: خراج.', 'S. aureus, gram-negative rods and anaerobes leave a cavity.'), [10.4, 'tag', 'cav']] },
  };
  S.def('pneumonia', { dive: 'body:lung', title: 'ذات الرئة بالحويصلات', W, H, order: ['alv', 'hep'], scenes, tags, fresh, step, paint,
    badge: (s) => (s.key === 'alv' ? `SpO2 ${Math.round(s.o2)}%` : '') });
})();
