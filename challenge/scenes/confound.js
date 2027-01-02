/* مشهد «العامل المربك» (2026-12-24)، لفصل التحيّز (research-data.js bias 4): الكحول والجلطة OR = 2.26، وبعد الفصل حسب التدخين بيصير 1.0 */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  // drinkers: 8 smokers (6 ill) + 4 non (1 ill); others: 4 smokers (3 ill) + 8 non (2 ill), so inside each stratum the odds are equal
  const PPL = []; [[1, 1, 6, 2], [1, 0, 1, 3], [0, 1, 3, 1], [0, 0, 2, 6]].forEach(([d, sm, ill, ok]) => { for (let i = 0; i < ill + ok; i += 1) PPL.push({ d, sm, ill: i < ill, n: i }); });
  const A = { 1: 0, 0: 0 }; [3, 8, 0, 6, 10, 1, 9, 4, 7, 11, 2, 5].forEach((k) => { [1, 0].forEach((d) => { const L = PPL.filter((p) => p.d === d); L[k].a = [(d ? 18 : 108) + (A[d] % 6) * 12, 52 + Math.floor(A[d] / 6) * 26]; A[d] += 1; }); });
  PPL.forEach((p) => { p.b = [(p.d ? 14 : 106) + (p.n % 8) * 9.6 + 2, p.sm ? 46 : 90]; });
  function paint(g, s) {
    const t = s.t, q = P.k(t, 6, 8.4), sm = P.k(t, 4, 5); P.stripes(g, 0, 132, '#152536', '#1a2d41', 6);
    if (q < 0.5) { P.cell(g, 8, 26, 80, 60, '#3b2a14', '#f59e0b'); P.cell(g, 98, 26, 80, 60, '#1e3245', '#64748b'); } else { P.cell(g, 6, 20, 180, 32, '#2c2f36', '#cbd5e1'); P.cell(g, 6, 64, 180, 32, '#143524', '#34d399'); P.rect(g, 97, 22, 1, 28, 'rgba(255,255,255,.25)'); P.rect(g, 97, 66, 1, 28, 'rgba(255,255,255,.25)'); }
    PPL.forEach((p) => { const x = P.lerp(p.a[0], p.b[0], q), y = P.lerp(p.a[1], p.b[1], q); if (p.ill) P.glow(g, x, y - 5, 9, '239,68,68', 0.6); P.man(g, x, y, p.ill ? '#ef4444' : '#94a3b8'); if (p.sm && sm > 0.3) { P.rect(g, x - 1, y - 14, 4, 2, '#f8fafc'); P.px(g, x + 3, y - 14, 1, 2, '#f97316'); P.px(g, x + 3, y - 17 - (t * 3 + p.n) % 3, 1, 1, '#cbd5e1'); } });
    // the odds ratio on a scale from 1
    const v = P.lerp(2.26, 1, P.k(t, 8.6, 10.4)), X = (o) => 30 + (o - 0.5) * 62; P.rect(g, 24, 114, 146, 2, '#64748b'); P.rect(g, X(1), 106, 1, 16, '#e2e8f0'); P.txt(g, X(1), 126, '1.0', '#e2e8f0'); if (t > 1.6) { P.blob(g, X(v), 115, 5, 5, '#fde047', '#713f12'); P.txt(g, X(v) + 1, 104, v.toFixed(2), '#fde047'); } P.txt(g, 14, 115, 'OR', '#cbd5e1');
  }
  const tags = { d: T('بيشربوا كحول', 'Drinkers', 48, 30, 48, 14), n: T('ما بيشربوا', 'Non-drinkers', 138, 30, 138, 14), i: T('جلطة', 'Thrombosis', 54, 46, 96, 96), s: T('التدخين', 'The confounder', 60, 38, 96, 96), s1: T('مدخنين', 'Smokers', 98, 24, 98, 14), s2: T('مش مدخنين', 'Non-smokers', 76, 68, 76, 80) };
  const scenes = { strat: { tab: ['قبل وبعد الفصل', 'Crude & stratified'], end: 14, focus: false, ev: [cap(0, 'الجلطات (الأحمر) أكتر عند اللي بيشربوا كحول. الناس هون رسم توضيحي.', 'Thromboses (red) are commoner in drinkers. The people here are only an illustration.'), [0.4, 'tag', 'd'], [0.4, 'tag', 'n'], cap(2.4, 'لو تجاهلنا التدخين: OR = 2.26، كإنه الكحول هو السبب.', 'Ignoring smoking: OR = 2.26, as if alcohol were the cause.'), cap(4.2, 'بس شوف: اللي بيشربوا أغلبهم مدخنين كمان.', 'But look: most drinkers smoke too.'), [4.6, 'tag', 's'],
    cap(6.4, 'بنفصلهم: المدخنين لحال، ومش المدخنين لحال.', 'So we separate smokers from non-smokers.'), [8.2, 'tag', 's1'], [8.2, 'tag', 's2'], cap(9, 'بكل طبقة: OR = 1.0. الكحول ما إله علاقة.', 'Inside each stratum: OR = 1.0. Alcohol has no link.'), cap(11.6, 'التدخين كان confounder: مرتبط بالكحول وبالجلطة.', 'Smoking was the confounder: tied to both alcohol and thrombosis.')] } };
  S.def('confound', { dive: 'people', title: 'العامل المربك', order: ['strat'], scenes, tags, paint });
})();
