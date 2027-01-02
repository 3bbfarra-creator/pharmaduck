/* مشهد «سرفاكتانت الرئة» (2026-12-24)، لفصل الدهون (biochem-data.js lipid 8): معه الحويصلة بتضل مفتوحة، وبدونه بتنطبق (RDS) */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const CY = 74;
  const rad = (s) => { const b = Math.sin(s.t * 1.5 - 1.5); return s.key === 'with' ? 36 + b * 5 : Math.max(9, P.lerp(36, 9, P.k(s.t, 3, 8.4)) + b * P.lerp(5, 1.5, P.k(s.t, 3, 8))); };
  function paint(g, s) {
    const t = s.t, w = s.key === 'with', r = rad(s); P.stripes(g, 0, 132, '#4b2036', '#55263e', 6);
    for (let a = 0; a < 6.28; a += 0.24) P.rbc(g, 96 + Math.cos(a + t * 0.15) * (r + 21), CY + Math.sin(a + t * 0.15) * (r + 17), 3);
    P.rect(g, 87, 0, 19, CY - r + 6, '#9d4b6a'); P.blob(g, 96, CY, r + 9, r + 8, '#f9a8c0', '#9d4b6a'); for (let i = 0; i < 12; i += 1) { const a = i * 0.524; P.blob(g, 96 + Math.cos(a) * (r + 5), CY + Math.sin(a) * (r + 4), 3, 2, '#a855f7', '#6b21a8'); }
    P.rect(g, 89, 0, 15, CY - r + 8, '#f9a8c0'); P.blob(g, 96, CY, r + 1, r, '#7dd3fc', '#0369a1', '#e0f2fe'); P.blob(g, 96, CY, r - 3, Math.max(2, r - 4), '#e0f2fe', '#bae6fd'); P.rect(g, 91, 0, 11, CY - r + 10, '#e0f2fe');
    for (let i = 0; i < 5; i += 1) { const k = (t * 0.3 + i / 5) % 1; P.px(g, 93 + (i * 3) % 7, P.lerp(0, CY - r + 14, k), 2, 2, '#38bdf8'); }
    // the lining: with surfactant between the water molecules, without it water pulls inward
    if (w) for (let i = 0; i < 26; i += 1) { const a = -1.3 + i * 0.226, c = Math.cos(a), d = Math.sin(a), k = P.k(t, 1.6 + (i % 5) * 0.15, 3.4); if (a > 4.4) break; P.line(g, 96 + c * (r - 4), CY + d * (r - 5), 96 + c * (r - 4 - 6 * k), CY + d * (r - 5 - 6 * k), '#fde047'); P.blob(g, 96 + c * (r - 2), CY + d * (r - 3), 2, 2, k > 0.3 ? '#facc15' : '#7dd3fc', '#a16207'); }
    else for (let i = 0; i < 8; i += 1) { const a = i * 0.785 + 0.3, q = 0.5 + 0.5 * Math.sin(t * 3), L = 5 + q * 4; if (r > 14) { const c = Math.cos(a), d = Math.sin(a); P.line(g, 96 + c * (r - 5), CY + d * (r - 6), 96 + c * (r - 5 - L), CY + d * (r - 6 - L), '#ef4444', 2); P.blob(g, 96 + c * (r - 5 - L), CY + d * (r - 6 - L), 2, 2, '#ef4444', '#7f1d1d'); } }
  }
  const tags = { al: T('حويصلة هوائية', 'Alveolus', 66, 74, 30, 24), su: T('Surfactant', 'Dipalmitoyl lecithin', 126, 62, 160, 26), ok: T('بتضل مفتوحة', 'Stays open', 96, 78, 154, 118), ts: T('توتر سطحي عالي', 'High surface tension', 118, 66, 158, 26), co: T('انطبقت', 'Collapsed', 96, 78, 152, 104), rds: T('RDS', 'أكتر إشي بالخدّج', 90, 66, 34, 104) };
  const scenes = {
    with: { tab: ['مع surfactant', 'With surfactant'], end: 11, focus: false, ev: [cap(0, 'الحويصلة من جوّا عليها طبقة ماء، والماء بيشد على بعضه.', 'A film of water lines the alveolus, and water pulls on itself.'), [0.3, 'tag', 'al'], cap(2, 'الـ surfactant بيقعد على السطح وبيقلّل التوتر السطحي.', 'Surfactant sits on the surface and lowers surface tension.'), [2.6, 'tag', 'su'], cap(6, 'فالحويصلة بتضل مفتوحة حتى مع الزفير.', 'So the alveolus stays open, even breathing out.'), [6.2, 'tag', 'ok']] },
    without: { tab: ['بدون surfactant', 'Without it'], end: 12, focus: false, ev: [cap(0, 'هون ناقص الـ dipalmitoyl lecithin.', 'Here dipalmitoyl lecithin is missing.'), [0.3, 'tag', 'al'], cap(2.4, 'توتر الماء بيشد الجدار لجوّا.', 'Water tension pulls the wall inward.'), [2.6, 'tag', 'ts'], cap(6.4, 'فالحويصلة بتنطبق.', 'The alveolus collapses.'), [7.4, 'tag', 'co'], cap(9, 'هاي متلازمة الضائقة التنفسية RDS، لأن رئة الخدّج ما بتصنع كفاية.', 'This is RDS: a preterm lung does not make enough.'), [9.2, 'tag', 'rds']] },
  };
  S.def('surfactant', { dive: 'body:lung', figure: true, title: 'سرفاكتانت الرئة', order: ['with', 'without'], scenes, tags, paint });
})();
