/* مشهد «انقباض العضلة» (2026-12-05):
   slide   — الساركومير من Z لـ Z: الأكتين (رفيع) مربوط بأقراص Z، والمايوسين (تخين) بالنص. بالانقباض رؤوس المايوسين بتسحب
             الأكتين نحو خط M، فأقراص Z بتقرب؛ الخيوط ما بتقصر. حزمة I ومنطقة H بيقصروا، وحزمة A ثابتة.
   xbridge — عن قرب: الكالسيوم من الشبكة الساركوبلازمية بيرتبط بالتروبونين، التروبوميوسين بيتزحزح عن مواقع الارتباط،
             رأس المايوسين بيمسك الأكتين وبيسحبه (ضربة القوة)، والـ ATP بيفكّه ليعيد الكرّة.
   rigor   — بدون ATP (بعد الموت): الرأس بيضل ماسك الأكتين وما بيفكّ: التيبّس الرمّي. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const ROWS = [34, 54, 74], MROWS = [44, 64], MY0 = 60, MY1 = 132;   // actin rows, myosin rows, myosin length
  const fresh = (key) => P.base({ key, c: 0, ca: [], tm: 0, shift: 0, head: 0, bound: 0, atp: 1, cyc: 0, stuck: 0 });
  function step(s, dt) {
    const k = s.key, t = s.t;
    if (k === 'slide') { s.c = t < 2 ? 0 : t < 7 ? P.ease((t - 2) / 5) : t < 9 ? 1 : 1 - P.ease((t - 9) / 3); return; }
    // the close-up
    if (t > 1 && t < 3.5 && s.ca.length < 10 && Math.random() < dt * 8) s.ca.push({ x: P.rnd(20, 170), y: 6, b: 0 });
    s.ca.forEach((c) => { if (!c.b) { c.x += (100 - c.x) * dt * 0.8; c.y += (30 - c.y) * dt * 0.8; if (Math.abs(c.y - 30) < 2) c.b = 1; } });
    if (s.ca.some((c) => c.b)) s.tm = Math.min(1, s.tm + dt * 0.8);
    if (s.tm >= 1) {
      // cross-bridge cycle: bind (0–.25) → power stroke (.25–.6) → ATP detaches (.6–.8) → re-cock (.8–1)
      if (!s.stuck) s.cyc += dt * 0.55;
      const p = s.cyc % 1;
      s.bound = p < 0.6 ? 1 : 0;
      s.head = p < 0.25 ? 0 : p < 0.6 ? (p - 0.25) / 0.35 : p < 0.8 ? 1 : 1 - (p - 0.8) / 0.2;
      if (p >= 0.25 && p < 0.6) s.shift += dt * 0.55 / 0.35 * 10;
      if (k === 'rigor' && s.cyc > 1.55 && !s.stuck) { s.stuck = 1; s.atp = 0; s.head = 1; s.bound = 1; }
    }
  }
  function paint(g, s) {
    P.stripes(g, 0, H, '#1d1214', '#211417', 6);
    if (s.key === 'slide') {
      const zl = Math.round(P.lerp(16, 40, s.c)), zr = W - zl;
      [zl, zr].forEach((x) => P.rect(g, x - 1, 24, 3, 62, '#e5e7eb'));
      ROWS.forEach((y) => { P.rect(g, zl, y, 56, 2, '#f87171'); P.rect(g, zr - 56, y, 56, 2, '#f87171'); });
      MROWS.forEach((y) => {
        P.rect(g, MY0, y - 1, MY1 - MY0, 4, '#a78bfa');
        for (let x = MY0 + 3; x < MY1 - 3; x += 6) { if (Math.abs(x - 96) < 6) continue; const dir = x < 96 ? -1 : 1, b = s.c > 0 && s.c < 1 ? Math.round(Math.sin(s.t * 12 + x) * 1.5) : 0; P.px(g, x + dir * (2 + b), y - 4, 2, 3, '#c4b5fd'); P.px(g, x + dir * (2 - b), y + 3, 2, 3, '#c4b5fd'); }
      });
      P.rect(g, 95, 38, 2, 34, '#fde68a');                                                         // M line
      // band brackets: A (constant), I (shrinks), H (shrinks)
      const br = (x0, x1, y, c) => { if (x1 - x0 < 1) return; P.rect(g, x0, y, x1 - x0, 1, c); P.rect(g, x0, y - 2, 1, 5, c); P.rect(g, x1 - 1, y - 2, 1, 5, c); };
      br(MY0, MY1, 96, '#a78bfa'); br(zl, MY0, 106, '#f87171'); br(MY1, zr, 106, '#f87171'); br(zl + 56, zr - 56, 116, '#fde68a');
      return;
    }
    // close-up: one actin (top), tropomyosin over it, one myosin below with one big head
    P.rect(g, 0, 16, W, 3, '#38bdf8'); for (let x = 4; x < W; x += 12) P.rect(g, x, 12, 3, 4, '#38bdf8');   // SR
    const ax = -s.shift % 24;
    P.rect(g, 0, 40, W, 8, '#f87171');
    for (let x = ax; x < W + 24; x += 24) { P.blob(g, x + 12, 44, 3, 3, '#fecaca', 'rgba(0,0,0,.5)'); P.disc(g, x + 12, 44, 1, '#991b1b'); }   // binding sites
    P.rect(g, 0, Math.round(P.lerp(42, 34, s.tm)), W, 3, '#60a5fa');                                // tropomyosin
    P.disc(g, 100, Math.round(P.lerp(38, 30, s.tm)), 4, '#facc15');                                  // troponin
    s.ca.forEach((c) => P.disc(g, c.x, c.y, 1, '#e0f2fe'));
    P.rect(g, 20, 86, 160, 8, '#a78bfa');
    // the head: from its neck at (100, 86) to the actin; angle swings in the power stroke
    const ang = P.lerp(-0.55, 0.45, s.head) - Math.PI / 2, len = s.bound ? 38 : 30;
    const hx = 100 + Math.cos(ang) * len, hy = 86 + Math.sin(ang) * len;
    P.line(g, 100, 86, hx, hy, '#c4b5fd', 3); P.disc(g, hx, hy, 4, s.bound ? '#e9d5ff' : '#c4b5fd');
    if (s.atp && s.tm >= 1) { const p = s.cyc % 1; if (p > 0.55 && p < 0.85) P.disc(g, hx + 6, hy + 4, 2, '#4ade80'); }
    if (s.stuck) { P.ring(g, hx, hy, 7, Math.floor(s.t * 2) % 2 ? '#ef4444' : '#7f1d1d'); }
  }
  const tags = {
    z: { ar: 'قرص Z', en: 'Z disc', always: ['slide'], x: (s) => Math.round(P.lerp(16, 40, s.c)), y: () => 24, lx: 30, ly: 14 },
    act: { ar: 'أكتين', en: 'Actin (thin)', always: ['slide'], x: (s) => Math.round(P.lerp(16, 40, s.c)) + 30, y: () => 34, lx: 150, ly: 16 },
    myo: { ar: 'مايوسين', en: 'Myosin (thick)', always: ['slide'], x: () => 110, y: () => 64, lx: 150, ly: 90 },
    A: { ar: 'حزمة A ثابتة', en: 'A band — same', always: ['slide'], x: () => 96, y: () => 98 },
    I: { ar: 'I بتقصر', en: 'I band shrinks', always: ['slide'], x: (s) => Math.round(P.lerp(16, 40, s.c)) + 14, y: () => 112 },
    Hz: { ar: 'H بتقصر', en: 'H zone', always: ['slide'], x: () => 96, y: () => 124 },
    ca: { ar: 'Ca²⁺ من الشبكة', en: 'Ca²⁺ from the SR', x: () => 40, y: () => 16, lx: 40, ly: 32 },
    tn: { ar: 'تروبونين + Ca²⁺', en: 'Troponin binds Ca²⁺', x: () => 100, y: () => 30, lx: 150, ly: 30 },
    tm: { ar: 'التروبوميوسين بيتزحزح', en: 'Tropomyosin moves off', x: () => 150, y: () => 35, lx: 150, ly: 70 },
    xb: { ar: 'جسر عرضي وضربة قوة', en: 'Cross-bridge · power stroke', x: (s) => 100 + Math.cos(P.lerp(-0.55, 0.45, s.head) - Math.PI / 2) * 38, y: () => 50, lx: 40, ly: 72 },
    atp: { ar: 'ATP بيفكّ الرأس', en: 'ATP releases the head', x: () => 110, y: () => 60, lx: 150, ly: 112 },
    rig: { ar: 'بلا ATP: ما بيفك', en: 'No ATP → rigor mortis', x: () => 110, y: () => 52, lx: 150, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const close = [cap(0, 'عن قرب: أكتين فوق، مايوسين تحت، والتروبوميوسين مغطّي مواقع الارتباط.', 'Close up: actin above, myosin below; tropomyosin covers the sites.'),
    cap(1, 'السيالة بتطلّع Ca²⁺ من الشبكة الساركوبلازمية، وبيرتبط بالتروبونين…', 'The impulse releases Ca²⁺ from the SR; it binds troponin…'), [1.2, 'tag', 'ca'], [2.8, 'tag', 'tn'],
    cap(3.8, '…فالتروبوميوسين بيتزحزح والمواقع بتنكشف.', '…tropomyosin slides off, exposing the sites.'), [4, 'tag', 'tm']];
  const scenes = {
    slide: { tab: ['الانزلاق', 'Sliding filaments'], end: 13, ev: [cap(0, 'ساركومير مرتاح: من قرص Z لقرص Z.', 'A relaxed sarcomere, Z disc to Z disc.'),
      cap(2, 'رؤوس المايوسين بتسحب الأكتين نحو النص، فأقراص Z بتقرب.', 'Myosin heads pull actin to the centre; Z discs come closer.'),
      cap(5.5, 'الخيوط ما بتقصر، بتنزلق: حزمة A ثابتة، وI وH بيقصروا.', 'Filaments don’t shorten, they slide: A stays, I and H shrink.'),
      cap(9, 'لما يرجع الكالسيوم للشبكة، العضلة بترتخي.', 'When Ca²⁺ is pumped back, the muscle relaxes.')] },
    xbridge: { tab: ['الجسر العرضي', 'Cross-bridge'], end: 13, ev: [...close,
      cap(5.5, 'رأس المايوسين بيمسك الأكتين وبيسحبه: ضربة القوة.', 'The myosin head binds and pulls: the power stroke.'), [5.5, 'tag', 'xb'],
      cap(8.5, 'الـ ATP بيفكّ الرأس، وبيرجع يتجهّز لضربة جديدة.', 'ATP releases the head, which re-cocks for the next stroke.'), [8.8, 'tag', 'atp']] },
    rigor: { tab: ['بدون ATP', 'No ATP'], end: 13, ev: [...close,
      cap(6.5, 'بعد الموت ما في ATP…', 'After death there is no ATP…'),
      cap(8.5, '…فالرأس بيضل ماسك الأكتين وما بيفكّ: التيبّس الرمّي.', '…the head stays bound to actin: rigor mortis.'), [8.8, 'tag', 'rig']] },
  };
  S.def('muscle', { dive: 'body:muscle', title: 'انقباض العضلة', W, H, order: ['slide', 'xbridge', 'rigor'], scenes, tags, fresh, step, paint });
})();
