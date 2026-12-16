/* مشهد «من hit لـ lead» (2026-12-16), for dd-data.js (hit, sections 1 and 3):
   virtual — الـ virtual screening: قاعدة بيانات بنى بالحاسوب، وmodel (هون نمط pharmacophore من تلات نقاط) بيصفّيها،
             وبس اللي بيطابقوا بيروحوا للفحص؛ ما في bioassay بهالخطوة (شرائح 68–69، 72).
   le      — الـ ligand efficiency = ΔG ÷ عدد الذرّات غير الهيدروجين: مركّب كبير أقوى شوي بس كفاءته لكل ذرّة أقل
             من مركّب صغير (شريحة 77). الأرقام مثال للتوضيح. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  // the database: 6 × 4 molecules, each three coloured dots in some arrangement; MATCH share the model's pattern
  const MOL = [];
  for (let r = 0; r < 4; r += 1) for (let c = 0; c < 6; c += 1) MOL.push({ x: 18 + c * 22, y: 24 + r * 24, m: [3, 10, 17, 20].includes(r * 6 + c), i: r * 6 + c });
  const shape = (g, x, y, match, i, a) => {
    const pts = match ? [[-5, 4], [5, 4], [0, -5]] : [[[-5, -3], [5, 3], [0, 6]], [[-6, 0], [6, 0], [0, 0]], [[-4, -5], [4, -5], [0, 5]]][i % 3];
    const col = ['#f87171', '#60a5fa', '#facc15'];
    P.line(g, x + pts[0][0], y + pts[0][1], x + pts[1][0], y + pts[1][1], `rgba(148,163,184,${a})`);
    P.line(g, x + pts[1][0], y + pts[1][1], x + pts[2][0], y + pts[2][1], `rgba(148,163,184,${a})`);
    pts.forEach((p, k) => P.px(g, x + p[0] - 1, y + p[1] - 1, 3, 3, col[k]));
  };
  const fresh = (key) => P.base({ key });
  function step() {}

  function paintVirtual(g, s) {
    P.stripes(g, 0, H, '#0e1726', '#111c2e', 6);
    P.rect(g, 6, 10, 136, 104, '#0b1220'); P.rect(g, 6, 10, 136, 1, '#334155');
    const sweep = Math.max(0, (s.t - 2.4) / 4.4) * 24;         // the model visits each molecule in turn
    MOL.forEach((q) => {
      const seen = q.i < sweep, out = seen && !q.m, picked = seen && q.m && s.t > 7;
      if (picked) return;
      shape(g, q.x, q.y, q.m, q.i, out ? 0.25 : 1);
      if (seen && q.m) { P.brackets(g, q.x - 8, q.y - 8, 16, 16, '#22c55e', 3); }
      if (out) P.rect(g, q.x - 6, q.y, 12, 1, 'rgba(239,68,68,.5)');
    });
    // the model stencil hovering over the current molecule
    if (s.t > 1 && sweep < 24) { const q = MOL[Math.min(23, Math.floor(sweep))]; shape(g, q.x, q.y - 0.5, true, 0, 0.5); P.ring(g, q.x, q.y, 9, '#fde047'); }
    // the assay tray: only the matches arrive
    P.rect(g, 152, 40, 34, 56, '#1e293b'); P.rect(g, 152, 40, 34, 2, '#64748b');
    MOL.filter((q) => q.m).forEach((q, k) => { if (s.t > 7) { const m = P.ease(Math.min(1, (s.t - 7 - k * 0.3) / 1)); if (m > 0) shape(g, P.lerp(q.x, 169, m), P.lerp(q.y, 50 + k * 12, m), true, 0, 1); } });
  }
  // two molecules as dot clusters: big (36 heavy atoms) and small (14)
  const cluster = (g, cx, cy, n, col) => { for (let i = 0; i < n; i += 1) { const a = i * 2.4, r = 2 + Math.sqrt(i) * 3; P.disc(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, col); } };
  function paintLe(g, s) {
    P.stripes(g, 0, H, '#14141f', '#191927', 6);
    cluster(g, 46, 38, 36, '#a78bfa'); cluster(g, 146, 38, 14, '#34d399');
    const k1 = P.ease(Math.min(1, Math.max(0, (s.t - 1.5) / 1.5))), k2 = P.ease(Math.min(1, Math.max(0, (s.t - 5.5) / 1.5)));
    // ΔG bars (kcal/mol) then LE bars (ΔG per heavy atom)
    const dg = [11, 6], le = [11 / 36, 6 / 14];
    [[26, 0], [126, 1]].forEach(([x, i]) => {
      P.rect(g, x, 112 - Math.round(dg[i] * 3.4 * k1), 14, Math.round(dg[i] * 3.4 * k1), '#64748b');
      P.rect(g, x + 22, 112 - Math.round(le[i] * 90 * k2), 14, Math.round(le[i] * 90 * k2), i ? '#22c55e' : '#a78bfa');
    });
    P.rect(g, 10, 112, W - 20, 1, '#475569');
    if (s.t > 8) P.glow(g, 155, 75, 16, '34,197,94', 0.4);
  }
  const paint = (g, s) => (s.key === 'virtual' ? paintVirtual(g, s) : paintLe(g, s));

  const tags = {
    db: { ar: 'قاعدة بيانات بنى', en: 'A structure database', x: () => 12, y: () => 14, lx: 40, ly: 124 },
    model: { ar: 'الـ model: النمط اللي بدنا إياه', en: 'The model: the pattern we need', x: (s) => { const q = MOL[Math.min(23, Math.floor(Math.max(0, (s.t - 2.4) / 4.4) * 24))]; return q.x; }, y: (s) => { const q = MOL[Math.min(23, Math.floor(Math.max(0, (s.t - 2.4) / 4.4) * 24))]; return q.y; }, lx: 168, ly: 20 },
    tray: { ar: 'بس المطابقين بيروحوا للفحص', en: 'Only the matches go to assay', x: () => 169, y: () => 60, lx: 160, ly: 112 },
    big: { ar: 'كبير: 36 ذرّة', en: 'Big: 36 heavy atoms', x: () => 46, y: () => 38, lx: 46, ly: 8 },
    small: { ar: 'صغير: 14 ذرّة', en: 'Small: 14 heavy atoms', x: () => 146, y: () => 38, lx: 146, ly: 8 },
    dg: { ar: 'الـ ΔG: الكبير أقوى', en: 'ΔG: the big one binds tighter', x: () => 33, y: () => 80, lx: 90, ly: 70 },
    le: { ar: 'LE = ΔG ÷ N: الصغير أكفأ لكل ذرّة', en: 'LE = ΔG ÷ N: the small one wins', x: () => 155, y: () => 75, lx: 96, ly: 100 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    virtual: { tab: ['الـ virtual screening', 'Virtual screening'], end: 11, ev: [
      cap(0, 'الـ virtual screening بدّه شغلتين: قاعدة بيانات بنى…', 'Virtual screening needs two things: a structure database…'), [0.3, 'tag', 'db'],
      cap(1.8, '…وmodel للخواص المهمة للنشاط.', '…and a model of what matters for activity.'), [2.6, 'tag', 'model'],
      cap(5, 'الحاسوب بيقارن كل بنية بالـ model، بدون أي bioassay.', 'The computer checks each structure against the model, no bioassay needed.'),
      cap(7.4, 'والمطابقين بس بيروحوا للفحص الحقيقي.', 'Only the matches go on to real testing.'), [8.4, 'tag', 'tray']] },
    le: { tab: ['الكفاءة لكل ذرّة', 'Ligand efficiency'], end: 11, ev: [
      cap(0, 'مركّبين: واحد كبير وواحد صغير (أرقام للتوضيح).', 'Two compounds, one big and one small (numbers for illustration).'), [0.3, 'tag', 'big'], [0.6, 'tag', 'small'],
      cap(1.8, 'الكبير طاقة ارتباطه أعلى…', 'The big one has the larger binding energy…'), [2.4, 'tag', 'dg'],
      cap(5.4, '…بس لما نقسم على عدد الذرّات، الصغير أكفأ.', '…but divided by its atoms, the small one is more efficient.'), [6.6, 'tag', 'le'],
      cap(8.6, 'الـ LE بيوازن القوة مع الحجم، والحجم بيأثّر عالـ PK.', 'LE balances potency against size, and size affects PK.')] },
  };
  S.def('ddhit', { title: 'من hit لـ lead', W, H, order: ['virtual', 'le'], scenes, tags, fresh, step, paint });
})();
