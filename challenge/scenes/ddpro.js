/* مشهد «الـ prodrug» (2026-12-16), for dd-data.js (prodrug, sections 1 and 5). بيبلش بالغطس بجسم صاحب الموقع لعند الكبد.
   activate — الـ prodrug (الدواء + carrier) ما بيرتبط بالهدف؛ إنزيم (esterase) بيقصّ الرابطة، فبيطلع الدواء الفعّال وبيرتبط،
              والـ carrier بيطلع لحاله. تعريف Albert: أضعف 1000 مرة على الأقل، وبيتحوّل باستقلاب (شرائح 181–183).
   carrier  — الاستهداف: الـ GABA قطبي ما بيعبر الـ BBB؛ الـ progabide lipophilic بيعبر، وبالدماغ بيتحوّل لـ GABA (شريحة 204). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const fresh = (key) => P.base({ key });
  function step() {}

  const drug = (g, x, y) => P.blob(g, x, y, 6, 6, '#34d399', '#065f46');
  const tail = (g, x, y) => { P.rect(g, x, y - 4, 10, 8, '#94a3b8'); P.rect(g, x, y - 4, 10, 1, '#e2e8f0'); };
  function paintActivate(g, s) {
    const t = s.t;
    P.stripes(g, 0, H, '#2a1a12', '#331f15', 6);            // inside a liver cell
    // the target on the right
    P.rect(g, 160, 40, 24, 52, '#5b6f9e'); P.rect(g, 160, 58, 8, 16, '#2a1a12');
    const bound = t > 8.6;
    if (bound) P.glow(g, 166, 66, 18, '52,211,153', 0.5);
    // the enzyme in the middle
    const bite = t > 4 && t < 5.4 ? Math.abs(Math.sin(t * 8)) * 4 : 0;
    P.blob(g, 96, 86, 12, 9, '#f59e0b', '#92400e'); P.rect(g, 92, 77, 8, bite + 1, '#2a1a12');
    // the prodrug travels, gets cut, the drug moves on to the target
    if (t < 4.4) {
      const x = P.lerp(-10, 90, P.ease(Math.min(1, t / 3.6))), bounce = t > 1.6 && t < 3 ? Math.sin((t - 1.6) * 6) * 3 : 0;
      drug(g, x, 70 + bounce); P.line(g, x + 6, 70 + bounce, x + 10, 70 + bounce, '#e2e8f0', 2); tail(g, x + 10, 70 + bounce);
    } else {
      const k = P.ease(Math.min(1, (t - 5.4) / 3)), dx = t < 5.4 ? 90 : P.lerp(90, 162, k), tx = t < 5.4 ? 100 : P.lerp(100, 40, k), ty = t < 5.4 ? 70 : P.lerp(70, 30, k);
      drug(g, dx, t < 5.4 ? 70 : P.lerp(70, 66, k)); tail(g, tx, ty);
      if (t < 5.6) P.glow(g, 98, 72, 10, '253,224,71', 0.7);
    }
  }
  function paintCarrier(g, s) {
    const t = s.t;
    P.stripes(g, 0, H, '#3b0f17', '#451320', 6);
    P.rect(g, 104, 0, W - 104, H, '#1d1830');                 // the brain side
    for (let y = 0; y < H; y += 10) P.cell(g, 92, y, 12, 9, '#f0a8b8', '#9f4a5e');   // the BBB: tight endothelial cells
    // GABA: charged, bounces off
    if (t < 5) { const x = 30 + Math.abs(((t * 34) % 120) - 60) * 0.95, y = 36; P.blob(g, Math.min(86, x), y, 5, 5, '#38bdf8', '#075985'); P.px(g, Math.min(86, x) - 2, y - 9, 4, 1, '#fde047'); P.px(g, Math.min(86, x) - 1, y - 10, 1, 3, '#fde047'); }
    // progabide: the same GABA with a lipophilic carrier, crosses, then is cut in the brain
    if (t > 4) {
      const k = P.ease(Math.min(1, (t - 4) / 4)), x = P.lerp(10, 150, k), y = 88;
      if (t < 9) { P.blob(g, x, y, 5, 5, '#38bdf8', '#075985'); P.line(g, x + 5, y, x + 9, y, '#e2e8f0', 2); P.blob(g, x + 14, y, 6, 5, '#fbbf24', '#92400e'); }
      else { const m = P.ease(Math.min(1, (t - 9) / 1.4)); P.blob(g, 150, y - m * 10, 5, 5, '#38bdf8', '#075985'); P.blob(g, 164 + m * 10, y + m * 8, 6, 5, '#fbbf24', '#92400e'); P.glow(g, 150, y - 10, 14, '56,189,248', 0.4 * m); }
    }
  }
  const paint = (g, s) => (s.key === 'activate' ? paintActivate(g, s) : paintCarrier(g, s));

  const tags = {
    pro: { ar: 'Prodrug = دواء + carrier', en: 'Prodrug = drug + carrier', x: (s) => P.lerp(-10, 90, P.ease(Math.min(1, s.t / 3.6))), y: () => 70, lx: 40, ly: 14 },
    target: { ar: 'الهدف: الـ prodrug ما بيرتبط فيه', en: 'The target: the prodrug can’t bind', x: () => 166, y: () => 52, lx: 150, ly: 14 },
    enz: { ar: 'إنزيم بيقصّ الرابطة', en: 'An enzyme cuts the link', x: () => 96, y: () => 88, lx: 40, ly: 118 },
    active: { ar: 'الدواء الفعّال بيرتبط', en: 'The active drug binds', x: () => 162, y: () => 66, lx: 150, ly: 118 },
    free: { ar: 'الـ carrier بيطلع لحاله', en: 'The carrier leaves', x: () => 40, y: () => 30, lx: 70, ly: 14 },
    bbb: { ar: 'الـ BBB', en: 'Blood–brain barrier', x: () => 98, y: () => 60, lx: 70, ly: 64 },
    gaba: { ar: 'GABA: قطبي، ما بيعبر', en: 'GABA: polar, can’t cross', x: () => 70, y: () => 36, lx: 40, ly: 12 },
    prog: { ar: 'Progabide: lipophilic، بيعبر', en: 'Progabide: lipophilic, crosses', x: (s) => P.lerp(10, 150, P.ease(Math.min(1, (s.t - 4) / 4))), y: () => 88, lx: 40, ly: 118 },
    brain: { ar: 'بالدماغ بيتحرّر الـ GABA', en: 'GABA is released in the brain', x: () => 150, y: () => 78, lx: 150, ly: 30 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    activate: { tab: ['التنشيط', 'Activation'], end: 11.5, ev: [
      cap(0, 'الـ prodrug: الدواء مربوط بـ carrier، فهو مش فعّال أو أضعف 1000 مرة على الأقل.', 'A prodrug: the drug tied to a carrier, inactive or at least 1000× weaker.'), [0.4, 'tag', 'pro'], [1.6, 'tag', 'target'],
      cap(4, 'إنزيم بيقصّ الرابطة: هيك بيتحوّل باستقلاب.', 'An enzyme cuts the link: activation by metabolism.'), [4.2, 'tag', 'enz'],
      cap(6.4, 'الـ carrier بيطلع، والدواء الفعّال بيوصل للهدف.', 'The carrier leaves and the active drug reaches its target.'), [6.8, 'tag', 'free'], [8.8, 'tag', 'active']] },
    carrier: { tab: ['الاستهداف', 'Progabide'], end: 12, ev: [
      cap(0, 'الـ GABA قطبي ومشحون، فبيرتد عن الـ BBB.', 'GABA is polar and charged, so it bounces off the BBB.'), [0.3, 'tag', 'bbb'], [1, 'tag', 'gaba'],
      cap(4, 'الـ progabide: GABA مربوط بجزء lipophilic.', 'Progabide: GABA joined to a lipophilic part.'), [4.6, 'tag', 'prog'],
      cap(9, 'بيعبر، وبالدماغ بيتحوّل لـ GABA فعّال.', 'It crosses, and in the brain it turns back into active GABA.'), [9.6, 'tag', 'brain']] },
  };
  S.def('ddpro', { dive: 'body:liver', figure: true, title: 'الـ prodrug', W, H, order: ['activate', 'carrier'], scenes, tags, fresh, step, paint });
})();
