/* مشهد «النقل عبر الغشاء» (2026-12-05):
   simple     — جزيئات صغيرة غير قطبية (O2، CO2) بتمرّ من بين الدهون مع تدرّج التركيز، بدون طاقة.
   facilitated — الجلوكوز بيحتاج ناقل (GLUT) بيغيّر شكله، مع التدرّج وبدون طاقة؛ والناقل بيتشبّع.
   active     — مضخة الصوديوم والبوتاسيوم: بتطلّع 3 Na+ وبتدخّل 2 K+ عكس التدرّج، وبتصرف ATP. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MT = 58, MB = 74;                     // the membrane
  const CX = [60, 132];                       // carriers
  const fresh = (key) => P.base({ key, mol: [], car: CX.map((x) => ({ x, ph: 0, load: [] })), atp: [], cyc: 0 });
  function seed(s) {
    const k = s.key;
    const n = (t, up, count) => { for (let i = 0; i < count; i += 1) s.mol.push({ t, x: P.rnd(6, W - 6), y: up ? P.rnd(6, MT - 6) : P.rnd(MB + 6, H - 6), vx: P.rnd(-14, 14), vy: P.rnd(-14, 14) }); };
    if (k === 'simple') { n('o2', true, 22); n('o2', false, 3); n('ion', true, 6); }
    if (k === 'facilitated') { n('glc', true, 20); n('glc', false, 3); }
    if (k === 'active') { n('na', true, 18); n('na', false, 5); n('k', true, 4); n('k', false, 16); }
  }
  function step(s, dt) {
    if (!s.seeded) { s.seeded = 1; seed(s); }
    const k = s.key;
    s.mol.forEach((m) => {
      if (m.held) return;
      m.x += m.vx * dt; m.y += m.vy * dt; m.vx += P.rnd(-30, 30) * dt; m.vy += P.rnd(-30, 30) * dt;
      if (m.x < 4 || m.x > W - 4) m.vx = -m.vx;
      const top = m.y < MT + 8;
      const pass = m.t === 'o2';                         // only small non-polar molecules cross the lipid itself
      if (top && m.y > MT - 2 && !pass) { m.y = MT - 2; m.vy = -Math.abs(m.vy); }
      if (!top && m.y < MB + 2 && !pass) { m.y = MB + 2; m.vy = Math.abs(m.vy); }
      if (m.y < 4) m.vy = Math.abs(m.vy); if (m.y > H - 4) m.vy = -Math.abs(m.vy);
      // carriers pick things up
      s.car.forEach((c) => {
        if (Math.abs(c.x - m.x) > 11 || c.ph !== 0) return;
        if (k === 'facilitated' && m.t === 'glc' && m.y < MT && m.y > MT - 14 && !c.load.length) { c.load.push(m); m.held = 1; c.ph = 1; c.dir = 1; }
        if (k === 'active' && m.t === 'na' && m.y > MB && m.y < MB + 8 && c.load.filter((q) => q.t === 'na').length < 3) { c.load.push(m); m.held = 1; }
      });
    });
    s.car.forEach((c) => {
      if (k === 'facilitated' && c.ph) { c.ph += dt * 2.4; if (c.ph > 1.8) { c.load.forEach((m) => { m.held = 0; m.y = MB + 4; m.vy = 12; }); c.load = []; c.ph = 0; } }
      if (k === 'active') {
        const na = c.load.filter((q) => q.t === 'na');
        if (c.ph === 0 && na.length === 3) { c.ph = 1; s.atp.push({ x: c.x, y: MB + 12, life: 0 }); }   // ATP spent: the pump turns
        if (c.ph > 0) {
          c.ph += dt * 1.2;
          if (c.ph > 1.8 && c.ph < 1.9) { na.forEach((m) => { m.held = 0; m.y = MT - 4; m.vy = -14; }); c.load = c.load.filter((q) => q.t !== 'na'); }
          if (c.ph > 1.9 && c.load.length < 2) { const kk = s.mol.find((m) => m.t === 'k' && !m.held && m.y < MT && Math.abs(m.x - c.x) < 40); if (kk) { c.load.push(kk); kk.held = 1; } }
          if (c.ph > 3) { c.load.forEach((m) => { m.held = 0; m.y = MB + 4; m.vy = 14; }); c.load = []; c.ph = 0; s.cyc += 1; }
        }
      }
      c.load.forEach((m, i) => { m.x = c.x - 3 + (i % 3) * 3; m.y = (MT + MB) / 2 + (c.ph > 1.8 && k === 'active' ? -4 : 2) + Math.floor(i / 3) * 3; });
    });
    s.atp.forEach((a) => { a.life += dt; }); s.atp = s.atp.filter((a) => a.life < 1);
  }
  function paint(g, s) {
    const k = s.key;
    P.stripes(g, 0, MT, '#13283a', '#163044', 6); P.stripes(g, MB, H, '#3a1630', '#44193a', 6);
    for (let x = 0; x < W; x += 4) { P.disc(g, x + 1, MT + 1, 1, '#f2c6a0'); P.disc(g, x + 1, MB - 2, 1, '#d99c76'); P.px(g, x + 1, MT + 3, 1, MB - MT - 6, '#b46a5a'); }
    if (k !== 'simple') s.car.forEach((c) => {
      const open = k === 'facilitated' ? (c.ph > 0.9 ? 'down' : 'up') : (c.ph > 1.8 ? 'up' : 'down');
      const col = k === 'active' ? '#a78bfa' : '#34d399';
      P.rect(g, c.x - 9, MT - 4, 6, MB - MT + 8, col); P.rect(g, c.x + 3, MT - 4, 6, MB - MT + 8, col);
      P.rect(g, c.x - 3, open === 'up' ? MT - 4 : MB, 6, 4, col);
    });
    s.atp.forEach((a) => { P.disc(g, a.x, a.y + a.life * 6, 3, `rgba(250,204,21,${(1 - a.life).toFixed(2)})`); });
    s.mol.forEach((m) => {
      const c = m.t === 'o2' ? '#93c5fd' : m.t === 'ion' ? '#f472b6' : m.t === 'glc' ? '#fde047' : m.t === 'na' ? '#fb923c' : '#4ade80';
      if (m.t === 'glc') { P.rect(g, m.x - 2, m.y - 2, 5, 4, c); } else P.rect(g, m.x - 1, m.y - 1, 3, 3, c);
    });
    // how many are on each side
    const up = (t) => s.mol.filter((m) => m.t === t && m.y < MT).length, dn = (t) => s.mol.filter((m) => m.t === t && m.y > MB).length;
    const main = k === 'simple' ? 'o2' : k === 'facilitated' ? 'glc' : 'na';
    P.rect(g, W - 8, 6, 4, Math.min(48, up(main) * 2), '#ffffff55'); P.rect(g, W - 8, MB + 4, 4, Math.min(52, dn(main) * 2), '#ffffff55');
  }
  const tags = {
    out: { ar: 'برّا الخلية', en: 'Outside', always: true, x: () => 24, y: () => 8 },
    in: { ar: 'جوّا الخلية', en: 'Inside', always: true, x: () => 24, y: () => H - 8 },
    lip: { ar: 'طبقتين دهون', en: 'Lipid bilayer', x: () => 150, y: () => MT + 6, lx: 120, ly: 40 },
    o2: { ar: 'O2 وCO2 بيمرّوا', en: 'Small non-polar pass', x: (s) => { const m = s.mol.find((q) => q.t === 'o2' && q.y > MT && q.y < MB); return m ? m.x : 100; }, y: () => MT + 8, lx: 110, ly: 100 },
    ion: { ar: 'الأيونات ما بتمرّ', en: 'Ions can’t', x: (s) => { const m = s.mol.find((q) => q.t === 'ion'); return m ? m.x : 50; }, y: (s) => { const m = s.mol.find((q) => q.t === 'ion'); return m ? m.y : 30; }, lx: 60, ly: 40 },
    glut: { ar: 'ناقل GLUT', en: 'GLUT carrier', x: () => CX[0], y: () => MT + 4, lx: 100, ly: 100 },
    pump: { ar: 'مضخة Na/K', en: 'Na⁺/K⁺-ATPase', x: () => CX[1], y: () => MT + 4, lx: 100, ly: 40 },
    atp: { ar: 'ATP', en: 'energy used', x: () => CX[1], y: () => MB + 14, lx: 150, ly: 110 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    simple: { tab: ['انتشار بسيط', 'Simple diffusion'], end: 10, ev: [cap(0, 'O2 وCO2 صغار وغير قطبيين، فبيمرّوا من بين الدهون.', 'Small non-polar O₂ and CO₂ slip through the lipid.'), [1, 'tag', 'lip'], [2.5, 'tag', 'o2'],
      cap(5, 'من التركيز العالي للواطي، بدون طاقة؛ والأيونات ما بتقدر.', 'High → low concentration, no energy; ions can’t.'), [5.5, 'tag', 'ion']] },
    facilitated: { tab: ['انتشار مُيسَّر', 'Facilitated'], end: 11, ev: [cap(0, 'الجلوكوز كبير وقطبي، فبيحتاج ناقل GLUT.', 'Glucose needs a GLUT carrier.'), [0.5, 'tag', 'glut'],
      cap(4, 'الناقل بيغيّر شكله وبيدخّله، مع التدرّج وبدون طاقة.', 'The carrier flips to bring it in: down the gradient, no ATP.'),
      cap(7.5, 'وعدد النواقل محدود، فبيتشبّع.', 'Carriers are limited, so it saturates.')] },
    active: { tab: ['نقل فعّال', 'Active transport'], end: 12, ev: [cap(0, 'مضخة الصوديوم والبوتاسيوم بتشتغل عكس التدرّج.', 'The Na⁺/K⁺ pump works against the gradients.'), [0.5, 'tag', 'pump'],
      cap(3.5, 'كل دورة بتصرف ATP: بتطلّع 3 صوديوم وبتدخّل 2 بوتاسيوم.', 'Each cycle uses ATP: 3 Na⁺ out, 2 K⁺ in.'), [3.8, 'tag', 'atp'],
      cap(8, 'وهيك بيضل الصوديوم برّا عالي والبوتاسيوم جوّا عالي.', 'Keeping Na⁺ high outside and K⁺ high inside.')] },
  };
  S.def('transport', { dive: 'body:gut', title: 'النقل عبر الغشاء', W, H, order: ['simple', 'facilitated', 'active'], scenes, tags, fresh, step, paint });
})();
