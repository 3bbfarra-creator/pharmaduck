/* مشهد «أيض الكحول» (2026-12-06), for biochem2-data.js («Metabolism of alcohol», «Biochemical alterations»):
   path — in the liver cell: ADH in the cytoplasm (ethanol → acetaldehyde) and ALDH in the mitochondrion
          (acetaldehyde → acetate → acetyl-CoA); each step turns NAD⁺ into NADH. ADH is faster than ALDH, so toxic
          acetaldehyde piles up. With heavy drinking MEOS (CYP2E1) joins in.
   nadh — the high NADH/NAD⁺ ratio turns metabolism over: pyruvate → lactate (lactic acidosis, less uric acid
          excreted → gout), less oxaloacetate so the Krebs cycle slows, fat is made but not burnt (fatty liver). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MITO = [136, 70];

  const fresh = (key) => P.base({ key, m: [], nad: 10, ald: 0, fat: 0, lac: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'path') {
      if (Math.random() < dt * (t > 7 ? 6 : 3.5)) s.m.push({ x: 4, y: P.rnd(40, 100), st: 'eth', k: 0 });
      s.m.forEach((m) => {
        if (m.st === 'eth') { m.x += 30 * dt; if (m.x > 64) { m.st = 'ald'; s.nad = Math.max(0, s.nad - 1); } }
        else if (m.st === 'ald') { m.k += dt; const ready = m.k > 1.6; m.x += (ready ? 26 : 6) * dt; m.y += (MITO[1] - m.y) * dt * 0.8; if (m.x > MITO[0] - 10) { m.st = 'ace'; s.nad = Math.max(0, s.nad - 1); } }
        else { m.x += 20 * dt; }
      });
      s.m = s.m.filter((m) => m.x < W + 6);
      s.nad = Math.min(10, s.nad + dt * 1.2);
      s.ald = s.m.filter((m) => m.st === 'ald').length;
    } else {
      s.fat = Math.min(1, t / 9); s.lac = Math.min(1, t / 6);
    }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#2a1d14', '#30211a', 6);
    // the liver cell
    P.rect(g, 4, 20, 184, 104, 'rgba(124,45,18,.35)'); P.rect(g, 4, 20, 184, 2, '#7c2d12'); P.rect(g, 4, 122, 184, 2, '#7c2d12');
    if (s.key === 'path') {
      // ADH station
      P.blob(g, 66, 70, 9, 9, 'rgba(56,189,248,.35)', 'rgba(0,0,0,.5)'); P.ring(g, 66, 70, 9, '#38bdf8');
      // mitochondrion with ALDH
      P.blob(g, MITO[0], MITO[1], 22, 22, '#9a3412', 'rgba(0,0,0,.5)'); P.blob(g, MITO[0], MITO[1], 19, 19, '#c2410c', 'rgba(0,0,0,.5)'); for (let x = -12; x <= 12; x += 6) P.line(g, MITO[0] + x, MITO[1] - 12, MITO[0] + x, MITO[1] + 12, '#7c2d12');
      P.blob(g, MITO[0] - 16, MITO[1], 5, 5, 'rgba(74,222,128,.6)', 'rgba(0,0,0,.5)');
      // MEOS (ER) appearing with heavy drinking
      if (s.t > 7) { for (let i = 0; i < 4; i += 1) P.line(g, 40 + i * 8, 100, 46 + i * 8, 112, '#a78bfa'); }
      s.m.forEach((m) => { const c = m.st === 'eth' ? '#e0f2fe' : m.st === 'ald' ? '#f87171' : '#4ade80'; P.disc(g, m.x, m.y, 2, c); if (m.st === 'ald') P.ring(g, m.x, m.y, 4, 'rgba(248,113,113,.4)'); });
      // NAD+ pool bar
      P.rect(g, 10, 8, 60, 5, '#1e293b'); P.rect(g, 10, 8, Math.round(s.nad * 6), 5, '#38bdf8');
      P.rect(g, 80, 8, 60, 5, '#1e293b'); P.rect(g, 80, 8, Math.min(60, s.ald * 5), 5, '#f87171');
    } else {
      // NADH flooding the cell, with four consequences
      for (let i = 0; i < 40; i += 1) P.px(g, 10 + (i * 37) % 170, 26 + (i * 23) % 90, 2, 2, 'rgba(250,204,21,.55)');
      // pyruvate → lactate
      P.blob(g, 40, 50, 6, 6, '#fb923c', 'rgba(0,0,0,.5)'); P.line(g, 46, 50, 70, 50, '#e2e8f0'); P.disc(g, 76, 50, 6 + Math.round(s.lac * 3), '#f472b6');
      // Krebs slowed
      P.ring(g, 136, 52, 14, '#4ade80'); const a = s.t * (1.2 - s.lac * 0.9); P.blob(g, 136 + Math.cos(a) * 14, 52 + Math.sin(a) * 14, 3, 3, '#4ade80', 'rgba(0,0,0,.5)');
      // fat droplets building up
      for (let i = 0; i < Math.round(s.fat * 8); i += 1) P.blob(g, 40 + (i % 4) * 14, 96 + Math.floor(i / 4) * 12, 5, 5, '#fde68a', 'rgba(0,0,0,.5)');
      // uric acid
      if (s.t > 7) for (let i = 0; i < 5; i += 1) P.px(g, 130 + i * 7, 100 + (i % 2) * 6, 3, 3, '#e2e8f0');
    }
  }

  const tags = {
    adh: { ar: 'ADH بالسيتوبلازم: إيثانول ← أسيتالدهيد', en: 'ADH (cytoplasm): ethanol → acetaldehyde', x: () => 66, y: () => 70, lx: 60, ly: 30 },
    aldh: { ar: 'ALDH بالميتوكوندريا: ← أسيتات', en: 'ALDH (mitochondria): → acetate', x: () => MITO[0] - 16, y: () => MITO[1], lx: 140, ly: 30 },
    nad: { ar: 'كل خطوة: NAD⁺ ← NADH', en: 'Each step: NAD⁺ → NADH', x: () => 40, y: () => 10, lx: 40, ly: 116 },
    pile: { ar: 'ADH أسرع من ALDH: الأسيتالدهيد السام بيتجمّع', en: 'ADH outpaces ALDH: toxic acetaldehyde piles up', x: () => 110, y: () => 10, lx: 110, ly: 116 },
    meos: { ar: 'مع الشرب الكتير: MEOS (CYP2E1)', en: 'Heavy drinking: MEOS (CYP2E1)', x: () => 50, y: () => 106, lx: 120, ly: 100 },
    lac: { ar: 'بيروفات ← لاكتات: حماض لاكتيكي', en: 'Pyruvate → lactate: lactic acidosis', x: () => 76, y: () => 50, lx: 60, ly: 30 },
    tca: { ar: 'OAA ↓: كربس بتبطّأ', en: 'Less OAA: Krebs slows', x: () => 136, y: () => 52, lx: 150, ly: 30 },
    fat: { ar: 'دهن بيتصنّع وما بيتأكسد: كبد دهني', en: 'Fat made, not burnt: fatty liver', x: () => 54, y: () => 100, lx: 60, ly: 118 },
    uric: { ar: 'اللاكتات بيقلّل إخراج حمض اليوريك: نقرس', en: 'Lactate cuts uric acid excretion: gout', x: () => 144, y: () => 102, lx: 130, ly: 118 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    path: { tab: ['المسار', 'Pathway'], end: 12, ev: [
      cap(0, 'أغلب الكحول بيتأيّض بالكبد، و1% بس بيطلع بالنفس والبول.', 'Most alcohol is handled by the liver; only 1% leaves in breath and urine.'),
      cap(1.6, 'الـ ADH بالسيتوبلازم: إيثانول ← أسيتالدهيد.', 'ADH in the cytoplasm: ethanol → acetaldehyde.'), [1.8, 'tag', 'adh'], [2.6, 'tag', 'nad'],
      cap(4, 'والـ ALDH بالميتوكوندريا: أسيتالدهيد ← أسيتات ← أسيتيل CoA.', 'ALDH in mitochondria: acetaldehyde → acetate → acetyl-CoA.'), [4.2, 'tag', 'aldh'],
      cap(6, 'الـ ADH أسرع، فالأسيتالدهيد السام بيتجمّع.', 'ADH is faster, so toxic acetaldehyde piles up.'), [6.2, 'tag', 'pile'],
      cap(8, 'ومع الشرب الكتير بيتحفّز MEOS (CYP2E1) ببطء.', 'Heavy drinking slowly induces MEOS (CYP2E1).'), [8.2, 'tag', 'meos']] },
    nadh: { tab: ['أثر NADH', 'NADH effects'], end: 12, ev: [
      cap(0, 'نسبة NADH إلى NAD⁺ العالية بتقلب الأيض كله.', 'A high NADH/NAD⁺ ratio turns metabolism over.'),
      cap(1.6, 'البيروفات بيصير لاكتات: حماض لاكتيكي.', 'Pyruvate becomes lactate: lactic acidosis.'), [1.8, 'tag', 'lac'],
      cap(3.8, 'البيروفات قليل، فالأوكسالوأسيتات قليل، ودورة كربس بتبطّأ.', 'Less pyruvate, less oxaloacetate: the Krebs cycle slows.'), [4, 'tag', 'tca'],
      cap(6, 'الدهن بيتصنّع وما بيتأكسد: كبد دهني.', 'Fat is made but not burnt: fatty liver.'), [6.2, 'tag', 'fat'],
      cap(8, 'واللاكتات بيقلّل إخراج حمض اليوريك: نقرس.', 'And lactate reduces uric acid excretion: gout.'), [8.2, 'tag', 'uric']] },
  };
  S.def('alcohol', { dive: 'body:liver', title: 'أيض الكحول', W, H, order: ['path', 'nadh'], scenes, tags, fresh, step, paint });
})();
