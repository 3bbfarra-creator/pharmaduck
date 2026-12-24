/* مشهد «شوكة التضاعف» (2026-12-06), for genetics-data.js (repl, sec 3–4):
   fork — helicase unwinds the parent duplex, SSB proteins hold the single strands, topoisomerase relieves the
          overwinding ahead, primase lays an RNA primer and DNA polymerase extends the leading strand continuously
          5′→3′ toward the fork (slides 81–88).
   lag  — the other template runs the other way, so the lagging strand is made in Okazaki fragments, each started by
          its own primer, built away from the fork; the primers are removed (RNase H / pol I) and DNA ligase joins the
          pieces (slides 88–89). Template top: 3′ left → 5′ right; bottom: 5′ left → 3′ right. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const TY = 36, BY = 96, DY1 = 62, DY2 = 70;     // template rows and the parental duplex rows
  const BC = ['#22c55e', '#ef4444', '#facc15', '#3b82f6'];

  const fresh = (key) => P.base({ key, fork: 44, lead: 10, frs: [], spin: 0, swept: 0 });

  function step(s, dt) {
    const t = s.t;
    const go = s.key === 'fork' ? t > 1.5 : t > 0.8;
    if (go) s.fork = Math.min(176, s.fork + dt * (s.key === 'fork' ? 9 : 10));
    s.spin += dt * 6;
    if (s.key === 'fork' && t > 5) s.lead = Math.min(s.fork - 10, s.lead + dt * 14);
    if (s.key === 'lag') {
      s.lead = Math.max(s.lead, s.fork - 10);
      const last = s.frs[s.frs.length - 1];
      if (s.fork < 170 && (!last ? s.fork > 56 : s.fork - last.r > 30)) s.frs.push({ r: s.fork - 8, l: s.fork - 8, born: t, done: 0, prim: 1, join: 0 });
      s.frs.forEach((f, i) => {
        const stop = i === 0 ? 8 : s.frs[i - 1].r + 1;
        if (t - f.born > 0.6 && f.l > stop) f.l = Math.max(stop, f.l - dt * 18);
        if (f.l <= stop && !f.done) f.done = t;
        if (f.done && t > 9 && t - f.done > 0.8) f.prim = 0;
        if (i > 0 && !s.frs[i - 1].prim && t > 10.5) f.join = Math.min(1, f.join + dt * 1.5);
      });
    }
  }

  // a strand with its bases sticking toward y + dir*len
  function strand(g, x0, x1, y, dir, col, seed) {
    for (let x = Math.round(x0); x < x1; x += 1) {
      P.px(g, x, y, 1, 2, col);
      if (x % 3 === 0) P.px(g, x, dir > 0 ? y + 2 : y - 3, 1, 3, BC[((x + seed) / 3 | 0) % 4]);
    }
  }
  function enzyme(g, x, y, rx, ry, fill, edge) { P.blob(g, x, y, rx, ry, fill, edge); }

  function paint(g, s) {
    const t = s.t, F = s.fork;
    P.stripes(g, 0, H, '#14223a', '#172843', 6);
    // parental duplex ahead of the fork
    for (let x = Math.round(F + 8); x < W; x += 1) {
      P.px(g, x, DY1, 1, 2, '#e2e8f0'); P.px(g, x, DY2, 1, 2, '#e2e8f0');
      if (x % 3 === 0) { P.px(g, x, DY1 + 2, 1, 3, BC[(x / 3 | 0) % 4]); P.px(g, x, DY2 - 3, 1, 3, BC[((x / 3 | 0) + 2) % 4]); }
    }
    // overwinding twists ahead of the fork, and topoisomerase easing them
    for (let i = 0; i < 3; i += 1) P.ring(g, F + 22 + i * 7, 66, 4 - i, 'rgba(250,204,21,.5)');
    enzyme(g, Math.min(186, F + 30), 66, 6, 7, '#fb923c', '#9a3412');
    // the two unwound templates
    P.line(g, F + 8, DY1, F - 6, TY, '#e2e8f0', 2); P.line(g, F + 8, DY2, F - 6, BY, '#e2e8f0', 2);
    strand(g, 0, F - 6, TY, 1, '#e2e8f0', 0);
    strand(g, 0, F - 6, BY, -1, '#e2e8f0', 2);
    // leading strand (top), primer at its 5′ start
    if (s.lead > 10) { strand(g, 10, s.lead, TY + 8, -1, '#22d3ee', 1); P.rect(g, 10, TY + 8, 6, 2, '#f43f5e'); enzyme(g, s.lead + 3, TY + 8, 7, 6, '#34d399', '#065f46'); }
    // SSB proteins on the single-stranded lagging template near the fork
    for (let i = 0; i < 3; i += 1) { const x = F - 12 - i * 7; if (x > 0) P.blob(g, x, BY + 6, 3, 2, '#fde68a', '#a16207'); }
    // lagging strand fragments (bottom), each 5′ end (right) with its primer
    s.frs.forEach((f, i) => {
      strand(g, f.l, f.r, BY - 8, 1, '#22d3ee', 3);
      if (f.prim) P.rect(g, f.r - 5, BY - 8, 6, 2, '#f43f5e');
      if (!f.done && t - f.born > 0.6) enzyme(g, f.l - 3, BY - 8, 6, 5, '#34d399', '#065f46');
      if (i > 0 && !s.frs[i - 1].prim && f.done && f.join < 1) { P.glow(g, s.frs[i - 1].r + 1, BY - 8, 6, '255,255,255', 0.4); P.blob(g, s.frs[i - 1].r + 1, BY - 12, 3, 3, '#e879f9', '#86198f'); }
      if (i > 0 && f.join < 1 && !s.frs[i - 1].prim) P.px(g, s.frs[i - 1].r, BY - 8, 1, 2, '#0f172a');
    });
    // primase dropping in near the fork on the lagging side
    if (s.key === 'lag' || t > 3.5) enzyme(g, F - 10, BY - 16, 5, 4, '#f472b6', '#9d174d');
    // helicase ring at the fork
    P.blob(g, F + 4, 66, 7, 11, '#60a5fa', '#1e3a8a', '#bfdbfe'); P.px(g, F + 2 + Math.round(Math.sin(s.spin) * 2), 60, 2, 2, '#1e3a8a');
  }

  const tags = {
    hel: { ar: 'Helicase بيفكّ', en: 'Helicase unwinds', x: (s) => s.fork + 4, y: () => 62, lx: 110, ly: 16 },
    topo: { ar: 'Topoisomerase', en: 'relieves overwinding', x: (s) => Math.min(186, s.fork + 30), y: () => 66, lx: 158, ly: 40 },
    ssb: { ar: 'SSB بتمسك السلسلة', en: 'SSB proteins', x: (s) => s.fork - 14, y: () => BY + 6, lx: 120, ly: 122 },
    prim: { ar: 'بادئ RNA', en: 'RNA primer', x: () => 13, y: () => TY + 8, lx: 24, ly: 16 },
    pol: { ar: 'DNA polymerase', en: 'adds to the 3′-OH', x: (s) => s.lead + 3, y: () => TY + 8, lx: 70, ly: 16 },
    lead: { ar: 'القائدة: متصلة', en: 'Leading: continuous', x: (s) => s.lead - 20, y: () => TY + 9, lx: 50, ly: 60 },
    primase: { ar: 'Primase', en: 'lays a primer', x: (s) => s.fork - 10, y: () => BY - 16, lx: 150, ly: 96 },
    oka: { ar: 'قطع أوكازاكي', en: 'Okazaki fragments', x: (s) => (s.frs[1] ? (s.frs[1].l + s.frs[1].r) / 2 : 60), y: () => BY - 8, lx: 50, ly: 70 },
    away: { ar: 'المتأخرة: بعكس الشوكة', en: 'Lagging: away from the fork', x: (s) => (s.frs[2] ? s.frs[2].l : 90), y: () => BY - 8, lx: 70, ly: 122 },
    rem: { ar: 'البادئ بينشال', en: 'Primer removed', x: (s) => (s.frs[1] ? s.frs[1].r - 3 : 60), y: () => BY - 8, lx: 30, ly: 122 },
    lig: { ar: 'Ligase بيلزق', en: 'Ligase joins', x: (s) => (s.frs[1] ? s.frs[1].r : 70), y: () => BY - 12, lx: 40, ly: 82 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    fork: { tab: ['الشوكة', 'The fork'], end: 13, ev: [
      cap(0, 'الـ helicase بيفكّ الحلزون، فبتتكوّن شوكة التضاعف.', 'Helicase unwinds the helix, making the replication fork.'), [0.6, 'tag', 'hel'],
      cap(2.4, 'قدّام الشوكة بيصير التفاف زايد؛ الـ topoisomerase بيقطع وبيلزق.', 'Ahead, the DNA overwinds; topoisomerase cuts and rejoins.'), [2.8, 'tag', 'topo'],
      cap(4, 'الـ primase بيحطّ بادئ RNA، لأنه البوليميراز ما بيبلّش من الصفر.', 'Primase lays an RNA primer: polymerase cannot start from nothing.'), [4.4, 'tag', 'prim'],
      cap(5.6, 'الـ DNA polymerase بيضيف على الـ 3′-OH، 5′ ← 3′، باتجاه الشوكة.', 'DNA polymerase adds to the 3′-OH, 5′→3′, toward the fork.'), [6, 'tag', 'pol'],
      cap(8.4, 'فالسلسلة القائدة بتنبني متصلة. والـ SSB بتمسك السلسلة التانية مفتوحة.', 'So the leading strand is continuous; SSB holds the other strand open.'), [8.8, 'tag', 'lead'], [10, 'tag', 'ssb']] },
    lag: { tab: ['المتأخرة', 'Lagging strand'], end: 14, ev: [
      cap(0, 'القالب التاني بيمشي بالاتجاه المعاكس.', 'The other template runs the opposite way.'), [1, 'tag', 'primase'],
      cap(2, 'فكل ما تنفتح قطعة، بادئ جديد وبناء بعكس الشوكة.', 'So each newly opened stretch gets a primer and is built away from the fork.'), [3.4, 'tag', 'away'],
      cap(5.4, 'هاي قطع أوكازاكي: 1000–2000 نيوكليوتيد بالبكتيريا، 100–200 بالإنسان.', 'These are Okazaki fragments: 1000–2000 nt in bacteria, 100–200 in humans.'), [6, 'tag', 'oka'],
      cap(9, 'البادئات بتنشال (RNase H، وpol I بالبكتيريا) وبيتعبّى مكانها DNA.', 'Primers are removed (RNase H; pol I in bacteria) and filled with DNA.'), [9.4, 'tag', 'rem'],
      cap(10.8, 'والـ DNA ligase بيلزق القطع: سلسلة وحدة متصلة.', 'DNA ligase seals the pieces into one strand.'), [11, 'tag', 'lig']] },
  };
  S.def('replfork', { dive: 'body:bone', title: 'شوكة التضاعف', W, H, order: ['fork', 'lag'], scenes, tags, fresh, step, paint });
})();
