/* مشهد «التصميم بالحاسوب» (2026-12-16), for dd-data.js (comp, sections 2 and 3):
   tanimoto — بصمتين من 18 خانة (1 أو 0). بنعدّ الخانات اللي 1 بالاتنين (N11 = 7) واللي 0 بالاتنين (N00 = 4):
              T = 7 ÷ (18 − 4) = 0.50، نفس مثال الشريحة 137.
   comfa    — تلات مركّبات فوق بعض بشبكة 3D، ذرّة probe بتمرّ على النقاط وبتحسب steric وelectrostatic،
              وبالآخر خريطة contours بتقول وين نزيد أو ننقص (شرائح 143–144). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  // 7 both-1, 4 both-0, 4 only-A, 3 only-B = 18
  const A = [1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0];
  const Bv = [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0];
  const BX = (i) => 14 + i * 9.4, YA = 40, YB = 62;
  const fresh = (key) => P.base({ key });
  function step() {}

  function paintTani(g, s) {
    P.stripes(g, 0, H, '#101a20', '#132028', 6);
    const scan = Math.max(0, (s.t - 2) / 5) * 18;
    A.forEach((a, i) => {
      const b = Bv[i], x = BX(i), seen = i < scan;
      const col = (v) => (v ? '#e2e8f0' : '#334155');
      P.rect(g, x, YA, 8, 12, col(a)); P.rect(g, x, YB, 8, 12, col(b));
      if (seen && a && b) { P.rect(g, x - 1, YA - 2, 10, 36, 'rgba(34,197,94,.35)'); }
      if (seen && !a && !b) { P.rect(g, x - 1, YA - 2, 10, 36, 'rgba(148,163,184,.18)'); P.rect(g, x + 1, 84, 6, 2, '#64748b'); }
      if (seen && a && b) P.rect(g, x + 1, 84, 6, 2, '#22c55e');
    });
    if (Math.floor(scan) < 18 && s.t > 2) P.brackets(g, BX(Math.floor(scan)) - 2, YA - 4, 12, 40, '#fde047', 3);
    if (s.t > 8) { const k = P.ease(Math.min(1, (s.t - 8) / 1.5)); P.rect(g, 30, 104, 132, 10, '#0b1220'); P.rect(g, 30, 104, Math.round(132 * 0.5 * k), 10, '#38bdf8'); P.rect(g, 96, 102, 1, 14, '#fde047'); }
  }
  const GRID = []; for (let y = 22; y <= 106; y += 12) for (let x = 24; x <= 168; x += 12) GRID.push([x, y]);
  const mol = (g, dx, dy, c) => { const pts = [[70, 64], [86, 56], [102, 64], [118, 56], [102, 78]]; for (let i = 0; i < pts.length - 1; i += 1) P.line(g, pts[i][0] + dx, pts[i][1] + dy, pts[i + 1][0] + dx, pts[i + 1][1] + dy, c, 2); pts.forEach((p) => P.disc(g, p[0] + dx, p[1] + dy, 2, c)); };
  function paintComfa(g, s) {
    P.stripes(g, 0, H, '#0d1420', '#111a29', 6);
    const t = s.t, al = P.ease(Math.min(1, t / 2));
    GRID.forEach(([x, y]) => P.px(g, x, y, 1, 1, 'rgba(148,163,184,.45)'));
    mol(g, -14 * (1 - al), -10 * (1 - al), '#f472b6'); mol(g, 12 * (1 - al), 8 * (1 - al), '#60a5fa'); mol(g, 2, 2 + 12 * (1 - al), '#a3e635');
    // the probe walks the grid
    if (t > 3 && t < 8) { const k = Math.floor((t - 3) / 5 * GRID.length), [x, y] = GRID[Math.min(GRID.length - 1, k)]; P.disc(g, x, y, 3, '#fde047'); P.glow(g, x, y, 8, '253,224,71', 0.6); }
    if (t > 8.2) {
      const a = Math.min(0.55, (t - 8.2) * 0.4);
      P.glow(g, 132, 46, 16, '34,197,94', a); P.glow(g, 64, 86, 14, '250,204,21', a);
      P.glow(g, 112, 90, 14, '59,130,246', a); P.glow(g, 74, 44, 13, '239,68,68', a);
    }
  }
  const paint = (g, s) => (s.key === 'tanimoto' ? paintTani(g, s) : paintComfa(g, s));

  const tags = {
    fa: { ar: 'بصمة المركّب A', en: 'Fingerprint of A', x: () => 12, y: () => YA + 6, lx: 40, ly: 20 },
    fb: { ar: 'بصمة المركّب B', en: 'Fingerprint of B', x: () => 12, y: () => YB + 6, lx: 40, ly: 96 },
    n11: { ar: 'N11 = 7: فيه بالاتنين', en: 'N11 = 7: present in both', x: () => BX(0) + 4, y: () => 86, lx: 70, ly: 96 },
    n00: { ar: 'N00 = 4: مش موجود بالاتنين', en: 'N00 = 4: absent from both', x: () => BX(7) + 4, y: () => 86, lx: 150, ly: 96 },
    t: { ar: 'T = 7 ÷ (18 − 4) = 0.50', en: 'Tanimoto = 0.50', x: () => 96, y: () => 109, lx: 150, ly: 122 },
    align: { ar: 'مركّبات نشطة فوق بعض', en: 'Active compounds superimposed', x: () => 86, y: () => 56, lx: 40, ly: 10 },
    probe: { ar: 'ذرّة probe بكل نقطة', en: 'A probe atom at every point', x: (s) => GRID[Math.min(GRID.length - 1, Math.floor(Math.max(0, s.t - 3) / 5 * GRID.length))][0], y: (s) => GRID[Math.min(GRID.length - 1, Math.floor(Math.max(0, s.t - 3) / 5 * GRID.length))][1], lx: 150, ly: 10 },
    bulk: { ar: 'هون حجم أكبر بيزيد الارتباط', en: 'More bulk here helps binding', x: () => 132, y: () => 46, lx: 160, ly: 28 },
    nobulk: { ar: 'هون الحجم بيضرّ', en: 'Bulk here hurts', x: () => 64, y: () => 86, lx: 30, ly: 118 },
    elec: { ar: 'وهون الشحنة بتفرق', en: 'Charge matters here', x: () => 112, y: () => 90, lx: 150, ly: 118 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    tanimoto: { tab: ['معامل Tanimoto', 'Tanimoto coefficient'], end: 12, focus: false, ev: [
      cap(0, 'كل مركّب إله بصمة: 18 سؤال، والجواب 1 أو 0.', 'Each compound has a fingerprint: 18 yes/no descriptors.'), [0.3, 'tag', 'fa'], [0.6, 'tag', 'fb'],
      cap(2, 'بنمرّ خانة خانة: الأخضر 1 بالاتنين، والرمادي 0 بالاتنين.', 'Column by column: green is 1 in both, grey is 0 in both.'), [4, 'tag', 'n11'], [6, 'tag', 'n00'],
      cap(8, 'T = N11 ÷ (n − N00) = 7 ÷ 14 = 0.50.', 'T = N11 / (n − N00) = 7 / 14 = 0.50.'), [8.4, 'tag', 't'],
      cap(10.2, 'حتى مع T ≥ 0.85، بس حوالي 30% إلهم نفس النشاط.', 'Even at T ≥ 0.85, only about 30% share the activity.')] },
    comfa: { tab: ['الـ CoMFA', 'CoMFA'], end: 12, ev: [
      cap(0, 'بنركّب المركّبات النشطة فوق بعض بشبكة ثلاثية الأبعاد.', 'Active compounds are superimposed inside a 3D grid.'), [1.6, 'tag', 'align'],
      cap(3, 'ذرّة probe بكل نقطة بتحسب الطاقة الفراغية والكهروستاتيكية.', 'A probe atom at each point measures steric and electrostatic energy.'), [3.4, 'tag', 'probe'],
      cap(8.2, 'النتيجة خريطة contours بتقول وين نزيد أو ننقص.', 'The result: a contour map of where to add or remove.'), [8.6, 'tag', 'bulk'], [9.2, 'tag', 'nobulk'], [9.8, 'tag', 'elec']] },
  };
  S.def('ddcomp', { title: 'التصميم بالحاسوب', W, H, order: ['tanimoto', 'comfa'], scenes, tags, fresh, step, paint });
})();
