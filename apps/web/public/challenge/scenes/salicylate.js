/* مشهد «الأسبرين والحمض والقاعدة» (2026-12-11), for tox-data.js (asa chapter, section 5):
   salicylate — طورين بالترتيب: الأسبرين بينبّه مراكز التنفّس بالنخاع مباشرة فبيزيد التنفّس وبينزل الـ CO₂
                والـ pH بيطلع (قلاء تنفّسي). وبعدين الساليسيلات بتفصل الفسفرة التأكسدية وبتتداخل مع دورة
                حمض الستريك، فبيتراكم حمض اللبن والكيتونات والـ pH بينزل (حماض استقلابي).
   من شرائح 315–317. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const PH0 = 7.4, PY = 96;                       // the pH meter baseline row

  const fresh = (key) => P.base({ key, ph: PH0, rate: 1, co2: [], lac: [], unc: 0, phase: 0, puff: 0 });

  function step(s, dt) {
    const t = s.t;
    // phase 1 (2–8 s): hyperventilation blows off CO2 → pH up
    if (t > 2 && t < 8.5) { s.phase = 1; s.rate = Math.min(2.6, s.rate + dt * 0.5); s.ph = Math.min(7.58, s.ph + dt * 0.035); }
    // phase 2 (from 9 s): uncoupling → lactate and ketoacids → pH down
    if (t > 9) { s.phase = 2; s.unc = Math.min(1, s.unc + dt * 0.3); s.ph = Math.max(7.12, s.ph - dt * 0.05); }

    s.puff += dt * s.rate * 2.2;
    while (s.puff > 1) { s.puff -= 1; s.co2.push({ x: P.rnd(30, 62), y: 40, v: P.rnd(14, 24) }); }
    s.co2.forEach((c) => { c.y -= c.v * dt; c.x += Math.sin(c.y * 0.2) * 0.4; });
    s.co2 = s.co2.filter((c) => c.y > 2);

    if (s.unc > 0.15 && Math.random() < dt * 9) s.lac.push({ x: P.rnd(112, 176), y: P.rnd(34, 64), a: 1 });
    s.lac.forEach((l) => { l.y += 7 * dt; l.a -= dt * 0.22; });
    s.lac = s.lac.filter((l) => l.a > 0.1);
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#15202b', '#1b2a38', 6);

    // left: the medulla and the lungs it drives
    P.blob(g, 46, 20, 16, 11, '#f9a8a8', '#9d174d', '#fecdd3');                       // medulla
    if (s.phase >= 1) P.glow(g, 46, 20, 14 + 3 * Math.sin(s.t * 7), '248,113,113', 0.35);
    P.line(g, 46, 30, 46, 40, '#fda4af', 2);
    const lung = 12 + Math.round(6 * s.rate * (0.6 + 0.4 * Math.sin(s.t * s.rate * 3)));
    P.blob(g, 32, 54, lung, lung + 2, '#38bdf8', '#075985', '#bae6fd');
    P.blob(g, 62, 54, lung, lung + 2, '#38bdf8', '#075985', '#bae6fd');
    s.co2.forEach((c) => P.mol(g, c.x, c.y, '#94a3b8', { r: 1.5 }));

    // right: a mitochondrion being uncoupled
    P.blob(g, 144, 48, 36, 24, '#4c1d95', '#2e1065', '#7c3aed');
    P.blob(g, 144, 48, 32, 20, s.unc > 0.4 ? '#5b21b6' : '#3b0a6b', '#4c1d95');
    for (let i = 0; i < 3; i += 1) P.line(g, 126 + i * 16, 32, 132 + i * 16, 44, '#6d28d9', 2);
    if (s.unc > 0.1) {                                                                 // protons leaking instead of making ATP
      for (let i = 0; i < 5; i += 1) P.mol(g, 122 + i * 11, 36 - ((s.t * 16 + i * 7) % 14), '#fbbf24', { r: 1.5 });
      P.glow(g, 144, 48, 24 * s.unc, '251,191,36', 0.25);
    }
    s.lac.forEach((l) => P.px(g, l.x, l.y, 2, 2, `rgba(249,115,22,${l.a})`));

    // the pH meter across the bottom
    P.rect(g, 14, PY, 164, 3, '#334155');
    for (let i = 0; i <= 8; i += 1) P.px(g, 14 + i * 20, PY - 3, 1, 3, '#64748b');
    P.rect(g, 14 + Math.round((7.35 - 7.0) / 0.6 * 164), PY - 6, Math.round(0.1 / 0.6 * 164), 9, 'rgba(34,197,94,.3)');  // normal band
    const px0 = 14 + Math.round(Math.max(0, Math.min(1, (s.ph - 7.0) / 0.6)) * 164);
    P.blob(g, px0, PY + 1, 5, 5, s.ph > 7.45 ? '#38bdf8' : s.ph < 7.35 ? '#f97316' : '#22c55e', '#0f172a', '#ffffff');
    P.rect(g, px0 - 1, PY - 10, 2, 7, '#e2e8f0');

    // two phase cards
    const on = (k) => (s.phase === k ? '#e2e8f0' : '#475569');
    P.brackets(g, 16, 110, 72, 16, on(1), 4);
    P.brackets(g, 104, 110, 72, 16, on(2), 4);
    P.rect(g, 20, 116, Math.round(64 * Math.min(1, s.rate / 2.6)), 4, '#38bdf8');
    P.rect(g, 108, 116, Math.round(64 * s.unc), 4, '#f97316');
  }

  const tags = {
    med: { ar: 'مراكز التنفّس بالنخاع', en: 'Respiratory centres in the medulla', x: () => 46, y: () => 20, lx: 34, ly: 12 },
    lung: { ar: 'تنفّس أسرع وأعمق', en: 'Faster, deeper breathing', x: () => 46, y: () => 56, lx: 34, ly: 72 },
    co2: { ar: 'الـ CO₂ بينزل', en: 'CO₂ is blown off', x: () => 46, y: () => 14, lx: 34, ly: 32 },
    alk: { ar: 'قلاء تنفّسي', en: 'Respiratory alkalosis', x: () => 150, y: () => PY, lx: 158, ly: 112 },
    mito: { ar: 'الفسفرة التأكسدية', en: 'Oxidative phosphorylation', x: () => 144, y: () => 48, lx: 158, ly: 12 },
    unc: { ar: 'الساليسيلات بتفصلها', en: 'Salicylate uncouples it', x: () => 144, y: () => 36, lx: 158, ly: 72 },
    lac: { ar: 'حمض لبن وكيتونات', en: 'Lactic acid and ketoacids', x: () => 150, y: () => 62, lx: 158, ly: 92 },
    acid: { ar: 'حماض استقلابي', en: 'Metabolic acidosis', x: () => 44, y: () => PY, lx: 34, ly: 112 },
    norm: { ar: 'المدى الطبيعي 7.35–7.45', en: 'Normal range', x: () => 110, y: () => PY, lx: 96, ly: 92 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    salicylate: { tab: ['طورين', 'Two phases'], end: 17, ev: [
      cap(0, 'مقياس الـ pH بالأسفل، والمدى الطبيعي من 7.35 لـ 7.45.', 'The pH meter below; the normal range is 7.35 to 7.45.'), [0.6, 'tag', 'norm'],
      cap(2, 'الطور الأول: الأسبرين بينبّه مراكز التنفّس مباشرة.', 'Phase one: aspirin directly stimulates the respiratory centres.'), [2.2, 'tag', 'med'], [3, 'tag', 'lung'],
      cap(4.4, 'التنفّس بيزيد فبينزل الـ CO₂ من الدم.', 'Ventilation rises, so arterial CO₂ falls.'), [4.6, 'tag', 'co2'],
      cap(6.4, 'الـ pH بيطلع فوق الطبيعي: قلاء تنفّسي.', 'The pH climbs above normal: respiratory alkalosis.'), [6.6, 'tag', 'alk'],
      cap(9, 'الطور الثاني: الساليسيلات بتفصل الفسفرة التأكسدية.', 'Phase two: salicylate uncouples oxidative phosphorylation.'), [9.2, 'tag', 'mito'], [10, 'tag', 'unc'],
      cap(11.4, 'وبتتداخل مع دورة حمض الستريك.', 'And it interferes with the citric acid cycle.'),
      cap(12.6, 'بيتراكم حمض اللبن والكيتونات.', 'Lactic acid and ketoacids accumulate.'), [12.8, 'tag', 'lac'],
      cap(14.4, 'فالـ pH بينزل تحت الطبيعي: حماض استقلابي.', 'The pH falls below normal: metabolic acidosis.'), [14.6, 'tag', 'acid']] },
  };
  S.def('salicylate', { dive: 'body:lung', figure: true, title: 'الأسبرين: قلاء ثم حماض', W, H, order: ['salicylate'], scenes, tags, fresh, step, paint });
})();
