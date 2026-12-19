/* مشهد «إصلاح الـ DNA» (2026-12-06), for genetics-data.js (mut, sec 6):
   photo    — UV light joins two neighbouring thymines (a thymine dimer) and kinks the helix; photolyase binds the dimer
              and uses visible light to split it: a specific repair (slides 241–242).
   excision — a nonspecific repair: the UvrABC complex finds the distortion and cuts the strand on both sides, the
              damaged piece is removed, DNA polymerase fills the gap and ligase seals it (slide 242). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const Y1 = 58, Y2 = 74, TT = [92, 98], CUT = [74, 116];
  const BC = ['#22c55e', '#ef4444', '#facc15', '#3b82f6'];
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const fresh = (key) => P.base({ key, uv: 0, dim: 0, enz: 0, light: 0, out: 0, fill: 0, seal: 0, snip: 0 });

  function step(s) {
    const t = s.t;
    s.uv = t > 0.8 && t < 2.2 ? 1 : 0; s.dim = clamp((t - 1.6) / 0.6);
    if (s.key === 'photo') { s.enz = clamp((t - 3) / 1) * (1 - clamp((t - 7.4) / 1)); s.light = t > 4.6 && t < 6.6 ? 1 : 0; if (t > 6) s.dim = 1 - clamp((t - 6) / 0.6); }
    else { s.enz = clamp((t - 3) / 1) * (1 - clamp((t - 6) / 1)); s.snip = t > 4.6 ? 1 : 0; s.out = clamp((t - 5.6) / 1.6); s.fill = clamp((t - 7.6) / 2); s.seal = clamp((t - 9.8) / 0.6); }
  }

  function paint(g, s) {
    const t = s.t, ex = s.key === 'excision';
    P.stripes(g, 0, H, '#151b2e', '#181f35', 6);
    const kink = (x) => (s.dim > 0 && !(ex && s.out > 0) && Math.abs(x - 95) < 12 ? -Math.round(4 * s.dim * (1 - Math.abs(x - 95) / 12)) : 0);
    for (let x = 0; x < W; x += 1) {
      const k = kink(x);
      // the top strand: missing where it was cut out, coming back as the polymerase fills
      const inGap = ex && x >= CUT[0] && x < CUT[1];
      const gone = inGap && s.out > 0 && (x - CUT[0]) >= (CUT[1] - CUT[0]) * s.fill;
      if (!gone) {
        P.px(g, x, Y1 + k, 1, 2, inGap && s.fill > 0 ? '#22d3ee' : '#e2e8f0');
        if (x % 3 === 0) { const isT = x >= TT[0] && x <= TT[1] && !(ex && s.out > 0); P.px(g, x, Y1 + 2 + k, 1, 5, isT ? '#ef4444' : BC[(x / 3 | 0) % 4]); }
      }
      P.px(g, x, Y2, 1, 2, '#94a3b8');
      if (x % 3 === 0) P.px(g, x, Y2 - 5, 1, 5, BC[((x / 3 | 0) + 2) % 4]);
    }
    // the dimer bond between the two Ts
    if (s.dim > 0.3 && !(ex && s.out > 0)) { P.rect(g, TT[0], Y1 + 4 + kink(95), TT[1] - TT[0] + 1, 2, '#fde047'); P.glow(g, 95, Y1 + 4, 8, '253,224,71', 0.4 * s.dim); }
    // UV rays
    if (s.uv) for (let i = 0; i < 4; i += 1) P.line(g, 70 + i * 12, 0, 88 + i * 4, Y1 - 4, 'rgba(192,132,252,.8)');
    if (!ex) {
      if (s.enz) { const y = P.lerp(20, Y1 - 6, s.enz); P.blob(g, 95, y, 10, 7, '#34d399', '#065f46', '#d1fae5'); }
      if (s.light) { P.rays(g, t, { n: 4, x0: 60, gap: 12, ang: 0.25, len: 60, a: 0.35, rgb: '255,255,230' }); }
    } else {
      if (s.enz) { const y = P.lerp(20, Y1 - 6, s.enz); P.blob(g, 95, y, 24, 7, '#fb923c', '#9a3412', '#ffedd5'); }
      if (s.snip && s.out < 1) CUT.forEach((x) => { P.line(g, x - 2, Y1 - 5, x + 2, Y1 + 5, '#fff'); P.line(g, x + 2, Y1 - 5, x - 2, Y1 + 5, '#fff'); });
      if (s.out > 0 && s.out < 1) { const y = Y1 - s.out * 50; for (let x = CUT[0]; x < CUT[1]; x += 1) { P.px(g, x, y, 1, 2, '#e2e8f0'); if (x % 3 === 0) P.px(g, x, y + 2, 1, 4, x >= TT[0] && x <= TT[1] ? '#ef4444' : BC[(x / 3 | 0) % 4]); } }
      if (s.fill > 0 && s.fill < 1) { const x = CUT[0] + (CUT[1] - CUT[0]) * s.fill; P.blob(g, x, Y1 - 4, 7, 5, '#38bdf8', '#075985'); }
      if (s.seal > 0 && s.seal < 1) { P.blob(g, CUT[1], Y1 - 6, 4, 4, '#e879f9', '#86198f'); P.glow(g, CUT[1], Y1, 10, '255,255,255', 0.6); }
    }
  }

  const tags = {
    uv: { ar: 'UV', en: 'ultraviolet light', x: () => 84, y: () => 20, lx: 40, ly: 14 },
    dim: { ar: 'Thymine dimer: الحلزون بيتشوّه', en: 'Thymine dimer kinks the helix', x: () => 95, y: () => Y1 + 2, lx: 96, ly: 112 },
    phl: { ar: 'Photolyase', en: 'binds the dimer', x: () => 95, y: () => Y1 - 8, lx: 150, ly: 24 },
    vis: { ar: 'ضوء مرئي بيفكّ الرابطة', en: 'Visible light splits it', x: () => 80, y: () => 30, lx: 40, ly: 40 },
    fix: { ar: 'رجع طبيعي: إصلاح خاص', en: 'Fixed: a specific repair', x: () => 95, y: () => Y1 + 4, lx: 150, ly: 112 },
    uvr: { ar: 'UvrABC بيلاقي التشوّه', en: 'UvrABC finds the damage', x: () => 95, y: () => Y1 - 10, lx: 150, ly: 22 },
    cut: { ar: 'قصّ على الجهتين', en: 'Cuts on both sides', x: () => CUT[0], y: () => Y1, lx: 36, ly: 30 },
    out: { ar: 'القطعة التالفة بتطلع', en: 'Damaged piece removed', x: () => 95, y: () => Y1 - 30, lx: 150, ly: 40 },
    pol: { ar: 'DNA polymerase بيعبّي', en: 'Polymerase fills the gap', x: (s) => CUT[0] + (CUT[1] - CUT[0]) * s.fill, y: () => Y1 - 4, lx: 60, ly: 112 },
    lig: { ar: 'Ligase بيلزق', en: 'Ligase seals', x: () => CUT[1], y: () => Y1 - 6, lx: 150, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    photo: { tab: ['الإصلاح بالضوء', 'Photorepair'], end: 9, ev: [
      cap(0, 'أشعة UV بتضرب الـ DNA.', 'UV light hits the DNA.'), [0.8, 'tag', 'uv'],
      cap(1.8, 'تايمينين جيران بيرتبطوا ببعض: thymine dimer، والحلزون بيتشوّه.', 'Two neighbouring thymines join: a thymine dimer that kinks the helix.'), [2.2, 'tag', 'dim'],
      cap(3.2, 'إنزيم photolyase بيتعرّف عليه وبيقعد فوقه.', 'Photolyase recognises it and binds.'), [3.6, 'tag', 'phl'],
      cap(4.8, 'بيستعمل الضوء المرئي ليفكّ الرابطة.', 'It uses visible light to split the bond.'), [5, 'tag', 'vis'],
      cap(7, 'رجع الـ DNA طبيعي: إصلاح خاص بنوع ضرر واحد.', 'The DNA is normal again: a repair specific to one kind of damage.'), [7.4, 'tag', 'fix']] },
    excision: { tab: ['الإصلاح بالقصّ', 'Excision repair'], end: 12, ev: [
      cap(0, 'نفس الضرر: thymine dimer.', 'The same damage: a thymine dimer.'), [2.2, 'tag', 'dim'],
      cap(3, 'معقّد UvrABC بيلاقي التشوّه.', 'The UvrABC complex finds the distortion.'), [3.4, 'tag', 'uvr'],
      cap(4.6, 'بيقصّ السلسلة على الجهتين.', 'It cuts the strand on both sides.'), [4.8, 'tag', 'cut'],
      cap(5.8, 'القطعة التالفة بتطلع.', 'The damaged piece comes out.'), [6.2, 'tag', 'out'],
      cap(7.8, 'الـ DNA polymerase بيعبّي الفراغ من القالب.', 'DNA polymerase fills the gap from the template.'), [8.2, 'tag', 'pol'],
      cap(9.8, 'والـ ligase بيلزق: إصلاح عام لأنواع ضرر كتير.', 'Ligase seals it: a general repair for many kinds of damage.'), [10, 'tag', 'lig']] },
  };
  S.def('repair', { dive: 'body:skin', title: 'إصلاح الـ DNA', W, H, order: ['photo', 'excision'], scenes, tags, fresh, step, paint });
})();
