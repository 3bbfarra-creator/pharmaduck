/* مشهد «قواعد المراهم» (2026-12-24)، لفصل المستحضرات نصف الصلبة (ceutics-data.js semi 2): الـ hydrocarbon بتحبس ماء الجلد، والـ o/w بتنغسل */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function paint(g, s) {
    const t = s.t, oil = s.key === 'oil', put = P.k(t, 0.6, 2.4), wash = t > 7.4, gone = oil ? 0 : P.k(t, 8, 10.6); P.stripes(g, 0, 60, '#16303a', '#1a3843', 6);
    P.grad(g, 0, 60, 192, 132, '#e8a88a', '#a35f48'); for (let i = 0; i < 16; i += 1) P.cell(g, i * 13 - 4 + (i % 2) * 2, 58, 13, 5, '#f7cbb2', '#a35f48'); for (let r = 0; r < 3; r += 1) for (let i = 0; i < 13; i += 1) P.cell(g, i * 16 - r * 6, 66 + r * 13, 15, 12, P.mix('#efb397', '#d88f72', r / 3), '#9a573f', '#8b4a5e'); P.grad(g, 0, 106, 192, 132, '#b8685a', '#8f4a41'); P.vessel(g, 114, 130, t, { n: 6, v: 12 });
    // the layer
    const W = 192 * put, h = 14; for (let x = 0; x < W; x += 4) { const wv = Math.round(Math.sin(x * 0.12 + t * 0.6)); if (((x * 7) % 192) / 192 < gone) continue; P.rect(g, x, 57 - h + wv, 4, h - wv + 1, oil ? '#fde68a' : '#f8fafc'); P.rect(g, x, 57 - h + wv, 4, 1, '#fff'); if (!oil && x % 12 === 0) P.blob(g, x + 2, 50, 3, 3, '#fcd34d', '#b45309'); if (oil && x % 20 === 0) P.rect(g, x, 52, 7, 1, 'rgba(180,83,9,.35)'); }
    // water from the skin: under oil it stays, under o/w it gets through
    for (let i = 0; i < 12; i += 1) { const k = (t * 0.32 + i / 12) % 1, x = 12 + i * 15 + Math.sin(i + t) * 2, top = put < 0.8 ? 6 : oil ? 63 : 8; const y = P.lerp(104, top, k); P.mol(g, x, y, '#7dd3fc'); }
    if (oil && t > 3) { const q = P.k(t, 3, 6.6); for (let i = 0; i < Math.round(22 * q); i += 1) P.blob(g, 5 + i * 8.7, 64 + (i * 5) % 9, 3, 3, '#38bdf8', '#075985', '#e0f2fe'); }
    if (wash) for (let i = 0; i < 26; i += 1) { const k = (t * 1.3 + i * 0.137) % 1, x = (i * 23 + 8) % 190; const y = P.lerp(-4, oil ? 42 : 54, k); P.rect(g, x, y, 1, 4, '#bae6fd'); if (oil && k > 0.85) P.blob(g, x + 3, 40, 2, 2, '#38bdf8', '#075985'); } if (wash && !oil) for (let i = 0; i < 12; i += 1) { const k = (t * 0.6 + i / 12) % 1; P.blob(g, (i * 16 + k * 40) % 192, 52 - Math.sin(k * 3) * 4, 3, 2, '#e2e8f0', '#94a3b8'); }
  }
  const tags = { l: T('Paraffin', 'قاعدة hydrocarbon', 60, 50, 60, 30), oc: T('ماء محبوس', 'Occlusive', 120, 66, 146, 28), wa: T('الماء بيتزحلق', 'Hard to wash off', 110, 42, 116, 26), ow: T('كريم o/w', 'زيت جوّا ماء', 60, 50, 60, 30), ev: T('الماء بيعبر', 'Not occlusive', 117, 30, 146, 24), cl: T('انغسلت', 'Washed off', 96, 56, 96, 30) };
  const scenes = { oil: { tab: ['Hydrocarbon', 'Hydrocarbon'], end: 12, focus: false, ev: [cap(0, 'قاعدة hydrocarbon من البارافينات: دهنية وما فيها ماء.', 'A hydrocarbon base of paraffins: oily, no water.'), [1.6, 'tag', 'l'], cap(4, 'بتسكّر على الجلد فماءه بيضل جوّا: occlusive وemollient.', 'It seals the skin and keeps its water in: occlusive and emollient.'), [4.4, 'tag', 'oc'], cap(7.6, 'بس صعبة الغسل.', 'But it is hard to wash off.'), [8, 'tag', 'wa']] },
    ow: { tab: ['o/w', 'Water-miscible'], end: 12, focus: false, ev: [cap(0, 'قاعدة water-miscible بتعمل o/w: قطرات زيت جوّا ماء.', 'A water-miscible base makes o/w: oil droplets in water.'), [1.6, 'tag', 'ow'], cap(4, 'مش occlusive، وبتستوعب ماء كتير وإفرازات الجروح.', 'It is not occlusive, and takes up much water and wound fluid.'), [4.4, 'tag', 'ev'], cap(7.6, 'وبتنغسل بسهولة عن الجلد والأواعي.', 'And it washes easily off skin and clothes.'), [10, 'tag', 'cl']] } };
  S.def('ointbase', { dive: 'flask', title: 'قواعد المراهم', order: ['oil', 'ow'], scenes, tags, paint });
})();
