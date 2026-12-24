/* مشهد «الارتجاع» (2026-12-08), for pharmacotherapy-data.js (GERD chapter):
   les     — the lower oesophageal sphincter keeps the stomach's acid down. Drugs (calcium-channel blockers, nitrates,
             anticholinergics, oestrogen), foods (chocolate, fat, onion, mint, garlic) and smoking lower its pressure;
             it opens and acid comes back up into the oesophagus (slide 282).
   barrett — repeated acid injures the flat squamous lining (chronic oesophagitis); it heals with columnar cells
             (columnar metaplasia), then intestinal metaplasia with goblet cells, then dysplasia, then adenocarcinoma
             (286–289). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const OX = 96, LES = 70;
  const fresh = (key) => P.base({ key, open: 0, acid: [], items: [], burn: 0, p: 20, stage: 0, hits: [] });
  const KINDS = ['pill', 'choc', 'fat', 'smoke'];

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'les') {
      if (t > 2.5 && s.items.length < 4 && t > 2.5 + s.items.length * 0.9) s.items.push({ k: KINDS[s.items.length], x: s.items.length % 2 ? 196 : -6, y: 40 + s.items.length * 10 });
      s.items.forEach((it, i) => { const tx = i % 2 ? OX + 22 : OX - 22, ty = LES - 6 + (i < 2 ? -8 : 8); it.x += (tx - it.x) * dt * 1.4; it.y += (ty - it.y) * dt * 1.4; });
      const n = s.items.filter((it) => Math.abs(it.x - (s.items.indexOf(it) % 2 ? OX + 22 : OX - 22)) < 4).length;
      s.open += ((n / 4) - s.open) * dt * 1.5;
      s.p = 20 - s.open * 14;
      if (s.open > 0.4 && Math.random() < dt * 14 * s.open) s.acid.push({ x: OX + P.rnd(-4, 4), y: LES + 10, vy: -P.rnd(20, 34) });
      s.acid.forEach((a) => { a.y += a.vy * dt; a.x += Math.sin(t * 6 + a.y) * 3 * dt; });
      s.acid = s.acid.filter((a) => a.y > 8);
      if (s.open > 0.5) s.burn = Math.min(1, s.burn + dt * 0.25);
    } else {
      s.stage = Math.min(4.99, Math.max(0, (t - 1.5) / 2));
      if (t < 3.5 && Math.random() < dt * 10) s.hits.push({ x: P.rnd(4, 188), y: 4, vy: 40 });
      s.hits.forEach((h) => { h.y += h.vy * dt; });
      s.hits = s.hits.filter((h) => h.y < 46);
    }
  }

  function item(g, it, t) {
    const x = it.x, y = it.y;
    if (it.k === 'pill') { P.blob(g, x - 2, y, 3, 2, '#60a5fa', '#1e3a8a'); P.blob(g, x + 2, y, 3, 2, '#f8fafc', '#1e3a8a'); }
    else if (it.k === 'choc') { P.cell(g, x - 5, y - 3, 10, 7, '#7c2d12', '#431407'); P.px(g, x, y - 3, 1, 7, '#431407'); P.px(g, x - 5, y, 10, 1, '#431407'); }
    else if (it.k === 'fat') P.blob(g, x, y, 4, 4, '#fde047', '#a16207', '#fef9c3');
    else { P.rect(g, x - 6, y - 1, 10, 3, '#f8fafc'); P.rect(g, x + 4, y - 1, 2, 3, '#f97316'); for (let i = 0; i < 3; i += 1) P.px(g, x + 6 + i, y - 3 - i * 2 + Math.sin(t * 4 + i), 1, 1, 'rgba(226,232,240,.6)'); }
  }

  function paintLes(g, s) {
    P.stripes(g, 0, H, '#21121c', '#251420', 6);
    // oesophagus (top) → sphincter → stomach (bottom)
    P.rect(g, OX - 14, 0, 28, LES, '#9f1239'); P.rect(g, OX - 9, 0, 18, LES, P.mix('#fbcfe8', '#fb7185', s.burn));
    P.rect(g, OX - 3, 0, 6, LES, '#2a0f1a');
    if (s.burn > 0.1) P.glow(g, OX, 36, 26, '249,115,22', 0.35 * s.burn);
    P.blob(g, OX, LES + 38, 70, 34, '#be185d', '#831843', '#f9a8d4');
    P.blob(g, OX, LES + 40, 62, 28, '#3b0a1e', '#3b0a1e');
    P.rect(g, OX - 60, LES + 46, 120, 24, '#ea580c'); P.rect(g, OX - 60, LES + 46, 120, 1, '#fdba74');   // acid
    for (let i = 0; i < 8; i += 1) P.blob(g, OX - 50 + i * 14, LES + 52 + (i % 3) * 4 + Math.sin(s.t * 3 + i), 1, 1, '#fed7aa', '#fb923c');
    // the sphincter: two muscle pads that part as it relaxes
    const gap = Math.round(1 + s.open * 7);
    P.blob(g, OX - 6 - gap, LES + 4, 7, 8, '#e11d48', '#4c0519', '#fda4af');
    P.blob(g, OX + 6 + gap, LES + 4, 7, 8, '#e11d48', '#4c0519', '#fda4af');
    s.acid.forEach((a) => P.blob(g, a.x, a.y, 1, 2, '#fb923c', '#c2410c'));
    s.items.forEach((it) => item(g, it, s.t));
  }

  // the lining, cell by cell, from squamous to adenocarcinoma
  function paintBarrett(g, s) {
    P.stripes(g, 0, H, '#1f1326', '#23152b', 6);
    P.rect(g, 0, 0, W, 46, '#2a0f1a');
    s.hits.forEach((h) => P.blob(g, h.x, h.y, 1, 2, '#fb923c', '#c2410c'));
    const st = s.stage;
    for (let i = 0; i < 12; i += 1) {
      const x = 4 + i * 16, local = st - (11 - i) * 0.12;          // the change spreads up from the junction (right → left)
      if (local < 1) {                                               // squamous: flat stacked layers
        for (let r = 0; r < 5; r += 1) P.cell(g, x, 48 + r * 9, 15, 8, P.mix('#fde2e4', '#fb7185', Math.max(0, local)), '#9d174d', r < 2 ? null : '#a855f7');
      } else if (local < 2) {                                        // columnar
        P.cell(g, x, 48, 15, 44, '#fce7f3', '#9d174d', '#a855f7');
      } else if (local < 3) {                                        // intestinal metaplasia: goblet cells
        P.cell(g, x, 48, 15, 44, '#fce7f3', '#9d174d', '#a855f7');
        if (i % 2) P.blob(g, x + 7, 58, 5, 7, '#f0fdf4', '#65a30d');
      } else if (local < 4) {                                        // dysplasia: crowded, uneven nuclei
        P.cell(g, x, 48, 15, 44, '#fbcfe8', '#831843');
        for (let n = 0; n < 3; n += 1) P.blob(g, x + 4 + (n * 5) % 9, 58 + n * 10, 2 + (i + n) % 3, 3 + (n % 2), '#6d28d9', '#2e1065');
      } else {                                                       // adenocarcinoma: a heaped, invading mass
        P.blob(g, x + 8, 66, 10, 22, '#c026d3', '#4a044e', '#f0abfc');
        for (let n = 0; n < 4; n += 1) P.blob(g, x + 3 + n * 3, 52 + n * 9, 2, 2, '#3b0764', '#1e1b4b');
        P.glow(g, x + 8, 70, 16, '192,38,211', 0.2);
      }
    }
    P.rect(g, 0, 94, W, H - 94, '#7f1d1d');
  }

  const tags = {
    les: { ar: 'العاصرة السفلية مسكّرة', en: 'Lower oesophageal sphincter shut', x: () => OX + 10, y: () => LES + 4, lx: 150, ly: 46 },
    acid: { ar: 'حمض المعدة', en: 'Stomach acid', x: () => OX + 40, y: () => LES + 50, lx: 160, ly: 124 },
    drug: { ar: 'CCBs، نترات، مضادات كولين', en: 'CCBs, nitrates, anticholinergics', x: (s) => (s.items[0] ? s.items[0].x : 60), y: (s) => (s.items[0] ? s.items[0].y : 60), lx: 40, ly: 26 },
    food: { ar: 'شوكولا ودهن وتدخين', en: 'Chocolate, fat, smoking', x: (s) => (s.items[1] ? s.items[1].x : 120), y: (s) => (s.items[1] ? s.items[1].y : 60), lx: 152, ly: 26 },
    up: { ar: 'الحمض بيرجع لفوق: حرقة', en: 'Acid comes up: heartburn', x: () => OX, y: () => 30, lx: 40, ly: 100 },
    sq: { ar: 'ظهارة حرشفية', en: 'Squamous epithelium', x: () => 30, y: () => 60, lx: 40, ly: 108 },
    col: { ar: 'خلايا عمودية مكانها', en: 'Columnar cells replace it', x: () => 172, y: () => 70, lx: 150, ly: 108 },
    gob: { ar: 'تحوّل معوي: خلايا كأسية', en: 'Intestinal metaplasia', x: () => 172, y: () => 58, lx: 150, ly: 26 },
    dys: { ar: 'خلل تنسّج', en: 'Dysplasia', x: () => 170, y: () => 66, lx: 120, ly: 108 },
    ca: { ar: 'سرطان غدّي', en: 'Adenocarcinoma', x: () => 180, y: () => 66, lx: 150, ly: 26 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    les: { tab: ['العاصرة', 'The sphincter'], end: 12, ev: [
      cap(0, 'العاصرة السفلية مسكّرة، والحمض بيضل بالمعدة.', 'The lower sphincter is shut; the acid stays in the stomach.'), [0.4, 'tag', 'les'], [1.4, 'tag', 'acid'],
      cap(2.6, 'أدوية زي حاصرات الكالسيوم والنترات بتقلّل ضغطها…', 'Drugs like calcium-channel blockers and nitrates lower its pressure…'), [3.2, 'tag', 'drug'],
      cap(4.6, '…وكمان الشوكولا والدهن والنعنع والتدخين.', '…and so do chocolate, fat, mint and smoking.'), [5, 'tag', 'food'],
      cap(7, 'العاصرة بترتخي والحمض بيرجع للمريء: حرقة.', 'The sphincter relaxes and acid comes back up: heartburn.'), [7.6, 'tag', 'up']] },
    barrett: { tab: ['باريت', 'Barrett’s'], end: 13, ev: [
      cap(0, 'بطانة المريء ظهارة حرشفية مسطّحة.', 'The oesophagus is lined with flat squamous epithelium.'), [0.4, 'tag', 'sq'],
      cap(1.6, 'الحمض بيضل يأذيها: التهاب مزمن.', 'Repeated acid injures it: chronic oesophagitis.'),
      cap(3.6, 'بتلتئم بخلايا عمودية: هاد باريت.', 'It heals with columnar cells: Barrett’s oesophagus.'), [4, 'tag', 'col'],
      cap(5.6, 'بعدين تحوّل معوي بخلايا كأسية…', 'Then intestinal metaplasia with goblet cells…'), [6, 'tag', 'gob'],
      cap(7.6, '…خلل تنسّج…', '…dysplasia…'), [8, 'tag', 'dys'],
      cap(9.6, '…وسرطان غدّي.', '…and adenocarcinoma.'), [10, 'tag', 'ca']] },
  };
  S.def('reflux', { dive: 'body:stomach', title: 'الارتجاع', W, H, order: ['les', 'barrett'], scenes, tags, fresh, step,
    paint: (g, s) => (s.key === 'les' ? paintLes(g, s) : paintBarrett(g, s)),
    badge: (s) => (s.key === 'les' ? `LES ${Math.round(s.p)} mmHg` : '') });
})();
