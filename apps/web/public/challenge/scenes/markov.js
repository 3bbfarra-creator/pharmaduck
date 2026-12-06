/* مشهد «إضافة HBr للبروبين» (2026-12-05): CH3–CH=CH2.
   markov — قاعدة ماركوفنيكوف: الـ H⁺ بيروح للكربون اللي عليه هيدروجينات أكتر (CH2)، فبيطلع كاربوكاتيون ثانوي أثبت
            على الكربون الوسطاني، والـ Br⁻ بيرتبط فيه: 2-بروموبروبان.
   anti   — مع البيروكسيد (ROOR) التفاعل بيصير بالجذور الحرة: ذرة الـ Br بتروح للطرف (CH2) وبيطلع جذر ثانوي أثبت،
            وبعدين H: 1-بروموبروبان (عكس ماركوفنيكوف). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const C = [[56, 70], [96, 62], [136, 70]];      // C1 (CH3) · C2 (CH) · C3 (CH2)
  const fresh = (key) => P.base({ key, h: { x: 120, y: 12 }, br: { x: 150, y: 14 }, dbl: 1, cat: 0 });
  function step(s) {
    const t = s.t, anti = s.key === 'anti';
    // first piece goes to C3 (the CH2 end), the second to C2
    const first = anti ? s.br : s.h, second = anti ? s.h : s.br;
    const k1 = P.ease((t - 1.5) / 2.2), k2 = P.ease((t - 5.2) / 2.2);
    first.x = P.lerp(anti ? 150 : 120, C[2][0] + 6, k1); first.y = P.lerp(anti ? 14 : 12, C[2][1] + 16, k1);
    second.x = P.lerp(anti ? 120 : 150, C[1][0], k2); second.y = P.lerp(anti ? 12 : 14, C[1][1] - 18, k2);
    s.dbl = t < 2.8 ? 1 : 0; s.cat = t > 2.8 && t < 6.6 ? 1 : 0;
  }
  function atom(g, x, y, r, c) { P.disc(g, x, y, r, c); P.disc(g, x - 1, y - 1, 1, 'rgba(255,255,255,.4)'); }
  function paint(g, s) {
    P.stripes(g, 0, H, '#141d2b', '#172133', 6);
    P.line(g, C[0][0], C[0][1], C[1][0], C[1][1], '#94a3b8', 2);
    P.line(g, C[1][0], C[1][1], C[2][0], C[2][1], '#94a3b8', 2);
    if (s.dbl) P.line(g, C[1][0] + 2, C[1][1] + 5, C[2][0] - 2, C[2][1] + 5, '#94a3b8', 2);
    C.forEach(([x, y]) => atom(g, x, y, 7, '#334155'));
    if (s.cat) { const i = 1; for (let r = 11; r < 14; r += 1) P.ring(g, C[i][0], C[i][1], r, s.key === 'anti' ? 'rgba(167,139,250,.6)' : 'rgba(250,204,21,.6)'); }
    atom(g, s.h.x, s.h.y, 4, '#e2e8f0'); atom(g, s.br.x, s.br.y, 7, '#a16207');
    if (s.key === 'anti' && s.t < 3) { atom(g, 24, 18, 5, '#f472b6'); atom(g, 34, 18, 5, '#f472b6'); }   // peroxide
  }
  const lab = (ar, f) => ({ ar, en: '', always: true, x: () => f()[0], y: () => f()[1] });
  const tags = {
    c1: lab('CH3', () => [C[0][0], C[0][1] + 14]), c2: lab('CH', () => [C[1][0], C[1][1] + 14]), c3: lab('CH2', () => [C[2][0], C[2][1] + 14]),
    h: { ar: 'H', en: '', always: true, x: (s) => s.h.x, y: (s) => s.h.y - 8 }, br: { ar: 'Br', en: '', always: true, x: (s) => s.br.x, y: (s) => s.br.y - 11 },
    cat: { ar: 'كاربوكاتيون ثانوي: أثبت', en: '2° carbocation (more stable)', x: () => C[1][0], y: () => C[1][1] - 12, lx: 60, ly: 20 },
    rad: { ar: 'جذر ثانوي: أثبت', en: '2° radical (more stable)', x: () => C[1][0], y: () => C[1][1] - 12, lx: 60, ly: 20 },
    per: { ar: 'بيروكسيد', en: 'ROOR · radicals', x: () => 29, y: () => 18, lx: 40, ly: 50 },
    prod: { ar: 'الناتج', en: 'Product', x: () => C[1][0], y: () => C[1][1], lx: 150, ly: 110 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    markov: { tab: ['ماركوفنيكوف', 'Markovnikov'], end: 10, ev: [cap(0, 'بروبين + HBr: وين بيروح الـ H ووين الـ Br؟', 'Propene + HBr: where do H and Br go?'),
      cap(1.6, 'الـ H⁺ بيروح للكربون اللي عليه هيدروجينات أكتر (CH2).', 'H⁺ adds to the carbon that already has more H (CH₂).'),
      cap(3.2, 'فبيطلع كاربوكاتيون ثانوي على الكربون الوسطاني، وهو الأثبت.', 'This leaves the more stable 2° carbocation in the middle.'), [3.2, 'tag', 'cat'],
      cap(6.6, 'الـ Br⁻ بيرتبط بالوسطاني: 2-بروموبروبان.', 'Br⁻ bonds there → 2-bromopropane.'), [7, 'tag', 'prod']] },
    anti: { tab: ['مع بيروكسيد', 'With peroxide'], end: 10, ev: [cap(0, 'مع البيروكسيد التفاعل بالجذور الحرة.', 'With a peroxide the reaction goes by free radicals.'), [0.4, 'tag', 'per'],
      cap(1.6, 'ذرة الـ Br بتروح للطرف (CH2) أول…', 'A Br atom adds to the end carbon (CH₂) first…'),
      cap(3.2, '…فبيطلع جذر ثانوي أثبت على الوسطاني.', '…leaving the more stable 2° radical in the middle.'), [3.2, 'tag', 'rad'],
      cap(6.6, 'وبعدين H: 1-بروموبروبان، عكس ماركوفنيكوف.', 'Then H: 1-bromopropane (anti-Markovnikov).'), [7, 'tag', 'prod']] },
  };
  S.def('markov', { dive: 'flask', title: 'إضافة HBr: ماركوفنيكوف', W, H, order: ['markov', 'anti'], scenes, tags, fresh, step, paint });
})();
