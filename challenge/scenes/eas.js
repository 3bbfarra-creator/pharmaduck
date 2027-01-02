/* مشهد «الاستبدال العطري» (2026-12-24)، لفصل المركبات العطرية (organic2-notes.js 6/5): E⁺ بيهاجم ← arenium ion ← H⁺ بيطلع والحلقة بترجع عطرية */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const V = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 6 + i * Math.PI / 3; return [82 + Math.cos(a) * 32, 72 + Math.sin(a) * 32]; });
  const E = [[0, 176, 12], [0.8, 176, 12], [3.6, 126, 28]], H = [[0, 130, 44], [3.4, 130, 44], [4.4, 142, 58], [7, 142, 58], [9, 180, 104]];
  function paint(g, s) {
    const t = s.t, ar = t > 3.6 && t < 7.6, f = ar ? 0 : 1; P.stripes(g, 0, 132, '#0f2b36', '#13333f', 6);
    P.glow(g, 82, 72, 46, ar ? '251,146,60' : '74,222,128', 0.3 + 0.08 * Math.sin(t * 3));
    V.forEach(([x, y], i) => { const [u, v] = V[(i + 1) % 6]; P.bond(g, x, y, u, v, 1); });
    // the π cloud: a full circle, or five sixths of it while the ring carries the charge
    for (let a = 0; a < 360; a += 5) { const q = (a + 30) % 360; if (!f && (q < 34 || q > 326)) continue; const r = a * Math.PI / 180; P.px(g, 82 + Math.cos(r) * 18, 72 + Math.sin(r) * 18, 2, 2, ar ? '#fdba74' : '#86efac'); }
    for (let i = 0; i < 6; i += 1) { const a = t * 1.6 + i * 1.047; if (!ar || i < 4) P.mol(g, 82 + Math.cos(a) * 18, 72 + Math.sin(a) * 18, '#fef08a'); }
    if (ar) { P.txt(g, 82, 72, '+', '#dbeafe', 3); }
    const h = P.key(t, H), e = P.key(t, E); if (t < 7.4) P.bond(g, V[0][0], V[0][1], h[0], h[1]); if (t > 3.5) P.bond(g, V[0][0], V[0][1], e[0], e[1]); if (t > 2 && t < 3.6) P.arrow(g, 96, 58, 126, 36, P.k(t, 2.2, 3.3), -10); if (t > 6.2 && t < 7.6) P.arrow(g, 126, 60, 98, 66, P.k(t, 6.4, 7.3), 8);
    V.forEach(([x, y]) => P.atom(g, x, y, 'C', 7)); P.atom(g, h[0], h[1], 'H', 5); P.atom(g, e[0], e[1], 'E', 8); if (t < 3.6) { P.glow(g, e[0] + 11, e[1] - 7, 8, '96,165,250', 0.7); P.txt(g, e[0] + 11, e[1] - 7, '+'); } if (t > 7.6) { P.glow(g, h[0] + 8, h[1] - 7, 8, '96,165,250', 0.7); P.txt(g, h[0] + 8, h[1] - 7, '+'); }
  }
  const tags = { pi: T('غيمة π', 'π electrons', 68, 62, 32, 24), e: T('Electrophile', 'Br⁺ أو NO₂⁺', (s) => P.key(s.t, E)[0], (s) => P.key(s.t, E)[1], 126, 16), ar: T('Arenium ion', 'مش عطرية', 74, 80, 34, 24), h: T('H⁺', 'طلع', (s) => P.key(s.t, H)[0], (s) => P.key(s.t, H)[1], 166, 74), ok: T('رجعت عطرية', 'Aromatic again', 74, 62, 34, 24) };
  const scenes = { eas: { tab: ['EAS', 'EAS'], end: 11.5, focus: false, ev: [cap(0, 'حلقة البنزين غنية بإلكترونات π.', 'The benzene ring is rich in π electrons.'), [0.3, 'tag', 'pi'], cap(2, 'الإلكتروفيل بيهاجم الغيمة. هاي الخطوة البطيئة.', 'The electrophile attacks the cloud. This is the slow step.'), [2.4, 'tag', 'e'], cap(4.4, 'بيطلع arenium ion: شحنة موجبة موزّعة والحلقة فقدت عطريتها.', 'An arenium ion forms: the charge is spread and aromaticity is lost.'), [4.6, 'tag', 'ar'],
    cap(7, 'H⁺ بيطلع وإلكتروناته بترجع للحلقة.', 'H⁺ leaves, and its electrons return to the ring.'), [8, 'tag', 'h'], cap(9.2, 'فالنتيجة استبدال: E مكان H، والحلقة رجعت عطرية.', 'The result is substitution: E in place of H, ring aromatic again.'), [9.4, 'tag', 'ok']] } };
  S.def('eas', { dive: 'flask', title: 'الاستبدال العطري', order: ['eas'], scenes, tags, paint });
})();
