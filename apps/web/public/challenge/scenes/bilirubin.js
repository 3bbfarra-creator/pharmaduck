/* مشهد «رحلة البيليروبين واليرقان» (2026-12-05):
   normal     — الكريات الحمرا العتيقة بتتكسّر بالطحال: الهيم ← بيليفيردين ← بيليروبين غير مقترن (بيمشي مربوط
                بالألبومين، وما بيذوب بالمي) ← الكبد بيقرنه بحمض الغلوكورونيك ← الصفرا ← الأمعاء: يوروبيلينوجين ←
                ستيركوبيلين (لون البراز البني)، وشوية بيرجع للدم وبيطلع بالبول.
   hemolytic  — تكسير كتير: غير المقترن بيزيد بالدم (يرقان)، والبول ما فيه بيليروبين.
   obstructive — حصوة بتسكّر القناة: المقترن بيرجع للدم وبيطلع بالبول (بول غامق)، والبراز فاتح. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const SPL = [24, 30], LIV = [96, 30], GUT = [150, 96], KID = [40, 104];
  const ROUTE = { blood: [SPL, [60, 22], LIV], bile: [LIV, [128, 54], GUT], back: [GUT, [100, 104], KID], stool: [GUT, [178, 124]], urineC: [LIV, [70, 70], KID] };
  const along = (pts, u) => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(u * n)), k = u * n - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; };
  const fresh = (key) => P.base({ key, bits: [], skin: 0, spawn: 0, stoolC: 1, urineC: 0 });
  function step(s, dt) {
    const k = s.key;
    s.spawn -= dt;
    if (s.spawn <= 0) { s.spawn = k === 'hemolytic' ? 0.12 : 0.35; s.bits.push({ r: 'blood', u: 0, c: 'u' }); }
    s.bits.forEach((b) => {
      b.u += dt * (b.r === 'blood' ? 0.32 : b.r === 'stool' ? 0.5 : 0.4);
      if (b.u < 1) return;
      if (b.r === 'blood') {
        // the liver conjugates as fast as it can; extra unconjugated stays in the blood (hemolysis)
        const busy = s.bits.filter((q) => q.r === 'bile' && q.u < 0.3).length;
        if (k === 'hemolytic' && busy > 2) { b.r = 'float'; b.u = 0; b.x = P.rnd(40, 90); b.y = P.rnd(40, 80); return; }
        b.c = 'c'; b.r = 'bile'; b.u = 0; return;
      }
      if (b.r === 'bile') {
        if (k === 'obstructive') { b.r = 'urineC'; b.u = 0; return; }
        b.c = 'uro'; if (Math.random() < 0.15) { b.r = 'back'; } else { b.r = 'stool'; } b.u = 0; return;
      }
      b.gone = 1;
    });
    s.bits.forEach((b) => { if (b.r === 'float') { b.x += P.rnd(-4, 4) * dt; b.y += P.rnd(-4, 4) * dt; } });
    s.bits = s.bits.filter((b) => !b.gone).slice(-90);
    const extra = s.bits.filter((b) => b.r === 'float' || b.r === 'urineC').length;
    s.skin += (Math.min(1, extra / 14) - s.skin) * dt * 0.6;
    s.stoolC += ((k === 'obstructive' ? 0.15 : 1) - s.stoolC) * dt * 0.4;
    s.urineC += ((k === 'obstructive' ? 1 : 0) - s.urineC) * dt * 0.4;
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#2a1622', '#30192a', 6);
    // skin strip that turns yellow
    P.rect(g, 0, 0, W, 6, `rgb(${Math.round(242 - s.skin * 10)},${Math.round(198 + s.skin * 20)},${Math.round(160 - s.skin * 120)})`);
    // organs
    P.blob(g, SPL[0], SPL[1], 10, 10, '#7e22ce', '#3b0764', '#c084fc'); P.blob(g, LIV[0], LIV[1], 16, 16, '#9a3412', '#431407', '#c2410c'); P.blob(g, LIV[0] + 14, LIV[1] + 4, 9, 9, '#9a3412', '#431407');
    P.blob(g, 118, 50, 5, 5, '#65a30d', '#365314', '#bef264');   // gallbladder
    for (let i = 0; i < 5; i += 1) P.blob(g, GUT[0] - 20 + i * 9, GUT[1] + (i % 2) * 6, 6, 6, '#f9a8d4', '#9d174d', '#fce7f3');
    P.blob(g, KID[0], KID[1], 7, 10, '#b91c1c', '#450a0a', '#f87171'); P.rect(g, KID[0] - 2, KID[1] + 8, 4, 16, `rgb(${Math.round(250 - s.urineC * 120)},${Math.round(220 - s.urineC * 140)},${Math.round(90 - s.urineC * 70)})`);
    P.rect(g, 168, 116, 20, 12, `rgb(${Math.round(120 + (1 - s.stoolC) * 100)},${Math.round(70 + (1 - s.stoolC) * 140)},${Math.round(30 + (1 - s.stoolC) * 150)})`);   // stool colour
    if (s.key === 'obstructive') { P.disc(g, 124, 58, 3, '#e5e7eb'); P.px(g, 121, 56, 6, 1, '#9ca3af'); }   // a stone in the duct
    for (const r of ['blood', 'bile']) { const pts = ROUTE[r]; for (let i = 1; i < pts.length; i += 1) P.line(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 'rgba(255,255,255,.12)', 2); }
    s.bits.forEach((b) => {
      let x, y; if (b.r === 'float') { x = b.x; y = b.y; } else [x, y] = along(ROUTE[b.r], Math.min(1, b.u));
      P.mol(g, x, y, b.c === 'u' ? '#f59e0b' : b.c === 'c' ? '#22c55e' : '#a16207');
    });
  }
  const tags = {
    spl: { ar: 'الطحال: الهيم ← بيليروبين', en: 'Spleen: heme → bilirubin', x: () => SPL[0], y: () => SPL[1], lx: 40, ly: 56 },
    unc: { ar: 'غير مقترن + ألبومين', en: 'Unconjugated, on albumin', x: () => 60, y: () => 22, lx: 60, ly: 12 },
    liv: { ar: 'الكبد بيقرنه', en: 'Liver conjugates (UGT)', x: () => LIV[0], y: () => LIV[1], lx: 150, ly: 22 },
    gut: { ar: 'يوروبيلينوجين ← ستيركوبيلين', en: 'Urobilinogen → stercobilin', x: () => GUT[0], y: () => GUT[1], lx: 120, ly: 76 },
    skin: { ar: 'يرقان', en: 'Jaundice', x: () => 96, y: () => 3, lx: 150, ly: 40 },
    urine: { ar: 'بول غامق', en: 'Dark urine', x: () => KID[0], y: () => KID[1] + 18, lx: 80, ly: 122 },
    stool: { ar: 'براز فاتح', en: 'Pale stool', x: () => 178, y: () => 122, lx: 150, ly: 60 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    normal: { tab: ['الطبيعي', 'Normal'], end: 14, ev: [cap(0, 'الكريات العتيقة بتتكسّر بالطحال، والهيم بيصير بيليروبين.', 'Old red cells break down in the spleen; heme → bilirubin.'), [0.3, 'tag', 'spl'],
      cap(3, 'غير المقترن ما بيذوب بالمي، فبيمشي مربوط بالألبومين للكبد.', 'Unconjugated bilirubin rides on albumin to the liver.'), [3, 'tag', 'unc'],
      cap(6.5, 'الكبد بيقرنه بحمض الغلوكورونيك وبيطلّعه بالصفرا.', 'The liver conjugates it and sends it into bile.'), [6.5, 'tag', 'liv'],
      cap(10, 'بالأمعاء بيصير ستيركوبيلين: لون البراز.', 'In the gut it becomes stercobilin: the stool colour.'), [10, 'tag', 'gut']] },
    hemolytic: { tab: ['انحلالي', 'Hemolytic'], end: 12, ev: [cap(0, 'تكسير كريات كتير (انحلال الدم).', 'Too many red cells break down (hemolysis).'), [0.3, 'tag', 'spl'],
      cap(4, 'الكبد ما بيلحق يقرن، فغير المقترن بيزيد بالدم: يرقان.', 'The liver can’t keep up → unconjugated rises: jaundice.'), [5, 'tag', 'skin'],
      cap(8.5, 'وغير المقترن ما بيطلع بالبول، لأنه مربوط بالألبومين.', 'No bilirubin in the urine: it is bound to albumin.')] },
    obstructive: { tab: ['انسدادي', 'Obstructive'], end: 13, ev: [cap(0, 'حصوة بتسكّر القناة الصفراوية.', 'A stone blocks the bile duct.'), [0.3, 'tag', 'liv'],
      cap(3.5, 'المقترن بيرجع للدم: يرقان، وبيطلع بالبول فبيغمق.', 'Conjugated backs into blood → jaundice, dark urine.'), [4, 'tag', 'skin'], [6, 'tag', 'urine'],
      cap(8.5, 'وما بيوصل للأمعاء، فالبراز بيصير فاتح.', 'None reaches the gut → pale stools.'), [9, 'tag', 'stool']] },
  };
  S.def('bilirubin', { dive: 'body:liver', title: 'رحلة البيليروبين واليرقان', W, H, order: ['normal', 'hemolytic', 'obstructive'], scenes, tags, fresh, step, paint });
})();
