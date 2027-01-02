/* مشهد «الكورتيزون بالربو» (2026-12-08), for pharmacotherapy-data.js (asthma chapter, «الكورتيزون: المستنشق والجهازي»):
   pla2  — in an inflamed airway cell phospholipase A2 cuts arachidonic acid out of the membrane; COX turns it into
           prostaglandins and thromboxane, 5-LOX into leukotrienes. The corticosteroid inhibits phospholipase A2, so no
           arachidonic acid is freed and all three fall; above all it calms the lymphocytes and eosinophils (slide 189).
   route — inhaled (ICS): the dose lands on the airways, the best long-term controller and the only one shown to cut
           asthma deaths, but slow (better in 1–2 weeks, maximum in 4–8). Systemic prednisone reaches the whole body: for a
           severe attack that did not fully answer β2, 1–2 mg/kg/day for 3–10 days; long-term only for severe
           refractory asthma (186–190). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const ENZ = [70, 40], COX = [40, 82], LOX = [146, 82];
  const fresh = (key) => P.base({ key, aa: [], prod: [], ster: null, block: 0, puff: [], pill: null, sys: 0, air: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'pla2') {
      if (t > 6) { if (!s.ster) s.ster = { x: -8, y: 50 }; s.ster.x += (ENZ[0] - 12 - s.ster.x) * dt * 1.4; s.ster.y += (ENZ[1] - s.ster.y) * dt * 1.4; }
      if (s.ster && Math.abs(s.ster.x - (ENZ[0] - 12)) < 2) s.block = Math.min(1, s.block + dt * 1.5);
      if (t > 0.8 && s.block < 0.5 && Math.random() < dt * 2) s.aa.push({ x: ENZ[0], y: 28, to: Math.random() < 0.5 ? COX : LOX, k: 0 });
      s.aa.forEach((a) => { a.k = Math.min(1, a.k + dt * 0.45); a.x = P.lerp(ENZ[0], a.to[0], P.ease(a.k)); a.y = P.lerp(30, a.to[1] - 8, a.k); });
      s.aa.filter((a) => a.k >= 1 && !a.done).forEach((a) => { a.done = 1; const c = a.to === COX; for (let n = 0; n < 2; n += 1) s.prod.push({ x: a.to[0] + P.rnd(-14, 14), y: a.to[1] + 18, c: c ? (Math.random() < 0.6 ? '#f472b6' : '#fb923c') : '#a3e635', life: 1 }); });
      s.aa = s.aa.filter((a) => !a.done);
      s.prod.forEach((p) => { p.y += 6 * dt; if (s.block > 0.5) p.life -= dt * 0.35; });
      s.prod = s.prod.filter((p) => p.y < 128 && p.life > 0).slice(-30);
    } else {
      // left: the inhaler puff into the airways; right: a tablet into the blood
      if (t > 0.5 && t < 3 && Math.random() < dt * 20) s.puff.push({ x: 48 + P.rnd(-2, 2), y: 14, tx: 48 + P.rnd(-26, 26), ty: P.rnd(52, 92), k: 0 });
      s.puff.forEach((p) => { p.k = Math.min(1, p.k + dt * 0.8); });
      s.air = Math.min(1, Math.max(0, (t - 2) * 0.25));
      if (t > 4) { if (!s.pill) s.pill = { y: 22 }; s.pill.y = Math.min(70, s.pill.y + dt * 22); }
      if (t > 6.5) s.sys = Math.min(1, s.sys + dt * 0.4);
    }
  }

  function paintPla2(g, s) {
    P.stripes(g, 0, H, '#1a1830', '#1d1b36', 6);
    P.membrane(g, 12, 0, W, { head: '#fbcfe8', edge: '#9d174d', tail: '#fda4af' });
    // phospholipase A2 at the membrane
    P.body(g, ENZ[0], ENZ[1], 9, s.block > 0.5 ? '#64748b' : '#60a5fa', '#1e3a8a');
    P.line(g, ENZ[0] - 4, ENZ[1] - 8, ENZ[0] + 4, ENZ[1] - 12, s.block > 0.5 ? '#64748b' : '#e0f2fe', 2);   // its cutting edge
    if (s.block > 0.5) { P.line(g, ENZ[0] - 6, ENZ[1] - 6, ENZ[0] + 6, ENZ[1] + 6, '#ef4444', 2); P.line(g, ENZ[0] + 6, ENZ[1] - 6, ENZ[0] - 6, ENZ[1] + 6, '#ef4444', 2); }
    P.body(g, COX[0], COX[1], 9, '#c084fc', '#581c87');
    P.body(g, LOX[0], LOX[1], 9, '#34d399', '#065f46');
    s.aa.forEach((a) => { for (let i = 0; i < 6; i += 1) P.px(g, a.x - 6 + i * 2, a.y + (i % 2), 2, 1, '#fbbf24'); });
    s.prod.forEach((p) => { g.globalAlpha = Math.max(0, p.life); P.mol(g, p.x, p.y, p.c, { r: 2 }); g.globalAlpha = 1; });
    if (s.ster) { P.glow(g, s.ster.x, s.ster.y, 8, '250,204,21', 0.4); P.mol(g, s.ster.x, s.ster.y, '#facc15', { r: 2, pair: '#fde047' }); }
  }

  function person(g, x0, lungsHot, bodyHot, t) {
    const cx = x0 + 48;
    P.blob(g, cx, 18, 9, 10, '#fcd5b5', '#9a6b4f');
    P.cell(g, cx - 20, 30, 40, 70, '#fcd5b5', '#9a6b4f');
    P.rect(g, cx - 28, 34, 8, 50, '#fcd5b5'); P.rect(g, cx + 20, 34, 8, 50, '#fcd5b5');
    P.rect(g, cx - 16, 100, 12, 28, '#fcd5b5'); P.rect(g, cx + 4, 100, 12, 28, '#fcd5b5');
    // airways and lungs
    P.line(g, cx, 26, cx, 44, '#e11d48', 2);
    P.line(g, cx, 44, cx - 12, 56, '#e11d48', 2); P.line(g, cx, 44, cx + 12, 56, '#e11d48', 2);
    P.blob(g, cx - 10, 62, 8, 14, P.mix('#fda4af', '#fde047', lungsHot), '#9f1239');
    P.blob(g, cx + 10, 62, 8, 14, P.mix('#fda4af', '#fde047', lungsHot), '#9f1239');
    if (lungsHot > 0.2) P.glow(g, cx, 62, 22, '250,204,21', 0.3 * lungsHot);
    if (bodyHot > 0) { P.glow(g, cx, 64, 60, '250,204,21', 0.3 * bodyHot); for (const [dx, dy] of [[0, 18], [-24, 60], [24, 60], [-10, 112], [10, 112], [0, 84]]) P.glow(g, cx + dx, dy, 9, '250,204,21', 0.5 * bodyHot * (0.7 + 0.3 * Math.sin(t * 3 + dx))); }
  }

  function paintRoute(g, s) {
    P.stripes(g, 0, H, '#14222e', '#16263a', 6);
    person(g, 0, s.air, 0, s.t);
    person(g, 96, s.sys * 0.8, s.sys, s.t);
    P.rect(g, 95, 0, 2, H, '#0f172a');
    // the inhaler at the mouth, and its puff
    P.cell(g, 56, 16, 7, 10, '#60a5fa', '#1e3a8a');
    s.puff.forEach((p) => { const x = P.lerp(48, p.tx, p.k), y = P.lerp(22, p.ty, p.k); P.blob(g, x, y, 1, 1, '#fde047', '#ca8a04'); });
    // the tablet going down
    if (s.pill) { P.blob(g, 144, s.pill.y, 3, 2, '#fff7ed', '#b45309'); if (s.pill.y > 68) P.glow(g, 144, 72, 10, '250,204,21', 0.4); }
  }

  const tags = {
    pla2: { ar: 'فوسفوليباز A2 بيقصّ', en: 'Phospholipase A2 cuts', x: () => ENZ[0], y: () => ENZ[1], lx: 130, ly: 42 },
    aa: { ar: 'حمض الأراكيدونيك', en: 'Arachidonic acid', x: (s) => (s.aa[0] ? s.aa[0].x : 70), y: (s) => (s.aa[0] ? s.aa[0].y : 50), lx: 100, ly: 62 },
    cox: { ar: 'COX: بروستاغلاندين وثرومبوكسان', en: 'COX: PGs, thromboxane', x: () => COX[0], y: () => COX[1], lx: 44, ly: 60 },
    lox: { ar: '5-LOX: لوكوترينات', en: '5-LOX: leukotrienes', x: () => LOX[0], y: () => LOX[1], lx: 150, ly: 118 },
    ster: { ar: 'الكورتيزون بيثبّط PLA2', en: 'Steroid inhibits PLA2', x: (s) => (s.ster ? s.ster.x : 50), y: (s) => (s.ster ? s.ster.y : 40), lx: 40, ly: 118 },
    ics: { ar: 'المستنشق: عالمجاري', en: 'Inhaled: onto the airways', x: () => 48, y: () => 62, lx: 48, ly: 122 },
    sys: { ar: 'الحبّة: للجسم كلّه', en: 'Tablet: the whole body', x: () => 144, y: () => 72, lx: 144, ly: 122 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    pla2: { tab: ['الآلية', 'Mechanism'], end: 12, ev: [
      cap(0, 'بخلية المجرى الملتهبة، فوسفوليباز A2 بيقصّ حمض الأراكيدونيك من الغشاء.', 'In the inflamed airway cell phospholipase A2 cuts arachidonic acid out of the membrane.'), [0.4, 'tag', 'pla2'], [1.8, 'tag', 'aa'],
      cap(3, 'COX بيعمل بروستاغلاندين وثرومبوكسان، و5-LOX لوكوترينات.', 'COX makes prostaglandins and thromboxane; 5-LOX makes leukotrienes.'), [3.2, 'tag', 'cox'], [4, 'tag', 'lox'],
      cap(6.2, 'الكورتيزون بيثبّط فوسفوليباز A2…', 'The corticosteroid inhibits phospholipase A2…'), [6.8, 'tag', 'ster'],
      cap(8.4, '…فالتلاتة بيقلّوا، وأهم إشي بيهدّي اللمفاويات والحمضات.', '…so all three fall; above all it calms lymphocytes and eosinophils.')] },
    route: { tab: ['مستنشق ولا حبّة؟', 'Inhaled or tablet?'], end: 13, ev: [
      cap(0, 'المستنشق بيوصل عالمجاري مباشرة: أفضل تحكّم طويل، والوحيد اللي بيقلّل الموت من الربو.', 'Inhaled: straight onto the airways; the best controller, the only one that cuts asthma deaths.'), [1.4, 'tag', 'ics'],
      cap(3.4, 'بس مفعوله بطيء: تحسّن بأول 1–2 أسبوع، وأقصاه 4–8 أسابيع.', 'But slow: better within 1–2 weeks, best at 4–8 weeks.'),
      cap(6.6, 'الـ prednisone بالحبّة بيوصل للجسم كلّه: للنوبة الشديدة، 1–2 mg/kg باليوم لـ 3–10 أيام.', 'Oral prednisone reaches the whole body: severe attacks, 1–2 mg/kg/day for 3–10 days.'), [7, 'tag', 'sys'],
      cap(10, 'الكورس القصير آمن؛ المزمن بس للربو الشديد المقاوم.', 'A short course is safe; long-term only for severe refractory asthma.')] },
  };
  S.def('icspk', { dive: 'inhaler', title: 'الكورتيزون بالربو', W, H, order: ['pla2', 'route'], scenes, tags, fresh, step,
    paint: (g, s) => (s.key === 'pla2' ? paintPla2(g, s) : paintRoute(g, s)) });
})();
