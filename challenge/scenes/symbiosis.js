/* مشهد «العلاقات الميكروبية» (2026-12-24)، لفصل البيئة بالمايكرو (micro-data.js ecology 1): تبادل، واحد مستفيد بس، وواحد بيضر التاني */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function paint(g, s) {
    const t = s.t, m = s.key, sick = m === 'par' ? P.k(t, 3.5, 9) : 0, up = m === 'par' ? P.k(t, 3, 9) * 0.35 : P.k(t, 3, 9) * 0.22, grow2 = m === 'mut' ? up : m === 'com' ? 0 : -sick * 0.3; P.stripes(g, 0, 132, '#123038', '#163a44', 6); P.specks(g, t, 'rgba(134,239,172,.35)', 24, 3);
    const ay = 68 + Math.sin(t * 1.2) * 2, by = 68 + Math.cos(t * 1.1) * 2, A = 1 + up, B = 1 + grow2;
    if (up > 0.05) P.glow(g, 52, ay, 40, '134,239,172', up); if (m === 'mut' && up > 0.05) P.glow(g, 140, by, 40, '147,197,253', up);
    P.blob(g, 52, ay, 24 * A, 20 * A, '#4ade80', '#14532d', '#dcfce7'); P.blob(g, 47, ay + 3, 8, 7, '#16a34a', '#14532d'); for (let i = 0; i < 9; i += 1) { const a = i * 0.7 + 0.4; P.line(g, 52 + Math.cos(a) * 24 * A, ay + Math.sin(a) * 20 * A, 52 + Math.cos(a + Math.sin(t * 3 + i) * 0.1) * 31 * A, ay + Math.sin(a) * 27 * A, '#86efac'); }
    const bc = P.mix('#60a5fa', '#64748b', sick); P.blob(g, 140, by, 24 * B, 20 * B, bc, '#1e3a8a', sick > 0.5 ? '#cbd5e1' : '#dbeafe'); P.blob(g, 144, by + 3, 8 * B, 7 * B, P.mix('#2563eb', '#334155', sick), '#1e3a8a'); if (sick > 0.3) for (let i = 0; i < 3; i += 1) P.line(g, 128 + i * 9, by - 10 + i * 4, 133 + i * 9, by - 4 + i * 4, '#0f172a');
    // what passes between them
    if (t > 1.6) for (let i = 0; i < 5; i += 1) { const k = ((t - 1.6) * 0.42 + i / 5) % 1; if (k > (t - 1.6) * 0.42) continue; if (sick < 0.92) P.mol(g, P.lerp(116, 76, k), 60 + Math.sin(k * 6 + i) * 3, '#fbbf24', { r: 3 }); if (m === 'mut') P.mol(g, P.lerp(76, 116, k), 78 + Math.sin(k * 6 + i) * 3, '#f472b6', { r: 3 }); if (m === 'par') P.mol(g, P.lerp(76, 118, k), 80 + Math.cos(k * 6 + i) * 3, '#ef4444'); }
    if (t > 4) { P.txt(g, 52, 24, '+', '#86efac', 3); P.txt(g, 140, 24, m === 'mut' ? '+' : m === 'com' ? '0' : '-', m === 'mut' ? '#93c5fd' : m === 'com' ? '#cbd5e1' : '#fca5a5', 3); }
  }
  const tags = { a: T('بيستفيد', 'Benefits', 44, 84, 44, 120), b: T('بيستفيد', 'Benefits', 146, 84, 146, 120), n: T('ما بيتأثر', 'Not affected', 146, 84, 146, 120), h: T('بيتضرر', 'Harmed', 146, 82, 146, 120), f: T('غذاء', 'Nutrients', 96, 60, 96, 40) };
  const scenes = { mut: { tab: ['Mutualism', '+ / +'], end: 9.5, focus: false, ev: [cap(0, 'ميكروبين عايشين قريب من بعض.', 'Two microbes living close together.'), cap(1.8, 'كل واحد بيعطي التاني إشي محتاجه.', 'Each gives the other something it needs.'), [2.6, 'tag', 'f'], cap(5, 'الاثنين بيستفيدوا: mutualism.', 'Both benefit: mutualism.'), [5, 'tag', 'a'], [5, 'tag', 'b']] },
    com: { tab: ['Commensalism', '+ / 0'], end: 9.5, focus: false, ev: [cap(0, 'هون التبادل من جهة وحدة.', 'Here it goes one way only.'), [2.6, 'tag', 'f'], cap(4.6, 'الأول بيستفيد، والتاني ما بيتأثر: commensalism.', 'The first benefits, the second is unaffected: commensalism.'), [4.8, 'tag', 'a'], [4.8, 'tag', 'n']] },
    par: { tab: ['Parasitism', '+ / −'], end: 10.5, focus: false, ev: [cap(0, 'واحد بياخد من التاني وبيأذيه.', 'One takes from the other and hurts it.'), [2.6, 'tag', 'f'], cap(5, 'الأول بيستفيد، والتاني بيتضرر: parasitism.', 'The first benefits, the second is harmed: parasitism.'), [5.2, 'tag', 'a'], [5.2, 'tag', 'h']] } };
  S.def('symbiosis', { dive: 'dish', title: 'العلاقات الميكروبية', order: ['mut', 'com', 'par'], scenes, tags, paint });
})();
