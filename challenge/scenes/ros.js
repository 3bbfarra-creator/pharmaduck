/* مشهد «الجذور الحرة والكرب التأكسدي» (2026-12-11), for tox-data.js (td chapter, sections 7 and 8):
   radical — جزيء فيه إلكترون مفرد: بيخطف إلكترون من جزيء جنبه، فهداك بيصير جذر وبيخطف من اللي بعده.
             سلسلة بتمشي على دهون الغشاء (lipid peroxidation)، وهيك الغشاء بيتفكّك. والترتيب بالخطورة:
             superoxide ثم hydrogen peroxide، والأخطر hydroxyl radical اللي بيتكوّن من تفاعلهم.
   stress  — ميزان: إنتاج الـ ROS بكفّة ودفاعات مضادات الأكسدة بالكفّة التانية. الـ paraquat بيمرّ بدورة
             أكسدة واختزال فبيزيد الإنتاج لحد ما يغلب الدفاعات ← كرب تأكسدي وأذية رئة.
   من شرائح 169–175. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MEM = 58;

  const fresh = (key) => P.base({
    key, lip: [], chain: -1, prog: 0, oh: 0,
    ros: [], def: 1, prod: 0.25, tilt: 0, para: 0, dmg: 0
  });

  function init(s) {
    if (s.lip.length) return;
    for (let i = 0; i < 22; i += 1) s.lip.push({ x: 6 + i * 8.4, ox: 0, hit: 0 });
  }

  function step(s, dt) {
    init(s);
    const t = s.t;
    if (s.key === 'radical') {
      if (t > 3.4 && s.chain < 0) s.chain = 0;
      if (s.chain >= 0) {
        s.prog += dt * 2.4;
        while (s.prog > 1 && s.chain < s.lip.length) { s.prog -= 1; if (s.lip[s.chain]) s.lip[s.chain].hit = 1; s.chain += 1; }
      }
      if (t > 9.5) s.oh = Math.min(1, s.oh + dt * 0.5);
      s.lip.forEach((l, i) => { if (l.hit) l.ox = Math.min(1, l.ox + dt * 0.8); l.wob = Math.sin(t * 3 + i) * (l.ox * 2); });
    } else {
      if (t > 3) s.para = Math.min(1, s.para + dt * 0.35);
      s.prod = 0.25 + s.para * 1.4;
      if (t > 9) s.def = Math.max(0.15, s.def - dt * 0.18);          // defences get consumed
      s.tilt = Math.max(-1, Math.min(1, (s.prod - s.def) * 1.1));
      if (s.tilt > 0.2) s.dmg = Math.min(1, s.dmg + dt * 0.18 * s.tilt);
      if (Math.random() < dt * 18 * s.prod) s.ros.push({ x: P.rnd(96, 186), y: P.rnd(16, 56), a: 1 });
      s.ros.forEach((r) => { r.y += 10 * dt; r.a -= dt * 0.35; });
      s.ros = s.ros.filter((r) => r.a > 0.08);
    }
  }

  function paintRadical(g, s) {
    P.stripes(g, 0, H, '#101d2b', '#152536', 6);
    // the bilayer, with its tails curling as they oxidize
    P.membrane(g, MEM, 0, W, { head: '#f2c6a0', edge: '#9a6b4f', tail: '#e9c46a', gap: 12 });
    s.lip.forEach((l, i) => {
      if (!l.ox) return;
      const c = P.mix('#e9c46a', '#f43f5e', l.ox);
      P.px(g, l.x + (l.wob || 0), MEM + 2, 2, 5, c); P.px(g, l.x + (l.wob || 0), MEM + 8, 2, 5, c);
      P.blob(g, l.x + 1, MEM + 1, 2, 2, P.mix('#f2c6a0', '#fca5a5', l.ox), '#9a6b4f');
      if (l.ox > 0.6 && i % 3 === 0) P.px(g, l.x, MEM + 16 + ((s.t * 9 + i) % 8), 1, 2, 'rgba(244,63,94,.6)');
    });
    // the travelling radical
    if (s.chain >= 0 && s.chain < s.lip.length) {
      const x = s.lip[Math.max(0, s.chain - 1)].x;
      P.mol(g, x, MEM - 6, '#f43f5e', { r: 2.5 });
      P.ring(g, x, MEM - 6, 5 + ((s.t * 10) % 4), 'rgba(244,63,94,.55)');
      P.px(g, Math.round(x) + 3, MEM - 10, 1, 1, '#fff');                  // the unpaired electron
    }
    // the three ROS, ranked
    const rank = [['#60a5fa', 'O₂⁻'], ['#a78bfa', 'H₂O₂'], ['#f43f5e', '•OH']];
    rank.forEach(([c], i) => { const x = 24 + i * 34, y = 112;
      P.blob(g, x, y, 6 + i * 2, 6 + i * 2, c, '#0f172a', '#ffffff');
      if (i === 2 && s.oh > 0) P.glow(g, x, y, 14 * s.oh, '244,63,94', 0.4 * s.oh); });
    if (s.oh > 0.3) { P.line(g, 30, 112, 86, 112, 'rgba(226,232,240,.4)'); P.line(g, 64, 112, 86, 112, 'rgba(226,232,240,.4)'); }
  }

  function paintStress(g, s) {
    P.stripes(g, 0, H, '#111c22', '#16252d', 6);
    // the balance beam
    const ty = 54, tilt = Math.round(s.tilt * 14);
    P.rect(g, 36, ty, 120, 3, '#cbd5e1'); P.rect(g, 94, ty + 3, 4, 26, '#94a3b8'); P.rect(g, 84, ty + 29, 24, 3, '#64748b');
    P.line(g, 40, ty + 1 - tilt, 152, ty + 1 + tilt, '#e2e8f0', 2);
    // left pan: antioxidant defences
    const ly = ty + 10 - tilt;
    P.rect(g, 30, ly, 26, 3, '#4ade80');
    for (let i = 0; i < Math.round(s.def * 5); i += 1) P.mol(g, 34 + (i % 3) * 8, ly - 4 - Math.floor(i / 3) * 6, '#4ade80', { r: 2 });
    // right pan: ROS production
    const ry = ty + 10 + tilt;
    P.rect(g, 136, ry, 26, 3, '#f43f5e');
    for (let i = 0; i < Math.round(Math.min(8, s.prod * 5)); i += 1) P.mol(g, 140 + (i % 3) * 8, ry - 4 - Math.floor(i / 3) * 6, '#f43f5e', { r: 2 });
    s.ros.forEach((r) => P.px(g, r.x, r.y, 2, 2, `rgba(244,63,94,${r.a})`));
    // paraquat cycling in at the top right
    if (s.para > 0) { for (let i = 0; i < 3; i += 1) { const a = s.t * 2 + i * 2.1;
      P.mol(g, 166 + Math.cos(a) * 8, 20 + Math.sin(a) * 8, '#facc15', { r: 2 }); }
      P.ring(g, 166, 20, 10, 'rgba(250,204,21,.4)'); }
    // the lung underneath, taking the damage
    const c = P.mix('#38bdf8', '#7f1d1d', s.dmg);
    P.blob(g, 72, 108, 20, 16, c, '#075985', '#bae6fd');
    P.blob(g, 120, 108, 20, 16, c, '#075985', '#bae6fd');
    if (s.dmg > 0.3) for (let i = 0; i < 6; i += 1) P.px(g, 60 + i * 14, 100 + ((s.t * 8 + i * 5) % 18), 2, 2, 'rgba(248,113,113,.7)');
  }

  function paint(g, s) { if (s.key === 'radical') paintRadical(g, s); else paintStress(g, s); }

  const tags = {
    mem: { ar: 'دهون غشاء الخلية', en: 'Membrane lipids', x: () => 96, y: () => MEM + 6, lx: 96, ly: 52 },
    rad: { ar: 'جذر حر: إلكترون مفرد', en: 'A free radical: one unpaired electron', x: () => 30, y: () => MEM - 6, lx: 34, ly: 12 },
    steal: { ar: 'بيخطف إلكترون من جاره', en: 'It steals an electron from its neighbour', x: () => 90, y: () => MEM - 6, lx: 96, ly: 32 },
    chain: { ar: 'سلسلة: أكسدة الدهون', en: 'A chain reaction: lipid peroxidation', x: () => 140, y: () => MEM + 10, lx: 158, ly: 92 },
    oh: { ar: 'الأخطر: hydroxyl radical', en: 'The most dangerous ROS', x: () => 92, y: () => 112, lx: 96, ly: 112 },
    ranks: { ar: 'superoxide ثم peroxide', en: 'Superoxide, then hydrogen peroxide', x: () => 40, y: () => 112, lx: 34, ly: 92 },
    bal: { ar: 'ميزان: إنتاج ضد دفاع', en: 'Production against defence', x: () => 96, y: () => 54, lx: 96, ly: 72 },
    def: { ar: 'مضادات الأكسدة', en: 'Antioxidant defences', x: () => 42, y: () => 64, lx: 34, ly: 72 },
    prod: { ar: 'إنتاج الـ ROS', en: 'ROS production', x: () => 148, y: () => 64, lx: 158, ly: 72 },
    para: { ar: 'Paraquat: دورة أكسدة واختزال', en: 'Paraquat: redox cycling', x: () => 166, y: () => 20, lx: 96, ly: 12 },
    str: { ar: 'كرب تأكسدي', en: 'Oxidative stress', x: () => 96, y: () => 84, lx: 96, ly: 92 },
    lung: { ar: 'أذية رئة وفشل تنفّسي', en: 'Lung injury and respiratory failure', x: () => 96, y: () => 112, lx: 34, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    radical: { tab: ['الجذر الحر', 'Free radical'], end: 15, ev: [
      cap(0, 'غشاء الخلية مبني من دهون، وهاي هدف سهل.', 'The cell membrane is built from lipids — an easy target.'), [0.4, 'tag', 'mem'],
      cap(1.8, 'الجذر الحر جزيء غير مستقر فيه إلكترون مفرد.', 'A free radical is an unstable molecule with one unpaired electron.'), [2, 'tag', 'rad'],
      cap(3.6, 'بيخطف إلكترون من الجزيء اللي جنبه ليستقرّ.', 'It steals an electron from its neighbour to become stable.'), [3.8, 'tag', 'steal'],
      cap(5.6, 'بس هداك بيصير جذر وبيخطف من اللي بعده.', 'But now that one is a radical, and it steals from the next.'),
      cap(7.4, 'سلسلة ماشية: هاي أكسدة الدهون.', 'A chain reaction: this is lipid peroxidation.'), [7.6, 'tag', 'chain'],
      cap(9.6, 'في ثلاث ROS أساسية، وترتيبهم بالخطورة مهم.', 'There are three main ROS, and their ranking matters.'), [9.8, 'tag', 'ranks'],
      cap(11.6, 'الـ hydroxyl radical الأخطر، وبيتكوّن من تفاعل الاثنين التانيين.', 'The hydroxyl radical is the worst, formed from the other two.'), [11.8, 'tag', 'oh']] },
    stress: { tab: ['الكرب التأكسدي', 'Oxidative stress'], end: 16, ev: [
      cap(0, 'الجسم دايماً بينتج ROS، وعنده دفاعات بتحيّدها.', 'The body always makes ROS, and has defences that neutralise them.'), [0.5, 'tag', 'bal'], [1.4, 'tag', 'def'], [2.2, 'tag', 'prod'],
      cap(3.4, 'بيجي الـ paraquat وبيمرّ بدورة أكسدة واختزال.', 'Paraquat arrives and undergoes redox cycling.'), [3.6, 'tag', 'para'],
      cap(5.6, 'كل دورة بتطلّع ROS جديدة، فالإنتاج بيزيد.', 'Each cycle spins off new ROS, so production climbs.'),
      cap(8.4, 'ومع الوقت الدفاعات بتنستهلك.', 'And over time the defences are consumed.'),
      cap(10.4, 'الميزان مال: هاد هو الكرب التأكسدي.', 'The balance tips: this is oxidative stress.'), [10.6, 'tag', 'str'],
      cap(12.6, 'بالرئة النتيجة أذية وفشل تنفّسي ممكن يكون قاتل.', 'In the lung the result is injury and potentially fatal respiratory failure.'), [12.8, 'tag', 'lung']] },
  };
  S.def('ros', { dive: 'dish', title: 'الجذور الحرة', W, H, order: ['radical', 'stress'], scenes, tags, fresh, step, paint });
})();
