/* مشهد «المبدئي والتأكيدي» (2026-12-11), for tox-data.js (forensic chapter, section 5):
   gcms — العيّنة بتمرّ بفحصين: الأول مقايسة مناعية بتعطي إشارة سريعة لصنف كامل، وممكن تعطي إيجابي كاذب
          لأن الأجسام المضادة بترتبط بمركّبات متشابهة. فالنتيجة الإيجابية مبدئية بأحسن الأحوال.
          الثاني GC-MS: الـ chromatography بتفصل المركّبات بالزمن، والـ mass spectrometry بتعطي بصمة كتلة
          لكل مركّب. النتيجة قاطعة لأن المبدأ التحليلي مختلف تماماً عن الأول.
   من شرائح 392–395. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;

  const fresh = (key) => P.base({
    key, phase: 0, wells: [0, 0, 0, 0], drop: 0, peaks: [], run: 0, spec: 0, match: 0, flagged: -1
  });

  function step(s, dt) {
    const t = s.t;
    if (t > 1.6) s.drop = Math.min(1, s.drop + dt * 0.7);
    // immunoassay wells light up: one true positive and one cross-reacting false positive
    if (t > 3) { s.wells[1] = Math.min(1, s.wells[1] + dt * 0.7); }
    if (t > 4.4) { s.wells[2] = Math.min(1, s.wells[2] + dt * 0.5); s.flagged = 2; }
    if (t > 8) { s.phase = 1; s.run = Math.min(1, s.run + dt * 0.17); }
    if (s.run > 0.1 && s.peaks.length < 4 && Math.random() < dt * 1.6) {
      s.peaks.push({ x: 26 + s.peaks.length * 34 + P.rnd(-5, 5), h: P.rnd(10, 26), a: 0 });
    }
    s.peaks.forEach((p) => { p.a = Math.min(1, p.a + dt * 1.6); });
    if (t > 13) s.spec = Math.min(1, s.spec + dt * 0.5);
    if (t > 15.5) s.match = Math.min(1, s.match + dt * 0.7);
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#101722', '#16202e', 6);

    if (s.phase === 0) {
      // ---- the immunoassay plate
      P.rect(g, 18, 46, 156, 46, '#1e293b'); P.brackets(g, 18, 46, 156, 46, '#64748b', 4);
      s.wells.forEach((w, i) => {
        const x = 40 + i * 36;
        P.blob(g, x, 69, 14, 14, '#0f172a', '#020617');
        P.blob(g, x, 69, 11, 11, w > 0.2 ? P.mix('#1e3a8a', '#f43f5e', w) : '#1e3a8a', '#0b1220', 'rgba(255,255,255,.3)');
        if (w > 0.5) P.ring(g, x, 69, 15 + ((s.t * 6 + i * 2) % 3), 'rgba(244,63,94,.35)');
        if (i === s.flagged && s.t > 6) { P.px(g, x - 1, 48, 3, 8, '#facc15'); P.brackets(g, x - 15, 54, 30, 30, '#facc15', 4); }
      });
      // the sample being dropped in
      if (s.drop < 1) P.blob(g, 40, 20 + s.drop * 34, 4, 5, '#fde68a', '#92400e', '#fef3c7');
      // antibodies drawn as little Y shapes
      for (let i = 0; i < 4; i += 1) { const x = 40 + i * 36;
        P.line(g, x, 78, x - 3, 83, '#94a3b8'); P.line(g, x, 78, x + 3, 83, '#94a3b8'); P.line(g, x, 74, x, 78, '#94a3b8'); }
      P.rect(g, 18, 100, 156, 6, '#0f172a'); P.rect(g, 19, 101, 60, 4, '#f43f5e');
    } else {
      // ---- the GC-MS: a column, a chromatogram, then a mass spectrum
      P.rect(g, 14, 96, 164, 3, '#475569');
      P.rect(g, 14, 36, 3, 63, '#475569');
      // the coiled column on the left
      for (let i = 0; i < 4; i += 1) P.ring(g, 32, 56 + i * 3, 12 - i, '#64748b');
      // the chromatogram trace
      let prev = 96;
      for (let x = 20; x < 178; x += 2) {
        let y = 96;
        s.peaks.forEach((p) => { const d = (x - p.x) / 5; y -= p.h * p.a * Math.exp(-d * d); });
        P.line(g, x - 2, prev, x, y, '#38bdf8', 1); prev = y;
      }
      s.peaks.forEach((p, i) => { if (p.a > 0.8) P.px(g, p.x - 1, 96 - p.h - 6, 3, 3, i === 2 ? '#f43f5e' : '#94a3b8'); });
      // the moving detector front
      const fx = 20 + s.run * 158;
      if (s.run < 1) { P.rect(g, fx, 36, 1, 60, 'rgba(253,224,71,.5)'); P.px(g, fx - 1, 34, 3, 3, '#fde047'); }
      // the mass spectrum panel
      if (s.spec > 0) {
        P.rect(g, 104, 10, 76, 40, '#0b1220'); P.brackets(g, 104, 10, 76, 40, '#64748b', 4);
        const bars = [6, 14, 9, 22, 5, 17, 11, 28, 8];
        bars.forEach((b, i) => { if (i / bars.length > s.spec) return;
          P.rect(g, 110 + i * 8, 46 - b * 0.9, 3, b * 0.9, i === 7 ? '#f43f5e' : '#67e8f9'); });
        if (s.match > 0.5) { P.brackets(g, 104, 10, 76, 40, '#4ade80', 5); P.glow(g, 142, 30, 28, '74,222,128', 0.25); }
      }
      P.rect(g, 14, 112, 164, 7, '#0f172a');
      P.rect(g, 15, 113, Math.round(162 * (s.match || s.run * 0.6)), 5, s.match > 0.5 ? '#4ade80' : '#38bdf8');
    }
  }

  const tags = {
    plate: { ar: 'مقايسة مناعية', en: 'Immunoassay', x: () => 96, y: () => 46, lx: 96, ly: 32 },
    samp: { ar: 'العيّنة', en: 'The specimen', x: () => 40, y: () => 26, lx: 34, ly: 12 },
    pos: { ar: 'إشارة إيجابية لصنف كامل', en: 'A positive signal for a whole drug class', x: () => 76, y: () => 69, lx: 34, ly: 92 },
    cross: { ar: 'تفاعل متصالب: إيجابي كاذب', en: 'Cross-reaction: a false positive', x: () => 112, y: () => 69, lx: 158, ly: 12 },
    tent: { ar: 'النتيجة مبدئية بأحسن الأحوال', en: 'Tentative at best', x: () => 96, y: () => 103, lx: 96, ly: 92 },
    col: { ar: 'الـ chromatography بتفصل بالزمن', en: 'Chromatography separates by time', x: () => 32, y: () => 60, lx: 34, ly: 112 },
    peaks: { ar: 'كل مركّب إله ذروة', en: 'Each compound gives its own peak', x: () => 96, y: () => 74, lx: 96, ly: 112 },
    ms: { ar: 'بصمة كتلة للمركّب', en: 'A mass fingerprint', x: () => 142, y: () => 30, lx: 96, ly: 12 },
    conf: { ar: 'نتيجة قاطعة', en: 'Conclusive and indisputable', x: () => 142, y: () => 30, lx: 158, ly: 52 },
    diff: { ar: 'مبدأ تحليلي مختلف عن الأول', en: 'A different analytical principle', x: () => 96, y: () => 115, lx: 34, ly: 72 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    gcms: { tab: ['مبدئي ثم تأكيدي', 'Screen, then confirm'], end: 19, ev: [
      cap(0, 'عيّنة وصلت المختبر، وأول خطوة الفحص المبدئي.', 'A specimen reaches the laboratory; the first step is the screen.'), [0.4, 'tag', 'samp'], [1.4, 'tag', 'plate'],
      cap(3, 'المقايسة المناعية بتعطي إشارة سريعة لصنف كامل.', 'The immunoassay gives a quick signal for a whole drug class.'), [3.2, 'tag', 'pos'],
      cap(4.6, 'بس الأجسام المضادة بترتبط بمركّبات متشابهة كمان.', 'But the antibodies also bind look-alike compounds.'), [4.8, 'tag', 'cross'],
      cap(6.4, 'فالنتيجة الإيجابية مبدئية بأحسن الأحوال.', 'So a positive result is tentative at best.'), [6.6, 'tag', 'tent'],
      cap(8.2, 'بنروح للفحص التأكيدي: GC-MS.', 'On to the confirmation test: GC-MS.'), [8.6, 'tag', 'col'],
      cap(10.4, 'الـ chromatography بتفصل المركّبات حسب زمن خروجها.', 'Chromatography separates the compounds by their retention time.'), [10.8, 'tag', 'peaks'],
      cap(13.2, 'وبعدين مطياف الكتلة بيعطي بصمة لكل مركّب لحاله.', 'Then the mass spectrometer gives each compound its own fingerprint.'), [13.4, 'tag', 'ms'],
      cap(15.6, 'النتيجة قاطعة وما بتنجادل لما يصير الفحص صح.', 'The result is conclusive and indisputable when done correctly.'), [15.8, 'tag', 'conf'],
      cap(17.4, 'والسبب إن المبدأ التحليلي مختلف تماماً عن الأول.', 'Because the analytical principle is completely different from the screen.'), [17.6, 'tag', 'diff']] },
  };
  S.def('gcms', { dive: 'flask', title: 'المبدئي والتأكيدي', W, H, order: ['gcms'], scenes, tags, fresh, step, paint });
})();
