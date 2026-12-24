/* PharmaDuck — محرّك التخطيط window.pdEcg (2026-12-22). كل شريط من معادلات، مش صور، وما بيعرف إشي عن الصفحة.
   wave(params, seconds, seed)  → { samples (mV), fs, marks }
   mount(el, { params, lead, live, ghost, highlight, seconds, seed, aria }) → { set, play, pause, destroy, … }
   mount بـ samples (Float32Array من unpack) بدل params: شريط حقيقي، نفس الورقة والمقياس، وبلا علامات (فما في تظليل ولا قياس)
   measure(params, seed)        → { hr, pr, qrs, qt, qtc, qtcF } (اللي مش موجود بالنظم = null)
   params بالوحدات السريرية، وبتوصف lead II:
     hr، pr، qrs، qt بالـ ms · pw/tw عرض P و T بالـ ms · p q r s t u st dig prd r2 delta ارتفاعات بالـ mV
     rw/rc عرض ومركز R جوّا الـ QRS (نسبة)، qs/qc نفس الإشي لـ Q · tsym لـ T متناظرة · rhythm: af | flutter | vt | vf | torsades | avblock | atblock
     avblock: kind mobitz1 (prs) | mobitz2 (keep) | third (prate)، flutter: frate، atblock: prate و ratio (P سريعة، ووحدة من كل ratio بتوصل)
     leads: { V1: { st: 0.2 } } ارتفاع مطلق لـ lead وحدة (I, II, V1–V6؛ الباقي بينحسب منهم)
   marks: مواقع كل موجة بالثواني { beats: [{ r, p, pr, qrs, st, t, u, qt }], ps, fl (موجات الرفرفة المخبّاية بالـ QRS), drops, base, run }؛ التظليل والقياس واللمس بيقرؤوا منها. */
(() => {
  if (window.pdEcg) return;
  const FS = 500;
  const NORMAL = { hr: 70, pr: 160, qrs: 90, qt: 380, pw: 100, tw: 170, p: 0.14, q: -0.08, r: 1.0, s: -0.18, t: 0.28, u: 0, st: 0, dig: 0, prd: 0, r2: 0, delta: 0, rw: 0.11, rc: 0.44, qc: 0.14, qs: 0.055 };
  const COMP = ['p', 'q', 'r', 's', 't', 'u', 'st', 'dig', 'prd', 'r2', 'delta'];
  const LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
  // ضوارب كل lead بالنسبة لـ II. الأطراف الأربعة الباقية (III, aVR, aVL, aVF) بتنحسب من I و II
  const wide = { I: 0.7, V1: 0.2, V2: 0.9, V3: 1, V4: 1.1, V5: 1, V6: 0.8 };
  const K = {
    p: { I: 0.6, V1: 0.4, V2: 0.6, V3: 0.6, V4: 0.7, V5: 0.7, V6: 0.7 },
    q: { I: 0.8, V1: 0, V2: 0, V3: 0, V4: 0.4, V5: 1, V6: 1 },
    r: { I: 0.65, V1: 0.2, V2: 0.4, V3: 0.8, V4: 1.3, V5: 1.5, V6: 1.15 },
    s: { I: 0.9, V1: 5, V2: 7, V3: 4.5, V4: 2.4, V5: 1.2, V6: 0.6 },
    t: { I: 0.7, V1: -0.2, V2: 1.3, V3: 1.5, V4: 1.5, V5: 1.2, V6: 0.9 },
    u: { I: 0.4, V1: 0.4, V2: 1.3, V3: 1.4, V4: 1, V5: 0.8, V6: 0.6 },
    st: wide, dig: wide, prd: wide,
    r2: { I: 0, V1: 0, V2: 0, V3: 0, V4: 0, V5: 0, V6: 0 },
    delta: { I: 0.7, V1: 0.4, V2: 0.6, V3: 0.8, V4: 1, V5: 1, V6: 0.9 }
  };

  const rng = (seed) => { let a = (seed || 1) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
  const full = (p) => ({ ...NORMAL, ...p });
  const gauss = (x, c, s) => { const d = (x - c) / s; return d > 4 || d < -4 ? 0 : Math.exp(-0.5 * d * d); };
  const step = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const bazett = (qt, hr) => qt / Math.sqrt(60 / hr);
  const fridericia = (qt, hr) => qt / Math.cbrt(60 / hr);

  function ampOf(P, comp, lead) {
    const one = (l) => { const o = P.leads && P.leads[l] && P.leads[l][comp]; return o != null ? o : l === 'II' ? P[comp] : P[comp] * K[comp][l]; };
    switch (lead) {
      case 'III': return one('II') - one('I');
      case 'aVF': return one('II') - one('I') / 2;
      case 'aVR': return -(one('I') + one('II')) / 2;
      case 'aVL': return one('I') - one('II') / 2;
      default: return one(lead);
    }
  }

  /* التوقيت: قائمة نبضات { at: بداية QRS بالثواني، pr, qt } و P لحالها { at } */
  function schedule(P, seconds, rnd) {
    const beats = [], ps = [], drops = [], RR = 60 / P.hr, end = seconds + 2;
    const kind = P.rhythm || 'sinus';
    const first = Math.max(0.3, P.pr / 1000 + 0.12);
    const beat = (at, o) => beats.push({ at, pr: P.pr, qt: P.qt, ...o });
    if (kind === 'af') {
      // RR عشوائي، وكل زوج بيعوّض بعضه عشان المعدل يضل مضبوط
      let t = 0.3 - RR;
      while (t < end) {
        const d = (0.12 + 0.2 * rnd()) * RR, up = rnd() < 0.5 ? 1 : -1;
        [RR + up * d, RR - up * d].forEach((rr) => { beat(t, { pr: null, qt: Math.min(P.qt, rr * 720) }); t += rr; });
      }
    } else if (kind === 'flutter') {
      for (let t = 0.3 - RR; t < end; t += RR) beat(t, { pr: null });
    } else if (kind === 'avblock') {
      const pp = 60 / P.prate;
      if (P.kind === 'third') {
        const off = rnd() * pp;
        for (let t = off - pp; t < end; t += pp) ps.push({ at: t, on: false });
        for (let t = 0.4 + rnd() * 0.3 - RR; t < end; t += RR) beat(t, { pr: null });
      } else {
        const pat = P.kind === 'mobitz1' ? P.prs.concat(null) : Array(P.keep).fill(P.pr).concat(null);
        for (let i = -pat.length, t = 0.12 - pat.length * pp; t < end; i++, t += pp) {
          const pr = pat[((i % pat.length) + pat.length) % pat.length];
          if (pr == null) { ps.push({ at: t, on: false }); drops.push([t, t + pp]); } else beat(t + pr / 1000, { pr });
        }
      }
    } else if (kind === 'atblock') {
      const pp = 60 / P.prate;
      for (let i = -P.ratio, t = 0.12 - P.ratio * pp; t < end; i++, t += pp) { if (i % P.ratio) ps.push({ at: t, on: false }); else beat(t + P.pr / 1000); }
    } else {
      const wob = kind === 'sinus' && !P.fixed ? 0.012 : 0;   // تنفس خفيف
      const ph = rnd() * 6;
      for (let i = -1, t = first - RR; t < end; i++) { beat(t, P.p === 0 ? { pr: null } : {}); t += RR * (1 + wob * Math.sin(i * 1.7 + ph)); }
    }
    return { beats, ps, drops };
  }

  const tShape = (P) => (P.tsym ? [0.2, 0.2] : [0.24, 0.16]);
  function addBeat(out, P, a, b) {   // a: ارتفاعات الـ lead، b: النبضة
    const w = P.qrs, [kl, kr] = tShape(P), sl = P.tw * kl, sr = P.tw * kr, tc = b.qt - 2.5 * sr, tOn = b.qt - P.tw;
    const pc = b.pr == null ? 0 : -b.pr + P.pw / 2, ps = P.pw / 5;
    const digC = w + 0.5 * (tc - w), digS = Math.max(20, (tc - w) * 0.27);
    const i0 = Math.max(0, Math.floor((b.at - (b.pr || 0) / 1000 - 0.05) * FS)), i1 = Math.min(out.length - 1, Math.ceil((b.at + (b.qt + 190) / 1000) * FS));
    for (let i = i0; i <= i1; i++) {
      const x = (i / FS - b.at) * 1000;   // ms من بداية QRS
      let v = 0;
      if (b.pr != null) {
        v += a.p * gauss(x, pc, ps);
        if (a.prd) v += a.prd * step(x, -b.pr + P.pw * 0.75, -b.pr + P.pw + 5) * (1 - step(x, -8, 6));
      }
      v += a.q * gauss(x, w * P.qc, w * P.qs) + a.r * gauss(x, w * P.rc, w * P.rw) + a.s * gauss(x, w * 0.77, w * 0.08);
      if (a.r2) v += a.r2 * gauss(x, w * (P.r2c || 0.84), w * 0.075);
      if (a.delta) v += a.delta * gauss(x, w * 0.3, w * 0.12);
      if (a.st) v += a.st * step(x, w * 0.68, w) * (1 - step(x, tc, b.qt));
      if (a.dig) v += a.dig * gauss(x, digC, digS);
      v += a.t * gauss(x, tc, x < tc ? sl : sr);
      if (a.u) v += a.u * gauss(x, b.qt + 75, 28);
      out[i] += v;
    }
    return { tOn };
  }

  function wave(params, seconds, seed, lead, only) {   // only: العلامات بلا رسم، للقياس
    const P = full(params), L = lead || 'II', rnd = rng(seed), n = Math.round(seconds * FS), out = new Float32Array(n);
    const marks = { beats: [], ps: [], fl: [], drops: [], base: [], run: null };
    const amp = {}; COMP.forEach((c) => { amp[c] = ampOf(P, c, L); });
    if (P.rhythm === 'vf') {
      const comps = [3.1, 4.3, 5.4, 6.7].map((f) => [f * (0.93 + rnd() * 0.14), rnd() * 6.28, 0.6 + rnd() * 0.5]);
      const wob = rnd() * 6;
      for (let i = 0; i < n; i++) { const t = i / FS; let v = 0; comps.forEach(([f, ph, k], j) => { v += k * Math.sin(6.283 * f * t + ph + 0.9 * Math.sin(1.3 * t * (j + 1) + wob)); }); out[i] = v * 0.24 * (P.r || 1) * (0.75 + 0.35 * Math.sin(1.9 * t + wob)); }
      marks.run = [0, seconds];
      return { samples: out, fs: FS, marks };
    }
    let S = schedule(P, seconds, rnd), stop = Infinity;
    if (P.rhythm === 'torsades') {
      // نبضتين QT طويلة، بعدها نبضة بدري بتيجي على T وبتبلّش السلسلة
      const at0 = 0.32, rr = 60 / (P.base || 55);
      S = { beats: [{ at: at0, pr: P.pr, qt: P.qt }, { at: at0 + rr, pr: P.pr, qt: P.qt }], ps: [], drops: [] };
      stop = at0 + rr + (P.qt - P.tw * 0.35) / 1000;
      const f = P.hr / 60, turn = 1.9 + rnd() * 0.4;
      for (let i = Math.ceil(stop * FS); i < n; i++) {
        const t = i / FS - stop, ph = (t * f) % 1, env = Math.sin(6.283 * t / (turn * 2) + 0.35);
        const c = 1.3 * gauss(ph, 0.4, 0.13) - 0.42;
        out[i] += P.r * 1.25 * (Math.sign(env) * Math.max(0.2, Math.abs(env))) * c * step(t, 0, 0.05);
      }
      marks.run = [stop, seconds];
      for (let t = stop; t < seconds; t += 1 / f) marks.beats.push({ r: t + 0.4 / f, qrs: [t, Math.min(seconds, t + P.qrs / 1000)], run: true });
    }
    if (!only) S.beats.forEach((b) => addBeat(out, P, amp, b));
    S.ps.forEach((p) => { const c = p.at + P.pw / 2000, s = P.pw / 5000; for (let i = Math.max(0, Math.floor((c - 4 * s) * FS)); i < Math.min(n, (c + 4 * s) * FS); i++) out[i] += amp.p * gauss(i / FS, c, s); });
    if (P.rhythm === 'af') {
      const fs = [5.6, 6.9, 8.3].map((f) => [f + rnd(), rnd() * 6.28]);
      for (let i = 0; i < n; i++) { const t = i / FS; let v = 0; fs.forEach(([f, ph], j) => { v += Math.sin(6.283 * f * t + ph + 1.4 * Math.sin((0.8 + j * 0.5) * t + ph)); }); out[i] += 0.028 * v * (P.f || 1); }
    }
    if (P.rhythm === 'flutter') {
      // أسنان منشار: نزول بطيء وطلوع أسرع، سالبة بـ II. الموجة بتضل ماشية تحت الـ QRS
      const f = P.frate / 60, a = 0.22 * (P.f || 1);
      for (let i = 0; i < n; i++) { const ph = (((i / FS - 0.3) * f + 0.35) % 1 + 1) % 1; out[i] += a * (ph < 0.68 ? 0.5 - ph / 0.68 : -0.5 + (ph - 0.68) / 0.32); }
    }
    /* العلامات */
    const fit = ([a, b]) => a >= 0 && b <= seconds;
    S.beats.forEach((b) => {
      const s = (ms) => b.at + ms / 1000, q = [s(0), s(P.qrs)];
      if (!fit(q)) return;
      const m = { r: s(P.qrs * P.rc), qrs: q };
      const put = (k, r) => { if (fit(r)) m[k] = r; };
      if (stop < Infinity && s(b.qt) > stop) { m.lead = true; } else { put('qt', [s(0), s(b.qt)]); put('t', [s(b.qt - P.tw), s(b.qt)]); }
      if (P.rhythm === 'vt') { delete m.qt; delete m.t; } else { put('st', [s(P.qrs), s(Math.max(P.qrs + 30, b.qt - P.tw))]); if (P.u) put('u', [s(b.qt + 10), s(b.qt + 145)]); }
      if (b.pr != null) { put('p', [s(-b.pr), s(-b.pr + P.pw)]); put('pr', [s(-b.pr), s(0)]); if (m.p) marks.ps.push([...m.p, true]); }
      marks.beats.push(m);
    });
    marks.beats.sort((a, b) => a.r - b.r);
    S.ps.forEach((p) => { const r = [p.at, p.at + P.pw / 1000]; if (fit(r)) marks.ps.push([...r, false]); });
    marks.ps.sort((a, b) => a[0] - b[0]);
    marks.drops = S.drops.filter((r) => r[0] >= 0 && r[0] < seconds - 0.3).map(([a, b]) => [a, Math.min(b, seconds)]);
    for (let i = 1; i < marks.beats.length; i++) { const a = marks.beats[i - 1], b = marks.beats[i]; if (a.t && !a.run) marks.base.push([a.t[1], b.qrs[0]]); }
    if (P.rhythm === 'vt') marks.run = [0, seconds];
    if (P.rhythm === 'flutter') { const w = 60 / P.frate; marks.fl = marks.beats.map((b) => [b.qrs[0] - 0.35 * w, b.qrs[0] + 0.65 * w]).filter(fit); }
    return { samples: out, fs: FS, marks };
  }

  /* شريط حقيقي من ecg-real.js: base64 → فروق zigzag varint بخطوة 5 µV → mV */
  function unpack(s) { const b = atob(s), out = []; let p = 0, z = 0, k = 0; for (let i = 0; i < b.length; i++) { const c = b.charCodeAt(i); z |= (c & 127) << k; if (c > 127) k += 7; else { p += z & 1 ? -(z + 1) / 2 : z / 2; out.push(p * 0.005); z = k = 0; } } return Float32Array.from(out); }
  const BARE = { beats: [], ps: [], fl: [], drops: [], base: [], run: null };

  const range = (...sets) => { let a = 0, b = 0; sets.flat().forEach((s) => s.forEach((v) => { if (v > a) a = v; if (v < b) b = v; })); return { hi: Math.ceil(a * 2 + 0.35) / 2, lo: Math.floor(b * 2 - 0.35) / 2 }; };

  function measure(params, seed) {
    if (params.rhythm === 'vf') return { hr: null, pr: null, qrs: null, qt: null, qtc: null, qtcF: null };
    const { marks } = wave(params, 40, seed, 'II', true), B = params.rhythm === 'torsades' ? marks.beats.filter((b) => b.run) : marks.beats;
    const mean = (k) => { const v = B.filter((b) => b[k]).map((b) => (b[k][1] - b[k][0]) * 1000); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
    const hr = Math.round((60 * (B.length - 1)) / (B[B.length - 1].r - B[0].r));
    const prs = B.filter((b) => b.pr).map((b) => Math.round((b.pr[1] - b.pr[0]) * 1000));
    const varies = prs.length && Math.max(...prs) - Math.min(...prs) > 30;
    const qt = ['af', 'flutter'].includes(params.rhythm) ? null : mean('qt');   // AF: RR متغيّر. الرفرفة: أسنان المنشار بتغطي نهاية T
    return { hr, pr: varies ? null : mean('pr'), prs: varies ? [Math.min(...prs), Math.max(...prs)] : undefined, qrs: mean('qrs'), qt, qtc: qt && Math.round(bazett(qt, hr)), qtcF: qt && Math.round(fridericia(qt, hr)) };
  }

  /* الطبيعي بنفس النبض: PR و QT بيقصروا لما النبض يسرع، زي القلب الحقيقي */
  function normalAt(hr) {
    const h = hr || 70, qt = Math.max(240, Math.min(440, 410 * Math.sqrt(60 / h)));
    return full({ hr: h, qt, tw: Math.min(170, qt * 0.45), pr: h > 130 ? 120 : 160, pw: h > 130 ? 80 : 100 });
  }
  /* مؤشر: params بين نقاط { v, …params } */
  function between(keys, v) {
    let i = 0; while (i < keys.length - 2 && v > keys[i + 1].v) i++;
    const a = keys[i], b = keys[i + 1], k = Math.max(0, Math.min(1, (v - a.v) / (b.v - a.v))), o = {};
    Object.keys({ ...a, ...b }).forEach((n) => { if (n === 'v') return; const x = a[n] != null ? a[n] : NORMAL[n], y = b[n] != null ? b[n] : NORMAL[n]; o[n] = typeof x === 'number' && typeof y === 'number' ? x + (y - x) * k : k < 0.5 ? x : y; });
    return o;
  }
  /* تغيير بسيط للألعاب، جوّا حدود الحالة: lim = { hr: [من، إلى], … } */
  function vary(params, seed, lim) {
    const r = rng(seed * 7 + 3), o = { ...params }, j = (k, pct) => {
      if (typeof params[k] !== 'number' || !params[k]) return;
      let v = params[k] * (1 + (r() * 2 - 1) * pct);
      const l = lim && lim[k]; if (l) { const m = (l[1] - l[0]) * 0.08; v = Math.max(l[0] + m, Math.min(l[1] - m, v)); }
      o[k] = ['hr', 'pr', 'qrs', 'qt'].includes(k) ? Math.round(v) : v;
    };
    const F = { r: NORMAL.r, s: NORMAL.s, t: NORMAL.t, p: NORMAL.p, ...params }; ['r', 's', 't', 'p'].forEach((k) => { if (params[k] == null) params = { ...params, [k]: F[k] }; });
    if (!['flutter', 'atblock'].includes(params.rhythm)) j('hr', 0.06);
    if (params.rhythm !== 'avblock') j('pr', 0.05);
    j('qrs', 0.04); j('qt', 0.02);
    ['r', 's', 't', 'p', 'u', 'dig'].forEach((k) => j(k, 0.12)); j('st', 0.08);
    return o;
  }

  /* ---------- الرسم ---------- */
  const CSS = `
.pdecg{--ecg-bg:#06231a;--ecg-1:rgba(110,231,183,.13);--ecg-2:rgba(110,231,183,.3);--ecg-ink:var(--pd-accent,#34d399);--ecg-ghost:rgba(255,255,255,.42);--ecg-hl:rgba(250,204,21,.24);--ecg-hlt:#fde68a;
  position:relative;direction:ltr;border-radius:14px;overflow:hidden;border:1px solid var(--pd-line,rgba(255,255,255,.12));background:var(--ecg-bg)}
html.pd-light .pdecg{--ecg-bg:#fffdfb;--ecg-1:rgba(220,90,90,.13);--ecg-2:rgba(220,90,90,.3);--ecg-ghost:rgba(15,40,30,.36);--ecg-hl:rgba(250,204,21,.34);--ecg-hlt:#854d0e;--ecg-ink:#047857}
html.pd-dusk .pdecg{--ecg-bg:#1a1026;--ecg-1:rgba(233,196,120,.12);--ecg-2:rgba(233,196,120,.27)}
.pdecg-sc{overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:thin}
.pdecg-in{position:relative}
.pdecg canvas{display:block}
.pdecg-sc:focus-visible{outline:2px solid var(--pd-accent,#34d399);outline-offset:-2px}`;
  let cssOn = false;
  function css() { if (cssOn) return; cssOn = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // وين يتظلّل: من العلامات بس
  function bands(marks, key) {
    if (key === 'drop') return marks.drops;
    if (key === 'fl') return marks.fl;
    if (key === 'base') return marks.base;
    if (key === 'run') return marks.run ? [marks.run] : [];
    if (key === 'ps') return marks.ps.map((p) => [p[0], p[1]]);
    if (key === 'rr') return marks.beats.slice(1).map((b, i) => [marks.beats[i].r, b.r]);
    return marks.beats.filter((b) => b[key]).map((b) => b[key]);
  }

  /* خيارات: view أقل ثواني لازم تبين بأول شاشة (بيصغّر المقياس كله، بلا مطّ) · rows أقل عدد أسطر محجوزة للأسماء */
  function mount(el, opts) {
    css();
    let o = { seconds: 10, seed: 1, lead: 'II', ...opts }, w = null, g = null, mm = 4, dead = false, raf = 0, t = 0, last = 0, seen = true, playing = !!o.live && !reduced(), hi = 2, lo = -1, head = 0;
    const box = document.createElement('div'); box.className = 'pdecg';
    box.innerHTML = '<div class="pdecg-sc" tabindex="0" role="img"><div class="pdecg-in"><canvas></canvas></div></div>';
    el.appendChild(box);
    const sc = box.firstChild, inner = sc.firstChild, cv = inner.firstChild, cx = cv.getContext('2d');
    if (o.plain) { sc.removeAttribute('tabindex'); sc.style.overflow = 'hidden'; box.style.pointerEvents = 'none'; }   // جوّا زر
    let W = 0, H = 0, C = {};
    const build = () => {
      w = o.samples ? { samples: o.samples, fs: FS, marks: BARE } : wave(o.params, o.seconds, o.seed, o.lead);
      g = o.ghost ? wave({ ...normalAt(o.params.hr), ...(o.ghost === true ? {} : o.ghost) }, o.seconds, o.seed, o.lead) : null;
      if (g && w.marks.beats[0] && g.marks.beats[0]) {   // نفس مكان أول نبضة
        const d = Math.round((w.marks.beats[0].qrs[0] - g.marks.beats[0].qrs[0]) * FS), s = g.samples; g = { samples: s.map((_, i) => s[i - d] || 0) };
      }
      const r = range([w, g].filter(Boolean).map((x) => x.samples)); hi = Math.max(o.hi || 1.5, r.hi); lo = Math.min(o.lo || -0.5, r.lo);
    };
    const size = () => {
      const bw = sc.clientWidth || 320;
      mm = o.mm || Math.max(4, Math.min(6, bw / 75));   // حوالي 3 ثواني عالموبايل، وبلا مطّ أبداً
      if (o.view) mm = Math.min(mm, bw / 25 / o.view);
      const rows = Math.max(o.rows || 0, o.live ? 0 : names().length); head = rows ? Math.ceil((rows * ROW + 6) / (5 * mm)) * 5 * mm : 0;
      W = o.live ? bw : Math.max(o.fit ? 0 : bw, Math.round(o.seconds * 25 * mm)); H = Math.round(head + (hi - lo) * 10 * mm);
      const dpr = Math.min(W > 1600 ? 1.5 : 2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; inner.style.width = W + 'px';
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = getComputedStyle(box); ['bg', '1', '2', 'ink', 'ghost', 'hl', 'hlt'].forEach((k) => { C[k] = s.getPropertyValue('--ecg-' + k).trim(); });
    };
    const X = (sec) => sec * 25 * mm, Y = (mv) => head + (hi - mv) * 10 * mm, ROW = 19, names = () => (o.highlight || []).filter((h) => h.label && bands(w.marks, h.key).length);
    function paper() {
      cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
      [[1, C['1']], [5, C['2']]].forEach(([k, c]) => {
        cx.strokeStyle = c; cx.lineWidth = 1; cx.beginPath();
        for (let x = 0; x <= W; x += k * mm) { cx.moveTo(x, 0); cx.lineTo(x, H); }
        for (let y = 0; y <= H + 0.5; y += k * mm) { cx.moveTo(0, y); cx.lineTo(W, y); }
        cx.stroke();
      });
    }
    function trace(s, color, lw, from, to, shift) {   // from/to بالثواني على الورقة، shift: وقت العينة
      cx.strokeStyle = color; cx.lineWidth = lw; cx.lineJoin = 'round'; cx.beginPath();
      const n = s.length, a = Math.max(0, Math.floor(from * FS)), b = Math.floor(to * FS);
      for (let i = a; i <= b; i++) { const k = i + Math.round((shift || 0) * FS); if (k < 0 || (!shift && k >= n)) continue; const v = s[k % n]; if (i === a) cx.moveTo(X(i / FS), Y(v)); else cx.lineTo(X(i / FS), Y(v)); }
      cx.stroke();
    }
    function draw() {
      if (dead || !W) return;
      paper();
      if (o.live) {
        const span = W / (25 * mm), at = t % span, base = t - at;
        trace(w.samples, C.ink, 2, 0, at, base);
        if (base >= span) trace(w.samples, C.ink, 2, at + 0.12, span, base - span);
        else if (!playing) trace(w.samples, C.ink, 2, 0, span, 0);
        return;
      }
      (o.highlight || []).forEach((h) => {
        const B = bands(w.marks, h.key); cx.fillStyle = C.hl;
        B.forEach(([a, b]) => { const pad = h.key === 'run' ? 0 : 0.008; cx.fillRect(X(a - pad), 0, X(b - a + 2 * pad), H); });
      });
      if (g) trace(g.samples, C.ghost, 1.6, 0, o.seconds, 0);
      trace(w.samples, C.ink, 2, 0, o.seconds - 1 / FS, 0);
      // الأسماء بالمساحة الفاضية فوق الموجة، سطر لكل اسم. اللي بينقصّ عند طرف الشاشة ما بينرسم
      cx.font = '700 12px "Readex Pro",system-ui,sans-serif'; cx.textBaseline = 'top'; cx.textAlign = 'left'; cx.fillStyle = C.hlt; cx.direction = 'rtl';
      const from = sc.scrollLeft, to = from + sc.clientWidth;
      names().forEach((h, row) => {
        const tw = cx.measureText(h.label).width; let lastX = -999;
        bands(w.marks, h.key).forEach(([a, b]) => {
          let x = X((a + b) / 2) - tw / 2; if (h.key === 'run') x = Math.max(X(a), from) + 8; x = Math.max(4, Math.min(W - tw - 4, x));
          if (x < lastX + 14) return; lastX = x + tw;
          if (x >= from + 2 && lastX <= to - 2) cx.fillText(h.label, x, 5 + row * ROW);
        });
      });
      cx.direction = 'ltr';
      if (o.tag) { cx.fillStyle = C.ink; cx.fillText(o.tag, 5, H - 16); }
    }
    function tick(now) {
      raf = 0; if (dead || !playing || !seen || document.hidden) return;
      t += Math.min(0.06, (now - (last || now)) / 1000) * (o.speed || 1); last = now; draw(); raf = requestAnimationFrame(tick);
    }
    const kick = () => { last = 0; if (o.live && playing && seen && !document.hidden && !raf && !dead) raf = requestAnimationFrame(tick); };
    const redo = () => { size(); draw(); };
    const aria = () => sc.setAttribute('aria-label', o.aria || 'شريط تخطيط قلب');
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; kick(); }) : null; if (io) io.observe(box);
    let rw = 0; const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (sc.clientWidth && sc.clientWidth !== rw) { rw = sc.clientWidth; redo(); } }) : null; if (ro) ro.observe(sc);
    const mo = new MutationObserver(() => setTimeout(() => { if (!dead) redo(); }, 60)); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', kick);
    let sw = 0; sc.addEventListener('scroll', () => { if (!sw && !o.live && names().length) sw = requestAnimationFrame(() => { sw = 0; draw(); }); }, { passive: true });
    build(); redo(); aria(); kick();
    return {
      set(n) { o = { ...o, ...n }; if (n.live != null) { playing = !!n.live && !reduced(); t = 0; } build(); redo(); aria(); kick(); },
      play() { playing = true; kick(); }, pause() { playing = false; }, playing: () => playing,
      destroy() { dead = true; cancelAnimationFrame(raf); if (io) io.disconnect(); if (ro) ro.disconnect(); mo.disconnect(); document.removeEventListener('visibilitychange', kick); box.remove(); },
      box, inner, scroller: sc, marks: () => w.marks, toX: X, toSec: (x) => x / (25 * mm)
    };
  }

  window.pdEcg = { NORMAL, LEADS, FS, wave, unpack, range, measure, mount, bands, normalAt, between, vary, bazett, fridericia, ampOf: (p, c, l) => ampOf(full(p), c, l), rng, reduced };
})();
