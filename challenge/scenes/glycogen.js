/* مشهد «الجلايكوجين» (2026-12-06), for biochem2-data.js (glycogen):
   syn   — glycogenin primes the chain; UDP-glucose (from G1P + UTP) is the active donor; glycogen synthase adds
           glucose by α-1,4 bonds; when a chain reaches 11–12 units the branching enzyme moves 6–8 of them to a
           new α-1,6 branch.
   brk   — glycogen phosphorylase (with PLP) clips α-1,4 bonds from the tips, releasing G1P, and stops 4 units before
           a branch point (limit dextrin); the transferase moves 3 of them on, α-1,6-glucosidase frees the last one
           as free glucose (about 8 G1P per free glucose).
   reg   — glucagon or adrenaline → cAMP → PKA → phosphorylation: phosphorylase ON, synthase OFF. Insulin brings the
           phosphatase: the opposite. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CX = 96, CY = 66, D = 5.5;

  // a fixed glycogen tree: beads in build order, each with its position and whether it starts a branch
  const TREE = (() => {
    const out = [];
    const grow = (x, y, a, n, depth) => {
      for (let i = 1; i <= n; i += 1) {
        const px = x + Math.cos(a) * D * i, py = y + Math.sin(a) * D * i * 0.85;
        out.push({ x: px, y: py, br: i === 1 && depth > 0, d: depth, tip: i === n });
        if (depth < 2 && (i === 4 || i === 8)) grow(px, py, a + (i === 4 ? 0.75 : -0.75), Math.max(3, n - i - 1), depth + 1);
      }
    };
    [0, 1.57, 3.14, 4.71].forEach((a) => grow(CX, CY, a + 0.35, 9, 0));
    return out;
  })();
  const ORDER = TREE.map((b, i) => i).sort((a, b) => Math.hypot(TREE[a].x - CX, TREE[a].y - CY) - Math.hypot(TREE[b].x - CX, TREE[b].y - CY));

  const fresh = (key) => P.base({ key, n: key === 'brk' ? TREE.length : 0, fly: [], gone: new Set(), free: 0, g1p: 0, ph: 0, sy: 1, cyc: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'syn') {
      const want = Math.min(TREE.length, Math.floor(Math.max(0, t - 0.8) * 9));
      while (s.n < want) { const b = TREE[ORDER[s.n]]; s.fly.push({ x: P.rnd(0, 1) < 0.5 ? 4 : 188, y: P.rnd(10, 120), tx: b.x, ty: b.y, k: 0 }); s.n += 1; }
    } else if (s.key === 'brk') {
      // remove from the outside in, but never the 4 beads closest to each branch point / the core
      const keep = (i) => Math.hypot(TREE[i].x - CX, TREE[i].y - CY) < D * 4.2;
      const rate = t < 1.2 ? 0 : t < 8 ? 7 : 0;
      let budget = rate * dt + (s.acc || 0);
      for (let j = ORDER.length - 1; j >= 0 && budget >= 1; j -= 1) {
        const i = ORDER[j];
        if (s.gone.has(i) || keep(i)) continue;
        s.gone.add(i); budget -= 1; s.g1p += 1;
        s.fly.push({ x: TREE[i].x, y: TREE[i].y, tx: TREE[i].x > CX ? 196 : -4, ty: TREE[i].y + P.rnd(-20, 20), k: 0, kind: 'g1p' });
      }
      s.acc = budget;
      if (t > 9 && s.free < 4 && Math.random() < dt * 2) { s.free += 1; s.fly.push({ x: CX, y: CY, tx: CX + P.rnd(-40, 40), ty: 126, k: 0, kind: 'glc' }); }
    } else {
      const ins = t > 6.5;
      s.ph += ((ins ? 0 : 1) - s.ph) * Math.min(1, dt * 1.8);
      if (Math.random() < dt * 5) s.fly.push({ x: ins ? 170 : 22, y: 14, tx: 96, ty: 60, k: 0, kind: ins ? 'ins' : 'glu' });
    }
    s.fly.forEach((f) => { f.k += dt * 1.6; }); s.fly = s.fly.filter((f) => f.k < 1);
  }

  const beadAt = (g, b, c) => P.disc(g, b.x, b.y, 2, c || '#fbbf24');

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    if (s.key !== 'reg') {
      const shown = s.key === 'syn' ? new Set(ORDER.slice(0, s.n)) : null;
      TREE.forEach((b, i) => {
        const on = shown ? shown.has(i) : !s.gone.has(i);
        if (!on) return;
        beadAt(g, b, b.br ? '#4ade80' : Math.hypot(b.x - CX, b.y - CY) < D * 4.2 && s.key === 'brk' && s.t > 8 ? '#a78bfa' : '#fbbf24');
      });
      P.rect(g, CX - 3, CY - 3, 6, 6, '#f472b6');                                   // glycogenin
      s.fly.forEach((f) => { const x = P.lerp(f.x, f.tx, P.ease(f.k)), y = P.lerp(f.y, f.ty, P.ease(f.k));
        P.disc(g, x, y, 2, f.kind === 'g1p' ? '#38bdf8' : f.kind === 'glc' ? '#4ade80' : '#fde68a'); if (!f.kind) P.px(g, x + 2, y - 2, 2, 2, '#c084fc'); });
      if (s.key === 'brk') { P.rect(g, 6, 124, Math.min(100, s.g1p), 3, '#38bdf8'); P.rect(g, 120, 124, s.free * 8, 3, '#4ade80'); }
    } else {
      // hormone → receptor → cAMP → PKA → enzymes
      const ins = s.t > 6.5;
      P.rect(g, 0, 22, W, 4, '#fcd34d');
      const chainX = [96, 96, 96];
      P.rect(g, 90, 18, 12, 10, '#38bdf8');                                           // receptor
      if (!ins) { P.blob(g, 96, 40, 5, 5, '#f472b6', 'rgba(0,0,0,.5)'); P.blob(g, 96, 58, 6, 6, '#a78bfa', 'rgba(0,0,0,.5)'); }   // cAMP, PKA
      else P.blob(g, 96, 50, 6, 6, '#4ade80', 'rgba(0,0,0,.5)');                                         // phosphatase
      // phosphorylase (left) and synthase (right)
      const on1 = s.ph, on2 = 1 - s.ph;
      P.disc(g, 50, 96, 14, `rgba(56,189,248,${0.3 + on1 * 0.7})`); P.disc(g, 142, 96, 14, `rgba(251,191,36,${0.3 + on2 * 0.7})`);
      if (s.ph > 0.5) { P.blob(g, 62, 86, 3, 3, '#f87171', 'rgba(0,0,0,.5)'); P.blob(g, 154, 86, 3, 3, '#f87171', 'rgba(0,0,0,.5)'); }   // the phosphate tags
      P.line(g, 96, 64, 56, 84, 'rgba(255,255,255,.3)'); P.line(g, 96, 64, 136, 84, 'rgba(255,255,255,.3)');
      s.fly.forEach((f) => { const x = P.lerp(f.x, 96, P.ease(f.k)), y = P.lerp(f.y, 20, P.ease(f.k)); P.disc(g, x, y, 2, f.kind === 'ins' ? '#4ade80' : '#f472b6'); });
      P.rect(g, 36, 116, 28, 4, on1 > 0.5 ? '#38bdf8' : '#334155'); P.rect(g, 128, 116, 28, 4, on2 > 0.5 ? '#fbbf24' : '#334155');
      void chainX;
    }
  }

  const tags = {
    gn: { ar: 'Glycogenin: البادئ', en: 'Glycogenin: the primer', x: () => CX, y: () => CY, lx: 40, ly: 14 },
    udp: { ar: 'UDP-glucose: الشكل النشيط', en: 'UDP-glucose: the active donor', x: (s) => (s.fly[0] ? P.lerp(s.fly[0].x, s.fly[0].tx, P.ease(s.fly[0].k)) : CX), y: (s) => (s.fly[0] ? P.lerp(s.fly[0].y, s.fly[0].ty, P.ease(s.fly[0].k)) : CY), lx: 150, ly: 14 },
    a14: { ar: 'Glycogen synthase: α-1,4', en: 'Glycogen synthase: α-1,4', x: () => TREE[ORDER[30]].x, y: () => TREE[ORDER[30]].y, lx: 40, ly: 118 },
    a16: { ar: 'Branching enzyme: فرع α-1,6', en: 'Branching enzyme: α-1,6 branch', x: () => TREE.find((b) => b.br).x, y: () => TREE.find((b) => b.br).y, lx: 150, ly: 118 },
    phos: { ar: 'Phosphorylase (PLP): G1P من الأطراف', en: 'Phosphorylase (PLP): G1P from the tips', x: () => 180, y: () => 66, lx: 120, ly: 12 },
    lim: { ar: 'بيوقف قبل الفرع بـ 4: limit dextrin', en: 'Stops 4 before a branch: limit dextrin', x: () => CX + 12, y: () => CY, lx: 60, ly: 12 },
    deb: { ar: 'Debranching: جلوكوز حر (8 G1P : 1)', en: 'Debranching: free glucose (8 G1P : 1)', x: () => CX, y: () => 120, lx: 140, ly: 104 },
    horm: { ar: 'جلوكاجون / أدرينالين', en: 'Glucagon / adrenaline', x: () => 40, y: () => 14, lx: 40, ly: 6 },
    camp: { ar: 'cAMP ← PKA', en: 'cAMP → PKA', x: () => 96, y: () => 48, lx: 150, ly: 44 },
    on: { ar: 'مفسفر: phosphorylase شغّال', en: 'Phosphorylated: phosphorylase ON', x: () => 50, y: () => 96, lx: 50, ly: 70 },
    off: { ar: 'synthase واقف', en: 'Synthase OFF', x: () => 142, y: () => 96, lx: 150, ly: 70 },
    ins: { ar: 'إنسولين: phosphatase بيشيل الفوسفات', en: 'Insulin: phosphatase removes phosphate', x: () => 96, y: () => 50, lx: 130, ly: 40 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    syn: { tab: ['البناء', 'Glycogenesis'], end: 12, ev: [
      cap(0, 'الـ glycogenin بروتين بيبلّش السلسلة.', 'Glycogenin is the protein that starts the chain.'), [0.4, 'tag', 'gn'],
      cap(1.6, 'G1P + UTP ← UDP-glucose، الشكل النشيط اللي بينضاف.', 'G1P + UTP → UDP-glucose, the active form that gets added.'), [2, 'tag', 'udp'],
      cap(4, 'الـ glycogen synthase بيطوّل السلسلة بروابط α-1,4.', 'Glycogen synthase lengthens the chain with α-1,4 bonds.'), [4.4, 'tag', 'a14'],
      cap(7, 'لما توصل 11–12 وحدة، الـ branching enzyme بينقل 6–8 لفرع جديد بـ α-1,6.', 'At 11–12 units the branching enzyme moves 6–8 to a new α-1,6 branch.'), [7.4, 'tag', 'a16']] },
    brk: { tab: ['التكسير', 'Glycogenolysis'], end: 13, ev: [
      cap(0, 'الـ glycogen phosphorylase (مع PLP) بيقطع α-1,4 من الأطراف وبيطلّع G1P.', 'Phosphorylase (with PLP) clips α-1,4 bonds at the tips, releasing G1P.'), [1.6, 'tag', 'phos'],
      cap(5, 'بيوقف قبل نقطة التفرّع بـ 4 وحدات: limit dextrin.', 'It stops 4 units before a branch point: limit dextrin.'), [8.2, 'tag', 'lim'],
      cap(9, 'الـ transferase بينقل 3، والـ α-1,6-glucosidase بيطلّع جلوكوز حر.', 'The transferase moves 3; α-1,6-glucosidase frees one glucose.'), [9.6, 'tag', 'deb']] },
    reg: { tab: ['التنظيم', 'Regulation'], end: 13, ev: [
      cap(0, 'الجلوكاجون أو الأدرينالين بيرتبط بمستقبله...', 'Glucagon or adrenaline binds its receptor...'), [0.4, 'tag', 'horm'],
      cap(1.8, '...فبيتكوّن cAMP وبيشغّل الـ PKA.', '...cAMP forms and switches on PKA.'), [2, 'tag', 'camp'],
      cap(3.6, 'الفسفرة بتشغّل الـ phosphorylase وبتوقّف الـ synthase: تكسير.', 'Phosphorylation turns phosphorylase ON and synthase OFF: breakdown.'), [3.8, 'tag', 'on'], [4.6, 'tag', 'off'],
      cap(7, 'الإنسولين بيجيب phosphatase، فالعكس: البناء بيشتغل.', 'Insulin brings a phosphatase: the reverse, storage switches on.'), [7.4, 'tag', 'ins']] },
  };
  S.def('glycogen', { dive: 'body:liver', title: 'الجلايكوجين', W, H, order: ['syn', 'brk', 'reg'], scenes, tags, fresh, step, paint });
})();
