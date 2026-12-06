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

  const fresh = (key) => P.base({ key, m: [], ca: [], bone: 0.5, blood: 0.4 });

  function step(s, dt) {
    const t = s.t;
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
  S.def('vitd', { title: 'فيتامين D', W, H, order: ['make', 'act'], scenes, tags, fresh, step, paint });
})();
