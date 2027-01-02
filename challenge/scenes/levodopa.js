/* مشهد «Levodopa وcarbidopa» (2026-12-24)، لفصل الأعصاب بالفارما (lessons.js p2/neuro):
   alone — Levodopa لحاله: dopa decarboxylase بالأنسجة الطرفية بيحوّل معظمه لدوبامين قبل الدماغ.
   carbi — carbidopa بيثبّط الإنزيم الطرفي، فـ levodopa أكتر بيوصل للدماغ وبيصير دوبامين هناك. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, BX = 108, N = 10;
  const ENZ = [[34, 44], [66, 84], [38, 104]];
  const on = (s) => (s.key === 'carbi' ? 1 - P.k(s.t, 1.2, 2.6) : 1);
  // each levodopa: which enzyme it meets, or none and it crosses
  const crosses = (s, i) => (s.key === 'alone' ? i % 5 === 0 : i % 5 !== 1);
  const phase = (s, i) => (s.t - (s.key === 'carbi' ? 2.6 : 0.6) - i * 0.62) / 3.4;

  function paint(g, s) {
    const t = s.t;
    P.vessel(g, -6, 138, t, { w: BX - 4, v: 9, n: 12, lumen: ['#7f1d2e', '#5b1524'] });
    P.grad(g, BX + 12, 0, 192, 132, '#4a2f5e', '#2f1d42');
    // the blood–brain barrier: a tight row of cells
    for (let y = -6; y < 132; y += 15) { P.cell(g, BX - 2, y, 13, 14, '#fda4af', '#9f1239', '#be123c'); P.rect(g, BX, y + 13, 9, 2, '#fef08a'); }
    // neurons on the brain side
    [[168, 30], [172, 98]].forEach(([x, y]) => { P.line(g, x, y, x - 24, y + 14, '#c4b5fd', 2); P.line(g, x, y, x + 20, y - 12, '#c4b5fd', 2); P.line(g, x, y, x + 6, y + 26, '#c4b5fd', 2); P.body(g, x, y, 9, '#ddd6fe', '#6d28d9', '#7c3aed'); });
    ENZ.forEach(([x, y], i) => { P.blob(g, x, y, 9, 8, on(s) > 0.5 ? '#fb923c' : '#78716c', '#7c2d12', '#ffedd5'); P.blob(g, x + 4, y, 3, 3, '#431407', '#431407');
      if (s.key === 'carbi') { const k = P.k(t, 0.4 + i * 0.3, 1.8 + i * 0.3); P.blob(g, P.lerp(-8, x + 5, k), P.lerp(y - 14, y, k), 4, 4, '#a3e635', '#3f6212', '#ecfccb'); } });
    let brain = 0;
    for (let i = 0; i < N; i += 1) {
      const k = phase(s, i); if (k < 0) continue;
      const e = ENZ[i % 3], y0 = 14 + (i * 37) % 108;
      if (crosses(s, i)) { const x = P.lerp(-6, 142 + (i * 11) % 34, P.ease(k)), y = P.lerp(y0, 40 + (i * 23) % 60, P.ease(k)); if (k > 1) brain += 1; P.mol(g, x, y + Math.sin(t * 3 + i), k > 1 ? '#f472b6' : '#38bdf8', { r: 3 }); }
      else { const h = Math.min(1, k * 1.8), x = P.lerp(-6, e[0] + 9, P.ease(h)), y = P.lerp(y0, e[1], P.ease(h)); const d = Math.max(0, k - 0.56) * 1.4; P.mol(g, x + Math.min(20, d * 22), y + Math.min(16, d * 14) + (i % 2 ? -d * 12 : 0), k > 0.56 ? '#f472b6' : '#38bdf8', { r: 3 }); if (k > 0.56 && k < 0.7) P.glow(g, x, y, 10, '251,146,60', 0.8); }
    }
    // how much dopamine the brain got
    P.cell(g, 183, 44, 7, 44, '#1e1b4b', '#a5b4fc'); const h = Math.round((brain / N) * 40); if (h) P.rect(g, 185, 86 - h, 3, h, '#f472b6');
  }
  const T = P.tag, cap = P.cap, tags = {
    blood: T('الدم والأطراف', 'Periphery', 52, 118, 56, 126), brain: T('الدماغ', 'Brain', 150, 112, 146, 126), bbb: T('الحاجز الدموي الدماغي', 'Blood–brain barrier', BX + 6, 22, 152, 16),
    ld: T('Levodopa', 'L-dopa', 14, 44, 30, 26), enz: T('dopa decarboxylase', 'بيكسّر بالطرف', ENZ[1][0], ENZ[1][1], 64, 66), da: T('دوبامين بالطرف', 'Peripheral dopamine', 60, 92, 52, 124),
    few: T('شوي بس بيوصل', 'Little gets in', 150, 60, 150, 92), cd: T('Carbidopa', 'بيثبّط الإنزيم', ENZ[1][0] + 5, ENZ[1][1], 64, 66), more: T('أكتر للدماغ', 'More reaches the brain', 152, 60, 150, 92),
  };
  const scenes = {
    alone: { tab: ['Levodopa لحاله', 'Levodopa alone'], end: 11, focus: false, ev: [cap(0, 'باركنسون نقص دوبامين بالدماغ، فبنعطي levodopa.', 'Parkinson’s is a lack of brain dopamine, so we give levodopa.'), [0.4, 'tag', 'ld'], [0.6, 'tag', 'bbb'], [0.8, 'tag', 'blood'], [0.8, 'tag', 'brain'],
      cap(3.8, 'بس بالأطراف إنزيم dopa decarboxylase بيحوّله لدوبامين.', 'In the periphery, dopa decarboxylase turns it into dopamine.'), [4, 'tag', 'enz'],
      cap(7.4, 'فالأعراض الطرفية بتزيد، وشوي بس بيوصل للدماغ.', 'Peripheral side effects rise and little reaches the brain.'), [7.5, 'tag', 'da'], [7.6, 'tag', 'few']] },
    carbi: { tab: ['مع carbidopa', 'With carbidopa'], end: 12.5, focus: false, ev: [cap(0, 'الـ Carbidopa بيثبّط الإنزيم بالأطراف.', 'Carbidopa blocks the peripheral enzyme.'), [1.4, 'tag', 'cd'],
      cap(4, 'فالـ levodopa بيضل سليم لحد ما يعبر للدماغ.', 'So levodopa stays intact until it crosses.'), [4.6, 'tag', 'bbb'],
      cap(8, 'وبالدماغ بيصير دوبامين: أكتر للدماغ وأعراض طرفية أقل.', 'In the brain it becomes dopamine: more there, fewer peripheral effects.'), [8.4, 'tag', 'more']] },
  };
  S.def('levodopa', { dive: 'body:brain', figure: true, title: 'Levodopa وcarbidopa', order: ['alone', 'carbi'], scenes, tags, paint });
})();
