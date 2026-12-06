/* مشهد «مستويات بنية البروتين» (2026-12-06), for biochem-data.js (proteins):
   levels — primary: the order of amino acids joined by peptide bonds → secondary: α-helix and β-sheet held by
            hydrogen bonds of the backbone → tertiary: the chain folds in 3D (hydrophobic core, ionic, H-bonds,
            disulphide bridges) → quaternary: several chains together (haemoglobin: 2α + 2β).
   denat  — heat, acid or alkali, urea, heavy metals break the non-covalent bonds: the protein unfolds and loses its
            function, but the primary structure (the peptide bonds) stays. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const N = 24;
  const COL = ['#f87171', '#fbbf24', '#4ade80', '#38bdf8', '#a78bfa', '#f472b6'];
  const HYD = (i) => i % 4 === 1 || i % 4 === 2;                 // hydrophobic beads go to the core

  // the shapes a bead can be in, as a function of its index
  const line = (i) => [12 + i * 7, 66];
  const helix = (i) => (i < 12 ? [30 + i * 4, 52 + Math.sin(i * 1.75) * 9] : [92 + ((i - 12) % 6) * 10, (i - 12) < 6 ? 72 : 86]);
  const fold = (i) => { const a = i * 0.52, r = HYD(i) ? 12 : 28; return [96 + Math.cos(a) * r, 66 + Math.sin(a) * r * 0.85]; };
  const quat = (i, c) => { const [x, y] = fold(i); const ox = c % 2 ? 22 : -22, oy = c < 2 ? -18 : 18; return [96 + ox * 1.5 + (x - 96) * 0.5, 66 + oy * 1.25 + (y - 66) * 0.5]; };
  const messy = (i, t) => [20 + i * 6.8 + Math.sin(i * 2.3 + t * 3) * 4, 66 + Math.sin(i * 1.3 + t * 2) * 18];

  const fresh = (key) => P.base({ key, k: 0, heat: 0 });
  function step(s, dt) { if (s.key === 'denat') s.heat = s.t < 2.5 ? 0 : Math.min(1, (s.t - 2.5) / 3); }

  function bead(g, x, y, i, glow) { P.disc(g, x, y, 3, COL[i % 6]); if (HYD(i)) P.px(g, x - 1, y - 1, 2, 2, 'rgba(0,0,0,.35)'); if (glow) P.ring(g, x, y, 5, glow); }

  function chain(g, pts, extra) {
    for (let i = 0; i < pts.length - 1; i += 1) P.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#e2e8f0');
    pts.forEach(([x, y], i) => bead(g, x, y, i, extra && extra(i)));
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    const t = s.t;
    if (s.key === 'levels') {
      // 0–3 primary, 3–6 secondary, 6–9 tertiary, 9– quaternary
      const st = t < 3 ? 0 : t < 6 ? 1 : t < 9 ? 2 : 3;
      const k = P.ease(Math.min(1, (t - [0, 3, 6, 9][st]) / 1.4));
      const from = [line, line, helix, fold][st], to = [line, helix, fold, fold][st];
      if (st < 3) {
        const pts = Array.from({ length: N }, (_, i) => { const a = from(i), b = to(i); return [P.lerp(a[0], b[0], k), P.lerp(a[1], b[1], k)]; });
        chain(g, pts);
        if (st === 1 && k > 0.8) for (let i = 0; i < 8; i += 1) { const a = helix(i), b = helix(i + 4); P.line(g, a[0], a[1], b[0], b[1], 'rgba(125,211,252,.45)'); }   // H-bonds
        if (st === 2 && k > 0.8) { const a = fold(3), b = fold(15); P.line(g, a[0], a[1], b[0], b[1], '#fde047', 2); }   // a disulphide bridge
      } else {
        for (let c = 0; c < 4; c += 1) {
          const pts = Array.from({ length: N }, (_, i) => { const a = fold(i), b = quat(i, c); return [P.lerp(a[0], b[0], c === 0 ? 0 : k), P.lerp(a[1], b[1], c === 0 ? 0 : k)]; });
          if (c > 0 && k < 0.05) continue;
          chain(g, c === 0 ? pts.map((p, i) => [P.lerp(p[0], quat(i, 0)[0], k), P.lerp(p[1], quat(i, 0)[1], k)]) : pts);
        }
        if (k > 0.7) P.blob(g, 96, 66, 3, 3, '#ef4444', 'rgba(0,0,0,.5)');                       // haem pocket hint
      }
      for (let i = 0; i < 4; i += 1) P.rect(g, 8 + i * 12, 122, 10, 4, i <= st ? '#4ade80' : 'rgba(255,255,255,.2)');
    } else {
      const h = s.heat;
      const pts = Array.from({ length: N }, (_, i) => { const a = fold(i), b = messy(i, t); return [P.lerp(a[0], b[0], h), P.lerp(a[1], b[1], h)]; });
      chain(g, pts);
      // the substrate that only fits the folded protein
      const fit = 1 - h;
      P.rect(g, 150, 60, 10, 8, `rgba(250,204,21,${0.3 + fit * 0.7})`);
      if (fit > 0.8) P.line(g, 118, 64, 148, 64, 'rgba(250,204,21,.6)');
      // the flame
      if (h > 0) for (let i = 0; i < 6; i += 1) { const fh = 5 + ((t * 9 + i * 3) % 6) * h; P.rect(g, 70 + i * 10, 126 - fh, 3, fh, i % 2 ? '#fb923c' : '#fbbf24'); }
      // peptide bonds still there
      if (h > 0.9) for (let i = 0; i < N - 1; i += 3) { const a = pts[i], b = pts[i + 1]; P.px(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2, 2, '#e2e8f0'); }
    }
  }

  const tags = {
    pri: { ar: 'أولية: ترتيب الأحماض الأمينية', en: 'Primary: amino-acid sequence', x: () => 60, y: () => 66, lx: 60, ly: 20 },
    pep: { ar: 'روابط ببتيدية', en: 'Peptide bonds', x: () => 33, y: () => 66, lx: 30, ly: 100 },
    sec: { ar: 'ثانوية: α-helix و β-sheet', en: 'Secondary: α-helix, β-sheet', x: () => 52, y: () => 52, lx: 60, ly: 16 },
    hb: { ar: 'روابط هيدروجينية', en: 'Hydrogen bonds', x: () => 46, y: () => 52, lx: 40, ly: 100 },
    ter: { ar: 'ثالثية: طيّ ثلاثي الأبعاد', en: 'Tertiary: 3D fold', x: () => 96, y: () => 66, lx: 150, ly: 20 },
    core: { ar: 'لبّ كاره للماء + جسر S–S', en: 'Hydrophobic core + S–S bridge', x: () => 96, y: () => 66, lx: 150, ly: 110 },
    qua: { ar: 'رباعية: أكتر من سلسلة (Hb: 2α + 2β)', en: 'Quaternary: several chains (Hb: 2α 2β)', x: () => 96, y: () => 66, lx: 96, ly: 16 },
    fit: { ar: 'الشكل = الوظيفة', en: 'Shape = function', x: () => 150, y: () => 64, lx: 160, ly: 30 },
    heat: { ar: 'حرارة، حمض، يوريا، معادن ثقيلة', en: 'Heat, acid, urea, heavy metals', x: () => 96, y: () => 122, lx: 96, ly: 100 },
    lost: { ar: 'انفكّ الطيّ ← خسر وظيفته', en: 'Unfolded → function lost', x: () => 150, y: () => 64, lx: 150, ly: 30 },
    keep: { ar: 'الأولية بتضلّ', en: 'Primary structure stays', x: () => 60, y: () => 66, lx: 40, ly: 16 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    levels: { tab: ['المستويات', 'Levels'], end: 13, ev: [
      cap(0, 'البنية الأولية: ترتيب الأحماض الأمينية بروابط ببتيدية.', 'Primary: the amino-acid order, joined by peptide bonds.'), [0.4, 'tag', 'pri'], [1.4, 'tag', 'pep'],
      cap(3, 'الثانوية: α-helix و β-sheet، ماسكهم روابط هيدروجينية بالهيكل.', 'Secondary: α-helix and β-sheet, held by backbone hydrogen bonds.'), [3.6, 'tag', 'sec'], [4.6, 'tag', 'hb'],
      cap(6, 'الثالثية: السلسلة بتنطوي، والكارهة للماء بتروح للّب.', 'Tertiary: the chain folds; hydrophobic residues hide inside.'), [6.8, 'tag', 'ter'], [7.6, 'tag', 'core'],
      cap(9, 'الرباعية: أكتر من سلسلة مع بعض، زي الهيموغلوبين 2α + 2β.', 'Quaternary: several chains together, like haemoglobin 2α + 2β.'), [10, 'tag', 'qua']] },
    denat: { tab: ['التمسّخ', 'Denaturation'], end: 11, ev: [
      cap(0, 'البروتين المطوي بيمسك مادته بالضبط: الشكل هو الوظيفة.', 'The folded protein grips its substrate exactly: shape is function.'), [0.6, 'tag', 'fit'],
      cap(2.6, 'حرارة أو حمض أو يوريا أو معادن ثقيلة بتكسر الروابط الضعيفة...', 'Heat, acid, urea or heavy metals break the weak bonds...'), [2.8, 'tag', 'heat'],
      cap(5.6, '...فبينفكّ الطيّ وبيخسر وظيفته، بس الروابط الببتيدية (الأولية) بتضلّ.', '...it unfolds and loses its function, but the peptide bonds stay.'), [5.8, 'tag', 'lost'], [7, 'tag', 'keep']] },
  };
  S.def('protein', { dive: 'body:muscle', title: 'بنية البروتين', W, H, order: ['levels', 'denat'], scenes, tags, fresh, step, paint });
})();
