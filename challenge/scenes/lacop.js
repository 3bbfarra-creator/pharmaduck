/* مشهد «الأوبرون» (2026-12-06), for genetics-data.js (reg, sec 3–5):
   lac — no lactose: the repressor (made by the regulator gene) sits on the operator and RNA polymerase is blocked.
         Lactose comes in, some becomes allolactose (the inducer), which binds the repressor and changes its shape; it
         lets go, RNA polymerase transcribes lacZ, lacY, lacA, and β-galactosidase splits lactose (slides 160, 164–165).
   cap — with lactose present: while glucose is high, cAMP is low and transcription is weak; when glucose falls, cAMP
         rises, binds CAP, and CAP–cAMP sits by the promoter and helps RNA polymerase: strong transcription (slide 167).
   trp — repressible: little tryptophan, the repressor is inactive and the trp genes are read, making tryptophan; once
         tryptophan builds up it binds the repressor (corepressor), which then sits on the operator: off (slide 162). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const DY = 84;                                     // the DNA line
  const LAC = [['lacI', 4, 30, '#94a3b8'], ['CAP', 32, 40, '#475569'], ['P', 40, 54, '#fbbf24'], ['O', 54, 64, '#f87171'], ['lacZ', 64, 112, '#60a5fa'], ['lacY', 112, 140, '#818cf8'], ['lacA', 140, 160, '#a78bfa']];
  const TRP = [['trpR', 4, 28, '#94a3b8'], ['P', 36, 50, '#fbbf24'], ['O', 50, 60, '#f87171'], ['E', 60, 86, '#34d399'], ['D', 86, 110, '#2dd4bf'], ['C', 110, 132, '#22d3ee'], ['B', 132, 154, '#38bdf8'], ['A', 154, 176, '#60a5fa']];
  const clamp = (v) => Math.max(0, Math.min(1, v));

  const fresh = (key) => P.base({ key, rep: 0, off: 0, ind: [], lac: [], pol: 47, rna: 0, enz: [], camp: [], capOn: 0, glu: 1, trp: [], act: 0, rate: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'lac') {
      s.rep = clamp(t / 1.6);
      if (t > 3.2 && s.lac.length < 10 && Math.random() < dt * 8) s.lac.push({ x: P.rnd(70, 180), y: P.rnd(10, 30), allo: Math.random() < 0.35 });
      s.lac.forEach((m) => { m.y += dt * 8; if (m.allo && t > 4.6) { m.x = P.lerp(m.x, 59, dt * 2); m.y = P.lerp(m.y, DY - 14, dt * 2); } });
      s.off = clamp((t - 5.6) / 1.2);
      s.rate = s.off;
    } else if (s.key === 'glucose') {
      s.off = 1;
      s.glu = 1 - clamp((t - 4) / 2);
      if (s.glu < 0.6 && s.camp.length < 8 && Math.random() < dt * 6) s.camp.push({ x: P.rnd(10, 180), y: P.rnd(10, 40) });
      s.camp.forEach((c, i) => { if (i === 0 && t > 6.5) { c.x = P.lerp(c.x, 36, dt * 2); c.y = P.lerp(c.y, DY - 12, dt * 2); } else c.y += Math.sin(t * 2 + i) * dt * 4; });
      s.capOn = clamp((t - 7.2) / 1);
      s.rate = 0.25 + 0.75 * s.capOn;
    } else {
      // tryptophan builds up while the genes are on, then shuts them off
      const on = s.act < 0.5;
      if (on && t > 1.5 && Math.random() < dt * 4) s.trp.push({ x: P.rnd(60, 180), y: P.rnd(14, 46) });
      s.act = clamp((t - 7) / 1.4);
      s.rate = t < 1.5 ? 0 : 1 - s.act;
    }
    // RNA polymerase moving along the genes, at the current rate
    const span = s.key === 'trp' ? [43, 176] : [47, 160];
    if (s.rate > 0.05) { s.pol += dt * 26 * s.rate; if (s.pol > span[1]) { s.pol = span[0]; s.rna += 1; if (s.enz.length < 6) s.enz.push({ x: P.rnd(80, 170), y: P.rnd(14, 44), r: P.rnd(0, 6) }); } }
    else if (s.key !== 'trp' || s.act > 0.5) s.pol = span[0] + Math.sin(t * 14) * 0.6;
  }

  function dna(g, genes) {
    genes.forEach(([n, a, b, c]) => { P.rect(g, a, DY - 3, b - a, 7, c); P.rect(g, a, DY - 3, 1, 7, '#0f172a'); P.rect(g, a, DY - 3, b - a, 1, 'rgba(255,255,255,.35)'); });
    P.rect(g, 0, DY, W, 1, 'rgba(15,23,42,.6)');
  }
  function repressor(g, x, y, active) {
    const c = active ? '#ef4444' : '#fca5a5', e = active ? '#7f1d1d' : '#9f1239';
    P.blob(g, x - 4, y - 3, 4, 4, c, e); P.blob(g, x + 4, y - 3, 4, 4, c, e); P.blob(g, x - 4, y + 4, 4, 3, c, e); P.blob(g, x + 4, y + 4, 4, 3, c, e);
  }
  function polymerase(g, x) { P.blob(g, x, DY - 10, 9, 7, '#38bdf8', '#075985', '#e0f2fe'); }

  function paint(g, s) {
    const t = s.t, trp = s.key === 'trp';
    P.stripes(g, 0, H, trp ? '#13261f' : '#14213a', trp ? '#162c24' : '#172742', 6);
    P.rect(g, 0, 0, W, 4, 'rgba(255,255,255,.04)');
    dna(g, trp ? TRP : LAC);
    // mRNA made so far, and the enzymes
    for (let i = 0; i < Math.min(s.rna, 5); i += 1) for (let x = 0; x < 50; x += 2) P.px(g, 70 + i * 22 + Math.sin(x * 0.3) * 2, 102 + x * 0.5 - (i % 2) * 6, 2, 1, '#fb923c');
    s.enz.forEach((e) => { const x = e.x + Math.sin(t + e.r) * 3, y = e.y + Math.cos(t * 0.8 + e.r) * 2; P.blob(g, x, y, 4, 4, trp ? '#34d399' : '#60a5fa', '#1e3a8a'); P.px(g, x - 1, y - 1, 2, 2, '#fff'); });
    if (s.key === 'lac') {
      // regulator makes the repressor, which sits on the operator
      const rx = P.lerp(17, 59, s.rep), ry = P.lerp(DY - 10, DY - 10, 1) - s.off * 34 + Math.sin(t * 2) * s.off * 2;
      repressor(g, rx + s.off * 30, ry, s.off < 0.5);
      s.lac.forEach((m) => { if (m.allo && s.off > 0.9) return; P.mol(g, m.x, m.y, m.allo ? '#a3e635' : '#93c5fd', { pair: m.allo ? '#84cc16' : '#60a5fa', r: 2 }); });
      if (s.off > 0.3) P.mol(g, rx + s.off * 30 + 7, ry - 6, '#a3e635', { r: 2 });
    } else if (s.key === 'glucose') {
      for (let i = 0; i < Math.round(8 * s.glu); i += 1) P.blob(g, 14 + i * 22, 20 + (i % 2) * 10, 3, 3, '#fde047', '#a16207');
      s.camp.forEach((c) => P.mol(g, c.x, c.y, '#c084fc', { r: 2 }));
      const cx = P.lerp(20, 36, s.capOn), cy = P.lerp(56, DY - 8, s.capOn);
      P.blob(g, cx, cy, 5, 4, '#f472b6', '#9d174d');
      if (s.capOn > 0.9) P.glow(g, 42, DY - 6, 14, '244,114,182', 0.35);
    } else {
      s.trp.forEach((m) => P.mol(g, m.x + Math.sin(t + m.y) * 2, m.y, '#facc15', { r: 2 }));
      const rx = P.lerp(16, 55, s.act), ry = P.lerp(54, DY - 10, s.act);
      repressor(g, rx, ry, s.act > 0.5);
      if (s.act > 0.1) P.mol(g, rx + 8, ry - 5, '#facc15', { r: 2 });
    }
    polymerase(g, s.pol);
  }

  const tags = {
    reg: { ar: 'جين المنظّم', en: 'Regulator gene', x: () => 17, y: () => DY, lx: 24, ly: 112 },
    rep: { ar: 'Repressor على الـ operator', en: 'Repressor on the operator', x: () => 59, y: () => DY - 10, lx: 54, ly: 30 },
    pol: { ar: 'RNA polymerase مسدود', en: 'RNA polymerase blocked', x: () => 47, y: () => DY - 12, lx: 30, ly: 56 },
    lacto: { ar: 'لاكتوز وallolactose', en: 'Lactose → allolactose', x: () => 120, y: () => 30, lx: 150, ly: 12 },
    free: { ar: 'Allolactose بيشيل الـ repressor', en: 'Inducer releases the repressor', x: (s) => 59 + s.off * 30, y: () => DY - 44, lx: 120, ly: 50 },
    genes: { ar: 'lacZ · lacY · lacA', en: 'β-gal · permease · transacetylase', x: () => 112, y: () => DY, lx: 120, ly: 118 },
    enz: { ar: 'β-galactosidase بيكسر اللاكتوز', en: 'splits lactose', x: (s) => (s.enz[0] ? s.enz[0].x : 120), y: (s) => (s.enz[0] ? s.enz[0].y : 30), lx: 60, ly: 12 },
    glu: { ar: 'جلوكوز كتير: cAMP واطي', en: 'High glucose: low cAMP', x: () => 58, y: () => 22, lx: 60, ly: 50 },
    weak: { ar: 'نسخ ضعيف', en: 'Weak transcription', x: () => 60, y: () => DY - 10, lx: 140, ly: 56 },
    camp: { ar: 'جلوكوز قليل: cAMP بيرتفع', en: 'Low glucose: cAMP rises', x: (s) => (s.camp[1] ? s.camp[1].x : 100), y: (s) => (s.camp[1] ? s.camp[1].y : 30), lx: 150, ly: 14 },
    capb: { ar: 'CAP–cAMP بيساعد البوليميراز', en: 'CAP–cAMP helps the polymerase', x: () => 36, y: () => DY - 8, lx: 40, ly: 118 },
    strong: { ar: 'نسخ قوي', en: 'Strong transcription', x: (s) => s.pol, y: () => DY - 10, lx: 150, ly: 118 },
    trpg: { ar: 'trpE D C B A', en: 'make tryptophan', x: () => 118, y: () => DY, lx: 120, ly: 118 },
    inact: { ar: 'Repressor غير فعّال', en: 'Inactive repressor', x: () => 16, y: () => 54, lx: 30, ly: 30 },
    trpk: { ar: 'تريبتوفان بيتراكم', en: 'Tryptophan builds up', x: (s) => (s.trp[2] ? s.trp[2].x : 120), y: (s) => (s.trp[2] ? s.trp[2].y : 30), lx: 150, ly: 12 },
    corep: { ar: 'Corepressor: بيقعد على الـ operator', en: 'Trp activates the repressor', x: () => 55, y: () => DY - 10, lx: 60, ly: 50 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    lac: { tab: ['lac', 'lac operon'], end: 14, ev: [
      cap(0, 'جين المنظّم بيعمل repressor، بيقعد على الـ operator.', 'The regulator gene makes a repressor that sits on the operator.'), [0.4, 'tag', 'reg'], [1.6, 'tag', 'rep'],
      cap(2.2, 'بدون لاكتوز، الـ RNA polymerase مسدود: الجينات مطفية.', 'Without lactose, RNA polymerase is blocked: genes off.'), [2.4, 'tag', 'pol'],
      cap(3.6, 'لاكتوز وصل، وجزء منه بيصير allolactose.', 'Lactose arrives; some becomes allolactose.'), [3.8, 'tag', 'lacto'],
      cap(5.4, 'الـ allolactose بيرتبط بالـ repressor، بيغيّر شكله، فبيفلّ.', 'Allolactose binds the repressor, changes its shape, and it lets go.'), [6, 'tag', 'free'],
      cap(7.4, 'الـ RNA polymerase بينسخ lacZ وlacY وlacA.', 'RNA polymerase transcribes lacZ, lacY and lacA.'), [7.6, 'tag', 'genes'],
      cap(10.4, 'الـ β-galactosidase بيكسر اللاكتوز لجلوكوز وجالاكتوز.', 'β-galactosidase splits lactose into glucose and galactose.'), [10.8, 'tag', 'enz']] },
    glucose: { tab: ['الجلوكوز وCAP', 'Glucose & CAP'], end: 12, ev: [
      cap(0, 'اللاكتوز موجود فالـ repressor فلّ، بس الجلوكوز كتير.', 'Lactose is here so the repressor is off, but glucose is plentiful.'), [0.4, 'tag', 'glu'],
      cap(2, 'cAMP واطي: الـ CAP ما بيساعد، والنسخ ضعيف.', 'cAMP is low: CAP does not help, transcription is weak.'), [2.4, 'tag', 'weak'],
      cap(4.6, 'الجلوكوز خلص، فالـ cAMP بيرتفع.', 'Glucose runs out, so cAMP rises.'), [5.4, 'tag', 'camp'],
      cap(7.2, 'cAMP مع CAP بيقعدوا جنب الـ promoter: تنظيم موجب.', 'cAMP with CAP binds by the promoter: positive control.'), [7.6, 'tag', 'capb'],
      cap(9, 'هلّق النسخ عالآخر: هاد اسمه catabolite repression.', 'Now transcription is high: this is catabolite repression.'), [9.4, 'tag', 'strong']] },
    trp: { tab: ['trp', 'trp operon'], end: 12, ev: [
      cap(0, 'أوبرون الـ trp بيعمل تريبتوفان. الـ repressor لحاله غير فعّال.', 'The trp operon makes tryptophan. Alone, its repressor is inactive.'), [0.4, 'tag', 'inact'],
      cap(1.6, 'الجينات trpE D C B A شغّالة.', 'The genes trpE, D, C, B, A are on.'), [2, 'tag', 'trpg'],
      cap(4, 'التريبتوفان بيتراكم.', 'Tryptophan builds up.'), [4.4, 'tag', 'trpk'],
      cap(7, 'التريبتوفان بيرتبط بالـ repressor (corepressor)، فبيقعد على الـ operator.', 'Tryptophan binds the repressor (corepressor), which sits on the operator.'), [8, 'tag', 'corep'],
      cap(9.6, 'النسخ بيوقف: أوبرون قابل للكبت.', 'Transcription stops: a repressible operon.')] },
  };
  S.def('lacop', { dive: 'dish', title: 'الأوبرون', W, H, order: ['lac', 'glucose', 'trp'], scenes, tags, fresh, step, paint });
})();
