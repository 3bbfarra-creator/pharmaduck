/* مشهد «القرحة والارتجاع» (2026-12-05), for pathophys-data.js (GI chapter):
   ulcer — the stomach lining: acid and pepsin attack, the mucus–bicarbonate layer defends. H. pylori releases
           toxin that breaks the mucus; acid reaches the epithelium → inflammation → a crater (ulcer). NSAIDs do the
           same by cutting the prostaglandins that keep the mucus thick.
   gerd  — the lower oesophageal sphincter should stay shut; when it is weak or relaxes at the wrong time (or the
           stomach pressure is higher), acid refluxes into the oesophagus. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const EP = 92;                                 // top of the epithelium in the ulcer view

  const fresh = (key) => P.base({ key, acid: [], muc: 1, hp: [], crater: 0, les: 1, up: [] });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'ulcer') {
      if (Math.random() < dt * 22) s.acid.push({ x: P.rnd(4, 188), y: P.rnd(8, 30), vy: P.rnd(14, 26) });
      if (t > 3 && s.hp.length < 4) s.hp.push({ x: 60 + s.hp.length * 22, y: 66 });
      // toxin from H. pylori thins the mucus in the middle
      s.muc = t < 4 ? 1 : Math.max(0, 1 - (t - 4) / 3);
      if (t > 7.5) s.crater = Math.min(1, s.crater + dt * 0.35);
      s.acid.forEach((a) => {
        a.y += a.vy * dt;
        const mid = a.x > 50 && a.x < 140;
        const top = mid ? EP - 14 * s.muc : EP - 14;              // mucus stops it, unless it has gone
        if (a.y > top) { if (!mid || s.muc > 0.3) a.dead = 1; else if (a.y > EP + s.crater * 16) a.dead = 1; }
      });
      s.acid = s.acid.filter((a) => !a.dead);
      s.hp.forEach((h, i) => { h.x += Math.sin(t * 3 + i) * 8 * dt; h.y = EP - 8 + Math.sin(t * 4 + i) * 2; });
    } else {
      // LES pressure: fine for 4 s, then it relaxes in waves after a meal
      s.les = t < 4 ? 1 : 0.15 + 0.4 * (1 + Math.sin(t * 1.6)) / 2;
      if (s.les < 0.4 && Math.random() < dt * 26) s.up.push({ x: 96 + P.rnd(-4, 4), y: 92, vy: -P.rnd(20, 34) });
      s.up.forEach((u) => { u.y += u.vy * dt; u.x += Math.sin(u.y * 0.3) * 0.3; }); s.up = s.up.filter((u) => u.y > 12);
    }
  }

  function paint(g, s) {
    if (s.key === 'ulcer') {
      P.stripes(g, 0, H, '#14281c', '#163020', 6);
      P.rect(g, 0, 0, W, EP - 14, 'rgba(250,204,21,.06)');                          // the lumen with its acid
      // mucus + bicarbonate gel
      for (let x = 0; x < W; x += 2) { const mid = x > 50 && x < 140; const h = Math.round(14 * (mid ? s.muc : 1)); if (h) P.rect(g, x, EP - h, 2, h, 'rgba(186,230,253,.55)'); }
      for (let x = 4; x < W; x += 12) if (!(x > 50 && x < 140) || s.muc > 0.4) P.px(g, x, EP - 7, 2, 2, '#38bdf8');   // HCO3⁻
      // epithelium and the crater
      P.rect(g, 0, EP + 14, W, H - EP - 14, '#7f1d1d');
      for (let x = 0; x < W; x += 12) {
        const dip = x > 70 && x < 120 ? Math.round(s.crater * 18 * Math.sin(((x - 70) / 50) * Math.PI)) : 0;
        P.cell(g, x + 1, EP + dip, 10, 14, s.crater > 0.2 && dip ? '#b91c1c' : '#fbcfe8', '#9d174d'); P.blob(g, x + 6, EP + dip + 8, 2, 2, '#7c3aed', '#4c1d95');
      }
      if (s.crater > 0.3) for (let i = 0; i < 6; i += 1) P.px(g, 80 + i * 6, EP + 8 + s.crater * 14 + ((s.t * 10 + i * 3) % 6), 2, 2, '#ef4444');
      s.acid.forEach((a) => P.px(g, a.x, a.y, 2, 2, '#facc15'));
      s.hp.forEach((h, i) => { P.bacterium(g, h.x, h.y, s.t + i, { len: 7, r: 1.2, ang: Math.sin(s.t + i) * 0.4 }); P.px(g, h.x + 4, h.y - 2, 3, 1, '#65a30d'); P.px(g, h.x + 4, h.y + 2, 3, 1, '#65a30d');
        if (s.t > 4 && s.t < 8) P.ring(g, h.x, h.y, 5 + ((s.t * 8) % 5), 'rgba(132,204,22,.5)'); });
      // the balance: aggression vs defence
      const a = 0.5 + (1 - s.muc) * 0.5;
      P.rect(g, 150, 10, 34, 2, '#cbd5e1'); P.rect(g, 166, 12, 2, 10, '#cbd5e1');
      const tilt = Math.round((a - 0.5) * 12);
      P.rect(g, 150, 8 + tilt, 8, 4, '#facc15'); P.rect(g, 176, 8 - tilt, 8, 4, '#38bdf8');
    } else {
      P.stripes(g, 0, H, '#101d24', '#13222a', 6);
      // the oesophagus, the sphincter, the stomach
      P.rect(g, 85, 0, 22, 90, '#9d174d'); P.rect(g, 86, 0, 20, 90, '#f9a8a8'); P.grad(g, 90, 0, 12, 90, '#fecdd3', '#fda4af'); for (let y = 4; y < 88; y += 6) P.px(g, 87, y, 2, 3, '#fbcfe8');
      P.blob(g, 110, 112, 34, 34, '#f9a8a8', '#9d174d', '#ffe4e6'); P.blob(g, 110, 112, 30, 30, '#fecdd3', '#f9a8a8'); for (let i = 0; i < 5; i += 1) P.line(g, 88 + i * 9, 96, 92 + i * 9, 110, '#fda4af');   // rugae
      P.rect(g, 86, 118, 48, 12, 'rgba(250,204,21,.35)');                            // stomach acid
      const gap = Math.round((1 - s.les) * 10);
      P.rect(g, 84, 86, 10 - gap / 2, 8, '#be185d'); P.rect(g, 98 + gap / 2, 86, 10 - gap / 2, 8, '#be185d');
      s.up.forEach((u) => P.px(g, u.x, u.y, 2, 2, '#facc15'));
      // burning in the oesophagus once the acid gets there
      if (s.t > 6) for (let i = 0; i < 4; i += 1) P.px(g, 84 + (i % 2) * 22, 24 + i * 12 + ((s.t * 8) % 4), 2, 3, '#f97316');
      // the diaphragm line (hiatal hernia note)
      P.rect(g, 0, 80, 80, 3, '#a8a29e'); P.rect(g, 112, 80, 80, 3, '#a8a29e');
    }
  }

  const tags = {
    acid: { ar: 'حمض و pepsin', en: 'Acid & pepsin', x: () => 30, y: () => 20, lx: 40, ly: 14 },
    muc: { ar: 'مخاط + بيكربونات', en: 'Mucus + bicarbonate', x: () => 30, y: () => EP - 6, lx: 40, ly: 60 },
    hp: { ar: 'H. pylori بتطلق سمّ', en: 'H. pylori releases toxin', x: (s) => (s.hp[1] ? s.hp[1].x : 80), y: () => EP - 8, lx: 100, ly: 40 },
    gone: { ar: 'الحماية راحت', en: 'Defence gone', x: () => 96, y: () => EP - 6, lx: 160, ly: 56 },
    ulc: { ar: 'قرحة: جرح محدّد', en: 'Ulcer: a punched-out crater', x: () => 96, y: () => EP + 14, lx: 150, ly: 124 },
    bal: { ar: 'الهجوم ضد الحماية', en: 'Attack vs defence', x: () => 167, y: () => 12, lx: 140, ly: 30 },
    les: { ar: 'العاصرة السفلية (LES)', en: 'Lower oesophageal sphincter', x: () => 96, y: () => 90, lx: 40, ly: 100 },
    dia: { ar: 'الحجاب الحاجز', en: 'Diaphragm', x: () => 40, y: () => 81, lx: 30, ly: 68 },
    rel: { ar: 'بترتخي بوقت غلط', en: 'Relaxes at the wrong time', x: () => 96, y: () => 90, lx: 150, ly: 70 },
    burn: { ar: 'حرقة وتخرّش المريء', en: 'Heartburn, irritated oesophagus', x: () => 96, y: () => 30, lx: 150, ly: 20 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    ulcer: { tab: ['القرحة', 'Peptic ulcer'], end: 13, ev: [
      cap(0, 'الحمض والـ pepsin بيهاجموا، وطبقة المخاط والبيكربونات بتحمي.', 'Acid and pepsin attack; the mucus–bicarbonate layer defends.'), [0.4, 'tag', 'acid'], [1.4, 'tag', 'muc'], [2.4, 'tag', 'bal'],
      cap(3.6, 'الـ H. pylori (~90% من القرحات) بتطلق سمّ بيخرّب المخاط.', 'H. pylori (~90% of ulcers) releases a toxin that breaks the mucus.'), [4, 'tag', 'hp'],
      cap(7, 'الظهارة بتنكشف للحمض: التهاب، وبعدين قرحة.', 'The epithelium is exposed: inflammation, then an ulcer.'), [7.2, 'tag', 'gone'], [9, 'tag', 'ulc'],
      cap(10.5, 'والـ NSAIDs كمان: بتقلّل البروستاغلاندينات اللي بتحمي المخاط.', 'NSAIDs too: they cut the prostaglandins that protect the mucus.')] },
    gerd: { tab: ['الارتجاع', 'GERD'], end: 12, ev: [
      cap(0, 'العاصرة السفلية لازم تضلّ مسكّرة بين المريء والمعدة.', 'The lower sphincter should stay shut between oesophagus and stomach.'), [0.5, 'tag', 'les'], [1.6, 'tag', 'dia'],
      cap(4, 'لما تضعف أو ترتخي بوقت غلط (أو ضغط المعدة أعلى)...', 'When it is weak or relaxes at the wrong time (or stomach pressure is higher)...'), [4.6, 'tag', 'rel'],
      cap(6.5, '...الحمض بيرجع للمريء: ألم وتخرّش، غالبًا بعد الأكل.', '...acid refluxes into the oesophagus: pain and irritation, usually after meals.'), [7, 'tag', 'burn'],
      cap(9.5, 'الأسباب: سمنة، حمل، فتق حجابي، كحول وتدخين.', 'Causes: obesity, pregnancy, hiatal hernia, alcohol, smoking.')] },
  };
  S.def('stomach', { dive: 'body:stomach', title: 'القرحة والارتجاع', W, H, order: ['ulcer', 'gerd'], scenes, tags, fresh, step, paint });
})();
