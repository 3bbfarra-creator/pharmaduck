/* مشهد «طرق الاستخلاص» (2026-12-05), for the botany challenge (botany-data.js «Extraction techniques»):
   steam  — steam passes through the plant, the volatile oil evaporates with it, the condenser cools both, and the
            oil floats on the water in the receiver.
   soxhlet— solvent boils up, condenses onto the powder in the porous thimble, soaks it, and siphons back to the
            flask again and again. Heat all the way, so not for heat-sensitive compounds.
   macer  — plant soaked in a solvent at room temperature for a long time, then filtered (tinctures).
   sfe    — CO2 above its critical point acts as a solvent; drop the pressure and it turns to gas and leaves. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;

  const fresh = (key) => P.base({ key, bub: [], drop: [], oil: 0, water: 0, lvl: 0, cyc: 0, soak: 0, out: 0, co2: [], pres: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'steam') {
      if (Math.random() < dt * 24) s.bub.push({ x: P.rnd(14, 38), y: 104, oil: 0 });
      s.bub.forEach((b) => {
        if (b.y > 44 && b.x < 44) b.y -= 34 * dt;                      // up the flask
        else if (b.x < 92) { b.x += 36 * dt; b.y = 44 - Math.min(10, (b.x - 44) * 0.2); if (b.x > 60) b.oil = 1; }   // through the plant
        else { b.x += 30 * dt; b.y += 22 * dt; }                        // down the condenser
      });
      s.bub.filter((b) => b.x > 150 && b.y > 86 && !b.done).forEach((b) => { b.done = 1; if (b.oil) s.oil += 1; else s.water += 1; });
      s.bub = s.bub.filter((b) => !b.done);
    } else if (s.key === 'soxhlet') {
      s.cyc = Math.floor(t / 4.5);
      const p = (t % 4.5) / 4.5;                                        // one cycle: boil → condense → fill → siphon
      s.lvl = p < 0.25 ? 0 : p < 0.75 ? (p - 0.25) / 0.5 : Math.max(0, 1 - (p - 0.75) / 0.12);
      s.soak = Math.min(1, s.cyc * 0.28 + s.lvl * 0.2);
      if (p < 0.35 && Math.random() < dt * 20) s.bub.push({ x: P.rnd(74, 110), y: 112, up: 1 });
      s.bub.forEach((b) => { b.y -= 40 * dt; }); s.bub = s.bub.filter((b) => b.y > 18);
      s.out = Math.min(1, s.cyc / 3);
    } else if (s.key === 'macer') {
      s.soak = Math.min(1, t / 7);
      if (t > 8) s.out = Math.min(1, (t - 8) / 3);
      if (t > 8 && Math.random() < dt * 14) s.drop.push({ x: P.rnd(84, 108), y: 72 });
      s.drop.forEach((d) => { d.y += 60 * dt; }); s.drop = s.drop.filter((d) => d.y < 112);
    } else {
      s.pres = t < 3 ? P.ease(t / 3) : t < 7 ? 1 : Math.max(0, 1 - (t - 7) / 2);
      if (s.co2.length < 26) s.co2.push({ x: P.rnd(50, 90), y: P.rnd(34, 96), a: P.rnd(0, 6.28) });
      s.co2.forEach((c) => { const sp = 6 + s.pres * 22; c.a += P.rnd(-2, 2) * dt; c.x += Math.cos(c.a) * sp * dt; c.y += Math.sin(c.a) * sp * dt;
        if (s.t > 7) { c.x += 30 * dt; c.y -= 16 * dt; } else { c.x = Math.max(48, Math.min(92, c.x)); c.y = Math.max(32, Math.min(98, c.y)); } });
      s.out = s.t > 7.5 ? Math.min(1, (s.t - 7.5) / 2.5) : 0;
    }
  }

  const glass = (g, x, y, w, h, c) => { P.rect(g, x, y, w, h, c || 'rgba(186,230,253,.10)'); P.rect(g, x, y, 1, h, '#7dd3fc'); P.rect(g, x + w - 1, y, 1, h, '#7dd3fc'); P.rect(g, x, y + h - 1, w, 1, '#7dd3fc'); };
  const flame = (g, x, y, t) => { for (let i = 0; i < 5; i += 1) { const h = 5 + ((t * 9 + i * 3) % 5); P.rect(g, x + i * 3 - 6, y - h, 2, h, i % 2 ? '#fb923c' : '#fbbf24'); } };
  const herb = (g, x, y, w, h) => { P.rect(g, x, y, w, h, 'rgba(34,197,94,.30)'); for (let i = 0; i < 16; i += 1) P.rect(g, x + 2 + (i * 7) % (w - 5), y + 2 + (i * 5) % (h - 4), 4, 2, i % 3 ? '#4ade80' : '#16a34a'); };

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    const t = s.t;
    if (s.key === 'steam') {
      glass(g, 12, 86, 32, 30); P.rect(g, 13, 100, 30, 15, '#38bdf8'); flame(g, 28, 124, t);     // the water flask
      P.rect(g, 28, 60, 2, 26, '#7dd3fc');
      glass(g, 44, 30, 48, 32); herb(g, 46, 32, 44, 28);                                          // the plant chamber
      // the condenser, sloping down to the right, with its cooling jacket
      for (let i = 0; i <= 16; i += 1) { const x = 92 + i * 4, y = 32 + i * 3; P.rect(g, x, y, 5, 3, 'rgba(186,230,253,.18)'); P.px(g, x, y - 2, 4, 1, '#38bdf8'); P.px(g, x, y + 3, 4, 1, '#38bdf8'); }
      glass(g, 150, 84, 34, 32); P.rect(g, 151, 96, 32, 19, '#38bdf8');
      const oh = Math.min(10, Math.round(s.oil / 4));
      if (oh) P.rect(g, 151, 96 - oh, 32, oh, '#fcd34d');                                         // the oil floating on top
      s.bub.forEach((b) => { if (b.oil) P.glow(g, b.x, b.y, 4, '252,211,77', 0.3); P.mol(g, b.x, b.y, b.oil ? '#fcd34d' : '#bae6fd'); });
    } else if (s.key === 'soxhlet') {
      glass(g, 70, 100, 48, 22); P.rect(g, 71, 106, 46, 15, '#a5b4fc'); flame(g, 94, 128, t);     // the solvent flask
      glass(g, 74, 40, 40, 58);                                                                    // the extraction chamber
      P.rect(g, 76, 44, 36, 34, 'rgba(255,255,255,.14)');                                          // the porous thimble
      for (let y = 46; y < 78; y += 4) for (let x = 78; x < 112; x += 4) P.px(g, x, y, 1, 1, 'rgba(255,255,255,.35)');
      herb(g, 78, 46, 32, 30);
      const lv = Math.round(34 * s.lvl); if (lv) P.rect(g, 76, 78 - lv, 36, lv, 'rgba(165,180,252,.55)');
      P.rect(g, 116, 46, 2, 40, '#7dd3fc'); P.rect(g, 116, 86, 2, 16, '#7dd3fc');                  // the siphon arm
      P.rect(g, 68, 44, 2, 54, '#7dd3fc');
      for (let i = 0; i < 6; i += 1) P.rect(g, 72, 12 + i * 4, 44, 2, 'rgba(186,230,253,.3)');     // the condenser on top
      P.rect(g, 72, 10, 44, 2, '#7dd3fc');
      s.bub.forEach((b) => P.disc(g, b.x, b.y, 2, '#c7d2fe'));
      if (s.soak > 0.2) for (let i = 0; i < Math.round(s.soak * 10); i += 1) P.px(g, 78 + (i * 7) % 30, 48 + (i * 9) % 26, 2, 2, '#fbbf24');
      if (s.out > 0) for (let i = 0; i < Math.round(s.out * 8); i += 1) P.px(g, 74 + (i * 6) % 40, 110 + (i % 2) * 5, 2, 2, '#fbbf24');
      for (let i = 0; i < 3; i += 1) P.rect(g, 8 + i * 10, 124, 8, 4, i < Math.min(3, s.cyc + 1) ? '#4ade80' : 'rgba(255,255,255,.2)');
    } else if (s.key === 'macer') {
      glass(g, 60, 40, 72, 76); P.rect(g, 61, 56, 70, 59, `rgba(217,119,6,${0.25 + s.soak * 0.5})`);   // the jar
      herb(g, 66, 62, 60, 46);
      for (let i = 0; i < Math.round(s.soak * 14); i += 1) P.px(g, 64 + (i * 11) % 64, 60 + (i * 13) % 50, 2, 2, '#fbbf24');
      P.px(g, 86, 30, 20, 8, '#94a3b8');                                                            // lid
      if (s.out > 0) { for (let i = 0; i <= 8; i += 1) P.rect(g, 84 + i * 3, 116 + i, 4, 2, 'rgba(255,255,255,.35)'); glass(g, 116, 118, 40, 14); P.rect(g, 117, 122, 38, 9, '#d97706'); }
      s.drop.forEach((d) => P.px(g, d.x, d.y, 2, 3, '#d97706'));
      // a clock: no heat, just time
      P.ring(g, 26, 36, 13, '#cbd5e1'); P.ring(g, 26, 36, 12, '#cbd5e1');
      P.line(g, 26, 36, 26 + Math.cos(t * 1.4 - 1.57) * 9, 36 + Math.sin(t * 1.4 - 1.57) * 9, '#e2e8f0');
      P.line(g, 26, 36, 26 + Math.cos(t * 0.3 - 1.57) * 6, 36 + Math.sin(t * 0.3 - 1.57) * 6, '#94a3b8');
    } else {
      glass(g, 44, 26, 52, 78); P.rect(g, 45, 27, 50, 76, `rgba(148,163,184,${0.08 + s.pres * 0.18})`);
      herb(g, 48, 60, 44, 40);
      for (let i = 0; i < Math.round(s.pres * 10); i += 1) P.px(g, 50 + (i * 9) % 40, 64 + (i * 7) % 34, 2, 2, '#fbbf24');
      s.co2.forEach((c) => P.px(g, c.x, c.y, 2, 2, s.t > 7 ? 'rgba(203,213,225,.55)' : '#a5f3fc'));
      // the pressure gauge
      P.blob(g, 150, 40, 16, 16, '#1e293b', 'rgba(0,0,0,.5)'); P.ring(g, 150, 40, 16, '#94a3b8'); P.ring(g, 150, 40, 15, '#94a3b8');
      const a = -2.4 + s.pres * 1.9; P.line(g, 150, 40, 150 + Math.cos(a) * 12, 40 + Math.sin(a) * 12, '#f87171');
      P.px(g, 134, 24, 3, 3, '#4ade80'); P.px(g, 163, 24, 3, 3, '#f87171');
      if (s.out > 0) { glass(g, 128, 86, 44, 30); P.rect(g, 129, 102 - Math.round(s.out * 10), 42, 13 + Math.round(s.out * 10), '#f59e0b'); }
    }
  }

  const tags = {
    boil: { ar: 'بخار', en: 'Steam', x: () => 28, y: () => 92, lx: 24, ly: 126 },
    plant: { ar: 'النبات: الزيت الطيار بيتبخّر', en: 'Plant: volatile oil evaporates', x: () => 68, y: () => 36, lx: 90, ly: 14 },
    cond: { ar: 'مكثّف', en: 'Condenser', x: () => 124, y: () => 56, lx: 150, ly: 30 },
    sep: { ar: 'الزيت بيطفو على الماي', en: 'Oil floats on the water', x: () => 167, y: () => 96, lx: 150, ly: 126 },
    thim: { ar: 'وعاء مسامي', en: 'Porous thimble', x: () => 94, y: () => 48, lx: 40, ly: 30 },
    cycle: { ar: 'المذيب بيدور ويرجع', en: 'Solvent cycles back', x: () => 117, y: () => 70, lx: 160, ly: 100 },
    heat: { ar: 'حرارة طول الوقت', en: 'Heat the whole time', x: () => 94, y: () => 120, lx: 50, ly: 126 },
    time: { ar: 'نقع طويل، بلا حرارة', en: 'Long soak, no heat', x: () => 26, y: () => 36, lx: 36, ly: 10 },
    filt: { ar: 'ترشيح → tincture', en: 'Filter → tincture', x: () => 136, y: () => 120, lx: 120, ly: 100 },
    co2: { ar: 'CO₂ فوق الحرج = مذيب', en: 'Supercritical CO₂ = solvent', x: () => 70, y: () => 48, lx: 60, ly: 14 },
    pres: { ar: 'ضغط عالي', en: 'High pressure', x: () => 150, y: () => 40, lx: 160, ly: 70 },
    gone: { ar: 'الضغط بينزل فالـ CO₂ بيطير', en: 'Pressure drops: CO₂ leaves as gas', x: () => 120, y: () => 40, lx: 110, ly: 14 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    steam: { tab: ['التقطير بالبخار', 'Steam distillation'], end: 12, ev: [
      cap(0, 'بخار بيطلع من الماي الغالي وبيمر بالنبات.', 'Steam rises from boiling water and passes through the plant.'), [0.6, 'tag', 'boil'],
      cap(2.4, 'الزيوت الطيارة بتتبخّر مع البخار (للأعشاب والأزهار والأوراق).', 'Volatile oils evaporate with it (herbs, flowers, leaves).'), [2.6, 'tag', 'plant'],
      cap(5, 'المكثّف بيبرّدهم، والسائل بينزل بالمستقبِل.', 'The condenser cools them; the liquid drops into the receiver.'), [5.2, 'tag', 'cond'],
      cap(8, 'الزيت ما بيذوب بالماي، فبيطفو فوق وبينفصل.', 'The oil does not dissolve, so it floats on top and separates.'), [8.2, 'tag', 'sep']] },
    soxhlet: { tab: ['Soxhlet', 'Soxhlet'], end: 14, ev: [
      cap(0, 'المسحوق بوعاء مسامي، والمذيب بيغلي تحته.', 'The powder sits in a porous thimble; the solvent boils below.'), [0.8, 'tag', 'thim'],
      cap(2.4, 'البخار بيتكثّف فوق وبينقّط على النبات وبيغمره.', 'Vapour condenses above and drips onto the plant until it is covered.'),
      cap(5, 'لما يمتلئ، بينسحب بالسيفون ويرجع للدورق، وبتعاد الكرّة.', 'When full, it siphons back to the flask and the cycle repeats.'), [5.2, 'tag', 'cycle'],
      cap(9, 'كل دورة بتحمل مواد أكتر، بس الحرارة شغالة طول الوقت.', 'Each cycle carries more out, but the heat never stops.'), [9.2, 'tag', 'heat'],
      cap(11.5, 'فالـ Soxhlet مش مناسب للمركبات الحساسة للحرارة.', 'So Soxhlet is not for heat-sensitive compounds.')] },
    macer: { tab: ['النقع', 'Maceration'], end: 12, ev: [
      cap(0, 'النبات بينقع بمذيب (زيت أو كحول) على حرارة الغرفة.', 'The plant soaks in a solvent (oil or alcohol) at room temperature.'), [0.6, 'tag', 'time'],
      cap(3.5, 'الوقت بيشتغل بدل الحرارة، فالمركبات الحساسة بتضل سليمة.', 'Time does the work instead of heat, so delicate compounds survive.'),
      cap(8, 'وبالآخر بنرشّح: هيك بتتعمل الـ tinctures.', 'Then it is filtered: this is how tinctures are made.'), [8.6, 'tag', 'filt']] },
    sfe: { tab: ['SFE', 'SFE'], end: 12, ev: [
      cap(0, 'CO₂ تحت ضغط عالي بيصير فوق الحرج: بينتشر كغاز وبيذوّب كسائل.', 'Under high pressure CO₂ turns supercritical: spreads like a gas, dissolves like a liquid.'), [1.2, 'tag', 'pres'], [2.6, 'tag', 'co2'],
      cap(4.5, 'بياخد المركبات من النبات بدون حرارة عالية.', 'It pulls the compounds out of the plant without high heat.'),
      cap(7.2, 'بنخفّض الضغط: الـ CO₂ بيطير وبيضل المستخلص صافي بلا مذيب.', 'Drop the pressure: the CO₂ leaves and a clean, solvent-free extract stays.'), [7.6, 'tag', 'gone']] },
  };
  S.def('extract', { dive: 'plant:leaf', title: 'طرق الاستخلاص', W, H, order: ['steam', 'soxhlet', 'macer', 'sfe'], scenes, tags, fresh, step, paint });
})();
