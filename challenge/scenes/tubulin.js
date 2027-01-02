/* مشهد «الأنيبيبات والانقسام» (2026-12-24)، لفصل مضادات السرطان بالفارما (lessons.js p3/anticancer):
   norm — الأنيبيبات بتنبنى وبتتفكك فالكروموسومات بتنفصل. vin — vincristine بيمنع البناء. pac — paclitaxel بيمنع التفكيك. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, CX = 74, CY = 66;
  function tube(g, x0, y0, x1, y1, k) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L * k / 4); for (let i = 0; i < n; i += 1) { const x = P.lerp(x0, x1, i * 4 / L), y = P.lerp(y0, y1, i * 4 / L); P.px(g, x, y, 3, 2, i % 2 ? '#4ade80' : '#86efac'); P.px(g, x, y + 2, 3, 1, '#166534'); } }
  function chrom(g, x, y, half) { const c = '#f472b6', e = '#831843'; if (half !== 1) { P.line(g, x - 1, y, x - 5, y - 6, e, 4); P.line(g, x - 1, y, x - 5, y + 6, e, 4); P.line(g, x - 1, y, x - 5, y - 6, c, 2); P.line(g, x - 1, y, x - 5, y + 6, c, 2); }
    if (half !== -1) { P.line(g, x + 1, y, x + 5, y - 6, e, 4); P.line(g, x + 1, y, x + 5, y + 6, e, 4); P.line(g, x + 1, y, x + 5, y - 6, c, 2); P.line(g, x + 1, y, x + 5, y + 6, c, 2); } }
  function paint(g, s) {
    const t = s.t, key = s.key, sep = key === 'norm' ? P.k(t, 5, 8.4) : 0, cut = key === 'norm' ? P.k(t, 8.4, 10.4) : 0;
    P.stripes(g, 0, 132, '#2b1220', '#32162a', 6);
    // the dividing cell
    if (cut > 0.02) { const d = cut * 8; P.blob(g, CX - 30 - d, CY, 40, 50, '#fbcfe8', '#9d174d', '#fff'); P.blob(g, CX + 30 + d, CY, 40, 50, '#fbcfe8', '#9d174d', '#fff'); if (cut < 0.95) P.rect(g, CX - 8, CY - 40 * (1 - cut), 16, 80 * (1 - cut), '#fbcfe8'); } else P.blob(g, CX, CY, 66, 58, '#fbcfe8', '#9d174d', '#fff');
    const build = key === 'vin' ? P.k(t, 0, 0.6) * (1 - P.k(t, 3.2, 5.2)) : P.k(t, 0.4, 2.8), PX = [CX - 50 - cut * 8, CX + 50 + cut * 8];
    PX.forEach((x) => { P.blob(g, x, CY, 4, 4, '#facc15', '#854d0e'); });
    const rows = [-30, -10, 10, 30], scatter = key === 'vin' ? P.k(t, 4, 7) : 0;
    rows.forEach((r, i) => {
      const dx = sep * 34 + cut * 8, sx = Math.sin(i * 2.4) * 22 * scatter, sy = Math.cos(i * 3.1) * 12 * scatter + Math.sin(t * 1.5 + i) * scatter;
      const L = CX - dx + sx, R = CX + dx + sx, y = CY + r * (1 - sep * 0.35) + sy;
      if (cut < 0.8) { tube(g, PX[0] + 4, CY, L - 5, y, build); tube(g, PX[1] - 4, CY, R + 5, y, build); if (key === 'pac') { const th = P.k(t, 4, 7); if (th > 0.2) { tube(g, PX[0] + 4, CY - 4, L - 5, y - 4, th); tube(g, PX[1] - 4, CY - 4, R + 5, y - 4, th); tube(g, PX[0] + 4, CY + 4, L - 5, y + 4, th); tube(g, PX[1] - 4, CY + 4, R + 5, y + 4, th); } } }
      if (sep < 0.03) chrom(g, L, y); else { chrom(g, L, y, -1); chrom(g, R, y, 1); }
    });
    // the drug landing on the tubulin
    if (key !== 'norm') for (let i = 0; i < 8; i += 1) { const k = P.k(t, 1.4 + i * 0.12, 3.4 + i * 0.12), a = i * 0.785; P.blob(g, P.lerp(CX + Math.cos(a) * 80, CX + (i % 2 ? 24 : -24) + (i % 3) * 4, k), P.lerp(CY + Math.sin(a) * 70, CY - 22 + (i >> 1) * 14, k), 3, 3, key === 'vin' ? '#a78bfa' : '#38bdf8', '#1e1b4b', '#fff'); }
    // one microtubule close up: units arrive, units leave
    P.cell(g, 146, 6, 42, 120, '#0d2b1c', '#166534');
    const add = key === 'vin' ? 1 - P.k(t, 3, 3.6) : 1, off = key === 'pac' ? 1 - P.k(t, 3, 3.6) : 1;
    const n = Math.round(key === 'vin' ? P.lerp(9, 1, P.k(t, 3.4, 8)) : key === 'pac' ? P.lerp(7, 13, P.k(t, 3.4, 8)) : 8 + Math.sin(t * 1.4) * 3);
    for (let i = 0; i < n; i += 1) { P.blob(g, 162, 118 - i * 7, 4, 4, '#4ade80', '#14532d'); P.blob(g, 171, 118 - i * 7, 4, 4, '#86efac', '#14532d'); }
    const top = 118 - n * 7, q = (t * 0.8) % 1; if (add > 0.5) P.blob(g, P.lerp(182, 167, q), P.lerp(12, top, q), 4, 4, '#4ade80', '#14532d'); if (off > 0.5) P.blob(g, P.lerp(167, 151, q), P.lerp(top + 4, 30, q), 4, 4, '#86efac', '#14532d');
    if (key === 'vin' && t > 3) for (let i = 0; i < 3; i += 1) P.blob(g, 156 + i * 11, 16 + Math.sin(t * 2 + i) * 2, 4, 4, i % 2 ? '#a78bfa' : '#4ade80', '#14532d');
    if (key === 'pac' && t > 3) for (let i = 1; i < n; i += 3) P.blob(g, 166, 118 - i * 7, 3, 3, '#38bdf8', '#0c4a6e', '#fff');
  }
  const T = P.tag, cap = P.cap, tags = {
    chr: T('الكروموسومات', 'Chromosomes', CX, CY - 30, 40, 22), mt: T('الأنيبيبات', 'Microtubules', CX - 28, CY - 8, 42, 122), dyn: T('بناء وتفكيك', 'Grow and shrink', 166, 50, 118, 20), sep: T('بينفصلوا', 'They separate', CX + 34, CY, 96, 24),
    vin: T('Vincristine', 'Vincristine', CX - 24, CY - 20, 42, 22), nov: T('ما في بناء', 'No polymerization', 166, 24, 112, 24), pac: T('Paclitaxel', 'Paclitaxel', CX - 24, CY - 20, 42, 22), nop: T('ما في تفكيك', 'No depolymerization', 166, 60, 108, 24), halt: T('الانقسام وقف', 'Mitosis stops', CX, CY + 20, 74, 126),
  };
  const scenes = {
    norm: { tab: ['الانقسام', 'Mitosis'], end: 11.5, focus: false, ev: [cap(0, 'بالانقسام الأنيبيبات بتمسك الكروموسومات من الجهتين.', 'In mitosis, microtubules grab the chromosomes from both sides.'), [0.4, 'tag', 'chr'], [2, 'tag', 'mt'],
      cap(4.4, 'لازم تنبنى وتتفكك لتسحبهم.', 'They must grow and shrink to pull them.'), [4.4, 'tag', 'dyn'], cap(7.4, 'فبينفصلوا وبيطلع خليتين.', 'So they separate, giving two cells.'), [7.6, 'tag', 'sep']] },
    vin: { tab: ['Vincristine', 'Vincristine'], end: 12, focus: false, ev: [cap(0, 'الـ Vincristine بيرتبط بالـ tubulin.', 'Vincristine binds tubulin.'), [2.2, 'tag', 'vin'], cap(4, 'وبيمنع بناء الأنيبيبات (polymerization).', 'It blocks tubulin polymerization.'), [4.4, 'tag', 'nov'],
      cap(7.8, 'ما في إشي يسحب الكروموسومات، فالانقسام بيوقف بالـ M phase.', 'Nothing pulls the chromosomes: arrest in M phase.'), [8, 'tag', 'halt']] },
    pac: { tab: ['Paclitaxel', 'Paclitaxel'], end: 12, focus: false, ev: [cap(0, 'الـ Paclitaxel بيرتبط بالأنيبيبات الجاهزة.', 'Paclitaxel binds built microtubules.'), [2.2, 'tag', 'pac'], cap(4, 'بيثبّتها وبيمنع تفكيكها (depolymerization).', 'It stabilizes them and blocks depolymerization.'), [4.4, 'tag', 'nop'],
      cap(7.8, 'بتضل جامدة وما بتسحب، فالانقسام كمان بيوقف.', 'They stay rigid and cannot pull, so mitosis stops too.'), [8, 'tag', 'halt']] },
  };
  S.def('tubulin', { dive: 'body:bone', figure: true, title: 'الأنيبيبات والانقسام', order: ['norm', 'vin', 'pac'], scenes, tags, paint });
})();
