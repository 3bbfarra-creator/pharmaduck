/* مشهد «الجذور الحرة ومضادات الأكسدة» (2026-12-06), for biochem-data.js (free radicals):
   chain — a radical has an unpaired electron; it steals one from a membrane lipid, which becomes a radical itself
           and attacks its neighbour: lipid peroxidation runs as a chain along the membrane. Vitamin E sits in the
           membrane, gives its electron, and stops the chain.
   scav  — the scavenger enzymes: superoxide dismutase turns superoxide (O₂⁻) into H₂O₂; catalase or glutathione
           peroxidase (with selenium) turn H₂O₂ into water before it makes the OH radical. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const LIP = Array.from({ length: 14 }, (_, i) => 10 + i * 13);
  const VE = 9;                                   // index of the vitamin E molecule

  const fresh = (key) => P.base({ key, hit: -1, rad: { x: -6, y: 30 }, burnt: [], stop: 0, mol: [] });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'chain') {
      if (s.hit < 0) { s.rad.x = P.lerp(-6, LIP[0], Math.min(1, t / 1.6)); s.rad.y = P.lerp(30, 60, Math.min(1, t / 1.6)); if (t >= 1.6) { s.hit = 0; s.burnt.push(0); s.next = t + 0.9; } }
      else if (t > s.next && !s.stop) {
        const i = s.hit + 1;
        if (i === VE) { s.stop = 1; s.stopAt = t; }
        else { s.hit = i; s.burnt.push(i); s.next = t + (s.hit < 4 ? 0.9 : 0.55); }
      }
    } else {
      // O2⁻ appears, SOD converts it, then catalase/GPx convert H2O2
      if (Math.random() < dt * 3 && s.mol.length < 12) s.mol.push({ k: 'o2', x: 6, y: P.rnd(24, 108), st: 0 });
      s.mol.forEach((m) => {
        m.x += 24 * dt;
        if (m.k === 'o2' && m.x > 60) m.k = 'h2o2';
        if (m.k === 'h2o2' && m.x > 124) { m.k = t > 6.5 || m.y < 66 ? 'h2o' : 'oh'; }
      });
      s.mol = s.mol.filter((m) => m.x < W + 6);
    }
  }

  const spark = (g, x, y, t) => { for (let i = 0; i < 4; i += 1) { const a = t * 6 + i * 1.57; P.px(g, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 2, 2, '#fde047'); } };

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    const t = s.t;
    if (s.key === 'chain') {
      // a membrane: two rows of lipid heads with tails
      P.rect(g, 0, 56, W, 40, 'rgba(250,204,21,.05)');
      LIP.forEach((x, i) => {
        const burnt = s.burnt.includes(i);
        const ve = i === VE;
        P.disc(g, x, 56, 4, ve ? '#f97316' : burnt ? '#78716c' : '#38bdf8'); P.blob(g, x, 96, 4, 4, '#38bdf8', 'rgba(0,0,0,.5)');
        P.line(g, x - 1, 60, x - 1, 76, burnt ? '#a8a29e' : '#fde68a'); P.line(g, x + 1, 60, x + 1, 76, burnt ? '#a8a29e' : '#fde68a');
        P.line(g, x - 1, 80, x - 1, 92, '#fde68a'); P.line(g, x + 1, 80, x + 1, 92, '#fde68a');
        if (burnt && i !== s.hit) P.px(g, x - 2, 66, 4, 2, '#ef4444');          // peroxidised
      });
      if (s.hit < 0) { P.blob(g, s.rad.x, s.rad.y, 4, 4, '#f43f5e', 'rgba(0,0,0,.5)'); spark(g, s.rad.x, s.rad.y, t); }
      else if (!s.stop) spark(g, LIP[s.hit], 56, t);
      else { P.ring(g, LIP[VE], 56, 7, '#4ade80'); if (t - s.stopAt < 1.5) spark(g, LIP[VE], 56, t); }
    } else {
      // three stations: SOD, catalase / GPx
      P.rect(g, 56, 14, 10, 104, 'rgba(56,189,248,.15)'); P.rect(g, 120, 14, 10, 52, 'rgba(74,222,128,.15)'); P.rect(g, 120, 70, 10, 48, t > 6.5 ? 'rgba(167,139,250,.25)' : 'rgba(255,255,255,.05)');
      s.mol.forEach((m) => {
        if (m.k === 'o2') { P.blob(g, m.x, m.y, 3, 3, '#f43f5e', 'rgba(0,0,0,.5)'); spark(g, m.x, m.y, t); }
        else if (m.k === 'h2o2') { P.disc(g, m.x - 2, m.y, 2, '#fb923c'); P.disc(g, m.x + 2, m.y, 2, '#fb923c'); }
        else if (m.k === 'h2o') P.disc(g, m.x, m.y, 2, '#7dd3fc');
        else { P.blob(g, m.x, m.y, 3, 3, '#ef4444', 'rgba(0,0,0,.5)'); spark(g, m.x, m.y, t); }
      });
    }
  }

  const tags = {
    rad: { ar: 'جذر حرّ: إلكترون مفرد', en: 'Free radical: unpaired electron', x: (s) => s.rad.x, y: (s) => s.rad.y, lx: 60, ly: 14 },
    steal: { ar: 'بيسرق إلكترون من الدهن', en: 'Steals an electron from a lipid', x: () => LIP[0], y: () => 56, lx: 40, ly: 118 },
    chain: { ar: 'تفاعل متسلسل: أكسدة الدهون', en: 'Chain reaction: lipid peroxidation', x: (s) => LIP[Math.max(0, s.hit)], y: () => 56, lx: 96, ly: 24 },
    vite: { ar: 'فيتامين E بيعطي إلكترونه وبيوقف السلسلة', en: 'Vitamin E donates an electron and stops it', x: () => LIP[VE], y: () => 56, lx: 130, ly: 118 },
    sod: { ar: 'SOD: O₂⁻ ← H₂O₂', en: 'SOD: O₂⁻ → H₂O₂', x: () => 61, y: () => 20, lx: 40, ly: 16 },
    cat: { ar: 'كاتالاز أو GPx (سيلينيوم) ← ماي', en: 'Catalase or GPx (selenium) → water', x: () => 125, y: () => 30, lx: 150, ly: 16 },
    oh: { ar: 'بدونهم: OH· الأخطر', en: 'Without them: the OH· radical', x: () => 125, y: () => 96, lx: 150, ly: 124 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    chain: { tab: ['التفاعل المتسلسل', 'Chain reaction'], end: 11, ev: [
      cap(0, 'الجذر الحرّ عنده إلكترون مفرد، وبدّه يسرق واحد.', 'A free radical has an unpaired electron and wants another.'), [0.4, 'tag', 'rad'],
      cap(1.8, 'بيسرقه من دهن الغشاء، فبيصير الدهن نفسه جذر...', 'It steals one from a membrane lipid, which becomes a radical...'), [2, 'tag', 'steal'],
      cap(3.8, '...وبيهاجم جاره: أكسدة الدهون بتمشي كسلسلة.', '...and attacks its neighbour: lipid peroxidation runs as a chain.'), [4, 'tag', 'chain'],
      cap(6.4, 'فيتامين E بالغشاء بيعطي إلكترونه وبيقطع السلسلة.', 'Vitamin E in the membrane gives its electron and breaks the chain.'), [6.8, 'tag', 'vite']] },
    scav: { tab: ['الإنزيمات الكانسة', 'Scavengers'], end: 12, ev: [
      cap(0, 'الـ superoxide (O₂⁻) بيتكوّن طبيعيًا بالميتوكوندريا.', 'Superoxide (O₂⁻) forms normally in mitochondria.'),
      cap(2.4, 'الـ SOD بيحوّله لـ H₂O₂.', 'SOD turns it into H₂O₂.'), [2.6, 'tag', 'sod'],
      cap(4.4, 'إذا ما في مين يكمّل، الـ H₂O₂ بيعطي OH·، أخطر جذر.', 'If nothing finishes the job, H₂O₂ gives OH·, the worst radical.'), [4.8, 'tag', 'oh'],
      cap(6.8, 'الكاتالاز أو الـ glutathione peroxidase (بالسيلينيوم) بيحوّلوه لماي.', 'Catalase or glutathione peroxidase (selenium) turn it into water.'), [7, 'tag', 'cat']] },
  };
  S.def('radical', { dive: 'body:skin', title: 'الجذور الحرة ومضادات الأكسدة', W, H, order: ['chain', 'scav'], scenes, tags, fresh, step, paint });
})();
