/* PharmaDuck — الصيدلانيات (3): «تدريبات» tab — window.PD_CEU3_LAB (2026-12-04). Same shell as ceutics2-lab.js (part 2),
   with the part-2 games replaced by eight sorting games built from the Pharmaceutics III slides:
   impel   أي مروحة؟ — the paddle / turbine / propeller numbers the exams keep asking for (slides 117–121)
   mixm    مبدأ خلط البودرة — diffusion vs convection vs pneumatic, and which blender belongs to each (134–157)
   dryer   أي مجفّف؟ — tray, vacuum, belt, fluidized bed and spray dryer (55–86)
   mill3   أي طاحونة؟ — hammer, cutting, runner, fluid energy, ball and coarse crushers (196–218)
   ster3   كيف بنعقّمه؟ — the five established methods and their mechanisms (233–257)
   interx  أي نوع تداخل؟ — physical / chemical / biopharmaceutical / excipient–excipient / package (35–50)
   ipqc3   اختبار لمين؟ — the semisolid tests against the parenteral ones (260–288)
   polyx   البوليمر والماء — soluble, hydrogel, hydrophobic and biodegradable (7–22)
   ceutics3.js calls PD_CEU3_LAB.mount(element, helpers) and PD_CEU3_LAB.back().
   Buttons carry data-lab only. Best scores: localStorage pdu3_lab. */
(() => {
  if (window.PD_CEU3_LAB) return;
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
  let best = S.get('pdu3_lab', {});
  const saveBest = (id, pct) => { if (!(best[id] >= pct)) { best[id] = pct; S.set('pdu3_lab', best); } };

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
  const dryer = makeSort({
    id: 'dryer', ic: '🌡', t: 'أي مجفّف؟', sub: 'لكل حالة أو وصف: اختار المجفّف المناسب من الخمسة.', ask: 'شو **المجفّف** المناسب؟',
    bins: [['tray', 'Tray dryer'], ['vac', 'Vacuum dryer'], ['belt', 'Belt dryer'], ['fluid', 'Fluidized bed'], ['spray', 'Spray dryer']],
    items: [
      ['A heat-sensitive drug that must reach a very low moisture content', 'vac', 'استعماله الأساسي: المواد الحسّاسة للحرارة، ولنسبة رطوبة واطية جداً · شرائح 59–60.'],
      ['Laboratory glassware and small batches of wet granules', 'tray', 'للمواد الحُبيبية وأدوات المختبر · شريحة 58.'],
      ['A liquid feed that must come out as a free-flowing fine powder', 'spray', 'الدخل محلول أو معلّق والخرج بودرة ناعمة · شريحة 74.'],
      ['Granules that need intensive, fast drying with each particle surrounded by air', 'fluid', 'تجفيف مكثّف وسريع · شريحة 68.'],
      ['Continuous drying with counter-current air on a moving band', 'belt', 'تدفّق مباشر أو معاكس · شريحة 64.'],
      ['A batch dryer that can recover the evaporated solvent', 'vac', 'بيقدر يسترجع المذيب، بس ما بيشتغل باستمرار · شريحة 60.'],
      ['Milk, citric acid, borax and gelatin on an industrial scale', 'spray', 'أمثلة الشريحة حرفياً · شريحة 86.'],
      ['A simple cheap dryer that may take 24 hours and varies by ±7 °C', 'tray', 'بسيط ورخيص بس بطيء والحرارة بتختلف · شريحة 58.'],
      ['The dryer whose medium transfers heat, moves the particles and carries the vapour', 'fluid', 'تلات وظائف لوسط التجفيف · شريحة 68.'],
      ['A dryer that needs a large floor area and has a high labour cost', 'tray', 'عيوبه: مساحة كبيرة وعمالة عالية لأنه batch · شريحة 58.'],
      ['The dryer that combines evaporation, crystallisation, drying and classification', 'spray', 'بيجمع الأربعة · شريحة 86.'],
      ['A continuous dryer that also allows a lower drying temperature', 'belt', 'تشغيل مستمرّ مع إمكانية تقليل الحرارة واسترجاع المذيب · شريحة 64.'],
      ['The dryer where particles rub together so a fine powder may form', 'fluid', 'الحبيبات بتحكّ ببعضها · شريحة 68.']
    ], n: 10, win: 'خبير تجفيف!', tip: 'حسّاس للحرارة → vacuum · سائل لبودرة → spray · تجفيف متجانس سريع → fluidized · مستمرّ → belt · بسيط وبطيء → tray.'
  });
  const mill3 = makeSort({
    id: 'mill3', ic: '🛠', t: 'أي طاحونة؟', sub: 'لكل مادة أو وصف: اختار جهاز تصغير الحجم الصح.', ask: 'شو **الجهاز** المناسب؟',
    bins: [['hammer', 'Hammer mill'], ['cut', 'Cutting mill'], ['runner', 'Edge/end runner'], ['fluid', 'Fluid energy mill'], ['ball', 'Ball mill'], ['coarse', 'Coarse crusher']],
    items: [
      ['Liquorice root and other fibrous material', 'cut', 'للمواد الليفية والرطبة والجافة · شريحة 208.'],
      ['Powder down to 30 µm with a relatively narrow size distribution', 'fluid', 'سريعة وكفؤة جداً · شريحة 213.'],
      ['A heat-labile drug that must not warm up during milling', 'fluid', 'تيار الهوا بيشيل الحرارة؛ والمطرقية عيبها تراكم الحرارة · شرائح 207, 213.'],
      ['The mill whose only advantage is a scraper fitted at the edge', 'runner', 'الميزة الوحيدة الكاشط · شريحة 208.'],
      ['A rotating disc, hammers, breaker plates and a screen', 'hammer', 'أجزاء الـ hammer mill · شريحة 200.'],
      ['A mill that may run batch, continuous, or continuous closed-circuit', 'ball', 'تلات أنواع · شريحة 218.'],
      ['The blake jaw and gyratory types, with no use in pharmacy', 'coarse', 'ما إلها تطبيقات بالصيدلة · شريحة 196.'],
      ['Easy to clean and needs little space, but its screen may clog', 'hammer', 'مزاياه وعيوبه · شريحة 207.'],
      ['Size reduction by cutting and shearing, never for hard abrasive solids', 'cut', 'العمليات: القطع والقصّ · شريحة 208.'],
      ['Size reduction by shearing and attrition, fed from the top or the side', 'runner', 'العمليات: القصّ والاحتكاك · شريحة 208.'],
      ['Powder drawn into the air stream by the vacuum at a venturi', 'fluid', 'الفنتوري بيعمل تفريغاً فبيسحب البودرة · شريحة 213.'],
      ['A fine crusher classified beside the fluid energy mill and the oscillating granulator', 'ball', 'تصنيف الـ fine crushers · شريحة 196.'],
      ['The rotary coal breaker and the Dodge crusher', 'coarse', 'كلها من الـ coarse crushers · شريحة 196.']
    ], n: 10, win: 'سيّد الطواحين!', tip: 'ليفي → cutting · حسّاس للحرارة وناعم جداً → fluid energy · وسيط عامّ → hammer · طواحين خشنة → مش للصيدلة.'
  });
  const impel = makeSort({
    id: 'impel', ic: '🌀', t: 'أي مروحة؟', sub: 'كل رقم أو خاصية: لمين من المراوح التلاتة؟ أرقام الامتحان كلها هون.', ask: 'هاد الوصف لأي **مروحة**؟',
    bins: [['paddle', 'Paddle'], ['turbine', 'Turbine'], ['prop', 'Propeller']],
    items: [
      ['20–120 revolutions per minute', 'paddle', 'المجداف أبطأهم · شريحة 117.'],
      ['110–200 revolutions per minute', 'turbine', 'سؤال امتحان متكرّر · شريحة 119.'],
      ['400–1750 revolutions per minute', 'prop', 'المروحة أسرعهم · شريحة 121.'],
      ['Shaft diameter 50–80% of the tank diameter', 'paddle', 'شريحة 117.'],
      ['Shaft diameter 30–50% of the inside diameter of the container', 'turbine', 'شريحة 119.'],
      ['Tangential and radial currents, with no axial current', 'paddle', 'شريحة 117.'],
      ['Axial and tangential currents', 'prop', 'شريحة 121.'],
      ['Effective for viscosities up to 100,000 centipoises', 'turbine', 'شريحة 119.'],
      ['Not used above 5000 centipoises because it lacks radial flow', 'prop', 'شريحة 121.'],
      ['Blades may be straight, curved, vertical or pitched at 45°', 'turbine', 'الأنصال المائلة من التوربين مش المروحة · شريحة 120.'],
      ['Blade width is one sixth to one tenth of its length', 'paddle', 'شريحة 117.'],
      ['Keeps heavy solid particles in suspension and mixes thin liquids fast', 'prop', 'شريحة 121.'],
      ['Aircraft and marine types', 'prop', 'شريحة 121.'],
      ['The gate type is used for viscous liquids', 'paddle', 'شريحة 118.'],
      ['Ineffective at suspending heavy solids, and capped at 1000 centipoises', 'paddle', 'عيوبه · شريحة 117.']
    ], n: 12, win: 'أرقام المراوح محفوظة!', tip: 'المجداف بطيء وبلا محوري · التوربين 110–200 ولحد 100,000 cP · المروحة 400–1750 ومحوري.'
  });
  const mixm = makeSort({
    id: 'mixm', ic: '🔄', t: 'مبدأ خلط البودرة', sub: 'كل خلّاط أو وصف: انتشار، حمل، ولا هوائي؟', ask: 'شو **مبدأ** الخلط هون؟',
    bins: [['diff', 'Diffusion · tumble'], ['conv', 'Convection'], ['pneu', 'Pneumatic']],
    items: [
      ['V-blender', 'diff', 'من خلّاطات الانتشار · شريحة 137.'], ['Double cone blender', 'diff', 'شريحة 137.'],
      ['Cube blender', 'diff', 'شريحة 137.'], ['Bin blender', 'diff', 'شريحة 137.'],
      ['Ribbon blender', 'conv', 'من خلّاطات الحمل · شريحة 143.'], ['Orbiting screw blender', 'conv', 'شريحة 143.'],
      ['Planetary blender', 'conv', 'شريحة 143.'], ['Forberg blender', 'conv', 'شريحة 143.'],
      ['Horizontal double arm blender', 'conv', 'شريحة 143.'],
      ['An air mix mixer with nozzles at the lower part', 'pneu', 'القوة الدافعة هوا مضغوط · شريحة 136.'],
      ['Particles reoriented by expansion of the powder bed with gas', 'pneu', 'تعريف المبدأ · شريحة 136.'],
      ['Particles reoriented as the bed expands inside a rotating container', 'diff', 'والحكّ بين الحبيبات بيقلّ · شريحة 134.'],
      ['A group of adjacent particles moved from one place to another by blades', 'conv', 'خلط عياني · شريحة 135.'],
      ['The subclasses differ only by vessel geometry and air nozzle type', 'pneu', 'ما انتحدّدت إلها أقسام فرعية · شريحة 157.'],
      ['The subclasses differ by geometric shape and the axis of rotation', 'diff', 'شريحة 137.']
    ], n: 12, win: 'بتعرف كل خلّاط ومبدأه!', tip: 'V ومخروط ومكعّب وbin → انتشار · ribbon وscrew وplanetary → حمل · بالهوا المضغوط → هوائي.'
  });
  const ster3 = makeSort({
    id: 'ster3', ic: '🔥', t: 'كيف بنعقّمه؟', sub: 'لكل منتج أو وصف آلية: اختار طريقة التعقيم من الخمسة المعتمدة.', ask: 'شو **طريقة التعقيم**؟',
    bins: [['moist', 'Moist heat'], ['dry', 'Dry heat'], ['filt', 'Filtration'], ['rad', 'Ionising radiation'], ['gas', 'Gas · ethylene oxide']],
    items: [
      ['An aqueous parenteral of a thermostable drug, sealed in vials', 'moist', 'التعقيم النهائي المثالي للمحاليل المائية · شريحة 236.'],
      ['A solution of a thermolabile therapeutic agent', 'filt', 'للمحاليل اللي ما بتتحمّل الحرارة · شريحة 248.'],
      ['Packaged catheters', 'gas', 'الغاز نفّاذ جداً فبيعقّم الأجهزة المعبّأة · شريحة 257.'],
      ['Porous surgical blankets', 'gas', 'شريحة 257.'],
      ['Excipients for a parenteral filled under aseptic conditions', 'rad', 'شريحة 253.'],
      ['Denaturation and coagulation of microbial proteins', 'moist', 'آلية الحرارة الرطبة · شريحة 234.'],
      ['Cellular dehydration followed by pyrolysis or oxidation', 'dry', 'آلية الحرارة الجافة · شريحة 242.'],
      ['Removing the organisms instead of destroying them', 'filt', 'شريحة 247.'],
      ['A dose of 25–40 kGy', 'rad', 'شريحة 253.'],
      ['Efficiency rises with moisture up to 60% at about 55 °C', 'gas', 'شريحة 256.'],
      ['20 minutes at 121 °C and 103.4 kPa', 'moist', 'وبـ 10 psi بتصير 30 دقيقة · شريحة 235.'],
      ['Materials that cannot be sterilised by moist heat, and are dried in an oven', 'dry', 'شريحة 243.'],
      ['The method needing specialist equipment, so it is expensive for routine use', 'rad', 'شريحة 253.'],
      ['The method after which a desorption period is needed because of toxicity', 'gas', 'شريحة 257.'],
      ['A 0.22 µm pore diameter that entraps bacteria and fungi', 'filt', 'شريحة 247.']
    ], n: 12, win: 'خبير تعقيم!', tip: 'مائي ثابت → autoclave · ما بيتحمّل الحرارة → فلتر 0.22 · أجهزة معبّأة → غاز · مواد خامّ → أشعة · ما بينفع رطب → فرن.'
  });
  const interx = makeSort({
    id: 'interx', ic: '🧩', t: 'أي نوع تداخل؟', sub: 'كل حالة: فيزيائي، كيميائي، بيوصيدلاني، سواغ مع سواغ، ولا مع العبوة؟', ask: 'شو **نوع التداخل**؟',
    bins: [['phys', 'دواء–سواغ فيزيائي'], ['chem', 'دواء–سواغ كيميائي'], ['bio', 'بيوصيدلاني'], ['exex', 'سواغ–سواغ'], ['pack', 'عبوة–سواغ']],
    items: [
      ['Tetracycline forms an insoluble complex with calcium carbonate', 'phys', 'complexation، ارتباط عكوس · شريحة 37.'],
      ['A solid dispersion of nifedipine in PEG improves dissolution', 'phys', 'تداخل فيزيائي مفيد · شريحة 38.'],
      ['A cyclodextrin inclusion complex raises the dissolution of a poorly soluble drug', 'phys', 'شريحة 37.'],
      ['An ester drug hydrolyses in the presence of moisture and alkali', 'chem', 'الحلمهة · شريحة 39.'],
      ['Oxidation, polymerisation and photolysis of the active ingredient', 'chem', 'أنواع التداخل الكيميائي · شريحة 39.'],
      ['Sorbitol speeds gastric emptying, so less metoprolol is absorbed', 'bio', 'بعد الإعطاء، فهو بيوصيدلاني · شريحة 42.'],
      ['Antacids raise gastric pH and the enteric coat breaks in the stomach', 'bio', 'شريحة 41.'],
      ['PEG 400 alters the absorption of ranitidine', 'bio', 'شريحة 42.'],
      ['Croscarmellose sodium loses disintegrant power beside sorbitol', 'exex', 'عدم توافق بين سواغين · شريحة 44.'],
      ['Gelatin film hardens in the presence of aldehydes', 'exex', 'شريحة 44.'],
      ['BHT changes colour and loses activity beside ionic salts', 'exex', 'شريحة 43.'],
      ['Alkali leaches out of the glass and the pH of the product shifts', 'pack', 'ارتشاح القلويات · شريحة 48.'],
      ['Phenyl mercuric acetate partitions into the rubber closure', 'pack', 'شريحة 50.'],
      ['Aluminium reacts with a fatty alcohol emulsifier to give a white crust', 'pack', 'شريحة 49.'],
      ['A capsule becomes soft and sticky after absorbing moisture through the plastic', 'pack', 'شريحة 48.']
    ], n: 12, win: 'بتفرز التداخلات زي الدكتور!', tip: 'بلا روابط جديدة → فيزيائي · حلمهة وأكسدة → كيميائي · بعد الإعطاء → بيوصيدلاني · سواغ ضد سواغ → excipient–excipient · حاوية أو سدادة → package.'
  });
  const ipqc3 = makeSort({
    id: 'ipqc3', ic: '🔬', t: 'اختبار لمين؟', sub: 'كل اختبار ضبط جودة: لأشباه الصلبة ولا للحقن؟', ask: 'هاد الاختبار **لأي شكل**؟',
    bins: [['semi', 'أشباه صلبة'], ['par', 'حقن']],
    items: [
      ['Spreadability on a 10 × 10 cm glass plate under a 2 kg weight', 'semi', 'والقياس بعد 30 دقيقة · شريحة 268.'],
      ['The leaker test with methylene blue under negative pressure', 'par', 'للأمبولات · شريحة 277.'],
      ['The pyrogen test in rabbits', 'par', 'حقن 1 مل بوريد الأذن · شريحة 285.'],
      ['Homogeneity: the absence of gritty particles on the skin', 'semi', 'شريحة 267.'],
      ['Viscosity with a Brookfield viscometer', 'semi', 'الدراسات الريولوجية · شريحة 267.'],
      ['Volume in container, using 5 units for injections under 3 mL', 'par', 'شريحة 281.'],
      ['Clarity: inspecting for visible particulate matter', 'par', 'شريحة 286.'],
      ['Centrifugation at 3750 rpm for 5 hours', 'semi', 'يعادل سنة من الجذب الأرضي · شريحة 270.'],
      ['The freeze-thaw cycle at 50 °C then -5 °C', 'semi', 'شريحة 270.'],
      ['Sterility by direct inoculation, 7 days at 30–35 °C', 'par', 'شريحة 282.'],
      ['Average filling weight of the tube', 'semi', 'شريحة 266.'],
      ['Counting particles with a Coulter counter', 'par', 'شريحة 287.'],
      ['In-vitro release through a dialysis membrane loaded with 2 g', 'semi', 'شريحة 269.'],
      ['Examination for P. aeruginosa and S. aureus', 'semi', 'المستحضرات اللي فيها ماء · شريحة 269.']
    ], n: 12, win: 'ضابط جودة معتمد!', tip: 'انتشار ولزوجة وتجانس ونبذ → أشباه صلبة · عقامة ومولّدات حرارية ورواء وتسريب وحجم → حقن.'
  });
  const polyx = makeSort({
    id: 'polyx', ic: '🧬', t: 'البوليمر والماء', sub: 'كل بوليمر: ذوّاب، بينتفخ بس، كاره للماء، ولا متحلّل حيوياً؟', ask: 'شو **صنف** هالبوليمر؟',
    bins: [['sol', 'ذوّاب بالماء'], ['hydro', 'Hydrogel'], ['insol', 'كاره للماء وغير متحلّل'], ['biod', 'متحلّل حيوياً']],
    items: [
      ['HPMC', 'sol', 'وزن جزيئي متوسط وغير متشابك · شريحة 9.'],
      ['PEG', 'sol', 'شريحة 9.'],
      ['Carbomer', 'sol', 'من البوليمرات الذوّابة بالماء · شريحة 12.'],
      ['Poly(HEMA)', 'hydro', 'بتنتفخ وما بتذوب · شريحة 8.'],
      ['Poly(methacrylic acid)', 'hydro', 'شريحة 8.'],
      ['Poly(acrylamide)', 'hydro', 'شريحة 8.'],
      ['Polyethylene-vinyl acetate', 'insol', 'خاملة وبتنطرح كما هي · شريحة 8.'],
      ['PVC', 'insol', 'شريحة 8.'],
      ['Silicones', 'insol', 'غير ذوّابة بالماء، فيها Si وO بالتناوب · شريحة 22.'],
      ['Ethyl cellulose', 'insol', 'من غير المتحلّلة حيوياً · شريحة 7.'],
      ['Polyacrylic acid', 'biod', 'بتختفي ببطء بتفاعل زي الحلمهة · شريحة 9.'],
      ['Polyglycolic acid', 'biod', 'شريحة 9.'],
      ['Collagen', 'biod', 'بروتين طبيعي ومتحلّل حيوياً · شريحة 7.'],
      ['Starch', 'biod', 'كربوهيدرات ومتحلّل حيوياً · شريحة 7.']
    ], n: 12, win: 'صنّفت البوليمرات كلها!', tip: 'HPMC وPEG بتذوب · poly(HEMA) بتنتفخ بس · PVC وsilicones كارهة للماء · polyglycolic وcollagen بتتحلّل.'
  });
  const GAMES = [impel, mixm, dryer, mill3, ster3, interx, ipqc3, polyx];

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
  window.PD_CEU3_LAB = {
    mount(el, helpers) {
      H = Object.assign(H, helpers || {});
      host = el;
      el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('keydown', onKey);
      draw();
    },
    back() { if (cur && host && host.isConnected) { cur = null; draw(); return true; } return false; }
  };
})();
