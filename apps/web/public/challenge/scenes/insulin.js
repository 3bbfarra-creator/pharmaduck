/* مشهد «الإنسولين ودخول الجلوكوز» (2026-12-05): الدم فوق، غشاء خلية عضل أو دهن بالنص، والخلية تحت. مستقبل الإنسولين
   على الغشاء، ونواقل GLUT4 مخبّاية بحويصلات جوّا الخلية:
   normal — الإنسولين بيرتبط بمستقبله، فحويصلات GLUT4 بتطلع للغشاء، والجلوكوز بيدخل والسكر بالدم بينزل.
   t1     — النوع الأول: خلايا بيتا انهدمت فما في إنسولين؛ GLUT4 بتضل جوّا، الجلوكوز بيتجمّع بالدم، والخلية جوعانة
            بتحرق دهون فبتطلع كيتونات (الحماض الكيتوني).
   t2     — النوع التاني: في إنسولين (وكتير كمان) بس المستقبل ما بيرد منيح (مقاومة الإنسولين)، فنواقل قليلة بتطلع
            والسكر بيضل عالي. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MEM = 62, RX = 34;                               // membrane row, receptor x
  const SLOTS = [86, 114, 142, 170];                     // where GLUT4 fuses
  const fresh = (key) => P.base({ key, G: key === 'normal' ? 160 : 230, glu: Array.from({ length: key === 'normal' ? 14 : 22 }, () => ({ x: P.rnd(6, W - 6), y: P.rnd(8, MEM - 8), vx: P.rnd(-6, 6), vy: P.rnd(-4, 4), in: 0 })),
    ins: [], bound: 0, ves: SLOTS.map((x, i) => ({ x, y: 102 + (i % 2) * 10, up: 0 })), ket: [], atp: [], fat: 1, spawnI: 0.8 });
  function step(s, dt) {
    const k = s.key;
    // insulin arriving from the pancreas (none in type 1; plenty in type 2)
    s.spawnI -= dt;
    if (k !== 't1' && s.t > 0.8 && s.spawnI <= 0 && s.ins.length < (k === 't2' ? 9 : 4)) { s.spawnI = k === 't2' ? 0.45 : 0.8; s.ins.push({ x: P.rnd(10, 60), y: 4, b: 0 }); }
    s.ins.forEach((m) => { if (!m.b) { m.x += (RX - m.x) * dt * 1.2; m.y += (MEM - 10 - m.y) * dt * 1.2; if (Math.abs(m.y - (MEM - 10)) < 2 && Math.abs(m.x - RX) < 3) m.b = 1; } });
    s.bound = s.ins.some((m) => m.b) ? Math.min(1, s.bound + dt) : s.bound;
    // GLUT4 vesicles go up — all of them normally, one in insulin resistance
    const go = k === 'normal' ? 4 : k === 't2' ? 1 : 0;
    s.ves.forEach((v, i) => { if (s.bound >= 1 && i < go && s.t > 3 + i * 0.5) v.up = Math.min(1, v.up + dt * 0.7); v.y = P.lerp(102 + (i % 2) * 10, MEM, P.ease(v.up)); });
    const open = s.ves.filter((v) => v.up >= 1);
    // glucose drifting; through an open GLUT4 it enters the cell
    s.glu.forEach((g) => {
      if (g.in) { g.y += 14 * dt; g.in += dt; return; }
      if (open.length) { const near = open.reduce((b, v) => (Math.abs(v.x - g.x) < Math.abs(b.x - g.x) ? v : b)); g.vx += Math.sign(near.x - g.x) * 10 * dt; g.vy += 8 * dt; }
      g.vx = Math.max(-14, Math.min(14, g.vx)); g.vy = Math.max(-10, Math.min(14, g.vy));
      g.x += g.vx * dt; g.y += g.vy * dt; if (g.x < 4 || g.x > W - 4) g.vx *= -1; if (g.y < 6 || g.y > MEM - 6) g.vy *= -1;
      const gate = open.find((v) => Math.abs(v.x - g.x) < 10);
      if (gate && g.y > MEM - 16) { g.x = gate.x; g.in = 0.01; s.G = Math.max(95, s.G - 4.5); }
    });
    s.glu.filter((g) => g.in > 1.4).forEach((g) => { s.atp.push({ x: g.x, y: 112, life: 0 }); g.in = -1; });
    s.glu = s.glu.filter((g) => g.in >= 0);
    // more glucose keeps arriving in diabetes (liver + meals), the level stays high
    if (k !== 'normal' && Math.random() < dt * 0.9 && s.glu.filter((g) => !g.in).length < 26) { s.glu.push({ x: P.rnd(6, W - 6), y: 8, vx: P.rnd(-6, 6), vy: P.rnd(2, 5), in: 0 }); s.G = Math.min(320, s.G + 3); }
    s.atp.forEach((a) => { a.life += dt; a.y -= 4 * dt; }); s.atp = s.atp.filter((a) => a.life < 1);
    // a starving cell burns fat → ketones out to the blood
    if (k === 't1' && s.t > 7) { s.fat = Math.max(0.2, s.fat - dt * 0.08); if (Math.random() < dt * 3) s.ket.push({ x: P.rnd(70, 180), y: 118, vy: -P.rnd(10, 16) }); }
    s.ket.forEach((q) => { q.y += q.vy * dt; if (q.y < MEM + 2 && q.y > MEM - 3) q.y = MEM - 3; if (q.y < 6) q.vy = Math.abs(q.vy) * 0.2; }); s.ket = s.ket.filter((q) => q.y < H).slice(-24);
  }
  const hexa = (g, x, y, c) => { P.rect(g, x - 1, y - 2, 3, 1, c); P.rect(g, x - 2, y - 1, 5, 3, c); P.rect(g, x - 1, y + 2, 3, 1, c); };
  function paint(g, s) {
    P.stripes(g, 0, MEM, '#3b0d14', '#43111a', 6);                         // blood
    P.stripes(g, MEM + 4, H, '#2a1d14', '#2f2117', 6);                       // the cell
    for (let x = 0; x < W; x += 4) { P.rect(g, x, MEM, 3, 2, '#f2c6a0'); P.rect(g, x, MEM + 2, 3, 2, '#d99c76'); }
    // fat droplet in the cell (shrinks when it is burnt)
    P.disc(g, 40, 108, Math.round(6 + 8 * s.fat), '#fde68a'); P.disc(g, 40, 108, Math.round(4 + 6 * s.fat), '#facc15');
    // insulin receptor (Y) — dull grey in resistance
    const rc = s.key === 't2' ? '#64748b' : s.bound >= 1 ? '#55e0c8' : '#5b6f9e';
    P.rect(g, RX - 1, MEM - 6, 3, 14, rc); P.rect(g, RX - 6, MEM - 10, 3, 6, rc); P.rect(g, RX + 4, MEM - 10, 3, 6, rc);
    if (s.bound >= 1 && s.key !== 't2') for (let y = MEM + 8; y < MEM + 30; y += 4) P.px(g, RX + 6 + (y - MEM) * 1.2, y, 2, 2, '#55e0c8');   // the signal
    s.ins.forEach((m) => { P.disc(g, m.x, m.y, 2, '#60a5fa'); P.px(g, m.x - 1, m.y - 1, 1, 1, '#dbeafe'); });
    // GLUT4: a vesicle inside, a channel once fused
    s.ves.forEach((v) => {
      if (v.up >= 1) { P.rect(g, v.x - 4, MEM - 3, 3, 9, '#a3e635'); P.rect(g, v.x + 2, MEM - 3, 3, 9, '#a3e635'); }
      else { P.ring(g, v.x, v.y, 6, '#f2c6a0'); P.rect(g, v.x - 2, v.y - 2, 5, 5, '#a3e635'); }
    });
    s.glu.forEach((q) => hexa(g, q.x, q.y, '#fbbf24'));
    s.atp.forEach((a) => P.px(g, a.x, a.y, 2, 2, `rgba(250,204,21,${(1 - a.life).toFixed(2)})`));
    s.ket.forEach((q) => P.disc(g, q.x, q.y, 1, '#c084fc'));
  }
  const tags = {
    rec: { ar: 'مستقبل الإنسولين', en: 'Insulin receptor', x: () => RX, y: () => MEM - 8, lx: 30, ly: 28 },
    ins: { ar: 'إنسولين', en: 'Insulin', x: (s) => (s.ins[0] ? s.ins[0].x : 20), y: (s) => (s.ins[0] ? s.ins[0].y : 10), lx: 70, ly: 12 },
    glut: { ar: 'GLUT4 جوّا الخلية', en: 'GLUT4 vesicles', x: () => SLOTS[1], y: () => 104, lx: 120, ly: 88 },
    gate: { ar: 'الجلوكوز بيدخل', en: 'Glucose enters', x: () => SLOTS[0], y: () => MEM, lx: 110, ly: 22 },
    high: { ar: 'سكر الدم عالي', en: 'Hyperglycaemia', x: () => 140, y: () => 20, lx: 140, ly: 10 },
    ket: { ar: 'كيتونات', en: 'Ketones → DKA', x: (s) => (s.ket[0] ? s.ket[0].x : 120), y: (s) => (s.ket[0] ? s.ket[0].y : 40), lx: 60, ly: 30 },
    res: { ar: 'المستقبل ما بيرد منيح', en: 'Insulin resistance', x: () => RX, y: () => MEM + 4, lx: 40, ly: 90 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    normal: { tab: ['الطبيعي', 'Normal'], end: 12, ev: [cap(0, 'بعد الأكل السكر بالدم عالي، ونواقل GLUT4 مخبّاية جوّا خلية العضل أو الدهن.', 'After a meal blood glucose is high; GLUT4 waits inside the cell.'), [0.5, 'tag', 'glut'],
      cap(2, 'البنكرياس بيفرز إنسولين، وبيرتبط بمستقبله.', 'The pancreas releases insulin; it binds its receptor.'), [2, 'tag', 'ins'], [3, 'tag', 'rec'],
      cap(4.5, 'الإشارة بتطلّع حويصلات GLUT4 للغشاء، فبينفتحلها باب.', 'The signal moves GLUT4 to the membrane.'),
      cap(7.5, 'الجلوكوز بيدخل الخلية وبيصير طاقة، والسكر بالدم بينزل.', 'Glucose enters and is used; blood glucose falls.'), [7.5, 'tag', 'gate']] },
    t1: { tab: ['النوع الأول', 'Type 1'], end: 14, ev: [cap(0, 'بالنوع الأول المناعة هدمت خلايا بيتا، فما في إنسولين.', 'Type 1: autoimmune loss of β-cells → no insulin.'), [0.5, 'tag', 'rec'],
      cap(3.5, 'المستقبل فاضي، فـ GLUT4 بتضل جوّا والجلوكوز ما بيدخل.', 'Empty receptor: GLUT4 stays in, glucose stays out.'), [3.5, 'tag', 'glut'], [5.5, 'tag', 'high'],
      cap(7.5, 'الخلية جوعانة بنص السكر، فبتحرق دهون…', 'The cell starves amid plenty and burns fat…'),
      cap(10, '…وبتطلع كيتونات بتحمّض الدم: الحماض الكيتوني. العلاج إنسولين.', '…making ketones → DKA. Treatment: insulin.'), [10, 'tag', 'ket']] },
    t2: { tab: ['النوع التاني', 'Type 2'], end: 13, ev: [cap(0, 'بالنوع التاني في إنسولين، وأحياناً أكتر من الطبيعي.', 'Type 2: insulin is there — often more than normal.'), [1, 'tag', 'ins'],
      cap(4, 'بس المستقبل ما بيرد منيح: مقاومة الإنسولين.', 'But the receptor responds poorly: insulin resistance.'), [4, 'tag', 'res'],
      cap(7.5, 'نواقل قليلة بتطلع، فالسكر بيضل عالي؛ الميتفورمين والرياضة بيحسّنوا الحساسية.', 'Few GLUT4 reach the surface; glucose stays high. Metformin and exercise help.'), [8, 'tag', 'high']] },
  };
  S.def('insulin', { dive: 'body:pancreas', title: 'الإنسولين ودخول الجلوكوز', W, H, order: ['normal', 't1', 't2'], scenes, tags, fresh, step, paint,
    badge: (s) => `GLUCOSE ${Math.round(s.G)} mg/dl` });
})();
