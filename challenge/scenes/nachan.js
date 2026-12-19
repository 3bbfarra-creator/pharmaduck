/* مشهد «قناة الصوديوم ومضادات الصرع» (2026-12-06), for medchem3-notes.js («Mechanisms: ion channels»):
   one tab: a voltage-gated sodium channel cycles resting → open (Na⁺ in, an action potential) → inactivated →
   resting. During a seizure neurons fire at high frequency. Phenytoin, carbamazepine, lamotrigine… bind the
   inactivated state and keep it inactivated longer, so the channel can't reopen fast: rapid repetitive firing is cut,
   while normal, slower firing still gets through. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MY = 50, CH = 96;                          // membrane line and the channel

  const fresh = (key) => P.base({ key, st: 'rest', na: [], trace: [], nextFire: 0.4, drug: 0, inactUntil: 0, shots: 0 });

  function step(s, dt) {
    const t = s.t;
    s.drug = t > 6 ? Math.min(1, (t - 6) / 0.8) : 0;
    const period = 0.55;                            // seizure-like fast firing
    const inact = s.drug >= 1 ? 0.9 : 0.25;        // the drug holds the inactivated state longer
    if (s.st === 'rest' && t >= s.nextFire) { s.st = 'open'; s.openAt = t; s.shots += 1; s.nextFire = t + period; }
    if (s.st === 'open' && t - s.openAt > 0.12) { s.st = 'inact'; s.inactUntil = t + inact; }
    if (s.st === 'inact' && t >= s.inactUntil) s.st = 'rest';
    if (s.st === 'rest' && t >= s.nextFire && s.drug >= 1) { /* handled above */ }
    if (s.st !== 'rest' && t >= s.nextFire) s.nextFire = t + period;      // a stimulus that arrives while inactivated is lost
    if (s.st === 'open' && Math.random() < dt * 60) s.na.push({ x: CH + P.rnd(-2, 2), y: MY - 18, k: 0 });
    s.na.forEach((n) => { n.k += dt * 2; n.y += 50 * dt; }); s.na = s.na.filter((n) => n.k < 1);
    // the voltage trace scrolling on the bottom
    s.trace.push(s.st === 'open' ? 1 : 0); if (s.trace.length > 170) s.trace.shift();
  }

  function paint(g, s) {
    P.stripes(g, 0, MY, '#14281c', '#163020', 6);                     // outside: high Na⁺
    P.stripes(g, MY + 6, H, '#101d24', '#13222a', 6);
    for (let i = 0; i < 18; i += 1) P.px(g, (i * 23) % W, 8 + (i * 13) % 34, 2, 2, '#fbbf24');
    P.rect(g, 0, MY, W, 6, '#fcd34d');
    // the channel: two halves; the gap open only when 'open'; an inactivation ball under it
    const open = s.st === 'open';
    const gap = open ? 4 : 0;
    P.rect(g, CH - 10 - gap, MY - 8, 8, 22, '#38bdf8'); P.rect(g, CH + 2 + gap, MY - 8, 8, 22, '#38bdf8');
    if (s.st === 'inact') { P.blob(g, CH, MY + 16, 4, 4, '#f472b6', 'rgba(0,0,0,.5)'); P.line(g, CH + 8, MY + 12, CH + 2, MY + 15, '#f472b6'); }
    else { P.blob(g, CH + 14, MY + 20, 4, 4, '#f472b6', 'rgba(0,0,0,.5)'); P.line(g, CH + 8, MY + 12, CH + 12, MY + 18, '#f472b6'); }
    if (s.drug > 0) { const y = P.lerp(MY + 50, MY + 18, s.drug); if (s.st === 'inact' || s.drug < 1) P.rect(g, CH - 9, y - 3, 6, 6, '#f43f5e'); else P.rect(g, CH - 22, MY + 26, 6, 6, '#f43f5e'); }
    s.na.forEach((n) => P.px(g, n.x, n.y, 2, 2, '#fbbf24'));
    // trace
    const base = 120;
    P.rect(g, 8, base - 26, 176, 1, 'rgba(255,255,255,.15)');
    s.trace.forEach((v, i) => P.px(g, 12 + i, base - Math.round(v * 24), 1, 2, v > 0.5 ? '#4ade80' : '#94a3b8'));
  }

  const tags = {
    rest: { ar: 'راحة: مسكّرة وجاهزة', en: 'Resting: closed, ready', x: () => CH, y: () => MY, lx: 40, ly: 14 },
    open: { ar: 'مفتوحة: Na⁺ بيفوت ← جهد فعل', en: 'Open: Na⁺ in → action potential', x: () => CH, y: () => MY + 4, lx: 150, ly: 14 },
    inact: { ar: 'معطّلة: ما بتفتح لحد ما ترتاح', en: 'Inactivated: can\'t reopen until it rests', x: () => CH, y: () => MY + 16, lx: 128, ly: 80 },
    fast: { ar: 'نوبة: إطلاق سريع ومتكرّر', en: 'Seizure: rapid repetitive firing', x: () => 100, y: () => 104, lx: 60, ly: 84 },
    drug: { ar: 'Phenytoin · CBZ بيرتبطوا بالحالة المعطّلة', en: 'Phenytoin · CBZ bind the inactivated state', x: () => CH - 6, y: () => MY + 18, lx: 40, ly: 84 },
    cut: { ar: 'التعطيل بيطول: الإطلاق السريع بينقطع', en: 'Longer inactivation: fast firing is cut', x: () => 150, y: () => 104, lx: 140, ly: 126 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    na: { tab: ['قناة Na⁺', 'Na⁺ channel'], end: 13, ev: [
      cap(0, 'قناة الصوديوم بتدور: راحة ← مفتوحة ← معطّلة ← راحة.', 'The sodium channel cycles: resting → open → inactivated → resting.'), [0.3, 'tag', 'rest'], [0.8, 'tag', 'open'], [1.4, 'tag', 'inact'],
      cap(3, 'بالنوبة، العصبون بيطلق بسرعة وبتكرار.', 'In a seizure the neuron fires fast and repeatedly.'), [3.4, 'tag', 'fast'],
      cap(6, 'الـ phenytoin والـ CBZ والـ lamotrigine بيرتبطوا بالحالة المعطّلة...', 'Phenytoin, CBZ and lamotrigine bind the inactivated state...'), [6.6, 'tag', 'drug'],
      cap(8.6, '...وبيطوّلوها، فالقناة ما بتلحق تفتح: الإطلاق السريع بينقطع.', '...and prolong it, so the channel can\'t reopen in time: fast firing is cut.'), [9.4, 'tag', 'cut']] },
  };
  S.def('nachan', { dive: 'body:brain', title: 'قناة الصوديوم ومضادات الصرع', W, H, order: ['na'], scenes, tags, fresh, step, paint });
})();
