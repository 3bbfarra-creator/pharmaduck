/* مشهد «مضادات الريبوسوم» (2026-12-06), for medchem-notes.js (protein-synthesis inhibitors):
   ami — aminoglycosides bind 16S rRNA on the 30S: the code is misread (wrong amino acids) and translocation stops;
         bactericidal.
   tet — tetracyclines bind the 30S and block aminoacyl-tRNA from docking: the chain stops growing; bacteriostatic.
   mac — macrolides bind the 50S and block the exit tunnel of the growing chain; bacteriostatic.
   chl — chloramphenicol binds the 50S at peptidyl transferase: no new peptide bond; bacteriostatic. Not given with
         macrolides or lincosamides (same site). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const RX = 96, SMALL = 92, BIG = 54;          // ribosome centre; 30S below, 50S above
  const COL = ['#f87171', '#fbbf24', '#4ade80', '#38bdf8', '#a78bfa', '#f472b6'];

  const fresh = (key) => P.base({ key, aa: [], mrna: 0, trna: null, bad: 0, drug: 0, blocked: 0 });

  function step(s, dt) {
    const t = s.t;
    s.drug = t < 2.5 ? 0 : Math.min(1, (t - 2.5) / 1);
    const k = s.key;
    // normal synthesis until the drug lands, then each drug does its own thing
    const run = !(s.drug >= 1 && (k === 'tet' || k === 'chl' || (k === 'ami' && t > 8)));
    if (run) {
      s.mrna += dt * 14;
      if (!s.trna) s.trna = { x: 190, y: 20, k: 0, c: Math.floor(Math.random() * 6) };
    }
    if (s.trna) {
      const tr = s.trna;
      if (k === 'tet' && s.drug >= 1) { tr.x += (150 - tr.x) * dt * 2; tr.y = 30; if (tr.x < 152) s.blocked = 1; }
      else { tr.k += dt * 1.1; tr.x = P.lerp(190, RX + 6, Math.min(1, tr.k)); tr.y = P.lerp(20, BIG + 14, Math.min(1, tr.k)); }
      if (tr.k >= 1) {
        const misread = k === 'ami' && s.drug >= 1;
        const linked = !(k === 'chl' && s.drug >= 1);
        if (linked) s.aa.push({ c: misread ? 5 : tr.c, odd: misread });
        else s.blocked = 1;
        s.trna = null;
      }
    }
    if (k === 'mac' && s.drug >= 1 && s.aa.length > 2) { s.aa = s.aa.slice(0, 2); s.blocked = 1; }
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#101d24', '#13222a', 6);
    // mRNA along the bottom of the small subunit
    for (let x = 0; x < W; x += 4) P.px(g, (x - s.mrna) % (W + 8) + 4, SMALL + 16, 3, 2, ['#38bdf8', '#4ade80', '#f87171', '#fbbf24'][Math.floor(x / 4) % 4]);
    // 50S and 30S
    P.blob(g, RX, BIG, 30, 30, '#3f6212', 'rgba(0,0,0,.5)'); P.blob(g, RX, BIG, 27, 27, '#4d7c0f', 'rgba(0,0,0,.5)');
    P.blob(g, RX, SMALL, 22, 22, '#1e3a8a', 'rgba(0,0,0,.5)'); P.blob(g, RX, SMALL, 19, 19, '#1d4ed8', 'rgba(0,0,0,.5)');
    P.rect(g, RX - 16, SMALL - 18, 32, 6, '#4d7c0f');
    // the exit tunnel and the growing chain coming out of the top
    P.rect(g, RX - 2, BIG - 30, 4, 22, '#365314');
    s.aa.slice(-10).forEach((a, i, arr) => { const j = arr.length - 1 - i; P.blob(g, RX, BIG - 10 - j * 6, 3, 3, COL[a.c], 'rgba(0,0,0,.5)'); if (a.odd) P.ring(g, RX, BIG - 10 - j * 6, 5, '#f87171'); });
    // the tRNA arriving
    if (s.trna) { const tr = s.trna; P.rect(g, tr.x - 2, tr.y, 4, 10, '#e2e8f0'); P.blob(g, tr.x, tr.y - 2, 3, 3, COL[tr.c], 'rgba(0,0,0,.5)'); }
    // the drug
    if (s.drug > 0) {
      const site = { ami: [RX - 8, SMALL + 2], tet: [RX + 12, SMALL - 6], mac: [RX, BIG - 22], chl: [RX + 6, BIG + 8] }[s.key];
      const x = P.lerp(-10, site[0], P.ease(s.drug)), y = P.lerp(site[1] + 40, site[1], P.ease(s.drug));
      P.rect(g, x - 4, y - 3, 8, 6, '#f43f5e'); P.rect(g, x - 2, y - 1, 4, 2, '#fecdd3');
    }
    if (s.blocked) { P.line(g, 150, 22, 162, 34, '#f87171', 2); P.line(g, 162, 22, 150, 34, '#f87171', 2); }
  }

  const tags = {
    s30: { ar: '30S', en: '30S', x: () => RX + 14, y: () => SMALL + 6, lx: 160, ly: 104 },
    s50: { ar: '50S', en: '50S', x: () => RX + 20, y: () => BIG, lx: 160, ly: 56 },
    ami: { ar: 'Aminoglycoside على 16S rRNA', en: 'Aminoglycoside on 16S rRNA', x: () => RX - 8, y: () => SMALL + 2, lx: 40, ly: 118 },
    mis: { ar: 'قراءة غلط: أحماض أمينية غلط', en: 'Misreading: wrong amino acids', x: () => RX, y: () => BIG - 14, lx: 40, ly: 14 },
    bcid: { ar: 'Bactericidal، بس سمّية للأذن والكلية', en: 'Bactericidal; ototoxic and nephrotoxic', x: () => RX, y: () => SMALL, lx: 130, ly: 124 },
    tet: { ar: 'Tetracycline بالـ 30S', en: 'Tetracycline on the 30S', x: () => RX + 12, y: () => SMALL - 6, lx: 40, ly: 118 },
    dock: { ar: 'الـ aminoacyl-tRNA ما بيقدر يدخل', en: 'Aminoacyl-tRNA can\'t dock', x: () => 156, y: () => 28, lx: 150, ly: 16 },
    mac: { ar: 'Macrolide بيسدّ نفق الخروج بالـ 50S', en: 'Macrolide blocks the 50S exit tunnel', x: () => RX, y: () => BIG - 22, lx: 150, ly: 16 },
    chl: { ar: 'Chloramphenicol على peptidyl transferase', en: 'Chloramphenicol at peptidyl transferase', x: () => RX + 6, y: () => BIG + 8, lx: 60, ly: 16 },
    nobond: { ar: 'ما في رابطة ببتيدية جديدة', en: 'No new peptide bond', x: () => RX + 6, y: () => BIG + 12, lx: 150, ly: 104 },
    stat: { ar: 'Bacteriostatic', en: 'Bacteriostatic', x: () => RX, y: () => BIG, lx: 40, ly: 118 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const intro = cap(0, 'الريبوسوم البكتيري (30S + 50S) بيقرأ الـ mRNA وبيبني البروتين.', 'The bacterial ribosome (30S + 50S) reads mRNA and builds protein.');
  const scenes = {
    ami: { tab: ['Amino', '30S'] , end: 11, ev: [intro, [0.4, 'tag', 's30'], [1, 'tag', 's50'],
      cap(2.6, 'الـ aminoglycoside (polycation) بيرتبط بـ 16S rRNA بالـ 30S.', 'The aminoglycoside (a polycation) binds 16S rRNA on the 30S.'), [3.6, 'tag', 'ami'],
      cap(4.6, 'الشيفرة بتنقرأ غلط، وبعدين الـ translocation بيوقف.', 'The code is misread, then translocation stops.'), [5.4, 'tag', 'mis'],
      cap(8.4, 'Bactericidal على Gram-ve الهوائية، وامتصاصها بالفم أقل من 1%.', 'Bactericidal on aerobic Gram-ve; under 1% absorbed orally.'), [8.6, 'tag', 'bcid']] },
    tet: { tab: ['Tetra', '30S'], end: 9, ev: [intro,
      cap(2.6, 'الـ tetracycline بيرتبط بالـ 30S...', 'Tetracycline binds the 30S...'), [3.6, 'tag', 'tet'],
      cap(4.6, '...فالـ aminoacyl-tRNA ما بيقدر يدخل، والسلسلة بتوقف.', '...so aminoacyl-tRNA can\'t dock and the chain stops.'), [5, 'tag', 'dock'],
      cap(7, 'Bacteriostatic، وأوسع طيف، وبتمسك المعادن بالأمعاء والعظم والأسنان.', 'Bacteriostatic, broadest spectrum; chelates metals in gut, bone, teeth.')] },
    mac: { tab: ['Macro', '50S'], end: 9, ev: [intro,
      cap(2.6, 'الماكروليد (حلقة لاكتون كبيرة + سكر أميني) بيرتبط بالـ 50S.', 'The macrolide (big lactone ring + amino sugar) binds the 50S.'),
      cap(4.4, 'بيسدّ نفق الخروج، فالسلسلة ما بتطلع.', 'It plugs the exit tunnel; the chain can\'t come out.'), [4.6, 'tag', 'mac'], [6, 'tag', 'stat']] },
    chl: { tab: ['Chloram', '50S'], end: 9, ev: [intro,
      cap(2.6, 'الـ chloramphenicol بيرتبط بالـ 50S عند peptidyl transferase.', 'Chloramphenicol binds the 50S at peptidyl transferase.'), [3.6, 'tag', 'chl'],
      cap(4.6, 'الحمض الأميني بيوصل بس ما بينربط: ما في رابطة ببتيدية.', 'The amino acid arrives but isn\'t joined: no peptide bond.'), [5, 'tag', 'nobond'],
      cap(7, 'وما بينعطى مع الماكروليدات (نفس المكان). سمّيته: aplastic anemia و gray baby.', 'Not with macrolides (same site). Toxicity: aplastic anaemia, gray baby.')] },
  };
  S.def('ribo', { dive: 'dish', title: 'مضادات الريبوسوم', W, H, order: ['ami', 'tet', 'mac', 'chl'], scenes, tags, fresh, step, paint });
})();
