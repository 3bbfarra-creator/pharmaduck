/* مشهد «التحميلة» (2026-12-24)، لفصل الأشكال الشرجية (ceutics-data.js rect 3): بتطرى بحرارة الجسم والدواء بيطلع منها */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function paint(g, s) {
    const t = s.t, k = P.k(t, 0.6, 2.8), m = P.k(t, 4, 8.6), x = P.lerp(-40, 74, k), temp = P.lerp(20, 37, P.k(t, 2, 4.4)); P.stripes(g, 0, 132, '#5a2438', '#642a40', 6); P.vessel(g, 0, 20, t, { n: 7, v: 16 }); P.vessel(g, 112, 132, t, { n: 7, v: 16 });
    for (let i = 0; i < 26; i += 1) { P.blob(g, i * 8, 28 + Math.sin(i) * 1.5, 5, 6, '#f7a8b8', '#9d4b6a'); P.blob(g, i * 8, 104 + Math.sin(i * 1.3) * 1.5, 5, 6, '#f7a8b8', '#9d4b6a'); } P.grad(g, 0, 34, 160, 98, '#7a2f45', '#5f2236'); P.rect(g, 0, 33, 192, 65, '#6d2a3f');
    // the melted base spreads along the wall
    if (m > 0.05) { const w = 40 + m * 62; for (let q = -w; q < w; q += 3) { const h = 5 * m * (1 - Math.abs(q) / w); P.rect(g, x + q, 97 - h * 1.8, 3, h * 1.8 + 1, '#fde9c0'); } }
    const L = Math.round(32 - m * 22), R = Math.round(15 - m * 9), cy = 66 + m * 22; if (m < 0.97) for (let q = -L; q <= L; q += 1) { const f = q > L * 0.35 ? Math.sqrt(Math.max(0, 1 - ((q - L * 0.35) / (L * 0.65)) ** 2)) : 1 - Math.max(0, -q - L * 0.8) / L * 1.2, h = Math.round(R * f); P.rect(g, x + q, cy - h, 1, h * 2 + 1, '#a16207'); if (h > 1) P.rect(g, x + q, cy - h + 1, 1, h * 2 - 1, '#fef3c7'); if (h > 5) P.rect(g, x + q, cy - h + 3, 1, 2, '#fffbeb'); }
    for (let i = 0; i < 22; i += 1) { const t0 = 4.4 + (i % 11) * 0.4, q = P.k(t, t0, t0 + 2.6), ax = x + ((i * 13) % 44) - 22, ay = cy + ((i * 7) % 18) - 9, up = i % 2, bx = x + ((i * 29) % 120) - 60, wall = up ? 24 : 108; if (m > 0.97 && q <= 0) continue; const X = P.lerp(ax, bx, q) + (q >= 1 ? ((t - t0 - 2.6) * 14) % 90 : 0), Y = P.lerp(ay, wall, q) + (q >= 1 ? (up ? -13 : 13) : 0); if (k > 0.2) P.mol(g, X, Y, '#34d399', { r: 2 }); }
    P.cell(g, 172, 40, 10, 50, '#f8fafc', '#475569'); const h = (temp - 18) / 22 * 40; P.rect(g, 175, 86 - h, 4, h, '#ef4444'); P.blob(g, 177, 90, 6, 6, '#ef4444', '#7f1d1d'); P.txt(g, 176, 34, Math.round(temp) + '°', '#fff');
  }
  const tags = { s: T('تحميلة', 'Suppository', 76, 62, 74, 52), b: T('قاعدة دهنية', 'Fatty base', 100, 92, 126, 72), d: T('الدواء', 'Drug', 60, 60, 40, 60), v: T('للدم', 'Absorbed', 60, 10, 88, 48), te: T('حرارة الجسم', 'Body heat', 176, 60, 140, 48) };
  const scenes = { melt: { tab: ['بتطرى وبتطلق', 'Melt & release'], end: 13, focus: false, ev: [cap(0, 'التحميلة صلبة بالتخزين، ووزنها الأشيع 2 غرام.', 'A suppository is solid in storage; 2 g is the usual weight.'), [1.4, 'tag', 's'], cap(3, 'بحرارة الجسم القاعدة الدهنية بتطرى. الـ cocoa butter بينصهر عند 30–36 °C.', 'Body heat softens the fatty base. Cocoa butter melts at 30–36 °C.'), [3.2, 'tag', 'te'], [5.6, 'tag', 'b'], cap(6.4, 'فالدواء بيطلع منها لسائل المستقيم.', 'So the drug leaves it into the rectal fluid.'), [6.6, 'tag', 'd'],
    cap(8.8, 'وبيعبر للدم. الـ first-pass بيصير، بس أقل بكتير من الفم.', 'And it crosses into blood. First-pass happens, but far less than by mouth.'), [9, 'tag', 'v'], cap(11.4, 'قاعدة انصهارها تحت 37 °C للتأثير الجهازي، والأعلى للموضعي.', 'Bases melting under 37 °C suit systemic effect; higher ones, local.')] } };
  S.def('supposit', { dive: 'body:gut', figure: true, title: 'التحميلة', order: ['melt'], scenes, tags, paint });
})();
