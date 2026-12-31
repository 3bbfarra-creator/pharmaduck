/* Quack's calculator (owner, 2026-12-21, step 3 of «كيف ممكن نخليه مضمون»): the AI never does the arithmetic. For «احسبلي …»
   the worker's mode 'calcx' (workers/transfer/src/duck.js CALCX: keep its list of formulas the same as FORMULAS here) only
   picks the formula and copies each value from the question, with the words it took it from (q). Here the values are
   checked against the question (a value the question does not say is marked), converted, and computed step by step, so
   the arithmetic is always right and every step is shown. The student can change a value and it computes again. */

const MASS = { ng: 1e-6, mcg: 1e-3, 'µg': 1e-3, 'μg': 1e-3, ug: 1e-3, mg: 1, g: 1000, kg: 1e6 };
const BODY = { kg: 1, g: 0.001, lb: 0.45359237 };
const VOL = { ml: 1, l: 1000, dl: 100 };
const TIME = { min: 1 / 60, h: 1, hr: 1, hour: 1, hours: 1, day: 24, days: 24, d: 24 };
const LEN = { cm: 1, m: 100, in: 2.54, inch: 2.54 };
const low = (u) => String(u || '').trim().toLowerCase().replace(/\s+/g, '');

export const round = (x) => {
  if (!Number.isFinite(x)) return x;
  const a = Math.abs(x);
  const d = a >= 100 ? 1 : a >= 10 ? 2 : a >= 1 ? 2 : 3;
  return +x.toFixed(d);
};
const fmt = (x) => String(round(x));
const num = (v) => (Array.isArray(v) ? (v[0] === null || v[0] === '' ? NaN : +v[0]) : typeof v === 'number' ? v : v && typeof v === 'object' && 'x' in v ? +v.x : NaN);
const unit = (v, d = '') => (Array.isArray(v) ? low(v[1]) : v && typeof v === 'object' && 'u' in v ? low(v.u) : d);
const bad = (what) => { const e = new Error(what); e.code = 'input'; throw e; };
const need = (v, name) => { const x = num(v); if (!Number.isFinite(x)) bad(name); return x; };

// a dose's own «per»: 'day' (mg/kg/day, mg/d, mg/24h), 'dose', or '' when its unit does not say
const perOf = (u) => (/\/(?:day|d|24h|24hr)$/.test(u) ? 'day' : /\/(?:dose|time)$/.test(u) ? 'dose' : '');
const bareU = (u) => u.replace(/\/(?:day|d|24h|24hr|dose|time)$/, '');
function kgOf(v) { const u = unit(v, 'kg'); const f = BODY[u]; if (!f) bad('weight'); return need(v, 'weight') * f; }
function mgOf(v, name = 'dose') { const u = unit(v, 'mg'); const f = MASS[u]; if (!f) bad(name); return need(v, name) * f; }
function hOf(v, name = 'time') { const u = unit(v, 'h'); const f = TIME[u]; if (!f) bad(name); return need(v, name) * f; }
function cmOf(v) { const u = unit(v, 'cm'); const f = LEN[u]; if (!f) bad('height'); return need(v, 'height') * f; }
// [250, "mg", 5, "mL"] → mg per mL; also [50, "mg/mL"]
function concOf(v, name = 'conc') {
  if (!Array.isArray(v)) bad(name);
  if (v.length >= 4) { const m = MASS[low(v[1])], l = VOL[low(v[3])]; if (!m || !l) bad(name); return (+v[0] * m) / (+v[2] * l); }
  const [a, b] = low(v[1]).split('/'); const m = MASS[a], l = VOL[b];
  if (!m || !l) bad(name);
  return (+v[0] * m) / l;
}
const sexOf = (s) => (/^f|أنث|انث|female|woman|امرأ|مرا|ست/i.test(String(s || '')) ? 'f' : 'm');
const ibwOf = (cm, sex) => (sex === 'f' ? 45.5 : 50) + 2.3 * (cm / 2.54 - 60);

/* Each formula: name (ar/en), the inputs it reads, and run(v) → { steps: [{ f: the formula in symbols, s: the numbers put in,
   r: the result }], x: the answer, u: its unit } */
export const FORMULAS = {
  mgkg: {
    n: ['الجرعة حسب الوزن', 'Weight-based dose'], in: ['dose', 'weight'],
    run(v) {
      const u = unit(v.dose, 'mg/kg'); const [m] = u.split('/'), per = perOf(u);
      const f = MASS[m]; if (!f || !/kg/.test(u)) bad('dose');
      const w = kgOf(v.weight);
      const x = need(v.dose, 'dose') * w;
      const ou = m + (per ? '/' + per : '');
      return { steps: [
        ...(unit(v.weight, 'kg') !== 'kg' ? [{ f: 'weight (kg)', s: `${fmt(num(v.weight))} ${unit(v.weight)} → ${fmt(w)} kg`, r: `${fmt(w)} kg` }] : []),
        { f: 'Dose = dose per kg × weight', s: `${fmt(num(v.dose))} ${u} × ${fmt(w)} kg`, r: `${fmt(x)} ${ou}` },
      ], x, u: ou };
    },
  },
  perdose: {
    n: ['الجرعة لكل مرة', 'Dose per administration'], in: ['total', 'n'],
    run(v) { const n = need(v.n, 'n'); if (perOf(unit(v.total)) === 'dose') bad('total'); const x = need(v.total, 'total') / n; const u = bareU(unit(v.total, 'mg'));
      return { steps: [{ f: 'Per dose = daily total ÷ times a day', s: `${fmt(num(v.total))} ${unit(v.total, 'mg')} ÷ ${n}`, r: `${fmt(x)} ${u}` }], x, u }; },
  },
  perday: {
    n: ['الجرعة باليوم', 'Daily dose'], in: ['dose', 'n'],
    run(v) { const n = need(v.n, 'n'); if (perOf(unit(v.dose)) === 'day') bad('dose'); const x = need(v.dose, 'dose') * n; const u = bareU(unit(v.dose, 'mg')) + '/day';
      return { steps: [{ f: 'Daily = per dose × times a day', s: `${fmt(num(v.dose))} ${unit(v.dose, 'mg')} × ${n}`, r: `${fmt(x)} ${u}` }], x, u }; },
  },
  volume: {
    n: ['الحجم المطلوب', 'Volume to give'], in: ['dose', 'conc'],
    run(v) {
      // a day's dose gives the day's volume, and says so
      const du = unit(v.dose, 'mg'), day = perOf(du) === 'day' ? '/day' : '';
      const d = mgOf([num(v.dose), bareU(du)]); const c = concOf(v.conc); const x = d / c;
      return { steps: [
        { f: 'Concentration (mg/mL)', s: Array.isArray(v.conc) && v.conc.length >= 4 ? `${v.conc[0]} ${v.conc[1]} ÷ ${v.conc[2]} ${v.conc[3]}` : `${v.conc[0]} ${v.conc[1]}`, r: `${fmt(c)} mg/mL` },
        { f: 'Volume = dose ÷ concentration', s: `${fmt(d)} mg${day} ÷ ${fmt(c)} mg/mL`, r: `${fmt(x)} mL${day}` },
      ], x, u: 'mL' + day };
    },
  },
  crcl: {
    n: ['تصفية الكرياتينين (Cockcroft-Gault)', 'Creatinine clearance (Cockcroft-Gault)'], in: ['age', 'weight', 'scr', 'sex'],
    run(v) {
      const age = need(v.age, 'age'), w = kgOf(v.weight), sex = sexOf(v.sex);
      let scr = need(v.scr, 'scr'); const su = unit(v.scr, 'mg/dl');
      const steps = [];
      if (/umol|µmol|μmol/.test(su)) { const o = scr; scr /= 88.4; steps.push({ f: 'SCr (mg/dL) = µmol/L ÷ 88.4', s: `${fmt(o)} ÷ 88.4`, r: `${fmt(scr)} mg/dL` }); }
      const base = ((140 - age) * w) / (72 * scr);
      steps.push({ f: 'CrCl = (140 − age) × weight ÷ (72 × SCr)', s: `(140 − ${age}) × ${fmt(w)} ÷ (72 × ${fmt(scr)})`, r: `${fmt(base)} mL/min` });
      const x = sex === 'f' ? base * 0.85 : base;
      if (sex === 'f') steps.push({ f: 'Female × 0.85', s: `${fmt(base)} × 0.85`, r: `${fmt(x)} mL/min` });
      return { steps, x, u: 'mL/min' };
    },
  },
  bmi: {
    n: ['مؤشر كتلة الجسم', 'BMI'], in: ['weight', 'height'],
    run(v) { const w = kgOf(v.weight), m = cmOf(v.height) / 100; const x = w / (m * m);
      return { steps: [{ f: 'BMI = weight (kg) ÷ height (m)²', s: `${fmt(w)} ÷ ${fmt(m)}²`, r: `${fmt(x)} kg/m²` }], x, u: 'kg/m²' }; },
  },
  bsa: {
    n: ['مساحة سطح الجسم (Mosteller)', 'Body surface area (Mosteller)'], in: ['weight', 'height'],
    run(v) { const w = kgOf(v.weight), h = cmOf(v.height); const x = Math.sqrt((h * w) / 3600);
      return { steps: [{ f: 'BSA = √(height cm × weight kg ÷ 3600)', s: `√(${fmt(h)} × ${fmt(w)} ÷ 3600)`, r: `${fmt(x)} m²` }], x, u: 'm²' }; },
  },
  ibw: {
    n: ['الوزن المثالي (Devine)', 'Ideal body weight (Devine)'], in: ['height', 'sex'],
    run(v) { const h = cmOf(v.height), sex = sexOf(v.sex); const inch = h / 2.54; const x = ibwOf(h, sex);
      return { steps: [{ f: `IBW = ${sex === 'f' ? 45.5 : 50} + 2.3 × (height in − 60)`, s: `${sex === 'f' ? 45.5 : 50} + 2.3 × (${fmt(inch)} − 60)`, r: `${fmt(x)} kg` }], x, u: 'kg' }; },
  },
  abw: {
    n: ['الوزن المعدّل', 'Adjusted body weight'], in: ['weight', 'height', 'sex'],
    run(v) { const w = kgOf(v.weight), h = cmOf(v.height), sex = sexOf(v.sex); const i = ibwOf(h, sex); const x = i + 0.4 * (w - i);
      return { steps: [
        { f: `IBW = ${sex === 'f' ? 45.5 : 50} + 2.3 × (height in − 60)`, s: `${sex === 'f' ? 45.5 : 50} + 2.3 × (${fmt(h / 2.54)} − 60)`, r: `${fmt(i)} kg` },
        { f: 'AdjBW = IBW + 0.4 × (TBW − IBW)', s: `${fmt(i)} + 0.4 × (${fmt(w)} − ${fmt(i)})`, r: `${fmt(x)} kg` },
      ], x, u: 'kg' }; },
  },
  infusion: {
    n: ['سرعة التسريب', 'Infusion rate'], in: ['dose', 'weight', 'conc'],
    run(v) {
      const u = unit(v.dose, 'mg/h'); const parts = u.split('/');
      const per = parts[parts.length - 1]; const byKg = parts.includes('kg');
      const m = MASS[parts[0]] || (/unit|iu/.test(parts[0]) ? 1 : 0); if (!m || !TIME[per]) bad('dose');
      const steps = [];
      let mgH = need(v.dose, 'dose') * m / TIME[per];
      if (byKg) { const w = kgOf(v.weight); steps.push({ f: 'Dose × weight', s: `${fmt(num(v.dose))} ${u} × ${fmt(w)} kg`, r: `${fmt(need(v.dose, 'dose') * w)} ${parts[0]}/${per}` }); mgH *= w; }
      const unitName = /unit|iu/.test(parts[0]) ? 'units' : 'mg';
      steps.push({ f: `Per hour (${unitName}/h)`, s: per === 'h' ? '—' : `× ${per === 'min' ? 60 : 1 / 24}`, r: `${fmt(mgH)} ${unitName}/h` });
      let c;
      if (/unit|iu/.test(parts[0])) { if (!Array.isArray(v.conc) || v.conc.length < 4) bad('conc'); c = +v.conc[0] / (+v.conc[2] * (VOL[low(v.conc[3])] || NaN)); }
      else c = concOf(v.conc);
      if (!Number.isFinite(c)) bad('conc');
      const x = mgH / c;
      steps.push({ f: 'Rate = amount per hour ÷ concentration', s: `${fmt(mgH)} ÷ ${fmt(c)} ${unitName}/mL`, r: `${fmt(x)} mL/h` });
      return { steps, x, u: 'mL/h' };
    },
  },
  rate: {
    n: ['سرعة المحلول', 'Infusion speed'], in: ['volume', 'time'],
    run(v) { const ml = need(v.volume, 'volume') * (VOL[unit(v.volume, 'ml')] || NaN), h = hOf(v.time), x = ml / h;
      if (!Number.isFinite(x)) bad('volume');
      return { steps: [{ f: 'mL/h = volume (mL) ÷ time (h)', s: `${fmt(ml)} ÷ ${fmt(h)}`, r: `${fmt(x)} mL/h` }], x, u: 'mL/h' }; },
  },
  drip: {
    n: ['النقط بالدقيقة', 'Drops per minute'], in: ['volume', 'time', 'factor'],
    run(v) { const ml = need(v.volume, 'volume') * (VOL[unit(v.volume, 'ml')] || NaN); const min = hOf(v.time) * 60; const f = need(v.factor, 'factor'); const x = (ml * f) / min;
      if (!Number.isFinite(x)) bad('volume');
      return { steps: [{ f: 'gtt/min = volume (mL) × drop factor ÷ time (min)', s: `${fmt(ml)} × ${f} ÷ ${fmt(min)}`, r: `${fmt(x)} gtt/min` }], x, u: 'gtt/min' }; },
  },
  dilute: {
    n: ['التخفيف (C1V1 = C2V2)', 'Dilution (C1V1 = C2V2)'], in: ['c1', 'v1', 'c2', 'v2'],
    run(v) {
      const k = ['c1', 'v1', 'c2', 'v2'].filter((x) => !Number.isFinite(num(v[x])));
      if (k.length !== 1) bad(k[0] || 'c1');
      const [c1, v1, c2, v2] = ['c1', 'v1', 'c2', 'v2'].map((x) => num(v[x]));
      const x = k[0] === 'c1' ? (c2 * v2) / v1 : k[0] === 'v1' ? (c2 * v2) / c1 : k[0] === 'c2' ? (c1 * v1) / v2 : (c1 * v1) / c2;
      const u = k[0][0] === 'c' ? unit(v[k[0] === 'c1' ? 'c2' : 'c1']) : unit(v[k[0] === 'v1' ? 'v2' : 'v1']);
      const S = { c1: 'C2 × V2 ÷ V1', v1: 'C2 × V2 ÷ C1', c2: 'C1 × V1 ÷ V2', v2: 'C1 × V1 ÷ C2' }[k[0]];
      const put = S.replace(/C1/, fmt(c1)).replace(/V1/, fmt(v1)).replace(/C2/, fmt(c2)).replace(/V2/, fmt(v2));
      return { steps: [{ f: `${k[0].toUpperCase()} = ${S}`, s: put, r: `${fmt(x)} ${u}` }], x, u };
    },
  },
  pct: {
    n: ['التركيز المئوي (w/v)', 'Percent strength (w/v)'], in: ['pct', 'volume'],
    run(v) { const p = need(v.pct, 'pct'); const ml = Number.isFinite(num(v.volume)) ? num(v.volume) * (VOL[unit(v.volume, 'ml')] || NaN) : NaN;
      const steps = [{ f: 'x% w/v = x g in 100 mL = 10x mg/mL', s: `${p} × 10`, r: `${fmt(p * 10)} mg/mL` }];
      if (!Number.isFinite(ml)) return { steps, x: p * 10, u: 'mg/mL' };
      const g = (p / 100) * ml;
      steps.push({ f: 'Amount = % ÷ 100 × volume', s: `${p} ÷ 100 × ${fmt(ml)} mL`, r: `${fmt(g)} g` });
      return { steps, x: g, u: 'g' }; },
  },
  loading: {
    n: ['جرعة التحميل', 'Loading dose'], in: ['vd', 'weight', 'cp', 'f', 's'],
    run(v) {
      const steps = [];
      let vd = need(v.vd, 'vd');
      if (/kg/.test(unit(v.vd, 'l'))) { const w = kgOf(v.weight); steps.push({ f: 'Vd = Vd per kg × weight', s: `${fmt(vd)} L/kg × ${fmt(w)} kg`, r: `${fmt(vd * w)} L` }); vd *= w; }
      const cp = need(v.cp, 'cp');   // mg/L = mcg/mL
      const F = Number.isFinite(num(v.f)) ? num(v.f) : 1, S = Number.isFinite(num(v.s)) ? num(v.s) : 1;
      const x = (vd * cp) / (F * S);
      steps.push({ f: 'LD = Vd × Cp ÷ (F × S)', s: `${fmt(vd)} × ${fmt(cp)} ÷ (${F} × ${S})`, r: `${fmt(x)} mg` });
      return { steps, x, u: 'mg' };
    },
  },
  maint: {
    n: ['جرعة الصيانة', 'Maintenance dose'], in: ['cl', 'css', 'tau', 'f', 's'],
    run(v) {
      const steps = [];
      let cl = need(v.cl, 'cl');
      if (/ml\/min/.test(unit(v.cl, 'l/h'))) { steps.push({ f: 'CL (L/h) = mL/min × 60 ÷ 1000', s: `${fmt(cl)} × 0.06`, r: `${fmt(cl * 0.06)} L/h` }); cl *= 0.06; }
      const css = need(v.css, 'css'), tau = hOf(v.tau, 'tau');
      const F = Number.isFinite(num(v.f)) ? num(v.f) : 1, S = Number.isFinite(num(v.s)) ? num(v.s) : 1;
      const x = (cl * css * tau) / (F * S);
      steps.push({ f: 'MD = CL × Css × τ ÷ (F × S)', s: `${fmt(cl)} × ${fmt(css)} × ${fmt(tau)} ÷ (${F} × ${S})`, r: `${fmt(x)} mg` });
      return { steps, x, u: 'mg' };
    },
  },
  remain: {
    n: ['الكمية الباقية بعد وقت', 'Amount left after a time'], in: ['c0', 'thalf', 't'],
    run(v) { const c0 = need(v.c0, 'c0'), th = hOf(v.thalf, 'thalf'), t = hOf(v.t, 't'); const x = c0 * 0.5 ** (t / th); const u = unit(v.c0, 'mg');
      return { steps: [
        { f: 'Half-lives passed = t ÷ t½', s: `${fmt(t)} h ÷ ${fmt(th)} h`, r: fmt(t / th) },
        { f: 'C = C0 × (½)^(t ÷ t½)', s: `${fmt(c0)} × 0.5^${fmt(t / th)}`, r: `${fmt(x)} ${u}` },
      ], x, u }; },
  },
  thalf: {
    n: ['نصف العمر', 'Half-life'], in: ['k', 'c1', 'c2', 'dt'],
    run(v) {
      const steps = [];
      let k = num(v.k);
      if (!Number.isFinite(k)) {
        const c1 = need(v.c1, 'c1'), c2 = need(v.c2, 'c2'), dt = hOf(v.dt, 'dt');
        k = Math.log(c1 / c2) / dt;
        steps.push({ f: 'k = ln(C1 ÷ C2) ÷ Δt', s: `ln(${fmt(c1)} ÷ ${fmt(c2)}) ÷ ${fmt(dt)} h`, r: `${fmt(k)} /h` });
      }
      const x = Math.LN2 / k;
      steps.push({ f: 't½ = 0.693 ÷ k', s: `0.693 ÷ ${fmt(k)}`, r: `${fmt(x)} h` });
      return { steps, x, u: 'h' };
    },
  },
  convert: {
    n: ['تحويل وحدات', 'Unit conversion'], in: ['value', 'to'],
    run(v) {
      const from = unit(v.value), to = low(v.to);
      for (const T of [MASS, BODY, VOL, TIME, LEN]) {
        if (T[from] && T[to]) { const x = (need(v.value, 'value') * T[from]) / T[to];
          return { steps: [{ f: `${from} → ${to}`, s: `${fmt(num(v.value))} × ${round(T[from] / T[to])}`, r: `${fmt(x)} ${to}` }], x, u: to }; }
      }
      return bad('value');
    },
  },
};

// how many times a day, how often, how many, said in words or in a prescription's letters (owner, 2026-12-22: «جرعتين» and «BID» were
// marked «مش موجودة بسؤالك»)
const ar = (s) => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ث/g, 'ت');
const COUNT = [['واحد|وحده|مره|one|once|single', 1], ['اتنين|تنتين|مرتين|two|twice', 2], ['تلات|تلاته|تلت|three|thrice', 3], ['اربع|اربعه|four', 4], ['خمس|خمسه|five', 5], ['ست|سته|six', 6], ['سبع|سبعه|seven', 7], ['تمان|تمن|تمانيه|تماني|تمنيه|eight', 8], ['تسع|تسعه|nine', 9], ['عشر|عشره|ten', 10], ['اتنعش|اتناعش|twelve', 12], ['نص|نصف|half', 0.5], ['ربع|quarter', 0.25]]
  .map(([w, n]) => [new RegExp(`(^|[^\\p{L}])(?:ال|ب|ل|و)?(?:${w})(?![\\p{L}])`, 'u'), n]);
const DUAL = /(^|[^\p{L}])(?:ال|ب|ل|و|كل )?(?:جرعتين|حبتين|قرصين|كبسولتين|ابرتين|حقنتين|ملعقتين|ساعتين|يومين|اسبوعين|شهرين|سنتين|لترين|كاستين|دفعتين)(?![\p{L}])/u;
const TIMES = [[/\bb\.?i\.?d\b/, 2], [/\bt\.?[id]\.?[ds]\b/, 3], [/\bq\.?[id]\.?[ds]\b/, 4], [/\bo\.?d\b|\bq\.?d\b|\bdaily\b|يوميا|(?:مره|جرعه|حبه)(?: وحده)? (?:باليوم|في اليوم|كل يوم)/, 1]];
function said(text, key) {
  const s = ar(digits(text)), out = [];
  COUNT.forEach(([re, n]) => { if (re.test(s)) out.push(n); });
  if (DUAL.test(s)) out.push(2);
  // «كل 8 ساعات» and q8h: the gap itself, and for how many times a day 24 over it
  const every = (s.match(/(?:كل|every)\s+(\d+(?:\.\d+)?|\p{L}+)\s*(?:ساع|hour|hr|h\b)/u) || s.match(/\bq\s?(\d+)\s?h/) || [])[1];
  const gap = every ? (/\d/.test(every) ? +every : (COUNT.find(([re]) => re.test(every)) || [])[1]) : /كل ساعتين/.test(s) ? 2 : 0;
  if (gap) out.push(gap);
  if (key === 'n') { TIMES.forEach(([re, n]) => { if (re.test(s)) out.push(n); }); if (gap) out.push(24 / gap); }
  else if (['tau', 'time', 'dt', 't'].includes(key)) TIMES.forEach(([re, n]) => { if (re.test(s)) out.push(24 / n); });
  return out;
}

const digits = (s) => String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/,(?=\d{3}\b)/g, '');
// does the question say this value? (its own words q, else the number anywhere in the question)
export function inQuestion(question, val, quote, key = '') {
  const Q = digits(question).toLowerCase().replace(/\s+/g, ' ');
  const x = num(val);
  if (!Number.isFinite(x)) return true;
  const nums = (s) => Array.from(digits(s).matchAll(/\d+(?:\.\d+)?/g)).map((m) => +m[0]);
  const has = nums(Q).some((y) => Math.abs(y - x) < 1e-9);
  // or in words, anywhere in the question
  if (!has && said(question, key).some((y) => Math.abs(y - x) < 1e-9)) return true;
  if (!quote) return has;
  const qq = digits(quote).toLowerCase().replace(/\s+/g, ' ').trim();
  return has && (Q.includes(qq) || nums(qq).some((y) => Math.abs(y - x) < 1e-9));
}

// the AI's JSON → { ok, steps: [{ f, v, q, name, run: { steps, x, u } | null, err }], ask, miss, note }
/* Per day or per time (owner, 2026-12-23: 1260 mg/day × 2 = «2520 mg/day/day», and no answer): the model picks the formula, and the
   units say whether it fits. A day's dose divided into n is never multiplied, one already for each time is never divided, and the
   volume is of one time unless the day's was asked for (c.want, from the model). */
const WHEN = [[/\bb\.?i\.?d\b/, 2], [/\bt\.?i\.?d\b|\bt\.?d\.?s\b/, 3], [/\bq\.?i\.?d\b|\bq\.?d\.?s\b/, 4]];
const EACH = '(?:times?|doses|divided|equal|portions|مرات|جرعات|دفعات|مره|اقسام)';
function timesOf(q) {
  const s = ar(digits(q)), every = s.match(/(?:كل|every)\s+(\d+)\s*(?:-\s*)?(?:ساع|hour|hr|h\b)/) || s.match(/\bq\s?(\d+)\s?h/);
  if (every) return { n: 24 / +every[1], gap: +every[1] };
  const m = s.match(new RegExp(`(\\d+)\\s+(?:\\p{L}+\\s+)?${EACH}`, 'u'));
  if (m) return { n: +m[1] };
  for (const [re, n] of WHEN) if (re.test(s)) return { n };
  if (/مرتين|جرعتين|دفعتين|\btwice\b/.test(s)) return { n: 2 };
  const w = COUNT.find(([re]) => { const at = s.match(re); return at && new RegExp(`^\\s*(?:\\p{L}+\\s+)?${EACH}`, 'u').test(s.slice(at.index + at[0].length)); });
  return w ? { n: w[1] } : {};
}
// what the question itself writes after this number: 90 mg/kg/day, «500 mg باليوم», 15 mg/kg per dose
function perSaid(q, x, want) {
  const s = ar(digits(q)).replace(/\s+/g, ' ');
  const m = Array.from(s.matchAll(/(\d+(?:\.\d+)?) ?(?:mg|mcg|µg|μg|ug|g|ml|ملغم|ملغ|ملجم|مجم|غرام|غم|جم)(?![a-z\u0621-\u064a]) ?(?:(?:\/|per|لكل) ?(?:kg|كيلو|كغم|كغ|كجم)[\u0621-\u064a]*)? ?(\/|per|لكل|في|ب)? ?(day|d|24 ?h|daily|اليوم|يوم|يوميا|dose|جرعه|الجرعه)(?![a-z\u0621-\u064a])/g)).find((y) => +y[1] === x);
  // «500 mg يومياً 3 مرات» may be either when the day's total is asked for
  return !m || (want === 'day' && !/\/|per|لكل/.test(m[2] || '')) ? '' : /dose|جرعه/.test(m[3]) ? 'dose' : 'day';
}
export function settle(c, question) {
  const said1 = timesOf(question), want = c.want === 'day' ? 'day' : c.want === 'dose' ? 'dose' : '';
  // drops with no drop factor in the question (owner, 2026-12-27: a factor of 1 was made up, and «2.08 gtt/min» given for 125 mL/h): the speed
  // is mL/h, unless drops are what he asks for; then the factor is his to fill in
  const drops = /gtt|drops?\b|drip|نقط|قطر/i.test(question), miss = new Set(c.miss || []);
  const steps = c.steps.map((s) => {
    const v = { ...s.v }, x = { ...s, v, id: Symbol('step') };
    if (s.f === 'drip' && (!Number.isFinite(num(v.factor)) || !inQuestion(question, v.factor, (s.q || {}).factor, 'factor'))) {
      if (drops) { v.factor = [NaN, 'gtt/mL']; miss.add('factor'); } else { delete v.factor; x.f = 'rate'; }
    }
    return x;
  });
  // refs point at the steps themselves while some are added and taken out
  const isRef = (x) => !!x && typeof x === 'object' && !Array.isArray(x) && 'ref' in x;
  steps.forEach((s) => Object.entries(s.v).forEach(([k, x]) => { if (isRef(x)) s.v[k] = { ref: (steps[+x.ref - 1] || {}).id }; }));
  const out = [];
  const perHas = (x) => (isRef(x) ? (out.find((s) => s.id === x.ref) || {}).per || '' : perOf(unit(x)));
  const swap = (from, to) => steps.forEach((s) => Object.entries(s.v).forEach(([k, x]) => { if (isRef(x) && x.ref === from) s.v[k] = to; }));
  const usedBy = (id, re) => steps.some((s) => re.test(s.f) && Object.values(s.v).some((x) => isRef(x) && x.ref === id));
  steps.forEach((s, k) => {
    // a unit copied without its «per day» gets it back from the question
    ['dose', 'total'].forEach((key) => {
      const x = s.v[key];
      if (Array.isArray(x) && x.length === 2 && typeof x[1] === 'string' && ['mgkg', 'perday', 'perdose', 'volume'].includes(s.f) && !perOf(low(x[1]))) { const p = perSaid(question, num(x), want); if (p) s.v[key] = [x[0], `${low(x[1])}/${p}`]; }
    });
    // «every 8 hours» copied as 8 times a day
    if (/^per(day|dose)$/.test(s.f) && said1.gap && num(s.v.n) === said1.gap) s.v.n = said1.n;
    const src = s.v.dose ?? s.v.total, last = k === steps.length - 1;
    // asked for the day, and the dose is the day's already: nothing to divide or multiply
    if (s.f === 'perday' && perHas(src) === 'day' && want === 'day' && !last) { swap(s.id, src); return; }
    if (s.f === 'perday' && perHas(src) === 'day') Object.assign(s, { f: 'perdose', v: { total: src, n: s.v.n }, q: { total: (s.q || {}).dose, n: (s.q || {}).n } });
    else if (s.f === 'perdose' && perHas(src) === 'dose') {
      if (want === 'day' && last) Object.assign(s, { f: 'perday', v: { dose: src, n: s.v.n }, q: { dose: (s.q || {}).total, n: (s.q || {}).n } });
      else if (steps.length > 1) { swap(s.id, src); return; }
    }
    if (s.f === 'perday' && want !== 'day' && !last && usedBy(s.id, /^volume$/) && perHas(src) !== 'day') { swap(s.id, src); s.per = 'day'; if (isRef(src) || steps.length > 1) return; }
    if (s.f === 'volume' && perHas(src) === 'day' && want !== 'day' && !usedBy(s.id, /^per(day|dose)$/)) {
      const had = out.find((x) => x.f === 'perdose' && JSON.stringify(x.v.total) === JSON.stringify(src) && (!isRef(src) || x.v.total.ref === src.ref));
      if (had) s.v.dose = { ref: had.id };
      else if (said1.n || want === 'dose') { const add = { f: 'perdose', v: { total: src, n: said1.n || null }, q: {}, id: Symbol('step'), per: 'dose' }; out.push(add); s.v.dose = { ref: add.id }; }
    }
    s.per = s.f === 'perday' ? 'day' : s.f === 'perdose' ? 'dose' : ['mgkg', 'volume'].includes(s.f) ? perHas(s.v.dose) : '';
    out.push(s);
  });
  return { ...c, miss: Array.from(miss), steps: out.map(({ id, per, ...s }) => ({ ...s, v: Object.fromEntries(Object.entries(s.v).map(([k, x]) => [k, isRef(x) ? { ref: out.findIndex((y) => y.id === x.ref) + 1 } : x])) })) };
}

export function parseCalc(txt) {
  const m = String(txt || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  let j; try { j = JSON.parse(m[0]); } catch { return null; }
  if (!j || j.none || !Array.isArray(j.steps) || !j.steps.length) return { none: true };
  const steps = j.steps.slice(0, 6).map((s) => ({ f: String(s && s.f || ''), v: (s && s.v && typeof s.v === 'object') ? s.v : {}, q: (s && s.q && typeof s.q === 'object') ? s.q : {} }));
  if (steps.some((s) => !FORMULAS[s.f])) return { none: true };
  // a small model copied the example's «ask» and called the sex missing while it had filled it in (2026-12-30)
  const lacks = (k) => { const l = steps.filter((s) => FORMULAS[s.f].in.includes(k)); return !l.length || l.some((s) => s.v[k] == null || s.v[k] === ''); };
  return { steps, ask: String(j.ask || '').replace(/^شو المطلوب بجملة قصيرة$/, '').slice(0, 200), miss: (Array.isArray(j.miss) ? j.miss : []).map(String).filter(lacks).slice(0, 6), note: String(j.note || '').slice(0, 300), ...(['dose', 'day'].includes(j.want) ? { want: j.want } : {}) };
}

// a zero or a negative value has no answer in any of the formulas (a weight, a creatinine, a time…), and dividing by it gives Infinity;
// only the time passed in «remain» may be 0 (owner, 2026-12-22)
const ZERO_OK = { remain: ['t'], convert: ['value'] };
function check(f, v) {
  const stop = (what, why) => { const e = new Error(what); e.why = why; throw e; };
  FORMULAS[f].in.filter((k) => !['sex', 'to'].includes(k)).forEach((k) => {
    const xs = [num(v[k])];
    if (Array.isArray(v[k]) && v[k].length >= 4) xs.push(v[k][2] === null || v[k][2] === '' ? NaN : +v[k][2]);
    xs.forEach((x) => { if (x < 0) stop(k, 'neg'); if (x === 0 && !(ZERO_OK[f] || []).includes(k)) stop(k, 'zero'); });
  });
  const r = FORMULAS[f].run(v);
  if (!Number.isFinite(r.x) || r.x < 0 || (r.x === 0 && !(ZERO_OK[f] || []).length)) stop('result', 'result');
  return r;
}
// what was asked for: every step whose answer no later step takes («how many grams, and how fast?» showed the last one only)
export const ends = (done) => done.filter((s, k) => s.run && !done.some((x, j) => j > k && Object.values(x.v).some((y) => y && typeof y === 'object' && !Array.isArray(y) && +y.ref === k + 1)));
// every step in order; {ref: k} takes step k's answer
// a card's sum in words, for the messages after it: «Dose: 500 mg» and each step (owner's trial, 2026-12-30: the chat forgot what it had just worked out)
export function calcText(c0, q) {
  try {
    const c = settle(c0, q), done = compute(c), steps = done.filter((s) => s.run).flatMap((s) => s.run.steps.map((x) => `${x.f}: ${x.s} = ${x.r}`));
    return steps.length ? `${c.ask ? c.ask + '\n' : ''}${steps.join('\n')}` : '';
  } catch { return ''; }
}
// a dose or a concentration that the question never says is not worked out: «طب لو وزنه 80؟» alone took aspirin's toxic 500 mg/kg out of a passage and
// showed «40000 mg» (his trial, 2026-12-30). Every other value (a weight, a time) is still marked on the card
export const madeUp = (c, q) => (c.steps || []).some((s) => ['dose', 'total', 'conc', 'cp', 'css', 'cl', 'vd', 'c0'].some((k) => { const v = (s.v || {})[k]; return v != null && !(typeof v === 'object' && !Array.isArray(v)) && Number.isFinite(num(v)) && !inQuestion(q, v, null, k); }));
// «how many drops of paracetamol 100 mg/mL for a 5 kg infant?»: the dose per kg is what he asks for, and the card came back empty (second exam, 2026-12-31):
// it is a question on a dose, answered from the sources
export const noRate = (c, q) => /mg\s*\/\s*m\s*l|ملغ?\s*(?:\/|لكل)\s*مل/i.test(digits(q)) && !/\/\s*kg|per kg|لكل كي?لو|\/\s*كي?لو|\/\s*كغ/i.test(q) && (c.steps || []).some((s) => s.f === 'mgkg' && !(Array.isArray((s.v || {}).dose) && /kg/i.test(String(s.v.dose[1]))));
// does the sum use a value the new message gives? (calcNext: the old weight worked out again is not the answer)
export const usesNew = (c, msg) => { const l = Array.from(digits(msg).matchAll(/\d+(?:\.\d+)?/g)).map((m) => +m[0]); return !l.length || (c.steps || []).some((s) => Object.values(s.v || {}).some((v) => (Array.isArray(v) ? v : [v]).some((x) => typeof x === 'number' && l.some((y) => Math.abs(x - y) < 1e-9)))); };
export function compute(c) {
  const done = [];
  c.steps.forEach((s, k) => {
    const v = {};
    Object.entries(s.v).forEach(([key, val]) => {
      if (val && typeof val === 'object' && !Array.isArray(val) && 'ref' in val) { const r = done[+val.ref - 1]; v[key] = r && r.run ? [r.run.x, r.run.u] : [NaN, '']; }
      else v[key] = val;
    });
    try { done.push({ ...s, k, run: check(s.f, v) }); } catch (e) { done.push({ ...s, k, run: null, err: (e && e.message) || 'input', ...(e && e.why ? { why: e.why } : {}) }); }
  });
  return done;
}
