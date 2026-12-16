/* مشهد «قاعدة الخمسة» (2026-12-16), for dd-data.js (druglike, section 1):
   ro5 — أربع عدّادات: MW وlog P وHBD وHBA مع حدود ليبينسكي (500، 5، 5، 10). المرشّح الأول ما عنده ولا مخالفة فبيعبر
         جدار الأمعاء. التاني عنده مخالفتين، فالامتصاص الفموي غالباً ضعيف (شرائح 61–62). المرشّحين مخترعين للتوضيح. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const G = [{ k: 'MW', max: 800, lim: 500 }, { k: 'logP', max: 8, lim: 5 }, { k: 'HBD', max: 10, lim: 5 }, { k: 'HBA', max: 16, lim: 10 }];
  const C1 = [420, 3.1, 2, 6], C2 = [610, 6.2, 3, 8];
  const GX = (i) => 16 + i * 26, GY0 = 112, GH = 86;

  const fresh = (key) => P.base({ key });
  function step() {}
  const vals = (s) => { const k = s.t < 6 ? P.ease(Math.min(1, s.t / 2)) : P.ease(Math.min(1, (s.t - 6) / 2)); const src = s.t < 6 ? C1 : C2; return src.map((v) => v * k); };
  const bad = (s) => vals(s).map((v, i) => v > G[i].lim);

  function paint(g, s) {
    P.stripes(g, 0, H, '#101b23', '#14222c', 6);
    const v = vals(s), b = bad(s);
    G.forEach((q, i) => {
      const x = GX(i), h = Math.round(GH * Math.min(1, v[i] / q.max)), ly = GY0 - Math.round(GH * q.lim / q.max);
      P.rect(g, x - 1, GY0 - GH - 1, 14, GH + 2, '#0b1220'); P.rect(g, x, GY0 - h, 12, h, b[i] ? '#ef4444' : '#22c55e');
      P.rect(g, x - 3, ly, 18, 1, '#fde047');
    });
    // the gut wall on the right and the candidate trying to cross it
    P.rect(g, 140, 10, 8, 112, '#be6a7d'); for (let y = 12; y < 120; y += 6) P.px(g, 140, y, 8, 1, '#9f4a5e');
    const nb = b.filter(Boolean).length, two = s.t > 6, ready = (s.t > 3 && s.t < 6) || s.t > 9;
    let mx = 124;
    if (ready) { const k = P.ease(Math.min(1, ((two ? s.t - 9 : s.t - 3)) / 1.6)); mx = nb >= 2 ? 124 + Math.sin(k * Math.PI) * 10 : P.lerp(124, 170, k); }
    P.blob(g, mx, 66, 6, 6, nb >= 2 ? '#f87171' : '#a3e635', '#334155');
    if (ready) P.glow(g, 176, 20, 10, nb >= 2 ? '239,68,68' : '34,197,94', 0.6);
  }

  const tags = {
    mw: { ar: 'MW: الحد 500', en: 'MW ≤ 500', x: () => GX(0) + 6, y: () => GY0 - GH * 500 / 800, lx: 20, ly: 124 },
    logp: { ar: 'log P: الحد 5', en: 'log P ≤ 5', x: () => GX(1) + 6, y: () => GY0 - GH * 5 / 8, lx: 52, ly: 124 },
    hbd: { ar: 'HBD: الحد 5', en: 'OH + NH ≤ 5', x: () => GX(2) + 6, y: () => GY0 - GH * 5 / 10, lx: 82, ly: 124 },
    hba: { ar: 'HBA: الحد 10', en: 'N + O ≤ 10', x: () => GX(3) + 6, y: () => GY0 - GH * 10 / 16, lx: 112, ly: 124 },
    gut: { ar: 'جدار الأمعاء', en: 'Gut wall', x: () => 144, y: () => 40, lx: 170, ly: 50 },
    pass: { ar: 'ولا مخالفة: بيمرّ', en: 'No violations: absorbed', x: () => 170, y: () => 66, lx: 160, ly: 100 },
    fail: { ar: 'مخالفتين: امتصاص ضعيف', en: 'Two violations: poor absorption', x: () => 130, y: () => 66, lx: 160, ly: 100 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    ro5: { tab: ['قاعدة الخمسة', 'Rule of 5'], end: 13, focus: false, ev: [
      cap(0, 'ليبينسكي: أربع خواص، وكل حد مضاعفات الخمسة.', 'Lipinski: four properties, every limit a multiple of five.'), [0.4, 'tag', 'mw'], [0.8, 'tag', 'logp'], [1.2, 'tag', 'hbd'], [1.6, 'tag', 'hba'],
      cap(3, 'المرشّح الأول تحت كل الحدود، فبيعبر جدار الأمعاء.', 'The first candidate is under every limit, so it crosses the gut wall.'), [3.2, 'tag', 'gut'], [4.4, 'tag', 'pass'],
      cap(6, 'التاني: الوزن والـ log P فوق الحد.', 'The second: MW and log P are over the limit.'),
      cap(9, 'مخالفتين أو أكتر = احتمال أكتر من 90% إنه الامتصاص ضعيف.', 'Two or more violations: over 90% chance of poor absorption.'), [9.4, 'tag', 'fail'],
      cap(11.4, 'ومخالفة وحدة لحالها مقبولة.', 'One violation on its own is fine.')] },
  };
  S.def('ddlip', { title: 'قاعدة الخمسة لليبينسكي', W, H, order: ['ro5'], scenes, tags, fresh, step, paint });
})();
