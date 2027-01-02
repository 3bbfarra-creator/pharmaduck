/* مشهد «COX ومضادات الالتهاب» (2026-12-06), for medchem2-notes.js (NSAIDs):
   asp  — arachidonic acid enters the COX channel and becomes prostaglandins. Most NSAIDs sit in the channel
          reversibly (they come and go). Aspirin is different: it acetylates the OH of a serine in COX-1 and COX-2
          covalently, so that enzyme is off for good; its main active metabolite is salicylic acid.
   cox2 — COX-1 is always on (stomach lining, platelets, kidney); COX-2 is induced in inflammation. A selective
          COX-2 inhibitor fits the wider COX-2 pocket only: inflammation falls while COX-1 keeps protecting the
          stomach. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const E1 = [56, 66], E2 = [136, 66];

  const fresh = (key) => P.base({ key, aa: [], pg: [], rev: 0, ace: 0, sel: 0, stom: 1, infl: 0.8 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'asp') {
      // left enzyme: a reversible NSAID that comes and goes; right enzyme: aspirin acetylates it
      s.rev = t > 2 ? 0.5 + 0.5 * Math.sin(t * 2.2) : 0;
      s.ace = t > 5 ? Math.min(1, (t - 5) / 1) : 0;
    } else {
      s.sel = t > 3.5 ? Math.min(1, (t - 3.5) / 1) : 0;
      s.infl = 0.8 * (1 - s.sel * 0.85);
    }
    if (Math.random() < dt * 10) s.aa.push({ e: Math.random() < 0.5 ? 0 : 1, k: 0 });
    s.aa.forEach((a) => {
      a.k += dt * 0.8;
      const blocked = s.key === 'asp' ? (a.e === 0 ? s.rev > 0.6 : s.ace >= 1) : (a.e === 1 && s.sel >= 1);
      if (a.k > 0.5 && blocked) a.dead = 1;
      if (a.k >= 1) { a.dead = 1; s.pg.push({ e: a.e, x: a.e ? E2[0] : E1[0], y: E1[1] + 16, life: 0 }); }
    });
    s.aa = s.aa.filter((a) => !a.dead);
    s.pg.forEach((p) => { p.life += dt; p.y += 26 * dt; p.x += Math.sin(p.life * 6) * 0.3; }); s.pg = s.pg.filter((p) => p.life < 1.6);
  }

  function enzyme(g, [x, y], col, off) {
    P.blob(g, x, y, 20, 20, col, 'rgba(0,0,0,.5)'); P.rect(g, x - 3, y - 20, 6, 30, '#101d24');            // the channel
    if (off) P.ring(g, x, y, 22, '#64748b');
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    P.rect(g, 0, 26, W, 4, '#fcd34d');                                               // membrane (arachidonic acid source)
    if (s.key === 'asp') {
      enzyme(g, E1, '#38bdf8', false); enzyme(g, E2, '#38bdf8', s.ace >= 1);
      // reversible NSAID bobbing in and out of the left channel
      if (s.rev > 0) { const y = P.lerp(E1[1] - 40, E1[1] - 6, s.rev); P.rect(g, E1[0] - 3, y - 3, 6, 6, '#a78bfa'); }
      // aspirin hands over its acetyl to the serine of the right enzyme
      if (s.ace > 0) { const y = P.lerp(E2[1] - 40, E2[1] - 6, Math.min(1, s.ace)); P.rect(g, E2[0] - 3, y - 3, 6, 6, '#f43f5e'); P.px(g, E2[0] + 4, E2[1] - 2, 3, 3, '#fbbf24'); }
    } else {
      enzyme(g, E1, '#38bdf8', false); enzyme(g, E2, '#f97316', s.sel >= 1);
      P.rect(g, E2[0] - 5, E2[1] - 20, 10, 6, '#101d24');                           // the wider side pocket of COX-2
      if (s.sel > 0) { const y = P.lerp(E2[1] - 44, E2[1] - 16, s.sel); P.rect(g, E2[0] - 4, y - 3, 8, 6, '#4ade80'); }
      // stomach lining (protected) and inflamed tissue
      P.rect(g, 20, 112, 72, 8, '#f9a8a8'); P.rect(g, 20, 108, 72, 4, 'rgba(186,230,253,.7)');
      P.rect(g, 104, 112, 72, 8, `rgb(${200 + s.infl * 55},${120 - s.infl * 80},${120 - s.infl * 80})`);
      if (s.infl > 0.3) for (let i = 0; i < 4; i += 1) P.px(g, 112 + i * 16, 104 - ((s.t * 10 + i * 3) % 6), 2, 4, '#f97316');
    }
    s.aa.forEach((a) => { const [x, y] = a.e ? E2 : E1; P.disc(g, x + Math.sin(a.k * 9) * 2, P.lerp(28, y, a.k), 2, '#fde68a'); });
    s.pg.forEach((p) => P.px(g, p.x, p.y, 3, 3, p.e ? '#fb923c' : '#7dd3fc'));
  }

  const tags = {
    aa: { ar: 'حمض الأراكيدونيك', en: 'Arachidonic acid', x: () => 96, y: () => 28, lx: 150, ly: 14 },
    pg: { ar: 'COX ← بروستاغلاندينات', en: 'COX → prostaglandins', x: () => E1[0], y: () => E1[1] + 22, lx: 40, ly: 120 },
    rev: { ar: 'معظم الـ NSAIDs: عكوسة، بتفوت وبتطلع', en: 'Most NSAIDs: reversible, in and out', x: () => E1[0], y: () => E1[1] - 20, lx: 56, ly: 14 },
    asp: { ar: 'الأسبرين: بيأستل Serine تساهميًا', en: 'Aspirin: acetylates a serine covalently', x: () => E2[0], y: () => E2[1] - 6, lx: 150, ly: 40 },
    off: { ar: 'الإنزيم واقف لحد ما ينصنع جديد', en: 'Enzyme off until a new one is made', x: () => E2[0], y: () => E2[1], lx: 150, ly: 112 },
    c1: { ar: 'COX-1: دايمًا شغّال (معدة، صفائح، كلية)', en: 'COX-1: always on (stomach, platelets, kidney)', x: () => E1[0], y: () => E1[1], lx: 66, ly: 14 },
    c2: { ar: 'COX-2: بيتحرّض بالالتهاب', en: 'COX-2: induced in inflammation', x: () => E2[0], y: () => E2[1], lx: 150, ly: 14 },
    sel: { ar: 'انتقائي: بيدخل جيبة COX-2 الأوسع بس', en: 'Selective: fits only the wider COX-2 pocket', x: () => E2[0], y: () => E2[1] - 16, lx: 96, ly: 96 },
    gut: { ar: 'المعدة لسا محمية', en: 'Stomach still protected', x: () => 56, y: () => 110, lx: 50, ly: 126 },
    infl: { ar: 'الالتهاب بيخفّ', en: 'Inflammation settles', x: () => 140, y: () => 112, lx: 150, ly: 126 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    asp: { tab: ['الأسبرين', 'Aspirin'], end: 11, ev: [
      cap(0, 'الـ COX بيحوّل حمض الأراكيدونيك لبروستاغلاندينات.', 'COX turns arachidonic acid into prostaglandins.'), [0.4, 'tag', 'aa'], [1.2, 'tag', 'pg'],
      cap(2.4, 'معظم الـ NSAIDs بتسدّ القناة بشكل عكوس: بتفوت وبتطلع.', 'Most NSAIDs block the channel reversibly: they come and go.'), [2.8, 'tag', 'rev'],
      cap(5, 'الأسبرين لحاله بيأستل الـ OH لـ Serine بـ COX-1 و COX-2 تساهميًا...', 'Aspirin alone acetylates a serine OH in COX-1 and COX-2 covalently...'), [5.6, 'tag', 'asp'],
      cap(7.6, '...فالإنزيم بيضلّ واقف لحد ما ينصنع جديد.', '...so that enzyme stays off until a new one is made.'), [7.8, 'tag', 'off']] },
    cox2: { tab: ['COX-2 الانتقائي', 'Selective COX-2'], end: 11, ev: [
      cap(0, 'الـ COX-1 دايمًا شغّال: بيحمي المعدة، والصفائح، والكلية.', 'COX-1 is always on: it protects the stomach, platelets, kidney.'), [0.4, 'tag', 'c1'],
      cap(2, 'والـ COX-2 بيتحرّض بالالتهاب.', 'COX-2 is induced in inflammation.'), [2.2, 'tag', 'c2'],
      cap(3.6, 'المثبّط الانتقائي بيدخل جيبة COX-2 الأوسع بس...', 'A selective inhibitor fits only the wider COX-2 pocket...'), [4, 'tag', 'sel'],
      cap(6.4, '...فالالتهاب بيخفّ، والمعدة لسا محمية بـ COX-1.', '...so inflammation settles while COX-1 still protects the stomach.'), [6.6, 'tag', 'infl'], [7.4, 'tag', 'gut']] },
  };
  S.def('cox', { dive: 'body:skin', title: 'COX ومضادات الالتهاب', W, H, order: ['asp', 'cox2'], scenes, tags, fresh, step, paint });
})();
