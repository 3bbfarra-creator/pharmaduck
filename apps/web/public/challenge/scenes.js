/* PharmaDuck — مشاهد متحركة بالشرح window.pdScenes (2026-12-05)
   رسم بكسلات على canvas صغير بيتكبّر (image-rendering: pixelated)، والكتابة (عربي وتحته إنجليزي) فوقه بالـ DOM
   عشان تضل واضحة. الطالب بيكبس ▶، بيبطّئ أو بيسرّع، وبينقّل بين المشاهد.
   القسم بالشرح بيطلب مشهد بـ scene: 'receptor' (notes-blocks.js بيحط مكانه، وهاد الملف بينزل لما ينكبس ▶).

   receptor: الدواء ومستقبله — محفّز، محفّز جزئي، مضاد، ومضاد تنافسي بتغلب عليه جرعة محفّز أعلى. */
(function () {
  if (window.pdScenes) return;
  const W = 192, H = 132;                 // pixel canvas
  const MEM = 62;                         // membrane top row
  const RX = [44, 96, 148];               // receptor centres
  const C = {
    out1: '#0d2b33', out2: '#123a42', in1: '#3a1630', in2: '#4a1d3c',
    head: '#f2c6a0', head2: '#d99c76', tail: '#b46a5a',
    rec: '#5b6f9e', recD: '#3b4a70', recOn: '#55e0c8', recOnD: '#1f9c8a', glow: 'rgba(85,224,200,',
    ago: '#7ee06a', agoD: '#3f9a33', part: '#f2cf4a', partD: '#a88a1c', anta: '#ef5b5b', antaD: '#9b2c2c',
    spark: '#b9fff1', dot: 'rgba(255,255,255,.18)',
  };
  const KIND = { a: { c: C.ago, d: C.agoD, act: 1 }, p: { c: C.part, d: C.partD, act: 0.5 }, x: { c: C.anta, d: C.antaD, act: 0 } };

  /* المشاهد: كل مشهد شريط أحداث بالثواني (بسرعة «عادي») */
  const SCENES = {
    agonist: {
      tab: ['محفّز', 'Agonist'],
      end: 10,
      ev: [
        [0, 'cap', 'هاد مستقبل: بروتين بالغشاء، فاضي ومطفي.', 'A receptor: a membrane protein, empty and off.'],
        [0.2, 'tag', 'rec'],
        [2, 'spawn', 'a', 0], [2.3, 'spawn', 'a', 1], [2.6, 'spawn', 'a', 2],
        [2, 'cap', 'المحفّز بيدخل بمكانه بالمستقبل زي المفتاح بالقفل.', 'The agonist fits the binding site like a key.'],
        [2.4, 'tag', 'drug'],
        [5, 'cap', 'بيغيّر شكل المستقبل، فبيشتغل وبتنزل الإشارة لجوّا الخلية.', 'It changes the receptor’s shape → signal inside the cell.'],
        [5, 'tag', 'sig'],
        [7.6, 'cap', 'كل المستقبلات اشتغلت، فالتأثير وصل لأقصاه.', 'All receptors on → maximal effect (Emax).'],
      ],
    },
    partial: {
      tab: ['محفّز جزئي', 'Partial agonist'],
      end: 10,
      ev: [
        [0, 'cap', 'المحفّز الجزئي كمان بيرتبط بنفس المكان…', 'A partial agonist binds the same site…'],
        [0.6, 'spawn', 'p', 0], [0.9, 'spawn', 'p', 1], [1.2, 'spawn', 'p', 2],
        [0.9, 'tag', 'drug'],
        [4, 'cap', 'بس بيشغّل المستقبل نص تشغيل.', '…but only half-activates the receptor.'],
        [6.6, 'cap', 'حتى لو احتل كل المستقبلات، ما بيوصل للتأثير الأقصى.', 'Even at full occupancy: below the maximal effect.'],
        [6.6, 'tag', 'meter'],
      ],
    },
    antagonist: {
      tab: ['مضاد', 'Antagonist'],
      end: 11,
      ev: [
        [0, 'cap', 'المضاد بيرتبط بالمستقبل…', 'The antagonist binds the receptor…'],
        [0.5, 'spawn', 'x', 0], [0.8, 'spawn', 'x', 1], [1.1, 'spawn', 'x', 2],
        [0.8, 'tag', 'drug'],
        [3.8, 'cap', 'بس ما بيشغّله: لا إشارة ولا تأثير.', '…but doesn’t activate it: no signal, no effect.'],
        [5.6, 'spawn', 'a', 0, 'bounce'], [5.9, 'spawn', 'a', 1, 'bounce'], [6.2, 'spawn', 'a', 2, 'bounce'],
        [5.6, 'cap', 'ولما يجي المحفّز، بيلاقي المكان محجوز.', 'The agonist arrives — the site is taken.'],
        [8.6, 'cap', 'هيك المضاد بيمنع المحفّز يعطي تأثيره.', 'So the antagonist blocks the agonist’s effect.'],
      ],
    },
    compete: {
      tab: ['تنافسي', 'Competitive'],
      end: 14,
      ev: [
        [0, 'cap', 'المضاد التنافسي بيرتبط وبيفك، مش ثابت.', 'A competitive antagonist binds reversibly.'],
        [0.4, 'spawn', 'x', 0, 'rev'], [0.7, 'spawn', 'x', 1, 'rev'], [1, 'spawn', 'x', 2, 'rev'],
        [3.4, 'cap', 'منزيد جرعة المحفّز…', 'Now raise the agonist dose…'],
        [3.4, 'flood', 'a', 9],
        [3.6, 'tag', 'drug'],
        [7, 'cap', 'كل ما يفك المضاد، المحفّز بياخد مكانه.', 'Each time it lets go, an agonist takes the site.'],
        [10.6, 'cap', 'رجع التأثير الأقصى: جرعة محفّز أعلى بتتغلب عليه.', 'Emax comes back: more agonist overcomes it.'],
        [10.6, 'tag', 'meter'],
      ],
    },
  };
  const TAGS = {   // labels with a line to the thing, in canvas pixels
    rec: { ar: 'مستقبل', en: 'Receptor', x: () => RX[1], y: () => MEM + 22, lx: 120, ly: 104 },
    drug: { ar: 'الدواء', en: 'Drug', x: (s) => (s.firstDrug ? s.firstDrug.x : RX[0]), y: (s) => (s.firstDrug ? s.firstDrug.y : 30), lx: 30, ly: 30 },
    sig: { ar: 'الإشارة', en: 'Signal', x: () => RX[1], y: () => MEM + 40, lx: 60, ly: 118 },
    meter: { ar: 'التأثير', en: 'Effect', x: () => W - 10, y: () => 40, lx: 150, ly: 30 },
  };

  /* ---------- tiny pixel painter ---------- */
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function bg(g, t) {
    for (let y = 0; y < MEM; y += 1) px(g, 0, y, W, 1, y % 8 < 4 ? C.out1 : C.out2);
    for (let y = MEM + 14; y < H; y += 1) px(g, 0, y, W, 1, y % 8 < 4 ? C.in1 : C.in2);
    for (let i = 0; i < 26; i += 1) {   // drifting specks
      const x = (i * 53 + t * (4 + (i % 3))) % W, y = (i * 29) % (MEM - 4) + 2;
      px(g, x, y, 1, 1, C.dot);
      const y2 = MEM + 16 + ((i * 17) % (H - MEM - 18));
      px(g, (i * 37 + t * 2) % W, y2, 1, 1, 'rgba(255,200,230,.12)');
    }
    // membrane: two rows of heads with tails (the band is painted first, so nothing from the last frame shows)
    px(g, 0, MEM - 1, W, 16, '#2a1420');
    for (let x = 0; x < W; x += 4) {
      const wob = Math.round(Math.sin(x * 0.3 + t * 1.6) * 0.6);
      px(g, x, MEM + wob, 3, 3, C.head); px(g, x, MEM + wob, 3, 1, '#fde3c8');
      px(g, x + 1, MEM + 3 + wob, 1, 4, C.tail);
      px(g, x + 1, MEM + 7 - wob, 1, 4, C.tail);
      px(g, x, MEM + 11 - wob, 3, 3, C.head2);
    }
  }
  function receptor(g, r, t) {
    const x = r.x, on = r.act;
    const body = on > 0.75 ? C.recOn : on > 0.2 ? '#7fb3b0' : C.rec;
    const dark = on > 0.75 ? C.recOnD : on > 0.2 ? '#4d7c78' : C.recD;
    const tw = on > 0.2 ? Math.round(Math.sin(t * 9 + x) * on) : 0;   // a little twist when switched on
    if (on > 0.2) { g.fillStyle = C.glow + (0.18 * on).toFixed(2) + ')'; g.fillRect(x - 12, MEM - 14, 24, 44); }
    // top lobes with the binding site (notch) between them
    px(g, x - 9, MEM - 10, 6, 10, body); px(g, x + 3, MEM - 10, 6, 10, body);
    px(g, x - 9, MEM - 10, 1, 10, dark); px(g, x + 8, MEM - 10, 1, 10, dark);
    px(g, x - 3, MEM - 4, 6, 4, body);    // floor of the site
    // trans-membrane helices
    for (let i = 0; i < 4; i += 1) px(g, x - 8 + i * 4 + (i % 2 ? tw : -tw), MEM, 3, 14, i % 2 ? body : dark);
    // inner part
    px(g, x - 9, MEM + 14, 18, 6, body); px(g, x - 9, MEM + 19, 18, 1, dark);
    px(g, x - 5 + tw, MEM + 20, 10, 4, dark);
  }
  function drug(g, d) {
    const k = KIND[d.k];
    px(g, d.x - 5, d.y - 4, 10, 4, k.c); px(g, d.x - 5, d.y - 4, 10, 1, '#ffffff55');
    px(g, d.x - 5, d.y - 1, 10, 1, k.d);
    px(g, d.x - 2, d.y, 4, 4, k.c); px(g, d.x + 1, d.y, 1, 4, k.d);   // the peg that fits the site
    if (d.k === 'x') { px(g, d.x - 7, d.y - 6, 14, 3, k.c); px(g, d.x - 7, d.y - 4, 14, 1, k.d); }  // bulky lid
  }

  /* ---------- simulation ---------- */
  function fresh() {
    return { t: 0, rec: RX.map((x) => ({ x, by: null, act: 0, cool: 0 })), drugs: [], sparks: [], eff: 0, cap: null, tags: {}, firstDrug: null, fired: 0 };
  }
  function spawn(s, k, i, mode) {
    const d = { k, x: (RX[i] || RX[1]) + (Math.random() * 30 - 15), y: -6, tx: RX[i] ?? RX[1], ty: MEM - 4, vy: 20 + Math.random() * 4, ph: Math.random() * 6, mode: mode || '', state: 'fall', life: 0 };
    s.drugs.push(d); if (!s.firstDrug) s.firstDrug = d;
  }
  function recEv(s, e) {
    if (e[1] === 'spawn') spawn(s, e[2], e[3], e[4]);
    else if (e[1] === 'flood') for (let i = 0; i < e[3]; i += 1) setTimeoutSim(s, i * 0.35, () => spawn(s, e[2], i % 3, 'seek'));
  }
  function step(s, dt) {
    s.drugs.forEach((d) => {
      d.life += dt;
      const r = s.rec.find((q) => q.x === d.tx);
      if (d.state === 'fall') {
        d.x += (d.tx - d.x) * Math.min(1, dt * 1.6) + Math.sin(d.ph + d.life * 3) * 0.25;
        d.y += d.vy * dt;
        if (d.y >= d.ty - 6) {
          if (r && !r.by) { d.state = 'in'; }
          else if (d.mode === 'seek') { const free = s.rec.find((q) => !q.by); if (free) d.tx = free.x; else { d.state = 'wait'; d.vy = 0; } }
          else { d.state = 'off'; d.vy = -10; }
        }
      } else if (d.state === 'in') {
        if (r && r.by && r.by !== d) { if (d.mode === 'seek') { d.state = 'wait'; } else { d.state = 'off'; d.vy = -10; } return; }
        d.x += (d.tx - d.x) * Math.min(1, dt * 8); d.y += (d.ty - d.y) * Math.min(1, dt * 6);
        if (Math.abs(d.ty - d.y) < 0.6 && r && !r.by) { d.state = 'bound'; d.y = d.ty; d.x = d.tx; r.by = d; d.bt = s.t; }
      } else if (d.state === 'bound') {
        // a reversible antagonist lets go now and then (and a waiting agonist can take the site)
        if (d.mode === 'rev' && s.t - d.bt > 1.4 && s.drugs.some((q) => q.k === 'a' && (q.state === 'wait' || q.state === 'fall')) && Math.random() < dt * 0.9) {
          d.state = 'off'; d.vy = -8; if (r) { r.by = null; r.cool = 0.25; }
        }
      } else if (d.state === 'wait') {
        d.y = d.ty - 22 + Math.sin(d.ph + d.life * 2) * 2; d.x += Math.sin(d.ph + d.life * 1.3) * 0.3;
        const free = s.rec.find((q) => !q.by && q.cool <= 0);
        if (free) { d.tx = free.x; d.state = 'in'; }
      } else if (d.state === 'off') {
        d.y += d.vy * dt; d.vy -= 4 * dt; d.x += Math.sin(d.ph + d.life * 2) * 0.4;
      }
    });
    s.drugs = s.drugs.filter((d) => d.y > -14);
    s.rec.forEach((r) => {
      r.cool -= dt;
      const want = r.by ? KIND[r.by.k].act : 0;
      r.act += (want - r.act) * Math.min(1, dt * 3);
      if (r.act > 0.2 && Math.random() < dt * 9 * r.act) s.sparks.push({ x: r.x - 3 + Math.random() * 6, y: MEM + 24, v: 14 + Math.random() * 10 });
    });
    s.sparks.forEach((p) => { p.y += p.v * dt; p.x += Math.sin(p.y * 0.4) * 0.3; });
    s.sparks = s.sparks.filter((p) => p.y < H);
    const target = s.rec.reduce((a, r) => a + r.act, 0) / s.rec.length;
    s.eff += (target - s.eff) * Math.min(1, dt * 2.5);
  }
  function setTimeoutSim(s, after, fn) { (s.later || (s.later = [])).push({ at: s.t + after, fn }); }

  function paint(g, s) {
    bg(g, s.t);
    s.rec.forEach((r) => receptor(g, r, s.t));
    s.sparks.forEach((p) => { px(g, p.x, p.y, 1, 2, C.spark); });
    s.drugs.forEach((d) => drug(g, d));
    // effect meter (right edge)
    px(g, W - 12, 10, 6, 46, '#00000066'); px(g, W - 12, 10, 6, 1, '#ffffff33');
    const h = Math.round(44 * s.eff);
    px(g, W - 11, 55 - h, 4, h, s.eff > 0.8 ? C.recOn : s.eff > 0.3 ? C.part : '#8a8a8a');
    px(g, W - 13, 11, 8, 1, '#ffffff88');  // Emax tick
  }

  /* ---------- the scenes ---------- */
  // a scene = { title, W, H, order: [keys], scenes: { key: { tab: [ar, en], end, ev: [[t, 'cap', ar, en] | [t, 'tag', k] | [t, 'do', fn] | own]} },
  //             fresh(key) → state, step(s, dt), paint(g, s), tags: { k: { ar, en, x(s), y(s), lx, ly } }, badge(s)?, ev(s, e)? }
  // Other scenes live in /challenge/scenes/<name>.js and call pdScenes.def(name, scene); they get the painter P.
  const DEFS = {
    receptor: { title: 'الدواء ومستقبله', W, H, order: ['agonist', 'partial', 'antagonist', 'compete'], scenes: SCENES, tags: TAGS,
      fresh, step, paint, ev: recEv, badge: (s) => `${Math.round(s.eff * 100)}% EFFECT`, keep: ['meter'] },
  };
  function coreStep(D, s, sc, dt) {
    s.t += dt;
    while (s.fired < sc.ev.length && sc.ev[s.fired][0] <= s.t) {
      const e = sc.ev[s.fired]; s.fired += 1;
      if (e[1] === 'cap') s.cap = [e[2], e[3]];
      else if (e[1] === 'tag') s.tags[e[2]] = s.t;
      else if (e[1] === 'do') e[2](s);
      else if (D.ev) D.ev(s, e);
    }
    (s.later || []).slice().forEach((l) => { if (l.at <= s.t) { s.later.splice(s.later.indexOf(l), 1); l.fn(); } });
    D.step(s, dt, sc);
  }
  /* a small painter for the scene files: everything is whole pixels on the small canvas */
  const P = {
    px,
    rect: (g, x, y, w, h, c) => px(g, x, y, Math.round(w), Math.round(h), c),
    disc: (g, cx, cy, r, c) => { for (let y = -r; y <= r; y += 1) { const w = Math.round(Math.sqrt(r * r - y * y)); px(g, cx - w, cy + y, w * 2 + 1, 1, c); } },
    ring: (g, cx, cy, r, c) => { for (let a = 0; a < 360; a += 4) { const t = a * Math.PI / 180; px(g, cx + Math.cos(t) * r, cy + Math.sin(t) * r, 1, 1, c); } },
    line: (g, x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i += 1) px(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); },
    stripes: (g, y0, y1, a, b, step = 8) => { for (let y = y0; y < y1; y += 1) px(g, 0, y, 999, 1, (y % step) < step / 2 ? a : b); },
    specks: (g, t, n, y0, y1, c, w) => { for (let i = 0; i < n; i += 1) px(g, (i * 53 + t * (3 + (i % 3))) % (w || W), y0 + ((i * 29) % Math.max(1, y1 - y0)), 1, 1, c); },
    lerp: (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k)),
    ease: (k) => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; },
    later: setTimeoutSim,
    rnd: (a, b) => a + Math.random() * (b - a),
    base: (o) => Object.assign({ t: 0, cap: null, tags: {}, fired: 0 }, o),
    /* richer look (2026-12-06): shaded cells, light, glow, camera — see the vitd scene for a full example */
    // mix two #rrggbb colours (k 0..1)
    mix: (a, b, k) => { k = Math.max(0, Math.min(1, k)); const h = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
      return `rgb(${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k)).join(',')})`; },
    // a vertical gradient in whole-pixel bands
    grad: (g, x, y0, w, y1, a, b) => { const n = Math.max(1, y1 - y0); for (let y = y0; y < y1; y += 1) px(g, x, y, w, 1, P.mix(a, b, (y - y0) / n)); },
    // a blob with a dark edge, a lit top-left and a shaded bottom-right, like a pixel-art sprite
    blob: (g, cx, cy, rx, ry, fill, edge, hi) => {
      ry = ry || rx; cx = Math.round(cx); cy = Math.round(cy);
      for (let y = -ry; y <= ry; y += 1) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); px(g, cx - w, cy + y, w * 2 + 1, 1, edge || '#000'); }
      for (let y = -ry + 1; y <= ry - 1; y += 1) { const w = Math.round((rx - 1) * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry - 1) * (ry - 1) || 1)))); px(g, cx - w, cy + y, w * 2 + 1, 1, fill); }
      if (rx > 2) { px(g, cx - Math.round(rx * 0.45), cy - Math.round(ry * 0.5), Math.max(1, Math.round(rx * 0.35)), 1, hi || 'rgba(255,255,255,.45)'); px(g, cx + Math.round(rx * 0.1), cy + Math.round(ry * 0.55), Math.max(1, Math.round(rx * 0.5)), 1, 'rgba(0,0,0,.22)'); }
    },
    // a rounded box cell with an edge, a light rim on top and an optional nucleus
    cell: (g, x, y, w, h, fill, edge, nuc) => {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      px(g, x + 1, y, w - 2, h, edge); px(g, x, y + 1, w, h - 2, edge);
      px(g, x + 1, y + 1, w - 2, h - 2, fill);
      px(g, x + 2, y + 1, w - 4, 1, 'rgba(255,255,255,.35)'); px(g, x + 1, y + h - 2, w - 2, 1, 'rgba(0,0,0,.2)');
      if (nuc) { const r = Math.max(1, Math.round(Math.min(w, h) * 0.22)); P.blob(g, x + w / 2, y + h / 2, r, r, nuc, 'rgba(0,0,0,.45)'); }
    },
    // soft light: a radial glow added on top
    glow: (g, x, y, r, rgb, a) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a == null ? 0.6 : a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = o; },
    // slanted light beams that shimmer (x0: where the first beam starts on the top edge)
    rays: (g, t, o) => { o = o || {}; const n = o.n || 4, ang = o.ang == null ? 0.55 : o.ang, len = o.len || 220, w = o.w || 3, rgb = o.rgb || '255,240,180', x0 = o.x0 || 0, gap = o.gap || 22, y0 = o.y0 || 0;
      const op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i += 1) { const a = (o.a || 0.22) * (0.65 + 0.35 * Math.sin(t * 2.3 + i * 1.7)); const sx = x0 + i * gap;
        for (let k = 0; k < len; k += 1) { const fx = sx + Math.sin(ang) * k, fy = y0 + Math.cos(ang) * k; if (o.stop && fy > o.stop(fx)) break; px(g, fx, fy, w, 1, `rgba(${rgb},${a * (1 - k / len)})`); } }
      g.globalCompositeOperation = op; },
    // four corner brackets around a box (a focus frame)
    brackets: (g, x, y, w, h, c, l) => { l = l || 4; [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([X, Y, dx, dy]) => { px(g, Math.min(X, X + dx * l), Y, l, 1, c); px(g, X, Math.min(Y, Y + dy * l), 1, l, c); }); },
    // white flash over everything (k 0..1)
    flash: (g, k, w, h) => { if (k > 0) px(g, 0, 0, w || 999, h || 999, `rgba(255,255,255,${Math.min(1, k)})`); },
  };
  const SELF = (document.currentScript && document.currentScript.src) || '';
  const VQ = (SELF.split('?')[1] || '');
  const loading = {};
  const need = (name) => (DEFS[name] ? Promise.resolve(DEFS[name]) : loading[name] || (loading[name] = new Promise((ok, no) => {
    const sc = document.createElement('script'); sc.src = `/challenge/scenes/${name}.js${VQ ? `?${VQ}` : ''}`;
    sc.onload = () => (DEFS[name] ? ok(DEFS[name]) : no(new Error(name))); sc.onerror = () => { delete loading[name]; no(new Error(name)); };
    document.head.appendChild(sc);
  })));

  /* ---------- the player ---------- */
  const CSS = `
.pds{position:relative;margin:10px 0 4px;border-radius:16px;overflow:hidden;border:1px solid var(--pd-line,rgba(255,255,255,.12));background:#071417;color:#eafff9;user-select:none;-webkit-user-select:none}
.pds-stage{position:relative}
.pds canvas{display:block;width:100%;height:auto;image-rendering:pixelated;image-rendering:crisp-edges}
.pds-ov{position:absolute;inset:0;pointer-events:none}
.pds-tag{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;font-size:11px;line-height:1.15;color:#eafff9;text-shadow:0 1px 2px #000;white-space:nowrap}
.pds-tag.sm{transform:translate(-50%,-50%);font-size:10px}
.pds-tag small{font-size:9.5px;opacity:.75;direction:ltr}
.pds-line{position:absolute;height:1px;background:#eafff9cc;transform-origin:0 0;box-shadow:0 0 2px #000}
.pds-dot{position:absolute;width:5px;height:5px;margin:-2px 0 0 -2px;border:1px solid #eafff9;border-radius:50%;background:#071417}
.pds-badge{position:absolute;top:6px;left:8px;font:700 10px/1 ui-monospace,monospace;color:#eafff9;opacity:.85;letter-spacing:.5px;direction:ltr;text-shadow:0 1px 2px #000;white-space:pre}
.pds-sub{position:absolute;left:50%;bottom:6px;transform:translate(-50%,4px);max-width:92%;padding:4px 10px;border-radius:10px;background:rgba(6,14,18,.62);color:#fff;font-size:12.5px;line-height:1.45;text-align:center;opacity:0;transition:opacity .35s,transform .35s;text-shadow:0 1px 2px #000;backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px)}
.pds-sub:empty{display:none}
.pds-sub.in{opacity:1;transform:translate(-50%,0)}
.pds-sub.top{bottom:auto;top:22px}
.pds-capbar{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#0b1d20;border-top:1px solid rgba(255,255,255,.08)}
.pds-cap{flex:1;color:#fff;text-align:start;font-size:13.5px;line-height:1.45;min-height:40px}
.pds-cap small{display:block;font-size:11px;opacity:.72;direction:ltr;unicode-bidi:isolate}
.pds-play{position:absolute;inset:0;margin:auto;width:64px;height:64px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#0b2a24;font-size:26px;cursor:pointer;pointer-events:auto;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.pds-bar{display:grid;grid-template-columns:repeat(auto-fit,minmax(70px,1fr));gap:6px;padding:8px;background:#0a1c1f;border-top:1px solid rgba(255,255,255,.1)}
.pds-ctl{flex:none;display:flex;gap:5px}
.pds-ctl button{min-width:34px;height:28px;padding:0 9px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.45);color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer;display:inline-grid;place-items:center}
.pds-bar button{border:1px solid rgba(255,255,255,.16);justify-content:center;background:transparent;color:inherit;border-radius:999px;padding:5px 10px;font:inherit;font-size:12.5px;cursor:pointer;display:inline-flex;flex-direction:column;align-items:center;line-height:1.15}
.pds-bar button small{font-size:9.5px;opacity:.7;direction:ltr}
.pds-bar button.on{background:var(--pd-accent,#3ddc84);color:#062014;border-color:transparent}
`;
  const ic = (d) => `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">${d}</svg>`;
  const ICON = { play: ic('<path d="M3 1.5v11l9.5-5.5z"/>'), pause: ic('<rect x="2.5" y="1.5" width="3.2" height="11" rx="1"/><rect x="8.3" y="1.5" width="3.2" height="11" rx="1"/>'),
    again: ic('<path d="M7 2a5 5 0 1 0 5 5h-1.8A3.2 3.2 0 1 1 7 3.8V6l3.4-3L7 0z"/>') };
  let cssOn = false;
  const mountCss = () => { if (cssOn) return; cssOn = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); };
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function mount(host, name0, opt) {
    const [nm, start] = String(name0).split(':');   // 'receptor:compete' opens on that scene
    const [name, grp] = nm.split('@');               // 'synapse@ach': one group of a scene file
    return need(name).then((D) => play(host, D, Object.assign({ start, grp }, opt)));
  }
  function play(host, D, opt) {
    mountCss();
    const W = D.W || 192, H = D.H || 132, SCENES = D.scenes, TAGS = D.tags || {};
    const list = (opt.grp && D.groups && D.groups[opt.grp]) || D.order;   // 'synapse@ach' shows only that group's scenes
    let cur = list[0], s = D.fresh(cur), speed = 1, run = false, raf = 0, last = 0, done = false;
    host.innerHTML = `<div class="pds" dir="rtl">
      <div class="pds-stage"><canvas width="${W}" height="${H}" aria-label="مشهد متحرك: ${esc(D.title || '')}"></canvas>
      <div class="pds-ov"><span class="pds-badge"></span><div class="pds-tags"></div><div class="pds-sub" aria-hidden="true"></div></div></div>
      <div class="pds-capbar"><div class="pds-cap" aria-live="polite"></div><span class="pds-ctl"><button type="button" data-ctl="speed" aria-label="السرعة">بطيء</button><button type="button" data-ctl="play" aria-label="شغّل">⏸</button></span></div>
      <div class="pds-bar">${list.map((k) => `<button type="button" data-sc="${k}">${esc(SCENES[k].tab[0])}<small>${esc(SCENES[k].tab[1])}</small></button>`).join('')}</div></div>`;
    const box = host.querySelector('.pds'), cv = box.querySelector('canvas'), g = cv.getContext('2d');
    const subEl = box.querySelector('.pds-sub'), tagsEl = box.querySelector('.pds-tags'), capEl = box.querySelector('.pds-cap'), badge = box.querySelector('.pds-badge');
    const playBtn = box.querySelector('[data-ctl=play]'), spBtn = box.querySelector('[data-ctl=speed]');
    g.imageSmoothingEnabled = false;
    let capKey = '';
    // a label that always shows: always: true, or a list of the scenes it belongs to
    const on = (T) => T.always === true || (Array.isArray(T.always) && T.always.includes(cur));
    let buf = null, camMap = null;
    const draw = () => {
      // camera (2026-12-06): a scene can set s.cam = { x, y, z } to zoom into a point; drawn through a buffer
      const cam = s.cam && s.cam.z > 1.001 ? s.cam : null;
      if (cam) {
        if (!buf) { buf = document.createElement('canvas'); buf.width = W; buf.height = H; buf.getContext('2d').imageSmoothingEnabled = false; }
        const b = buf.getContext('2d'); b.clearRect(0, 0, W, H); D.paint(b, s);
        const sw = W / cam.z, sh = H / cam.z, sx = Math.max(0, Math.min(W - sw, cam.x - sw / 2)), sy = Math.max(0, Math.min(H - sh, cam.y - sh / 2));
        g.clearRect(0, 0, W, H); g.drawImage(buf, sx, sy, sw, sh, 0, 0, W, H);
        camMap = (x, y) => [(x - sx) * cam.z, (y - sy) * cam.z];
      } else { D.paint(g, s); camMap = null; }
      const k = s.cap ? s.cap[0] : '';
      if (k !== capKey) {
        capKey = k; capEl.innerHTML = s.cap ? `${esc(s.cap[0])}<small>${esc(s.cap[1])}</small>` : '';
        // the caption also sits on the picture (2026-12-06), so the eye doesn't have to leave the drawing
        subEl.classList.remove('in'); subEl.textContent = s.cap ? s.cap[0] : '';
        if (s.cap) requestAnimationFrame(() => subEl.classList.add('in'));
      }
      // labels with a leader line, in % of the picture so they follow its size
      const sc = SCENES[cur];
      tagsEl.innerHTML = (cam && s.cam.hideTags) ? '' : Object.keys(s.tags).filter((k2) => TAGS[k2] && (on(TAGS[k2]) || s.t - s.tags[k2] < 3.2 || ((D.keep || []).includes(k2) && s.t > sc.end - 3.5))).map((k2) => {
        const T = TAGS[k2], p0 = [T.x(s), T.y(s)], [x, y] = camMap ? camMap(p0[0], p0[1]) : p0, X = (v) => (v / W) * 100, Y = (v) => (v / H) * 100;   // the anchor follows the camera, the label stays put
        if (x < 0 || y < 0 || x > W || y > H) return '';
        const r = cv.getBoundingClientRect(), dx = (T.lx - x) / W * r.width, dy = (T.ly - y) / H * r.height;
        const len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
        if (T.lx == null) return `<span class="pds-tag sm" style="left:${X(x)}%;top:${Y(y)}%">${esc(T.ar)}<small>${esc(T.en)}</small></span>`;
        return `<span class="pds-line" style="left:${X(x)}%;top:${Y(y)}%;width:${len}px;transform:rotate(${ang}deg)"></span><span class="pds-dot" style="left:${X(x)}%;top:${Y(y)}%"></span><span class="pds-tag" style="left:${X(T.lx)}%;top:${Y(T.ly)}%">${esc(T.ar)}<small>${esc(T.en)}</small></span>`;
      }).join('');
      // the subtitle goes to whichever edge (bottom first) has fewer labels on it right now
      const vis = Object.keys(s.tags).filter((k2) => TAGS[k2] && TAGS[k2].ly != null && (on(TAGS[k2]) || s.t - s.tags[k2] < 3.2)).map((k2) => TAGS[k2].ly);
      const nLow = vis.filter((y) => y > H * 0.7).length, nTop = vis.filter((y) => y < H * 0.32).length;
      subEl.classList.toggle('top', nLow > nTop);
      badge.textContent = `${run ? (speed < 1 ? '▶ SLOW' : '▶▶') : '❚❚'}  ${D.badge ? D.badge(s) : ''}`;
    };
    const loop = (ts) => {
      if (!box.isConnected) { run = false; return; }
      const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
      if (run) { coreStep(D, s, SCENES[cur], dt * speed); if (s.t > SCENES[cur].end + 1.2 && !done) { done = true; setRun(false); } }
      draw();
      raf = requestAnimationFrame(loop);
    };
    const setRun = (v) => { run = v; playBtn.innerHTML = v ? ICON.pause : (done ? ICON.again : ICON.play); playBtn.setAttribute('aria-label', v ? 'وقّف' : done ? 'من الأول' : 'شغّل'); };
    const pick = (k) => {
      cur = k; s = D.fresh(k); done = false; capKey = '';
      Object.keys(TAGS).forEach((t) => { if (on(TAGS[t])) s.tags[t] = 0; });
      box.querySelectorAll('[data-sc]').forEach((b) => b.classList.toggle('on', b.dataset.sc === k));
      setRun(true);
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sc) pick(b.dataset.sc);
      else if (b.dataset.ctl === 'play') { if (done) pick(cur); else setRun(!run); }
      else if (b.dataset.ctl === 'speed') { speed = speed < 1 ? 1 : 0.5; b.textContent = speed < 1 ? 'عادي' : 'بطيء'; }
    });
    // stops drawing when scrolled away, carries on when back
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((en) => { en.forEach((x) => { if (!x.isIntersecting && run) setRun(false); }); }, { threshold: 0.15 });
      io.observe(box);
    }
    pick(list.includes(opt.start) ? opt.start : cur);
    raf = requestAnimationFrame(loop);
    return { stop: () => { run = false; cancelAnimationFrame(raf); } };
  }

  window.pdScenes = { mount, def: (name, d) => { DEFS[name] = d; }, P };
})();
