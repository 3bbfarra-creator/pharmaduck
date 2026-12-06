/* مشهد «المقاومة بالانتقاء الطبيعي» (2026-12-05): بالمجتمع البكتيري بكتيريا قليلة فيها طفرة بتقاوم المضاد.
   select — المضاد بيقتل الحسّاسة، والمقاومة بتضل وبتتكاثر، فبيصير أغلب المجتمع مقاوم.
   stop   — المريض بيوقف الكورس بكير: بيضل حسّاسة قليلة ومعها المقاومة، والعدوى بترجع وأغلبها مقاوم. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const fresh = (key) => { const s = P.base({ key, b: [], drug: 0 }); for (let i = 0; i < 46; i += 1) s.b.push({ x: P.rnd(10, W - 10), y: P.rnd(14, 112), r: i < 3, dead: 0, a: P.rnd(0, 6) }); return s; };
  function step(s, dt) {
    const t = s.t, stop = s.key === 'stop';
    const on = t > 2.5 && (stop ? t < 5.2 : t < 10);
    s.drug += ((on ? 1 : 0) - s.drug) * dt * 1.5;
    s.b.forEach((q) => {
      q.a += dt; q.x += Math.sin(q.a) * 2 * dt; q.y += Math.cos(q.a * 1.3) * 2 * dt;
      if (!q.dead && !q.r && s.drug > 0.5 && Math.random() < dt * 0.7) q.dead = 1;
      if (q.dead) q.dead += dt;
    });
    s.b = s.b.filter((q) => q.dead < 1.5);
    // the living multiply (resistant ones even with the drug present)
    const live = s.b.filter((q) => !q.dead);
    if (live.length && s.b.length < 90 && Math.random() < dt * (t > 3 ? 4 : 1.2)) {
      const m = live[Math.floor(Math.random() * live.length)];
      if (m.r || s.drug < 0.3) s.b.push({ x: Math.max(8, Math.min(W - 8, m.x + P.rnd(-8, 8))), y: Math.max(12, Math.min(114, m.y + P.rnd(-8, 8))), r: m.r, dead: 0, a: P.rnd(0, 6) });
    }
  }
  function paint(g, s) {
    P.stripes(g, 0, H, s.drug > 0.3 ? '#1b2a3d' : '#14232b', s.drug > 0.3 ? '#1f3046' : '#172830', 6);
    if (s.drug > 0.05) for (let i = 0; i < 40; i += 1) P.px(g, (i * 41 + s.t * 10) % W, (i * 29) % 124 + 4, 1, 1, `rgba(96,165,250,${(s.drug * 0.8).toFixed(2)})`);
    s.b.forEach((q) => {
      const c = q.dead ? '#57534e' : q.r ? '#f97316' : '#84cc16';
      P.rect(g, q.x - 3, q.y - 2, 7, 4, c); if (q.r && !q.dead) P.px(g, q.x - 1, q.y - 1, 2, 2, '#7c2d12');
    });
    // share resistant
    const live = s.b.filter((q) => !q.dead), rr = live.length ? live.filter((q) => q.r).length / live.length : 0;
    P.rect(g, 6, 122, 120, 5, '#84cc16'); P.rect(g, 6, 122, Math.round(120 * rr), 5, '#f97316');
  }
  const pick = (s, r) => s.b.find((q) => q.r === r && !q.dead);
  const tags = {
    mut: { ar: 'طفرة مقاومة', en: 'Resistant mutant', x: (s) => (pick(s, true) || { x: 60 }).x, y: (s) => (pick(s, true) || { y: 60 }).y, lx: 150, ly: 20 },
    sens: { ar: 'حسّاسة', en: 'Susceptible', x: (s) => (pick(s, false) || { x: 60 }).x, y: (s) => (pick(s, false) || { y: 60 }).y, lx: 40, ly: 20 },
    drug: { ar: 'المضاد الحيوي', en: 'Antibiotic', x: () => 96, y: () => 60, lx: 96, ly: 8 },
    share: { ar: 'نسبة المقاومة', en: 'Share resistant', x: () => 40, y: () => 124, lx: 150, ly: 110 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    select: { tab: ['الانتقاء', 'Selection'], end: 14, ev: [cap(0, 'بالمجتمع في بكتيريا قليلة فيها طفرة بتقاوم المضاد.', 'A few bacteria carry a resistance mutation.'), [0.4, 'tag', 'mut'], [1.4, 'tag', 'sens'],
      cap(2.5, 'المضاد بيقتل الحسّاسة…', 'The antibiotic kills the susceptible ones…'), [2.8, 'tag', 'drug'],
      cap(6.5, '…والمقاومة بتضل وبتتكاثر، فبيصير أغلب المجتمع مقاوم.', '…the resistant survive and multiply until they dominate.'), [7, 'tag', 'share']] },
    stop: { tab: ['وقف الكورس بكير', 'Stopping early'], end: 13, ev: [cap(0, 'نفس المجتمع، بس المريض وقف المضاد بعد كم يوم.', 'Same population, but the course is stopped early.'), [2.8, 'tag', 'drug'],
      cap(5.2, 'الحسّاسة ما خلصت، والمقاومة لسا موجودة.', 'Not all susceptible ones are gone; the resistant remain.'),
      cap(8, 'العدوى بترجع، ونسبة المقاومة فيها أعلى من الأول.', 'The infection returns, with a higher share resistant.'), [8.2, 'tag', 'share']] },
  };
  S.def('resist', { dive: 'dish', title: 'المقاومة بالانتقاء الطبيعي', W, H, order: ['select', 'stop'], scenes, tags, fresh, step, paint });
})();
