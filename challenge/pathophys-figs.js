/* PharmaDuck — فسيولوجية الأمراض — رسومات الشرح window.PD_PHYS_FIGS (2026-12-04)
   كل رسمة تحت قسمها: المفتاح «المحاضرة.رقم القسم» (من 1). كلها من الشرائح نفسها (الأرقام بآخر كل رسمة).
   كل اسم مكتوب بسطرين منفصلين: العربي فوق والإنجليزي تحت — ما في سطر بيخلط اللغتين، فما بيصير قلب بالكلام.
   الألوان: النصّ والخطوط من متغيّرات الموقع (pdph-fig .t/.e/.s بـ pathophys.js) فبتمشي مع الفاتح والغامق؛
   والتعبئة ألوان شفافة شوي فبتنقرا على الخلفيتين. */
(() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // a two-line label: Arabic (bold) above, English (small, muted) below — never on the same line
  const L = (x, y, ar, en, o = {}) => {
    const a = o.a || 'middle', fs = o.fs || 12.5;
    return `<text x="${x}" y="${y}" text-anchor="${a}" class="t" font-size="${fs}" font-weight="700">${esc(ar)}</text>`
      + (en ? `<text x="${x}" y="${y + (o.gap || 13)}" text-anchor="${a}" class="e" font-size="${o.efs || 10}" direction="ltr">${esc(en)}</text>` : '');
  };
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" class="${o.c || 't'}" font-size="${o.fs || 12}"${o.w ? ` font-weight="${o.w}"` : ''}${o.ltr ? ' direction="ltr"' : ''}>${esc(s)}</text>`;
  const arrowDef = (id, color) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${color}"/></marker>`;
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg" style="font-family:inherit">${body}</svg>`;
  const src = (w, h, s) => T(w - 8, h - 6, s, { a: 'end', c: 'e', fs: 9.5, ltr: true });

  const F = {};

  /* ---------- intro.5 — مراحل المرض ---------- */
  {
    const W = 340, H = 300;
    const pts = [[30, 120], [72, 120], [114, 104], [160, 40], [206, 96], [252, 112], [300, 120]];
    const names = [['التعرّض أو الأذى', 'Exposure'], ['الكمون: بلا علامات ولا أعراض', 'Latent (incubation)'], ['علامات خفيفة غير نوعية', 'Prodromal'],
      ['المرض بأقصى شدّته', 'Acute'], ['الأعراض بتخفّ', 'Remission'], ['تأهيل بعد المرض', 'Convalescence'], ['الصحة رجعت', 'Recovery']];
    let b = `<line x1="24" y1="128" x2="318" y2="128" class="s" stroke-width="1.2"/>`
      + `<line x1="24" y1="128" x2="24" y2="24" class="s" stroke-width="1.2"/>`
      + T(318, 142, 'الوقت', { a: 'end', fs: 10.5, c: 'e' }) + T(318, 154, 'time', { a: 'end', fs: 9.5, c: 'e', ltr: true })
      + `<text x="14" y="76" text-anchor="middle" class="e" font-size="10" transform="rotate(-90 14 76)">الشدّة</text>`
      + `<path d="M30,120 L72,120 C90,120 100,110 114,104 C130,96 145,40 160,40 C176,40 190,90 206,96 C222,102 236,110 252,112 C270,115 285,120 300,120" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>`;
    pts.forEach(([x, y], i) => { b += `<circle cx="${x}" cy="${y}" r="9" fill="#ef4444"/>` + T(x, y + 4, String(i + 1), { fs: 10.5, w: 700, c: 'w', ltr: true }); });
    names.forEach(([ar, en], i) => {
      const y = 176 + i * 17;
      b += `<circle cx="322" cy="${y - 4}" r="7" fill="#ef4444" fill-opacity=".85"/>` + T(322, y, String(i + 1), { fs: 9.5, w: 700, c: 'w', ltr: true })
        + T(308, y, ar, { a: 'end', fs: 11.5, w: 600 }) + T(24, y, en, { a: 'start', fs: 10.5, c: 'e', ltr: true });
    });
    b += src(W, H, 'slides 44–45');
    F['intro.5'] = svg(W, H, b, 'مراحل المرض من التعرّض للشفاء');
  }

  /* ---------- cell.2 — تكيّف الخلية ---------- */
  {
    const W = 340, H = 300;
    const box = (cx, cy, inner) => `<rect x="${cx - 50}" y="${cy - 34}" width="100" height="68" rx="10" class="f"/>` + inner;
    const cell = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 4}" fill="${o.fill || '#10b981'}" fill-opacity=".28" stroke="${o.fill || '#10b981'}" stroke-width="1.3"/>`
      + `<circle cx="${x + w / 2 + (o.nx || 0)}" cy="${y + h / 2 + (o.ny || 0)}" r="${o.nr || Math.min(w, h) / 5}" fill="${o.fill || '#10b981'}" fill-opacity=".85"/>`;
    const row = (cx, cy, n, w, h, o) => { let s = ''; const tot = n * w + (n - 1) * 3; for (let i = 0; i < n; i++) s += cell(cx - tot / 2 + i * (w + 3), cy + 6 - h / 2, w, h, o); return s; };
    const P = [
      [270, 60, 'طبيعي', 'Normal', row(270, 60, 4, 18, 30)],
      [170, 60, 'ضمور', 'Atrophy · size ↓', row(170, 60, 4, 11, 19, { nr: 2.6 })],
      [70, 60, 'تضخّم', 'Hypertrophy · size ↑', row(70, 60, 4, 22, 40, { nr: 4.6 })],
      [270, 190, 'فرط تنسّج', 'Hyperplasia · number ↑', row(270, 176, 5, 15, 26, { nr: 3 }) + row(270, 206, 5, 15, 26, { nr: 3 })],
      [170, 190, 'حؤول', 'Metaplasia', row(170, 190, 2, 16, 40, { nr: 3.5, ny: 8 }) + `<path d="M176,196 l10,0 m-4,-4 l4,4 l-4,4" stroke="#f59e0b" stroke-width="2" fill="none"/>` + cell(190, 186, 30, 12, { fill: '#f59e0b', nr: 2.6 }) + cell(190, 200, 30, 12, { fill: '#f59e0b', nr: 2.6 })],
      [70, 190, 'خلل تنسّج', 'Dysplasia', cell(28, 170, 16, 30, { nr: 5 }) + cell(47, 176, 22, 26, { nr: 8, nx: 2 }) + cell(72, 168, 14, 36, { nr: 4 }) + cell(89, 178, 24, 22, { nr: 8, ny: -2 })]
    ];
    let b = '';
    P.forEach(([cx, cy, ar, en, inner]) => { b += box(cx, cy, inner) + L(cx, cy + 50, ar, en, { fs: 12 }); });
    b += src(W, H, 'slides 62–64');
    F['cell.2'] = svg(W, H, b, 'أنواع تكيّف الخلية');
  }

  /* ---------- cell.6 — النخر والموت المبرمج ---------- */
  {
    const W = 340, H = 358;
    const nuc = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8b5cf6" fill-opacity=".85"/>`;
    const C = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="1.6"/>`;
    let b = L(255, 22, 'النخر', 'Necrosis', { fs: 14 }) + L(85, 22, 'الموت المبرمج', 'Apoptosis', { fs: 14 })
      + `<line x1="170" y1="12" x2="170" y2="320" class="s" stroke-dasharray="3 4"/>`;
    // necrosis (right column): normal → swollen → ruptured, contents out, inflammatory cells
    b += C(255, 76, 20, '#ef4444') + nuc(255, 76, 7) + L(255, 112, 'خلية سليمة', 'normal cell', { fs: 11 });
    b += C(255, 170, 32, '#ef4444') + nuc(255, 170, 8) + L(255, 220, 'بتنتفخ', 'swelling', { fs: 11 });
    b += `<path d="M227,280 a30,30 0 1,1 56,0" fill="#ef4444" fill-opacity=".1" stroke="#ef4444" stroke-width="1.6" stroke-dasharray="6 5"/>`;
    [[230, 290], [244, 296], [266, 294], [281, 287], [222, 281], [289, 278]].forEach(([x, y]) => { b += `<circle cx="${x}" cy="${y}" r="2.6" fill="#ef4444"/>`; });
    [[210, 266], [300, 264], [214, 296]].forEach(([x, y]) => { b += `<circle cx="${x}" cy="${y}" r="5.5" fill="#3b82f6" fill-opacity=".7"/>`; });
    b += L(255, 318, 'الغشاء بيتمزّق: التهاب', 'rupture · inflammation', { fs: 11 });
    // apoptosis (left column): normal → shrunken with fragmented nucleus → apoptotic bodies, no inflammation
    b += C(85, 76, 20, '#10b981') + nuc(85, 76, 7) + L(85, 112, 'خلية سليمة', 'normal cell', { fs: 11 });
    b += C(85, 172, 14, '#10b981') + nuc(80, 169, 3) + nuc(89, 174, 2.6) + nuc(86, 165, 2.2) + L(85, 220, 'بتنكمش والنواة بتتقطّع', 'shrinks · nucleus fragments', { fs: 10.5 });
    [[64, 280], [86, 270], [106, 282], [76, 296], [98, 298]].forEach(([x, y]) => { b += C(x, y, 7, '#10b981') + `<circle cx="${x}" cy="${y}" r="2" fill="#8b5cf6"/>`; });
    b += L(85, 318, 'أجسام صغيرة، بلا التهاب', 'apoptotic bodies', { fs: 11 });
    b += `<circle cx="16" cy="350" r="4.5" fill="#3b82f6" fill-opacity=".7"/>` + T(25, 353, 'inflammatory cells', { a: 'start', c: 'e', fs: 9.5, ltr: true });
    b += src(W, H, 'slides 86–90');
    F['cell.6'] = svg(W, H, b, 'مقارنة بين النخر والموت المبرمج');
  }

  /* ---------- immu.8 — الخلايا القاتلة الطبيعية ---------- */
  {
    const W = 340, H = 276;
    const mhc = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0,0 L0,-9 M0,-9 L-4,-14 M0,-9 L4,-14" stroke="#3b82f6" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`;
    const target = (cx, cy, n, infected) => {
      const c = infected ? '#f59e0b' : '#10b981';
      let s = `<circle cx="${cx}" cy="${cy}" r="28" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="9" fill="#8b5cf6" fill-opacity=".8"/>`;
      for (let i = 0; i < n; i++) { const a = (-150 + i * (300 / Math.max(1, n - 1))) * Math.PI / 180; s += mhc(cx + 28 * Math.cos(a), cy + 28 * Math.sin(a), (a * 180 / Math.PI) + 90); }
      if (infected) [[cx - 10, cy + 12], [cx + 12, cy - 10], [cx + 14, cy + 10]].forEach(([x, y]) => { s += `<path d="M${x - 3},${y} l3,-4 l3,4 l-3,4 z" fill="#f59e0b"/>`; });
      return s;
    };
    const nk = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="26" fill="#ec4899" fill-opacity=".2" stroke="#ec4899" stroke-width="1.6"/>`
      + [[-10, -8], [8, -10], [-6, 9], [10, 7]].map(([x, y]) => `<circle cx="${cx + x}" cy="${cy + y}" r="3.2" fill="#ec4899"/>`).join('') + T(cx, cy + 4, 'NK', { w: 800, fs: 12, ltr: true });
    let b = `<defs>${arrowDef('nkA', '#10b981')}${arrowDef('nkB', '#ef4444')}</defs>`;
    const row = (y, healthy) => nk(290, y) + target(70, y, healthy ? 7 : 2, !healthy)
      + `<line x1="262" y1="${y}" x2="104" y2="${y}" stroke="${healthy ? '#10b981' : '#ef4444'}" stroke-width="2.6" marker-end="url(#${healthy ? 'nkA' : 'nkB'})"${healthy ? ' stroke-dasharray="7 5"' : ''}/>`
      + L(183, y - 26, healthy ? 'المستقبل المثبّط بيغلب' : 'المستقبل المنشّط بيغلب', healthy ? 'inhibitory receptor wins' : 'activating receptor wins', { fs: 11 })
      + L(70, y + 46, healthy ? 'خلية سليمة' : 'خلية مصابة بفيروس', healthy ? 'healthy · MHC class I' : 'virus-infected · MHC I ↓', { fs: 11 })
      + L(290, y + 46, healthy ? 'ما في قتل' : 'بتقتلها', healthy ? 'no killing' : 'kills the cell', { fs: 11.5 });
    b += row(62, true) + row(184, false);
    b += mhc(140, 266, 0) + T(150, 270, '= MHC class I', { a: 'start', c: 'e', fs: 9.5, ltr: true });
    b += src(W, H, 'slides 167–170');
    F['immu.8'] = svg(W, H, b, 'متى الخلية القاتلة الطبيعية بتقتل');
  }

  /* ---------- immu.9 — الالتهاب الحادّ ---------- */
  {
    const W = 340, H = 300;
    const num = (x, y, n) => `<circle cx="${x}" cy="${y}" r="9" fill="#0ea5a5"/>` + T(x, y + 4, String(n), { w: 800, fs: 10.5, c: 'w', ltr: true });
    let b = `<defs>${arrowDef('inA', '#3b82f6')}${arrowDef('inB', '#94a3b8')}</defs>`;
    b += `<rect x="8" y="150" width="324" height="62" rx="12" fill="#f59e0b" fill-opacity=".1"/>` + L(40, 192, 'النسيج', 'tissue', { fs: 10.5 });
    b += `<path d="M10,92 L120,92 C150,92 160,74 190,74 L330,74 L330,146 L190,146 C160,146 150,128 120,128 L10,128 z" fill="#ef4444" fill-opacity=".14"/>`
      + `<path d="M10,92 L120,92 C150,92 160,74 190,74 L330,74" class="s" stroke-width="2"/>`
      + `<path d="M10,128 L120,128 C150,128 160,146 190,146 L330,146" class="s" stroke-width="2"/>`;
    [214, 262, 306].forEach((x) => { b += `<rect x="${x - 5}" y="144" width="10" height="4" class="gap"/><line x1="${x}" y1="150" x2="${x}" y2="170" stroke="#3b82f6" stroke-width="2" marker-end="url(#inA)"/><circle cx="${x + 9}" cy="178" r="3" fill="#3b82f6" fill-opacity=".7"/>`; });
    [[40, 110], [80, 106], [150, 112], [210, 100], [250, 118], [300, 96]].forEach(([x, y]) => { b += `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="#ef4444" fill-opacity=".6"/>`; });
    b += `<circle cx="238" cy="132" r="8" fill="#e2e8f0" stroke="#64748b" stroke-width="1.4"/><circle cx="238" cy="132" r="3" fill="#8b5cf6"/>`
      + `<circle cx="246" cy="196" r="8" fill="#e2e8f0" stroke="#64748b" stroke-width="1.4"/><circle cx="246" cy="196" r="3" fill="#8b5cf6"/>`
      + `<path d="M238,142 C238,162 246,172 246,184" stroke="#64748b" stroke-width="1.6" fill="none" stroke-dasharray="3 3" marker-end="url(#inB)"/>`;
    b += L(70, 40, 'وعاء طبيعي', 'normal vessel', { fs: 11 }) + `<line x1="70" y1="58" x2="70" y2="88" class="s" stroke-dasharray="2 3"/>`;
    b += num(250, 56, 1) + num(288, 196, 2) + num(222, 190, 3);
    const rows = [['الأوعية بتتوسّع', 'vasodilation'], ['نفوذيتها بتزيد فالسوائل بتطلع', 'increased permeability'], ['الكريات البيض بتطلع للنسيج', 'leukocyte emigration']];
    rows.forEach(([ar, en], i) => { const y = 236 + i * 22; b += num(322, y - 4, i + 1) + T(306, y, ar, { a: 'end', fs: 11, w: 600 }) + T(14, y, en, { a: 'start', c: 'e', fs: 9.5, ltr: true }); });
    b += src(W, H, 'slide 183');
    F['immu.9'] = svg(W, H, b, 'المكوّنات التلاتة للالتهاب الحادّ');
  }

  /* ---------- cvs.1 — اللويحة المستقرّة والهشّة ---------- */
  {
    const W = 340, H = 300;
    const art = (cx, cy, capW, capY, coreRy, infl) => {
      const R = 50, dy = capY - cy, dx = Math.sqrt(R * R - dy * dy), large = capY > cy ? 1 : 0;
      let s = `<circle cx="${cx}" cy="${cy}" r="62" fill="#ef4444" fill-opacity=".12" stroke="#ef4444" stroke-width="2"/>`   // wall
        + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#ef4444" fill-opacity=".4"/>`;                                          // lumen
      // the plaque: everything above the cap, sitting on the wall and bulging into the lumen
      s += `<path d="M${cx - dx},${capY} Q${cx},${capY + 10} ${cx + dx},${capY} A${R},${R} 0 ${large} 0 ${cx - dx},${capY} z" fill="#cbd5e1" fill-opacity=".55"/>`;
      s += `<ellipse cx="${cx}" cy="${capY - coreRy - 6}" rx="${coreRy + 12}" ry="${coreRy}" fill="#facc15" fill-opacity=".85"/>`;
      s += `<path d="M${cx - dx + 4},${capY - 1} Q${cx},${capY + 9} ${cx + dx - 4},${capY - 1}" fill="none" stroke="#3b82f6" stroke-width="${capW}" stroke-linecap="round"/>`;
      for (let i = 0; i < infl; i++) s += `<circle cx="${cx - 16 + (i % 4) * 11}" cy="${capY - coreRy * 2 + 2 + Math.floor(i / 4) * 9}" r="3.2" fill="#ec4899"/>`;
      return s;
    };
    let b = L(255, 20, 'مستقرّة', 'Stable plaque', { fs: 13.5 }) + L(85, 20, 'هشّة', 'Vulnerable plaque', { fs: 13.5 });
    b += art(255, 112, 7, 96, 9, 0) + art(85, 112, 2, 122, 18, 8);
    b += L(255, 194, 'غطاء ليفي سميك', 'thick fibrous cap', { fs: 11 }) + L(255, 224, 'لبّ دهني صغير', 'small lipid core', { fs: 11 });
    b += L(85, 194, 'غطاء رقيق ولبّ كبير', 'thin cap · large lipid core', { fs: 11 }) + L(85, 224, 'التهاب كثيف: بتتمزّق', 'dense inflammation · rupture', { fs: 11 });
    [[330, '#facc15', 'lipid core'], [252, '#3b82f6', 'fibrous cap'], [168, '#ec4899', 'inflammatory cells'], [64, '#ef4444', 'lumen']].forEach(([x, c, t]) => {
      b += `<rect x="${x - 9}" y="256" width="9" height="9" rx="2" fill="${c}" fill-opacity=".85"/>` + T(x - 13, 264, t, { a: 'end', c: 'e', fs: 9.5, ltr: true });
    });
    b += src(W, H, 'slides 196, 201');
    F['cvs.1'] = svg(W, H, b, 'اللويحة المستقرّة مقابل الهشّة');
  }

  /* ---------- cvs.8 — قصور القلب الأيسر والأيمن ---------- */
  {
    const W = 340, H = 290;
    let b = `<defs>${arrowDef('hfA', '#64748b')}${arrowDef('hfB', '#ef4444')}</defs>`;
    const node = (x, y, w, h, c, ar, en) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="12" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="1.6"/>` + L(x, y - 1, ar, en, { fs: 12 });
    b += node(170, 40, 130, 44, '#3b82f6', 'الرئتين', 'Lungs') + node(80, 140, 124, 44, '#ef4444', 'القلب الأيسر', 'Left heart')
      + node(260, 140, 124, 44, '#8b5cf6', 'القلب الأيمن', 'Right heart') + node(170, 240, 136, 44, '#10b981', 'الجسم', 'Body (systemic veins)');
    // normal circulation: body → right heart → lungs → left heart → body
    b += `<path d="M238,240 C292,240 304,204 286,166" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#hfA)"/>`
      + `<path d="M266,117 C266,80 252,48 240,44" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#hfA)"/>`
      + `<path d="M100,44 C88,48 74,80 74,116" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#hfA)"/>`
      + `<path d="M54,164 C34,200 48,240 100,240" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#hfA)"/>`;
    // the failing side backs blood up
    b += `<path d="M120,117 C126,92 132,76 140,66" stroke="#ef4444" stroke-width="3" fill="none" stroke-dasharray="6 4" marker-end="url(#hfB)"/>`
      + `<path d="M220,164 C214,186 206,202 198,214" stroke="#ef4444" stroke-width="3" fill="none" stroke-dasharray="6 4" marker-end="url(#hfB)"/>`;
    b += L(196, 92, 'وذمة رئة', 'pulmonary edema', { fs: 11 }) + L(144, 188, 'وذمة محيطية', 'peripheral edema', { fs: 11 });
    b += `<line x1="10" y1="280" x2="26" y2="280" stroke="#64748b" stroke-width="2"/>` + T(30, 283, 'normal flow', { a: 'start', c: 'e', fs: 9.5, ltr: true })
      + `<line x1="96" y1="280" x2="112" y2="280" stroke="#ef4444" stroke-width="3" stroke-dasharray="5 3"/>` + T(116, 283, 'backs up when that side fails', { a: 'start', c: 'e', fs: 9.5, ltr: true });
    b += T(332, 270, 'slides 282–284', { a: 'end', c: 'e', fs: 9.5, ltr: true });
    F['cvs.8'] = svg(W, H, b, 'وين بيصير الاحتقان بقصور القلب الأيسر والأيمن');
  }

  /* ---------- cvs.10 — مناطق الاحتشاء ---------- */
  {
    const W = 340, H = 230;
    let b = `<circle cx="110" cy="110" r="92" fill="#facc15" fill-opacity=".28" stroke="#facc15" stroke-width="1.6"/>`
      + `<circle cx="110" cy="110" r="62" fill="#f97316" fill-opacity=".38" stroke="#f97316" stroke-width="1.6"/>`
      + `<circle cx="110" cy="110" r="32" fill="#b91c1c" fill-opacity=".75" stroke="#b91c1c" stroke-width="1.6"/>`;
    const lead = (x1, y1, y) => `<line x1="${x1}" y1="${y1}" x2="232" y2="${y}" class="s" stroke-width="1"/><circle cx="${x1}" cy="${y1}" r="2.5" class="dot"/>`;
    b += lead(118, 104, 54) + L(290, 52, 'نخر بالنص', 'Necrosis', { fs: 12.5 });
    b += lead(160, 96, 112) + L(290, 110, 'أذى حوله', 'Injury', { fs: 12.5 });
    b += lead(190, 140, 170) + L(290, 168, 'إقفار برّا', 'Ischemia', { fs: 12.5 });
    b += T(290, 206, 'العضلة الميتة ما بتتجدّد', { fs: 11, w: 600 });
    b += src(W, H, 'slide 303');
    F['cvs.10'] = svg(W, H, b, 'مناطق الاحتشاء التلاتة');
  }

  /* ---------- liver.2 — التشمّع والضغط البابي ---------- */
  {
    const W = 340, H = 300;
    let b = `<defs>${arrowDef('lvA', '#ef4444')}</defs>`;
    b += `<path d="M196,30 C250,12 318,24 322,60 C326,94 284,108 236,108 C204,108 186,86 186,64 C186,48 188,36 196,30 z" fill="#92400e" fill-opacity=".25" stroke="#b45309" stroke-width="1.6"/>`;
    [[220, 60], [246, 50], [270, 72], [296, 54], [240, 86], [284, 90]].forEach(([x, y]) => { b += `<circle cx="${x}" cy="${y}" r="8" fill="#b45309" fill-opacity=".35" stroke="#b45309" stroke-width="1"/>`; });
    b += `<path d="M206,48 L314,82 M214,94 L304,36" stroke="#b45309" stroke-width="1.4" stroke-dasharray="3 3"/>`;
    b += L(262, 128, 'كبد متشمّع: تليّف وعقد', 'cirrhosis · fibrosis · nodules', { fs: 11 });
    // the portal vein runs up into the liver and is blocked at its edge
    b += `<path d="M150,200 C170,170 186,130 198,104" stroke="#3b82f6" stroke-width="5" fill="none" stroke-linecap="round"/>`
      + `<path d="M188,112 l16,8 M192,104 l16,8" stroke="#ef4444" stroke-width="3"/>`
      + L(262, 172, 'الوريد البابي: ضغطه بيرتفع', 'portal vein · portal hypertension', { fs: 11 });
    // blood finds side routes
    b += `<path d="M150,200 C124,176 96,130 76,94" stroke="#ef4444" stroke-width="2.4" fill="none" stroke-dasharray="6 4" marker-end="url(#lvA)"/>`
      + `<path d="M150,200 C112,214 84,226 66,232" stroke="#ef4444" stroke-width="2.4" fill="none" stroke-dasharray="6 4" marker-end="url(#lvA)"/>`
      + `<circle cx="150" cy="200" r="4" fill="#3b82f6"/>`;
    b += L(64, 48, 'دوالي المريء', 'esophageal varices', { fs: 11.5 }) + T(64, 76, 'بتنزف بقوّة', { fs: 10, c: 'e' });
    b += L(46, 254, 'دوالي حول السرّة', 'caput medusae', { fs: 11 });
    b += src(W, H, 'slides 276, 386');
    F['liver.2'] = svg(W, H, b, 'كيف التشمّع بيعمل دوالي');
  }

  /* ---------- renal.1 — النفرون ---------- */
  {
    const W = 340, H = 448;
    const num = (x, y, n) => `<circle cx="${x}" cy="${y}" r="9" fill="#0ea5a5"/>` + T(x, y + 4, String(n), { w: 800, fs: 10.5, c: 'w', ltr: true });
    let b = `<defs>${arrowDef('nfA', '#8b5cf6')}</defs>`;
    // glomerulus inside Bowman's capsule
    b += `<circle cx="62" cy="64" r="30" fill="#3b82f6" fill-opacity=".08" stroke="#3b82f6" stroke-width="2.2"/>`
      + `<path d="M46,64 c4,-14 12,-14 14,0 c2,14 10,14 14,0 c2,-14 10,-14 12,0 M48,72 c4,10 10,10 14,0 c4,-10 10,-10 14,0" stroke="#ef4444" stroke-width="2" fill="none"/>`;
    // proximal (coiled) → loop of Henle (down and up) → distal (coiled) → collecting duct
    b += `<path d="M92,64 C112,60 114,44 128,46 C142,48 138,72 152,72 C166,72 164,50 178,52 C188,54 188,68 188,84 L188,214 C188,240 218,240 218,214 L218,112 C218,96 232,92 244,96 C258,100 254,116 268,116 C282,116 284,98 300,92" fill="none" stroke="#10b981" stroke-width="4" stroke-linecap="round"/>`
      + `<path d="M300,40 L300,212" stroke="#8b5cf6" stroke-width="6" fill="none" stroke-linecap="round"/>`
      + `<line x1="300" y1="212" x2="300" y2="236" stroke="#8b5cf6" stroke-width="2.6" marker-end="url(#nfA)"/>`;
    b += num(62, 108, 1) + num(150, 92, 2) + num(203, 246, 3) + num(258, 136, 4) + num(320, 60, 5);
    const rows = [['الكبيبة ومحفظتها', 'glomerulus · Bowman capsule'], ['الأنبوب الداني', 'proximal tubule'], ['عروة هنلي', 'loop of Henle'], ['الأنبوب البعيد', 'distal tubule'], ['القناة الجامعة', 'collecting duct']];
    const jobs = ['بترشّح، بلا بروتين ولا كريات حمر', 'بيرجّع الغلوكوز والأحماض الأمينية', 'بتركّز', '—', 'بتجمع البول'];
    rows.forEach(([ar, en], i) => {
      const y = 278 + i * 32;
      b += num(322, y - 4, i + 1) + T(306, y, ar, { a: 'end', fs: 11, w: 700 }) + T(14, y, en, { a: 'start', c: 'e', fs: 9.5, ltr: true });
      if (jobs[i] !== '—') b += T(306, y + 12, jobs[i], { a: 'end', fs: 10.5, c: 'e' });
    });
    b += src(W, H, 'slides 441–443');
    F['renal.1'] = svg(W, H, b, 'أجزاء النفرون وشغل كل جزء');
  }

  /* ---------- endo.2 — محور الدرقية ---------- */
  {
    const W = 340, H = 290;
    let b = `<defs>${arrowDef('thA', '#10b981')}${arrowDef('thB', '#ef4444')}</defs>`;
    const node = (y, c, ar, en) => `<rect x="110" y="${y - 22}" width="120" height="44" rx="12" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="1.6"/>` + L(170, y - 1, ar, en, { fs: 12 });
    b += node(36, '#8b5cf6', 'الوطاء', 'Hypothalamus') + node(128, '#3b82f6', 'النخامى', 'Pituitary') + node(220, '#f59e0b', 'الغدة الدرقية', 'Thyroid');
    b += `<line x1="170" y1="58" x2="170" y2="104" stroke="#10b981" stroke-width="2.6" marker-end="url(#thA)"/>` + T(178, 86, 'TRH', { a: 'start', w: 700, fs: 11.5, ltr: true });
    b += `<line x1="170" y1="150" x2="170" y2="196" stroke="#10b981" stroke-width="2.6" marker-end="url(#thA)"/>` + T(178, 178, 'TSH', { a: 'start', w: 700, fs: 11.5, ltr: true });
    b += `<line x1="170" y1="242" x2="170" y2="270" stroke="#10b981" stroke-width="2.6" marker-end="url(#thA)"/>` + T(178, 266, 'T3 · T4', { a: 'start', w: 700, fs: 11.5, ltr: true });
    b += `<path d="M232,226 C300,226 300,140 236,132" stroke="#ef4444" stroke-width="2.2" fill="none" stroke-dasharray="6 4" marker-end="url(#thB)"/>`
      + `<path d="M232,226 C330,226 330,44 236,40" stroke="#ef4444" stroke-width="2.2" fill="none" stroke-dasharray="6 4" marker-end="url(#thB)"/>`;
    b += L(58, 112, 'تغذية راجعة سلبية', 'negative feedback', { fs: 11 }) + T(58, 142, 'لما الهرمونين يرتفعوا', { fs: 10 }) + T(58, 156, 'بيكبحوا الاثنين', { fs: 10 });
    b += `<line x1="22" y1="190" x2="40" y2="190" stroke="#10b981" stroke-width="2.6"/>` + T(44, 194, 'stimulates', { a: 'start', c: 'e', fs: 9.5, ltr: true })
      + `<line x1="22" y1="206" x2="40" y2="206" stroke="#ef4444" stroke-width="2.2" stroke-dasharray="5 3"/>` + T(44, 210, 'inhibits', { a: 'start', c: 'e', fs: 9.5, ltr: true });
    b += src(W, H, 'slides 534–535');
    F['endo.2'] = svg(W, H, b, 'محور الوطاء والنخامى والدرقية');
  }

  window.PD_PHYS_FIGS = F;
})();
