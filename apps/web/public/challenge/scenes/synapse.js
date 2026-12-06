/* مشهد «المشبك» (2026-12-05): نهاية العصب فوق، والفلحة بالنص، والخلية الهدف تحت بمستقبلاتها. مع كل سيالة بتنطلق
   حويصلات ناقل، والناقل بيرتبط بالمستقبلات وبيعطي إشارة، وبعدين بيروح:
   ach — الأسيتيل كولين بيكسّره إنزيم AChE بالفلحة. مثبط الإنزيم (neostigmine) بيخليه يتراكم؛ الأتروبين بيحجب المستقبل.
   ne  — النورأدرينالين بيرجع للنهاية بناقل إعادة القبط (NET). حاصر إعادة القبط (cocaine، TCA) بيخليه يتراكم؛
         حاصر بيتا بيحجب المستقبل.
   ssri — السيروتونين بيرجع بناقل SERT، والـ SSRI بيسكّره. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const TOP = 44, POST = 92;                   // bottom of the nerve ending · top of the target cell
  const RX = [44, 78, 112, 146];               // receptors on the target cell
  const EX = [60, 96, 130];                    // AChE in the cleft
  const TX = [30, 86, 160];                    // reuptake carriers on the nerve ending
  const KIND = {
    ach: { c: '#facc15', d: '#a16207', n: 'ACh' },
    ne: { c: '#fb7185', d: '#9f1239', n: 'NE' },
    ser: { c: '#a78bfa', d: '#5b21b6', n: '5-HT' },
  };
  const MODE = {
    achN: { k: 'ach', clear: 'enz' }, achI: { k: 'ach', clear: 'enz', enzOff: 1 }, achX: { k: 'ach', clear: 'enz', recOff: 1 },
    neN: { k: 'ne', clear: 'up' }, neI: { k: 'ne', clear: 'up', upOff: 1 }, neX: { k: 'ne', clear: 'up', recOff: 1 },
    serN: { k: 'ser', clear: 'up' }, serI: { k: 'ser', clear: 'up', upOff: 1 },
  };
  const fresh = (key) => P.base({ key, m: MODE[key], tx: [], bits: [], sig: [], rec: RX.map((x) => ({ x, on: 0, act: 0 })), next: 0.6, ap: 0, act: 0, fus: [] });
  function release(s) {
    s.ap = 1;
    [70, 100, 128].forEach((x, i) => P.later(s, 0.15 + i * 0.08, () => {
      s.fus.push({ x, life: 0 });
      for (let j = 0; j < 6; j += 1) s.tx.push({ x: x + P.rnd(-3, 3), y: TOP - 1, vx: P.rnd(-12, 12), vy: P.rnd(10, 22), b: null, life: 0 });
    }));
  }
  function step(s, dt) {
    const m = s.m;
    s.next -= dt; s.ap = Math.max(0, s.ap - dt * 1.5);
    if (s.next <= 0) { s.next = 2.6; release(s); }
    s.fus.forEach((f) => { f.life += dt; }); s.fus = s.fus.filter((f) => f.life < 0.5);
    s.tx.forEach((t) => {
      t.life += dt;
      if (t.b) {   // sitting on a receptor
        t.hold -= dt;
        if (t.hold <= 0) { t.b.on = 0; t.b = null; t.vy = -P.rnd(6, 12); t.vx = P.rnd(-10, 10); }
        return;
      }
      t.x += t.vx * dt; t.y += t.vy * dt; t.vx += P.rnd(-40, 40) * dt; t.vy += P.rnd(-30, 30) * dt;
      if (t.x < 6 || t.x > W - 6) t.vx = -t.vx;
      if (t.y < TOP + 1) { t.y = TOP + 1; t.vy = Math.abs(t.vy); }
      if (t.y > POST - 6) {
        const r = s.rec.find((q) => Math.abs(q.x - t.x) < 6);
        if (r && !r.on && !m.recOff && Math.random() < 0.7) { r.on = 1; t.b = r; t.x = r.x; t.y = POST - 5; t.hold = P.rnd(0.35, 0.6); return; }
        t.y = POST - 6; t.vy = -Math.abs(t.vy) * 0.8;
      }
      // taken away: split by the enzyme, or pulled back into the nerve ending
      if (m.clear === 'enz' && !m.enzOff) {
        const e = EX.find((x) => Math.abs(x - t.x) < 7 && Math.abs(t.y - (POST - 12)) < 6);
        if (e != null && Math.random() < dt * 14) { t.gone = 1; s.bits.push({ x: t.x, y: t.y, life: 0 }); }
      }
      if (m.clear === 'up' && !m.upOff) {
        const u = TX.find((x) => Math.abs(x - t.x) < 16 && t.y < TOP + 22);
        if (u != null && Math.random() < dt * 10) { t.gone = 1; s.bits.push({ x: u, y: TOP, back: 1, life: 0 }); }
      }
      if (t.life > 14) t.gone = 1;
    });
    // with the enzyme or carrier off, some still diffuses away slowly
    s.tx.forEach((t) => { if (!t.b && Math.random() < dt * (m.enzOff || m.upOff ? 0.05 : 0.12)) t.gone = 1; });
    s.tx = s.tx.filter((t) => !t.gone);
    s.bits.forEach((b) => { b.life += dt; if (b.back) b.y -= 14 * dt; });
    s.bits = s.bits.filter((b) => b.life < 0.7);
    s.rec.forEach((r) => {
      r.act += ((r.on ? 1 : 0) - r.act) * Math.min(1, dt * 8);
      if (r.act > 0.5 && Math.random() < dt * 12) s.sig.push({ x: r.x + P.rnd(-2, 2), y: POST + 8 });
    });
    s.sig.forEach((g) => { g.y += 22 * dt; }); s.sig = s.sig.filter((g) => g.y < H);
    s.act += (s.rec.reduce((a, r) => a + r.act, 0) / s.rec.length - s.act) * Math.min(1, dt * 2);
  }
  function paint(g, s) {
    const m = s.m, K = KIND[m.k];
    // the nerve ending
    P.stripes(g, 0, TOP, '#2b3a55', '#30405e', 6);
    for (let x = 0; x < W; x += 3) P.px(g, x, TOP - 2, 2, 2, s.ap > 0 ? '#ffe08a' : '#8ea0c4');
    [[60, 18], [90, 14], [120, 20], [75, 30], [105, 30], [140, 28]].forEach(([x, y], i) => { P.disc(g, x, y, 5, '#cbd5e1'); P.disc(g, x, y, 3, K.c); P.px(g, x - 2 + (i % 2), y - 1, 1, 1, K.d); });
    s.fus.forEach((f) => P.ring(g, f.x, TOP - 3, 3 + f.life * 8, 'rgba(255,255,255,.6)'));
    if (s.ap > 0) P.rect(g, 0, 0, W, 6, `rgba(255,224,138,${(s.ap * 0.5).toFixed(2)})`);
    // the cleft
    P.stripes(g, TOP, POST, '#0e2226', '#11292d', 6);
    // reuptake carriers
    if (m.clear === 'up') TX.forEach((x) => {
      P.cell(g, x - 6, TOP - 6, 5, 12, m.upOff ? '#6b7280' : '#34d399', '#064e3b'); P.cell(g, x + 1, TOP - 6, 5, 12, m.upOff ? '#6b7280' : '#34d399', '#064e3b');
      if (m.upOff) { P.line(g, x - 6, TOP - 6, x + 5, TOP + 5, '#ef4444', 2); P.line(g, x + 5, TOP - 6, x - 6, TOP + 5, '#ef4444', 2); }
    });
    // the enzyme in the cleft (a little pac-man)
    if (m.clear === 'enz') EX.forEach((x) => {
      const y = POST - 12, open = !m.enzOff && Math.floor(s.t * 4) % 2;
      P.blob(g, x, y, 4, 4, m.enzOff ? '#6b7280' : '#38bdf8', '#0c4a6e', '#e0f2fe'); if (open) { P.px(g, x + 1, y - 1, 4, 3, '#0e2226'); }
      if (m.enzOff) P.disc(g, x + 4, y - 3, 2, '#ef4444');   // the inhibitor sitting on it
    });
    // the target cell and its receptors
    P.stripes(g, POST, H, '#3a1630', '#44193a', 6);
    for (let x = 0; x < W; x += 3) P.px(g, x, POST, 2, 2, '#f2c6a0');
    s.rec.forEach((r) => {
      const c = r.act > 0.5 ? '#55e0c8' : '#5b6f9e';
      if (r.act > 0.5) P.rect(g, r.x - 7, POST - 6, 14, 16, 'rgba(85,224,200,.18)');
      P.rect(g, r.x - 5, POST - 4, 3, 10, c); P.rect(g, r.x + 2, POST - 4, 3, 10, c); P.rect(g, r.x - 5, POST + 5, 10, 3, c);
      if (m.recOff) { P.rect(g, r.x - 4, POST - 7, 8, 4, '#ef4444'); P.rect(g, r.x - 1, POST - 4, 2, 3, '#ef4444'); }
    });
    s.sig.forEach((q) => P.px(g, q.x, q.y, 1, 2, '#b9fff1'));
    s.tx.forEach((t) => P.rect(g, t.x - 1, t.y - 1, 3, 3, K.c));
    s.bits.forEach((b) => { if (b.back) P.px(g, b.x - 1, b.y, 2, 2, K.c); else { P.px(g, b.x - 2 - b.life * 6, b.y, 2, 2, '#fde68a'); P.px(g, b.x + 1 + b.life * 6, b.y + 1, 2, 2, '#fdba74'); } });
    // signal meter
    P.rect(g, W - 9, 52, 5, 34, 'rgba(0,0,0,.45)'); const h = Math.round(32 * Math.min(1, s.act * 1.6)); P.rect(g, W - 8, 85 - h, 3, h, '#55e0c8');
  }
  const tags = {
    end: { ar: 'نهاية العصب', en: 'Nerve ending', x: () => 30, y: () => 20, lx: 30, ly: 34 },
    tx: { ar: 'الناقل', en: 'Transmitter', x: (s) => (s.tx[0] ? s.tx[0].x : 96), y: (s) => (s.tx[0] ? s.tx[0].y : 60), lx: 150, ly: 66 },
    rec: { ar: 'المستقبل', en: 'Receptor', x: () => RX[1], y: () => POST + 2, lx: 70, ly: 124 },
    enz: { ar: 'إنزيم AChE', en: 'Acetylcholinesterase', x: () => EX[1], y: () => POST - 12, lx: 120, ly: 64 },
    up: { ar: 'ناقل إعادة القبط', en: 'Reuptake carrier', x: () => TX[2], y: () => TOP, lx: 140, ly: 72 },
    sig: { ar: 'الإشارة', en: 'Response', x: () => W - 6, y: () => 70, lx: 172, ly: 124 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    achN: { tab: ['الطبيعي', 'Normal'], end: 9, ev: [cap(0, 'مع السيالة، الحويصلات بتطلق الأسيتيل كولين بالفلحة.', 'Each impulse releases ACh into the cleft.'), [0.8, 'tag', 'tx'],
      cap(2.4, 'بيرتبط بالمستقبل لحظة فبتطلع إشارة.', 'It binds the receptor briefly → a response.'), [2.4, 'tag', 'rec'],
      cap(5, 'وإنزيم AChE بيكسّره بسرعة لكولين وأسيتات، فالإشارة قصيرة.', 'AChE splits it fast into choline + acetate → a short signal.'), [5, 'tag', 'enz']] },
    achI: { tab: ['مثبط الإنزيم', 'AChE inhibitor'], end: 10, ev: [cap(0, 'النيوستيغمين بيثبّط إنزيم AChE (والفسفور العضوي بثبّطه بشكل دائم).', 'Neostigmine inhibits AChE (organophosphates: irreversibly).'), [0.4, 'tag', 'enz'],
      cap(3.5, 'الأسيتيل كولين ما بيتكسّر، فبيتراكم وبيضل يرتبط.', 'ACh is not broken down → it builds up and keeps binding.'), [3.5, 'tag', 'tx'],
      cap(6.5, 'فالإشارة بتقوى وبتطوّل.', 'A stronger, longer cholinergic effect.'), [6.5, 'tag', 'sig']] },
    achX: { tab: ['الأتروبين', 'Atropine'], end: 9, ev: [cap(0, 'الأتروبين مضاد بيقعد على المستقبل المسكاريني.', 'Atropine sits on the muscarinic receptor.'), [0.4, 'tag', 'rec'],
      cap(3.2, 'الأسيتيل كولين بيوصل، بس ما بيلاقي مكان يرتبط فيه.', 'ACh arrives but cannot bind.'), [3.2, 'tag', 'tx'],
      cap(6, 'فما في إشارة، والإنزيم بيكسّره عادي.', 'No response; AChE still clears it.'), [6, 'tag', 'sig']] },
    neN: { tab: ['النورأدرينالين', 'Noradrenaline'], end: 9, ev: [cap(0, 'النهاية الودّية بتطلق النورأدرينالين.', 'The sympathetic ending releases noradrenaline.'), [0.8, 'tag', 'tx'],
      cap(2.4, 'بيرتبط بمستقبلات ألفا وبيتا فبتطلع إشارة.', 'It binds α and β receptors → a response.'), [2.4, 'tag', 'rec'],
      cap(5, 'ومعظمه بيرجع للنهاية بناقل إعادة القبط (NET).', 'Most is taken back up into the ending (NET, uptake-1).'), [5, 'tag', 'up']] },
    neI: { tab: ['حاصر إعادة القبط', 'Reuptake blocker'], end: 10, ev: [cap(0, 'الكوكايين ومضادات الاكتئاب ثلاثية الحلقات بيسكّروا ناقل إعادة القبط.', 'Cocaine and TCAs block the reuptake carrier.'), [0.4, 'tag', 'up'],
      cap(3.5, 'النورأدرينالين بيضل بالفلحة وبيتراكم.', 'Noradrenaline stays in the cleft and builds up.'), [3.5, 'tag', 'tx'],
      cap(6.5, 'فالتأثير الودّي بيقوى.', 'A stronger sympathetic effect.'), [6.5, 'tag', 'sig']] },
    neX: { tab: ['حاصر بيتا', 'β-blocker'], end: 9, ev: [cap(0, 'حاصر بيتا (زي propranolol) بيقعد على مستقبل بيتا.', 'A β-blocker (e.g. propranolol) sits on the β receptor.'), [0.4, 'tag', 'rec'],
      cap(3.2, 'النورأدرينالين بيوصل بس ما بيقدر يرتبط.', 'Noradrenaline arrives but cannot bind.'), [3.2, 'tag', 'tx'],
      cap(6, 'فالقلب مثلاً بيبطّئ وبتقل قوّة تقلّصه.', 'e.g. the heart slows and beats less forcefully.'), [6, 'tag', 'sig']] },
    serN: { tab: ['السيروتونين', 'Serotonin'], end: 9, ev: [cap(0, 'العصبون بيطلق السيروتونين.', 'The neuron releases serotonin (5-HT).'), [0.8, 'tag', 'tx'],
      cap(2.6, 'بيرتبط بمستقبلاته، وبعدين بيرجع بناقل SERT.', 'It binds its receptors, then SERT takes it back.'), [2.6, 'tag', 'up']] },
    serI: { tab: ['SSRI', 'SSRI'], end: 10, ev: [cap(0, 'الـ SSRI (زي fluoxetine) بيسكّر ناقل SERT بس.', 'An SSRI (e.g. fluoxetine) blocks SERT only.'), [0.4, 'tag', 'up'],
      cap(3.5, 'السيروتونين بيضل أكتر بالفلحة، فبيرتبط أكتر.', 'More serotonin stays in the cleft → more binding.'), [3.5, 'tag', 'tx'],
      cap(6.5, 'وهيك بيرفع تأثير السيروتونين؛ التحسّن بالمزاج بياخد أسابيع.', 'Serotonin signalling rises; mood improves over weeks.'), [6.5, 'tag', 'sig']] },
  };
  S.def('synapse', { dive: 'body:brain', title: 'المشبك والناقل العصبي', W, H, order: Object.keys(scenes), scenes, tags, fresh, step, paint,
    groups: { ach: ['achN', 'achI', 'achX'], ne: ['neN', 'neI', 'neX'], ssri: ['serN', 'serI'] }, keep: ['sig'] });
})();
