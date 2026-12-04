/* PharmaDuck — الصيدلانيات (1): «المختبر» tab — window.PD_CEU_LAB (2026-12-03). Loaded before ceutics.js, which calls
   PD_CEU_LAB.mount(element, helpers) when the tab opens and PD_CEU_LAB.back() on Escape (true = it went back to the games list).
   Seven games, all built from the course slides:
   pharm  صيدلية البطة — a prescription: pick the dosage form, then the excipients (each choice is judged with the slide's reason)
   fix    شو صار بالمنتج؟ — a spoiled product: name the problem, then the fix (caking, creaming, cracking, phase inversion…)
   hlb    خلّاط الـ HLB — a Span/Tween mixer and HLB sums (slides 260–297)
   supp   حاسبة التحاميل — displacement value sums (slides 432–438)
   stokes محاكي Stokes — particle size, viscosity and density sliders with falling particles (slides 115–116, 273–274)
   detect محقق المستحلبات — conductivity, dilution and dye tests on an unknown emulsion (slide 266)
   sort   فرز القواعد — the four ointment bases (slides 345–360)
   Buttons carry data-lab only, so the engine's own click handler ignores them. Best scores: localStorage pdu_lab. */
(() => {
  if (window.PD_CEU_LAB) return;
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
  let best = S.get('pdu_lab', {});
  const saveBest = (id, pct) => { if (!(best[id] >= pct)) { best[id] = pct; S.set('pdu_lab', best); } };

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
  @media (max-width:640px){.pdl-games{grid-template-columns:1fr}.pdl-bins,.pdl-tests{grid-template-columns:1fr}}
  html.pd-light .pdl-good{color:#047857}html.pd-light .pdl-bad{color:#B91C1C}html.pd-light .pdl-warn{color:#B45309}
  html.pd-light .pdl-chip{background:#fff}html.pd-light .pdl-chip[aria-pressed=true],html.pd-light .pdl-chip.ok,html.pd-light .pdl-bin.ok{background:rgba(5,150,105,.14)}
  html.pd-light .pdl-chip.no,html.pd-light .pdl-bin.no{background:rgba(220,38,38,.10)}html.pd-light .pdl-chip.miss{border-color:#D97706}
  html.pd-light .pdl-sol{background:#F3FAF6}html.pd-light .pdl-in{background:#fff}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);

  /* =====================================================================
     1. صيدلية البطة — choose the dosage form, then the excipients
     ===================================================================== */
  const EX = {
    pw: 'Purified water', tap: 'Tap water', pg: 'Propylene glycol', gly: 'Glycerol', alc: 'Alcohol 40% v/v',
    sucrose: 'Sucrose 65%', sorb: 'Sorbitol solution 64%', sacch: 'Saccharin sodium', parab: 'Methyl/propyl parabens 9:1',
    benzo: 'Sodium benzoate', citr: 'Citric acid / sodium citrate', meta: 'Sodium metabisulphite', bht: 'BHT', bha: 'BHA',
    flav: 'Strawberry flavour', sls: 'Sodium lauryl sulphate', tw80: 'Polysorbate 80 (Tween 80)', sp80: 'Span 80',
    nacmc: 'Sodium CMC (<3%)', xan: 'Xanthan gum', cetr: 'Cetrimide', lpar: 'Liquid paraffin', wsp: 'White soft paraffin',
    hpar: 'Hard paraffin', wool: 'Wool alcohols', emw: 'Emulsifying wax', chloro: 'Chlorocresol', acacia: 'Acacia',
    carb: 'Carbomer', peg400: 'PEG 400', peg4000: 'PEG 4000', bees: 'Beeswax', cocoa: 'Cocoa butter', glygel: 'Glycerol–gelatin',
    pack: 'Moisture-resistant packaging', w20: 'Water ~20% in the base'
  };
  // need: groups (any one in a group counts) · bad: reasons · tip after the result
  const CASES = [
    { t: 'شراب باراسيتامول لطفل عنده سكري',
      rx: 'دكتور الأطفال كتب **paracetamol 120 mg/5 mL** لطفل عمره 4 سنين عنده **سكري**، وبيكره الطعم المرّ. ذوبان الباراسيتامول بالماء **أقل شوي** من التركيز المطلوب (moderate).',
      forms: [['sol', 'Oral solution (مع co-solvent)'], ['susp', 'Suspension'], ['elix', 'Elixir فيه 40% كحول'], ['enema', 'Enema']], form: 'sol',
      formWhy: 'الذوبان متوسط → محلول ونزيد الذوبان بـ **co-solvents** · شريحة 62. الكحول العالي مش للأطفال · شريحة 89، والمعلّق بنلجأ له لما الذوبان منخفض كثير.',
      items: ['pw', 'tap', 'pg', 'gly', 'sucrose', 'sorb', 'sacch', 'parab', 'benzo', 'citr', 'flav', 'alc', 'bht', 'sls'],
      need: [['pw'], ['pg', 'gly'], ['sorb', 'sacch'], ['parab', 'benzo'], ['citr']],
      bad: { tap: 'مي الحنفية ممكن تعمل incompatibilities (ترسب، تغير لون) · شريحة 72.', sucrose: 'أدوية الأطفال والسكري لازم **sugar-free** · شريحة 86.', alc: 'كحول عالي بدواء أطفال مشكلة · شريحة 89.', bht: 'الـ BHT للمحاليل الزيتية؛ هون محلول مائي · شريحة 76.', sls: 'الـ ionic surfactants سامة للفم.' },
      why: { pw: 'الـ vehicle الأساسي · شريحة 56.', pg: 'co-solvent بيرفع الذوبان · شريحة 73.', gly: 'co-solvent وكمان بيحلّي · شريحة 73.', sorb: 'قاعدة sugar-free بتعطي حلاوة ولزوجة · شريحة 86.', benzo: 'حافظة للـ sugar-free syrups · شريحة 88.', sacch: 'مُحلٍّ صناعي للـ sugar-free · شريحة 87.', parab: 'sugar-free بدها حافظة · شريحة 88.', citr: 'buffer للـ pH · شريحة 74.', flav: 'لإخفاء المرارة · شريحة 79.' } },
    { t: 'معلّق مضاد حيوي مرّ وبيتحلل بالماء',
      rx: 'مضاد حيوي **قليل الذوبان** وطعمه **مرّ**، وبيتحلل بالماء خلال أسبوعين. بدنا شكل فموي لأطفال لمدة علاج 10 أيام.',
      forms: [['pfs', 'Powder for suspension (reconstitution)'], ['rtu', 'Ready-to-use suspension'], ['sol', 'Oral solution'], ['elix', 'Elixir']], form: 'pfs',
      formWhy: 'الدواء غير ثابت بالمعلّق الجاهز → **بودرة** بنضيف عليها الماء وقت الصرف. وقليل الذوبان فمش محلول.',
      items: ['tw80', 'sls', 'nacmc', 'xan', 'citr', 'sacch', 'flav', 'benzo', 'cetr', 'lpar'],
      need: [['tw80'], ['nacmc', 'xan'], ['citr'], ['sacch'], ['benzo']],
      bad: { sls: 'الـ ionic surfactants سميتها أعلى، وللمعلّق الفموي **nonionic مفضّلة** · شريحة 147.', cetr: 'cationic، للمستحضرات الموضعية مش للفم · شرائح 145، 300.', lpar: 'ما إله دور بمعلّق مائي.' },
      why: { tw80: 'wetting agent nonionic بأقل من 0.5% · شرائح 128، 147.', nacmc: 'suspending agent: لزوجة و steric stabilization بأقل من 3% · شريحة 154.', xan: 'natural polysaccharide بتركيز قليل · شريحة 155.', citr: 'buffer وكمان electrolyte للـ controlled flocculation · شرائح 131–132.', sacch: 'لإخفاء المرارة · شريحة 163.', flav: 'لإخفاء الطعم · شريحة 163.', benzo: 'المعلّق multidose فبده حافظة · شرائح 160–161.' } },
    { t: 'كريم ليلي لجلد ناشف كثير',
      rx: 'مريضة جلدها **ناشف ومتقشر**، بدها كريم ليلي **يرطّب** ويعمل طبقة بتمنع تبخر الماء، ومش مشكلة إذا كان شوي دهني.',
      forms: [['wo', 'w/o cream'], ['ow', 'o/w cream'], ['gel', 'Aqueous gel'], ['paste', 'Paste']], form: 'wo',
      formWhy: 'الـ w/o دهنية، **occlusive**، وبترطب الجلد؛ و**أغلب المرطبات w/o** · شرائح 222، 282.',
      items: ['pw', 'sp80', 'wool', 'tw80', 'emw', 'lpar', 'wsp', 'bht', 'chloro', 'carb'],
      need: [['sp80', 'wool'], ['lpar', 'wsp'], ['bht'], ['chloro'], ['pw']],
      bad: { tw80: 'HLB 15 → بيعمل **o/w** · شريحة 263.', emw: 'الـ anionic emulsifying wax بيعمل **o/w** · شريحة 308.', carb: 'Carbomer لجل مائي، مش للكريم الدهني · شريحة 379.' },
      why: { sp80: 'HLB 4.3 → w/o emulsifier · شريحة 262.', wool: 'Wool alcohols = emulsifier ممتاز للـ w/o · شريحة 307.', lpar: 'طور خارجي زيتي للـ w/o · شريحة 314.', wsp: 'petrolatum بالطور الخارجي · شريحة 314.', bht: 'antioxidant زيتي؛ والـ wool alcohols بدها antioxidant · شرائح 307، 315.', chloro: 'فيه ماء فبده حافظة · شرائح 319، 365.', pw: 'الطور المائي الداخلي.' } },
    { t: 'زيت كبد الحوت للأطفال',
      rx: '**Cod-liver oil** بالفم للأطفال؛ ريحته وطعمه بشعين، والزيت بيتأكسد.',
      forms: [['ow', 'o/w emulsion'], ['wo', 'w/o emulsion'], ['oint', 'Ointment'], ['supp', 'Suppository']], form: 'ow',
      formWhy: 'الفموي **o/w**: الزيت جوا القطرات والطعم بينخفى، والطور الخارجي منحليه · شرائح 215، 220، 282.',
      items: ['pw', 'acacia', 'tw80', 'sp80', 'sls', 'bha', 'sacch', 'flav', 'parab', 'cetr'],
      need: [['pw'], ['acacia', 'tw80'], ['bha'], ['sacch'], ['flav'], ['parab']],
      bad: { sp80: 'لحاله بيعمل w/o، ومش هيك بنخفي الطعم · شريحة 262.', sls: 'الـ anionic أكثر سمية → **للخارجي فقط** · شريحة 299.', cetr: 'cationic preservative للموضعي · شريحة 300.' },
      why: { pw: 'الطور الخارجي.', acacia: 'o/w emulsifier بطريقة الـ dry/wet gum · شريحة 322.', tw80: 'HLB 15 → o/w · شريحة 263.', bha: 'antioxidant زيتي لأن الزيت بيتأكسد · شريحة 315.', sacch: 'بالطور الخارجي لإخفاء الطعم · شريحة 237.', flav: 'لإخفاء ريحة وطعم الزيت · شريحة 316.', parab: 'فيه ماء فبده حافظة.' } },
    { t: 'مرهم لجرح بينزّ وبدنا يتغسل',
      rx: 'جرح عليه **إفرازات كثيرة**، وبدنا قاعدة **تمتص الإفرازات وتنغسل** بسهولة عن الجلد والأواعي.',
      forms: [['wm', 'Water-miscible base (Emulsifying ointment BP)'], ['hc', 'Hydrocarbon base'], ['ab', 'Absorption base'], ['paste', 'Zinc paste']], form: 'wm',
      formWhy: 'الـ water-miscible بتستوعب الإفرازات، **مش occlusive**، و**بتنغسل** · شريحة 355. الـ hydrophobic ما بتنحط على المناطق اللي بتنزّ · شريحة 370.',
      items: ['emw', 'lpar', 'wsp', 'hpar', 'bht', 'wool', 'peg4000', 'chloro'],
      need: [['emw'], ['lpar'], ['wsp'], ['bht']],
      bad: { hpar: 'hard paraffin بيقسّي القاعدة الـ hydrocarbon، مش من تركيبة الـ emulsifying ointment · شرائح 349، 356.', wool: 'Wool alcohols = absorption base، صعبة الغسل · شرائح 352–353.' },
      why: { emw: 'Emulsifying wax 30% · شريحة 356.', lpar: 'Liquid paraffin 20% · شريحة 356.', wsp: 'White soft paraffin 50% · شريحة 356.', bht: 'الـ liquid paraffin بده antioxidant · شريحة 350.' } },
    { t: 'تحميلة مضادة للاستفراغ (جهازي)',
      rx: 'مريض **بيستفرغ** وبدنا امتصاص **جهازي**. الدواء **lipophilic** وبيذوب كثير بالقواعد الدهنية.',
      forms: [['peg', 'PEG base (PEG 4000 + PEG 400)'], ['cocoa', 'Cocoa butter'], ['gg', 'Glycerol–gelatin'], ['e85', 'Fatty base with MP 42–44 °C']], form: 'peg',
      formWhy: 'الدواء الـ lipophilic بقاعدة دهنية بيطلع **ببطء** وبيخفّض نقطة انصهارها · شرائح 396، 408. الـ PEG بتذوب بسائل المستقيم وبتطلق الدواء · شريحة 424. الـ glycerol–gelatin بتعمل تبرّز · شريحة 420.',
      items: ['peg4000', 'peg400', 'pack', 'w20', 'bees', 'cocoa', 'glygel', 'tw80'],
      need: [['peg4000'], ['peg400'], ['pack']],
      bad: { bees: 'Beeswax لرفع انصهار القواعد **الدهنية** · شريحة 409.', cocoa: 'قاعدة دهنية → إطلاق بطيء للدواء الـ lipophilic.', glygel: 'بتسحب ماء وبتعمل تبرّز · شريحة 420.' },
      why: { peg4000: 'PEG عالي الوزن (>1000) للقوام · شريحة 423.', peg400: 'PEG منخفض الوزن بيضبط الانصهار (~42 °C) · شريحة 430.', pack: 'الـ PEG hygroscopic · شريحة 424.', w20: 'ماء >20% بيقلل سحب الماء من الغشاء · شريحة 424.', tw80: 'بيحسّن التبلل مع الدواء الـ lipophilic · شريحة 426.' } },
    { t: 'جل لقرحة الفم',
      rx: 'جل يتحط **بالفم** على قرحة، والدواء **بيتأكسد** بسهولة.',
      forms: [['gel', 'Aqueous gel'], ['hc', 'Hydrocarbon ointment'], ['paste', 'Paste'], ['lin', 'Alcoholic liniment']], form: 'gel',
      formWhy: 'الجل بينفرد كويس ومناسب للفم، والنكهة والمُحلّي بس للجل اللي بيروح للفم · شرائح 341، 384.',
      items: ['pw', 'carb', 'parab', 'meta', 'bht', 'sacch', 'flav', 'lpar'],
      need: [['pw'], ['carb'], ['parab'], ['meta'], ['sacch'], ['flav']],
      bad: { bht: 'الجل مائي → antioxidant **مائي** (metabisulphite) · شريحة 383.', lpar: 'ما إله دور بجل مائي.' },
      why: { pw: 'الـ vehicle · شريحة 380.', carb: 'hydrophilic polymer للجل · شريحة 379.', parab: 'الجل بده حافظة، ومنزيد التركيز لأنها بتتفاعل مع البوليمر · شريحة 382.', meta: 'antioxidant مائي · شريحة 383.', sacch: 'للجل الفموي بس · شريحة 384.', flav: 'للجل الفموي بس · شريحة 384.' } }
  ];
  const pharm = {
    id: 'pharm', ic: '🦆', t: 'صيدلية البطة', sub: 'وصفة طبية: اختار الشكل الصيدلاني وركّب المكونات، والبطة بتحكم على كل اختيار.',
    start() { this.s = { list: shuffle(CASES), i: 0, step: 'form', pts: 0, max: 0, sel: new Set() }; },
    render() {
      const s = this.s, c = s.list[s.i];
      if (!c) return this.end();
      const head = `<div class="pdl-head"><b class="grow">🦆 ${E(c.t)}</b><span class="pdq-chip">وصفة ${s.i + 1}/${s.list.length}</span><span class="pdq-chip">⭐ ${s.pts}</span></div>`;
      const rx = `<div class="pdl-rx" dir="rtl">📋 ${L(c.rx)}</div>`;
      if (s.step === 'form' || s.step === 'formDone') {
        const done = s.step === 'formDone';
        const opts = c.forms.map(([k, n], i) => `<button type="button" class="pdq-opt${done ? (k === c.form ? ' ok' : k === s.formPick ? ' no' : '') : ''}" data-lab="form:${k}" ${done ? 'disabled' : ''}><span class="k">${i + 1}</span><span dir="auto">${E(n)}</span></button>`).join('');
        return `${head}${rx}<p class="pdl-p">1️⃣ شو أنسب شكل صيدلاني؟</p><div class="pdl-opts">${opts}</div>
          ${done ? `<div class="pdl-fb" dir="rtl"><p class="${s.formPick === c.form ? 'pdl-good' : 'pdl-bad'}">${s.formPick === c.form ? '✅ صح! +2' : '❌ مش هاد.'}</p><p>${L(c.formWhy)}</p></div>
          <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="mix">2️⃣ يلا نركّب المكونات ←</button></div>` : ''}`;
      }
      const done = s.step === 'mixDone';
      const needAll = new Set(c.need.flat());
      const chips = c.items.map((k) => {
        let cls = '';
        if (done) cls = c.bad[k] && s.sel.has(k) ? ' no' : needAll.has(k) && s.sel.has(k) ? ' ok' : c.need.some((g) => g.includes(k) && !g.some((x) => s.sel.has(x))) ? ' miss' : '';
        return `<button type="button" class="pdl-chip${cls}" aria-pressed="${s.sel.has(k)}" data-lab="tog:${k}" ${done ? 'disabled' : ''}>${E(EX[k])}</button>`;
      }).join('');
      let fb = '';
      if (done) {
        const lines = [];
        c.need.forEach((g) => {
          const got = g.filter((x) => s.sel.has(x));
          if (got.length) lines.push(`<p class="pdl-good">✅ <bdi dir="ltr">${E(EX[got[0]])}</bdi>: ${L(c.why[got[0]] || '')}</p>`);
          else lines.push(`<p class="pdl-warn">⚠️ نسيت <bdi dir="ltr">${g.map((x) => E(EX[x])).join(' أو ')}</bdi>: ${L(c.why[g[0]] || '')}</p>`);
        });
        [...s.sel].filter((k) => c.bad[k]).forEach((k) => lines.push(`<p class="pdl-bad">❌ <bdi dir="ltr">${E(EX[k])}</bdi>: ${L(c.bad[k])}</p>`));
        [...s.sel].filter((k) => !c.bad[k] && !needAll.has(k)).forEach((k) => lines.push(`<p>➖ <bdi dir="ltr">${E(EX[k])}</bdi>: ${c.why[k] ? L(c.why[k]) : 'مش غلط، بس مش ضروري هون.'}</p>`));
        fb = `<div class="pdl-fb" dir="rtl"><p class="pdl-score">نتيجة الوصفة: ${s.last}/${c.need.length + 2}</p>${lines.join('')}</div>
          <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="next">${s.i + 1 < s.list.length ? 'الوصفة الجاية ←' : 'النتيجة ←'}</button></div>`;
      }
      return `${head}${rx}<p class="pdl-p">2️⃣ اختار المكونات (اضغط عليها). الشكل: <b>${E(c.forms.find((f) => f[0] === c.form)[1])}</b></p>
        <div class="pdl-chips" dir="ltr">${chips}</div>
        ${done ? fb : `<div class="pdq-actions" style="margin-top:0"><span class="grow" style="color:var(--pd-faint);font-size:13px">${s.sel.size} مكوّن مختار</span><button type="button" class="pdq-btn pri" data-lab="check" ${s.sel.size ? '' : 'disabled'}>افحص التركيبة ✓</button></div>`}`;
    },
    click(a, b) {
      const s = this.s, c = s.list[s.i];
      if (a === 'form' && s.step === 'form') { s.formPick = b; s.step = 'formDone'; s.max += 2; if (b === c.form) s.pts += 2; return true; }
      if (a === 'mix') { s.step = 'mix'; s.sel = new Set(); return true; }
      if (a === 'tog' && s.step === 'mix') { s.sel.has(b) ? s.sel.delete(b) : s.sel.add(b); return true; }
      if (a === 'check' && s.step === 'mix') {
        const got = c.need.filter((g) => g.some((x) => s.sel.has(x))).length;
        const bad = [...s.sel].filter((k) => c.bad[k]).length;
        const v = Math.max(0, got - bad);
        s.last = v + (s.formPick === c.form ? 2 : 0); s.pts += v; s.max += c.need.length; s.step = 'mixDone'; return true;
      }
      if (a === 'next') { s.i++; s.step = 'form'; return true; }
      return false;
    },
    end() {
      const s = this.s, pct = Math.round((s.pts / Math.max(1, s.max)) * 100); saveBest('pharm', pct);
      return result('🦆 صيدلية البطة', pct, `${s.pts}/${s.max} نقطة بـ ${s.list.length} وصفات.`, pct >= 85 ? 'صيدلي/ة تركيبات من الطراز الأول!' : pct >= 60 ? 'تركيبات منيحة، راجع الملاحظات الصفرا.' : 'ارجع لشرح السواغات وجرّب كمان مرة.');
    }
  };

  /* =====================================================================
     2. شو صار بالمنتج؟ — a spoiled product: the problem, then the fix
     ===================================================================== */
  const FIX = [
    { sc: 'cake', t: 'معلّق مضاد حموضة', d: 'شكله كان حلو ومتجانس وترسّب ببطء، بس بعد شهر صار تحت **طبقة قاسية** ما بترجع حتى مع رج قوي، والسائل فوق **عكر**.',
      p: ['Caking of a deflocculated suspension', 'Creaming', 'Crystal growth', 'Microbial spoilage'], pa: 0,
      f: ['Controlled flocculation (electrolyte or polymer)', 'Increase particle size', 'Remove the suspending agent', 'Store it in the freezer'], fa: 0,
      why: 'الـ deflocculated بيعمل hard cake والـ supernatant عكر؛ الحل **controlled flocculation** بكمية مضبوطة من electrolyte أو بوليمر · شرائح 172، 177–182.' },
    { sc: 'cream', t: 'مستحلب زيت فموي (o/w)', d: 'بعد كم أسبوع بانت **طبقة كريمية مركّزة فوق**، بس مع الرج **رجع متجانس** تماماً.',
      p: ['Creaming', 'Cracking', 'Phase inversion', 'Caking'], pa: 0,
      f: ['Reduce droplet size and increase external-phase viscosity', 'Add a cationic preservative', 'Add more oil', 'Heat it to 70 °C'], fa: 0,
      why: 'الـ creaming سببه فرق الكثافة ومشكلة شكلية بترجع بالرج؛ Stokes: قطرات أصغر ولزوجة أعلى · شرائح 272–274.' },
    { sc: 'crack', t: 'كريم o/w بالـ SLS', d: 'الصيدلي ضاف **cetrimide** كمادة حافظة، وبعد يومين الكريم **انفصل طبقتين** وما رجع مع الرج.',
      p: ['Cracking from an incompatible excipient', 'Creaming', 'Flocculation', 'Thixotropy'], pa: 0,
      f: ['Use a preservative compatible with the anionic film (e.g. a non-ionic one)', 'Shake it harder', 'Add more cetrimide', 'Add sodium chloride'], fa: 0,
      why: 'cationic مع film anionic بيخرب الـ film → **cracking** (irreversible) · شرائح 275–276.' },
    { sc: 'greasy', t: 'كريم o/w صار دهني', d: 'زادوا الزيت لـ **80%** بالتركيبة، فصار الكريم **دهني** وما بيتخفف بالماء وما بيوصّل كهربا.',
      p: ['Phase inversion (o/w → w/o)', 'Creaming', 'Crystal growth', 'Caking'], pa: 0,
      f: ['Keep the internal phase about 50–60%', 'Add more oil', 'Use tap water', 'Remove the emulsifier'], fa: 0,
      why: 'تعدّوا الـ critical phase volume (74:26) فالمستحلب انقلب · شرائح 278، 283.' },
    { sc: 'crystals', t: 'معلّق بعد اختبار freeze–thaw', d: 'بعد دورات حرارة (50 °C و −5 °C)، **حجم الحبيبات كبر** وبان بالمجهر بلورات كبيرة.',
      p: ['Crystal growth (small particles dissolve, re-crystallise on big ones)', 'Creaming', 'Phase inversion', 'Flocculation'], pa: 0,
      f: ['Add a hydrophilic polymer that adsorbs on the particles', 'Increase the storage temperature', 'Use bigger particles', 'Add more surfactant'], fa: 0,
      why: 'الصغيرة بتذوب وبتتبلور على الكبيرة؛ الـ hydrophilic polymers بتحمي الحبيبات · شرائح 118–120.' },
    { sc: 'mould', t: 'شراب تخفّف بالماء', d: 'الممرضة **خففت الـ simple syrup** للنص عشان الطفل، وبعد أسبوع طلع عليه **عفن**.',
      p: ['Microbial growth — water activity increased', 'Phase inversion', 'Oxidation of sucrose', 'Caking'], pa: 0,
      f: ['A preservative is needed once sucrose is reduced', 'Add more water', 'Store it open', 'Add BHT'], fa: 0,
      why: 'السكر العالي (low water activity) كان حافظ؛ لما نخففه بنحتاج preservative · شريحة 85.' },
    { sc: 'cloudy', t: 'معلّق فيه parabens و PVP', d: 'المعلّق **فشل** باختبار فعالية الحافظة رغم إنها بالتركيز المعتاد 0.2%.',
      p: ['The parabens bind PVP/surfactant, so the free preservative is too low', 'The parabens evaporated', 'The pH is exactly 7', 'Caking'], pa: 0,
      f: ['Raise the initial preservative concentration', 'Remove the water', 'Heat the product', 'Use tap water'], fa: 0,
      why: 'الـ parabens بتتفاعل مع PVP والـ cellulose ethers والـ polysorbate 80 فبيقل الحر · شريحة 162.' },
    { sc: 'soft', t: 'تحاميل cocoa butter', d: 'الدواء **بيذوب بالـ cocoa butter**، والتحاميل صارت **طرية وبتسيح** بعلبتها بالصيف.',
      p: ['The soluble drug lowered the melting point of the base', 'Polymorphism of PEG', 'Hygroscopic PEG', 'Phase inversion'], pa: 0,
      f: ['Add ~4% beeswax or pick a higher-melting base', 'Add polysorbate 80', 'Add propylene glycol', 'Add PEG 400'], fa: 0,
      why: 'الدواء الذايب بالقاعدة بيخفض انصهارها؛ beeswax أو cetyl esters wax بترفعه، أو قاعدة أعلى مثل Witepsol E85 · شرائح 408–409، 414.' },
    { sc: 'wet', t: 'تحاميل PEG بجو رطب', d: 'التحاميل انحفظت بعلبة كرتون بمكان **رطب**، وصارت **طرية وشكلها تغيّر**.',
      p: ['PEG bases are hygroscopic and took up water', 'Polymorphism of cocoa butter', 'Microbial cracking', 'Crystal growth in cocoa butter'], pa: 0,
      f: ['Moisture-resistant packaging', 'Store in a humid room', 'Add more water to the base', 'Add beeswax'], fa: 0,
      why: 'الـ PEG والـ glycerol–gelatin hygroscopic → **moisture-resistant packaging** · شرائح 424، 427.' },
    { sc: 'bubbles', t: 'جل Carbomer', d: 'الجل طلع **مليان فقاعات هوا** وشكله أبيض مش شفاف.',
      p: ['Air entrapped by excessive stirring', 'Too much preservative', 'Phase inversion', 'Creaming'], pa: 0,
      f: ['Stir gently or mix under vacuum', 'Stir faster', 'Add the polymer all at once', 'Add sodium lauryl sulphate'], fa: 0,
      why: 'التقليب الزايد بيحبس هوا؛ بنخفف السرعة أو بنستعمل vacuum · شريحة 385.' },
    { sc: 'lumps', t: 'جل Na CMC', d: 'الطالب **كبّ البوليمر كله مرة وحدة**، فطلع الجل **كتل** ما ذابت.',
      p: ['Polymer added too fast → aggregation', 'Too little water activity', 'Oxidation', 'Phase inversion'], pa: 0,
      f: ['Add the polymer slowly to the stirred vehicle', 'Add it faster next time', 'Add liquid paraffin', 'Freeze the gel'], fa: 0,
      why: 'البوليمر بينضاف **ببطء** للسائل وهو بيتقلّب عشان ما يتكتّل · شريحة 385.' },
    { sc: 'rancid', t: 'مرهم فيه liquid paraffin', d: 'المرهم بعد شهور صار إله **ريحة زنخة** ولونه تغيّر.',
      p: ['Oxidation of liquid paraffin', 'Caking', 'Creaming', 'Phase inversion'], pa: 0,
      f: ['Add a lipophilic antioxidant such as BHT', 'Add sodium metabisulphite only', 'Add water', 'Add more liquid paraffin'], fa: 0,
      why: 'الـ liquid paraffin بيتأكسد فبده antioxidant، والمرهم زيتي فـ BHT/BHA · شرائح 350، 366.' },
    { sc: 'cloudy', t: 'إكسير انفتح وانحفظ بالشوب', d: 'الإكسير انحفظ بقنينة **مش محكمة** جنب الشباك المشمس، وصار **عكر** وفيه ترسّب.',
      p: ['Loss of volatile alcohol → ingredients come out of solution', 'Creaming', 'Caking', 'Phase inversion'], pa: 0,
      f: ['Tight containers, not stored at high temperature', 'Add tap water', 'Shake before use only', 'Add more sucrose'], fa: 0,
      why: 'الكحول co-solvent بيخلي المكونات ذايبة؛ مكونات الإكسير volatile فبدها tight containers وحرارة معتدلة · شرائح 89، 93.' }
  ];
  function sceneSvg(k) {
    // a simple bottle; the layers show the problem
    const bottle = (inner) => `<svg viewBox="0 0 120 170" role="img" aria-label="رسمة المنتج"><rect x="44" y="6" width="32" height="18" rx="4" fill="#94a3b8"/><path d="M38 26h44v10c10 6 16 14 16 26v92a10 10 0 0 1-10 10H32a10 10 0 0 1-10-10V62c0-12 6-20 16-26z" fill="rgba(148,163,184,.08)" stroke="rgba(100,116,139,.8)" stroke-width="2"/><clipPath id="pdlc"><path d="M24 62c0-12 6-20 16-26h40c10 6 16 14 16 26v92a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z"/></clipPath><g clip-path="url(#pdlc)">${inner}</g></svg>`;
    const dots = (n, y0, y1, r, col) => Array.from({ length: n }, (_, i) => `<circle cx="${28 + ((i * 37) % 64)}" cy="${y0 + ((i * 53) % Math.max(1, y1 - y0))}" r="${r}" fill="${col}"/>`).join('');
    const M = {
      cake: `<rect x="0" y="60" width="120" height="110" fill="rgba(226,232,240,.18)"/><rect x="0" y="146" width="120" height="24" fill="#e2e8f0"/>`,
      cream: `<rect x="0" y="60" width="120" height="110" fill="rgba(254,243,199,.25)"/><rect x="0" y="60" width="120" height="26" fill="#fef3c7"/>`,
      crack: `<rect x="0" y="60" width="120" height="50" fill="#fcd34d"/><rect x="0" y="110" width="120" height="60" fill="rgba(147,197,253,.35)"/>`,
      greasy: `<rect x="0" y="60" width="120" height="110" fill="#fde68a"/>${dots(14, 70, 160, 3, 'rgba(147,197,253,.9)')}`,
      crystals: `<rect x="0" y="60" width="120" height="110" fill="rgba(226,232,240,.15)"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${30 + i * 9}" y="${120 + (i % 3) * 12}" width="10" height="10" transform="rotate(45 ${35 + i * 9} ${125 + (i % 3) * 12})" fill="#e2e8f0"/>`).join('')}`,
      mould: `<rect x="0" y="60" width="120" height="110" fill="rgba(251,191,36,.25)"/>${dots(9, 64, 74, 5, '#4ade80')}`,
      cloudy: `<rect x="0" y="60" width="120" height="110" fill="rgba(226,232,240,.45)"/>${dots(18, 66, 160, 1.6, '#fff')}`,
      soft: `<rect x="0" y="60" width="120" height="110" fill="rgba(0,0,0,0)"/><path d="M40 80c0-14 40-14 40 0v54c0 10-40 14-40 0z" fill="#d6a35c" transform="skewX(-8)"/><path d="M38 150c10 8 34 8 44 0" stroke="#d6a35c" stroke-width="5" fill="none"/>`,
      wet: `<path d="M44 80c0-14 32-14 32 0v56c0 8-32 8-32 0z" fill="#e5e7eb"/>${dots(10, 64, 160, 2.5, 'rgba(147,197,253,.9)')}`,
      bubbles: `<rect x="0" y="60" width="120" height="110" fill="rgba(186,230,253,.4)"/>${dots(16, 66, 160, 4, 'rgba(255,255,255,.7)')}`,
      lumps: `<rect x="0" y="60" width="120" height="110" fill="rgba(186,230,253,.25)"/>${dots(7, 80, 155, 8, 'rgba(255,255,255,.55)')}`,
      rancid: `<rect x="0" y="60" width="120" height="110" fill="#ca8a04"/><text x="60" y="120" font-size="28" text-anchor="middle">🤢</text>`
    };
    return bottle(M[k] || '');
  }
  const fix = {
    id: 'fix', ic: '🚨', t: 'شو صار بالمنتج؟', sub: 'منتج خربان على الرف: شخّص المشكلة (caking, creaming, cracking…) واختار الحل الصح.',
    start() { this.s = { list: shuffle(FIX).slice(0, 8), i: 0, step: 'p', pts: 0 }; },
    render() {
      const s = this.s, c = s.list[s.i];
      if (!c) return this.end();
      const head = `<div class="pdl-head"><b class="grow">🚨 ${E(c.t)}</b><span class="pdq-chip">${s.i + 1}/${s.list.length}</span><span class="pdq-chip">⭐ ${s.pts}</span></div>`;
      const opts = (arr, ans, chosen, key) => arr.map((o, i) => `<button type="button" class="pdq-opt${chosen != null ? (i === ans ? ' ok' : i === chosen ? ' no' : '') : ''}" data-lab="${key}:${i}" ${chosen != null ? 'disabled' : ''}><span class="k">${i + 1}</span><span dir="ltr">${E(o)}</span></button>`).join('');
      const P = s.ord || (s.ord = { p: shuffle(c.p.map((_, i) => i)), f: shuffle(c.f.map((_, i) => i)) });
      const pArr = P.p.map((i) => c.p[i]), pAns = P.p.indexOf(c.pa), fArr = P.f.map((i) => c.f[i]), fAns = P.f.indexOf(c.fa);
      let html = `${head}<div class="pdl-scene">${sceneSvg(c.sc)}</div><div class="pdl-rx" dir="rtl">🔎 ${L(c.d)}</div><p class="pdl-p">1️⃣ شو المشكلة؟</p><div class="pdl-opts">${opts(pArr, pAns, s.pp, 'p')}</div>`;
      if (s.pp != null) html += `<p class="pdl-p">2️⃣ شو الحل؟</p><div class="pdl-opts">${opts(fArr, fAns, s.fp, 'f')}</div>`;
      if (s.fp != null) html += `<div class="pdl-fb" dir="rtl"><p class="${s.pp === pAns && s.fp === fAns ? 'pdl-good' : 'pdl-warn'}">${s.pp === pAns && s.fp === fAns ? '✅ تشخيص وعلاج صح! +2' : `${s.pp === pAns ? '✅' : '❌'} المشكلة · ${s.fp === fAns ? '✅' : '❌'} الحل`}</p><p>${L(c.why)}</p></div>
        <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="next">${s.i + 1 < s.list.length ? 'المنتج الجاي ←' : 'النتيجة ←'}</button></div>`;
      s.pAns = pAns; s.fAns = fAns;
      return html;
    },
    click(a, b) {
      const s = this.s;
      if (a === 'p' && s.pp == null) { s.pp = +b; if (s.pp === s.pAns) s.pts++; return true; }
      if (a === 'f' && s.pp != null && s.fp == null) { s.fp = +b; if (s.fp === s.fAns) s.pts++; return true; }
      if (a === 'next') { s.i++; s.pp = s.fp = null; s.ord = null; return true; }
      return false;
    },
    end() {
      const s = this.s, max = s.list.length * 2, pct = Math.round((s.pts / max) * 100); saveBest('fix', pct);
      return result('🚨 شو صار بالمنتج؟', pct, `${s.pts}/${max}`, pct >= 85 ? 'محقق الجودة بالمصنع!' : pct >= 60 ? 'منيح! راجع الـ instability بالمستحلبات والمعلّقات.' : 'ارجع لفصلي المعلّقات والمستحلبات وجرب كمان مرة.');
    }
  };

  /* =====================================================================
     3. خلّاط الـ HLB — mixer + sums
     ===================================================================== */
  const LOW = [['Span 80', 4.3], ['Span 60', 4.7], ['Arlacel 83', 3.7], ['Glyceryl monostearate', 3.8], ['Span 40', 6.7], ['Span 20', 8.6]];
  const HIGH = [['Tween 80', 15.0], ['Tween 40', 15.6], ['Tween 20', 16.7], ['Tween 85', 11.0], ['Tween 60', 10.5]];
  const OILS = [['Cottonseed oil', 7.5], ['Vaseline oil', 8.5], ['Dodecane', 9], ['Mineral oil', 10], ['Mineral oil', 12], ['Cyclohexane', 12]];
  const zoneOf = (h) => (h < 3 ? 'أقل من مجال الـ w/o' : h <= 6 ? 'w/o emulsifier' : h < 9 ? 'milky dispersion غير ثابت' : h <= 16 ? 'o/w emulsifier' : 'أعلى من 16 (غالباً ionic)');
  const zoneEn = (h) => (h < 3 ? 'below the w/o range' : h <= 6 ? 'w/o emulsifier (3–6)' : h < 9 ? 'milky, unstable dispersion (6–9)' : h <= 16 ? 'o/w emulsifier (9–16)' : 'above 16 (mostly ionic)');
  function hlbProblem() {
    const t = pick([1, 1, 1, 2, 2, 3]);
    if (t === 3) {
      const v = pick([4, 5, 7.5, 8, 11, 12, 14, 15]);
      const o = ['w/o emulsifier (3–6)', 'Milky, unstable dispersion (6–9)', 'o/w emulsifier (9–16)'];
      return { t, q: `سطح نشط عنده **HLB ${v}**. شو بيعمل؟`, o, a: v <= 6 ? 0 : v < 9 ? 1 : 2, sol: `HLB ${v} → ${zoneEn(v)}` };
    }
    let A, B, R;
    do { A = pick(LOW); B = pick(HIGH); R = t === 1 ? pick(OILS) : null; } while (R && !(R[1] > A[1] + 1 && R[1] < B[1] - 1));
    const M = pick([5, 10, 20, 50]);
    if (t === 1) {
      const xB = (M * (R[1] - A[1])) / (B[1] - A[1]);
      return { t, num: true, q: `بدك **${M} g** emulsifier بـ HLB **${R[1]}** (الـ required HLB لـ ${R[0]}) من **${A[0]} (${A[1]})** و **${B[0]} (${B[1]})**. كم غرام ${B[0]}؟`, ans: xB, unit: 'g',
        sol: `x = g of ${B[0]}\nx(${B[1]}) + (${M} − x)(${A[1]}) = ${R[1]} × ${M}\n${fmt(B[1] - A[1])}x = ${fmt(R[1] * M - A[1] * M)}\nx = ${fmt(xB)} g ${B[0]}  ·  ${fmt(M - xB)} g ${A[0]}` };
    }
    const a = pick([1, 2, 3, 4, 6]), b = pick([1, 2, 3, 4, 6]);
    const h = (a * A[1] + b * B[1]) / (a + b);
    return { t, num: true, q: `خلطنا **${a} g ${A[0]} (${A[1]})** مع **${b} g ${B[0]} (${B[1]})**. شو الـ HLB للخليط؟`, ans: h, unit: '',
      sol: `HLB = (${a}×${A[1]} + ${b}×${B[1]}) / (${a}+${b})\n    = ${fmt(a * A[1] + b * B[1])} / ${a + b} = ${fmt(h)}  → ${zoneEn(h)}` };
  }
  const hlb = {
    id: 'hlb', ic: '⚖️', t: 'خلّاط الـ HLB', sub: 'حرّك الخلّاط بين Span 80 و Tween 80 وشوف نوع المستحلب، وبعدين حلّ 6 مسائل HLB.',
    start() { this.s = { mix: 50, i: 0, n: 6, pts: 0, p: hlbProblem(), done: false, val: '' }; },
    render() {
      const s = this.s;
      if (s.i >= s.n) return this.end();
      const h = (s.mix / 100) * 15 + (1 - s.mix / 100) * 4.3;
      const pos = Math.max(0, Math.min(100, (h / 20) * 100));
      const mixer = `<div class="pdl-card" style="padding:14px"><b>🥣 الخلّاط</b>
        <div class="pdl-range"><label for="pdlMix" dir="ltr">Span 80 (4.3) ${100 - s.mix}%  ·  Tween 80 (15.0) ${s.mix}%</label><input id="pdlMix" type="range" dir="ltr" min="0" max="100" step="5" value="${s.mix}" data-labin="mix"></div>
        <div class="pdl-row"><span class="pdl-big" id="pdlHlb">${fmt(h, 1)}</span><span id="pdlZone" style="color:var(--pd-muted)">${zoneOf(h)}</span></div>
        <div class="pdl-zone" aria-hidden="true"><i style="width:15%;background:#475569"></i><i style="width:15%;background:#f59e0b"></i><i style="width:15%;background:#94a3b8"></i><i style="width:35%;background:#34d399"></i><i style="width:20%;background:#60a5fa"></i><b id="pdlMark" style="left:calc(${pos}% - 2px)"></b></div>
        <div class="pdl-legend">${[[0, '0'], [15, '3'], [30, '6'], [45, '9'], [80, '16'], [100, '20']].map(([x, t]) => `<span style="left:${x}%">${t}</span>`).join('')}</div><div class="pdl-row" style="justify-content:space-between;font-size:12px;color:var(--pd-faint);direction:ltr"><span>w/o 3–6</span><span>milky 6–9</span><span>o/w 9–16</span></div></div>`;
      const p = s.p;
      let body;
      if (p.num) {
        body = `<div class="pdl-row"><input class="pdl-in" id="pdlAns" inputmode="decimal" autocomplete="off" placeholder="${p.unit || 'HLB'}" value="${E(s.val)}" ${s.done ? 'disabled' : ''} data-labin="ans"><button type="button" class="pdq-btn pri" data-lab="hcheck" ${s.done ? 'disabled' : ''}>تحقّق</button></div>`;
      } else {
        body = `<div class="pdl-opts">${p.o.map((o, i) => `<button type="button" class="pdq-opt${s.done ? (i === p.a ? ' ok' : i === s.pick ? ' no' : '') : ''}" data-lab="hpick:${i}" ${s.done ? 'disabled' : ''}><span class="k">${i + 1}</span><span dir="ltr">${E(o)}</span></button>`).join('')}</div>`;
      }
      const fb = s.done ? `<div class="pdl-fb" dir="rtl"><p class="${s.ok ? 'pdl-good' : 'pdl-bad'}">${s.ok ? '✅ صح!' : `❌ الجواب ${p.num ? fmt(p.ans) + (p.unit ? ' ' + p.unit : '') : ''}`}</p></div><div class="pdl-sol">${E(p.sol)}</div><p class="pdl-p">المصدر: نطاقات الـ HLB ومثال الخلط بالشرائح 261–296.</p>
        <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="hnext">${s.i + 1 < s.n ? 'المسألة الجاية ←' : 'النتيجة ←'}</button></div>` : '';
      return `${mixer}<div class="pdl-head"><b class="grow">⚖️ مسألة ${s.i + 1}/${s.n}</b><span class="pdq-chip">⭐ ${s.pts}</span></div><div class="pdl-rx" dir="rtl">${L(p.q)}</div>${body}${fb}`;
    },
    input(k, v, el) {
      const s = this.s;
      if (k === 'ans') { s.val = v; return false; }
      if (k === 'mix') {
        s.mix = +v; const h = (s.mix / 100) * 15 + (1 - s.mix / 100) * 4.3;
        const box = el.closest('.pdl-card');
        box.querySelector('#pdlHlb').textContent = fmt(h, 1); box.querySelector('#pdlZone').textContent = zoneOf(h);
        box.querySelector('#pdlMark').style.left = `calc(${Math.max(0, Math.min(100, (h / 20) * 100))}% - 2px)`;
        box.querySelector('label').textContent = `Span 80 (4.3) ${100 - s.mix}%  ·  Tween 80 (15.0) ${s.mix}%`;
        return false;
      }
      return false;
    },
    click(a, b) {
      const s = this.s, p = s.p;
      if (a === 'hcheck' && !s.done) {
        const v = parseFloat(String(s.val).replace(',', '.').replace('٫', '.'));
        if (!isFinite(v)) return false;
        s.ok = Math.abs(v - p.ans) <= Math.max(0.06, Math.abs(p.ans) * 0.01); s.done = true; if (s.ok) s.pts++; return true;
      }
      if (a === 'hpick' && !s.done) { s.pick = +b; s.ok = s.pick === p.a; s.done = true; if (s.ok) s.pts++; return true; }
      if (a === 'hnext') { s.i++; s.p = hlbProblem(); s.done = false; s.val = ''; s.pick = null; return true; }
      return false;
    },
    end() {
      const s = this.s, pct = Math.round((s.pts / s.n) * 100); saveBest('hlb', pct);
      return result('⚖️ خلّاط الـ HLB', pct, `${s.pts}/${s.n}`, pct >= 85 ? 'معادلة الـ HLB صارت بإيدك!' : 'تذكّر: x(HLB عالي) + (M − x)(HLB منخفض) = HLB المطلوب × M');
    }
  };

  /* =====================================================================
     4. حاسبة التحاميل — displacement value
     ===================================================================== */
  const DRUGS = [['Cinchocaine HCl', 1.5], ['Paracetamol', 1.5], ['Aminophylline', 1.3], ['Zinc oxide', 5], ['Bismuth subgallate', 2.7], ['Hydrocortisone', 1.5], ['Indometacin', 1.5], ['Metronidazole', 1.7]];
  function suppProblem() {
    const t = pick([1, 1, 2, 3]);
    if (t === 2) {
      const n = pick([6, 10, 12]), w0 = pick([1, 2]), p = pick([5, 10, 20]), dv = pick([1.2, 1.5, 2, 2.5]);
      // weight of medicated suppositories that matches this DV: base B + drug D, D = p% of total, B = n*w0 − D/dv
      const W = (n * w0) / (1 - p / 100 + (p / 100) / dv);
      const Wr = r2(W), drug = (p / 100) * Wr, base = Wr - drug, disp = n * w0 - base, DV = drug / disp;
      return { t, q: `${n} تحاميل فاضية (blank) وزنها **${fmt(n * w0)} g** (${w0} g للوحدة). نفس العدد فيه **${p}%** دواء وزنه **${fmt(Wr)} g**. شو الـ displacement value؟`, ans: DV, unit: '',
        sol: `drug = ${p}% × ${fmt(Wr)} = ${fmt(drug, 3)} g\nbase = ${fmt(Wr)} − ${fmt(drug, 3)} = ${fmt(base, 3)} g\nbase displaced = ${fmt(n * w0)} − ${fmt(base, 3)} = ${fmt(disp, 3)} g\nDV = ${fmt(drug, 3)} / ${fmt(disp, 3)} = ${fmt(DV)}` };
    }
    const D = pick(DRUGS), n = pick([6, 10, 12, 20]), over = t === 3 ? pick([2, 3, 4]) : 0, w = pick([1, 2]);
    const byPct = Math.random() < 0.5, pct = pick([5, 10, 20]), mg = pick([100, 200, 250, 500].filter((x) => x / 1000 < w * 0.4));
    const per = byPct ? (pct / 100) * w : mg / 1000, N = n + over;
    const drug = per * N, disp = drug / D[1], base = N * w - disp;
    return { t, q: `حضّر **${n}** تحاميل (قالب **${w} g**) فيها ${byPct ? `**${pct}%**` : `**${mg} mg**`} من ${D[0]}، و **DV = ${D[1]}**${over ? `، واحسب لـ **${N}** (overage ${over})` : ''}. كم غرام قاعدة بدك؟`, ans: base, unit: 'g',
      sol: `drug = ${fmt(per, 3)} g × ${N} = ${fmt(drug, 3)} g\nbase displaced = ${fmt(drug, 3)} / ${D[1]} = ${fmt(disp, 3)} g\nbase = ${N} × ${w} − ${fmt(disp, 3)} = ${fmt(base, 3)} g` };
  }
  const supp = {
    id: 'supp', ic: '🕯️', t: 'حاسبة التحاميل', sub: 'مسائل الـ displacement value: كم قاعدة بدك، أو احسب الـ DV من وزن التحاميل.',
    start() { this.s = { i: 0, n: 5, pts: 0, p: suppProblem(), done: false, val: '' }; },
    render() {
      const s = this.s;
      if (s.i >= s.n) return this.end();
      const p = s.p;
      return `<div class="pdl-head"><b class="grow">🕯️ مسألة ${s.i + 1}/${s.n}</b><span class="pdq-chip">⭐ ${s.pts}</span></div>
        <p class="pdl-p">تذكير: <bdi dir="ltr">DV = weight of drug ÷ weight of base it displaces</bdi>، فـ DV 1.5 = 1.5 g دواء بيزيح 1 g قاعدة.</p>
        <div class="pdl-rx" dir="rtl">${L(p.q)}</div>
        <div class="pdl-row"><input class="pdl-in" id="pdlAns" inputmode="decimal" autocomplete="off" placeholder="${p.unit || 'DV'}" value="${E(s.val)}" ${s.done ? 'disabled' : ''} data-labin="ans"><button type="button" class="pdq-btn pri" data-lab="scheck" ${s.done ? 'disabled' : ''}>تحقّق</button></div>
        ${s.done ? `<div class="pdl-fb" dir="rtl"><p class="${s.ok ? 'pdl-good' : 'pdl-bad'}">${s.ok ? '✅ صح!' : `❌ الجواب ${fmt(p.ans)} ${p.unit}`}</p></div><div class="pdl-sol">${E(p.sol)}</div><p class="pdl-p">المصدر: أمثلة الشرائح 435–438.</p>
        <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="snext">${s.i + 1 < s.n ? 'المسألة الجاية ←' : 'النتيجة ←'}</button></div>` : ''}`;
    },
    input(k, v) { if (k === 'ans') this.s.val = v; return false; },
    click(a) {
      const s = this.s, p = s.p;
      if (a === 'scheck' && !s.done) {
        const v = parseFloat(String(s.val).replace(',', '.').replace('٫', '.'));
        if (!isFinite(v)) return false;
        s.ok = Math.abs(v - p.ans) <= Math.max(0.02, Math.abs(p.ans) * 0.01); s.done = true; if (s.ok) s.pts++; return true;
      }
      if (a === 'snext') { s.i++; s.p = suppProblem(); s.done = false; s.val = ''; return true; }
      return false;
    },
    end() {
      const s = this.s, pct = Math.round((s.pts / s.n) * 100); saveBest('supp', pct);
      return result('🕯️ حاسبة التحاميل', pct, `${s.pts}/${s.n}`, pct >= 80 ? 'جاهز/ة لمسألة التحاميل بالامتحان!' : 'الخطوات: وزن الدواء ← القاعدة المزاحة (÷ DV) ← الوزن النظري ناقص المزاح.');
    }
  };

  /* =====================================================================
     5. محاكي Stokes — sliders and falling particles
     ===================================================================== */
  const stokes = {
    id: 'stokes', ic: '🫙', t: 'محاكي Stokes', sub: 'غيّر حجم الحبيبات واللزوجة وفرق الكثافة، وشوف الحبيبات كيف بتنزل. المهمة: خلّي الترسيب أبطأ من 1 mm/h.',
    start() { this.s = { d: 20, eta: 1, dr: 300, won: false }; },
    v() { const { d, eta, dr } = this.s; return (2 * 9.81 * (d * 1e-6) ** 2 * dr) / (9 * eta * 1e-3) * 1000 * 3600; },   // mm per hour
    render() {
      const s = this.s, v = this.v();
      const sl = (k, label, min, max, step, val, unit) => `<div class="pdl-range"><label for="pdl_${k}" dir="auto">${label}: <b dir="ltr" id="pdlv_${k}">${val} ${unit}</b></label><input id="pdl_${k}" type="range" dir="ltr" min="${min}" max="${max}" step="${step}" value="${val}" data-labin="${k}"></div>`;
      const dots = Array.from({ length: 22 }, (_, i) => `<circle class="pdl-p${i}" cx="${14 + ((i * 41) % 92)}" cy="${20 + ((i * 29) % 70)}" r="3.5" fill="#64748b"/>`).join('');
      return `<div class="pdl-head"><b class="grow">🫙 محاكي Stokes</b>${s.won ? '<span class="pdq-chip">🏆 نجحت</span>' : ''}</div>
        <div class="pdl-sol" style="text-align:center">dv/dt = 2·g·d²·(ρ₁ − ρ₂) / 9η</div>
        <div class="pdl-row" style="align-items:stretch;gap:16px"><svg id="pdlBeaker" viewBox="0 0 120 170" style="width:130px;flex:none" role="img" aria-label="بيكر فيه حبيبات بتترسب"><path d="M12 10v148a6 6 0 0 0 6 6h84a6 6 0 0 0 6-6V10" fill="rgba(147,197,253,.18)" stroke="rgba(100,116,139,.8)" stroke-width="2"/>${dots}</svg>
        <div style="flex:1;display:grid;gap:12px;min-width:200px">
          ${sl('d', 'قطر الحبيبات d', 1, 50, 1, s.d, 'µm')}
          ${sl('eta', 'لزوجة الوسط η', 1, 200, 1, s.eta, 'mPa·s')}
          ${sl('dr', 'فرق الكثافة ρ₁ − ρ₂', 10, 1500, 10, s.dr, 'kg/m³')}
          <div><span style="color:var(--pd-muted)">سرعة الترسيب:</span> <span class="pdl-big" id="pdlV">${fmt(v, v < 1 ? 3 : 1)}</span> <span dir="ltr">mm/h</span></div>
          <p class="pdl-p" id="pdlVmsg">${this.msg(v)}</p>
        </div></div>
        <p class="pdl-p">💡 ضاعف القطر → السرعة ×4 (d²). اللزوجة بالمقام. والفرق بالكثافة لو صار صفر ما في ترسيب · شرائح 115–116، 274.</p>`;
    },
    msg(v) { return v < 1 ? '🏆 ممتاز! الترسيب صار أبطأ من 1 mm/h: حبيبات صغيرة ولزوجة أعلى.' : v < 20 ? '👍 قرّبت… صغّر الحبيبات أو زيد اللزوجة.' : '🫠 الحبيبات بتنزل بسرعة: الراسب رح يتكوّن بسرعة.'; },
    input(k, v, el) {
      const s = this.s; s[k] = +v;
      const box = el.closest('.pdl');
      const unit = { d: 'µm', eta: 'mPa·s', dr: 'kg/m³' }[k];
      box.querySelector(`#pdlv_${k}`).textContent = `${v} ${unit}`;
      const vv = this.v(); box.querySelector('#pdlV').textContent = fmt(vv, vv < 1 ? 3 : 1); box.querySelector('#pdlVmsg').textContent = this.msg(vv);
      if (vv < 1 && !s.won) { s.won = true; saveBest('stokes', 100); }
      return false;
    },
    tick(el, dt) {
      const svg = el.querySelector('#pdlBeaker'); if (!svg) return;
      const v = this.v(), sp = Math.min(60, Math.max(0, Math.log10(1 + v) * 14));   // screen speed (log so the range stays visible)
      const cs = svg.querySelectorAll('circle');
      cs.forEach((c, i) => {
        let y = +c.getAttribute('cy') + sp * dt * (0.8 + (i % 5) * 0.08);
        const floor = 158 - Math.floor(i / 8) * 6;
        if (y > floor) y = floor;
        c.setAttribute('cy', y.toFixed(2));
      });
      this.s.t = (this.s.t || 0) + dt;
      if (this.s.t > 8) { this.s.t = 0; cs.forEach((c, i) => c.setAttribute('cy', 20 + ((i * 29) % 70))); }   // stir again
    }
  };

  /* =====================================================================
     6. محقق المستحلبات — tests on an unknown emulsion
     ===================================================================== */
  const SAMPLES = [
    { n: 'Vanishing cream', ow: true }, { n: 'Cold cream (cleansing)', ow: false }, { n: 'Liquid paraffin oral emulsion', ow: true },
    { n: 'Oily Cream BP', ow: false }, { n: 'Cod-liver oil emulsion', ow: true }, { n: 'Night moisturiser', ow: false }, { n: 'Intravenous fat emulsion', ow: true }, { n: 'Unknown sample X', ow: null }
  ];
  const TESTS = {
    cond: ['⚡ اختبار التوصيل الكهربائي', (ow) => (ow ? '💡 الضو اشتغل → الطور الخارجي بيوصّل الكهربا.' : '⚫ الضو ما اشتغل → الطور الخارجي ما بيوصّل.')],
    dil: ['💧 التخفيف بالماء', (ow) => (ow ? '🥛 امتزج بسهولة مع الماء وتخفف.' : '🫧 الماء ما امتزج، ضل كقطرات منفصلة.')],
    wdye: ['🟦 صبغة ذايبة بالماء (methylene blue)', (ow) => (ow ? '🟦 الخلفية كلها تلونت أزرق والقطرات لا.' : '🔵 بس القطرات الصغيرة تلونت، والخلفية لا.')],
    odye: ['🟥 صبغة ذايبة بالزيت (Sudan III)', (ow) => (ow ? '🔴 بس القطرات الصغيرة تلونت أحمر.' : '🟥 الخلفية كلها تلونت أحمر.')]
  };
  const detect = {
    id: 'detect', ic: '🔍', t: 'محقق المستحلبات', sub: 'عينة مجهولة: اعمل اختبارات التوصيل والتخفيف والصبغات، وقرّر o/w ولا w/o بأقل عدد اختبارات.',
    start() { this.s = { i: 0, n: 5, pts: 0, max: 0 }; this.next(); },
    next() { const sm = pick(SAMPLES); this.s.cur = { n: sm.n, ow: sm.ow == null ? Math.random() < 0.5 : sm.ow, done: [], guess: null }; },
    render() {
      const s = this.s, c = s.cur;
      if (s.i >= s.n) return this.end();
      const log = c.done.map((k) => `<p>• <b>${TESTS[k][0]}</b>: ${TESTS[k][1](c.ow)}</p>`).join('');
      const tests = Object.keys(TESTS).map((k) => `<button type="button" class="pdq-btn" data-lab="test:${k}" ${c.done.includes(k) || c.guess != null ? 'disabled' : ''}>${TESTS[k][0]}</button>`).join('');
      const guessed = c.guess != null, right = guessed && c.guess === (c.ow ? 'ow' : 'wo');
      return `<div class="pdl-head"><b class="grow">🔍 العينة ${s.i + 1}/${s.n}: <bdi dir="ltr">${E(c.n)}</bdi></b><span class="pdq-chip">⭐ ${s.pts}</span></div>
        <p class="pdl-p">كل اختبار بينقص نقطة من 4. اعمل اختبار واحد على الأقل قبل ما تقرر.</p>
        <div class="pdl-tests">${tests}</div>
        ${log ? `<div class="pdl-log pdl-rx" dir="rtl">${log}</div>` : ''}
        <div class="pdl-row"><button type="button" class="pdq-btn pri" data-lab="guess:ow" ${c.done.length && !guessed ? '' : 'disabled'}>o/w</button><button type="button" class="pdq-btn pri" data-lab="guess:wo" ${c.done.length && !guessed ? '' : 'disabled'}>w/o</button></div>
        ${guessed ? `<div class="pdl-fb" dir="rtl"><p class="${right ? 'pdl-good' : 'pdl-bad'}">${right ? `✅ صح! +${s.last}` : '❌ مش صح.'} العينة <b>${c.ow ? 'o/w' : 'w/o'}</b>.</p><p>${L('o/w: بيوصّل، بيتخفف بالماء، والصبغة **الزيتية** بتلوّن القطرات. w/o: ما بيوصّل، ما بيتخفف بالماء، والصبغة **المائية** بتلوّن القطرات · شريحة 266.')}</p></div>
        <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="dnext">${s.i + 1 < s.n ? 'العينة الجاية ←' : 'النتيجة ←'}</button></div>` : ''}`;
    },
    click(a, b) {
      const s = this.s, c = s.cur;
      if (a === 'test' && c.guess == null && !c.done.includes(b)) { c.done.push(b); return true; }
      if (a === 'guess' && c.guess == null && c.done.length) {
        c.guess = b; s.max += 3; s.last = b === (c.ow ? 'ow' : 'wo') ? Math.max(1, 4 - c.done.length) : 0; s.pts += s.last; return true;
      }
      if (a === 'dnext') { s.i++; this.next(); return true; }
      return false;
    },
    end() {
      const s = this.s, pct = Math.min(100, Math.round((s.pts / Math.max(1, s.max)) * 100)); saveBest('detect', pct);
      return result('🔍 محقق المستحلبات', pct, `${s.pts} نقطة`, pct >= 90 ? 'Sherlock المستحلبات! اختبار واحد كفى.' : 'اختبار واحد مفهوم كفاية: التوصيل لحاله بيحسم.');
    }
  };

  /* =====================================================================
     7. فرز القواعد — the four ointment bases
     ===================================================================== */
  const BINS = [['hc', '🛢️ Hydrocarbon'], ['ab', '🐑 Absorption'], ['wm', '🧼 Water-miscible'], ['ws', '💧 Water-soluble']];
  const ITEMS = [
    ['White soft paraffin', 'hc', 'بارافين · شريحة 348.'], ['Hard paraffin', 'hc', 'بيتصهر 47–65 °C وبيقوّي القوام · شريحة 349.'], ['Liquid paraffin', 'hc', 'mineral oil مع الـ soft paraffin · شريحة 350.'],
    ['Microcrystalline wax', 'hc', 'بيقلل bleeding الـ liquid paraffin · شريحة 350.'], ['Lanolin (wool fat)', 'ab', 'sterol emulsifier بالـ non-emulsified absorption bases · شريحة 353.'],
    ['Hydrous lanolin', 'ab', 'lanolin + 25–30% ماء → w/o absorption base · شريحة 354.'], ['Wool alcohols ointment', 'ab', 'sterol emulsifier · شريحة 353.'], ['Oily Cream BP', 'ab', 'w/o emulsion ointment · شريحة 354.'],
    ['Emulsifying ointment BP', 'wm', 'liquid paraffin + soft paraffin + emulsifying wax 30% · شريحة 356.'], ['Cetrimide emulsifying ointment', 'wm', 'فيه cationic emulsifying wax · شرائح 356–357.'],
    ['Cetomacrogol emulsifying ointment', 'wm', 'فيه non-ionic emulsifying wax · شرائح 356–357.'], ['PEG 400 + PEG 4000 (60:40)', 'ws', 'PEGs بس → water-soluble · شريحة 359.'], ['Macrogol (PEG) ointment', 'ws', 'كله PEG، ما بيتحمل ماء أكثر من 5% · شرائح 359–360.']
  ];
  const sort = {
    id: 'sort', ic: '🧴', t: 'فرز القواعد', sub: 'كل مادة أو مرهم: ودّيه لنوع القاعدة الصح من الأربعة (Hydrocarbon, Absorption, Water-miscible, Water-soluble).',
    start() { this.s = { list: shuffle(ITEMS).slice(0, 10), i: 0, pts: 0, pickBin: null }; },
    render() {
      const s = this.s, it = s.list[s.i];
      if (!it) return this.end();
      const done = s.pickBin != null;
      const bins = BINS.map(([k, n]) => `<button type="button" class="pdl-bin${done ? (k === it[1] ? ' ok' : k === s.pickBin ? ' no' : '') : ''}" data-lab="bin:${k}" ${done ? 'disabled' : ''}><bdi dir="ltr">${n}</bdi></button>`).join('');
      return `<div class="pdl-head"><b class="grow">🧴 ${s.i + 1}/${s.list.length}</b><span class="pdq-chip">⭐ ${s.pts}</span></div>
        <div class="pdl-card"><div class="pdl-item">${E(it[0])}</div></div><div class="pdl-bins">${bins}</div>
        ${done ? `<div class="pdl-fb" dir="rtl"><p class="${s.pickBin === it[1] ? 'pdl-good' : 'pdl-bad'}">${s.pickBin === it[1] ? '✅ صح!' : `❌ هاي ${BINS.find((b) => b[0] === it[1])[1]}`}</p><p>${L(it[2])}</p></div>
        <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="onext">${s.i + 1 < s.list.length ? 'الجاي ←' : 'النتيجة ←'}</button></div>` : ''}`;
    },
    click(a, b) {
      const s = this.s, it = s.list[s.i];
      if (a === 'bin' && s.pickBin == null) { s.pickBin = b; if (b === it[1]) s.pts++; return true; }
      if (a === 'onext') { s.i++; s.pickBin = null; return true; }
      return false;
    },
    end() {
      const s = this.s, pct = Math.round((s.pts / s.list.length) * 100); saveBest('sort', pct);
      return result('🧴 فرز القواعد', pct, `${s.pts}/${s.list.length}`, pct >= 90 ? 'بتعرف القواعد الأربعة زي اسمك!' : 'من الأدهن للأنظف: Hydrocarbon ← Absorption ← Water-miscible ← Water-soluble (PEG).');
    }
  };

  /* ---------- shell ---------- */
  const FORMS = window.pdForms ? window.pdForms.game(1) : null;   // «المجسمات 3D» (ceutics-forms.js, 2026-12-04)
  const GAMES = [FORMS, pharm, fix, hlb, supp, stokes, detect, sort].filter(Boolean);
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
    if (window.pdForms) window.pdForms.attach(host, H);   // mounts or closes the 3D viewer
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
  window.PD_CEU_LAB = {
    mount(el, helpers) {
      H = Object.assign(H, helpers || {});
      host = el;
      el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('keydown', onKey);
      if (helpers && helpers.form && FORMS) { cur = FORMS; FORMS.start(helpers.form); }   // «🧊 شوفه 3D» from a chapter
      draw();
    },
    back() { if (cur && host && host.isConnected) { cur = null; draw(); return true; } return false; }
  };
})();
