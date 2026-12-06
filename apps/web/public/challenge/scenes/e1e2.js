/* مشهد «الإزالة E2 وE1» (2026-12-05): كربون α عليه Br، وجنبه كربون β عليه H (بعكس اتجاه الـ Br: anti 180°):
   e2   — خطوة وحدة: القاعدة القوية (OH⁻) بتسحب الـ H من β، وبنفس اللحظة الـ Br بيطلع والرابطة المزدوجة بتتكوّن.
          السرعة = k[RX][Base]؛ لازم H والمجموعة المغادرة anti-coplanar.
   e1   — خطوتين: الـ Br بيطلع أول (البطيئة) فبيضل كاربوكاتيون، وبعدين قاعدة ضعيفة بتسحب H جار. السرعة = k[RX]؛
          للهاليد الثالثي.
   zait — قاعدة زايتسيف: الألكين الأكتر استبدالاً هو الناتج الأساسي؛ والقاعدة الضخمة (tert-butoxide) بتعطي الأقل. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const AX = 104, BX = 74, CY = 62;                     // α carbon, β carbon
  const fresh = (key) => P.base({ key, base: { x: 14, y: 22 }, h: { x: BX, y: CY - 20 }, br: { x: AX + 2, y: CY + 22 }, dbl: 0, cat: 0, water: 0, zs: [0, 0], bulky: 0 });
  function step(s, dt) {
    const t = s.t;
    if (s.key === 'e2') {
      const k = P.ease((t - 1.5) / 2.5);
      s.base.x = P.lerp(14, BX - 6, k); s.base.y = P.lerp(22, CY - 26, k);
      if (t > 4) { const m = P.ease((t - 4) / 1.6); s.h.x = P.lerp(BX, 30, m); s.h.y = P.lerp(CY - 20, 18, m); s.base.x = s.h.x - 6; s.base.y = s.h.y - 6; s.br.x = P.lerp(AX + 2, AX + 60, m); s.br.y = P.lerp(CY + 22, CY + 50, m); s.dbl = m; s.water = m; }
    } else if (s.key === 'e1') {
      if (t > 1.5) { const m = P.ease((t - 1.5) / 2.5); s.br.x = P.lerp(AX + 2, AX + 64, m); s.br.y = P.lerp(CY + 22, CY + 50, m); s.cat = m; }
      const k = P.ease((t - 5) / 2); s.base.x = P.lerp(14, BX - 6, k); s.base.y = P.lerp(22, CY - 26, k);
      if (t > 7) { const m = P.ease((t - 7) / 1.5); s.h.x = P.lerp(BX, 30, m); s.h.y = P.lerp(CY - 20, 18, m); s.base.x = s.h.x - 6; s.base.y = s.h.y - 6; s.dbl = m; s.cat = 1 - m; s.water = m; }
    } else {
      s.bulky = t > 7.5 ? 1 : 0;
      const tgt = s.bulky ? [0.25, 0.75] : [0.8, 0.2];
      if (t > 1.5) s.zs = s.zs.map((v, i) => v + (tgt[i] - v) * dt * 1.2);
    }
  }
  function atom(g, x, y, r, c) { P.disc(g, x, y, r, c); P.disc(g, x - Math.round(r / 3), y - Math.round(r / 3), Math.max(1, Math.round(r / 3)), 'rgba(255,255,255,.35)'); }
  function paint(g, s) {
    P.stripes(g, 0, H, '#141d2b', '#172133', 6);
    if (s.key === 'zait') {
      // two alkenes: the more substituted (Zaitsev, left) and the less (Hofmann, right); bars = share of product
      const alk = (cx, subs) => { P.line(g, cx - 10, 40, cx + 10, 40, '#94a3b8', 2); P.line(g, cx - 10, 44, cx + 10, 44, '#94a3b8', 2); atom(g, cx - 10, 42, 5, '#334155'); atom(g, cx + 10, 42, 5, '#334155');
        subs.forEach(([dx, dy]) => { P.line(g, cx + dx * 0.4, 42 + dy * 0.4, cx + dx, 42 + dy, '#94a3b8'); atom(g, cx + dx, 42 + dy, 4, '#64748b'); }); };
      alk(52, [[-22, -12], [-22, 12], [22, 12]]); alk(144, [[-22, -12], [-22, 12]]);
      [52, 144].forEach((x, i) => { P.rect(g, x - 24, 70, 48, 30, 'rgba(0,0,0,.4)'); P.rect(g, x - 24, 100 - Math.round(30 * s.zs[i]), 48, Math.round(30 * s.zs[i]), i ? '#60a5fa' : '#4ade80'); });
      atom(g, 96, 116, s.bulky ? 7 : 4, s.bulky ? '#f97316' : '#ef4444');
      return;
    }
    // bonds
    P.line(g, BX, CY, AX, CY, '#94a3b8', 2);
    if (s.dbl > 0.3) P.line(g, BX, CY + 4, AX, CY + 4, `rgba(250,204,21,${Math.min(1, s.dbl).toFixed(2)})`, 2);
    if (s.h.x === BX) P.line(g, BX, CY, s.h.x, s.h.y, '#94a3b8', 2);
    if (s.br.x === AX + 2) P.line(g, AX, CY, s.br.x, s.br.y, '#94a3b8', 2);
    [[BX - 18, CY + 10], [AX + 18, CY - 12], [AX + 22, CY + 4]].forEach(([x, y], i) => { P.line(g, i ? AX : BX, CY, x, y, '#94a3b8'); atom(g, x, y, 4, '#64748b'); });
    atom(g, BX, CY, 7, '#334155'); atom(g, AX, CY, 7, '#334155');
    if (s.cat > 0.4) P.ring(g, AX, CY, 11, '#facc15');
    if (s.key === 'e2' && s.t > 3.6 && s.t < 4.6) for (let i = 0; i < 3; i += 1) P.ring(g, (AX + BX) / 2, CY, 30 + i, 'rgba(250,204,21,.25)');
    atom(g, s.h.x, s.h.y, 3, '#e2e8f0');
    atom(g, s.base.x, s.base.y, 6, '#ef4444');
    atom(g, s.br.x, s.br.y, 7, '#a16207');
  }
  const at = (ar, fx, fy, keys) => ({ ar, en: '', always: keys, x: fx, y: fy });
  const tags = {
    ca: at('Cα', () => AX, () => CY, ['e2', 'e1']), cb: at('Cβ', () => BX, () => CY, ['e2', 'e1']),
    br: at('Br', (s) => s.br.x, (s) => s.br.y, ['e2', 'e1']), hh: at('H', (s) => s.h.x, (s) => s.h.y - 7, ['e2', 'e1']),
    b: at('B⁻', (s) => s.base.x, (s) => s.base.y, ['e2', 'e1']),
    anti: { ar: 'H وBr بعكس بعض', en: 'Anti-periplanar (180°)', x: () => AX - 4, y: () => CY + 14, lx: 150, ly: 14 },
    one: { ar: 'كله بخطوة وحدة', en: 'Concerted · k[RX][B]', x: () => (AX + BX) / 2, y: () => CY - 30, lx: 150, ly: 14 },
    alk: { ar: 'ألكين', en: 'Alkene (C=C)', x: () => (AX + BX) / 2, y: () => CY + 4, lx: 96, ly: 116 },
    slow: { ar: 'الـ Br بيطلع أول: البطيئة', en: 'Slow step · k[RX]', x: (s) => s.br.x, y: (s) => s.br.y, lx: 150, ly: 14 },
    cat: { ar: 'كاربوكاتيون', en: 'Carbocation (3° best)', x: () => AX, y: () => CY - 11, lx: 150, ly: 38 },
    weak: { ar: 'قاعدة ضعيفة بتسحب H', en: 'Weak base removes β-H', x: (s) => s.base.x, y: (s) => s.base.y, lx: 40, ly: 116 },
    z1: { ar: 'الأكتر استبدالاً', en: 'Zaitsev (more substituted)', always: ['zait'], x: () => 52, y: () => 16 },
    z2: { ar: 'الأقل استبدالاً', en: 'Hofmann (less substituted)', always: ['zait'], x: () => 144, y: () => 16 },
    base: { ar: 'OH⁻ أو EtO⁻', en: 'Small base', x: () => 96, y: () => 116, lx: 96, ly: 112 },
    bulky: { ar: 'tert-butoxide الضخمة', en: 'Bulky base', x: () => 96, y: () => 116, lx: 96, ly: 112 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    e2: { tab: ['E2', 'E2'], end: 9, ev: [cap(0, 'هاليد ألكيل: Br على Cα، وH على Cβ بالجهة المعاكسة.', 'An alkyl halide: Br on Cα, H on Cβ on the opposite side.'), [0.5, 'tag', 'anti'],
      cap(1.5, 'قاعدة قوية (OH⁻ أو RO⁻) بتيجي على الـ H…', 'A strong base (OH⁻, RO⁻) comes for the H…'),
      cap(4, '…بنفس اللحظة الـ H بيروح، الـ Br بيطلع، والرابطة المزدوجة بتتكوّن.', '…in one step: H removed, Br leaves, C=C forms.'), [4, 'tag', 'one'], [6, 'tag', 'alk']] },
    e1: { tab: ['E1', 'E1'], end: 10, ev: [cap(0, 'هاليد ثالثي، والقاعدة ضعيفة (ماء أو كحول).', 'A tertiary halide, a weak base (water, alcohol).'),
      cap(1.5, 'أول شي الـ Br بيطلع لحاله: هاي الخطوة البطيئة.', 'First Br leaves alone: the slow step.'), [2.5, 'tag', 'slow'],
      cap(4, 'بيضل كاربوكاتيون، زي الـ SN1.', 'A carbocation is left, as in SN1.'), [4, 'tag', 'cat'],
      cap(6.5, 'وبعدين القاعدة بتسحب H من الكربون الجار، فبيطلع الألكين.', 'Then the base removes a neighbouring H → alkene.'), [6.5, 'tag', 'weak'], [8.5, 'tag', 'alk']] },
    zait: { tab: ['زايتسيف', 'Zaitsev'], end: 13, ev: [cap(0, 'لما في أكتر من H ممكن ينسحب، في أكتر من ألكين.', 'With more than one β-H there is more than one alkene.'),
      cap(2, 'مع قاعدة صغيرة: الألكين الأكتر استبدالاً (الأثبت) هو الأساسي.', 'Small base: the more substituted (more stable) alkene dominates.'), [2, 'tag', 'base'],
      cap(7.5, 'مع قاعدة ضخمة زي tert-butoxide: بتوصل للـ H الأسهل، فالأقل استبدالاً بيزيد.', 'Bulky tert-butoxide reaches the easier H: the less substituted wins.'), [7.5, 'tag', 'bulky']] },
  };
  S.def('e1e2', { dive: 'flask', title: 'الإزالة E2 وE1', W, H, order: ['e2', 'e1', 'zait'], scenes, tags, fresh, step, paint });
})();
