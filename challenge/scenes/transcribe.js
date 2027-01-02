/* مشهد «النسخ» (2026-12-06), for genetics-data.js (transc sec 2, 4, 6; rna sec 4):
   init — bacterial RNA polymerase with sigma finds the promoter (−35 TTGACA, −10 TATAAT), closed then open complex
          (10–15 bp bubble), starts at +1, sigma leaves, and the RNA grows 5′→3′ copying the template (slides 96–102, 110).
   term — at the terminator the new RNA folds into a G-C-rich hairpin and falls off with the enzyme (Rho-independent);
          Rho is the other way (slide 104).
   proc — eukaryotic hnRNA in the nucleus: 5′ cap, poly(A) tail, snRNPs cut the introns out and join the exons, and
          the mature mRNA leaves through a nuclear pore (slides 107–109). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const Y1 = 70, Y2 = 78, START = 66;
  const BC = ['#22c55e', '#ef4444', '#facc15', '#3b82f6'];

  const fresh = (key) => P.base({ key, px: key === 'term' ? 90 : 20, py: 34, sig: 1, sx: key === 'term' ? 999 : 0, sy: 0, open: 0, done: 0, hp: 0, cp: 0, tail: 0, cut: 0, close: 0, exit: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'init') {
      if (t < 2.5) { s.px = P.lerp(20, 52, t / 2.5); s.py = P.lerp(34, Y1 + 4, t / 2.5); }
      s.open = Math.max(0, Math.min(1, (t - 4) / 1.2));
      if (t > 6.5) { s.sig = 0; s.sx += dt * 22; s.sy -= dt * 18; }
      if (t > 6) s.px = Math.min(170, s.px + dt * 11);
    } else if (s.key === 'term') {
      s.sig = 0;
      if (t < 5) s.px = Math.min(146, s.px + dt * 12);
      s.hp = Math.max(0, Math.min(1, (t - 4.6) / 1.4));
      if (t > 7) { s.done = Math.min(1, (t - 7) / 2); }
      s.open = 1 - s.done;
    } else {
      s.cp = Math.max(0, Math.min(1, (t - 1) / 1));
      s.tail = Math.max(0, Math.min(1, (t - 2.8) / 1.6));
      s.cut = Math.max(0, Math.min(1, (t - 5) / 1.8));
      s.close = Math.max(0, Math.min(1, (t - 7.2) / 1));
      s.exit = Math.max(0, Math.min(1, (t - 9.4) / 2.4));
    }
  }

  function dna(g, s) {
    for (let x = 0; x < W; x += 1) {
      const d = Math.abs(x - s.px), bub = s.open * Math.max(0, 1 - Math.max(0, d - 8) / 6) * 6;
      const y1 = Math.round(Y1 - bub), y2 = Math.round(Y2 + bub);
      P.px(g, x, y1, 1, 2, '#e2e8f0'); P.px(g, x, y2, 1, 2, '#94a3b8');
      if (x % 3 === 0) { P.px(g, x, y1 + 2, 1, bub > 2 ? 2 : 3, BC[(x / 3 | 0) % 4]); P.px(g, x, y2 - (bub > 2 ? 2 : 3), 1, bub > 2 ? 2 : 3, BC[((x / 3 | 0) + 2) % 4]); }
    }
  }
  function rnaChain(g, x0, y0, len, t, hp) {
    // from the enzyme back toward the 5′ end, drifting up
    let x = x0, y = y0;
    for (let i = 0; i < len; i += 1) {
      x -= 1; y -= 0.45 + 0.25 * Math.sin(i * 0.3 + t);
      if (i % 2 === 0) P.px(g, x, y, 2, 2, '#fb923c');
    }
    if (hp > 0) {   // the G-C hairpin right behind the enzyme
      const h = Math.round(10 * hp);
      for (let k = 0; k < h; k += 1) { P.px(g, x0 - 6, y0 - 4 - k, 2, 1, '#fb923c'); P.px(g, x0 - 1, y0 - 4 - k, 2, 1, '#fb923c'); if (k % 2) P.px(g, x0 - 4, y0 - 4 - k, 3, 1, '#facc15'); }
      P.blob(g, x0 - 3, y0 - 5 - h, 3, 2, '#fb923c', '#9a3412');
    }
  }
  function polymerase(g, x, y, sig, sx, sy) {
    P.blob(g, x, y, 13, 10, '#38bdf8', '#075985', '#e0f2fe');
    P.blob(g, x + 4, y + 2, 4, 3, 'rgba(7,89,133,.4)', 'rgba(7,89,133,.6)');
    if (sig) P.blob(g, x - 9, y - 9, 5, 4, '#f472b6', '#9d174d'); else if (sx < 120) P.blob(g, x - 9 + sx, y - 9 + sy, 5, 4, 'rgba(244,114,182,.7)', '#9d174d');
  }

  function paint(g, s) {
    const t = s.t;
    if (s.key !== 'proc') {
      P.stripes(g, 0, H, '#15203a', '#182642', 6);
      if (s.key === 'init') { P.rect(g, 30, Y1 - 3, 14, 13, 'rgba(250,204,21,.18)'); P.rect(g, 52, Y1 - 3, 12, 13, 'rgba(250,204,21,.18)'); P.rect(g, START, Y1 - 6, 1, 18, 'rgba(255,255,255,.5)'); }
      else P.rect(g, 132, Y1 - 3, 22, 13, 'rgba(251,146,60,.15)');
      dna(g, s);
      const lift = s.done * 50;
      if (s.key === 'init' ? t > 6.3 : true) rnaChain(g, s.px - 8, Y1 - 6 - lift, Math.max(0, Math.round(s.px - (s.key === 'init' ? START : 20))), t, s.key === 'term' ? s.hp : 0);
      polymerase(g, s.px, (s.key === 'init' ? s.py : Y1 + 4) - lift, s.sig, s.sx, s.sy);
    } else {
      P.stripes(g, 0, H, '#1f1730', '#251b38', 6);
      // the nuclear envelope with a pore, cytoplasm beyond
      P.rect(g, 168, 0, 24, H, '#2b2438');
      for (let y = 0; y < H; y += 1) if (Math.abs(y - 66) > 6) { P.px(g, 164, y, 2, 1, '#a78bfa'); P.px(g, 168, y, 2, 1, '#a78bfa'); }
      P.rect(g, 163, 59, 8, 2, '#c4b5fd'); P.rect(g, 163, 71, 8, 2, '#c4b5fd');
      // hnRNA: E1 I1 E2 I2 E3, then cap and tail
      const seg = [['E', 22], ['I', 20], ['E', 22], ['I', 20], ['E', 22]];
      const gap = 1 - s.close;
      let x = 18 + s.exit * 150;
      const y = 66;
      if (s.cp) { P.blob(g, x - 4, y, 3, 3, '#facc15', '#a16207'); }
      seg.forEach(([k, len]) => {
        if (k === 'I') {
          const w = Math.round(len * gap);
          if (s.cut < 1) { const up = Math.round(14 * s.cut); for (let i = 0; i < len; i += 1) { const a = (i / (len - 1)) * Math.PI; P.px(g, x + (w * i) / (len - 1), y - Math.sin(a) * up, 2, 2, '#64748b'); } }
          if (s.cut > 0.2 && s.cut < 1) { P.blob(g, x + w / 2 - 4, y - 4, 4, 3, '#e879f9', '#86198f'); P.blob(g, x + w / 2 + 4, y - 4, 4, 3, '#e879f9', '#86198f'); }
          if (s.cut >= 1 && s.close < 1) { const fy = y - 20 - (t - 6.8) * 12; P.ring(g, x + w / 2, fy, 5, '#64748b'); }
          x += w;
        } else {
          for (let i = 0; i < len; i += 2) P.px(g, x + i, y, 2, 2, '#38bdf8');
          P.px(g, x, y - 1, 1, 4, '#0ea5e9'); x += len;
        }
      });
      if (s.tail) for (let i = 0; i < Math.round(16 * s.tail); i += 2) P.px(g, x + i, y + Math.round(Math.sin(i * 0.6 + t * 3)), 1, 2, '#a3e635');
    }
  }

  const tags = {
    m35: { ar: '−35: TTGACA', en: 'promoter', x: () => 37, y: () => Y1, lx: 30, ly: 104 },
    m10: { ar: '−10: TATAAT', en: 'Pribnow box', x: () => 58, y: () => Y1, lx: 74, ly: 104 },
    sig: { ar: 'Sigma بيعرف الـ promoter', en: 'Sigma finds the promoter', x: (s) => s.px - 9, y: (s) => s.py - 9, lx: 60, ly: 20 },
    bub: { ar: 'فقاعة 10–15 زوج', en: '10–15 bp bubble', x: (s) => s.px, y: () => Y2 + 6, lx: 112, ly: 112 },
    rna: { ar: 'RNA بيطول 5′ ← 3′', en: 'RNA grows 5′→3′', x: (s) => s.px - 26, y: () => Y1 - 16, lx: 70, ly: 24 },
    off: { ar: 'Sigma بيفلّ', en: 'Sigma leaves', x: (s) => s.px - 9 + s.sx, y: (s) => s.py - 9 + s.sy, lx: 150, ly: 16 },
    termr: { ar: 'إشارة الانتهاء', en: 'Terminator', x: () => 143, y: () => Y2 + 4, lx: 140, ly: 112 },
    hair: { ar: 'Hairpin غني بـ G-C', en: 'G-C-rich hairpin', x: (s) => s.px - 11, y: () => Y1 - 14, lx: 100, ly: 22 },
    rel: { ar: 'الـ RNA والإنزيم بيفلّوا', en: 'RNA and enzyme released', x: (s) => s.px, y: (s) => Y1 - s.done * 50, lx: 60, ly: 40 },
    capk: { ar: 'قبعة 5′', en: '5′ cap', x: (s) => 14 + s.exit * 150, y: () => 66, lx: 20, ly: 40 },
    intron: { ar: 'إنترونات', en: 'Introns', x: () => 50, y: () => 62, lx: 50, ly: 22 },
    tail: { ar: 'ذيل poly(A)', en: 'Poly(A) tail', x: () => 132, y: () => 66, lx: 132, ly: 100 },
    snrp: { ar: 'snRNP بيقصّوا', en: 'snRNPs splice', x: () => 106, y: () => 60, lx: 104, ly: 22 },
    exon: { ar: 'الإكسونات انلزقت', en: 'Exons joined', x: () => 50, y: () => 66, lx: 40, ly: 100 },
    pore: { ar: 'للسيتوبلازم من الثقب', en: 'Out through a nuclear pore', x: () => 166, y: () => 66, lx: 150, ly: 22 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    init: { tab: ['البداية', 'Initiation'], end: 14, ev: [
      cap(0, 'الـ RNA polymerase مع الـ sigma بيدوّر على الـ promoter.', 'RNA polymerase with sigma searches for the promoter.'), [0.6, 'tag', 'sig'],
      cap(2.6, 'الـ promoter البكتيري: −35 و−10 قبل نقطة البداية.', 'The bacterial promoter: −35 and −10 before the start site.'), [2.8, 'tag', 'm35'], [3.2, 'tag', 'm10'],
      cap(4.2, 'بيفتح 10–15 زوج قواعد: open complex.', 'It opens 10–15 base pairs: the open complex.'), [4.6, 'tag', 'bub'],
      cap(6.4, 'بيبلّش من +1 بدون بادئ، والـ sigma بيفلّ.', 'It starts at +1 without a primer, and sigma leaves.'), [6.8, 'tag', 'off'],
      cap(9, 'الـ RNA بيطول 5′ ← 3′، مكمّل للقالب، وفيه U مكان T.', 'The RNA grows 5′→3′, complementary to the template, with U for T.'), [9.4, 'tag', 'rna']] },
    term: { tab: ['الانتهاء', 'Termination'], end: 11, ev: [
      cap(0, 'البوليميراز بيقرّب من إشارة الانتهاء.', 'The polymerase nears the terminator.'), [0.6, 'tag', 'termr'],
      cap(4.6, 'الـ RNA الجديد بيطوي حاله hairpin غني بـ G-C.', 'The new RNA folds into a G-C-rich hairpin.'), [5.2, 'tag', 'hair'],
      cap(7, 'الـ RNA والإنزيم بيفلّوا. هاد Rho-independent؛ والتاني بروتين Rho.', 'RNA and enzyme fall off: Rho-independent; the other way uses the Rho protein.'), [7.6, 'tag', 'rel']] },
    proc: { tab: ['المعالجة', 'Processing'], end: 13, ev: [
      cap(0, 'بالنواة، النسخة الأولى (hnRNA) فيها إكسونات وإنترونات.', 'In the nucleus, the first copy (hnRNA) has exons and introns.'), [0.4, 'tag', 'intron'],
      cap(1, 'قبعة على الـ 5′ وهو لسا عم ينكتب.', 'A cap goes on the 5′ end while it is still being made.'), [1.4, 'tag', 'capk'],
      cap(2.8, 'ذيل A على الـ 3′ بيحميه.', 'A poly(A) tail protects the 3′ end.'), [3.4, 'tag', 'tail'],
      cap(5, 'الـ snRNP (الـ spliceosome) بيقصّوا الإنترونات.', 'snRNPs (the spliceosome) cut the introns out.'), [5.4, 'tag', 'snrp'],
      cap(7.4, 'الإكسونات بتنلزق ببعض.', 'The exons are joined.'), [8, 'tag', 'exon'],
      cap(9.6, 'الـ mRNA الناضج بيطلع من ثقب بالغلاف النووي.', 'The mature mRNA leaves through a nuclear pore.'), [10.4, 'tag', 'pore']] },
  };
  S.def('transcribe', { dive: 'body:liver', title: 'النسخ', W, H, order: ['init', 'term', 'proc'], scenes, tags, fresh, step, paint });
})();
