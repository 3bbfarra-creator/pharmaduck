/* مشهد «الميثانول والترياق» (2026-12-11), for tox-data.js (extra chapter, section 1):
   methanol — إنزيم alcohol dehydrogenase بياخد الميثانول وبيحوّله لـ formaldehyde وبعدين حمض الفورميك.
              حمض الفورميك بيثبّط الـ cytochrome بالعصب البصري فبتصير رؤية مغبّشة وعمى، وبيعمل حماض بفجوة
              أنيونية. الترياق: الـ fomepizole بيسكّر الإنزيم، والإيثانول بينافس الميثانول على نفس الإنزيم.
   شرح من مراجع عامة، مش من شرائح المادة. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const EX = 76, EY = 52;                          // the ADH enzyme

  const fresh = (key) => P.base({
    key, meoh: [], form: [], acid: 0, vision: 0, block: 0, eth: [], spawn: 0, anti: 0
  });

  function step(s, dt) {
    const t = s.t;
    s.spawn += dt * 5;
    while (s.spawn > 1) { s.spawn -= 1; s.meoh.push({ x: -4, y: P.rnd(34, 72), v: P.rnd(16, 26), done: 0 }); }

    if (t > 9) { s.anti = Math.min(1, s.anti + dt * 0.5); s.block = Math.min(1, s.block + dt * 0.4); }
    if (s.anti > 0.1 && s.eth.length < 6 && Math.random() < dt * 4) s.eth.push({ x: -6, y: P.rnd(36, 70), v: P.rnd(18, 26), at: 0 });
    s.eth.forEach((e) => { if (e.at) return; e.x += e.v * dt; if (e.x > EX - 10) { e.at = 1; e.x = EX - 10 + P.rnd(-4, 4); e.y = EY + P.rnd(-10, 10); } });

    s.meoh.forEach((m) => {
      m.x += m.v * dt;
      if (!m.done && m.x > EX - 8) {
        if (s.block > 0.5) { m.v = 10; m.blocked = 1; if (m.x > W + 6) m.dead = 1; return; }   // enzyme is occupied
        m.done = 1; m.dead = 1;
        s.form.push({ x: EX + 8, y: m.y, v: P.rnd(14, 22), stage: 0 });
      }
      if (m.x > W + 6) m.dead = 1;
    });
    s.meoh = s.meoh.filter((m) => !m.dead);

    s.form.forEach((f) => {
      f.x += f.v * dt;
      if (f.stage === 0 && f.x > 112) f.stage = 1;                      // formaldehyde → formic acid
      if (f.stage === 1 && f.x > 150) { f.dead = 1; s.acid = Math.min(1, s.acid + 0.05); }
    });
    s.form = s.form.filter((f) => !f.dead);
    if (s.acid > 0.25) s.vision = Math.min(1, s.vision + dt * 0.2 * (1 - s.block * 0.8));
  }

  function paint(g, s) {
    P.stripes(g, 0, H, '#121b26', '#182433', 6);

    // the enzyme in the middle, drawn as a slot that molecules pass through
    const busy = s.block > 0.5;
    P.blob(g, EX, EY, 20, 22, busy ? '#7f1d1d' : '#1d4ed8', busy ? '#450a0a' : '#1e3a8a', '#93c5fd');
    P.rect(g, EX - 4, EY - 8, 8, 16, '#0b1220');
    if (busy) { P.rect(g, EX - 4, EY - 8, 8, 16, '#7f1d1d'); P.ring(g, EX, EY, 24 + ((s.t * 7) % 4), 'rgba(248,113,113,.4)'); }

    // molecules
    s.meoh.forEach((m) => { P.mol(g, m.x, m.y, m.blocked ? '#64748b' : '#38bdf8', { r: 2 }); });
    s.form.forEach((f) => P.mol(g, f.x, f.y, f.stage ? '#ef4444' : '#fb923c', { r: 2 }));
    s.eth.forEach((e) => P.mol(g, e.x, e.y, '#4ade80', { r: 2 }));

    // the optic nerve and eye on the right, dimming as formic acid builds
    const dim = 1 - s.vision * 0.85;
    P.line(g, 150, 60, 166, 42, '#fcd34d', 2);
    P.blob(g, 170, 36, 13, 12, '#f8fafc', '#475569', '#ffffff');
    P.blob(g, 170, 36, 6, 6, P.mix('#1d4ed8', '#1f2937', s.vision), '#0f172a');
    P.blob(g, 170, 36, 3, 3, '#0b1220', '#000');
    if (s.vision > 0.15) for (let i = 0; i < 7; i += 1) P.px(g, 158 + ((i * 7) % 26), 24 + ((i * 11) % 26), 2, 2, `rgba(15,23,42,${s.vision * 0.75})`);
    P.rect(g, 150, 14, 34, 5, '#0f172a'); P.rect(g, 151, 15, Math.round(32 * dim), 3, '#fde047');

    // the pH / anion gap meter at the bottom
    P.rect(g, 14, 112, 100, 7, '#0f172a');
    P.rect(g, 15, 113, Math.round(98 * s.acid), 5, '#f97316');
    P.brackets(g, 14, 112, 100, 7, '#64748b', 3);

    // the antidote banner
    if (s.anti > 0) { P.rect(g, 124, 108, 56, 14, '#052e16'); P.brackets(g, 124, 108, 56, 14, '#4ade80', 4);
      P.rect(g, 128, 114, Math.round(48 * s.anti), 3, '#4ade80');
      P.glow(g, EX, EY, 26 * s.anti, '74,222,128', 0.22 * s.anti); }
  }

  const tags = {
    meoh: { ar: 'ميثانول', en: 'Methanol', x: () => 24, y: () => 50, lx: 34, ly: 32 },
    adh: { ar: 'alcohol dehydrogenase', en: 'The enzyme ADH', x: () => EX, y: () => EY, lx: 34, ly: 92 },
    hcho: { ar: 'formaldehyde', en: 'Formaldehyde', x: () => 100, y: () => 50, lx: 96, ly: 32 },
    acid: { ar: 'حمض الفورميك', en: 'Formic acid', x: () => 136, y: () => 54, lx: 96, ly: 72 },
    eye: { ar: 'العصب البصري والشبكية', en: 'Optic nerve and retina', x: () => 170, y: () => 36, lx: 158, ly: 32 },
    blind: { ar: 'تغبّش رؤية ثم عمى', en: 'Blurred vision, then blindness', x: () => 170, y: () => 36, lx: 158, ly: 52 },
    gap: { ar: 'حماض بفجوة أنيونية', en: 'Anion-gap metabolic acidosis', x: () => 64, y: () => 115, lx: 96, ly: 112 },
    fom: { ar: 'Fomepizole بيسكّر الإنزيم', en: 'Fomepizole inhibits the enzyme', x: () => EX, y: () => EY, lx: 96, ly: 92 },
    eth: { ar: 'والإيثانول بينافسه', en: 'Ethanol competes for the same enzyme', x: () => 40, y: () => 60, lx: 34, ly: 112 },
    safe: { ar: 'ما عاد يتكوّن حمض فورميك', en: 'No more formic acid is formed', x: () => 120, y: () => 50, lx: 96, ly: 52 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    methanol: { tab: ['الميثانول', 'Methanol'], end: 17, ev: [
      cap(0, 'الميثانول لحاله سمّيته محدودة، المشكلة باللي بيصير إله.', 'Methanol itself is not very toxic; the problem is what is made from it.'), [0.5, 'tag', 'meoh'],
      cap(2, 'إنزيم alcohol dehydrogenase بياخده.', 'The enzyme alcohol dehydrogenase takes it up.'), [2.2, 'tag', 'adh'],
      cap(3.6, 'بيحوّله لـ formaldehyde.', 'It converts it to formaldehyde.'), [3.8, 'tag', 'hcho'],
      cap(5.2, 'وبعدين لحمض الفورميك، وهاد هو السمّ الحقيقي.', 'Then to formic acid — the real poison.'), [5.4, 'tag', 'acid'],
      cap(6.8, 'حمض الفورميك بيثبّط الـ cytochrome بالعصب البصري.', 'Formic acid inhibits cytochrome oxidase in the optic nerve.'), [7, 'tag', 'eye'],
      cap(8.2, 'فبتصير رؤية مغبّشة وبعدها عمى، مع حماض بفجوة أنيونية.', 'Blurred vision, then blindness, with an anion-gap acidosis.'), [8.4, 'tag', 'blind'], [8.8, 'tag', 'gap'],
      cap(10, 'الترياق بيشتغل على نفس الإنزيم.', 'The antidote works at the same enzyme.'), [10.2, 'tag', 'fom'],
      cap(12, 'الـ fomepizole بيثبّطه، والإيثانول بينافس الميثانول عليه.', 'Fomepizole inhibits it; ethanol competes with methanol for it.'), [12.2, 'tag', 'eth'],
      cap(14.2, 'وبالحالتين ما عاد يتكوّن حمض فورميك.', 'Either way, no more formic acid is formed.'), [14.4, 'tag', 'safe'],
      cap(15.8, 'والديلزة بتشيل الميثانول والمستقلب والحماض سوا.', 'Haemodialysis removes the methanol, the metabolite and the acidosis.')] },
  };
  S.def('methanol', { dive: 'body:brain', figure: true, title: 'الميثانول والترياق', W, H, order: ['methanol'], scenes, tags, fresh, step, paint });
})();
