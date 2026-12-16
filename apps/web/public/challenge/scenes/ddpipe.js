/* مشهد «من المختبر للصيدلية» (2026-12-16), for dd-data.js (intro, sections 1 and 5):
   funnel — القمع: كل 20,000 مركّب بينفحصوا in vitro، 250 بيوصلوا للحيوانات، 10 للبشر، وواحد للسوق؛
            12–15 سنة وتكلفة 1.2–1.8 مليار دولار (شريحة 31).
   trials — المراحل السريرية من 0 لـ IV: مين وقديش (شرائح 25–30). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  // the funnel: four bands, each narrower, with as many dots as fit the story
  const BAND = [{ y: 18, w: 150, n: 60, at: 0.6 }, { y: 48, w: 100, n: 25, at: 3.4 }, { y: 78, w: 54, n: 10, at: 6 }, { y: 106, w: 16, n: 1, at: 8.6 }];
  const ROW = [14, 38, 62, 86, 110];                         // trials: Phase 0 → IV
  const PEOPLE = [3, 5, 9, 15, 21], SICK = [0, 0, 1, 1, 1], ROW_AT = [0.8, 3, 5.2, 7.4, 9.6];

  const fresh = (key) => P.base({ key });
  function step() { /* everything is drawn from s.t */ }

  const dot = (b, i) => { const cols = Math.max(1, Math.round(b.w / 6)), r = Math.floor(i / cols), c = i % cols;
    return [96 - b.w / 2 + 3 + c * (b.w / cols) + (r % 2) * 2, b.y - 4 + r * 4]; };

  function paintFunnel(g, s) {
    P.stripes(g, 0, H, '#0f1b2b', '#13233a', 6);
    // the funnel walls
    for (let i = 0; i < BAND.length - 1; i += 1) {
      const a = BAND[i], b = BAND[i + 1];
      P.line(g, 96 - a.w / 2 - 4, a.y - 8, 96 - b.w / 2 - 4, b.y - 8, '#38506e', 2); P.line(g, 96 + a.w / 2 + 4, a.y - 8, 96 + b.w / 2 + 4, b.y - 8, '#38506e', 2);
    }
    BAND.forEach((b, k) => {
      if (s.t < b.at) return;
      const next = BAND[k + 1], gone = next && s.t > next.at;    // once the next band fills, the rest of this band failed
      for (let i = 0; i < b.n; i += 1) {
        const [x, y] = dot(b, i), fail = gone && i >= next.n, a = Math.min(1, (s.t - b.at) * 2 - i * 0.02);
        if (a <= 0) continue;
        P.px(g, x, y, 2, 2, fail ? 'rgba(148,163,184,.25)' : k === 3 ? '#fde047' : ['#60a5fa', '#a78bfa', '#34d399'][k]);
      }
    });
    if (s.t > BAND[3].at) { P.glow(g, 96, BAND[3].y, 14, '253,224,71', 0.5); P.blob(g, 96, BAND[3].y + 2, 6, 4, '#fde047', '#a16207'); }
    // the clock and the bill grow on the right
    const k = Math.min(1, s.t / 10);
    P.rect(g, 178, 14, 6, 100, '#0b1220'); P.rect(g, 179, 114 - Math.round(98 * k), 4, Math.round(98 * k), '#f59e0b');
  }

  const person = (g, x, y, sick) => { P.disc(g, x, y - 4, 2, '#f2c6a0'); P.rect(g, x - 2, y - 1, 5, 5, sick ? '#60a5fa' : '#34d399'); P.px(g, x - 2, y + 4, 2, 2, '#334155'); P.px(g, x + 1, y + 4, 2, 2, '#334155'); };
  function paintTrials(g, s) {
    P.stripes(g, 0, H, '#101a24', '#15212e', 6);
    ROW.forEach((y, k) => {
      P.rect(g, 4, y - 10, W - 8, 21, k % 2 ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.06)');
      if (s.t < ROW_AT[k]) return;
      const a = s.t - ROW_AT[k], n = Math.min(PEOPLE[k], Math.floor(a * 14) + 1);
      for (let i = 0; i < n; i += 1) person(g, 40 + i * (k === 4 ? 6.6 : 9), y + 2, SICK[k]);
      if (k === 0) { P.disc(g, 32, y + 1, 2, '#fde047'); }   // one tiny dose
      if (k === 4) P.glow(g, 120, y, 40, '52,211,153', 0.12 + 0.06 * Math.sin(s.t * 3));
    });
  }
  const paint = (g, s) => (s.key === 'funnel' ? paintFunnel(g, s) : paintTrials(g, s));

  const B = (k) => ({ x: () => 96 - BAND[k].w / 2 - 6, y: () => BAND[k].y });
  const R = (k) => ({ x: () => 16, y: () => ROW[k] });
  const tags = {
    vitro: Object.assign({ ar: '20,000 مركّب بالمختبر', en: '20,000 in vitro', lx: 30, ly: 6 }, B(0)),
    animal: Object.assign({ ar: '250 بالحيوانات', en: '250 in animals', lx: 20, ly: 40 }, B(1)),
    human: Object.assign({ ar: '10 بالبشر', en: '10 in clinical trials', lx: 22, ly: 72 }, B(2)),
    market: { ar: 'واحد بيوصل السوق', en: 'One reaches the market', x: () => 96, y: () => 108, lx: 140, ly: 122 },
    clock: { ar: '12–15 سنة، 1.2–1.8 مليار $', en: '12–15 years, $1.2–1.8 billion', x: () => 181, y: () => 30, lx: 140, ly: 6 },
    p0: Object.assign({ ar: 'Phase 0', en: '10–15 healthy, one microdose' }, R(0)),
    p1: Object.assign({ ar: 'Phase I', en: '20–100, usually healthy' }, R(1)),
    p2: Object.assign({ ar: 'Phase II', en: 'a few hundred patients' }, R(2)),
    p3: Object.assign({ ar: 'Phase III', en: 'thousands, 2–6 years' }, R(3)),
    p4: Object.assign({ ar: 'Phase IV', en: 'millions after approval' }, R(4)),
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    funnel: { tab: ['القمع', 'The funnel'], end: 12, focus: false, ev: [
      cap(0, 'بنبلش بآلاف المركّبات بفحوص بالمختبر…', 'We start with thousands of compounds in vitro…'), [0.8, 'tag', 'vitro'],
      cap(3.4, 'شوية منهم بيستاهلوا تجارب عالحيوانات.', 'A few are worth testing in animals.'), [3.6, 'tag', 'animal'],
      cap(6, 'عشرة بس بيدخلوا التجارب السريرية.', 'Only ten enter clinical trials.'), [6.2, 'tag', 'human'],
      cap(8.6, 'وواحد بيوصل السوق، بعد 12–15 سنة.', 'One reaches the market, after 12–15 years.'), [8.8, 'tag', 'market'], [9.4, 'tag', 'clock'],
      cap(10.6, 'وبس 30% من الأدوية بالسوق بتربح فعلاً.', 'And only about 30% of marketed drugs make a profit.')] },
    trials: { tab: ['المراحل السريرية', 'Phase 0 to IV'], end: 13, focus: false, ev: [
      cap(0.6, 'Phase 0: جرعة وحدة صغيرة لـ 10–15 سليم، عشان بيانات ADME أولية.', 'Phase 0: one tiny dose in 10–15 healthy people, for early ADME data.'), [0.8, 'tag', 'p0'],
      cap(2.8, 'Phase I: الأمان والتحمّل والـ PK بـ 20–100، عادة أصحاء.', 'Phase I: safety, tolerability and PK in 20–100, usually healthy.'), [3, 'tag', 'p1'],
      cap(5, 'Phase II: كم مية مريض، فعالية أولية وتحديد الجرعة.', 'Phase II: a few hundred patients, early efficacy and the dose.'), [5.2, 'tag', 'p2'],
      cap(7.2, 'Phase III: آلاف المرضى مع مجموعة ضابطة، 2–6 سنين.', 'Phase III: thousands of patients with controls, 2–6 years.'), [7.4, 'tag', 'p3'],
      cap(9.4, 'Phase IV: بعد التسويق، ملايين بيكشفوا الآثار النادرة.', 'Phase IV: after approval, millions reveal the rare side effects.'), [9.6, 'tag', 'p4']] },
  };
  S.def('ddpipe', { title: 'من المختبر للصيدلية', W, H, order: ['funnel', 'trials'], scenes, tags, fresh, step, paint });
})();
