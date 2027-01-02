/* مشهد «التحلّل السكري» (2026-12-05): الكربونات دوائر، والفوسفات مربعات برتقالية، وتحت دفتر الطاقة:
   steps — جلوكوز (6 كربون) ← G6P (هكسوكاينيز، −1 ATP) ← F6P ← F1,6BP (PFK-1، −1 ATP، الخطوة المحدّدة) ← بينقسم
           لجزيئين بـ 3 كربون (ألدولاز) ← كل واحد بياخد فوسفات وبيطلع NADH (G3PDH) ← +2 ATP (فوسفوجليسرات كاينيز)
           ← PEP ← +2 ATP (بايروفات كاينيز) ← 2 بيروفات. الصافي 2 ATP و2 NADH، وكله بالسيتوبلازم.
   aer   — بوجود الأكسجين: البيروفات بيدخل الميتوكوندريا، PDH بيشيل CO2 فبيصير أسيتيل CoA لدورة كربس.
   anaer — بغياب الأكسجين (العضل المجهد، وكريات الدم الحمرا دايماً): LDH بيحوّل البيروفات للاكتات وبيرجّع NAD⁺ عشان
           التحلّل السكري يكمّل. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CY = 44;
  // the molecule at each stage: rows of [carbons, phosphates], and the ledger
  const ST = [
    { t: 0, sp: 0, mk: 0, rows: [[6, 0]], atp: 0, nadh: 0 },          // glucose
    { t: 2, sp: 1, mk: 0, rows: [[6, 1]], atp: -1, nadh: 0 },         // G6P
    { t: 4, sp: 1, mk: 0, rows: [[6, 1]], atp: -1, nadh: 0, bend: 1 }, // F6P
    { t: 5.5, sp: 2, mk: 0, rows: [[6, 2]], atp: -2, nadh: 0, bend: 1 }, // F1,6BP
    { t: 7.5, sp: 2, mk: 0, rows: [[3, 1], [3, 1]], atp: -2, nadh: 0 }, // 2 × G3P
    { t: 9.5, sp: 2, mk: 0, rows: [[3, 2], [3, 2]], atp: -2, nadh: 2 }, // 2 × 1,3-BPG
    { t: 11.5, sp: 2, mk: 2, rows: [[3, 1], [3, 1]], atp: 0, nadh: 2 }, // 2 × 3-PG
    { t: 13, sp: 2, mk: 2, rows: [[3, 1], [3, 1]], atp: 0, nadh: 2, pep: 1 }, // 2 × PEP
    { t: 14.5, sp: 2, mk: 4, rows: [[3, 0], [3, 0]], atp: 2, nadh: 2, pyr: 1 }, // 2 × pyruvate
  ];
  const stageOf = (t) => ST.reduce((a, x) => (t >= x.t ? x : a), ST[0]);
  const fresh = (key) => P.base({ key, fx: [], flow: [], co2: [], k: 0 });
  function step(s, dt) {
    s.fx.forEach((f) => { f.life += dt; f.y += f.vy * dt; }); s.fx = s.fx.filter((f) => f.life < 1.4);
    if (s.key === 'steps') {
      const st = stageOf(s.t);
      if (st !== s.last) {
        const prev = s.last;
        if (prev && st.atp < prev.atp) s.fx.push({ x: 92, y: 106, vy: -10, life: 0, c: '#f87171', txt: 1 });
        if (prev && st.atp > prev.atp) s.fx.push({ x: 127, y: 106, vy: -10, life: 0, c: '#4ade80', txt: 1 });
        if (prev && st.nadh > prev.nadh) s.fx.push({ x: 166, y: 106, vy: -10, life: 0, c: '#60a5fa', txt: 1 });
        s.last = st;
      }
    } else {
      s.k = Math.min(1, Math.max(0, (s.t - 2) / 4));
      if (s.key === 'aer' && s.t > 6 && s.co2.length < 2) s.co2.push({ x: 140, y: 52 + s.co2.length * 18, vy: -12 });
      s.co2.forEach((c) => { c.y += c.vy * dt; c.x += 4 * dt; });
    }
  }
  function mol(g, cx, cy, n, np, c, bend) {
    const x0 = cx - (n - 1) * 4;
    for (let i = 0; i < n; i += 1) {
      const y = cy + (bend ? Math.round(Math.sin((i / (n - 1)) * Math.PI) * -4) : 0);
      if (i) P.line(g, x0 + (i - 1) * 8, cy + (bend ? Math.round(Math.sin(((i - 1) / (n - 1)) * Math.PI) * -4) : 0), x0 + i * 8, y, '#94a3b8');
      P.blob(g, x0 + i * 8, y, 3, 3, c, 'rgba(0,0,0,.5)'); P.px(g, x0 + i * 8 - 1, y - 1, 1, 1, '#ffffff99');
    }
    const ends = [x0 + (n - 1) * 8, x0];
    for (let j = 0; j < np; j += 1) { const x = ends[j % 2] + (j % 2 ? -6 : 6); P.rect(g, x - 2, cy - 9, 5, 5, '#fb923c'); P.line(g, ends[j % 2], cy - 3, x, cy - 5, '#fb923c'); }
  }
  function ledger(g, s, st) {
    P.rect(g, 0, 92, W, 40, '#0b1a1e');
    for (let i = 0; i < 2; i += 1) P.rect(g, 84 + i * 9, 112, 7, 9, i < st.sp ? '#f87171' : '#3a1d1d');
    for (let i = 0; i < 4; i += 1) P.rect(g, 110 + i * 9, 112, 7, 9, i < st.mk ? '#4ade80' : '#1e3a2e');
    for (let i = 0; i < 2; i += 1) P.rect(g, 158 + i * 9, 112, 7, 9, i < st.nadh ? '#60a5fa' : '#1e2a44');
    P.rect(g, 8, 112, 64, 9, '#13262b'); P.rect(g, 8, 112, Math.round(64 * Math.min(1, s.t / 15)), 9, '#1f4d4a');
    s.fx.forEach((f) => P.disc(g, f.x, f.y, 2, f.c));
  }
  function paint(g, s) {
    P.stripes(g, 0, 92, '#10232a', '#132830', 6);
    if (s.key === 'steps') {
      const st = stageOf(s.t);
      const c = st.pyr ? '#f472b6' : st.pep ? '#c084fc' : '#e2e8f0';
      if (st.rows.length === 1) mol(g, 96, CY, st.rows[0][0], st.rows[0][1], c, st.bend);
      else { const sp = Math.min(1, (s.t - 7.5) / 0.8); mol(g, 96 - 28 * sp, CY, 3, st.rows[0][1], c); mol(g, 96 + 28 * sp, CY, 3, st.rows[1][1], c); }
      if (st === ST[3]) for (let a = 0; a < 6.28; a += 0.5) P.px(g, 96 + Math.cos(a + s.t * 2) * 30, CY + Math.sin(a + s.t * 2) * 16, 1, 1, '#fbbf24');   // PFK: the key step
      ledger(g, s, st);
    } else {
      // two pyruvates on the left; the mitochondrion (aerobic) or LDH (anaerobic) on the right
      const aer = s.key === 'aer', k = P.ease(s.k);
      if (aer) { P.blob(g, 150, 46, 34, 34, '#7c2d12', 'rgba(0,0,0,.5)'); P.blob(g, 150, 46, 31, 31, '#9a3412', 'rgba(0,0,0,.5)'); for (let y = 24; y < 70; y += 8) P.line(g, 128, y, 172, y + 3, '#c2410c'); }
      else { P.rect(g, 120, 30, 44, 30, '#1e3a5f'); P.rect(g, 122, 32, 40, 26, '#274b7a'); }
      [0, 1].forEach((i) => {
        const y = 34 + i * 22, x = P.lerp(40, aer ? 150 : 100, k);
        const done = s.t > 6;
        if (aer) mol(g, x, y, done ? 2 : 3, 0, done ? '#facc15' : '#f472b6');
        else mol(g, x, y, 3, 0, done ? '#38bdf8' : '#f472b6');
      });
      s.co2.forEach((c) => { P.disc(g, c.x, c.y, 2, '#cbd5e1'); });
      P.rect(g, 0, 92, W, 40, '#0b1a1e');
      if (!aer) {   // NADH → NAD⁺ going back to keep glycolysis going
        const r = (s.t * 0.4) % 1;
        P.line(g, 30, 112, 150, 112, '#1e3a5f'); P.disc(g, P.lerp(150, 30, r), 112, 3, s.t > 6 ? '#a5f3fc' : '#60a5fa');
      } else if (s.t > 7) for (let i = 0; i < 10; i += 1) { const a = i * 0.628 + s.t * 1.5; P.disc(g, 96 + Math.cos(a) * 12, 112 + Math.sin(a) * 12, 1, i ? '#f59e0b' : '#facc15'); }
    }
  }
  const tags = {
    mol: { ar: 'جلوكوز: 6 كربون', en: 'Glucose (6 C)', x: () => 96, y: () => CY, lx: 60, ly: 82 },
    hk: { ar: 'هكسوكاينيز: −ATP', en: 'Hexokinase → G6P', x: () => 120, y: () => CY - 7, lx: 150, ly: 82 },
    pfk: { ar: 'PFK-1: الخطوة المحدّدة', en: 'Rate-limiting · −ATP', x: () => 120, y: () => CY - 7, lx: 150, ly: 82 },
    ald: { ar: 'ألدولاز: 2 × 3 كربون', en: 'Aldolase splits 6C → 2 × 3C', x: () => 68, y: () => CY, lx: 70, ly: 82 },
    nadh: { ar: 'NAD⁺ → NADH', en: 'G3P dehydrogenase', x: () => 166, y: () => 112, lx: 160, ly: 82 },
    atp1: { ar: '+2 ATP', en: 'Phosphoglycerate kinase', x: () => 118, y: () => 112, lx: 110, ly: 82 },
    pyr: { ar: '2 بيروفات', en: '2 Pyruvate', x: () => 124, y: () => CY, lx: 150, ly: 82 },
    led0: { ar: 'صرف', en: 'ATP used', always: ['steps'], x: () => 92, y: () => 127 },
    led: { ar: 'ربح', en: 'ATP made', always: ['steps'], x: () => 127, y: () => 127 },
    led2: { ar: 'NADH', en: '', always: ['steps'], x: () => 166, y: () => 127 },
    led3: { ar: 'التقدّم', en: 'Progress', always: ['steps'], x: () => 40, y: () => 127 },
    mito: { ar: 'الميتوكوندريا', en: 'Mitochondrion', always: ['aer'], x: () => 150, y: () => 86 },
    tca: { ar: 'دورة كربس', en: 'TCA cycle', x: () => 108, y: () => 112, lx: 150, ly: 122 },
    co2: { ar: 'CO2 بيطلع', en: 'PDH: −CO2', x: () => 160, y: () => 30, lx: 90, ly: 20 },
    acoa: { ar: 'أسيتيل CoA لدورة كربس', en: 'Acetyl CoA → TCA', x: () => 150, y: () => 46, lx: 70, ly: 70 },
    ldh: { ar: 'LDH', en: 'Lactate dehydrogenase', always: ['anaer'], x: () => 142, y: () => 66 },
    lac: { ar: 'لاكتات', en: 'Lactate', x: () => 100, y: () => 34, lx: 50, ly: 24 },
    nad: { ar: 'NAD⁺ بيرجع', en: 'NAD⁺ regenerated', x: () => 60, y: () => 112, lx: 60, ly: 84 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    steps: { tab: ['الخطوات', 'The steps'], end: 17, ev: [cap(0, 'جلوكوز: 6 كربونات، بالسيتوبلازم.', 'Glucose: 6 carbons, in the cytoplasm.'), [0.2, 'tag', 'mol'],
      cap(2, 'هكسوكاينيز بيحط فوسفات من ATP: صار G6P، وما بيطلع من الخلية.', 'Hexokinase adds a phosphate from ATP → G6P (trapped).'), [2, 'tag', 'hk'],
      cap(4, 'بيتحوّل لـ F6P…', 'Isomerase → F6P…'),
      cap(5.5, '…وPFK-1 بيحط فوسفات تاني: هاي الخطوة المحدّدة للسرعة.', '…PFK-1 adds a second phosphate: the rate-limiting step.'), [5.5, 'tag', 'pfk'],
      cap(7.5, 'ألدولاز بيقسمه لجزيئين، كل واحد 3 كربونات.', 'Aldolase splits it into two 3-carbon molecules.'), [7.8, 'tag', 'ald'],
      cap(9.5, 'كل واحد بيتأكسد وبيطلع NADH، وبياخد فوسفات.', 'Each is oxidised → NADH, and gains a phosphate.'), [9.5, 'tag', 'nadh'],
      cap(11.5, 'الفوسفات بيروح لـ ADP: +2 ATP، فرجعنا اللي صرفناه.', 'Phosphates go to ADP: +2 ATP — paid back.'), [11.5, 'tag', 'atp1'],
      cap(14.5, 'بايروفات كاينيز: +2 ATP كمان. الصافي 2 ATP و2 NADH و2 بيروفات.', 'Pyruvate kinase: +2 more. Net 2 ATP, 2 NADH, 2 pyruvate.'), [14.8, 'tag', 'pyr']] },
    aer: { tab: ['مع أكسجين', 'With O₂'], end: 11, ev: [cap(0, 'بوجود الأكسجين البيروفات بيدخل الميتوكوندريا.', 'With oxygen, pyruvate enters the mitochondrion.'),
      cap(5.5, 'PDH بيشيل CO2، فبيصير أسيتيل CoA بكربونتين، وبيدخل دورة كربس.', 'PDH removes CO2 → acetyl CoA (2 C) → TCA cycle.'), [6, 'tag', 'co2'], [7.5, 'tag', 'acoa'], [8, 'tag', 'tca']] },
    anaer: { tab: ['بدون أكسجين', 'No O₂'], end: 11, ev: [cap(0, 'بدون أكسجين (عضل مجهد، وكريات الدم الحمرا دايماً)…', 'Without oxygen (hard-working muscle; red cells always)…'),
      cap(4, 'LDH بيحوّل البيروفات للاكتات…', 'LDH turns pyruvate into lactate…'), [6, 'tag', 'lac'],
      cap(7, '…وبيرجّع NAD⁺، عشان التحلّل السكري يقدر يكمّل.', '…and regenerates NAD⁺ so glycolysis can go on.'), [7, 'tag', 'nad']] },
  };
  S.def('glycolysis', { dive: 'body:muscle', title: 'التحلّل السكري', W, H, order: ['steps', 'aer', 'anaer'], scenes, tags, fresh, step, paint,
    badge: (s) => { if (s.key !== 'steps') return ''; const st = stageOf(s.t); return `ATP ${st.atp > 0 ? '+' : ''}${st.atp}  NADH +${st.nadh}`; } });
})();
