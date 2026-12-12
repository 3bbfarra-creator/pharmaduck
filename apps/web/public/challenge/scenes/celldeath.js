/* مشهد «النخر والاستماتة» (2026-12-11), for tox-data.js (td chapter, section 13):
   celldeath — خليتين جنب بعض بتموتوا بطريقتين. النخر: انتفاخ، الغشاء بينفجر، المحتويات بتطلع برّا،
               وبتجي خلايا الالتهاب. والنواة بتمرّ بـ pyknosis ثم karyorrhexis ثم karyolysis.
               الاستماتة: انكماش، فقاعات بالغشاء، تفتّت منتظم للـ DNA كل 180 زوج قاعدي، أجسام استماتية
               بتنبلع بسرعة، وبدون أي التهاب.
   من شرائح 205–212. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const NX = 52, AX = 140, CY = 62;                // centres of the two cells

  const fresh = (key) => P.base({
    key, swell: 0, burst: 0, leak: [], infl: [], nuc: 0,
    shrink: 0, bleb: 0, bodies: [], eaten: 0
  });

  function step(s, dt) {
    const t = s.t;
    // left cell: necrosis
    if (t > 1.5) s.swell = Math.min(1, s.swell + dt * 0.22);
    if (t > 6) {
      s.burst = Math.min(1, s.burst + dt * 0.6);
      if (Math.random() < dt * 16 && s.leak.length < 40) {
        const a = Math.random() * Math.PI * 2;
        s.leak.push({ x: NX, y: CY, vx: Math.cos(a) * P.rnd(14, 30), vy: Math.sin(a) * P.rnd(14, 30), a: 1 });
      }
    }
    s.leak.forEach((l) => { l.x += l.vx * dt; l.y += l.vy * dt; l.a -= dt * 0.3; });
    s.leak = s.leak.filter((l) => l.a > 0.08);
    if (t > 8.5 && s.infl.length < 3) { if (Math.random() < dt * 2) s.infl.push({ x: P.rnd(2, 20), y: P.rnd(96, 122), tx: NX + P.rnd(-16, 16), ty: CY + P.rnd(10, 26) }); }
    s.infl.forEach((w) => { w.x += (w.tx - w.x) * dt * 0.7; w.y += (w.ty - w.y) * dt * 0.7; });
    s.nuc = t < 4 ? 0 : t < 7 ? 1 : t < 10 ? 2 : 3;      // normal → pyknosis → karyorrhexis → karyolysis

    // right cell: apoptosis
    if (t > 2.5) s.shrink = Math.min(1, s.shrink + dt * 0.18);
    if (t > 5.5) s.bleb = Math.min(1, s.bleb + dt * 0.4);
    if (t > 9 && s.bodies.length < 5 && Math.random() < dt * 2.5) {
      const a = Math.random() * Math.PI * 2;
      s.bodies.push({ x: AX + Math.cos(a) * 10, y: CY + Math.sin(a) * 10, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, r: P.rnd(3, 5), gone: 0 });
    }
    s.bodies.forEach((b) => { if (b.gone < 1) { b.x += b.vx * dt; b.y += b.vy * dt; } if (t > 13) b.gone = Math.min(1, b.gone + dt * 0.5); });
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#121d17', '#17261d', 6);
    P.rect(g, 95, 10, 2, 112, 'rgba(148,163,184,.25)');

    // ---- necrosis, on the left
    const r = 18 + s.swell * 9;
    if (s.burst < 0.4) {
      P.blob(g, NX, CY, r, r - 2, '#be185d', '#500724', '#fbcfe8');
      P.blob(g, NX, CY, r - 3, r - 5, '#9d174d', '#be185d');
    } else {
      // the cell is still there after it bursts — swollen, pale and leaking, with a ragged broken edge
      P.blob(g, NX, CY, r, r - 2, '#6d1133', '#3f0520', '#9d174d');
      P.blob(g, NX, CY, r - 3, r - 5, '#531028', '#6d1133');
      for (let a = 0; a < 360; a += 10) if ((a / 10) % 3) { const t2 = a * Math.PI / 180;
        P.px(g, NX + Math.cos(t2) * (r + 1), CY + Math.sin(t2) * (r + 1), 3, 3, '#be185d'); }
      // gaps torn in the membrane, and the swollen organelles inside
      for (let i = 0; i < 5; i += 1) { const a = i * 1.25 + 0.4;
        P.blob(g, NX + Math.cos(a) * r * 0.55, CY + Math.sin(a) * (r - 2) * 0.55, 3, 3, '#9d174d', '#500724'); }
    }
    // the nucleus going through its three changes
    const nx = NX - 2, ny = CY - 2;
    if (s.nuc === 0) P.blob(g, nx, ny, 7, 6, '#7c3aed', '#3b0764', '#c4b5fd');
    else if (s.nuc === 1) P.blob(g, nx, ny, 4, 4, '#4c1d95', '#2e1065');                       // pyknosis
    else if (s.nuc === 2) for (let i = 0; i < 5; i += 1) P.blob(g, nx + Math.cos(i * 1.4) * 6, ny + Math.sin(i * 1.4) * 5, 2, 2, '#4c1d95', '#2e1065');  // karyorrhexis
    else for (let i = 0; i < 4; i += 1) P.px(g, nx + Math.cos(i * 1.7) * 7, ny + Math.sin(i * 1.7) * 6, 2, 2, 'rgba(76,29,149,.3)');                      // karyolysis
    s.leak.forEach((l) => P.px(g, l.x, l.y, 2, 2, `rgba(251,113,133,${l.a})`));
    s.infl.forEach((w, i) => { P.wbc(g, w.x, w.y, 6, { lobes: 4 }); P.ring(g, w.x, w.y, 9 + ((s.t * 6 + i * 3) % 4), 'rgba(226,232,240,.3)'); });
    if (s.infl.length) P.glow(g, NX, CY + 16, 28, '248,113,113', 0.18);

    // ---- apoptosis, on the right
    const ar = 18 - s.shrink * 8;
    P.blob(g, AX, CY, ar, ar - 1, '#0e7490', '#083344', '#a5f3fc');
    P.blob(g, AX, CY, ar - 3, ar - 4, '#155e75', '#0e7490');
    if (s.bleb > 0) for (let i = 0; i < 6; i += 1) { const a = i * 1.05 + s.t * 0.8;
      P.blob(g, AX + Math.cos(a) * (ar + 1), CY + Math.sin(a) * (ar + 1), 2 + s.bleb * 2, 2 + s.bleb * 2, '#155e75', '#083344', '#67e8f9'); }
    // the nucleus fragmenting into regular pieces
    if (s.shrink < 0.5) P.blob(g, AX - 1, CY - 1, 6, 5, '#7c3aed', '#3b0764', '#c4b5fd');
    else for (let i = 0; i < 4; i += 1) P.blob(g, AX - 5 + i * 4, CY - 1 + (i % 2 ? 2 : -2), 2, 2, '#7c3aed', '#3b0764');
    s.bodies.forEach((b) => { if (b.gone >= 1) return;
      P.blob(g, b.x, b.y, b.r * (1 - b.gone * 0.6), b.r * (1 - b.gone * 0.6), '#155e75', '#083344', '#67e8f9'); });
    if (s.t > 13) { P.wbc(g, 172, 104, 7, { lobes: 2, c: '#dbeafe', nuc: '#1d4ed8' }); P.ring(g, 172, 104, 10, 'rgba(147,197,253,.35)'); }

    // the verdict bar at the bottom
    P.rect(g, 8, 122, 78, 5, s.infl.length ? '#ef4444' : '#334155');
    P.rect(g, 106, 122, 78, 5, s.bodies.length ? '#22c55e' : '#334155');
  }

  const tags = {
    nec: { ar: 'نخر', en: 'Necrosis', x: () => NX, y: () => 32, lx: 34, ly: 12 },
    apo: { ar: 'استماتة', en: 'Apoptosis', x: () => AX, y: () => 32, lx: 158, ly: 12 },
    swell: { ar: 'الخلية بتنتفخ', en: 'The cell swells', x: () => NX, y: () => CY, lx: 34, ly: 32 },
    shrink: { ar: 'الخلية بتنكمش', en: 'The cell shrinks', x: () => AX, y: () => CY, lx: 158, ly: 32 },
    burst: { ar: 'الغشاء بينفجر', en: 'The membrane ruptures', x: () => NX + 14, y: () => CY - 12, lx: 34, ly: 52 },
    bleb: { ar: 'فقاعات بالغشاء', en: 'Membrane blebbing', x: () => AX + 16, y: () => CY - 12, lx: 158, ly: 52 },
    pyk: { ar: 'انكماش ثم تفتّت ثم تلاشي', en: 'Pyknosis, karyorrhexis, karyolysis', x: () => NX - 2, y: () => CY - 2, lx: 34, ly: 72 },
    dna: { ar: 'تفتّت منتظم كل 180 زوج', en: 'Regular DNA fragments, 180 bp', x: () => AX - 1, y: () => CY - 1, lx: 158, ly: 72 },
    leak: { ar: 'المحتويات بتطلع برّا', en: 'Cell contents spill out', x: () => NX, y: () => CY + 20, lx: 34, ly: 92 },
    infl: { ar: 'التهاب', en: 'Inflammation follows', x: (s) => (s.infl[0] ? s.infl[0].x : 20), y: () => 108, lx: 34, ly: 112 },
    bodies: { ar: 'أجسام استماتية', en: 'Apoptotic bodies', x: () => AX + 12, y: () => CY + 14, lx: 158, ly: 92 },
    noinf: { ar: 'بدون التهاب', en: 'No inflammation', x: () => 172, y: () => 104, lx: 158, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    celldeath: { tab: ['موتتين', 'Two deaths'], end: 17, ev: [
      cap(0, 'خليتين جنب بعض، وكل وحدة رح تموت بطريقة مختلفة.', 'Two cells side by side; each will die a different way.'), [0.4, 'tag', 'nec'], [0.8, 'tag', 'apo'],
      cap(2, 'اليسار: نخر. الخلية بتنتفخ لأن مضخّات الـ ATP وقفت.', 'Left: necrosis. The cell swells because the ATP pumps have stopped.'), [2.2, 'tag', 'swell'],
      cap(3.4, 'اليمين: استماتة. الخلية بتنكمش بهدوء.', 'Right: apoptosis. The cell quietly shrinks.'), [3.6, 'tag', 'shrink'],
      cap(5.6, 'بالاستماتة بتظهر فقاعات بالغشاء، والـ DNA بيتفتّت بانتظام.', 'In apoptosis the membrane blebs and the DNA fragments regularly.'), [5.8, 'tag', 'bleb'], [6.8, 'tag', 'dna'],
      cap(8, 'وبالنخر الغشاء بينفجر والمحتويات بتطلع برّا.', 'In necrosis the membrane ruptures and the contents spill out.'), [8.2, 'tag', 'burst'], [8.8, 'tag', 'leak'],
      cap(10, 'النواة بتمرّ بثلاث مراحل: انكماش ثم تفتّت ثم تلاشي.', 'The nucleus passes through pyknosis, karyorrhexis, then karyolysis.'), [10.2, 'tag', 'pyk'],
      cap(11.8, 'المحتويات اللي طلعت بتجرّ خلايا التهاب.', 'The spilled contents draw in inflammatory cells.'), [12, 'tag', 'infl'],
      cap(13.6, 'أما الأجسام الاستماتية فبتنبلع بسرعة.', 'The apoptotic bodies are phagocytosed quickly.'), [13.8, 'tag', 'bodies'],
      cap(15.2, 'وبدون أي التهاب — وهاد أهم فرق بالامتحان.', 'With no inflammation at all — the key difference in exams.'), [15.4, 'tag', 'noinf']] },
  };
  S.def('celldeath', { dive: 'dish', title: 'النخر والاستماتة', W, H, order: ['celldeath'], scenes, tags, fresh, step, paint });
})();
