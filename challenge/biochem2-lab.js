/* PharmaDuck — الكيمياء الحيوية (2): «تدريبات» tab — window.PD_BIO2_LAB (2026-12-05). Same shell as biochem-lab.js,
   with nine games built from the Biochemistry II slides:
   order    رتّب المسار — glycolysis, gluconeogenesis, cholesterol, bilirubin, alcohol, lipid absorption, carnitine, cAMP, VLDL, dipstick
   which    لأي مسار؟ — enzyme → glycolysis / gluconeogenesis / glycogen / HMP / cholesterol
   transp   أي ناقل؟ — SGluT-1, SGluT-2, GluT2, GluT4, GluT5
   gsd      أمراض الجلايكوجين — type → deficient enzyme
   apo      أي بروتين مرافق؟ — A-I, B-100, B-48, C-II, C-III, E
   jaund    أي يرقان؟ — hemolytic / obstructive / hepatocellular
   npn      يوريا، كرياتينين، ولا يوريك؟
   dip      شو بيقول الشريط؟ — dipstick finding → meaning
   hormone  مين بيشجّع مين؟ — glycolysis or gluconeogenesis
   biochem2.js calls PD_BIO2_LAB.mount(element, helpers) and PD_BIO2_LAB.back().
   Buttons carry data-lab only. Best scores: localStorage pdbc2_lab. */
(() => {
  if (window.PD_BIO2_LAB) return;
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
  let best = S.get('pdbc2_lab', {});
  const saveBest = (id, pct) => { if (!(best[id] >= pct)) { best[id] = pct; S.set('pdbc2_lab', best); } };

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
    id: 'order', ic: '🧭', t: 'رتّب المسار', sub: 'خطوات مسار مخربطة: رتّبها من الأول للآخر. التحلّل السكري، الكوليسترول، البيليروبين، الكحول والدهون.',
    items: [
      { t: 'التحلّل السكري: النص الأول', steps: ['Glucose → glucose-6-phosphate (hexokinase)', 'Fructose-6-phosphate (phosphohexose isomerase)', 'Fructose-1,6-bisphosphate (PFK-1)', 'Glyceraldehyde-3-P + DHAP (aldolase)', '1,3-Bisphosphoglycerate (G3P dehydrogenase)'], e: 'مرحلة الصرف وأول أكسدة · شرائح 20–26.' },
      { t: 'التحلّل السكري: النص التاني', steps: ['1,3-BPG → 3-phosphoglycerate + ATP', '3-PG → 2-phosphoglycerate (mutase)', '2-PG → phosphoenolpyruvate (enolase)', 'PEP → pyruvate + ATP (pyruvate kinase)', 'Pyruvate → lactate (LDH, anaerobic)'], e: 'مرحلة الربح · شرائح 28–34.' },
      { t: 'استحداث الجلوكوز من البيروفات', steps: ['Pyruvate → oxaloacetate (pyruvate carboxylase, mitochondria)', 'Oxaloacetate leaves as malate', 'Oxaloacetate → PEP (PEPCK, GTP)', 'Fructose-1,6-BP → fructose-6-P (bisphosphatase)', 'Glucose-6-P → glucose (G6Pase)'], e: 'أربع إنزيمات بتلف حوالين الخطوات اللي ما بترجع · صفحات 6–7.' },
      { t: 'تصنيع الكوليسترول', steps: ['Acetyl CoA + acetyl CoA → acetoacetyl CoA', 'HMG CoA (HMG CoA synthase)', 'Mevalonate (HMG CoA reductase)', 'Isopentenyl pyrophosphate (5 C)', 'Squalene (30 C)', 'Lanosterol', 'Cholesterol'], e: 'الخطوة التالتة هي المحدّدة · شريحة 9.' },
      { t: 'من الكريّة للصفرا', steps: ['Red cell lysis releases hemoglobin', 'Heme is split from globin', 'Heme oxygenase forms bilirubin', 'Unconjugated bilirubin travels on albumin', 'Liver conjugates it to bilirubin diglucuronide', 'Excreted through bile'], e: 'شرائح 4، 8 بملف الكبد.' },
      { t: 'تكسير الكحول', steps: ['Ethanol', 'Acetaldehyde (ADH, cytoplasm)', 'Acetate (ALDH, mitochondria)', 'Acetyl CoA'], e: 'كل خطوة بتطلّع NADH · شرائح 3–4.' },
      { t: 'امتصاص الدهون الطويلة', steps: ['Emulsification by bile salts and peristalsis', 'Pancreatic lipase forms 2-MAG and fatty acids', 'Mixed micelles carry them to the mucosa', 'Re-esterification to TAG inside the cell', 'Packed into chylomicrons with B-48', 'Enter the lacteals (lymph)'], e: 'نظرية Bergstrom · شرائح 4–13.' },
      { t: 'الحمض الدهني للميتوكوندريا', steps: ['Fatty acid activated to acyl CoA (thiokinase)', 'CAT-I forms acyl carnitine', 'Translocase carries it across the inner membrane', 'CAT-II forms acyl CoA again', 'Beta-oxidation removes 2 carbons each turn'], e: 'شرائح 17–20 بملف الدهون.' },
      { t: 'سلسلة cAMP بالجلايكوجين', steps: ['Glucagon or adrenaline binds its receptor', 'Adenylate cyclase forms cAMP', 'cAMP activates protein kinase A', 'Phosphorylase becomes active (a)', 'Glycogen breaks down to glucose-1-P'], e: 'وبنفس الوقت السينثيز بيوقف · صفحات 14–15.' },
      { t: 'سلسلة البروتينات الدهنية', steps: ['Liver secretes VLDL (B-100)', 'Lipoprotein lipase removes TAG', 'IDL', 'LDL', 'LDL receptor endocytosis in tissues'], e: 'صفحات 9–10 بملف الفصل 8.' },
      { t: 'تحليل البول بالشريط', steps: ['Collect fresh urine in a clean dry container', 'Dip the strip briefly, covering all pads', 'Remove excess urine on the rim', 'Hold horizontal for 30 s to 2 min', 'Compare with the colour chart'], e: 'بدون طرد مركزي · شرائح 21–22.' }
    ], n: 5, win: 'بتعرف كل مسار من أوله لآخره!', tip: 'فكّر «شو بيصير بعد هاي؟»: الكوليسترول أسيتيل ← HMG ← ميفالونات، والبيليروبين هيم ← بيليروبين ← اقتران.'
  });
  const which = makeSort({
    id: 'which', ic: '🛤', t: 'لأي مسار؟', sub: 'كل إنزيم: بأي مسار بيشتغل؟', ask: 'هاد الإنزيم بأي **مسار**؟',
    bins: [['gly', 'Glycolysis'], ['gng', 'Gluconeogenesis'], ['gyn', 'Glycogen metabolism'], ['hmp', 'HMP shunt'], ['cho', 'Cholesterol synthesis']],
    items: [
      ['Phosphofructokinase-1', 'gly', 'الخطوة 3 · شريحة 23.'], ['Pyruvate kinase', 'gly', 'الخطوة 9 · شريحة 32.'], ['Enolase', 'gly', 'الخطوة 8 · شريحة 30.'],
      ['Pyruvate carboxylase', 'gng', 'بالميتوكوندريا، بده بيوتين · صفحة 6.'], ['PEPCK', 'gng', 'صفحة 6.'], ['Fructose-1,6-bisphosphatase', 'gng', 'صفحة 7.'],
      ['Glycogen phosphorylase', 'gyn', 'صفحة 10.'], ['Branching enzyme', 'gyn', 'صفحة 14.'], ['UDP-glucose pyrophosphorylase', 'gyn', 'صفحة 12.'],
      ['Glucose-6-phosphate dehydrogenase', 'hmp', 'شريحة 4.'], ['Transketolase', 'hmp', 'شريحة 6.'], ['Gluconolactone hydrolase', 'hmp', 'شريحة 4.'],
      ['HMG CoA reductase', 'cho', 'شريحة 9 بملف الكوليسترول.'], ['Squalene synthase', 'cho', 'شريحة 9.'], ['Mevalonate kinase', 'cho', 'شريحة 9.']
    ], n: 10, win: 'كل إنزيم بمساره!', tip: 'PC وPEPCK وbisphosphatase = استحداث · G6PD وtransketolase = HMP · HMG CoA reductase = كوليسترول.'
  });
  const transp = makeSort({
    id: 'transp', ic: '🚪', t: 'أي ناقل؟', sub: 'كل وصف: لأي ناقل جلوكوز؟', ask: 'هاد الوصف لأي **ناقل**؟',
    bins: [['s1', 'SGluT-1'], ['s2', 'SGluT-2'], ['g2', 'GluT2'], ['g4', 'GluT4'], ['g5', 'GluT5']],
    items: [
      ['Glucose with sodium from intestinal lumen into the cell', 's1', 'شريحة 5.'], ['Defective in glucose–galactose malabsorption', 's1', 'شريحة 5.'],
      ['The sodium–glucose transporter of the kidney', 's2', 'شريحة 5.'], ['Defective in congenital renal glycosuria', 's2', 'شريحة 5.'],
      ['Releases glucose from the intestinal cell into blood', 'g2', 'شريحة 6.'], ['Glucose sensor in pancreatic beta cells', 'g2', 'جدول 9.1 · شريحة 8.'], ['Liver: glucose uptake without insulin', 'g2', 'شريحة 18.'],
      ['Skeletal muscle and adipose, insulin-controlled', 'g4', 'شريحة 18.'], ['Hindered in diabetes by insulin deficiency', 'g4', 'شريحة 18.'],
      ['Fructose transporter of small intestine', 'g5', 'شريحة 8.'], ['Found in testis and sperm', 'g5', 'جدول 9.1 · شريحة 8.']
    ], n: 10, win: 'بتعرف كل باب للجلوكوز!', tip: 'S = مع صوديوم: 1 أمعاء و2 كلية · GluT2 كبد وبيتا وطلعة الأمعاء · GluT4 إنسولين · GluT5 فركتوز.'
  });
  const gsd = makeSort({
    id: 'gsd', ic: '🍬', t: 'أمراض الجلايكوجين', sub: 'كل نوع أو صفة: شو الإنزيم الناقص؟', ask: 'شو **الإنزيم الناقص**؟',
    bins: [['g6p', 'Glucose-6-phosphatase'], ['mal', 'Lysosomal maltase'], ['deb', 'Debranching enzyme'], ['bra', 'Branching enzyme'], ['mph', 'Muscle phosphorylase'], ['lph', 'Liver phosphorylase']],
    items: [
      ['Type I · von Gierke', 'g6p', 'صفحة 16.'], ['Severe fasting hypoglycemia with hyperuricemia', 'g6p', 'صفحة 16.'],
      ['Type II · Pompe', 'mal', 'صفحة 16.'], ['Glycogen piles up inside lysosomes', 'mal', 'صفحة 16.'],
      ['Type III · Cori', 'deb', 'صفحة 16.'], ['Limit dextrin accumulates', 'deb', 'الفروع ما بتتفكّك · صفحة 16.'],
      ['Type IV · Andersen', 'bra', 'صفحة 16.'], ['Long unbranched chains; may lead to cirrhosis', 'bra', 'صفحة 16–17.'],
      ['Type V · McArdle', 'mph', 'صفحة 16.'], ['Muscle cramps on exercise', 'mph', 'صفحة 16.'],
      ['Type VI · Hers', 'lph', 'صفحة 16.']
    ], n: 10, win: 'بتشخّص أي نوع!', tip: 'I فون جيرك = G6Pase · II بومبي = ليسوسوم · III كوري = debranching · IV أندرسن = branching · V ماكاردل = عضل.'
  });
  const apo = makeSort({
    id: 'apo', ic: '🧈', t: 'أي بروتين مرافق؟', sub: 'كل وظيفة: لأي apoprotein؟', ask: 'هاي الوظيفة لأي **apoprotein**؟',
    bins: [['a1', 'Apo-A-I'], ['b100', 'Apo-B-100'], ['b48', 'Apo-B-48'], ['c2', 'Apo-C-II'], ['c3', 'Apo-C-III'], ['e', 'Apo-E']],
    items: [
      ['Activates LCAT; ligand for the HDL receptor', 'a1', 'صفحة 7.'], ['Anti-atherogenic, major protein of HDL', 'a1', 'صفحة 7.'],
      ['Binds the LDL receptor', 'b100', 'صفحة 7.'], ['4536 amino acids, made in liver', 'b100', 'صفحة 8.'], ['The only apoprotein of LDL', 'b100', 'صفحة 9.'],
      ['Structural protein of chylomicrons', 'b48', 'صفحة 8.'], ['Made by mRNA editing in the intestine', 'b48', 'صفحة 8.'],
      ['Activates lipoprotein lipase', 'c2', 'صفحة 7.'], ['Its lack causes milky plasma', 'c2', 'بلاه LpL ما بيشتغل · صفحة 9.'],
      ['Inhibits lipoprotein lipase', 'c3', 'صفحة 7.'],
      ['Arginine-rich; ligand for hepatic uptake of remnants', 'e', 'صفحة 9.'], ['Isoform IV linked to Alzheimer disease', 'e', 'صفحة 9.']
    ], n: 10, win: 'بتعرف مين بيشغّل مين!', tip: 'A-I = LCAT وHDL · B-100 = مستقبل LDL · B-48 = كايلومايكرون · C-II يشغّل LpL وC-III يوقّفه · E = الكبد.'
  });
  const jaund = makeSort({
    id: 'jaund', ic: '🟡', t: 'أي يرقان؟', sub: 'كل نتيجة: يرقان انحلالي، انسدادي، ولا كبدي خلوي؟', ask: 'هاي النتيجة بأي **نوع يرقان**؟',
    bins: [['hem', 'Hemolytic · انحلالي'], ['obs', 'Obstructive · انسدادي'], ['hep', 'Hepatocellular · كبدي']],
    items: [
      ['Van den Bergh indirect positive', 'hem', 'شريحة 9.'], ['Mainly unconjugated bilirubin raised', 'hem', 'شريحة 9.'], ['Pre-hepatic: increased red cell breakdown', 'hem', 'شريحة 5.'],
      ['Van den Bergh direct positive', 'obs', 'شريحة 9.'], ['Bilirubin diglucuronide predominates', 'obs', 'شريحة 9.'], ['Bilirubin appears in urine', 'obs', 'المقترن بس بيذوب · شريحة 25 بملف الكلية.'],
      ['ALP more than twice normal', 'obs', 'ركود صفراوي · شريحة 11.'],
      ['Biphasic van den Bergh reaction', 'hep', 'شريحة 9.'], ['Both conjugated and unconjugated raised', 'hep', 'شريحة 9.'], ['ALT more than three times normal', 'hep', 'شريحة 11.']
    ], n: 10, win: 'بتقرأ البيليروبين زي الكتاب!', tip: 'غير مباشر = انحلال · مباشر = انسداد · ثنائي = كبد.'
  });
  const npn = makeSort({
    id: 'npn', ic: '🫘', t: 'يوريا، كرياتينين، ولا يوريك؟', sub: 'كل معلومة: عن أي مركّب نيتروجيني؟', ask: 'هاي المعلومة عن **مين**؟',
    bins: [['ur', 'Urea'], ['cr', 'Creatinine'], ['ua', 'Uric acid']],
    items: [
      ['Major nitrogen product of protein catabolism', 'ur', 'شريحة 8.'], ['More than 90% excreted by the kidneys', 'ur', 'شريحة 8.'], ['Reference interval 5–39 mg/dl', 'ur', 'شريحة 9.'], ['Decreased in severe liver disease', 'ur', 'شريحة 10.'], ['Raised after upper GI bleeding', 'ur', 'شريحة 10.'],
      ['Released at a constant rate from muscle creatine', 'cr', 'شريحة 5.'], ['Clearance used as an indicator of GFR', 'cr', 'شريحة 5.'], ['Raised by trimethoprim and amiloride', 'cr', 'شريحة 6.'],
      ['Final product of purine nucleoside catabolism', 'ua', 'شريحة 11.'], ['75% lost in urine, the rest into the gut', 'ua', 'شريحة 11.'], ['Forms monosodium crystals in joints', 'ua', 'النقرس · شريحة 16.'], ['Decreased in Fanconi syndrome', 'ua', 'شريحة 14.']
    ], n: 10, win: 'ما بتلخبط بين التلاتة!', tip: 'يوريا = بروتين وكبد · كرياتينين = عضل وGFR · يوريك = بيورينات ونقرس.'
  });
  const dip = makeSort({
    id: 'dip', ic: '🧻', t: 'شو بيقول الشريط؟', sub: 'كل نتيجة بشريط البول: شو أقرب تفسير؟', ask: 'هاي النتيجة **شو بتعني** غالباً؟',
    bins: [['dm', 'Diabetes mellitus'], ['uti', 'Urinary infection'], ['liv', 'Liver or biliary'], ['tub', 'Tubular damage'], ['fat', 'Fat used for energy']],
    items: [
      ['Glucose positive with a high fasting blood glucose', 'dm', 'لازم نفحص السكري · شريحة 24.'], ['Glucose positive in a known diabetic with polyuria', 'dm', 'شريحة 24.'],
      ['Nitrite positive', 'uti', 'البكتيريا بتحوّل النترات · شريحة 35.'], ['Leucocytes positive', 'uti', 'شريحة 36.'], ['Magnesium ammonium phosphate stone', 'uti', 'شريحة 38.'],
      ['Bilirubin positive', 'liv', 'دايماً مرضي · شريحة 25.'], ['Urobilinogen very high', 'liv', 'انحلال أو أذية كبد · شريحة 26.'],
      ['Raised β2-microglobulin', 'tub', 'شريحة 32.'], ['Aminoaciduria with normal plasma amino acids', 'tub', 'شريحة 33.'],
      ['Ketones after prolonged fasting or vomiting', 'fat', 'شريحة 27.'], ['Ketones in uncontrolled type 1 diabetes', 'fat', 'الجسم بيحرق دهن · شريحة 27.']
    ], n: 10, win: 'بتقرأ شريط البول بثانية!', tip: 'نتريت وكريات بيض = التهاب · بيليروبين = كبد · β2-microglobulin = أنابيب · كيتونات = حرق دهون.'
  });
  const hormone = makeSort({
    id: 'hormone', ic: '⚖️', t: 'مين بيشجّع مين؟', sub: 'كل هرمون أو مادة: بيشجّع التحلّل السكري ولا استحداث الجلوكوز؟', ask: 'هاد بيشجّع **أي اتجاه**؟',
    bins: [['gly', 'Glycolysis · التحلّل'], ['gng', 'Gluconeogenesis · الاستحداث']],
    items: [
      ['Insulin', 'gly', 'صفحة 2.'], ['Glucagon', 'gng', 'صفحة 2.'], ['Glucocorticoids', 'gng', 'صفحة 9.'],
      ['AMP', 'gly', 'بينشّط PFK وبيثبّط bisphosphatase · صفحات 1، 9.'], ['Fructose-2,6-bisphosphate', 'gly', 'صفحات 1، 9.'],
      ['Citrate', 'gng', 'بيثبّط PFK وبيشغّل bisphosphatase · صفحة 9.'], ['Acetyl CoA', 'gng', 'بيشغّل pyruvate carboxylase · صفحة 9.'],
      ['ATP', 'gng', 'بيثبّط PFK، والاستحداث بيزيد بالـ ATP · صفحة 9.'], ['High glucagon–insulin ratio', 'gng', 'صفحة 9.'], ['Dephosphorylated pyruvate kinase', 'gly', 'الشكل الفعّال · صفحة 2.']
    ], n: 10, win: 'بتعرف لوين رايح الجلوكوز!', tip: 'الإنسولين وAMP وF-2,6-BP = تحلّل · الجلوكاجون والكورتيزول والسترات وأسيتيل CoA = استحداث.'
  });

  const GAMES = [order, which, transp, gsd, apo, jaund, npn, dip, hormone];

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
  window.PD_BIO2_LAB = {
    mount(el, helpers) {
      H = Object.assign(H, helpers || {});
      host = el;
      el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('keydown', onKey);
      draw();
    },
    back() { if (cur && host && host.isConnected) { cur = null; draw(); return true; } return false; }
  };
})();
