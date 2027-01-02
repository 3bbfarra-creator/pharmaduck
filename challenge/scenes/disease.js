/* مشهد «مسار المرض والتوتر» (2026-12-05), for pathophys-data.js (intro chapter):
   course — exposure → latent → prodromal → acute → remission → convalescence → recovery, drawn as a severity
            curve over time with a marker walking along it.
   stress — the general adaptation syndrome: alarm (fight or flight) → resistance (the body adapts) → either back to
            balance, or exhaustion and disease. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const X0 = 12, X1 = 184, Y0 = 104, YT = 18;      // plot box: baseline (healthy) at Y0

  // stages: [start x fraction, colour, severity at that point]
  const STG = [[0, '#94a3b8', 0], [0.1, '#64748b', 0.02], [0.24, '#fbbf24', 0.25], [0.38, '#ef4444', 0.95], [0.56, '#a78bfa', 0.35], [0.66, '#f97316', 0.7], [0.76, '#38bdf8', 0.2], [0.9, '#4ade80', 0]];
  const sev = (u) => {                                // smooth severity curve through the stage points
    for (let i = 0; i < STG.length - 1; i += 1) {
      const a = STG[i], b = STG[i + 1];
      if (u <= b[0]) { const k = (u - a[0]) / (b[0] - a[0]); return P.lerp(a[2], b[2], P.ease(k)); }
    }
    return 0;
  };
  // the stress curve: resistance above the normal line, then either recovery or a fall
  const gas = (u, fail) => (u < 0.12 ? 0.5 : u < 0.25 ? P.lerp(0.5, 0.25, P.ease((u - 0.12) / 0.13)) : u < 0.42 ? P.lerp(0.25, 0.8, P.ease((u - 0.25) / 0.17))
    : u < 0.66 ? 0.8 : fail ? P.lerp(0.8, 0.05, P.ease((u - 0.66) / 0.3)) : P.lerp(0.8, 0.5, P.ease((u - 0.66) / 0.3)));

  const fresh = (key) => P.base({ key, u: 0 });
  function step(s) { s.u = s.key === 'course' ? Math.min(1, s.t / 13) : s.t < 12 ? s.t / 12 : Math.min(1, (s.t - 12) / 11); s.fail = s.key === 'stress' && s.t >= 12; }

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    P.rect(g, X0, YT - 4, 1, Y0 - YT + 6, '#475569'); P.rect(g, X0, Y0 + 2, X1 - X0, 1, '#475569');
    const xu = (u) => X0 + u * (X1 - X0);
    if (s.key === 'course') {
      // the stage bands along the bottom
      for (let i = 0; i < STG.length; i += 1) {
        const a = xu(STG[i][0]), b = i < STG.length - 1 ? xu(STG[i + 1][0]) : X1;
        P.rect(g, a, Y0 + 6, b - a - 1, 6, s.u >= STG[i][0] ? STG[i][1] : 'rgba(255,255,255,.08)');
      }
      // the curve so far
      let py = null;
      for (let x = X0; x <= xu(s.u); x += 1) {
        const y = Y0 - sev((x - X0) / (X1 - X0)) * (Y0 - YT);
        if (py != null) P.line(g, x - 1, py, x, y, '#f87171', 2);
        py = y;
      }
      // the patient, getting redder as the disease peaks
      const y = Y0 - sev(s.u) * (Y0 - YT), v = sev(s.u);
      P.disc(g, xu(s.u), y, 4, v > 0.6 ? '#ef4444' : v > 0.2 ? '#fbbf24' : '#4ade80'); P.ring(g, xu(s.u), y, 6, 'rgba(255,255,255,.5)');
      // the threshold of signs and symptoms
      const th = Y0 - 0.15 * (Y0 - YT);
      for (let x = X0 + 2; x < X1; x += 6) P.px(g, x, th, 3, 1, 'rgba(255,255,255,.3)');
    } else {
      const fail = s.fail;
      const nY = Y0 - 0.5 * (Y0 - YT);
      for (let x = X0 + 2; x < X1; x += 6) P.px(g, x, nY, 3, 1, 'rgba(255,255,255,.3)');
      const bands = [[0, 0.25, '#ef4444'], [0.25, 0.66, '#fbbf24'], [0.66, 1, fail ? '#a78bfa' : '#4ade80']];
      bands.forEach(([a, b, c]) => { if (s.u >= a) P.rect(g, xu(a), Y0 + 6, xu(b) - xu(a) - 1, 6, c); });
      let py = null;
      for (let x = X0; x <= xu(s.u); x += 1) {
        const u = (x - X0) / (X1 - X0), y = Y0 - gas(u, fail) * (Y0 - YT);
        if (py != null) P.line(g, x - 1, py, x, y, fail && u > 0.66 ? '#f87171' : u > 0.66 ? '#4ade80' : '#fbbf24', 2);
        py = y;
      }
      // the shield of adaptation
      if (s.u > 0.28 && s.u < 0.7) { const x = xu(0.5), y = Y0 - 0.8 * (Y0 - YT) - 12; P.rect(g, x - 5, y - 5, 10, 8, '#fbbf24'); P.rect(g, x - 3, y + 3, 6, 3, '#fbbf24'); }
      // the heartbeat at the alarm
      if (s.u < 0.25) for (let i = 0; i < 5; i += 1) { const x = 150 + i * 6; P.line(g, x, 24, x + 3, 24 - ((s.t * 12 + i * 3) % 8), '#ef4444'); }
    }
  }

  const at = (u, k) => (s) => X0 + u * (X1 - X0) + (k || 0);
  const yAt = (u) => (s) => Y0 - sev(u) * (Y0 - YT);
  const tags = {
    exp: { ar: 'تعرّض', en: 'Exposure', x: at(0.03), y: () => Y0, lx: 26, ly: 40 },
    lat: { ar: 'كامن: بلا أعراض', en: 'Latent: no signs', x: at(0.17), y: () => Y0 - 2, lx: 50, ly: 60 },
    pro: { ar: 'بادري: علامات خفيفة', en: 'Prodromal: vague signs', x: at(0.3), y: yAt(0.3), lx: 40, ly: 22 },
    acu: { ar: 'حادّ: الذروة', en: 'Acute: peak', x: at(0.38), y: yAt(0.38), lx: 122, ly: 16 },
    rem: { ar: 'هدوء', en: 'Remission', x: at(0.56), y: yAt(0.56), lx: 120, ly: 46 },
    rel: { ar: 'رجع الطور الحادّ', en: 'Flare again', x: at(0.66), y: yAt(0.66), lx: 168, ly: 24 },
    con: { ar: 'نقاهة', en: 'Convalescence', x: at(0.8), y: yAt(0.8), lx: 160, ly: 66 },
    rec: { ar: 'شفاء', en: 'Recovery', x: at(0.96), y: () => Y0, lx: 170, ly: 90 },
    thr: { ar: 'عتبة الأعراض', en: 'Symptom threshold', x: () => 150, y: () => Y0 - 0.15 * (Y0 - YT), lx: 160, ly: 118 },
    al: { ar: 'إنذار: مواجهة أو هرب', en: 'Alarm: fight or flight', x: at(0.12), y: () => Y0 - 0.4 * (Y0 - YT), lx: 50, ly: 14 },
    res: { ar: 'مقاومة: الجسم بيتكيّف', en: 'Resistance: adapting', x: at(0.5), y: () => Y0 - 0.8 * (Y0 - YT), lx: 96, ly: 6 },
    ok: { ar: 'تكيّف ورجع التوازن', en: 'Adapted: balance back', x: at(0.95), y: () => Y0 - 0.5 * (Y0 - YT), lx: 156, ly: 40 },
    ex: { ar: 'إنهاك ← مرض', en: 'Exhaustion → disease', x: at(0.92), y: () => Y0 - 0.1 * (Y0 - YT), lx: 150, ly: 92 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    course: { tab: ['مراحل المرض', 'Course of disease'], end: 14, ev: [
      cap(0, 'بعد التعرّض، المرض بيكون كامن: ما في علامات ولا أعراض.', 'After exposure the disease is latent: no signs or symptoms.'), [0.3, 'tag', 'exp'], [1.6, 'tag', 'lat'],
      cap(3.2, 'الطور البادري: علامات خفيفة وغير نوعية.', 'Prodromal: mild, non-specific signs.'), [3.4, 'tag', 'pro'], [3.8, 'tag', 'thr'],
      cap(5, 'الطور الحادّ: أقصى شدّة، والمضاعفات بتكتر.', 'Acute: peak severity, most complications.'), [5.1, 'tag', 'acu'],
      cap(7.2, 'هدوء (remission)، وغالبًا بيرجع بعده طور حادّ.', 'Remission, often followed by another acute phase.'), [7.3, 'tag', 'rem'], [8.6, 'tag', 'rel'],
      cap(10, 'النقاهة: تأهيل بعد ما يخلص المرض، وبعدها الشفاء.', 'Convalescence: rehab after the disease, then recovery.'), [10.4, 'tag', 'con'], [12, 'tag', 'rec']] },
    stress: { tab: ['التوتر', 'Stress'], end: 24, ev: [
      cap(0, 'الجسم بيحسّ بالتوتر: إنذار واستجابة مواجهة أو هرب.', 'The body senses stress: alarm, fight or flight.'), [0.6, 'tag', 'al'],
      cap(3.2, 'المقاومة: العصبي والصمّاوي بيوجّهوا الطاقة للعضو الأكتر تأثرًا.', 'Resistance: nerves and hormones send energy where it is needed most.'), [4, 'tag', 'res'],
      cap(8, 'يا بيتكيّف وبيرجع التوازن...', 'Either it adapts and balance returns...'), [10.5, 'tag', 'ok'],
      cap(12.2, '...يا بيفشل: الإنهاك والمرض. والتوتر بيفاقم السكري والتصلّب المتعدّد.', '...or it fails: exhaustion and disease. Stress worsens diabetes and MS.'), [22, 'tag', 'ex']] },
  };
  S.def('disease', { title: 'مسار المرض والتوتر', W, H, order: ['course', 'stress'], scenes, tags, fresh, step, paint });
})();
