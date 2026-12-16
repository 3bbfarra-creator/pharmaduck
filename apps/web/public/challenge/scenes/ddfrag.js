/* مشهد «الاكتشاف من الشظايا» (2026-12-16), for dd-data.js (hit, section 4):
   grow — شظية صغيرة بترتبط ضعيف (mM) بجيبة بالبروتين؛ بنكبّرها خطوة خطوة لتملا الجيبة، فبتصير أقوى (لـ nM).
   link — شظيتين بجيبتين جنب بعض، وبنوصلهم بـ linker فبيصيروا جزيء واحد أقوى بكتير.
   الفكرة وأرقام القوة من الشرائح 78–80؛ طريقتين الـ growing والـ linking من المراجع. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const fresh = (key) => P.base({ key });
  function step() {}

  function protein(g) {
    P.stripes(g, 0, H, '#0f1f1c', '#12261f', 6);
    // the protein surface with two neighbouring pockets
    for (let x = 0; x < W; x += 1) {
      const d1 = Math.max(0, 22 - Math.abs(x - 70)) * 1.4, d2 = Math.max(0, 20 - Math.abs(x - 128)) * 1.3;
      const top = 70 + d1 + d2;
      P.rect(g, x, top, 1, H - top, '#3b5b7a'); P.px(g, x, top, 1, 2, '#7ea4c9');
    }
  }
  const atom = (g, x, y, c) => P.blob(g, x, y, 4, 4, c, '#1f2937');
  function paint(g, s) {
    protein(g);
    const t = s.t;
    if (s.key === 'grow') {
      const wob = t < 3 ? Math.sin(t * 9) * 2 : 0, n = t < 3 ? 1 : Math.min(5, 1 + Math.floor((t - 3) / 1.3));
      const pts = [[70, 92], [61, 88], [79, 88], [66, 80], [76, 80]];
      for (let i = 0; i < n; i += 1) { if (i) P.line(g, pts[0][0], pts[0][1] + wob, pts[i][0], pts[i][1] + wob, '#e2e8f0'); }
      for (let i = 0; i < n; i += 1) atom(g, pts[i][0], pts[i][1] + wob, i ? '#34d399' : '#fbbf24');
      P.glow(g, 70, 88, 10 + n * 4, '52,211,153', 0.08 + n * 0.08);
    } else {
      const join = t > 5, wob = join ? 0 : Math.sin(t * 9) * 2;
      atom(g, 70, 92 + wob, '#fbbf24'); atom(g, 128, 90 - wob, '#60a5fa');
      if (join) { const k = P.ease(Math.min(1, (t - 5) / 1.5)); P.line(g, 74, 88, P.lerp(74, 124, k), P.lerp(88, 86, k) - Math.sin(k * Math.PI) * 10, '#f472b6', 2); }
      if (t > 6.5) P.glow(g, 99, 86, 34, '244,114,182', 0.35);
    }
  }
  const tags = {
    pocket: { ar: 'جيبة الارتباط', en: 'Binding pocket', x: () => 70, y: () => 100, lx: 30, ly: 120 },
    frag: { ar: 'شظية: MW 150–300، ارتباط ضعيف (mM)', en: 'Fragment: MW 150–300, weak (mM)', x: () => 70, y: () => 90, lx: 60, ly: 26 },
    grow: { ar: 'بنكبّرها جوّا الجيبة', en: 'Grow it inside the pocket', x: () => 66, y: () => 80, lx: 140, ly: 30 },
    nm: { ar: 'أقوى بكتير، والكفاءة لكل ذرّة ضلّت عالية', en: 'Far stronger, LE stays high', x: () => 70, y: () => 84, lx: 140, ly: 60 },
    f1: { ar: 'شظية بالجيبة الأولى', en: 'Fragment in pocket 1', x: () => 70, y: () => 92, lx: 30, ly: 30 },
    f2: { ar: 'شظية بالجيبة التانية', en: 'Fragment in pocket 2', x: () => 128, y: () => 90, lx: 160, ly: 30 },
    link: { ar: 'linker بيوصلهم: جزيء واحد', en: 'A linker joins them into one', x: () => 99, y: () => 78, lx: 99, ly: 14 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    grow: { tab: ['التكبير', 'Fragment growing'], end: 11, ev: [
      cap(0, 'شظية صغيرة بترتبط بالجيبة، بس ارتباطها ضعيف.', 'A small fragment binds the pocket, but only weakly.'), [0.3, 'tag', 'pocket'], [0.8, 'tag', 'frag'],
      cap(3, 'المهم كفاءتها لكل ذرّة، مش قوتها. فبنكبّرها خطوة خطوة.', 'What counts is its efficiency, not its potency. So we grow it step by step.'), [3.4, 'tag', 'grow'],
      cap(7.4, 'كل ذرّة جديدة بتلاقي تفاعل، فالقوة بتطلع من mM لـ nM.', 'Each new atom finds a contact; potency climbs from mM toward nM.'), [7.8, 'tag', 'nm']] },
    link: { tab: ['الوصل', 'Fragment linking'], end: 10, ev: [
      cap(0, 'شظيتين بترتبطوا بجيبتين جنب بعض.', 'Two fragments bind two neighbouring pockets.'), [0.4, 'tag', 'f1'], [1, 'tag', 'f2'],
      cap(5, 'بنوصلهم بـ linker…', 'We join them with a linker…'),
      cap(6.6, '…فبيصيروا جزيء واحد أقوى بكتير من كل وحدة لحالها.', '…one molecule, far stronger than either alone.'), [6.8, 'tag', 'link']] },
  };
  S.def('ddfrag', { title: 'الاكتشاف من الشظايا', W, H, order: ['grow', 'link'], scenes, tags, fresh, step, paint });
})();
