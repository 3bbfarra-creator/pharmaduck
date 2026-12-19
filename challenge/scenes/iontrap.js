/* مشهد «اصطياد الأيون» (2026-12-11), for tox-data.js (tk chapter, section 8):
   iontrap — حجرتين بـ pH مختلف وبينهم غشاء. الشكل غير المتأيّن بيعبر بالاتجاهين، ولما يوصل للحجرة اللي
             بتأيّنه بيتحوّل لشكل متأيّن ما بيقدر يرجع، فبيتركّز هناك. أول مثال: قاعدة ضعيفة pKa 7.5 بتنحبس
             بالـ lysosome الحمضي pH 4.5 (شريحة 140). والتطبيق العلاجي: قلونة البول بتحبس الأسبرين بالبول
             فما ينعاد امتصاصه (شرائح 139، 272).
   كل الأرقام من شرائح 139–140 و272. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const MEM = 66;                                  // the membrane row

  const fresh = (key) => P.base({ key, m: [], inside: 0, spawn: 0, alk: 0 });

  function step(s, dt) {
    s.spawn += dt * 5;
    while (s.spawn > 1) {
      s.spawn -= 1;
      // molecules start in the upper (neutral) compartment and drift down
      s.m.push({ x: P.rnd(16, 176), y: P.rnd(14, 44), vy: P.rnd(10, 18), ion: 0, trapped: 0 });
    }
    const alkaline = s.key === 'urine' && s.t > 7;
    if (alkaline) s.alk = Math.min(1, s.alk + dt * 0.5);

    s.m.forEach((d) => {
      if (d.trapped) { d.x += Math.sin(s.t * 2 + d.y) * 6 * dt; d.y += Math.sin(s.t * 3 + d.x) * 5 * dt;
        d.y = Math.max(MEM + 14, Math.min(H - 8, d.y)); return; }
      d.y += d.vy * dt;
      if (!d.ion && d.y > MEM + 10) {
        // it has crossed into the lower compartment; whether it ionizes depends on the pH there
        const willIonize = s.key === 'lyso' ? true : s.alk > 0.4;
        if (willIonize) { d.ion = 1; d.trapped = 1; s.inside += 1; }
      }
      if (d.y > H + 4) d.dead = 1;
    });
    s.m = s.m.filter((d) => !d.dead);
    if (s.m.length > 80) s.m.splice(0, 20);
  }

  function paint(g, s) {
    const lyso = s.key === 'lyso';
    // upper compartment
    P.stripes(g, 0, MEM, '#132433', '#17304a', 6);
    // lower compartment: acidic lysosome (orange) or urine (blue, turning alkaline)
    const lowA = lyso ? '#3b1d0c' : P.mix('#2a1a08', '#0d2a33', s.alk);
    const lowB = lyso ? '#4d2a12' : P.mix('#3a2410', '#113a46', s.alk);
    P.stripes(g, MEM + 10, H, lowA, lowB, 6);

    // the membrane between them
    P.membrane(g, MEM, 0, W, { head: '#f2c6a0', edge: '#9a6b4f', tail: '#e9c46a', gap: 10 });

    // pH labels drawn as little meters
    P.rect(g, 8, 8, 30, 8, '#0f172a'); P.rect(g, 9, 9, 28, 6, '#1d4ed8');
    P.rect(g, 8, H - 16, 30, 8, '#0f172a');
    P.rect(g, 9, H - 15, 28, 6, lyso ? '#ea580c' : P.mix('#ea580c', '#0891b2', s.alk));

    // molecules
    s.m.forEach((d) => {
      if (d.ion) { P.mol(g, d.x, d.y, '#f43f5e', { r: 2 }); P.px(g, Math.round(d.x) + 2, Math.round(d.y) - 3, 2, 1, '#fecdd3'); P.px(g, Math.round(d.x) + 3, Math.round(d.y) - 4, 1, 3, '#fecdd3'); }
      else P.mol(g, d.x, d.y, '#38bdf8', { r: 2 });
    });

    // a counter bar showing how much has been trapped below
    const n = Math.min(1, s.inside / 26);
    P.rect(g, 150, H - 16, 34, 8, '#0f172a'); P.rect(g, 151, H - 15, Math.round(32 * n), 6, '#f43f5e');
    if (n > 0.5) P.glow(g, 96, 104, 44, '244,63,94', 0.14 + 0.06 * Math.sin(s.t * 4));

    // in the urine scene: bicarbonate arriving when alkalinization starts
    if (!lyso && s.t > 6.4) for (let i = 0; i < 3; i += 1) P.mol(g, 6 + ((s.t * 22 + i * 16) % 46), 112 + i * 5, '#a78bfa', { r: 2 });
  }

  const tags = {
    up: { ar: 'حجرة أولى', en: 'First compartment', x: () => 24, y: () => 12, lx: 34, ly: 12 },
    mem: { ar: 'غشاء دهني', en: 'Lipid membrane', x: () => 96, y: () => MEM + 5, lx: 96, ly: 52 },
    neut: { ar: 'غير متأيّن: بيعبر', en: 'Un-ionized: crosses', x: () => 60, y: () => 34, lx: 34, ly: 32 },
    lyso: { ar: 'lysosome حمضي pH 4.5', en: 'Acidic lysosome', x: () => 24, y: () => H - 12, lx: 96, ly: 112 },
    ion: { ar: 'متأيّن: ما بيقدر يرجع', en: 'Ionized: cannot cross back', x: () => 120, y: () => 94, lx: 158, ly: 92 },
    trap: { ar: 'بيتركّز وبينحبس', en: 'Trapped and concentrated', x: () => 166, y: () => H - 12, lx: 158, ly: 72 },
    urine: { ar: 'بول حمضي', en: 'Acidic urine', x: () => 24, y: () => H - 12, lx: 34, ly: 112 },
    bic: { ar: 'بيكربونات: قلونة البول', en: 'Bicarbonate alkalinizes the urine', x: () => 30, y: () => 116, lx: 96, ly: 92 },
    out: { ar: 'بينطرح مع البول', en: 'Excreted in the urine', x: () => 166, y: () => H - 12, lx: 158, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    lyso: { tab: ['الـ lysosome', 'Lysosome'], end: 13, ev: [
      cap(0, 'حجرتين بينهم غشاء دهني، وكل وحدة إلها pH مختلف.', 'Two compartments separated by a lipid membrane, each with its own pH.'), [0.5, 'tag', 'up'], [1.4, 'tag', 'mem'],
      cap(2.4, 'قاعدة ضعيفة pKa 7.5، وشكلها غير المتأيّن بيعبر بسهولة.', 'A weak base, pKa 7.5; its un-ionized form crosses easily.'), [2.6, 'tag', 'neut'],
      cap(4.6, 'تحت في lysosome حمضي، الـ pH تبعه حوالي 4.5.', 'Below is an acidic lysosome, pH about 4.5.'), [4.8, 'tag', 'lyso'],
      cap(6.6, 'الوسط الحمضي بيأيّنها، والمتأيّن ما بيعبر الغشاء.', 'The acid ionizes it, and the ionized form cannot cross back.'), [6.8, 'tag', 'ion'],
      cap(9, 'فبتنحبس وبتتركّز جوّا الـ lysosome.', 'So it is trapped and concentrated inside the lysosome.'), [9.2, 'tag', 'trap'],
      cap(11, 'وهاد بيعطّل وظيفة الـ lysosome وبيأذي الخلية.', 'That disrupts lysosomal function and injures the cell.')] },
    urine: { tab: ['قلونة البول', 'Urine alkalinization'], end: 15, ev: [
      cap(0, 'نفس المبدأ، بس هالمرة بنستغلّه بالعلاج.', 'The same principle, but this time we use it as treatment.'), [0.6, 'tag', 'mem'],
      cap(2, 'الأسبرين حمض ضعيف، وشكله غير المتأيّن بينعاد امتصاصه من البول.', 'Aspirin is a weak acid; its un-ionized form is reabsorbed from the urine.'), [2.2, 'tag', 'urine'], [3.2, 'tag', 'neut'],
      cap(5, 'يعني السمّ بيرجع للدم بدل ما يطلع.', 'So the poison returns to the blood instead of leaving.'),
      cap(7, 'بنعطي بيكربونات الصوديوم وريدي فبيرتفع الـ pH بالبول.', 'We give IV sodium bicarbonate and the urine pH rises.'), [7.2, 'tag', 'bic'],
      cap(9.4, 'الأسبرين بيتأيّن، فما بيقدر يرجع عبر الغشاء.', 'Aspirin becomes ionized and can no longer cross back.'), [9.6, 'tag', 'ion'],
      cap(11.6, 'بينحبس بالبول وبتطرحه الكلية أسرع.', 'It is trapped in the urine and the kidney clears it faster.'), [11.8, 'tag', 'out'],
      cap(13.4, 'نفس الشي بينفع مع الـ phenobarbital.', 'The same works for phenobarbital.')] },
  };
  S.def('iontrap', { dive: 'body:kidney', figure: true, title: 'اصطياد الأيون', W, H, order: ['lyso', 'urine'], scenes, tags, fresh, step, paint });
})();
