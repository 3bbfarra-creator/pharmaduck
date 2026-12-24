/* مشهد «تجربة غريفيث» (2026-12-06), for genetics-data.js (intro, sec 4):
   mice   — four injections: live S (capsule) → the mouse dies; live R (no capsule) → lives; heat-killed S → lives;
            heat-killed S + live R → dies, and live S bacteria are found in its blood (slide 18).
   inside — what happened: a piece of DNA from the dead S cell enters a live R cell, which now builds a capsule
            (transformation). Avery (1944) showed the transforming substance is DNA (slide 10). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const PX = [26, 74, 122, 170];                  // the four test panels

  const fresh = (key) => P.base({ key, shot: [0, 0, 0, 0], dead: [0, 0, 0, 0], capsule: 0, frag: 0, inR: 0, blood: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'mice') {
      [1, 3.4, 5.8, 8.2].forEach((t0, i) => { s.shot[i] = Math.max(0, Math.min(1, (t - t0) / 0.8)); });
      s.dead[0] = Math.max(0, Math.min(1, (t - 2.2) / 0.6));
      s.dead[3] = Math.max(0, Math.min(1, (t - 9.4) / 0.6));
      s.blood = Math.max(0, Math.min(1, (t - 10.4) / 0.8));
    } else {
      s.frag = Math.max(0, Math.min(1, (t - 1.5) / 2.5));     // the DNA piece drifts from the dead S to the R cell
      s.inR = Math.max(0, Math.min(1, (t - 4.2) / 1.2));
      s.capsule = Math.max(0, Math.min(1, (t - 6.2) / 2));
    }
  }

  function mouse(g, x, y, dead, t) {
    const lie = dead > 0.5;
    if (!lie) {
      P.blob(g, x, y, 9, 6, '#e7e5e4', '#78716c', '#ffffff');
      P.blob(g, x + 8, y - 3, 4, 3, '#e7e5e4', '#78716c');
      P.blob(g, x + 6, y - 8, 2, 2, '#fda4af', '#78716c');
      P.px(g, x + 10, y - 4, 1, 1, '#111827'); P.px(g, x + 12, y - 2, 1, 1, '#f472b6');
      for (let k = 0; k < 8; k += 1) P.px(g, x - 9 - k, y + 2 + Math.round(Math.sin(t * 6 + k * 0.7)), 1, 1, '#f9a8d4');
      P.px(g, x - 4, y + 6, 2, 1, '#a8a29e'); P.px(g, x + 3, y + 6, 2, 1, '#a8a29e');
    } else {
      P.blob(g, x, y + 3, 10, 4, '#d6d3d1', '#57534e');
      P.blob(g, x + 9, y + 2, 3, 3, '#d6d3d1', '#57534e');
      P.px(g, x + 9, y + 1, 1, 1, '#111827'); P.px(g, x + 11, y + 3, 1, 1, '#111827'); P.px(g, x + 10, y + 2, 1, 1, '#111827');
      P.px(g, x + 9, y + 3, 1, 1, '#111827'); P.px(g, x + 11, y + 1, 1, 1, '#111827');
      for (let k = 0; k < 4; k += 1) P.px(g, x - 3 + k * 2, y - 1, 1, 2, '#78716c');
    }
  }
  // a pneumococcus pair: S has a thick pale capsule; heat-killed is grey and broken
  function coccus(g, x, y, kind) {
    if (kind === 'S') { P.blob(g, x, y, 5, 4, 'rgba(186,230,253,.55)', 'rgba(125,211,252,.9)'); }
    const c = kind === 'dead' ? '#9ca3af' : '#a3e635', e = kind === 'dead' ? '#4b5563' : '#3f6212';
    P.blob(g, x - 2, y, 2, 2, c, e); P.blob(g, x + 2, y, 2, 2, c, e);
    if (kind === 'dead') { P.px(g, x - 3, y - 2, 1, 1, '#1f2937'); P.px(g, x + 3, y + 1, 1, 1, '#1f2937'); }
  }

  function paint(g, s) {
    const t = s.t;
    if (s.key === 'mice') {
      P.stripes(g, 0, H, '#1d2a35', '#22313d', 6);
      P.rect(g, 0, 100, W, 32, '#3f3a33'); P.rect(g, 0, 100, W, 1, '#6b6157');
      PX.forEach((x, i) => {
        if (i) P.rect(g, x - 25, 10, 1, 118, 'rgba(255,255,255,.08)');
        // the syringe with what is injected
        const k = s.shot[i], sy = 18 + k * 10;
        P.rect(g, x - 3, sy, 6, 18, '#e2e8f0'); P.rect(g, x - 2, sy + 1, 4, 16, i === 2 ? 'rgba(156,163,175,.6)' : 'rgba(163,230,53,.35)');
        P.rect(g, x, sy + 18, 1, 6, '#94a3b8'); P.rect(g, x - 4, sy - 2, 8, 2, '#64748b');
        const kinds = [['S'], ['R'], ['dead'], ['dead', 'R']][i];
        kinds.forEach((kd, j) => coccus(g, x - 10 + j * 20, 54, kd === 'R' ? 'R' : kd));
        mouse(g, x - 2, 90, s.dead[i], t + i);
      });
      // live S bacteria recovered from the blood of mouse 4
      if (s.blood) { P.glow(g, PX[3], 78, 18, '190,242,100', 0.25 * s.blood); for (let i = 0; i < 3; i += 1) coccus(g, PX[3] - 12 + i * 12, 76, 'S'); }
    } else {
      P.stripes(g, 0, H, '#16241e', '#1a2c24', 6);
      // the dead S cell, broken, with DNA pieces
      P.blob(g, 40, 62, 22, 18, 'rgba(148,163,184,.25)', '#64748b');
      for (let i = 0; i < 7; i += 1) P.px(g, 26 + i * 4, 58 + Math.round(Math.sin(i) * 6), 3, 1, '#475569');
      // the DNA fragment travelling
      const fx = P.lerp(44, 140, s.frag), fy = P.lerp(64, 64, s.frag) + Math.sin(t * 3) * 3 * (1 - s.inR);
      for (let k = 0; k < 10; k += 1) { P.px(g, fx - 10 + k * 2, fy + Math.round(Math.sin(k * 0.9 + t * 2) * 2), 2, 1, '#facc15'); P.px(g, fx - 10 + k * 2, fy + 3 + Math.round(Math.sin(k * 0.9 + t * 2) * 2), 2, 1, '#f472b6'); }
      // the live R cell, which grows a capsule
      if (s.capsule) P.blob(g, 146, 64, Math.round(22 + 4 * s.capsule), Math.round(16 + 4 * s.capsule), `rgba(186,230,253,${0.45 * s.capsule})`, `rgba(125,211,252,${0.9 * s.capsule})`);
      P.blob(g, 146, 64, 20, 14, '#bef264', '#3f6212', '#ecfccb');
      P.blob(g, 146, 64, 10, 6, 'rgba(63,98,18,.25)', 'rgba(63,98,18,.45)');
      if (s.inR > 0.5) P.glow(g, 146, 64, 16, '250,204,21', 0.3);
    }
  }

  const tags = {
    s: { ar: 'S: إلها كبسولة', en: 'S strain: capsule', x: () => 16, y: () => 54, lx: 22, ly: 40 },
    r: { ar: 'R: بلا كبسولة', en: 'R strain: no capsule', x: () => 64, y: () => 54, lx: 70, ly: 40 },
    dead1: { ar: 'مات', en: 'Dies', x: () => PX[0], y: () => 92, lx: 26, ly: 120 },
    live2: { ar: 'عاش', en: 'Lives', x: () => PX[1], y: () => 88, lx: 74, ly: 120 },
    heat: { ar: 'S ميتة بالحرارة', en: 'Heat-killed S', x: () => PX[2] - 10, y: () => 54, lx: 118, ly: 40 },
    live3: { ar: 'عاش', en: 'Lives', x: () => PX[2], y: () => 88, lx: 122, ly: 120 },
    mix: { ar: 'S ميتة + R حيّة', en: 'Dead S + live R', x: () => PX[3], y: () => 54, lx: 166, ly: 40 },
    blood: { ar: 'S حيّة بدمّه!', en: 'Live S in its blood!', x: () => PX[3], y: () => 76, lx: 166, ly: 120 },
    deadS: { ar: 'خلية S ميتة', en: 'Dead S cell', x: () => 40, y: () => 62, lx: 40, ly: 98 },
    frag: { ar: 'قطعة DNA', en: 'A DNA fragment', x: (s) => P.lerp(44, 140, s.frag), y: () => 64, lx: 96, ly: 30 },
    rcell: { ar: 'خلية R حيّة', en: 'Live R cell', x: () => 146, y: () => 64, lx: 150, ly: 104 },
    capsule: { ar: 'صارت تعمل كبسولة', en: 'Now builds a capsule', x: () => 166, y: () => 52, lx: 150, ly: 22 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    mice: { tab: ['الفئران الأربعة', 'Four mice'], end: 13, ev: [
      cap(0, 'سلالتين من المكورات الرئوية: S بكبسولة، وR طافرة بلا كبسولة.', 'Two pneumococcus strains: S with a capsule, R a mutant without one.'), [0.4, 'tag', 's'], [0.8, 'tag', 'r'],
      cap(2, 'S الحيّة بتقتل الفار.', 'Live S kills the mouse.'), [2.6, 'tag', 'dead1'],
      cap(4.2, 'R الحيّة ما بتأذي: الكريات البيض بتبلعها.', 'Live R is harmless: white cells engulf it.'), [4.6, 'tag', 'live2'],
      cap(6.4, 'S الميتة بالحرارة ما بتأذي كمان.', 'Heat-killed S is harmless too.'), [6.6, 'tag', 'heat'], [7.2, 'tag', 'live3'],
      cap(8.6, 'بس S ميتة + R حيّة سوا... الفار مات.', 'But dead S + live R together... the mouse dies.'), [8.8, 'tag', 'mix'],
      cap(10.4, 'ولقوا بدمّه S حيّة: الـ R تحوّلت.', 'And live S was found in its blood: R was transformed.'), [10.6, 'tag', 'blood']] },
    inside: { tab: ['شو صار جوّا؟', 'What happened inside'], end: 11, ev: [
      cap(0, 'الخلية S الميتة تفتّتت، وفيها قطع من مادتها الوراثية.', 'The dead S cell broke up, leaving pieces of its genetic material.'), [0.4, 'tag', 'deadS'],
      cap(1.8, 'قطعة DNA فيها جين الكبسولة بتوصل لخلية R حيّة.', 'A DNA piece carrying the capsule gene reaches a live R cell.'), [2.2, 'tag', 'frag'], [3.6, 'tag', 'rcell'],
      cap(6, 'الـ R صارت تعمل كبسولة: هاد هو الـ transformation.', 'R now makes a capsule: this is transformation.'), [6.6, 'tag', 'capsule'],
      cap(8.6, 'آفري (1944) أثبت إنه المادة اللي نقلت الصفة هي DNA.', 'Avery (1944) proved the transforming substance is DNA.')] },
  };
  S.def('griffith', { dive: 'dish', title: 'تجربة غريفيث', W, H, order: ['mice', 'inside'], scenes, tags, fresh, step, paint });
})();
