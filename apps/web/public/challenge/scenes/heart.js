/* مشهد «دقّة القلب» (2026-12-24)، لفصل القلب بالأناتومي (anatomy.js heart 4–5): signal — الإشارة من SA لـ Purkinje. cycle — الدورة القلبية بصماماتها وحجم البطين الأيسر */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const bump = (t, a, b) => Math.sin(Math.PI * Math.max(0, Math.min(1, (t - a) / (b - a))));
  // the opened heart, seen from the front: at/ve = how hard atria and ventricles squeeze, av/sl = valves open
  function heart(g, at, ve, av, sl) {
    P.rect(g, 62, 0, 12, 24, '#4F7FD9'); P.rect(g, 62, 0, 2, 24, '#93b4f5'); P.rect(g, 94, 0, 12, 26, '#E5484D'); P.rect(g, 94, 0, 2, 26, '#fda4af');
    P.blob(g, 90, 62 - ve * 2, 45 - ve * 3, 38 - ve * 2, '#7A2438', '#3f0f1c'); P.blob(g, 94, 84 - ve * 3, 28 - ve * 2, 20, '#7A2438', '#7A2438', '#7A2438');
    P.blob(g, 68, 34, 21, 16, '#A83A52', '#5b1526'); P.blob(g, 114, 34, 20, 16, '#A83A52', '#5b1526');
    P.blob(g, 68, 34, 16 - at * 6, 11 - at * 4, '#5B8DEF', '#1e3a8a'); P.blob(g, 114, 34, 15 - at * 6, 11 - at * 4, '#F0555A', '#7f1d1d');
    P.blob(g, 69, 68, 14 - ve * 7, 19 - ve * 7, '#5B8DEF', '#1e3a8a'); P.blob(g, 111, 69, 12 - ve * 6, 21 - ve * 8, '#F0555A', '#7f1d1d');
    P.rect(g, 87, 50, 6, 46, '#7A2438');
    for (const x of [69, 111]) { if (av) { P.rect(g, x - 8, 50, 2, 7, '#FDE9C8'); P.rect(g, x + 7, 50, 2, 7, '#FDE9C8'); } else P.rect(g, x - 8, 50, 17, 2, '#FDE9C8'); }
    if (sl) { P.rect(g, 95, 24, 2, 5, '#FDE9C8'); P.rect(g, 103, 24, 2, 5, '#FDE9C8'); } else P.rect(g, 94, 26, 12, 2, '#FDE9C8');
  }
  const W = { signal: [2.9, 7.4, 10], cycle: [1.2, 3.4, 8.2] }, END = { signal: 13, cycle: 14 };
  const ecg = (key, s) => { const [p, q, w] = W[key], b = (m, d, h) => h * Math.exp(-(((s - m) / d) ** 2)); return b(p, 0.45, 3) + b(q - 0.3, 0.1, -2) + b(q, 0.16, 13) + b(q + 0.3, 0.1, -4) + b(w, 0.6, 4); };
  const vol = (t) => (t < 2.4 ? P.lerp(105, 130, t / 2.4) : t < 4.4 ? 130 : t < 7.4 ? P.lerp(130, 60, P.k(t, 4.4, 7.2)) : t < 9.4 ? 60 : P.lerp(60, 105, P.k(t, 9.4, 13)));
  function paint(g, s) {
    const t = s.t, sig = s.key === 'signal'; P.stripes(g, 0, 132, '#0d2b33', '#113640', 6);
    if (sig) {
      heart(g, bump(t, 2.4, 4.6), bump(t, 7.6, 10.4), t < 7.4 || t > 10.6, t > 7.8 && t < 10.2);
      const run = (L, a, b) => { const p = (t - a) / (b - a); if (p < 0 || p > 1.3) return; for (let k = 0; k < 8; k += 1) { const q = p - k * 0.045; if (q < 0 || q > 1) continue; const [u, v] = P.along(L, q); P.blob(g, u, v, k ? 2 : 3, k ? 2 : 3, k ? '#fde047' : '#fef9c3', k ? '#fde047' : '#fef9c3'); if (!k) P.glow(g, u, v, 10, '253,224,71', 0.7); } };
      const on = (x, y, a, b) => { const l = t > a && t < b; P.blob(g, x, y, 3, 3, l ? '#fef08a' : '#C9A227', '#713f12'); if (l) P.glow(g, x, y, 14, '253,224,71', 0.6 + 0.3 * Math.sin(t * 9)); };
      // the wiring itself, faint
      P.line(g, 85, 48, 90, 58, 'rgba(253,224,71,.35)'); P.line(g, 90, 58, 89, 92, 'rgba(253,224,71,.35)'); P.line(g, 89, 92, 62, 82, 'rgba(253,224,71,.35)'); P.line(g, 89, 92, 124, 82, 'rgba(253,224,71,.35)');
      on(54, 23, 0.2, 1.6); on(85, 48, 4, 6);
      run([[54, 23], [66, 42], [85, 48]], 1.4, 3.4); run([[54, 23], [84, 22], [122, 28]], 1.4, 3.4);
      run([[85, 48], [90, 58], [89, 92], [66, 86], [55, 64]], 6, 8.4); run([[85, 48], [90, 58], [91, 92], [118, 88], [132, 64]], 6, 8.4);
    } else {
      const av = t < 2.4 || t > 9.4, sl = t > 4.4 && t < 7.4, v = vol(t), sq = t < 2.4 ? 0 : t < 4.4 ? 0.12 * P.k(t, 2.4, 3) : t < 7.4 ? P.lerp(0.12, 1, P.k(t, 4.4, 7.2)) : t < 9.4 ? 1 : 1 - P.k(t, 9.4, 13);
      heart(g, bump(t, 0.2, 2.4), sq, av, sl);
      if (av) for (let i = 0; i < 6; i += 1) { const k = (t * 0.8 + i / 6) % 1; P.rbc(g, (i % 2 ? 69 : 111) + Math.sin(i * 2 + t) * 3, P.lerp(34, 74, k), 2); }
      if (sl) for (let i = 0; i < 6; i += 1) { const [x, y] = P.along([[109, 72], [101, 46], [100, 0]], (t * 0.9 + i / 6) % 1); P.rbc(g, x, y, 2); }
      // left-ventricle volume, 0–140 mL
      const Y = (m) => 100 - m * 0.55; P.cell(g, 158, 18, 14, 84, '#0b1f26', '#94a3b8'); P.grad(g, 160, Math.round(Y(v)), 10, 100, '#f87171', '#b91c1c'); P.txt(g, 165, 12, Math.round(v), '#fecaca'); P.txt(g, 181, Y(130), '130', '#fde68a'); P.txt(g, 181, Y(60), '60', '#fde68a'); P.rect(g, 172, Y(130), 3, 1, '#fde68a'); P.rect(g, 172, Y(60), 3, 1, '#fde68a');
    }
    P.rect(g, 0, 107, 192, 25, '#081b20'); const E = END[s.key]; P.plot(g, 0, Math.min(191, t / E * 192), (x) => 124 - ecg(s.key, x / 192 * E), '#4ade80');
  }
  const tags = {
    sa: T('SA node', 'العقدة الجيبية', 54, 23, 32, 24), at: T('الأذينين بينقبضوا', 'Atria contract', 114, 34, 160, 30), av: T('AV node', 'تأخير', 85, 48, 30, 60), his: T('AV bundle (His)', 'الوصلة الوحيدة', 90, 60, 160, 52), pk: T('Purkinje fibers', 'بجدار البطينين', 130, 66, 162, 84),
    pw: T('P wave', 'الأذينين', 43, 121, 34, 104), qrs: T('QRS', 'البطينين', 109, 114, 98, 104),
    edv: T('EDV = 130 mL', 'البطين مليان', 160, 30, 134, 14), all: T('الأربع صمامات مسكّرة', 'All valves closed', 104, 52, 36, 84), slo: T('Semilunar مفتوح', 'الدم طالع', 100, 24, 34, 24), esv: T('ESV = 60 mL', 'اللي ضل', 160, 67, 132, 98), sv: T('SV = 130 − 60 = 70 mL', '', 160, 50, 124, 14), avo: T('AV مفتوح', 'تعبئة', 111, 54, 34, 84),
  };
  const scenes = {
    signal: { tab: ['الإشارة', 'Conduction'], end: 13, focus: false, ev: [cap(0, 'العقدة الجيبية SA بجدار الأذين الأيمن بتعطي الأمر.', 'The SA node in the right atrial wall fires first.'), [0.3, 'tag', 'sa'],
      cap(2, 'الإشارة بتنتشر بالأذينين فبينقبضوا، وعلى التخطيط بتطلع P wave.', 'It spreads through the atria: they contract, and the P wave appears.'), [2.6, 'tag', 'at'], [3, 'tag', 'pw'],
      cap(4.4, 'بالـ AV node الإشارة بتتأخّر، ليفضى الأذين.', 'At the AV node it is delayed so the atria can empty.'), [4.4, 'tag', 'av'],
      cap(6, 'بعدها His، الوصلة الكهربائية الوحيدة بين الأذينين والبطينين، وبعده الفرعين.', 'Then the His bundle, the only electrical link, and its branches.'), [6.2, 'tag', 'his'],
      cap(7.8, 'ألياف Purkinje بتوصّلها لجدار البطينين فبينقبضوا.', 'Purkinje fibers reach the ventricular walls: they contract.'), [7.8, 'tag', 'pk'], [7.9, 'tag', 'qrs'],
      cap(10.6, 'والبطينين بيرتخوا، والدورة بتبلّش من جديد من الـ SA.', 'The ventricles relax, and the SA node starts again.')] },
    cycle: { tab: ['الدورة القلبية', 'Cardiac cycle'], end: 14, focus: false, ev: [cap(0, 'انقباض الأذينين (0.1 ثانية): بيضيف آخر 25 mL فوق 105.', 'Atrial systole (0.1 s): adds the last 25 mL to 105.'), [1.6, 'tag', 'edv'],
      cap(2.4, 'انقباض البطين والأربع صمامات مسكّرة (0.05 ثانية): الحجم ثابت.', 'Isovolumetric contraction (0.05 s): all valves closed, volume fixed.'), [2.6, 'tag', 'all'],
      cap(4.4, 'الـ semilunar بتفتح والدم بيطلع (0.25 ثانية).', 'Semilunar valves open: ejection (0.25 s).'), [4.5, 'tag', 'slo'], [6.4, 'tag', 'esv'],
      cap(7.4, 'بداية الارتخاء: الصمامات كلها مسكّرة وضل 60 mL.', 'Isovolumetric relaxation: valves closed, 60 mL left.'), [8, 'tag', 'sv'],
      cap(9.4, 'الـ AV بتفتح والبطين بيتعبّى. الارتخاء 0.4 ثانية، أطول مرحلة.', 'AV valves open and the ventricle fills. Relaxation, 0.4 s, is the longest phase.'), [9.8, 'tag', 'avo']] },
  };
  S.def('heart', { dive: 'body:heart', figure: true, title: 'دقّة القلب', order: ['signal', 'cycle'], scenes, tags, paint });
})();
