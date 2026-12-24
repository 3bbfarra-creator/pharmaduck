/* مشهد «آليات أذية الخلية» (2026-12-11), for tox-data.js (td chapter, section 17):
   cellinjury — الحلقة اللي بتشدّ حالها: نقص أكسجين ← نضوب ATP ← مضخّات الكالسيوم بتوقف ← الكالسيوم
                بيرتفع جوّا الخلية ← بينشّط proteases وphospholipases وendonucleases وATPases ←
                بتخرّب الغشاء والميتوكوندريا والـ DNA ← أذية الميتوكوندريا بتطلّع كالسيوم أكتر وcytochrome c.
   من شرائح 194–204. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CX = 96, CY = 64;
  // the five stations arranged around the cell
  const ST = [
    { k: 'atp', x: 96, y: 24, c: '#22c55e', d: '#14532d' },
    { k: 'ca', x: 150, y: 50, c: '#38bdf8', d: '#075985' },
    { k: 'enz', x: 134, y: 104, c: '#f59e0b', d: '#78350f' },
    { k: 'mem', x: 58, y: 104, c: '#f43f5e', d: '#881337' },
    { k: 'mito', x: 42, y: 50, c: '#a78bfa', d: '#4c1d95' },
  ];

  const fresh = (key) => P.base({ key, lit: [0, 0, 0, 0, 0], ca: [], arc: 0, loop: 0, dmg: 0 });

  function step(s, dt) {
    const t = s.t;
    const on = [1.6, 4, 6.4, 8.8, 11];                     // when each station lights up
    on.forEach((k, i) => { if (t > k) s.lit[i] = Math.min(1, s.lit[i] + dt * 1.2); });
    s.arc = Math.max(0, Math.min(5, (t - 1.6) / 2.3));
    if (t > 13) s.loop = Math.min(1, s.loop + dt * 0.5);
    s.dmg = Math.min(1, (s.lit[2] + s.lit[3] + s.lit[4]) / 3);
    if (s.lit[1] > 0.3 && Math.random() < dt * 12 && s.ca.length < 26) {
      const a = Math.random() * Math.PI * 2;
      s.ca.push({ x: CX + Math.cos(a) * 36, y: CY + Math.sin(a) * 28, vx: -Math.cos(a) * 9, vy: -Math.sin(a) * 7 });
    }
    s.ca.forEach((c) => { c.x += c.vx * dt; c.y += c.vy * dt; });
    s.ca = s.ca.filter((c) => (c.x - CX) ** 2 + (c.y - CY) ** 2 > 36);
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#141425', '#1b1b33', 6);
    // the cell itself, degrading as the damage grows
    P.blob(g, CX, CY, 40, 32, P.mix('#1e3a5f', '#4c1020', s.dmg), '#0b1220', '#3b82f6');
    P.blob(g, CX, CY, 36, 28, P.mix('#1e40af', '#7f1d1d', s.dmg * 0.8), '#1e3a5f');
    P.blob(g, CX - 10, CY - 4, 8, 7, '#7c3aed', '#3b0764', '#c4b5fd');
    s.ca.forEach((c) => P.mol(g, c.x, c.y, '#38bdf8', { r: 1.5 }));

    // the connecting arcs, drawn in order as the chain advances
    for (let i = 0; i < 5; i += 1) {
      const a = ST[i], b = ST[(i + 1) % 5];
      const k = Math.max(0, Math.min(1, s.arc - i));
      if (k <= 0) continue;
      const last = i === 4 && s.loop < 0.2;
      P.line(g, a.x, a.y, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, last ? 'rgba(148,163,184,.3)' : 'rgba(226,232,240,.5)', 1);
      if (k >= 1) { const hx = a.x + (b.x - a.x) * 0.85, hy = a.y + (b.y - a.y) * 0.85; P.px(g, hx, hy, 3, 3, '#e2e8f0'); }
    }
    // the five stations
    ST.forEach((p, i) => {
      const k = s.lit[i];
      P.blob(g, p.x, p.y, 13, 11, k > 0.2 ? p.c : '#1f2937', p.d, '#ffffff');
      P.blob(g, p.x, p.y, 9, 7, k > 0.2 ? P.mix(p.d, p.c, k) : '#111827', p.d);
      if (k > 0.5) P.glow(g, p.x, p.y, 16, p.c === '#22c55e' ? '34,197,94' : p.c === '#38bdf8' ? '56,189,248' : p.c === '#f59e0b' ? '245,158,11' : p.c === '#f43f5e' ? '244,63,94' : '167,139,250', 0.3);
      P.px(g, p.x - 1, p.y - 1, 3, 3, '#0b1220');
    });
    // the ATP station shows an emptying bar
    P.rect(g, 80, 12, 32, 5, '#0f172a');
    P.rect(g, 81, 13, Math.round(30 * (1 - s.lit[0])), 3, '#22c55e');
    // the vicious circle closing
    if (s.loop > 0.2) { P.ring(g, CX, CY, 48 + ((s.t * 6) % 5), `rgba(248,113,113,${0.35 * s.loop})`);
      P.ring(g, CX, CY, 44, `rgba(248,113,113,${0.2 * s.loop})`); }
  }

  const tags = {
    cell: { ar: 'خلية', en: 'The cell', x: () => CX, y: () => CY, lx: 96, ly: 72 },
    atp: { ar: 'نضوب ATP', en: 'ATP depletion', x: () => 96, y: () => 24, lx: 96, ly: 12 },
    hyp: { ar: 'نقص أكسجين أو إقفار', en: 'Hypoxia or ischemia', x: () => 96, y: () => 24, lx: 34, ly: 12 },
    ca: { ar: 'الكالسيوم بيرتفع جوّا الخلية', en: 'Cytosolic calcium rises', x: () => 150, y: () => 50, lx: 158, ly: 32 },
    enz: { ar: 'إنزيمات هدّامة بتنشّط', en: 'Destructive enzymes activated', x: () => 134, y: () => 104, lx: 96, ly: 92 },
    mem: { ar: 'الغشاء البلازمي بينكسر', en: 'Plasma membrane damage', x: () => 58, y: () => 104, lx: 34, ly: 112 },
    mito: { ar: 'أذية الميتوكوندريا', en: 'Mitochondrial damage', x: () => 42, y: () => 50, lx: 34, ly: 32 },
    cytc: { ar: 'إطلاق cytochrome c', en: 'Cytochrome c released', x: () => 42, y: () => 50, lx: 34, ly: 72 },
    loop: { ar: 'حلقة بتزيد حالها سوء', en: 'A vicious circle', x: () => CX, y: () => CY + 40, lx: 96, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    cellinjury: { tab: ['الحلقة', 'The circle'], end: 18, ev: [
      cap(0, 'خلية سليمة، وحواليها خمس محطّات بتتعطّل بالترتيب.', 'A healthy cell, ringed by five stations that fail in order.'), [0.4, 'tag', 'cell'],
      cap(1.6, 'بيبلّش نقص الأكسجين أو الإقفار فبينضب الـ ATP.', 'It begins with hypoxia or ischemia, so ATP runs out.'), [1.8, 'tag', 'hyp'], [2.6, 'tag', 'atp'],
      cap(4, 'بدون ATP ما بينحفظ تدرّج الكالسيوم، فبيرتفع جوّا الخلية.', 'Without ATP the calcium gradient fails and calcium floods in.'), [4.2, 'tag', 'ca'],
      cap(6.4, 'الكالسيوم بينشّط proteases وphospholipases وendonucleases.', 'Calcium activates proteases, phospholipases and endonucleases.'), [6.6, 'tag', 'enz'],
      cap(8.8, 'هالإنزيمات بتخرّب الغشاء البلازمي.', 'These enzymes break down the plasma membrane.'), [9, 'tag', 'mem'],
      cap(11, 'وبتأذي الميتوكوندريا، فبتطلق cytochrome c.', 'And they damage the mitochondria, which release cytochrome c.'), [11.2, 'tag', 'mito'], [12, 'tag', 'cytc'],
      cap(13.4, 'والميتوكوندريا المتأذّية بتطلّع كالسيوم أكتر وبتوقف الـ ATP.', 'The damaged mitochondria release more calcium and make less ATP.'), [13.6, 'tag', 'loop'],
      cap(15.6, 'فالحلقة بتسكّر على حالها وبتزيد الأذية.', 'So the circle closes on itself and the injury accelerates.')] },
  };
  S.def('cellinjury', { dive: 'dish', title: 'آليات أذية الخلية', W, H, order: ['cellinjury'], scenes, tags, fresh, step, paint });
})();
