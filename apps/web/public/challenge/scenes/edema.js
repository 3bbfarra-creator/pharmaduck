/* مشهد «المتلازمة الكلائية والوذمة» (2026-12-05):
   normal    — الكبيبة بتمنع الألبومين، فبيضل بالدم وبيشدّ المي جوّا الشعيرات (الضغط الغرواني)، فالمي اللي بتطلع
               بترجع.
   nephrotic — جدار الكبيبة (الخلايا القدمية) بيتأذى، فالألبومين بيطلع بالبول (> 3.5 غ/يوم)، الألبومين بالدم بيقلّ،
               الضغط الغرواني بيقلّ، فالمي بتطلع للأنسجة وما بترجع: وذمة. والكبد بيعوّض فبيرتفع الكوليسترول. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const GX = 30, GY = 36;                      // the glomerulus (left)
  const CT = 78, CB = 96;                       // a tissue capillary (bottom right)
  const fresh = (key) => P.base({ key, alb: Array.from({ length: 22 }, () => ({ x: P.rnd(70, W - 6), y: P.rnd(CT + 3, CB - 3) })), urine: [], water: [], edema: 0, lost: 0, spawn: 0 });
  function step(s, dt) {
    const neph = s.key === 'nephrotic';
    // albumin slipping through the damaged filter into the urine
    s.spawn -= dt;
    if (neph && s.t > 1.5 && s.spawn <= 0 && s.alb.length > 6) { s.spawn = 0.45; s.alb.pop(); s.urine.push({ x: GX, y: GY, vy: P.rnd(14, 20) }); s.lost += 1; }
    s.urine.forEach((u) => { u.y += u.vy * dt; u.x += Math.sin(u.y * 0.3) * 0.2; }); s.urine = s.urine.filter((u) => u.y < H);
    s.alb.forEach((a) => { a.x -= 10 * dt; if (a.x < 66) a.x = W - 4; });
    // water out of the capillary, and back in as far as the albumin can pull it
    const pull = s.alb.length / 22;
    if (Math.random() < dt * 9) s.water.push({ x: P.rnd(70, W - 6), y: CT, vy: -P.rnd(10, 16), back: Math.random() < pull * 0.95, life: 0 });
    s.water.forEach((w) => { w.life += dt; if (w.back && w.life > 1.2) w.vy = Math.abs(w.vy); w.y += w.vy * dt; if (!w.back && w.y < CT - 26) w.vy = 0; });
    s.water = s.water.filter((w) => !(w.back && w.y >= CT) && w.life < 6);
    s.edema += ((neph ? 1 - pull : 0) - s.edema) * dt * 0.5;
  }
  function paint(g, s) {
    const neph = s.key === 'nephrotic';
    P.stripes(g, 0, H, '#2a1622', '#30192a', 6);
    // glomerulus: capillary knot inside Bowman's capsule, urine leaving downward
    P.disc(g, GX, GY, 20, '#c98d6d'); P.disc(g, GX, GY, 17, '#5a2c3a');
    [[-6, -5], [5, -6], [-7, 5], [6, 5], [0, 0]].forEach(([dx, dy]) => P.disc(g, GX + dx, GY + dy, 4, '#e0485c'));
    if (neph) for (let a = 0; a < 6.28; a += 0.7) P.px(g, GX + Math.cos(a) * 12, GY + Math.sin(a) * 12, 2, 2, s.t % 1 < 0.5 ? '#facc15' : '#a16207');   // holes in the filter
    P.rect(g, GX - 3, GY + 18, 6, H - GY - 18, '#5a2c3a'); P.rect(g, GX - 5, GY + 18, 2, H - GY - 18, '#c98d6d'); P.rect(g, GX + 3, GY + 18, 2, H - GY - 18, '#c98d6d');
    s.urine.forEach((u) => P.disc(g, u.x, u.y, 1, '#facc15'));
    // tissue that swells: more space, fluid in it
    const sw = Math.round(s.edema * 18);
    P.rect(g, 66, CT - 30 - sw, W - 66, 28 + sw, `rgba(147,197,253,${(0.05 + s.edema * 0.3).toFixed(2)})`);
    for (let x = 70; x < W; x += 14) P.rect(g, x, CT - 22 - sw / 2, 10, 8, 'rgba(242,198,160,.35)');
    // the capillary with albumin in it
    P.rect(g, 66, CT - 2, W - 66, 2, '#e8a1a1'); P.rect(g, 66, CB, W - 66, 2, '#e8a1a1');
    P.stripes(g, CT, CB, '#7f1d1d', '#881337', 6);
    s.alb.forEach((a) => P.disc(g, a.x, a.y, 1, '#facc15'));
    s.water.forEach((w) => P.px(g, w.x, w.y, 1, 2, '#93c5fd'));
    // plasma albumin meter
    P.rect(g, 70, 104, W - 76, 5, 'rgba(0,0,0,.4)'); P.rect(g, 70, 104, Math.round((W - 76) * s.alb.length / 22), 5, '#facc15');
    if (neph && s.t > 8) for (let i = 0; i < 6; i += 1) P.disc(g, 80 + i * 18, 118, 2, '#fde68a');   // lipids in the blood
  }
  const tags = {
    glom: { ar: 'الكبيبة', en: 'Glomerulus', x: () => GX, y: () => GY, lx: 46, ly: 8 },
    prot: { ar: 'بروتين بالبول', en: 'Proteinuria > 3.5 g/day', x: () => GX, y: () => 100, lx: 70, ly: 124 },
    alb: { ar: 'ألبومين الدم', en: 'Plasma albumin', x: () => 120, y: () => 106, lx: 120, ly: 120 },
    onc: { ar: 'بيشدّ المي جوّا', en: 'Oncotic pull', x: () => 140, y: () => CT, lx: 150, ly: 50 },
    edema: { ar: 'وذمة', en: 'Edema', x: () => 130, y: () => CT - 30, lx: 150, ly: 12 },
    lip: { ar: 'دهون الدم بترتفع', en: 'Hyperlipidemia', x: () => 100, y: () => 118, lx: 60, ly: 60 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    normal: { tab: ['الطبيعي', 'Normal'], end: 9, ev: [cap(0, 'الكبيبة بتصفّي الدم بس بتمنع البروتين الكبير زي الألبومين.', 'The glomerulus filters blood but holds back albumin.'), [0.3, 'tag', 'glom'],
      cap(3.5, 'الألبومين بالشعيرات بيشدّ المي، فاللي بيطلع منها بيرجع.', 'Albumin in the capillary pulls water back in.'), [3.5, 'tag', 'onc'], [5.5, 'tag', 'alb']] },
    nephrotic: { tab: ['المتلازمة الكلائية', 'Nephrotic'], end: 14, ev: [cap(0, 'جدار الكبيبة بيتأذى، فالألبومين بيطلع بالبول.', 'The filter is damaged → albumin leaks into the urine.'), [1.5, 'tag', 'prot'],
      cap(4.5, 'الألبومين بالدم بيقلّ، فبيضعف الشدّ (الضغط الغرواني).', 'Plasma albumin falls → oncotic pressure falls.'), [4.5, 'tag', 'alb'],
      cap(8, 'المي بتطلع للأنسجة وما بترجع: وذمة، والكبد بيرفع الدهون.', 'Fluid stays in the tissues (edema); the liver raises lipids.'), [8.5, 'tag', 'edema'], [10.5, 'tag', 'lip']] },
  };
  S.def('edema', { dive: 'body:kidney', title: 'المتلازمة الكلائية والوذمة', W, H, order: ['normal', 'nephrotic'], scenes, tags, fresh, step, paint });
})();
