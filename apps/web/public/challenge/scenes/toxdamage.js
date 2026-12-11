/* مشهد «أنواع الضرر» (2026-12-11), for tox-data.js (intro chapter, sections 5 and 7):
   acute — خط زمني: تعرّض واحد والأثر خلال 14 يوم = حاد، مهما كان الأثر شديد ومهما تأخّر لليوم العاشر.
           مقابله: تعرّضات متكرّرة بجرعات واطية على شهور وسنين = مزمن، والضرر بيتراكم.
   local — عامل انكب عليه حمض فانحرق جلده بمكان التماس (موضعي)، وبعدين امتصّ محلول زئبق عبر الجلد،
           فانتوزّع بالدم ووصل لعضو بعيد (جهازي).
   من شرائح 15–21. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const T0 = 16, T1 = 176;                          // timeline span

  const fresh = (key) => P.base({
    key, day: 0, dose: [], harm: 0, chronic: 0, cdose: 0,
    burn: 0, hg: [], spread: 0, organ: 0, phase: 0
  });

  function step(s, dt) {
    const t = s.t;
    if (s.key === 'acute') {
      if (t < 9) {                                   // the acute panel: one dose on day 0
        s.day = Math.min(14, Math.max(0, (t - 1.5) * 1.9));
        if (t > 1.4 && !s.dose.length) s.dose.push({ d: 0 });
        if (s.day > 9.4) s.harm = Math.min(1, s.harm + dt * 0.7);
      } else {                                       // the chronic panel: many small doses over months
        s.phase = 1;
        s.cdose = Math.min(1, s.cdose + dt * 0.22);
        s.chronic = Math.min(1, s.chronic + dt * 0.2);
      }
    } else {
      if (t > 1.6) s.burn = Math.min(1, s.burn + dt * 0.55);
      if (t > 6) {
        s.phase = 1;
        if (s.hg.length < 14 && Math.random() < dt * 7) s.hg.push({ x: P.rnd(30, 56), y: 48, v: P.rnd(12, 20), in: 0 });
      }
      s.hg.forEach((h) => { if (h.y < 86) h.y += h.v * dt; else { h.in = 1; h.x += 26 * dt; } });
      if (s.hg.some((h) => h.x > 130)) s.spread = Math.min(1, s.spread + dt * 0.4);
      if (s.spread > 0.5) s.organ = Math.min(1, s.organ + dt * 0.4);
    }
  }

  function paintAcute(g, s) {
    P.stripes(g, 0, H, '#141f1a', '#1a2922', 6);
    if (!s.phase) {
      // one exposure, effect within 14 days
      P.rect(g, T0, 62, T1 - T0, 3, '#475569');
      for (let i = 0; i <= 14; i += 2) { const x = T0 + (T1 - T0) * (i / 14); P.px(g, x, 58, 1, 4, '#64748b'); }
      P.rect(g, T0, 58, 2, 11, '#f43f5e');
      P.rect(g, T1 - 2, 58, 2, 11, '#22c55e');
      // the single dose
      if (s.dose.length) { P.blob(g, T0, 48, 6, 7, '#38bdf8', '#075985', '#bae6fd'); P.px(g, T0 - 1, 54, 3, 6, 'rgba(56,189,248,.5)'); }
      // the marker walking along the days
      const mx = T0 + (T1 - T0) * (s.day / 14);
      P.blob(g, mx, 63, 5, 5, '#fde047', '#713f12', '#fef9c3');
      // the liver below, failing on day 10
      const c = P.mix('#b45309', '#7f1d1d', s.harm);
      P.blob(g, 96, 100, 34, 18, c, '#5b2d0b', '#f59e0b');
      if (s.harm > 0.3) for (let i = 0; i < 6; i += 1) P.px(g, 78 + i * 7, 94 + ((s.t * 8 + i * 4) % 14), 2, 2, 'rgba(248,113,113,.7)');
      P.rect(g, 60, 122, 72, 5, s.harm > 0.5 ? '#22c55e' : '#334155');
    } else {
      // repeated low doses over months
      P.rect(g, T0, 62, T1 - T0, 3, '#475569');
      const n = Math.round(s.cdose * 16);
      for (let i = 0; i < n; i += 1) { const x = T0 + i * 10; P.blob(g, x, 50, 3, 4, '#38bdf8', '#075985'); P.px(g, x, 54, 1, 8, 'rgba(56,189,248,.4)'); }
      // the lung scarring up
      const c = P.mix('#38bdf8', '#9ca3af', s.chronic);
      P.blob(g, 72, 100, 20, 16, c, '#075985', '#bae6fd');
      P.blob(g, 120, 100, 20, 16, c, '#075985', '#bae6fd');
      if (s.chronic > 0.3) for (let i = 0; i < 7; i += 1) P.line(g, 58 + i * 12, 92, 64 + i * 12, 112, `rgba(203,213,225,${s.chronic * 0.7})`);
      P.rect(g, 60, 122, 72, 5, s.chronic > 0.5 ? '#f97316' : '#334155');
    }
  }

  function paintLocal(g, s) {
    P.stripes(g, 0, H, '#1a1a24', '#21212e', 6);
    // a forearm in cross-section: skin, then tissue, then a vessel running right
    P.tissue(g, 10, 36, 172, 16, { cw: 12, ch: 7, fill: '#f9c6d3', edge: '#9d4b6a' });
    P.rect(g, 10, 52, 172, 30, '#7f1d1d');
    P.rect(g, 10, 54, 172, 26, '#9f1239');
    P.vessel(g, 84, 104, s.t, { x0: 10, w: 172, v: 24, n: 8, lumen: ['#9f1239', '#7f1d1d'] });

    // the acid burn, right where it touched
    if (s.burn > 0) {
      const r = 10 + s.burn * 8;
      P.blob(g, 44, 42, r, 7, P.mix('#f9c6d3', '#450a0a', s.burn), '#450a0a', '#fca5a5');
      for (let i = 0; i < 5; i += 1) P.px(g, 32 + i * 6, 34 - ((s.t * 6 + i * 3) % 6), 2, 2, `rgba(248,113,113,${s.burn * 0.6})`);
      P.brackets(g, 28, 30, 34, 22, '#f43f5e', 4);
    }
    // mercury crossing the skin and travelling in the blood
    s.hg.forEach((h) => P.mol(g, h.x, h.y, '#94a3b8', { r: 2 }));
    if (s.phase) P.brackets(g, 24, 36, 40, 16, '#94a3b8', 3);

    // a distant organ (kidney) taking the systemic hit
    const c = P.mix('#a16207', '#7f1d1d', s.organ);
    P.blob(g, 158, 112, 15, 12, c, '#422006', '#fcd34d');
    P.blob(g, 152, 112, 5, 5, '#1b1a24', '#000');
    if (s.organ > 0.3) P.glow(g, 158, 112, 18, '248,113,113', 0.3);

    // the two verdict chips
    P.rect(g, 14, 118, 60, 6, s.burn > 0.4 ? '#f43f5e' : '#334155');
    P.rect(g, 110, 118, 60, 6, s.organ > 0.4 ? '#a855f7' : '#334155');
  }

  function paint(g, s) { if (s.key === 'acute') paintAcute(g, s); else paintLocal(g, s); }

  const tags = {
    one: { ar: 'تعرّض واحد', en: 'A single exposure', x: () => T0, y: () => 48, lx: 34, ly: 32 },
    days: { ar: 'نافذة 14 يوم', en: 'The 14-day window', x: () => 96, y: () => 62, lx: 96, ly: 72 },
    d10: { ar: 'فشل كبد باليوم العاشر', en: 'Liver failure on day 10', x: () => 96, y: () => 100, lx: 96, ly: 92 },
    stillac: { ar: 'وبيضلّ حاد', en: 'Still acute', x: () => 96, y: () => 122, lx: 34, ly: 112 },
    many: { ar: 'تعرّضات متكرّرة بجرعات واطية', en: 'Repeated low doses', x: () => 96, y: () => 50, lx: 96, ly: 32 },
    chron: { ar: 'تليّف رئوي دائم', en: 'Permanent lung scarring', x: () => 96, y: () => 100, lx: 158, ly: 112 },
    skin: { ar: 'جلد الساعد', en: 'The skin of the forearm', x: () => 120, y: () => 42, lx: 158, ly: 32 },
    burn: { ar: 'حرق حمضي بمكان التماس', en: 'An acid burn where it touched', x: () => 44, y: () => 42, lx: 34, ly: 12 },
    loc: { ar: 'ضرر موضعي', en: 'Local damage', x: () => 44, y: () => 120, lx: 34, ly: 92 },
    hg: { ar: 'محلول زئبق بينمتصّ', en: 'Mercury solution is absorbed', x: () => 44, y: () => 60, lx: 34, ly: 72 },
    blood: { ar: 'بينتقل بالدم', en: 'Carried in the blood', x: () => 110, y: () => 94, lx: 96, ly: 112 },
    organ: { ar: 'عضو بعيد عن مكان التماس', en: 'A distant target organ', x: () => 158, y: () => 112, lx: 158, ly: 92 },
    sys: { ar: 'ضرر جهازي', en: 'Systemic damage', x: () => 140, y: () => 120, lx: 158, ly: 72 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    acute: { tab: ['حاد ومزمن', 'Acute & chronic'], end: 17, ev: [
      cap(0, 'التصنيف مش بشدة الضرر، التصنيف بعدد التعرّضات والوقت.', 'The classification is not about severity — it is about exposures and time.'),
      cap(1.4, 'طالب بلع جرعة وحدة يوم الاثنين.', 'A student swallows a single dose on Monday.'), [1.6, 'tag', 'one'], [2.6, 'tag', 'days'],
      cap(4.4, 'ما صار شي أول كم يوم.', 'Nothing happens for the first few days.'),
      cap(6, 'باليوم العاشر صار عنده فشل كبد.', 'On day 10 he develops liver failure.'), [6.2, 'tag', 'd10'],
      cap(7.6, 'وبرضه بيضلّ **حاد**: تعرّض واحد والأثر خلال 14 يوم.', 'It is still acute: one exposure, effect within 14 days.'), [7.8, 'tag', 'stillac'],
      cap(9.4, 'المزمن شكله تاني تماماً.', 'Chronic damage looks completely different.'), [9.8, 'tag', 'many'],
      cap(11.4, 'تعرّضات متكرّرة بجرعات واطية على شهور وسنين.', 'Repeated exposures at low doses over months and years.'),
      cap(13.4, 'زي غبار الـ quartz: نسيج ندبي بالرئة وضرر دائم.', 'Like quartz dust: scar tissue in the lung and permanent damage.'), [13.6, 'tag', 'chron']] },
    local: { tab: ['موضعي وجهازي', 'Local & systemic'], end: 16, ev: [
      cap(0, 'عامل بالمصنع، وهاد مقطع بجلد ساعده.', 'A factory worker; this is a section through his forearm.'), [0.5, 'tag', 'skin'],
      cap(1.8, 'انكب عليه حمض مركّز فانحرق الجلد بمكان التماس.', 'Concentrated acid spills on him and burns the skin where it touched.'), [2, 'tag', 'burn'],
      cap(4, 'ما انتقل لحدا ولا لعضو تاني: هاد ضرر موضعي.', 'It went nowhere else: this is local damage.'), [4.2, 'tag', 'loc'],
      cap(6, 'بعدين نفس العامل امتصّ محلول زئبق عبر الجلد.', 'Later the same worker absorbs a mercury solution through the skin.'), [6.2, 'tag', 'hg'],
      cap(8, 'هالمرة المادة فاتت للدم وانتوزّعت.', 'This time the substance enters the blood and is distributed.'), [8.6, 'tag', 'blood'],
      cap(10.4, 'ووصلت لعضو بعيد عن مكان التماس.', 'And it reaches an organ far from the contact site.'), [10.6, 'tag', 'organ'],
      cap(12.4, 'وهاد ضرر جهازي: موضعي أول، وبعدين جهازي.', 'That is systemic damage: local first, then systemic.'), [12.6, 'tag', 'sys']] },
  };
  S.def('toxdamage', { dive: 'people', title: 'أنواع الضرر', W, H, order: ['acute', 'local'], scenes, tags, fresh, step, paint });
})();
