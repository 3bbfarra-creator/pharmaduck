/* مشهد «الدوبامين ومضادات الذهان» (2026-12-06), for medchem3-notes.js («Psychosis & the dopamine hypothesis»,
   «Typical antipsychotics»):
   psy  — the dopamine hypothesis: too much dopamine on the mesolimbic path goes with psychosis; blocking D2 there
          calms the positive symptoms.
   side — the same D2 block reaches the other paths: nigrostriatal → extrapyramidal symptoms (and later tardive
          dyskinesia); tuberoinfundibular → dopamine no longer holds prolactin down → hyperprolactinaemia.
          High-potency typicals (haloperidol) give more EPS; low-potency (chlorpromazine) more sedation and
          anticholinergic effects. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const SRC = [92, 88];
  const PATHS = { limbic: [[SRC[0], SRC[1]], [116, 74], [130, 60]], striat: [[SRC[0] - 6, SRC[1] - 4], [84, 62], [78, 48]], pit: [[SRC[0] - 4, SRC[1] + 4], [76, 100], [64, 110]] };
  const along = (p, u) => { const k = Math.min(1.999, u * 2), i = Math.floor(k), f = k - i; return [P.lerp(p[i][0], p[i + 1][0], f), P.lerp(p[i][1], p[i + 1][1], f)]; };

  const fresh = (key) => P.base({ key, da: [], block: 0, eps: 0, prl: 0, calm: 0 });

  function step(s, dt) {
    const t = s.t;
    s.block = t > (s.key === 'psy' ? 4.5 : 1.5) ? Math.min(1, (t - (s.key === 'psy' ? 4.5 : 1.5)) / 1) : 0;
    const which = s.key === 'psy' ? ['limbic'] : ['limbic', 'striat', 'pit'];
    const rate = s.key === 'psy' ? 22 : 12;
    if (Math.random() < dt * rate) s.da.push({ p: which[Math.floor(Math.random() * which.length)], u: 0 });
    s.da.forEach((d) => { d.u += dt * 0.7; if (d.u >= 1) d.done = 1; });
    s.da = s.da.filter((d) => !d.done);
    s.calm = s.block; s.eps = s.key === 'side' ? Math.max(0, s.block - 0.2) : 0;
    s.prl = s.key === 'side' && t > 5 ? Math.min(1, (t - 5) / 3) : 0;
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    // a side view of the brain
    for (let y = -40; y <= 40; y += 1) { const w = Math.round(70 * Math.sqrt(1 - (y * y) / 1600)); P.px(g, 96 - w, 64 + y * 0.95, w * 2, 1, '#3b2a4a'); }
    P.rect(g, 84, 94, 14, 20, '#3b2a4a');                                               // brainstem
    P.blob(g, SRC[0], SRC[1], 5, 5, '#7c3aed', 'rgba(0,0,0,.5)');                                            // VTA / substantia nigra
    const show = s.key === 'psy' ? ['limbic'] : ['limbic', 'striat', 'pit'];
    Object.entries(PATHS).forEach(([k, p]) => {
      if (!show.includes(k)) return;
      for (let u = 0; u < 1; u += 0.04) { const [x, y] = along(p, u); P.px(g, x, y, 1, 1, 'rgba(167,139,250,.5)'); }
      const [ex, ey] = p[2];
      const col = k === 'limbic' ? '#f472b6' : k === 'striat' ? '#38bdf8' : '#fbbf24';
      P.blob(g, ex, ey, 6, 6, col, 'rgba(0,0,0,.5)');
      if (s.block > 0) P.rect(g, ex - 3, ey - 9 - Math.round((1 - s.block) * 14), 6, 4, '#f43f5e');   // D2 blocker landing on the receptor
    });
    // too much dopamine on the limbic path (psy tab, before the block)
    s.da.forEach((d) => { const [x, y] = along(PATHS[d.p], d.u); if (s.block >= 1 && d.u > 0.8) return; P.px(g, x, y, 2, 2, '#e9d5ff'); });
    if (s.key === 'psy') {
      // the "noise" of positive symptoms fading as D2 is blocked
      const n = Math.round(10 * (1 - s.calm));
      for (let i = 0; i < n; i += 1) { const a = s.t * 3 + i; P.px(g, 150 + Math.cos(a) * 18, 40 + Math.sin(a * 1.3) * 12, 3, 3, '#f472b6'); }
    } else {
      // tremor next to the striatum, prolactin drop out of the pituitary
      if (s.eps > 0) for (let i = 0; i < 4; i += 1) P.line(g, 40 + i * 4, 36 + Math.sin(s.t * 20 + i) * 3 * s.eps, 40 + i * 4, 46 + Math.sin(s.t * 20 + i + 1) * 3 * s.eps, '#38bdf8');
      for (let i = 0; i < Math.round(s.prl * 8); i += 1) P.px(g, 54 - i * 4, 116 + (i % 2) * 4, 3, 3, '#fde68a');
    }
  }

  const tags = {
    src: { ar: 'مصدر الدوبامين (VTA)', en: 'Dopamine source (VTA)', x: () => SRC[0], y: () => SRC[1], lx: 140, ly: 112 },
    lim: { ar: 'Mesolimbic: دوبامين زيادة = ذهان', en: 'Mesolimbic: too much DA = psychosis', x: () => PATHS.limbic[2][0], y: () => PATHS.limbic[2][1], lx: 124, ly: 14 },
    d2: { ar: 'حجب D2', en: 'D2 blockade', x: () => PATHS.limbic[2][0], y: () => PATHS.limbic[2][1] - 9, lx: 170, ly: 80 },
    calm: { ar: 'الأعراض الإيجابية بتهدى', en: 'Positive symptoms settle', x: () => 150, y: () => 40, lx: 150, ly: 96 },
    str: { ar: 'Nigrostriatal ← EPS، و tardive dyskinesia', en: 'Nigrostriatal → EPS, tardive dyskinesia', x: () => PATHS.striat[2][0], y: () => PATHS.striat[2][1], lx: 76, ly: 14 },
    pit: { ar: 'Tuberoinfundibular ← برولاكتين ↑', en: 'Tuberoinfundibular → prolactin ↑', x: () => PATHS.pit[2][0], y: () => PATHS.pit[2][1], lx: 58, ly: 96 },
    pot: { ar: 'عالية الفعالية (haloperidol): EPS أكتر', en: 'High potency (haloperidol): more EPS', x: () => 96, y: () => 64, lx: 130, ly: 126 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    psy: { tab: ['فرضية الدوبامين', 'DA hypothesis'], end: 10, ev: [
      cap(0, 'فرضية الدوبامين: دوبامين زيادة على المسار الـ mesolimbic مع الذهان.', 'The dopamine hypothesis: too much dopamine on the mesolimbic path in psychosis.'), [0.4, 'tag', 'src'], [1.4, 'tag', 'lim'],
      cap(4.4, 'مضاد الذهان بيحجب مستقبلات D2 هناك...', 'The antipsychotic blocks D2 receptors there...'), [5, 'tag', 'd2'],
      cap(6.6, '...فالأعراض الإيجابية بتهدى.', '...and the positive symptoms settle.'), [7, 'tag', 'calm']] },
    side: { tab: ['الآثار الجانبية', 'Side effects'], end: 11, ev: [
      cap(0, 'بس الدوا ما بيعرف المسارات: بيحجب D2 بكل مكان.', 'But the drug can\'t pick a path: it blocks D2 everywhere.'),
      cap(2.6, 'بالـ nigrostriatal: أعراض خارج هرمية (EPS)، وبعدين tardive dyskinesia.', 'Nigrostriatal: extrapyramidal symptoms (EPS), later tardive dyskinesia.'), [3, 'tag', 'str'],
      cap(5, 'بالـ tuberoinfundibular: الدوبامين ما عاد يكبح البرولاكتين ← فرط برولاكتين.', 'Tuberoinfundibular: dopamine no longer holds prolactin down → hyperprolactinaemia.'), [5.4, 'tag', 'pit'],
      cap(8, 'عالية الفعالية (haloperidol): EPS أكتر؛ منخفضة (chlorpromazine): تهدئة وجفاف أكتر.', 'High potency (haloperidol): more EPS; low (chlorpromazine): more sedation, dry mouth.'), [8.2, 'tag', 'pot']] },
  };
  S.def('dopamine', { dive: 'body:brain', title: 'الدوبامين ومضادات الذهان', W, H, order: ['psy', 'side'], scenes, tags, fresh, step, paint });
})();
