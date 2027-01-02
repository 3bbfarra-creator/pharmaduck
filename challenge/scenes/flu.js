/* مشهد «فيروس الإنفلونزا» (2026-12-08), for pharmacotherapy-data.js (RTI chapter, influenza sections):
   hn    — the virus carries two spikes: haemagglutinin (H, purple) binds sialic-acid receptors on the airway cell, the
           virus goes in and copies itself; the new viruses bud out but stay hooked to sialic acid by their H, until
           neuraminidase (N, green) cuts the receptor and frees them to infect the next cell. (Slide 31.)
   drift — influenza A changes: drift = small yearly changes from mutations, so last year's antibodies fit less well
           (a new vaccine each year); shift = a sudden new H subtype (dramatic change): antibodies don't fit at all →
           pandemic. (Slide 32.)
   nai   — oseltamivir / zanamivir block neuraminidase: the new viruses cannot cut themselves free and stay clumped on
           the cell surface, so the infection does not spread; it works only if started early (within 48 h). (35–37.) */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MEM = 84;                                   // top of the airway cell membrane
  const REC = [24, 48, 72, 120, 144, 168];          // sialic-acid receptors

  const fresh = (key) => P.base({ key, vir: [], buds: [], free: 0, copy: 0, blk: [], fit: 1, hue: 0, shift: 0, ab: [] });

  function virus(g, x, y, o = {}) {
    const r = o.r || 7;
    P.glow(g, x, y, r + 5, '196,181,253', 0.18);
    P.blob(g, x, y, r, r, o.body || '#c4b5fd', '#5b21b6', '#ede9fe');
    for (let a = 0; a < 10; a += 1) {
      const ang = (a / 10) * Math.PI * 2 + (o.spin || 0), hx = x + Math.cos(ang) * (r + 2), hy = y + Math.sin(ang) * (r + 2);
      if (a % 2) P.px(g, hx - 1, hy - 1, 2, 2, o.n || '#4ade80');            // neuraminidase (box)
      else { P.px(g, hx - 1, hy - 1, 3, 1, o.h || '#a855f7'); P.px(g, hx, hy, 1, 2, o.h || '#a855f7'); }   // haemagglutinin (T)
    }
    for (let k = 0; k < 4; k += 1) P.px(g, x - 3 + k * 2, y - 1 + (k % 2), 1, 2, '#ef4444');   // its RNA segments
  }
  const receptor = (g, x, cut) => { P.line(g, x, MEM, x, MEM - 5, '#fde68a'); if (!cut) P.mol(g, x, MEM - 7, '#fbbf24', { r: 1 }); };

  function step(s, dt) {
    const t = s.t, k = s.key;
    if (k === 'hn' || k === 'nai') {
      if (!s.vir.length) s.vir.push({ x: 40, y: 14, tx: 48, ty: MEM - 14, in: 0 });
      const v = s.vir[0];
      if (t < 3) { v.x += (v.tx - v.x) * dt * 1.4; v.y += (v.ty - v.y) * dt * 1.4; }
      else if (t < 5) v.in = Math.min(1, v.in + dt * 0.6);                          // entry by endocytosis
      if (t > 5) s.copy = Math.min(1, s.copy + dt * 0.4);                           // copying inside the cell
      if (t > 7.5 && s.buds.length < 4) s.buds.push({ x: 104 + s.buds.length * 18, y: MEM - 10, off: 0 });
      const freed = k === 'hn' && t > 10;
      s.buds.forEach((b, i) => {
        if (freed && t > 10 + i * 0.4) { b.off = 1; b.y -= 24 * dt; b.x += (i % 2 ? 10 : -6) * dt; }
        else b.y = MEM - 10 + Math.sin(t * 3 + i) * 0.6;
      });
      if (k === 'nai' && t > 8.5 && s.blk.length < 14 && Math.random() < dt * 8) s.blk.push({ x: P.rnd(96, 176), y: 4, vy: P.rnd(16, 26) });
      s.blk.forEach((m) => { if (m.y < MEM - 16) m.y += m.vy * dt; });
      if (k === 'nai' && t > 10) s.buds.forEach((b, i) => { b.x += (124 - b.x) * dt * 0.6 * (i % 2 ? 1 : 0.8); });   // they clump together
    } else {
      // drift then shift: antibody fit meter
      if (!s.ab.length) for (let i = 0; i < 6; i += 1) s.ab.push({ x: 20 + i * 28, y: 112 });
      s.hue = t < 7 ? Math.min(0.35, t * 0.05) : s.hue;
      s.shift = t > 7.5 ? Math.min(1, (t - 7.5) * 0.8) : 0;
      s.fit = t < 7.5 ? 1 - s.hue : Math.max(0, 0.65 - s.shift * 0.65);
    }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#0d2230', '#102838', 6);
    if (s.key === 'drift') {
      // two years side by side: last year's virus and this year's
      const x0 = 56, x1 = 136, y = 54;
      virus(g, x0, y, { spin: s.t * 0.4 });
      const h = s.shift > 0.5 ? '#f97316' : P.mix('#a855f7', '#ec4899', s.hue * 2.4);
      virus(g, x1, y, { spin: -s.t * 0.4, h, body: s.shift > 0.5 ? '#fed7aa' : '#c4b5fd' });
      // antibodies (Y) trying to fit the new H
      s.ab.forEach((a, i) => {
        const fitX = x1 - 30 + (i % 3) * 30, ok = s.fit > 0.5;
        const ay = a.y - (ok ? 30 : 12) * Math.min(1, s.t / 3);
        P.line(g, fitX, ay, fitX, ay + 6, '#38bdf8'); P.line(g, fitX, ay, fitX - 3, ay - 4, '#38bdf8'); P.line(g, fitX, ay, fitX + 3, ay - 4, '#38bdf8');
      });
      P.rect(g, 8, 122, 60, 5, 'rgba(0,0,0,.45)'); P.rect(g, 8, 122, Math.round(60 * s.fit), 5, s.fit > 0.6 ? '#4ade80' : s.fit > 0.3 ? '#facc15' : '#f87171');
      return;
    }
    // the airway epithelium with its cilia, and the receptors
    P.rect(g, 0, MEM + 8, W, H - MEM - 8, '#3b1d2e');
    for (let x = 0; x < W; x += 24) P.cell(g, x + 1, MEM + 2, 22, 30, '#fbcfe8', '#9d174d', '#7c3aed');
    for (let x = 4; x < W; x += 6) P.line(g, x, MEM + 2, x + Math.round(Math.sin(s.t * 6 + x) * 2), MEM - 3, '#f9a8d4');
    REC.forEach((x) => receptor(g, x, s.key === 'hn' && s.t > 10 && x > 96));
    s.buds.forEach((b) => receptor(g, Math.round(b.x), s.key === 'hn' && b.off));
    // the virus entering, and its copies inside the cell
    const v = s.vir[0];
    if (v) {
      if (v.in < 1) virus(g, v.x, v.y + v.in * 22, { spin: s.t });
      if (s.copy > 0) for (let i = 0; i < Math.round(s.copy * 10); i += 1) P.px(g, 52 + (i * 7) % 40, MEM + 10 + ((i * 5) % 16), 2, 1, '#ef4444');
    }
    s.buds.forEach((b, i) => virus(g, b.x, b.y, { spin: s.t * (i % 2 ? 1 : -1), r: 6 }));
    s.blk.forEach((m) => { P.glow(g, m.x, m.y, 4, '250,204,21', 0.35); P.mol(g, m.x, m.y, '#facc15', { r: 1 }); });
  }

  const tags = {
    h: { ar: 'هيماغلوتينين H: بيلزق', en: 'Haemagglutinin binds sialic acid', x: (s) => (s.vir[0] ? s.vir[0].x - 6 : 40), y: (s) => (s.vir[0] ? s.vir[0].y + 6 : 70), lx: 40, ly: 24 },
    rec: { ar: 'مستقبل حمض السياليك', en: 'Sialic-acid receptor', x: () => 24, y: () => MEM - 7, lx: 26, ly: 120 },
    copy: { ar: 'بيتكاثر جوّا الخلية', en: 'Replicates inside the cell', x: () => 70, y: () => MEM + 18, lx: 70, ly: 122 },
    bud: { ar: 'فيروسات جديدة لازقة', en: 'New virions stay hooked', x: (s) => (s.buds[0] ? s.buds[0].x : 110), y: () => MEM - 10, lx: 150, ly: 24 },
    n: { ar: 'نيورامينيداز N بيقصّ وبيحرّر', en: 'Neuraminidase cuts → release', x: (s) => (s.buds[1] ? s.buds[1].x : 130), y: (s) => (s.buds[1] ? s.buds[1].y : 60), lx: 150, ly: 24 },
    drug: { ar: 'Oseltamivir بيسكّر N', en: 'NA inhibitor blocks N', x: (s) => (s.blk[0] ? s.blk[0].x : 130), y: (s) => (s.blk[0] ? s.blk[0].y : 30), lx: 150, ly: 24 },
    stuck: { ar: 'ما بيقدروا يطلعوا', en: 'Clumped, cannot spread', x: () => 124, y: () => MEM - 12, lx: 60, ly: 30 },
    fit: { ar: 'قديش الأجسام المضادة بتركب', en: 'Antibody fit', x: () => 38, y: () => 122, lx: 46, ly: 100 },
    drift: { ar: 'انحراف: تغيّرات صغيرة كل سنة', en: 'Antigenic drift', x: () => 136, y: () => 54, lx: 140, ly: 96 },
    shift: { ar: 'تحوّل: H جديد كلياً', en: 'Antigenic shift → pandemic', x: () => 136, y: () => 54, lx: 140, ly: 96 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    hn: { tab: ['H وN', 'H & N'], end: 14, ev: [
      cap(0, 'فيروس الإنفلونزا عليه نوعين أشواك: H وN.', 'The influenza virus carries two spikes: H and N.'),
      cap(1.5, 'الهيماغلوتينين بيلزق بمستقبلات حمض السياليك على خلية المجرى.', 'Haemagglutinin binds sialic-acid receptors on the airway cell.'), [1.6, 'tag', 'h'], [2.8, 'tag', 'rec'],
      cap(5, 'بيفوت وبيتكاثر جوّا الخلية.', 'It enters and replicates inside the cell.'), [5.4, 'tag', 'copy'],
      cap(8, 'الفيروسات الجديدة بتطلع بس بتضل لازقة بالـ H.', 'New virions bud out but stay hooked by their H.'), [8.2, 'tag', 'bud'],
      cap(10.2, 'النيورامينيداز بيقصّ المستقبل وبيحرّرهم يعدوا خلايا تانية.', 'Neuraminidase cuts the receptor and frees them to infect more cells.'), [10.4, 'tag', 'n']] },
    drift: { tab: ['انحراف وتحوّل', 'Drift & shift'], end: 12, ev: [
      cap(0, 'فيروس السنة الماضية، وفيروس هالسنة.', 'Last year’s virus and this year’s.'), [0.5, 'tag', 'fit'],
      cap(2, 'الانحراف: طفرات صغيرة كل سنة، فالأجسام المضادة بتركب أقل: لقاح جديد كل سنة.', 'Drift: small yearly mutations; antibodies fit less → a new vaccine every year.'), [2.5, 'tag', 'drift'],
      cap(7.6, 'التحوّل: H جديد كلياً، تغيّر كبير ونادر…', 'Shift: a whole new H subtype, a rare dramatic change…'), [8, 'tag', 'shift'],
      cap(10, '…ما في مناعة عند حدا: جائحة.', '…nobody is immune: a pandemic.')] },
    nai: { tab: ['مثبّطات N', 'NA inhibitors'], end: 14, ev: [
      cap(0, 'نفس العدوى من الأول…', 'The same infection…'),
      cap(8.3, 'الـ oseltamivir أو zanamivir بيسكّروا النيورامينيداز.', 'Oseltamivir or zanamivir block neuraminidase.'), [8.6, 'tag', 'drug'],
      cap(10.5, 'الفيروسات بتضل متكتّلة على سطح الخلية وما بتنتشر.', 'The virions stay clumped on the cell and cannot spread.'), [10.8, 'tag', 'stuck'],
      cap(12.5, 'لهيك لازم نبلّش خلال 48 ساعة، والأحسن خلال 12.', 'So start within 48 hours, ideally within 12.')] },
  };
  S.def('flu', { dive: 'people', title: 'فيروس الإنفلونزا', W, H, order: ['hn', 'drift', 'nai'], scenes, tags, fresh, step, paint,
    badge: (s) => (s.key === 'drift' ? `FIT ${Math.round(s.fit * 100)}%` : '') });
})();
