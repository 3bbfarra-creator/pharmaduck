/* مشهد «تكيّف الخلايا» (2026-12-05), for the pathology challenge (patho-data.js «Cellular adaptations»):
   hyper   — hypertrophy: same number of cells, each one bigger (heart, skeletal muscle; LVH from high pressure).
   plasia  — hyperplasia: more cells by division, same size (breast in pregnancy, liver regeneration).
   atrophy — smaller cells, less function (disuse, denervation, poor blood supply, ageing).
   meta    — metaplasia: one mature type replaced by another: ciliated columnar → squamous in a smoker's bronchus. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const BM = 104;                                    // basement membrane
  const rowX = (n, w, gap) => { const tot = n * w + (n - 1) * gap; return Array.from({ length: n }, (_, i) => (W - tot) / 2 + i * (w + gap)); };

  const fresh = (key) => {
    const s = P.base({ key, k: 0, smoke: [] });
    if (key === 'plasia') s.cells = rowX(4, 20, 6).map((x) => ({ x, w: 20, born: 1 }));
    if (key === 'meta') s.conv = [0, 0, 0, 0, 0, 0];
    return s;
  };

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'hyper' || s.key === 'atrophy') s.k = P.ease((t - 2) / 5);
    if (s.key === 'plasia') {
      // one cell divides every 1.1 s from t = 2.5 until there are 8
      const want = Math.min(8, 4 + Math.max(0, Math.floor((t - 1.4) / 1.1)));
      while (s.cells.length < want) {
        const i = s.cells.length - 4;                 // which old cell divides: 0,1,2,3 → its new copy sits beside it
        const parent = s.cells.filter((c) => !c.kid)[i];
        const at = s.cells.indexOf(parent);
        s.cells.splice(at + 1, 0, { x: parent.x, w: 2, born: 0, kid: 1 });
      }
      const tx = rowX(s.cells.length, 20, 3);
      s.cells.forEach((c, i) => { c.x += (tx[i] - c.x) * Math.min(1, dt * 4); c.w += (20 - c.w) * Math.min(1, dt * 3); c.born = Math.min(1, c.born + dt * 1.5); });
    }
    if (s.key === 'meta') {
      if (Math.random() < dt * 18) s.smoke.push({ x: P.rnd(-10, 40), y: P.rnd(4, 24), vx: P.rnd(16, 30), vy: P.rnd(-2, 4), life: 0 });
      s.smoke.forEach((m) => { m.life += dt; m.x += m.vx * dt; m.y += m.vy * dt; }); s.smoke = s.smoke.filter((m) => m.life < 7 && m.x < W + 6);
      s.conv = s.conv.map((c, i) => P.ease((t - 3 - i * 0.9) / 1.2));
    }
  }

  function cell(g, x, y, w, h, body, nuc, nr) {
    if (w < 4 || h < 4) { P.rect(g, x, y, w, h, body); return; }
    P.cell(g, x, y, w, h, body, 'rgba(40,10,10,.55)');
    for (let i = 0; i < 3; i += 1) P.px(g, Math.round(x + 2 + (i * 5) % Math.max(1, w - 4)), Math.round(y + 3 + (i * 7) % Math.max(1, h - 6)), 1, 1, 'rgba(0,0,0,.18)');
    P.blob(g, Math.round(x + w / 2), Math.round(y + h * 0.6), nr, nr, nuc, 'rgba(0,0,0,.5)', 'rgba(255,255,255,.35)');
  }

  function paint(g, s) {
    P.stripes(g, 0, BM, '#1d2b2f', '#213237', 6);
    P.rect(g, 0, BM, W, 2, '#94a3b8');
    P.stripes(g, BM + 2, H, '#3b2430', '#42283a', 6);
    const t = s.t;
    if (s.key === 'hyper') {
      const w = P.lerp(16, 34, s.k), h = P.lerp(34, 62, s.k), xs = rowX(4, w, 4);
      xs.forEach((x) => { cell(g, x, BM - h, w, h, '#f87171', '#7f1d1d', Math.round(P.lerp(3, 5, s.k))); for (let y = BM - h + 4; y < BM - 2; y += 4) P.rect(g, x + 2, y, w - 4, 1, 'rgba(127,29,29,.35)'); });
      // the extra workload pushing down
      if (t > 1) for (let i = 0; i < 3; i += 1) { const x = 52 + i * 44, y = 8 + (t * 10 % 8); P.rect(g, x, y, 2, 8, '#fbbf24'); P.rect(g, x - 2, y + 8, 6, 2, '#fbbf24'); }
    } else if (s.key === 'plasia') {
      s.cells.forEach((c) => cell(g, c.x, BM - 40, Math.max(2, c.w), 40, `rgba(251,191,36,${0.4 + c.born * 0.6})`, '#92400e', c.w > 12 ? 3 : 1));
      // a hormone signal falling on the tissue
      for (let i = 0; i < 10; i += 1) P.px(g, (i * 37 + 11) % W, (t * 14 + i * 13) % 50, 2, 2, '#f472b6');
    } else if (s.key === 'atrophy') {
      const w = P.lerp(30, 16, s.k), h = P.lerp(56, 30, s.k), xs = rowX(4, 30, 6);
      xs.forEach((x0) => { const x = x0 + (30 - w) / 2; cell(g, x, BM - h, w, h, '#f2c6a0', '#7c3aed', Math.round(P.lerp(5, 3, s.k)));
        if (s.k > 0.4) { P.disc(g, Math.round(x + w * 0.3), Math.round(BM - h * 0.25), 2, '#a16207'); P.disc(g, Math.round(x + w * 0.7), Math.round(BM - h * 0.3), 1, '#a16207'); } });
      // the blood supply shrinking below
      const vw = Math.round(P.lerp(10, 3, s.k)); P.rect(g, 0, 118 - vw / 2, W, vw, '#b91c1c');
    } else {
      // metaplasia: six columnar ciliated cells turn, one by one, into stacked squamous cells
      const xs = rowX(6, 24, 4);
      xs.forEach((x, i) => {
        const c = s.conv[i];
        if (c < 1) {
          const h = Math.round(56 * (1 - c));
          if (h > 2) {
            cell(g, x, BM - h, 24, h, i % 3 === 1 ? '#c4b5fd' : '#a5f3fc', '#1e3a8a', 3);
            if (i % 3 === 1 && h > 30) P.disc(g, x + 12, BM - h + 12, 6, 'rgba(255,255,255,.75)');            // goblet cell's mucus
            else if (h > 20) for (let j = 0; j < 6; j += 1) P.rect(g, x + 2 + j * 4, BM - h - 4 + Math.round(Math.sin(t * 9 + j) * 1), 1, 4, '#e0f2fe');   // cilia beating
          }
        }
        if (c > 0) for (let L = 0; L < 4; L += 1) {
          const hh = Math.round(7 * c); if (hh < 1) continue;
          P.rect(g, x - 2, BM - (L + 1) * (hh + 1), 28, hh, L === 3 ? '#fde4cf' : '#f5d0b5');
          if (hh > 3) P.rect(g, x + 11, BM - (L + 1) * (hh + 1) + Math.floor(hh / 2), 5, 2, '#9a3412');
        }
      });
      s.smoke.forEach((m) => P.px(g, m.x, m.y, 2, 2, `rgba(148,163,184,${Math.max(0, 0.7 - m.life * 0.1)})`));
    }
  }

  const tags = {
    load: { ar: 'شغل زيادة', en: 'More workload', x: () => 140, y: () => 14, lx: 168, ly: 36 },
    big: { ar: 'نفس العدد، خلايا أكبر', en: 'Same number, bigger cells', x: () => 96, y: () => 60, lx: 96, ly: 116 },
    horm: { ar: 'هرمون أو عامل نمو', en: 'Hormone · growth factor', x: () => 40, y: () => 20, lx: 60, ly: 12 },
    more: { ar: 'خلايا أكتر، نفس الحجم', en: 'More cells, same size', x: () => 96, y: () => 80, lx: 96, ly: 116 },
    small: { ar: 'خلايا أصغر', en: 'Smaller cells', x: () => 96, y: () => 86, lx: 96, ly: 30 },
    blood: { ar: 'تروية أقل', en: 'Less blood supply', x: () => 150, y: () => 118, lx: 150, ly: 126 },
    smoke: { ar: 'دخان', en: 'Smoke', x: () => 30, y: () => 14, lx: 60, ly: 34 },
    cil: { ar: 'عمودية بأهداب', en: 'Ciliated columnar', x: () => 170, y: () => 60, lx: 170, ly: 30 },
    sq: { ar: 'حرشفية طبقات', en: 'Stratified squamous', x: () => 30, y: () => 90, lx: 40, ly: 60 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    hyper: { tab: ['تضخّم', 'Hypertrophy'], end: 9, ev: [
      cap(0, 'خلايا عضلة القلب ما بتنقسم، فلما يزيد عليها الشغل...', 'Heart muscle cells cannot divide, so under extra work...'), [1.2, 'tag', 'load'],
      cap(3, '...كل خلية بتكبر: نفس العدد بس أحجام أكبر (LVH من ارتفاع الضغط).', '...each cell grows: same number, bigger (LVH in hypertension).'), [4, 'tag', 'big']] },
    plasia: { tab: ['فرط تنسّج', 'Hyperplasia'], end: 9, ev: [
      cap(0, 'هرمون أو عامل نمو بيحفّز خلايا بتقدر تنقسم.', 'A hormone or growth factor stimulates cells that can divide.'), [0.8, 'tag', 'horm'],
      cap(2.5, 'الخلايا بتنقسم: العدد بيزيد والحجم نفسه (الثدي بالحمل، تجدد الكبد).', 'They divide: more cells, same size (breast in pregnancy, liver).'), [6.5, 'tag', 'more']] },
    atrophy: { tab: ['ضمور', 'Atrophy'], end: 9, ev: [
      cap(0, 'قلة استخدام، فقد تعصيب، أو تروية أقل...', 'Disuse, denervation or less blood...'), [1.5, 'tag', 'blood'],
      cap(3.5, '...الخلايا بتصغر وبتخفّ وظيفتها، وبتهضم أجزاء منها (autophagy).', '...cells shrink, work less and digest parts of themselves.'), [5, 'tag', 'small']] },
    meta: { tab: ['حؤول', 'Metaplasia'], end: 11, ev: [
      cap(0, 'بطانة القصبات: خلايا عمودية بأهداب وخلايا كأسية.', 'Bronchial lining: ciliated columnar and goblet cells.'), [0.6, 'tag', 'cil'], [1, 'tag', 'smoke'],
      cap(3, 'مع الدخان، بتتبدّل بخلايا حرشفية أقوى بس بدون أهداب ولا مخاط.', 'With smoke they are replaced by tougher squamous cells, no cilia or mucus.'), [6, 'tag', 'sq'],
      cap(8.5, 'خلية ناضجة بنوع ناضج ثاني، وبترجع إذا وقف السبب.', 'One mature type for another; reversible if the cause stops.')] },
  };
  S.def('adapt', { dive: 'body:heart', title: 'تكيّف الخلايا', W, H, order: ['hyper', 'plasia', 'atrophy', 'meta'], scenes, tags, fresh, step, paint });
})();
