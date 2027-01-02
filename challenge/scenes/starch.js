/* مشهد «النشا واليود» (2026-12-24)، لفصل الكربوهيدرات 2 (biochem-data.js carb2 3): النشا بيتقطّع ولون اليود بيبهت خطوة خطوة */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const N = 24, COL = ['#1d4ed8', '#7c3aed', '#dc2626', '#fcd9a0'], LEN = [24, 12, 6, 2], stage = (t) => (t < 3.4 ? 0 : t < 6.8 ? 1 : t < 10.2 ? 2 : 3), T0 = [0, 3.4, 6.8, 10.2];
  function paint(g, s) {
    const t = s.t, n = stage(t), q = P.k(t, T0[n], T0[n] + 1.2); P.stripes(g, 0, 132, '#10303c', '#143945', 6);
    const pos = (i, m) => { const L = LEN[m], j = Math.floor(i / L), c = N / L; return [12 + i * 5.2 + (c > 1 ? (j - (c - 1) / 2) * (m === 1 ? 6 : 1.5) : 0), 62 + Math.sin(i * 0.85) * 9 + (m === 0 ? 0 : m === 1 ? (j ? 18 : -18) : m === 2 ? [-26, 18, -10, 30][j] : ((j * 7) % 5 - 2) * 15)]; };
    let prev = null; for (let i = 0; i < N; i += 1) { const a = pos(i, Math.max(0, n - 1)), b = pos(i, n), x = P.lerp(a[0], b[0], q), y = P.lerp(a[1], b[1], q); if (prev && i % LEN[n]) P.line(g, prev[0], prev[1], x, y, '#fde68a', 1); prev = [x, y]; P.blob(g, x, y, 4, 4, '#a3e635', '#3f6212', '#ecfccb'); }
    if (n < 3) for (let i = 0; i < 10 - n * 3; i += 1) { const [x, y] = pos(i * 2 + 2, n); P.blob(g, x, y + 8 * Math.cos(i), 2, 2, '#7c3aed', '#2e1065'); }
    for (let k = 0; k < 3; k += 1) if (t > T0[k + 1] - 1.4 && t < T0[k + 1] + 0.5) { const w = Math.abs(Math.sin(t * 9)) * 3, x = P.lerp(150, 78 - k * 22, P.k(t, T0[k + 1] - 1.4, T0[k + 1] - 0.1)), y = 60 + k * 6; P.blob(g, x, y - 5 - w, 11, 7, '#fb923c', '#7c2d12', '#ffedd5'); P.blob(g, x, y + 5 + w, 11, 7, '#f97316', '#7c2d12', '#ffedd5'); }
    // the iodine tube
    P.rect(g, 157, 22, 22, 3, '#cbd5e1'); P.cell(g, 159, 24, 18, 92, '#0b1f26', '#cbd5e1'); const c = P.mix(COL[Math.max(0, n - 1)], COL[n], q); P.rect(g, 161, 46, 14, 68, c); P.rect(g, 161, 46, 14, 1, '#fff'); P.rect(g, 163, 48, 2, 60, 'rgba(255,255,255,.3)');
  }
  const tags = { st: T('النشا', 'Starch', 70, 60, 60, 34), io: T('مع اليود: أزرق', 'Iodine: blue', 168, 60, 130, 20), am: T('Amylase', 'بيقطع α1→4', 86, 54, 76, 22), v: T('Amylodextrin', 'بنفسجي', 168, 60, 124, 20), r: T('Erythrodextrin', 'أحمر', 168, 60, 124, 20), m: T('α-maltose', 'سكرين سكرين', 40, 62, 60, 22) };
  const scenes = { cut: { tab: ['التقطيع', 'Hydrolysis'], end: 14, focus: false, ev: [cap(0, 'سلسلة نشا طويلة مع اليود بتعطي أزرق.', 'A long starch chain gives blue with iodine.'), [0.3, 'tag', 'st'], [0.6, 'tag', 'io'], cap(2.4, 'الـ amylase بيقطع روابط α1→4 بشكل عشوائي.', 'Amylase cuts α1→4 bonds at random.'), [2.8, 'tag', 'am'], cap(4, 'قطع أقصر: amylodextrin، واللون بنفسجي.', 'Shorter pieces: amylodextrin, violet.'), [4.6, 'tag', 'v'],
    cap(7.2, 'أقصر كمان: erythrodextrin، واللون أحمر، وبيختزل بندكت شوي.', 'Shorter still: erythrodextrin, red, slightly reducing.'), [7.8, 'tag', 'r'], cap(10.6, 'وبالآخر maltose، ولون اليود راح.', 'In the end maltose, and the iodine colour is gone.'), [11, 'tag', 'm']] } };
  S.def('starch', { dive: 'flask', title: 'النشا واليود', order: ['cut'], scenes, tags, paint });
})();
