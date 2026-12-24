/* مشهد «الحافظة بالبلاستيك» (2026-12-24)، لتداخل العبوة والسواغ (ceutics3-data.js exc 7): المادة الحافظة بتنسحب للجدار والميكروب بيرجع ينمو */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  function paint(g, s) {
    const t = s.t, gone = P.k(t, 2.6, 7.6); P.stripes(g, 0, 132, '#172a35', '#1b323f', 6); P.cell(g, 72, 0, 48, 13, '#f8fafc', '#475569'); P.cell(g, 38, 12, 116, 118, '#93c5fd', '#1e40af'); P.grad(g, 48, 22, 96, 122, '#1e4e6b', '#173f58'); P.rect(g, 48, 22, 96, 1, '#bae6fd');
    P.rect(g, 40, 16, 2, 110, 'rgba(255,255,255,.55)');
    const N = 26; for (let i = 0; i < N; i += 1) { const x0 = 56 + (i * 37) % 80, y0 = 30 + (i * 23) % 84, late = i / N, k = i < 23 ? P.k(t, 2.6 + late * 4, 4.4 + late * 4) : 0, wx = i % 2 ? 43 + (i % 3) : 147 + (i % 3); P.blob(g, P.lerp(x0 + Math.sin(t * 1.4 + i) * 3 * (1 - k), wx, k), y0, 3, 3, '#facc15', '#713f12', '#fef9c3'); }
    // microbes: held at first, then dividing
    const n = t < 7.4 ? 3 : Math.min(24, Math.round(3 * 2 ** ((t - 7.4) * 0.75))); for (let i = 0; i < n; i += 1) { const x = 96 + Math.cos(i * 2.4) * Math.sqrt(i) * 8.5, y = 74 + Math.sin(i * 2.4) * Math.sqrt(i) * 9; P.bacterium(g, x, y, gone > 0.7 ? t : 0, { len: 7, r: 2, ang: i * 1.3, c: gone > 0.7 ? '#84cc16' : '#64748b', edge: gone > 0.7 ? '#365314' : '#1e293b' }); }
    if (t < 3) P.glow(g, 96, 74, 34, '253,224,71', 0.2);
  }
  const tags = { pr: T('المادة الحافظة', 'Preservative', 108, 46, 168, 34), mi: T('ميكروب واقف', 'Held back', 96, 74, 24, 84), wa: T('جدار بلاستيك', 'Plastic wall', 148, 72, 172, 60), so: T('Sorption', 'انمتصّت بالجدار', 43, 60, 20, 40), gr: T('رجع ينمو', 'Growth returns', 104, 84, 172, 104) };
  const scenes = { loss: { tab: ['الحافظة بتروح', 'Preservative lost'], end: 12.5, focus: false, ev: [cap(0, 'المادة الحافظة موزّعة بالمستحضر ومانعة الميكروب ينمو.', 'The preservative is spread through the product and keeps microbes from growing.'), [0.4, 'tag', 'pr'], [1.2, 'tag', 'mi'], cap(3, 'البلاستيك بيمتصّها: sorption.', 'The plastic takes it up: sorption.'), [3, 'tag', 'wa'], [5, 'tag', 'so'], cap(6.4, 'فتركيزها بالمستحضر بينزل، وفعاليتها بتضيع.', 'Its level in the product falls, and so does its effect.'), cap(8.6, 'والميكروب بيرجع ينمو. لهيك العبوة لازم تنفحص مع التركيبة.', 'The microbe grows again. So the pack must be tested with the formula.'), [9, 'tag', 'gr']] } };
  S.def('sorption', { dive: 'bottle', title: 'الحافظة بالبلاستيك', order: ['loss'], scenes, tags, paint });
})();
