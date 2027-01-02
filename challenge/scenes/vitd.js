/* مشهد «فيتامين D» (2026-12-06), for biochem-data.js («Formation of vitamin D», «Activation and effects»):
   make — UV-B on the skin turns 7-dehydrocholesterol into cholecalciferol (D3); food adds more. In the liver
          25-hydroxylase makes 25-OH-D3 (the storage form measured in blood); in the kidney 1α-hydroxylase
          makes calcitriol, 1,25-(OH)₂-D3, the active hormone. PTH switches on the kidney step.
   act  — calcitriol raises blood calcium: more Ca²⁺ absorbed from the gut (calbindin), less lost in urine, and
          calcium released from bone when needed. Lack → rickets in children, osteomalacia in adults. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const SKIN = [28, 34], LIVER = [96, 44], KID = [160, 72];

  /* ---------- skin: the cinematic opening (2026-12-06) — sun on an arm → dive into the skin → UV-B hits 7-DHC → D3 to the blood ---------- */
  const ARM = (x) => 128 - x * 0.34;                 // arm centre line in the outdoor shot
  const ZP = [96, ARM(96)];                          // where the camera dives in
  // the skin cross-section
  const SC = 22, EP = 27, BAS = 76, DER = 84, CAP = 112;
  const ROWS = [[EP + 1, 10, 4], [EP + 12, 16, 0], [EP + 29, 17, 9]];      // [y, h, x-offset]: flattened granular row on top, then spinous cells
  const CELLS = [];
  ROWS.forEach(([y, h, off], r) => { for (let x = -off; x < W; ) { const w = (r === 0 ? 22 : 16) + ((x * 7 + r * 5) % 7); CELLS.push({ x, y: y + ((x * 3) % 3) - 1, w, h, r, tone: ((x * 13 + r * 7) % 5) / 5 }); x += w + 1; } });
  // 7-dehydrocholesterol sits in the cell membranes: pick spots on cell edges
  const DHC = CELLS.filter((c, i) => i % 2 === 0 && c.x > 8 && c.x + c.w < W - 8).slice(0, 12).map((c, i) => ({ x: c.x + (i % 2 ? c.w : 0), y: c.y + 4 + (i * 3) % 7, st: 'dhc', at: 0, dx: 0 }));

  function freshSkin() {
    return { cam: null, fl: 0, ph: [], dhc: DHC.map((d) => ({ ...d })), next: 0, clock: 'REAL TIME', rbc: Array.from({ length: 10 }, (_, i) => i * 20) };
  }
  function stepSkin(s, dt) {
    const t = s.t;
    // the dive: brackets close in, the camera zooms, a white flash, then the inside view
    if (t < 2.8) s.cam = null;
    else if (t < 3.6) s.cam = { x: ZP[0], y: ZP[1], z: 1 + 7 * P.ease((t - 2.8) / 0.8) };
    else s.cam = null;
    s.fl = t < 3.25 ? 0 : t < 3.6 ? (t - 3.25) / 0.35 : Math.max(0, 1 - (t - 3.6) / 0.6);
    s.inside = t >= 3.6;
    if (!s.inside) return;
    // a slow push-in on the first hit, then back out
    const hit0 = s.dhc[0];
    const zk = t < 6 ? 0 : t < 6.8 ? P.ease((t - 6) / 0.8) : t < 8.8 ? 1 : t < 9.6 ? 1 - P.ease((t - 8.8) / 0.8) : 0;
    if (zk > 0) s.cam = { x: hit0.x, y: hit0.y, z: 1 + zk * 1.3 };
    s.clock = t < 9 ? 'SLOW MO' : t < 12 ? 'x60  MIN' : 'x3600  HR';
    // UV-B photons aimed at the 7-DHC molecules, one after another
    if (t > 6.6 && s.next < s.dhc.length && t > 6.6 + s.next * (s.next < 2 ? 1.6 : 0.45)) {
      const d = s.dhc[s.next]; s.ph.push({ x: d.x - (d.y + 6) * 0.55, y: -6, tx: d.x, ty: d.y, i: s.next }); s.next += 1;
    }
    if (t > 9 && Math.random() < dt * 4) s.ph.push({ x: P.rnd(-30, 160), y: -6, tx: null });
    s.ph.forEach((p) => {
      const sp = t < 9 ? 70 : 150; p.x += 0.55 * sp * dt; p.y += sp * dt;
      if (p.tx != null && p.y >= p.ty) { const d = s.dhc[p.i]; d.st = 'pre'; d.at = t; p.dead = 1; }
      if (p.tx == null && p.y > BAS - 6) p.dead = 1;
    });
    s.ph = s.ph.filter((p) => !p.dead);
    s.dhc.forEach((d, i) => {
      if (d.st === 'pre' && t - d.at > 1.2) { d.st = 'd3'; d.at = t; }
      else if (d.st === 'd3' && t - d.at > (t < 9 ? 1.4 : 0.4)) { d.y += (t < 12 ? 14 : 30) * dt; d.x += Math.sin(t * 2 + i) * 4 * dt; if (d.y >= CAP + 4) { d.st = 'blood'; d.y = CAP + 4 + (i % 3) * 2; } }
      else if (d.st === 'blood') d.x += 34 * dt;
    });
    s.rbc = s.rbc.map((x) => (x + 34 * dt) % (W + 20));
  }

  function paintOutdoor(g, s) {
    const t = s.t;
    P.grad(g, 0, 0, W, 70, '#38bdf8', '#e0f2fe');
    // clouds
    [[30, 18], [120, 10], [170, 26]].forEach(([x, y], i) => { const cx = (x + t * 3 * (i + 1)) % (W + 40) - 20; P.blob(g, cx, y, 10, 4, '#ffffff', '#cbd5e1'); P.blob(g, cx + 8, y - 2, 7, 4, '#ffffff', '#cbd5e1'); });
    // hills and grass
    for (let x = 0; x < W; x += 1) { const h1 = 52 + Math.sin(x * 0.04) * 6, h2 = 62 + Math.sin(x * 0.07 + 1) * 4; P.px(g, x, h1, 1, H, '#86efac'); P.px(g, x, h2, 1, H, '#4ade80'); }
    for (let i = 0; i < 70; i += 1) { const x = (i * 37) % W, y = 66 + (i * 23) % 66; P.px(g, x, y, 1, 2, '#16a34a'); if (i % 4 === 0) P.px(g, x + 1, y - 1, 2, 2, ['#f472b6', '#fde047', '#ffffff', '#fb7185'][i % 3]); }
    // the sun with its rays falling on the arm
    P.glow(g, 14, 10, 34, '255,240,170', 0.9); P.blob(g, 14, 10, 8, 8, '#fef08a', '#facc15', '#ffffff');
    P.rays(g, t, { n: 4, x0: 14, y0: 14, ang: 1.05, len: 140, gap: 9, w: 3, a: 0.32, rgb: '255,236,160' });
    // the arm: outlined, lit on top, shaded below; a bracelet near the hand
    for (let x = -4; x < W + 4; x += 1) {
      const c = ARM(x), hw = 15 - x * 0.025 - Math.max(0, x - 150) * 0.06;   // narrows toward the wrist, the hand is out of frame
      P.px(g, x, c - hw - 1, 1, hw * 2 + 3, '#7c4a2d');
      P.px(g, x, c - hw, 1, hw * 2 + 1, '#f2c6a0');
      P.px(g, x, c - hw, 1, 3, '#fde4cf'); P.px(g, x, c + hw - 4, 1, 4, '#d99c76');
    }
    // a watch on the wrist, right at the edge of the frame
    for (let x = 168; x < 176; x += 1) { const c = ARM(x); P.px(g, x, c - 14, 1, 29, '#3f3f46'); P.px(g, x, c - 14, 1, 2, '#71717a'); }
    P.blob(g, 172, ARM(172) - 1, 6, 6, '#e5e7eb', '#3f3f46', '#ffffff'); P.px(g, 172, ARM(172) - 4, 1, 3, '#3f3f46'); P.px(g, 172, ARM(172) - 1, 3, 1, '#3f3f46');
    // focus brackets closing in on the skin
    if (t > 1.6) { const k = P.ease((t - 1.6) / 1.1), w = P.lerp(44, 14, k), h = P.lerp(32, 10, k); P.brackets(g, ZP[0] - w / 2, ZP[1] - h / 2, w, h, '#ffffff', 4); }
  }

  function paintSkinInside(g, s) {
    const t = s.t;
    // air above the skin, UV-B coming down
    P.grad(g, 0, 0, W, SC, '#0b1020', '#1e1b4b');
    P.rays(g, t, { n: 7, x0: -40, y0: 0, ang: 0.5, len: 90, gap: 30, w: 2, a: 0.16, rgb: '196,181,253', stop: (x) => BAS - 4 });
    // stratum corneum: flat dead flakes
    for (let x = -6; x < W; x += 16) P.cell(g, x + ((x / 16) % 2 ? 3 : 0), SC, 15, 5, '#e7d3b0', '#8b6f47');
    // epidermis: keratinocytes with nuclei
    P.px(g, 0, EP, W, BAS - EP, '#5b2240');
    CELLS.forEach((c) => {
      if (c.r === 0) { P.cell(g, c.x, c.y, c.w, c.h, P.mix('#f3d3c4', '#ead0b8', c.tone), '#8b5e4a'); for (let i = 0; i < 4; i += 1) P.px(g, c.x + 3 + i * 5, c.y + 3 + (i % 2) * 3, 2, 2, '#6b3b2a'); }   // keratohyalin granules
      else P.cell(g, c.x, c.y, c.w, c.h, P.mix('#fbcfe0', '#f5b5cb', c.tone), '#9d4b6a', P.mix('#c084fc', '#a855f7', c.tone));
    });
    // basal layer: tall cells, each with a little melanin cap over its nucleus
    for (let x = -2; x < W; x += 9) { P.cell(g, x, BAS, 8, 9, '#e879a8', '#9d174d', '#7e22ce'); P.px(g, x + 2, BAS + 2, 4, 1, '#7c4a2d'); }
    // two melanocytes reaching up between the cells
    [40, 132].forEach((mx) => { P.blob(g, mx, BAS + 4, 5, 4, '#c08457', '#5b3a1e', '#e8b88a');
      [[-12, -26], [-4, -34], [6, -30], [14, -22]].forEach(([dx, dy], i) => { P.line(g, mx, BAS + 1, mx + dx * 0.5, BAS + 1 + dy * 0.5, '#a16207', 2); P.line(g, mx + dx * 0.5, BAS + 1 + dy * 0.5, mx + dx, BAS + 1 + dy, '#c08457'); P.px(g, mx + dx - 1, BAS + dy, 3, 2, '#7c4a2d'); }); });
    // basement membrane and dermis with collagen fibres
    for (let x = 0; x < W; x += 1) P.px(g, x, DER + Math.round(Math.sin(x * 0.12) * 1.5), 1, 2, '#fde4cf');
    P.px(g, 0, DER + 2, W, CAP - DER - 2, '#d9707f');
    for (let i = 0; i < 9; i += 1) { const y0 = DER + 6 + (i % 3) * 8; for (let x = 0; x < W; x += 1) P.px(g, x, y0 + Math.round(Math.sin(x * 0.08 + i) * 3), 1, 1, 'rgba(255,228,230,.35)'); }
    // the capillary with flowing red cells
    P.px(g, 0, CAP, W, 2, '#7f1d1d'); P.px(g, 0, CAP + 2, W, 12, '#b91c1c'); P.px(g, 0, CAP + 14, W, 2, '#7f1d1d');
    s.rbc.forEach((x, i) => P.blob(g, x - 10, CAP + 8 + (i % 2) * 2, 4, 3, '#ef4444', '#7f1d1d', '#fca5a5'));
    // the molecules
    s.dhc.forEach((d) => {
      if (d.st === 'dhc') { P.blob(g, d.x, d.y, 2, 2, '#fef9c3', '#a16207'); return; }
      if (d.st === 'pre') { const k = (t - d.at) / 1.2; P.glow(g, d.x, d.y, 10 * (1 - k) + 3, '196,181,253', 0.9 * (1 - k)); P.blob(g, d.x, d.y, 2, 2, P.mix('#fef9c3', '#fdba74', k), '#a16207'); return; }
      P.blob(g, d.x, d.y, 2, 2, '#fb923c', '#7c2d12', '#fed7aa');
      if (d.st === 'blood') P.blob(g, d.x + 4, d.y, 2, 2, '#60a5fa', '#1e3a8a');
    });
    // photons: a bright head and a short trail
    s.ph.forEach((p) => { for (let k = 0; k < 7; k += 1) P.px(g, p.x - k * 0.55 * 1.4, p.y - k * 1.4, 1, 1, `rgba(221,214,254,${1 - k / 7})`); P.glow(g, p.x, p.y, 4, '196,181,253', 0.8); });
    // where the blood is heading
    if (t > 13) { P.px(g, W - 16, CAP - 6, 10, 1, '#fde68a'); P.px(g, W - 8, CAP - 7, 2, 3, '#fde68a'); }
  }
  // the skin tab's own paint, with the flash on top
  function paintSkin(g, s) { (s.inside ? paintSkinInside : paintOutdoor)(g, s); P.flash(g, s.fl, W, H); }

  const fresh = (key) => P.base(Object.assign({ key, m: [], ca: [], bone: 0.5, blood: 0.4 }, key === 'skin' ? freshSkin() : {}));

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'skin') { stepSkin(s, dt); return; }
    if (s.key === 'make') {
      if (t > 1 && Math.random() < dt * 3) s.m.push({ x: SKIN[0], y: SKIN[1], st: 0, k: 0 });
      s.m.forEach((m) => {
        m.k += dt / 1.8;
        const a = m.st === 0 ? SKIN : m.st === 1 ? LIVER : KID, b = m.st === 0 ? LIVER : m.st === 1 ? KID : [KID[0] - 30, 116];
        m.x = P.lerp(a[0], b[0], Math.min(1, m.k)); m.y = P.lerp(a[1], b[1], Math.min(1, m.k)) - Math.sin(Math.min(1, m.k) * Math.PI) * 10;
        if (m.k >= 1) { m.st += 1; m.k = 0; }
      });
      s.m = s.m.filter((m) => m.st < 3);
    } else {
      const on = Math.min(1, t / 2);
      if (Math.random() < dt * 10 * on) s.ca.push({ x: 20, y: P.rnd(96, 120), k: 0, from: 'gut' });
      if (t > 6 && Math.random() < dt * 4) s.ca.push({ x: 160, y: P.rnd(96, 118), k: 0, from: 'bone' });
      s.ca.forEach((c) => { c.k += dt * 0.7; const tx = 96, ty = 40; c.x = P.lerp(c.from === 'gut' ? 20 : 160, tx + P.rnd(-1, 1), Math.min(1, c.k)); c.y = P.lerp(c.y, ty, Math.min(1, dt * 1.5)); });
      s.blood = Math.min(0.9, 0.4 + s.ca.filter((c) => c.k >= 1).length * 0.01);
      s.ca = s.ca.filter((c) => c.k < 1.4);
    }
  }

  function paint(g, s) {
    if (s.key === 'skin') { paintSkin(g, s); return; }
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    const t = s.t;
    if (s.key === 'make') {
      // sun, skin, liver, kidney
      P.disc(g, 12, 10, 7, '#fde047'); for (let i = 0; i < 4; i += 1) P.line(g, 16 + i * 4, 16 + i, 24 + i * 3, 28, `rgba(253,224,71,${0.4 + 0.3 * Math.sin(t * 4 + i)})`);
      P.rect(g, 8, 30, 40, 10, '#fcd9b6'); P.rect(g, 8, 40, 40, 4, '#f2c6a0');
      P.disc(g, LIVER[0], LIVER[1], 18, '#7c2d12'); P.disc(g, LIVER[0] + 12, LIVER[1] + 4, 12, '#7c2d12');
      P.disc(g, KID[0], KID[1], 13, '#9f1239'); P.disc(g, KID[0] + 6, KID[1], 6, '#101d24');
      const col = ['#fde68a', '#fb923c', '#ef4444'];
      s.m.forEach((m) => { P.disc(g, m.x, m.y, 3, col[m.st]); });
      // PTH arrow into the kidney
      if (t > 7) { P.rect(g, 178, 30, 10, 6, '#a78bfa'); P.line(g, 182, 36, 168, 62, '#a78bfa'); }
      // food source
      P.rect(g, 6, 92, 22, 10, '#94a3b8'); P.disc(g, 17, 90, 6, '#fbbf24');
      if (t > 3) P.line(g, 28, 94, 80, 56, 'rgba(253,224,71,.35)');
    } else {
      // gut on the left, blood in the middle top, bone on the right, kidney top right
      P.rect(g, 6, 90, 30, 34, '#f9a8a8'); for (let y = 92; y < 122; y += 6) P.rect(g, 10, y, 22, 2, '#be185d');
      P.rect(g, 66, 30, 60, 20, '#7f1d1d'); P.rect(g, 68, 32, 56, 16, '#991b1b');
      P.rect(g, 66, 32, Math.round(56 * s.blood), 3, '#4ade80');
      P.rect(g, 148, 92, 34, 30, '#e7e5e4'); for (let i = 0; i < 6; i += 1) P.px(g, 152 + (i * 5) % 26, 96 + (i * 7) % 22, 3, 3, '#a8a29e');
      P.disc(g, 170, 20, 9, '#9f1239');
      if (t > 4) { P.line(g, 170, 29, 126, 40, 'rgba(74,222,128,.6)'); }                 // kidney keeps calcium
      P.disc(g, 96, 14, 5, '#ef4444'); P.ring(g, 96, 14, 7, 'rgba(239,68,68,.6)');         // calcitriol
      s.ca.forEach((c) => P.px(g, c.x, c.y, 2, 2, '#e0f2fe'));
    }
  }

  const tags = {
    sc: { ar: 'الطبقة القرنية', en: 'Stratum corneum', x: () => 40, y: () => SC + 2, lx: 80, ly: 12 },
    epi: { ar: 'البشرة: خلايا keratinocytes', en: 'Epidermis: keratinocytes', x: () => 150, y: () => EP + 24, lx: 150, ly: 10 },
    der: { ar: 'الأدمة', en: 'Dermis', x: () => 170, y: () => DER + 12, lx: 166, ly: 100 },
    cap: { ar: 'شعيرة دموية', en: 'Capillary', x: () => 30, y: () => CAP + 8, lx: 30, ly: 100 },
    dhc: { ar: '7-dehydrocholesterol بالغشاء', en: '7-dehydrocholesterol in membranes', x: (s) => s.dhc[3].x, y: (s) => s.dhc[3].y, lx: 70, ly: 26 },
    pre: { ar: 'UV-B بيفتح الحلقة: previtamin D3', en: 'UV-B opens the ring: previtamin D3', x: (s) => s.dhc[0].x, y: (s) => s.dhc[0].y, lx: 136, ly: 14 },
    d3: { ar: 'D3 (cholecalciferol)', en: 'D3 (cholecalciferol)', x: (s) => s.dhc[0].x, y: (s) => s.dhc[0].y, lx: 60, ly: 96 },
    dbp: { ar: 'على DBP بالدم ← للكبد', en: 'On DBP in the blood → to the liver', x: (s) => { const d = s.dhc.find((q) => q.st === 'blood' && q.x < W - 10); return d ? d.x : 150; }, y: () => CAP + 6, lx: 120, ly: 96 },
    uv: { ar: 'UV-B: 7-dehydrocholesterol ← D3', en: 'UV-B: 7-dehydrocholesterol → D3', x: () => 28, y: () => 34, lx: 80, ly: 16 },
    food: { ar: 'ومن الأكل', en: 'Also from food', x: () => 17, y: () => 92, lx: 30, ly: 118 },
    liv: { ar: 'الكبد: 25-OH-D3 (المخزون)', en: 'Liver: 25-OH-D3 (storage form)', x: () => LIVER[0], y: () => LIVER[1], lx: 96, ly: 88 },
    kid: { ar: 'الكلية: 1,25-(OH)₂-D3 الفعّال', en: 'Kidney: 1,25-(OH)₂-D3, active', x: () => KID[0], y: () => KID[1], lx: 140, ly: 108 },
    pth: { ar: 'PTH بيشغّل خطوة الكلية', en: 'PTH turns on the kidney step', x: () => 182, y: () => 33, lx: 150, ly: 14 },
    cal: { ar: 'calcitriol', en: 'Calcitriol', x: () => 96, y: () => 14, lx: 50, ly: 12 },
    gut: { ar: 'امتصاص Ca²⁺ من الأمعاء', en: 'More Ca²⁺ absorbed from the gut', x: () => 20, y: () => 100, lx: 50, ly: 76 },
    kid2: { ar: 'أقل Ca²⁺ ضايع بالبول', en: 'Less Ca²⁺ lost in urine', x: () => 170, y: () => 20, lx: 140, ly: 64 },
    bone: { ar: 'العظم بيعطي Ca²⁺ عند الحاجة', en: 'Bone releases Ca²⁺ when needed', x: () => 165, y: () => 106, lx: 120, ly: 84 },
    def: { ar: 'نقصه: كساح عند الأطفال، تليّن العظام عند الكبار', en: 'Lack: rickets in children, osteomalacia in adults', x: () => 165, y: () => 120, lx: 96, ly: 124 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    skin: { tab: ['من الشمس', 'Sun to skin'], end: 17, ev: [
      cap(0, 'الشمس على الإيد، ومعها أشعة UV-B.', 'Sun on the arm, carrying UV-B.'),
      cap(1.6, 'خلّينا نفوت لجوّا الجلد...', "Let's dive into the skin..."),
      cap(4, 'هاي طبقات الجلد: القرنية، البشرة، الأدمة، وتحتها شعيرة دموية.', 'The layers: stratum corneum, epidermis, dermis, and a capillary.'), [3.9, 'tag', 'sc'], [4.1, 'tag', 'epi'], [4.3, 'tag', 'der'], [4.5, 'tag', 'cap'],
      cap(6, 'بأغشية خلايا البشرة في 7-dehydrocholesterol...', 'Epidermal cell membranes hold 7-dehydrocholesterol...'), [6.8, 'tag', 'dhc'],
      cap(7.6, '...فوتون UV-B بيضربه وبيفتح حلقته: previtamin D3.', '...a UV-B photon hits it and opens its ring: previtamin D3.'), [8.2, 'tag', 'pre'],
      cap(9.6, 'وبحرارة الجسم بيتحوّل لـ D3 (cholecalciferol) وبينزل للدم.', 'Body heat turns it into D3 (cholecalciferol), which moves to the blood.'), [10, 'tag', 'd3'],
      cap(12.6, 'بالدم بيركب على بروتين ناقل (DBP) وبيروح للكبد.', 'In blood it rides a binding protein (DBP) to the liver.'), [13.4, 'tag', 'dbp']] },
    make: { tab: ['التصنيع', 'Formation'], end: 11, ev: [
      cap(0, 'الـ UV-B بيحوّل 7-dehydrocholesterol بالجلد لـ cholecalciferol (D3).', 'UV-B turns 7-dehydrocholesterol in skin into cholecalciferol (D3).'), [0.6, 'tag', 'uv'], [2, 'tag', 'food'],
      cap(3, 'بالكبد: 25-hydroxylase بيعمل 25-OH-D3، اللي بنقيسه بالدم.', 'Liver: 25-hydroxylase makes 25-OH-D3, the form measured in blood.'), [3.4, 'tag', 'liv'],
      cap(5, 'بالكلية: 1α-hydroxylase بيعمل calcitriol، الهرمون الفعّال.', 'Kidney: 1α-hydroxylase makes calcitriol, the active hormone.'), [5.4, 'tag', 'kid'],
      cap(7.4, 'والـ PTH هو اللي بيشغّل خطوة الكلية لما الكالسيوم ينزل.', 'PTH switches on the kidney step when calcium falls.'), [7.6, 'tag', 'pth']] },
    act: { tab: ['المفعول', 'Effects'], end: 12, ev: [
      cap(0, 'الـ calcitriol بيرفع كالسيوم الدم.', 'Calcitriol raises blood calcium.'), [0.4, 'tag', 'cal'],
      cap(2, 'بيزيد امتصاص Ca²⁺ من الأمعاء (calbindin).', 'More Ca²⁺ absorbed from the gut (calbindin).'), [2.2, 'tag', 'gut'],
      cap(4.4, 'وبيقلّل الكالسيوم الضايع بالبول.', 'Less calcium lost in the urine.'), [4.6, 'tag', 'kid2'],
      cap(6.4, 'وعند الحاجة بيطلّع كالسيوم من العظم.', 'And releases calcium from bone when needed.'), [6.6, 'tag', 'bone'],
      cap(9, 'نقصه: كساح عند الأطفال، وتليّن العظام عند الكبار.', 'Lack: rickets in children, osteomalacia in adults.'), [9.2, 'tag', 'def']] },
  };
  S.def('vitd', { title: 'فيتامين D', W, H, order: ['skin', 'make', 'act'], scenes, tags, fresh, step, paint, badge: (s) => s.clock || '' });
})();
