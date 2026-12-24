/* مشهد «دورة الخلية والـ p53 والسرطان» (2026-12-06), for genetics-data.js (cycle, sec 2, 4, 5):
   check  — the cycle G1 → S → G2 → M with its checkpoints: G1 checks size, nutrients, growth factors and DNA damage
            (restriction point); G2 checks size and finished replication; M checks spindle attachment. Without a go
            signal the cell rests in G0. CDKs work only with their cyclin (slides 132–136).
   p53    — DNA damage switches p53 on: it halts the cycle. Minor damage is repaired and division goes on; heavy damage
            stops division for good and the cell dies (slide 142).
   cancer — a mutated cell escapes control: hyperplasia → dysplasia → in-situ → invasion through the basement membrane,
            new vessels (angiogenesis) and spread through the blood (metastasis) (slides 140–141, 149–150). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CX = 56, CY = 66, R = 34;
  // phase arcs as fractions of the circle (start at the top, clockwise)
  const PH = [['G1', 0, 0.42, '#38bdf8'], ['S', 0.42, 0.72, '#a78bfa'], ['G2', 0.72, 0.86, '#f472b6'], ['M', 0.86, 1, '#facc15']];
  const GATES = [0.42, 0.86, 0.94];

  const fresh = (key) => P.base({ key, pos: 0, stopAt: -1, dmg: 0, p53: 0, rep: 0, die: 0, kids: 0, cells: [], bm: 0, vess: 0, met: 0 });
  const clamp = (v) => Math.max(0, Math.min(1, v));

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'check') {
      // travel the wheel, pausing at each gate while it is checked
      const K = [[0, 0], [2.2, 0.42], [3.8, 0.42], [6.4, 0.86], [7.6, 0.86], [8.6, 0.94], [9.6, 0.94], [12.5, 1.42]];
      let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i += 1;
      const [t0, p0] = K[i], [t1, p1] = K[i + 1];
      s.pos = P.lerp(p0, p1, (t - t0) / (t1 - t0));
      s.stopAt = p0 === p1 && t <= t1 ? p0 : -1;
    } else if (s.key === 'p53') {
      s.dmg = clamp((t - 1) / 0.8); s.p53 = clamp((t - 2.6) / 1.2);
      s.rep = clamp((t - 5) / 1.6); s.kids = clamp((t - 7) / 1.4); s.die = clamp((t - 6.4) / 3);
    } else {
      s.bm = 1;
      if (t > 1 && s.cells.length < 34 && Math.random() < dt * (t < 4 ? 3 : 6)) {
        const n = s.cells.length, inv = t > 8;
        s.cells.push({ x: 96 + P.rnd(-10 - n * 1.2, 10 + n * 1.2), y: inv ? P.rnd(84, 98) : 78 - P.rnd(0, 6 + n * 0.8), r: P.rnd(3, t > 4 ? 6 : 4), c: t > 4 ? P.rnd(0, 1) : 0 });
      }
      s.vess = clamp((t - 10) / 2); s.met = clamp((t - 12) / 3);
    }
  }

  function wheel(g, s) {
    PH.forEach(([, a, b, c]) => {
      for (let f = a; f < b; f += 0.004) { const ang = -Math.PI / 2 + f * Math.PI * 2; P.px(g, CX + Math.cos(ang) * R - 2, CY + Math.sin(ang) * R - 2, 5, 5, c); }
    });
    GATES.forEach((f, i) => {
      const ang = -Math.PI / 2 + f * Math.PI * 2, x = CX + Math.cos(ang) * (R + 8), y = CY + Math.sin(ang) * (R + 8);
      const passed = s.pos > f + 0.01, here = s.stopAt === f;
      P.blob(g, x, y, 4, 4, passed ? '#22c55e' : here ? '#fbbf24' : '#64748b', '#0f172a');
      if (here) P.glow(g, x, y, 10, '251,191,36', 0.5);
    });
    const f = s.pos % 1, ang = -Math.PI / 2 + f * Math.PI * 2;
    P.body(g, CX + Math.cos(ang) * R, CY + Math.sin(ang) * R, 6, '#fde68a', '#a16207', '#7c3aed');
    // G0 side exit
    P.line(g, CX + 30, CY - 22, CX + 44, CY - 34, '#475569'); P.body(g, CX + 48, CY - 38, 5, '#94a3b8', '#475569', '#64748b');
  }
  function dnaSquig(g, x, y, w, t) { for (let i = 0; i < w; i += 1) P.px(g, x + i, y + Math.round(Math.sin(i * 0.5 + t) * 2), 1, 1, '#c4b5fd'); }

  function paint(g, s) {
    const t = s.t;
    if (s.key === 'check') {
      P.stripes(g, 0, H, '#16223a', '#1a2844', 6);
      wheel(g, s);
      P.blob(g, CX, CY, 9, 9, '#334155', '#0f172a'); P.blob(g, CX - 2, CY, 4, 4, '#f59e0b', '#78350f'); P.blob(g, CX + 4, CY, 3, 3, '#22d3ee', '#155e75');
    } else if (s.key === 'p53') {
      P.stripes(g, 0, H, '#1e1b2e', '#231f36', 6);
      [[50, 'minor'], [142, 'heavy']].forEach(([x, kind]) => {
        const heavy = kind === 'heavy';
        if (!heavy && s.kids > 0) {
          const d = s.kids * 14;
          [-1, 1].forEach((k) => { P.body(g, x + k * d, 64, 16, '#fde68a', '#a16207'); P.blob(g, x + k * d, 64, 7, 6, '#ede9fe', '#6d28d9'); dnaSquig(g, x + k * d - 5, 64, 10, t); });
          return;
        }
        const shrink = heavy ? s.die : 0, r = Math.round(26 - 10 * shrink);
        if (heavy && s.die > 0.6) {
          for (let i = 0; i < 6; i += 1) { const a = i * 1.05, dd = 8 + s.die * 14; P.blob(g, x + Math.cos(a) * dd, 64 + Math.sin(a) * dd, 4, 4, '#fcd34d', '#92400e'); }
        } else {
          P.body(g, x, 64, r, '#fde68a', '#a16207'); P.blob(g, x, 64, Math.round(12 - 4 * shrink), 10, '#ede9fe', '#6d28d9'); dnaSquig(g, x - 9, 64, 18, t);
        }
        // damage marks
        const nd = heavy ? 5 : 1, left = heavy ? 1 : 1 - s.rep;
        if (s.dmg && left > 0.05 && s.die < 0.6) for (let i = 0; i < nd; i += 1) { const dx = -8 + i * 4, dy = (i % 2) * 4 - 2; P.line(g, x + dx - 2, 64 + dy - 2, x + dx + 2, 64 + dy + 2, `rgba(239,68,68,${left})`); P.line(g, x + dx + 2, 64 + dy - 2, x + dx - 2, 64 + dy + 2, `rgba(239,68,68,${left})`); }
        // p53 molecules gathering
        if (s.p53 && s.die < 0.6) for (let i = 0; i < Math.round(6 * s.p53); i += 1) P.mol(g, x - 14 + (i % 3) * 14, 46 + Math.floor(i / 3) * 34, '#22d3ee', { r: 2 });
        // the stop sign
        if (s.p53 > 0.5 && (heavy ? s.die < 0.6 : s.rep < 1)) { P.blob(g, x + 18, 36, 6, 6, '#ef4444', '#7f1d1d'); P.rect(g, x + 15, 35, 7, 2, '#fff'); }
      });
      if (s.dmg < 1) for (let i = 0; i < 6; i += 1) P.line(g, 20 + i * 30, 4, 30 + i * 30 + s.dmg * 10, 20 + s.dmg * 20, 'rgba(250,204,21,.6)');
    } else {
      P.stripes(g, 0, H, '#24151e', '#2a1823', 6);
      P.tissue(g, 0, 58, W, 24, { cw: 12, ch: 10, fill: '#fbcfe8', edge: '#9d174d', nuc: '#7c3aed' });
      P.rect(g, 0, 82, W, 2, '#fda4af');                             // basement membrane
      P.vessel(g, 108, 128, t, { n: 7 });
      if (s.vess) { const h = Math.round(20 * s.vess); P.rect(g, 92, 108 - h, 3, h, '#be123c'); P.rect(g, 104, 110 - h, 3, h - 2, '#be123c'); }
      s.cells.forEach((c) => P.body(g, c.x, c.y, Math.round(c.r), c.c > 0.5 ? '#c084fc' : '#f0abfc', '#6b21a8', '#3b0764'));
      if (s.met) { const x = 96 + s.met * 90; P.body(g, x, 118, 4, '#c084fc', '#6b21a8', '#3b0764'); }
    }
  }

  const tags = {
    g1: { ar: 'G1: تحضير', en: 'G1: prepare', x: () => CX + 26, y: () => CY - 18, lx: 30, ly: 14 },
    gate1: { ar: 'تفتيش G1: Restriction point', en: 'G1 checkpoint', x: () => CX + 8, y: () => CY + 41, lx: 148, ly: 18 },
    sph: { ar: 'S: تضاعف الـ DNA', en: 'S: DNA replication', x: () => CX - 26, y: () => CY + 18, lx: 46, ly: 122 },
    gate2: { ar: 'تفتيش G2: الحجم والتضاعف', en: 'G2 checkpoint', x: () => CX - 30, y: () => CY - 24, lx: 148, ly: 18 },
    gate3: { ar: 'تفتيش M: المغزل', en: 'Spindle checkpoint', x: () => CX - 14, y: () => CY - 38, lx: 148, ly: 18 },
    g0: { ar: 'G0: راحة', en: 'G0: rest', x: () => CX + 48, y: () => CY - 38, lx: 150, ly: 56 },
    cdk: { ar: 'CDK + cyclin', en: 'only together', x: () => CX, y: () => CY, lx: 150, ly: 112 },
    dmg: { ar: 'ضرر بالـ DNA', en: 'DNA damage', x: () => 142, y: () => 64, lx: 150, ly: 112 },
    p53: { ar: 'p53 بيوقّف الدورة', en: 'p53 halts the cycle', x: () => 36, y: () => 46, lx: 40, ly: 14 },
    rep: { ar: 'ضرر بسيط: إصلاح وانقسام', en: 'Minor: repair, then divide', x: () => 50, y: () => 64, lx: 50, ly: 112 },
    apo: { ar: 'ضرر كبير: وقف نهائي', en: 'Heavy: division stops for good', x: () => 142, y: () => 64, lx: 142, ly: 14 },
    mut: { ar: 'خلية طافرة', en: 'A mutated cell', x: () => 96, y: () => 74, lx: 40, ly: 20 },
    hyp: { ar: 'Hyperplasia ← Dysplasia', en: 'more cells, then disorder', x: () => 96, y: () => 68, lx: 150, ly: 20 },
    bm: { ar: 'الغشاء القاعدي', en: 'Basement membrane', x: () => 30, y: () => 83, lx: 30, ly: 98 },
    inv: { ar: 'غزو: قطع الغشاء', en: 'Invasion', x: () => 96, y: () => 90, lx: 150, ly: 96 },
    ang: { ar: 'أوعية جديدة', en: 'Angiogenesis', x: () => 99, y: () => 100, lx: 50, ly: 104 },
    met: { ar: 'انتشار بالدم', en: 'Metastasis', x: (s) => 96 + s.met * 90, y: () => 118, lx: 160, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    check: { tab: ['نقاط التفتيش', 'Checkpoints'], end: 13, ev: [
      cap(0, 'G1 تحضير، S تضاعف الـ DNA، G2 تحضير للانقسام، M انقسام.', 'G1 prepares, S replicates DNA, G2 prepares, M divides.'), [0.4, 'tag', 'g1'], [0.6, 'tag', 'cdk'],
      cap(2.2, 'تفتيش G1: حجم، غذاء، عوامل نمو، وضرر الـ DNA. بلا إشارة، الخلية بترتاح بـ G0.', 'G1 check: size, nutrients, growth factors, DNA damage. With no signal, the cell rests in G0.'), [2.4, 'tag', 'gate1'], [3, 'tag', 'g0'],
      cap(4, 'بالـ S بيتضاعف الـ DNA.', 'In S the DNA is copied.'), [4.4, 'tag', 'sph'],
      cap(6.4, 'تفتيش G2: الحجم، وهل التضاعف خلص؟', 'G2 check: size, and is replication complete?'), [6.6, 'tag', 'gate2'],
      cap(8.6, 'تفتيش M: الكروموسومات متعلّقة بالمغزل صح؟', 'M check: are the chromosomes attached to the spindle?'), [8.8, 'tag', 'gate3'],
      cap(10.4, 'كل محطة بيشغّلها CDK، وما بيشتغل إلا مع cyclin.', 'Each step is driven by a CDK, active only with its cyclin.')] },
    p53: { tab: ['الـ p53', 'p53'], end: 11, ev: [
      cap(0, 'خليتين. صار ضرر بالـ DNA: بسيط بوحدة، كبير بالتانية.', 'Two cells. DNA damage: minor in one, heavy in the other.'), [1.2, 'tag', 'dmg'],
      cap(2.6, 'الـ p53 بيتفعّل وبيوقّف الدورة.', 'p53 switches on and halts the cycle.'), [3, 'tag', 'p53'],
      cap(5, 'الضرر البسيط بيتصلّح، وبعدين الخلية بتنقسم عادي.', 'Minor damage is repaired, then the cell divides normally.'), [6, 'tag', 'rep'],
      cap(7.4, 'الكبير: الـ p53 بيوقّف الانقسام نهائياً، والخلية بتموت. جين TP53 على 17p.', 'Heavy: p53 stops division for good and the cell dies. TP53 sits on 17p.'), [8, 'tag', 'apo']] },
    cancer: { tab: ['من خلية لورم', 'Cell to tumour'], end: 16, ev: [
      cap(0, 'نسيج طبيعي فوق الغشاء القاعدي.', 'Normal tissue on its basement membrane.'), [0.4, 'tag', 'bm'],
      cap(1.4, 'خلية فلتت من التحكّم بتنقسم وهي مش لازم.', 'A cell escapes control and keeps dividing.'), [1.8, 'tag', 'mut'],
      cap(4.2, 'Hyperplasia ثم Dysplasia: أشكال غريبة.', 'Hyperplasia, then dysplasia: odd shapes and sizes.'), [4.6, 'tag', 'hyp'],
      cap(8.2, 'الخبيث مش مغلّف: بيقطع الغشاء وبيغزو.', 'Malignant, not encapsulated: it breaks through and invades.'), [8.8, 'tag', 'inv'],
      cap(10.2, 'بيعمل أوعية دموية جديدة تغذّيه.', 'It grows new blood vessels to feed it.'), [10.6, 'tag', 'ang'],
      cap(12.4, 'وخلايا بتفلّ وبتمشي بالدم لأعضاء بعيدة.', 'And cells break off and travel in the blood to distant organs.'), [13, 'tag', 'met']] },
  };
  S.def('p53', { dive: 'body:skin', title: 'دورة الخلية والسرطان', W, H, order: ['check', 'p53', 'cancer'], scenes, tags, fresh, step, paint });
})();
