/* مشهد «الفشل الكلوي الحاد» (2026-12-08), for pharmacotherapy-data.js (ARF chapter, «الأسباب: قبل، جوّا، بعد الكلية»):
   pre  — too little blood reaches the glomerulus (shock, bleeding, heart failure, NSAIDs, ACEIs): filtration falls, but the
          tubules still work and hold on to sodium, so the urine sodium is low (< 20 mEq/L) and the urine concentrated
          (326; urine indices from the references).
   atn  — the tubule cells themselves are injured (ischaemia, contrast dye, aminoglycosides, myoglobin): they die and shed
          into the lumen as muddy-brown casts that block it; sodium is no longer taken back, so the urine sodium is high
          (> 40) and the urine dilute (330; references).
   post — the outflow is blocked (prostate, stones, a tumour): urine backs up, the pressure rises behind the block and
          filtration falls (326, 329). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const G = [28, 40], TY = [36, 46], CAP = [54, 64], DX = [150, 162];   // glomerulus · tubule band · capillary band · duct
  const fresh = (key) => P.base({ key, na: [], cast: [], dead: 0, flow: 1, gfr: 100, una: 30, back: 0, drops: [] });

  function step(s, dt) {
    const t = s.t, k = s.key;
    if (k === 'pre') s.flow = t > 2 ? Math.max(0.3, 1 - (t - 2) * 0.25) : 1;
    else if (k === 'post') s.flow = 1;
    else s.flow = 0.8;
    if (k === 'atn' && t > 2) s.dead = Math.min(1, s.dead + dt * 0.3);
    if (k === 'post' && t > 3) s.back = Math.min(1, s.back + dt * 0.25);
    const filt = k === 'post' ? 1 - s.back * 0.7 : k === 'atn' ? 1 - s.dead * 0.6 : s.flow;
    s.gfr += (100 * filt - s.gfr) * dt * 1.5;
    if (Math.random() < dt * 10 * filt) s.na.push({ x: G[0] + 14, y: P.rnd(TY[0] + 2, TY[1] - 2), back: 0 });
    const reabs = k === 'atn' ? 1 - s.dead * 0.85 : k === 'pre' ? 1 : 0.85;
    s.na.forEach((n) => {
      if (n.back) { n.y += 24 * dt; return; }
      const blocked = (k === 'atn' && s.dead > 0.6 && n.y < 100 && n.x > DX[0] - 4) || (k === 'post' && n.y > 98 - s.back * 50 && n.x >= DX[0]);
      if (blocked) return;
      if (n.x < DX[0] + 6) { n.x += 30 * dt; if (n.x > 60 && n.x < 140 && !n.tried) { n.tried = 1; if (Math.random() < reabs * (k === 'pre' ? 0.95 : 0.7)) n.back = 1; } }
      else n.y += 26 * dt;
    });
    s.na = s.na.filter((n) => (n.back ? n.y < CAP[1] - 2 : n.y < 134)).slice(-80);
    const out = s.na.filter((n) => !n.back && n.y > 110).length;
    const tUna = k === 'pre' ? 30 - Math.min(1, (t - 2) / 3) * 18 : k === 'atn' ? 30 + s.dead * 25 : 30;
    s.una += ((t > 2 ? tUna : 30) - s.una) * dt;
    if (k === 'atn' && s.dead > 0.4 && s.cast.length < 5 && Math.random() < dt * 2) s.cast.push({ x: P.rnd(70, 140), y: TY[0] + 5, tx: DX[0] + 6, ty: 70 + s.cast.length * 7 });
    s.cast.forEach((c) => { c.x += (c.tx - c.x) * dt * 0.8; if (Math.abs(c.x - c.tx) < 3) c.y += (c.ty - c.y) * dt; });
    s.out = out;
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#1d1420', '#211624', 6);
    const k = s.key;
    P.tissue(g, 0, 72, 138, 60, { fill: '#4a1d2c', edge: '#2a0f1a', nuc: '#6b21a8', cw: 12, ch: 8 });   // kidney parenchyma
    // what caused it, bottom left
    if (k === 'pre') {                                   // a weak heart and a falling pressure
      const b = 1 + Math.max(0, Math.sin(s.t * 6)) * (s.flow * 2);
      P.blob(g, 40, 100, 12 + b, 11 + b, '#be123c', '#4c0519', '#fda4af'); P.blob(g, 34, 92, 4, 3, '#9f1239', '#4c0519');
      P.rect(g, 64, 88, 6, 26, 'rgba(0,0,0,.5)'); P.rect(g, 64, 88 + Math.round(26 * (1 - s.flow)), 6, Math.round(26 * s.flow), s.flow < 0.6 ? '#f87171' : '#4ade80');
    } else if (k === 'atn') {                            // a contrast vial and a syringe
      P.cell(g, 28, 88, 12, 22, '#e0f2fe', '#0c4a6e'); P.rect(g, 30, 96, 8, 12, '#7dd3fc'); P.rect(g, 30, 86, 8, 3, '#64748b');
      P.rect(g, 50, 98, 26, 6, '#f8fafc'); P.rect(g, 52, 99, 14, 4, '#fde68a'); P.rect(g, 76, 100, 8, 2, '#94a3b8'); P.rect(g, 46, 96, 4, 10, '#cbd5e1');
    } else {                                             // a full bladder pressing back
      const f = 10 + s.back * 6;
      P.blob(g, 44, 102, f + 6, f, '#fde68a', '#be185d', '#fff7ed'); P.blob(g, 44, 102 + f, 9, 6, '#d6d3d1', '#78716c');
    }
    // the afferent arteriole and glomerulus
    P.vessel(g, 8, 20, s.t, { x0: 0, w: 30, n: Math.max(1, Math.round(4 * s.flow)), v: 30 * s.flow, lumen: s.flow < 0.6 ? ['#7f1d1d', '#450a0a'] : undefined });
    P.blob(g, G[0], G[1], 15, 15, '#fbcfe8', '#9d174d');
    for (let i = 0; i < 7; i += 1) P.blob(g, G[0] - 6 + (i * 5) % 12, G[1] - 6 + Math.floor(i / 3) * 6, 3, 3, P.mix('#ef4444', '#7f1d1d', 1 - s.flow), '#7f1d1d');
    // the peritubular capillary under the tubule
    P.vessel(g, CAP[0], CAP[1], s.t, { x0: 48, w: 96, n: 4, v: 16 });
    // the tubule and the duct; with back-pressure they widen
    const wide = Math.round(s.back * 6);
    P.rect(g, 42, TY[0] - 4 - wide, DX[1] - 42, TY[1] - TY[0] + 8 + wide * 2, '#9d174d');
    P.rect(g, DX[0] - 4 - wide, TY[0] - 4, DX[1] - DX[0] + 8 + wide * 2, 100, '#9d174d');
    P.rect(g, 44, TY[0] - wide, DX[1] - 44, TY[1] - TY[0] + wide * 2, '#fef3c7');
    P.rect(g, DX[0] - wide, TY[0], DX[1] - DX[0] + wide * 2, 96, '#fef3c7');
    // tubule cells: alive (pink) or dying (grey, shed)
    for (let x = 48; x < DX[0] - 4; x += 8) {
      const die = k === 'atn' ? Math.min(1, s.dead * 1.4 * (0.6 + ((x * 13) % 10) / 25)) : 0;
      const c = P.mix('#fbcfe8', '#78716c', die);
      P.cell(g, x, TY[0] - 4 - wide, 7, 4, c, '#831843'); if (die < 0.8) P.cell(g, x, TY[1] + wide, 7, 4, c, '#831843');
    }
    // the block: a stone in the outflow
    if (k === 'post' && s.t > 2.5) { P.blob(g, (DX[0] + DX[1]) / 2, 112, 7, 6, '#d6d3d1', '#57534e', '#fafaf9'); for (let i = 0; i < 4; i += 1) P.px(g, DX[0] + 2 + i * 3, 110 + (i % 2) * 3, 1, 1, '#78716c'); }
    if (k === 'post' && s.back > 0.2) P.glow(g, (DX[0] + DX[1]) / 2, 70, 30, '250,204,21', 0.3 * s.back);
    s.cast.forEach((c) => { P.cell(g, c.x - 4, c.y - 3, 9, 6, '#78350f', '#451a03'); P.px(g, c.x - 2, c.y - 1, 2, 1, '#a16207'); });
    s.na.forEach((n) => P.mol(g, n.x, n.y, n.back ? '#38bdf8' : '#e0f2fe', { r: 1 }));
    // the urine coming out: colour shows how concentrated it is
    const conc = k === 'pre' ? Math.min(1, s.t / 5) : k === 'atn' ? 0 : 0.4;
    P.rect(g, DX[0] - 2, 124, DX[1] - DX[0] + 4, 8, P.mix('#fef9c3', '#d97706', conc));
  }

  const tags = {
    low: { ar: 'دم قليل للكبيبة', en: 'Little blood to the glomerulus', x: () => 16, y: () => 14, lx: 120, ly: 15 },
    keep: { ar: 'الأنابيب سليمة وبتحبس الصوديوم', en: 'Healthy tubules keep the sodium', x: () => 96, y: () => CAP[0], lx: 96, ly: 82 },
    conc: { ar: 'بول مركّز، صوديومه < 20', en: 'Concentrated urine, Na < 20', x: () => DX[0] + 6, y: () => 126, lx: 92, ly: 116 },
    die: { ar: 'خلايا الأنابيب بتموت وبتتقشّر', en: 'Tubule cells die and shed', x: () => 96, y: () => TY[0] - 2, lx: 96, ly: 76 },
    cast: { ar: 'أسطوانات بنية موحلة بتسدّ', en: 'Muddy-brown casts block it', x: (s) => (s.cast[0] ? s.cast[0].x : DX[0] + 6), y: (s) => (s.cast[0] ? s.cast[0].y : 70), lx: 104, ly: 98 },
    leak: { ar: 'الصوديوم ما بيرجع: بالبول > 40', en: 'Sodium not taken back: urine Na > 40', x: () => DX[0] + 6, y: () => 126, lx: 96, ly: 120 },
    stone: { ar: 'انسداد: بروستات، حصى، ورم', en: 'Blocked: prostate, stone, tumour', x: () => (DX[0] + DX[1]) / 2, y: () => 112, lx: 96, ly: 104 },
    backp: { ar: 'البول بيرجع والضغط بيعلى', en: 'Urine backs up, pressure rises', x: () => (DX[0] + DX[1]) / 2, y: () => 70, lx: 96, ly: 82 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    pre: { tab: ['قبل الكلية', 'Prerenal'], end: 12, ev: [
      cap(0, 'قبل الكلية: صدمة، نزف، قصور قلب، أو NSAIDs وACEIs.', 'Prerenal: shock, bleeding, heart failure, or NSAIDs and ACEIs.'),
      cap(2.2, 'الدم الواصل للكبيبة قلّ، والترشيح نزل.', 'Less blood reaches the glomerulus; filtration falls.'), [2.6, 'tag', 'low'],
      cap(5, 'بس الأنابيب سليمة وبتحبس الصوديوم والمي.', 'But the tubules are healthy and hold on to sodium and water.'), [5.4, 'tag', 'keep'],
      cap(8, 'البول قليل ومركّز وصوديومه واطي (< 20): علامة قبل الكلية.', 'Scant, concentrated urine with low sodium (< 20): the prerenal sign.'), [8.4, 'tag', 'conc']] },
    atn: { tab: ['ATN', 'ATN'], end: 12, ev: [
      cap(0, 'جوّا الكلية: الأنابيب نفسها انضرّت (إقفار، صبغة، أمينوغليكوزيدات، ميوغلوبين).', 'Intrinsic: the tubules themselves are hurt (ischaemia, dye, aminoglycosides, myoglobin).'),
      cap(2.4, 'خلايا الأنابيب بتموت وبتتقشّر بالتجويف.', 'Tubule cells die and shed into the lumen.'), [2.8, 'tag', 'die'],
      cap(5.4, 'بتتجمّع أسطوانات بنية موحلة وبتسدّ الأنبوب.', 'They form muddy-brown casts that block the tubule.'), [6, 'tag', 'cast'],
      cap(8.4, 'والصوديوم ما عاد يرجع: بالبول > 40، والبول مخفّف.', 'Sodium is no longer reabsorbed: urine Na > 40, dilute urine.'), [8.8, 'tag', 'leak']] },
    post: { tab: ['بعد الكلية', 'Postrenal'], end: 12, ev: [
      cap(0, 'بعد الكلية: الكلية سليمة بس الطريق لبرّا مسكّر.', 'Postrenal: the kidney is fine but the way out is blocked.'),
      cap(2.6, 'انسداد عنق المثانة من البروستات، أو حصى، أو ورم.', 'Bladder-neck obstruction from the prostate, a stone or a tumour.'), [3, 'tag', 'stone'],
      cap(5.6, 'البول بيرجع لورا، والضغط بيعلى، والترشيح بيقلّ.', 'Urine backs up, the pressure rises and filtration falls.'), [6, 'tag', 'backp'],
      cap(9, 'لهيك أول فحص صورة: ألتراساوند لاستبعاد الانسداد.', 'So the first image is an ultrasound, to rule out obstruction.')] },
  };
  S.def('arf', { dive: 'body:kidney', title: 'الفشل الكلوي الحاد', W, H, order: ['pre', 'atn', 'post'], scenes, tags, fresh, step, paint,
    badge: (s) => `GFR ${Math.round(s.gfr)} · Na ${Math.round(s.una)}` });
})();
