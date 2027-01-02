/* مشهد «الترجمة» (2026-12-06), for genetics-data.js (transl, sec 1–3):
   init  — the mRNA binds the small subunit, the initiator Met-tRNA pairs with AUG, then the large subunit joins and
           the three sites E, P, A are formed (slides 120–121, 124).
   elong — aminoacyl-tRNA enters A, the chain on the P-site tRNA is joined to the new amino acid (peptide bond, so the
           chain now hangs on the A-site tRNA), the ribosome moves one codon (translocation: A→P, P→E) and the empty tRNA
           leaves from E. The chain grows N→C; GTP pays for it (slides 121–122, 125).
   term  — a stop codon (UAA) reaches A, a release factor (a protein, not a tRNA) binds, the chain is hydrolysed off and
           the subunits separate (slides 123, 126). mRNA codons: AUG GCU UUC GGA AAA … read 5′→3′. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MY = 94, CW = 14, PX = 96;                 // mRNA row, codon width, P-site centre
  const BC = { A: '#22c55e', U: '#f97316', G: '#facc15', C: '#3b82f6' };
  const AAC = { Met: '#f59e0b', Ala: '#10b981', Phe: '#a78bfa', Gly: '#f472b6', Lys: '#38bdf8' };
  const COD = { elong: ['AUG', 'GCU', 'UUC', 'GGA', 'AAA', 'GCU', 'UUC'], init: ['AUG', 'GCU', 'UUC', 'GGA', 'AAA'], term: ['AUG', 'GCU', 'UUC', 'GGA', 'UAA', 'GCU'] };
  const AA = { AUG: 'Met', GCU: 'Ala', UUC: 'Phe', GGA: 'Gly', AAA: 'Lys' };
  const CYC = 3.2, T0 = 1.2;

  const fresh = (key) => P.base({ key, o: key === 'term' ? 3 : 0, small: 0, large: 0, mr: 0, sep: 0, rf: 0, free: 0 });
  const clamp = (v) => Math.max(0, Math.min(1, v));

  function step(s) {
    const t = s.t;
    if (s.key === 'init') { s.small = clamp(t / 1.5); s.mr = clamp((t - 0.5) / 1.5); s.large = clamp((t - 4.5) / 1.5); }
    else if (s.key === 'elong') {
      s.small = s.large = s.mr = 1;
      const k = Math.floor((t - T0) / CYC), u = (t - T0) - k * CYC;
      s.o = t < T0 ? 0 : Math.min(3, k + (u < 1.6 ? 0 : u < 2.4 ? P.ease((u - 1.6) / 0.8) : 1));
    } else {
      s.small = s.mr = 1; s.large = 1;
      s.rf = clamp((t - 1) / 1.2); s.free = clamp((t - 3.2) / 1.6); s.sep = clamp((t - 6) / 1.6);
    }
  }

  // state of tRNA j at time t: { y offset (0 = seated), gone, chain } — only for the elong tab
  function trnaE(j, t) {
    if (j === 0) { const lt = T0 + 2.4; return { y: t < lt ? 0 : -(t - lt) * 30, x: t < lt ? 0 : -(t - lt) * 10, on: t < lt + 1.4 }; }
    const T = T0 + (j - 1) * CYC;
    if (t < T) return { on: false };
    const y = t < T + 1 ? -50 * (1 - P.ease(t - T)) : 0;
    const lt = T + CYC + 2.4;
    return { y: t < lt ? y : -(t - lt) * 30, x: t < lt ? 0 : -(t - lt) * 10, on: j <= 3 && t < lt + 1.4 };
  }
  function chainHolder(t) { return t < T0 + 1.2 ? 0 : Math.min(3, 1 + Math.floor((t - T0 - 1.2) / CYC)); }

  function tRNA(g, x, y, cod, aa) {
    x = Math.round(x); y = Math.round(y);
    P.rect(g, x - 5, y + MY - 10, 11, 4, '#e2e8f0');
    [...cod].forEach((b, i) => P.rect(g, x - 5 + i * 4, y + MY - 6, 3, 3, BC[{ A: 'U', U: 'A', G: 'C', C: 'G' }[b]]));
    P.rect(g, x - 1, y + MY - 34, 3, 24, '#cbd5e1'); P.rect(g, x - 6, y + MY - 26, 13, 3, '#cbd5e1');
    if (aa) P.blob(g, x, y + MY - 38, 4, 4, AAC[aa] || '#fff', '#1f2937');
  }

  function paint(g, s) {
    const t = s.t, cods = COD[s.key];
    P.stripes(g, 0, H, '#1c1a30', '#211e38', 6);
    const lift = s.sep * 40;
    // large subunit with its three slots
    if (s.large) {
      const ly = -40 * (1 - P.ease(s.large)) - lift;
      P.blob(g, PX, 64 + ly, 40, 26, 'rgba(129,140,248,.55)', '#4338ca', 'rgba(255,255,255,.35)');
      [-CW, 0, CW].forEach((d) => P.rect(g, PX + d - 6, 50 + ly, 12, 36, 'rgba(30,27,75,.35)'));
    }
    // mRNA with codons
    const mx = (1 - P.ease(s.mr)) * 120;
    if (s.mr) {
      P.rect(g, 0, MY, W, 2, '#e2e8f0');
      cods.forEach((c, i) => { const x0 = PX - 7 + (i - s.o) * CW + mx; [...c].forEach((b, k) => P.rect(g, x0 + k * 4 + 1, MY + 2, 3, 4, BC[b])); });
    }
    // small subunit
    if (s.small) P.blob(g, PX, 108 + (1 - P.ease(s.small)) * 30 + s.sep * 14, 36, 10, '#c7d2fe', '#4338ca', '#eef2ff');
    // tRNAs and the chain
    const drawChain = (x, y, n, list) => { for (let i = 0; i < n; i += 1) P.blob(g, x - 6 - i * 7, y + MY - 42 - i * 5, 4, 4, AAC[list[n - 1 - i]] || '#fff', '#1f2937'); };
    if (s.key === 'init') {
      if (t > 2.5) { const y = -50 * (1 - P.ease(clamp((t - 2.5) / 1.2))); tRNA(g, PX + mx, y, 'AUG', 'Met'); }
    } else if (s.key === 'elong') {
      const names = cods.map((c) => AA[c]);
      const hold = chainHolder(t);
      for (let j = 0; j <= 3; j += 1) {
        const st = trnaE(j, t); if (!st.on) continue;
        const x = PX + (j - s.o) * CW + st.x;
        const charged = j >= 1 && t < T0 + (j - 1) * CYC + 1.2;
        tRNA(g, x, st.y, cods[j], charged ? names[j] : null);
        if (j === hold) { P.blob(g, x, st.y + MY - 38, 4, 4, AAC[names[j]], '#1f2937'); drawChain(x, st.y, hold, names.slice(0, hold)); }
      }
      const u = (t - T0) % CYC;
      if (t > T0 && u > 1.1 && u < 1.5) P.glow(g, PX + 7, MY - 40, 10, '255,255,255', 0.7);
    } else {
      // P-site tRNA holding Met-Ala-Phe-Gly; release factor in A
      const lt = 4.8, gone = t > lt;
      const py = gone ? -(t - lt) * 30 : 0, pxx = gone ? -(t - lt) * 10 : 0;
      if (t < lt + 1.6) { tRNA(g, PX + pxx, py, 'GGA', null); if (s.free < 0.05) { P.blob(g, PX, MY - 38, 4, 4, AAC.Gly, '#1f2937'); drawChain(PX, 0, 3, ['Met', 'Ala', 'Phe']); } }
      if (s.rf) { const ry = -50 * (1 - P.ease(s.rf)) - lift; P.blob(g, PX + CW, MY - 18 + ry, 6, 14, '#f87171', '#7f1d1d', '#fecaca'); }
      if (s.free) { const fx = PX - 10 - s.free * 40, fy = MY - 50 - s.free * 30; ['Met', 'Ala', 'Phe', 'Gly'].forEach((a, i) => P.blob(g, fx + i * 6, fy + Math.sin(t * 3 + i) * 2, 4, 4, AAC[a], '#1f2937')); }
    }
  }

  const tags = {
    small: { ar: 'الوحدة الصغيرة', en: 'Small subunit', x: () => PX + 26, y: () => 108, lx: 160, ly: 122 },
    mrna: { ar: 'mRNA: 5′ ← 3′', en: 'mRNA read 5′→3′', x: () => 30, y: () => MY + 2, lx: 30, ly: 120 },
    met: { ar: 'Met-tRNA على AUG', en: 'Met-tRNA on AUG', x: () => PX, y: () => MY - 38, lx: 40, ly: 26 },
    large: { ar: 'الوحدة الكبيرة', en: 'Large subunit', x: () => PX + 30, y: () => 56, lx: 160, ly: 26 },
    sites: { ar: 'E · P · A', en: 'Exit · Peptidyl · Aminoacyl', x: () => PX, y: () => 50, lx: 96, ly: 12 },
    enter: { ar: 'tRNA جديد بيدخل الـ A', en: 'New tRNA enters A', x: () => PX + CW, y: () => MY - 30, lx: 160, ly: 30 },
    bond: { ar: 'رابطة ببتيدية', en: 'Peptide bond', x: () => PX + 7, y: () => MY - 40, lx: 140, ly: 12 },
    move: { ar: 'انتقال كودون: A ← P ← E', en: 'Translocation by one codon', x: () => PX, y: () => MY + 4, lx: 150, ly: 120 },
    exit: { ar: 'الفاضي بيطلع من E', en: 'Empty tRNA leaves from E', x: () => PX - CW - 6, y: () => MY - 50, lx: 36, ly: 30 },
    chain: { ar: 'السلسلة: N ← C', en: 'Chain grows N→C', x: () => PX - 14, y: () => MY - 48, lx: 40, ly: 60 },
    stop: { ar: 'UAA وقف بالـ A', en: 'Stop codon in A', x: () => PX + CW, y: () => MY + 4, lx: 150, ly: 120 },
    rf: { ar: 'Release factor', en: 'a protein, no tRNA', x: () => PX + CW, y: () => MY - 22, lx: 160, ly: 40 },
    free: { ar: 'البروتين تحرّر', en: 'Polypeptide released', x: () => PX - 40, y: () => MY - 66, lx: 40, ly: 20 },
    sep: { ar: 'الوحدتين بيفلّوا', en: 'Subunits separate', x: () => PX, y: () => 40, lx: 150, ly: 80 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    init: { tab: ['البداية', 'Initiation'], end: 9, ev: [
      cap(0, 'الوحدة الصغيرة بتمسك الـ mRNA.', 'The small subunit binds the mRNA.'), [0.6, 'tag', 'small'], [1.8, 'tag', 'mrna'],
      cap(2.6, 'tRNA البداية مع الميثيونين بيتزاوج مع AUG.', 'The initiator tRNA with methionine pairs with AUG.'), [3.4, 'tag', 'met'],
      cap(4.6, 'الوحدة الكبيرة بتنضمّ (عوامل بداية، ATP وGTP).', 'The large subunit joins (initiation factors, ATP, GTP).'), [5.4, 'tag', 'large'],
      cap(6.6, 'صار في تلات مواقع: E وP وA، والـ Met قاعد بالـ P.', 'Now there are three sites, E, P and A; Met sits in P.'), [6.8, 'tag', 'sites']] },
    elong: { tab: ['الإطالة', 'Elongation'], end: 12, ev: [
      cap(0, 'aminoacyl-tRNA جديد بيدخل الموقع A (EF-Tu وGTP).', 'A new aminoacyl-tRNA enters the A site (EF-Tu, GTP).'), [1.4, 'tag', 'enter'],
      cap(2.3, 'السلسلة من tRNA الـ P بتنربط بالحمض الجديد: رابطة ببتيدية.', 'The chain on the P-site tRNA joins the new amino acid: a peptide bond.'), [2.4, 'tag', 'bond'],
      cap(2.9, 'الريبوسوم بيتحرّك كودون: الـ A بيصير P، والـ P بيصير E.', 'The ribosome moves one codon: A becomes P, P becomes E.'), [3, 'tag', 'move'],
      cap(3.8, 'الـ tRNA الفاضي بيطلع من E، والدورة بتتكرّر.', 'The empty tRNA leaves from E, and the cycle repeats.'), [3.9, 'tag', 'exit'],
      cap(7, 'السلسلة بتطول من الطرف الأميني للكربوكسيلي.', 'The chain grows from the amino to the carboxyl end.'), [7.4, 'tag', 'chain']] },
    term: { tab: ['الانتهاء', 'Termination'], end: 9, ev: [
      cap(0, 'كودون وقف (UAA) وصل للموقع A. ما في tRNA إله.', 'A stop codon (UAA) reaches A. No tRNA matches it.'), [0.4, 'tag', 'stop'],
      cap(1.4, 'عامل تحرير (بروتين) بيقعد بالـ A.', 'A release factor (a protein) binds the A site.'), [1.8, 'tag', 'rf'],
      cap(3.4, 'السلسلة بتنفصل عن الـ tRNA بالتحلّل المائي.', 'The chain is hydrolysed off the tRNA.'), [3.8, 'tag', 'free'],
      cap(6, 'الوحدتين بيفلّوا عن الـ mRNA.', 'The subunits leave the mRNA.'), [6.4, 'tag', 'sep']] },
  };
  S.def('translate', { dive: 'body:muscle', title: 'الترجمة', W, H, order: ['init', 'elong', 'term'], scenes, tags, fresh, step, paint });
})();
