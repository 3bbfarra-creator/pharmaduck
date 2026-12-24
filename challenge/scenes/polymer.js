/* مشهد «البوليمرات» (2026-12-05), for the pharmaceutics-3 challenge (ceutics3-data.js):
   adhes — bioadhesion: polymer chains have to interpenetrate the mucus layer. Two anionic polymers repel each
           other while both are charged (high pH); lower the pH, the charge goes, the chains mix and grip.
   cryst — crystalline regions (ordered, tight) vs amorphous ones (loose). The more crystalline, the harder and
           the slower a small molecule diffuses through.
   fick  — diffusion through a non-porous film, Fick's first law J = D·K·Δc / l: raising Δc speeds the flux,
           a thicker film slows it. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MUC = 74;                               // top of the mucus layer
  const FL = 84, FR = 112;                      // the film in the fick scene (left/right edge at thin setting)

  const fresh = (key) => {
    const s = P.base({ key, mix: 0, ph: 1, out: 0, run: [], heat: 0, flux: 0, got: 0 });
    if (key === 'adhes') {
      s.pol = Array.from({ length: 5 }, (_, i) => ({ x: 24 + i * 36, y: 46 }));     // polymer chains above
      s.muc = Array.from({ length: 6 }, (_, i) => ({ x: 16 + i * 32, y: MUC + 16 }));
    }
    if (key === 'fick') s.m = [];
    return s;
  };

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'adhes') {
      s.ph = t < 4 ? 1 : Math.max(0, 1 - (t - 4) / 2);          // charge fades away
      s.mix = t < 4.5 ? Math.max(0, 0.12 - s.ph * 0.12) : Math.min(1, (t - 4.5) / 3);
      if (t > 9) s.out = Math.min(1, (t - 9) / 2);              // the pull test
    } else if (s.key === 'cryst') {
      s.cr = t < 2 ? 1 : t < 7 ? 1 - (t - 2) / 5 : 0;           // crystalline → amorphous
      if (Math.random() < dt * 9) s.run.push({ x: P.rnd(16, 176), y: 18, s: 0 });
      s.run.forEach((d) => { const inOrder = d.y > 40 && d.y < 96; d.y += (inOrder ? 8 + (1 - s.cr) * 30 : 34) * dt; });
      s.run = s.run.filter((d) => { if (d.y > 118) { s.got += 1; return false; } return true; });
    } else {
      s.thick = t < 5 ? 0 : t < 9 ? Math.min(1, (t - 5) / 1.2) : 1;
      s.dc = t < 2.5 ? 0.35 : 1;
      const l = 28 + s.thick * 34;
      if (Math.random() < dt * 13 * s.dc) s.m.push({ x: P.rnd(8, FL - 8), y: P.rnd(16, 112), st: 'in' });
      s.m.forEach((m) => {
        if (m.st === 'in') { m.x += 26 * dt; if (m.x > FL) m.st = 'thru'; }
        else if (m.st === 'thru') { m.x += (26 * 28 / l) * dt; m.y += P.rnd(-18, 18) * dt; if (m.x > FL + l) { m.st = 'out'; s.flux += 1; } }
        else m.x += 24 * dt;
      });
      s.m = s.m.filter((m) => m.x < W + 6);
    }
  }

  // a wiggly chain of beads
  function chain(g, x, y, n, c, amp, ph) {
    for (let i = 0; i < n; i += 1) P.disc(g, x + i * 5, y + Math.round(Math.sin(i * 0.9 + ph) * amp), 3, c);
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    if (s.key === 'adhes') {
      // the mucosal surface below, mucus chains on top of it
      P.rect(g, 0, MUC + 30, W, H - MUC - 30, '#7f1d1d');
      for (let x = 4; x < W; x += 18) P.rect(g, x, MUC + 30, 14, 6, '#b91c1c');
      P.rect(g, 0, MUC, W, 30, 'rgba(236,72,153,.16)');
      const give = Math.round(s.mix * 16);
      s.muc.forEach((m, i) => chain(g, m.x, m.y - give * (i % 2 ? 0.6 : 1), 6, '#f472b6', 3, i));
      s.pol.forEach((p, i) => chain(g, p.x - Math.round(s.out * 0), p.y + give - Math.round(s.out * 34), 6, '#67e8f9', 3, i * 1.3));
      // charges on both sets while the pH is high → they push apart
      if (s.ph > 0.1) {
        s.pol.forEach((p, i) => { for (let k = 0; k < 3; k += 1) P.px(g, p.x + k * 9, p.y - 7, 3, 1, `rgba(248,113,113,${s.ph})`); });
        s.muc.forEach((m, i) => { for (let k = 0; k < 3; k += 1) P.px(g, m.x + k * 9, m.y + 7, 3, 1, `rgba(248,113,113,${s.ph})`); });
        for (let i = 0; i < 4; i += 1) { const x = 30 + i * 42, y = 62 + ((s.t * 10) % 6); P.px(g, x, y, 2, 4, `rgba(248,113,113,${s.ph})`); P.px(g, x - 2, y + 4, 6, 2, `rgba(248,113,113,${s.ph})`); }
      }
      if (s.out > 0.1) { P.rect(g, 92, 6, 2, 16, '#fbbf24'); P.rect(g, 86, 4, 14, 3, '#fbbf24'); }   // the pull
      // the pH scale
      for (let i = 0; i < 8; i += 1) P.rect(g, 8 + i * 5, 122, 4, 5, i < Math.round(8 - s.ph * 4) ? '#4ade80' : 'rgba(255,255,255,.18)');
    } else if (s.key === 'cryst') {
      P.rect(g, 8, 10, W - 16, 112, 'rgba(255,255,255,.05)');
      // top and bottom: loose (amorphous). middle band: ordered rows that loosen as cr falls
      for (let y = 14; y < 118; y += 8) for (let x = 14; x < W - 14; x += 8) {
        const inB = y > 40 && y < 96;
        const j = inB ? (1 - s.cr) * 3 : 3;
        const ox = Math.round(Math.sin(x * 0.7 + y) * j), oy = Math.round(Math.cos(x + y * 0.6) * j);
        P.rect(g, x + ox, y + oy, 5, 4, inB ? (s.cr > 0.5 ? '#38bdf8' : '#7dd3fc') : '#64748b');
      }
      s.run.forEach((d) => P.px(g, d.x, d.y, 3, 3, '#fbbf24'));
      P.rect(g, 8, 40, W - 16, 1, 'rgba(255,255,255,.25)'); P.rect(g, 8, 96, W - 16, 1, 'rgba(255,255,255,.25)');
      // how much got through
      P.rect(g, 8, 124, Math.min(W - 16, s.got * 1.1), 4, '#fbbf24');
    } else {
      const l = Math.round(28 + s.thick * 34);
      P.stripes(g, 0, H, '#0f2027', '#122630', 6);
      P.rect(g, 0, 0, FL, H, 'rgba(56,189,248,.10)'); P.rect(g, FL + l, 0, W - FL - l, H, 'rgba(56,189,248,.04)');
      P.rect(g, FL, 0, l, H, '#475569'); P.rect(g, FL, 0, 1, H, '#94a3b8'); P.rect(g, FL + l - 1, 0, 1, H, '#94a3b8');
      for (let y = 6; y < H; y += 7) for (let x = FL + 3; x < FL + l - 3; x += 6) P.px(g, x, y + (x % 4), 3, 3, '#334155');
      s.m.forEach((m) => P.px(g, m.x, m.y, 3, 3, m.st === 'out' ? '#4ade80' : '#fbbf24'));
      // Δc as two stacked bars, l marked under the film
      P.rect(g, 4, 118, Math.round(22 * s.dc + 8), 5, '#fbbf24'); P.rect(g, FL + l + 6, 118, 8, 5, '#4ade80');
      P.rect(g, FL, 126, l, 2, '#e2e8f0'); P.px(g, FL, 124, 1, 6, '#e2e8f0'); P.px(g, FL + l - 1, 124, 1, 6, '#e2e8f0');
    }
  }

  const tags = {
    chg: { ar: 'الشحنات بتتنافر', en: 'Like charges repel', x: () => 96, y: () => 62, lx: 150, ly: 16 },
    mix: { ar: 'تداخل السلاسل = تآثر أقصى', en: 'Chains interpenetrate: maximum interaction', x: () => 96, y: () => 70, lx: 90, ly: 16 },
    muc: { ar: 'سطح المخاطية', en: 'Mucosal surface', x: () => 30, y: () => MUC + 22, lx: 40, ly: 126 },
    grip: { ar: 'مسك قوي', en: 'Strong adhesion', x: () => 92, y: () => 40, lx: 150, ly: 110 },
    ord: { ar: 'منطقة متبلورة: مرصوصة', en: 'Crystalline: ordered and tight', x: () => 96, y: () => 68, lx: 96, ly: 126 },
    amo: { ar: 'منطقة لا بلورية: مفكّكة', en: 'Amorphous: loose', x: () => 40, y: () => 24, lx: 50, ly: 8 },
    slow: { ar: 'انتشار أبطأ وقساوة أعلى', en: 'Slower diffusion, harder', x: () => 150, y: () => 68, lx: 140, ly: 8 },
    dc: { ar: 'Δc: فرق التركيز', en: 'Δc: concentration difference', x: () => 30, y: () => 60, lx: 40, ly: 10 },
    film: { ar: 'غشاء صلب غير مسامي', en: 'Solid non-porous film', x: () => 96, y: () => 30, lx: 110, ly: 8 },
    len: { ar: 'l: السماكة', en: 'l: thickness', x: () => 100, y: () => 126, lx: 150, ly: 112 },
    j: { ar: 'J = D·K·Δc / l', en: 'J = D·K·Δc / l', x: () => 160, y: () => 50, lx: 150, ly: 16 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    adhes: { tab: ['الالتصاق الحيوي', 'Bioadhesion'], end: 13, ev: [
      cap(0, 'الالتصاق بيجي من التآثر بين سلاسل البوليمر وسطح المخاطية.', 'Adhesion comes from interaction between the polymer chains and the mucosal surface.'), [0.8, 'tag', 'muc'],
      cap(2.4, 'بس البوليمرين أنيونيين، والشحنات المتشابهة بتتنافر فما بتتداخل.', 'But both are anionic: like charges repel, so the chains stay apart.'), [2.6, 'tag', 'chg'],
      cap(5, 'لما تروح الشحنة (pH أقل)، السلاسل بتتداخل ببعضها.', 'Lose the charge (lower pH) and the chains interpenetrate.'), [5.6, 'tag', 'mix'],
      cap(9, 'وهون بيصير أقصى التصاق: أقصى تآثر = أقصى مسك.', 'That is maximum adhesion: maximum interaction, maximum grip.'), [9.6, 'tag', 'grip']] },
    cryst: { tab: ['التبلور', 'Crystallinity'], end: 11, ev: [
      cap(0, 'بالبوليمر مناطق متبلورة مرصوصة ومناطق لا بلورية مفكّكة.', 'A polymer has ordered crystalline regions and loose amorphous ones.'), [0.8, 'tag', 'ord'], [1.6, 'tag', 'amo'],
      cap(3.5, 'كل ما زاد التبلور، صار أقسى وصار مرور الجزيئات الصغيرة أصعب.', 'More crystallinity: harder, and small molecules diffuse through less easily.'), [3.8, 'tag', 'slow'],
      cap(7.5, 'وتكسير البلورات الكبيرة بيعطي بلورات دقيقة: microcrystalline cellulose · Avicel.', 'Breaking big crystals gives microcrystals: microcrystalline cellulose (Avicel).')] },
    fick: { tab: ['قانون Fick', "Fick's law"], end: 12, ev: [
      cap(0, 'بالغشاء الصلب غير المسامي، الانتشار بيحكمه قانون Fick الأول.', "In a solid non-porous film, diffusion follows Fick's first law."), [0.6, 'tag', 'film'], [1.2, 'tag', 'j'],
      cap(2.5, 'زوّد Δc (فرق التركيز) بيزيد الـ flux.', 'Raise Δc (the concentration difference) and the flux rises.'), [2.8, 'tag', 'dc'],
      cap(5.2, 'وزوّد السماكة l، بيقلّ الـ flux لأنها بالمقام.', 'Increase the thickness l and the flux drops: l is in the denominator.'), [5.6, 'tag', 'len'],
      cap(9, 'و D و K من البوليمر والدواء نفسهم.', 'D and K come from the polymer and the drug themselves.')] },
  };
  S.def('polymer', { dive: 'pill', title: 'البوليمرات: الالتصاق والتبلور', W, H, order: ['adhes', 'cryst', 'fick'], scenes, tags, fresh, step, paint });
})();
