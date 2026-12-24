/* مشهد «طاحونة الهوا» (2026-12-24)، لفصل الطحن (ceutics3-data.js mill 9): fluid energy mill: تيار سريع بيسحب البودرة وبتتكسّر ببعضها */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const CX = 104, CY = 66, loop = (k, r) => [CX + Math.cos(k * 6.283) * (54 + r), CY + Math.sin(k * 6.283) * (38 + r * 0.8)];
  function paint(g, s) {
    const t = s.t; P.stripes(g, 0, 132, '#182733', '#1c2e3c', 6);
    P.blob(g, CX, CY, 68, 52, '#64748b', '#1e293b', '#e2e8f0'); P.blob(g, CX, CY, 64, 48, '#0f2230', '#0f2230', '#0f2230'); P.blob(g, CX, CY, 41, 26, '#64748b', '#1e293b', '#e2e8f0'); P.blob(g, CX, CY, 37, 22, '#1b3140', '#1b3140', '#1b3140');
    // feed hopper and venturi, grinding nozzles below, classifier outlet at the centre
    for (let y = 0; y < 24; y += 1) { const w = 13 - y * 0.4; P.rect(g, 24 - w, y, w * 2, 1, '#94a3b8'); P.rect(g, 25 - w, y, w * 2 - 2, 1, y > 4 ? '#fcd34d' : '#334155'); } for (let x = 0; x < 48; x += 1) { const h = 5 + Math.abs(x - 24) * 0.12; P.rect(g, x, 30 - h, 1, h * 2, '#94a3b8'); P.rect(g, x, 31 - h, 1, h * 2 - 2, '#0f2230'); } P.rect(g, 21, 22, 6, 5, '#fcd34d');
    [72, 96, 120].forEach((x, i) => { P.line(g, x - 8, 130, x, 112, '#e2e8f0', 4); for (let k = 0; k < 4; k += 1) { const q = (t * 2.4 + k / 4 + i * 0.2) % 1; P.rect(g, x - 4 + q * 16, 116 - q * 16, 3, 1, `rgba(186,230,253,${1 - q})`); } });
    P.rect(g, 140, 58, 52, 14, '#94a3b8'); P.rect(g, 138, 60, 54, 10, '#0f2230');
    for (let i = 0; i < 16; i += 1) { const q = (t * 1.2 + i / 16) % 1; P.px(g, q * 50, 27 + (i * 3) % 6, 4, 1, 'rgba(186,230,253,.8)'); const [x, y] = loop((t * 0.5 + i / 16) % 1, (i % 5 - 2) * 3); P.px(g, x, y, 3, 1, 'rgba(186,230,253,.5)'); }
    if (t > 1.2) for (let i = 0; i < 6; i += 1) { const q = ((t - 1.2) * 0.7 + i / 6) % 1; if (q < (t - 1.2) * 0.7) P.blob(g, P.lerp(24, 62, q), P.lerp(26, 40, q), 4, 4, '#fcd34d', '#854d0e', '#fff'); }
    // the load in the ring, breaking down as it hits itself
    const f = P.k(t, 3.6, 9); if (t > 2.4) for (let i = 0; i < 12 + Math.round(f * 26); i += 1) { const r = Math.max(1, Math.round(P.lerp(5, 1.4, Math.min(1, f + (i % 4) * 0.08)))), [x, y] = loop((t * (0.34 + (i % 3) * 0.05) + i * 0.157) % 1, ((i * 7) % 9 - 4) * 1.4); P.blob(g, x, y, r, r, '#fcd34d', '#854d0e', '#fff'); }
    if (t > 3.6 && t < 10) for (let i = 0; i < 3; i += 1) { const ph = (t * 1.7 + i * 0.37) % 1, k = 0.12 + ((Math.floor(t * 1.7 + i * 0.37) * 3 + i) % 6) * 0.06, [x, y] = loop(k, 0); if (ph < 0.4) { P.glow(g, x, y, 11, '253,224,71', 0.9 - ph * 2); for (let q = 0; q < 5; q += 1) P.px(g, x + Math.cos(q * 1.26) * ph * 22, y + Math.sin(q * 1.26) * ph * 22, 2, 1, '#fef9c3'); } }
    if (t > 7) for (let i = 0; i < 16; i += 1) { const q = ((t - 7) * 0.5 + i / 16) % 1; if (q > (t - 7) * 0.5) continue; const [x, y] = P.along([[104, 38], [104, 52], [124, 65], [192, 65]], q); P.px(g, x, y + (i % 5) - 2, 2, 2, '#fef9c3'); }
  }
  const tags = { ve: T('Venturi', 'بيسحب البودرة', 26, 30, 34, 58), no: T('Grinding nozzles', '2–6', 74, 116, 34, 116), co: T('بتتكسّر ببعضها', 'Particles collide', 120, 100, 162, 122), cl: T('Classifier', 'بيطلّع الناعم', 134, 64, 160, 46) };
  const scenes = { mill: { tab: ['التيار بيطحن', 'Air does the milling'], end: 13, focus: false, ev: [cap(0, 'هوا سريع بيمرق بالـ venturi، فبيعمل تفريغ بيسحب البودرة معه.', 'Fast air through the venturi makes a vacuum that draws the powder in.'), [0.6, 'tag', 've'], cap(3, 'الـ grinding nozzles بتزيد سرعتها جوّا الحلقة.', 'The grinding nozzles speed it up inside the ring.'), [3.2, 'tag', 'no'], cap(5.2, 'الحبيبات بتخبط ببعضها وبتتكسّر، ما في شفرات ولا كرات.', 'Particles smash into each other; no blades, no balls.'), [5.6, 'tag', 'co'],
    cap(8, 'الـ classifier بيطلّع الناعم: 30 مايكرومتر وأقل.', 'The classifier takes out the fines: 30 µm and below.'), [8.2, 'tag', 'cl'], cap(10.8, 'تلقيم أبطأ = حبيبات أصغر.', 'A slower feed gives smaller particles.')] } };
  S.def('airmill', { dive: 'flask', title: 'طاحونة الهوا', order: ['mill'], scenes, tags, paint });
})();
