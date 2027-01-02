/* مشهد «الفحص السريع والمكتبات» (2026-12-16), for dd-data.js (screen, sections 1 and 4):
   hts   — روبوت بيمرّ على صحن 96 بئر، وكل بئر مركّب؛ القليل منهم بيضوّوا (hits). اليوم ممكن 100,000 مركّب باليوم (شريحة 51).
   split — التصنيع على الطور الصلب بطريقة split-and-mix: حبّات resin بتنقسم على 3 أوعية، كل وعاء بيضيف building block،
           بنخلطهم وبنقسمهم كمان مرة، فمن 3 + 3 خطوات بيطلع 9 مركّبات (شرائح 55–57). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const PX = 26, PY = 22, CELL = 12;                        // the plate: 8 rows × 12 columns
  const HIT = new Set([14, 41, 67, 88]);                     // a few wells light up
  const POT = [40, 96, 152], A = ['#f87171', '#60a5fa', '#facc15'], B = ['#a78bfa', '#34d399', '#fb923c'];

  const fresh = (key) => P.base({ key });
  function step() {}

  function paintHts(g, s) {
    P.stripes(g, 0, H, '#0e1a22', '#122029', 6);
    P.rect(g, PX - 6, PY - 6, CELL * 12 + 10, CELL * 8 + 10, '#cbd5e1'); P.rect(g, PX - 5, PY - 5, CELL * 12 + 8, CELL * 8 + 8, '#e2e8f0');
    const col = Math.min(12, s.t / 0.75);                    // the robot head moves one column every 0.75 s
    for (let r = 0; r < 8; r += 1) for (let c = 0; c < 12; c += 1) {
      const i = r * 12 + c, x = PX + c * CELL + 4, y = PY + r * CELL + 4, done = c < col;
      P.disc(g, x, y, 4, '#94a3b8'); P.disc(g, x, y, 3, done ? (HIT.has(i) ? '#22c55e' : '#475569') : '#cbd5e1');
      if (done && HIT.has(i)) P.glow(g, x, y, 9, '34,197,94', 0.55);
    }
    // the robot arm
    const hx = PX + Math.min(11.5, col) * CELL;
    P.rect(g, hx - 2, 4, 14, 8, '#64748b'); P.rect(g, hx + 3, 12, 4, 4, '#334155'); P.rect(g, 0, 6, W, 2, '#475569');
  }
  const bead = (g, x, y) => P.blob(g, x, y, 4, 4, '#e7d3a8', '#8a6a3a');
  function paintSplit(g, s) {
    const t = s.t;
    P.stripes(g, 0, H, '#141825', '#191e2e', 6);
    POT.forEach((x) => { P.rect(g, x - 20, 72, 40, 2, '#94a3b8'); P.rect(g, x - 20, 72, 2, 50, '#94a3b8'); P.rect(g, x + 18, 72, 2, 50, '#94a3b8'); P.rect(g, x - 20, 120, 40, 2, '#94a3b8'); });
    if (t < 5) {                    // round 1: one bead per pot gets its first block
      POT.forEach((x, k) => { const y = t < 1 ? P.lerp(10, 100, P.ease(t)) : 100; bead(g, x, y); if (t > 1.8 + k * 0.4) P.rect(g, x + 4, y - 2, 4, 4, A[k]); });
    } else if (t < 7) {             // pool and mix
      const m = P.ease(Math.min(1, (t - 5) / 1));
      POT.forEach((x, k) => { const bx = P.lerp(x, 96 + (k - 1) * 10, m), by = P.lerp(100, 40, m); bead(g, bx, by); P.rect(g, bx + 4, by - 2, 4, 4, A[k]); });
      P.ring(g, 96, 40, 20, 'rgba(255,255,255,.3)');
    } else {                        // round 2: each pot gets one of each, then its own second block → 9 products
      POT.forEach((x, k) => [0, 1, 2].forEach((j) => {
        const m = P.ease(Math.min(1, (t - 7) / 1.2)), bx = P.lerp(96 + (j - 1) * 10, x - 12 + j * 12, m), by = P.lerp(40, 100, m);
        bead(g, bx, by); P.rect(g, bx + 4, by - 2, 4, 4, A[j]); if (t > 8.6 + k * 0.4) P.rect(g, bx + 4, by + 2, 4, 4, B[k]);
      }));
    }
  }
  const paint = (g, s) => (s.key === 'hts' ? paintHts(g, s) : paintSplit(g, s));

  const tags = {
    plate: { ar: 'كل بئر مركّب', en: 'Each well holds one compound', x: () => PX + 4, y: () => PY + 4, lx: 30, ly: 124 },
    robot: { ar: 'روبوت بيفحص بسرعة', en: 'A robot screens fast', x: (s) => PX + Math.min(11.5, s.t / 0.75) * CELL + 5, y: () => 8, lx: 70, ly: 124 },
    hit: { ar: 'hit: المركّب اللي بيعطي نتيجة', en: 'A hit lights up', x: () => PX + 2 * CELL + 4, y: () => PY + CELL + 4, lx: 150, ly: 124 },
    resin: { ar: 'حبّة resin: التصنيع عليها', en: 'A resin bead carries the synthesis', x: () => 40, y: () => 100, lx: 40, ly: 20 },
    blockA: { ar: 'كل وعاء بيضيف building block', en: 'Each pot adds one building block', x: () => 152, y: () => 98, lx: 150, ly: 20 },
    pool: { ar: 'بنخلط الكل', en: 'Pool and mix', x: () => 96, y: () => 40, lx: 150, ly: 30 },
    nine: { ar: '3 × 3 = 9 مركّبات', en: '3 × 3 = 9 products', x: () => 96, y: () => 100, lx: 96, ly: 20 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    hts: { tab: ['الـ HTS', 'High-throughput screening'], end: 11, ev: [
      cap(0, 'بالـ HTS كل مركّب ببئر صغير، والروبوت بيفحصهم ورا بعض.', 'In HTS each compound sits in a small well and a robot tests them in turn.'), [0.4, 'tag', 'plate'], [1.2, 'tag', 'robot'],
      cap(3.4, 'القليل بيعطوا نتيجة: هدول الـ hits.', 'Only a few give a signal: the hits.'), [3.6, 'tag', 'hit'],
      cap(6.8, 'اليوم ممكن 100,000 مركّب باليوم، فالفحص ما عاد الخطوة البطيئة.', 'Today 100,000 compounds a day: screening is no longer the slow step.'),
      cap(9.2, 'وأكتر من تلتين مشاريع الاكتشاف بتبلش بالـ HTS.', 'Over two thirds of discovery projects start with HTS.')] },
    split: { tab: ['الطور الصلب', 'Split and mix'], end: 12.5, ev: [
      cap(0, 'بنقسم حبّات الـ resin على تلات أوعية.', 'Resin beads are split into three pots.'), [0.6, 'tag', 'resin'],
      cap(1.8, 'كل وعاء بيضيف building block مختلف.', 'Each pot adds a different building block.'), [2.4, 'tag', 'blockA'],
      cap(5, 'بنخلطهم كلهم سوا…', 'We pool them all…'), [5.2, 'tag', 'pool'],
      cap(7, '…وبنقسمهم كمان مرة، وكل وعاء بيضيف block تاني.', '…and split again; each pot adds a second block.'),
      cap(9.8, 'تلات مرّات تلاتة = 9 مركّبات، بدون تنقية لكل وحدة.', 'Three times three = 9 products, none purified one by one.'), [10, 'tag', 'nine']] },
  };
  S.def('ddhts', { title: 'الفحص السريع والمكتبات', W, H, order: ['hts', 'split'], scenes, tags, fresh, step, paint });
})();
