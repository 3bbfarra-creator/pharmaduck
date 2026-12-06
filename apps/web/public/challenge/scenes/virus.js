/* مشهد «دورة حياة الفيروس» (2026-12-05): خلية فيها نواة، وفيروس بغلاف بروتيني (capsid) وجوّاه مادته الوراثية (أحمر):
   cycle — التصاق بمستقبل ← دخول وتعرية (الغلاف بيروح) ← نسخ المادة الوراثية وتصنيع البروتينات بأدوات الخلية ← تجميع
           ← خروج بالتبرعم (بياخد غلاف من غشاء الخلية) أو بانفجار الخلية.
   acv   — الأسيكلوفير (للهربس): بيتفعّل بإنزيم الفيروس (thymidine kinase) وبيوقف نسخ الـ DNA، فما في فيروسات جديدة.
   osel  — الأوسيلتاميفير (للإنفلونزا): بيسكّر النورامينيداز، فالفيروسات الجديدة بتضل لازقة بسطح الخلية وما بتنتشر. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CL = 44, CT = 30, NX = 132, NY = 88;              // cell left/top edge, nucleus
  const fresh = (key) => P.base({ key, v: { x: 14, y: 14, cap: 1 }, gen: [], prot: [], kids: [], stuck: 0, block: 0 });
  function step(s, dt) {
    const t = s.t, v = s.v, k = s.key;
    if (t < 2) { v.x += (CL - 4 - v.x) * dt * 1.6; v.y += (CT + 20 - v.y) * dt * 1.6; }              // attach
    else if (t < 4) { v.x += (CL + 24 - v.x) * dt * 1.5; v.y += (CT + 30 - v.y) * dt * 1.5; v.cap = Math.max(0, 1 - (t - 2.8)); }   // enter, uncoat
    else if (t < 5.5) { v.x += (NX - v.x) * dt * 1.4; v.y += (NY - v.y) * dt * 1.4; }               // genome to the nucleus
    // copying the genome (blocked by acyclovir)
    if (t > 5.5 && t < 9 && s.gen.length < 6) { if (k === 'acv') s.block = Math.min(1, s.block + dt); else if (Math.random() < dt * 2.2) s.gen.push({ x: NX + P.rnd(-8, 8), y: NY + P.rnd(-6, 6) }); }
    if (t > 6 && t < 9 && s.prot.length < 18 && k !== 'acv' && Math.random() < dt * 6) s.prot.push({ x: P.rnd(60, 110), y: P.rnd(60, 115) });
    // assembly: genome + proteins → new virions
    if (t > 9 && !s.kids.length && k !== 'acv') s.gen.forEach((gn, i) => s.kids.push({ x: gn.x, y: gn.y, tx: 70 + i * 18, ty: CT + 2, out: 0 }));
    if (t > 9) { s.gen = []; s.prot = s.prot.slice(0, Math.max(0, s.prot.length - Math.round(dt * 40))); }
    s.kids.forEach((c, i) => {
      if (t < 11) { c.x += (c.tx - c.x) * dt * 1.6; c.y += (c.ty + 8 - c.y) * dt * 1.6; }
      else if (k === 'osel') { c.y += (c.ty - 6 - c.y) * dt * 2; s.stuck = 1; }                       // budded but stuck
      else { c.out = Math.min(1, c.out + dt * 0.5); c.y = P.lerp(c.ty, 12, c.out) + Math.sin(t * 2 + i) * 2; c.x += (i % 2 ? 6 : -6) * dt; }
    });
  }
  function virion(g, x, y, cap, env) {
    if (env) P.ring(g, x, y, 6, '#fbcfe8');
    if (cap > 0.05) { const c = `rgba(125,211,252,${cap.toFixed(2)})`; P.disc(g, x, y, 4, c); for (let a = 0; a < 6.28; a += 1.05) P.px(g, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 1, 1, c); }
    P.line(g, x - 2, y - 1, x, y + 1, '#ef4444'); P.line(g, x, y + 1, x + 2, y - 1, '#ef4444');
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#101826', '#121b2b', 6);
    P.rect(g, CL, CT, W - CL - 4, H - CT - 4, '#1f2e24'); for (let x = CL; x < W - 4; x += 3) P.rect(g, x, CT, 2, 2, '#86efac'); for (let y = CT; y < H - 4; y += 3) P.rect(g, CL, y, 2, 2, '#86efac');
    P.rect(g, CL - 3, CT + 16, 3, 8, '#facc15');                                                       // the receptor
    P.blob(g, NX, NY, 20, 20, '#3b2a4a', '#c4b5fd', 'rgba(196,181,253,.4)'); for (let i = 0; i < 10; i += 1) P.px(g, NX - 12 + (i * 7) % 24, NY - 10 + (i * 11) % 20, 2, 1, '#6d28d9');   // chromatin
    for (let i = 0; i < 12; i += 1) P.px(g, 60 + (i * 17) % 50, 50 + (i * 23) % 60, 2, 2, '#64748b');   // ribosomes
    const v = s.v;
    if (s.t < 5.5 || s.key === 'acv') virion(g, v.x, v.y, v.cap, 0);
    s.gen.forEach((gn) => { P.line(g, gn.x - 2, gn.y - 1, gn.x, gn.y + 1, '#ef4444'); P.line(g, gn.x, gn.y + 1, gn.x + 2, gn.y - 1, '#ef4444'); });
    s.prot.forEach((p) => P.px(g, p.x, p.y, 2, 2, '#7dd3fc'));
    s.kids.forEach((c) => virion(g, c.x, c.y, 1, s.t > 11));
    if (s.block > 0.5) { P.line(g, NX - 10, NY - 10, NX + 10, NY + 10, '#f87171', 2); P.line(g, NX - 10, NY + 10, NX + 10, NY - 10, '#f87171', 2); }
    if (s.stuck) s.kids.forEach((c) => P.line(g, c.x, c.y + 6, c.x, CT, '#f87171'));
  }
  const tags = {
    cell: { ar: 'خلية المضيف', en: 'Host cell', always: true, x: () => 170, y: () => 120 },
    nuc: { ar: 'النواة', en: 'Nucleus', always: true, x: () => NX, y: () => NY + 26 },
    att: { ar: 'التصاق بمستقبل', en: 'Attachment', x: () => CL - 4, y: () => CT + 20, lx: 22, ly: 70 },
    unc: { ar: 'دخول وتعرية', en: 'Entry & uncoating', x: (s) => s.v.x, y: (s) => s.v.y, lx: 24, ly: 104 },
    rep: { ar: 'نسخ المادة الوراثية', en: 'Genome replication', x: () => NX, y: () => NY, lx: 150, ly: 20 },
    syn: { ar: 'تصنيع البروتينات', en: 'Protein synthesis', x: () => 80, y: () => 80, lx: 22, ly: 108 },
    asm: { ar: 'تجميع', en: 'Assembly', x: (s) => (s.kids[0] ? s.kids[0].x : 80), y: (s) => (s.kids[0] ? s.kids[0].y : 40), lx: 22, ly: 70 },
    rel: { ar: 'خروج بالتبرعم', en: 'Release (budding)', x: (s) => (s.kids[2] ? s.kids[2].x : 100), y: (s) => (s.kids[2] ? s.kids[2].y : 20), lx: 150, ly: 20 },
    acv: { ar: 'أسيكلوفير: وقف نسخ الـ DNA', en: 'Acyclovir blocks DNA polymerase', x: () => NX, y: () => NY, lx: 150, ly: 20 },
    osel: { ar: 'أوسيلتاميفير: لازقين بالسطح', en: 'Neuraminidase blocked', x: (s) => (s.kids[1] ? s.kids[1].x : 100), y: () => CT - 4, lx: 150, ly: 14 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const start = [cap(0, 'الفيروس بيلتصق بمستقبل على سطح الخلية.', 'The virus attaches to a receptor on the cell.'), [0.8, 'tag', 'att'],
    cap(2, 'بيدخل وبيتعرّى: الغلاف بيروح والمادة الوراثية بتنحرّر.', 'It enters and uncoats, freeing its genome.'), [2.5, 'tag', 'unc']];
  const scenes = {
    cycle: { tab: ['الدورة', 'The cycle'], end: 15, ev: [...start,
      cap(5, 'بيستعمل أدوات الخلية لينسخ مادته الوراثية ويصنع بروتيناته.', 'It uses the cell’s machinery to copy its genome and make proteins.'), [5.8, 'tag', 'rep'], [7, 'tag', 'syn'],
      cap(9, 'القطع بتتجمّع فيروسات جديدة…', 'The parts assemble into new virions…'), [9.5, 'tag', 'asm'],
      cap(11, '…وبتطلع بالتبرعم وبتاخد غلاف من غشاء الخلية، لتعدي خلايا تانية.', '…which bud out, taking an envelope, to infect new cells.'), [11.5, 'tag', 'rel']] },
    acv: { tab: ['أسيكلوفير', 'Acyclovir'], end: 12, ev: [...start,
      cap(5, 'الأسيكلوفير بيتفعّل بإنزيم الفيروس، وبيوقف نسخ الـ DNA.', 'Activated by viral thymidine kinase, acyclovir stops DNA copying.'), [6, 'tag', 'acv'],
      cap(9, 'ما في نسخ، فما في فيروسات جديدة؛ وهيك بيأثر على الخلايا المصابة بس.', 'No copies, no new virions — and only infected cells are hit.')] },
    osel: { tab: ['أوسيلتاميفير', 'Oseltamivir'], end: 15, ev: [...start,
      cap(5, 'الفيروس بيتكاثر عادي…', 'Replication goes on…'),
      cap(11, '…بس الأوسيلتاميفير بيسكّر النورامينيداز، فالفيروسات بتضل لازقة بالخلية وما بتنتشر.', '…but oseltamivir blocks neuraminidase: new virions stay stuck.'), [11.5, 'tag', 'osel']] },
  };
  S.def('virus', { dive: 'body:lung', title: 'دورة حياة الفيروس', W, H, order: ['cycle', 'acv', 'osel'], scenes, tags, fresh, step, paint });
})();
