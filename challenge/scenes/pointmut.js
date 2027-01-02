/* مشهد «الطفرات» (2026-12-06), for genetics-data.js (mut, sec 2–4):
   point  — one base changed in CGA (Arg): CGG is still Arg (silent), CCA is Pro (missense), UGA is a stop (nonsense,
            the protein is cut short) — the slide’s own examples (slide 224).
   frame  — one extra base: every codon after it is read in a new frame, so the protein changes from there on; a
            deletion does the same (slides 221–223).
   sickle — GAG→GTG in the β-globin gene: valine replaces glutamate at position 6; HbS molecules stick together
            (hydrophobic), the red cell becomes a sickle and breaks (haemolysis) (slide 229). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const BC = { A: '#22c55e', U: '#f97316', G: '#facc15', C: '#3b82f6' };
  const AA = {};
  (() => { const B = 'UCAG', T = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'; let k = 0; for (const x of B) for (const y of B) for (const z of B) AA[x + y + z] = T[k++]; })();
  const COL = { M: '#f59e0b', R: '#3b82f6', P: '#22c55e', F: '#a78bfa', G: '#f472b6', K: '#22d3ee', E: '#ef4444', V: '#84cc16', A: '#14b8a6', L: '#eab308', S: '#fb7185', Y: '#c084fc', T: '#38bdf8', N: '#2dd4bf', D: '#f87171', Q: '#a3e635', H: '#fb923c', I: '#fde047', C: '#e879f9', W: '#d946ef' };
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const NORMAL = 'AUGCGAUUUGGAAAAGCU';

  const fresh = (key) => P.base({ key, seq: NORMAL, hl: -1, flash: 0, sick: 0, poly: 0, hb: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'point') {
      const swap = (i, b) => NORMAL.slice(0, i) + b + NORMAL.slice(i + 1);
      if (t < 2) { s.seq = NORMAL; s.hl = -1; }
      else if (t < 5) { s.seq = swap(5, 'G'); s.hl = 5; }
      else if (t < 8) { s.seq = swap(4, 'C'); s.hl = 4; }
      else { s.seq = swap(3, 'U'); s.hl = 3; }
      s.flash = [2, 5, 8].some((x) => t > x && t < x + 0.4) ? 1 : Math.max(0, s.flash - dt * 2);
    } else if (s.key === 'frame') {
      if (t < 3) { s.seq = NORMAL; s.hl = -1; } else { s.seq = NORMAL.slice(0, 4) + 'A' + NORMAL.slice(4); s.hl = 4; }
      s.flash = t > 3 && t < 3.4 ? 1 : Math.max(0, s.flash - dt * 2);
    } else {
      s.hb = clamp((t - 2) / 1.2); s.poly = clamp((t - 5) / 2.5); s.sick = clamp((t - 7) / 2);
    }
  }

  function translate(seq) { const out = []; for (let i = 0; i + 3 <= seq.length; i += 3) { const a = AA[seq.slice(i, i + 3)]; out.push(a); if (a === '*') break; } return out; }

  function paintSeq(g, s, y) {
    const seq = s.seq, x0 = 10;
    for (let i = 0; i < seq.length; i += 1) {
      const x = x0 + i * 9 + Math.floor(i / 3) * 4;
      P.cell(g, x, y, 8, 9, BC[seq[i]], 'rgba(0,0,0,.5)');
      if (i === s.hl) { P.brackets(g, x - 1, y - 1, 9, 10, '#ffffff', 2); if (s.flash) P.glow(g, x + 4, y + 4, 10, '255,255,255', 0.6 * s.flash); }
    }
    for (let c = 0; c * 3 < seq.length; c += 1) { const x = x0 + c * 31 - 2; P.rect(g, x, y + 12, 1, 4, 'rgba(255,255,255,.35)'); }
    // protein under it
    const aa = translate(seq), py = y + 34;
    aa.forEach((a, c) => {
      const x = x0 + c * 31 + 13;
      if (a === '*') { P.blob(g, x, py, 6, 6, '#dc2626', '#7f1d1d'); P.rect(g, x - 3, py - 1, 7, 2, '#fff'); return; }
      P.blob(g, x, py, 6, 6, COL[a] || '#fff', '#111827', 'rgba(255,255,255,.5)');
      if (c) P.rect(g, x - 25, py, 19, 2, '#cbd5e1');
    });
  }

  function rbc(g, x, y, r, sick, t) {
    if (sick < 0.5) { P.blob(g, x, y, r, Math.round(r * 0.8), '#ef4444', '#7f1d1d', '#fca5a5'); P.blob(g, x, y, Math.round(r * 0.4), Math.round(r * 0.3), '#dc2626', '#b91c1c'); }
    else { // a crescent: a long cell with a bite taken out of its top
      P.blob(g, x, y, r, Math.round(r * 0.55), '#dc2626', '#7f1d1d', '#fca5a5');
      P.blob(g, x, y - Math.round(r * 0.42), Math.round(r * 0.86), Math.round(r * 0.42), '#2d1619', '#2d1619');
      for (let i = -3; i <= 3; i += 1) P.px(g, x + i * 5, y + Math.round(r * 0.3) - Math.abs(i), 3, 1, '#7f1d1d');
    }
  }

  function paint(g, s) {
    const t = s.t;
    if (s.key !== 'sickle') {
      P.stripes(g, 0, H, '#191c2e', '#1d2135', 6);
      P.rect(g, 0, 22, W, 1, 'rgba(255,255,255,.08)');
      paintSeq(g, s, 30);
    } else {
      P.stripes(g, 0, H, '#2a1418', '#30171c', 6);
      // β-globin chain beads 1..8, position 6 changes
      for (let i = 0; i < 8; i += 1) {
        const x = 20 + i * 16, mut = i === 5 && s.hb > 0.5;
        P.blob(g, x, 22, 5, 5, mut ? COL.V : (i === 5 ? COL.E : '#94a3b8'), '#111827', 'rgba(255,255,255,.5)');
        if (i) P.rect(g, x - 11, 22, 6, 2, '#cbd5e1');
        if (i === 5 && s.hb > 0 && s.hb < 1) P.glow(g, x, 22, 10, '255,255,255', 0.5);
      }
      // HbS molecules sticking into fibres
      const cx = 96, cy = 84;
      rbc(g, cx, cy, 26, s.sick, t);
      if (s.sick < 0.5) for (let i = 0; i < 10; i += 1) {
        const free = 1 - s.poly, x = cx - 14 + (i % 5) * 7 + free * Math.sin(t * 3 + i) * 2, y = cy - 6 + Math.floor(i / 5) * 10 + free * Math.cos(t * 2 + i) * 2;
        P.mol(g, x * s.poly + (cx - 16 + (i * 13) % 30) * (1 - s.poly), y, '#7f1d1d', { r: 2 });
      }
      if (s.sick > 0.8) for (let i = 0; i < 6; i += 1) P.px(g, cx - 20 + i * 8, cy + 20 + ((t * 10 + i * 3) % 8), 2, 2, '#ef4444');
      // healthy cells for comparison
      rbc(g, 24, 100, 10, 0, t); rbc(g, 168, 100, 10, 0, t);
    }
  }

  const X = (c) => 10 + c * 31 + 13;
  const tags = {
    norm: { ar: 'الكودون CGA = Arg', en: 'Codon CGA = arginine', x: () => X(1), y: () => 34, lx: 70, ly: 12 },
    sil: { ar: 'CGG: لسا Arg = صامتة', en: 'CGG still Arg: silent', x: () => X(1), y: () => 64, lx: 60, ly: 100 },
    mis: { ar: 'CCA = Pro: خاطئة المعنى', en: 'CCA = Pro: missense', x: () => X(1), y: () => 64, lx: 60, ly: 100 },
    non: { ar: 'UGA = وقف: بلا معنى', en: 'UGA = stop: nonsense', x: () => X(1), y: () => 64, lx: 100, ly: 104 },
    short: { ar: 'بروتين مقطوع', en: 'A truncated protein', x: () => X(3), y: () => 64, lx: 150, ly: 100 },
    ins: { ar: 'قاعدة زيادة', en: 'One extra base', x: () => 10 + 4 * 9 + 4 + 4, y: () => 34, lx: 70, ly: 12 },
    shift: { ar: 'كل الكودونات بعدها انزاحت', en: 'Every codon after it shifts', x: () => X(3), y: () => 34, lx: 140, ly: 12 },
    newp: { ar: 'بروتين مختلف من هون', en: 'A different protein from here on', x: () => X(2), y: () => 64, lx: 100, ly: 100 },
    pos6: { ar: 'الموقع 6: Glu ← Val', en: 'Position 6: Glu → Val', x: () => 100, y: () => 22, lx: 150, ly: 40 },
    stick: { ar: 'HbS بيلزق ببعض', en: 'HbS polymerises', x: () => 96, y: () => 84, lx: 40, ly: 50 },
    sick: { ar: 'كرية منجلية بتتكسّر', en: 'Sickled cell breaks down', x: () => 110, y: () => 80, lx: 150, ly: 120 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    point: { tab: ['تبديل قاعدة', 'Base substitution'], end: 11, ev: [
      cap(0, 'mRNA طبيعي، وتحته البروتين. الكودون التاني CGA = أرجينين.', 'A normal mRNA and its protein. The 2nd codon CGA = arginine.'), [0.4, 'tag', 'norm'],
      cap(2, 'CGA ← CGG: لسا أرجينين. طفرة صامتة.', 'CGA → CGG: still arginine. A silent mutation.'), [2.4, 'tag', 'sil'],
      cap(5, 'CGA ← CCA: برولين مكان الأرجينين. خاطئة المعنى.', 'CGA → CCA: proline for arginine. Missense.'), [5.4, 'tag', 'mis'],
      cap(8, 'CGA ← UGA: كودون وقف. بلا معنى، والبروتين بينقطع.', 'CGA → UGA: a stop codon. Nonsense; the protein is cut short.'), [8.4, 'tag', 'non'], [9.2, 'tag', 'short']] },
    frame: { tab: ['إزاحة الإطار', 'Frameshift'], end: 9, ev: [
      cap(0, 'الكودونات بتنقرا تلاتة تلاتة من AUG.', 'Codons are read three at a time from AUG.'),
      cap(3, 'قاعدة وحدة انضافت...', 'One base is added...'), [3.2, 'tag', 'ins'],
      cap(4.6, '...فكل الكودونات بعدها انزاحت.', '...so every codon after it shifts.'), [4.8, 'tag', 'shift'],
      cap(6.4, 'البروتين بيتغيّر من هون. الحذف بيعمل نفس الشي، إلا إذا العدد مضاعف 3.', 'The protein changes from here. Deletions do the same, unless the count is a multiple of 3.'), [6.6, 'tag', 'newp']] },
    sickle: { tab: ['فقر الدم المنجلي', 'Sickle cell'], end: 11, ev: [
      cap(0, 'سلسلة β-globin، وبالموقع 6 غلوتامات.', 'The β-globin chain, with glutamate at position 6.'),
      cap(2, 'GAG ← GTG: فالين مكان الغلوتامات. طفرة missense.', 'GAG → GTG: valine replaces glutamate. A missense mutation.'), [2.4, 'tag', 'pos6'],
      cap(5, 'الفالين كاره للماء: جزيئات الهيموغلوبين بتلزق وبتعمل ألياف.', 'Valine is hydrophobic: haemoglobin molecules stick into fibres.'), [5.4, 'tag', 'stick'],
      cap(7.6, 'الكرية بتصير منجل وبتتكسّر: فقر دم انحلالي.', 'The cell sickles and breaks: haemolytic anaemia.'), [8, 'tag', 'sick']] },
  };
  S.def('pointmut', { dive: 'body:blood', title: 'الطفرات', W, H, order: ['point', 'frame', 'sickle'], scenes, tags, fresh, step, paint });
})();
