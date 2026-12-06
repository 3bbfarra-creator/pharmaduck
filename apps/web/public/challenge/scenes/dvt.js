/* مشهد «الدوالي والخثرة الوريدية» (2026-12-05), for pathophys-data.js (cvs «Varicose veins & DVT»):
   valve — a leg vein: healthy valves shut behind each push of blood, so it only goes up. In a varicose vein the
           wall stretches, the valves no longer meet, blood falls back and pools: swelling and pain.
   dvt   — Virchow's triad: stasis (lying still), injury to the wall, and blood that clots too easily → a thrombus
           grows on the wall; a piece breaks off and travels up to the lung (pulmonary embolism). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const VALV = [100, 66, 32];                    // valve heights (blood flows from bottom to top)

  const fresh = (key) => P.base({ key, rbc: Array.from({ length: 26 }, (_, i) => ({ x: 0, y: 130 - i * 5, v: 0, col: i % 2 })), clot: 0, emb: null, lung: 0 });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'valve') {
      s.bad = t > 6;                                // second half: varicose
      s.wide = s.bad ? Math.min(1, (t - 6) / 1.5) : 0;
      const pump = Math.sin(t * 2.4) > 0;          // calf muscle squeeze
      s.pump = pump;
      s.rbc.forEach((r, i) => {
        const lane = i % 2 ? 1 : -1;
        r.x = (s.bad ? 52 : 46) + lane * (3 + s.wide * 6) + Math.sin(i) * 2;
        const v = pump ? -30 : 0;
        r.y += v * dt;
        // healthy valves stop any fall-back
        if (!pump) VALV.forEach((vy) => { if (r.y > vy - 1 && r.y < vy + 3) r.y = vy - 1; });
        if (r.y < 4) r.y += 126; 
      });
    } else {
      s.stasis = Math.min(1, t / 2);
      s.clot = t < 2.5 ? 0 : Math.min(1, (t - 2.5) / 4);
      if (t > 7.2 && !s.emb) s.emb = { x: 60, y: 70 };
      if (s.emb) { const e = s.emb; if (e.x < 170 && e.y > 5) e.y -= 60 * dt; else if (e.x < 170) e.x += 70 * dt; else if (e.y < 30) e.y += 30 * dt; else s.lung = Math.min(1, s.lung + dt * 2); }
      s.rbc.forEach((r, i) => { r.x = 60 + ((i % 3) - 1) * 6; r.y -= (s.clot > 0.6 ? 10 : 26 - s.stasis * 14) * dt; if (r.y < 4) r.y += 126; });
    }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#3b2430', '#42283a', 6);                  // leg tissue
    if (s.key === 'valve') {
      for (const side of [0, 1]) {
        const bad = side === 1;
        if (bad && !s.bad) continue;
        const cx = 46 + side * 0, w = 10 + (bad ? s.wide * 10 : 0);
        const X = side ? 130 : 46;
        P.rect(g, X - w - 3, 0, w * 2 + 6, H, '#1e3a8a'); P.rect(g, X - w - 1, 0, 1, H, '#3b82f6'); P.grad(g, X - w, 0, w * 2, H, '#7f1d1d', '#450a0a'); P.rect(g, X - w, 0, 2, H, 'rgba(255,255,255,.12)');
        VALV.forEach((vy) => {
          const shut = bad ? 0.45 : s.pump ? 0 : 1;
          const len = Math.round(w * (0.3 + 0.7 * shut));
          P.line(g, X - w, vy + 4, X - w + len, vy, '#93c5fd', 2); P.line(g, X + w, vy + 4, X + w - len, vy, '#93c5fd', 2);
        });
      }
      // blood cells: left vein always healthy; right one shown once varicose
      s.rbc.forEach((r, i) => {
        P.rbc(g, 46 + (i % 2 ? 4 : -4), r.y, 3);
        if (s.bad) { const y = 130 - ((i * 5 + s.t * 6) % 40); P.rbc(g, 130 + ((i * 7) % 15) - 7, y, 3); }
      });
      // the calf muscle squeezing
      const sq = s.pump ? 3 : 0;
      P.cell(g, 16 - sq, 78, 9, 44, '#f87171', '#7f1d1d'); P.cell(g, 67 + sq, 78, 9, 44, '#f87171', '#7f1d1d'); for (let y = 82; y < 120; y += 4) { P.px(g, 18 - sq, y, 5, 1, '#dc2626'); P.px(g, 69 + sq, y, 5, 1, '#dc2626'); }
      if (s.bad) { P.ring(g, 130, 116, 22, 'rgba(147,197,253,.35)'); }              // oedema around the pooled blood
    } else {
      // the deep vein, wall injury, clot growing; the lung up on the right
      P.rect(g, 45, 0, 30, H, '#1e3a8a'); P.grad(g, 48, 0, 24, H, '#7f1d1d', '#450a0a'); P.rect(g, 48, 0, 2, H, 'rgba(255,255,255,.12)');
      P.rect(g, 46, 0, 130, 10, '#1e3a8a'); P.rect(g, 48, 2, 126, 6, '#7f1d1d'); P.rect(g, 166, 0, 10, 28, '#1e3a8a'); P.rect(g, 168, 2, 6, 26, '#7f1d1d');
      s.rbc.forEach((r) => P.rbc(g, r.x, r.y, 3));
      if (s.t > 1.6) P.rect(g, 46, 74, 3, 10, '#fbbf24');                                       // injured wall
      if (s.clot > 0) { const h = Math.round(6 + s.clot * 22), w = Math.round(4 + s.clot * 12); P.rect(g, 49, 80 - h / 2, w, h, '#450a0a'); for (let i = 0; i < 6; i += 1) P.px(g, 50 + (i * 3) % w, 80 - h / 2 + (i * 7) % h, 2, 1, '#fde68a'); }
      if (s.emb) P.blob(g, s.emb.x, s.emb.y, 4, 3, '#450a0a', '#1c0505', '#b91c1c');
      // the lung
      P.blob(g, 172, 40, 16, 16, s.lung > 0.5 ? '#fca5a5' : '#fda4af', '#9f1239', '#ffe4e6'); for (let i = 0; i < 9; i += 1) P.blob(g, 164 + (i % 3) * 8, 32 + Math.floor(i / 3) * 8, 3, 3, s.lung > 0.5 && i % 2 ? '#7f1d1d' : '#fecdd3', '#be123c');   // alveoli
      if (s.lung > 0.5) for (let i = 0; i < 4; i += 1) P.px(g, 160 + i * 7, 62 + ((s.t * 20 + i * 4) % 8), 2, 2, '#f87171');
      // still legs (stasis)
      if (s.stasis > 0.5) { P.rect(g, 110, 104, 60, 6, '#94a3b8'); P.rect(g, 110, 110, 4, 8, '#94a3b8'); P.rect(g, 166, 110, 4, 8, '#94a3b8'); }
    }
  }

  const tags = {
    pump: { ar: 'عضلة الساق بتعصر', en: 'Calf muscle pump', x: () => 20, y: () => 96, lx: 20, ly: 70 },
    shut: { ar: 'الصمامات بتسكّر', en: 'Valves shut', x: () => 46, y: () => 66, lx: 90, ly: 20 },
    wide: { ar: 'وريد متوسّع: الصمامات ما بتلتقي', en: 'Stretched vein: valves don\'t meet', x: () => 130, y: () => 66, lx: 150, ly: 12 },
    pool: { ar: 'ركود ووذمة', en: 'Pooling & oedema', x: () => 130, y: () => 116, lx: 166, ly: 92 },
    stasis: { ar: 'ركود: قلّة حركة', en: 'Stasis: immobility', x: () => 140, y: () => 104, lx: 150, ly: 124 },
    inj: { ar: 'أذى بجدار الوريد', en: 'Wall injury', x: () => 47, y: () => 78, lx: 20, ly: 60 },
    clot: { ar: 'خثرة + فرط تخثّر', en: 'Thrombus · hypercoagulability', x: () => 56, y: () => 80, lx: 112, ly: 80 },
    pe: { ar: 'انصمام رئوي', en: 'Pulmonary embolism', x: () => 172, y: () => 40, lx: 160, ly: 76 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    valve: { tab: ['الدوالي', 'Varicose veins'], end: 13, ev: [
      cap(0, 'عضلة الساق بتعصر الوريد، والدم بيطلع لفوق.', 'The calf muscle squeezes the vein and blood goes up.'), [0.6, 'tag', 'pump'],
      cap(2.4, 'والصمامات بتسكّر وراه، فما بيرجع لتحت.', 'Valves shut behind it, so it can\'t fall back.'), [2.6, 'tag', 'shut'],
      cap(6, 'مع ضغط عالي مزمن وجدار ضعيف، الوريد بيتوسّع والصمامات ما بتلتقي.', 'Chronic high pressure and a weak wall stretch the vein; valves stop meeting.'), [6.6, 'tag', 'wide'],
      cap(9.5, 'الدم بيرجع وبيركد: وذمة وألم، والتهاب جلد وقرحات.', 'Blood falls back and pools: oedema, pain, dermatitis, ulcers.'), [9.8, 'tag', 'pool']] },
    dvt: { tab: ['الخثرة العميقة', 'DVT'], end: 14, ev: [
      cap(0, 'ثالوث Virchow: ركود الدم (عدم الحركة المطوّل)...', 'Virchow\'s triad: stasis (long immobility)...'), [0.8, 'tag', 'stasis'],
      cap(1.8, '...أذى بجدار الوريد، ودم بيتخثّر بسهولة.', '...injury to the vein wall, and blood that clots easily.'), [2, 'tag', 'inj'], [4, 'tag', 'clot'],
      cap(7.2, 'قطعة بتنفصل وبتطلع للرئة: انصمام رئوي.', 'A piece breaks off and travels to the lung: pulmonary embolism.'), [10.8, 'tag', 'pe'],
      cap(11.2, 'وخثرة الساق علاماتها قليلة، فالانصمام ممكن يكون أول علامة.', 'A leg clot shows few signs; PE can be the first one.')] },
  };
  S.def('dvt', { dive: 'body:leg', title: 'الدوالي والخثرة الوريدية', W, H, order: ['valve', 'dvt'], scenes, tags, fresh, step, paint });
})();
