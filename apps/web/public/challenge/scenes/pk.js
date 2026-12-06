/* مشهد «الدواء بالدم مع الوقت» (2026-12-05): منحنى التركيز بالدم، والنافذة العلاجية (بين أقل تركيز فعّال وأقل تركيز
   سام)، وتحته إنزيمات الكبد (CYP) اللي بتكسّر الدواء:
   half  — جرعة وريدية وحدة: التركيز بينزل للنص كل نصف عمر (100 ← 50 ← 25 ← 12.5)، وبعد 4–5 أنصاف أعمار بيخلص تقريباً.
   oral  — جرعة بالفم: امتصاص لحد القمة (Cmax عند Tmax)، وبعدين إطراح.
   multi — جرعات متكررة كل نصف عمر: الدواء بيتراكم لحد الحالة الثابتة بعد 4–5 أنصاف أعمار، بين قمة وقاع.
   inhib — مثبط إنزيم (كلاريثرومايسين، فلوكونازول…) بيبطّئ التكسير، فالتركيز بيطلع فوق الحد السام.
   induc — محفّز إنزيم (ريفامبيسين، كاربامازيبين…) بيزيد الإنزيمات، فالتركيز بينزل تحت الفعّال والعلاج بيفشل. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const GX = 18, GY = 8, GW = 168, GH = 84;               // graph
  const YMAX = 180, MEC = 35, MTC = 115, HALF = 2;          // concentration scale, window, half-life (s)
  const TEND = { half: 12, oral: 12, multi: 15, inhib: 15, induc: 15 };
  const tx = (s, t) => GX + 1 + (t / TEND[s.key]) * (GW - 2);
  const ty = (c) => GY + GH - 1 - (Math.min(c, YMAX) / YMAX) * (GH - 2);
  const fresh = (key) => {
    const s = P.base({ key, C: 0, gut: 0, k: Math.LN2 / HALF, pts: [], doses: [], next: 0.5, enz: 4, lock: 0, bits: [] });
    if (key === 'inhib' || key === 'induc') { s.C = 64; s.next = 0.3; }   // already at steady state
    return s;
  };
  function step(s, dt) {
    const k = s.key;
    // dosing
    if (k === 'half' && !s.doses.length && s.t >= 0.6) { s.C += 100; s.doses.push(s.t); }
    if (k === 'oral' && !s.doses.length && s.t >= 0.6) { s.gut += 130; s.doses.push(s.t); }
    if ((k === 'multi' || k === 'inhib' || k === 'induc') && s.t >= s.next) { s.C += 50; s.doses.push(s.t); s.next += HALF; }
    // the enzymes: an inhibitor slows them, an inducer adds more
    if (k === 'inhib' && s.t > 5) s.lock = Math.min(1, s.lock + dt);
    if (k === 'induc' && s.t > 5) s.enz = Math.min(8, s.enz + dt * 1.2);
    let kel = Math.LN2 / HALF;
    if (k === 'inhib') kel *= 1 - 0.55 * s.lock;
    if (k === 'induc') kel *= s.enz / 4;
    s.k = kel;
    const abs = s.gut * 1.3 * dt; s.gut -= abs; s.C += abs * 0.85;
    const out = s.C * kel * dt; s.C -= out;
    if (out > 0 && Math.random() < out * 0.6) s.bits.push({ x: P.rnd(30, 170), y: 112, life: 0 });
    s.bits.forEach((b) => { b.life += dt; b.y += 6 * dt; }); s.bits = s.bits.filter((b) => b.life < 1.2);
    if (s.t <= TEND[k]) s.pts.push([s.t, s.C]);
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#0f1f26', '#12242c', 6);
    // window: effective band, toxic zone above
    P.rect(g, GX, ty(YMAX), GW, ty(MTC) - ty(YMAX), 'rgba(239,68,68,.13)');
    P.rect(g, GX, ty(MTC), GW, ty(MEC) - ty(MTC), 'rgba(74,222,128,.13)');
    for (let x = GX; x < GX + GW; x += 4) { P.px(g, x, ty(MTC), 2, 1, '#f87171'); P.px(g, x, ty(MEC), 2, 1, '#4ade80'); }
    P.rect(g, GX, GY, 1, GH, '#94a3b8'); P.rect(g, GX, GY + GH, GW, 1, '#94a3b8');
    // half-life ticks under the axis
    for (let t = 0; t <= TEND[s.key]; t += HALF) P.rect(g, tx(s, t), GY + GH + 1, 1, 2, '#94a3b8');
    if (s.key === 'half' && s.doses.length) {
      [1, 2, 3, 4].forEach((n) => { const t = s.doses[0] + n * HALF; if (s.t >= t) { const c = 100 / Math.pow(2, n); for (let y = ty(c); y < GY + GH; y += 3) P.px(g, tx(s, t), y, 1, 1, '#fbbf24'); P.disc(g, tx(s, t), ty(c), 1, '#fbbf24'); } });
    }
    // the curve
    for (let i = 1; i < s.pts.length; i += 1) P.line(g, tx(s, s.pts[i - 1][0]), ty(s.pts[i - 1][1]), tx(s, s.pts[i][0]), ty(s.pts[i][1]), s.pts[i][1] > MTC ? '#f87171' : s.pts[i][1] < MEC ? '#cbd5e1' : '#4ade80');
    s.doses.forEach((t) => { P.px(g, tx(s, t) - 1, GY + GH + 4, 3, 1, '#60a5fa'); P.px(g, tx(s, t), GY + GH + 3, 1, 3, '#60a5fa'); });
    // the liver's enzymes eating the drug
    P.rect(g, 0, 104, W, 28, '#2a1a16');
    const n = Math.round(s.enz);
    for (let i = 0; i < n; i += 1) {
      const x = 22 + i * (150 / (n - 1)), y = 118;
      const mouth = Math.abs(Math.sin(s.t * (s.key === 'inhib' ? 6 * (1 - s.lock) + 0.5 : 6) + i)) * 3;
      P.disc(g, x, y, 5, s.key === 'induc' && i >= 4 ? '#fb923c' : '#f59e0b');
      P.rect(g, x + 1, y - Math.round(mouth / 2), 5, Math.max(1, Math.round(mouth)), '#2a1a16');
      if (s.key === 'inhib' && s.lock > 0.3) { P.line(g, x - 4, y - 4, x + 4, y + 4, '#ef4444'); P.line(g, x - 4, y + 4, x + 4, y - 4, '#ef4444'); }
    }
    s.bits.forEach((b) => P.px(g, b.x, b.y, 1, 1, `rgba(96,165,250,${(1 - b.life).toFixed(2)})`));
  }
  const last = (s) => s.pts[s.pts.length - 1] || [0, 0];
  const tags = {
    tox: { ar: 'سام', en: 'Toxic (above MTC)', always: true, x: () => GX + GW - 22, y: () => ty(MTC) - 6 },
    eff: { ar: 'نافذة علاجية', en: 'Therapeutic window', always: true, x: () => GX + 40, y: () => ty((MEC + MTC) / 2) },
    sub: { ar: 'ما بيأثر', en: 'Below MEC', always: true, x: () => GX + GW - 22, y: () => ty(MEC) + 7 },
    h1: { ar: 'نصف عمر: 50%', en: 't½ → 50%', x: (s) => tx(s, 0.6 + HALF), y: () => ty(50), lx: 70, ly: 26 },
    h2: { ar: '25% ثم 12.5%', en: '2 t½ · 3 t½', x: (s) => tx(s, 0.6 + 2 * HALF), y: () => ty(25), lx: 110, ly: 40 },
    cmax: { ar: 'القمة', en: 'Cmax at Tmax', x: (s) => tx(s, 2.4), y: () => ty(102), lx: 70, ly: 12 },
    ss: { ar: 'حالة ثابتة', en: 'Steady state (4–5 t½)', x: (s) => tx(s, 11), y: () => ty(95), lx: 120, ly: 14 },
    enz: { ar: 'إنزيمات الكبد', en: 'CYP450', x: () => 22, y: () => 112, lx: 36, ly: 98 },
    up: { ar: 'تراكم → سمّية', en: 'Accumulates → toxicity', x: (s) => tx(s, last(s)[0]), y: (s) => ty(last(s)[1]), lx: 100, ly: 12 },
    down: { ar: 'تحت الفعّال', en: 'Subtherapeutic', x: (s) => tx(s, last(s)[0]), y: (s) => ty(last(s)[1]), lx: 110, ly: 50 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    half: { tab: ['نصف العمر', 'Half-life'], end: 12, ev: [cap(0, 'جرعة بالوريد: التركيز بيبلّش بأعلاه.', 'An IV dose: concentration starts at its peak.'),
      cap(2.6, 'كل نصف عمر بينزل التركيز للنص.', 'Every half-life the level halves.'), [2.6, 'tag', 'h1'], [4.6, 'tag', 'h2'],
      cap(7.5, 'بعد 4–5 أنصاف أعمار بيكون طلع حوالي 95% من الدواء.', 'After 4–5 half-lives ~95% has gone.')] },
    oral: { tab: ['بالفم', 'Oral dose'], end: 12, ev: [cap(0, 'بالفم: الدواء لازم يتمتص أول، فالتركيز بيطلع شوي شوي.', 'Oral: it has to be absorbed first, so the level rises.'),
      cap(2.6, 'بيوصل لقمة، وبعدها الإطراح بيغلب الامتصاص.', 'It peaks, then elimination wins.'), [2.6, 'tag', 'cmax'],
      cap(6.5, 'الدواء بيشتغل طول ما هو بالنافذة العلاجية.', 'It works while inside the therapeutic window.'), [6.5, 'tag', 'eff']] },
    multi: { tab: ['جرعات متكررة', 'Repeated doses'], end: 15, ev: [cap(0, 'جرعة كل نصف عمر: كل جرعة بتيجي قبل ما تخلص اللي قبلها.', 'A dose every half-life: each comes before the last has gone.'),
      cap(5, 'فالدواء بيتراكم شوي شوي…', 'So the drug accumulates…'),
      cap(9.5, 'لحد الحالة الثابتة بعد 4–5 أنصاف أعمار: اللي بيدخل = اللي بيطلع.', '…to steady state after 4–5 t½: in = out.'), [10, 'tag', 'ss']] },
    inhib: { tab: ['مثبط إنزيم', 'CYP inhibitor'], end: 15, ev: [cap(0, 'المريض ثابت على دوائه، وإنزيمات الكبد بتكسّره.', 'Stable on a drug; liver enzymes clear it.'), [0.3, 'tag', 'enz'],
      cap(5, 'أضفنا مثبط إنزيم (مثلاً كلاريثرومايسين أو فلوكونازول).', 'Add a CYP inhibitor (e.g. clarithromycin, fluconazole).'),
      cap(8.5, 'التكسير بيبطأ، فالدواء بيتراكم وبيطلع فوق الحد السام.', 'Clearance slows → the level climbs into toxicity.'), [10, 'tag', 'up']] },
    induc: { tab: ['محفّز إنزيم', 'CYP inducer'], end: 15, ev: [cap(0, 'المريض ثابت على دوائه، وإنزيمات الكبد بتكسّره.', 'Stable on a drug; liver enzymes clear it.'), [0.3, 'tag', 'enz'],
      cap(5, 'أضفنا محفّز إنزيم (مثلاً ريفامبيسين): الكبد بيصنع إنزيمات أكتر.', 'Add an inducer (e.g. rifampicin): more enzymes are made.'),
      cap(8.5, 'التكسير بيسرع، فالتركيز بينزل تحت الفعّال والعلاج بيفشل.', 'Faster clearance → below MEC → treatment fails.'), [10, 'tag', 'down']] },
  };
  S.def('pk', { dive: 'body:blood', title: 'الدواء بالدم مع الوقت', W, H, order: ['half', 'oral', 'multi', 'inhib', 'induc'], scenes, tags, fresh, step, paint,
    badge: (s) => `C ${Math.round(s.C)}` });
})();
