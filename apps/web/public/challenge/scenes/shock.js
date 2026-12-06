/* مشهد «الصدمة» (2026-12-05): القلب يسار، والشريان بيوصّل الدم للدماغ والكلية والأمعاء يمين. فوق عدّاد الضغط
   والنبض، ولون العضو حسب ترويته:
   hypo    — نقص الحجم: نزيف، الدم بيقلّ، الضغط بينزل؛ الجسم بيعوّض (نبض سريع، تضيّق أوعية، الكلية بتحبس السوائل)،
             وإذا استمر: لاكتيك أسيد ثم فشل الأعضاء.
   cardio  — قلبية: المضخّة ضعيفة (مثلاً بعد الجلطة)، فالضغط بينزل والسوائل بترجع للرئة.
   septic  — إنتانية/توزيعية: سموم البكتيريا بتوسّع الأوعية فالدم بيتوزّع على مساحة أكبر والضغط بينزل رغم النبض
             السريع، والجلد بالأول دافي. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const HX = 34, HY = 70;                               // heart
  const ORG = [{ y: 34, c: [244, 114, 182], n: 'brain' }, { y: 70, c: [251, 146, 60], n: 'kidney' }, { y: 106, c: [250, 204, 21], n: 'gut' }];
  const fresh = (key) => P.base({ key, vol: 1, pump: 1, tone: 0.5, hr: 75, bp: 120, beat: 0, drops: [], flow: Array.from({ length: 26 }, (_, i) => ({ k: i / 26, lane: i % 3 })), lungs: 0, lact: 0, bugs: [] });
  function step(s, dt) {
    const k = s.key, t = s.t;
    if (k === 'hypo' && t > 1.5) { s.vol = Math.max(0.35, s.vol - dt * 0.06); if (Math.random() < dt * 8) s.drops.push({ x: 74 + P.rnd(-2, 2), y: HY + 4, vy: P.rnd(16, 24) }); }
    if (k === 'cardio' && t > 1.5) { s.pump = Math.max(0.4, s.pump - dt * 0.08); s.lungs = Math.min(1, s.lungs + dt * 0.08); }
    if (k === 'septic' && t > 1.5) { if (s.bugs.length < 10 && Math.random() < dt * 4) s.bugs.push({ x: P.rnd(80, 130), y: P.rnd(60, 80) }); }
    // the body answers a falling pressure: faster heart; vessels squeeze (but in sepsis they are forced wide)
    const want = k === 'septic' && t > 2.5 ? 1 : (s.bp < 105 ? 0.15 : 0.5);
    s.tone += (want - s.tone) * dt * 0.6;
    s.bp = 120 * s.vol * s.pump * (1 + (0.5 - s.tone)) * (s.hr / 75) ** 0.25;   // tone: 0 = tight, 1 = wide
    s.hr += ((s.bp < 100 ? 75 + (100 - s.bp) * 2.4 : 75) - s.hr) * dt * 0.8; s.hr = Math.min(150, s.hr);
    s.beat += dt * s.hr / 60;
    const perf = Math.max(0, Math.min(1, (s.bp - 55) / 55));
    s.perf = perf;
    if (perf < 0.45) s.lact = Math.min(1, s.lact + dt * 0.12);
    const speed = 0.25 * s.pump * s.vol * (s.hr / 75);
    s.flow.forEach((f) => { f.k = (f.k + speed * dt) % 1; });
    s.drops.forEach((d) => { d.y += d.vy * dt; }); s.drops = s.drops.filter((d) => d.y < H);
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#1a1418', '#1e171c', 6);
    const w = Math.round(3 + 6 * s.tone);                                     // vessel width: tight ↔ wide
    // trunk from the heart to x=90, then branches to the three organs
    P.rect(g, HX + 10, HY - w / 2, 50, w, '#7f1d1d');
    ORG.forEach((o) => { P.rect(g, 92, Math.min(HY, o.y) - w / 2, w, Math.abs(o.y - HY) + w, '#7f1d1d'); P.rect(g, 92, o.y - w / 2, 60, w, '#7f1d1d'); });
    // blood: as many dots as there is volume
    const n = Math.round(s.flow.length * s.vol);
    s.flow.slice(0, n).forEach((f) => {
      const o = ORG[f.lane], d = f.k;
      let x, y;
      if (d < 0.45) { x = HX + 10 + (d / 0.45) * 48; y = HY; } else if (d < 0.6) { x = 94; y = HY + (o.y - HY) * ((d - 0.45) / 0.15); } else { x = 94 + ((d - 0.6) / 0.4) * 58; y = o.y; }
      P.disc(g, x, y + ((f.lane - 1) * w) / 4, 1, '#ef4444');
    });
    // the heart, beating
    const ph = (s.beat % 1), sq = ph < 0.25 ? 1 - Math.sin(ph / 0.25 * Math.PI) * 0.25 * s.pump : 1;
    P.glow(g, HX, HY, 22, '239,68,68', 0.18 * s.pump);
    P.blob(g, HX - 4, HY - 4, Math.round(9 * sq), Math.round(9 * sq), '#dc2626', '#450a0a', '#fca5a5'); P.blob(g, HX + 5, HY - 4, Math.round(9 * sq), Math.round(9 * sq), '#dc2626', '#450a0a'); P.blob(g, HX, HY + 3, Math.round(10 * sq), Math.round(10 * sq), '#b91c1c', '#450a0a');
    if (s.key === 'cardio') for (let i = 0; i < Math.round(s.lungs * 14); i += 1) P.px(g, 10 + (i * 13) % 50, 16 + ((i * 7) % 22), 2, 2, '#93c5fd');   // fluid backs into the lungs
    s.drops.forEach((d) => P.rect(g, d.x, d.y, 2, 3, '#dc2626'));
    s.bugs.forEach((b, i) => P.bacterium(g, b.x + Math.sin(s.t * 3 + i) * 2, b.y + 8, s.t + i, { len: 4, r: 1, flag: false }));
    // organs coloured by their perfusion
    ORG.forEach((o) => {
      const p = s.perf == null ? 1 : s.perf, c = o.c.map((v, i) => Math.round(v * (0.35 + 0.65 * p) + [80, 80, 90][i] * (1 - p) * 0.3));
      P.blob(g, 166, o.y, 11, 11, `rgb(${c.join(',')})`, '#1c1917');
      if (p < 0.4 && Math.floor(s.t * 2) % 2) P.ring(g, 166, o.y, 13, '#ef4444');
    });
    // lactic acid rising
    P.rect(g, 6, 122, 70, 5, 'rgba(0,0,0,.45)'); P.rect(g, 6, 122, Math.round(70 * s.lact), 5, '#a855f7');
  }
  const tags = {
    brain: { ar: 'الدماغ', en: 'Brain', always: true, x: () => 166, y: () => 34 - 15 },
    kid: { ar: 'الكلية', en: 'Kidney', always: true, x: () => 166, y: () => 70 - 15 },
    gut: { ar: 'الأمعاء', en: 'Gut', always: true, x: () => 166, y: () => 106 - 15 },
    lac: { ar: 'لاكتيك أسيد', en: 'Lactic acidosis', always: true, x: () => 40, y: () => 116 },
    bleed: { ar: 'نزيف: الحجم بيقلّ', en: 'Volume loss', x: () => 74, y: () => HY + 6, lx: 60, ly: 108 },
    comp: { ar: 'تعويض: نبض أسرع وأوعية أضيق', en: 'Tachycardia + vasoconstriction', x: () => 70, y: () => HY - 3, lx: 70, ly: 30 },
    pump: { ar: 'المضخّة ضعيفة', en: 'Pump failure (e.g. MI)', x: () => HX, y: () => HY, lx: 40, ly: 108 },
    lung: { ar: 'سوائل بالرئة', en: 'Pulmonary congestion', x: () => 30, y: () => 24, lx: 70, ly: 20 },
    bug: { ar: 'سموم البكتيريا', en: 'Bacterial toxins', x: () => 100, y: () => 78, lx: 60, ly: 108 },
    wide: { ar: 'الأوعية بتتوسّع', en: 'Vasodilation', x: () => 70, y: () => HY, lx: 70, ly: 30 },
    fail: { ar: 'الأعضاء بتجوع', en: 'Organ hypoperfusion', x: () => 155, y: () => 70, lx: 120, ly: 124 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    hypo: { tab: ['نقص الحجم', 'Hypovolaemic'], end: 15, ev: [cap(0, 'القلب بيضخ، والدم بيوصل للأعضاء والضغط طبيعي.', 'The heart pumps; organs are perfused; pressure is normal.'),
      cap(1.5, 'نزيف: حجم الدم بيقلّ والضغط بينزل.', 'Bleeding: blood volume falls, so does pressure.'), [1.8, 'tag', 'bleed'],
      cap(4.5, 'الجسم بيعوّض: النبض بيسرع، والأوعية بتضيق، والكلية بتحبس السوائل.', 'Compensation: tachycardia, vasoconstriction, the kidney holds fluid.'), [4.5, 'tag', 'comp'],
      cap(9.5, 'لما ما يكفي التعويض: الخلايا بتجوع للأكسجين، لاكتيك أسيد، وفشل أعضاء.', 'If it fails: hypoxic cells, lactic acidosis, organ failure.'), [10, 'tag', 'fail']] },
    cardio: { tab: ['قلبية', 'Cardiogenic'], end: 14, ev: [cap(0, 'القلب نفسه بيفشل بالضخ، مثلاً بعد جلطة كبيرة.', 'The heart itself fails, e.g. after a large MI.'), [1.5, 'tag', 'pump'],
      cap(5, 'الضغط بينزل والأعضاء بتقل ترويتها، والنبض بيسرع.', 'Pressure falls, organs are underperfused, the heart races.'),
      cap(8.5, 'والدم بيرجع للرئة: وذمة رئوية.', 'Blood backs up into the lungs: pulmonary oedema.'), [8.5, 'tag', 'lung']] },
    septic: { tab: ['إنتانية', 'Septic'], end: 14, ev: [cap(0, 'التهاب جهازي من البكتيريا (أشيع سبب للصدمة التوزيعية).', 'Systemic infection — the commonest distributive shock.'), [1.5, 'tag', 'bug'],
      cap(3.5, 'السموم بتوسّع الأوعية، فالدم بيتوزّع على مساحة أكبر…', 'Toxins dilate vessels; blood spreads into a bigger space…'), [3.8, 'tag', 'wide'],
      cap(7.5, '…والضغط بينزل رغم إن النبض سريع؛ الجلد بالأول دافي مش بارد.', '…pressure falls despite tachycardia; skin is warm at first.'), [9.5, 'tag', 'fail']] },
  };
  S.def('shock', { dive: 'body:heart', title: 'الصدمة', W, H, order: ['hypo', 'cardio', 'septic'], scenes, tags, fresh, step, paint,
    badge: (s) => `BP ${Math.round(s.bp)}  HR ${Math.round(s.hr)}` });
})();
