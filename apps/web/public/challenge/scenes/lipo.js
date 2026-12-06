/* مشهد «البروتينات الدهنية» (2026-12-05): شعيرة دموية بالنص، فوقها الأمعاء أو الكبد، وتحتها خلايا الدهن والعضل.
   الأصفر = TAG، والبرتقالي = كوليسترول:
   chylo — الكايلومايكرون (B-48) من الأمعاء، بياخد C-II من HDL، وLpL على جدار الشعيرة بيكسّر الـ TAG لأحماض دهنية
           بتدخل الدهن والعضل؛ الباقي (بقايا غنية بالكوليسترول) بيروح للكبد بـ apo-E.
   ldl   — VLDL (B-100) من الكبد بيفضى من الـ TAG بنفس الطريقة ← IDL ← LDL (أغلبه كوليسترول)، والـ LDL بيرتبط بمستقبله
           (B-100) بالحفر المغلّفة وبيدخل الخلية؛ زيادته بتترسّب بجدار الشريان.
   hdl   — HDL صغير بيلمّ الكوليسترول الزايد من الأنسجة (LCAT بيأستره) وبيرجّعه للكبد: النقل العكسي، لهيك «الجيد». */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const VT = 46, VB = 80;                                  // the capillary
  const LPL = [70, 104, 138];
  const fresh = (key) => {
    const s = P.base({ key, p: null, fa: [], ch: [], c2: 0, inCell: 0 });
    if (key === 'chylo') s.p = { x: -10, y: 63, tag: 1, cho: 0.25 };
    if (key === 'ldl') s.p = { x: 30, y: 30, tag: 1, cho: 0.35, out: 0 };
    if (key === 'hdl') { s.p = { x: 160, y: 63, tag: 0, cho: 0.1 }; s.ch = Array.from({ length: 8 }, (_, i) => ({ x: 40 + i * 6, y: 104 + (i % 2) * 6, on: 0 })); }
    return s;
  };
  function step(s, dt) {
    const p = s.p, k = s.key;
    if (k === 'chylo') {
      if (s.t > 1 && s.t < 3) s.c2 = Math.min(1, s.c2 + dt);                      // C-II from HDL
      p.x += (s.t < 3 ? 14 : s.t < 10 ? 12 : 18) * dt;
      if (s.c2 >= 1 && LPL.some((x) => Math.abs(x - p.x) < 8) && p.tag > 0.12) { p.tag -= dt * 0.25; if (Math.random() < dt * 14) s.fa.push({ x: p.x + P.rnd(-4, 4), y: VB - 2, vy: P.rnd(14, 22) }); }
      if (p.x > 150) { p.y = Math.max(16, p.y - 20 * dt); }                       // remnant up to the liver
    } else if (k === 'ldl') {
      if (s.t < 2) { p.y += (63 - p.y) * dt * 1.5; p.x += 6 * dt; } else p.x += (s.t < 9.5 ? 11 : 9) * dt;
      if (LPL.some((x) => Math.abs(x - p.x) < 8) && p.tag > 0.1) { p.tag -= dt * 0.22; if (Math.random() < dt * 12) s.fa.push({ x: p.x + P.rnd(-4, 4), y: VB - 2, vy: P.rnd(14, 22) }); }
      if (p.x > 160) { p.y = Math.min(VB + 18, p.y + 12 * dt); if (p.y >= VB + 18) s.inCell = Math.min(1, s.inCell + dt * 0.6); }
    } else {
      if (s.t > 1.5 && s.t < 9) { p.x += (60 - p.x) * dt * 0.6; }
      s.ch.forEach((c, i) => { if (s.t > 3 + i * 0.5) { c.on = 1; c.x += (p.x - c.x) * dt * 2; c.y += (p.y - c.y) * dt * 2; if (Math.abs(c.y - p.y) < 2) { c.on = 2; p.cho = Math.min(0.9, p.cho + 0.1); } } });
      s.ch = s.ch.filter((c) => c.on < 2);
      if (s.t > 9) { p.x += 20 * dt; if (p.x > 160) p.y = Math.max(16, p.y - 16 * dt); }
    }
    s.fa.forEach((f) => { f.y += f.vy * dt; if (f.y > 118) f.vy = 0; }); s.fa = s.fa.slice(-40);
  }
  function particle(g, p, rMax, extra) {
    const r = Math.max(3, Math.round(rMax * (0.35 + 0.65 * (p.tag + p.cho * 0.6))));
    P.disc(g, p.x, p.y, r + 1, '#e2e8f0');
    P.disc(g, p.x, p.y, r, p.tag > p.cho ? '#facc15' : '#fb923c');
    if (p.tag > 0.2 && p.cho > 0) P.disc(g, p.x + 1, p.y + 1, Math.max(1, Math.round(r * p.cho)), '#fb923c');
    if (extra) extra(r);
  }
  function paint(g, s) {
    const k = s.key, p = s.p;
    P.stripes(g, 0, VT - 3, '#1d1a2e', '#211d33', 6); P.stripes(g, VB + 3, H, '#2a2216', '#2f2618', 6);
    P.rect(g, 0, VT - 3, W, 3, '#e8a1a1'); P.rect(g, 0, VB, W, 3, '#e8a1a1');
    P.stripes(g, VT, VB, '#5b1220', '#651526', 6);
    // organs: intestine (left top) in chylo, liver (top right) everywhere
    if (k === 'chylo') { for (let x = 4; x < 60; x += 12) P.rect(g, x, 10, 8, 26, '#f9a8d4'); }
    if (k === 'ldl') P.rect(g, 6, 6, 50, 32, '#7f1d1d');
    P.rect(g, 140, 4, 46, 30, '#7f1d1d'); P.rect(g, 142, 6, 42, 26, '#991b1b');
    // tissue cells below; an LDL-receptor cell on the right in the ldl tab
    for (let x = 8; x < (k === 'ldl' ? 150 : W); x += 34) { P.rect(g, x, VB + 10, 28, 24, '#fde68a33'); P.blob(g, x + 14, VB + 22, 7, 7, '#fde68a66', 'rgba(0,0,0,.5)'); }
    if (k === 'ldl') { P.rect(g, 152, VB + 8, 38, 30, '#334155'); for (let x = 156; x < 188; x += 8) P.rect(g, x, VB + 8, 3, 4, '#a78bfa'); if (s.inCell) P.disc(g, 170, VB + 24, Math.round(2 + 3 * s.inCell), '#fb923c'); }
    if (k !== 'hdl') LPL.forEach((x) => { P.rect(g, x - 4, VB - 3, 9, 3, '#22d3ee'); P.px(g, x - 1, VB - 5, 3, 2, '#22d3ee'); });
    s.fa.forEach((f) => P.rect(g, f.x, f.y, 1, 3, '#fde047'));
    s.ch.forEach((c) => P.disc(g, c.x, c.y, 1, '#fb923c'));
    if (p) particle(g, p, k === 'chylo' ? 12 : k === 'ldl' ? 9 : 6, (r) => {
      if (k === 'chylo' && s.c2 > 0) P.disc(g, p.x - r, p.y - r + 2, 2, '#4ade80');
      if (k === 'hdl') P.ring(g, p.x, p.y, r + 2, '#60a5fa');
    });
  }
  const tags = {
    gut: { ar: 'الأمعاء', en: 'Intestine', always: ['chylo'], x: () => 30, y: () => 24 },
    liver: { ar: 'الكبد', en: 'Liver', always: true, x: () => 163, y: () => 20 },
    liver2: { ar: 'الكبد', en: 'Liver', always: ['ldl'], x: () => 31, y: () => 22 },
    lpl: { ar: 'LpL على جدار الشعيرة', en: 'Lipoprotein lipase', x: () => LPL[0], y: () => VB - 3, lx: 60, ly: 100 },
    chy: { ar: 'كايلومايكرون: TAG من الأكل', en: 'Chylomicron (B-48)', x: (s) => s.p.x, y: (s) => s.p.y, lx: 70, ly: 40 },
    c2: { ar: 'C-II من HDL بيشغّل LpL', en: 'apo C-II activates LpL', x: (s) => s.p.x - 10, y: (s) => s.p.y - 8, lx: 90, ly: 22 },
    fa: { ar: 'أحماض دهنية للدهن والعضل', en: 'FFA → adipose & muscle', x: () => LPL[1], y: () => VB + 12, lx: 110, ly: 128 },
    rem: { ar: 'البقايا للكبد (apo-E)', en: 'Remnant → liver', x: (s) => s.p.x, y: (s) => s.p.y, lx: 110, ly: 22 },
    vldl: { ar: 'VLDL: TAG من الكبد', en: 'VLDL (B-100)', x: (s) => s.p.x, y: (s) => s.p.y, lx: 90, ly: 22 },
    idl: { ar: 'صار IDL ثم LDL', en: 'VLDL → IDL → LDL', x: (s) => s.p.x, y: (s) => s.p.y, lx: 100, ly: 22 },
    rec: { ar: 'مستقبل LDL بيدخّله', en: 'LDL receptor (B-100)', x: () => 170, y: () => VB + 9, lx: 120, ly: 124 },
    hdl: { ar: 'HDL', en: 'apo A-I', x: (s) => s.p.x, y: (s) => s.p.y, lx: 120, ly: 98 },
    pick: { ar: 'بيلمّ الكوليسترول (LCAT)', en: 'Picks up cholesterol', x: () => 60, y: () => 100, lx: 40, ly: 40 },
    back: { ar: 'وبيرجّعه للكبد', en: 'Reverse transport', x: (s) => s.p.x, y: (s) => s.p.y, lx: 110, ly: 40 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    chylo: { tab: ['كايلومايكرون', 'Chylomicron'], end: 15, ev: [cap(0, 'الكايلومايكرون بيطلع من الأمعاء محمّل TAG من الأكل.', 'Chylomicrons leave the gut loaded with dietary TAG.'), [1, 'tag', 'chy'],
      cap(2, 'بياخد C-II من HDL…', 'It picks up apo C-II from HDL…'), [2.2, 'tag', 'c2'],
      cap(4.5, '…فـ LpL على جدار الشعيرة بيكسّر الـ TAG، والأحماض الدهنية بتدخل الدهن والعضل.', '…so LpL on the capillary wall frees fatty acids into fat and muscle.'), [4.5, 'tag', 'lpl'], [6.5, 'tag', 'fa'],
      cap(10.5, 'الباقي صغير وغني بالكوليسترول، وبيروح للكبد.', 'The small cholesterol-rich remnant goes to the liver.'), [11, 'tag', 'rem']] },
    ldl: { tab: ['VLDL ← LDL', 'VLDL → LDL'], end: 16, ev: [cap(0, 'الكبد بيبعت VLDL: TAG صنعه هو.', 'The liver sends out VLDL with the TAG it made.'), [1, 'tag', 'vldl'],
      cap(4, 'LpL بيفضّيه من الـ TAG شوي شوي…', 'LpL empties its TAG step by step…'), [4, 'tag', 'lpl'],
      cap(8, '…فبيصير IDL ثم LDL، وأغلبه كوليسترول.', '…→ IDL → LDL, mostly cholesterol.'), [8.5, 'tag', 'idl'],
      cap(11.5, 'B-100 بيرتبط بمستقبل LDL، والخلية بتبلعه؛ زيادته بتترسّب بالشرايين.', 'B-100 binds the LDL receptor → endocytosis; excess LDL clogs arteries.'), [12, 'tag', 'rec']] },
    hdl: { tab: ['HDL', 'HDL'], end: 15, ev: [cap(0, 'HDL صغير، وبروتينه الأساسي A-I.', 'HDL starts small; its main protein is A-I.'), [0.5, 'tag', 'hdl'],
      cap(3, 'بيلمّ الكوليسترول الزايد من الأنسجة، وLCAT بيأستره جوّاه.', 'It collects excess tissue cholesterol; LCAT esterifies it.'), [3.5, 'tag', 'pick'],
      cap(9.5, 'وبيرجّعه للكبد ليطلع بالصفرا: النقل العكسي، لهيك «الكوليسترول الجيد».', 'It carries it back to the liver — reverse transport, the “good” cholesterol.'), [10.5, 'tag', 'back']] },
  };
  S.def('lipo', { dive: 'body:vessel', title: 'البروتينات الدهنية', W, H, order: ['chylo', 'ldl', 'hdl'], scenes, tags, fresh, step, paint,
    badge: (s) => { if (!s.p) return ''; const t = s.p.tag / (s.p.tag + s.p.cho); return `TAG ${Math.round(t * 100)}%  CHOL ${100 - Math.round(t * 100)}%`; } });
})();
