/* مشهد «الـ pH والذوبان» (2026-12-24)، لفصل المحاليل بالصيدلانيات (ceutics-data.js sol 2): حمض ضعيف pKa 5، والـ pH بيمرق عنه */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const ph = (t) => (t < 2.6 ? 3 : t < 7 ? P.lerp(3, 5, P.k(t, 2.6, 4.8)) : P.lerp(5, 7, P.k(t, 7.4, 9.6))), ion = (p) => 1 / (1 + 10 ** (5 - p));
  function paint(g, s) {
    const t = s.t, p = ph(t), f = ion(p); P.stripes(g, 0, 132, '#12283a', '#162f44', 6);
    P.rect(g, 24, 16, 3, 88, '#cbd5e1'); P.rect(g, 135, 16, 3, 88, '#cbd5e1'); P.rect(g, 24, 102, 114, 3, '#cbd5e1'); P.grad(g, 27, 28, 108, 102, '#3b82a6', '#1e4e6b'); P.rect(g, 27, 28, 108, 1, '#bae6fd');
    // crystals at the bottom shrink as the drug ionises
    const left = Math.round(P.lerp(17, 1, f)); for (let i = 0; i < 17; i += 1) if (i < left) P.cell(g, 34 + (i % 9) * 10.5 + (i > 8 ? 5 : 0), 93 - (i > 8 ? 8 : 0), 9, 8, '#f8fafc', '#64748b');
    const n = Math.round(4 + f * 26); for (let i = 0; i < n; i += 1) { const x = 36 + (i * 37 + t * (3 + i % 3)) % 90, y = 36 + (i * 23) % 44 + Math.sin(t * 1.4 + i) * 3, neg = (i * 7) % 30 / 30 < f; P.blob(g, x, y, 4, 4, neg ? '#fb7185' : '#e2e8f0', '#1f2937', '#fff'); if (neg) P.rect(g, x - 1, y, 3, 1, '#fff'); }
    P.cell(g, 152, 20, 14, 86, '#0b1f26', '#94a3b8'); P.grad(g, 154, Math.round(104 - f * 82), 10, 104, '#fb7185', '#9f1239'); P.txt(g, 175, 24, '100%', '#fecdd3'); P.txt(g, 173, 63, '50%', '#fecdd3');
    for (let x = 0; x < 160; x += 1) P.rect(g, 16 + x, 114, 1, 6, x < 80 ? P.mix('#ef4444', '#facc15', x / 80) : P.mix('#facc15', '#3b82f6', (x - 80) / 80)); const X = (q) => 16 + (q - 2) / 6 * 160; P.rect(g, X(5), 111, 1, 12, '#fff'); P.txt(g, X(5), 127, 'PKA 5', '#fff'); P.rect(g, X(p) - 1, 110, 3, 13, '#0f172a'); P.rect(g, X(p), 111, 1, 11, '#fef08a'); if (Math.abs(p - 5) > 0.6) P.txt(g, X(p), 127, 'PH', '#fef08a');
  }
  const tags = { un: T('غير متأيّن', 'Un-ionized: HA', 60, 95, 62, 56), eq: T('نص ونص', 'pH = pKa', 158, 62, 82, 20), io: T('متأيّن', 'Ionized: A⁻', 82, 54, 82, 20), m: T('نسبة التأيّن', '% ionized', 159, 60, 160, 16) };
  const scenes = { acid: { tab: ['حمض ضعيف', 'Weak acid'], end: 12.5, focus: false, ev: [cap(0, 'حمض ضعيف pKa تبعه 5. تحت الـ pKa معظمه غير متأيّن، وذوبانه قليل.', 'A weak acid with pKa 5. Below its pKa it is mostly un-ionized and poorly soluble.'), [0.4, 'tag', 'un'], [1, 'tag', 'm'], cap(4.6, 'عند pH = pKa: نصه متأيّن ونصه لأ.', 'At pH = pKa: half ionized, half not.'), [4.8, 'tag', 'eq'],
    cap(7.4, 'فوق الـ pKa التأيّن بيكتر، والبلورات بتذوب.', 'Above the pKa ionization rises and the crystals dissolve.'), [8.4, 'tag', 'io'], cap(9.8, 'عند pH 7، فرق وحدتين: حوالي 99% متأيّن. والقاعدة بالعكس، بتذوب أكتر تحت الـ pKa.', 'At pH 7, two units up: about 99% ionized. A base is the opposite: more soluble below its pKa.')] } };
  S.def('phdissolve', { dive: 'flask', title: 'الـ pH والذوبان', order: ['acid'], scenes, tags, paint });
})();
