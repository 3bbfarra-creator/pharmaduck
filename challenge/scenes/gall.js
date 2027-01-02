/* مشهد «حصى المرارة والتهابها» (2026-12-05), for pathophys-data.js (liver chapter «Gallstones», «Cholecystitis»):
   stone — bile carries cholesterol held in solution by bile salts and lecithin. Too much cholesterol
           (supersaturation) → crystals; a slow gallbladder lets them sit and grow, and extra mucus traps them.
   chole — a stone blocks the neck: the bile is trapped, lecithin turns into toxic lysolecithin, the wall swells and
           its blood supply drops; bacteria (often E. coli) come later. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const GX = 92, GY = 74;                         // gallbladder centre

  const fresh = (key) => P.base({ key, chol: [], cry: [], stones: key === 'chole' ? [{ x: 92, y: 84, r: 7 }, { x: 80, y: 78, r: 5 }] : [], block: 0, swell: 0, bug: [] });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'stone') {
      const sat = Math.min(1, t / 3);
      if (s.chol.length < 10 + sat * 40 && Math.random() < dt * 20) s.chol.push({ x: GX + P.rnd(-36, 36), y: GY + P.rnd(-16, 18), a: P.rnd(0, 6.28) });
      s.chol.forEach((c) => { c.a += dt * P.rnd(-2, 2); c.x += Math.cos(c.a) * 6 * dt; c.y += Math.sin(c.a) * 6 * dt + (t > 5 ? 4 * dt : 0); const dx = (c.x - GX) / 38, dy = (c.y - GY) / 20, d = Math.hypot(dx, dy); if (d > 1) { c.x = GX + dx / d * 38; c.y = GY + dy / d * 20; c.a += 3.14; } });
      // above saturation, cholesterol clumps into crystals; later crystals settle and grow into stones
      if (t > 3 && s.chol.length > 20 && Math.random() < dt * 6) { s.chol.splice(0, 3); s.cry.push({ x: GX + P.rnd(-28, 28), y: GY + P.rnd(-10, 14), n: 1 }); }
      s.cry.forEach((c) => { c.y += (t > 6 ? 8 : 2) * dt; c.y = Math.min(c.y, GY + 18); });
      if (t > 7.5 && s.cry.length > 3 && Math.random() < dt * 2) { const k = s.cry.splice(0, 3); const st = s.stones.find((q) => Math.abs(q.x - k[0].x) < 14); if (st) st.r = Math.min(9, st.r + 1); else s.stones.push({ x: k[0].x, y: GY + 16, r: 4 }); }
    } else {
      s.block = Math.min(1, t / 2.5);
      if (s.block >= 1) s.stones[0].x += (GX + 44 - s.stones[0].x) * Math.min(1, dt * 2), s.stones[0].y += (GY - 10 - s.stones[0].y) * Math.min(1, dt * 2);
      s.swell = t < 3 ? 0 : Math.min(1, (t - 3) / 4);
      if (t > 8 && s.bug.length < 10 && Math.random() < dt * 4) s.bug.push({ x: GX + P.rnd(-20, 20), y: GY + P.rnd(-10, 10) });
    }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#2a1d14', '#30211a', 6);
    // the liver above, the ducts, the gallbladder
    P.tissue(g, 0, 0, W, 26, { cw: 12, ch: 7, fill: '#b45309', edge: '#431407', nuc: '#78350f' });
    P.rect(g, 150, 26, 6, H - 26, '#a3e635'); P.rect(g, 152, 26, 2, H - 26, '#65a30d');           // common bile duct
    P.rect(g, GX + 40, GY - 12, 18, 5, '#a3e635');                                                   // cystic duct
    const sw = s.swell || 0;
    const rx = 44 + Math.round(sw * 6), ry = 26 + Math.round(sw * 5);
    for (let y = -ry; y <= ry; y += 1) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); P.px(g, GX - w, GY + y, w * 2, 1, sw > 0.3 ? `rgb(${190 + sw * 50},${120 - sw * 60},${60 - sw * 30})` : '#4d7c0f'); }
    for (let y = -ry + 3; y <= ry - 3; y += 1) { const w = Math.round((rx - 3) * Math.sqrt(1 - (y * y) / ((ry - 3) * (ry - 3)))); P.px(g, GX - w, GY + y, w * 2, 1, '#84cc16'); }
    if (s.key === 'stone') {
      s.chol.forEach((c) => P.px(g, c.x, c.y, 2, 2, '#fef9c3'));
      s.cry.forEach((c) => { P.px(g, c.x - 1, c.y, 4, 1, '#fde68a'); P.px(g, c.x, c.y - 1, 1, 3, '#fde68a'); });
      // salts and lecithin keeping cholesterol dissolved, fewer as it saturates
      const keep = Math.max(2, 12 - Math.round(Math.min(1, s.t / 3) * 10));
      for (let i = 0; i < keep; i += 1) P.ring(g, GX - 30 + (i * 11) % 60, GY - 12 + (i * 7) % 20, 2, '#38bdf8');
    } else {
      // bile trapped and darkening, the wall inflamed, bacteria later
      if (sw > 0.2) for (let i = 0; i < 8; i += 1) P.px(g, GX - rx + 2 + (i * 11) % (rx * 2 - 4), GY - ry + 1 + ((i * 7 + s.t * 6) % 3), 2, 2, '#ef4444');
      s.bug.forEach((b, i) => P.bacterium(g, b.x, b.y, s.t + i, { len: 5, r: 1, c: '#f472b6', edge: '#831843', flag: false, ang: i }));
      if (s.t > 3.5) for (let i = 0; i < 6; i += 1) P.px(g, GX - 20 + i * 8, GY + ((s.t * 4 + i) % 6) - 3, 2, 2, '#facc15');   // lysolecithin
    }
    s.stones.forEach((st) => { P.blob(g, st.x, st.y, st.r, st.r, '#fde68a', '#a16207', '#fffbeb'); if (st.r > 4) P.px(g, st.x + 1, st.y + 1, 2, 1, '#ca8a04'); });
    // pain arrow toward the right shoulder
    if (s.key === 'chole' && s.t > 6) { P.line(g, 160, 50, 182, 14, '#f87171'); P.px(g, 180, 12, 4, 4, '#f87171'); }
  }

  const tags = {
    chol: { ar: 'كوليسترول زيادة', en: 'Too much cholesterol', x: () => GX, y: () => GY - 6, lx: 50, ly: 40 },
    salt: { ar: 'أملاح صفراوية + ليسيثين بتذوّبه', en: 'Bile salts + lecithin dissolve it', x: () => GX - 24, y: () => GY - 8, lx: 60, ly: 120 },
    cry: { ar: 'بيتبلور', en: 'Crystals form', x: (s) => (s.cry[0] ? s.cry[0].x : GX), y: (s) => (s.cry[0] ? s.cry[0].y : GY), lx: 160, ly: 110 },
    slow: { ar: 'مرارة بطيئة: البلّورات بتكبر', en: 'Slow gallbladder: crystals grow', x: () => GX, y: () => GY + 18, lx: 100, ly: 40 },
    neck: { ar: 'حصاة بتسدّ العنق', en: 'Stone blocks the neck', x: (s) => s.stones[0].x, y: (s) => s.stones[0].y, lx: 160, ly: 30 },
    lyso: { ar: 'lysolecithin: تخرّش كيميائي', en: 'Lysolecithin: chemical injury', x: () => GX - 10, y: () => GY, lx: 40, ly: 118 },
    wall: { ar: 'تمدّد وتروية أقل', en: 'Distension, less blood flow', x: () => GX - 40, y: () => GY - 14, lx: 40, ly: 36 },
    bug: { ar: 'بعدين الجراثيم (E. coli)', en: 'Then bacteria (E. coli)', x: (s) => (s.bug[0] ? s.bug[0].x : GX), y: (s) => (s.bug[0] ? s.bug[0].y : GY), lx: 120, ly: 124 },
    pain: { ar: 'ألم للكتف اليمين + حرارة', en: 'Pain to right shoulder + fever', x: () => 180, y: () => 14, lx: 110, ly: 36 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    stone: { tab: ['الحصى', 'Gallstones'], end: 13, ev: [
      cap(0, 'الكوليسترول بالصفراء بيضلّ ذايب بفضل الأملاح الصفراوية والليسيثين.', 'Bile salts and lecithin keep cholesterol dissolved in bile.'), [0.6, 'tag', 'salt'],
      cap(3, 'لما يزيد الكوليسترول عن قدرتهم (supersaturation)، بيتبلور.', 'When cholesterol exceeds their capacity (supersaturation), it crystallises.'), [3.2, 'tag', 'chol'], [4.4, 'tag', 'cry'],
      cap(7, 'ومرارة بطيئة ومخاط زيادة بيخلّوا البلّورات تكبر لحصى.', 'A slow gallbladder and extra mucus let crystals grow into stones.'), [7.6, 'tag', 'slow'],
      cap(10.5, '70–80% بلا أعراض، بس الحصى الصغيرة أخطر.', '70–80% have no symptoms, but small stones are more dangerous.')] },
    chole: { tab: ['الالتهاب', 'Cholecystitis'], end: 12, ev: [
      cap(0, 'حصاة بتسدّ عنق المرارة.', 'A stone blocks the gallbladder neck.'), [2.6, 'tag', 'neck'],
      cap(3.4, 'الليسيثين بيصير lysolecithin سامّ، والمخاط بينخرب.', 'Lecithin turns into toxic lysolecithin; the mucus breaks down.'), [3.8, 'tag', 'lyso'],
      cap(5.6, 'تمدّد وبروستاغلاندينات، والتروية بتقلّ.', 'Distension and prostaglandins; blood supply drops.'), [5.8, 'tag', 'wall'], [6.6, 'tag', 'pain'],
      cap(8.2, 'الجراثيم بتيجي بعدين، غالبًا E. coli.', 'Bacteria come later, usually E. coli.'), [9, 'tag', 'bug']] },
  };
  S.def('gall', { dive: 'body:gall', title: 'حصى المرارة والتهابها', W, H, order: ['stone', 'chole'], scenes, tags, fresh, step, paint });
})();
