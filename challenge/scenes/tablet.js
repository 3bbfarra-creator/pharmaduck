/* مشهد «القرص من البلع للامتصاص» (2026-12-05):
   plain   — المفكّك (disintegrant) بيمتص المي وبينتفخ، فالقرص بيتفكّك لحبيبات ثم لجزيئات، والدواء بيذوب، والذايب بس
             بيمتص. بدون مفكّك القرص المضغوط بيضل كتلة وبيتأخر.
   enteric — الغلاف المعوي ما بيذوب بحموضة المعدة (pH ~1–3)، وبيذوب بالأمعاء (pH أعلى من ~5.5)، فبيحمي الدواء من
             الحمض أو بيحمي المعدة من الدواء. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const fresh = (key) => P.base({ key, tab: { x: 30, y: 20 }, frag: [], diss: [], abs: 0, zone: 'stomach', coat: key === 'enteric' ? 1 : 0, broke: 0, water: [] });
  function step(s, dt) {
    const k = s.key, tb = s.tab;
    const nodis = k === 'nodis';
    // the tablet travels: stomach (left) → intestine (right)
    if (!s.broke) { if (k === 'enteric') { tb.x = Math.min(150, tb.x + (s.t > 3 ? 18 : 3) * dt); tb.y = 56 + Math.sin(s.t * 2) * 2; } else { tb.y = Math.min(56, tb.y + 20 * dt); tb.x = 40 + Math.sin(s.t * 1.5) * 3; } }
    s.zone = tb.x > 100 ? 'gut' : 'stomach';
    if (k === 'enteric' && s.zone === 'gut') s.coat = Math.max(0, s.coat - dt * 0.8);
    if (Math.random() < dt * 12 && !s.broke) s.water.push({ x: tb.x + P.rnd(-14, 14), y: tb.y + P.rnd(-14, 14), life: 0 });
    s.water.forEach((w) => { w.life += dt; w.x += (tb.x - w.x) * dt * 2; w.y += (tb.y - w.y) * dt * 2; }); s.water = s.water.filter((w) => w.life < 1);
    const ready = k === 'enteric' ? s.coat <= 0 : s.t > (nodis ? 9 : 2.5);
    if (ready && !s.broke) {
      s.broke = 1;
      for (let i = 0; i < (nodis ? 4 : 14); i += 1) s.frag.push({ x: tb.x + P.rnd(-5, 5), y: tb.y + P.rnd(-5, 5), vx: P.rnd(-14, 14), vy: P.rnd(-10, 10), r: nodis ? 4 : 2, life: 0 });
    }
    s.frag.forEach((f) => {
      f.life += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - dt; f.vy *= 1 - dt;
      if (f.life > 1.2 && f.r > 0 && Math.random() < dt * (nodis ? 0.6 : 2.2)) { f.r -= 1; for (let i = 0; i < 3; i += 1) s.diss.push({ x: f.x, y: f.y, vx: P.rnd(-10, 10), vy: P.rnd(6, 14) }); }
    });
    s.frag = s.frag.filter((f) => f.r > 0);
    s.diss.forEach((d) => { if (d.done) return; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 1 - dt; if (d.y > 104) { d.done = 1; s.abs += 1; } });
    s.diss = s.diss.filter((d) => !d.done);
  }
  function paint(g, s) {
    const k = s.key;
    P.stripes(g, 0, 108, '#2a1622', '#30192a', 6);
    if (k === 'enteric') { P.rect(g, 0, 20, 96, 76, 'rgba(244,114,182,.15)'); P.rect(g, 100, 20, 92, 76, 'rgba(96,165,250,.15)'); P.rect(g, 96, 20, 4, 76, '#9f1239'); }
    else P.rect(g, 0, 20, W, 76, 'rgba(244,114,182,.12)');
    // the gut wall at the bottom where the dissolved drug crosses
    for (let x = 0; x < W; x += 7) P.cell(g, x, 103, 7, 8, '#fbcfe8', '#9d174d', '#a21caf');
    P.stripes(g, 110, H, '#7f1d1d', '#881337', 6);
    s.water.forEach((w) => P.px(g, w.x, w.y, 1, 1, '#93c5fd'));
    if (!s.broke) {
      const tb = s.tab, sw = k === 'nodis' ? 0 : Math.min(2, s.t);
      P.blob(g, tb.x, tb.y, 8 + Math.round(sw), 6 + Math.round(sw), '#f8fafc', '#94a3b8', '#ffffff'); P.rect(g, tb.x - 6, tb.y, 12, 1, '#cbd5e1');
      if (s.coat > 0) P.ring(g, tb.x, tb.y, 9 + Math.round(sw), `rgba(250,204,21,${s.coat.toFixed(2)})`);
      if (k !== 'nodis') for (let i = 0; i < 4; i += 1) P.px(g, tb.x - 4 + i * 3, tb.y - 3 + (i % 2) * 5, 2, 2, '#a3e635');   // disintegrant grains
    }
    s.frag.forEach((f) => P.blob(g, f.x, f.y, Math.max(1, f.r), Math.max(1, f.r), '#f1f5f9', '#94a3b8'));
    s.diss.forEach((d) => P.px(g, d.x, d.y, 1, 1, '#fde68a'));
    P.rect(g, 6, 116, 60, 6, 'rgba(0,0,0,.4)'); P.rect(g, 6, 116, Math.min(60, Math.round(s.abs * 0.9)), 6, '#fde68a');   // absorbed
  }
  const tags = {
    dis: { ar: 'المفكّك بينتفخ', en: 'Disintegrant swells', x: (s) => s.tab.x, y: (s) => s.tab.y, lx: 120, ly: 30 },
    gran: { ar: 'حبيبات ← جزيئات', en: 'Granules → particles', x: (s) => (s.frag[0] ? s.frag[0].x : 40), y: (s) => (s.frag[0] ? s.frag[0].y : 56), lx: 130, ly: 60 },
    diss: { ar: 'الذوبان، وبعدين الامتصاص', en: 'Dissolution → absorption', x: () => 40, y: () => 104, lx: 120, ly: 92 },
    st: { ar: 'المعدة: pH 1–3', en: 'Stomach · acid', always: true, x: () => 40, y: () => 12 },
    gut: { ar: 'الأمعاء: pH > 5.5', en: 'Intestine', always: true, x: () => 146, y: () => 12 },
    coat: { ar: 'الغلاف المعوي', en: 'Enteric coat', x: (s) => s.tab.x + 9, y: (s) => s.tab.y, lx: 60, ly: 82 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    plain: { tab: ['مع مفكّك', 'With disintegrant'], end: 11, ev: [cap(0, 'القرص بالمعدة: المفكّك بيمتص المي وبينتفخ.', 'In the stomach the disintegrant takes up water and swells.'), [0.8, 'tag', 'dis'],
      cap(3, 'القرص بيتفكّك لحبيبات ثم لجزيئات صغيرة.', 'The tablet breaks into granules, then fine particles.'), [3.2, 'tag', 'gran'],
      cap(6, 'الدواء بيذوب، والذايب بس بيقدر يمتص.', 'The drug dissolves; only dissolved drug is absorbed.'), [6, 'tag', 'diss']] },
    nodis: { tab: ['بدون مفكّك', 'No disintegrant'], end: 13, ev: [cap(0, 'قرص مضغوط كتير وبدون مفكّك.', 'A hard-pressed tablet with no disintegrant.'),
      cap(4, 'بيضل كتلة وقت طويل، وبيتكسّر لقطع كبيرة.', 'It stays whole for long and breaks into big pieces.'), [9.5, 'tag', 'gran'],
      cap(9, 'فالذوبان والامتصاص بيتأخروا.', 'So dissolution and absorption are delayed.'), [10, 'tag', 'diss']] },
    enteric: { tab: ['مغلّف معوي', 'Enteric-coated'], end: 13, ev: [cap(0, 'الغلاف المعوي ما بيذوب بحموضة المعدة.', 'The enteric coat does not dissolve in stomach acid.'), [0.5, 'tag', 'coat'],
      cap(4.5, 'بالأمعاء الـ pH أعلى، فالغلاف بيذوب والقرص بيتفكّك.', 'In the intestine (higher pH) the coat dissolves.'),
      cap(9, 'بيحمي الدواء من الحمض، أو بيحمي المعدة من الدواء.', 'It protects the drug from acid, or the stomach from the drug.'), [9, 'tag', 'diss']] },
  };
  S.def('tablet', { dive: 'pill', title: 'القرص من البلع للامتصاص', W, H, order: ['plain', 'nodis', 'enteric'], scenes, tags, fresh, step, paint });
})();
