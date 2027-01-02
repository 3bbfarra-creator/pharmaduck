/* مشهد «IV وIM وSC» (2026-12-24)، لفصل الحقن (ceutics2-data.js par 2): التلات طرق مع بعض، وجنبهم منحنى الدم لكل واحد */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, T = P.tag, cap = P.cap;
  const R = [{ x: 24, y: 96, c: '#f87171', a: 1.2 }, { x: 62, y: 84, c: '#fbbf24', a: 1.2 }, { x: 100, y: 46, c: '#38bdf8', a: 1.2 }];
  const CV = [(h) => Math.exp(-h * 0.42), (h) => 1.55 * (Math.exp(-h * 0.34) - Math.exp(-h * 1.7)) * 0.72, (h) => 1.9 * (Math.exp(-h * 0.26) - Math.exp(-h * 0.62)) * 0.8];
  function paint(g, s) {
    const t = s.t; P.rect(g, 0, 0, 124, 26, '#16303a'); for (let i = 0; i < 11; i += 1) P.cell(g, i * 12 - 3, 24, 12, 6, '#f7cbb2', '#a35f48'); P.grad(g, 0, 30, 124, 38, '#efb397', '#e09b7e'); P.rect(g, 0, 38, 124, 24, '#fcd34d'); for (let r = 0; r < 3; r += 1) for (let i = 0; i < 12; i += 1) P.blob(g, i * 11 - r * 4, 42 + r * 8, 6, 5, '#fde68a', '#d97706'); P.rect(g, 0, 62, 124, 44, '#a03244'); for (let i = 0; i < 6; i += 1) { P.rect(g, 0, 63 + i * 7, 124, 5, '#c04a5c'); for (let x = (i % 2) * 6; x < 124; x += 11) P.rect(g, x, 63 + i * 7, 1, 5, '#8a2638'); }
    P.vessel(g, 100, 132, t, { w: 124, n: 6, v: 18, lumen: ['#1e3a8a', '#172554'] }); P.vessel(g, 88, 104, t, { x0: 0, w: 42, n: 3, v: 14, lumen: ['#1e3a8a', '#172554'] }); P.rect(g, 6, 100, 30, 8, '#1c357f');
    R.forEach((r, i) => { const d = P.k(t, 0.4 + i * 0.4, 1.8 + i * 0.4), y = P.lerp(-30, r.y, d); P.rect(g, r.x, y - 40, 1, 41, '#e2e8f0'); P.cell(g, r.x - 5, y - 74, 11, 36, '#e0f2fe', '#64748b'); const pu = P.k(t, 2.6, 4); P.rect(g, r.x - 3, y - 71 + pu * 26, 7, 30 - pu * 26, r.c); P.rect(g, r.x - 1, y - 84 + pu * 26, 3, 14, '#64748b'); });
    // the depots empty into the blood at their own speed
    if (t > 2.8) R.forEach((r, i) => { const h = (t - 3) * 0.8, left = i ? Math.max(0, i === 1 ? Math.exp(-h * 0.75) : Math.exp(-h * 0.3)) : 0, up = P.k(t, 2.8, 4); if (i) { const n = Math.round(12 * left * up); for (let k = 0; k < n; k += 1) P.mol(g, r.x + Math.cos(k * 2.4) * (2 + k * 0.8), r.y + 3 + Math.sin(k * 2.4) * (1.5 + k * 0.6), r.c); }
      const m = i === 0 ? 5 : i === 1 ? 4 : 2; for (let k = 0; k < m; k += 1) { const q = ((t - 2.8) * (i === 0 ? 0.6 : i === 1 ? 0.45 : 0.25) + k / m) % 1; if (q > (t - 2.8) * 0.5) continue; P.mol(g, i === 0 ? r.x + q * 90 : r.x + Math.sin(k * 3) * 6 + q * 8, i === 0 ? 112 + (k * 5) % 10 : P.lerp(r.y + 6, 114, q), r.c); } });
    // blood level of each
    P.rect(g, 124, 0, 68, 132, '#0b1f26'); P.rect(g, 132, 16, 1, 100, '#64748b'); P.rect(g, 132, 116, 56, 1, '#64748b'); const hx = (x) => (x - 133) / 55 * 9, lim = 133 + Math.max(0, Math.min(1, (t - 3) / 8.5)) * 55; CV.forEach((f, i) => { if (t > 3) P.plot(g, 133, lim, (x) => 115 - f(hx(x)) * 92, R[i].c, 2); });
  }
  const tags = { iv: T('IV', 'وريد', 24, 98, 30, 128), im: T('IM', 'عضل', 62, 88, 88, 128), sc: T('SC', 'دهن تحت الجلد', 100, 48, 92, 78), c1: T('IV: أعلى إشي بالبداية', '100%', 136, 34, 152, 18), c2: T('IM: التاني', '1–3 mL', 144, 66, 160, 50), c3: T('SC: أبطأ', '~1 mL', 152, 86, 164, 76) };
  const scenes = { three: { tab: ['التلاتة مع بعض', 'Side by side'], end: 14, focus: false, ev: [cap(0, 'نفس الدواء بتلات طرق: بالوريد، بالعضل، وتحت الجلد.', 'The same drug three ways: vein, muscle, under the skin.'), [1.4, 'tag', 'iv'], [2.2, 'tag', 'im'], [3, 'tag', 'sc'], cap(4, 'الـ IV كله بالدم فوراً: استجابة سريعة و100% bioavailability.', 'IV is all in the blood at once: fast, 100% bioavailable.'), [4.6, 'tag', 'c1'],
    cap(7.2, 'الـ IM تاني واحد بالسرعة، والمحلول المائي أسرع من المعلّق أو الزيتي.', 'IM comes second; an aqueous solution is faster than a suspension or oil.'), [7.4, 'tag', 'c2'], cap(10.4, 'الـ SC بطبقة الدهن: أبطأ. وهاد طريق الإنسولين.', 'SC sits in fat: slower. This is the insulin route.'), [10.6, 'tag', 'c3']] } };
  S.def('injroutes', { dive: 'body:heart', figure: true, title: 'IV وIM وSC', order: ['three'], scenes, tags, paint });
})();
