/* مشهد «الكينولونات» (2026-12-06), for medchem-notes.js («Quinolones: mechanism»):
   one tab: DNA gyrase (topoisomerase II, the target in Gram-ve) or topoisomerase IV (Gram+ve) cuts both strands,
   passes another segment through to relieve the twisting, and seals the cut again. A quinolone binds the
   enzyme–DNA complex while the DNA is cut and holds it there: the strand stays broken, replication runs into it,
   and the breaks kill the bacterium. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CY = 70;

  const fresh = (key) => P.base({ key, cyc: 0, open: 0, trap: 0, fork: 0, breaks: [] });

  function step(s, dt) {
    const t = s.t;
    // the enzyme opens and closes the DNA every 2 s; once trapped it stays open
    const ph = (t % 2) / 2;
    s.trap = t > 5 ? Math.min(1, (t - 5) / 0.6) : 0;
    s.open = s.trap >= 1 ? 1 : ph < 0.3 ? ph / 0.3 : ph < 0.6 ? 1 : Math.max(0, 1 - (ph - 0.6) / 0.3);
    s.pass = s.trap >= 1 ? 0 : ph > 0.3 && ph < 0.6 ? (ph - 0.3) / 0.3 : ph >= 0.6 ? 1 : 0;
    if (t > 7) s.fork = Math.min(1, (t - 7) / 2.4);
    if (s.fork >= 1 && s.breaks.length < 6 && Math.random() < dt * 3) s.breaks.push({ x: P.rnd(16, 176), y: CY + P.rnd(-30, 30) });
  }

  function strand(g, x0, x1, off, col, t) {
    for (let x = x0; x < x1; x += 1) { const y = CY + Math.sin(x * 0.18 + off) * 5; P.px(g, x, y, 1, 2, col); }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    const gap = Math.round(s.open * 10), cx = 96;
    // the main DNA duplex, cut in the middle when open
    strand(g, 0, cx - gap, 0, '#38bdf8'); strand(g, 0, cx - gap, Math.PI, '#4ade80');
    strand(g, cx + gap, W, 0, '#38bdf8'); strand(g, cx + gap, W, Math.PI, '#4ade80');
    // the second segment passing through the gap (vertical)
    const py = P.lerp(30, 110, s.pass || 0);
    if (s.trap < 1) for (let y = py - 18; y < py + 18; y += 1) { P.px(g, cx - 2 + Math.round(Math.sin(y * 0.3) * 2), y, 2, 1, '#a78bfa'); }
    // the enzyme: two halves clamped around the cut
    P.rect(g, cx - gap - 10, CY - 14, 8, 28, 'rgba(251,191,36,.75)'); P.rect(g, cx + gap + 2, CY - 14, 8, 28, 'rgba(251,191,36,.75)');
    // the quinolone wedged into the cut
    if (s.trap > 0) { const y = P.lerp(10, CY, P.ease(s.trap)); P.rect(g, cx - 4, y - 3, 8, 6, '#f43f5e'); P.px(g, cx - 1, y - 1, 2, 2, '#fecdd3'); }
    // the replication fork coming in from the left
    if (s.fork > 0) { const fx = P.lerp(0, cx - gap - 12, s.fork); P.line(g, fx, CY - 4, fx - 10, CY - 14, '#e2e8f0'); P.line(g, fx, CY + 4, fx - 10, CY + 14, '#e2e8f0'); P.blob(g, fx, CY, 4, 4, '#94a3b8', 'rgba(0,0,0,.5)'); }
    s.breaks.forEach((b) => { P.line(g, b.x - 4, b.y - 4, b.x + 4, b.y + 4, '#f87171', 2); P.line(g, b.x + 4, b.y - 4, b.x - 4, b.y + 4, '#f87171', 2); });
  }

  const tags = {
    gyr: { ar: 'DNA gyrase (topo II): Gram-ve · topo IV: Gram+ve', en: 'DNA gyrase (topo II): Gram-ve · topo IV: Gram+ve', x: () => 86, y: () => CY - 14, lx: 96, ly: 14 },
    cut: { ar: 'بيقطع الخيطين، بيمرّر قطعة، وبيرجع يلزّق', en: 'Cuts both strands, passes a segment, reseals', x: () => 96, y: () => CY, lx: 96, ly: 118 },
    q: { ar: 'الكينولون بيثبّت المعقّد والـ DNA مقطوع', en: 'The quinolone locks the complex while DNA is cut', x: () => 96, y: () => CY, lx: 110, ly: 34 },
    fork: { ar: 'التضاعف بيصطدم بالقطع', en: 'Replication runs into the break', x: () => 60, y: () => CY, lx: 40, ly: 104 },
    die: { ar: 'كسور بالـ DNA ← موت البكتيريا', en: 'DNA breaks → the bacterium dies', x: (s) => (s.breaks[0] ? s.breaks[0].x : 150), y: (s) => (s.breaks[0] ? s.breaks[0].y : CY), lx: 150, ly: 118 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    gyr: { tab: ['الآلية', 'Mechanism'], end: 13, ev: [
      cap(0, 'الإنزيم بيقطع خيطين الـ DNA، بيمرّر قطعة تانية، وبيرجع يلزّق: هيك بيفكّ الالتواء.', 'The enzyme cuts both strands, passes another segment, and reseals: untwisting the DNA.'), [0.6, 'tag', 'gyr'], [2.2, 'tag', 'cut'],
      cap(5, 'الكينولون بيرتبط بالمعقّد لحظة القطع وبيثبّته: الخيط بيضلّ مقطوع.', 'The quinolone binds the complex at the cut and holds it: the strand stays broken.'), [5.6, 'tag', 'q'],
      cap(7.4, 'شوكة التضاعف بتصطدم فيه...', 'The replication fork runs into it...'), [8, 'tag', 'fork'],
      cap(9.8, '...وكسور الـ DNA بتقتل البكتيريا. والـ 6-fluoro و 7-piperazinyl بيوسّعوا الطيف.', '...and DNA breaks kill the bacterium. 6-fluoro + 7-piperazinyl widen the spectrum.'), [10.6, 'tag', 'die']] },
  };
  S.def('gyrase', { dive: 'dish', title: 'الكينولونات', W, H, order: ['gyr'], scenes, tags, fresh, step, paint });
})();
