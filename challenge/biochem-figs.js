/* PharmaDuck — الكيمياء الحيوية (1) — رسومات الشرح window.PD_BIO_FIGS (2026-12-05)
   كل رسمة تحت قسمها: المفتاح «الشابتر.رقم القسم» (من 1). مرسومة من الشرائح نفسها (الأرقام بآخر كل رسمة).
   كل اسم بسطرين منفصلين: العربي فوق والإنجليزي تحت — ما في سطر بيخلط اللغتين.
   الألوان: النصّ والخطوط من متغيّرات الموقع (.pdq-fig .t/.e/.s بـ biochem.js) فبتمشي مع الفاتح والغامق؛
   والتعبئة ألوان شفافة شوي فبتنقرا على الخلفيتين. */
(() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // Arabic lines are drawn right-to-left (a Latin word inside keeps its place); their start/end anchors swap to match
  const FLIP = { start: 'end', end: 'start', middle: 'middle' };
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.ltr ? o.a || 'middle' : FLIP[o.a || 'middle']}" class="${o.c || 't'}" font-size="${o.fs || 12}"${o.w ? ` font-weight="${o.w}"` : ''} direction="${o.ltr ? 'ltr' : 'rtl'}"${o.fill ? ` style="fill:${o.fill}"` : ''}>${esc(s)}</text>`;
  // a two-line label: Arabic (bold) above, English (small, muted) below — never on the same line
  const L = (x, y, ar, en, o = {}) => (ar ? T(x, y, ar, { a: o.a, fs: o.fs || 12, w: 700 }) : '')
    + (en ? T(x, y + (ar ? (o.gap || 13) : 0), en, { a: o.a, fs: o.efs || 10, c: 'e', ltr: true }) : '');
  const C = { g: ['rgba(52,211,153,.2)', '#34d399'], b: ['rgba(96,165,250,.2)', '#60a5fa'], a: ['rgba(251,191,36,.22)', '#f59e0b'],
    r: ['rgba(248,113,113,.2)', '#f87171'], p: ['rgba(167,139,250,.22)', '#a78bfa'], k: ['rgba(148,163,184,.16)', '#94a3b8'] };
  const box = (x, y, w, h, c, r = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${C[c][0]}" stroke="${C[c][1]}" stroke-width="1.4"/>`;
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C[c][0]}" stroke="${C[c][1]}" stroke-width="1.4"/>`;
  const arrowDef = (id, color) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${color}"/></marker>`;
  const defs = (id) => `<defs>${arrowDef(id + 'k', '#94a3b8')}${arrowDef(id + 'g', '#34d399')}${arrowDef(id + 'r', '#f87171')}${arrowDef(id + 'b', '#60a5fa')}</defs>`;
  const ar = (id, x1, y1, x2, y2, c = 'k', o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C[c][1]}" stroke-width="${o.sw || 1.6}"${o.dash ? ' stroke-dasharray="4 3"' : ''} marker-end="url(#${id}${c})"${o.both ? ` marker-start="url(#${id}${c})"` : ''}/>`;
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg" style="font-family:inherit">${body}</svg>`;
  const src = (w, h, s) => T(w - 8, h - 6, s, { a: 'end', c: 'e', fs: 9.5, ltr: true });
  const F = {};

  /* ---------- intro.2 — البوليمر والمونومر ---------- */
  {
    const W = 360, H = 226, id = 'f1';
    let b = defs(id);
    b += dot(46, 92, 15, 'g') + dot(84, 92, 15, 'b') + L(65, 130, 'مونومرين', 'Monomers');
    [0, 1, 2, 3].forEach((k) => { b += dot(250 + k * 26, 92, 13, k % 2 ? 'b' : 'g'); });
    b += L(289, 130, 'بوليمر', 'Polymer');
    b += ar(id, 112, 74, 226, 74, 'g', { sw: 2 }) + L(169, 50, 'تكاثف', 'Condensation') + T(169, 92, '− H₂O', { fs: 12, w: 700, ltr: true, fill: '#34d399' });
    b += `<path d="M 230 148 Q 169 172 108 148" fill="none" stroke="#f87171" stroke-width="2" marker-end="url(#${id}r)"/>`;
    b += L(169, 190, 'تحلّل مائي مع إنزيم', 'Hydrolysis') + T(169, 150, '+ H₂O', { fs: 12, w: 700, ltr: true, fill: '#f87171' });
    F['intro.2'] = svg(W, H, b + src(W, H, 'slides 11–12'), 'التكاثف بيربط المونومرات ويطلّع ماء، والتحلّل المائي بيضيف ماء ويفكّها');
  }

  /* ---------- intro.4 — تركيب ATP ---------- */
  {
    const W = 380, H = 222, id = 'f2';
    let b = defs(id);
    b += box(14, 54, 78, 46, 'b') + L(53, 74, 'أدينين', 'Adenine');
    b += box(104, 54, 70, 46, 'a') + L(139, 74, 'ريبوز', 'Ribose');
    const px = [210, 268, 326];
    px.forEach((x, k) => { b += dot(x, 77, 20, 'g') + T(x, 82, 'P', { fs: 14, w: 700, ltr: true }); if (k) b += T(x - 29, 84, '~', { fs: 22, w: 700, fill: '#f59e0b' }); });
    b += `<line x1="174" y1="77" x2="190" y2="77" class="s" stroke-width="1.6"/>`;
    b += `<path d="M 14 112 l 0 8 l 160 0 l 0 -8" class="s" stroke-width="1.3"/>` + L(94, 136, 'أدينوسين', 'Adenosine');
    [['AMP', 1, 'b'], ['ADP', 2, 'a'], ['ATP', 3, 'g']].forEach(([n, k, c], i) => {
      const y = 22 - i * 0; const x2 = px[k - 1] + 20;
      if (i === 0) b += '';
      b += `<line x1="14" y1="${166 + i * 12}" x2="${x2}" y2="${166 + i * 12}" stroke="${C[c][1]}" stroke-width="4" stroke-linecap="round" opacity=".8"/>` + T(x2 + 8, 170 + i * 12, n, { a: 'start', fs: 10.5, w: 700, ltr: true });
      return y;
    });
    b += T(270, 30, '~ = رابطة عالية الطاقة', { fs: 11.5, w: 700 }) + T(270, 43, 'high-energy bond', { fs: 9.5, c: 'e', ltr: true });
    F['intro.4'] = svg(W, H, b + src(W, H, 'slide 25'), 'ATP: أدينين وريبوز وتلات فوسفات، بينها روابط عالية الطاقة');
  }

  /* ---------- cell.1 — العضيات ---------- */
  {
    const W = 420, H = 340, id = 'f3';
    const k = 0.84, tp = (x, y) => [Math.round(210 + (x - 200) * k), Math.round(160 + (y - 168) * k)];
    let g = `<ellipse cx="200" cy="168" rx="112" ry="132" fill="rgba(148,163,184,.08)" stroke="#94a3b8" stroke-width="2"/>`;
    g += `<circle cx="200" cy="150" r="40" fill="rgba(167,139,250,.18)" stroke="#a78bfa" stroke-width="1.6"/><circle cx="208" cy="144" r="12" fill="rgba(167,139,250,.45)"/>`;
    g += `<path d="M 140 214 q 10 -10 20 0 t 20 0 t 20 0" class="s" stroke-width="2"/><path d="M 140 226 q 10 -10 20 0 t 20 0 t 20 0" class="s" stroke-width="2"/>`;
    g += [0, 1, 2].map((j) => `<path d="M 236 ${208 + j * 9} q 22 -8 44 0" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>`).join('');
    g += `<ellipse cx="160" cy="90" rx="26" ry="13" fill="rgba(52,211,153,.2)" stroke="#34d399" stroke-width="1.6"/><path d="M 142 90 l 6 -7 l 6 14 l 6 -14 l 6 14 l 6 -14 l 6 7" fill="none" stroke="#34d399" stroke-width="1.2"/>`;
    g += dot(252, 268, 10, 'r') + dot(150, 270, 9, 'b');
    let b = defs(id) + `<g transform="translate(${210 - 200 * k} ${160 - 168 * k}) scale(${k})">${g}</g>`;
    const lab = (o, ly, ax, a, e, f, anchor) => {
      const [x1, y1] = tp(o[0], o[1]), x2 = anchor === 'start' ? ax + 92 : ax - 92;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${ly}" class="s" stroke-width="1" stroke-dasharray="3 2"/>` + L(ax, ly - 6, a, e, { a: anchor, fs: 11.5, efs: 9.5 }) + T(ax, ly + 19, f, { a: anchor, fs: 9.5, c: 'e' });
    };
    b += lab([150, 86], 44, 6, 'ميتوكوندريا', 'Mitochondria', 'بتصنع الـ ATP', 'start');
    b += lab([226, 128], 44, 414, 'النواة', 'Nucleus', 'فيها الـ DNA', 'end');
    b += lab([150, 218], 168, 6, 'الشبكة الإندوبلازمية', 'Endoplasmic reticulum', 'بروتين وإزالة سمّية', 'start');
    b += lab([282, 214], 168, 414, 'جهاز جولجي', 'Golgi apparatus', 'فرز وتغليف وإفراز', 'end');
    b += lab([150, 270], 262, 6, 'ليسوسوم', 'Lysosome', 'هضم', 'start');
    b += lab([256, 270], 262, 414, 'بيروكسيسوم', 'Peroxisome', 'catalase وperoxidase', 'end');
    b += L(210, 300, 'الغشاء البلازمي: نفاذية انتقائية', 'Plasma membrane', { fs: 11 });
    F['cell.1'] = svg(W, H, b + src(W, H, 'slides 37–43'), 'خلية مبسطة فيها العضيات ووظيفة كل وحدة');
  }

  /* ---------- cell.3 — طرق النقل ---------- */
  {
    const W = 380, H = 260, id = 'f4';
    let b = defs(id);
    b += box(110, 10, 160, 40, 'k') + L(190, 28, 'النقل عبر الغشاء', 'Membrane transport');
    b += box(12, 84, 200, 44, 'g') + L(112, 102, 'سلبي: مع التدرّج، بلا طاقة', 'Passive');
    b += box(236, 84, 132, 44, 'r') + L(302, 102, 'فعّال: عكس التدرّج', 'Active');
    b += ar(id, 160, 50, 112, 82) + ar(id, 220, 50, 300, 82);
    const leaf = (x, w, a, e, c, carrier) => box(x, 168, w, 56, c) + L(x + w / 2, 186, a, e, { fs: 11, efs: 9.5 }) + (carrier ? T(x + w / 2, 216, '🔑 بناقل', { fs: 10 }) : T(x + w / 2, 216, 'بلا ناقل', { fs: 10, c: 'e' }));
    b += leaf(4, 70, 'بسيط', 'Simple', 'g', false) + leaf(78, 70, 'مُيسّر', 'Facilitated', 'g', true) + leaf(152, 70, 'قنوات', 'Ion channels', 'g', false);
    b += leaf(262, 84, 'مضخات', 'Pumps + ATP', 'r', true);
    b += ar(id, 70, 128, 40, 166) + ar(id, 112, 128, 113, 166) + ar(id, 154, 128, 186, 166) + ar(id, 302, 128, 304, 166);
    b += T(190, 246, 'الناقل بالمُيسّر وبالفعّال، والطاقة بالفعّال بس', { fs: 11.5, w: 700 });
    F['cell.3'] = svg(W, H, b + src(W, H, 'slide 45'), 'شجرة طرق النقل: سلبي وفعّال');
  }

  /* ---------- prot.1 — المستويات الأربعة ---------- */
  {
    const W = 360, H = 322, id = 'f5';
    let b = defs(id);
    const cell = (x, y, a, e, f) => box(x, y, 172, 138, 'k', 12) + L(x + 86, y + 18, a, e, { fs: 12 }) + T(x + 86, y + 128, f, { fs: 9.5, c: 'e' });
    b += cell(6, 6, 'أولية', 'Primary', 'روابط ببتيدية تساهمية') + cell(182, 6, 'ثانوية', 'Secondary', 'روابط هيدروجينية');
    b += cell(6, 164, 'ثالثية', 'Tertiary', 'روابط غير تساهمية') + cell(182, 164, 'رابعية', 'Quaternary', 'أكتر من سلسلة');
    [0, 1, 2, 3, 4, 5, 6].forEach((k) => { b += dot(24 + k * 22, 78, 8, ['g', 'b', 'a', 'p', 'r', 'g', 'b'][k]); });
    b += T(16, 100, 'N', { fs: 10, w: 700, ltr: true, a: 'start' }) + T(162, 100, 'C', { fs: 10, w: 700, ltr: true, a: 'end' });
    b += `<path d="M 198 80 c 8 -26 14 26 22 0 s 14 26 22 0 s 14 26 22 0" fill="none" stroke="#34d399" stroke-width="3"/>` + T(232, 112, 'α-helix', { fs: 9.5, c: 'e', ltr: true });
    b += `<path d="M 278 64 l 10 10 l 10 -10 l 10 10 l 10 -10 l 10 10 M 278 92 l 10 10 l 10 -10 l 10 10 l 10 -10 l 10 10" fill="none" stroke="#60a5fa" stroke-width="2.5"/>` + T(308, 120, 'β-sheet', { fs: 9.5, c: 'e', ltr: true });
    b += `<path d="M 40 240 c -20 -40 40 -50 50 -20 c 10 30 40 10 34 -14 c -6 -22 30 -30 36 -4 c 6 28 -30 44 -52 40 c -22 -4 -30 22 -50 10 c -12 -8 -12 -6 -18 -12" fill="rgba(251,191,36,.18)" stroke="#f59e0b" stroke-width="2.2"/>`;
    [[230, 220, 'g', 'α'], [278, 220, 'b', 'β'], [230, 262, 'b', 'β'], [278, 262, 'g', 'α']].forEach(([x, y, c, n]) => { b += dot(x, y, 20, c) + T(x, y + 5, n, { fs: 13, w: 700 }); });
    F['prot.1'] = svg(W, H, b + src(W, H, 'slides 53, 75–79'), 'المستويات الأربعة للبروتين: أولية وثانوية وثالثية ورابعية');
  }

  /* ---------- prot.3 — البرو-إنسولين ← إنسولين ---------- */
  {
    const W = 380, H = 286, id = 'f6';
    let b = defs(id);
    b += L(190, 18, 'برو-إنسولين: سلسلة وحدة، 86 حمض', 'Pro-insulin');
    b += `<path d="M 40 60 L 300 60 C 360 60 360 120 300 120 L 120 120" fill="none" stroke="#60a5fa" stroke-width="4"/>`;
    b += `<path d="M 40 60 L 230 60" stroke="#f59e0b" stroke-width="5"/><path d="M 120 120 L 260 120" stroke="#34d399" stroke-width="5"/>`;
    b += T(70, 52, 'B', { fs: 11, w: 700, ltr: true }) + T(150, 136, 'A', { fs: 11, w: 700, ltr: true }) + T(296, 94, 'C-peptide', { fs: 10, c: 'e', ltr: true });
    b += `<line x1="140" y1="62" x2="140" y2="118" stroke="#f87171" stroke-width="1.6" stroke-dasharray="3 2"/><line x1="200" y1="62" x2="200" y2="118" stroke="#f87171" stroke-width="1.6" stroke-dasharray="3 2"/>`;
    b += ar(id, 190, 146, 190, 168, 'k') + T(240, 162, 'بينشال الوسط', { fs: 10.5, a: 'start' });
    b += `<path d="M 60 190 L 300 190" stroke="#f59e0b" stroke-width="5"/><path d="M 100 234 L 250 234" stroke="#34d399" stroke-width="5"/>`;
    b += `<line x1="120" y1="192" x2="120" y2="232" stroke="#f87171" stroke-width="1.8"/><line x1="230" y1="192" x2="230" y2="232" stroke="#f87171" stroke-width="1.8"/>`;
    b += `<path d="M 112 238 q 14 16 28 0" fill="none" stroke="#f87171" stroke-width="1.6"/>`;
    b += T(52, 194, 'B 30', { fs: 11, w: 700, ltr: true, a: 'end' }) + T(92, 238, 'A 21', { fs: 11, w: 700, ltr: true, a: 'end' });
    b += T(126, 214, 'A7–B7', { fs: 9, c: 'e', ltr: true, a: 'start' }) + T(236, 214, 'A20–B19', { fs: 9, c: 'e', ltr: true, a: 'start' }) + T(126, 262, 'A6–A11', { fs: 9, c: 'e', ltr: true });
    b += dot(336, 214, 12, 'b') + T(336, 240, 'C-peptide', { fs: 9.5, c: 'e', ltr: true });
    b += T(16, 162, 'S–S = رابطة كبريتية', { fs: 10, a: 'start', fill: '#f87171' });
    F['prot.3'] = svg(W, H, b + src(W, H, 'slides 59, 76–77'), 'البرو-إنسولين بيخسر الـ C-peptide وبيصير أنسولين بسلسلتين A وB');
  }

  /* ---------- prot.6 — الشحنة والـ pH ---------- */
  {
    const W = 360, H = 256, id = 'f7';
    let b = defs(id);
    b += `<line x1="30" y1="90" x2="340" y2="90" class="s" stroke-width="1.2"/><line x1="30" y1="20" x2="30" y2="160" class="s" stroke-width="1.2"/>`;
    b += T(24, 30, '+', { fs: 14, w: 700, a: 'end' }) + T(24, 158, '−', { fs: 14, w: 700, a: 'end' }) + T(340, 106, 'pH', { fs: 10, c: 'e', ltr: true, a: 'end' });
    b += `<path d="M 36 32 C 120 34 150 70 180 90 S 250 150 334 152" fill="none" stroke="#34d399" stroke-width="3"/>`;
    b += dot(180, 90, 6, 'a') + T(180, 76, 'pI', { fs: 12, w: 700, ltr: true });
    b += L(90, 66, 'موجب', 'cation', { fs: 11 }) + L(276, 124, 'سالب', 'anion', { fs: 11 });
    b += T(190, 182, 'عند الـ pI: الشحنة صفر، أقل ذوبان، أكتر ترسيب', { fs: 11, w: 700 });
    const pis = [['Pepsin', 1.1], ['Casein', 4.6], ['Hb', 6.7], ['Lysozyme', 11]];
    b += `<line x1="30" y1="206" x2="340" y2="206" class="s" stroke-width="1"/>`;
    pis.forEach(([n, v], k) => { const x = 30 + v / 14 * 310; b += dot(x, 206, 4, 'b') + T(x, k % 2 ? 230 : 222, `${n} ${v}`, { fs: 9, c: 'e', ltr: true }); });
    F['prot.6'] = svg(W, H, b + src(W, H, 'slides 81–82'), 'شحنة البروتين موجبة تحت الـ pI وسالبة فوقه');
  }

  /* ---------- carb1.2 — الإبيمرات ---------- */
  {
    const W = 380, H = 270, id = 'f8';
    let b = defs(id);
    const fischer = (x, name, en, sides, hl) => {
      let s = `<line x1="${x}" y1="40" x2="${x}" y2="190" class="s" stroke-width="2"/>` + T(x, 34, 'CHO', { fs: 11, w: 700, ltr: true }) + T(x, 206, 'CH₂OH', { fs: 11, w: 700, ltr: true });
      sides.forEach((r, k) => {
        const y = 66 + k * 32;
        const left = r ? 'H' : 'HO', right = r ? 'OH' : 'H';
        s += `<line x1="${x - 26}" y1="${y}" x2="${x + 26}" y2="${y}" class="s" stroke-width="1.6"/>`;
        if (hl === k) s += `<circle cx="${x}" cy="${y}" r="15" fill="rgba(248,113,113,.22)" stroke="#f87171" stroke-width="1.4"/>`;
        s += T(x - 30, y + 4, left, { fs: 10.5, a: 'end', ltr: true }) + T(x + 30, y + 4, right, { fs: 10.5, a: 'start', ltr: true });
        s += T(x - 8, y - 4, `C${k + 2}`, { fs: 7.5, c: 'e', ltr: true });
      });
      return s + L(x, 232, name, en);
    };
    b += fischer(66, 'مانوز', 'D-Mannose', [0, 0, 1, 1], 0) + fischer(190, 'جلوكوز', 'D-Glucose', [1, 0, 1, 1]) + fischer(314, 'جالاكتوز', 'D-Galactose', [1, 0, 0, 1], 2);
    b += T(128, 22, 'إبيمر على C2', { fs: 10.5, w: 700, fill: '#f87171' }) + T(252, 22, 'إبيمر على C4', { fs: 10.5, w: 700, fill: '#f87171' });
    F['carb1.2'] = svg(W, H, b + src(W, H, 'slides 94–96'), 'المانوز والجالاكتوز إبيمرات للجلوكوز على C2 وC4');
  }

  /* ---------- carb1.3 — الأنومرات ---------- */
  {
    const W = 380, H = 220, id = 'f9';
    let b = defs(id);
    const ring = (cx, cy, up, name, en) => {
      const p = [[-30, -10], [-10, -24], [18, -24], [32, -6], [18, 10], [-14, 10]].map(([x, y]) => [cx + x, cy + y]);
      let s = `<polygon points="${p.map((q) => q.join(',')).join(' ')}" fill="rgba(52,211,153,.14)" stroke="#34d399" stroke-width="2"/>`;
      s += T(cx + 18, cy - 28, 'O', { fs: 11, w: 700, ltr: true });
      s += `<line x1="${cx + 32}" y1="${cy - 6}" x2="${cx + 32}" y2="${cy + (up ? -32 : 22)}" class="s" stroke-width="1.6"/>`;
      s += T(cx + 34, cy + (up ? -36 : 34), 'OH', { fs: 11, w: 700, ltr: true, fill: '#f59e0b' }) + T(cx + 44, cy - 4, 'C1', { fs: 8, c: 'e', ltr: true, a: 'start' });
      return s + L(cx, cy + 60, name, en);
    };
    b += box(20, 70, 70, 70, 'k') + T(55, 98, 'سلسلة', { fs: 11, w: 700 }) + T(55, 112, 'مفتوحة', { fs: 11, w: 700 }) + T(55, 128, 'open chain', { fs: 9, c: 'e', ltr: true });
    b += ring(170, 110, false, 'ألفا: OH لتحت', 'α-D-glucopyranose') + ring(300, 110, true, 'بيتا: OH لفوق', 'β-D-glucopyranose');
    b += ar(id, 92, 105, 128, 105) + ar(id, 210, 128, 260, 128, 'g', { both: true });
    b += T(236, 150, 'mutarotation', { fs: 9.5, c: 'e', ltr: true });
    b += T(190, 22, 'سكّرنا الحلقة: C1 بيصير غير متناظر', { fs: 11.5, w: 700 });
    F['carb1.3'] = svg(W, H, b + src(W, H, 'slides 97–98'), 'الجلوكوز بيسكّر حلقة بشكلين: ألفا وبيتا');
  }

  /* ---------- carb1.5 — اختبار بندكت ---------- */
  {
    const W = 360, H = 244, id = 'f10';
    let b = defs(id);
    const tube = (x, liq, ppt, a, e, res) => {
      let s = `<path d="M ${x - 16} 30 L ${x - 16} 140 A 16 16 0 0 0 ${x + 16} 140 L ${x + 16} 30" fill="none" class="s" stroke-width="2"/>`;
      s += `<path d="M ${x - 14} 70 L ${x - 14} 140 A 14 14 0 0 0 ${x + 14} 140 L ${x + 14} 70 Z" fill="${liq}" opacity=".85"/>`;
      if (ppt) s += `<path d="M ${x - 14} 136 A 14 14 0 0 0 ${x + 14} 136 Z" fill="${ppt}"/><path d="M ${x - 14} 130 L ${x + 14} 130 L ${x + 14} 140 A 14 14 0 0 1 ${x - 14} 140 Z" fill="${ppt}"/>`;
      return s + L(x, 182, a, e, { fs: 11, efs: 9 }) + T(x, 214, res, { fs: 10, w: 700, fill: ppt ? '#f59e0b' : '#60a5fa' });
    };
    b += tube(48, '#3b82f6', null, 'الكاشف لحاله', 'Reagent', 'أزرق');
    b += tube(136, '#f59e0b', '#b45309', 'مع جلوكوز', 'Glucose', 'برتقالي ✓');
    b += tube(224, '#3b82f6', null, 'مع سكروز', 'Sucrose', 'بيضل أزرق');
    b += tube(312, '#f59e0b', '#b45309', 'سكروز بعد التحلّل', 'Hydrolysed', 'برتقالي ✓');
    F['carb1.5'] = svg(W, H, b + src(W, H, 'slides 101, 116'), 'اختبار بندكت: السكر المختزل بيغيّر اللون، والسكروز ما بيغيّره إلا بعد التحلّل');
  }

  /* ---------- carb2.2 — السكريات الثنائية ---------- */
  {
    const W = 380, H = 250, id = 'f11';
    let b = defs(id);
    const row = (y, a, e, s1, c1, link, s2, c2, red) => box(6, y, 368, 50, 'k', 10)
      + L(66, y + 20, a, e, { fs: 11.5 })
      + dot(156, y + 25, 17, c1) + T(156, y + 29, s1, { fs: 10, w: 700, ltr: true })
      + `<line x1="173" y1="${y + 25}" x2="243" y2="${y + 25}" class="s" stroke-width="2"/>` + T(208, y + 19, link, { fs: 10, w: 700, ltr: true, fill: '#f59e0b' })
      + dot(260, y + 25, 17, c2) + T(260, y + 29, s2, { fs: 10, w: 700, ltr: true })
      + T(332, y + 24, red ? 'مختزل ✓' : 'مش مختزل ✗', { fs: 10.5, w: 700, fill: red ? '#34d399' : '#f87171' }) + T(332, y + 38, red ? 'reducing' : 'non-reducing', { fs: 8.5, c: 'e', ltr: true });
    b += row(6, 'سكروز', 'Sucrose', 'Glc', 'g', 'α1 → β2', 'Fru', 'a', false);
    b += row(66, 'مالتوز', 'Maltose', 'Glc', 'g', 'α1 → 4', 'Glc', 'g', true);
    b += row(126, 'أيزومالتوز', 'Isomaltose', 'Glc', 'g', 'α1 → 6', 'Glc', 'g', true);
    b += row(186, 'لاكتوز', 'Lactose', 'Gal', 'p', 'β1 → 4', 'Glc', 'g', true);
    F['carb2.2'] = svg(W, H + 8, b + src(W, H + 8, 'slides 113–120'), 'السكريات الثنائية: مكوّناتها ورابطتها وإذا مختزلة');
  }

  /* ---------- carb2.3 — السكريات العديدة ---------- */
  {
    const W = 380, H = 300, id = 'f12';
    let b = defs(id);
    const chain = (x, y, n, c) => { let s = ''; for (let k = 0; k < n; k++) { s += dot(x + k * 16, y, 6, c); if (k) s += `<line x1="${x + k * 16 - 10}" y1="${y}" x2="${x + k * 16 - 6}" y2="${y}" class="s" stroke-width="1.4"/>`; } return s; };
    const lab = (y, a, e, link) => L(56, y - 4, a, e, { fs: 11.5 }) + T(56, y + 22, link, { fs: 9.5, ltr: true, fill: '#f59e0b' });
    b += lab(36, 'أميلوز', 'Amylose', 'α1→4 · مستقيم') + chain(118, 36, 15, 'g');
    b += lab(100, 'أميلوبكتين', 'Amylopectin', 'α1→4 + α1→6') + chain(118, 110, 15, 'g') + chain(198, 84, 9, 'g') + `<line x1="198" y1="104" x2="198" y2="90" stroke="#f87171" stroke-width="2"/>`;
    b += lab(176, 'جلايكوجين', 'Glycogen', 'متفرّع أكتر') + chain(118, 190, 15, 'g') + chain(150, 166, 4, 'g') + chain(230, 166, 5, 'g') + chain(182, 214, 5, 'g') + chain(262, 214, 4, 'g')
      + [150, 230].map((x) => `<line x1="${x}" y1="184" x2="${x}" y2="172" stroke="#f87171" stroke-width="2"/>`).join('') + [182, 262].map((x) => `<line x1="${x}" y1="196" x2="${x}" y2="208" stroke="#f87171" stroke-width="2"/>`).join('');
    b += lab(258, 'سليلوز', 'Cellulose', 'β1→4 · ما بنهضمه');
    for (let k = 0; k < 15; k++) b += dot(118 + k * 16, k % 2 ? 252 : 262, 6, 'b');
    b += `<line x1="118" y1="272" x2="342" y2="272" class="s" stroke-width="1" stroke-dasharray="2 3"/>`;
    b += T(372, 112, 'α1→6', { fs: 9, ltr: true, fill: '#f87171', a: 'end' }) + T(372, 124, 'تفرّع', { fs: 9.5, a: 'end', fill: '#f87171' });
    F['carb2.3'] = svg(W, H, b + src(W, H, 'slides 123–131'), 'النشا بجزئيه والجلايكوجين المتفرّع والسليلوز');
  }

  /* ---------- vit.2 — أشكال فيتامين A ---------- */
  {
    const W = 380, H = 262, id = 'f13';
    let b = defs(id);
    b += box(10, 20, 120, 46, 'a') + L(70, 40, 'بيتا-كاروتين', 'β-carotene · plants');
    b += box(130 + 60, 20, 120, 46, 'g') + L(250, 40, 'ريتينال', 'Retinal');
    b += box(190, 130, 120, 46, 'g') + L(250, 150, 'ريتينول', 'Retinol');
    b += box(10, 130, 120, 46, 'r') + L(70, 150, 'حمض الريتينويك', 'Retinoic acid');
    b += ar(id, 132, 43, 188, 43, 'k') + T(160, 34, 'dioxygenase', { fs: 8.5, c: 'e', ltr: true });
    b += ar(id, 244, 68, 244, 128, 'g', { both: true }) + T(256, 100, 'بيرجعوا', { fs: 10, a: 'start', fill: '#34d399' }) + T(256, 113, 'reversible', { fs: 8.5, c: 'e', ltr: true, a: 'start' });
    b += ar(id, 200, 68, 100, 128, 'r') + T(118, 96, 'ما بيرجع', { fs: 10, w: 700, fill: '#f87171' });
    b += box(190, 196, 180, 44, 'b') + L(280, 214, 'مخزنه بالكبد', 'Retinol palmitate', { fs: 11 });
    b += ar(id, 250, 178, 260, 194, 'b');
    b += box(320, 20, 54, 46, 'p') + T(347, 40, 'الرؤية', { fs: 10, w: 700 }) + T(347, 54, '11-cis', { fs: 8.5, c: 'e', ltr: true });
    b += ar(id, 312, 43, 318, 43, 'k');
    F['vit.2'] = svg(W, H, b + src(W, H, 'slides 149–153'), 'بيتا-كاروتين بيعطي ريتينال، والريتينال والريتينول بيرجعوا لبعض، والريتينويك باتجاه واحد');
  }

  /* ---------- vit.6 — تفعيل فيتامين D ---------- */
  {
    const W = 360, H = 360, id = 'f14';
    let b = defs(id);
    const st = (y, c, org, en, what) => box(10, y, 340, 58, c) + L(70, y + 22, org, en, { fs: 12 }) + T(250, y + 28, what, { fs: 10.5, w: 700, ltr: true }) ;
    b += st(8, 'a', 'الجلد ☀', 'Skin · UV 290–315 nm', '7-DHC → D₃');
    b += st(98, 'b', 'الكبد', 'Liver · 25-hydroxylase', '→ 25-HCC');
    b += st(188, 'g', 'الكلية', 'Kidney · 1α-hydroxylase', '→ 1,25-DHCC');
    b += ar(id, 180, 68, 180, 96) + ar(id, 180, 158, 180, 186);
    b += T(196, 84, 'cholecalciferol', { fs: 9, c: 'e', ltr: true, a: 'start' }) + T(196, 174, 'بالدم مع VDBP', { fs: 10, a: 'start' });
    b += ar(id, 180, 248, 180, 274, 'g');
    b += box(60, 276, 240, 56, 'p') + L(180, 296, 'كالسيتريول: الشكل الفعّال', 'Calcitriol · Ca²⁺ ↑', { fs: 12 });
    F['vit.6'] = svg(W, H, b + src(W, H, 'slides 158–163'), 'تفعيل فيتامين D: الجلد ثم الكبد ثم الكلية لحد الكالسيتريول');
  }

  /* ---------- adr.1 — طبقات القشرة ---------- */
  {
    const W = 380, H = 300, id = 'f15';
    let b = defs(id);
    b += `<rect x="20" y="16" width="120" height="10" rx="4" fill="#94a3b8" opacity=".6"/>` + L(150, 22, 'المحفظة', 'Capsule', { a: 'start', fs: 10, efs: 8.5, gap: 11 });
    const band = (y, h, c, a, e, hor, word) => box(20, y, 120, h, c, 6) + T(80, y + h / 2 + 5, word, { fs: 12, w: 700, ltr: true })
      + L(150, y + 12, a, e, { a: 'start', fs: 11.5, efs: 9.5 }) + T(150, y + 38, hor, { a: 'start', fs: 9.5, c: 'e', ltr: true });
    b += band(32, 52, 'a', 'برّا: ماء وأملاح', 'Zona glomerulosa', 'Mineralocorticoids · C21', 'Salt');
    b += band(90, 76, 'g', 'بالنص: سكر', 'Zona fasciculata', 'Glucocorticoids · C21', 'Sugar');
    b += band(172, 58, 'p', 'جوّا: هرمونات جنسية', 'Zona reticularis', 'Androgens C19 · Estrogens C18', 'Sex');
    b += box(20, 236, 120, 40, 'k', 6) + L(80, 252, 'اللب', 'Medulla', { fs: 11, efs: 9 });
    b += T(150, 262, 'مش من القشرة', { a: 'start', fs: 10, c: 'e' });
    F['adr.1'] = svg(W, H, b + src(W, H, 'slide 169'), 'طبقات قشرة الكظرية من برّا لجوّا وهرمون كل طبقة');
  }

  /* ---------- adr.2 — مسار التصنيع ---------- */
  {
    const W = 380, H = 342, id = 'f16';
    let b = defs(id);
    const n = (x, y, w, c, a, e) => box(x, y, w, 46, c) + L(x + w / 2, y + 19, a, e, { fs: 11, efs: 9 });
    b += n(120, 6, 140, 'k', 'كوليسترول', 'Cholesterol · C27');
    b += n(120, 90, 140, 'a', 'بريجنينولون', 'Pregnenolone · C21');
    b += n(120, 170, 140, 'a', 'بروجستيرون', 'Progesterone · C21');
    b += n(4, 262, 118, 'g', 'ألدوستيرون', 'Aldosterone · C21');
    b += n(131, 262, 118, 'b', 'كورتيزول', 'Cortisol · C21');
    b += n(258, 262, 118, 'p', 'هرمونات جنسية', 'Androgens · Estradiol');
    b += ar(id, 190, 54, 190, 88) + T(200, 70, 'desmolase', { fs: 9.5, ltr: true, a: 'start', fill: '#f59e0b' }) + T(180, 70, 'ACTH +', { fs: 9.5, ltr: true, a: 'end', fill: '#34d399' });
    b += ar(id, 190, 138, 190, 168);
    b += ar(id, 150, 218, 70, 260) + ar(id, 190, 218, 190, 260) + ar(id, 230, 218, 312, 260);
    b += T(98, 240, 'glomerulosa', { fs: 8.5, c: 'e', ltr: true, a: 'end' }) + T(282, 240, 'reticularis', { fs: 8.5, c: 'e', ltr: true, a: 'start' });
    b += T(190, 328, 'كل الهيدروكسيلات محتاجة NADPH', { fs: 10.5, w: 700 });
    F['adr.2'] = svg(W, H, b + src(W, H, 'slides 170–173'), 'من الكوليسترول للبريجنينولون للبروجستيرون، وبعدين الكورتيزول والألدوستيرون والهرمونات الجنسية');
  }

  /* ---------- ros.2 — سلسلة الكنس ---------- */
  {
    const W = 380, H = 336, id = 'f17';
    let b = defs(id);
    const n = (x, y, w, c, a, e) => box(x, y, w, 44, c) + L(x + w / 2, y + 18, a, e, { fs: 11, efs: 9.5 });
    b += n(10, 10, 110, 'r', 'سوبرأكسيد', 'O₂•⁻');
    b += n(135, 10, 110, 'a', 'بيروكسيد الهيدروجين', 'H₂O₂');
    b += n(260, 10, 110, 'g', 'ماء', 'H₂O');
    b += ar(id, 122, 32, 133, 32, 'k') + T(127, 72, 'SOD', { fs: 10.5, w: 700, ltr: true, fill: '#34d399' }) + T(127, 85, 'Mn · Cu-Zn', { fs: 8.5, c: 'e', ltr: true });
    b += ar(id, 247, 32, 258, 32, 'k') + T(252, 72, 'GPx · Se', { fs: 10.5, w: 700, ltr: true, fill: '#34d399' });
    b += `<path d="M 190 56 C 190 110 300 110 315 58" fill="none" stroke="#60a5fa" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#${id}b)"/>` + T(252, 122, 'Catalase: 2 H₂O₂ → O₂ + 2 H₂O', { fs: 9.5, ltr: true, fill: '#60a5fa' });
    // glutathione cycle
    b += n(60, 160, 110, 'g', 'جلوتاثيون مختزل', '2 GSH');
    b += n(210, 160, 110, 'r', 'جلوتاثيون مؤكسد', 'GSSG');
    b += ar(id, 172, 172, 208, 172, 'k') + T(190, 158, 'GPx', { fs: 9, c: 'e', ltr: true });
    b += ar(id, 208, 196, 172, 196, 'g') + T(162, 222, 'GR', { fs: 10.5, w: 700, ltr: true, fill: '#34d399', a: 'end' });
    b += n(115, 236, 150, 'b', 'NADPH', 'G6PD · HMP shunt');
    b += ar(id, 190, 234, 190, 210, 'b');
    b += T(190, 304, 'نقص G6PD: الـ NADPH بيقلّ والكريات بتتكسّر', { fs: 11, w: 700, fill: '#f87171' });
    F['ros.2'] = svg(W, H, b + src(W, H, 'slide 182'), 'SOD بيحوّل السوبرأكسيد لبيروكسيد الهيدروجين، وGPx أو catalase بيحوّلوه لماء، وGR بيجدّد الجلوتاثيون بـ NADPH');
  }

  /* ---------- amino.1 — الحمض الأميني والـ zwitterion ---------- */
  {
    const W = 400, H = 250, id = 'f18';
    let b = defs(id);
    const aa = (cx, nh, co, a, e) => {
      let s = dot(cx, 110, 16, 'a') + T(cx, 115, 'Cα', { fs: 11, w: 700, ltr: true });
      s += `<line x1="${cx - 16}" y1="110" x2="${cx - 44}" y2="110" class="s" stroke-width="1.8"/><line x1="${cx + 16}" y1="110" x2="${cx + 44}" y2="110" class="s" stroke-width="1.8"/>`;
      s += `<line x1="${cx}" y1="94" x2="${cx}" y2="70" class="s" stroke-width="1.8"/><line x1="${cx}" y1="126" x2="${cx}" y2="150" class="s" stroke-width="1.8"/>`;
      s += T(cx - 48, 115, nh, { fs: 12, w: 700, ltr: true, a: 'end', fill: '#60a5fa' }) + T(cx + 48, 115, co, { fs: 12, w: 700, ltr: true, a: 'start', fill: '#f87171' });
      s += T(cx, 64, 'H', { fs: 12, w: 700, ltr: true }) + dot(cx, 166, 14, 'g') + T(cx, 170, 'R', { fs: 12, w: 700, ltr: true });
      return s + L(cx, 206, a, e, { fs: 11.5 });
    };
    b += aa(80, 'H₂N', 'COOH', 'الشكل العام', 'General amino acid') + aa(300, 'H₃N⁺', 'COO⁻', 'zwitterion: صافي الشحنة صفر', 'Zwitterion');
    b += ar(id, 174, 110, 210, 110, 'g', { both: true }) + T(192, 98, 'pH ~ 7', { fs: 9.5, c: 'e', ltr: true });
    b += T(200, 26, 'السلسلة الجانبية R بتميّز كل حمض', { fs: 11.5, w: 700 });
    F['amino.1'] = svg(W, H, b + src(W, H, 'AA slides 2, 17'), 'الحمض الأميني: أمين وكربوكسيل وسلسلة جانبية على كربون ألفا، وبالمحلول بيصير zwitterion');
  }

  /* ---------- hb.1 — أنواع الهيموجلوبين ---------- */
  {
    const W = 380, H = 250, id = 'f19';
    let b = defs(id);
    const hb = (cx, c2, n2, a, e, pct) => [[cx - 20, 70, 'g', 'α'], [cx + 20, 70, c2, n2], [cx - 20, 110, c2, n2], [cx + 20, 110, 'g', 'α']]
      .map(([x, y, c, n]) => dot(x, y, 18, c) + T(x, y + 5, n, { fs: 13, w: 700 })).join('') + L(cx, 158, a, e, { fs: 12 }) + T(cx, 200, pct, { fs: 16, w: 700, ltr: true, fill: '#f59e0b' });
    b += hb(70, 'b', 'β', 'البالغ', 'HbA · α2β2', '97%') + hb(190, 'p', 'δ', 'A2', 'HbA2 · α2δ2', '2%') + hb(310, 'a', 'γ', 'الجنين', 'HbF · α2γ2', '1%');
    b += T(190, 230, 'ألفا: كروموسوم 16 · بيتا وجاما ودلتا: كروموسوم 11', { fs: 10.5, w: 700 });
    F['hb.1'] = svg(W, H, b + src(W, H, 'Hb slides 3–4'), 'أنواع الهيموجلوبين الطبيعية: HbA وHbA2 وHbF وسلاسلها ونسبها');
  }

  /* ---------- hb.2 — الحديد بالهيم ---------- */
  {
    const W = 360, H = 260, id = 'f20';
    let b = defs(id);
    b += `<rect x="100" y="70" width="160" height="110" rx="20" fill="rgba(248,113,113,.12)" stroke="#f87171" stroke-width="1.6"/>`;
    [[130, 90], [230, 90], [130, 160], [230, 160]].forEach(([x, y]) => { b += `<line x1="180" y1="125" x2="${x}" y2="${y}" class="s" stroke-width="1.6"/>` + dot(x, y, 11, 'b') + T(x, y + 4, 'N', { fs: 10, w: 700, ltr: true }); });
    b += `<line x1="180" y1="147" x2="180" y2="206" class="s" stroke-width="2"/>` + `<circle cx="180" cy="125" r="23" fill="#f59e0b" opacity=".35"/>` + dot(180, 125, 22, 'a') + T(180, 130, 'Fe²⁺', { fs: 12, w: 700, ltr: true });
    b += box(126, 206, 108, 36, 'g') + L(180, 221, 'هستيدين قريب', 'Proximal His · 5th bond', { fs: 10.5, efs: 8.5, gap: 11 });
    b += `<line x1="180" y1="103" x2="180" y2="44" stroke="#60a5fa" stroke-width="2" stroke-dasharray="4 3"/>` + dot(180, 34, 13, 'b') + T(180, 38, 'O₂', { fs: 10, w: 700, ltr: true }) + T(206, 38, 'السادسة', { fs: 10, a: 'start', c: 'e' });
    b += L(290, 116, '4 روابط مع', 'pyrrole N', { a: 'start', fs: 10.5, efs: 9 });
    b += T(12, 120, 'ثنائي = بينقل O₂', { a: 'start', fs: 10, w: 700, fill: '#34d399' }) + T(12, 138, 'ثلاثي = Met-Hb', { a: 'start', fs: 10, w: 700, fill: '#f87171' });
    F['hb.2'] = svg(W, H, b + src(W, H, 'Hb slides 5–6'), 'الحديد الثنائي بنص الهيم: 4 روابط مع البيرول، والخامسة مع الهستيدين، والسادسة للأكسجين');
  }

  /* ---------- enz.4 — التثبيط ---------- */
  {
    const W = 380, H = 270, id = 'f21';
    let b = defs(id);
    // the enzyme with its active site as a notch on top
    const enzyme = (x, y) => `<path d="M ${x} ${y} h 40 l 10 24 h 20 l 10 -24 h 40 v 64 h -120 z" fill="rgba(52,211,153,.18)" stroke="#34d399" stroke-width="1.8"/>`;
    const tri = (cx, y, c) => `<path d="M ${cx - 11} ${y} h 22 l -11 22 z" fill="${C[c][0]}" stroke="${C[c][1]}" stroke-width="1.6"/>`;
    b += L(95, 22, 'تنافسي', 'Competitive', { fs: 12.5 }) + L(285, 22, 'غير تنافسي', 'Non-competitive', { fs: 12.5 });
    b += enzyme(35, 122) + tri(95, 122, 'r') + T(95, 112, 'المثبّط بالموقع الفعّال', { fs: 10, w: 700, fill: '#f87171' });
    b += tri(44, 66, 'b') + T(44, 100, 'S', { fs: 10, w: 700, ltr: true }) + T(64, 80, 'المادة برّا', { fs: 9.5, c: 'e', a: 'start' });
    b += T(95, 168, 'إنزيم', { fs: 10, c: 'e' }) + T(95, 214, 'سلفا · ميثوتركسات', { fs: 10 }) + T(95, 230, 'ديكومارول · INH', { fs: 10 });
    b += enzyme(225, 122) + tri(285, 122, 'b') + T(285, 112, 'S', { fs: 10, w: 700, ltr: true });
    b += dot(345, 176, 12, 'r') + T(345, 180, 'I', { fs: 10, w: 700, ltr: true });
    b += `<path d="M 274 158 l 22 16 m 0 -16 l -22 16" stroke="#f87171" stroke-width="2.2"/>`;
    b += T(285, 214, 'سم أو معدن ثقيل', { fs: 10, w: 700, fill: '#f87171' }) + T(285, 230, 'الإنزيم بيتخرّب وما بيرجع', { fs: 10 });
    F['enz.4'] = svg(W, H, b + src(W, H, 'Enz slides 12–14'), 'التثبيط التنافسي على الموقع الفعّال، وغير التنافسي بسموم بتخرّب الإنزيم');
  }

  /* ---------- lipid.7 — الفوسفوليبيد بالماء ---------- */
  {
    const W = 380, H = 250, id = 'f22';
    let b = defs(id);
    const pl = (x, y, ang) => { const r = ang * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r);
      return `<line x1="${x + dx * 7}" y1="${y + dy * 7}" x2="${x + dx * 26}" y2="${y + dy * 26}" stroke="#f59e0b" stroke-width="2"/><line x1="${x + dx * 7 + dy * 3}" y1="${y + dy * 7 - dx * 3}" x2="${x + dx * 26 + dy * 3}" y2="${y + dy * 26 - dx * 3}" stroke="#f59e0b" stroke-width="2"/>` + dot(x, y, 6, 'b'); };
    for (let k = 0; k < 6; k++) { b += pl(18 + k * 15, 78, 90) + pl(18 + k * 15, 150, -90); }
    b += L(56, 190, 'طبقة ثنائية', 'Bilayer · membrane', { fs: 11 });
    for (let k = 0; k < 10; k++) { const a = k * 36, r = a * Math.PI / 180; b += pl(190 + Math.cos(r) * 40, 112 + Math.sin(r) * 40, a + 180); }
    b += L(190, 190, 'مذيلة', 'Micelle', { fs: 11 });
    b += `<circle cx="314" cy="112" r="50" fill="none" stroke="#60a5fa" stroke-width="1" stroke-dasharray="2 3"/>`;
    for (let k = 0; k < 14; k++) { const a = k * 360 / 14, r = a * Math.PI / 180; b += pl(314 + Math.cos(r) * 52, 112 + Math.sin(r) * 52, a + 180); }
    for (let k = 0; k < 9; k++) { const a = k * 40, r = a * Math.PI / 180; b += pl(314 + Math.cos(r) * 24, 112 + Math.sin(r) * 24, a); }
    b += T(314, 116, 'دواء', { fs: 9.5, w: 700, fill: '#34d399' }) + L(314, 190, 'ليبوسوم', 'Liposome · drug carrier', { fs: 11 });
    b += dot(30, 228, 6, 'b') + T(42, 232, 'رأس محب للماء', { a: 'start', fs: 10 }) + `<line x1="186" y1="228" x2="206" y2="228" stroke="#f59e0b" stroke-width="2"/>` + T(212, 232, 'ذيل كاره للماء', { a: 'start', fs: 10 });
    F['lipid.7'] = svg(W, H, b + src(W, H, 'Lip slides 30–34'), 'الفوسفوليبيد بالماء: طبقة ثنائية ومذيلة وليبوسوم بيحمل دواء');
  }

  window.PD_BIO_FIGS = F;
})();
