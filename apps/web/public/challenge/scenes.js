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
    autoFocus(D, s, sc);
    D.step(s, dt, sc);
  }
  /* the camera pushes in on one labelled moment of each scene (2026-12-06): the label fired nearest 40% of the way through,
     eased in over 0.7 s, held ~2 s, eased out. A scene can turn it off with focus: false (on the scene or the file),
     or pick its own with focus: 'tagKey'. A scene that sets s.cam itself in step() simply overrides it. */
  function autoFocus(D, s, sc) {
    if (D.focus === false || sc.focus === false || !D.tags) return;
    if (sc._f === undefined) {
      const tagEv = sc.ev.filter((e) => e[1] === 'tag' && D.tags[e[2]] && D.tags[e[2]].always !== true);
      const want = sc.focus ? tagEv.find((e) => e[2] === sc.focus) : tagEv.sort((a, b) => Math.abs(a[0] - sc.end * 0.4) - Math.abs(b[0] - sc.end * 0.4))[0];
      sc._f = want ? { k: want[2], t0: want[0] + 0.3 } : null;
    }
    const f = sc._f; if (!f) { s.cam = null; return; }
    const d = s.t - f.t0, k = d < 0 ? 0 : d < 0.7 ? P.ease(d / 0.7) : d < 2.7 ? 1 : d < 3.4 ? 1 - P.ease((d - 2.7) / 0.7) : 0;
    if (k <= 0) { s.cam = null; return; }
    const T = D.tags[f.k]; let x, y;
    try { x = T.x(s); y = T.y(s); } catch (e) { s.cam = null; return; }
    if (!Number.isFinite(x) || !Number.isFinite(y)) { s.cam = null; return; }
    s.cam = { x, y, z: 1 + 0.55 * k };
  }
  /* a small painter for the scene files: everything is whole pixels on the small canvas */
  const TEX = new Map();
  // 3×5 pixel letters, 15 bits each, and the colours of atoms (2026-12-24)
  const FONT = { 'A': 11245, 'B': 27566, 'C': 14627, 'D': 27502, 'E': 31143, 'F': 31140, 'G': 14699, 'H': 23533, 'I': 29847, 'J': 4714, 'K': 23469, 'L': 18727, 'M': 24557, 'N': 31597, 'O': 31599, 'P': 27556, 'Q': 11123, 'R': 27565, 'S': 14478, 'T': 29842, 'U': 23407, 'V': 23402, 'W': 23549, 'X': 23213, 'Y': 23186, 'Z': 29351, 'l': 9363, 't': 11923, 'r': 3364, 'a': 1899, '0': 31599, '1': 11415, '2': 25255, '3': 25230, '4': 23497, '5': 31118, '6': 14831, '7': 29330, '8': 31727, '9': 31694, '+': 1488, '-': 448, '−': 448, '.': 2, '%': 21157, '=': 3640, '°': 10880, ':': 1040, '/': 4772, '•': 1024, '·': 1024, '↑': 11922, '↓': 9402, 'α': 1899, 'β': 11182, 'δ': 13547, '?': 25218 };
  const ATOM = { C: ['#475569', '#0f172a', '#fff'], H: ['#e2e8f0', '#64748b', '#0f172a'], O: ['#ef4444', '#7f1d1d', '#fff'], N: ['#3b82f6', '#1e3a8a', '#fff'], Cl: ['#22c55e', '#14532d', '#052e16'], Br: ['#a16207', '#451a03', '#fff'], S: ['#facc15', '#854d0e', '#422006'], Pt: ['#cbd5e1', '#475569', '#0f172a'], R: ['#a78bfa', '#4c1d95', '#fff'], E: ['#fb923c', '#7c2d12', '#431407'] };
  const P = {
    px,
    rect: (g, x, y, w, h, c) => px(g, x, y, Math.round(w), Math.round(h), c),
    disc: (g, cx, cy, r, c) => {
      for (let y = -r; y <= r; y += 1) { const w = Math.round(Math.sqrt(r * r - y * y)); px(g, cx - w, cy + y, w * 2 + 1, 1, c); }
      // depth (2026-12-06): a lit spot top-left and a soft shadow along the bottom on anything round and big enough
      if (r >= 3 && P.shade !== false) { const k = Math.max(1, Math.round(r * 0.35)); px(g, cx - Math.round(r * 0.5), cy - Math.round(r * 0.55), k, Math.max(1, Math.round(k * 0.6)), 'rgba(255,255,255,.32)');
        const w = Math.round(Math.sqrt(r * r - (r - 1) * (r - 1))); px(g, cx - w, cy + r - 1, w * 2 + 1, 1, 'rgba(0,0,0,.22)'); }
    },
    ring: (g, cx, cy, r, c) => { for (let a = 0; a < 360; a += 4) { const t = a * Math.PI / 180; px(g, cx + Math.cos(t) * r, cy + Math.sin(t) * r, 1, 1, c); } },
    line: (g, x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i += 1) px(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); },
    // a background band (2026-12-06): instead of flat stripes, a soft gradient with grain and faint floating specks, like a
    // painted tissue/fluid backdrop. Built once per (band, colours) and reused every frame.
    stripes: (g, y0, y1, a, b, step = 8) => {
      const hex = /^#[0-9a-f]{6}$/i;
      if (!hex.test(a) || !hex.test(b)) { for (let y = y0; y < y1; y += 1) px(g, 0, y, 999, 1, (y % step) < step / 2 ? a : b); return; }
      const w = g.canvas.width, h = Math.max(1, Math.round(y1 - y0)), key = `${w}|${h}|${a}|${b}`;
      let tx = TEX.get(key);
      if (!tx) {
        tx = document.createElement('canvas'); tx.width = w; tx.height = h; const c = tx.getContext('2d');
        const mid = P.mix(a, b, 0.5);
        for (let y = 0; y < h; y += 1) { c.fillStyle = mid; c.fillRect(0, y, w, 1); c.fillStyle = `rgba(${y / h < 0.5 ? '255,255,255' : '0,0,0'},${Math.abs(y / h - 0.5) * 0.14})`; c.fillRect(0, y, w, 1); }
        let r = (w * 31 + h * 17) % 9973;
        const rnd = () => { r = (r * 16807) % 2147483647; return (r % 10000) / 10000; };
        for (let i = 0; i < (w * h) / 14; i += 1) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; c.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1, 1); }
        for (let i = 0; i < (w * h) / 900; i += 1) {   // soft round specks drifting in the medium
          const x = rnd() * w, y = rnd() * h, rr = 2 + rnd() * 5, gr = c.createRadialGradient(x, y, 0, x, y, rr);
          gr.addColorStop(0, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
        if (TEX.size > 60) TEX.clear();
        TEX.set(key, tx);
      }
      g.drawImage(tx, 0, Math.round(y0));
    },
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
    /* sprite kit (2026-12-06) — the pieces most scenes are made of, drawn with edges, light and texture */
    // a red blood cell: a disc with a pale dimple
    rbc: (g, x, y, r = 3) => { P.blob(g, x, y, r, Math.max(2, r - 1), '#ef4444', '#7f1d1d', '#fca5a5'); px(g, Math.round(x) - 1, Math.round(y), 2, 1, '#b91c1c'); },
    // a vessel running left→right between y0 and y1: wall, endothelium, a lumen gradient and red cells flowing at speed v
    vessel: (g, y0, y1, t, o = {}) => {
      const w = o.w || 999, x0 = o.x0 || 0, v = o.v == null ? 26 : o.v, n = o.n || 9, lum = o.lumen || ['#9f1239', '#7f1d1d'];
      px(g, x0, y0, w, 3, o.wall || '#fda4af'); px(g, x0, y1 - 3, w, 3, o.wall || '#fda4af');
      px(g, x0, y0 + 3, w, 1, '#be185d'); px(g, x0, y1 - 4, w, 1, '#be185d');
      P.grad(g, x0, y0 + 4, Math.min(w, 999), y1 - 4, lum[0], lum[1]);
      for (let x = x0; x < x0 + Math.min(w, 400); x += 10) px(g, x, y0 + 1, 4, 1, 'rgba(255,255,255,.35)');
      const span = Math.min(w, g.canvas.width) + 20;
      for (let i = 0; i < n; i += 1) P.rbc(g, x0 - 10 + ((i * 23 + t * v) % span), y0 + 6 + ((i * 7) % Math.max(1, y1 - y0 - 12)), 3);
    },
    // a phospholipid bilayer across the width at row y (two leaflets of heads, tails between)
    membrane: (g, y, x0 = 0, x1 = 999, o = {}) => {
      const head = o.head || '#f2c6a0', edge = o.edge || '#9a6b4f', tail = o.tail || '#e9c46a', gap = o.gap || 10;
      x1 = Math.min(x1, g.canvas.width + 4);
      for (let x = x0; x < x1; x += 4) {
        px(g, x + 1, y + 2, 1, gap / 2 - 1, tail); px(g, x + 2, y + 2, 1, gap / 2 - 1, tail);
        px(g, x + 1, y + gap / 2 + 1, 1, gap / 2 - 1, tail); px(g, x + 2, y + gap / 2 + 1, 1, gap / 2 - 1, tail);
        P.blob(g, x + 2, y + 1, 2, 2, head, edge); P.blob(g, x + 2, y + gap + 1, 2, 2, head, edge);
      }
    },
    // a rod bacterium (ang in radians), with a flagellum that wiggles with t
    bacterium: (g, x, y, t, o = {}) => {
      const L = o.len || 10, R = o.r || 2.5, a = o.ang || 0, c = o.c || '#84cc16', e = o.edge || '#365314';
      const dx = Math.cos(a), dy = Math.sin(a);
      for (const [rr, col] of [[R + 1, e], [R, c]]) for (let k = -L / 2; k <= L / 2; k += 1) P.disc(g, Math.round(x + dx * k), Math.round(y + dy * k), Math.round(rr), col);
      px(g, Math.round(x - dx * L * 0.25 - dy), Math.round(y - dy * L * 0.25 - 1), Math.max(1, Math.round(L * 0.4)), 1, 'rgba(255,255,255,.4)');
      if (o.flag !== false) for (let k = 0; k < 7; k += 1) { const fx = x - dx * (L / 2 + 2 + k), fy = y - dy * (L / 2 + 2 + k) + Math.sin(t * 9 + k) * 1.5; px(g, fx, fy, 1, 1, e); }
    },
    // a white cell: pale body, granules and a lobed purple nucleus
    wbc: (g, x, y, r = 6, o = {}) => {
      P.blob(g, x, y, r, r, o.c || '#e0f2fe', o.edge || '#64748b', '#ffffff');
      for (let i = 0; i < 6; i += 1) px(g, Math.round(x + Math.cos(i * 1.1) * r * 0.6), Math.round(y + Math.sin(i * 1.1) * r * 0.6), 1, 1, '#c4b5fd');
      const n = o.lobes || 3; for (let i = 0; i < n; i += 1) P.blob(g, x - r * 0.3 + i * r * 0.3, y + (i % 2 ? 1 : -1), Math.max(1, Math.round(r * 0.22)), Math.max(1, Math.round(r * 0.22)), o.nuc || '#7c3aed', '#4c1d95');
    },
    // a generic round cell with nucleus and a few organelles
    body: (g, x, y, r, fill, edge, nuc) => {
      P.blob(g, x, y, r, r, fill, edge);
      for (let i = 0; i < 5; i += 1) px(g, Math.round(x + Math.cos(i * 1.7 + 0.4) * r * 0.62), Math.round(y + Math.sin(i * 1.7 + 0.4) * r * 0.62), 2, 1, 'rgba(0,0,0,.18)');
      if (nuc) P.blob(g, x - r * 0.12, y - r * 0.05, Math.max(2, Math.round(r * 0.36)), Math.max(2, Math.round(r * 0.32)), nuc, 'rgba(0,0,0,.45)');
    },
    // a small molecule: an outlined ball with a highlight (and an optional bonded partner)
    mol: (g, x, y, c, o = {}) => { const r = o.r || 2; P.blob(g, x, y, r, r, c, o.edge || 'rgba(0,0,0,.55)', 'rgba(255,255,255,.7)'); if (o.pair) { px(g, x + r, y, 2, 1, o.edge || '#000'); P.blob(g, x + r * 2 + 1, y, r, r, o.pair, o.edge || 'rgba(0,0,0,.55)', 'rgba(255,255,255,.7)'); } },
    // a packed layer of cells (epithelium / tissue) inside a box, rows offset like bricks
    tissue: (g, x0, y0, w, h, o = {}) => {
      const cw = o.cw || 14, ch = o.ch || 10, fill = o.fill || '#f9c6d3', edge = o.edge || '#9d4b6a', nuc = o.nuc || '#a855f7';
      px(g, x0, y0, w, h, edge);
      for (let r = 0, y = y0; y < y0 + h - 2; r += 1, y += ch + 1) for (let x = x0 - (r % 2 ? cw / 2 : 0); x < x0 + w; x += cw + 1) {
        const cx = Math.max(x0, x), cwid = Math.min(x + cw, x0 + w) - cx, chh = Math.min(ch, y0 + h - y);
        if (cwid > 3 && chh > 3) P.cell(g, cx, y, cwid, chh, P.mix(fill, '#ffffff', ((x * 7 + r * 13) % 5) / 40), edge, cwid > 7 && chh > 6 ? nuc : null);
      }
    },
    /* short helpers for scenes drawn straight from the clock s.t (2026-12-24) */
    // 0→1 eased between the seconds a and b
    k: (t, a, b) => P.ease((t - a) / (b - a)),
    // a point at k (0..1) along a list of [x, y]
    along: (L, k) => { const d = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])); let r = Math.max(0, Math.min(1, k)) * d.reduce((a, b) => a + b, 0);
      for (let i = 0; i < d.length; i += 1) { if (r <= d[i] && d[i]) return [P.lerp(L[i][0], L[i + 1][0], r / d[i]), P.lerp(L[i][1], L[i + 1][1], r / d[i])]; r -= d[i]; } return L[L.length - 1]; },
    // a graph line y = f(x), drawn from x0 to x1 with no gaps
    plot: (g, x0, x1, f, c, w = 1) => { let o = f(x0); for (let x = x0; x < x1; x += 1) { const y = f(x); px(g, x, Math.min(o, y), w, Math.max(w, Math.abs(y - o)), c); o = y; } },
    // tiny 3×5 pixel letters, centred on x, y: atom names, numbers and signs
    txt: (g, x, y, str, c = '#fff', z = 1) => { const q = String(str); let X = Math.round(x - (q.length * 4 - 1) * z / 2); const Y = Math.round(y - 2.5 * z);
      for (const ch of q) { const m = FONT[ch] || FONT[ch.toUpperCase()] || 0; for (let i = 0; i < 15; i += 1) if ((m >> (14 - i)) & 1) px(g, X + (i % 3) * z, Y + Math.floor(i / 3) * z, z, z, c); X += 4 * z; } },
    // an atom with its symbol, and a bond of 1, 2 or 3 lines between two points
    atom: (g, x, y, sym, r = 6) => { const [f, e, c] = ATOM[sym.replace(/[^A-Za-z].*$/, '')] || ATOM[sym[0]] || ['#475569', '#1e293b', '#fff']; P.blob(g, x, y, r, r, f, e); P.txt(g, x + 0.5, y + 0.5, sym, c); },
    bond: (g, x0, y0, x1, y1, n = 1, c = '#cbd5e1') => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = -(y1 - y0) / L, uy = (x1 - x0) / L; for (let i = 0; i < n; i += 1) { const o = (i - (n - 1) / 2) * 3; P.line(g, x0 + ux * o, y0 + uy * o, x1 + ux * o, y1 + uy * o, c, n > 1 ? 1 : 2); } },
    // a value [x, y] moving through its keyframes [[second, x, y], …]
    key: (t, K) => { let i = K.length - 1; while (i > 0 && t < K[i][0]) i -= 1; const a = K[i], b = K[i + 1]; if (!b || t < a[0]) return [a[1], a[2]]; const k = P.k(t, a[0], b[0]); return [P.lerp(a[1], b[1], k), P.lerp(a[2], b[2], k)]; },
    // a reaction drawn from data: atoms { id: [symbol, radius, keyframes] }, bonds [a, b, order, from, to] and charges [id, sign, from, to] in seconds
    react: (g, t, A, B, Q = []) => { const p = {}; for (const k in A) p[k] = P.key(t, A[k][2]);
      B.forEach(([a, b, n, f = 0, z = 99]) => { if (t >= f && t < z) P.bond(g, p[a][0], p[a][1], p[b][0], p[b][1], n || 1); });
      for (const k in A) P.atom(g, p[k][0], p[k][1], A[k][0], A[k][1]);
      Q.forEach(([a, c, f = 0, z = 99]) => { if (t < f || t >= z) return; const r = A[a][1], x = p[a][0] + r + 2, y = p[a][1] - r - 1; P.glow(g, x, y, 8, c === '+' ? '96,165,250' : c === '-' ? '248,113,113' : '253,224,71', 0.7); P.txt(g, x, y, c, '#fff', c === '•' ? 2 : 1); });
      return p; },
    // a small person, feet at y (9 px tall at z = 1); w = walking phase
    man: (g, x, y, c = '#34d399', { z = 1, w = 0, skin = '#f2c6a0', hair = '#4a2c1a' } = {}) => { x = Math.round(x); y = Math.round(y); const st = w ? Math.round(Math.sin(w) * z) : 0; P.rect(g, x - 2 * z - 1, y - 6 * z - 1, 5 * z + 2, 6 * z + 1, 'rgba(8,15,20,.7)'); P.rect(g, x - 2 * z, y - 2 * z + Math.min(0, st), 2 * z, 2 * z, '#334155'); P.rect(g, x + z, y - 2 * z + Math.min(0, -st), 2 * z, 2 * z, '#334155'); P.rect(g, x - 2 * z, y - 6 * z, 5 * z, 4 * z, c); P.rect(g, x - z, y - 9 * z, 3 * z, 3 * z, skin); P.rect(g, x - z, y - 10 * z, 3 * z, z, hair); },
    // a curved arrow drawn up to k (0..1): where the electrons go, or a step leading to the next
    arrow: (g, x0, y0, x1, y1, k = 1, bend = 12, c = '#fde047') => { if (k <= 0) return; const L = Math.hypot(x1 - x0, y1 - y0) || 1, mx = (x0 + x1) / 2 - (y1 - y0) / L * bend, my = (y0 + y1) / 2 + (x1 - x0) / L * bend; let u = x0, v = y0, a = 0;
      for (let q = 0; q <= Math.min(1, k); q += 0.02) { const nx = (1 - q) * (1 - q) * x0 + 2 * q * (1 - q) * mx + q * q * x1, ny = (1 - q) * (1 - q) * y0 + 2 * q * (1 - q) * my + q * q * y1; if (q) a = Math.atan2(ny - v, nx - u); P.line(g, u, v, nx, ny, c); u = nx; v = ny; }
      [-2.5, 2.5].forEach((d) => P.line(g, u, v, u + Math.cos(a + d) * 5, v + Math.sin(a + d) * 5, c)); },
    // a channel through a membrane: two halves with a gap (open 0..1)
    chan: (g, x, y, h, open, fill, edge) => { const o = Math.round(4 + open * 3); [-1, 1].forEach((d) => P.blob(g, x + d * o, y, 5, Math.round(h / 2), fill, edge)); },
    // a caption event and a label, so a scene file stays short
    cap: (t, ar, en) => [t, 'cap', ar, en],
    tag: (ar, en, x, y, lx, ly, always) => ({ ar, en: en === ar ? '' : en, x: typeof x === 'function' ? x : () => x, y: typeof y === 'function' ? y : () => y, lx, ly, always }),
    // white flash over everything (k 0..1)
    flash: (g, k, w, h) => { if (k > 0) px(g, 0, 0, w || 999, h || 999, `rgba(255,255,255,${Math.min(1, k)})`); },
  };
  /* ---------- the opening dive (2026-12-06): a real-world shot → focus brackets → zoom → flash → the scene ----------
     A scene file opts in with dive: 'body:liver' | 'dish' | 'flask' | 'pill' | 'inhaler' | 'plant:leaf' … ; it plays once when the
     player opens. The shots are drawn here so every scene shares them. */
  const ORG = {   // organ → where it sits on the body figure (x, y), matched to the drawn body sprite (scenes/body.png, 2026-12-06)
    brain: [96, 10], thyroid: [96, 23], lung: [81, 47], heart: [101, 51], liver: [86, 68], gall: [88, 75], stomach: [108, 67],
    pancreas: [100, 80], kidney: [114, 83], gut: [96, 94], vessel: [56, 84], blood: [56, 84], skin: [136, 76], muscle: [136, 76],
    nerve: [96, 60], leg: [86, 126], bone: [55, 76],
  };
  // the body itself is a hand-drawn pixel sprite (121×132, transparent background)
  let BODY = null;
  const bodySprite = () => { if (!BODY) { BODY = new Image(); BODY.src = `/challenge/scenes/body.png${VQ ? `?${VQ}` : ''}`; } return BODY.complete && BODY.naturalWidth ? BODY : null; };

  /* ---------- the owner's own figure, for NEW scenes only (owner's rule, 2026-12-11) ----------
     A scene opts in with figure: true. The engine then draws scenes/figure/body-base.png plus the one
     organ layer that this explanation is about, instead of scenes/body.png. The 56 older scenes say
     nothing and keep the old sprite exactly as before.
     The layers are the owner's picture (646×1309, apps/web/tools/scene-figure) shipped at 2× the box
     the engine draws, so the whole picture maps to FIG_W × FIG_H at FIG_X — that is the frame the
     organ spots in FIG_ORG (and in the tool's README) are measured in. */
  const FIG_X = 63, FIG_Y = 0, FIG_W = 65, FIG_H = 132;
  const FIG_ORG = {        // organ → where it sits on the owner's figure, in scene units
    brain: [97.2, 14.1], heart: [96.8, 54.5], lung: [96.7, 51.4], liver: [93.6, 67.4], gall: [91.1, 74.5],
    kidney: [96.7, 75.6], gut: [96.7, 78.6], stomach: [100.6, 64.8], nerve: [96.7, 60.5], bone: [96.7, 86.5],
  };
  const FIG_LAYER = { brain: 1, heart: 1, liver: 1, kidney: 1, lung: 1, gut: 1, nerve: 1, bone: 1 };
  const FIGS = {};
  function figSprite(name) {
    let im = FIGS[name];
    if (!im) { im = FIGS[name] = new Image(); im.src = `/challenge/scenes/figure/body-${name}.png${VQ ? `?${VQ}` : ''}`; }
    return im.complete && im.naturalWidth ? im : null;
  }
  // the figure is ready once the base is in; a missing organ layer just means the body with nothing inside
  const figReady = (organ) => !!figSprite('base') && (!FIG_LAYER[organ] || !!figSprite(organ));
  function drawFigure(g, t, organ) {
    P.grad(g, 0, 0, W, H, '#0f3b46', '#0a2128');
    for (let i = 0; i < 40; i += 1) px(g, (i * 47) % W, (i * 31) % H, 1, 1, 'rgba(255,255,255,.08)');
    const base = figSprite('base');
    if (!base) return;                               // the dive waits on the background until the picture is in
    g.drawImage(base, FIG_X, FIG_Y, FIG_W, FIG_H);
    const org = FIG_LAYER[organ] && figSprite(organ);
    if (org) g.drawImage(org, FIG_X, FIG_Y, FIG_W, FIG_H);
    const [ox, oy] = FIG_ORG[organ] || [96, 60];
    P.glow(g, ox, oy, 14, '255,255,255', 0.3 + 0.18 * Math.sin(t * 5));
  }

  function drawBody(g, t, organ) {
    P.grad(g, 0, 0, W, H, '#0f3b46', '#0a2128');
    for (let i = 0; i < 40; i += 1) px(g, (i * 47) % W, (i * 31) % H, 1, 1, 'rgba(255,255,255,.08)');
    const spr = bodySprite();
    if (!spr) return;                                // the dive waits on the background until the picture is in (see the player)
    g.drawImage(spr, 36, 0);
    const [ox, oy] = ORG[organ] || [96, 60];
    P.glow(g, ox, oy, 14, '255,255,255', 0.3 + 0.18 * Math.sin(t * 5));
  }
  function drawDish(g, t) {
    P.grad(g, 0, 0, W, H, '#1f2937', '#111827');
    P.blob(g, 96, 70, 70, 50, '#fde68a', '#78716c', '#fffbeb');              // agar plate
    P.blob(g, 96, 70, 64, 45, '#fcd34d', '#d97706');
    [[70, 58, 6], [110, 52, 4], [120, 84, 7], [84, 90, 5], [100, 70, 3], [60, 78, 4], [134, 66, 3]].forEach(([x, y, r]) => P.blob(g, x, y, r, r * 0.8, '#fafaf9', '#a8a29e', '#ffffff'));
    px(g, 40, 30, 30, 2, 'rgba(255,255,255,.35)');                           // lid glare
  }
  function drawFlask(g, t) {
    P.grad(g, 0, 0, W, H, '#1e1b4b', '#0f172a');
    px(g, 0, 112, W, 20, '#334155'); px(g, 0, 112, W, 1, '#64748b');            // bench
    px(g, 88, 20, 16, 34, '#cbd5e1'); px(g, 90, 20, 12, 34, 'rgba(186,230,253,.25)');
    for (let y = 54; y < 112; y += 1) { const w = 8 + (y - 54) * 0.75; px(g, 96 - w - 1, y, w * 2 + 2, 1, '#cbd5e1'); px(g, 96 - w, y, w * 2, 1, y > 76 ? '#a78bfa' : 'rgba(186,230,253,.2)'); }
    for (let i = 0; i < 7; i += 1) { const y = 108 - ((t * 20 + i * 9) % 32); P.ring(g, 80 + (i * 13) % 32, y, 2, '#ede9fe'); }
    P.glow(g, 96, 92, 30, '167,139,250', 0.35);
  }
  function drawPill(g, t, what) {
    P.grad(g, 0, 0, W, H, '#134e4a', '#042f2e');
    px(g, 0, 104, W, 28, '#e7e5e4'); px(g, 0, 104, W, 1, '#a8a29e');            // counter
    if (what === 'inhaler') { P.cell(g, 80, 40, 22, 56, '#60a5fa', '#1e3a8a'); P.cell(g, 98, 82, 34, 16, '#3b82f6', '#1e3a8a'); for (let i = 0; i < 8; i += 1) P.glow(g, 140 + i * 5 + ((t * 30) % 10), 90 + Math.sin(i + t * 4) * 3, 4, '255,255,255', 0.4); return; }
    if (what === 'bottle') { P.cell(g, 76, 34, 40, 70, '#f59e0b', '#78350f'); P.cell(g, 82, 24, 28, 12, '#f5f5f4', '#57534e'); P.cell(g, 82, 56, 28, 22, '#fef3c7', '#a16207'); return; }
    [[70, 96, '#f5f5f4'], [96, 94, '#fef3c7'], [122, 97, '#f5f5f4']].forEach(([x, y, c]) => { P.blob(g, x, y, 10, 6, c, '#78716c', '#ffffff'); px(g, x - 7, y, 14, 1, '#a8a29e'); });
    P.cell(g, 120, 30, 34, 60, '#ef4444', '#7f1d1d'); P.cell(g, 124, 22, 26, 10, '#f5f5f4', '#57534e');
  }
  function drawPlant(g, t) {
    P.grad(g, 0, 0, W, 88, '#38bdf8', '#e0f2fe');
    px(g, 0, 88, W, H - 88, '#78350f'); for (let i = 0; i < 40; i += 1) px(g, (i * 37) % W, 90 + (i * 17) % 40, 2, 1, '#a16207');
    for (let y = 30; y < 92; y += 1) px(g, 95 + Math.round(Math.sin(y * 0.1) * 1.5), y, 3, 1, '#15803d');
    [[78, 50, -1], [114, 42, 1], [82, 68, -1]].forEach(([x, y]) => P.blob(g, x, y, 14, 6, '#22c55e', '#14532d', '#86efac'));
    P.blob(g, 96, 26, 8, 7, '#f472b6', '#9d174d', '#fbcfe8');
    for (let i = 0; i < 6; i += 1) P.line(g, 96, 92, 96 + (i - 2.5) * 10, 112 + (i % 2) * 8, '#fde68a');
  }
  function drawPeople(g, t) {
    P.grad(g, 0, 0, W, H, '#1e293b', '#0f172a');
    for (let i = 0; i < 24; i += 1) { const x = 18 + (i % 8) * 22, y = 34 + Math.floor(i / 8) * 32, c = ['#f2c6a0', '#c68642', '#8d5524', '#e0ac69'][i % 4];
      P.blob(g, x, y, 5, 5, c, '#3f2a1d'); P.cell(g, x - 7, y + 6, 14, 14, ['#38bdf8', '#f472b6', '#4ade80', '#fbbf24'][(i * 3) % 4], '#0f172a'); }
  }
  const DIVE_AT = { dish: [70, 58], flask: [96, 92], pill: [96, 94], bottle: [96, 66], inhaler: [150, 90], plant: [96, 60], 'plant:leaf': [114, 42], 'plant:stem': [96, 70], 'plant:root': [96, 104], people: [106, 66] };
  function diveTarget(kind, fig) { const [k, o] = String(kind).split(':'); return k === 'body' ? ((fig ? FIG_ORG[o] : ORG[o]) || [96, 60]) : (DIVE_AT[kind] || DIVE_AT[k] || [96, 66]); }
  function drawPlace(g, kind, t, fig) {
    const [k, o] = String(kind).split(':');
    if (k === 'body') (fig ? drawFigure : drawBody)(g, t, o); else if (k === 'dish') drawDish(g, t); else if (k === 'flask') drawFlask(g, t);
    else if (k === 'pill' || k === 'bottle' || k === 'inhaler') drawPill(g, t, k); else if (k === 'plant') drawPlant(g, t); else drawPeople(g, t);
  }
  const DIVE_T = 3.2;            // brackets from 0.7 s, zoom 2.2–3.0 s, flash to white at 3.0 s
  function paintDive(g, kind, t, fig) {
    const [x, y] = diveTarget(kind, fig);
    drawPlace(g, kind, t, fig);
    if (t > 0.7) { const k = P.ease((t - 0.7) / 1.3), w = P.lerp(48, 14, k), h = P.lerp(36, 10, k); P.brackets(g, x - w / 2, y - h / 2, w, h, '#ffffff', 4); }
  }
  // a gentle finishing pass on every frame: soft light from the top, darker corners
  function finish(g, w, h) {
    const v = g.createRadialGradient(w / 2, h * 0.45, h * 0.35, w / 2, h * 0.5, w * 0.72);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.32)');
    g.fillStyle = v; g.fillRect(0, 0, w, h);
    const tl = g.createLinearGradient(0, 0, 0, h * 0.4); tl.addColorStop(0, 'rgba(255,255,255,.06)'); tl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = tl; g.fillRect(0, 0, w, h * 0.4);
  }
  const ORG_NAME = { brain: ['الدماغ', 'the brain'], thyroid: ['الغدة الدرقية', 'the thyroid'], lung: ['الرئة', 'the lung'], heart: ['القلب', 'the heart'],
    liver: ['الكبد', 'the liver'], gall: ['المرارة', 'the gallbladder'], stomach: ['المعدة', 'the stomach'], pancreas: ['البنكرياس', 'the pancreas'],
    kidney: ['الكلية', 'the kidney'], gut: ['الأمعاء', 'the gut'], vessel: ['الوعاء الدموي', 'a blood vessel'], blood: ['الدم', 'the blood'], skin: ['الجلد', 'the skin'],
    muscle: ['العضلة', 'the muscle'], nerve: ['العصب', 'the nerve'], leg: ['وريد الساق', 'a leg vein'], bone: ['العظم', 'the bone'] };
  const DIVE_CAP = { dish: ['نقرّب على مستعمرة بكتيريا...', 'Into a bacterial colony...'], flask: ['نقرّب على المحلول...', 'Into the solution...'],
    pill: ['نقرّب على الحبّة...', 'Into the tablet...'], bottle: ['نقرّب على الدوا...', 'Into the medicine...'], inhaler: ['نقرّب على رذاذ البخّاخ...', 'Into the inhaler spray...'],
    plant: ['نقرّب على النبتة...', 'Into the plant...'], people: ['نقرّب على الناس...', 'Into the population...'] };
  const diveCap = (kind) => { const [k, o] = String(kind).split(':'); if (k === 'body') { const n = ORG_NAME[o] || ['الجسم', 'the body']; return [`نفوت لجوّا ${n[0]}...`, `Into ${n[1]}...`]; } return DIVE_CAP[k] || DIVE_CAP[kind] || ['نقرّب...', 'Zooming in...']; };

  const SELF = (document.currentScript && document.currentScript.src) || '';
  const VQ = (SELF.split('?')[1] || '');
  const loading = {};
  /* «ابني التحدي كامل» (2026-12-13): a section of a built challenge whose steps no existing scene fits says scene: 'tpl-<id>'.
     Its data is in window.PD_TPL['tpl-<id>'] (set by CustomChallenge), and scenes/steps.js makes the scene from it.
     Every other name loads its own file exactly as before. */
  const tpl = (name) => need('steps').then((T) => {
    const d = window.PD_TPL && window.PD_TPL[name];
    if (!d || !T.make) throw new Error(name);
    return (DEFS[name] = T.make(d));
  });
  const need = (name) => (DEFS[name] ? Promise.resolve(DEFS[name]) : /^tpl-/.test(name) ? tpl(name) : loading[name] || (loading[name] = new Promise((ok, no) => {
    const sc = document.createElement('script'); sc.src = `/challenge/scenes/${name}.js${VQ ? `?${VQ}` : ''}`;
    sc.onload = () => (DEFS[name] ? ok(DEFS[name]) : no(new Error(name))); sc.onerror = () => { delete loading[name]; no(new Error(name)); };
    document.head.appendChild(sc);
  })));

  /* ---------- the player ---------- */
  const CSS = `
.pds{position:relative;margin:10px 0 4px;border-radius:16px;overflow:hidden;border:1px solid var(--pd-line,rgba(255,255,255,.12));background:#071417;color:#eafff9}
.pds-stage{position:relative}
.pds.ext{margin:0;border:0;border-radius:0}.pds.ext :is(.pds-capbar,.pds-bar,.pds-badge){display:none}
.pds canvas{user-select:none;-webkit-user-select:none;display:block;width:100%;height:auto;image-rendering:pixelated;image-rendering:crisp-edges}
.pds-ov{position:absolute;inset:0;pointer-events:none}
.pds-tag{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;font-size:11px;line-height:1.15;color:#eafff9;text-shadow:0 1px 2px #000;white-space:nowrap}
.pds-tag.sm{transform:translate(-50%,-50%);font-size:10px}
.pds-tag small{font-size:9.5px;opacity:.75}
.pds-line{position:absolute;height:1px;background:#eafff9cc;transform-origin:0 0;box-shadow:0 0 2px #000}
.pds-dot{position:absolute;width:5px;height:5px;margin:-2px 0 0 -2px;border:1px solid #eafff9;border-radius:50%;background:#071417}
.pds-badge{position:absolute;top:6px;left:8px;font:700 10px/1 ui-monospace,monospace;color:#eafff9;opacity:.85;letter-spacing:.5px;direction:ltr;text-shadow:0 1px 2px #000;white-space:pre}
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
  const dirOf = (x) => (/[؀-ۿ]/.test(x) ? 'rtl' : 'ltr');   // COO⁻ and 10% come out scrambled in a right-to-left label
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
      <div class="pds-ov"><span class="pds-badge"></span><div class="pds-tags"></div></div></div>
      <div class="pds-capbar"><div class="pds-cap" aria-live="polite"></div><span class="pds-ctl"><button type="button" data-ctl="speed" aria-label="السرعة">بطيء</button><button type="button" data-ctl="play" aria-label="شغّل">⏸</button></span></div>
      <div class="pds-bar">${list.map((k) => `<button type="button" data-sc="${k}">${esc(SCENES[k].tab[0])}<small>${esc(SCENES[k].tab[1])}</small></button>`).join('')}</div></div>`;
    const box = host.querySelector('.pds'), cv = box.querySelector('canvas'), g = cv.getContext('2d');
    const tagsEl = box.querySelector('.pds-tags'), capEl = box.querySelector('.pds-cap'), badge = box.querySelector('.pds-badge');
    const playBtn = box.querySelector('[data-ctl=play]'), spBtn = box.querySelector('[data-ctl=speed]');
    g.imageSmoothingEnabled = false;
    let capKey = '';
    // a label that always shows: always: true, or a list of the scenes it belongs to
    const on = (T) => T.always === true || (Array.isArray(T.always) && T.always.includes(cur));
    let buf = null, camMap = null;
    // the opening dive plays once per player, before the first scene starts
    let diveT = D.dive ? 0 : null, flashOut = 0, dbuf = null;
    const useFig = !!D.figure;                                       // opted in to the owner's figure (2026-12-11)
    const diveOrgan = String(D.dive || '').split(':')[1] || '';
    if (D.dive && String(D.dive).startsWith('body')) { if (useFig) { figSprite('base'); if (FIG_LAYER[diveOrgan]) figSprite(diveOrgan); } else bodySprite(); }
    const paintDiveFrame = () => {
      if (!dbuf) { dbuf = document.createElement('canvas'); dbuf.width = 192; dbuf.height = 132; dbuf.getContext('2d').imageSmoothingEnabled = false; }
      const b = dbuf.getContext('2d'); b.clearRect(0, 0, 192, 132); paintDive(b, D.dive, diveT, useFig);
      const [tx, ty] = diveTarget(D.dive, useFig), z = diveT < 2.2 ? 1 : 1 + 7 * P.ease((diveT - 2.2) / 0.8);
      const sw = 192 / z, sh = 132 / z, sx = Math.max(0, Math.min(192 - sw, tx - sw / 2)), sy = Math.max(0, Math.min(132 - sh, ty - sh / 2));
      g.clearRect(0, 0, W, H); g.drawImage(dbuf, sx, sy, sw, sh, 0, 0, W, H);
      finish(g, W, H);
      if (diveT > 2.75) P.flash(g, (diveT - 2.75) / 0.45, W, H);
      const dc = diveCap(D.dive), k = dc[0];
      if (k !== capKey) { capKey = k; capEl.innerHTML = `${esc(dc[0])}<small>${esc(dc[1])}</small>`; }
      tagsEl.innerHTML = '';
      badge.textContent = `${run ? '▶▶' : '❚❚'}  REAL TIME`;
    };
    const draw = () => {
      if (diveT != null) { paintDiveFrame(); return; }
      // camera (2026-12-06): a scene can set s.cam = { x, y, z } to zoom into a point; drawn through a buffer
      const cam = s.cam && s.cam.z > 1.001 ? s.cam : null;
      if (cam) {
        if (!buf) { buf = document.createElement('canvas'); buf.width = W; buf.height = H; buf.getContext('2d').imageSmoothingEnabled = false; }
        const b = buf.getContext('2d'); b.clearRect(0, 0, W, H); D.paint(b, s);
        const sw = W / cam.z, sh = H / cam.z, sx = Math.max(0, Math.min(W - sw, cam.x - sw / 2)), sy = Math.max(0, Math.min(H - sh, cam.y - sh / 2));
        g.clearRect(0, 0, W, H); g.drawImage(buf, sx, sy, sw, sh, 0, 0, W, H);
        camMap = (x, y) => [(x - sx) * cam.z, (y - sy) * cam.z];
      } else { D.paint(g, s); camMap = null; }
      finish(g, W, H);
      if (flashOut > 0) P.flash(g, flashOut / 0.5, W, H);
      const k = s.cap ? s.cap[0] : '';
      if (k !== capKey) { capKey = k; capEl.innerHTML = s.cap ? `${esc(s.cap[0])}<small>${esc(s.cap[1])}</small>` : ''; }
      // labels with a leader line, in % of the picture so they follow its size
      const sc = SCENES[cur];
      tagsEl.innerHTML = (cam && s.cam.hideTags) ? '' : Object.keys(s.tags).filter((k2) => TAGS[k2] && (on(TAGS[k2]) || s.t - s.tags[k2] < 3.2 || ((D.keep || []).includes(k2) && s.t > sc.end - 3.5))).map((k2) => {
        const T = TAGS[k2], p0 = [T.x(s), T.y(s)], [x, y] = camMap ? camMap(p0[0], p0[1]) : p0, X = (v) => (v / W) * 100, Y = (v) => (v / H) * 100;   // the anchor follows the camera, the label stays put
        if (x < 0 || y < 0 || x > W || y > H) return '';
        const r = cv.getBoundingClientRect(), dx = (T.lx - x) / W * r.width, dy0 = (T.ly - y) / H * r.height, dy = dy0 > 34 ? dy0 - 27 : dy0;   // a label below its point: the line stops above the words
        const len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
        if (T.lx == null) return `<span class="pds-tag sm" dir="${dirOf(T.ar)}" style="left:${X(x)}%;top:${Y(y)}%">${esc(T.ar)}<small dir="${dirOf(T.en)}">${esc(T.en)}</small></span>`;
        return `<span class="pds-line" style="left:${X(x)}%;top:${Y(y)}%;width:${len}px;transform:rotate(${ang}deg)"></span><span class="pds-dot" style="left:${X(x)}%;top:${Y(y)}%"></span><span class="pds-tag" dir="${dirOf(T.ar)}" style="left:${X(T.lx)}%;top:${Y(T.ly)}%">${esc(T.ar)}<small dir="${dirOf(T.en)}">${esc(T.en)}</small></span>`;
      }).join('');
      badge.textContent = `${run ? (speed < 1 ? '▶ SLOW' : '▶▶') : '❚❚'}  ${D.badge ? D.badge(s) : ''}`;
    };
    const loop = (ts) => {
      if (!box.isConnected) { run = false; return; }
      const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
      const waitBody = diveT != null && String(D.dive).startsWith('body') && !(useFig ? figReady(diveOrgan) : bodySprite());   // don't start the dive before the picture has loaded
      if (run && diveT != null) { if (!waitBody) diveT += dt * speed; if (diveT >= DIVE_T) { diveT = null; flashOut = 0.5; } }
      else if (run) { if (flashOut > 0) flashOut = Math.max(0, flashOut - dt); coreStep(D, s, SCENES[cur], dt * speed); if (s.t > SCENES[cur].end + 1.2 && !done) { done = true; setRun(false); } }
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
      if (b.dataset.sc) { diveT = null; pick(b.dataset.sc); }
      else if (b.dataset.ctl === 'play') { if (done) pick(cur); else setRun(!run); }
      else if (b.dataset.ctl === 'speed') { speed = speed < 1 ? 1 : 0.5; b.textContent = speed < 1 ? 'عادي' : 'بطيء'; }
    });
    // opt.ext (2027-01-02): a clip (clip.js) owns the time. No buttons, caption or dive; it asks for the picture at a second of the scene
    if (opt.ext) {
      box.classList.add('ext'); diveT = null;
      const first = list.includes(opt.start) ? opt.start : cur;
      pick(first);
      return { at: (t) => { if (t < s.t - 0.05) pick(first); while (s.t < t - 1e-3) coreStep(D, s, SCENES[cur], Math.min(0.05, t - s.t)); draw(); } };
    }
    // stops drawing when scrolled away, carries on when back
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((en) => { en.forEach((x) => { if (!x.isIntersecting && run) setRun(false); }); }, { threshold: 0.15 });
      io.observe(box);
    }
    pick(list.includes(opt.start) ? opt.start : cur);
    raf = requestAnimationFrame(loop);
    return { stop: () => { run = false; cancelAnimationFrame(raf); } };
  }

  window.pdScenes = { mount, def: (name, d) => { DEFS[name] = Object.assign({ W, H, fresh: (key) => P.base({ key }), step() {} }, d); }, P };
})();
