/* مشهد «الـ cyanide» (2026-12-11), for tox-data.js (cyanide chapter):
   block — داخل الميتوكوندريا: سلسلة نقل الإلكترونات شغّالة والأكسجين آخر متلقٍّ، وبينتج ATP. بيجي الـ cyanide
           وبيرتبط بحديد الـ Fe³⁺ بـ cytochrome a/a3، فبتوقف الإلكترونات، بيوقف الـ ATP، الأكسجين بيضلّ
           بالدم (تشرين الدم الوريدي) والخلية بترجع للتنفّس اللاهوائي فبيتراكم حمض اللبن.
   anti  — الترياق بثلاث خطوات: الـ nitrite بتأكسد Hb-Fe²⁺ لـ methemoglobin، الـ methemoglobin بيسحب الـ cyanide من
           الـ cytochrome لأن ألفته أعلى، وبعدها الـ thiosulfate مع إنزيم rhodanase بتحوّله لـ thiocyanate بينطرح بالكلى.
   كل التفاصيل من شرائح 405–413. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const CX = [36, 68, 100, 132];                  // the four complexes along the inner membrane
  const MY = 72;                                  // inner membrane row

  const fresh = (key) => P.base({
    key, e: [], cn: [], blocked: 0, atp: 0, lact: 0, o2: [], hb: [], met: 0, pulled: 0, scn: [], step3: 0, drop: 0
  });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'block') {
      // electrons hop along the chain while it is open
      if (Math.random() < dt * 9) s.e.push({ i: 0, p: 0 });
      s.e.forEach((x) => {
        const stop = s.blocked ? 2 : 4;                       // cyanide blocks complex IV (cytochrome a/a3)
        if (x.i < stop) { x.p += dt * 1.6; if (x.p >= 1) { x.p = 0; x.i += 1; } } else x.stuck = 1;
        if (x.i >= 4) x.dead = 1;
      });
      s.e = s.e.filter((x) => !x.dead);
      if (!s.blocked) { s.atp = Math.min(1, s.atp + dt * 0.5); if (t > 4) s.blocked = 0; }
      if (t > 4 && s.cn.length < 3) s.cn.push({ x: P.rnd(150, 186), y: P.rnd(20, 60), tx: CX[3], ty: MY - 4 });
      s.cn.forEach((c) => { c.x += (c.tx - c.x) * dt * 1.4; c.y += (c.ty - c.y) * dt * 1.4; });
      if (t > 6.4) s.blocked = 1;
      if (s.blocked) { s.atp = Math.max(0, s.atp - dt * 0.45); s.lact = Math.min(1, s.lact + dt * 0.2); }
      // oxygen stays unused in the blood once the chain is blocked
      if (Math.random() < dt * 6) s.o2.push({ x: -4, y: P.rnd(104, 124), v: P.rnd(16, 26) });
      s.o2.forEach((o) => { o.x += o.v * dt; if (o.x > W + 4) o.dead = 1; });
      s.o2 = s.o2.filter((o) => !o.dead);
    } else {
      // the antidote package, in three reactions
      if (s.hb.length < 5) s.hb.push({ x: 24 + s.hb.length * 22, y: 104, met: 0, cn: 0 });
      if (t > 2) s.met = Math.min(1, s.met + dt * 0.45);
      s.hb.forEach((h, i) => { h.met = Math.max(0, Math.min(1, (s.met * 5) - i * 0.7)); });
      if (t > 6.5) s.pulled = Math.min(1, s.pulled + dt * 0.5);
      if (t > 10.5) { s.step3 = Math.min(1, s.step3 + dt * 0.45);
        if (Math.random() < dt * 4 && s.scn.length < 9) s.scn.push({ x: P.rnd(40, 120), y: 100, v: P.rnd(14, 22) }); }
      s.scn.forEach((x) => { x.y += x.v * dt; x.x += 6 * dt; });
      s.scn = s.scn.filter((x) => x.y < H + 4);
      if (t > 7.5) s.drop = Math.min(1, s.drop + dt * 0.5);
    }
  }

  function paintBlock(g, s) {
    P.stripes(g, 0, H, '#1a1033', '#241544', 6);
    // mitochondrion outline with cristae
    P.blob(g, 96, 56, 88, 44, '#4c1d95', '#2e1065', '#7c3aed');
    P.blob(g, 96, 56, 84, 40, '#3b0a6b', '#4c1d95');
    for (let i = 0; i < 4; i += 1) P.line(g, 26 + i * 40, 24, 36 + i * 40, 46, '#6d28d9', 2);
    // inner membrane and the four complexes
    P.membrane(g, MY, 14, 178, { head: '#c4b5fd', edge: '#4c1d95', tail: '#8b5cf6', gap: 8 });
    CX.forEach((x, i) => {
      const last = i === 3, off = last && s.blocked;
      P.cell(g, x - 10, MY - 14, 20, 24, off ? '#7f1d1d' : '#2563eb', off ? '#450a0a' : '#1e3a8a', off ? '#fca5a5' : '#93c5fd');
      if (last) { P.mol(g, x, MY - 2, off ? '#ef4444' : '#f59e0b', { r: 2 }); }   // the haem iron of cytochrome a/a3
    });
    // electrons hopping
    s.e.forEach((x) => { const a = CX[x.i], b = CX[Math.min(3, x.i + 1)];
      P.mol(g, a + (b - a) * x.p, MY - 20, x.stuck ? '#f87171' : '#fde047', { r: 1.5 }); });
    // cyanide molecules homing on complex IV
    s.cn.forEach((c) => { P.mol(g, c.x, c.y, '#22d3ee', { r: 2 }); });
    if (s.blocked) P.ring(g, CX[3], MY - 2, 8 + ((s.t * 8) % 4), 'rgba(239,68,68,.5)');
    // ATP meter
    P.rect(g, 14, 16, 36, 6, '#0f172a'); P.rect(g, 15, 17, Math.round(34 * s.atp), 4, '#22c55e');
    // lactic acid building up
    if (s.lact > 0) { P.rect(g, 142, 16, 36, 6, '#0f172a'); P.rect(g, 143, 17, Math.round(34 * s.lact), 4, '#f97316'); }
    // the blood below: oxygen that nobody uses
    P.vessel(g, 102, 126, s.t, { v: 20, n: 5, lumen: ['#9f1239', '#7f1d1d'] });
    s.o2.forEach((o) => P.mol(g, o.x, o.y, s.blocked ? '#60a5fa' : '#1d4ed8', { r: 1.5 }));
    if (s.blocked) P.glow(g, 96, 114, 40, '96,165,250', 0.22);
  }

  function paintAnti(g, s) {
    P.stripes(g, 0, H, '#0e1b2a', '#132536', 6);
    // top: the blocked cytochrome, still holding cyanide until it is pulled away
    P.cell(g, 86, 16, 24, 26, s.pulled > 0.8 ? '#2563eb' : '#7f1d1d', s.pulled > 0.8 ? '#1e3a8a' : '#450a0a', '#93c5fd');
    if (s.pulled < 0.9) P.mol(g, 98, 30 - s.pulled * 10, '#22d3ee', { r: 2 });
    if (s.pulled > 0.85) { P.glow(g, 98, 28, 16, '96,165,250', 0.4); }
    // the red cells, turning into methemoglobin as the nitrite acts
    s.hb.forEach((h) => {
      const c = P.mix('#ef4444', '#78350f', h.met);
      P.blob(g, h.x, h.y, 8, 7, c, '#450a0a', '#fca5a5');
      P.mol(g, h.x, h.y, h.met > 0.5 ? '#f59e0b' : '#b91c1c', { r: 1.5 });              // Fe²⁺ → Fe³⁺
      if (s.pulled > 0.3 && h.met > 0.5) P.mol(g, h.x + 4, h.y - 4, '#22d3ee', { r: 1.5 });
    });
    // nitrite arriving from the left
    if (s.t > 1.4 && s.t < 7) for (let i = 0; i < 3; i += 1) P.mol(g, 4 + ((s.t * 26 + i * 18) % 60), 92 + i * 5, '#a78bfa', { r: 2 });
    // the pull: cyanide travelling from the cytochrome down to methaemoglobin
    if (s.pulled > 0 && s.pulled < 1) P.line(g, 98, 40, 70, 100, 'rgba(34,211,238,.45)', 1);
    // thiosulfate + rhodanase → thiocyanate leaving in urine
    if (s.step3 > 0) {
      P.rect(g, 132, 86, 30, 14, '#1e293b'); P.brackets(g, 132, 86, 30, 14, '#94a3b8', 3);
      P.px(g, 136, 90, 22, 2, '#fbbf24');
      for (let i = 0; i < 3; i += 1) P.mol(g, 150 - i * 8, 78 - ((s.t * 14 + i * 9) % 20), '#fbbf24', { r: 2 });
    }
    s.scn.forEach((x) => P.mol(g, x.x, x.y, '#67e8f9', { r: 1.5 }));
    if (s.drop > 0) { P.blob(g, 170, 118, 10, 12, '#fde68a', '#92400e', '#fef3c7'); P.px(g, 166, 124, 8, 1, '#ca8a04'); }
  }

  function paint(g, s) { if (s.key === 'block') paintBlock(g, s); else paintAnti(g, s); }

  const tags = {
    mito: { ar: 'ميتوكوندريا', en: 'Mitochondrion', x: () => 40, y: () => 34, lx: 34, ly: 32 },
    chain: { ar: 'سلسلة نقل الإلكترونات', en: 'Electron transport chain', x: () => 68, y: () => MY - 14, lx: 34, ly: 92 },
    cyt: { ar: 'cytochrome a/a3', en: 'Complex IV, Fe³⁺', x: () => CX[3], y: () => MY - 2, lx: 158, ly: 72 },
    atp: { ar: 'إنتاج ATP', en: 'ATP production', x: () => 32, y: () => 19, lx: 34, ly: 12 },
    cn: { ar: 'الـ cyanide بيرتبط بالحديد', en: 'Cyanide binds the ferric iron', x: () => CX[3], y: () => MY - 2, lx: 158, ly: 52 },
    stop: { ar: 'الإلكترونات وقفت', en: 'Electron transport halted', x: () => 100, y: () => MY - 20, lx: 96, ly: 12 },
    lact: { ar: 'حماض لبني', en: 'Lactic acidosis', x: () => 160, y: () => 19, lx: 158, ly: 12 },
    o2: { ar: 'أكسجين ما حدا استعمله', en: 'Oxygen left unused', x: () => 96, y: () => 114, lx: 96, ly: 112 },
    hb: { ar: 'هيموغلوبين Fe²⁺', en: 'Haemoglobin Fe²⁺', x: () => 46, y: () => 104, lx: 34, ly: 112 },
    nit: { ar: 'الـ nitrite بتأكسده', en: 'Nitrite oxidises it', x: () => 30, y: () => 94, lx: 34, ly: 72 },
    met: { ar: 'methemoglobin Fe³⁺', en: 'Methaemoglobin Fe³⁺', x: () => 90, y: () => 104, lx: 96, ly: 92 },
    pull: { ar: 'ألفته أعلى فبيسحب الـ cyanide', en: 'Higher affinity pulls the cyanide', x: () => 84, y: () => 70, lx: 96, ly: 52 },
    free: { ar: 'الـ cytochrome تحرّر', en: 'Cytochrome freed', x: () => 98, y: () => 28, lx: 158, ly: 32 },
    thio: { ar: 'thiosulfate + rhodanase', en: 'Thiosulfate + rhodanase', x: () => 147, y: () => 92, lx: 96, ly: 72 },
    scn: { ar: 'thiocyanate بينطرح بالبول', en: 'Thiocyanate excreted in urine', x: () => 170, y: () => 118, lx: 158, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    block: { tab: ['الحجب', 'The block'], end: 15, ev: [
      cap(0, 'جوّا الميتوكوندريا: سلسلة نقل الإلكترونات شغّالة.', 'Inside the mitochondrion: the electron transport chain is running.'), [0.4, 'tag', 'mito'], [1.4, 'tag', 'chain'],
      cap(2.4, 'الأكسجين آخر متلقٍّ للإلكترونات، والنتيجة ATP.', 'Oxygen is the final electron acceptor — the result is ATP.'), [2.6, 'tag', 'atp'], [3.4, 'tag', 'cyt'],
      cap(4.4, 'بيجي الـ cyanide وبينجذب لحديد الـ Fe³⁺ بـ cytochrome a/a3.', 'Cyanide arrives and is attracted to the ferric iron of cytochrome a/a3.'), [4.8, 'tag', 'cn'],
      cap(6.8, 'بيرتبط، فبتوقف الإلكترونات وبيوقف إنتاج الـ ATP.', 'It binds: electron transport halts and ATP production stops.'), [7, 'tag', 'stop'],
      cap(9, 'الأكسجين موجود بالدم بس الخلية ما بتقدر تستعمله.', 'Oxygen is in the blood, but the cell cannot use it.'), [9.2, 'tag', 'o2'],
      cap(11, 'هاد اسمه histotoxic anoxia، والـ PO₂ الوريدي بيرتفع.', 'This is histotoxic anoxia; venous PO₂ rises.'),
      cap(12.8, 'الخلية بترجع للتنفّس اللاهوائي: حماض لبني شديد.', 'The cell reverts to anaerobic metabolism: severe lactic acidosis.'), [13, 'tag', 'lact']] },
    anti: { tab: ['الترياق', 'The antidote'], end: 16, ev: [
      cap(0, 'الـ cytochrome لسا محجوز بالـ cyanide، ولازم نفكّه بسرعة.', 'The cytochrome is still blocked by cyanide; it must be freed fast.'), [0.4, 'tag', 'cyt'], [1.2, 'tag', 'hb'],
      cap(2.2, 'الخطوة الأولى: nitrite الصوديوم أو استنشاق أميل nitrite.', 'Step one: sodium nitrite, or amyl nitrite by inhalation.'), [2.4, 'tag', 'nit'],
      cap(4.2, 'الـ nitrite بتأكسد Hb-Fe²⁺ لـ methemoglobin Fe³⁺.', 'Nitrite oxidises Hb-Fe²⁺ to methaemoglobin, Fe³⁺.'), [4.4, 'tag', 'met'],
      cap(6.6, 'ألفة الـ methemoglobin للـ cyanide أعلى من الـ cytochrome.', 'Methaemoglobin has a higher affinity for cyanide than the cytochrome.'), [6.8, 'tag', 'pull'],
      cap(8.4, 'فبينسحب الـ cyanide، والـ cytochrome بيرجع يشتغل.', 'The cyanide is pulled across and the cytochrome works again.'), [8.6, 'tag', 'free'],
      cap(10.6, 'بس الـ cyanomethemoglobin غير مستقر وعكوس.', 'But cyanomethaemoglobin is unstable and reversible.'), [10.8, 'tag', 'thio'],
      cap(12.4, 'فبنعطي thiosulfate فوراً: الـ rhodanase بيحوّله لـ thiocyanate.', 'So thiosulfate follows at once: rhodanase makes thiocyanate.'), [13.2, 'tag', 'scn'],
      cap(14.4, 'والـ thiocyanate غير سامّ وبينطرح بالكلى.', 'Thiocyanate is non-toxic and is excreted by the kidney.')] },
  };
  S.def('cyanide', { dive: 'body:heart', figure: true, title: 'الـ cyanide', W, H, order: ['block', 'anti'], scenes, tags, fresh, step, paint });
})();
