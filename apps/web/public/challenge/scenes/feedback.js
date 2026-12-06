/* مشهد «التغذية الراجعة» (2026-12-05), for pathophys-data.js (cell chapter «Homeostasis & feedback», and the
   endocrine chapter «Hormones, receptors & feedback» / «Thyroid»):
   neg  — blood sugar after a meal: sensor → control centre → pancreas releases insulin → sugar back to normal.
   pos  — labour: the baby presses the cervix → oxytocin → stronger contractions → more pressure… until birth.
   axis — hypothalamus TRH → pituitary TSH → thyroid T3/T4; high T3/T4 switch both off. Then hypothyroidism:
          T3/T4 fall, so TRH and TSH climb. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;

  const fresh = (key) => P.base({ key, sug: 0.5, ins: 0, oxy: 0, push: 0, born: 0, trh: 0.4, tsh: 0.4, t4: 0.3, dots: [] });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'neg') {
      const meal = t > 1 && t < 4 ? 0.22 : 0;                       // sugar coming in from the meal
      s.ins += ((s.sug > 0.55 ? (s.sug - 0.5) * 3 : 0) - s.ins) * Math.min(1, dt * 2);
      s.sug += (meal - s.ins * 0.35) * dt; s.sug = Math.max(0.42, Math.min(0.95, s.sug));
      if (s.ins > 0.1 && Math.random() < dt * 18 * s.ins) s.dots.push({ x: 150, y: 50, k: 0 });
    } else if (s.key === 'pos') {
      if (t < 10) { s.push = Math.min(1, s.push + dt * (0.04 + s.oxy * 0.22)); s.oxy = Math.min(1, s.oxy + dt * (0.05 + s.push * 0.2)); }
      else { s.born = Math.min(1, s.born + dt); s.oxy = Math.max(0, s.oxy - dt * 0.6); s.push = Math.max(0, s.push - dt * 0.6); }
      if (s.oxy > 0.05 && Math.random() < dt * 12 * s.oxy) s.dots.push({ x: 48, y: 24, k: 0 });
    } else {
      // gland output: thyroid cut down in the second half (hypothyroidism)
      const cap = t < 9 ? 1 : 0.25;
      const fb = s.t4 > 0.5 ? (s.t4 - 0.5) * 2 : 0;               // the brake from T3/T4
      s.trh += ((t > 0.5 && t < 4 ? 1 : 0.5) - fb * 0.6 + (s.t4 < 0.4 ? (0.4 - s.t4) * 2 : 0) - s.trh) * Math.min(1, dt * 1.6);
      s.tsh += (s.trh - s.tsh) * Math.min(1, dt * 1.3);
      s.t4 += (Math.min(cap, s.tsh * 1.05) - s.t4) * Math.min(1, dt * 1.4);
      ['trh', 'tsh', 't4'].forEach((k, i) => { if (Math.random() < dt * 10 * s[k]) s.dots.push({ k: 0, i, x: 0, y: 0 }); });
    }
    s.dots.forEach((d) => { d.k += dt * 0.9; }); s.dots = s.dots.filter((d) => d.k < 1);
  }

  const gauge = (g, x, y, v, lo, hi) => {
    P.rect(g, x, y, 10, 60, '#1e293b'); P.rect(g, x, y + 60 - Math.round(v * 60), 10, Math.round(v * 60), v > hi || v < lo ? '#f87171' : '#4ade80');
    P.rect(g, x - 2, y + 60 - Math.round(hi * 60), 14, 1, 'rgba(255,255,255,.5)'); P.rect(g, x - 2, y + 60 - Math.round(lo * 60), 14, 1, 'rgba(255,255,255,.5)');
  };

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    const t = s.t;
    if (s.key === 'neg') {
      // a loop: sensor (blood) → brain → pancreas → back to blood
      P.ring(g, 96, 66, 44, 'rgba(255,255,255,.18)');
      gauge(g, 22, 36, s.sug, 0.42, 0.6);
      P.blob(g, 96, 22, 10, 10, '#c4b5fd', 'rgba(0,0,0,.5)'); P.px(g, 92, 20, 8, 3, '#7c3aed');                       // brain
      P.rect(g, 140, 50, 30, 12, '#fbbf24'); P.rect(g, 136, 54, 6, 6, '#fbbf24');               // pancreas
      P.blob(g, 96, 110, 10, 10, '#7f1d1d', 'rgba(0,0,0,.5)'); for (let i = 0; i < 3; i += 1) P.rbc(g, 90 + i * 6, 110, 3);   // blood
      if (t > 0.8 && t < 4) for (let i = 0; i < 4; i += 1) P.rect(g, 52 + i * 6, 118 - ((t * 20 + i * 5) % 14), 3, 3, '#fde68a');   // the meal
      s.dots.forEach((d) => { const a = -0.3 + d.k * 1.9; P.px(g, 96 + Math.cos(a) * 44, 66 + Math.sin(a) * 44, 3, 3, '#38bdf8'); });
      const arrow = (a) => { const x = 96 + Math.cos(a) * 44, y = 66 + Math.sin(a) * 44; P.px(g, x - 1, y - 1, 3, 3, '#e2e8f0'); };
      [2.4, -1.0, 0.5].forEach(arrow);
    } else if (s.key === 'pos') {
      // the uterus with the baby pressing down on the cervix
      P.blob(g, 110, 62, 40, 40, '#f9a8a8', 'rgba(0,0,0,.5)'); P.blob(g, 110, 62, 35, 35, '#fecdd3', 'rgba(0,0,0,.5)');
      const by = 60 + s.push * 14 + s.born * 40;
      P.blob(g, 110, by, 14, 14, '#fde4cf', 'rgba(0,0,0,.5)'); P.blob(g, 110, by - 12, 9, 9, '#fde4cf', 'rgba(0,0,0,.5)');
      P.rect(g, 100, 100, 20, 4, s.born > 0.5 ? '#4ade80' : '#be185d');                        // cervix
      // contraction rings, stronger with more oxytocin
      const c = 0.5 + 0.5 * Math.sin(t * (2 + s.oxy * 6));
      P.ring(g, 110, 62, 40 + Math.round(c * s.oxy * 3), `rgba(244,63,94,${0.3 + s.oxy * 0.6})`);
      P.blob(g, 40, 24, 9, 9, '#c4b5fd', 'rgba(0,0,0,.5)');                                                          // pituitary
      s.dots.forEach((d) => P.px(g, P.lerp(48, 90, d.k), P.lerp(24, 50, d.k), 2, 2, '#f472b6'));
      gauge(g, 12, 50, s.oxy, 0, 2);
    } else {
      const rows = [['#c4b5fd', 30, 'trh'], ['#a5f3fc', 64, 'tsh'], ['#fbbf24', 98, 't4']];
      P.blob(g, 50, 30, 10, 10, '#a78bfa', 'rgba(0,0,0,.5)'); P.rect(g, 42, 58, 16, 12, '#22d3ee');                 // hypothalamus · pituitary
      P.blob(g, 44, 98, 8, 8, '#f59e0b', 'rgba(0,0,0,.5)'); P.blob(g, 58, 98, 8, 8, '#f59e0b', 'rgba(0,0,0,.5)'); P.rect(g, 46, 96, 10, 4, '#f59e0b');   // thyroid
      P.line(g, 50, 40, 50, 58, '#94a3b8'); P.line(g, 50, 70, 50, 90, '#94a3b8');
      // the brake: T3/T4 back up to both
      const br = s.t4 > 0.5 ? (s.t4 - 0.5) * 2 : 0;
      if (br > 0.05) { P.line(g, 68, 96, 80, 96, '#f87171'); P.line(g, 80, 96, 80, 30, '#f87171'); P.line(g, 80, 30, 62, 30, '#f87171'); P.line(g, 80, 64, 60, 64, '#f87171');
        P.rect(g, 58, 27, 2, 7, '#f87171'); P.rect(g, 58, 61, 2, 7, '#f87171'); }
      s.dots.forEach((d) => { const [c, y] = rows[d.i]; P.px(g, 50 + (d.i < 2 ? 0 : 6), y + 10 + d.k * 18, 2, 2, c); });
      // level bars
      rows.forEach(([c, y, k], i) => { P.rect(g, 110, y - 4, 70, 8, '#1e293b'); P.rect(g, 110, y - 4, Math.round(Math.min(1, s[k]) * 70), 8, c); P.rect(g, 145, y - 6, 1, 12, 'rgba(255,255,255,.4)'); });
    }
  }

  const tags = {
    sens: { ar: 'السكر بيرتفع', en: 'Sugar rises', x: () => 27, y: () => 40, lx: 30, ly: 14 },
    brain: { ar: 'المركز بيقرّر', en: 'Control centre', x: () => 96, y: () => 22, lx: 150, ly: 14 },
    panc: { ar: 'البنكرياس: إنسولين', en: 'Pancreas: insulin', x: () => 155, y: () => 56, lx: 160, ly: 90 },
    back: { ar: 'رجع طبيعي = negative feedback', en: 'Back to normal: negative feedback', x: () => 27, y: () => 70, lx: 80, ly: 126 },
    press: { ar: 'الراس بيضغط على العنق', en: 'Head presses the cervix', x: () => 110, y: () => 100, lx: 160, ly: 116 },
    oxy: { ar: 'oxytocin', en: 'Oxytocin', x: () => 40, y: () => 24, lx: 30, ly: 8 },
    more: { ar: 'تقلّص أقوى ← ضغط أكتر', en: 'Stronger contractions → more pressure', x: () => 140, y: () => 40, lx: 140, ly: 10 },
    birth: { ar: 'بتوقف بس بالولادة', en: 'Stops only at birth', x: () => 110, y: () => 104, lx: 60, ly: 124 },
    trh: { ar: 'الوطاء: TRH', en: 'Hypothalamus: TRH', x: () => 50, y: () => 30, lx: 22, ly: 8 },
    tsh: { ar: 'النخامى: TSH', en: 'Pituitary: TSH', x: () => 50, y: () => 64, lx: 18, ly: 46 },
    t4: { ar: 'الدرقية: T3 · T4', en: 'Thyroid: T3 · T4', x: () => 51, y: () => 98, lx: 22, ly: 122 },
    brake: { ar: 'T3/T4 بيكبحوا الاثنين', en: 'T3/T4 switch both off', x: () => 80, y: () => 60, lx: 120, ly: 120 },
    hypo: { ar: 'قصور: TRH و TSH بيطلعوا', en: 'Hypo: TRH and TSH climb', x: () => 175, y: () => 64, lx: 150, ly: 10 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    neg: { tab: ['سلبية', 'Negative'], end: 12, ev: [
      cap(0, 'بعد الأكل السكر بيرتفع، والحسّاس بيلقط.', 'After a meal sugar rises; the sensor picks it up.'), [1.4, 'tag', 'sens'],
      cap(3, 'المركز بيقرّر، والبنكرياس بيفرز إنسولين أكتر.', 'The centre decides; the pancreas releases more insulin.'), [3.2, 'tag', 'brain'], [4, 'tag', 'panc'],
      cap(7, 'السكر بيرجع طبيعي: التغذية الراجعة السلبية بتصحّح الخلل.', 'Sugar returns to normal: negative feedback corrects the change.'), [7.4, 'tag', 'back']] },
    pos: { tab: ['إيجابية', 'Positive'], end: 13, ev: [
      cap(0, 'الولادة: راس الجنين بيضغط على عنق الرحم...', 'Labour: the baby\'s head presses on the cervix...'), [0.6, 'tag', 'press'],
      cap(3, '...فبينفرز oxytocin، والتقلّصات بتقوى، والضغط بيزيد...', '...oxytocin is released, contractions strengthen, pressure grows...'), [3.2, 'tag', 'oxy'], [5, 'tag', 'more'],
      cap(10, 'الإيجابية بتبالغ بنفس الاتجاه، وما بتوقف إلا بالولادة.', 'Positive feedback amplifies in one direction and stops only at birth.'), [10.4, 'tag', 'birth']] },
    axis: { tab: ['محور الدرقية', 'Thyroid axis'], end: 16, ev: [
      cap(0, 'الوطاء بيطلّع TRH، والنخامى TSH، والدرقية T3 و T4.', 'Hypothalamus → TRH, pituitary → TSH, thyroid → T3 and T4.'), [0.5, 'tag', 'trh'], [1.4, 'tag', 'tsh'], [2.4, 'tag', 't4'],
      cap(4.5, 'لما T3 و T4 يرتفعوا، بيكبحوا الوطاء والنخامى.', 'When T3 and T4 rise they switch off hypothalamus and pituitary.'), [5, 'tag', 'brake'],
      cap(9, 'بالقصور: الدرقية ما بتلحّق، فـ TRH و TSH بيرتفعوا وبيحاولوا يحرّضوها.', 'In hypothyroidism the gland can\'t keep up, so TRH and TSH climb.'), [11, 'tag', 'hypo']] },
  };
  S.def('feedback', { dive: 'body:pancreas', title: 'التغذية الراجعة', W, H, order: ['neg', 'pos', 'axis'], scenes, tags, fresh, step, paint });
})();
