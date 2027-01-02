/* مشهد «النقيلة» (2026-12-24)، لفصل الأورام 1 بالباثو (patho-data.js neo1 3): خلية بتترك الورم ← الدم ← الكبد */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const TR = [[46, 38], [54, 52], [62, 66], [142, 70], [150, 84], [156, 102]];
  const tum = (g, x, y, r = 5, c = '#8E5BD0') => { P.blob(g, x, y, r, r, c, '#3b1e66', '#e9d5ff'); P.blob(g, x, y, Math.max(1, r - 3), Math.max(1, r - 3), '#3b1e66', '#2e1065'); };
  function paint(g, s) {
    const t = s.t, k = P.k(t, 1.2, 7.4), [u, v] = P.along(TR, k); P.stripes(g, 0, 50, '#4a1d3c', '#532244', 6); P.tissue(g, 0, 86, 192, 46, { fill: '#c98a7a', edge: '#6b2f2a', nuc: '#7c2d4f' }); P.tissue(g, 118, 86, 74, 46, { fill: '#b5713a', edge: '#5c2c0c', nuc: '#7c2d12', cw: 12, ch: 9 });
    for (let i = 0; i < 9; i += 1) P.body(g, 98 + i * 11, 12 + (i % 3) * 13, 6, '#f2a7b5', '#9d4b6a', '#a855f7');
    P.vessel(g, 50, 86, t, { n: 10, v: 22 });
    if (t > 1.6 && t < 4.4) P.rect(g, 52, 50, 11, 4, '#7f1d1d'); if (t > 5.6) P.rect(g, 141, 82, 12, 4, '#7f1d1d');
    for (let i = 0; i < 17; i += 1) { const a = i * 2.4, r = 3 + i * 1.35; tum(g, 34 + Math.cos(a) * r, 22 + Math.sin(a) * r * 0.75 + Math.sin(t * 2 + i) * 0.5); }
    P.glow(g, u, v, 14, '196,160,255', 0.5); tum(g, u, v, 6, '#b98cf2');
    const n = Math.floor(P.lerp(0, 11, (t - 7.8) / 4)); for (let i = 0; i < n; i += 1) { const a = i * 2.4, r = 6 + i * 1.3; tum(g, 156 + Math.cos(a) * r, 106 + Math.sin(a) * r * 0.8, 5, '#b98cf2'); }
  }
  const at = (d) => (s) => P.along(TR, P.k(s.t, 1.2, 7.4))[d];
  const tags = { tu: T('الورم الأساسي', 'Primary tumor', 34, 22, 100, 20), out: T('بتخترق الجدار', 'Intravasation', at(0), at(1), 102, 34), bl: T('بالدم', 'Hematogenous', at(0), at(1), 60, 34), li: T('الكبد', 'Liver', 172, 118, 160, 42), me: T('Metastasis', 'ورم تاني', 156, 104, 104, 44) };
  const scenes = { blood: { tab: ['طريق الدم', 'Hematogenous'], end: 13, focus: false, ev: [cap(0, 'الورم الخبيث بيغزو اللي حواليه.', 'A malignant tumor invades its surroundings.'), [0.3, 'tag', 'tu'], cap(1.6, 'خلية بتترك الورم وبتخترق جدار الوعاء.', 'One cell leaves and breaks through a vessel wall.'), [2, 'tag', 'out'],
    cap(3.6, 'بتمشي مع الدم. هاد الطريق أشيع للـ sarcoma، والـ carcinoma أكتر باللمف.', 'It travels in blood: commoner for sarcoma; carcinoma prefers lymph.'), [3.8, 'tag', 'bl'],
    cap(6.4, 'بتطلع وبتستقر بالكبد. الكبد والرئة أكتر أعضاء بتستقبل.', 'It exits into the liver. Liver and lung receive the most.'), [6.6, 'tag', 'li'],
    cap(8.8, 'بتنقسم وبتعمل ورم تاني: metastasis، أقوى دليل على الخباثة.', 'It divides into a second tumor: metastasis, the surest sign of malignancy.'), [9.2, 'tag', 'me']] } };
  S.def('metastasis', { dive: 'body:liver', figure: true, title: 'النقيلة', order: ['blood'], scenes, tags, paint });
})();
