/* مشهد «التهاب السحايا» (2026-12-08), for pharmacotherapy-data.js (CNS chapter):
   path — bacteria living on the nasopharynx cross the mucosa into the blood, then cross the blood–brain barrier into the
          CSF; they attack the meninges, white cells pour in, the meninges swell and the pressure in the skull rises
          (slides 57–58).
   dexa — killing the bacteria releases their pieces, which set off a burst of inflammation. On the left the antibiotic
          alone; on the right dexamethasone given 10–20 min before (or with) the antibiotic damps that burst: less deafness,
          fewer seizures, fewer deaths (slide 77). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const BR = 34, CSF = [36, 56], VES = [58, 78], EPI = [100, 120];

  const fresh = (key) => P.base({ key, bac: [], wbc: [], icp: 10, inf: 0, side: [{ bac: [], frag: [], ab: [], dx: [], inf: 0 }, { bac: [], frag: [], ab: [], dx: [], inf: 0 }] });

  const diplo = (g, x, y, c) => { P.blob(g, x - 2, y, 2, 2, c || '#f472b6', '#831843'); P.blob(g, x + 2, y, 2, 2, c || '#f472b6', '#831843'); };

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'path') {
      if (!s.bac.length) for (let i = 0; i < 6; i += 1) s.bac.push({ x: 30 + i * 24, y: 124, ph: 0, d: i * 0.25 });
      s.bac.forEach((b, i) => {
        const tt = t - b.d;
        if (tt > 2 && b.ph === 0 && i < 3) b.ph = 1;
        if (b.ph === 1) { b.y += (68 - b.y) * dt * 1.2; if (b.y < 70) b.ph = 2; }
        if (b.ph === 2) { b.x += 28 * dt; if (b.x > 196) b.x = -4; if (tt > 6.2) b.ph = 3; }
        if (b.ph === 3) { b.y += (44 + i * 3 - b.y) * dt * 1.5; }
      });
      if (t > 7.5 && s.bac.length < 16 && Math.random() < dt * 3) s.bac.push({ x: P.rnd(10, 182), y: P.rnd(40, 52), ph: 4, d: 0 });
      if (t > 8.5 && s.wbc.length < 7 && Math.random() < dt * 3) s.wbc.push({ x: P.rnd(16, 176), y: 68, ty: P.rnd(40, 52) });
      s.wbc.forEach((w) => { w.y += (w.ty - w.y) * dt * 1.4; });
      s.inf = t > 8.5 ? Math.min(1, (t - 8.5) / 3) : 0;
      s.icp += ((10 + s.inf * 22) - s.icp) * dt * 1.2;
    } else {
      s.side.forEach((sd, k) => {
        const x0 = k * 96;
        if (!sd.bac.length) for (let i = 0; i < 9; i += 1) sd.bac.push({ x: x0 + 14 + (i % 3) * 26 + P.rnd(-4, 4), y: 44 + Math.floor(i / 3) * 18, dead: 0 });
        if (k === 1 && t > 0.8 && t < 2.5 && sd.dx.length < 10 && Math.random() < dt * 8) sd.dx.push({ x: x0 + P.rnd(6, 90), y: 14 });
        if (t > 3 && t < 5 && sd.ab.length < 12 && Math.random() < dt * 8) sd.ab.push({ x: x0 + P.rnd(6, 90), y: 14 });
        sd.dx.forEach((m) => { m.y += (30 - m.y) * dt * 2; });
        sd.ab.forEach((m) => { m.y += (40 - m.y) * dt * 2; });
        if (t > 5) sd.bac.forEach((b, i) => {
          if (!b.dead && t > 5 + i * 0.25) { b.dead = 1; for (let f = 0; f < 4; f += 1) sd.frag.push({ x: b.x, y: b.y, vx: P.rnd(-10, 10), vy: P.rnd(-10, 10) }); }
        });
        sd.frag.forEach((f) => { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.97; f.vy *= 0.97; });
        const target = t > 5 ? (k === 1 ? 0.3 : 1) : 0;
        sd.inf += (target - sd.inf) * dt * 0.8;
      });
    }
  }

  function paintPath(g, s) {
    // brain (top), CSF under the arachnoid, a vessel with the blood–brain barrier, then the nasopharynx mucosa (bottom)
    const swell = Math.round(s.inf * 4);
    P.rect(g, 0, 0, W, BR - swell, '#f5d0c5');
    for (let x = 0; x < W; x += 16) P.blob(g, x + 8, BR - swell - 4, 9, 5, '#fbcfe8', '#be7c8f');
    P.rect(g, 0, BR - swell, W, 2, '#fda4af');                              // pia
    P.rect(g, 0, CSF[0] - swell + 2, W, CSF[1] - CSF[0] + swell - 2, s.inf > 0.3 ? P.mix('#bae6fd', '#fde68a', s.inf * 0.7) : '#bae6fd');
    P.rect(g, 0, CSF[1], W, 2, '#e9d5ff');                                   // arachnoid / meninges
    if (s.inf > 0) P.glow(g, 96, 46, 90, '248,113,113', 0.18 * s.inf);
    P.vessel(g, VES[0], VES[1], s.t, { n: 7 });
    for (let x = 4; x < W; x += 12) P.px(g, x, VES[0], 2, 3, '#be185d');         // tight junctions of the barrier
    P.rect(g, 0, VES[1], W, EPI[0] - VES[1], '#3b2532');
    for (let x = 0; x < W; x += 16) P.cell(g, x + 1, EPI[0], 14, 20, '#fbcfe8', '#9d174d', '#7c3aed');
    P.rect(g, 0, EPI[1], W, H - EPI[1], '#14222e');
    s.wbc.forEach((w) => P.wbc(g, w.x, w.y, 4));
    s.bac.forEach((b) => diplo(g, b.x, b.y));
  }

  function paintDexa(g, s) {
    s.side.forEach((sd, k) => {
      const x0 = k * 96;
      g.save(); g.beginPath(); g.rect(x0, 0, 95, H); g.clip();
      P.rect(g, x0, 0, 96, 22, '#f5d0c5');
      P.rect(g, x0, 22, 96, 84, P.mix('#bae6fd', '#fca5a5', sd.inf * 0.8));
      P.rect(g, x0, 106, 96, 26, '#f5d0c5');
      for (let x = x0; x < x0 + 96; x += 12) P.blob(g, x + 6, 112, 6, 4, '#fbcfe8', '#be7c8f');
      if (sd.inf > 0.05) P.glow(g, x0 + 48, 64, 60, '239,68,68', 0.35 * sd.inf);
      sd.dx.forEach((m) => { P.glow(g, m.x, m.y, 4, '96,165,250', 0.5); P.mol(g, m.x, m.y, '#60a5fa', { r: 1 }); });
      sd.ab.forEach((m) => P.mol(g, m.x, m.y, '#facc15', { r: 1 }));
      sd.bac.forEach((b) => { if (!b.dead) diplo(g, b.x, b.y); });
      sd.frag.forEach((f) => P.px(g, f.x, f.y, 1, 1, '#f9a8d4'));
      // the meter of inflammation
      P.rect(g, x0 + 8, 124, 80, 4, 'rgba(0,0,0,.45)'); P.rect(g, x0 + 8, 124, Math.round(80 * sd.inf), 4, sd.inf > 0.6 ? '#ef4444' : '#facc15');
      g.restore();
    });
    P.rect(g, 95, 0, 2, H, '#0f172a');
  }

  const tags = {
    np: { ar: 'عايشة بالبلعوم الأنفي', en: 'Colonise the nasopharynx', x: () => 54, y: () => 124, lx: 60, ly: 92 },
    blood: { ar: 'بتفوت الدم', en: 'Enter the bloodstream', x: (s) => (s.bac[0] ? s.bac[0].x : 60), y: () => 68, lx: 150, ly: 92 },
    bbb: { ar: 'الحاجز الدموي الدماغي', en: 'Blood–brain barrier', x: () => 120, y: () => VES[0] + 1, lx: 150, ly: 92 },
    csf: { ar: 'بالسائل الشوكي حوالين السحايا', en: 'In the CSF around the meninges', x: () => 60, y: () => 46, lx: 96, ly: 15 },
    wbc: { ar: 'كريات بيض والتهاب', en: 'White cells, inflammation', x: (s) => (s.wbc[0] ? s.wbc[0].x : 100), y: (s) => (s.wbc[0] ? s.wbc[0].y : 46), lx: 150, ly: 26 },
    alone: { ar: 'المضاد لحاله', en: 'Antibiotic alone', x: () => 48, y: () => 64, lx: 48, ly: 10, always: 1 },
    withdx: { ar: 'ديكساميثازون قبله', en: 'Dexamethasone first', x: () => 144, y: () => 64, lx: 144, ly: 10, always: 1 },
    dx: { ar: 'قبل المضاد بـ 10–20 دقيقة', en: '10–20 min before the antibiotic', x: (s) => (s.side[1].dx[0] ? s.side[1].dx[0].x : 140), y: () => 30, lx: 144, ly: 96 },
    burst: { ar: 'موجة التهاب: صمم وتشنّجات', en: 'Inflammatory burst: deafness, seizures', x: () => 48, y: () => 80, lx: 48, ly: 96 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    path: { tab: ['كيف بتوصل؟', 'How it gets there'], end: 13, ev: [
      cap(0, 'البكتيريا عايشة بآخر الأنف والحلق، وبتنتقل باللعاب.', 'The bacteria live in the nasopharynx and spread by saliva.'), [0.5, 'tag', 'np'],
      cap(2.2, 'بتعبر المخاطية وبتفوت مجرى الدم.', 'They cross the mucosa into the bloodstream.'), [3.6, 'tag', 'blood'],
      cap(6.2, 'بتعبر الحاجز الدموي الدماغي للسائل الشوكي.', 'They cross the blood–brain barrier into the CSF.'), [6.4, 'tag', 'bbb'], [7.8, 'tag', 'csf'],
      cap(8.6, 'الكريات البيض بتهجم، والسحايا بتنفخ والضغط بالجمجمة بيعلى.', 'White cells pour in, the meninges swell and intracranial pressure rises.'), [9, 'tag', 'wbc'],
      cap(11.2, 'حرارة وصداع ورقبة متيبّسة: علاج فوري، ممكن يموت خلال 24 ساعة.', 'Fever, headache, stiff neck: treat at once, death can come within 24 h.')] },
    dexa: { tab: ['الديكساميثازون', 'Dexamethasone'], end: 12, ev: [
      cap(0, 'نفس العدوى بجهتين: يسار المضاد لحاله، ويمين ديكساميثازون أول.', 'The same infection twice: left antibiotic alone, right dexamethasone first.'), [0.2, 'tag', 'alone'], [0.2, 'tag', 'withdx'],
      cap(1, 'الديكساميثازون قبل المضاد بـ 10–20 دقيقة، أو معه.', 'Dexamethasone 10–20 min before the antibiotic, or with it.'), [1.4, 'tag', 'dx'],
      cap(3.2, 'المضاد بيوصل وبيقتل البكتيريا…', 'The antibiotic arrives and kills the bacteria…'),
      cap(5.6, '…وقطعها بتطلق موجة التهاب بتأذي الدماغ والسمع.', '…and their pieces set off a burst of inflammation that harms the brain and hearing.'), [7.2, 'tag', 'burst'],
      cap(9, 'مع الديكساميثازون الموجة أصغر: صمم وتشنّجات ووفيات أقل.', 'With dexamethasone the burst is smaller: less deafness, fewer seizures and deaths.')] },
  };
  S.def('meningitis', { dive: 'body:brain', title: 'التهاب السحايا', W, H, order: ['path', 'dexa'], scenes, tags, fresh, step,
    paint: (g, s) => (s.key === 'path' ? paintPath(g, s) : paintDexa(g, s)),
    badge: (s) => (s.key === 'path' ? `ICP ${Math.round(s.icp)}` : '') });
})();
