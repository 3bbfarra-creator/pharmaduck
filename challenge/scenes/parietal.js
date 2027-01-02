/* مشهد «الخلية الجدارية: H2 و PPI» (2026-12-06), for medchem2-notes.js («H2 antagonists», «Proton pump inhibitors»):
   h2  — three signals switch the parietal cell on (histamine on H2, acetylcholine, gastrin); all end at the
         H⁺/K⁺-ATPase pump. An H2 antagonist (cimetidine, then ranitidine/famotidine…) shuts the histamine door, so
         acid falls a lot, but the other two signals still get through.
   ppi — a benzimidazole prodrug reaches the very acidic canaliculus of the parietal cell, turns into the sulfenamide,
         and binds the pump's cysteine SH covalently: the last common step is blocked, strongly and irreversibly. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CX = 70, CY = 70, R = 44, PUMP = [CX + R - 2, CY];     // the cell; the pump sits on the lumen side (right)
  const DOORS = [[CX - R + 2, CY - 22, '#f472b6', 'his'], [CX - R + 2, CY, '#38bdf8', 'ach'], [CX - R + 2, CY + 22, '#a78bfa', 'gas']];

  const fresh = (key) => P.base({ key, sig: [], acid: [], blockH2: 0, pp: 0, drug: null });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'h2') s.blockH2 = t > 4 ? Math.min(1, (t - 4) / 0.8) : 0;
    else if (t > 3 && !s.drug) s.drug = { x: 4, y: 110, k: 0 };
    if (s.drug) { const d = s.drug; d.k = Math.min(1, d.k + dt / 3); d.x = P.lerp(4, PUMP[0], P.ease(d.k)); d.y = P.lerp(110, PUMP[1] + 6, P.ease(d.k)); if (d.k >= 1) s.pp = Math.min(1, s.pp + dt * 1.5); }
    if (Math.random() < dt * 9) { const d = DOORS[Math.floor(Math.random() * 3)]; s.sig.push({ x: -4, y: d[1], c: d[2], kind: d[3], k: 0 }); }
    let strength = 0;
    s.sig.forEach((g) => { g.k += dt; g.x += 40 * dt; if (g.kind === 'his' && s.blockH2 > 0.5 && g.x > CX - R - 6) g.dead = 1; if (g.x > CX - R + 8) { g.dead = 1; g.ok = 1; } });
    s.sig.forEach((g) => { if (g.ok) strength += g.kind === 'his' ? 2.5 : 1; }); s.sig = s.sig.filter((g) => !g.dead);
    s.drive = (s.drive || 0) * Math.pow(0.4, dt) + strength * 0.25;
    const rate = Math.min(16, s.drive * 1.6) * (1 - s.pp); s.rate = (s.rate || 0) + (rate - (s.rate || 0)) * Math.min(1, dt * 1.5);
    if (Math.random() < dt * rate) s.acid.push({ x: PUMP[0] + 4, y: PUMP[1] + P.rnd(-8, 8), vx: P.rnd(24, 40), vy: P.rnd(-14, 14) });
    s.acid.forEach((a) => { a.x += a.vx * dt; a.y += a.vy * dt; }); s.acid = s.acid.filter((a) => a.x < W + 4);
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#2a1418', '#30171c', 6);                     // blood side
    P.rect(g, 118, 0, W - 118, H, 'rgba(250,204,21,.08)');            // stomach lumen
    P.disc(g, CX, CY, R, '#fca5a5'); P.disc(g, CX, CY, R - 3, '#fecdd3');
    P.blob(g, CX - 10, CY + 10, 9, 9, '#7c3aed', 'rgba(0,0,0,.5)');                        // nucleus
    DOORS.forEach(([x, y, c, k]) => {
      P.rect(g, x - 3, y - 4, 6, 8, c);
      if (k === 'his' && s.blockH2 > 0) P.rect(g, x - 8, y - 4, 5, 8, `rgba(244,63,94,${s.blockH2})`);
      P.line(g, x + 4, y, PUMP[0] - 8, PUMP[1], 'rgba(255,255,255,.18)');
    });
    // the pump
    P.rect(g, PUMP[0] - 4, PUMP[1] - 8, 8, 16, s.pp > 0.5 ? '#64748b' : '#fbbf24'); P.px(g, PUMP[0] - 1, PUMP[1] - 4, 2, 8, '#101d24');
    if (s.drug) { const d = s.drug; P.rect(g, d.x - 3, d.y - 2, 6, 4, s.drug.k >= 1 ? '#f43f5e' : '#fda4af'); if (d.k >= 1) P.line(g, d.x, d.y - 2, PUMP[0], PUMP[1] + 2, '#f43f5e', 2); }
    s.sig.forEach((q) => P.disc(g, q.x, q.y, 2, q.c));
    s.acid.forEach((a) => { P.px(g, a.x, a.y, 2, 2, '#facc15'); });
    // acid meter
    const lv = Math.min(1, (s.rate || 0) / 5);
    P.rect(g, 180, 20, 8, 90, '#1e293b'); P.rect(g, 180, 110 - Math.round(lv * 90), 8, Math.round(lv * 90), '#facc15');
  }

  const tags = {
    his: { ar: 'هستامين ← H2', en: 'Histamine → H2', x: () => DOORS[0][0], y: () => DOORS[0][1], lx: 20, ly: 12 },
    ach: { ar: 'أستيل كولين', en: 'Acetylcholine', x: () => DOORS[1][0], y: () => DOORS[1][1], lx: 26, ly: 46 },
    gas: { ar: 'غاسترين', en: 'Gastrin', x: () => DOORS[2][0], y: () => DOORS[2][1], lx: 26, ly: 112 },
    pump: { ar: 'H⁺/K⁺-ATPase: الخطوة الأخيرة', en: 'H⁺/K⁺-ATPase: the final step', x: () => PUMP[0], y: () => PUMP[1], lx: 150, ly: 14 },
    h2: { ar: 'H2 antagonist بيسكّر باب الهستامين', en: 'H2 antagonist shuts the histamine door', x: () => DOORS[0][0] - 6, y: () => DOORS[0][1], lx: 90, ly: 12 },
    rest: { ar: 'الحمض بيقلّ، بس البابين التانيين شغّالين', en: 'Acid falls, but two doors still work', x: () => 184, y: () => 70, lx: 140, ly: 120 },
    pro: { ar: 'Prodrug (benzimidazole)', en: 'Prodrug (benzimidazole)', x: (s) => (s.drug ? s.drug.x : 10), y: (s) => (s.drug ? s.drug.y : 110), lx: 40, ly: 124 },
    act: { ar: 'بالحموضة بيصير sulfenamide', en: 'In acid it becomes a sulfenamide', x: () => PUMP[0], y: () => PUMP[1] + 6, lx: 150, ly: 100 },
    cov: { ar: 'رابطة تساهمية مع Cys-SH: غير عكوس', en: 'Covalent bond to Cys-SH: irreversible', x: () => PUMP[0], y: () => PUMP[1], lx: 120, ly: 16 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    h2: { tab: ['حاصرات H2', 'H2 blockers'], end: 11, ev: [
      cap(0, 'تلات إشارات بتشغّل الخلية الجدارية: هستامين، أستيل كولين، وغاسترين.', 'Three signals drive the parietal cell: histamine, acetylcholine, gastrin.'), [0.4, 'tag', 'his'], [1, 'tag', 'ach'], [1.6, 'tag', 'gas'],
      cap(2.4, 'وكلها بتنتهي بمضخّة H⁺/K⁺-ATPase.', 'All of them end at the H⁺/K⁺-ATPase pump.'), [2.6, 'tag', 'pump'],
      cap(4, 'الـ H2 antagonist (cimetidine أولهم) بيسكّر باب الهستامين...', 'An H2 antagonist (cimetidine was first) shuts the histamine door...'), [4.4, 'tag', 'h2'],
      cap(7, '...فالحمض بيقلّ كتير، بس الإشارتين التانيين لسا شغّالين.', '...acid falls a lot, but the other two signals still work.'), [7.4, 'tag', 'rest']] },
    ppi: { tab: ['PPIs', 'PPIs'], end: 11, ev: [
      cap(0, 'الإشارات التلاتة شغّالة والمضخّة بتضخّ حمض.', 'All three signals are on and the pump is making acid.'),
      cap(3, 'الـ PPI بيوصل كـ prodrug (benzimidazole)...', 'The PPI arrives as a prodrug (benzimidazole)...'), [3.4, 'tag', 'pro'],
      cap(5.6, '...بحموضة الخلية الجدارية بس بيتفعّل لـ sulfenamide...', '...only the parietal cell\'s acid activates it to a sulfenamide...'), [6, 'tag', 'act'],
      cap(7.6, '...وبيرتبط تساهميًا بالـ cysteine بالمضخّة: الخطوة الأخيرة بتوقف، وبشكل غير عكوس.', '...and binds the pump\'s cysteine covalently: the last step stops, irreversibly.'), [7.8, 'tag', 'cov']] },
  };
  S.def('parietal', { dive: 'body:stomach', title: 'الخلية الجدارية: H2 و PPI', W, H, order: ['h2', 'ppi'], scenes, tags, fresh, step, paint });
})();
