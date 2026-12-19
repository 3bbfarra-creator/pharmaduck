/* مشهد «من وين بيجي الـ lead؟» (2026-12-16), for dd-data.js (leads, sections 1 and 4):
   ligand — الليغاند الطبيعي هو أول lead: الدوبامين بيرتبط بمستقبله، وبنعدّل بنيته لنوصل لدواء زي الـ rotigotine (شرائح 13، 36–38).
   clinic — قصة الـ sildenafil: بيثبّط PDE-5 فبيضل الـ cGMP ويتوسّع الوعاء؛ انصمّم للذبحة، وبالـ Phase I
            المتطوّعين حكوا عن تحسّن الانتصاب، فصار علاج الـ erectile dysfunction (شرائح 46–47). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const RXc = 96, RY = 74;                                   // the receptor's pocket

  const fresh = (key) => P.base({ key, g: [], spawn: 0 });
  function step(s, dt) {
    if (s.key !== 'clinic') return;
    // cGMP is made all the time; PDE-5 eats it unless sildenafil sits in it
    s.spawn += dt * 6;
    while (s.spawn > 1) { s.spawn -= 1; s.g.push({ x: P.rnd(20, 172), y: P.rnd(40, 92), k: 0 }); }
    const blocked = s.t > 4;
    s.g.forEach((q) => { q.k += dt; if (!blocked && q.x > 120 && q.x < 150) q.dead = 1; q.x += Math.sin(q.k * 3 + q.y) * dt * 10; });
    s.g = s.g.filter((q) => !q.dead && q.k < (blocked ? 9 : 2.2));
  }

  function receptor(g, on) {
    P.stripes(g, 0, 92, '#0d2430', '#11303a', 6); P.stripes(g, 104, H, '#2a1630', '#33193a', 6);
    P.membrane(g, 92, 0, W);
    P.rect(g, RXc - 18, 66, 10, 46, on ? '#34d399' : '#5b6f9e'); P.rect(g, RXc + 8, 66, 10, 46, on ? '#34d399' : '#5b6f9e');
    P.rect(g, RXc - 8, 96, 16, 16, on ? '#059669' : '#3b4a70');
    if (on) { P.glow(g, RXc, 112, 22, '52,211,153', 0.45); for (let i = 0; i < 3; i += 1) P.px(g, RXc - 6 + i * 6, 118 + ((i * 5) % 6), 2, 2, '#a7f3d0'); }
  }
  function paintLigand(g, s) {
    const t = s.t;
    const dop = t < 5.2, on = (t > 2.2 && t < 5.2) || t > 8.6;
    receptor(g, on);
    if (dop) {   // dopamine: a ring with two OH and a short chain to the amine
      const y = t < 2.2 ? P.lerp(14, RY, P.ease(t / 2.2)) : RY, a = t > 4.4 ? 1 - (t - 4.4) / 0.8 : 1;
      if (a > 0) { g.globalAlpha = a; P.blob(g, RXc - 4, y, 6, 6, '#f2cf4a', '#a88a1c'); P.disc(g, RXc - 11, y - 5, 2, '#ef4444'); P.disc(g, RXc - 11, y + 3, 2, '#ef4444'); P.line(g, RXc + 2, y, RXc + 9, y - 6, '#e2e8f0', 2); P.disc(g, RXc + 10, y - 7, 2, '#60a5fa'); g.globalAlpha = 1; }
    } else {     // rotigotine: the same ring and amine plus the extra rings that make it a drug
      const y = t < 8.6 ? P.lerp(14, RY, P.ease(Math.max(0, (t - 6.4) / 2.2))) : RY;
      P.blob(g, RXc - 4, y, 6, 6, '#f2cf4a', '#a88a1c'); P.disc(g, RXc - 11, y - 3, 2, '#ef4444');
      P.blob(g, RXc + 8, y - 4, 5, 5, '#c084fc', '#6b21a8'); P.disc(g, RXc + 14, y - 9, 2, '#60a5fa');
      P.line(g, RXc + 16, y - 10, RXc + 26, y - 16, '#e2e8f0', 2); P.blob(g, RXc + 31, y - 18, 5, 4, '#94a3b8', '#334155');
      if (t > 5.2 && t < 6.6) P.brackets(g, RXc - 14, y - 26, 52, 34, '#fde68a', 4);
    }
  }
  function paintClinic(g, s) {
    const blocked = s.t > 4, n = s.g.length, open = Math.min(1, n / 40);
    P.stripes(g, 0, H, '#1c1420', '#22182a', 6);
    // the vessel: its walls move apart as cGMP builds up
    const top = 26 - open * 12, bot = 106 + open * 12;
    P.rect(g, 0, top - 8, W, 8, '#be6a7d'); P.rect(g, 0, bot, W, 8, '#be6a7d');
    P.rect(g, 0, top, W, 1, '#fda4af'); P.rect(g, 0, bot - 1, W, 1, '#fda4af');
    s.g.forEach((q) => P.px(g, q.x, q.y, 2, 2, '#38bdf8'));
    // PDE-5: a mouth that eats cGMP; sildenafil plugs it
    const m = blocked ? 0 : Math.abs(Math.sin(s.t * 6)) * 5;
    P.blob(g, 135, 66, 12, 12, '#f97316', '#9a3412');
    P.rect(g, 123, 66 - m, 10, m * 2 + 1, '#1c1420');
    if (blocked) { P.blob(g, 126, 66, 4, 4, '#a3e635', '#3f6212'); P.glow(g, 126, 66, 10, '163,230,53', 0.4); }
  }
  const paint = (g, s) => (s.key === 'ligand' ? paintLigand(g, s) : paintClinic(g, s));

  const tags = {
    rec: { ar: 'المستقبل', en: 'Receptor', x: () => RXc + 18, y: () => 80, lx: 150, ly: 60 },
    dop: { ar: 'الدوبامين: الليغاند الطبيعي', en: 'Dopamine: the endogenous ligand', x: () => RXc, y: () => RY, lx: 40, ly: 20 },
    sig: { ar: 'الإشارة جوّا الخلية', en: 'Signal inside the cell', x: () => RXc, y: () => 116, lx: 40, ly: 124 },
    roti: { ar: 'Rotigotine: نفس الأساس، بنية معدّلة', en: 'Rotigotine: same core, modified', x: () => RXc + 20, y: () => RY - 12, lx: 150, ly: 22 },
    pde: { ar: 'الـ PDE-5 بيكسّر الـ cGMP', en: 'PDE-5 breaks down cGMP', x: () => 135, y: () => 66, lx: 160, ly: 40 },
    cgmp: { ar: 'الـ cGMP بيرخّي الوعاء', en: 'cGMP relaxes the vessel', x: (s) => (s.g[0] ? s.g[0].x : 60), y: (s) => (s.g[0] ? s.g[0].y : 60), lx: 40, ly: 50 },
    sild: { ar: 'Sildenafil بيسكّر الـ PDE-5', en: 'Sildenafil blocks PDE-5', x: () => 126, y: () => 66, lx: 100, ly: 100 },
    wide: { ar: 'الوعاء بيتوسّع', en: 'The vessel widens', x: () => 60, y: () => 16, lx: 40, ly: 6 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    ligand: { tab: ['الليغاند الطبيعي', 'Endogenous ligand'], end: 11.5, ev: [
      cap(0, 'المرض ممكن سببه نقص مادة طبيعية، زي الدوبامين بالباركنسون.', 'A disease can come from too little of a natural substance, like dopamine in Parkinson’s.'), [0.3, 'tag', 'rec'],
      cap(2.2, 'الدوبامين بيرتبط بمستقبله وبيشغّله، فهو أول lead.', 'Dopamine binds and switches on its receptor, so it is the first lead.'), [2.3, 'tag', 'dop'], [2.8, 'tag', 'sig'],
      cap(5.2, 'بنضل على نفس الأساس، وبنعدّل البنية…', 'We keep the same core and modify the structure…'),
      cap(8.6, '…لحد ما نوصل لدواء زي الـ rotigotine للباركنسون والـ restless leg.', '…until we reach a drug like rotigotine for Parkinson’s and restless legs.'), [8.7, 'tag', 'roti']] },
    clinic: { tab: ['الـ sildenafil', 'Sildenafil'], end: 13, ev: [
      cap(0, 'الـ sildenafil انصمّم للذبحة: الـ PDE-5 بيكسّر الـ cGMP اللي بيوسّع الأوعية.', 'Sildenafil was designed for angina: PDE-5 breaks down cGMP, which dilates vessels.'), [0.4, 'tag', 'pde'], [1.4, 'tag', 'cgmp'],
      cap(4, 'بيسكّر الـ PDE-5، فالـ cGMP بيضل والوعاء بيتوسّع.', 'It blocks PDE-5, so cGMP stays and the vessel widens.'), [4.1, 'tag', 'sild'], [6, 'tag', 'wide'],
      cap(8, 'بالـ Phase II أثره عالذبحة أقل من المتوقّع، والمتطوّعين حكوا عن تحسّن الانتصاب.', 'In Phase II it did less for angina; volunteers reported improved erections.'),
      cap(10.6, 'هيك صار علاج للـ erectile dysfunction: lead من الملاحظة السريرية.', 'So it became a treatment for erectile dysfunction: a lead from clinical observation.')] },
  };
  S.def('ddlead', { title: 'من وين بيجي الـ lead؟', W, H, order: ['ligand', 'clinic'], scenes, tags, fresh, step, paint });
})();
