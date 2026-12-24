/* مشهد «الرينين–أنجيوتنسين–ألدوستيرون» (2026-12-08), for pharmacotherapy-data.js (HTN chapter):
   raas  — low perfusion of the kidney makes the juxtaglomerular cells release renin; renin turns angiotensinogen (from the
           liver) into angiotensin I; ACE in the lung endothelium makes angiotensin II, which narrows the arterioles and
           makes the adrenal release aldosterone, so salt and water are kept and the pressure rises (slide 145).
   block — where the first-line drugs act (from the references): an ACE inhibitor stops angiotensin II being made, an ARB
           blocks its receptor, a thiazide sends salt and water out in the urine, a calcium-channel blocker relaxes the
           arteriole. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const V = [54, 76], LIV = [26, 22], KID = [34, 108], LUNG = [104, 22], ART = [168, 26], ADR = [158, 106];
  const fresh = (key) => P.base({ key, mol: [], ren: [], ald: [], salt: [], art: 0, bp: 100, acei: 0, arb: 0, thz: 0, ccb: 0, urine: [] });
  const col = { agt: '#fb923c', a1: '#facc15', a2: '#ef4444' };

  function step(s, dt) {
    const t = s.t, blk = s.key === 'block';
    if (blk) { s.acei = t > 1.2 && t < 4.2 ? 1 : 0; s.arb = t >= 4.2 && t < 7 ? 1 : 0; s.thz = t >= 7 && t < 9.6 ? 1 : 0; s.ccb = t >= 9.6 ? 1 : 0; }
    const go = blk || t > 1;
    if (go && Math.random() < dt * 3) s.mol.push({ x: LIV[0], y: V[0] + 4, k: 'agt', ty: P.rnd(V[0] + 5, V[1] - 5) });
    if (go && Math.random() < dt * 2.5) s.ren.push({ x: KID[0] + 8, y: KID[1] - 12 });
    s.ren.forEach((r) => { r.y -= 22 * dt; });
    s.ren = s.ren.filter((r) => r.y > V[1] - 6);
    s.mol.forEach((m) => {
      m.y += (m.ty - m.y) * dt * 2; m.x += 22 * dt;
      if (m.k === 'agt' && m.x > 52) m.k = 'a1';
      if (m.k === 'a1' && m.x > 100 && !s.acei) m.k = 'a2';
      if (m.k === 'a2' && m.x > 150 && !m.out) { m.out = 1; if (Math.random() < 0.5) m.to = 'art'; else m.to = 'adr'; }
      if (m.to === 'art') { m.y += (ART[1] + 10 - m.y) * dt * 2.5; }
      if (m.to === 'adr') { m.y += (ADR[1] - 10 - m.y) * dt * 2.5; }
    });
    s.mol = s.mol.filter((m) => m.x < 196);
    const a2 = s.mol.filter((m) => m.k === 'a2').length;
    const drive = s.acei || s.arb ? 0 : Math.min(1, a2 / 6);
    s.art += ((drive * (s.ccb ? 0.2 : 1)) - s.art) * dt * 1.2;
    if (drive > 0.5 && Math.random() < dt * 4) s.ald.push({ x: ADR[0] - 6, y: ADR[1], k: 0 });
    s.ald.forEach((a) => { a.k += dt * 0.5; a.x = P.lerp(ADR[0] - 6, KID[0] + 16, a.k); a.y = ADR[1] + 10 + Math.sin(a.k * 9) * 2; });
    s.ald = s.ald.filter((a) => a.k < 1);
    if (s.thz && Math.random() < dt * 6) s.urine.push({ x: KID[0], y: KID[1] + 12 });
    s.urine.forEach((u) => { u.y += 20 * dt; });
    s.urine = s.urine.filter((u) => u.y < 136);
    const target = 100 + s.art * 30 + (s.ald.length ? 8 : 0) - s.thz * 20;
    s.bp += (target - s.bp) * dt * 0.8;
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#141b2b', '#172033', 6);
    P.vessel(g, V[0], V[1], s.t, { n: 6, v: 20 });
    // liver, lung, kidney + adrenal, and the arteriole
    P.blob(g, LIV[0], LIV[1], 20, 12, '#92400e', '#451a03', '#d97706');
    P.blob(g, LUNG[0] - 12, LUNG[1], 10, 14, '#fda4af', '#9f1239'); P.blob(g, LUNG[0] + 12, LUNG[1], 10, 14, '#fda4af', '#9f1239');
    P.line(g, LUNG[0], 4, LUNG[0], 22, '#fecdd3', 2);
    for (let x = 92; x < 118; x += 6) P.px(g, x, V[0] + 3, 3, 2, s.acei ? '#64748b' : '#22d3ee');          // ACE on the endothelium
    P.blob(g, KID[0], KID[1], 14, 16, '#b45309', '#451a03', '#fdba74');
    P.blob(g, KID[0] + 6, KID[1] - 12, 4, 3, '#4ade80', '#166534');                                    // juxtaglomerular cells
    P.blob(g, ADR[0], ADR[1], 12, 8, '#fde047', '#a16207', '#fef9c3');
    // the arteriole: its lumen narrows with angiotensin II
    const lum = Math.max(2, Math.round(9 - s.art * 6));
    P.rect(g, ART[0] - 22, ART[1] - 14, 46, 28, '#7f1d1d');                              // smooth-muscle coat
    for (let x = ART[0] - 22; x < ART[0] + 24; x += 4) { P.px(g, x, ART[1] - 13, 3, 12 - lum, '#9f1239'); P.px(g, x, ART[1] + lum + 1, 3, 12 - lum, '#9f1239'); }
    P.vessel(g, ART[1] - lum - 3, ART[1] + lum + 3, s.t, { x0: ART[0] - 22, w: 46, n: 2, v: 14 });
    if (s.ccb) P.glow(g, ART[0], ART[1], 18, '96,165,250', 0.35);
    if (s.arb) { [[ART[0], ART[1] + 14], [ADR[0], ADR[1] - 10]].forEach(([x, y]) => { P.rect(g, x - 8, y - 1, 16, 3, '#38bdf8'); P.glow(g, x, y, 10, '56,189,248', 0.4); }); }
    s.ren.forEach((r) => P.mol(g, r.x, r.y, '#4ade80', { r: 1 }));
    s.mol.forEach((m) => { if (m.k === 'agt') { for (let i = 0; i < 4; i += 1) P.px(g, m.x - 4 + i * 2, m.y + (i % 2), 2, 1, col.agt); } else P.mol(g, m.x, m.y, col[m.k], { r: m.k === 'a2' ? 2 : 1 }); });
    s.ald.forEach((a) => P.mol(g, a.x, a.y, '#fde047', { r: 1 }));
    s.urine.forEach((u) => P.blob(g, u.x, u.y, 1, 2, '#fde68a', '#ca8a04'));
    if (s.acei) { P.line(g, 96, V[0] - 2, 114, V[1] + 2, '#ef4444', 2); P.line(g, 114, V[0] - 2, 96, V[1] + 2, '#ef4444', 2); }
  }

  const tags = {
    ren: { ar: 'الرينين من الجهاز المجاور للكبيبة', en: 'Renin from juxtaglomerular cells', x: () => KID[0] + 6, y: () => KID[1] - 12, lx: 96, ly: 100 },
    agt: { ar: 'أنجيوتنسينوجين من الكبد ← أنجيوتنسين 1', en: 'Angiotensinogen (liver) → Ang I', x: () => 56, y: () => V[0] + 8, lx: 60, ly: 44 },
    ace: { ar: 'ACE بالرئة ← أنجيوتنسين 2', en: 'ACE in the lung → Ang II', x: () => 108, y: () => V[0] + 4, lx: 150, ly: 48 },
    art: { ar: 'الشرينات بتضيق', en: 'Arterioles constrict', x: () => ART[0], y: () => ART[1], lx: 124, ly: 15 },
    ald: { ar: 'ألدوستيرون: ملح ومي بينحبسوا', en: 'Aldosterone: salt & water kept', x: () => ADR[0], y: () => ADR[1], lx: 96, ly: 124 },
    acei: { ar: 'ACEI: ما في أنجيوتنسين 2', en: 'ACE inhibitor: no Ang II', x: () => 105, y: () => V[0] + 2, lx: 150, ly: 48 },
    arb: { ar: 'ARB بيسكّر المستقبل', en: 'ARB blocks the receptor', x: () => ART[0], y: () => ART[1] + 14, lx: 124, ly: 15 },
    thz: { ar: 'الثيازايد: ملح ومي بالبول', en: 'Thiazide: salt & water out', x: () => KID[0], y: () => KID[1] + 14, lx: 96, ly: 124 },
    ccb: { ar: 'حاصر الكالسيوم بيرخّي', en: 'CCB relaxes the arteriole', x: () => ART[0] - 10, y: () => ART[1], lx: 140, ly: 44 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    raas: { tab: ['الدورة', 'The cascade'], end: 13, ev: [
      cap(0, 'تروية الكلية قلّت: الجهاز المجاور للكبيبة بيطلّق رينين.', 'Low renal perfusion: the juxtaglomerular cells release renin.'), [0.8, 'tag', 'ren'],
      cap(2.4, 'الرينين بيحوّل الأنجيوتنسينوجين من الكبد لأنجيوتنسين 1.', 'Renin turns angiotensinogen from the liver into angiotensin I.'), [2.8, 'tag', 'agt'],
      cap(5, 'الـ ACE ببطانة الرئة بيعمل أنجيوتنسين 2.', 'ACE in the lung endothelium makes angiotensin II.'), [5.4, 'tag', 'ace'],
      cap(7.6, 'أنجيوتنسين 2 بيضيّق الشرينات…', 'Angiotensin II narrows the arterioles…'), [8, 'tag', 'art'],
      cap(10, '…وبيطلّق ألدوستيرون: الملح والمي بينحبسوا والضغط بيعلى.', '…and releases aldosterone: salt and water are kept, pressure rises.'), [10.4, 'tag', 'ald']] },
    block: { tab: ['وين بتشتغل الأدوية؟', 'Where drugs act'], end: 13, ev: [
      cap(0, 'نفس الدورة، وكل دوا من الأصناف الأولى لحاله.', 'The same cascade, and each first-line class on its own.'),
      cap(1.2, 'ACEI (captopril، enalapril): ما في أنجيوتنسين 2؛ وممكن سعال ناشف.', 'ACE inhibitor: no angiotensin II; may cause a dry cough.'), [1.4, 'tag', 'acei'],
      cap(4.2, 'ARB (losartan): بيسكّر مستقبل أنجيوتنسين 2، وبدون سعال.', 'ARB (losartan) blocks the Ang II receptor, without the cough.'), [4.4, 'tag', 'arb'],
      cap(7, 'الثيازايد: ملح ومي بيطلعوا بالبول.', 'Thiazide: salt and water leave in the urine.'), [7.2, 'tag', 'thz'],
      cap(9.6, 'حاصر الكالسيوم (amlodipine): بيرخّي عضل الشرينات.', 'Calcium-channel blocker (amlodipine) relaxes the arteriole.'), [9.8, 'tag', 'ccb']] },
  };
  S.def('raas', { dive: 'body:kidney', title: 'رينين–أنجيوتنسين–ألدوستيرون', W, H, order: ['raas', 'block'], scenes, tags, fresh, step, paint,
    badge: (s) => `BP ${Math.round(s.bp)}` });
})();
