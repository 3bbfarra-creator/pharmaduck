/* مشهد «التهاب الجيوب» (2026-12-08), for pharmacotherapy-data.js (RTI chapter, «التهاب الجيوب: فيروسي ولا بكتيري؟»):
   block  — a maxillary sinus drains into the nose through a narrow ostium; cilia sweep its mucus out. A cold swells the
            lining and closes the ostium, secretions are retained, and the still mucus is easy to infect (slide 43).
   course — the same symptoms over two weeks: a viral one peaks on day 3–6 and is gone in 5–10 days (the discharge can turn
            purulent after day 4–5 and clear again). Bacterial: purulent more than 10 days, or severe from the first
            3–4 days, or worse again on day 5–6 after improving (double-sickening) (slide 45). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const SX = 120, SY = 66, SR = 40;      // sinus cavity (ellipse)
  const OST = [64, 70];                  // the ostium, on the sinus's medial wall
  const fresh = (key) => P.base({ key, swell: 0, fill: 0.08, flow: [], bac: [], pus: 0, d: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'block') {
      if (t > 3) s.swell = Math.min(1, s.swell + dt * 0.45);
      if (t > 5) s.fill = Math.min(0.75, s.fill + dt * 0.09);
      if (t > 9) s.pus = Math.min(1, s.pus + dt * 0.35);
      // mucus drops carried to the ostium by the cilia; they stop once it is closed
      if (s.swell < 0.7 && Math.random() < dt * 4) s.flow.push({ a: P.rnd(-1.2, 0.2) });
      s.flow.forEach((m) => { m.a = Math.min(m.a + dt * 0.7, s.swell > 0.6 ? Math.PI / 2 - 0.15 : 9); });
      s.flow = s.flow.filter((m) => m.a < Math.PI / 2).slice(-18);
      if (t > 8.6 && s.bac.length < 14 && Math.random() < dt * 5) s.bac.push({ x: SX + P.rnd(-24, 24), y: SY + P.rnd(6, 26), a: P.rnd(0, 6) });
    } else s.d = Math.min(14, t * 1.25);
  }

  function paint(g, s) {
    if (s.key === 'course') return chart(g, s);
    P.rect(g, 0, 0, W, H, '#f0abfc');                 // bone/soft tissue of the face
    P.stripes(g, 0, H, '#d8b4fe', '#c4b5fd', 5);
    // nasal cavity (left) with its turbinate
    P.rect(g, 6, 8, 46, 116, '#1e1b2e');
    P.blob(g, 40, 64, 10, 18, '#f9a8d4', '#9d174d');
    // the ostium channel
    const open = Math.max(1, Math.round(5 * (1 - s.swell)));
    P.rect(g, 50, OST[1] - open, 34, open * 2, '#1e1b2e');
    // sinus cavity: lining thickens with the swelling, secretions fill the bottom
    P.blob(g, SX, SY, SR + 4, SR - 4 + 4, '#be185d', '#831843');
    const lin = Math.round(3 + s.swell * 5);
    P.blob(g, SX, SY, SR - lin, SR - 4 - lin, '#1e1b2e', '#f472b6');
    const fy = Math.round(SY + (SR - 4 - lin) - s.fill * 2 * (SR - 4 - lin));
    g.save(); g.beginPath(); g.ellipse(SX, SY, SR - lin - 1, SR - 5 - lin, 0, 0, Math.PI * 2); g.clip();
    P.rect(g, SX - SR, fy, SR * 2, H, s.pus > 0.2 ? (s.pus > 0.7 ? '#a3a635' : '#d9d26a') : '#bfdbfe');
    P.rect(g, SX - SR, fy, SR * 2, 1, 'rgba(255,255,255,.45)');
    s.bac.forEach((b) => P.bacterium(g, b.x, Math.max(b.y, fy + 3), s.t, { len: 6, r: 1.5, c: '#65a30d', edge: '#1a2e05', ang: b.a, flag: false }));
    g.restore();
    // cilia along the lining, beating toward the ostium
    for (let a = 0; a < 40; a += 1) {
      const ang = (a / 40) * Math.PI * 2, rx = SR - lin - 1, ry = SR - 5 - lin;
      const x = SX + Math.cos(ang) * rx, y = SY + Math.sin(ang) * ry, beat = Math.sin(s.t * 8 + a) * (s.fill > 0.5 ? 0.3 : 1);
      P.line(g, x, y, x - Math.cos(ang) * 3 + beat, y - Math.sin(ang) * 3, '#fbcfe8');
    }
    // mucus drops travelling round to the ostium and out
    s.flow.forEach((m) => {
      const ang = Math.PI * 0.5 + m.a, x = SX + Math.cos(ang) * (SR - lin - 6), y = SY + Math.sin(ang) * (SR - lin - 10);
      P.blob(g, x, y, 2, 2, '#bfdbfe', '#60a5fa');
    });
    if (s.swell < 0.7) for (let i = 0; i < 3; i += 1) P.blob(g, 82 - ((s.t * 16 + i * 11) % 34), OST[1], 1, 1, '#bfdbfe', '#60a5fa');
    if (s.swell > 0.3) P.glow(g, OST[0] + 6, OST[1], 12, '244,63,94', 0.25 * s.swell);
  }

  // symptom score over 14 days: a viral cold, then two bacterial patterns
  const X = (d) => 18 + d * 12, Y = (v) => 100 - v * 58;
  const viral = (d) => (d < 4 ? d / 4 : Math.max(0.08, 1 - (d - 4) / 5.5)) * 0.85;
  const persist = (d) => (d < 4 ? (d / 4) * 0.8 : 0.8 + Math.sin(d) * 0.03);
  const dbl = (d) => (d < 6 ? viral(d) : Math.min(0.95, viral(6) + (d - 6) * 0.13));
  function chart(g, s) {
    P.stripes(g, 0, H, '#0f1d2b', '#112233', 6);
    P.line(g, 18, 100, 186, 100, '#64748b'); P.line(g, 18, 38, 18, 100, '#64748b');
    for (let d = 0; d <= 14; d += 2) { P.px(g, X(d), 101, 1, 3, '#64748b'); }
    P.rect(g, X(10), 38, 1, 62, 'rgba(250,204,21,.55)');                      // the 10-day line
    const plot = (f, c, upto) => { for (let d = 0; d < upto; d += 0.1) P.line(g, X(d), Y(f(d)), X(d + 0.1), Y(f(d + 0.1)), c, 2); };
    plot(viral, '#38bdf8', s.d);
    if (s.t > 7) plot(persist, '#f87171', Math.min(14, (s.t - 7) * 3.5));
    if (s.t > 10) plot(dbl, '#fb923c', Math.min(14, (s.t - 10) * 4));
    // the discharge colour bar of the viral cold: clear → purulent (after day 4–5) → clear
    for (let d = 0; d < Math.min(14, s.d); d += 0.5) {
      const c = d < 4.5 ? '#bfdbfe' : d < 8 ? '#d9d26a' : '#bfdbfe';
      P.rect(g, X(d), 106, 6, 4, c);
    }
  }

  const tags = {
    ost: { ar: 'الفتحة (ostium)', en: 'Ostium', x: () => OST[0] + 4, y: () => OST[1], lx: 46, ly: 22 },
    cil: { ar: 'الأهداب بتطلّع المخاط', en: 'Cilia sweep mucus out', x: () => SX + 26, y: () => SY - 26, lx: 150, ly: 15 },
    swell: { ar: 'البطانة نافخة والفتحة انسدّت', en: 'Swollen lining blocks the ostium', x: () => OST[0] + 8, y: () => OST[1] - 2, lx: 46, ly: 22 },
    ret: { ar: 'الإفرازات بتتجمّع', en: 'Retained secretions', x: () => SX, y: () => SY + 20, lx: 140, ly: 122 },
    bac: { ar: 'بكتيريا بالمخاط الراكد', en: 'Bacteria in still mucus', x: (s) => (s.bac[0] ? s.bac[0].x : SX), y: (s) => (s.bac[0] ? s.bac[0].y : SY + 20), lx: 150, ly: 15 },
    vir: { ar: 'فيروسي: قمّة يوم 3–6، بيروح بـ 5–10', en: 'Viral: peak day 3–6, gone by 5–10', x: () => X(4), y: () => Y(viral(4)), lx: 80, ly: 15 },
    pur: { ar: 'القيح لحاله مش دليل بكتيريا', en: 'Purulent ≠ bacterial', x: () => X(6), y: () => 108, lx: 70, ly: 123 },
    ten: { ar: 'أكتر من 10 أيام: بكتيري', en: '> 10 days: bacterial', x: () => X(12), y: () => Y(persist(12)), lx: 154, ly: 15 },
    dbl: { ar: 'تحسّن ثم انتكاس', en: 'Double-sickening', x: () => X(9), y: () => Y(dbl(9)), lx: 150, ly: 123 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    block: { tab: ['انسداد الفتحة', 'Blocked ostium'], end: 13, ev: [
      cap(0, 'الجيب عادة معقّم، والأهداب بتطلّع مخاطه من فتحة صغيرة للأنف.', 'The sinus is normally sterile; cilia sweep its mucus out through a small ostium.'), [0.4, 'tag', 'ost'], [1.6, 'tag', 'cil'],
      cap(3.2, 'زكام فيروسي بينفّخ البطانة، والفتحة بتنسدّ.', 'A viral cold swells the lining and the ostium closes.'), [4.2, 'tag', 'swell'],
      cap(6, 'المخاط ما عاد يطلع: الإفرازات بتتجمّع جوّا.', 'Mucus cannot leave: secretions are retained.'), [6.6, 'tag', 'ret'],
      cap(9, 'المخاط الراكد بيصير مكان سهل للبكتيريا، وبيصير قيحي.', 'Still mucus is easy to infect, and turns purulent.'), [9.4, 'tag', 'bac']] },
    course: { tab: ['فيروسي ولا بكتيري؟', 'Viral or bacterial?'], end: 15, ev: [
      cap(0, 'الزكام الفيروسي: الأعراض بتوصل قمّتها يوم 3–6 وبتروح خلال 5–10 أيام.', 'A viral cold peaks on day 3–6 and is gone in 5–10 days.'), [3.4, 'tag', 'vir'],
      cap(4.5, 'الإفراز ممكن يصير قيحي بعد يوم 4–5 ويرجع يصفى: هاد لحاله مش بكتيري.', 'Discharge may turn purulent after day 4–5 and clear again: not bacterial on its own.'), [5, 'tag', 'pur'],
      cap(7.2, 'بكتيري: قيح أكتر من 10 أيام، أو شديد مع حرارة ≥ 39 من أول 3–4 أيام…', 'Bacterial: purulent > 10 days, or severe with fever ≥ 39 °C from the first 3–4 days…'), [9.2, 'tag', 'ten'],
      cap(10.5, '…أو تحسّن وبعدين رجع زاد يوم 5–6.', '…or better, then worse again on day 5–6.'), [12.5, 'tag', 'dbl']] },
  };
  S.def('sinus', { dive: 'people', title: 'التهاب الجيوب', W, H, order: ['block', 'course'], scenes, tags, fresh, step, paint,
    badge: (s) => (s.key === 'course' ? `DAY ${Math.floor(s.d)}` : '') });
})();
