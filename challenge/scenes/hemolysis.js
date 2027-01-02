/* مشهد «التحلل على blood agar» (2026-12-24)، لفصل موجبة غرام بالمايكرو (micro-data.js gpos 2): beta شفاف، alpha أخضر، gamma ولا إشي */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const COL = []; for (let k = 0; k < 3; k += 1) for (let i = 0; i < 6; i += 1) COL.push([k, 52 + k * 44 + [-9, 5, -3, 10, -10, 3][i], 40 + i * 10.5 + (k % 2) * 3]);
  function paint(g, s) {
    const t = s.t, gr = P.k(t, 0.8, 3.4), h = [P.k(t, 3.4, 5.6), P.k(t, 6.4, 8.4), 0]; P.stripes(g, 0, 132, '#1e2733', '#24303d', 6); P.blob(g, 96, 68, 84, 60, '#cbd5e1', '#475569', '#fff'); P.blob(g, 96, 68, 80, 56, '#8f1220', '#5b0a14', '#e25563'); P.blob(g, 96, 68, 74, 51, '#a5142a', '#a5142a', '#a5142a'); for (let i = 0; i < 70; i += 1) { const a = i * 2.4, r = Math.sqrt(i / 70); P.px(g, 96 + Math.cos(a) * r * 70, 68 + Math.sin(a) * r * 47, 2, 1, '#8f1220'); }
    P.rect(g, 73, 24, 1, 88, 'rgba(0,0,0,.25)'); P.rect(g, 118, 24, 1, 88, 'rgba(0,0,0,.25)');
    COL.forEach(([k, x, y]) => { const r = h[k]; if (k === 0 && r > 0) P.disc(g, Math.round(x), Math.round(y), Math.round(3 + r * 7), '#f6d9a8'); if (k === 1 && r > 0) P.disc(g, Math.round(x), Math.round(y), Math.round(3 + r * 5), '#5f7a2a'); });
    COL.forEach(([k, x, y]) => { if (gr > 0.05) P.blob(g, x, y, 1 + gr * 2.4, 1 + gr * 2.4, k === 1 ? '#d9e8b0' : '#fef3c7', '#78716c', '#fff'); });
    P.rect(g, 40, 18, 100, 2, 'rgba(255,255,255,.35)');
  }
  const tags = { b: T('Beta', 'شفاف كامل', 48, 60, 34, 24), a: T('Alpha', 'أخضر جزئي', 96, 54, 96, 16), c: T('Gamma', 'ولا إشي', 140, 62, 158, 24), p: T('S. pyogenes', 'beta', 52, 82, 40, 120), v: T('Viridans', 'alpha', 96, 86, 96, 122) };
  const scenes = { plate: { tab: ['الثلاث أنواع', 'Three types'], end: 13, focus: false, ev: [cap(0, 'مستعمرات Streptococcus بتنمو على blood agar.', 'Streptococcus colonies grow on blood agar.'), cap(3.4, 'Beta: التحلل كامل، وحوالين المستعمرة شفاف.', 'Beta: complete hemolysis, with a clear zone around the colony.'), [4, 'tag', 'b'], [4.6, 'tag', 'p'], cap(6.6, 'Alpha: التحلل جزئي، واللون أخضر.', 'Alpha: partial hemolysis, green.'), [7, 'tag', 'a'], [7.6, 'tag', 'v'], cap(9.8, 'Gamma: ما في تحلل، والآجار بيضل أحمر.', 'Gamma: no hemolysis; the agar stays red.'), [10, 'tag', 'c']] } };
  S.def('hemolysis', { dive: 'dish', title: 'التحلل على blood agar', order: ['plate'], scenes, tags, paint });
})();
