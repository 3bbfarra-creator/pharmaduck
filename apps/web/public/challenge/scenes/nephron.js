/* مشهد «النيفرون» (2026-12-05), for pathophys-data.js (renal chapter):
   gfr       — blood enters the glomerulus; water and small solutes are filtered (~120 mL/min); along the tubule
               glucose and most water go back to the blood (reabsorption), some waste is added (secretion), and what
               is left is urine. Creatinine is filtered and not taken back, so its clearance measures GFR.
   nephritic — an inflamed glomerulus with proliferating cells: red cells leak into the urine (haematuria, red
               casts), filtration falls (oliguria, azotaemia), and retained fluid plus renin raise the blood pressure. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const GX = 30, GY = 62;                        // glomerulus
  // tubule path: from the capsule across and down to the collecting duct
  // capsule → proximal convoluted tubule (coils) → descending limb ↓ → hairpin → ascending limb ↑ → distal tubule back to
  // touch its own glomerulus (macula densa) → connecting tubule → collecting duct ↓. No segment crosses another.
  const PATH = [[GX + 14, GY], [52, 54], [60, 66], [68, 54], [76, 66], [84, 56], [102, 60], [102, 106], [96, 112], [90, 106], [90, 72],
    [70, 74], [46, 73], [44, 80], [54, 118], [120, 120], [146, 110], [150, 116], [150, 126]];
  const SEG = (i) => i / (PATH.length - 1);             // u at the start of path point i
  const along = (u) => {
    const n = PATH.length - 1, f = Math.min(n - 0.001, u * n), i = Math.floor(f), k = f - i;
    return [P.lerp(PATH[i][0], PATH[i + 1][0], k), P.lerp(PATH[i][1], PATH[i + 1][1], k)];
  };

  const fresh = (key) => P.base({ key, f: [], back: [], inflam: 0, bp: 0.4, urine: 0 });

  function step(s, dt) {
    const t = s.t;
    const sick = s.key === 'nephritic' && t > 2;
    if (s.key === 'nephritic') s.inflam = sick ? Math.min(1, (t - 2) / 3) : 0;
    const rate = 14 * (1 - s.inflam * 0.65);
    if (Math.random() < dt * rate) {
      const r = Math.random();
      const kind = r < 0.55 ? 'w' : r < 0.75 ? 'g' : r < 0.92 ? 'c' : 'w';
      s.f.push({ u: 0, kind, keep: kind === 'c' ? 1 : kind === 'g' ? 0 : Math.random() < 0.15 ? 1 : 0 });
    }
    if (s.inflam > 0.4 && Math.random() < dt * 5 * s.inflam) s.f.push({ u: 0, kind: 'r', keep: 1 });
    s.f.forEach((p) => {
      p.u += dt * 0.11;
      if (!p.keep && p.u > 0.02 && p.u < (p.kind === 'g' ? SEG(6) : SEG(8)) && Math.random() < dt * (p.kind === 'g' ? 5 : 2.6)) { p.out = 1; const [x, y] = along(p.u); s.back.push({ x, y, y0: y, life: 0, kind: p.kind }); }
    });
    s.f = s.f.filter((p) => { if (p.u >= 1) { s.urine += 1; return false; } return !p.out; });
    s.back.forEach((b) => { b.life += dt; b.y = P.lerp(b.y0, 11, P.ease(Math.min(1, b.life / 1.1))); }); s.back = s.back.filter((b) => b.life < 1.2);
    if (s.key === 'nephritic') s.bp = 0.4 + s.inflam * 0.5;
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#2a1418', '#30171c', 6);
    // the peritubular capillary across the top (where things go back)
    P.vessel(g, 6, 16, s.t, { x0: 50, w: 130, n: 6, v: 16 });
    // afferent and efferent arterioles + glomerulus
    P.rect(g, 0, GY - 2, GX - 8, 4, '#ef4444'); P.line(g, GX, GY - 10, 56, 11, '#b91c1c', 3);
    const inf = s.inflam;
    P.blob(g, GX, GY, 16, 16, '#fbcfe8', '#9d174d', '#ffffff'); P.disc(g, GX, GY, 13, '#2a1418');                // Bowman's capsule
    for (let i = 0; i < 7; i += 1) { const a = i * 0.9; P.disc(g, GX + Math.cos(a) * 6, GY + Math.sin(a) * 6, 4, inf > 0.3 ? '#f87171' : '#dc2626'); }
    if (inf > 0.2) for (let i = 0; i < Math.round(inf * 10); i += 1) P.px(g, GX - 8 + (i * 5) % 16, GY - 8 + (i * 7) % 16, 2, 2, '#fde68a');   // proliferating cells
    // the tubule
    P.line(g, 150, 20, 150, 110, '#fcd34d', 5); P.line(g, 150, 20, 150, 110, '#3f2a14', 2);   // collecting duct, shared with other nephrons
    for (let i = 0; i < PATH.length - 1; i += 1) P.line(g, PATH[i][0], PATH[i][1], PATH[i + 1][0], PATH[i + 1][1], '#fcd34d', 5);
    for (let i = 0; i < PATH.length - 1; i += 1) P.line(g, PATH[i][0], PATH[i][1], PATH[i + 1][0], PATH[i + 1][1], '#3f2a14', 2);
    const col = { w: '#7dd3fc', g: '#fbbf24', c: '#a78bfa', r: '#ef4444' };
    s.f.forEach((p) => { const [x, y] = along(p.u); P.px(g, x - 1, y - 1, 2, 2, col[p.kind]); });
    s.back.forEach((b) => P.px(g, b.x, b.y, 2, 2, col[b.kind]));
    // urine collecting at the bottom
    const u = Math.min(30, Math.round(s.urine * (s.key === 'gfr' ? 0.3 : 0.45)));
    P.rect(g, 142, 128 - u, 16, u, s.inflam > 0.5 ? '#b45309' : '#fde047');
    // blood pressure gauge in the nephritic tab
    if (s.key === 'nephritic') { P.rect(g, 8, 70, 8, 50, '#1e293b'); P.rect(g, 8, 120 - Math.round(s.bp * 50), 8, Math.round(s.bp * 50), s.bp > 0.6 ? '#f87171' : '#4ade80'); }
  }

  const tags = {
    glom: { ar: 'الكبيبة: رشح', en: 'Glomerulus: filtration', x: () => GX, y: () => GY, lx: 30, ly: 80 },
    gfr: { ar: 'GFR ≈ 120 mL/min', en: 'GFR ≈ 120 mL/min', x: () => GX + 14, y: () => GY, lx: 70, ly: 28 },
    pct: { ar: 'الأنبوب القريب (PCT)', en: 'Proximal tubule', x: () => 68, y: () => 56, lx: 70, ly: 34 },
    loop: { ar: 'التواء هنلي', en: 'Loop of Henle', x: () => 96, y: () => 112, lx: 140, ly: 80 },
    dct: { ar: 'البعيد بيرجع يلمس كبيبته', en: 'Distal tubule meets its glomerulus', x: () => 46, y: () => 73, lx: 70, ly: 96 },
    cd: { ar: 'القناة الجامعة', en: 'Collecting duct', x: () => 150, y: () => 70, lx: 166, ly: 50 },
    reab: { ar: 'إعادة امتصاص: الغلوكوز ومعظم الماي', en: 'Reabsorption: glucose, most water', x: () => 110, y: () => 16, lx: 130, ly: 30 },
    sec: { ar: 'إفراز', en: 'Secretion', x: () => 70, y: () => 74, lx: 124, ly: 100 },
    crea: { ar: 'الكرياتينين ما بيرجع = مقياس GFR', en: 'Creatinine not reabsorbed = GFR marker', x: () => 150, y: () => 116, lx: 96, ly: 126 },
    infl: { ar: 'كبيبة ملتهبة وخلاياها متكاثرة', en: 'Inflamed, proliferating glomerulus', x: () => GX, y: () => GY, lx: 60, ly: 70 },
    rbc: { ar: 'دم بالبول + اسطوانات حمراء', en: 'Haematuria · red casts', x: () => 150, y: () => 116, lx: 100, ly: 126 },
    olig: { ar: 'GFR ↓: قلّة بول', en: 'GFR ↓: oliguria', x: () => 150, y: () => 124, lx: 150, ly: 90 },
    bp: { ar: 'احتباس + رينين = ضغط', en: 'Retention + renin = hypertension', x: () => 12, y: () => 90, lx: 50, ly: 100 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    gfr: { tab: ['الرشح والـ GFR', 'Filtration & GFR'], end: 13, ev: [
      cap(0, 'الدم بيدخل الكبيبة، والماي والمواد الصغيرة بينرشحوا.', 'Blood enters the glomerulus; water and small solutes are filtered.'), [0.5, 'tag', 'glom'], [1.6, 'tag', 'gfr'],
      cap(3.5, 'بالأنبوب القريب: الغلوكوز كله ومعظم الماي بيرجعوا للدم.', 'Along the tubule glucose and most water go back to the blood.'), [2.6, 'tag', 'pct'], [3.8, 'tag', 'reab'], [5.2, 'tag', 'loop'],
      cap(6.5, 'وبعض الفضلات بتنضاف (إفراز)، واللي بيضلّ بول.', 'Some waste is added (secretion); what is left is urine.'), [6.8, 'tag', 'sec'], [7.4, 'tag', 'dct'], [8.4, 'tag', 'cd'],
      cap(9.5, 'الكرياتينين بينرشح وما بيرجع، فتصفيته أدقّ مقياس للـ GFR.', 'Creatinine is filtered and not taken back: its clearance measures GFR.'), [9.8, 'tag', 'crea']] },
    nephritic: { tab: ['المتلازمة الكلوية', 'Nephritic'], end: 14, ev: [
      cap(0, 'الكلاسيكي: طفل بعد 1–4 أسابيع من التهاب حلق بعقديات الزمرة A.', 'Classic: a child 1–4 weeks after a group A strep throat.'),
      cap(2.2, 'الكبيبة بتلتهب وخلاياها بتتكاثر.', 'The glomerulus inflames and its cells proliferate.'), [2.6, 'tag', 'infl'],
      cap(5.4, 'الجدار بيتأذّى: كريات حمراء بالبول واسطوانات حمراء.', 'The wall is damaged: red cells and red casts in the urine.'), [6.4, 'tag', 'rbc'],
      cap(8.4, 'الرشح بيقلّ: قلّة بول وآزوتيميا، والاحتباس والرينين بيرفعوا الضغط.', 'Filtration falls: oliguria, azotaemia; retention and renin raise BP.'), [8.6, 'tag', 'olig'], [10, 'tag', 'bp']] },
  };
  S.def('nephron', { dive: 'body:kidney', title: 'النيفرون', W, H, order: ['gfr', 'nephritic'], scenes, tags, fresh, step, paint });
})();
