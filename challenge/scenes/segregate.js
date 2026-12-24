/* مشهد «انفصال الحبيبات» (2026-12-24)، لفصل الخلط (ceutics3-data.js mix 11): مع الاهتزاز، الصغيرة بتنزل بين الكبيرة */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const big = [], sm = []; for (let r = 0; r < 4; r += 1) for (let i = 0; i < 7; i += 1) big.push([54 + i * 14 + (r % 2) * 5, 36 + r * 22, 54 + i * 14 + (r % 2) * 4, 34 + r * 13]); for (let i = 0; i < 78; i += 1) sm.push([49 + (i * 41) % 95, 27 + (i * 29) % 88, 48 + (i % 16) * 6.2, 117 - Math.floor(i / 16) * 6.5]);
  function paint(g, s) {
    const t = s.t, same = s.key === 'same', p = same ? 0 : P.k(t, 2, 8), on = t > 2 && t < 8, sh = on ? Math.round(Math.sin(t * 34) * 2) : 0, j = (i) => (on ? Math.sin(t * 23 + i * 2) * 1.2 : 0); P.stripes(g, 0, 132, '#123a42', '#15424b', 6);
    P.rect(g, 38 + sh, 12, 5, 113, '#cfe5da'); P.rect(g, 150 + sh, 12, 5, 113, '#cfe5da'); P.rect(g, 38 + sh, 121, 117, 5, '#cfe5da'); P.rect(g, 43 + sh, 12, 107, 109, 'rgba(255,255,255,.04)');
    if (same) { for (let i = 0; i < 77; i += 1) { const r = Math.floor(i / 11), x = 49 + (i % 11) * 9.4 + (r % 2) * 2, y = 115 - r * 10.5; P.blob(g, x + sh + j(i), y + j(i + 3), 4, 4, (i * 7) % 5 < 2 ? '#fb923c' : '#a3e635', '#1c1917', '#fff'); } } else { big.forEach((b, i) => P.blob(g, P.lerp(b[0], b[2], p) + sh + j(i), P.lerp(b[1], b[3], p) + j(i + 3), 7, 7, '#a3e635', '#3f6212', '#ecfccb')); sm.forEach((b, i) => P.blob(g, P.lerp(b[0], b[2], p) + sh + j(i), P.lerp(b[1], b[3], p) + j(i + 5), 2, 2, '#fb923c', '#7c2d12')); }
    if (on) for (const x of [30, 163]) for (let i = 0; i < 3; i += 1) P.line(g, x + sh - 3, 40 + i * 24, x + sh + 3, 44 + i * 24, '#fde68a');
  }
  const tags = { b: T('حبيبات كبيرة', 'Coarse', 68, 58, 22, 40), m: T('حبيبات صغيرة', 'Fine', 120, 60, 172, 40), g: T('فراغات', 'Gaps', 96, 72, 172, 84), se: T('Segregation', 'انفصال', 96, 110, 20, 92), ok: T('متقاربة بالحجم', 'Similar sizes', 96, 70, 96, 30), hm: T('ضلّ متجانس', 'Still uniform', 96, 86, 172, 74) };
  const scenes = { shake: { tab: ['أحجام مختلفة', 'Mixed sizes'], end: 11.5, focus: false, ev: [cap(0, 'خليط متجانس: حبيبات كبيرة وصغيرة موزّعة بالتساوي.', 'A uniform mix: coarse and fine particles evenly spread.'), [0.3, 'tag', 'b'], [0.3, 'tag', 'm'], cap(2.4, 'مع الاهتزاز، الصغيرة بتسقط بالفراغات بين الكبيرة.', 'With shaking, the fines fall through the gaps between the coarse ones.'), [3.4, 'tag', 'g'], cap(7, 'صار segregation: الصغيرة تحت والكبيرة فوق، فالجرعة مش موحّدة.', 'Segregation: fines below, coarse on top, so doses are uneven.'), [7.6, 'tag', 'se'], cap(9.6, 'وزيادة وقت الخلط كمان بتعمل انفصال.', 'Mixing for too long also causes it.')] },
    same: { tab: ['أحجام متقاربة', 'Similar sizes'], end: 10, focus: false, ev: [cap(0, 'الحل: أحجام متقاربة وكثافة متساوية.', 'The fix: similar sizes and equal densities.'), [0.4, 'tag', 'ok'], cap(2.4, 'نفس الاهتزاز، بس ما في فراغات تسقط فيها.', 'The same shaking, but nothing small enough to fall through.'), cap(7, 'فالخليط بيضل متجانس.', 'So the mix stays uniform.'), [7.2, 'tag', 'hm']] } };
  S.def('segregate', { dive: 'flask', title: 'انفصال الحبيبات', order: ['shake', 'same'], scenes, tags, paint });
})();
