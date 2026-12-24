/* مشهد «α وβ وPower» (2026-12-24)، لفصل الإحصاء (research-data.js stats 3): منحنيين بيبعدوا عن بعض ومنطقة الخطأ بتصغر */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const W = 15, bell = (x, m) => Math.exp(-(((x - m) / W) ** 2) / 2), CUT = 62 + 1.645 * W;
  function paint(g, s) {
    const t = s.t, m1 = P.lerp(92, 134, P.k(t, 7.6, 11)), base = 102, a = P.k(t, 1.6, 2.6), b = P.k(t, 4, 5), pw = P.k(t, 6, 7); P.stripes(g, 0, 132, '#12232f', '#162a38', 6);
    for (let x = 10; x < 184; x += 1) { const h0 = bell(x, 62) * 70, h1 = bell(x, m1) * 70; if (x >= CUT && h1 > 0.6) { g.globalAlpha = 0.55 * pw; P.rect(g, x, base - h1, 1, h1, '#34d399'); } if (x < CUT && h1 > 0.6) { g.globalAlpha = 0.85 * b; P.rect(g, x, base - h1, 1, h1, '#f59e0b'); } if (x >= CUT && h0 > 0.6) { g.globalAlpha = a; P.rect(g, x, base - h0, 1, h0, '#ef4444'); } g.globalAlpha = 1; }
    P.plot(g, 10, 184, (x) => base - bell(x, 62) * 70, '#7dd3fc', 2); P.plot(g, 10, 184, (x) => base - bell(x, m1) * 70, '#fbbf24', 2); P.rect(g, 10, base, 174, 1, '#94a3b8'); for (let y = 22; y < base; y += 4) P.rect(g, CUT, y, 1, 2, '#fff');
    P.txt(g, 62, 26, 'H0', '#7dd3fc'); P.txt(g, m1, 26, 'H1', '#fbbf24');
    const z = (m1 - CUT) / W, power = 1 / (1 + Math.exp(-1.702 * z)); P.rect(g, 40, 116, 112, 8, '#0b1f26'); P.rect(g, 40, 116, 112 * power, 8, '#34d399'); P.rect(g, 40 + 112 * power, 116, 112 * (1 - power), 8, '#f59e0b'); P.txt(g, 26, 120, '1-β', '#34d399'); P.txt(g, 162, 120, 'β', '#f59e0b');
  }
  const tags = { h0: T('H0: ما في فرق', 'Null', 50, 52, 30, 20), a: T('α', 'نرفضه وهو صح', 91, 98, 150, 78), b: T('β', 'نقبله وهو غلط', 80, 92, 30, 82), p: T('Power', '1 − β', (s) => 0, 60, 158, 44), c: T('الحد', 'Cut-off', 87, 26, 87, 14) };
  tags.p = T('Power', '1 − β', 100, 70, 158, 46);
  const scenes = { err: { tab: ['منطقة الخطأ', 'The errors'], end: 14, focus: false, ev: [cap(0, 'المنحنى الأزرق: النتائج لو H0 صح، يعني ما في فرق.', 'Blue: the results if H0 is true, no difference.'), [0.4, 'tag', 'h0'], cap(1.8, 'α: نرفض H0 وهو صح، false positive. لهيك بنحط حد، مثلاً 0.05.', 'α: rejecting a true H0, a false positive. So we set a limit, say 0.05.'), [2.2, 'tag', 'a'], cap(4.4, 'β: نقبل H0 وهو غلط، يعني الفرق موجود وما شفناه.', 'β: accepting a false H0; the difference is there and we miss it.'), [4.8, 'tag', 'b'],
    cap(6.4, 'واللي ضل هو الـ power = 1 − β.', 'What is left is the power, 1 − β.'), [6.6, 'tag', 'p'], cap(8, 'كل ما المنحنيين بعدوا عن بعض، منطقة β بتصغر والـ power بيزيد.', 'The further apart the curves, the smaller β and the greater the power.'), cap(11.6, 'بس الدلالة الإحصائية مش دايماً دلالة سريرية.', 'But statistical significance is not always clinical significance.')] } };
  S.def('hypotest', { dive: 'people', title: 'α وβ وPower', order: ['err'], scenes, tags, paint });
})();
