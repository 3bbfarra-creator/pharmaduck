/* مشهد «الذبحة الصدرية» (2026-12-08), for pharmacotherapy-data.js (CHD chapter):
   demand  — a plaque narrows the coronary artery. At rest the flow still meets the muscle's need; on effort the heart
             beats faster and needs more oxygen, the narrowed artery cannot raise its flow, and the muscle becomes
             ischaemic (pain) until the effort stops. Every angina drug either raises supply or lowers demand (368–370).
   nitrate — nitrates give NO; NO turns on guanylate cyclase, cGMP rises and the smooth muscle relaxes. Veins more than
             arteries, so venous return and preload fall most; afterload falls too and the coronaries widen.
             Tolerance: 8–10 nitrate-free hours a day (371–372).
   beta    — noradrenaline on β1 receptors drives the rate; a β-blocker sits on them: slower rate, less force, lower
             demand, and a longer diastole in which the inner layer of the muscle fills (377–378).
   lysis   — a clot shuts the artery (STEMI). A thrombolytic turns plasminogen into plasmin, which cuts the fibrin and
             opens the artery; best in the first 3 h, up to 12 h, never for NSTEMI. Primary PCI is the better choice when
             it can be done quickly (418–420). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const COR = [18, 36];          // coronary artery band (y)
  const fresh = (key) => P.base({ key, hr: 70, beat: 0, isch: 0, o2: [], need: 0.4, no: [], cg: [], relax: 0, ne: [], bb: [], clot: 1, pl: [], fib: [], flow: 1, ph: 0 });

  function step(s, dt) {
    const t = s.t, k = s.key;
    let hrT = 70;
    if (k === 'demand') hrT = t > 3.5 && t < 9.5 ? 140 : 70;
    if (k === 'beta') hrT = t < 4.5 ? 110 : 58;
    if (k === 'nitrate' || k === 'lysis') hrT = 76;
    s.hr += (hrT - s.hr) * dt * 1.2;
    s.ph += dt * s.hr / 60; s.beat = Math.max(0, Math.cos(s.ph * Math.PI * 2)) ** 8;
    if (k === 'demand') {
      s.need = (s.hr - 40) / 140;
      if (Math.random() < dt * 9) s.o2.push({ x: -2, y: P.rnd(COR[0] + 4, COR[1] - 4) });
      s.o2.forEach((o) => { o.x += 40 * dt; if (o.x > 60 && !o.down) { o.down = 1; o.tx = P.rnd(70, 186); } if (o.down) { o.y += (P.rnd(60, 116) - o.y) * dt * 0.8; o.x += (o.tx - o.x) * dt; } });
      s.o2 = s.o2.filter((o) => o.y < 112 || Math.random() > dt * 2).slice(-40);
      const gap = Math.max(0, s.need - 0.48);
      s.isch += ((gap > 0 ? Math.min(1, gap * 3) : 0) - s.isch) * dt * 1.4;
    } else if (k === 'nitrate') {
      if (t > 1 && s.no.length < 14 && Math.random() < dt * 8) s.no.push({ x: P.rnd(10, 90), y: -2 });
      s.no.forEach((n) => { n.y += (30 - n.y) * dt * 2; });
      if (t > 3 && s.cg.length < 24 && Math.random() < dt * 10) s.cg.push({ x: 50 + P.rnd(-6, 6), y: 30, vx: P.rnd(-18, 18), vy: P.rnd(6, 16) });
      s.cg.forEach((c) => { c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 0.97; c.vy *= 0.97; });
      s.relax = t > 4.5 ? Math.min(1, s.relax + dt * 0.35) : 0;
    } else if (k === 'beta') {
      if (s.ne.length < 8 && Math.random() < dt * 6) s.ne.push({ x: P.rnd(10, 180), y: -2, ty: 0, tgt: s.ne.length % 6 });
      if (t > 4.2 && s.bb.length < 6) s.bb.push({ x: 30 + s.bb.length * 26, y: -4, tgt: s.bb.length });
      s.bb.forEach((b) => { const r = 34 + b.tgt * 26; b.x += (r - b.x) * dt * 2; b.y += (36 - b.y) * dt * 2; });
      s.ne.forEach((n) => { const r = 34 + n.tgt * 26, taken = s.bb.some((b) => b.tgt === n.tgt && b.y > 30); n.x += (r - n.x) * dt * 2; n.y += ((taken ? 24 : 36) - n.y) * dt * 2; if (taken) n.x += Math.sin(t * 5 + n.tgt) * 6 * dt; });
    } else {
      if (!s.fib.length) for (let i = 0; i < 14; i += 1) s.fib.push({ x: 82 + P.rnd(0, 30), y: COR[0] + 2 + P.rnd(0, 14), a: P.rnd(0, 3), cut: 0 });
      if (t > 2 && s.pl.length < 16 && Math.random() < dt * 10) s.pl.push({ x: P.rnd(0, 70), y: P.rnd(COR[0] + 3, COR[1] - 3), on: 0 });
      s.pl.forEach((p) => { if (t > 4) p.on = 1; p.x += (90 + (p.x % 20) - p.x) * dt * 0.6; });
      if (t > 5) s.fib.forEach((f, i) => { if (!f.cut && t > 5 + i * 0.22) f.cut = 1; });
      const left = s.fib.filter((f) => !f.cut).length / 14;
      s.clot = left; s.flow = 1 - left;
      s.isch = Math.max(0, Math.min(1, left * 1.2));
    }
  }

  function muscle(g, s, y0, y1) {
    for (let y = y0; y < y1; y += 9) for (let x = (y / 9) % 2 ? 0 : -6; x < W; x += 14) {
      const sick = s.isch * (x > 70 ? 1 : 0.2);
      P.cell(g, x, y + Math.round(s.beat * 1.5), 13, 8, P.mix('#fda4af', '#7e22ce', sick), P.mix('#9f1239', '#3b0764', sick));
    }
    if (s.isch > 0.2) P.glow(g, 130, (y0 + y1) / 2, 60, '168,85,247', 0.25 * s.isch);
  }

  function coronary(g, s, narrow, clot) {
    P.vessel(g, COR[0], COR[1], s.t, { n: Math.round(4 + 4 * (s.flow == null ? 1 : s.flow)), v: 30 * (clot ? s.flow : 1) });
    if (narrow) { P.blob(g, 62, COR[0] + 4, 12, 4, '#fde68a', '#b45309'); P.blob(g, 66, COR[1] - 4, 10, 3, '#fde68a', '#b45309'); }   // the plaque
    if (clot) s.fib.forEach((f) => { if (f.cut) return; P.line(g, f.x, f.y, f.x + Math.cos(f.a) * 8, f.y + Math.sin(f.a) * 8, '#f8fafc'); P.rbc(g, f.x + 2, f.y + 2, 2); });
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#1a1020', '#1e1226', 6);
    const k = s.key;
    if (k === 'demand') {
      coronary(g, s, true, false);
      muscle(g, s, 46, 124);
      s.o2.forEach((o) => P.mol(g, o.x, o.y, '#7dd3fc', { r: 1 }));
      P.rect(g, 4, 124, 60, 4, 'rgba(0,0,0,.5)'); P.rect(g, 4, 124, Math.round(60 * Math.min(1, s.need)), 4, s.isch > 0.2 ? '#a855f7' : '#38bdf8');
      return;
    }
    if (k === 'lysis') {
      coronary(g, s, false, true);
      muscle(g, s, 46, 124);
      s.pl.forEach((p) => { if (p.on) { P.glow(g, p.x, p.y, 4, '74,222,128', 0.5); P.mol(g, p.x, p.y, '#4ade80', { r: 1 }); } else P.mol(g, p.x, p.y, '#94a3b8', { r: 1 }); });
      return;
    }
    if (k === 'nitrate') {
      // top: a smooth-muscle cell; bottom: a vein, an artery and the heart's filling
      P.cell(g, 4, 18, 184, 40, '#fecdd3', '#9f1239');
      const L = Math.round(4 + s.relax * 6);
      for (let r = 0; r < 4; r += 1) for (let x = 12; x < 180; x += 16) { const y = 26 + r * 8; P.line(g, x, y, x + L, y, '#be123c', 2); P.line(g, x + 16 - L, y + 2, x + 16, y + 2, '#7c3aed', 2); }
      P.body(g, 50, 30, 5, '#22d3ee', '#155e75');                                  // guanylate cyclase
      s.no.forEach((n) => P.mol(g, n.x, n.y, '#f97316', { r: 1 }));
      s.cg.forEach((c) => P.mol(g, c.x, c.y, '#22d3ee', { r: 1 }));
      const vr = 12 + s.relax * 8, ar = 9 + s.relax * 2;
      P.blob(g, 40, 96, vr + 3, vr + 3, '#60a5fa', '#1e3a8a'); P.blob(g, 40, 96, vr, vr, '#1e3a8a', '#1e3a8a');
      P.blob(g, 96, 96, ar + 5, ar + 5, '#fb7185', '#9f1239'); P.blob(g, 96, 96, ar, ar, '#7f1d1d', '#7f1d1d');
      const hv = 18 - s.relax * 6;                                                // end-diastolic volume
      P.blob(g, 152, 96, hv + 4, hv + 6, '#be123c', '#4c0519', '#fda4af'); P.blob(g, 152, 98, hv - 2, hv, '#7f1d1d', '#450a0a');
      return;
    }
    // beta: β1 receptors on the heart muscle, the rate trace below
    P.rect(g, 0, 40, W, 50, '#fda4af');
    muscle(g, s, 44, 90);
    for (let i = 0; i < 6; i += 1) { const x = 34 + i * 26; P.rect(g, x - 3, 36, 6, 5, '#38bdf8'); P.px(g, x - 1, 34, 2, 2, '#0ea5e9'); }
    s.ne.forEach((n) => P.mol(g, n.x, n.y, '#f97316', { r: 2 }));
    s.bb.forEach((b) => { P.rect(g, b.x - 4, b.y - 2, 8, 4, '#4ade80'); P.px(g, b.x - 4, b.y - 2, 8, 1, '#bbf7d0'); });
    // ECG-like trace: the gaps widen as the rate falls
    P.rect(g, 0, 98, W, 30, '#0b1220');
    const per = 60 / s.hr * 40;
    for (let x = 0; x < W; x += 1) { const ph = ((x + s.t * 40) % per) / per; const y = 114 - (ph > 0.1 && ph < 0.16 ? 12 : ph > 0.4 && ph < 0.5 ? 3 : 0); P.px(g, x, y, 1, 1, '#4ade80'); }
  }

  const tags = {
    plaque: { ar: 'لويحة مضيّقة الشريان التاجي', en: 'Plaque narrows the coronary', x: () => 62, y: () => COR[0] + 4, lx: 112, ly: 15 },
    rest: { ar: 'بالراحة: العرض بيكفي الطلب', en: 'At rest supply meets demand', x: () => 34, y: () => 126, lx: 46, ly: 112 },
    isch: { ar: 'إقفار: ألم بالصدر', en: 'Ischaemia: chest pain', x: () => 140, y: () => 84, lx: 140, ly: 112 },
    no: { ar: 'NO من النترات', en: 'NO from the nitrate', x: (s) => (s.no[0] ? s.no[0].x : 40), y: (s) => (s.no[0] ? s.no[0].y : 20), lx: 120, ly: 15 },
    cg: { ar: 'غوانيلات سايكليز ← cGMP', en: 'Guanylate cyclase → cGMP', x: () => 50, y: () => 30, lx: 140, ly: 66 },
    vein: { ar: 'الوريد بيتوسّع أكتر', en: 'Veins widen most', x: () => 40, y: () => 96, lx: 40, ly: 124 },
    art: { ar: 'الشريان أقل', en: 'Arteries less', x: () => 96, y: () => 96, lx: 96, ly: 124 },
    pre: { ar: 'Preload ↓: الطلب بيقلّ', en: 'Preload falls: less demand', x: () => 152, y: () => 96, lx: 152, ly: 124 },
    ne: { ar: 'النورأدرينالين على β1', en: 'Noradrenaline on β1', x: () => 34, y: () => 36, lx: 96, ly: 15 },
    bb: { ar: 'حاصر بيتا بيقعد مكانه', en: 'The β-blocker takes the receptor', x: (s) => (s.bb[2] ? s.bb[2].x : 86), y: () => 36, lx: 146, ly: 15 },
    slow: { ar: 'نبض أبطأ وانبساط أطول', en: 'Slower rate, longer diastole', x: () => 100, y: () => 112, lx: 100, ly: 94 },
    clot: { ar: 'خثرة سادّة: احتشاء', en: 'Occlusive clot: STEMI', x: () => 96, y: () => COR[0] + 8, lx: 112, ly: 15 },
    plas: { ar: 'Alteplase: بلازمينوجين ← بلازمين', en: 'Alteplase: plasminogen → plasmin', x: (s) => (s.pl[0] ? s.pl[0].x : 40), y: (s) => (s.pl[0] ? s.pl[0].y : 26), lx: 50, ly: 56 },
    open: { ar: 'الفيبرين بيتقطّع والدم رجع', en: 'Fibrin cut, flow restored', x: () => 100, y: () => 26, lx: 140, ly: 56 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    demand: { tab: ['العرض والطلب', 'Supply & demand'], end: 13, ev: [
      cap(0, 'لويحة مضيّقة الشريان التاجي، بس بالراحة الدم بيكفي العضلة.', 'A plaque narrows the coronary, but at rest the flow is enough.'), [0.5, 'tag', 'plaque'], [1.8, 'tag', 'rest'],
      cap(3.6, 'مع المجهود: النبض بيعلى والعضلة بدها أكسجين أكتر…', 'On effort the rate rises and the muscle needs more oxygen…'),
      cap(5.6, '…والشريان الضيّق ما بيقدر يزيد جريانه: إقفار وألم.', '…the narrow artery cannot raise its flow: ischaemia and pain.'), [6, 'tag', 'isch'],
      cap(9.6, 'وقف المجهود، والألم راح. كل علاج يا بيزيد العرض يا بيقلّل الطلب.', 'Effort stops, the pain goes. Every drug raises supply or lowers demand.')] },
    nitrate: { tab: ['النترات', 'Nitrates'], end: 13, ev: [
      cap(0, 'النترات بتعطي أكسيد النيتريك (NO) بعضل الوعاء.', 'Nitrates give nitric oxide in the vessel muscle.'), [1.4, 'tag', 'no'],
      cap(3, 'NO بيشغّل guanylate cyclase فبيزيد cGMP، والعضل بيرتخي.', 'NO turns on guanylate cyclase; cGMP rises and the muscle relaxes.'), [3.4, 'tag', 'cg'],
      cap(6, 'الأوردة أكتر من الشرايين: الرجوع الوريدي والـ preload بينزلوا أكتر.', 'Veins more than arteries: venous return and preload fall most.'), [6.4, 'tag', 'vein'], [7.4, 'tag', 'art'], [8.4, 'tag', 'pre'],
      cap(10, 'وللتحمّل: 8–10 ساعات بدون نترات كل يوم، مش الصبح بكير.', 'Against tolerance: 8–10 nitrate-free hours daily, not in the early morning.')] },
    beta: { tab: ['حاصرات بيتا', 'β-blockers'], end: 12, ev: [
      cap(0, 'النورأدرينالين على مستقبلات β1 بيسرّع القلب ويقوّيه.', 'Noradrenaline on β1 receptors speeds and strengthens the heart.'), [0.6, 'tag', 'ne'],
      cap(4.4, 'حاصر بيتا بيقعد على المستقبل مكانه.', 'The β-blocker takes the receptor.'), [4.8, 'tag', 'bb'],
      cap(6.8, 'نبض وانقباض أقل: الطلب بيقلّ، والانبساط الأطول بيروّي الطبقة الداخلية.', 'Lower rate and force cut demand; a longer diastole feeds the inner layer.'), [7.2, 'tag', 'slow'],
      cap(9.6, 'وبتقلّل الوفيات بعد الاحتشاء. ممنوعة بذبحة Prinzmetal.', 'They cut deaths after infarction. Not for Prinzmetal’s angina.')] },
    lysis: { tab: ['الحالّات', 'Thrombolysis'], end: 12, ev: [
      cap(0, 'خثرة سدّت الشريان: العضلة ورا منها ما عم يوصلها دم.', 'A clot shuts the artery: the muscle beyond gets no blood.'), [0.5, 'tag', 'clot'],
      cap(2.2, 'الحالّ (alteplase) بيحوّل البلازمينوجين لبلازمين.', 'The thrombolytic (alteplase) turns plasminogen into plasmin.'), [4.2, 'tag', 'plas'],
      cap(5.4, 'البلازمين بيقطّع الفيبرين، والشريان بينفتح.', 'Plasmin cuts the fibrin and the artery opens.'), [8, 'tag', 'open'],
      cap(9, 'أحسن بأول 3 ساعات ولحد 12 بالـ STEMI، ومش للـ NSTEMI؛ والقسطرة أحسن إذا سريعة.', 'Best in 3 h, up to 12 h in STEMI, never NSTEMI; quick PCI is better.')] },
  };
  S.def('angina', { dive: 'body:heart', title: 'الذبحة الصدرية', W, H, order: ['demand', 'nitrate', 'beta', 'lysis'], scenes, tags, fresh, step, paint,
    badge: (s) => (s.key === 'nitrate' ? '' : `HR ${Math.round(s.hr)}`) });
})();
