/* مشهد «مبيدات الكلور العضوية على العصب» (2026-12-11), for tox-data.js (pest chapter, section 4):
   ocaxon — محور عصبي: جهد العمل بيمشي لما تفتح قنوات الصوديوم وبعدين تسكّر والبوتاسيوم بيرجّع الجهد.
            الـ DDT بيشتغل على **غشاء المحور** وبيثبّط مضخّات Na⁺/K⁺ وATPase الكالسيوم، فالقناة بتتأخّر
            بالإغلاق والعصب بيضلّ بيولّد جهود متكرّرة: فرط نشاط عصبوني ورعاش.
            والـ lindane موقعه مختلف: على **المشبك**، وبيعمل اختلاجات صرعية عنيفة.
   من شرائح 368 و372 و377. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const AY = 52, SYN = 150;                        // axon row, synapse x

  const fresh = (key) => P.base({ key, spikes: [], gate: [], ddt: 0, lind: 0, burst: 0, vesi: [], spawn: 0, musc: 0 });

  function init(s) { if (!s.gate.length) for (let i = 0; i < 9; i += 1) s.gate.push({ x: 22 + i * 14, open: 0, slow: 0 }); }

  function step(s, dt) {
    init(s);
    const t = s.t;
    if (s.key === 'ddt' && t > 5) s.ddt = Math.min(1, s.ddt + dt * 0.35);
    if (s.key === 'lindane' && t > 5) s.lind = Math.min(1, s.lind + dt * 0.35);

    const period = s.ddt > 0.4 ? 0.7 : 2.4;         // DDT makes the nerve fire repetitively
    s.spawn += dt;
    if (s.spawn > period) { s.spawn = 0; s.spikes.push({ x: 14, v: 52 }); }
    s.spikes.forEach((sp) => { sp.x += sp.v * dt; if (sp.x > SYN - 6) sp.arrived = 1; if (sp.x > W + 6) sp.dead = 1; });
    s.spikes = s.spikes.filter((sp) => !sp.dead);

    s.gate.forEach((gt) => {
      const near = s.spikes.some((sp) => Math.abs(sp.x - gt.x) < 9);
      if (near) gt.open = 1;
      else gt.open = Math.max(0, gt.open - dt * (s.ddt > 0.4 ? 0.7 : 3.2));   // closing is delayed by DDT
      gt.slow = s.ddt;
    });

    // synapse: vesicles released on each arriving spike (and chaotically under lindane)
    const arr = s.spikes.filter((sp) => sp.arrived && !sp.fired);
    arr.forEach((sp) => { sp.fired = 1; for (let i = 0; i < 3; i += 1) s.vesi.push({ x: SYN, y: AY + P.rnd(-5, 5), v: P.rnd(14, 24), a: 1 }); });
    if (s.lind > 0.3 && Math.random() < dt * 14) s.vesi.push({ x: SYN, y: AY + P.rnd(-7, 7), v: P.rnd(16, 30), a: 1 });
    s.vesi.forEach((v) => { v.x += v.v * dt; v.a -= dt * 0.7; });
    s.vesi = s.vesi.filter((v) => v.a > 0.08);

    if (s.ddt > 0.5 || s.lind > 0.5) s.musc = Math.min(1, s.musc + dt * 0.3);
    if (s.lind > 0.6) s.burst = 0.5 + 0.5 * Math.sin(t * 9);
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#141a2b', '#1a2236', 6);
    // the axon with its myelin segments
    P.rect(g, 10, AY - 9, SYN - 14, 18, '#1e3a8a');
    P.rect(g, 10, AY - 7, SYN - 14, 14, '#2563eb');
    for (let i = 0; i < 5; i += 1) P.blob(g, 26 + i * 28, AY, 11, 10, '#e0e7ff', '#3730a3', '#ffffff');
    P.blob(g, 14, AY, 9, 9, '#1d4ed8', '#1e3a8a', '#93c5fd');
    P.membrane(g, AY + 12, 10, SYN, { head: '#c7d2fe', edge: '#3730a3', tail: '#818cf8', gap: 7 });

    // the sodium gates along the membrane
    s.gate.forEach((gt) => {
      const c = gt.open > 0.5 ? (gt.slow > 0.4 ? '#f43f5e' : '#22c55e') : '#334155';
      P.cell(g, gt.x - 3, AY + 10, 7, 11, c, '#0f172a');
      if (gt.open > 0.5) P.mol(g, gt.x, AY + 24, '#60a5fa', { r: 1.5 });
      if (gt.slow > 0.4 && gt.open > 0.5) P.ring(g, gt.x, AY + 15, 6 + ((s.t * 9) % 3), 'rgba(244,63,94,.4)');
    });

    // the travelling action potentials
    s.spikes.forEach((sp) => { P.glow(g, sp.x, AY, 13, '250,204,21', 0.5);
      P.rect(g, sp.x - 2, AY - 9, 4, 18, 'rgba(253,224,71,.8)'); });

    // the synapse at the right
    P.blob(g, SYN, AY, 13, 14, '#1d4ed8', '#1e3a8a', '#93c5fd');
    P.rect(g, SYN + 13, AY - 12, 3, 24, '#0f172a');
    P.blob(g, SYN + 26, AY, 12, 14, '#7c3aed', '#3b0764', '#c4b5fd');
    s.vesi.forEach((v) => P.mol(g, v.x, v.y, `rgba(167,243,208,${v.a})`, { r: 1.5 }));
    if (s.burst > 0.4) P.glow(g, SYN + 12, AY, 18, '167,139,250', 0.35 * s.burst);

    // the muscle below, twitching as the nerve misfires
    const tw = s.musc * (1 + Math.sin(s.t * (s.lind > 0.4 ? 14 : 7)) * 0.6);
    for (let i = 0; i < 6; i += 1) {
      const y = 100 + Math.round(Math.sin(s.t * 6 + i) * tw * 3);
      P.rect(g, 18 + i * 28, y, 22, 9, P.mix('#9f1239', '#f43f5e', s.musc));
      P.rect(g, 18 + i * 28, y + 2, 22, 2, 'rgba(255,255,255,.2)');
    }
    // the agent itself, drifting in
    if (s.ddt > 0) for (let i = 0; i < 3; i += 1) P.mol(g, 30 + i * 18, 84 - s.ddt * 10, '#a3e635', { r: 2 });
    if (s.lind > 0) for (let i = 0; i < 3; i += 1) P.mol(g, SYN + 4 + i * 8, 84 - s.lind * 12, '#fb923c', { r: 2 });
  }

  const tags = {
    axon: { ar: 'محور عصبي', en: 'Axon', x: () => 70, y: () => AY, lx: 34, ly: 12 },
    gates: { ar: 'قنوات الصوديوم', en: 'Sodium channels', x: () => 70, y: () => AY + 15, lx: 34, ly: 72 },
    ap: { ar: 'جهد العمل ماشي', en: 'The action potential travels', x: (s) => (s.spikes[0] ? s.spikes[0].x : 40), y: () => AY - 12, lx: 96, ly: 12 },
    ddt: { ar: 'DDT على غشاء المحور', en: 'DDT acts on the axonal membrane', x: () => 48, y: () => 80, lx: 34, ly: 92 },
    slow: { ar: 'القنوات بتتأخّر بالإغلاق', en: 'The channels close too slowly', x: () => 92, y: () => AY + 15, lx: 96, ly: 92 },
    rep: { ar: 'العصب بيضلّ يولّد جهود', en: 'The nerve fires repetitively', x: () => 110, y: () => AY - 12, lx: 158, ly: 12 },
    hyper: { ar: 'فرط نشاط عصبوني ورعاش', en: 'Neuronal hyperactivity and tremor', x: () => 96, y: () => 104, lx: 96, ly: 112 },
    syn: { ar: 'المشبك', en: 'The synapse', x: () => SYN + 13, y: () => AY, lx: 158, ly: 32 },
    lind: { ar: 'Lindane على المشبك', en: 'Lindane acts at the synapse', x: () => SYN + 8, y: () => 80, lx: 158, ly: 92 },
    conv: { ar: 'اختلاجات صرعية عنيفة', en: 'Violent epileptiform convulsions', x: () => 96, y: () => 104, lx: 34, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    ddt: { tab: ['DDT', 'DDT'], end: 15, ev: [
      cap(0, 'محور عصبي، وقنوات الصوديوم على غشاه.', 'An axon, with sodium channels along its membrane.'), [0.4, 'tag', 'axon'], [1.4, 'tag', 'gates'],
      cap(2.4, 'جهد العمل بيمشي: القناة بتفتح وبعدين بتسكّر بسرعة.', 'The action potential travels: each channel opens, then shuts quickly.'), [2.6, 'tag', 'ap'],
      cap(5, 'بيجي الـ DDT، وموقع عمله غشاء المحور نفسه.', 'DDT arrives; its site of action is the axonal membrane itself.'), [5.2, 'tag', 'ddt'],
      cap(7, 'بيثبّط مضخّات Na⁺ وK⁺ وMg²⁺ وATPase الكالسيوم.', 'It inhibits the Na⁺, K⁺ and Mg²⁺ ATPases and the calcium ATPase.'),
      cap(8.8, 'فالقنوات بتتأخّر بالإغلاق.', 'So the channels are slow to close.'), [9, 'tag', 'slow'],
      cap(10.6, 'والعصب بيضلّ يولّد جهود ورا بعض.', 'And the nerve keeps firing one potential after another.'), [10.8, 'tag', 'rep'],
      cap(12.6, 'النتيجة فرط نشاط عصبوني ورعاش — علامة كل الكلور العضوية.', 'The result is neuronal hyperactivity and tremor — the organochlorine signature.'), [12.8, 'tag', 'hyper']] },
    lindane: { tab: ['Lindane', 'Lindane'], end: 14, ev: [
      cap(0, 'نفس العصب، بس هلأ منركّز على نهايته.', 'The same nerve, but now we watch its ending.'), [0.5, 'tag', 'axon'], [1.6, 'tag', 'syn'],
      cap(3, 'بالمشبك بتنطلق حويصلات ناقل عصبي مع كل جهد.', 'At the synapse, vesicles of neurotransmitter are released with each potential.'),
      cap(5, 'الـ lindane موقعه مختلف عن الـ DDT: على المشبك.', 'Lindane differs from DDT: it acts at the synapse.'), [5.2, 'tag', 'lind'],
      cap(7, 'وإله تأثيرات مثيرة ومثبّطة بنفس الوقت.', 'It has both excitatory and inhibitory effects.'),
      cap(8.8, 'فبيصير إطلاق فوضوي وتنبيه شديد للجهاز العصبي.', 'The release becomes chaotic and the nervous system is over-stimulated.'),
      cap(10.6, 'النتيجة اختلاجات صرعية عنيفة سريعة البدء.', 'The result is violent epileptiform convulsions of rapid onset.'), [10.8, 'tag', 'conv'],
      cap(12.4, 'وبعدها إما موت أو تعافي خلال 24 ساعة.', 'Followed by death or recovery within 24 hours.')] },
  };
  S.def('ocaxon', { dive: 'body:nerve', figure: true, title: 'الكلور العضوية والعصب', W, H, order: ['ddt', 'lindane'], scenes, tags, fresh, step, paint });
})();
