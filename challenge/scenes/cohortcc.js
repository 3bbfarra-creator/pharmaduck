/* مشهد «Cohort وcase-control» (2026-12-24)، لتصميم الدراسات (research-data.js design 4–5): نفس الناس على خط زمن: واحد لقدّام وواحد لورا */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const WHO = []; for (let i = 0; i < 12; i += 1) WHO.push({ ex: i < 6, ill: i < 4 || i === 6 });
  function paint(g, s) {
    const t = s.t, co = s.key === 'cohort'; P.stripes(g, 0, 132, '#152536', '#1a2d41', 6);
    P.rect(g, 14, 114, 164, 2, '#64748b'); for (let i = 0; i < 7; i += 1) P.rect(g, 14 + i * 27, 111, 1, 8, '#64748b'); const q = co ? P.k(t, 3, 8) : P.k(t, 3, 8), X = co ? P.lerp(50, 142, q) : P.lerp(142, 50, q);
    if (q > 0 && q < 1) { for (let i = 0; i < 3; i += 1) { const d = co ? 1 : -1, a = (t * 14 + i * 8) % 24; P.line(g, X + d * a - d * 3, 110, X + d * a, 114, '#fde047'); P.line(g, X + d * a - d * 3, 118, X + d * a, 114, '#fde047'); } } P.blob(g, X, 115, 5, 5, '#fde047', '#713f12'); P.txt(g, 28, 126, co ? '0' : '-10', '#94a3b8'); P.txt(g, 166, 126, co ? '10' : '0', '#94a3b8');
    // cohort: two exposure rows walk on, some fall ill. case-control: two outcome rows walk back, exposure is uncovered
    WHO.forEach((p, i) => { const row = co ? (p.ex ? 0 : 1) : (p.ill ? 0 : 1), list = WHO.filter((z) => (co ? z.ex === p.ex : z.ill === p.ill)), n = list.indexOf(p), y = 52 + row * 46, x = X + (n - (list.length - 1) / 2) * 13 - 1; let c;
      if (co) c = P.k(t, 5 + (i % 4) * 0.8, 5.6 + (i % 4) * 0.8) > 0.5 && p.ill ? '#ef4444' : p.ex ? '#f59e0b' : '#38bdf8'; else c = p.ill ? '#ef4444' : '#94a3b8'; if (co && c === '#ef4444') P.glow(g, x, y - 6, 10, '239,68,68', 0.5); P.man(g, x, y, c, { z: 2, w: q > 0 && q < 1 ? t * 9 + i : 0 });
      const seen = co ? p.ex : p.ex && t > 6.4 + n * 0.25; if (seen) { P.rect(g, x - 2, y - 24, 6, 2, '#f8fafc'); P.rect(g, x + 4, y - 24, 2, 2, '#f97316'); P.px(g, x + 5, y - 27 - (t * 3 + i) % 3, 1, 1, '#cbd5e1'); } });
    P.rect(g, 14, 62, 164, 1, 'rgba(255,255,255,.12)');
  }
  const tags = { e: T('Exposed', 'متعرّضين', 50, 38, 50, 14), u: T('Unexposed', 'مش متعرّضين', 50, 82, 50, 66), inc: T('Incidence', 'مين مرض؟', 136, 38, 136, 14), rr: T('Relative risk', '', 142, 82, 142, 66), ca: T('Cases', 'فيهم المرض', 142, 38, 142, 14), cn: T('Controls', 'بدون المرض', 142, 82, 142, 66), bk: T('مين كان متعرّض؟', 'Past exposure', 50, 28, 50, 14), or: T('Odds ratio', '', 50, 82, 50, 66) };
  const scenes = { cohort: { tab: ['Cohort: لقدّام', 'Cohort: forward'], end: 12, focus: false, ev: [cap(0, 'بنبلّش بناس خاليين من المرض: مجموعة متعرّضة ومجموعة لأ.', 'We start with people free of disease: one group exposed, one not.'), [0.5, 'tag', 'e'], [1.2, 'tag', 'u'], cap(3, 'بنلحقهم لقدّام مع الزمن.', 'We follow them forward in time.'), cap(6, 'وبنشوف مين بيمرض: incidence.', 'And see who falls ill: incidence.'), [8.2, 'tag', 'inc'], cap(8.8, 'التعرّض معروف قبل المرض، فبنحسب relative risk. بس طويلة، ومش للأمراض النادرة.', 'Exposure is known before disease, so we get relative risk. But it is long, and poor for rare diseases.'), [9, 'tag', 'rr']] },
    cc: { tab: ['Case-control: لورا', 'Case-control: back'], end: 12, focus: false, ev: [cap(0, 'هون بنبلّش من الآخر: ناس فيهم المرض وناس بدونه.', 'Here we start at the end: people with the disease and people without.'), [0.5, 'tag', 'ca'], [1.2, 'tag', 'cn'], cap(3, 'وبنرجع لورا بالزمن.', 'Then we go back in time.'), cap(6, 'وبنسأل: مين كان متعرّض؟', 'And ask: who had been exposed?'), [8.2, 'tag', 'bk'], cap(8.8, 'بنقارن بـ odds ratio. أرخص وأسرع وأنسب للأمراض النادرة، بس فيها recall bias.', 'We compare by odds ratio. Cheaper, faster, best for rare diseases, but prone to recall bias.'), [9, 'tag', 'or']] } };
  S.def('cohortcc', { dive: 'people', title: 'Cohort وcase-control', order: ['cohort', 'cc'], scenes, tags, paint });
})();
