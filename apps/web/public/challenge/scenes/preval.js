/* مشهد «حوض الانتشار» (2026-12-24)، لفصل الحدوث والانتشار (research-data.js descr 2): الحنفية حدوث، المستوى انتشار، والبالوعة شفاء ووفاة */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const L = (s) => { const t = s.t; return s.key === 'flow' ? P.lerp(0.45, 0.45, 0) + 0.38 * P.k(t, 5, 8.4) - 0.5 * P.k(t, 9.4, 12.6) : 0.4 + 0.42 * P.k(t, 4, 9.5); };
  function paint(g, s) {
    const t = s.t, fl = s.key === 'flow', inn = fl ? (t < 4.6 ? 1 : t < 9 ? 2.4 : 1) : 1, out = fl ? (t < 9 ? 1 : 2.6) : t < 3.4 ? 1 : 0.35, y = 112 - L(s) * 72; P.stripes(g, 0, 132, '#17303a', '#1b3843', 6); for (let i = 0; i < 9; i += 1) P.cell(g, i * 22, 118, 22, 14, '#27424d', '#17303a');
    // tub
    P.cell(g, 30, 34, 116, 84, '#e2e8f0', '#64748b'); P.rect(g, 36, 34, 104, 78, '#17303a'); P.rect(g, 26, 32, 124, 5, '#f8fafc'); P.rect(g, 26, 36, 124, 1, '#94a3b8'); P.grad(g, 36, y, 104, 112, '#38bdf8', '#0369a1'); for (let x = 36; x < 140; x += 1) P.px(g, x, y + Math.round(Math.sin(x * 0.2 + t * 4)), 1, 1, '#e0f2fe');
    for (let k = 0; k < 4; k += 1) P.rect(g, 137, 100 - k * 16, 3, 1, '#64748b');
    const n = Math.round(4 + L(s) * 18); for (let i = 0; i < n; i += 1) { const x = 46 + (i * 41) % 86, yy = Math.max(y + 10, y + 12 + (i * i * 13 + i * 31) % 62); if (yy < 111) P.man(g, x, yy + Math.sin(t * 2 + i), '#f87171'); }
    // tap
    P.rect(g, 52, 6, 30, 7, '#94a3b8'); P.rect(g, 76, 6, 8, 16, '#94a3b8'); P.rect(g, 52, 7, 30, 1, '#fff'); P.rect(g, 60, 0, 6, 6, '#64748b'); P.rect(g, 55, 0, 16, 3, '#ef4444'); const w = Math.round(inn * 2); P.rect(g, 80 - w / 2, 22, w, y - 22, '#7dd3fc'); for (let i = 0; i < 5; i += 1) P.rect(g, 80 - w / 2, 22 + (t * 60 + i * 20) % Math.max(4, y - 24), w, 3, '#e0f2fe'); for (let i = 0; i < 4 * inn; i += 1) P.px(g, 80 + Math.sin(i * 3 + t * 9) * (4 + w), y - 2 - (i % 3), 1, 1, '#fff');
    // drain
    P.rect(g, 140, 100, 22, 9, '#94a3b8'); P.rect(g, 154, 100, 9, 16, '#94a3b8'); const o = Math.max(1, Math.round(out * 2.4)); P.rect(g, 158 - o / 2, 116, o, 16, '#7dd3fc'); for (let i = 0; i < 3; i += 1) P.rect(g, 158 - o / 2, 116 + (t * 40 + i * 6) % 14, o, 2, '#e0f2fe');
  }
  const top = (s) => 112 - L(s) * 72 + 3;
  const tags = { i: T('Incidence', 'حالات جديدة', 80, 30, 118, 18), p: T('Prevalence', 'كل الحالات الموجودة', 112, top, 116, 52), o: T('شفاء أو وفاة', 'Recovery or death', 158, 118, 158, 88), d: T('مدة المرض', 'Duration', 158, 118, 160, 88), r: T('P = I × D', '', 90, 78, 90, 52) };
  const scenes = { flow: { tab: ['الحنفية والبالوعة', 'Tap & drain'], end: 13.5, focus: false, ev: [cap(0, 'الحنفية هي الـ incidence: حالات جديدة بتدخل.', 'The tap is incidence: new cases coming in.'), [0.3, 'tag', 'i'], cap(2.4, 'مستوى الماء هو الـ prevalence: كل الحالات، قديمة وجديدة.', 'The water level is prevalence: every case, old and new.'), [2.6, 'tag', 'p'], cap(5, 'فتحنا الحنفية أكتر، فالمستوى بيطلع.', 'Open the tap and the level rises.'), cap(8.8, 'والبالوعة هي الشفاء والوفاة. لما توسع، المستوى بينزل.', 'The drain is recovery and death. Widen it and the level falls.'), [9, 'tag', 'o']] },
    dur: { tab: ['مدة المرض', 'Duration'], end: 12, focus: false, ev: [cap(0, 'نفس الحنفية، نفس عدد الحالات الجديدة.', 'The same tap, the same new cases.'), cap(3.4, 'بس المرض صار يطوّل، فالناس بتطلع أبطأ.', 'But the disease lasts longer, so people leave more slowly.'), [3.8, 'tag', 'd'], cap(7, 'المستوى بيطلع مع إنه الـ incidence ما زاد.', 'The level climbs though incidence has not changed.'), cap(9.4, 'P = I × D، لما يكونوا ثابتين.', 'P = I × D, when both are steady.'), [9.4, 'tag', 'r']] } };
  S.def('preval', { dive: 'people', title: 'حوض الانتشار', order: ['flow', 'dur'], scenes, tags, paint });
})();
