/* PharmaDuck — الكيمياء الحيوية (1): «تدريبات» tab — window.PD_BIO_LAB (2026-12-05). Same shell as ceutics3-lab.js,
   with nine games built from the Biochemistry I slides:
   order    رتّب المسار — tap the steps of a pathway in order (vitamin D, steroids, insulin, …)
   redsug   مختزل ولا لأ؟ — which sugars reduce Benedict's reagent (101, 111–126)
   polys    ركّب السكر العديد — unit and linkage of each polysaccharide (123–135)
   gag      أي GAG؟ — hyaluronic, heparin, chondroitin, keratan, dermatan (138–143)
   plevel   أي مستوى؟ — primary / secondary / tertiary / quaternary (53–67, 75–79)
   organ    وين بالخلية؟ — organelle functions (38–43)
   pclass   أي نوع بروتين؟ — the functional classes (72)
   simple   البروتين البسيط — albumins, globulins, protamines, prolamines, scleroproteins (83–84)
   ros      مين بيكنس؟ — SOD, GPx, GR, catalase, vitamin E (182–186)
   enzc     أي مجموعة إنزيم؟ — the six enzyme classes (Enz 4–5)
   aaclass  أي عائلة حمض أميني؟ — R-group classes (AA 4)
   aatest   شو بيكشف هالاختبار؟ — colour reactions of amino acids (AA 19–23)
   hbtype   أي هيموجلوبين؟ — HbA, HbA2, HbF, Met-Hb (Hb 3–11)
   biochem.js calls PD_BIO_LAB.mount(element, helpers) and PD_BIO_LAB.back().
   Buttons carry data-lab only. Best scores: localStorage pdbc_lab. */
(() => {
  if (window.PD_BIO_LAB) return;
  const S = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const r2 = (x) => Math.round(x * 100) / 100;
  const fmt = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toString();
  let H = { esc: (s) => String(s), lt: (s) => String(s) };   // helpers from the engine (esc, lt)
  const L = (s) => H.lt(s);
  const E = (s) => H.esc(s);
  let best = S.get('pdbc_lab', {});
  const saveBest = (id, pct) => { if (!(best[id] >= pct)) { best[id] = pct; S.set('pdbc_lab', best); } };

  const css = `
  .pdl{display:grid;gap:14px}
  .pdl-games{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
  .pdl-g{display:flex;gap:12px;align-items:flex-start;text-align:start;padding:16px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass);transition:transform .15s,border-color .15s}
  .pdl-g:hover{transform:translateY(-2px);border-color:rgba(52,211,153,.5)}
  .pdl-g .ic{font-size:30px;line-height:1}
  .pdl-g b{display:block;font-size:16px;margin-bottom:4px}
  .pdl-g span{display:block;font-size:13px;color:var(--pd-muted);line-height:1.6}
  .pdl-g small{display:block;margin-top:6px;font-size:12px;color:var(--pd-faint)}
  .pdl-card{padding:18px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass);display:grid;gap:12px}
  .pdl-card h3{font-size:18px}
  .pdl-card p,.pdl-p{font-size:14.5px;line-height:1.85;color:var(--pd-muted)}
  .pdl-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .pdl-head .grow{flex:1}
  .pdl-rx{padding:14px 16px;border-radius:16px;border:1px dashed rgba(52,211,153,.45);background:rgba(52,211,153,.06);font-size:15px;line-height:1.9}
  .pdl-rx b{color:var(--pd-accent)}
  .pdl-opts{display:grid;gap:8px}
  .pdl-chips{display:flex;flex-wrap:wrap;gap:8px}
  .pdl-chip{padding:9px 13px;border-radius:999px;border:1px solid var(--pd-line-2);background:rgba(255,255,255,.04);font-size:14px;direction:ltr;transition:background .15s,border-color .15s}
  .pdl-chip[aria-pressed=true]{background:rgba(52,211,153,.18);border-color:var(--pd-accent)}
  .pdl-chip.ok{background:rgba(52,211,153,.2);border-color:var(--pd-accent)}
  .pdl-chip.no{background:rgba(248,113,113,.16);border-color:#F87171}
  .pdl-chip.miss{border-style:dashed;border-color:#FBBF24}
  .pdl-fb{display:grid;gap:6px;font-size:14px;line-height:1.75}
  .pdl-fb p{margin:0}
  .pdl-good{color:#6EE7B7}.pdl-bad{color:#FCA5A5}.pdl-warn{color:#FCD34D}
  .pdl-score{font-size:15px;font-weight:600}
  .pdl-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .pdl-in{width:130px;height:44px;border-radius:12px;border:1px solid var(--pd-line-2);background:rgba(255,255,255,.05);color:inherit;font-size:16px;padding:0 12px;direction:ltr;text-align:center}
  .pdl-sol{padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid var(--pd-line);font-size:14px;line-height:1.9;direction:ltr;text-align:left;white-space:pre-wrap;font-family:ui-monospace,Menlo,Consolas,monospace}
  .pdl-range{display:grid;gap:6px;font-size:14px}
  .pdl-range input{width:100%;accent-color:var(--pd-accent)}
  .pdl-big{font-size:28px;font-weight:700;direction:ltr}
  .pdl-zone{position:relative;height:16px;border-radius:999px;overflow:hidden;display:flex;direction:ltr}
  .pdl-zone i{display:block;height:100%}
  .pdl-zone b{position:absolute;top:-4px;width:4px;height:24px;border-radius:2px;background:#fff;box-shadow:0 0 0 2px #000}
  .pdl-legend{position:relative;height:16px;font-size:11.5px;color:var(--pd-faint);direction:ltr}.pdl-legend span{position:absolute;top:0;transform:translateX(-50%)}.pdl-legend span:first-child{transform:none}.pdl-legend span:last-child{transform:translateX(-100%)}
  .pdl-scene{display:flex;justify-content:center}
  .pdl-scene svg{max-width:150px;width:42%;height:auto}
  .pdl-bins{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
  .pdl-bin{padding:14px 10px;border-radius:16px;border:1px solid var(--pd-line-2);background:rgba(255,255,255,.04);font-size:14px;line-height:1.5}
  .pdl-bin.ok{background:rgba(52,211,153,.18);border-color:var(--pd-accent)}
  .pdl-bin.no{background:rgba(248,113,113,.16);border-color:#F87171}
  .pdl-item{font-size:20px;font-weight:700;text-align:center;direction:ltr;padding:8px}
  .pdl-tests{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
  .pdl-tests .pdq-btn{height:auto;min-height:46px;padding:8px 10px;white-space:normal;line-height:1.4}
  .pdl-log{display:grid;gap:6px;font-size:14px;line-height:1.7}
  .pdl-ord{margin:0;padding-inline-start:22px;display:grid;gap:6px;font-size:14px;line-height:1.6;text-align:left}
  .pdl-ord li{padding:6px 10px;border-radius:12px;background:rgba(52,211,153,.12);border:1px solid rgba(52,211,153,.4)}
  .pdl-steps{display:grid;gap:8px}.pdl-steps .pdl-chip{text-align:left;border-radius:14px}
  .pdl-steps .pdl-chip[disabled]{opacity:.35}
  @media (max-width:640px){.pdl-games{grid-template-columns:1fr}.pdl-bins,.pdl-tests{grid-template-columns:1fr}}
  html.pd-light .pdl-good{color:#047857}html.pd-light .pdl-bad{color:#B91C1C}html.pd-light .pdl-warn{color:#B45309}
  html.pd-light .pdl-chip{background:#fff}html.pd-light .pdl-chip[aria-pressed=true],html.pd-light .pdl-chip.ok,html.pd-light .pdl-bin.ok{background:rgba(5,150,105,.14)}
  html.pd-light .pdl-chip.no,html.pd-light .pdl-bin.no{background:rgba(220,38,38,.10)}html.pd-light .pdl-chip.miss{border-color:#D97706}
  html.pd-light .pdl-sol{background:#F3FAF6}html.pd-light .pdl-in{background:#fff}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);

  /* =====================================================================
     makeSort — one item at a time, pick its bin, see the slide that proves it
     ===================================================================== */
  function makeSort(cfg) {
    return {
      id: cfg.id, ic: cfg.ic, t: cfg.t, sub: cfg.sub,
      start() { this.s = { list: shuffle(cfg.items).slice(0, cfg.n || 10), i: 0, pts: 0, pickBin: null }; },
      render() {
        const s = this.s, it = s.list[s.i];
        if (!it) return this.end();
        const done = s.pickBin != null;
        const bins = cfg.bins.map(([k, n]) => `<button type="button" class="pdl-bin${done ? (k === it[1] ? ' ok' : k === s.pickBin ? ' no' : '') : ''}" data-lab="bin:${k}" ${done ? 'disabled' : ''}><bdi dir="auto">${n}</bdi></button>`).join('');
        return `<div class="pdl-head"><b class="grow">${cfg.ic} ${s.i + 1}/${s.list.length}</b><span class="pdq-chip">⭐ ${s.pts}</span></div>
          <p class="pdl-p">${L(cfg.ask)}</p>
          <div class="pdl-card"><div class="pdl-item" dir="auto">${E(it[0])}</div></div><div class="pdl-bins">${bins}</div>
          ${done ? `<div class="pdl-fb" dir="rtl"><p class="${s.pickBin === it[1] ? 'pdl-good' : 'pdl-bad'}">${s.pickBin === it[1] ? '✅ صح!' : `❌ الجواب: ${cfg.bins.find((b) => b[0] === it[1])[1]}`}</p><p>${L(it[2])}</p></div>
          <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="onext">${s.i + 1 < s.list.length ? 'الجاي ←' : 'النتيجة ←'}</button></div>` : ''}`;
      },
      click(a, b) {
        const s = this.s, it = s.list[s.i];
        if (a === 'bin' && s.pickBin == null) { s.pickBin = b; if (b === it[1]) s.pts++; return true; }
        if (a === 'onext') { s.i++; s.pickBin = null; return true; }
        return false;
      },
      end() {
        const s = this.s, pct = Math.round((s.pts / s.list.length) * 100); saveBest(cfg.id, pct);
        return result(`${cfg.ic} ${cfg.t}`, pct, `${s.pts}/${s.list.length}`, pct >= 90 ? cfg.win : cfg.tip);
      }
    };
  }
  /* =====================================================================
     makeOrder — tap the steps of a pathway in the right order; a wrong tap counts as a slip
     ===================================================================== */
  function makeOrder(cfg) {
    return {
      id: cfg.id, ic: cfg.ic, t: cfg.t, sub: cfg.sub,
      deal(it) { this.s.pool = shuffle(it.steps.map((_, k) => k)); this.s.got = []; this.s.bad = null; },
      start() { this.s = { list: shuffle(cfg.items).slice(0, cfg.n || 5), i: 0, taps: 0, miss: 0 }; this.deal(this.s.list[0]); },
      render() {
        const s = this.s, it = s.list[s.i];
        if (!it) return this.end();
        const done = s.got.length === it.steps.length;
        const chips = s.pool.map((k) => `<button type="button" class="pdl-chip${s.got.includes(k) ? ' ok' : s.bad === k ? ' no' : ''}" data-lab="pick:${k}" ${s.got.includes(k) || done ? 'disabled' : ''}>${E(it.steps[k])}</button>`).join('');
        return `<div class="pdl-head"><b class="grow">${cfg.ic} ${s.i + 1}/${s.list.length}</b><span class="pdq-chip">✋ ${s.miss}</span></div>
          <p class="pdl-p">${L(`رتّب: **${it.t}** · اضغط الخطوة الأولى، وبعدين اللي بعدها.`)}</p>
          ${s.got.length ? `<ol class="pdl-ord" dir="ltr">${s.got.map((k) => `<li>${E(it.steps[k])}</li>`).join('')}</ol>` : ''}
          ${done ? '' : `<div class="pdl-steps">${chips}</div>`}
          ${s.bad != null && !done ? `<p class="pdl-bad" dir="rtl">مش هاي. شو بيجي بعد «${E(s.got.length ? it.steps[s.got[s.got.length - 1]] : 'البداية')}»؟</p>` : ''}
          ${done ? `<div class="pdl-fb" dir="rtl"><p class="pdl-good">✅ الترتيب كامل!</p><p>${L(it.e)}</p></div>
          <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="onext">${s.i + 1 < s.list.length ? 'المسار الجاي ←' : 'النتيجة ←'}</button></div>` : ''}`;
      },
      click(a, b) {
        const s = this.s, it = s.list[s.i];
        if (a === 'pick') {
          const k = +b; s.taps++;
          if (k === s.got.length) { s.got.push(k); s.bad = null; } else { s.miss++; s.bad = k; }
          return true;
        }
        if (a === 'onext') { s.i++; if (s.list[s.i]) this.deal(s.list[s.i]); return true; }
        return false;
      },
      end() {
        const s = this.s, pct = s.taps ? Math.round(((s.taps - s.miss) / s.taps) * 100) : 0; saveBest(cfg.id, pct);
        return result(`${cfg.ic} ${cfg.t}`, pct, `${s.miss} غلطة بـ ${s.taps} ضغطة`, pct >= 90 ? cfg.win : cfg.tip);
      }
    };
  }
  const order = makeOrder({
    id: 'order', ic: '🧭', t: 'رتّب المسار', sub: 'خطوات مسار مخربطة: رتّبها من الأول للآخر. فيتامين D، الهرمونات، الأنسولين، والجذور الحرة.',
    items: [
      { t: 'تفعيل فيتامين D', steps: ['7-dehydrocholesterol in the skin', 'UV opens ring B → cholecalciferol (D3)', 'Liver: 25-hydroxylation → 25-HCC', 'Plasma: carried by VDBP', 'Kidney: 1α-hydroxylation', 'Calcitriol acts on intestine, bone and kidney'], e: 'جلد ← كبد (25) ← دم ← كلية (1) ← كالسيتريول · شرائح 158–164.' },
      { t: 'تصنيع الهرمونات الستيرويدية', steps: ['Cholesterol', 'Desmolase cleaves a 6-carbon unit', 'Pregnenolone (C21)', 'Progesterone', 'Cortisol and aldosterone'], e: 'كلها عبر pregnenolone، والـ ACTH بينشّط الـ desmolase · شريحة 170.' },
      { t: 'امتصاص فيتامين A', steps: ['β-carotene cleaved by dioxygenase', 'Retinal', 'Retinal reductase forms retinol', 'Re-esterified and packed in chylomicrons', 'Stored in liver as retinol palmitate'], e: 'من الأمعاء للكبد · شرائح 152–153.' },
      { t: 'من برو-إنسولين لأنسولين', steps: ['Pro-insulin: one chain of 86 amino acids', 'The central C-peptide is removed', 'Active insulin: A chain 21 + B chain 30', 'Insulin and C-peptide released into blood'], e: 'خلايا بيتا بتصنعه هرمون أوّلي · شريحة 77.' },
      { t: 'كنس الجذور الحرة', steps: ['Superoxide (O₂•⁻)', 'SOD forms H₂O₂', 'Glutathione peroxidase forms H₂O', 'Glutathione reductase regenerates GSH with NADPH'], e: 'والـ NADPH من G6PD بمسار HMP · شريحة 182.' },
      { t: 'اختبار بندكت', steps: ['Sugar added to alkaline Benedict\'s reagent', 'Sugar forms an enediol', 'Cupric ions are reduced', 'Coloured precipitate forms'], e: 'السكر المختزل بس · شريحة 101.' },
      { t: 'تحلّل النشا مع اليود', steps: ['Starch: blue with iodine', 'Amylodextrin: violet', 'Erythrodextrin: red', 'Maltose: no iodine colour'], e: 'كلّ ما صغرت القطع تغيّر اللون · شرائح 126–127.' },
      { t: 'تنظيم الكورتيزول', steps: ['Hypothalamus releases CRF', 'Anterior pituitary releases ACTH', 'Adrenal cortex secretes cortisol', 'Cortisol inhibits ACTH release'], e: 'تغذية راجعة سلبية · شريحة 174.' },
      { t: 'الليسوسوم', steps: ['Endocytic vesicle or phagosome forms', 'Fuses with a primary lysosome', 'Secondary lysosome (digestive vacuole)', 'Contents are digested'], e: 'شريحة 41.' },
      { t: 'هدرجة الأحماض الدهنية', steps: ['Linolenic acid (3 double bonds)', 'Linoleic acid (2)', 'Oleic acid (1)', 'Stearic acid (saturated)'], e: 'كل مرة 2H على رابطة مزدوجة · شريحة Lip 15.' },
      { t: 'تحلّل الدهون الثلاثية بالليباز', steps: ['Triacylglycerol', 'Diacylglycerol + fatty acid', 'Monoacylglycerol + fatty acid', 'Glycerol + fatty acid'], e: 'خطوة خطوة · شريحة Lip 24.' },
      { t: 'نزع الكربوكسيل وناقل عصبي', steps: ['Glutamic acid', 'Alpha-decarboxylation releases CO₂', 'GABA forms', 'GABA acts as a neurotransmitter'], e: 'شرائح AA 8, 27.' },
      { t: 'مستويات البروتين', steps: ['Primary: amino acid sequence', 'Secondary: α-helix and β-sheet', 'Tertiary: 3D shape of one chain', 'Quaternary: several subunits'], e: 'كل مستوى مبني على اللي قبله · شريحة 53.' }
    ], n: 5, win: 'بتعرف كل مسار من أوله لآخره!', tip: 'فكّر بالسؤال «شو بيصير بعد هاي؟»: D جلد ← كبد ← كلية، والهرمونات كوليسترول ← pregnenolone ← progesterone.'
  });
  const redsug = makeSort({
    id: 'redsug', ic: '🧪', t: 'مختزل ولا لأ؟', sub: 'كل سكر: بيختزل كاشف بندكت ولا لأ؟', ask: 'هاد السكر **مختزل**؟',
    bins: [['red', 'مختزل · Reducing'], ['non', 'مش مختزل · Non-reducing']],
    items: [
      ['Glucose', 'red', 'مجموعة الألدهيد حرّة · شريحة 101.'], ['Fructose', 'red', 'كيتوز بمجموعة حرّة، وبالقلوي بيعمل enediol · شريحة 100.'],
      ['Galactose', 'red', 'ألدوز بمجموعة حرّة · شريحة 99.'], ['Mannose', 'red', 'ألدوز بمجموعة حرّة · شريحة 99.'],
      ['Maltose', 'red', 'C1 للجلوكوز التاني حرّ · شريحة 117.'], ['Isomaltose', 'red', 'شريحة 118.'], ['Lactose', 'red', 'سكر ثنائي مختزل · شريحة 120.'],
      ['Sucrose', 'non', 'C1 للجلوكوز مع C2 للفركتوز: ما في مجموعة حرّة · شريحة 114.'],
      ['Sucrose after acid hydrolysis', 'red', 'نواتجه جلوكوز وفركتوز بتختزل · شريحة 115.'],
      ['Starch', 'non', 'مجموعاته الحرّة قليلة جداً · شريحة 126.'], ['Deoxy sugars', 'non', 'ما بتختزل وما بتعمل أوسازون · شريحة 111.'],
      ['Ribose', 'red', 'ألدوز خماسي · شريحة 99.']
    ], n: 10, win: 'بندكت صاحبك!', tip: 'كل الأحادية مختزلة؛ من الثنائية بس السكروز لأ؛ النشا لأ.'
  });
  const polys = makeSort({
    id: 'polys', ic: '🌾', t: 'ركّب السكر العديد', sub: 'كل سكر عديد أو وصف: من شو مبني وبأي رابطة؟', ask: 'شو **الوحدة والرابطة**؟',
    bins: [['a14', 'Glucose · α1→4 بس'], ['a16', 'Glucose · α1→4 + تفرّع α1→6'], ['b14', 'β1→4'], ['fru', 'Fructose · β2→1'], ['dex', 'Glucose · 1→6، 1→4، 1→3']],
    items: [
      ['Amylose', 'a14', 'مستقيم · شريحة 123.'], ['The soluble 10–20% of starch', 'a14', 'هاد الأميلوز · شريحة 123.'],
      ['Amylopectin', 'a16', 'متفرّع، وزنه أكتر من مليون · شريحة 124.'], ['Glycogen', 'a16', 'متفرّع، بالكبد والعضل · شريحة 128.'],
      ['Reserve carbohydrate of liver and muscle', 'a16', 'الجلايكوجين · شريحة 128.'],
      ['Cellulose', 'b14', 'جلوكوز β1→4 ما بنهضمه · شريحة 130.'], ['99% of cotton', 'b14', 'السليلوز · شريحة 130.'],
      ['Chitin', 'b14', 'N-acetylglucosamine بروابط β1→4 · شريحة 135.'], ['Exoskeleton of insects', 'b14', 'الكايتين · شريحة 135.'],
      ['Inulin', 'fru', 'فركتوز β2→1 · شريحة 132.'], ['Used to measure glomerular filtration rate', 'fru', 'الإنيولين · شريحة 132.'],
      ['Dextran', 'dex', 'متفرّع كتير · شريحة 134.'], ['Plasma volume expander in hypovolemic shock', 'dex', 'الدكستران · شريحة 134.']
    ], n: 10, win: 'بتبني أي سكر عديد!', tip: 'α = نشا وجلايكوجين (بنهضمهم) · β1→4 = سليلوز وكايتين · فركتوز = إنيولين.'
  });
  const gag = makeSort({
    id: 'gag', ic: '🦴', t: 'أي GAG؟', sub: 'كل وصف: لأي واحد من الـ glycosaminoglycans الخمسة؟', ask: 'هاد الوصف لأي **GAG**؟',
    bins: [['hya', 'Hyaluronic acid'], ['hep', 'Heparin'], ['cho', 'Chondroitin sulphate'], ['ker', 'Keratan sulphate'], ['der', 'Dermatan sulphate']],
    items: [
      ['Lubricant in joint cavities', 'hya', 'شريحة 138.'], ['Synovial fluid and vitreous humor', 'hya', 'شريحة 138.'],
      ['N-acetylglucosamine + glucuronic acid', 'hya', 'شريحة 138.'], ['Activates antithrombin III', 'hep', 'مضاد تخثّر · شريحة 139.'],
      ['Sulphated glucosamine + L-iduronic acid', 'hep', 'شريحة 140.'], ['Commercially prepared from animal lung', 'hep', 'شريحة 140.'],
      ['Glucuronic acid + N-acetylgalactosamine sulphate', 'cho', 'شريحة 141.'], ['Ground substance of cartilage and bone', 'cho', 'شريحة 141.'],
      ['The only GAG without uronic acid', 'ker', 'شريحة 142.'], ['Galactose + N-acetylglucosamine', 'ker', 'شريحة 142.'],
      ['L-iduronic acid + N-acetylgalactosamine', 'der', 'شريحة 143.'], ['Skin, blood vessels and heart valves', 'der', 'شريحة 143.']
    ], n: 10, win: 'سيّد الـ GAGs!', tip: 'هيالورونيك = مزلّق · هيبارين = antithrombin III · keratan بلا يورونيك · dermatan = iduronic + GalNAc.'
  });
  const plevel = makeSort({
    id: 'plevel', ic: '🧶', t: 'أي مستوى؟', sub: 'كل خاصية: لأي مستوى من بنية البروتين؟', ask: 'هاي الخاصية لأي **مستوى**؟',
    bins: [['p1', 'Primary · أولية'], ['p2', 'Secondary · ثانوية'], ['p3', 'Tertiary · ثالثية'], ['p4', 'Quaternary · رابعية']],
    items: [
      ['Number and sequence of amino acids', 'p1', 'شريحة 75.'], ['Maintained by covalent peptide bonds', 'p1', 'شريحة 75.'],
      ['Includes the location of disulphide bonds', 'p1', 'تعريف البنية الأولية · شريحة 75.'], ['Not altered by denaturation', 'p1', 'شريحة 82.'],
      ['Alpha-helix', 'p2', 'شريحة 78.'], ['Beta-pleated sheet', 'p2', 'شريحة 78.'], ['Residues about 3–4 apart in the sequence', 'p2', 'شريحة 77.'],
      ['Domains', 'p3', 'شريحة 78.'], ['Residues far apart in sequence but close in space', 'p3', 'شريحة 78.'],
      ['The thermodynamically most stable 3D shape of one chain', 'p3', 'شريحة 78.'],
      ['Hemoglobin: 2α + 2β', 'p4', 'شريحة 79.'], ['LDH is a tetramer', 'p4', 'شريحة 79.'], ['Function is lost when subunits dissociate', 'p4', 'شريحة 78.']
    ], n: 10, win: 'بتشوف البروتين بكل مستوياته!', tip: 'أولية = ترتيب وتساهمي · ثانوية = لولب وصفيحة · ثالثية = شكل سلسلة وحدة · رابعية = أكتر من سلسلة.'
  });
  const organ = makeSort({
    id: 'organ', ic: '🧫', t: 'وين بالخلية؟', sub: 'كل وظيفة أو وصف: لأي عضية؟', ask: 'هاي الوظيفة لأي **عضية**؟',
    bins: [['nuc', 'Nucleus · النواة'], ['er', 'ER · الشبكة'], ['gol', 'Golgi · جولجي'], ['mit', 'Mitochondria'], ['lys', 'Lysosome'], ['per', 'Peroxisome'], ['pm', 'Plasma membrane']],
    items: [
      ['DNA replication and RNA synthesis', 'nuc', 'شريحة 38.'], ['Nucleolus makes ribosomes', 'nuc', 'شريحة 38.'],
      ['Detoxification of drugs', 'er', 'شريحة 39.'], ['Very prominent in plasma cells', 'er', 'شريحة 39.'],
      ['Protein sorting, packaging and secretion', 'gol', 'شريحة 40.'], ['Glycoproteins arrive here from the ER', 'gol', 'شريحة 40.'],
      ['Energy of food oxidation trapped as ATP', 'mit', 'شريحة 42.'], ['Site of the common catabolic pathway', 'mit', 'شريحة 27.'],
      ['Fuses with phagosomes into a digestive vacuole', 'lys', 'شريحة 41.'], ['Catalase and peroxidase', 'per', 'شريحة 41.'],
      ['Prominent in leukocytes and platelets', 'per', 'شريحة 41.'], ['Fluid mosaic model', 'pm', 'شريحة 43.'], ['Highly selective permeability', 'pm', 'شريحة 43.']
    ], n: 10, win: 'بتعرف الخلية زي بيتك!', tip: 'ATP = ميتوكوندريا · catalase = بيروكسيسوم · هضم = ليسوسوم · سموم الأدوية = ER.'
  });
  const pclass = makeSort({
    id: 'pclass', ic: '🏷', t: 'أي نوع بروتين؟', sub: 'كل بروتين: لأي صنف بالوظيفة؟', ask: 'هاد البروتين **شو وظيفته**؟',
    bins: [['cat', 'Catalytic'], ['str', 'Structural'], ['con', 'Contractile'], ['tra', 'Transport'], ['reg', 'Regulatory'], ['gen', 'Genetic'], ['pro', 'Protective']],
    items: [
      ['Enzymes', 'cat', 'شريحة 72.'], ['Collagen', 'str', 'شريحة 72.'], ['Elastin', 'str', 'شريحة 72.'], ['Myosin', 'con', 'شريحة 72.'], ['Actin', 'con', 'شريحة 72.'],
      ['Hemoglobin', 'tra', 'شريحة 72.'], ['Transferrin', 'tra', 'شريحة 72.'], ['Albumin', 'tra', 'شريحة 72.'], ['ACTH', 'reg', 'شريحة 72.'],
      ['Insulin', 'reg', 'شريحة 72.'], ['Growth hormone', 'reg', 'شريحة 72.'], ['Histones', 'gen', 'شريحة 72.'], ['Immunoglobulins', 'pro', 'شريحة 72.'],
      ['Interferons', 'pro', 'شريحة 72.'], ['Clotting factors', 'pro', 'شريحة 72.']
    ], n: 10, win: 'كل بروتين بمكانه!', tip: 'الهرمونات منظّمة · الهستونات وراثية · الأجسام المضادة وعوامل التخثّر حامية.'
  });
  const simple = makeSort({
    id: 'simple', ic: '🥚', t: 'البروتين البسيط', sub: 'كل وصف: لأي نوع من البروتينات البسيطة؟', ask: 'هاد الوصف لأي **نوع**؟',
    bins: [['alb', 'Albumins'], ['glo', 'Globulins'], ['pta', 'Protamines'], ['pla', 'Prolamines'], ['scl', 'Scleroproteins']],
    items: [
      ['Soluble in water and coagulated by heat', 'alb', 'شريحة 83.'], ['Human serum form, MW 69,000', 'alb', 'شريحة 83.'], ['Lactalbumin of milk', 'alb', 'شريحة 83.'],
      ['Insoluble in pure water, soluble in dilute salt', 'glo', 'شريحة 83.'], ['Legumin of peas', 'glo', 'شريحة 83.'],
      ['Rich in arginine and lysine, strongly basic', 'pta', 'شريحة 83.'], ['Soluble in water but not coagulated by heat', 'pta', 'شريحة 83.'],
      ['Used in protamine zinc insulin', 'pta', 'شريحة 83.'], ['Soluble in 70–80% alcohol', 'pla', 'شريحة 83.'], ['Zein of corn, gliadin of wheat', 'pla', 'شريحة 83.'],
      ['Soluble only in hot strong acids', 'scl', 'شريحة 84.'], ['Keratin of hair, horn and nail', 'scl', 'شريحة 84.']
    ], n: 10, win: 'بتفرق بينهم بالذوبان!', tip: 'ماء + حرارة = ألبومين · ملح خفيف = جلوبيولين · قاعدي = بروتامين · كحول = برولامين.'
  });
  const ros = makeSort({
    id: 'ros', ic: '💥', t: 'مين بيكنس؟', sub: 'كل وصف: لأي إنزيم أو مضاد أكسدة؟', ask: 'مين **بيعمل** هاد؟',
    bins: [['sod', 'Superoxide dismutase'], ['gpx', 'Glutathione peroxidase'], ['gr', 'Glutathione reductase'], ['cat', 'Catalase'], ['vte', 'Vitamin E']],
    items: [
      ['Converts superoxide to H₂O₂', 'sod', 'شريحة 182.'], ['Manganese in mitochondria, Cu-Zn in cytoplasm', 'sod', 'شريحة 182.'],
      ['Gene defect seen in ALS', 'sod', 'شريحة 182.'], ['Removes H₂O₂ using glutathione', 'gpx', 'شريحة 182.'], ['Selenium-dependent', 'gpx', 'شريحة 182.'],
      ['Regenerates reduced glutathione with NADPH', 'gr', 'شريحة 182.'], ['Fails when G6PD is deficient', 'gr', 'ما في NADPH كفاية · شريحة 182.'],
      ['2 H₂O₂ → O₂ + 2 H₂O', 'cat', 'شريحة 182.'], ['Used when H₂O₂ is produced in large amounts', 'cat', 'شريحة 182.'],
      ['Lipid-phase, chain-breaking antioxidant', 'vte', 'شريحة 185–186.'], ['Intercepts the peroxyl radical before it attacks PUFA', 'vte', 'شريحة 185.']
    ], n: 10, win: 'ما في جذر حر بيفلت منك!', tip: 'SOD أول خطوة · GPx سيلينيوم · GR بحاجة NADPH · catalase للكميات الكبيرة · فيتامين E بالدهون.'
  });

  const enzc = makeSort({
    id: 'enzc', ic: '⚙️', t: 'أي مجموعة إنزيم؟', sub: 'كل إنزيم أو تفاعل: لأي وحدة من المجموعات الست؟', ask: 'هاد الإنزيم من أي **مجموعة**؟',
    bins: [['ox', '1 · Oxidoreductase'], ['tr', '2 · Transferase'], ['hy', '3 · Hydrolase'], ['ly', '4 · Lyase'], ['is', '5 · Isomerase'], ['li', '6 · Ligase']],
    items: [
      ['Lactate dehydrogenase', 'ox', 'نقل هيدروجين · شريحة Enz 4.'], ['Glucose-6-phosphate dehydrogenase', 'ox', 'شريحة Enz 4.'], ['Succinate dehydrogenase (FAD)', 'ox', 'شريحة Enz 4.'],
      ['Aminotransferase', 'tr', 'نقل مجموعة أمين · شريحة Enz 4.'], ['Hexokinase', 'tr', 'kinase = نقل فوسفات من ATP · شريحة Enz 4.'],
      ['Acetylcholinesterase', 'hy', 'شريحة Enz 4.'], ['Trypsin', 'hy', 'شريحة Enz 4.'], ['Lipase', 'hy', 'بيحلّل الدهون الثلاثية بالماء · شريحة Lip 24.'],
      ['Aldolase', 'ly', 'كسر بدون ماء · شريحة Enz 4.'], ['HMG CoA lyase', 'ly', 'شريحة Enz 4.'], ['A hydratase adding water to a double bond', 'ly', 'تحت مجموعة الـ lyases · شريحة Enz 4.'],
      ['Triose phosphate isomerase', 'is', 'شريحة Enz 4.'], ['Racemases and epimerases', 'is', 'شريحة Enz 4.'],
      ['Acetyl CoA carboxylase', 'li', 'بـ ATP · شريحة Enz 4.'], ['Glutamine synthetase', 'li', 'synthetase = ligase · شريحة Enz 5.']
    ], n: 12, win: 'بتصنّف أي إنزيم!', tip: 'dehydrogenase = 1 · kinase وtransaminase = 2 · بماء = 3 · بدون ماء = 4 · isomerase = 5 · synthetase بـ ATP = 6.'
  });
  const aaclass = makeSort({
    id: 'aaclass', ic: '🔗', t: 'أي عائلة حمض أميني؟', sub: 'كل حمض أميني: لأي مجموعة حسب السلسلة الجانبية؟', ask: 'هاد الحمض من أي **مجموعة**؟',
    bins: [['np', 'Nonpolar · غير قطبي'], ['ar', 'Aromatic · عطري'], ['po', 'Polar uncharged · قطبي'], ['pos', 'Positive · موجب'], ['neg', 'Negative · سالب']],
    items: [
      ['Glycine', 'np', 'شريحة AA 4.'], ['Alanine', 'np', 'شريحة AA 4.'], ['Valine', 'np', 'شريحة AA 4.'], ['Leucine', 'np', 'شريحة AA 4.'], ['Methionine', 'np', 'شريحة AA 4.'],
      ['Phenylalanine', 'ar', 'شريحة AA 4.'], ['Tyrosine', 'ar', 'شريحة AA 4.'], ['Tryptophan', 'ar', 'شريحة AA 4.'],
      ['Serine', 'po', 'شريحة AA 4.'], ['Threonine', 'po', 'شريحة AA 4.'], ['Cysteine', 'po', 'شريحة AA 4.'], ['Asparagine', 'po', 'شريحة AA 4.'], ['Glutamine', 'po', 'شريحة AA 4.'],
      ['Lysine', 'pos', 'شريحة AA 4.'], ['Arginine', 'pos', 'شريحة AA 4.'], ['Histidine', 'pos', 'شريحة AA 4.'],
      ['Aspartate', 'neg', 'شريحة AA 4.'], ['Glutamate', 'neg', 'شريحة AA 4.']
    ], n: 12, win: 'بتعرف كل سلسلة جانبية!', tip: 'عطري: Phe وTyr وTrp · موجب: Lys وArg وHis · سالب: Asp وGlu · قطبي: Ser وThr وCys وAsn وGln.'
  });
  const aatest = makeSort({
    id: 'aatest', ic: '🧪', t: 'شو بيكشف هالاختبار؟', sub: 'كل اختبار لوني: شو المجموعة أو الحمض اللي بيكشفه؟', ask: 'هاد الاختبار بيكشف **شو**؟',
    bins: [['nin', 'Alpha-amino group · كل الأحماض'], ['pep', 'Peptide bonds'], ['ring', 'Benzene ring · Phe Tyr Trp'], ['tyr', 'Tyrosine'], ['trp', 'Tryptophan'], ['arg', 'Arginine'], ['cys', 'Cysteine'], ['his', 'Histidine']],
    items: [
      ['Ninhydrin: violet colour', 'nin', 'شريحة AA 19, 23.'], ['Biuret reaction', 'pep', 'شريحة AA 23.'], ['Xanthoproteic: yellow colour', 'ring', 'شريحة AA 20.'],
      ['Millon\'s test (phenol)', 'tyr', 'شريحة AA 23.'], ['Aldehyde test (indole)', 'trp', 'شريحة AA 23.'], ['Sakaguchi\'s test (guanidinium)', 'arg', 'شريحة AA 23.'],
      ['Sulphur test (sulfhydryl)', 'cys', 'شريحة AA 23.'], ['Nitroprusside test', 'cys', 'شريحة AA 23.'], ['Pauly\'s test (imidazole)', 'his', 'شريحة AA 23.']
    ], n: 9, win: 'مختبر الأحماض الأمينية إلك!', tip: 'Millon = Tyr · Aldehyde = Trp · Sakaguchi = Arg · Pauly = His · Nitroprusside = Cys.'
  });
  const hbtype = makeSort({
    id: 'hbtype', ic: '🩸', t: 'أي هيموجلوبين؟', sub: 'كل صفة: لـ HbA ولا HbA2 ولا HbF ولا Met-Hb؟', ask: 'هاي الصفة لأي **نوع**؟',
    bins: [['a', 'HbA'], ['a2', 'HbA2'], ['f', 'HbF'], ['met', 'Met-Hb']],
    items: [
      ['2α + 2β chains', 'a', 'شريحة Hb 3.'], ['About 97% of adult hemoglobin', 'a', 'شريحة Hb 3.'], ['pI 6.85', 'a', 'شريحة Hb 9.'],
      ['2α + 2δ chains', 'a2', 'شريحة Hb 9.'], ['Increased in beta thalassemia', 'a2', 'شريحة Hb 9.'], ['pI 7.4, slower on electrophoresis', 'a2', 'شريحة Hb 9.'],
      ['2α + 2γ chains', 'f', 'شريحة Hb 10.'], ['Resistant to alkali denaturation', 'f', 'شريحة Hb 10.'], ['Decreased interaction with 2,3-BPG', 'f', 'شريحة Hb 10.'],
      ['Iron in the ferric (Fe³⁺) state', 'met', 'شريحة Hb 11.'], ['Cannot carry oxygen', 'met', 'شريحة Hb 5.'], ['Reduced back by NADH and cytochrome b5', 'met', 'شريحة Hb 11.']
    ], n: 10, win: 'بتعرف كل هيموجلوبين!', tip: 'A = β · A2 = δ وبيزيد بثلاسيميا بيتا · F = γ وبيقاوم القلوي · Met = حديد ثلاثي.'
  });

  const GAMES = [order, redsug, polys, gag, plevel, enzc, aaclass, aatest, hbtype, organ, pclass, simple, ros];

  let host = null, cur = null, raf = 0, last = 0;
  function result(title, pct, line, msg) {
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
    return `<div class="pdl-card" style="text-align:center"><h3>${title}</h3><div class="pdl-big">${pct}%</div><div style="font-size:26px;letter-spacing:4px">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <p>${E(line)}</p><p>${L(msg)}</p>
      <div class="pdq-actions" style="justify-content:center;margin-top:0"><button type="button" class="pdq-btn pri" data-lab="again">العب كمان مرة ↻</button><button type="button" class="pdq-btn" data-lab="menu">كل الألعاب</button></div></div>`;
  }
  function menu() {
    return `<div class="pdl"><p class="pdl-p">ألعاب مبنية على الشرائح: ركّب، شخّص، واحسب. أفضل نتيجة بتنحفظ عندك.</p><div class="pdl-games">${GAMES.map((g) => `<button type="button" class="pdl-g" data-lab="open:${g.id}"><span class="ic" aria-hidden="true">${g.ic}</span><div><b>${g.t}</b><span>${g.sub}</span>${best[g.id] != null ? `<small>🏅 أفضل نتيجة: ${best[g.id]}%</small>` : ''}</div></button>`).join('')}</div></div>`;
  }
  function draw(keepFocus) {
    if (!host || !host.isConnected) return stop();
    const f = keepFocus && document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.lab : null;
    host.innerHTML = cur ? `<div class="pdl"><div class="pdl-head"><button type="button" class="pdq-btn" data-lab="menu">→ كل الألعاب</button><span class="grow"></span></div>${cur.render()}</div>` : menu();
    if (f) { const el = host.querySelector(`[data-lab="${CSS.escape(f)}"]:not([disabled])`); el && el.focus({ preventScroll: true }); }
    if (cur && cur.tick) start(); else stop();
  }
  function start() { if (raf) return; last = performance.now(); const loop = (t) => { if (!host || !host.isConnected || !cur || !cur.tick) { raf = 0; return; } cur.tick(host, Math.min(0.1, (t - last) / 1000)); last = t; raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function onClick(ev) {
    const t = ev.target.closest('[data-lab]'); if (!t || t.disabled || !host.contains(t)) return;
    const [a, b] = t.dataset.lab.split(/:(.*)/s);
    if (a === 'menu') { cur = null; draw(); host.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (a === 'open') { cur = GAMES.find((g) => g.id === b) || null; cur && cur.start(); draw(); host.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (a === 'again' && cur) { cur.start(); draw(); return; }
    if (cur && cur.click(a, b)) draw(true);
  }
  function onInput(ev) {
    const t = ev.target; if (!t.dataset || !t.dataset.labin || !cur || !cur.input) return;
    if (cur.input(t.dataset.labin, t.value, t)) draw(true);
  }
  function onKey(ev) {
    if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.labin === 'ans' && cur) {
      ev.preventDefault(); ev.stopPropagation();
      const btn = host.querySelector('[data-lab="hcheck"],[data-lab="scheck"]'); btn && !btn.disabled && btn.click();
      const nx = host.querySelector('[data-lab="hnext"],[data-lab="snext"]'); nx && setTimeout(() => nx.focus({ preventScroll: true }), 0);
    }
  }
  window.PD_BIO_LAB = {
    mount(el, helpers) {
      H = Object.assign(H, helpers || {});
      host = el;
      el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('keydown', onKey);
      draw();
    },
    back() { if (cur && host && host.isConnected) { cur = null; draw(); return true; } return false; }
  };
})();
