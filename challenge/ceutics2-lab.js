/* PharmaDuck — الصيدلانيات (2): «تدريبات» tab — window.PD_CEU2_LAB (2026-12-03). Same shell as ceutics-lab.js (part 1);
   ceutics2.js calls PD_CEU2_LAB.mount(element, helpers) and PD_CEU2_LAB.back(). Games, all from the Pharmaceutics II slides:
   pharm   صيدلية البطة — nebuliser, MDI, IV, oily IM depot, eye, nose, ear, effervescent, enteric and soft-gel cases
   fix     شو صار بالمنتج؟ — tablet defects, coating problems, hypotonic IV, pyrogens, MDI caking, pilocarpine at pH 6.8
   lung    وين بتوصل؟ — aerodynamic diameter sums and deposition site (slides 27, 37)
   steril  كيف بنعقّمه؟ · enteric وين بيذوب الغلاف؟ · routes أي طريق حقن؟ · excip شو دوره بالقرص؟ (sorting games)
   Buttons carry data-lab only. Best scores: localStorage pdu2_lab. */
(() => {
  if (window.PD_CEU2_LAB) return;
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
  let best = S.get('pdu2_lab', {});
  const saveBest = (id, pct) => { if (!(best[id] >= pct)) { best[id] = pct; S.set('pdu2_lab', best); } };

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
     1. صيدلية البطة (2) — choose the dosage form, then the excipients
     ===================================================================== */
  const EX = {
    wfi: 'Water for Injections', pw: 'Purified water', tap: 'Tap water', nacl: 'Sodium chloride (tonicity)', citr: 'Citrate / phosphate buffer',
    meta: 'Sodium metabisulphite', parab: 'Methyl/propyl parabens', bkc: 'Benzalkonium chloride', thim: 'Thimerosal', chlorob: 'Chlorobutanol',
    pg: 'Propylene glycol', eth: 'Ethanol (high)', tw80: 'Polysorbate 80', span85: 'Sorbitan trioleate', oleic: 'Oleic acid', hfa: 'HFA propellant',
    lact: 'Lactose carrier (30–60 µm)', sesame: 'Sesame oil', mineral: 'Mineral oil', benzbz: 'Benzyl benzoate', alst: 'Aluminium stearate', pvp: 'PVP',
    hpmc: 'Hypromellose (HPMC)', mc: 'Methylcellulose', glyc: 'Glycerol', bht: 'BHT', citac: 'Citric acid', nahco3: 'Sodium bicarbonate', sacch: 'Saccharin sodium',
    peg6000: 'PEG 6000 (soluble lubricant)', mgst: 'Magnesium stearate', foil: 'Aluminium foil packaging', cap: 'Cellulose acetate phthalate', e100: 'Eudragit E100',
    l100: 'Eudragit L100', s100: 'Eudragit S100', mcc: 'MCC', crosc: 'Croscarmellose sodium', csd: 'Colloidal silicon dioxide', gel: 'Gelatin', glycp: 'Glycerol (plasticiser)',
    soy: 'Soybean oil fill', water: 'Water fill', selfem: 'Oil + Tween (self-emulsifying)', phenol: 'Phenol', bzalc: 'Benzyl alcohol 0.9%', n2: 'Nitrogen flush'
  };
  const CASES = [
    { t: 'محلول nebuliser لنوبة ربو حادة',
      rx: 'طفل بنوبة **ربو حادة** بالطوارئ وما بيقدر يستعمل بخاخ. بدنا **محلول للـ nebuliser** single-dose.',
      forms: [['neb', 'Sterile nebuliser solution (single-dose vials)'], ['mdi', 'Metered-dose inhaler'], ['dpi', 'Dry-powder inhaler'], ['syr', 'Oral syrup']], form: 'neb',
      formWhy: 'الـ nebuliser للحالات الحادة وللي ما بيقدر يستعمل غيره · شريحة 50.',
      items: ['wfi', 'tap', 'citr', 'nacl', 'meta', 'bkc', 'pg', 'eth'],
      need: [['wfi'], ['citr'], ['nacl']],
      bad: { tap: 'المحاليل sterile والـ vehicle هو water for injections · شريحة 51.', meta: 'الـ sulphites ممكن تعمل bronchospasm · شريحة 54.', bkc: 'single-dose vials ما بدها preservatives · شريحة 54.', eth: 'الكحول العالي سام للمجاري التنفسية؛ الـ co-solvent بتركيز آمن بس · شريحة 52.' },
      why: { wfi: 'المحاليل sterile · شريحة 51.', citr: 'pH > 5 لتجنب الـ bronchoconstriction · شريحة 51.', nacl: 'iso-osmotic · شريحة 53.', pg: 'co-solvent بتركيز غير سام · شريحة 52.' } },
    { t: 'بخاخ MDI لـ salbutamol',
      rx: 'بخاخ **MDI** فيه الدواء **كمعلّق** بالـ propellant، وبدنا الحبيبات توصل للـ bronchioles.',
      forms: [['mdi', 'Suspension MDI'], ['sol', 'Ethanol solution MDI'], ['neb', 'Nebuliser solution'], ['tab', 'Tablet']], form: 'mdi',
      formWhy: 'الأشيع بالـ MDI إن الدواء معلّق؛ والإيثانول بيبطئ تبخر القطرات · شرائح 31، 40.',
      items: ['hfa', 'span85', 'oleic', 'tw80', 'eth', 'mc', 'lact'],
      need: [['hfa'], ['span85', 'oleic']],
      bad: { tw80: 'HLB عالي؛ بالـ MDI بنستعمل surfactants **منخفضة HLB** · شريحة 38.', eth: 'بيبطئ التبخر فبيغيّر مكان الترسّب · شريحة 40.', mc: 'ما بنزيد اللزوجة بالـ MDI · شريحة 39.', lact: 'الـ lactose carrier للـ DPI مش للـ MDI · شريحة 48.' },
      why: { hfa: 'propellant: ضغط وتبخر سريع · شرائح 31، 35.', span85: 'surfactant منخفض HLB بيثبت المعلّق · شريحة 39.', oleic: 'surfactant منخفض HLB · شريحة 39.' } },
    { t: 'حقنة IV لدواء قليل الذوبان شوي',
      rx: 'دواء **ذوبانه متوسط** بالماء وبدنا **حقنة IV** للطوارئ، وبيتأكسد بسهولة.',
      forms: [['ivsol', 'Aqueous IV solution with co-solvent'], ['susp', 'Aqueous suspension IV'], ['oil', 'Oily solution IV'], ['emul', 'w/o emulsion IV']], form: 'ivsol',
      formWhy: 'الـ IV لازم محلول مائي ما بيترسب؛ المعلّقات والزيوت IM/SC بس · شريحة 82؛ والذوبان المتوسط → co-solvents · شريحة 80.',
      items: ['wfi', 'pg', 'nacl', 'citr', 'meta', 'n2', 'sesame', 'alst', 'tap'],
      need: [['wfi'], ['pg'], ['nacl'], ['citr'], ['meta', 'n2']],
      bad: { sesame: 'الزيت ما بينعطى IV · شريحة 82.', alst: 'للمعلّقات الزيتية · شريحة 111.', tap: 'لازم WFI · شريحة 94.' },
      why: { wfi: 'الـ vehicle الرئيسي · شريحة 94.', pg: 'co-solvent (سميته أعلى IV فبتركيز محسوب) · شرائح 101–102.', nacl: 'الـ IV ما لازم يكون hypotonic · شريحة 118.', citr: 'buffer للذوبان والثبات · شريحة 107.', meta: 'reducing antioxidant · شريحة 119.', n2: 'بيطرد الأكسجين من الفراغ · شريحة 120.' } },
    { t: 'حقنة هرمون long-acting بالعضل',
      rx: 'هرمون **lipophilic** بدنا مفعوله يطول **أسابيع**، بحقنة **IM**.',
      forms: [['oilsusp', 'Oil-based IM suspension / solution'], ['ivsol', 'Aqueous IV solution'], ['id', 'Intradermal injection'], ['sc1l', '1 L SC infusion']], form: 'oilsusp',
      formWhy: 'الزيت والمعلّق أبطأ امتصاصاً فبيطوّلوا التأثير IM/SC · شرائح 84–85، 91.',
      items: ['sesame', 'benzbz', 'alst', 'mineral', 'parab', 'wfi'],
      need: [['sesame'], ['benzbz'], ['alst']],
      bad: { mineral: 'الزيوت لازم تخلو من mineral oil و paraffin · شريحة 99.', parab: 'المنتجات الزيتية ما بدها preservative (low water activity) · شريحة 115.' },
      why: { sesame: 'الزيت المفضّل لأنه أثبت · شريحة 99.', benzbz: 'بيزيد ذوبان الدواء بالزيت · شريحة 100.', alst: 'بيزيد اللزوجة ويثبت المعلّق الزيتي · شريحة 111.' } },
    { t: 'قطرة عين multidose لمضاد حيوي',
      rx: 'قطرة **عين** لعدوى، **multidose**، وبدنا تضل على العين أطول.',
      forms: [['eyesol', 'Sterile aqueous eye drops'], ['nasal', 'Nasal spray'], ['oil', 'Oily ear drops'], ['ivsol', 'IV injection']], form: 'eyesol',
      formWhy: 'أغلب أشكال العين محاليل مائية sterile · شرائح 144، 161.',
      items: ['pw', 'hpmc', 'bkc', 'parab', 'phenol', 'tap', 'nacl', 'citr'],
      need: [['pw'], ['hpmc'], ['bkc', 'parab']],
      bad: { phenol: 'مش من preservatives العين بالشرائح.', tap: 'لازم purified water ومعقّم.' },
      why: { pw: 'Purified Water USP؛ الـ WFI مش شرط · شريحة 161.', hpmc: 'بيطوّل بقاء القطرة · شرائح 162–163.', bkc: 'multidose فبدها preservative · شريحة 164.', parab: '0.2% · شريحة 165.', nacl: 'tonicity بين 0.7–1.5% NaCl · شريحة 150.', citr: 'ضبط الـ pH للثبات والامتصاص · شرائح 157، 160.' } },
    { t: 'بخاخ أنف للاحتقان',
      rx: 'بخاخ **أنف** للاحتقان، multidose، والدواء (adrenaline-like) **بيتأكسد**.',
      forms: [['nasal', 'Aqueous nasal spray'], ['oilnasal', 'Oily nasal drops'], ['eye', 'Eye drops'], ['tab', 'Tablet']], form: 'nasal',
      formWhy: 'الأنف مائي بس؛ الزيت بيعطّل الـ cilia · شرائح 177، 180.',
      items: ['pw', 'citr', 'nacl', 'glyc', 'bkc', 'meta', 'mineral', 'bht'],
      need: [['pw'], ['citr'], ['nacl'], ['bkc'], ['meta']],
      bad: { mineral: 'non-aqueous بيعطّل الـ cilia · شريحة 180.', bht: 'بنفضّل antioxidants مائية · شريحة 184.' },
      why: { pw: 'الـ vehicle · شريحة 180.', citr: 'pH 5.5–6.5 · شريحة 179.', nacl: 'isotonic للـ cilia · شريحة 180.', glyc: 'humectant بيقلل التهيّج · شريحة 180.', bkc: 'multidose · شريحة 183.', meta: 'antioxidant مائي · شريحة 184.' } },
    { t: 'قطرة أذن لإزالة الشمع',
      rx: 'مريض عنده **شمع متراكم** بالأذن وبدنا قطرة **تطرّيه وتذوّبه**.',
      forms: [['oilotic', 'Non-aqueous (oil) ear drops'], ['aqotic', 'Aqueous ear drops'], ['eye', 'Sterile eye drops'], ['nasal', 'Nasal spray']], form: 'oilotic',
      formWhy: 'الـ vehicles غير المائية lipophilic بتذوّب الشمع · شريحة 189.',
      items: ['mineral', 'sesame', 'glyc', 'pw', 'bkc', 'bht'],
      need: [['mineral', 'sesame']],
      bad: { pw: 'المائي ما بيذوّب الشمع.', bkc: 'الماء قليل فما بدها preservative · شريحة 190.' },
      why: { mineral: 'mineral oil (liquid paraffin) · شريحة 189.', sesame: 'زيت نباتي (مثل arachis) · شريحة 189.', glyc: 'glycol vehicle ولزج لحاله · شرائح 189، 191.', bht: 'antioxidant حسب ذوبان التركيبة · شريحة 192.' } },
    { t: 'قرص فوّار لمسكّن',
      rx: 'مريض كبير بالعمر **ما بيقدر يبلع** وبدنا امتصاص **أسرع** من القرص العادي.',
      forms: [['eff', 'Effervescent tablet'], ['ent', 'Enteric-coated tablet'], ['chew', 'Chewable tablet (bitter drug)'], ['vag', 'Vaginal tablet']], form: 'eff',
      formWhy: 'الفوّار أسرع امتصاصاً وبيحل مشكلة البلع · شرائح 215، 225.',
      items: ['citac', 'nahco3', 'sacch', 'peg6000', 'mgst', 'foil', 'cap'],
      need: [['citac'], ['nahco3'], ['peg6000'], ['foil'], ['sacch']],
      bad: { mgst: 'lubricant غير ذائب بيترك طبقة بالماء؛ بالفوّار بنفضّل الذائب (PEG) · شريحة 236.', cap: 'enteric ما إله دور بقرص بيذوب بكاسة ماء.' },
      why: { citac: 'الحمض العضوي · شريحة 213.', nahco3: 'بيعمل CO₂ مع الحمض · شريحة 213.', peg6000: 'lubricant ذائب · شريحة 236.', foil: 'تغليف ضد الرطوبة · شريحة 215.', sacch: 'للطعم والقبول · شريحة 241.' } },
    { t: 'قرص NSAID بيهيّج المعدة',
      rx: 'NSAID **بيهيّج المعدة**، وبدنا يذوب **بالأمعاء الدقيقة**.',
      forms: [['ent', 'Enteric-coated tablet'], ['film', 'HPMC film-coated tablet'], ['chew', 'Chewable tablet'], ['eff', 'Effervescent tablet']], form: 'ent',
      formWhy: 'الـ enteric ما بيذوب بحمض المعدة · شريحة 204.',
      items: ['cap', 'l100', 'e100', 's100', 'mcc', 'crosc', 'mgst', 'csd'],
      need: [['cap', 'l100'], ['mcc'], ['crosc'], ['mgst'], ['csd']],
      bad: { e100: 'بيذوب بالمعدة · شريحة 208.', s100: 'بيذوب على pH 7 فبيوصل للقولون مش الأمعاء الدقيقة · شريحة 211.' },
      why: { cap: 'enteric (pH > 6) · شريحة 205.', l100: 'enteric من pH 5.5 · شريحة 206.', mcc: 'diluent/binder · شريحة 230.', crosc: 'disintegrant · شريحة 234.', mgst: 'lubricant · شريحة 236.', csd: 'glidant · شريحة 238.' } },
    { t: 'كبسولة طرية لدواء زيتي قليل الذوبان',
      rx: 'دواء **lipophilic** قليل الذوبان بالماء وبدنا **Cmax أعلى** من القرص.',
      forms: [['sgc', 'Soft gelatin capsule (liquid fill)'], ['hgc', 'Hard capsule with dry powder'], ['tab', 'Conventional tablet'], ['eff', 'Effervescent tablet']], form: 'sgc',
      formWhy: 'الطرية بسائل بتعطي Cmax أعلى وbioavailability أحسن · شرائح 302، 311.',
      items: ['gel', 'glycp', 'soy', 'selfem', 'water', 'mgst'],
      need: [['gel'], ['glycp'], ['soy', 'selfem']],
      bad: { water: 'الماء بيضر ثبات الغلاف · شريحة 318.', mgst: 'lubricant للبودرة، مش للتعبئة السائلة.' },
      why: { gel: 'الغلاف · شريحة 315.', glycp: 'plasticiser بيعطي المرونة · شريحة 315.', soy: 'lipophilic fill · شريحة 316.', selfem: 'self-emulsifying بيحسّن الذوبان · شريحة 316.' } }
  ];

  /* =====================================================================
     2. شو صار بالمنتج؟ (2) — tablets, coatings, injections, inhalers
     ===================================================================== */
  const FIX = [
    { sc: '🕳️', t: 'أقراص فيتامين', d: 'الأقراص طالعة من المكبس وعلى سطحها **حفر صغيرة**، وجزء من البودرة لاصق على الـ punch.',
      p: ['Pitting', 'Capping', 'Lamination', 'Cracking of the coat'], pa: 0,
      f: ['More lubricant, adjust mixing, polish the punches', 'Remove the lubricant', 'Add more glidant only', 'Coat the tablets'], fa: 0,
      why: 'الـ pitting من قلة الـ lubricant أو punches خشنة · شريحة 278.' },
    { sc: '🎩', t: 'أقراص مسكّن', d: 'وقت الـ **ejection** الجزء **العلوي** من القرص بينفصل كطاقية.',
      p: ['Capping', 'Pitting', 'Mottling', 'Abrasion'], pa: 0,
      f: ['Strengthen the tablet (binder type/concentration), avoid excessive force', 'Increase compression force a lot', 'Remove the binder', 'Use cold air'], fa: 0,
      why: 'الـ capping من إجهاد وقت الإخراج؛ بنقوّي القرص، والضغط الزايد بيضعفه · شريحة 281.' },
    { sc: '🥞', t: 'أقراص مضاد حيوي', d: 'القرص بينفصل **لطبقات أفقية** من جوّا جسمه.',
      p: ['Lamination', 'Capping', 'Pitting', 'Rough coat'], pa: 0,
      f: ['Change binder type/concentration; check punch geometry', 'Add more lubricant', 'Use more colour', 'Store in foil'], fa: 0,
      why: 'الـ lamination كسر جوا جسم القرص · شريحة 281.' },
    { sc: '🎨', t: 'أقراص ملوّنة بالـ direct compression', d: 'الأقراص طلعت **مبقّعة (mottled)** واللون مش موزع.',
      p: ['Colour distributed poorly — direct compression is unsuitable for colourants', 'Pitting', 'Coating abrasion', 'Lamination'], pa: 0,
      f: ['Use wet granulation with a water-soluble colour in the granulating fluid', 'Increase compression', 'Use more glidant', 'Coat with Eudragit S100'], fa: 0,
      why: 'الـ DC ما بينفع مع الألوان، وبالـ wet بنحط اللون بسائل الـ granulation · شرائح 241، 268.' },
    { sc: '🫧', t: 'أقراص فوّارة بالمستودع', d: 'العلبة **كرتون عادي** والجو رطب؛ الأقراص صارت **تفور جوّا العلبة** قبل ما تنفتح.',
      p: ['Moisture started the acid–bicarbonate reaction', 'Capping', 'Polymorphism', 'Pitting'], pa: 0,
      f: ['Moisture-impermeable packaging (aluminium foil)', 'Store in a humid place', 'Add water to the formula', 'Use magnesium oxide as glidant'], fa: 0,
      why: 'الرطوبة بتشغّل التفاعل؛ لازم تغليف ضد الرطوبة · شريحة 215.' },
    { sc: '🔥', t: 'قرص NSAID مغلّف', d: 'القرص مغلّف بـ **Eudragit E100** وبس المريض ضل يشكي من **حرقة المعدة**.',
      p: ['E100 dissolves in the stomach, so it is not enteric', 'The coat is too thick', 'Capping', 'The drug is a solution'], pa: 0,
      f: ['Use an enteric polymer (CAP, HPMC succinate, Eudragit L100)', 'Use more E100', 'Use a sugar coat', 'Use ethylcellulose without plasticiser'], fa: 0,
      why: 'E100 film بيذوب بالمعدة؛ الـ enteric مثل CAP و L100 · شرائح 205–208.' },
    { sc: '🧱', t: 'أقراص Direct compression', d: 'الأقراص طرية كثير و**بتتكسر بالـ coating pan**.',
      p: ['DC tablets tend to be softer than wet-granulated ones', 'Too much lubricant only', 'Pitting', 'Polymorphism'], pa: 0,
      f: ['Use wet granulation for tablets that will be coated', 'Coat with cold air', 'Remove the binder', 'Increase the pan speed'], fa: 0,
      why: 'الـ wet بتعطي أقراص بتتحمل التغليف؛ الـ DC والـ dry أطرى · شرائح 249، 262، 268.' },
    { sc: '🌫️', t: 'تغليف بالـ pan', d: 'الغلاف طلع **خشن ومتشقق** واللون مختلف بين الأقراص.',
      p: ['Coating problems: rough surface, cracks, colour variation', 'Capping', 'Lamination', 'Pitting'], pa: 0,
      f: ['Adjust pan speed, airflow, air temperature and coating concentration (add plasticiser for cracks)', 'Use cold air', 'Increase tablet number only', 'Stop the drum'], fa: 0,
      why: 'التحكم بالـ pan: الدوران، الهوا وحرارته، والتركيز · شريحة 289؛ والمشاكل · شريحة 297؛ والـ plasticiser للمرونة · شريحة 208.' },
    { sc: '🩸', t: 'حقنة IV مخففة بالماء', d: 'حقنة **200 mosmol/L** انعطت IV بسرعة، والفحص بيّن **haemolysis**.',
      p: ['Hypotonic solution: red cells swell and burst', 'Hypertonic: crenation', 'Pyrogens', 'Oxidation'], pa: 0,
      f: ['Make it isotonic with NaCl or dextrose', 'Dilute more with water', 'Give it faster', 'Add a preservative'], fa: 0,
      why: 'الـ IV ما لازم يكون hypotonic · شرائح 117–118.' },
    { sc: '🌡️', t: 'دفعة حقن بعد الحقن', d: 'المرضى صار عندهم **حرارة** بعد حقنة رغم إنها معقّمة بالـ autoclave.',
      p: ['Pyrogens (heat-stable, water-soluble) were not removed', 'The solution was not sterile', 'The pH is 7', 'Too little viscosity'], pa: 0,
      f: ['Remove pyrogens from water by distillation or reverse osmosis; depyrogenate containers (250 °C)', 'Autoclave twice', 'Filter through 0.22 µm', 'Add bactericide'], fa: 0,
      why: 'الـ pyrogens thermostable وبتذوب بالماء فما بتنشال بالتسخين العادي أو الفلترة · شرائح 96–97.' },
    { sc: '💨', t: 'بخاخ MDI', d: 'بعد شهور، البخاخ صار **يسد** والجرعة **ما بتوصل للرئة** (بتنزل بالحلق).',
      p: ['Drug particles aggregated (caking) — larger effective size', 'The propellant is too volatile', 'The drug is too soluble in water', 'Pitting'], pa: 0,
      f: ['Add a low-HLB surfactant (sorbitan trioleate, oleic acid) and control particle size', 'Increase viscosity of the propellant', 'Add ethanol 40%', 'Use lactose carrier'], fa: 0,
      why: 'التجمّع بيكبّر الحبيبات وبيسد الفوهة؛ الحل surfactant منخفض HLB · شرائح 34، 38–39.' },
    { sc: '👁️', t: 'قطرة pilocarpine', d: 'القطرة مضبوطة على **pH 6.8** وانعقمت **بالـ autoclave**، وطلع الدواء **متكسّر**.',
      p: ['Pilocarpine degrades fast at pH 6.8 and high temperature', 'The bottle was not sterile', 'The viscosity was too high', 'BKC reacted with water'], pa: 0,
      f: ['At pH 6.8 use aseptic filtration (or a lower pH if autoclaving)', 'Autoclave longer', 'Use dry heat', 'Add more pilocarpine'], fa: 0,
      why: 'بـ pH 6.8 ممنوع التعقيم الحراري؛ aseptic filtration · شرائح 158–159.' }
  ];
  const sceneSvg = (k) => `<div style="font-size:64px;line-height:1.1" aria-hidden="true">${k}</div>`;

  /* =====================================================================
     3. وين بتوصل؟ — aerodynamic diameter and deposition
     ===================================================================== */
  function lungProblem() {
    const rho = pick([0.25, 0.5, 1, 1.5, 2, 4, 9]), d = pick([0.5, 1, 1.5, 2, 3, 4, 6, 8, 10]);
    const da = Math.sqrt(rho) * d;
    const zone = da < 1 ? 0 : da <= 5 ? 1 : 2;
    return { rho, d, da, zone };
  }
  const ZONES = ['أصغر من 1 µm — صغيرة كثير، كثير منها بيطلع مع الزفير (الأصغر بتترسب بالـ diffusion)', '1–5 µm — المجاري السفلى (bronchioles / alveoli)', 'أكبر من 5 µm — المجاري العليا والحلق'];
  const lung = {
    id: 'lung', ic: '🫁', t: 'وين بتوصل؟', sub: 'احسب الـ aerodynamic diameter للحبيبة من كثافتها وقطرها، وقرّر وين بتترسب بالمجاري التنفسية.',
    start() { this.s = { i: 0, n: 6, pts: 0, p: lungProblem(), done: false, val: '' }; },
    render() {
      const s = this.s, p = s.p;
      if (s.i >= s.n) return this.end();
      const opts = ZONES.map((z, i) => `<button type="button" class="pdq-opt${s.done ? (i === p.zone ? ' ok' : i === s.pz ? ' no' : '') : ''}" data-lab="lz:${i}" ${s.done ? 'disabled' : ''}><span class="k">${i + 1}</span><span dir="auto">${E(z)}</span></button>`).join('');
      return `<div class="pdl-head"><b class="grow">🫁 حبيبة ${s.i + 1}/${s.n}</b><span class="pdq-chip">⭐ ${s.pts}</span></div>
        <div class="pdl-sol" style="text-align:center">dₐ = √(ρ / ρ₀) × d      ρ₀ = 1 g/cm³</div>
        <div class="pdl-rx" dir="rtl">${L(`حبيبة دواء كثافتها **${p.rho} g/cm³** وقطرها **${p.d} µm**. احسب الـ aerodynamic diameter، ووين بتترسب؟`)}</div>
        <div class="pdl-row"><input class="pdl-in" id="pdlAns" inputmode="decimal" autocomplete="off" placeholder="dₐ (µm)" value="${E(s.val)}" ${s.done ? 'disabled' : ''} data-labin="ans"></div>
        <div class="pdl-opts">${opts}</div>
        ${s.done ? `<div class="pdl-fb" dir="rtl"><p class="${s.ok ? 'pdl-good' : 'pdl-warn'}">${s.okN ? '✅ الحساب صح' : `❌ الحساب: ${fmt(p.da)} µm`} · ${s.pz === p.zone ? '✅ المكان صح' : '❌ المكان'}</p><p>${L('الحبيبات اللي بتوصل للمجاري السفلى حجمها بين 1 و 5 µm · شريحة 37؛ والـ aerodynamic diameter · شريحة 27.')}</p></div>
        <div class="pdl-sol">dₐ = √(${p.rho} / 1) × ${p.d} = ${fmt(Math.sqrt(p.rho), 3)} × ${p.d} = ${fmt(p.da)} µm</div>
        <div class="pdq-actions" style="margin-top:0"><button type="button" class="pdq-btn pri" data-lab="lnext">${s.i + 1 < s.n ? 'الحبيبة الجاية ←' : 'النتيجة ←'}</button></div>` : ''}`;
    },
    input(k, v) { if (k === 'ans') this.s.val = v; return false; },
    click(a, b) {
      const s = this.s, p = s.p;
      if (a === 'lz' && !s.done) {
        const v = parseFloat(String(s.val).replace(',', '.').replace('٫', '.'));
        s.okN = isFinite(v) && Math.abs(v - p.da) <= Math.max(0.05, p.da * 0.02);
        s.pz = +b; s.done = true; s.ok = s.okN && s.pz === p.zone;
        s.pts += (s.okN ? 1 : 0) + (s.pz === p.zone ? 1 : 0); return true;
      }
      if (a === 'lnext') { s.i++; s.p = lungProblem(); s.done = false; s.val = ''; s.pz = null; return true; }
      return false;
    },
    end() {
      const s = this.s, max = s.n * 2, pct = Math.round((s.pts / max) * 100); saveBest('lung', pct);
      return result('🫁 وين بتوصل؟', pct, `${s.pts}/${max}`, pct >= 85 ? 'بتعرف وين كل حبيبة رايحة!' : 'اكتب الرقم أول، بعدين اختار المكان: 1–5 µm للمجاري السفلى.');
    }
  };

  /* =====================================================================
     4–7. sorting games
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
  const sterile = makeSort({
    id: 'steril', ic: '♨️', t: 'كيف بنعقّمه؟', sub: 'لكل مادة أو منتج: اختار طريقة التعقيم الصح من الخمسة.', ask: 'شو أنسب طريقة **تعقيم**؟',
    bins: [['moist', '💧 Moist heat (autoclave)'], ['dry', '🔥 Dry heat (oven)'], ['filt', '🧪 Filtration 0.22 µm'], ['rad', '☢️ Gamma radiation'], ['gas', '💨 Ethylene oxide gas']],
    items: [
      ['Aqueous solution of a heat-stable drug in sealed vials', 'moist', 'المحاليل المائية الثابتة = autoclave 121 °C · شرائح 124–125.'],
      ['Glass vials and dressings', 'moist', 'الـ moist heat للزجاج والضمادات والـ closures · شريحة 124.'],
      ['Sesame oil vehicle', 'dry', 'الزيوت ما بتنعقم بالـ moist heat · شرائح 127، 136.'],
      ['Glycerin and propylene glycol', 'dry', 'سوائل غير مائية · شريحة 127.'],
      ['Thermolabile aqueous antibiotic solution', 'filt', 'filtration للمحاليل اللي ما بتتحمل الحرارة · شريحة 129.'],
      ['Pilocarpine eye drops buffered to pH 6.8', 'filt', 'ممنوع حرارة؛ aseptic filtration · شريحة 159.'],
      ['Packaged catheters', 'gas', 'الغاز بيخترق التغليف · شريحة 132.'],
      ['Porous surgical blankets', 'gas', 'شريحة 132.'],
      ['Raw drug powder for an aseptically made product', 'rad', 'gamma 25–40 kGy للمواد الخام · شريحة 130.'],
      ['Heat-stable drug powder', 'dry', 'المواد الثابتة بالحرارة الجافة · شريحة 127.'],
      ['Oil-based suspension that withstands heat', 'dry', 'المعلّق الزيتي بالـ dry heat إذا بيتحمل · شريحة 139.'],
      ['Pyrogen removal from glass containers (250 °C, 30–45 min)', 'dry', 'depyrogenation بحرارة جافة عالية · شريحة 97.']
    ], win: 'خبير تعقيم!', tip: 'مائي ثابت → autoclave · زيت → dry heat · حساس للحرارة → فلتر 0.22 · أجهزة مغلّفة → gas.'
  });
  const enteric = makeSort({
    id: 'enteric', ic: '🧭', t: 'وين بيذوب الغلاف؟', sub: 'كل بوليمر تغليف: وين بيذوب بالجهاز الهضمي؟', ask: 'وين بيذوب هالغلاف (أو بيطلق الدواء)؟',
    bins: [['st', '🫃 المعدة'], ['si', '🌀 الأمعاء الدقيقة'], ['co', '🎯 القولون (pH > 7)'], ['no', '🧱 ما بيذوب — انتشار']],
    items: [
      ['Eudragit E100', 'st', 'film بيذوب بالمعدة · شريحة 208.'], ['HPMC film coat', 'st', 'بيذوب بالمعدة · شريحة 208.'], ['Hydroxypropylcellulose', 'st', 'شريحة 208.'],
      ['Eudragit L100', 'si', 'من pH 5.5 · شريحة 206.'], ['Cellulose acetate phthalate', 'si', 'pH > 6 · شريحة 205.'], ['HPMC succinate', 'si', 'بيذوب بالأمعاء · شريحة 205.'],
      ['Eudragit S100', 'co', 'من pH 7 → القولون · شرائح 206، 211.'], ['Ethylcellulose', 'no', 'غير ذائب بكل pH؛ الإطلاق بالانتشار · شرائح 209–210.'],
      ['Eudragit RS', 'no', 'غير ذائب، أقل نفاذية · شريحة 210.'], ['Eudragit RL', 'no', 'غير ذائب، أكثر نفاذية · شريحة 210.']
    ], win: 'خريطة الجهاز الهضمي بإيدك!', tip: 'E100 معدة · L100/CAP/HPMCS أمعاء · S100 قولون · Ethylcellulose/RS/RL ما بتذوب.'
  });
  const routes = makeSort({
    id: 'routes', ic: '💉', t: 'أي طريق حقن؟', sub: 'كل موقف: اختار طريق الحقن المناسب.', ask: 'شو **الطريق** المناسب؟',
    bins: [['iv', 'IV'], ['im', 'IM'], ['sc', 'SC'], ['id', 'Intradermal'], ['ia', 'Intra-arterial'], ['it', 'Intrathecal']],
    items: [
      ['Tuberculin skin test (0.1 mL)', 'id', 'للتشخيص · شريحة 65.'], ['Daily insulin', 'sc', 'طريق الإنسولين · شريحة 63.'], ['Total parenteral nutrition (2 L/day)', 'iv', 'large-volume infusion · شريحة 59.'],
      ['Oily long-acting hormone suspension', 'im', 'المعلّقات الزيتية IM/SC؛ وIM للـ controlled release · شرائح 61، 82.'], ['Radiopaque contrast to image the kidney', 'ia', 'شريحة 66.'],
      ['Antibiotic for meningitis directly into the CSF', 'it', 'شريحة 67.'], ['Very irritant drug that must be diluted fast', 'iv', 'الدم بيخفف المهيّج · شريحة 60.'],
      ['Anticancer drug at the highest concentration in one organ', 'ia', 'شريحة 66.'], ['Allergy skin test', 'id', 'شريحة 65.'], ['Electrolytes when no vein is reachable (hypodermoclysis)', 'sc', 'شريحة 63.'],
      ['Emergency drug needing 100% bioavailability now', 'iv', 'شريحة 59.'], ['3 mL vaccine into the deltoid', 'im', 'الحجم 1–3 mL · شريحة 61.']
    ], win: 'جاهز/ة للتمريض والصيدلة السريرية!', tip: 'IV سريع و100% · IM 1–3 mL · SC ~1 mL وإنسولين · ID 0.1 mL للتشخيص · IA للصور وللسرطان · IT للـ CSF.'
  });
  const excip = makeSort({
    id: 'excip', ic: '💊', t: 'شو دوره بالقرص؟', sub: 'كل سواغ: ودّيه لوظيفته بالقرص.', ask: 'شو **وظيفة** هالسواغ بالقرص؟',
    bins: [['dil', '⚖️ Diluent'], ['bind', '🧷 Binder'], ['dis', '💥 Disintegrant'], ['lub', '🧈 Lubricant'], ['gli', '🌊 Glidant'], ['ads', '🧽 Adsorbent']],
    items: [
      ['Lactose monohydrate', 'dil', 'شريحة 230.'], ['Dibasic calcium phosphate', 'dil', 'شريحة 230.'], ['Mannitol', 'dil', 'شريحة 230.'],
      ['Polyvinylpyrrolidone (PVP)', 'bind', 'شريحة 232.'], ['Acacia', 'bind', 'بيعطي أقراص قاسية · شريحة 232.'], ['Sucrose syrup 50–67%', 'bind', 'شريحة 232.'],
      ['Croscarmellose sodium', 'dis', 'شريحة 234.'], ['Sodium starch glycolate', 'dis', 'شريحة 234.'], ['Crospovidone', 'dis', 'شريحة 234.'],
      ['Magnesium stearate', 'lub', 'غير ذائب 0.25–0.5% · شريحة 236.'], ['PEG 6000', 'lub', 'ذائب، أضعف من Mg stearate · شريحة 236.'], ['Glyceryl behenate', 'lub', 'شريحة 236.'],
      ['Colloidal silicon dioxide', 'gli', '0.1–0.5% · شريحة 238.'], ['Talc', 'gli', '5–30% · شريحة 238.'], ['Magnesium oxide', 'ads', 'لإدخال سائل بالقرص · شريحة 240.'], ['Kaolin', 'ads', 'شريحة 240.']
    ], n: 12, win: 'بتعرف كل سواغ وشغلته!', tip: 'PVP binder · croscarmellose disintegrant · Mg stearate/PEG lubricant · SiO₂/talc glidant · MgO/kaolin adsorbent.'
  });

  const pharm = {
    id: 'pharm', ic: '🦆', t: 'صيدلية البطة', sub: 'nebuliser، حقن، قطرات عين وأنف وأذن، أقراص وكبسولات: اختار الشكل وركّب المكونات.',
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


  const fix = {
    id: 'fix', ic: '🚨', t: 'شو صار بالمنتج؟', sub: 'قرص أو حقنة أو بخاخ فيهم مشكلة: شخّصها واختار الحل الصح.',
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


  /* ---------- shell ---------- */
  const FORMS = window.pdForms ? window.pdForms.game(2) : null;   // «المجسمات 3D» (ceutics-forms.js, 2026-12-04)
  const GAMES = [FORMS, pharm, fix, lung, sterile, enteric, routes, excip].filter(Boolean);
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
  window.PD_CEU2_LAB = {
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
