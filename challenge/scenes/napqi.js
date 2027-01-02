/* مشهد «الباراسيتامول والكبد» (2026-12-11), for tox-data.js (apap chapter, section 3):
   napqi — خلية كبد: معظم الباراسيتامول بيروح لمساري UGT وSULT فبيطلع غير سامّ، ونسبة صغيرة بتروح لـ CYP2E1
           وبتصير NAPQI. الغلوتاثيون بيلقط الـ NAPQI. بالجرعة الزايدة بيخلص الغلوتاثيون، فالـ NAPQI الحر
           بيرتبط ببروتينات الخلية وبيعمل كرب تأكسدي ونخر. والـ NAC بيعوّض الغلوتاثيون فبترجع الحماية.
   كل الأرقام والأسماء من شرائح 285–286 و296–297. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CY = 66;                                   // middle row of the hepatocyte

  const fresh = (key) => P.base({
    key, drug: [], napqi: [], gsh: 7, gshMax: 7, adduct: [], dmg: 0, nac: 0, spawn: 0
  });

  const add = (s, x, y, kind) => s.drug.push({ x, y, vx: P.rnd(12, 20), kind, born: s.t });

  function step(s, dt) {
    const t = s.t;
    // overdose starts at 4 s: many more molecules arrive
    const rate = t < 4 ? 3 : 11;
    s.spawn += dt * rate;
    while (s.spawn > 1) { s.spawn -= 1; add(s, -4, P.rnd(26, 106), Math.random() < (t < 4 ? 0.12 : 0.3) ? 'cyp' : 'safe'); }

    s.drug.forEach((d) => {
      d.x += d.vx * dt;
      // at the enzyme column the molecule is handled
      if (!d.done && d.x > 70) {
        d.done = 1;
        if (d.kind === 'cyp') s.napqi.push({ x: 78, y: d.y, vx: P.rnd(10, 16), free: 0 });
        else d.safe = 1;                              // conjugated, leaves as a harmless metabolite
      }
      if (d.x > W + 6) d.dead = 1;
    });
    s.drug = s.drug.filter((d) => !d.dead);

    s.napqi.forEach((n) => {
      n.x += n.vx * dt;
      if (!n.hit && n.x > 118) {
        n.hit = 1;
        if (s.gsh > 0.02 && !n.free) { s.gsh = Math.max(0, s.gsh - 1); n.dead = 1; }   // mopped up by glutathione
        else { n.free = 1; n.vx = 8; }                                                  // nothing left to catch it
      }
      if (n.free && n.x > 150) { n.dead = 1; s.adduct.push({ x: P.rnd(150, 182), y: P.rnd(34, 100) }); }
    });
    s.napqi = s.napqi.filter((n) => !n.dead);

    if (s.adduct.length) s.dmg = Math.min(1, s.adduct.length / 14);
    // NAC at 13 s: glutathione is rebuilt
    if (t > 13) { s.nac = Math.min(1, s.nac + dt * 0.5); s.gsh = Math.min(s.gshMax, s.gsh + dt * 2.2); }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#1b2a16', '#213520', 6);
    // the hepatocyte: a big cell filling the frame
    P.blob(g, 96, CY, 86, 54, '#b45309', '#5b2d0b', '#f59e0b');
    P.blob(g, 96, CY, 82, 50, P.mix('#d97706', '#7f1d1d', s.dmg * 0.75), '#92400e');
    P.blob(g, 60, CY - 6, 9, 8, '#7c3aed', '#3b0764');                       // nucleus
    for (let i = 0; i < 7; i += 1) P.px(g, 100 + ((i * 17) % 60), 40 + ((i * 23) % 50), 2, 1, 'rgba(0,0,0,.18)');

    // the two metabolic columns
    P.rect(g, 68, 28, 5, 24, '#22c55e'); P.rect(g, 68, 56, 5, 20, '#22c55e');  // UGT / SULT (safe)
    P.rect(g, 68, 80, 5, 24, '#f43f5e');                                       // CYP2E1 (toxic)

    // the glutathione tank on the right
    const gh = Math.round((s.gsh / s.gshMax) * 30);
    P.rect(g, 124, 92, 16, 32, '#0f172a'); P.brackets(g, 124, 92, 16, 32, '#94a3b8', 3);
    if (gh) P.grad(g, 125, 124 - gh, 14, 124, '#4ade80', '#15803d');
    for (let i = 0; i < 3; i += 1) if (gh > 6 + i * 8) P.px(g, 128 + i * 4, 120 - i * 7, 2, 2, '#bbf7d0');

    // molecules
    s.drug.forEach((d) => P.mol(g, d.x, d.y, d.safe ? '#86efac' : '#38bdf8', { r: 2 }));
    s.napqi.forEach((n) => { P.mol(g, n.x, n.y, n.free ? '#ef4444' : '#fb923c', { r: 2 });
      if (n.free) P.ring(g, n.x, n.y, 4 + ((s.t * 9) % 3), 'rgba(239,68,68,.45)'); });

    // protein adducts and necrosis in the right part of the cell
    s.adduct.forEach((a, i) => { P.px(g, a.x, a.y, 3, 3, '#7f1d1d'); if (i % 2) P.px(g, a.x + 1, a.y - 2, 1, 2, '#fca5a5'); });
    if (s.dmg > 0.3) for (let i = 0; i < 5; i += 1) P.px(g, 150 + i * 7, 46 + ((s.t * 11 + i * 9) % 44), 2, 2, 'rgba(248,113,113,.7)');

    // NAC arriving from the bottom right
    if (s.nac > 0) { for (let i = 0; i < 4; i += 1) P.mol(g, 160 - i * 6, 126 - s.nac * (26 + i * 2), '#4ade80', { r: 2 });
      P.glow(g, 132, 108, 22 * s.nac, '74,222,128', 0.35 * s.nac); }
    if (s.gsh === 0 && s.t < 13) P.glow(g, 132, 108, 16, '239,68,68', 0.3 + 0.15 * Math.sin(s.t * 6));
  }

  const tags = {
    cell: { ar: 'خلية كبد', en: 'Hepatocyte', x: () => 60, y: () => CY - 6, lx: 34, ly: 12 },
    safe: { ar: 'اقتران: مستقلب غير سامّ', en: 'UGT + SULT → non-toxic', x: () => 70, y: () => 44, lx: 34, ly: 112 },
    cyp: { ar: 'مسار CYP2E1', en: 'CYP2E1 pathway', x: () => 70, y: () => 92, lx: 34, ly: 92 },
    napqi: { ar: 'NAPQI: وسيط نشط سامّ', en: 'NAPQI, reactive metabolite', x: (s) => (s.napqi[0] ? s.napqi[0].x : 100), y: () => 92, lx: 96, ly: 12 },
    gsh: { ar: 'مخزون الغلوتاثيون', en: 'Glutathione stores', x: () => 132, y: () => 108, lx: 158, ly: 92 },
    empty: { ar: 'الغلوتاثيون خلص', en: 'Glutathione depleted', x: () => 132, y: () => 108, lx: 158, ly: 72 },
    adduct: { ar: 'ارتباط ببروتينات الخلية', en: 'Binds cellular proteins', x: () => 166, y: () => 60, lx: 158, ly: 32 },
    necr: { ar: 'نخر مركزي حول الوريد', en: 'Centrilobular necrosis', x: () => 158, y: () => 80, lx: 158, ly: 112 },
    nac: { ar: 'NAC بيعوّض المخزون', en: 'NAC replenishes glutathione', x: () => 140, y: () => 118, lx: 96, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    napqi: { tab: ['NAPQI', 'NAPQI'], end: 18, ev: [
      cap(0, 'خلية كبد، والباراسيتامول وصلها بجرعة عادية.', 'A hepatocyte; acetaminophen arrives at a normal dose.'), [0.4, 'tag', 'cell'],
      cap(1.6, 'معظمه بيروح لمسار الاقتران فبيطلع مستقلب غير سامّ.', 'Most goes down the conjugation path — a non-toxic metabolite.'), [1.8, 'tag', 'safe'],
      cap(3.2, 'ونسبة صغيرة بتروح لـ CYP2E1 وبتصير NAPQI.', 'A small fraction goes via CYP2E1 and becomes NAPQI.'), [3.4, 'tag', 'cyp'], [4.2, 'tag', 'napqi'],
      cap(5.4, 'الغلوتاثيون بيلقط الـ NAPQI أول بأول.', 'Glutathione mops up NAPQI as fast as it forms.'), [5.6, 'tag', 'gsh'],
      cap(7.4, 'هلأ جرعة زايدة: الـ NAPQI بيزيد والمخزون بينستهلك.', 'Now an overdose: NAPQI rises and the stores are consumed.'),
      cap(10, 'خلص الغلوتاثيون، فالـ NAPQI صار حرّ.', 'Glutathione is gone — NAPQI is now unbound.'), [10.2, 'tag', 'empty'],
      cap(11.4, 'بيرتبط ببروتينات الخلية: كرب تأكسدي ونخر.', 'It binds cellular proteins: oxidative stress and necrosis.'), [11.6, 'tag', 'adduct'], [12.4, 'tag', 'necr'],
      cap(13.4, 'الـ NAC طليعة غلوتاثيون: بيرجع يبني المخزون.', 'NAC is a glutathione precursor — the stores are rebuilt.'), [13.6, 'tag', 'nac'],
      cap(16, 'ولهيك واقي للكبد تقريباً 100% خلال أول 8 ساعات.', 'That is why it is ~100% hepatoprotective within 8 hours.')] },
  };
  S.def('napqi', { dive: 'body:liver', figure: true, title: 'الباراسيتامول والكبد', W, H, order: ['napqi'], scenes, tags, fresh, step, paint });
})();
