/* مشهد «MacConkey» (2026-12-24)، لفصل سالبة غرام بالمايكرو (micro-data.js gneg 1): اللي بيخمّر lactose بيتلوّن، واللي ما بيخمّره بيضل باهت */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const PT = []; for (let i = 0; i < 9; i += 1) PT.push([Math.cos(i * 2.4) * Math.sqrt(i + 0.6) * 9.5, Math.sin(i * 2.4) * Math.sqrt(i + 0.6) * 11]);
  function paint(g, s) {
    const t = s.t, gr = P.k(t, 0.8, 3.6), c = P.k(t, 4.8, 8); P.stripes(g, 0, 132, '#1e2733', '#24303d', 6); P.blob(g, 96, 68, 84, 60, '#cbd5e1', '#475569', '#fff'); P.blob(g, 96, 68, 80, 56, '#c98a92', '#8a4a55', '#f7d5da'); P.blob(g, 96, 68, 74, 51, '#d69aa2', '#d69aa2', '#d69aa2'); P.rect(g, 95, 18, 2, 100, '#8a4a55');
    PT.forEach(([dx, dy], i) => { const r = 1 + gr * (3 + (i % 3)); if (c > 0.1) P.glow(g, 58 + dx, 68 + dy, r + 6, '190,24,93', c * 0.6); P.blob(g, 58 + dx, 68 + dy, r, r, P.mix('#ede3d0', '#be185d', c), P.mix('#8b7f6a', '#500724', c), '#fff'); P.blob(g, 134 + dx, 68 + dy, r, r, '#ede3d0', '#8b7f6a', '#fff'); });
    // lactose is taken in on the left only
    if (t > 3 && t < 8.4) for (let i = 0; i < 9; i += 1) { const k = (t * 0.6 + i / 9) % 1, q = PT[i]; P.mol(g, P.lerp(26 + i * 7, 58 + q[0], k), P.lerp(i % 2 ? 24 : 112, 68 + q[1], k), '#38bdf8'); P.mol(g, 104 + (i * 23) % 62, 38 + (i * 31 + t * 4) % 62, '#38bdf8'); }
  }
  const tags = { l: T('Lactose', 'سكر بالآجار', 36, 34, 42, 18), f: T('بيخمّر', 'Lactose fermenter', 58, 68, 34, 112), n: T('ما بيخمّر', 'Non-fermenter', 134, 68, 158, 112), e: T('E. coli', 'Klebsiella, Enterobacter', 60, 52, 48, 18), sa: T('Salmonella', 'Shigella, Proteus', 134, 52, 146, 18) };
  const scenes = { plate: { tab: ['مين بيخمّر lactose؟', 'Who ferments?'], end: 13, focus: false, ev: [cap(0, 'نوعين من العائلة المعوية على MacConkey. بالبداية بيتشابهوا.', 'Two kinds of Enterobacteriaceae on MacConkey. At first they look alike.'), cap(3, 'بالآجار في lactose.', 'The agar holds lactose.'), [3.2, 'tag', 'l'], cap(5.2, 'اللي بيخمّره مستعمراته بتتلوّن.', 'Those that ferment it turn coloured.'), [5.6, 'tag', 'f'], [8.6, 'tag', 'e'], cap(8.4, 'هدول coliforms: E. coli وKlebsiella وEnterobacter.', 'These are the coliforms: E. coli, Klebsiella, Enterobacter.'), [5.6, 'tag', 'n'],
    cap(10.6, 'واللي ما بيخمّره بيضل باهت: Salmonella وShigella وProteus.', 'Those that do not stay pale: Salmonella, Shigella, Proteus.'), [10.8, 'tag', 'sa']] } };
  S.def('macconkey', { dive: 'dish', title: 'MacConkey', order: ['plate'], scenes, tags, paint });
})();
