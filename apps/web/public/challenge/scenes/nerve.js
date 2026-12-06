/* مشهد «السيالة العصبية» (2026-12-05):
   ap   — جهد الفعل بنقطة وحدة من الغشاء: الراحة حوالي −70 mV (مضخة Na⁺/K⁺)، قنوات Na⁺ بتفتح فالصوديوم بيدخل (إزالة
          استقطاب)، وبعدين قنوات K⁺ بتفتح فالبوتاسيوم بيطلع (إعادة استقطاب)، مع فرط استقطاب بسيط. كل أو لا شيء.
   salt — التوصيل القفزي: بالمحور المغلّف بالمايلين الإشارة بتقفز من عقدة رانفييه للتانية، فبتوصل أسرع بكتير من
          المحور بدون مايلين. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MEM = 40, GX = 12, GY = 66, GW = 172, GH = 56;
  const fresh = (key) => P.base({ key, v: -70, pts: [], na: Array.from({ length: 16 }, () => ({ x: P.rnd(4, W - 4), y: P.rnd(6, MEM - 6), in: 0 })), k: Array.from({ length: 12 }, () => ({ x: P.rnd(4, W - 4), y: P.rnd(MEM + 8, 60), out: 0 })), naOpen: 0, kOpen: 0, u: 0, m: 0, done: [0, 0] });
  // the voltage at time t: rest → threshold → +30 → −80 → rest
  const vAt = (t) => { if (t < 2.5) return -70; if (t < 3) return P.lerp(-70, -55, (t - 2.5) / 0.5); if (t < 3.6) return P.lerp(-55, 30, P.ease((t - 3) / 0.6)); if (t < 5) return P.lerp(30, -80, P.ease((t - 3.6) / 1.4)); if (t < 6.5) return P.lerp(-80, -70, (t - 5) / 1.5); return -70; };
  function step(s, dt) {
    if (s.key === 'ap') {
      s.v = vAt(s.t); s.pts.push([s.t, s.v]);
      s.naOpen = s.t > 2.9 && s.t < 3.8 ? 1 : 0; s.kOpen = s.t > 3.6 && s.t < 5.4 ? 1 : 0;
      s.na.forEach((n) => { if (s.naOpen && !n.in && Math.abs(n.x - 70) < 40 && Math.random() < dt * 3) n.in = 1; if (n.in) { n.x += (70 - n.x) * dt * 3; n.y += (MEM + 14 - n.y) * dt * 3; } });
      s.k.forEach((q) => { if (s.kOpen && !q.out && Math.abs(q.x - 126) < 50 && Math.random() < dt * 2.5) q.out = 1; if (q.out) { q.x += (126 - q.x) * dt * 3; q.y += (MEM - 16 - q.y) * dt * 3; } });
    } else {
      if (s.t > 1) { s.u = Math.min(1, s.u + dt * 0.09); s.m = Math.min(1, s.m + dt * 0.32); }
      [s.u, s.m].forEach((x, i) => { if (x >= 1 && !s.done[i]) s.done[i] = s.t; });
    }
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#12161f', '#141924', 6);
    if (s.key === 'ap') {
      P.rect(g, 0, 0, W, MEM, '#10263a'); P.rect(g, 0, MEM + 6, W, 20, '#2a1d33');
      for (let x = 0; x < W; x += 4) { P.rect(g, x, MEM, 3, 3, '#f2c6a0'); P.rect(g, x, MEM + 3, 3, 3, '#d99c76'); }
      // channels: Na⁺ (orange) at 70, K⁺ (green) at 126, the pump at 30
      const ch = (x, c, open) => { P.rect(g, x - 5, MEM - 2, 4, 10, c); P.rect(g, x + 2, MEM - 2, 4, 10, c); if (!open) P.rect(g, x - 1, MEM - 2, 3, 10, c); };
      ch(70, '#fb923c', s.naOpen); ch(126, '#4ade80', s.kOpen);
      P.blob(g, 30, MEM + 3, 5, 5, '#a78bfa', 'rgba(0,0,0,.5)');
      s.na.forEach((n) => P.disc(g, n.x, n.y, 1, '#fdba74'));
      s.k.forEach((q) => P.disc(g, q.x, q.y, 1, '#86efac'));
      // graph
      const ty = (v) => GY + GH - 2 - ((v + 90) / 130) * (GH - 4), tx = (t) => GX + (t / 8) * GW;
      P.rect(g, GX, GY, 1, GH, '#94a3b8');
      for (let x = GX; x < GX + GW; x += 4) { P.px(g, x, ty(-70), 2, 1, '#64748b'); P.px(g, x, ty(-55), 1, 1, '#f59e0b'); P.px(g, x, ty(0), 1, 1, '#334155'); }
      for (let i = 1; i < s.pts.length; i += 1) P.line(g, tx(s.pts[i - 1][0]), ty(s.pts[i - 1][1]), tx(s.pts[i][0]), ty(s.pts[i][1]), '#facc15');
      return;
    }
    // two axons racing
    const axon = (y, myel, k) => {
      P.rect(g, 10, y - 3, 176, 6, '#fde68a33');
      if (myel) for (let x = 14; x < 182; x += 28) P.rect(g, x, y - 7, 22, 14, '#e5e7eb');           // myelin, nodes between
      const head = 10 + 176 * k;
      if (myel) { const node = Math.min(186, 10 + Math.floor((head - 10) / 28) * 28 + 2); P.blob(g, node, y, 4, 4, '#facc15', 'rgba(0,0,0,.5)'); P.ring(g, node, y, 7, '#fde047'); }
      else { for (let x = Math.max(10, head - 16); x < head; x += 1) P.px(g, x, y - 2, 1, 4, `rgba(250,204,21,${((x - head + 16) / 16).toFixed(2)})`); }
    };
    axon(40, 0, s.u); axon(92, 1, s.m);
    P.rect(g, 4, 30, 4, 20, '#cbd5e1'); P.rect(g, 4, 82, 4, 20, '#cbd5e1');
  }
  const tags = {
    out: { ar: 'برّا الخلية', en: 'Outside', always: ['ap'], x: () => 170, y: () => 10 },
    inn: { ar: 'جوّا', en: 'Inside', always: ['ap'], x: () => 170, y: () => 58 },
    rest: { ar: 'راحة −70 mV', en: 'Resting potential', x: () => 30, y: () => MEM + 3, lx: 30, ly: 26 },
    na: { ar: 'Na⁺ بيدخل', en: 'Depolarisation', x: () => 70, y: () => MEM, lx: 70, ly: 24 },
    k: { ar: 'K⁺ بيطلع', en: 'Repolarisation', x: () => 126, y: () => MEM, lx: 126, ly: 24 },
    thr: { ar: 'العتبة', en: 'Threshold (all-or-none)', x: () => GX + (2.9 / 8) * GW, y: () => GY + GH - 2 - ((-55 + 90) / 130) * (GH - 4), lx: 50, ly: 120 },
    hyp: { ar: 'فرط استقطاب', en: 'Hyperpolarisation', x: () => GX + (5 / 8) * GW, y: () => GY + GH - 4, lx: 150, ly: 120 },
    un: { ar: 'بدون مايلين: بطيء', en: 'Unmyelinated — continuous', always: ['salt'], x: () => 96, y: () => 24 },
    my: { ar: 'بمايلين: بيقفز بين العقد', en: 'Myelinated — saltatory', always: ['salt'], x: () => 96, y: () => 76 },
    node: { ar: 'عقدة رانفييه', en: 'Node of Ranvier', x: () => 38, y: () => 92, lx: 40, ly: 124 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    ap: { tab: ['جهد الفعل', 'Action potential'], end: 8, ev: [cap(0, 'بالراحة الغشاء حوالي −70 mV، والمضخة بتحافظ على الفرق.', 'At rest the membrane sits near −70 mV, kept by the Na⁺/K⁺ pump.'), [0.3, 'tag', 'rest'],
      cap(2.5, 'إذا وصل المنبّه للعتبة، قنوات الصوديوم بتفتح…', 'If a stimulus reaches threshold, Na⁺ channels open…'), [2.8, 'tag', 'thr'],
      cap(3.2, '…الصوديوم بيدخل والجهد بيطلع لفوق الصفر: إزالة استقطاب.', '…Na⁺ rushes in: depolarisation.'), [3.2, 'tag', 'na'],
      cap(4, 'قنوات البوتاسيوم بتفتح والبوتاسيوم بيطلع: إعادة استقطاب.', 'K⁺ channels open, K⁺ leaves: repolarisation.'), [4, 'tag', 'k'],
      cap(5.2, 'بينزل شوي تحت الراحة، وبعدين بيرجع. وهو كل أو لا شيء.', 'A brief undershoot, then rest. It is all-or-none.'), [5.2, 'tag', 'hyp']] },
    salt: { tab: ['التوصيل القفزي', 'Saltatory conduction'], end: 13, ev: [cap(0, 'نفس المنبّه على محورين: واحد بدون مايلين وواحد بمايلين.', 'The same stimulus on two axons: without and with myelin.'),
      cap(2.5, 'المايلين عازل، فالإشارة بتقفز من عقدة لعقدة…', 'Myelin insulates, so the signal jumps node to node…'), [2.5, 'tag', 'node'],
      cap(5, '…فبتوصل أسرع بكتير. المايلين بالـ CNS من الخلايا قليلة التغصّنات، وبالـ PNS من خلايا شوان.', '…far faster. Myelin: oligodendrocytes (CNS), Schwann cells (PNS).')] },
  };
  S.def('nerve', { dive: 'body:nerve', title: 'السيالة العصبية', W, H, order: ['ap', 'salt'], scenes, tags, fresh, step, paint,
    badge: (s) => (s.key === 'ap' ? `${Math.round(s.v)} mV` : '') });
})();
