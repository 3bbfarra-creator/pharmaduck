/* مشهد «الـ RNA interference» (2026-12-06), for genetics-data.js (extra, sec 1 — not from the course slides):
   rnai — a long double-stranded RNA enters, Dicer cuts it into ~21-nt siRNAs, one strand is loaded into RISC (the
          other is discarded), RISC finds the fully complementary mRNA and cuts it, so that gene is silenced. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const MY = 100;
  const fresh = (key) => P.base({ key, inn: 0, cut: 0, load: 0, find: 0, slice: 0 });

  function step(s) {
    const t = s.t;
    s.inn = clamp(t / 1.6); s.cut = clamp((t - 2.4) / 1.4); s.load = clamp((t - 4.6) / 1.4); s.find = clamp((t - 6.6) / 1.8); s.slice = clamp((t - 8.8) / 1.6);
  }

  function ds(g, x, y, len, t) {
    for (let i = 0; i < len; i += 2) { P.px(g, x + i, y + Math.round(Math.sin((x + i) * 0.4 + t) * 1), 2, 1, '#fb923c'); P.px(g, x + i, y + 4 + Math.round(Math.sin((x + i) * 0.4 + t) * 1), 2, 1, '#f472b6'); if (i % 4 === 0) P.px(g, x + i, y + 1, 1, 3, '#fde68a'); }
  }

  function paint(g, s) {
    const t = s.t;
    P.stripes(g, 0, H, '#172028', '#1a252e', 6);
    // the target mRNA, with a ribosome waiting
    const gap = s.slice * 16;
    for (let x = 8; x < 184; x += 2) { const left = x < 96; P.px(g, x + (left ? -gap : gap) * (s.slice > 0 ? 1 : 0), MY, 2, 2, '#fb923c'); }
    P.blob(g, 30 - gap, MY - 7, 8, 6, 'rgba(129,140,248,.8)', '#3730a3');
    // long dsRNA arriving, then cut by Dicer
    if (s.cut < 1) { const x = P.lerp(-80, 20, s.inn); ds(g, x, 28, 80, t); }
    if (s.inn >= 1 && s.cut < 1) { P.blob(g, 20 + s.cut * 80, 30, 8, 8, '#34d399', '#065f46'); P.line(g, 20 + s.cut * 80 - 3, 22, 20 + s.cut * 80 + 3, 38, '#fff'); }
    if (s.cut >= 1) for (let i = 0; i < 4; i += 1) { if (i === 1 && s.load > 0) continue; ds(g, 14 + i * 22 + i * 4, 28 + (i % 2) * 6, 18, t); }
    // one siRNA into RISC; the passenger strand floats off
    if (s.load > 0) {
      const rx = P.lerp(50, 96, s.find), ry = P.lerp(54, MY - 10, s.find);
      P.blob(g, rx, ry, 14, 8, '#60a5fa', '#1e3a8a', '#dbeafe');
      for (let i = 0; i < 18; i += 2) P.px(g, rx - 9 + i, ry + 4, 2, 1, '#f472b6');
      if (s.load < 1) for (let i = 0; i < 18; i += 2) P.px(g, 46 + i + s.load * 40, 40 - s.load * 30, 2, 1, '#fb923c');
      if (s.slice > 0 && s.slice < 0.4) P.glow(g, 96, MY, 12, '255,255,255', 0.7);
    }
  }

  const tags = {
    ds: { ar: 'RNA مزدوج السلسلة', en: 'Double-stranded RNA', x: () => 40, y: () => 30, lx: 50, ly: 12 },
    dicer: { ar: 'Dicer بيقصّه', en: 'Dicer cuts it', x: (s) => 20 + s.cut * 80, y: () => 30, lx: 130, ly: 14 },
    si: { ar: 'siRNA ~21 نيوكليوتيد', en: 'siRNA, ~21 nt', x: () => 70, y: () => 34, lx: 150, ly: 40 },
    risc: { ar: 'RISC', en: 'keeps one strand', x: () => 60, y: () => 60, lx: 30, ly: 66 },
    pair: { ar: 'بيلاقي الـ mRNA المكمّل كلياً', en: 'Finds the perfectly matching mRNA', x: () => 96, y: () => MY - 6, lx: 150, ly: 74 },
    cut: { ar: 'الـ mRNA انقصّ: الجين صامت', en: 'mRNA cut: gene silenced', x: () => 96, y: () => MY, lx: 96, ly: 122 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    rnai: { tab: ['الـ RNAi', 'RNAi'], end: 12, ev: [
      cap(0, 'RNA مزدوج السلسلة دخل الخلية (من فيروس، أو دواء).', 'Double-stranded RNA enters the cell (from a virus, or a drug).'), [0.6, 'tag', 'ds'],
      cap(2.4, 'إنزيم Dicer بيقصّه قطع صغيرة.', 'The enzyme Dicer chops it into short pieces.'), [2.8, 'tag', 'dicer'],
      cap(3.8, 'هاي الـ siRNA، حوالي 21 نيوكليوتيد.', 'These are siRNAs, about 21 nucleotides.'), [4, 'tag', 'si'],
      cap(4.8, 'سلسلة وحدة بتدخل معقّد RISC، والتانية بتروح.', 'One strand is loaded into RISC; the other is discarded.'), [5.2, 'tag', 'risc'],
      cap(6.8, 'الـ RISC بيدوّر على mRNA مكمّل كلياً.', 'RISC searches for a perfectly complementary mRNA.'), [8, 'tag', 'pair'],
      cap(9, 'بيقصّه، فما بينصنع بروتين: الجين صار صامت. الـ miRNA تطابقها جزئي وغالباً بتوقّف الترجمة.', 'It cuts it, so no protein: the gene is silenced. miRNA pairs partly and mostly blocks translation.'), [9.4, 'tag', 'cut']] },
  };
  S.def('rnai', { dive: 'pill', title: 'الـ RNA interference', W, H, order: ['rnai'], scenes, tags, fresh, step, paint });
})();
