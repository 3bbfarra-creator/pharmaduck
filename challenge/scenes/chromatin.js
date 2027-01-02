/* مشهد «التفاف الـ DNA» (2026-12-06), for genetics-data.js (dna, sec 5):
   pack — the double helix (negative phosphates) wraps twice around a core of 8 positive histones = a nucleosome;
          nucleosomes joined by linker DNA = beads on a string; they coil into the 30-nm fiber, then loops, then a
          condensed chromosome (slides 42–47, 52). The camera pulls back at each level. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const fresh = (key) => P.base({ key, lvl: 0, wrap: 0 });

  function step(s) {
    const t = s.t;
    s.wrap = Math.max(0, Math.min(1, (t - 2.2) / 2.4));
    s.lvl = t < 5.5 ? 0 : t < 8.5 ? 1 : t < 11.5 ? 2 : 3;
  }

  // a short stretch of double helix, drawn as two crossing coloured strands with rungs
  function helix(g, x0, x1, y, amp, t) {
    const BC = ['#22c55e', '#ef4444', '#facc15', '#3b82f6'];
    for (let x = x0; x < x1; x += 1) {
      const a = Math.sin((x + t * 10) * 0.32) * amp, b = -a;
      if (x % 3 === 0) P.line(g, x, y + a, x, y + b, BC[(x / 3) % 4 | 0]);
      P.px(g, x, Math.round(y + a), 1, 2, '#e2e8f0'); P.px(g, x, Math.round(y + b), 1, 2, '#94a3b8');
    }
  }
  function histone(g, x, y, r) { P.blob(g, x, y, r, r, '#c084fc', '#6b21a8', '#f5d0fe'); P.px(g, x - 1, y - 1, 1, 3, '#fff'); P.px(g, x - 2, y, 3, 1, '#fff'); }

  function paint(g, s) {
    const t = s.t;
    P.stripes(g, 0, H, '#1a1f35', '#1e2440', 6);
    if (s.lvl === 0) {
      // one nucleosome: helix comes in from the left and wraps the histone core
      histone(g, 96, 66, 16); P.blob(g, 96, 66, 8, 8, '#a855f7', '#6b21a8');
      helix(g, 0, 70, 66, 3, t);
      const n = Math.round(s.wrap * 2 * 120);
      for (let i = 0; i < n; i += 1) { const a = Math.PI + (i / 120) * Math.PI * 2, r = 19 + (i > 120 ? 3 : 0); P.px(g, 96 + Math.cos(a) * r, 66 + Math.sin(a) * r * 0.8 + (i / 120) * 3, 2, 2, i % 6 < 3 ? '#e2e8f0' : '#facc15'); }
      if (s.wrap >= 1) helix(g, 118, W, 72, 3, t);
      // charges
      if (t > 1) { for (let i = 0; i < 5; i += 1) P.px(g, 10 + i * 12, 56, 3, 1, '#60a5fa'); for (let i = 0; i < 4; i += 1) { P.px(g, 86 + i * 7, 46, 3, 1, '#f472b6'); P.px(g, 87 + i * 7, 45, 1, 3, '#f472b6'); } }
    } else if (s.lvl === 1) {
      // beads on a string
      for (let i = 0; i < 6; i += 1) { const x = 18 + i * 31; histone(g, x, 66, 8); P.ring(g, x, 66, 10, '#e2e8f0'); if (i < 5) P.line(g, x + 10, 66, x + 21, 66 + Math.sin(i + t) * 2, '#e2e8f0'); }
    } else if (s.lvl === 2) {
      // the 30-nm fiber: beads stacked in a coil
      for (let i = 0; i < 26; i += 1) { const x = 20 + i * 6, y = 66 + Math.sin(i * 0.9 + t * 0.6) * 12; P.blob(g, x, y, 5, 5, '#c084fc', '#6b21a8', '#f5d0fe'); }
    } else {
      // loops and the condensed chromosome
      const k = Math.min(1, (t - 11.5) / 1.5);
      for (let i = 0; i < 8; i += 1) { const y = 22 + i * 11; P.blob(g, 82, y, Math.round(8 + 4 * k), 6, '#a855f7', '#581c87', '#e9d5ff'); P.blob(g, 110, y, Math.round(8 + 4 * k), 6, '#a855f7', '#581c87', '#e9d5ff'); }
      P.rect(g, 90, 60, 12, 6, '#581c87');
      P.glow(g, 96, 63, 40, '216,180,254', 0.15 * k);
    }
  }

  const tags = {
    dna: { ar: 'حلزون: الفوسفات سالب', en: 'Helix: negative phosphates', x: () => 30, y: () => 64, lx: 40, ly: 30 },
    his: { ar: '8 هستونات موجبة', en: '8 positive histones', x: () => 96, y: () => 66, lx: 96, ly: 112 },
    nuc: { ar: 'لفّتين = نيوكليوسوم', en: 'Two turns = nucleosome', x: () => 116, y: () => 58, lx: 150, ly: 30 },
    beads: { ar: 'خرز على خيط', en: 'Beads on a string', x: () => 80, y: () => 66, lx: 96, ly: 30 },
    link: { ar: 'Linker DNA', en: 'between beads', x: () => 64, y: () => 66, lx: 50, ly: 104 },
    fib: { ar: 'ليف 30 نانومتر', en: '30-nm fiber', x: () => 96, y: () => 66, lx: 96, ly: 104 },
    chr: { ar: 'كروموسوم مكثّف', en: 'Condensed chromosome', x: () => 110, y: () => 40, lx: 156, ly: 24 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    pack: { tab: ['من الحلزون للكروموسوم', 'From helix to chromosome'], end: 15, ev: [
      cap(0, 'الـ DNA أطول من الخلية بآلاف المرّات؛ لازم ينطوي.', 'DNA is thousands of times longer than the cell; it must fold.'), [0.4, 'tag', 'dna'], [1.4, 'tag', 'his'],
      cap(2.4, 'السالب بينجذب للموجب: الـ DNA بيلتفّ مرّتين حول الهستونات.', 'Negative attracts positive: DNA wraps twice around the histones.'), [4, 'tag', 'nuc'],
      cap(5.6, 'نيوكليوسومات بينها DNA رابط: خرز على خيط.', 'Nucleosomes joined by linker DNA: beads on a string.'), [5.8, 'tag', 'beads'], [6.8, 'tag', 'link'],
      cap(8.6, 'الخرز بيلتفّ على حاله: ليف 30 نانومتر.', 'The beads coil up: the 30-nm fiber.'), [8.8, 'tag', 'fib'],
      cap(11.6, 'حلقات وروزيتات، لحد الكروموسوم وقت الانقسام. وبالبكتيريا الـ DNA عاري.', 'Loops and rosettes, up to the mitotic chromosome. Bacterial DNA is naked.'), [12, 'tag', 'chr']] },
  };
  S.def('chromatin', { dive: 'body:skin', title: 'التفاف الـ DNA', W, H, order: ['pack'], scenes, tags, fresh, step, paint });
})();
