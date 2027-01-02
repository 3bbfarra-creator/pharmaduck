/* مشهد «مسار العدوى» (2026-12-24)، لفصل العدوى بالمايكرو (micro-data.js infect 2): من incubation لـ convalescent، والمريض بيتغيّر مع المنحنى */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const ST = [0, 3, 6, 9.4, 13], sev = (t) => (t < 3 ? 0.04 : t < 6 ? P.lerp(0.04, 0.34, P.k(t, 3, 6)) : t < 7.6 ? P.lerp(0.34, 1, P.k(t, 6, 7.6)) : t < 9.4 ? P.lerp(1, 0.86, P.k(t, 7.6, 9.4)) : P.lerp(0.86, 0.05, P.k(t, 9.4, 12.6)));
  function paint(g, s) {
    const t = s.t, v = sev(t), X = (u) => 78 + u / 13 * 106; P.stripes(g, 0, 132, '#1f2a3d', '#253349', 6);
    // the patient
    const jx = v > 0.6 ? Math.sin(t * 20) * 0.7 : 0, y = 66 + Math.sin(t * 1.6) * 0.6; P.blob(g, 36 + jx, 122, 28, 24, '#34d399', '#065f46', '#a7f3d0'); P.rect(g, 31 + jx, 88, 11, 12, P.mix('#f2c6a0', '#e8a08c', v)); P.blob(g, 36 + jx, y, 22, 25, P.mix('#f2c6a0', '#f0a08a', v), '#7c4a38', '#fde4d0'); P.blob(g, 36 + jx, y - 19, 23, 10, '#4a2c1a', '#2a170c', '#6b4226');
    if (v > 0.25) { P.glow(g, 24 + jx, y + 6, 9, '239,68,68', v * 0.8); P.glow(g, 48 + jx, y + 6, 9, '239,68,68', v * 0.8); } const lid = v > 0.6 ? 1 : v > 0.2 ? 3 : 4; for (const x of [27, 45]) { P.rect(g, x - 2 + jx, y - 3, 5, lid, '#0f172a'); if (lid > 2) P.px(g, x - 1 + jx, y - 3, 1, 1, '#fff'); if (v > 0.2) P.line(g, x - 4 + jx, y - (x < 36 ? 6 : 9), x + 4 + jx, y - (x < 36 ? 9 : 6), '#4a2c1a'); } for (let i = -6; i <= 6; i += 1) P.px(g, 36 + i + jx, y + 13 + Math.round((v > 0.2 ? 1 : -1) * (i * i) / 14 * (v > 0.2 ? Math.min(1, v * 1.4) : 1)), 1, 1, '#7f1d1d'); if (v > 0.5) for (let i = 0; i < 4; i += 1) { const k = (t * 0.7 + i / 4) % 1; P.blob(g, 17 + i * 13, y - 14 + k * 26, 2, 2, '#7dd3fc', '#0369a1'); }
    // the curve and its four stages
    const C = ['#334155', '#854d0e', '#991b1b', '#166534']; for (let i = 0; i < 4; i += 1) { P.rect(g, X(ST[i]), 24, X(ST[i + 1]) - X(ST[i]), 84, C[i]); if (t >= ST[i] && t < ST[i + 1]) P.rect(g, X(ST[i]), 24, X(ST[i + 1]) - X(ST[i]), 84, 'rgba(255,255,255,.12)'); if (i) P.rect(g, X(ST[i]), 24, 1, 84, 'rgba(255,255,255,.3)'); } P.rect(g, 78, 108, 106, 1, '#cbd5e1');
    const f = (x) => 104 - sev((x - 78) / 106 * 13) * 70, xe = X(Math.min(13, t)); P.plot(g, 78, xe, f, '#fff', 2); P.blob(g, xe, f(xe), 4, 4, '#fde047', '#713f12'); P.glow(g, xe, f(xe), 13, '253,224,71', 0.6);
    const n = t < 3 ? 1 + Math.floor(t * 1.4) : Math.round(3 + v * 7); for (let i = 0; i < Math.min(n, 9); i += 1) P.bacterium(g, 84 + (i % 9) * 11.5, 119 + (i % 2) * 4, t, { len: 6, r: 2, ang: i * 1.2, c: '#a3e635', edge: '#365314' });
  }
  const at = (u) => (s) => 78 + u / 13 * 106;
  const tags = { i: T('Incubation', 'حضانة', 90, 100, 96, 46), p: T('Prodromal', 'أعراض مبهمة', 114, 92, 112, 16), v: T('Invasion', 'الذروة', 140, 38, 150, 18), c: T('Convalescent', 'تعافي', 168, 76, 156, 50) };
  const scenes = { run: { tab: ['المراحل الأربعة', 'Four stages'], end: 14.5, focus: false, ev: [cap(0, 'Incubation: الميكروب دخل وبيتكاثر، والمريض لسا ما حاس بإشي.', 'Incubation: the microbe is in and multiplying, with no symptoms yet.'), [0.6, 'tag', 'i'], cap(3, 'Prodromal: بلّشت أعراض مبهمة، تعب خفيف مش واضح شو سببه.', 'Prodromal: vague symptoms begin.'), [3.4, 'tag', 'p'], cap(6, 'Period of invasion: ذروة المرض.', 'Period of invasion: the illness peaks.'), [6.8, 'tag', 'v'], cap(9.6, 'Convalescent: الأعراض بتنزل والمريض بيتعافى.', 'Convalescent: symptoms fade and the patient recovers.'), [10.2, 'tag', 'c']] } };
  S.def('infcourse', { dive: 'people', title: 'مسار العدوى', order: ['run'], scenes, tags, paint });
})();
