/* مشهد «عدم الانفصال» (2026-12-06), for genetics-data.js (human, sec 4):
   meiosis — chromosome 21 only: the duplicated homologues (one from each parent) separate in meiosis I, the sister
             chromatids separate in meiosis II, and each of the four gametes gets one copy (haploid) (slides 178, 193).
   trisomy — nondisjunction in meiosis I: both homologues go to the same cell, so two gametes carry two copies (n+1)
             and two carry none (n−1). An n+1 egg fertilised by a normal sperm gives three copies of 21: Down syndrome,
             47 chromosomes (slides 198, 201). */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const fresh = (key) => P.base({ key, d1: 0, d2: 0, fer: 0 });

  function step(s) {
    const t = s.t;
    s.d1 = P.ease(clamp((t - 1.6) / 2.4));
    s.d2 = P.ease(clamp((t - 5) / 2.4));
    s.fer = s.key === 'trisomy' ? clamp((t - 8.6) / 2.2) : 0;
  }

  // one chromosome 21: two sister chromatids (dup) or one
  function chrom(g, x, y, c, dup) {
    x = Math.round(x); y = Math.round(y);
    const e = c === '#60a5fa' ? '#1e3a8a' : '#7f1d1d';
    if (dup) { P.rect(g, x - 3, y - 6, 2, 12, c); P.rect(g, x + 1, y - 6, 2, 12, c); P.rect(g, x - 3, y - 1, 6, 2, e); }
    else { P.rect(g, x - 1, y - 6, 2, 12, c); P.rect(g, x - 1, y - 1, 2, 2, e); }
  }
  function cell(g, x, y, r) { P.blob(g, x, y, r, r, 'rgba(253,230,138,.28)', '#ca8a04', 'rgba(255,255,255,.3)'); }

  function paint(g, s) {
    const t = s.t, bad = s.key === 'trisomy';
    P.stripes(g, 0, H, '#1d1830', '#221c38', 6);
    const B = '#60a5fa', R = '#f87171';
    // parent cell → two cells (meiosis I) → four gametes (meiosis II)
    const X0 = 26, X1 = 84, X2 = 146;
    if (s.d1 < 0.35) {
      const sep = s.d1;
      cell(g, X0 + sep * 10, 66, 18);
      chrom(g, X0 - 4 + sep * 10, 66 - (bad ? 0 : sep * 10), B, 1);
      chrom(g, X0 + 4 + sep * 10, 66 + (bad ? 0 : sep * 10), R, 1);
    }
    if (s.d1 >= 0.35) {
      const k = s.d1, ya = P.lerp(66, 38, k), yb = P.lerp(66, 94, k), x = P.lerp(X0 + 10, X1, k);
      if (s.d2 < 0.35) {
        cell(g, x, ya, 14); cell(g, x, yb, 14);
        if (!bad) { chrom(g, x, ya, B, 1); chrom(g, x, yb, R, 1); }
        else { chrom(g, x - 4, ya, B, 1); chrom(g, x + 4, ya, R, 1); }
      }
      if (s.d2 >= 0.35) {
        const q = s.d2, xs = P.lerp(X1, X2, q);
        const ys = [P.lerp(ya, 18, q), P.lerp(ya, 50, q), P.lerp(yb, 82, q), P.lerp(yb, 114, q)];
        ys.forEach((y, i) => {
          if (bad && i === 0 && s.fer >= 1) return;
          const gx = bad && i === 0 && s.fer > 0 ? P.lerp(xs, 120, s.fer) : xs, gy = bad && i === 0 && s.fer > 0 ? P.lerp(y, 66, s.fer) : y;
          cell(g, gx, gy, 10);
          if (!bad) chrom(g, gx, gy, i < 2 ? B : R, 0);
          else if (i < 2) { chrom(g, gx - 3, gy, B, 0); chrom(g, gx + 3, gy, R, 0); }
        });
        if (bad) {
          // the normal sperm with one copy swims in
          if (s.fer > 0) {
            const sx = P.lerp(186, 126, s.fer), sy = 66;
            if (s.fer < 1) { P.blob(g, sx, sy, 3, 2, '#e2e8f0', '#64748b'); for (let k = 0; k < 8; k += 1) P.px(g, sx + 3 + k, sy + Math.round(Math.sin(t * 12 + k) * 1.5), 1, 1, '#e2e8f0'); chrom(g, sx, sy - 6, '#34d399', 0); }
            if (s.fer >= 1) { P.blob(g, 120, 66, 14, 14, 'rgba(167,243,208,.25)', '#059669'); chrom(g, 114, 66, B, 0); chrom(g, 120, 66, R, 0); chrom(g, 126, 66, '#34d399', 0); P.glow(g, 120, 66, 22, '52,211,153', 0.25); }
          }
        }
      }
    }
  }

  const tags = {
    pair: { ar: 'زوج 21: من الأم ومن الأب', en: 'Chromosome 21 pair', x: () => 26, y: () => 60, lx: 34, ly: 112 },
    m1: { ar: 'Meiosis I: المتماثلات بتنفصل', en: 'Meiosis I: homologues part', x: () => 84, y: () => 38, lx: 84, ly: 12 },
    m2: { ar: 'Meiosis II: الكروماتيدات بتنفصل', en: 'Meiosis II: chromatids part', x: () => 146, y: () => 50, lx: 120, ly: 122 },
    hap: { ar: 'كل مشيج: نسخة وحدة (n)', en: 'Each gamete: one copy (n)', x: () => 146, y: () => 82, lx: 60, ly: 122 },
    nd: { ar: 'ما انفصلوا!', en: 'Nondisjunction', x: () => 84, y: () => 38, lx: 84, ly: 12 },
    plus: { ar: 'n+1: نسختين', en: 'n+1: two copies', x: () => 146, y: () => 18, lx: 104, ly: 18 },
    minus: { ar: 'n−1: ولا نسخة', en: 'n−1: none', x: () => 146, y: () => 114, lx: 104, ly: 122 },
    sperm: { ar: 'حيوان منوي طبيعي', en: 'A normal sperm', x: () => 170, y: () => 66, lx: 168, ly: 40 },
    tri: { ar: 'تلات نسخ: Trisomy 21 = 47', en: 'Three copies: Down syndrome', x: () => 120, y: () => 66, lx: 60, ly: 96 },
  };
  const cap = (t, ar, en) => [t, 'cap', ar, en];
  const scenes = {
    meiosis: { tab: ['الطبيعي', 'Normal meiosis'], end: 10, ev: [
      cap(0, 'خلية بزوج كروموسوم 21 متضاعف: واحد من الأم وواحد من الأب.', 'A cell with a duplicated chromosome 21 pair: one maternal, one paternal.'), [0.4, 'tag', 'pair'],
      cap(2, 'بالانقسام المنصّف الأول، المتماثلين بينفصلوا.', 'In meiosis I the homologues separate.'), [3, 'tag', 'm1'],
      cap(5.2, 'بالتاني، الكروماتيدات الشقيقة بتنفصل.', 'In meiosis II the sister chromatids separate.'), [6.4, 'tag', 'm2'],
      cap(7.8, 'أربع أمشاج، بكل واحد نسخة وحدة من 21: أحادية (n).', 'Four gametes, each with one copy of 21: haploid (n).'), [8, 'tag', 'hap']] },
    trisomy: { tab: ['عدم الانفصال', 'Nondisjunction'], end: 13, ev: [
      cap(0, 'نفس الخلية...', 'The same cell...'), [0.4, 'tag', 'pair'],
      cap(2, '...بس المتماثلين ما انفصلوا بالأول: راحوا سوا لخلية وحدة.', '...but the homologues fail to separate in meiosis I and go together.'), [3, 'tag', 'nd'],
      cap(5.6, 'مشيجين فيهم نسختين (n+1)، ومشيجين ما فيهم ولا نسخة (n−1).', 'Two gametes carry two copies (n+1), two carry none (n−1).'), [6.6, 'tag', 'plus'], [7.4, 'tag', 'minus'],
      cap(8.8, 'بويضة n+1 مع حيوان منوي طبيعي...', 'An n+1 egg meets a normal sperm...'), [9, 'tag', 'sperm'],
      cap(11, '...تلات نسخ من 21: متلازمة داون، 47 كروموسوم.', '...three copies of 21: Down syndrome, 47 chromosomes.'), [11.2, 'tag', 'tri']] },
  };
  S.def('nondisj', { dive: 'people', title: 'عدم الانفصال', W, H, order: ['meiosis', 'trisomy'], scenes, tags, fresh, step, paint });
})();
