/* مشهد «تعديل الـ lead» (2026-12-16), for dd-data.js (mod, sections 1 and 4):
   parts    — الـ lead فوق موقع الارتباط: ذرّات الـ pharmacophore بتلاقي مواقعها، ذرّة معيقة بتخبط بالمستقبل فبنشيلها،
              وذرّة متدلّية بالفراغ بنعدّلها بدون ما نخسر قوة (شرائح 84–87).
   morphine — تمديد الدواء على الـ N بالمورفين: من methyl لـ butyl النشاط بينزل، الـ phenethyl بيوصل لمنطقة hydrophobic
              فبيصير أقوى 14 مرة، والـ allyl بيعطي antagonist زي الـ naloxone (شرائح 96–98). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const SITE = [[64, 96], [96, 104], [128, 96]];             // three binding spots on the receptor
  const fresh = (key) => P.base({ key });
  function step() {}

  function floor(g) {
    P.stripes(g, 0, H, '#141a26', '#18202e', 6);
    P.rect(g, 0, 110, W, 22, '#3b4a70'); P.rect(g, 0, 110, W, 2, '#7c8fbf');
  }
  function paintParts(g, s) {
    floor(g);
    const t = s.t, y0 = 60;
    SITE.forEach(([x, y]) => P.rect(g, x - 6, y + 6, 12, 4, t > 1.6 ? '#22c55e' : '#64748b'));
    P.rect(g, 92, 108, 10, 2, '#7c8fbf');
    // skeleton
    const L = [[64, y0 + 20], [80, y0 + 4], [96, y0 + 22], [112, y0 + 4], [128, y0 + 20]];
    for (let i = 0; i < L.length - 1; i += 1) P.line(g, L[i][0], L[i][1], L[i + 1][0], L[i + 1][1], '#cbd5e1', 2);
    [L[1], L[3]].forEach(([x, y]) => P.blob(g, x, y, 4, 4, '#94a3b8', '#334155'));
    [L[0], L[2], L[4]].forEach(([x, y]) => { P.blob(g, x, y, 5, 5, '#fbbf24', '#92400e'); if (t > 1.6) P.glow(g, x, y + 10, 8, '34,197,94', 0.4); });
    // interfering atom hanging down into the receptor: removed at 4.6 s
    if (t < 5.4) { const a = t > 4.6 ? 1 - (t - 4.6) / 0.8 : 1; g.globalAlpha = Math.max(0, a); P.line(g, 112, y0 + 4, 112, y0 + 38, '#cbd5e1', 2); P.blob(g, 112, y0 + 42, 4, 4, '#ef4444', '#7f1d1d'); g.globalAlpha = 1;
      if (t > 3 && t < 4.6) P.glow(g, 112, y0 + 46, 10, '239,68,68', 0.6); }
    // dangling atom out in the solvent: modified at 7.4 s
    P.line(g, 80, y0 + 4, 80, y0 - 18, '#cbd5e1', 2);
    P.blob(g, 80, y0 - 22, 4, 4, t > 7.4 ? '#a78bfa' : '#94a3b8', '#334155');
    if (t > 7.4) P.blob(g, 88, y0 - 28, 3, 3, '#a78bfa', '#4c1d95');
  }
  // the morphine N-substituent: chain length 1..4, then phenethyl, then allyl
  const STAGES = [[0, 'Me', 1], [2.4, 'Et', 0.6], [3.4, 'Pr', 0.3], [4.4, 'Bu', 0], [6.4, 'Ph', 14], [9.6, 'allyl', -1]];
  const cur = (t) => STAGES.filter((q) => q[0] <= t).pop();
  function paintMorphine(g, s) {
    floor(g);
    const q = cur(s.t), n = { Me: 1, Et: 2, Pr: 3, Bu: 4, Ph: 2, allyl: 3 }[q[1]];
    // hydrophobic pocket at the right of the site
    P.rect(g, 140, 86, 28, 24, '#a16207'); P.rect(g, 140, 86, 28, 2, '#fde047');
    // morphine core (sits in place) and its nitrogen
    P.blob(g, 60, 70, 18, 14, '#e2e8f0', '#64748b'); P.blob(g, 84, 74, 6, 6, '#60a5fa', '#1e3a8a');
    let x = 90, y = 76;
    for (let i = 0; i < n; i += 1) { const nx = x + 10, ny = y + (i % 2 ? -6 : 6); P.line(g, x, y, nx, ny, '#cbd5e1', 2); P.disc(g, nx, ny, 2, '#94a3b8'); x = nx; y = ny; }
    if (q[1] === 'Ph') { P.line(g, x, y, 146, 96, '#cbd5e1', 2); P.blob(g, 152, 98, 7, 7, '#fde047', '#a16207'); P.glow(g, 152, 98, 16, '253,224,71', 0.5); }
    if (q[1] === 'allyl') { P.line(g, x, y, x + 6, y - 6, '#f87171', 2); }
    // activity meter
    const a = q[2] < 0 ? 0 : Math.min(1, q[2] / 14 * 0.85 + (q[2] > 0 ? 0.15 : 0));
    P.rect(g, 176, 10, 8, 90, '#0b1220'); P.rect(g, 177, 100 - Math.round(88 * a), 6, Math.round(88 * a), q[2] < 0 ? '#ef4444' : '#22c55e');
    if (q[2] < 0) P.rect(g, 174, 52, 12, 3, '#ef4444');
  }
  const paint = (g, s) => (s.key === 'parts' ? paintParts(g, s) : paintMorphine(g, s));

  const tags = {
    ph: { ar: 'الـ pharmacophore: بيتفاعل مع المستقبل', en: 'Pharmacophore: binds the receptor', x: () => 96, y: () => 82, lx: 40, ly: 14 },
    bad: { ar: 'ذرّة معيقة: لازم تنشال', en: 'Interfering atom: excise it', x: () => 112, y: () => 102, lx: 160, ly: 70 },
    dang: { ar: 'ذرّة متدلّية: بنعدّلها للـ PK', en: 'Dangling atom: modify it for PK', x: () => 80, y: () => 38, lx: 150, ly: 20 },
    nme: { ar: 'N-methyl: المورفين', en: 'N-methyl: morphine', x: () => 84, y: () => 74, lx: 60, ly: 22 },
    nbu: { ar: 'لـ butyl: النشاط بينزل لصفر', en: 'Up to butyl: activity falls to zero', x: () => 120, y: () => 76, lx: 120, ly: 22 },
    phe: { ar: 'phenethyl: منطقة hydrophobic، أقوى 14 مرة', en: 'Phenethyl: hydrophobic region, 14× stronger', x: () => 152, y: () => 98, lx: 110, ly: 50 },
    anta: { ar: 'allyl: antagonist زي الـ naloxone', en: 'Allyl: an antagonist like naloxone', x: () => 112, y: () => 72, lx: 60, ly: 120 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    parts: { tab: ['أجزاء الـ lead', 'Pharmacophore and auxophore'], end: 10, ev: [
      cap(0, 'الـ lead فوق موقع الارتباط.', 'The lead above its binding site.'),
      cap(1.6, 'تلات ذرّات هنّ الـ pharmacophore: مسؤولين عن النشاط.', 'Three groups are the pharmacophore: they carry the activity.'), [1.8, 'tag', 'ph'],
      cap(3, 'ذرّة بتخبط بالمستقبل وبتعيق الارتباط، فبنشيلها.', 'One atom bumps the receptor and gets in the way, so we cut it.'), [3.2, 'tag', 'bad'],
      cap(6.4, 'وذرّة متدلّية بالفراغ ما بتنفع ولا بتضرّ: بنعدّلها لنحلّ مشاكل الـ PK بدون ما نخسر قوة.', 'A dangling atom does neither harm nor good: modify it to fix PK without losing potency.'), [7.4, 'tag', 'dang']] },
    morphine: { tab: ['تمديد المورفين', 'Morphine N-extension'], end: 12.5, ev: [
      cap(0, 'نبلّش من الـ N-methyl بالمورفين.', 'Start from the N-methyl of morphine.'), [0.3, 'tag', 'nme'],
      cap(2.4, 'بنطوّل السلسلة: ethyl، propyl، butyl… النشاط بينزل لصفر.', 'Lengthen the chain: ethyl, propyl, butyl… activity drops to zero.'), [4.6, 'tag', 'nbu'],
      cap(6.4, 'الـ phenethyl بيوصل لمنطقة hydrophobic جديدة: أقوى 14 مرة.', 'Phenethyl reaches a new hydrophobic region: 14 times stronger.'), [6.6, 'tag', 'phe'],
      cap(9.6, 'والـ allyl بيقلبه antagonist: naloxone، بدون أثر مسكّن.', 'And allyl turns it into an antagonist: naloxone, no analgesia.'), [9.8, 'tag', 'anta']] },
  };
  S.def('ddmod', { title: 'تعديل الـ lead', W, H, order: ['parts', 'morphine'], scenes, tags, fresh, step, paint });
})();
