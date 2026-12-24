/* مشهد «البخاخ وحجم الحبيبات» (2026-12-05): نفس النفَس، وحبيبات بأحجام مختلفة، وكل حجم بيوقف بمكان:
   > 10 µm بالفم والحلق (بتنبلع) · 5–10 µm بالقصبات الكبيرة (بتصطدم بالجدار) · 1–5 µm بتوصل للقصيبات والحويصلات
   (المجاري السفلى، الحجم المطلوب) · < 1 µm أغلبها بتطلع مع الزفير. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  // the airway as a path: mouth → throat → trachea → bronchus → bronchiole → alveolus
  const PATH = [[10, 18], [34, 18], [44, 30], [52, 50], [60, 70], [84, 84], [112, 94], [140, 102], [166, 108]];
  const STOP = { big: 0.22, mid: 0.52, fine: 0.97, tiny: 0.97 };
  const SIZE = { big: 4, mid: 3, fine: 2, tiny: 1 };
  const COL = { big: '#f87171', mid: '#fb923c', fine: '#4ade80', tiny: '#93c5fd' };
  const L = []; let tot = 0; PATH.forEach((p, i) => { if (i) tot += Math.hypot(p[0] - PATH[i - 1][0], p[1] - PATH[i - 1][1]); L.push(tot); });
  const at = (u) => { const d = u * tot; let i = 1; while (i < L.length - 1 && L[i] < d) i += 1; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [PATH[i - 1][0] + (PATH[i][0] - PATH[i - 1][0]) * k, PATH[i - 1][1] + (PATH[i][1] - PATH[i - 1][1]) * k]; };
  const width = (u) => Math.round(P.lerp(10, 3, u));     // the airways narrow towards the alveoli
  const ONLY = { all: null, big: 'big', mid: 'mid', fine: 'fine' };
  const fresh = (key) => P.base({ key, p: [], puff: 0, stuck: { big: 0, mid: 0, fine: 0, tiny: 0 } });
  function puff(s) {
    const only = ONLY[s.key];
    for (let i = 0; i < 24; i += 1) {
      const k = only || ['big', 'mid', 'fine', 'tiny'][i % 4];
      s.p.push({ k, u: 0, off: P.rnd(-1, 1), v: P.rnd(0.18, 0.24), st: 'go', out: 0 });
    }
  }
  function step(s, dt) {
    s.puff -= dt; if (s.puff <= 0 && s.t < 9) { s.puff = 3; puff(s); }
    s.p.forEach((q) => {
      if (q.st === 'go') {
        q.u += q.v * dt;
        // tiny ones mostly ride out with the breath; the others stop where their size takes them
        if (q.k === 'tiny' && q.u > 0.9) { q.st = Math.random() < 0.8 ? 'exh' : 'stuck'; }
        else if (q.u >= STOP[q.k] + q.off * 0.03) { q.st = 'stuck'; s.stuck[q.k] += 1; }
      } else if (q.st === 'exh') { q.u -= 0.35 * dt; if (q.u <= 0) q.gone = 1; }
    });
    s.p = s.p.filter((q) => !q.gone).slice(-160);
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#2a1622', '#30192a', 6);
    for (let i = 0; i <= 60; i += 1) { const u = i / 60, [x, y] = at(u), w = width(u); P.disc(g, x, y, w + 2, '#e8a1a1'); }
    for (let i = 0; i <= 60; i += 1) { const u = i / 60, [x, y] = at(u), w = width(u); P.disc(g, x, y, w, '#4a0f1a'); }
    // alveoli bunch at the end
    [[170, 104], [176, 110], [168, 114], [178, 102]].forEach(([x, y]) => { P.blob(g, x, y, 5, 5, '#e8a1a1', 'rgba(0,0,0,.5)'); P.blob(g, x, y, 3, 3, '#7f1d1d', 'rgba(0,0,0,.5)'); });
    // the inhaler at the mouth
    P.rect(g, 0, 10, 8, 16, '#94a3b8'); P.rect(g, 2, 2, 5, 9, '#64748b');
    s.p.forEach((q) => { const [x, y] = at(Math.min(1, q.u)), w = width(Math.min(1, q.u)); P.disc(g, x, y + q.off * (w - SIZE[q.k]) * 0.8, SIZE[q.k] > 2 ? SIZE[q.k] - 2 : 0, COL[q.k]); if (SIZE[q.k] <= 2) P.px(g, x, y + q.off * 3, SIZE[q.k], SIZE[q.k], COL[q.k]); });
    // legend dots
    [['big', 8], ['mid', 22], ['fine', 36], ['tiny', 50]].forEach(([k, x]) => P.disc(g, 120 + x, 14, Math.max(1, SIZE[k] - 1), COL[k]));
  }
  const tags = {
    big: { ar: 'أكبر من 10 µm', en: '> 10 µm · throat', x: () => at(0.22)[0], y: () => at(0.22)[1], lx: 22, ly: 64 },
    mid: { ar: '5–10 µm', en: 'large airways', x: () => at(0.52)[0], y: () => at(0.52)[1], lx: 60, ly: 116 },
    fine: { ar: '1–5 µm: المطلوب', en: 'reach the lower airways', x: () => at(0.96)[0], y: () => at(0.96)[1], lx: 120, ly: 70 },
    tiny: { ar: 'أصغر من 1 µm', en: 'mostly breathed out', x: () => 30, y: () => 18, lx: 70, ly: 12 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    all: { tab: ['كل الأحجام', 'All sizes'], end: 12, ev: [cap(0, 'نفس البخة فيها حبيبات بأحجام مختلفة، وكل حجم بيوقف بمكان.', 'One puff, many sizes; each size stops somewhere else.'),
      cap(3, 'الكبيرة بتصطدم بالحلق، والمتوسطة بالقصبات الكبيرة.', 'Big ones hit the throat; medium ones the large airways.'), [3, 'tag', 'big'], [4.5, 'tag', 'mid'],
      cap(7, '1 لـ 5 µm بتوصل للمجاري السفلى، والأصغر من 1 µm بتطلع مع الزفير.', '1–5 µm reach the lower airways; < 1 µm is mostly exhaled.'), [7, 'tag', 'fine'], [9, 'tag', 'tiny']] },
    big: { tab: ['> 10 µm', 'Too big'], end: 8, ev: [cap(0, 'حبيبات كبيرة: بتوقف بالفم والحلق وبتنبلع، فبتعمل آثار جانبية.', 'Too big: they land in the mouth and throat and are swallowed.'), [2, 'tag', 'big']] },
    mid: { tab: ['5–10 µm', 'Medium'], end: 8, ev: [cap(0, 'متوسطة: بتصطدم بجدار القصبات الكبيرة.', 'Medium: they impact in the large airways.'), [3, 'tag', 'mid']] },
    fine: { tab: ['1–5 µm', 'Just right'], end: 9, ev: [cap(0, 'هاد الحجم المطلوب: بيوصل للقصيبات والحويصلات.', 'Just right: they reach the bronchioles and alveoli.'), [4.5, 'tag', 'fine'],
      cap(5, 'عشان هيك بنطحن الدواء ونضبط حجم الحبيبات بالبخاخ.', 'That’s why inhaler drugs are milled to this size.')] },
  };
  S.def('inhaler', { dive: 'inhaler', title: 'البخاخ وحجم الحبيبات', W, H, order: ['all', 'big', 'mid', 'fine'], scenes, tags, fresh, step, paint });
})();
