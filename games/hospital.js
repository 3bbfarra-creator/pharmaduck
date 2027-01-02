/* «مستشفى البطة» — PharmaDuck hospital game (2026-12-08), on /duck-hospital
   Data: /games/hospital-data.js (window.PD_HOSP: the nine wards of «العلاجيات الدوائية» and their patients) and
   /games/hospital-er-data.js (window.PD_HOSP_ER, PD_HOSP_SHELF: «الطوارئ مزحومة», moved here from the challenge).
   - The map: a hospital building, the entrance and the ER at the top, then one room per ward in the order they open. The duck walks to the room you pick.
     Wards open with stars (ward.stars = stars needed); the ER and the chest ward are open from the start.
   - A ward: beds. A patient: a live monitor (ECG, numbers that blink when abnormal), the chart, and a drug cart. Drag the
     drugs onto the patient (or tap them), give them, sometimes set the dose, then time passes and the monitor shows what
     your choice did. Some patients go home and come back for follow-up after you have treated two more patients.
   - The daily shift: from the date, a busy ward (points ×2), a Code Blue (one patient against the clock, ×2) and three
     missions. All three done = a full shift, and full shifts on consecutive days make a streak.
   - The ER is «الطوارئ مزحومة» as it was in the challenge: patients one after another, 20 s each, a shelf, «⛔ ممنوع!»
     for a wrong prescription and «📋 حوّل» for what no drug fixes, three hearts.
   2026-12-08 (owner: «بلش فيهم كلهم»): «📖 اقرأ الشرح» opens the patient's lesson section of the challenge on top of the game
     (with its scene); every result has «ليش مش الباقي؟»; a wrong drug gets a second chance (st.re: the patient comes back
     worse after one more patient, half the points, the answer shown only after it); a diagnosed patient sent to the right
     ward is treated there (PD_HOSP_DX_TX, st.dxTx); /duck-hospital?ward=chd opens on that ward.
   2026-12-08 (owner: «الاتنين، واتصل بالطبيب، وتقرير آخر المناوبة»): the ER card shows the complaint only; «🗣️ اسأل» reveals
     for whom, how long, medicines, other diseases, allergy, pregnancy (2 s each); q.must unasked = half points. Some patients
     come for someone else. «📞 اتصل بالطبيب»: say what's wrong, then what to give instead (the clock stops on the phone).
     The shift ends with a report: each patient, what was asked and done, and what was missed.
   2026-12-12 (owner: «بدي قسم جديد بيختلف عن تحدي السموم بس نفس المعلومات»): «☠️ قسم السموم» next to the kidney ward:
     a timeline plan per patient («الساعة بتمشي»). Its engine is /games/hospital-tox.js (window.PD_HOSP_TOXW, made here as TX
     with the tools it needs) and its patients /games/hospital-tox-data.js; save st.tx; its stars count like a ward's.
   Save: localStorage pd_hosp (one object; see blank()). Summary for /games: pd_hosp.rep and stars.
   API: window.pdMini.hospital = { open({ onClose }), close() }. The phone's back button goes one level up (hash #hosp). */
(function () {
  'use strict';
  var H = window.PD_HOSP || { wards: [], pts: [] };
  var ERQ = window.PD_HOSP_ER || [], SHELF = window.PD_HOSP_SHELF || [];
  var KEY = 'pd_hosp';
  var WARDS = H.wards, BY = {};
  WARDS.forEach(function (w) { BY[w.id] = w; });
  var PTS = H.pts;
  var ER_ROUND = 8, ER_T = 30, CB_T = 45, ER_STARS = [60, 120, 180];

  /* ---------------- helpers ---------------- */
  var S = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: progress just isn't kept */ } }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* English runs inside an Arabic line are isolated, so the line keeps its order (75 mg, CrCl 25, Kernig) */
  function bi(s) {
    return esc(s).replace(/(?:\d[\d.,–\-/:]*\s?)?[A-Za-zͰ-Ͽ][^؀-ۿ،؛]*/g, function (m) {
      var t = m.match(/[\s.,:;–\-(·=]+$/), tail = t ? t[0] : '';
      var core = tail ? m.slice(0, -tail.length) : m;
      return core ? '<bdi dir="ltr">' + core + '</bdi>' + tail : m;
    });
  }
  // slide numbers: «من المراجع» stays Arabic, the numbers keep their order
  function slHtml(sl) { return hasAr(String(sl)) ? bi(sl) : en(sl); }
  function en(s) { return '<bdi dir="ltr">' + esc(s) + '</bdi>'; }
  var hasAr = function (s) { return /[؀-ۿ]/.test(s); };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function yesterday() { var d = new Date(); d.setDate(d.getDate() - 1); return today(d); }
  function seeded(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  var count = function (n, one, two, many) { return n === 1 ? one : n === 2 ? two : n + ' ' + many; };
  var pts = function (n) { return n > 10 ? n + ' نقطة' : count(n, 'نقطة وحدة', 'نقطتين', 'نقاط'); };   // 3–10 نقاط، 11 وفوق نقطة
  var names = function (list, sep) { return list.every(function (n) { return !hasAr(n); }) ? en(list.join(sep)) : list.map(drugLabel).join(sep); };
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  /* ---------------- save ---------------- */
  function blank() {
    return { v: 1, best: {}, rnd: {}, fu: {}, round: {}, seen: {}, dx: {}, re: {}, dxTx: {}, tx: {}, n: 0, rep: 0, erBest: 0, stars: 0, streak: 0, lastFull: '', snd: 1, mon: 0, day: null, hx: null };
  }
  var st = null;
  function load() { st = Object.assign(blank(), S.get(KEY, {}) || {}); ['best', 'rnd', 'fu', 'round', 'seen', 'dx', 're', 'dxTx'].forEach(function (k) { if (!st[k] || typeof st[k] !== 'object') st[k] = {}; }); }
  function save() { st.stars = totalStars(); S.set(KEY, st); }

  /* ---------------- stars and unlocking ---------------- */
  function encounters(ch) {
    var out = [];
    pool(ch).forEach(function (p) { out.push(p.id); if (p.fu) out.push(p.id + '.fu'); });
    return out;
  }
  function wardStars(ch) {
    var e = encounters(ch), ok = e.filter(function (k) { return st.best[k] === 1; }).length;
    if (!e.length || !ok) return 0;
    var f = ok / e.length;
    return f >= 1 ? 3 : f >= 2 / 3 ? 2 : f >= 1 / 3 ? 1 : 0;
  }
  function erStars() { var b = st.erBest || 0; return b >= ER_STARS[2] ? 3 : b >= ER_STARS[1] ? 2 : b >= ER_STARS[0] ? 1 : 0; }
  function totalStars() { return WARDS.reduce(function (a, w) { return a + wardStars(w.id); }, 0) + erStars() + dxStars() + (TX ? TX.stars() : 0) + (Y5 ? Y5.stars() : 0); }
  var MAX_STARS = (WARDS.length + 2 + (window.PD_HOSP_TOXW ? 1 : 0) + y5Count()) * 3;   // the nine wards, the ER, the diagnosis ward, قسم السموم and طابق السنة الخامسة
  function y5Count() { var D = window.PD_HOSP_Y5; return window.PD_HOSP_Y5W && D && D.wards ? D.wards.filter(function (w) { return (D.cases || []).some(function (c) { return c.w === w.id; }); }).length : 0; }
  // on the test site the owner can open every ward to try them (st.testOpen, the «🧪» switch on the map)
  /* 2026-12-17 (owner: «شيل تنويه سنة خامسة لان اصلا كل الاقسام والمواد من سنة خامسة، التنويه بس يضل اول ما تفتح المستشفى»):
     قسم السموم وأقسام مواد السنة الخامسة مفتوحين من الأول، بدون سؤال «سنة خامسة؟» على كل قسم (التنويه بيطلع مرة لما تفتح اللعبة) */
  function isOpenWard(ch) { return ch === 'er' || (opts && opts.test && st.testOpen) || (ch === 'tox' && !!TX) || (Y5 && Y5.has(ch)) || (BY[ch] && totalStars() >= BY[ch].stars); }   // قسم السموم: «أه، سنة خامسة» بيفتحه (2026-12-12)
  function starRow(n) { var s = ''; for (var i = 0; i < 3; i++) s += '<i class="' + (i < n ? 'on' : '') + '">★</i>'; return '<span class="hm-stars" aria-label="' + n + ' من 3 نجوم">' + s + '</span>'; }

  /* ---------------- the daily shift ---------------- */
  var STEP_T = 'جاوب سؤالين متابعة صح';
  // 2026-12-11 (owner): the player is the ward's clinical pharmacist: reviews treatment and suggests, the team orders and gives
  var MT = { treat: 'راجع علاج 4 مرضى صح', er: 'خلّص مناوبة بصيدلية الطوارئ للآخر', fu: 'تابع مريض رجعلك صح', code: 'ساعد الفريق بالـ Code Blue' };   // the step after the right drug: a dose, a duration, or what to do first
  function ensureDay() {
    var d = today();
    if (st.day && st.day.d === d) { st.day.m.forEach(function (m) { if (m.k === 'dose') m.t = STEP_T; else if (MT[m.k]) m.t = MT[m.k]; else if (m.k === 'ward' && BY[m.ch]) m.t = 'راجع علاج مريضين صح بـ' + BY[m.ch].full; }); return st.day; }
    var r = seeded('hosp' + d);
    var open = WARDS.filter(function (w) { return isOpenWard(w.id); }).map(function (w) { return w.id; });
    var pool = open.concat(['er']);
    var busy = pool[Math.floor(r() * pool.length)];
    var cbPool = open.filter(function (c) { return c !== busy; });
    if (!cbPool.length) cbPool = open;
    var cb = cbPool[Math.floor(r() * cbPool.length)];
    var wch = open[Math.floor(r() * open.length)];
    var tpl = [
      { k: 'treat', n: 4, t: 'راجع علاج 4 مرضى صح' },
      { k: 'ward', ch: wch, n: 2, t: 'راجع علاج مريضين صح بـ' + BY[wch].full },
      { k: 'er', n: 1, t: 'خلّص مناوبة بصيدلية الطوارئ للآخر' },
      { k: 'dose', n: 2, t: STEP_T },
      { k: 'fu', n: 1, t: 'تابع مريض رجعلك صح' },
      { k: 'code', n: 1, t: 'ساعد الفريق بالـ Code Blue' }
    ];
    var picks = [];
    while (picks.length < 3) { var m = tpl[Math.floor(r() * tpl.length)]; if (picks.indexOf(m) < 0) picks.push(m); }
    st.day = { d: d, busy: busy, cb: { ch: cb, done: 0 }, m: picks.map(function (m) { return Object.assign({ p: 0 }, m); }), full: 0 };
    save();
    return st.day;
  }
  var toastQ = [];
  function mission(k, ch) {
    var day = ensureDay(), gained = 0;
    day.m.forEach(function (m) {
      if (m.p >= m.n || m.k !== k || (m.ch && m.ch !== ch)) return;
      m.p++;
      if (m.p >= m.n) { gained += 20; toastQ.push('✅ مهمة: ' + m.t + ' · +20'); }
    });
    if (gained) {
      st.rep += gained;
      if (!day.full && day.m.every(function (m) { return m.p >= m.n; })) {
        day.full = 1; st.streak = st.lastFull === yesterday() ? (st.streak || 0) + 1 : 1; st.lastFull = day.d; st.rep += 30;
        toastQ.push('🏆 مناوبة كاملة! +30 · سلسلة ' + st.streak + ' 🔥');
        beep('win');
      }
    }
  }
  function mult(ch, code) { var d = ensureDay(); return (d.busy === ch ? 2 : 1) * (code ? 2 : 1); }

  /* ---------------- sound ---------------- */
  var ac = null;
  function tone(f, t0, dur, type, vol) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = type || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* no audio */ }
  }
  function beep(k) {
    if (!st || !st.snd) return;
    if (k === 'ok') { tone(660, 0, 0.12); tone(990, 0.1, 0.16); }
    else if (k === 'bad') { tone(220, 0, 0.25, 'triangle'); }
    else if (k === 'alarm') { [0, 0.18, 0.36].forEach(function (t) { tone(880, t, 0.12, 'square', 0.05); }); }
    else if (k === 'win') { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.11, 0.18); }); }
    else if (k === 'pick') { tone(520, 0, 0.06, 'sine', 0.06); }
    else if (k === 'blip') { tone(1150, 0, 0.05, 'sine', 0.035); }
    else if (k === 'siren') { [0, 0.3].forEach(function (t) { tone(760, t, 0.14, 'sawtooth', 0.03); tone(560, t + 0.15, 0.14, 'sawtooth', 0.03); }); }
  }

  /* ---------------- monitor ---------------- */
  var VK = {
    hr: { l: 'النبض', u: '/min', lo: 60, hi: 100, c: '#4ade80', d: 0 },
    bp: { l: 'الضغط', u: 'mmHg', c: '#93c5fd' },
    spo2: { l: 'SpO₂', u: '%', lo: 94, hi: 100, c: '#22d3ee', d: 0 },
    t: { l: 'الحرارة', u: '°C', lo: 36, hi: 37.9, c: '#fbbf24', d: 1 },
    rr: { l: 'التنفس', u: '/min', lo: 12, hi: 20, c: '#e5e7eb', d: 0 },
    pef: { l: 'PEF', u: '%', lo: 80, hi: 999, c: '#a3e635', d: 0 },
    k: { l: 'K⁺', u: 'mEq/L', lo: 3.5, hi: 5.0, c: '#c4b5fd', d: 1 },
    cr: { l: 'Scr', u: 'mg/dL', lo: 0, hi: 1.2, c: '#fdba74', d: 1 },
    uo: { l: 'البول', u: 'mL/h', lo: 30, hi: 9999, c: '#fde68a', d: 0 },
    pain: { l: 'الألم', u: '/10', lo: 0, hi: 3, c: '#f9a8d4', d: 0 }
  };
  var ORDER = ['hr', 'bp', 'spo2', 't', 'rr', 'pef', 'k', 'cr', 'uo', 'pain'];
  var NORM = { hr: 78, bp: [122, 78], spo2: 97, t: 36.9, rr: 16, pef: 86, k: 4.4, cr: 1.0, uo: 50, pain: 1 };
  function range(k, age) {
    var r = VK[k];
    if (k === 'hr' && age === 'baby') return [100, 160];
    if (k === 'hr' && age === 'kid') return [70, 120];
    if (k === 'rr' && age === 'baby') return [30, 60];
    if (k === 'rr' && age === 'kid') return [18, 30];
    return [r.lo, r.hi];
  }
  function normOf(k, age) { if (k === 'hr') return age === 'baby' ? 140 : age === 'kid' ? 100 : 78; if (k === 'rr') return age === 'baby' ? 42 : age === 'kid' ? 22 : 16; return NORM[k]; }
  function bad(k, v, age) {
    if (v == null) return 0;
    if (k === 'bp') return v[0] >= 140 || v[1] >= 90 || v[0] < 90 || v[1] < 50 ? (v[0] >= 180 || v[0] < 85 ? 2 : 1) : 0;
    var r = range(k, age);
    if (v >= r[0] && v <= r[1]) return 0;
    var span = Math.max(1, r[1] - r[0]), off = v < r[0] ? (r[0] - v) / span : (v - r[1]) / span;
    if (k === 'spo2') return v < 90 ? 2 : 1;
    if (k === 'k') return v >= 6 || v < 3 ? 2 : 1;
    return off > 0.35 ? 2 : 1;
  }
  function fmt(k, v) {
    if (v == null) return '—';
    if (k === 'bp') return Math.round(v[0]) + '/' + Math.round(v[1]);
    var d = VK[k].d; return d ? (+v).toFixed(d) : String(Math.round(v));
  }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  /* what the monitor shows after the time passes */
  function outcome(p, kind, fx) {
    var v = clone(p.vit), age = p.age;
    Object.keys(v).forEach(function (k) {
      var b = bad(k, v[k], age);
      if (kind === 'ok') { if (b) v[k] = clone(normOf(k, age)); }
      else if (kind === 'half') { if (b) v[k] = k === 'bp' ? [(v[k][0] + NORM.bp[0]) / 2, (v[k][1] + NORM.bp[1]) / 2] : (v[k] + normOf(k, age)) / 2; }
      else if (b) {
        var hi = k === 'bp' ? v[k][0] >= 140 : v[k] > range(k, age)[1];
        if (k === 'bp') v[k] = hi ? [v[k][0] + 8, v[k][1] + 5] : [v[k][0] - 6, v[k][1] - 4];
        else if (k === 'hr') v[k] += hi ? 10 : -6;
        else if (k === 'spo2') v[k] = Math.max(80, v[k] - 3);
        else if (k === 't') v[k] = Math.min(41, v[k] + 0.4);
        else if (k === 'rr') v[k] += 4;
        else if (k === 'pef') v[k] = Math.max(20, v[k] - 10);
        else if (k === 'pain') v[k] = Math.min(10, v[k] + 1);
        else if (k === 'uo') v[k] = Math.max(0, v[k] - 8);
        else if (k === 'k' || k === 'cr') v[k] = v[k] * 1.12;
      }
    });
    if (kind === 'ok' && p.after) Object.keys(p.after).forEach(function (k) { v[k] = clone(p.after[k]); });
    if (fx) Object.keys(fx).forEach(function (k) { v[k] = clone(fx[k]); });
    return v;
  }
  var mon = { raf: 0, x: 0, last: 0, beat: 0, hr: 80, spo2: 97, alarm: 0, cv: null };
  function monitorHtml(name, v) {
    var keys = ORDER.filter(function (k) { return v[k] != null; });
    return '<section class="hm-mon" aria-label="المونيتور">' +
      '<div class="hm-mon-top"><span class="hm-rec">● LIVE</span><span class="hm-mon-name">' + bi(String(name).split('،')[0]) + '</span>' +
      '<button type="button" class="hm-mini" data-act="monsnd" aria-pressed="' + (st.mon ? 'true' : 'false') + '" aria-label="صوت المونيتور">' + (st.mon ? '🔔' : '🔕') + '</button></div>' +
      '<canvas class="hm-ecg" aria-hidden="true"></canvas>' +
      '<div class="hm-vit">' + keys.map(function (k, i) {
        return '<div class="hm-v" data-k="' + k + '" style="--c:' + VK[k].c + ';grid-column:span ' + spans(keys)[i] + '"><small>' + bi(VK[k].l) + '</small><b dir="ltr">' + fmt(k, v[k]) + '</b><em dir="ltr">' + esc(VK[k].u) + '</em></div>';
      }).join('') + '</div></section>';
  }
  /* the monitor is 6 columns: three tiles a row (the blood pressure counts as two), and a short last row stretches */
  function spans(keys) {
    var rows = [], row = [], used = 0;
    keys.forEach(function (k) { var u = k === 'bp' ? 2 : 1; if (used + u > 3) { rows.push(row); row = []; used = 0; } row.push(u); used += u; });
    if (row.length) rows.push(row);
    var out = [];
    rows.forEach(function (r) { var tot = r.reduce(function (a, b) { return a + b; }, 0); r.forEach(function (u) { out.push(Math.round(u * 6 / tot)); }); });
    return out;
  }
  function paintVitals(v, age) {
    if (!root) return;
    var any = 0;
    Object.keys(v).forEach(function (k) {
      var el = root.querySelector('.hm-v[data-k="' + k + '"]');
      if (!el) return;
      var b = bad(k, v[k], age); any = Math.max(any, b);
      el.querySelector('b').textContent = fmt(k, v[k]);
      el.classList.toggle('warn', b === 1); el.classList.toggle('crit', b === 2);
    });
    if (v.hr != null) mon.hr = v.hr;
    if (v.spo2 != null) mon.spo2 = v.spo2;
    mon.alarm = any;
    var m = root.querySelector('.hm-mon'); if (m) m.classList.toggle('alarm', any === 2);
  }
  function startEcg(hr) {
    stopEcg();
    var cv = root && root.querySelector('.hm-ecg'); if (!cv) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 320, h = cv.clientHeight || 90;
    cv.width = w * dpr; cv.height = h * dpr;
    var g = cv.getContext('2d'); g.scale(dpr, dpr);
    mon.cv = cv; mon.x = 0; mon.last = performance.now(); mon.beat = 0; mon.hr = hr || 80;
    var prevY = h * 0.42, prevP = h * 0.82, phase = 0;
    function ecgAt(t) {   // t = 0..1 inside one beat: P, QRS, T
      if (t < 0.1) return -Math.sin(t / 0.1 * Math.PI) * 0.08;
      if (t > 0.16 && t < 0.19) return (t - 0.16) / 0.03 * 0.15;
      if (t >= 0.19 && t < 0.22) return 0.15 - (t - 0.19) / 0.03 * 1.15;
      if (t >= 0.22 && t < 0.25) return -1 + (t - 0.22) / 0.03 * 1.25;
      if (t >= 0.25 && t < 0.28) return 0.25 - (t - 0.25) / 0.03 * 0.25;
      if (t > 0.4 && t < 0.58) return -Math.sin((t - 0.4) / 0.18 * Math.PI) * 0.22;
      return 0;
    }
    function frame(now) {
      if (!mon.cv || !mon.cv.isConnected) { mon.raf = 0; return; }
      var dt = Math.min(64, now - mon.last); mon.last = now;
      var speed = 70;   // px per second
      var steps = Math.max(1, Math.round(dt / 8));
      for (var s = 0; s < steps; s++) {
        var ddt = dt / steps / 1000, x0 = mon.x;
        mon.x += speed * ddt;
        var per = 60 / Math.max(25, mon.hr);
        var before = phase; phase += ddt / per;
        if (phase >= 1) { phase -= 1; if (st.mon && !document.hidden) beep('blip'); }
        if (before < 0.2 && phase >= 0.2 && !st.mon) { /* silent beat */ }
        if (mon.x > w) { mon.x = 0; x0 = 0; }
        var y = h * 0.42 + ecgAt(phase) * h * 0.32;
        var pp = h * 0.82 - Math.max(0, Math.sin(phase * Math.PI * 2 - 0.9)) * h * 0.1 * (mon.spo2 > 90 ? 1 : 0.5);
        g.clearRect(mon.x, 0, 14, h);
        g.lineWidth = 2; g.lineCap = 'round';
        g.strokeStyle = mon.alarm === 2 ? '#f87171' : '#4ade80';
        g.beginPath(); g.moveTo(x0, prevY); g.lineTo(mon.x, y); g.stroke();
        g.strokeStyle = '#22d3ee'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(x0, prevP); g.lineTo(mon.x, pp); g.stroke();
        prevY = y; prevP = pp;
      }
      mon.raf = requestAnimationFrame(frame);
    }
    if (reduced()) { g.strokeStyle = '#4ade80'; g.lineWidth = 2; g.beginPath(); for (var x = 0; x < w; x++) { var t = (x % 80) / 80; var y = h * 0.42 + ecgAt(t) * h * 0.32; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); return; }
    mon.raf = requestAnimationFrame(frame);
  }
  function stopEcg() { if (mon.raf) cancelAnimationFrame(mon.raf); mon.raf = 0; mon.cv = null; }
  function tween(a, b, age, ms, done) {
    var t0 = performance.now();
    if (reduced()) { paintVitals(b, age); done(); return; }
    function lerp(x, y, f) { return x + (y - x) * f; }
    (function step(now) {
      if (!root) return;
      var f = Math.min(1, (now - t0) / ms), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2, v = {};
      Object.keys(b).forEach(function (k) {
        var x = a[k] == null ? b[k] : a[k];
        v[k] = k === 'bp' ? [lerp(x[0], b[k][0], e), lerp(x[1], b[k][1], e)] : lerp(x, b[k], e);
      });
      paintVitals(v, age);
      if (f < 1) requestAnimationFrame(step); else done();
    })(t0);
  }

  /* ---------------- CSS ---------------- */
  var CSS = [
    '.hm{position:fixed;inset:0;z-index:120;overflow:auto;-webkit-overflow-scrolling:touch;font-family:"Readex Pro",system-ui,sans-serif;direction:rtl;color:#E8F5EE;',
    ' --line:rgba(255,255,255,.12);--glass:rgba(255,255,255,.05);--muted:rgba(232,245,238,.68);--ok:#34d399;--bad:#f87171;--gold:#fde68a;',
    ' background:radial-gradient(900px 500px at 90% -10%,rgba(56,189,248,.16),transparent 60%),radial-gradient(700px 420px at -10% 110%,rgba(52,211,153,.14),transparent 60%),#06110f;',
    ' padding:calc(env(safe-area-inset-top) + 12px) 14px calc(env(safe-area-inset-bottom) + 18px);box-sizing:border-box}',
    'html.pd-light .hm{color:#0B2A1C;--line:rgba(11,42,28,.13);--glass:#fff;--muted:rgba(11,42,28,.62);--gold:#a16207;background:radial-gradient(900px 500px at 90% -10%,rgba(125,211,252,.35),transparent 60%),radial-gradient(700px 420px at -10% 110%,rgba(167,243,208,.5),transparent 60%),#F2F9F6}',
    '.hm *{box-sizing:border-box}.hm button{font-family:inherit;-webkit-tap-highlight-color:transparent;cursor:pointer;color:inherit}',
    '.hm-in{max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:12px}',
    /* the header sits on the page's own background (owner, 2026-12-08), with room above it for the test site's badge */
    '.hm-top{display:flex;align-items:center;gap:12px;padding:16px 0 4px;background:none}',
    '.hm-x{width:42px;height:42px;flex:none;border-radius:50%;border:1px solid var(--line);background:var(--glass);display:grid;place-items:center;font-size:17px}',
    '.hm-tt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.hm-tt b{display:block;font-size:19px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-tt small{display:block;font-size:12.5px;line-height:1.5;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.hm-mini{min-width:38px;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--glass);font-size:16px;display:grid;place-items:center;padding:0 8px}',
    '.hm-hud{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
    '.hm-hud div{padding:9px 6px;border-radius:16px;border:1px solid var(--line);background:var(--glass);text-align:center}',
    '.hm-hud b{display:block;font-size:17px}.hm-hud small{font-size:11.5px;color:var(--muted)}',
    '.hm-card{padding:13px 14px;border-radius:20px;border:1px solid var(--line);background:var(--glass)}',
    '.hm-card h3{margin:0 0 8px;font-size:15px}',
    '.hm-ev{display:flex;flex-direction:column;gap:6px;font-size:13.5px;line-height:1.6;margin-bottom:8px}',
    '.hm-ev span{padding:7px 10px;border-radius:12px;background:rgba(251,146,60,.12);border:1px solid rgba(251,146,60,.3)}',
    '.hm-ev span.cb{background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.35)}.hm-ev span.done{opacity:.55;text-decoration:line-through}',
    '.hm-ms{display:flex;flex-direction:column;gap:6px}',
    '.hm-m{display:flex;align-items:center;gap:8px;font-size:13.5px}.hm-m .ck{width:22px;height:22px;flex:none;border-radius:7px;border:1.5px solid var(--line);display:grid;place-items:center;font-size:13px}',
    '.hm-m.ok .ck{background:var(--ok);border-color:var(--ok);color:#04140b}.hm-m.ok span{opacity:.6}',
    '.hm-m .pr{margin-inline-start:auto;font-size:12px;color:var(--muted)}',
    /* the building */
    '.hm-bld{position:relative;padding:14px 10px 16px;border-radius:26px 26px 18px 18px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));overflow:hidden}',
    'html.pd-light .hm-bld{background:linear-gradient(180deg,#fff,#eef7f2)}',
    '.hm-sign{display:flex;align-items:center;justify-content:center;gap:8px;margin:-2px auto 12px;padding:6px 16px;width:max-content;max-width:100%;border-radius:12px;background:#0f766e;color:#ecfeff;font-weight:700;font-size:15px;box-shadow:0 0 18px rgba(45,212,191,.35)}',
    '.hm-sign .cross{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:6px;background:#fff;color:#dc2626;font-weight:900;font-size:16px}',
    '.hm-floor{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;position:relative}',
    '.hm-floor.one .hm-room{grid-column:1/-1}',
    '.hm-flabel{margin:14px 0 8px;padding:6px 10px;border-radius:10px;border:1px dashed rgba(148,163,184,.4);color:#cbd5e1;font-size:13px;font-weight:600;text-align:center}',
    '.hm-room{position:relative;min-height:92px;padding:10px 10px 8px;border-radius:16px;border:1px solid var(--line);border-top:4px solid var(--c);background:var(--glass);text-align:start;display:flex;flex-direction:column;gap:3px;transition:transform .2s,border-color .2s}',
    '.hm-room:hover{transform:translateY(-2px)}.hm-room:active{transform:scale(.98)}',
    '.hm-room .ic{font-size:22px;line-height:1}.hm-room b{font-size:14px}',
    '.hm-room .win{position:absolute;inset-inline-end:8px;top:8px;display:grid;grid-template-columns:repeat(2,9px);gap:3px}',
    '.hm-room .win i{width:9px;height:9px;border-radius:2px;background:rgba(253,230,138,.55)}',
    '.hm-room.lock{filter:saturate(.25);opacity:.72}.hm-room.lock .win i{background:rgba(148,163,184,.35)}',
    '.hm-badges{display:flex;flex-wrap:wrap;gap:4px;margin-top:auto}',
    '.hm-b{font-size:11px;padding:2px 7px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid var(--line);white-space:nowrap}',
    '.hm-b.hot{background:rgba(251,146,60,.18);border-color:rgba(251,146,60,.4)}.hm-b.cb{background:rgba(248,113,113,.2);border-color:rgba(248,113,113,.45);animation:hmBlink 1s infinite}',
    '.hm-b.fu{background:rgba(129,140,248,.2);border-color:rgba(129,140,248,.45)}',
    '.hm-er{grid-column:1/-1;min-height:96px;border-top-color:#ef4444;background:linear-gradient(90deg,rgba(239,68,68,.14),rgba(255,255,255,.03))}',
    '.hm-amb{position:absolute;bottom:6px;font-size:22px;inset-inline-end:-40px;animation:hmAmb 7s linear infinite}',
    '@keyframes hmAmb{0%{inset-inline-end:-40px}45%{inset-inline-end:60%}55%{inset-inline-end:60%}100%{inset-inline-end:110%}}',
    '.hm-stars i{font-style:normal;color:rgba(148,163,184,.45);font-size:13px}.hm-stars i.on{color:#facc15;text-shadow:0 0 8px rgba(250,204,21,.5)}',
    '.hm-door{display:block;margin:-4px auto 16px;width:84px;height:10px;border-radius:0 0 8px 8px;background:rgba(45,212,191,.35)}',
    '.hm-duck{position:absolute;left:0;top:0;font-size:30px;z-index:4;pointer-events:none;transition:transform .75s cubic-bezier(.4,0,.2,1);will-change:transform}',
    '.hm-duck span{display:inline-block}.hm-duck.walk span{animation:hmWad .22s ease-in-out infinite alternate}',
    '@keyframes hmWad{from{transform:rotate(-12deg) translateY(0)}to{transform:rotate(12deg) translateY(-3px)}}',
    '@keyframes hmBlink{50%{opacity:.45}}',
    /* ward */
    '.hm-beds{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.hm-bed{position:relative;padding:10px;border-radius:18px;border:1px solid var(--line);background:var(--glass);text-align:start;display:flex;flex-direction:column;gap:6px;min-height:150px}',
    '.hm-bed .frame{position:relative;height:64px;border-radius:12px;background:rgba(255,255,255,.04);overflow:hidden}',
    'html.pd-light .hm-bed .frame{background:#f1f5f3}',
    '.hm-bed .head{position:absolute;inset-inline-start:6px;top:10px;width:9px;height:44px;border-radius:5px;background:#94a3b8}',
    '.hm-bed .mat{position:absolute;inset-inline:16px 6px;top:30px;height:16px;border-radius:8px;background:#e2e8f0}',
    '.hm-bed .blk{position:absolute;inset-inline:44px 8px;top:24px;height:22px;border-radius:10px;background:var(--c);opacity:.85}',
    '.hm-bed .av{position:absolute;inset-inline-start:16px;top:8px;font-size:26px}',
    '.hm-bed .leg{position:absolute;bottom:4px;width:4px;height:12px;background:#94a3b8;border-radius:2px}',
    '.hm-bed .ln{position:absolute;inset-inline-end:6px;top:4px;width:58px;height:18px}',
    '.hm-bed .ln path{fill:none;stroke:#4ade80;stroke-width:2;stroke-dasharray:90;animation:hmLn 1.6s linear infinite}',
    '@keyframes hmLn{from{stroke-dashoffset:180}to{stroke-dashoffset:0}}',
    '.hm-bed b{font-size:13.5px;line-height:1.4}.hm-bed small{font-size:12px;color:var(--muted);line-height:1.5}',
    '.hm-bed.done-ok{border-color:rgba(52,211,153,.5)}.hm-bed.done-no{border-color:rgba(248,113,113,.45)}',
    '.hm-bed.empty .av,.hm-bed.empty .ln{opacity:.25}',
    '.hm-bed.call{border-color:rgba(248,113,113,.7);animation:hmPulse 1.2s infinite}',
    '@keyframes hmPulse{50%{box-shadow:0 0 0 4px rgba(248,113,113,.25)}}',
    '.hm-chip{display:inline-flex;align-items:center;gap:4px;width:max-content;font-size:11.5px;padding:3px 9px;border-radius:99px;border:1px solid var(--line)}',
    '.hm-chip.ok{background:rgba(52,211,153,.15);border-color:rgba(52,211,153,.45)}.hm-chip.no{background:rgba(248,113,113,.14);border-color:rgba(248,113,113,.4)}',
    '.hm-chip.new{background:rgba(253,230,138,.14);border-color:rgba(253,230,138,.4)}.hm-chip.fu{background:rgba(129,140,248,.18);border-color:rgba(129,140,248,.45)}',
    /* monitor — always dark, like a real one */
    '.hm-mon{border-radius:20px;background:#020807;border:2px solid #1f2937;padding:10px;color:#e5e7eb;box-shadow:inset 0 0 30px rgba(34,197,94,.06)}',
    '.hm-mon.alarm{border-color:#ef4444;animation:hmAl 1s infinite}',
    '@keyframes hmAl{50%{box-shadow:0 0 0 3px rgba(239,68,68,.35)}}',
    '.hm-mon-top{display:flex;align-items:center;gap:8px;font-size:12px;margin-bottom:6px}',
    '.hm-mon-top .hm-mini{width:32px;min-width:32px;height:32px;border-color:#374151;background:#0b1512;color:#e5e7eb}',
    '.hm-rec{color:#ef4444;font-weight:700;font-size:11px;animation:hmBlink 1.4s infinite}.hm-mon-name{flex:1;opacity:.8}',
    '.hm-ecg{display:block;width:100%;height:92px;border-radius:10px;background-image:linear-gradient(rgba(34,197,94,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(34,197,94,.07) 1px,transparent 1px);background-size:16px 16px}',
    '.hm-vit{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:8px}',
    '.hm-v{padding:6px 8px;border-radius:12px;background:#0b1512;border:1px solid #1f2937;display:flex;flex-direction:column}',
    '.hm-v small{font-size:11px;color:#9ca3af}.hm-v b{font-size:22px;color:var(--c);font-variant-numeric:tabular-nums;line-height:1.15;text-align:end}.hm-v em{font-style:normal;font-size:10px;color:#6b7280;text-align:end}',
    /* the blood pressure is two numbers (176/104): its tile takes two columns so it never spills out (2026-12-08) */
    '.hm-v b{white-space:nowrap;overflow:hidden;text-overflow:clip}',
    '.hm-v.warn{border-color:#f59e0b}.hm-v.warn b{color:#fbbf24}',
    '.hm-v.crit{border-color:#ef4444;background:#1f0a0a;animation:hmBlink .9s infinite}.hm-v.crit b{color:#f87171}',
    /* chart */
    '.hm-pt{display:flex;gap:10px;align-items:flex-start}.hm-pt .av{font-size:34px;line-height:1}',
    '.hm-pt>div{flex:1;min-width:0}.hm-say{flex:none;border:1px solid var(--line);background:var(--glass);color:inherit;border-radius:12px;padding:6px 9px;font-size:17px;line-height:1;cursor:pointer}',
    '.hm-pt b{font-size:15px}.hm-pt p{margin:3px 0 0;font-size:14px;line-height:1.7}',
    '.hm-test{margin-top:8px;padding:8px 11px;border-radius:12px;background:rgba(56,189,248,.1);border:1px solid rgba(56,189,248,.28);font-size:13.5px;line-height:1.6}',
    '.hm-q{margin:10px 0 0;font-size:16px;font-weight:700}',
    /* drop zone + cart */
    '.hm-drop{position:relative;display:flex;align-items:center;gap:10px;min-height:76px;padding:10px 12px;border-radius:18px;border:2px dashed rgba(52,211,153,.45);background:rgba(52,211,153,.06);transition:background .2s,border-color .2s}',
    '.hm-drop.over{background:rgba(52,211,153,.2);border-color:var(--ok);border-style:solid}',
    '.hm-drop .iv{font-size:30px;flex:none}',
    '.hm-drop .sl{display:flex;flex-wrap:wrap;gap:6px;flex:1}',
    '.hm-drop .ph{font-size:13px;color:var(--muted)}',
    '.hm-given{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:12px;background:rgba(52,211,153,.16);border:1px solid rgba(52,211,153,.45);font-size:13px;font-weight:600}',
    '.hm-cnt{font-size:12px;color:var(--muted);white-space:nowrap}',
    '.hm-cart{padding:10px;border-radius:20px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(148,163,184,.12),rgba(148,163,184,.04))}',
    '.hm-cart h4{margin:0 0 8px;font-size:13px;color:var(--muted);font-weight:600}',
    '.hm-drugs{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.hm-drug{position:relative;display:flex;align-items:center;gap:8px;min-height:50px;padding:8px 10px;border-radius:14px;border:1px solid var(--line);background:var(--glass);font-size:13.5px;line-height:1.35;text-align:start;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.hm-drug .pi{flex:none;font-size:18px}.hm-drug.sel{border-color:var(--ok);background:rgba(52,211,153,.14);box-shadow:0 0 0 2px rgba(52,211,153,.25)}',
    '.hm-drug.lift{opacity:.35}',
    '.hm-ghost{position:fixed;z-index:200;pointer-events:none;padding:8px 12px;border-radius:14px;background:#0f766e;color:#ecfeff;font-weight:700;font-size:13.5px;box-shadow:0 10px 30px rgba(0,0,0,.4);transform:translate(-50%,-120%) rotate(-3deg)}',
    '.hm-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:0 18px;border-radius:999px;border:1px solid var(--line);background:var(--glass);font-size:14.5px;font-weight:600}',
    '.hm-btn.main{background:linear-gradient(135deg,#34d399,#a3e635);border:0;color:#052e16}',
    '.hm-btn[disabled]{opacity:.45;cursor:not-allowed}',
    '.hm-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.hm-row.c{justify-content:center}',
    /* dose pump */
    '.hm-pump{display:flex;flex-direction:column;gap:8px}',
    '.hm-pump .syr{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)}',
    '.hm-pump .bar{position:relative;flex:1;height:14px;border-radius:7px;border:1px solid var(--line);overflow:hidden}',
    '.hm-pump .bar i{position:absolute;inset-block:0;inset-inline-start:0;width:0;background:linear-gradient(90deg,#22d3ee,#34d399);transition:width .6s}',
    '.hm-opt{padding:12px 14px;border-radius:16px;border:1px solid var(--line);background:var(--glass);font-size:14.5px;line-height:1.6;text-align:start}',
    '.hm-opt:hover:not([disabled]){border-color:var(--ok)}.hm-opt.ok{border-color:var(--ok);background:rgba(52,211,153,.14)}.hm-opt.no{border-color:var(--bad);background:rgba(248,113,113,.12)}',
    /* time-lapse + result */
    '.hm-lapse{position:fixed;inset:0;z-index:150;display:grid;place-items:center;background:rgba(2,8,7,.55);backdrop-filter:blur(2px);animation:hmFade .25s}',
    '.hm-lapse div{display:flex;flex-direction:column;align-items:center;gap:10px;color:#fff;font-weight:700;font-size:17px}',
    '.hm-clock{position:relative;width:78px;height:78px;border-radius:50%;border:4px solid #e5e7eb;background:#0f172a}',
    '.hm-clock i{position:absolute;left:50%;bottom:50%;width:3px;margin-left:-1.5px;background:#e5e7eb;border-radius:3px;transform-origin:50% 100%}',
    '.hm-clock .h{height:22px;animation:hmSpin 1.5s linear}.hm-clock .m{height:31px;background:#34d399;animation:hmSpin .25s linear 6}',
    '@keyframes hmSpin{to{transform:rotate(360deg)}}@keyframes hmFade{from{opacity:0}}',
    '.hm-res{padding:14px;border-radius:20px;border:1px solid;line-height:1.75;animation:hmFade .3s}',
    '.hm-res.ok{border-color:rgba(52,211,153,.55);background:rgba(52,211,153,.08)}.hm-res.no{border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.07)}.hm-res.half{border-color:rgba(250,204,21,.55);background:rgba(250,204,21,.07)}',
    '.hm-res h3{margin:0 0 4px;font-size:17px}',
    '.hm-res ul{margin:8px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;font-size:13.5px}',
    '.hm-res li{padding:7px 10px;border-radius:12px;background:rgba(255,255,255,.05)}',
    '.hm-sl{font-size:12px;color:var(--muted);margin-top:8px}',
    '.hm-plus{display:inline-block;padding:2px 9px;border-radius:99px;background:rgba(250,204,21,.18);color:var(--gold);font-size:13px;margin-inline-start:6px}',
    '.hm-why{margin-top:8px;border-radius:12px;border:1px dashed var(--line);padding:2px 10px}',
    '.hm-why summary{cursor:pointer;padding:7px 0;font-weight:700;font-size:13.5px;list-style:none}.hm-why summary::-webkit-details-marker{display:none}',
    '.hm-why summary::after{content:" ▾";opacity:.6}.hm-why[open] summary::after{content:" ▴"}',
    '.hm-why ul{margin:0 0 8px}.hm-why li.y{background:rgba(52,211,153,.08)}',
    '.hm-def{margin-top:6px;background:rgba(129,140,248,.1);border-color:rgba(129,140,248,.35)}.hm-res li.hm-note-li{background:rgba(129,140,248,.1)}',
    '.hm-back{padding:10px 12px;border-radius:14px;background:rgba(248,113,113,.1);border:1px solid rgba(248,113,113,.4);font-size:13.5px;line-height:1.7}',
    '.hm-drug.was{opacity:.45;text-decoration:line-through;cursor:not-allowed}',
    '.hm-learn{white-space:nowrap}',
    '.hm-sheet{position:fixed;inset:0;z-index:5;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;animation:hmFade .2s}',
    '.hm-sheet-in{width:100%;max-width:600px;max-height:88vh;overflow:auto;-webkit-overflow-scrolling:touch;border-radius:22px 22px 0 0;padding:12px 14px calc(env(safe-area-inset-bottom) + 18px);background:#0b1a16;border:1px solid var(--line);border-bottom:0;',
    ' --pd-line:var(--line);--pd-line-2:var(--line);--pd-glass:var(--glass);--pd-muted:var(--muted);--pd-faint:var(--muted);--pd-accent:#34d399;--pd-bg:transparent}',
    'html.pd-light .hm-sheet-in{background:#F2F9F6;--pd-accent:#0f766e}',
    '.hm-sheet-top{position:sticky;top:-12px;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0 10px;background:inherit}',
    '.hm-sheet-top b{font-size:16px}',
    '.hm-also{margin:16px 0 6px;font-size:14px;font-weight:600;color:var(--muted);text-align:center}',
    '.hm-home{padding:9px 12px;border-radius:12px;background:rgba(129,140,248,.12);border:1px solid rgba(129,140,248,.35);margin-top:8px;font-size:13.5px}',
    '.hm-cbbar{position:sticky;top:8px;z-index:4;padding:8px 12px;border-radius:14px;background:#7f1d1d;color:#fee2e2;font-weight:700;font-size:13.5px;display:flex;align-items:center;gap:10px;animation:hmAl 1s infinite}',
    '.hm-cbbar .t{flex:1;height:7px;border-radius:7px;background:rgba(255,255,255,.2);overflow:hidden}.hm-cbbar .t i{display:block;height:100%;background:#fca5a5;transition:width 1s linear}',
    /* ER */
    '.hm-erbar{display:flex;align-items:center;gap:10px;font-weight:600;font-size:14px}',
    '.hm-erbar .h{margin-inline-start:auto;letter-spacing:2px}.hm-erbar .h .lost{filter:grayscale(1);opacity:.35}',
    '.hm-road{position:relative;height:34px;border-radius:10px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 18px,transparent 18px 34px),rgba(255,255,255,.03);overflow:hidden}',
    '.hm-road span{position:absolute;top:2px;font-size:24px;inset-inline-end:-40px;animation:hmIn 1s ease-out forwards}',
    '@keyframes hmIn{to{inset-inline-end:calc(100% - 44px)}}',
    '.hm-queue{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12.5px}',
    '.hm-tbar{height:8px;border-radius:9px;background:var(--line);overflow:hidden;margin-top:10px}',
    '.hm-tbar i{display:block;height:100%;background:var(--ok);transition:width 1s linear}.hm-tbar i.mid{background:#e0a52b}.hm-tbar i.low{background:var(--bad)}',
    '.hm-shelf{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.hm-shelf .hm-opt{text-align:center;font-size:13.5px;padding:11px 6px}',
    '.hm-acts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.hm-acts .hm-btn{padding-inline:6px;font-size:14px}',
    '.hm-btn.call{border-color:#22c55e;background:rgba(34,197,94,.14)}',
    '.hm-ask{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.hm-ask .hm-note{width:100%;text-align:start;margin:0}',
    '.hm-qbtn{padding:7px 11px;border-radius:999px;border:1px dashed var(--line);background:var(--glass);font-size:13px}',
    '.hm-known{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:4px}.hm-known li{display:flex;justify-content:space-between;gap:10px;padding:6px 10px;border-radius:10px;background:rgba(129,140,248,.1);font-size:13px}.hm-known li span{color:var(--muted)}',
    '.hm-phone{border-color:rgba(34,197,94,.45)}.hm-chat{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}',
    '.hm-chat p{margin:0;padding:8px 11px;border-radius:14px;font-size:13.5px;line-height:1.6;max-width:88%;display:flex;gap:6px}',
    '.hm-chat p.ph{align-self:flex-start;background:rgba(56,189,248,.12)}.hm-chat p.dr{align-self:flex-end;background:rgba(34,197,94,.14)}',
    '.hm-stat{padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--glass);text-align:center}.hm-stat b{display:block;font-size:22px}.hm-stat small{color:var(--muted);font-size:12px}',
    '.hm-tips{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:13.5px}.hm-tips li{padding:7px 10px;border-radius:12px;background:rgba(255,255,255,.05)}',
    '.hm-rep{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}',
    '.hm-rep-row{padding:9px 11px;border-radius:14px;border:1px solid var(--line);font-size:13.5px;line-height:1.65}.hm-rep-row.no{border-color:rgba(248,113,113,.45)}.hm-rep-row.half{border-color:rgba(250,204,21,.5)}.hm-rep-row.ok{border-color:rgba(52,211,153,.45)}',
    '.hm-rep-row .h{display:flex;justify-content:space-between;gap:8px}.hm-rep-row .g{color:var(--gold);font-weight:700}.hm-rep-row .d,.hm-rep-row .m{color:var(--muted)}.hm-rep-row .s{margin-top:4px}',
    '.hm-btn.ban{background:#e0a52b;border:0;color:#1a150b}.hm-btn.ref{border-color:#4f8df7;background:rgba(79,141,247,.14)}',
    '.hm-rx{margin-top:8px;padding:8px 11px;border-radius:12px;border:1px solid rgba(224,165,43,.45);background:rgba(224,165,43,.1);font-size:13.5px}',
    '.hm-end{text-align:center;padding:22px 12px;border-radius:24px;border:1px solid var(--line);background:var(--glass)}',
    '.hm-end .big{font-size:46px;font-weight:800;line-height:1.1}',
    '.hm-toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 18px);transform:translateX(-50%);z-index:210;padding:10px 16px;border-radius:14px;background:#0f766e;color:#ecfeff;font-weight:600;font-size:14px;box-shadow:0 10px 30px rgba(0,0,0,.35);animation:hmFade .3s;max-width:92vw;text-align:center}',
    '.hm-lockmsg{font-size:13px;color:var(--muted);text-align:center;margin-top:2px}',
    '.hm-note{font-size:13px;color:var(--muted);line-height:1.6;text-align:center}',
    /* the diagnosis ward */
    '.hm-dxr{border-top-color:#e879f9;background:linear-gradient(90deg,rgba(232,121,249,.14),rgba(255,255,255,.03))}',
    '.hm-code{font-size:38px;font-weight:800;letter-spacing:6px;margin:6px 0 10px;font-variant-numeric:tabular-nums}',
    '.hm-join{display:flex;gap:8px;margin-top:10px}.hm-join input{flex:1;min-width:0;height:46px;border-radius:14px;border:1px solid var(--line);background:var(--glass);color:inherit;font:inherit;font-size:17px;letter-spacing:3px;text-align:center;text-transform:uppercase}',
    '.hm-mems{display:flex;flex-wrap:wrap;gap:6px}.hm-mem{padding:6px 10px;border-radius:99px;border:1px solid var(--line);background:var(--glass);font-size:13px}.hm-mem.me{border-color:var(--ok)}.hm-mem small{opacity:.8}',
    '.hm-strip{margin-top:8px;font-weight:400}.hm-test-row .res{min-width:0;max-width:100%}.hm-ecgt{margin-top:4px;font-weight:600}.hm-ecgt summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:var(--muted);font-weight:500}',
    '.hm-tests{display:flex;flex-direction:column;gap:6px}',
    '.hm-test-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:12px;border:1px solid var(--line);font-size:13.5px}',
    '.hm-test-row .r{font-size:18px}.hm-test-row b{flex:1;min-width:90px;font-weight:600}.hm-test-row small{font-size:11.5px;color:var(--muted)}',
    '.hm-test-row.done{background:rgba(56,189,248,.08);border-color:rgba(56,189,248,.3)}.hm-test-row .res{flex-basis:100%;font-weight:700}',
    '.hm-btn.sm{min-height:36px;padding:0 12px;font-size:13px}',
    '.hm-board{display:flex;flex-direction:column;gap:6px}',
    '.hm-dd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 10px;border-radius:14px;border:1px solid var(--line);background:var(--glass);font-size:14px}',
    '.hm-dd .t{flex:1;min-width:120px;font-weight:600}.hm-dd .vs{font-size:12px;color:var(--muted)}.hm-dd .acts{display:flex;gap:6px}',
    '.hm-dd.x .t{text-decoration:line-through;opacity:.5}.hm-dd.wrong{border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.08)}.hm-dd.right{border-color:var(--ok);background:rgba(52,211,153,.12)}',
    '.hm-wards{display:grid;grid-template-columns:1fr 1fr;gap:8px}.hm-wards .hm-opt{font-size:13.5px;padding:10px}',
    'a.hm-btn{text-decoration:none;color:inherit}',
    /* line icons instead of emoji (owner, 2026-12-12, like the rest of the site): green, and each room/bed in its ward's colour */
    '.hm{--ico:#34d399}html.pd-light .hm{--ico:#0f766e}.hm .pdi-w{color:var(--ico)}',
    '.hm-room .ic .pdi-w,.hm-bed .av .pdi-w{color:var(--c)}',
    '.hm-btn.main .pdi-w,.hm-toast .pdi-w,.hm-sign .pdi-w,.hm-cbbar .pdi-w,.hm-ghost .pdi-w{color:inherit}',
    '.hm-mon .pdi-w{color:#e5e7eb}.hm-res.no h3 .pdi-w,.hm-chip.no .pdi-w{color:var(--bad)}.hm-mv .pdi-w{color:inherit}',
    '@media (max-width:360px){.hm-drugs,.hm-shelf{grid-template-columns:1fr}.hm-v b{font-size:19px}}',
    '@media (prefers-reduced-motion:reduce){.hm *{animation:none!important;transition:none!important}}'
  ].join('\n');

  /* ---------------- shell ---------------- */
  var root = null, opts = null, view = null, onKeyFn = null, timers = [];
  function clearTimers() { timers.forEach(function (t) { clearInterval(t); clearTimeout(t); }); timers = []; }
  function paint(html) {
    if (!root) return;
    stopEcg();
    var sheet = root.querySelector('.hm-sheet');   // an open lesson stays on top when the screen under it is redrawn (a team update)
    root.innerHTML = '<div class="hm-in">' + html + '</div>';
    if (sheet) root.appendChild(sheet);
    mountEcgs();
    root.scrollTop = 0;
    flushToasts();
  }
  function topBar(title, sub, back) {
    return '<div class="hm-top"><button type="button" class="hm-x" data-act="' + back + '" aria-label="' + (back === 'exit' ? 'سكّر اللعبة' : 'رجوع') + '">' + (back === 'exit' ? '✕' : '→') + '</button>' +
      '<div class="hm-tt"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' +
      '<button type="button" class="hm-mini" data-act="snd" aria-pressed="' + (st.snd ? 'true' : 'false') + '" aria-label="الصوت">' + (st.snd ? '🔊' : '🔇') + '</button></div>';
  }
  var toastT = 0;
  function flushToasts() {
    if (!toastQ.length || !root) return;
    var msg = toastQ.shift(), el = document.createElement('div');
    el.className = 'hm-toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    root.appendChild(el);
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.remove(); flushToasts(); }, 2600);
  }

  /* ---------------- map ---------------- */
  // from the top (owner, 2026-12-08): the entrance and the ER first, then the wards in the order they open, the kidney ward last
  var FLOORS = [['rti', 'cns'], ['uti', 'asthma'], ['htn', 'chd'], ['pud', 'gerd'], window.PD_HOSP_TOXW ? ['arf', 'tox'] : ['arf']];   // قسم السموم (2026-12-12) next to the kidney ward
  // طابق السنة الخامسة (2026-12-14): a ward for each fifth-year therapeutics subject, two to a floor, under the kidney ward
  function floorRows() {
    if (!Y5 || !Y5.wards.length) return FLOORS;
    var ids = Y5.wards.map(function (w) { return w.id; }), out = FLOORS.slice();
    // 2026-12-17 (owner: «خلي الاقسام كلهم سوا»): no sign over them, they carry on the same grid
    for (var i = 0; i < ids.length; i += 2) out.push(ids.slice(i, i + 2));
    return out;
  }
  /* Rounds (2026-12-08, owner: «خليهم يتنوعوا»): each ward has a bigger pool than its beds. A round puts 4 patients in the
     beds (3 in a small ward), first the ones never seen, then the ones never treated right, then the least seen. */
  function pool(ch) { return PTS.filter(function (p) { return p.ch === ch; }); }
  var roundSize = function (ch) { return pool(ch).length >= 7 ? 4 : 3; };
  function pickRound(ch, avoid) {
    var list = pool(ch), n = roundSize(ch);
    var score = function (p) { return (st.seen[p.id] ? 100 : 0) + (st.best[p.id] === 1 ? 50 : 0) + (st.seen[p.id] || 0) + (avoid.indexOf(p.id) >= 0 ? 1000 : 0) + Math.random(); };
    var ids = list.map(function (p) { return [score(p), p.id]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, n).map(function (x) { return x[1]; });
    ids.forEach(function (id) { st.seen[id] = (st.seen[id] || 0) + 1; });
    return ids;
  }
  function wardPids(ch) {
    var ids = st.round[ch];
    if (!Array.isArray(ids) || !ids.length || ids.some(function (id) { var p = PTS.find(function (x) { return x.id === id; }); return !p || p.ch !== ch; })) {
      // a save from before the rounds: the patients already started stay in the beds
      var started = pool(ch).filter(function (p) { return st.rnd[p.id] != null; }).map(function (p) { return p.id; }).slice(0, roundSize(ch));
      ids = started.concat(pickRound(ch, started).filter(function (id) { return started.indexOf(id) < 0; })).slice(0, roundSize(ch));
      st.round[ch] = ids; save();
    }
    return ids.map(function (id) { return PTS.find(function (p) { return p.id === id; }); });
  }
  /* a second chance (2026-12-08): a wrong drug the first time → the patient comes back worse after you treat one more
     patient (or at once, when nobody else is waiting), for half the points. The answer is shown only after that try. */
  function reKey(p) { return st.re[p.id] ? p.id : st.re[p.id + '.fu'] ? p.id + '.fu' : null; }
  function reDue(p) {
    var k = reKey(p); if (!k) return false;
    if (st.n >= st.re[k].at) return true;
    return !wardPids(p.ch).some(function (x) { return x.id !== p.id && !reKey(x) && (st.rnd[x.id] == null || fuDue(x)); });
  }
  function fuDue(p) { return p.fu && st.rnd[p.id] === 'ok' && st.rnd[p.id + '.fu'] == null && st.fu[p.id] != null && st.n >= st.fu[p.id]; }
  function waiting(ch) {
    var w = 0, f = 0;
    wardPids(ch).forEach(function (p) { if (st.rnd[p.id] == null) w++; else if (fuDue(p) || reDue(p)) f++; });
    return { w: w, f: f };
  }
  function roomHtml(ch) {
    if (ch === 'tox') return TX ? TX.room(isOpenWard('tox')) : '';
    if (Y5 && Y5.has(ch)) return Y5.room(ch, isOpenWard(ch));
    var w = BY[ch], open = isOpenWard(ch), day = ensureDay(), q = waiting(ch);
    var b = '';
    if (!open) b += '<span class="hm-b">🔒 بدّه ' + w.stars + ' ⭐</span>';
    else {
      if (q.w) b += '<span class="hm-b">🛏️ ' + q.w + '</span>';
      if (q.f) b += '<span class="hm-b fu">📅 ' + q.f + ' متابعة</span>';
      if (!q.w && !q.f) b += '<span class="hm-b">✓ خلصت الجولة</span>';
    }
    if (day.busy === ch) b += '<span class="hm-b hot">🔥 ×2</span>';
    if (open && day.cb.ch === ch && !day.cb.done) b += '<span class="hm-b cb">🚨 Code Blue</span>';
    return '<button type="button" class="hm-room' + (open ? '' : ' lock') + '" data-room="' + ch + '" style="--c:' + w.c + '">' +
      '<span class="win" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<span class="ic" aria-hidden="true">' + w.ic + '</span><b>' + esc(w.full) + '</b>' + starRow(wardStars(ch)) +
      '<span class="hm-badges">' + b + '</span></button>';
  }
  function drawMap() {
    view = { v: 'map' };
    clearTimers();
    erPrime();   // the next ER shift's first patient downloads while you're here
    var day = ensureDay();
    var ts = totalStars();
    var ev = '<div class="hm-ev">' +
      '<span>🔥 ' + (day.busy === 'er' ? 'الطوارئ: حادث سير والمرضى كتير 🚑' : esc(BY[day.busy].full) + ': ' + esc(BY[day.busy].busy)) + ' · النقاط دبل</span>' +
      '<span class="cb' + (day.cb.done ? ' done' : '') + '">🚨 Code Blue بـ' + esc(BY[day.cb.ch].full) + ': أول مريض بتفتحه بدّه ينعالج بـ ' + CB_T + ' ثانية · ×2</span></div>';
    var ms = '<div class="hm-ms">' + day.m.map(function (m) {
      var done = m.p >= m.n;
      return '<div class="hm-m' + (done ? ' ok' : '') + '"><span class="ck" aria-hidden="true">' + (done ? '✓' : '') + '</span><span>' + bi(m.t) + '</span><span class="pr">' + Math.min(m.p, m.n) + '/' + m.n + '</span></div>';
    }).join('') + '</div>';
    var floors = floorRows().map(function (row) {
      return '<div class="hm-floor' + (row.length === 1 ? ' one' : '') + '">' + row.map(roomHtml).join('') + '</div>';
    }).join('');
    var erDay = day.busy === 'er' ? '<span class="hm-b hot">🔥 ×2</span>' : '';
    var er = '<div class="hm-floor"><button type="button" class="hm-room hm-er" data-room="er" style="--c:#ef4444">' +
      '<span class="ic" aria-hidden="true">🚑</span><b>صيدلية الطوارئ</b>' + starRow(erStars()) +
      '<span class="hm-badges"><span class="hm-b">' + (st.erBest ? '🏆 ' + st.erBest : ERQ.length + ' مريض') + '</span>' + erDay + '</span>' +
      (reduced() ? '' : '<span class="hm-amb" aria-hidden="true">🚑</span>') + '</button></div>';
    paint(topBar('🏥 مستشفى البطة', 'الأقسام بتنفتح بالنجوم · راجع علاج مرضاك وتابعهم', 'exit') +
      '<div class="hm-hud"><div><b>⭐ ' + ts + '<small>/' + MAX_STARS + '</small></b><small>نجوم</small></div><div><b>🏅 ' + st.rep + '</b><small>سمعة المستشفى</small></div><div><b>🔥 ' + (st.lastFull === day.d || st.lastFull === yesterday() ? st.streak : 0) + '</b><small>سلسلة المناوبات</small></div></div>' +
      '<section class="hm-card" aria-label="مناوبة اليوم"><h3>📋 مناوبة اليوم' + (day.full ? ' · كاملة ✅' : '') + '</h3>' + ev + ms + '</section>' +
      '<div class="hm-bld" id="hmBld"><div class="hm-sign"><span class="cross" aria-hidden="true">+</span>مستشفى البطة</div>' +
      '<span class="hm-door" id="hmDoor" aria-hidden="true"></span>' + er + floors + dxRoom() +
      (opts && opts.test ? '<div class="hm-row c" style="margin-top:10px"><button type="button" class="hm-btn sm" data-act="testopen">🧪 ' + (st.testOpen ? 'رجّع القفل بالنجوم' : 'افتح كل الأقسام (للتجريب بس)') + '</button></div>' : '') +
      '<span class="hm-duck" id="hmDuck" aria-hidden="true" data-fe-keep><span>🦆</span></span></div>');
    placeDuck(lastRoom, true);
  }
  var lastRoom = null;
  function dxRoom() {
    var open = isOpenWard('dx');
    var b = !open ? '<span class="hm-b">🔒 بدّه ' + DXW.stars + ' ⭐</span>' : st.hx ? '<span class="hm-b fu">👥 فريقك مستنيك</span>' : '<span class="hm-b">🧩 حالة غامضة · لحالك أو مع فريق</span>';
    return '<div class="hm-floor one"><button type="button" class="hm-room hm-dxr' + (open ? '' : ' lock') + '" data-room="dx" style="--c:' + DXW.c + '">' +
      '<span class="win" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="ic" aria-hidden="true">' + DXW.ic + '</span><b>' + DXW.full + '</b>' + starRow(dxStars()) +
      '<span class="hm-badges">' + b + '</span></button></div>';
  }
  function placeDuck(ch, instant) {
    var bld = root && root.querySelector('#hmBld'), duck = root && root.querySelector('#hmDuck');
    if (!bld || !duck) return;
    var br = bld.getBoundingClientRect(), x, y;
    var room = ch && bld.querySelector('[data-room="' + ch + '"]');
    if (room) { var r = room.getBoundingClientRect(); x = r.left - br.left + r.width / 2 - 15; y = r.top - br.top + r.height - 34; }
    else { var dr = bld.querySelector('#hmDoor').getBoundingClientRect(); x = dr.right - br.left + 8; y = dr.top - br.top - 18; }   // waits by the entrance
    if (instant) { duck.style.transition = 'none'; duck.style.transform = 'translate(' + x + 'px,' + y + 'px)'; void duck.offsetWidth; duck.style.transition = ''; return; }
    duck.classList.add('walk');
    duck.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
  function goRoom(ch) {
    if (ch === 'tox' && TX && !isOpenWard(ch)) return TX.gate(totalStars());   // «هل انت سنة خامسة أو أكبر؟»
    if (Y5 && Y5.has(ch) && !isOpenWard(ch)) return Y5.gate(ch, totalStars());
    if (!isOpenWard(ch)) {
      beep('bad');
      toastQ.push('🔒 ' + BY[ch].full + ' بيفتح لما يصير معك ' + BY[ch].stars + ' ⭐ (معك ' + totalStars() + ')');
      flushToasts();
      return;
    }
    beep('pick');
    var enter = function () { lastRoom = ch; if (ch === 'er') erStart(); else if (ch === 'dx') dxEnter(); else if (ch === 'tox' && TX) TX.enter(); else if (Y5 && Y5.has(ch)) Y5.enter(ch); else drawWard(ch); };
    if (reduced()) return enter();
    placeDuck(ch, false);
    var t = setTimeout(enter, 780);
    timers.push(t);
  }

  /* ---------------- ward ---------------- */
  var AV_LINE = '<svg class="ln" viewBox="0 0 58 18" aria-hidden="true"><path d="M0 10h14l3-6 4 12 4-10 3 4h30"/></svg>';
  function bedHtml(p) {
    var r = st.rnd[p.id], w = BY[p.ch], day = ensureDay();
    var cls = '', chip = '', who = p.who, av = p.av, sub = '';
    if (r == null) {
      chip = '<span class="hm-chip new">🆕 جديد</span>';
      sub = p.story;
      if (day.cb.ch === p.ch && !day.cb.done) cls = ' call';
    } else if (reKey(p)) {
      if (reDue(p)) { cls = ' call'; chip = '<span class="hm-chip no">↩️ رجع، حالته أسوأ</span>'; sub = 'فرصة تانية بنص النقاط'; }
      else { cls = ' empty'; chip = '<span class="hm-chip">⏳ بيرجع</span>'; sub = 'بيرجعلك بعد ما تراجع علاج مريض تاني. راجع الشرح هلأ.'; }
    } else if (fuDue(p)) {
      chip = '<span class="hm-chip fu">📅 رجع للمتابعة</span>'; who = p.fu.who || p.who; av = p.fu.av || p.av; sub = p.fu.story;
    } else if (r === 'ok' && p.fu && st.rnd[p.id + '.fu'] == null) {
      var left = Math.max(0, (st.fu[p.id] || 0) - st.n);
      cls = ' empty'; chip = '<span class="hm-chip">🏠 روّح</span>';
      sub = 'بيرجع ' + p.fu.wait + (left ? '، بعد ما تراجع علاج ' + count(left, 'مريض واحد', 'مريضين', 'مرضى') : '');
    } else {
      var fr = p.fu ? st.rnd[p.id + '.fu'] : null, okAll = r === 'ok' && (!p.fu || fr === 'ok');
      cls = okAll ? ' done-ok' : ' done-no';
      chip = okAll ? '<span class="hm-chip ok">✅ تعالج</span>' : '<span class="hm-chip no">' + (r === 'half' || fr === 'half' ? '⚠️ نص صح' : '❌ تحوّل') + '</span>';
      sub = okAll ? (p.fu ? p.fu.good : p.good) : 'شوف الشرح وجرّب بجولة جديدة';
    }
    return '<button type="button" class="hm-bed' + cls + '" data-bed="' + p.id + '" style="--c:' + w.c + '">' +
      '<span class="frame" aria-hidden="true"><span class="head"></span><span class="mat"></span><span class="blk"></span><span class="av">' + av + '</span>' + AV_LINE +
      '<span class="leg" style="inset-inline-start:20px"></span><span class="leg" style="inset-inline-end:14px"></span></span>' +
      chip + '<b>' + bi(who) + '</b><small>' + bi(sub) + '</small></button>';
  }
  function drawWard(ch) {
    view = { v: 'ward', ch: ch };
    clearTimers();
    var w = BY[ch], list = wardPids(ch), q = waiting(ch);
    var pending = list.filter(function (p) { return st.rnd[p.id] === 'ok' && p.fu && st.rnd[p.id + '.fu'] == null && !fuDue(p); });
    var allDone = list.every(function (p) { return !reKey(p) && st.rnd[p.id] != null && (!p.fu || st.rnd[p.id] !== 'ok' || st.rnd[p.id + '.fu'] != null); });
    var foot = '';
    if (!q.w && !q.f && pending.length) foot = '<p class="hm-note">' + count(pending.length, 'مريض روّح', 'مريضين روّحوا', 'مرضى روّحوا') + ' وبيرجعوا للمتابعة. راجع علاج مرضى بأقسام تانية، أو:</p><div class="hm-row c"><button type="button" class="hm-btn" data-act="skip">⏩ مرّت الأيام</button></div>';
    if (allDone) foot = '<p class="hm-note">خلصت جولة ' + esc(w.full) + '. ' + starRow(wardStars(ch)) + '</p><div class="hm-row c"><button type="button" class="hm-btn main" data-act="newround">🔄 جولة جديدة</button><button type="button" class="hm-btn" data-act="map">🏥 الخريطة</button></div>';
    paint(topBar(w.ic + ' ' + esc(w.full), starRow(wardStars(ch)) + (ensureDay().busy === ch ? ' · 🔥 النقاط دبل اليوم' : ''), 'map') +
      '<p class="hm-note">اختار سرير. الأرقام الحمرا بالمونيتور هي اللي لازم تتصلّح.</p>' +
      '<div class="hm-beds">' + list.map(bedHtml).join('') + '</div>' + foot);
  }

  /* ---------------- patient ---------------- */
  var cur = null;   // { p, s (the stage: the patient or its fu), fu, chosen, code, left, step }
  function openBed(pid) {
    var p = PTS.find(function (x) { return x.id === pid; });
    if (!p) return;
    var r = st.rnd[p.id], rk = reKey(p);
    if (rk && !reDue(p)) return drawWait(p, rk);
    if (r != null && !rk && !fuDue(p)) {
      // already seen this round: show the chart again with the answer
      return drawDone(p);
    }
    var isFu = rk ? rk !== p.id : r != null;
    var s = isFu ? p.fu : p;
    var day = ensureDay(), code = !rk && !isFu && day.cb.ch === p.ch && !day.cb.done;
    var age = s.age || p.age, vit = clone(rk ? st.re[rk].vit : s.vit);
    if (vit.hr == null) vit.hr = normOf('hr', age);   // the monitor always has a heart rate
    cur = { p: p, s: s, fu: isFu, chosen: [], code: code, left: CB_T, step: 'pick', age: age, vit: vit, cart: shuffle(s.cart), retry: rk ? st.re[rk] : null };
    view = { v: 'pt', ch: p.ch };
    drawPatient();
    if (code) {
      beep('alarm');
      var t = setInterval(function () {
        if (!root || !cur || cur.step !== 'pick') { clearInterval(t); return; }
        cur.left--;
        var bar = root.querySelector('#hmCbT'), sec = root.querySelector('#hmCbS');
        if (bar) bar.style.width = (cur.left / CB_T * 100) + '%';
        if (sec) sec.textContent = cur.left + ' ث';
        if (cur.left <= 5 && cur.left > 0) beep('alarm');
        if (cur.left <= 0) { clearInterval(t); give(true); }
      }, 1000);
      timers.push(t);
    }
  }
  /* e = ['stemi', { hr }]: شريط من مختبر تخطيط القلب بدل وصفه، والوصف نفسه مطوي تحته. بلا القسم أو ملفاته بيضل النص */
  function ecgHtml(e, text) {
    if (!e || !window.pdEcg || !window.PD_ECG || !(window.pdEcgOn && window.pdEcgOn())) return '';
    return '<div class="hm-strip" data-ecg="' + esc(JSON.stringify(e)) + '"></div><details class="hm-ecgt"><summary>اقرأ الوصف</summary>' + bi(text) + '</details>';
  }
  var ecgs = [];
  function mountEcgs() {
    ecgs.forEach(function (x) { x.destroy(); }); ecgs = [];
    root.querySelectorAll('[data-ecg]').forEach(function (el) {
      var e = JSON.parse(el.dataset.ecg), c = window.PD_ECG.cases.find(function (x) { return x.id === e[0]; });
      ecgs.push(window.pdEcg.mount(el, { params: Object.assign({}, window.PD_ECG.P[e[0]].params, e[1]), tag: 'II', aria: c.look }));
    });
  }
  function testHtml(s) {
    var parts = s.test.split(' · '), strip = ecgHtml(s.ecg, parts[0]);   // «ECG: …» دايماً أول جزء
    return '<div class="hm-test">🔬 ' + (strip ? 'ECG' + (parts[1] ? ' · ' + bi(parts.slice(1).join(' · ')) : '') + strip : bi(s.test)) + '</div>';
  }
  function chartHtml(p, s) {
    return '<section class="hm-card"><div class="hm-pt"><span class="av" aria-hidden="true">' + (s.av || p.av) + '</span><div><b>' + bi(s.who || p.who) + '</b><p>' + bi(s.story) + '</p></div></div>' +
      (s.test ? testHtml(s) : '') + (s.note ? '<div class="hm-test hm-def">📘 ' + bi(s.note) + '</div>' : '') + '</section>';
  }
  function drugLabel(n) { return hasAr(n) ? bi(n) : en(n); }
  function drawPatient() {
    var p = cur.p, s = cur.s, w = BY[p.ch];
    var cb = cur.code ? '<div class="hm-cbbar" role="alert">🚨 Code Blue<span class="t"><i id="hmCbT" style="width:' + (cur.left / CB_T * 100) + '%"></i></span><span id="hmCbS">' + cur.left + ' ث</span></div>' : '';
    var need = s.need || 1;
    var slots = cur.chosen.length ? cur.chosen.map(function (n) { return '<button type="button" class="hm-given" data-un="' + esc(n) + '" aria-label="شيل ' + esc(n) + '">' + (hasAr(n) ? '📋' : '💊') + ' ' + drugLabel(n) + ' ✕</button>'; }).join('') : '<span class="ph">اسحب الدوا لهون، أو اضغط عليه</span>';
    var was = cur.retry ? cur.retry.was || [] : [];
    var back = cur.retry ? '<div class="hm-back" role="status">↩️ رجعلك وحالته أسوأ. المرة الماضية: ' + (was.length ? was.map(drugLabel).join(' + ') + ' ✗' : 'تأخرت عليه') + '. فرصة تانية بنص النقاط.</div>' : '';
    paint(topBar(w.ic + ' ' + bi(s.who || p.who), cur.dxTx ? '🔎 من اجتماع الفريق · ' + esc(w.full) : cur.retry ? '↩️ فرصة تانية' : cur.fu ? '📅 متابعة ' + esc(s.wait) : esc(w.full), cur.dxTx ? 'dxback' : 'ward') + cb + back +
      monitorHtml(s.who || p.who, cur.vit) + chartHtml(p, s) +
      '<p class="hm-q">' + bi(s.ask) + '</p>' +
      '<div class="hm-drop" id="hmDrop" aria-live="polite"><span class="iv" aria-hidden="true">📋</span><span class="sl">' + slots + '</span><span class="hm-cnt">' + cur.chosen.length + ' من ' + need + '</span></div>' +
      '<section class="hm-cart"><h4>🛒 عربة الأدوية</h4><div class="hm-drugs">' + cur.cart.map(function (c) {
        var sel = cur.chosen.indexOf(c[0]) >= 0, old = was.indexOf(c[0]) >= 0;
        if (old) return '<button type="button" class="hm-drug was" disabled aria-label="' + esc(c[0]) + ': جرّبته وما نفع"><span class="pi" aria-hidden="true">✗</span><span>' + drugLabel(c[0]) + '</span></button>';
        return '<button type="button" class="hm-drug' + (sel ? ' sel' : '') + '" data-drug="' + esc(c[0]) + '" aria-pressed="' + sel + '"><span class="pi" aria-hidden="true">' + (hasAr(c[0]) ? '📋' : '💊') + '</span><span>' + drugLabel(c[0]) + '</span></button>';
      }).join('') + '</div></section>' +
      '<div class="hm-row c"><button type="button" class="hm-btn main" data-act="give"' + (cur.chosen.length === need ? '' : ' disabled') + '>▶ ' + (need > 1 ? 'اقترحها على الفريق' : 'اقترحه على الفريق') + '</button></div>');
    paintVitals(cur.vit, cur.age);
    startEcg(cur.vit.hr || 80);
  }
  function toggleDrug(n) {
    if (!cur || cur.step !== 'pick') return;
    var i = cur.chosen.indexOf(n), need = cur.s.need || 1;
    if (i >= 0) cur.chosen.splice(i, 1);
    else {
      if (need === 1) cur.chosen = [n];
      else if (cur.chosen.length >= need) { toastQ.push('بدّه ' + count(need, 'دوا واحد', 'دواءين', 'أدوية') + ' بس · شيل واحد أول'); flushToasts(); return; }
      else cur.chosen.push(n);
    }
    beep('pick');
    var y = root.scrollTop;
    drawPatient();
    root.scrollTop = y;
  }
  function itemOf(n) { return cur.s.cart.find(function (c) { return c[0] === n; }); }
  function give(timeout) {
    if (!cur || cur.step !== 'pick') return;
    var s = cur.s, need = s.need || 1;
    if (!timeout && cur.chosen.length !== need) return;
    var wrong = cur.chosen.filter(function (n) { var it = itemOf(n); return !it || !it[1]; });
    var missing = (s.must || []).filter(function (m) { return cur.chosen.indexOf(m) < 0; });
    var ok = !timeout && !wrong.length && !missing.length;
    if (ok && s.dose) { cur.step = 'dose'; return drawDose(); }
    var fx = null;
    wrong.forEach(function (n) { var it = itemOf(n); if (!fx && it && it[3]) fx = it[3]; });
    if (timeout) fx = { hr: (cur.vit.hr || 90) + 22, spo2: Math.max(82, (cur.vit.spo2 || 95) - 7) };
    finish(ok ? 'ok' : 'no', fx, { wrong: wrong, missing: missing, timeout: !!timeout });
  }
  function drawDose() {
    var s = cur.s;
    cur.doseOpts = shuffle(s.dose.o.map(function (o, i) { return [o, i]; }));
    var y = root.scrollTop;
    paint(topBar(BY[cur.p.ch].ic + ' ' + bi(s.who || cur.p.who), 'الدوا صح ✅ · ضل خطوة', cur.dxTx ? 'dxback' : 'ward') +
      monitorHtml(s.who || cur.p.who, cur.vit) +
      '<section class="hm-card hm-pump"><div class="syr" aria-hidden="true">📋 مراجعة الجرعة<span class="bar"><i id="hmPump"></i></span></div>' +
      '<p class="hm-q" style="margin:0">' + bi(s.dose.q) + '</p>' +
      cur.doseOpts.map(function (x) { return '<button type="button" class="hm-opt" data-dose="' + x[1] + '">' + bi(x[0][0]) + '</button>'; }).join('') + '</section>' +
      '<p class="hm-note">' + cur.chosen.map(function (n) { return '💊 ' + drugLabel(n); }).join(' · ') + '</p>');
    root.scrollTop = Math.min(y, 120);
    paintVitals(cur.vit, cur.age);
    startEcg(cur.vit.hr || 80);
    beep('ok');
  }
  function pickDose(i) {
    if (!cur || cur.step !== 'dose') return;
    var o = cur.s.dose.o[i];
    cur.step = 'lapse';
    cur.doseAns = { i: i, ok: !!o[1] };
    var bar = root.querySelector('#hmPump'); if (bar) bar.style.width = '100%';
    root.querySelectorAll('[data-dose]').forEach(function (b) { b.disabled = true; var k = +b.dataset.dose; if (cur.s.dose.o[k][1]) b.classList.add('ok'); else if (k === i) b.classList.add('no'); });
    var t = setTimeout(function () { finish(o[1] ? 'ok' : 'half', null, { dose: o }); }, 700);
    timers.push(t);
  }
  function finish(kind, fx, info) {
    var p = cur.p, s = cur.s, key = cur.fu ? p.id + '.fu' : p.id;
    cur.step = 'lapse';
    var after = outcome(Object.assign({}, s, { vit: cur.vit, age: cur.age, after: s.after }), kind, fx);
    // the score
    var m = cur.dxTx ? 1 : mult(p.ch, cur.code), gain = 0;
    if (kind === 'ok') gain = (10 + (s.dose ? 5 : 0)) * m;
    else if (kind === 'half') gain = 5 * m;
    var retry = !!cur.retry, again = false;
    if (retry) gain = Math.round(gain / 2);   // the second try: half the points
    if (cur.dxTx) {
      // a patient from قسم التشخيص, treated in the ward it was sent to: its own record, not the ward's beds
      if (kind === 'ok' && !st.dxTx[p.id]) mission('treat');
      st.dxTx[p.id] = kind === 'ok' ? 1 : st.dxTx[p.id] || 0;
      st.n++;
    } else {
      if (retry) delete st.re[key];
      else if (kind === 'no') { again = true; st.re[key] = { at: st.n + 2, vit: clone(after), was: cur.chosen.slice() }; }
      st.rnd[key] = retry && kind === 'ok' ? 'half' : kind;
      st.n++;
      if (kind === 'ok' && !retry) { st.best[key] = 1; if (!cur.fu && p.fu) st.fu[p.id] = st.n + 2; }
      else if (st.best[key] == null) st.best[key] = 0;
      if (kind === 'ok') { mission('treat'); mission('ward', p.ch); if (cur.fu) mission('fu'); if (cur.code) mission('code'); }
      if (cur.code) ensureDay().cb.done = 1;
    }
    st.rep += gain;
    if (s.dose && info && info.dose && info.dose[1]) mission('dose');
    var before = totalStars();
    save();
    cur.res = { kind: kind, gain: gain, info: info || {}, after: after, starUp: false, again: again, retry: retry };
    unlockToast(before);
    // time passes
    var lap = document.createElement('div');
    lap.className = 'hm-lapse'; lap.setAttribute('role', 'status');
    lap.innerHTML = '<div><span class="hm-clock" aria-hidden="true"><i class="h"></i><i class="m"></i></span><span>⏩ ' + esc(info && info.timeout ? 'تأخرت…' : (s.wait || 'بعد شوي')) + '</span></div>';
    root.appendChild(lap);
    if (kind !== 'ok') beep(kind === 'half' ? 'pick' : 'alarm');
    var from = cur.vit;
    var t = setTimeout(function () {
      lap.remove();
      tween(from, after, cur.age, 1500, function () {
        cur.vit = after;
        beep(kind === 'ok' ? 'ok' : kind === 'half' ? 'pick' : 'bad');
        drawResult();
      });
    }, reduced() ? 200 : 1500);
    timers.push(t);
  }
  // a ward, قسم التشخيص or قسم السموم that the new stars just opened
  function unlockToast(before) {
    var now = totalStars(), all = WARDS.concat([DXW], TX ? [TX.W] : [], Y5 ? Y5.wards : []);
    var unlocked = all.filter(function (w) { return w.stars > before && w.stars <= now; });
    if (unlocked.length) toastQ.push('🔓 انفتح ' + unlocked.map(function (w) { return w.full; }).join(' و'));
  }
  /* the right answer, said once: «A + B», «A + B + C أو D», «A أو B» */
  function answerOf(s) {
    var right = s.cart.filter(function (c) { return c[1]; }).map(function (c) { return c[0]; });
    var must = s.must || [], rest = right.filter(function (n) { return must.indexOf(n) < 0; });
    if ((s.need || 1) > 1 && right.length === s.need) return names(right, ' + ');
    if ((s.need || 1) > 1 && must.length) return names(must, ' + ') + ' + ' + rest.map(drugLabel).join(' أو ');
    return right.map(drugLabel).join(' أو ');
  }
  /* «ليش مش الباقي؟»: every drug of the cart (and every dose) the player did not pick, with its reason */
  function whyOthers(s, chosen, doseI) {
    var rows = s.cart.filter(function (c) { return chosen.indexOf(c[0]) < 0; }).map(function (c) {
      return '<li class="' + (c[1] ? 'y' : 'n') + '">' + (c[1] ? '✓ ' : '✗ ') + '<b>' + drugLabel(c[0]) + '</b>: ' + bi(c[2]) + '</li>';
    });
    if (s.dose) s.dose.o.forEach(function (o, i) { if (i !== doseI) rows.push('<li class="' + (o[1] ? 'y' : 'n') + '">' + (o[1] ? '✓ ' : '✗ ') + bi(o[0]) + ': ' + bi(o[2]) + '</li>'); });
    if (!rows.length) return '';
    return '<details class="hm-why"><summary>💊 ليش مش الباقي؟</summary><ul>' + rows.join('') + '</ul></details>';
  }
  /* s: a ward patient (its right drugs are the words to look for); q: an ER patient (need, rx, alt and the doctor's
     right alternative). les: «chapter:part of a section title» when the section is known (2026-12-15) */
  function lessonBtn(ch, sl, s, main, q) {
    var words = s ? s.cart.filter(function (c) { return c[1]; }).map(function (c) { return c[0]; }) : [];
    if (q) words = [].concat(q.need || [], q.rx ? [q.rx] : [], q.alt || [], q.call && q.call.alt ? q.call.alt.filter(function (a) { return a[1]; }).map(function (a) { return a[0]; }) : []);
    words = words.map(function (x) { return String(x).split(/[ +(]/)[0]; });
    var les = (s && s.les) || (q && q.les) || '';
    return '<button type="button" class="hm-btn' + (main ? ' main' : '') + ' hm-learn" data-act="lesson" data-ch="' + esc(ch) + '" data-sl="' + esc(sl || '') + '" data-w="' + esc(words.join('|')) + '"' + (les ? ' data-les="' + esc(les) + '"' : '') + '>📖 اقرأ الشرح</button>';
  }
  function drawResult() {
    var p = cur.p, s = cur.s, r = cur.res, w = BY[p.ch];
    var head = r.again ? (r.info.timeout ? '⏱ تأخرت عليه، وحالته ساءت' : '❌ ما تحسّن، وحالته ساءت')
      : r.kind === 'ok' ? '✅ ' + esc(s.good || p.good) : r.kind === 'half' ? '⚠️ الدوا صح، بس الجرعة لأ' : r.info.timeout ? '⏱ تأخرت على الـ Code Blue' : '❌ ما تحسّن، وتحوّل لطبيب تاني';
    // drugs that share one explanation (the three of the triple therapy) are listed on one line
    var groups = [];
    cur.chosen.forEach(function (n) {
      var it = itemOf(n), why = it ? it[2] : '', okI = !!(it && it[1]), g = groups.find(function (x) { return x.why === why && x.ok === okI; });
      if (g) g.n.push(n); else groups.push({ why: why, ok: okI, n: [n] });
    });
    var items = groups.map(function (g) { return '<li>' + (g.ok ? '✓ ' : '✗ ') + '<b>' + names(g.n, ' + ') + '</b>: ' + bi(g.why) + '</li>'; });
    if (r.info.missing && r.info.missing.length) items.push(r.again ? '<li>✗ في دوا لازم يكون معهم وما اقترحته.</li>' : '<li>✗ ناقص <b>' + names(r.info.missing, '، ') + '</b>: ' + bi(itemOf(r.info.missing[0])[2]) + '</li>');
    if (r.kind === 'ok') items.unshift('<li>👨‍⚕️ الطبيب وافق على اقتراحك، والممرضة بلّشت فيه.</li>');   // the pharmacist suggests; the doctor orders, the nurse gives (owner, 2026-12-11)
    if (r.kind === 'no' && !r.again) items.push('<li>💡 الصح: ' + answerOf(s) + '</li>');
    if (s.dose && r.info.dose) {
      var d = r.info.dose, okD = s.dose.o.find(function (o) { return o[1]; });
      items.push('<li>' + (d[1] ? '✓ ' : '✗ ') + bi(d[0]) + ': ' + bi(d[2]) + '</li>');
      if (!d[1]) items.push('<li>💡 الصح: ' + bi(okD[0]) + '</li>');
    }
    var doseI = s.dose && r.info.dose ? s.dose.o.indexOf(r.info.dose) : -1;
    var home = r.again ? '<div class="hm-home">↩️ فرصة تانية: بيرجعلك بعد ما تراجع علاج مريض تاني، بنص النقاط. اقرأ الشرح قبل ما يرجع.</div>'
      : r.kind === 'ok' && !cur.fu && p.fu && !cur.retry && !cur.dxTx ? '<div class="hm-home">🏠 روّح. بيرجعلك ' + esc(p.fu.wait) + ' للمتابعة، بعد ما تراجع علاج مريضين كمان.</div>' : '';
    var nextP = cur.dxTx ? null : wardPids(p.ch).find(function (x) { return x.id !== p.id && (st.rnd[x.id] == null || fuDue(x) || reDue(x)); });
    var m = cur.dxTx ? 1 : mult(p.ch, cur.code);
    var btns = cur.dxTx
      ? '<button type="button" class="hm-btn main" data-act="dxback">🔎 اجتماع الفريق</button>' + lessonBtn(p.ch, s.sl || p.sl, s) + '<button type="button" class="hm-btn" data-act="map">🏥 الخريطة</button>'
      : (r.again ? lessonBtn(p.ch, s.sl || p.sl, s, true) : '') +
        (nextP ? '<button type="button" class="hm-btn' + (r.again ? '' : ' main') + '" data-bed="' + nextP.id + '">🛏️ المريض الجاي</button>' : '') +
        '<button type="button" class="hm-btn' + (nextP || r.again ? '' : ' main') + '" data-act="ward">↩ ' + esc(w.full) + '</button>' +
        (r.again ? '' : lessonBtn(p.ch, s.sl || p.sl, s)) + '<button type="button" class="hm-btn" data-act="map">🏥 الخريطة</button>';
    paint(topBar(w.ic + ' ' + bi(s.who || p.who), cur.dxTx ? '🔎 من اجتماع الفريق' : esc(w.full), cur.dxTx ? 'dxback' : 'ward') + monitorHtml(s.who || p.who, cur.vit) +
      '<section class="hm-res ' + (r.again ? 'no' : r.kind) + '" role="status"><h3>' + head + (r.gain ? '<span class="hm-plus">+' + pts(r.gain) + (m > 1 ? ' (×' + m + ')' : '') + (r.retry ? ' · نص' : '') + '</span>' : '') + '</h3>' +
      '<ul>' + items.join('') + '</ul>' + (r.again ? '' : whyOthers(s, cur.chosen, doseI)) + home + '<p class="hm-sl">من الشرائح: ' + slHtml(s.sl || p.sl) + '</p></section>' +
      '<div class="hm-row c">' + btns + '</div>');
    paintVitals(cur.vit, cur.age);
    startEcg(cur.vit.hr || 80);
    cur.step = 'done';
  }
  function drawDone(p) {
    // a bed already seen this round: its story and the right answer, without playing it again
    var s = st.rnd[p.id + '.fu'] != null ? p.fu : p, w = BY[p.ch];
    var right = s.cart.filter(function (c) { return c[1]; });
    view = { v: 'pt', ch: p.ch };
    cur = null;
    paint(topBar(w.ic + ' ' + bi(s.who || p.who), esc(w.full) + ' · شفته بهالجولة', 'ward') + chartHtml(p, s) +
      '<section class="hm-res ' + (st.rnd[p.id + (s === p ? '' : '.fu')] === 'ok' ? 'ok' : 'no') + '"><h3>💡 ' + bi(s.ask) + '</h3><ul>' +
      right.map(function (c) { return '<li>✓ <b>' + drugLabel(c[0]) + '</b>: ' + bi(c[2]) + '</li>'; }).join('') +
      (s.dose ? '<li>✓ ' + bi(s.dose.o.find(function (o) { return o[1]; })[0]) + '</li>' : '') +
      '</ul>' + whyOthers({ cart: s.cart.filter(function (c) { return !c[1]; }), dose: s.dose ? { o: s.dose.o.filter(function (o) { return !o[1]; }) } : null }, [], -1) +
      '<p class="hm-sl">من الشرائح: ' + slHtml(s.sl || p.sl) + '</p></section>' +
      '<p class="hm-note">بتقدر تراجع علاجه كمان مرة بجولة جديدة.</p><div class="hm-row c"><button type="button" class="hm-btn main" data-act="ward">↩ ' + esc(w.full) + '</button>' + lessonBtn(p.ch, s.sl || p.sl, s) + '</div>');
  }
  /* a patient who went home worse and is not back yet: the chart, what was given, and the lesson to read meanwhile */
  function drawWait(p, rk) {
    var s = rk === p.id ? p : p.fu, w = BY[p.ch], was = st.re[rk].was || [];
    view = { v: 'pt', ch: p.ch };
    cur = null;
    paint(topBar(w.ic + ' ' + bi(s.who || p.who), esc(w.full) + ' · بيرجع', 'ward') + chartHtml(p, s) +
      '<section class="hm-res no"><h3>⏳ بيرجعلك بعد ما تراجع علاج مريض تاني</h3><ul><li>✗ المرة الماضية: ' + (was.length ? was.map(drugLabel).join(' + ') : 'تأخرت عليه') + '</li>' +
      '<li>💡 ' + bi(s.ask) + '</li></ul></section>' +
      '<div class="hm-row c">' + lessonBtn(p.ch, s.sl || p.sl, s, true) + '<button type="button" class="hm-btn" data-act="ward">↩ ' + esc(w.full) + '</button></div>');
  }

  /* ---------------- the lesson behind a patient (2026-12-08) ----------------
     «📖 اقرأ الشرح» opens, on top of the game, the section of «العلاجيات الدوائية» the patient comes from (its slide
     numbers, then the right drugs' names, pick the section), drawn by the challenge's own pdNotes with its «▶ شوف كيف بيصير»
     scene. The files load on the first tap: /challenge/notes-blocks.js and /challenge/pharmacotherapy-data.js. */
  var lessonP = null;
  function loadJs(src) {
    return new Promise(function (ok, no) { var el = document.createElement('script'); el.src = src; el.async = false; el.onload = ok; el.onerror = function () { no(new Error(src)); }; document.head.appendChild(el); });
  }
  function loadLessons() {
    if (window.PD_RX_LESSONS && window.pdNotes) return Promise.resolve();
    if (!lessonP) {
      var nv = opts && opts.nbv ? '?v=' + opts.nbv : '', rv = opts && opts.rxv ? '?v=' + opts.rxv : '';
      lessonP = Promise.all([window.pdNotes ? 0 : loadJs('/challenge/notes-blocks.js' + nv), window.PD_RX_LESSONS ? 0 : loadJs('/challenge/pharmacotherapy-data.js' + rv)])
        .catch(function (e) { lessonP = null; throw e; });
    }
    return lessonP;
  }
  function pages(sl) {
    var out = [];
    (String(sl || '').match(/\d+(?:\s*[–-]\s*\d+)?/g) || []).forEach(function (m) {
      var r = m.split(/\s*[–-]\s*/).map(Number), a = r[0], b = r[1] || r[0];
      if (b < a) { var t = a; a = b; b = t; }
      for (var i = a; i <= b && i - a < 60; i++) out.push(i);
    });
    return out;
  }
  /* 2026-12-15 (owner: «في اجزاء … بيظهر انه ما لقى شرح بالسلايدات»): the lookup used to give up when the patient's
     sl had no page number («من المراجع») and the button passed no drug names (the ER), and showed one section only.
     Now: a known section (les) first; then every section of the chapter that holds the patient's slides, best first;
     with none of these, the section that names the patient's drugs (a «من المراجع» one first); slides from another chapter (a
     theophylline page under a UTI patient) are looked for in every chapter. At most 3 sections, the first one open. */
  function secFor(ch, sl, words, les) {
    var ALL = window.PD_RX_LESSONS || {}, out = [], seen = {};
    function add(c, i, why) { var k = c + ':' + i; if (seen[k] || !ALL[c] || !ALL[c].sec[i]) return; seen[k] = 1; out.push({ ch: c, i: i, sec: ALL[c].sec[i], why: why }); }
    if (les) {
      var lc = les.indexOf(':') > 0 ? les.slice(0, les.indexOf(':')) : ch, lt = les.slice(les.indexOf(':') + 1);
      (lt.split('|')).forEach(function (t) { var L = ALL[lc]; if (L) L.sec.some(function (x, i) { if (x.h.indexOf(t) >= 0) { add(lc, i, 'les'); return true; } return false; }); });
    }
    var want = pages(sl);
    function scan(c, useWords) {
      var L = ALL[c], list = [];
      if (!L) return list;
      L.sec.forEach(function (x, i) {
        var have = pages(x.sl), hit = want.filter(function (n) { return have.indexOf(n) >= 0; }).length, txt = 0;
        if (useWords && words.length && window.pdNotes) { var T = window.pdNotes.text(x).toLowerCase(); txt = words.filter(function (w) { return w.length > 2 && T.indexOf(w.toLowerCase()) >= 0; }).length; }
        if (hit || txt) list.push({ i: i, hit: hit, txt: txt, ref: /^من المراجع/.test(x.h), span: have.length || 99 });
      });
      return list;
    }
    var mine = scan(ch, true);
    // the sections the slides point to, most pages first (then the drugs' names, then the shortest)
    mine.filter(function (x) { return x.hit; }).sort(function (a, b) { return b.hit - a.hit || b.txt - a.txt || a.span - b.span; })
      .forEach(function (x) { add(ch, x.i, 'sl'); });
    // nothing yet («من المراجع» or no page at all): the section that names the patient's drugs, a reference section first
    if (!out.length) {
      mine.filter(function (x) { return !x.hit && x.txt; }).sort(function (a, b) { return b.txt - a.txt || (b.ref - a.ref) || a.span - b.span; })
        .slice(0, 1).forEach(function (x) { add(ch, x.i, 'ref'); });
    }
    // slides that sit in another chapter
    if (want.length && !mine.some(function (x) { return x.hit; })) {
      Object.keys(ALL).forEach(function (c) { if (c !== ch) scan(c, false).forEach(function (x) { if (x.hit) add(c, x.i, 'sl'); }); });
    }
    return out.slice(0, 3);
  }
  function closeSheet() { var sh = root && root.querySelector('.hm-sheet'); if (!sh) return false; sh.remove(); return true; }
  function openLesson(ch, sl, words, les) {
    if (!root) return;
    closeSheet();
    var w = BY[ch] || { ic: '📖', full: '' };
    var sh = document.createElement('div');
    sh.className = 'hm-sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', 'الشرح');
    sh.innerHTML = '<div class="hm-sheet-in"><div class="hm-sheet-top"><b>📖 ' + esc(w.full) + '</b><button type="button" class="hm-mini" data-act="sheetclose" aria-label="سكّر الشرح">✕</button></div>' +
      '<div class="hm-sheet-body"><p class="hm-note">⏳ جاري تحميل الشرح…</p></div></div>';
    root.appendChild(sh);
    var body = sh.querySelector('.hm-sheet-body');
    loadLessons().then(function () {
      if (!sh.isConnected) return;
      var hits = secFor(ch, sl, words, les), hit = hits[0];
      if (!hit) { body.innerHTML = '<p class="hm-note">ما لقيت القسم. من الشرائح: ' + slHtml(sl) + '</p>'; return; }
      window.pdNotes.mountCss();
      var wf = BY[hit.ch] || w;
      body.innerHTML = window.pdNotes.section(hit.sec, { n: hit.i + 1, open: true }) +
        (hits.length > 1 ? '<p class="hm-also">كمان عن نفس المريض</p>' + hits.slice(1).map(function (h) { return window.pdNotes.section(h.sec, { n: h.i + 1 }); }).join('') : '') +
        (opts && opts.go ? '<div class="hm-row c"><button type="button" class="hm-btn" data-act="lessonfull" data-ch="' + esc(hit.ch) + '" data-n="' + (hit.i + 1) + '">📚 كل شرح ' + esc((wf.full || '').replace(/^قسم /, '')) + ' بالتحدي</button></div>' : '');
    }).catch(function () { if (sh.isConnected) body.innerHTML = '<p class="hm-note">ما قدرت أحمّل الشرح. تأكد من النت وجرّب كمان مرة.</p>'; });
    beep('pick');
  }

  /* ---------------- drag and drop (pointer events; a tap works too) ---------------- */
  var drag = null, suppress = 0;
  function onDown(e) {
    var d = e.target.closest && e.target.closest('.hm-drug');
    if (!d || !cur || cur.step !== 'pick' || (e.button != null && e.button > 0)) return;
    drag = { el: d, n: d.dataset.drug, x: e.clientX, y: e.clientY, on: false, id: e.pointerId, ghost: null };
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 10) return;
      drag.on = true;
      drag.ghost = document.createElement('div'); drag.ghost.className = 'hm-ghost';
      drag.ghost.innerHTML = (hasAr(drag.n) ? '📋 ' : '💊 ') + drugLabel(drag.n);
      document.body.appendChild(drag.ghost);
      drag.el.classList.add('lift');
      try { drag.el.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
    }
    e.preventDefault();
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    var drop = root.querySelector('#hmDrop');
    if (drop) { var r = drop.getBoundingClientRect(); drop.classList.toggle('over', e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 20 && e.clientY <= r.bottom + 20); }
    // near the top or bottom edge, scroll the page so the drop zone can be reached
    if (e.clientY < 80) root.scrollTop -= 12; else if (e.clientY > innerHeight - 60) root.scrollTop += 12;
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    if (d.ghost) d.ghost.remove();
    d.el.classList.remove('lift');
    if (!d.on) return;   // a tap: the click handler adds it
    suppress = Date.now();
    var drop = root.querySelector('#hmDrop');
    if (drop) {
      var r = drop.getBoundingClientRect(), inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 20 && e.clientY <= r.bottom + 20;
      drop.classList.remove('over');
      if (inside && cur.chosen.indexOf(d.n) < 0) toggleDrug(d.n);
    }
  }

  /* ---------------- ER: «الطوارئ مزحومة» (moved from the challenge, same rules) ---------------- */
  var er = null, erTimer = null;
  function stopEr() { if (erTimer) { clearInterval(erTimer); erTimer = null; } erVoiceStop(); }
  /* أصوات المرضى (2026-12-15): each patient says their line out loud (/audio/er/<id>.mp3, kept in the repo, not ElevenLabs links).
     Plays on arrival when the game's sound is on; 🔊 replays it. A missing file just stays silent. */
  var SAY = window.PD_HOSP_ER_SAY || {}, erVoice = null;
  function erVoiceStop() { if (erVoice) { try { erVoice.pause(); } catch (e) { /* gone */ } erVoice = null; } }
  /* 2026-12-16: on pharmaduck.com (Hostinger, no CDN) the clips still came late with <audio preload> (phones often ignore it),
     so the whole shift's clips (8 patients: their line and their answers, about 2 MB) are downloaded when the shift starts,
     kept in the browser (Cache Storage «hosp-er-voice-1», so the next shift is instant) and played from memory.
     The first patient comes in once their clips are here (5 s at most). One <audio> plays everything, and the first tap
     in the game unlocks it, so a clip that starts after the siren isn't blocked. */
  /* 2026-12-17: on a weak connection the clips still came late, so: the clips are 32 kb/s mono (about a third of the size,
     ?v=2 and cache «hosp-er-voice-2»); each patient's opening line downloads before their answers, and one patient at a time;
     the next shift is picked and its first patient downloaded while you're on the hospital map; a clip that isn't here yet is
     never streamed a second time from the site, it plays once its download finishes, if that patient is still in front of you. */
  var ER_CACHE = 'hosp-er-voice-2', erP = {}, erURL = {}, erAud = null, erUnlocked = 0, erTok = 0, erNextQs = null, erOld = 0;
  var ER_SILENT = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
  function erUrl(id, k) { return '/audio/er/' + (k ? 'ans/' + id + '-' + k : id) + '.mp3?v=2'; }   // k: the patient's answer to a question
  function erGet(u) {
    if (erP[u]) return erP[u];
    if (!erOld && window.caches && caches.delete) { erOld = 1; caches.delete('hosp-er-voice-1').catch(function () { /* none */ }); }   // the 128 kb/s clips
    var net = function () { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r; }); };
    var got = window.caches && caches.open ? caches.open(ER_CACHE).then(function (c) {
      return c.match(u).then(function (hit) {
        return hit || net().then(function (r) { c.put(u, r.clone()).catch(function () { /* storage full */ }); return r; });
      });
    }, net) : net();
    erP[u] = got.then(function (r) { return r.blob(); }).then(function (b) { erURL[u] = URL.createObjectURL(b); return erURL[u]; });
    erP[u].catch(function () { delete erP[u]; });   // tried again next time
    return erP[u];
  }
  var erQuiet = function (p) { return p.catch(function () { /* missing clip: silent */ }); };
  function erLine(q) { return q && SAY[q.id] ? erQuiet(erGet(erUrl(q.id))) : Promise.resolve(); }
  function erLoad(q) {   // the opening line first, then the answers (they share the line's bandwidth only once it's here)
    if (!q || !SAY[q.id]) return Promise.resolve();
    return erLine(q).then(function () { return Promise.all(qKeys(q).map(function (k) { return erQuiet(erGet(erUrl(q.id, k))); })); });
  }
  function erShift(qs) { return qs.reduce(function (p, q) { return p.then(function () { return erLoad(q); }); }, Promise.resolve()); }   // one patient at a time, in order
  function erPrime() {   // on the hospital map: pick the next shift and download its first patient
    if (!st || !st.snd || !ERQ.length) return;
    if (!erNextQs) erNextQs = shuffle(ERQ).slice(0, ER_ROUND);
    erLoad(erNextQs[0]);
  }
  function erAudio() { if (!erAud) { erAud = new Audio(); erAud.preload = 'auto'; } return erAud; }
  function erUnlock() {
    if (erUnlocked || !st || !st.snd) return;
    erUnlocked = 1;
    try {
      var a = erAudio();
      a.muted = true; a.src = ER_SILENT;
      var p = a.play();
      if (p && p.then) p.then(function () { if (a.src === ER_SILENT) a.pause(); }, function () { erUnlocked = 0; });
    } catch (e) { erUnlocked = 0; }
  }
  function erVoicePlay(id, k) {
    erVoiceStop();
    var tok = ++erTok;
    if (!SAY[id]) return;
    var u = erUrl(id, k), play = function () {
      if (tok !== erTok || !erURL[u]) return;   // something newer was asked for meanwhile
      try {
        var a = erAudio();
        a.muted = false;
        a.src = erURL[u];
        erVoice = a;
        var p = a.play();
        if (p && p.catch) p.catch(function () { /* blocked */ });
      } catch (e) { /* no audio */ }
    };
    if (erURL[u]) return play();
    erGet(u).then(play, function () { /* missing clip */ });   // plays when its one download finishes
  }
  /* «اسأل قبل ما تصرف» (2026-12-08): the card shows the complaint only; what changes the decision comes out when asked.
     Every question costs ER_ASK seconds. q.must are the questions that matter: a right decision without them is half. */
  var ER_ASK = 1, ER_CALL_COST = 6;   // 2026-12-15: كل سؤال للمريض ثانية وحدة (كان 2)
  var QK = { for: ['👤', 'لمين الدوا؟'], time: ['⏱', 'من قديش؟'], meds: ['💊', 'شو بتاخد أدوية؟'], hx: ['🩺', 'عندك أمراض تانية؟'], allergy: ['⚠️', 'عندك حساسية؟'], preg: ['🤰', 'في حمل أو رضاعة؟'] };
  var QDEF = { for: 'إلي أنا', time: 'من كم يوم', meds: 'ما باخد شي', hx: 'ما عندي شي', allergy: 'ما في', preg: 'لا' };
  var qKeys = function (q) { return Object.keys(QK).filter(function (k) { return k !== 'preg' || (q.p ? q.p.preg : q.f); }); };
  /* 2026-12-17 (owner: «الأسئلة المفروض تكون موجهة للمريض حتى ولو هو مش موجود»): when the drug is for someone else (q.p),
     the questions are about them: «عند أمك حساسية؟»، «ابنك شو بياخد أدوية؟» */
  function qLab(q, k) {
    var p = q && q.p;
    if (!p) return QK[k][1];
    var n = p.n, f = p.g === 'f';
    return { meds: n + ' شو ' + (f ? 'بتاخد' : 'بياخد') + ' أدوية؟', hx: 'عند ' + n + ' أمراض تانية؟', allergy: 'عند ' + n + ' حساسية؟', preg: n + ' حامل أو مرضعة؟' }[k] || QK[k][1];
  }
  var ans = function (q, k) { return (q.a && q.a[k]) || QDEF[k]; };
  function erStart() {
    view = { v: 'er' };
    clearTimers();
    var qs = erNextQs || shuffle(ERQ).slice(0, ER_ROUND);
    erNextQs = null;
    er = { qs: qs, i: 0, ok: 0, hearts: 3, pts: 0, st: null, mult: mult('er'), log: [] };
    if (!st.snd) return erPatient();
    var me = er, go = function () { if (me.st || er !== me || !root || view.v !== 'er') return; erPatient(); };
    erLine(qs[0]).then(go);   // the first patient comes in with their voice, or after 3 s anyway
    erShift(qs);
    setTimeout(go, 3000);
    if (!me.st) paint(topBar('🚑 صيدلية الطوارئ', 'اسأل، اصرف، ارفض، اتصل، أو حوّل', 'map') + '<section class="hm-card"><p class="hm-note">🔊 بتحمّل أصوات المرضى…</p></section>');
  }
  function erPatient() {
    var q = er.qs[er.i], need = q.need || [];
    var extra = shuffle(SHELF.filter(function (d) { return need.indexOf(d) < 0 && d !== q.rx && (q.alt || []).indexOf(d) < 0; })).slice(0, Math.max(0, 8 - need.length));   // alt (2026-12-15): an equally right drug stays off the shelf, so a right pick is never marked wrong
    er.st = { got: [], left: ER_T, fb: null, shelf: shuffle(need.concat(extra)), arrive: 1, asked: [], calls: 0, idle: 0, call: null };
    stopEr();
    erTimer = setInterval(erTick, 1000);
    beep('siren');
    erDraw();
    if (st.snd) setTimeout(function () {   // after the siren; a clip still downloading gets up to 3 s more
      var say = function () { if (root && er && view.v === 'er' && er.qs[er.i] === q && !er.st.fb && !er.st.said) { er.st.said = 1; erVoicePlay(q.id); } };
      if (erURL[erUrl(q.id)]) return say();
      erLoad(q); erLine(q).then(say);   // the line plays when it lands, unless you've already asked, picked or moved on
    }, 700);
  }
  function erTick() {
    if (!root || !er || view.v !== 'er') { stopEr(); return; }
    var s = er.st; if (s.fb || s.call) return;   // the clock stops while you're on the phone with the doctor
    s.left -= 1;
    if (s.left <= 0) { erResult(false, 'المريض زهق ومشي ⏱️', 'خلص صبره وإنت بتفكّر. بالطوارئ الوقت جزء من العلاج.', '⏱ تأخرت'); return; }
    erClock();
  }
  function erClock() {
    var s = er.st, bar = root.querySelector('#hmErT'), sec = root.querySelector('#hmErS'), pct = Math.max(0, s.left) / ER_T * 100;
    if (bar) { bar.style.width = pct + '%'; bar.className = pct > 50 ? '' : pct > 25 ? 'mid' : 'low'; }
    if (sec) sec.textContent = Math.max(0, s.left) + ' ث';
  }
  /* ok: right decision; half: right but not the best (a question that mattered was not asked, or ⛔ where a call fixes it) */
  function erResult(ok, title, why, act, half, note) {
    var q = er.qs[er.i], s = er.st;
    var missed = (q.must || []).filter(function (k) { return s.asked.indexOf(k) < 0; });
    if (ok && missed.length) { half = true; note = (note ? note + ' ' : '') + 'قرّرت صح، بس بدون ما تسأل: ' + missed.map(function (k) { return qLab(q, k); }).join('، ') + ' — بالصيدلية الحقيقية هاد حظ.'; }
    var gain = ok ? (10 + Math.max(0, s.left)) * er.mult : 0;
    if (half) gain = Math.round(gain / 2);
    if (ok) { er.ok++; er.pts += gain; } else er.hearts--;
    st.n++; save();
    beep(ok ? (half ? 'pick' : 'ok') : 'bad');
    s.fb = { ok: ok, half: !!half, title: title, why: why, note: note || '', gain: gain };
    er.log.push({ q: q, ok: ok, half: !!half, act: act, missed: missed, asked: s.asked.slice(), calls: s.calls, idle: s.idle, gain: gain });
    erDraw();
  }
  function erAsk(k) {
    var q = er.qs[er.i], s = er.st;
    if (s.fb || s.call || s.asked.indexOf(k) >= 0 || !QK[k]) return;
    s.asked.push(k);
    s.left -= ER_ASK;
    beep('pick');
    if (s.left <= 0) { erResult(false, 'المريض زهق ومشي ⏱️', 'الأسئلة مهمة، بس كمان الوقت.', '⏱ تأخرت'); return; }
    erDraw();
    s.said = 1;   // the opening line doesn't cut in over the answer
    if (st.snd) erVoicePlay(q.id, k);   // the patient answers out loud, in their own voice
  }
  /* 📞 the doctor: for a prescription with a fixable problem you say what's wrong, then what to give instead */
  function erCall() {
    var q = er.qs[er.i], s = er.st;
    if (s.fb || s.call) return;
    s.calls++;
    if (q.kind !== 'call') {
      // nothing to fix: the doctor is busy and the call costs time
      s.idle++;
      s.left -= ER_CALL_COST;
      toastQ.push(q.kind === 'ban' && !q.rx ? '📞 الطبيب: «ما في وصفة مني لهالمريض.» (−' + ER_CALL_COST + ' ث)' : '📞 الطبيب: «الحالة ما بدها اتصال، تصرّف.» (−' + ER_CALL_COST + ' ث)');
      flushToasts(); beep('bad');
      if (s.left <= 0) { erResult(false, 'المريض زهق ومشي ⏱️', 'الاتصال أخد وقت على الفاضي.', '⏱ تأخرت'); return; }
      return erDraw();
    }
    s.call = { step: 'why', lines: [['ph', 'مرحبا دكتور، معك الصيدلية بخصوص وصفة ' + q.rx + ' لـ' + String(q.who).split('،')[0] + '.'], ['dr', 'أهلين، شو في؟']], opts: shuffle(q.call.why.map(function (o, i) { return i; })) };
    beep('pick');
    erDraw();
  }
  function erSay(i) {
    var q = er.qs[er.i], s = er.st, c = s.call;
    if (!c || s.fb) return;
    var list = c.step === 'why' ? q.call.why : q.call.alt, o = list[i];
    c.lines.push(['ph', o[0]]); c.lines.push(['dr', o[2]]);
    if (!o[1]) {
      c.done = 1;
      return erResult(false, c.step === 'why' ? 'الطبيب ما اقتنع' : 'البديل مش مناسب', q.ok, '📞 اتصلت، بس ' + (c.step === 'why' ? 'السبب غلط' : 'البديل غلط'));
    }
    if (c.step === 'why') { c.step = 'alt'; c.opts = shuffle(q.call.alt.map(function (x, k) { return k; })); beep('ok'); return erDraw(); }
    c.done = 1;
    erResult(true, 'اتصلت وحلّيتها مع الطبيب 📞', q.ok, '📞 اتصلت واقترحت: ' + q.call.fix);
  }
  function erTap(v) {
    var q = er.qs[er.i], s = er.st;
    if (s.fb || s.call) return;
    if (v === '__ban') {
      if (q.kind === 'ban') return erResult(true, 'صح، ما بينصرف ✋', q.ok, '⛔ رفضت');
      if (q.kind === 'call') return erResult(true, 'صح إنك ما صرفت', q.ok, '⛔ رفضت', true, 'بس الأحسن تتصل بالطبيب وتقترح بديل (' + q.call.fix + ')، بدل ما يروح المريض بلا علاج.');
      return erResult(false, 'ما في سبب ترفض', q.kind === 'refer' ? q.ok : 'المريض بدّه دوا من الرف.', '⛔ رفضت');
    }
    if (v === '__refer') return q.kind === 'refer' ? erResult(true, 'صح، حوّلته 📋', q.ok, '📋 حوّلت') : erResult(false, 'مش لازم تحوّل', q.kind === 'rx' ? 'بينعالج هون من الرف.' : q.ok, '📋 حوّلت');
    if (q.kind === 'ban') return erResult(false, 'هاد ما بينصرف', q.ok, '💊 صرفت ' + v);
    if (q.kind === 'call') return erResult(false, 'الوصفة فيها مشكلة', q.ok, '💊 صرفت ' + v);
    if (q.kind === 'refer') return erResult(false, 'هاد مش شغل دوا', q.ok, '💊 صرفت ' + v);
    if (q.need.indexOf(v) < 0) return erResult(false, 'غلط', (q.wrong && q.wrong[v]) || v + ' مش علاج هالمريض.', '💊 صرفت ' + s.got.concat(v).join(' + '));
    if (s.got.indexOf(v) >= 0) return;
    s.got.push(v);
    if (s.got.length === q.need.length) return erResult(true, 'أحسنت 👏', q.ok, '💊 صرفت ' + s.got.join(' + '));
    beep('pick');
    erDraw();
  }
  function erNext() {
    if (er.hearts <= 0 || er.i >= er.qs.length - 1) return erEnd();
    er.i++;
    erPatient();
  }
  /* تقرير آخر المناوبة (2026-12-08): every patient, what you asked and did, and what you missed */
  function erEnd() {
    stopEr();
    var best = st.erBest || 0, rec = er.pts > best, before = totalStars();
    if (rec) st.erBest = er.pts;
    st.rep += er.pts;
    if (er.hearts > 0) mission('er');
    save();
    if (totalStars() > before) WARDS.filter(function (w) { return w.stars > before && w.stars <= totalStars(); }).forEach(function (w) { toastQ.push('🔓 انفتح ' + w.full); });
    beep(er.ok >= er.qs.length * 0.6 ? 'win' : 'bad');
    var log = er.log, mustAll = 0, mustAsked = 0, miss = {}, callsOk = 0, callsIdle = 0, callsNeeded = 0;
    log.forEach(function (e) {
      var m = e.q.must || [];
      mustAll += m.length; mustAsked += m.length - e.missed.length;
      e.missed.forEach(function (k) { miss[k] = (miss[k] || 0) + 1; });
      if (e.q.kind === 'call') { callsNeeded++; if (e.ok && /^📞/.test(e.act || '')) callsOk++; }
      callsIdle += e.idle;
    });
    var full = log.filter(function (e) { return e.ok && !e.half; }).length, half = log.filter(function (e) { return e.half; }).length;
    var tips = [];
    if (Object.keys(miss).length) tips.push('🗣️ فوّتت: ' + Object.keys(miss).map(function (k) { return QK[k][0] + ' ' + QK[k][1] + (miss[k] > 1 ? ' ×' + miss[k] : ''); }).join(' · '));
    if (callsNeeded && callsOk < callsNeeded) tips.push('📞 ' + count(callsNeeded - callsOk, 'وصفة وحدة كانت بدها', 'وصفتين كانوا بدهم', 'وصفات كانوا بدهم') + ' اتصال بالطبيب واقتراح بديل.');
    if (callsIdle) tips.push('📵 ' + count(callsIdle, 'اتصال واحد', 'اتصالين', 'اتصالات') + ' على الفاضي.');
    if (!tips.length) tips.push('👏 ولا غلطة بالأسئلة ولا بالاتصالات.');
    var rows = log.map(function (e) {
      var q = e.q, icon = !e.ok ? '❌' : e.half ? '⚠️' : '✅';
      return '<li class="hm-rep-row ' + (!e.ok ? 'no' : e.half ? 'half' : 'ok') + '"><div class="h"><span>' + icon + ' <b>' + bi(String(q.who).split('،')[0]) + '</b> · ' + esc((BY[q.ch] || {}).ar || '') + '</span>' + (e.gain ? '<span class="g">+' + e.gain + '</span>' : '') + '</div>' +
        '<div class="d">' + bi(e.act || '') + '</div>' +
        (e.missed.length ? '<div class="m">🗣️ ما سألت: ' + e.missed.map(function (k) { return qLab(q, k); }).join('، ') + ' → ' + e.missed.map(function (k) { return bi(ans(q, k)); }).join('، ') + '</div>' : '') +
        (!e.ok || e.half ? '<div class="s">💡 ' + erSolution(q) + '</div><div class="hm-row" style="margin-top:6px">' + lessonBtn(q.ch, q.sl, null, false, q) + '</div>' : '') + '</li>';
    }).join('');
    paint(topBar('🚑 تقرير المناوبة', er.hearts <= 0 ? 'خلصت القلوب 💔' : 'خلصت المناوبة 🎉', 'map') +
      '<div class="hm-end"><div class="big">' + er.pts + '</div>' +
      '<p class="hm-note">نقطة' + (rec ? ' · رقم قياسي جديد! 🏆' : best ? ' · أعلى نقاطك ' + best : '') + '</p>' +
      '<p>' + starRow(erStars()) + '</p></div>' +
      '<div class="hm-hud"><div class="hm-stat"><b>' + full + '</b><small>✅ صح كامل</small></div><div class="hm-stat"><b>' + half + '</b><small>⚠️ نص</small></div><div class="hm-stat"><b>' + (log.length - full - half) + '</b><small>❌ غلط</small></div></div>' +
      '<section class="hm-card"><h3>📋 الخلاصة</h3><p class="hm-note" style="text-align:start;margin:0 0 6px">الأسئلة المهمة: سألت ' + mustAsked + ' من ' + mustAll + (callsNeeded ? ' · الاتصالات بمحلها: ' + callsOk + ' من ' + callsNeeded : '') + '</p>' +
      '<ul class="hm-tips">' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></section>' +
      '<section class="hm-card"><h3>🧾 المرضى</h3><ul class="hm-rep">' + rows + '</ul></section>' +
      '<p class="hm-note">⭐ ' + ER_STARS[0] + ' · ⭐⭐ ' + ER_STARS[1] + ' · ⭐⭐⭐ ' + ER_STARS[2] + ' نقطة</p>' +
      '<div class="hm-row c"><button type="button" class="hm-btn main" data-act="er">🚑 مناوبة جديدة</button><button type="button" class="hm-btn" data-act="map">🏥 الخريطة</button></div>');
    er = null;
  }
  // what was right, said plainly when the player got it wrong (owner, 2026-12-08)
  function erSolution(q, short) {   // short: the reason (q.ok) is already on the screen
    var why = short ? '' : ' ' + bi(q.ok || '');
    if (q.kind === 'ban') return '⛔ «ممنوع!»: ما بينصرف ' + en(q.rx) + '.' + why;
    if (q.kind === 'refer') return '📋 «حوّل»' + (short ? '.' : ': ' + bi(q.ok || 'هاد مش علاج من الرف.'));
    if (q.kind === 'call') return '📞 «اتصل بالطبيب»: ' + bi(q.call.fix) + '.' + why;
    return 'تصرف ' + names(q.need || [], ' + ') + ' من الرف. ' + bi(q.ok || '');   // and why it is the right one
  }
  function erDraw() {
    var q = er.qs[er.i], s = er.st, f = s.fb, pct = Math.max(0, s.left) / ER_T * 100, w = BY[q.ch] || { ic: '•', full: '' };
    var hearts = [0, 1, 2].map(function (k) { return '<span class="' + (k < er.hearts ? '' : 'lost') + '">❤️</span>'; }).join('');
    var queue = er.qs.slice(er.i + 1, er.i + 3).map(function (x) { return '<span class="hm-chip">🧍 ' + esc(String(x.who).split('،')[0]) + '</span>'; }).join('') || '<span class="hm-note">خلص الطابور</span>';
    var last = er.hearts <= 0 || er.i >= er.qs.length - 1;
    var arrive = s.arrive && !reduced() ? '<div class="hm-road" aria-hidden="true"><span>🚑</span></div>' : '';
    s.arrive = 0;
    var y = root ? root.scrollTop : 0;
    var known = s.asked.map(function (k) { return '<li><span>' + QK[k][0] + ' ' + qLab(q, k) + '</span><b><span>' + bi(ans(q, k)) + '</span></b></li>'; }).join('');
    var asks = f || s.call ? '' : '<div class="hm-ask"><span class="hm-note">🗣️ اسأل (كل سؤال ' + ER_ASK + ' ث):</span>' + qKeys(q).filter(function (k) { return s.asked.indexOf(k) < 0; }).map(function (k) {
      return '<button type="button" class="hm-qbtn" data-askq="' + k + '">' + QK[k][0] + ' ' + qLab(q, k) + '</button>';
    }).join('') + '</div>';
    var call = '';
    if (s.call) {
      var c = s.call, list = c.step === 'why' ? q.call.why : q.call.alt;
      call = '<section class="hm-card hm-phone" aria-live="polite"><h3>📞 على الخط مع الطبيب</h3><div class="hm-chat">' + c.lines.map(function (l) {
        return '<p class="' + l[0] + '"><span aria-hidden="true">' + (l[0] === 'dr' ? '👨‍⚕️' : '🧑‍⚕️') + '</span><span>' + bi(l[1]) + '</span></p>';   // one span: flex would reorder the bdi runs
      }).join('') + '</div>' + (c.done ? '' : '<p class="hm-note" style="text-align:start">' + (c.step === 'why' ? 'شو بتحكيله؟' : 'شو بتقترح بدالها؟') + '</p>' + c.opts.map(function (i) {
        return '<button type="button" class="hm-opt" data-say="' + i + '">' + bi(list[i][0]) + '</button>';
      }).join('')) + '</section>';
    }
    paint(topBar('🚑 صيدلية الطوارئ', er.mult > 1 ? '🔥 النقاط دبل اليوم' : 'اسأل، اصرف، ارفض، اتصل، أو حوّل', 'map') +
      '<div class="hm-erbar"><span>مريض ' + (er.i + 1) + ' من ' + er.qs.length + '</span><span class="h" aria-label="القلوب: ' + er.hearts + '">' + hearts + '</span><span style="color:var(--gold)">✨ ' + er.pts + '</span></div>' +
      arrive + '<div class="hm-queue"><span class="hm-note">بالطابور:</span>' + queue + '</div>' +
      '<section class="hm-card"><p class="hm-note" style="text-align:start;margin:0 0 6px">' + w.ic + ' ' + esc(w.full) + '</p>' +
      '<div class="hm-pt"><span class="av" aria-hidden="true">' + (q.f ? '🙍‍♀️' : '🙍‍♂️') + '</span><div><b>' + bi(q.who) + '</b>' +
      (SAY[q.id] ? '<p>«' + bi(SAY[q.id]) + '»</p></div><button type="button" class="hm-say" data-act="ersay" aria-label="اسمع المريض">🔊</button></div>' : '<p>' + bi(q.story) + '</p></div></div>') +
      (q.test ? '<div class="hm-test">🔬 ' + bi(q.test) + '</div>' : '') +
      (q.rx ? '<div class="hm-rx">📄 ' + (q.kind === 'ban' && !/وصفة/.test(q.story) ? 'بدّه: ' : 'وصفة جاية معه: ') + en(q.rx) + '</div>' : '') +
      (known ? '<ul class="hm-known">' + known + '</ul>' : '') +
      (q.need && q.need.length > 1 ? '<p class="hm-note" style="margin-top:8px">بدّه ' + count(q.need.length, 'دوا واحد', 'دواءين', 'أدوية') + ' مع بعض · جبت ' + s.got.length + '</p>' : '') +
      '<div class="hm-tbar" aria-hidden="true"><i id="hmErT" class="' + (pct > 50 ? '' : pct > 25 ? 'mid' : 'low') + '" style="width:' + pct + '%"></i></div><p class="hm-note" id="hmErS" aria-live="off" style="margin:4px 0 0">' + (s.call ? '⏸ ' : '') + Math.max(0, s.left) + ' ث</p></section>' +
      asks + call +
      (f ? '<section class="hm-res ' + (f.ok ? (f.half ? 'half' : 'ok') : 'no') + '" role="status"><h3>' + esc(f.title) + (f.ok ? '<span class="hm-plus">+' + f.gain + (f.half ? ' · نص' : '') + '</span>' : ' <span class="hm-plus" style="color:var(--bad)">−1 ❤️</span>') + '</h3><p style="margin:0">' + bi(f.why) + '</p>' +
        (f.note ? '<div class="hm-home">⚠️ ' + bi(f.note) + '</div>' : '') +
        (f.ok ? '' : '<div class="hm-home">💡 الحل: ' + erSolution(q, true) + '</div>') + (f.ok && !f.half ? '' : '<div class="hm-row c" style="margin-top:8px">' + lessonBtn(q.ch, q.sl, null, false, q) + '</div>') +
        '<p class="hm-sl">من الشرائح: ' + slHtml(q.sl) + '</p><div class="hm-row"><button type="button" class="hm-btn main" data-act="ernext">' + (last ? '🧾 تقرير المناوبة' : 'المريض الجاي') + ' ←</button></div></section>'
        : s.call ? '' : '<p class="hm-note" style="text-align:start;margin:2px 0">💊 رف الصيدلية</p><div class="hm-shelf">' + s.shelf.map(function (d) {
          return '<button type="button" class="hm-opt' + (s.got.indexOf(d) >= 0 ? ' ok' : '') + '" data-rx="' + esc(d) + '">' + en(d) + '</button>';
        }).join('') + '</div><div class="hm-acts"><button type="button" class="hm-btn ban" data-rx="__ban">⛔ ممنوع!</button><button type="button" class="hm-btn call" data-act="ercall">📞 اتصل بالطبيب</button><button type="button" class="hm-btn ref" data-rx="__refer">📋 حوّل</button></div>'));
    if (root && !arrive) root.scrollTop = y;
  }

  /* ---------------- قسم التشخيص (2026-12-08): like House, alone or a team of up to three ----------------
     A case comes with a complaint only. The tests are split by role: 🗣️ القصة والفحص, 🔬 المختبر, 🩻 الأشعة والتخطيط;
     alone you hold all three, in a team each member holds his own (two members: one of them holds two). A result shows on
     everyone's board with who ordered it. Each test costs 2 points and the patient gets a little worse while you look.
     Cross out what doesn't fit, then vote: when everyone votes the same diagnosis it is locked. Wrong: the patient gets
     worse, that one is crossed out and 10 points go; a second wrong one and the case is lost. Right: send the patient
     to the right ward (+5). The team plays through the worker's /hx/* rooms (workers/transfer/src/hxteam.js): the
     shared state is the JSON below, saved with a version number and read every 2.5 s. Teams need «حسابي». */
  var DXQ = window.PD_HOSP_DX || [], DXTX = window.PD_HOSP_DX_TX || {};
  var DXW = { id: 'dx', ar: 'التشخيص', full: 'اجتماع الفريق الطبي', ic: '🔎', c: '#e879f9', stars: 18 };
  BY.dx = DXW;
  /* «☠️ قسم السموم» (2026-12-12): its own engine in hospital-tox.js, given the tools it needs from here */
  var TX = window.PD_HOSP_TOXW ? window.PD_HOSP_TOXW({
    st: function () { return st; }, save: save, paint: paint, topBar: topBar, esc: esc, bi: bi, slHtml: slHtml, beep: beep, starRow: starRow,
    mission: mission, monitorHtml: monitorHtml, startEcg: startEcg, paintVitals: paintVitals, tween: tween, outcome: outcome, reduced: reduced,
    addTimer: function (t) { timers.push(t); }, clearTimers: clearTimers, root: function () { return root; }, opts: function () { return opts; },
    setView: function (v) { view = v; }, drawMap: drawMap, goRoom: goRoom, toast: function (m) { toastQ.push(m); flushToasts(); }, totalStars: totalStars, unlockToast: unlockToast, closeSheet: closeSheet, loadJs: loadJs
  }) : null;
  if (TX) BY.tox = TX.W;
  /* «طابق السنة الخامسة» (2026-12-14): its own engine in hospital-y5.js, the wards and patients in hospital-y5-*.js */
  var Y5 = window.PD_HOSP_Y5W ? window.PD_HOSP_Y5W({
    st: function () { return st; }, save: save, paint: paint, topBar: topBar, esc: esc, ecgHtml: ecgHtml, bi: bi, slHtml: slHtml, beep: beep, starRow: starRow,
    mission: mission, monitorHtml: monitorHtml, startEcg: startEcg, paintVitals: paintVitals, tween: tween, outcome: outcome, reduced: reduced,
    addTimer: function (t) { timers.push(t); }, clearTimers: clearTimers, root: function () { return root; }, opts: function () { return opts; },
    setView: function (v) { view = v; }, view: function () { return view; }, drawMap: drawMap, goRoom: goRoom, toast: function (m) { toastQ.push(m); flushToasts(); }, totalStars: totalStars, unlockToast: unlockToast, closeSheet: closeSheet, loadJs: loadJs
  }) : null;
  if (Y5) Y5.wards.forEach(function (w) { BY[w.id] = w; });
  var DX_STARS = [3, 7, 12];
  var ROLES = { hx: ['🗣️', 'القصة والفحص'], lab: ['🔬', 'المختبر'], img: ['🩻', 'الأشعة والتخطيط'] }, RK = ['hx', 'lab', 'img'];
  var DX_BASE = 30, DX_TEST = 2, DX_WRONG = 10, DX_WARD = 5, POLL = 2500;
  function dxStars() { var n = DXQ.filter(function (c) { return st.dx[c.id] === 1; }).length; return n >= DX_STARS[2] ? 3 : n >= DX_STARS[1] ? 2 : n >= DX_STARS[0] ? 1 : 0; }
  var dx = null;   // { team, room: {id, code}, ver, members: [{name, av}], me, s (the shared state), poll, saving }
  var net = function () { return opts && opts.net ? opts.net : null; };
  var meName = function () { var n = net(), m = n && n.me && n.me(); return m && m.name ? m.name : ''; };
  var dxCase = function (s) { return DXQ.find(function (c) { return c.id === s.cid; }); };
  function freshCase(prev) {
    prev = prev || {};
    var used = prev.used || [];
    var list = DXQ.slice().sort(function (a, b) {
      var sa = (used.indexOf(a.id) >= 0 ? 100 : 0) + (st.dx[a.id] === 1 ? 10 : 0) + Math.random(), sb = (used.indexOf(b.id) >= 0 ? 100 : 0) + (st.dx[b.id] === 1 ? 10 : 0) + Math.random();
      return sa - sb;
    });
    var c = list[0];
    return { phase: 'case', cid: c.id, ord: shuffle([0, 1, 2, 3]), tests: {}, cross: [], votes: {}, wrong: [], ward: '', wardBy: '', n: (prev.n || 0) + 1, used: used.concat(c.id).slice(-30) };
  }
  function myRoles() {
    if (!dx.team) return RK.slice();
    var k = Math.max(1, dx.members.length), i = Math.max(0, dx.members.findIndex(function (m) { return m.name === dx.me; }));
    return RK.filter(function (r, j) { return j % k === i; });
  }
  var holderOf = function (role) { var k = Math.max(1, dx.members.length); return dx.members[RK.indexOf(role) % k] || { name: '' }; };
  function dxVit(c, s) {
    var v = clone(c.vit), t = Object.keys(s.tests).length, w = s.wrong.length;
    if (v.hr == null) v.hr = normOf('hr', c.age);
    v.hr = Math.round(v.hr + t * 2 + w * 9);
    if (v.spo2 != null) v.spo2 = Math.max(80, v.spo2 - t * 0.5 - w * 3);
    if (v.rr != null) v.rr = v.rr + w * 3;
    if (v.pain != null) v.pain = Math.min(10, v.pain + w);
    if (v.bp != null && w) v.bp = [v.bp[0] - w * 8, v.bp[1] - w * 5];
    return v;
  }
  /* the game's rules on the shared state: every move goes through here, alone or in a team */
  function vote(s, who, k) {
    var c = dxCase(s);
    if (s.phase !== 'case' || s.cross.indexOf(k) >= 0 || s.wrong.indexOf(k) >= 0) return s;
    s.votes[who] = k;
    var names = dx.team ? dx.members.map(function (m) { return m.name; }) : [who];
    var all = names.every(function (n) { return s.votes[n] === k; });
    if (!all) return s;
    s.votes = {};
    if (k === c.c) { s.phase = 'route'; return s; }
    s.wrong.push(k);
    if (s.cross.indexOf(k) < 0) s.cross.push(k);
    if (s.wrong.length >= 2) s.phase = 'done';
    return s;
  }
  /* a move: alone it just happens; in a team it is saved on top of the version we know, and on 409 we take the
     newer state, make the same move on it and save again */
  function act(fn) {
    if (!dx) return;
    if (!dx.team) { dx.s = fn(clone(dx.s)) || dx.s; return dxDraw(); }
    var tries = 0;
    var go = function () {
      var next = fn(clone(dx.s));
      if (!next) return;
      dx.s = next; dxDraw();
      dx.saving = true;
      net().post('/hx/save', { id: dx.room.id, data: JSON.stringify(next), base: dx.ver }).then(function (r) {
        dx.saving = false; dx.ver = r.ver;
      }).catch(function (e) {
        dx.saving = false;
        if (e && e.status === 409 && tries++ < 3) return dxFetch(true).then(go);
        dxErr(e);
      });
    };
    go();
  }
  function dxFetch(force) {
    if (!dx || !dx.team) return Promise.resolve();
    return net().post('/hx/get', { id: dx.room.id, ver: force ? -1 : dx.ver }).then(function (r) {
      if (!dx) return;
      var changed = false;
      if (r.data) { try { dx.s = JSON.parse(r.data); dx.ver = r.ver; changed = true; } catch (e) { /* keep ours */ } }
      var ms = JSON.stringify(r.members || []);
      if (ms !== JSON.stringify(dx.members)) { dx.members = r.members || []; changed = true; }
      if (changed && !dx.saving) dxDraw(true);
    });
  }
  function startPoll() {
    stopPoll();
    dx.poll = setInterval(function () {
      if (!dx || !root || view.v !== 'dx' || document.hidden || dx.saving) return;
      dxFetch(false).catch(function (e) { if (e && (e.status === 403 || e.status === 404)) { stopPoll(); st.hx = null; save(); dx = null; toastQ.push('الغرفة سكّرت'); dxHome(); } });
    }, POLL);
  }
  function stopPoll() { if (dx && dx.poll) { clearInterval(dx.poll); dx.poll = null; } }
  function dxErr(e) {
    var c = e && e.code;
    toastQ.push(c === 'auth' ? 'لازم تسجّل دخول بـ«حسابي» من جديد' : c === 'code' ? 'الكود غلط' : c === 'full' ? 'الفريق مليان (3)' : c === 'slow' ? 'محاولات كتير، استنى شوي' : 'ما في اتصال، جرّب كمان شوي');
    flushToasts();
  }

  function dxEnter() {
    view = { v: 'dx' };
    clearTimers();
    var n = net();
    if (st.hx && n && meName()) {
      // back to the team room we were in
      dx = { team: true, room: st.hx, ver: 0, members: [], me: meName(), s: { phase: 'lobby' } };
      paint(topBar(DXW.ic + ' ' + DXW.full, 'جاري الرجوع للفريق…', 'map'));
      return dxFetch(true).then(function () { startPoll(); dxDraw(); }).catch(function () { st.hx = null; save(); dx = null; dxHome(); });
    }
    dxHome();
  }
  function dxHome() {
    view = { v: 'dx' };
    stopPoll();
    var n = net(), me = meName(), solved = DXQ.filter(function (c) { return st.dx[c.id] === 1; }).length;
    var team = !n ? '<p class="hm-note">اللعب مع فريق مش متاح هون.</p>'
      : !me ? '<p class="hm-note">الفريق بدّه «حسابي» لكل واحد فيه.</p><div class="hm-row c"><button type="button" class="hm-btn" data-act="signin">🔑 سجّل دخول</button></div>'
        : '<div class="hm-row c"><button type="button" class="hm-btn" data-act="dxcreate">👥 افتح غرفة فريق</button></div>' +
          '<div class="hm-join"><input id="hmCode" inputmode="latin" autocomplete="off" maxlength="8" placeholder="كود الفريق" dir="ltr" aria-label="كود الفريق"><button type="button" class="hm-btn" data-act="dxjoin">انضم</button></div>';
    paint(topBar(DXW.ic + ' ' + DXW.full, starRow(dxStars()) + ' · حلّيت ' + solved + ' من ' + DXQ.length, 'map') +
      '<section class="hm-card"><h3>🩺 حالة غامضة</h3><p class="hm-note" style="text-align:start">اطلبوا فحوصات، اشطبوا اللي ما بيركب، وصوّتوا على التشخيص. كل فحص بينقّص نقطتين.</p></section>' +
      '<div class="hm-row c"><button type="button" class="hm-btn main" data-act="dxsolo">🧑‍⚕️ لحالي</button></div>' +
      '<section class="hm-card"><h3>👥 مع فريق (لحد 3)</h3>' + team + '</section>');
  }
  function dxSolo() {
    dx = { team: false, room: null, ver: 0, members: [{ name: meName() || 'إنت', av: '' }], me: meName() || 'إنت', s: freshCase(dx && !dx.team ? dx.s : null) };
    view = { v: 'dx' };
    dxDraw();
  }
  function dxCreate() {
    var n = net(), me = meName();
    if (!n || !me) return dxHome();
    var s0 = { phase: 'lobby', n: 0, used: [] };
    n.post('/hx/create', { data: JSON.stringify(s0) }).then(function (r) {
      dx = { team: true, room: { id: r.id, code: r.code }, ver: r.ver, members: r.members || [{ name: me }], me: me, s: s0 };
      st.hx = dx.room; save();
      startPoll(); dxDraw();
    }).catch(dxErr);
  }
  function dxJoin() {
    var n = net(), me = meName(), inp = root.querySelector('#hmCode'), code = inp ? inp.value.trim() : '';
    if (!n || !me || !code) return;
    n.post('/hx/join', { code: code }).then(function (r) {
      var s; try { s = JSON.parse(r.data); } catch (e) { s = { phase: 'lobby' }; }
      dx = { team: true, room: { id: r.id, code: r.code }, ver: r.ver, members: r.members || [], me: me, s: s };
      st.hx = dx.room; save();
      startPoll(); beep('ok'); dxDraw();
    }).catch(dxErr);
  }
  function dxLeave() {
    var n = net();
    stopPoll();
    if (dx && dx.team && n) n.post('/hx/leave', { id: dx.room.id }).catch(function () { /* the room ages out anyway */ });
    st.hx = null; save(); dx = null;
    dxHome();
  }
  function membersHtml() {
    return '<div class="hm-mems">' + dx.members.map(function (m, i) {
      var k = Math.max(1, dx.members.length), roles = RK.filter(function (r, j) { return j % k === i; }).map(function (r) { return ROLES[r][0]; }).join('');
      var voted = dx.s.votes && dx.s.votes[m.name] != null;
      return '<span class="hm-mem' + (m.name === dx.me ? ' me' : '') + '">' + (m.av ? esc(m.av) + ' ' : '🧑‍⚕️ ') + esc(m.name) + ' <small>' + roles + '</small>' + (voted ? ' 🗳️' : '') + '</span>';
    }).join('') + '</div>';
  }
  function dxDraw(keepScroll) {
    if (!dx || !root) return;
    view = { v: 'dx' };
    var y = root.scrollTop, s = dx.s, sub = dx.team ? '👥 الفريق · الكود ' + en(dx.room.code) : '🧑‍⚕️ لحالك';
    if (s.phase === 'lobby') {
      var share = 'تعال نحلّ حالة غامضة بمستشفى البطة 🔎 الكود: ' + dx.room.code + ' · pharmaduck.com/duck-hospital';
      paint(topBar(DXW.ic + ' ' + DXW.full, sub, 'map') +
        '<section class="hm-card" style="text-align:center"><p class="hm-note">ابعت الكود لصحابك (لحد 3 بالفريق)</p><div class="hm-code" dir="ltr">' + esc(dx.room.code) + '</div>' +
        '<div class="hm-row c"><a class="hm-btn" href="https://wa.me/?text=' + encodeURIComponent(share) + '" target="_blank" rel="noopener">📤 واتساب</a></div></section>' +
        '<section class="hm-card"><h3>الفريق</h3>' + membersHtml() + '<p class="hm-note" style="margin-top:8px">كل واحد بيمسك فحوصات غير التاني، فلازم تحكوا مع بعض.</p></section>' +
        '<div class="hm-row c"><button type="button" class="hm-btn main" data-act="dxnew">▶ ابدأ الحالة</button><button type="button" class="hm-btn" data-act="dxleave">اطلع من الفريق</button></div>');
      if (keepScroll) root.scrollTop = y;
      return;
    }
    var c = dxCase(s);
    if (!c) { s.phase = 'lobby'; return dxDraw(); }
    var v = dxVit(c, s), mine = myRoles();
    var used = Object.keys(s.tests).length;
    var testsHtml = c.tests.map(function (tt, i) {
      var role = tt[0], done = s.tests[i] != null, can = mine.indexOf(role) >= 0 && s.phase === 'case';
      var right = done ? '<span class="res">' + (ecgHtml(tt[4], tt[2]) || bi(tt[2])) + '</span>' + (dx.team ? '<small>طلبه ' + esc(s.tests[i]) + '</small>' : '')
        : s.phase !== 'case' ? '<span class="res" style="opacity:.6">' + bi(tt[2]) + '</span><small>ما انطلب</small>'
        : can ? '<button type="button" class="hm-btn sm" data-test="' + i + '">اطلب · −' + DX_TEST + '</button>'
          : '<small>🔒 عند ' + esc(holderOf(role).name) + '</small>';
      return '<div class="hm-test-row' + (done ? ' done' : '') + '"><span class="r" title="' + ROLES[role][1] + '">' + ROLES[role][0] + '</span><b>' + bi(tt[1]) + '</b>' + right + '</div>';
    }).join('');
    var names = dx.team ? dx.members.map(function (m) { return m.name; }) : [dx.me];
    var board = s.ord.map(function (k) {
      var crossed = s.cross.indexOf(k) >= 0, wrong = s.wrong.indexOf(k) >= 0, right = s.phase !== 'case' && k === c.c && s.wrong.length < 2;
      var voters = names.filter(function (n) { return s.votes[n] === k; });
      var mineV = s.votes[dx.me] === k;
      var btns = s.phase === 'case' && !wrong ? '<span class="acts">' +
        (crossed ? '<button type="button" class="hm-mini" data-uncross="' + k + '" aria-label="رجّعه">↩</button>'
          : '<button type="button" class="hm-mini" data-cross="' + k + '" aria-label="اشطبه">✕</button><button type="button" class="hm-btn sm' + (mineV ? ' main' : '') + '" data-vote="' + k + '">' + (dx.team ? (mineV ? '🗳️ صوتك' : '🗳️ صوّت') : 'هاد هو') + '</button>') + '</span>' : '';
      return '<div class="hm-dd' + (crossed ? ' x' : '') + (wrong ? ' wrong' : '') + (right ? ' right' : '') + '"><span class="t">' + (wrong ? '❌ ' : right ? '✅ ' : '') + bi(c.o[k]) + '</span>' +
        (voters.length && s.phase === 'case' ? '<span class="vs">' + voters.map(function (n) { return '🧑‍⚕️' + esc(n.split(' ')[0]); }).join(' ') + '</span>' : '') + btns + '</div>';
    }).join('');
    var waitV = dx.team && s.phase === 'case' && Object.keys(s.votes).length ? '<p class="hm-note">صوّت ' + Object.keys(s.votes).length + ' من ' + names.length + '. لازم كلكم تتفقوا.</p>' : '';
    var phaseHtml = '';
    if (s.phase === 'route') {
      phaseHtml = '<section class="hm-card"><h3>✅ التشخيص صح. على أي قسم بينحجز؟</h3><div class="hm-wards">' + WARDS.map(function (w) {
        return '<button type="button" class="hm-opt" data-route="' + w.id + '">' + w.ic + ' ' + esc(w.full) + '</button>';
      }).join('') + '</div></section>';
    }
    if (s.phase === 'done') phaseHtml = dxResult(c, s);
    paint(topBar(DXW.ic + ' الحالة الغامضة ' + s.n, sub, 'map') +
      (dx.team ? membersHtml() : '') + monitorHtml(c.who, v) +
      '<section class="hm-card"><div class="hm-pt"><span class="av" aria-hidden="true">' + c.av + '</span><div><b>' + bi(c.who) + '</b><p>' + bi(c.story) + '</p></div></div></section>' +
      (s.phase === 'case' ? '<p class="hm-note">' + (dx.team ? 'إنت ماسك: ' + mine.map(function (r) { return ROLES[r][0] + ' ' + ROLES[r][1]; }).join('، ') + ' · ' : '') + 'الفحوصات: ' + used + ' · النقاط هلأ ' + dxPoints(s, c, false) + '</p>' : '') +
      '<section class="hm-card"><h3>🧪 الفحوصات</h3><div class="hm-tests">' + testsHtml + '</div></section>' +
      '<section class="hm-card"><h3>📋 لوح التشخيص التفريقي</h3><div class="hm-board">' + board + '</div>' + waitV + '</section>' + phaseHtml);
    paintVitals(v, c.age);
    startEcg(v.hr || 80);
    if (keepScroll) root.scrollTop = y;
    if (s.phase === 'done') dxAward(c, s);
  }
  function dxPoints(s, c, withWard) {
    if (s.wrong.length >= 2) return 0;
    var p = Math.max(5, DX_BASE - DX_TEST * Object.keys(s.tests).length - DX_WRONG * s.wrong.length);
    return p + (withWard && s.ward === c.ch ? DX_WARD : 0);
  }
  function dxResult(c, s) {
    var ok = s.wrong.length < 2, w = BY[c.ch], p = dxPoints(s, c, true);
    var keys = c.tests.filter(function (tt) { return tt[3]; }).map(function (tt) { return bi(tt[1]) + ': ' + bi(tt[2]); });
    return '<section class="hm-res ' + (ok ? 'ok' : 'no') + '" role="status"><h3>' + (ok ? (dx.team ? '🎉 حلّيتوها' : '🎉 حلّيتها') : '😵 المريض تحوّل لفريق تاني') + (p ? '<span class="hm-plus">+' + pts(p) + '</span>' : '') + '</h3>' +
      '<ul><li>💡 التشخيص: <b>' + bi(c.o[c.c]) + '</b>. ' + bi(c.why) + '</li>' + (c.note ? '<li class="hm-note-li">📘 ' + bi(c.note) + '</li>' : '') +
      '<li>🔑 القرائن اللي بتفرق: ' + keys.join(' · ') + '</li>' +
      (ok ? '<li>' + (s.ward === c.ch ? '✓ ' : '✗ ') + 'القسم: ' + (s.ward === c.ch ? esc(w.full) : 'الصح ' + esc(w.full)) + (dx.team && s.wardBy ? ' (اختاره ' + esc(s.wardBy) + ')' : '') + '</li>' : '') +
      '</ul><p class="hm-sl">من الشرائح: ' + slHtml(c.sl) + '</p></section>' +
      (ok && s.ward === c.ch && DXTX[c.id] ? '<div class="hm-home">🛏️ وصل على سرير بـ' + esc(w.full) + '. ' + (st.dxTx[c.id] === 1 ? 'راجعت علاجه قبل، وبتقدر تعيد.' : 'راجع علاجه إنت (+10).') + '</div>' : '') +
      '<div class="hm-row c">' + (ok && s.ward === c.ch && DXTX[c.id] ? '<button type="button" class="hm-btn main" data-act="dxtreat">🛏️ راجع علاجه</button>' : '') +
      '<button type="button" class="hm-btn' + (ok && s.ward === c.ch && DXTX[c.id] ? '' : ' main') + '" data-act="dxnew">🔎 حالة جديدة</button>' + lessonBtn(c.ch, c.sl, null) + (dx.team ? '<button type="button" class="hm-btn" data-act="dxleave">اطلع من الفريق</button>' : '') + '<button type="button" class="hm-btn" data-act="map">🏥 الخريطة</button></div>';
  }
  /* the diagnosed patient on a bed of the ward he was sent to (2026-12-08): the ward's own patient screen, alone on each phone */
  function dxTreat() {
    var c = dx && dxCase(dx.s), tx = c && DXTX[c.id];
    if (!tx) return;
    var w = BY[c.ch], v = dxVit(c, dx.s);
    var p = { id: c.id, ch: c.ch, av: c.av, who: c.who, story: c.story, test: 'التشخيص: ' + c.o[c.c], vit: v, age: c.age,
      ask: tx.ask, need: tx.need || 1, cart: tx.cart, dose: tx.dose, good: tx.good, sl: tx.sl, wait: tx.wait || 'بعد شوي', note: c.note };
    var vit = clone(v);
    if (vit.hr == null) vit.hr = normOf('hr', c.age);
    cur = { p: p, s: p, fu: false, chosen: [], code: false, left: CB_T, step: 'pick', age: c.age, vit: vit, cart: shuffle(tx.cart), retry: null, dxTx: true };
    view = { v: 'pt', ch: c.ch, dx: 1 };
    beep('pick');
    drawPatient();
    void w;
  }
  function dxAward(c, s) {
    // every member's own phone keeps its own score, once per case
    var key = (dx.team ? dx.room.id : 'solo') + ':' + s.n + ':' + c.id;
    st.dxAw = Array.isArray(st.dxAw) ? st.dxAw : [];
    if (st.dxAw.indexOf(key) >= 0) return;
    st.dxAw.push(key); st.dxAw = st.dxAw.slice(-60);
    var ok = s.wrong.length < 2, before = totalStars(), p = dxPoints(s, c, true);
    st.rep += p; st.n++;
    if (ok) { st.dx[c.id] = 1; mission('treat'); } else if (st.dx[c.id] == null) st.dx[c.id] = 0;
    save();
    beep(ok ? 'win' : 'bad');
    if (totalStars() > before) WARDS.filter(function (w) { return w.stars > before && w.stars <= totalStars(); }).forEach(function (w) { toastQ.push('🔓 انفتح ' + w.full); });
    flushToasts();
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    var t = e.target.closest('button');
    if (!t || !root || !root.contains(t) || t.disabled) return;
    erUnlock();   // a tap: from now on the ER voices may start by themselves
    if (TX && TX.click(t)) return;
    if (Y5 && Y5.click(t)) return;
    if (t.classList.contains('hm-drug')) { if (Date.now() - suppress < 450) return; return toggleDrug(t.dataset.drug); }
    if (t.dataset.room) return goRoom(t.dataset.room);
    if (t.dataset.bed) return openBed(t.dataset.bed);
    if (t.dataset.un) return toggleDrug(t.dataset.un);
    if (t.dataset.dose != null) return pickDose(+t.dataset.dose);
    if (t.dataset.rx != null && er) return erTap(t.dataset.rx);
    if (t.dataset.askq && er) return erAsk(t.dataset.askq);
    if (t.dataset.say != null && er) return erSay(+t.dataset.say);
    if (dx && t.dataset.test != null) { var ti = +t.dataset.test; return act(function (s) { if (s.phase !== 'case' || s.tests[ti] != null) return null; s.tests[ti] = dx.me; beep('pick'); return s; }); }
    if (dx && t.dataset.cross != null) { var ci = +t.dataset.cross; return act(function (s) { if (s.cross.indexOf(ci) < 0) s.cross.push(ci); Object.keys(s.votes).forEach(function (n) { if (s.votes[n] === ci) delete s.votes[n]; }); return s; }); }
    if (dx && t.dataset.uncross != null) { var ui = +t.dataset.uncross; return act(function (s) { s.cross = s.cross.filter(function (k) { return k !== ui; }); return s; }); }
    if (dx && t.dataset.vote != null) {
      var vi = +t.dataset.vote, before = dx.s.wrong.length;
      act(function (s) { return vote(s, dx.me, vi); });
      if (dx.s.wrong.length > before) { beep('alarm'); toastQ.push('❌ مش هاد. المريض تدهور'); flushToasts(); } else if (dx.s.phase === 'route') beep('ok');
      return;
    }
    if (dx && t.dataset.route) { var rw = t.dataset.route; return act(function (s) { if (s.phase !== 'route') return null; s.ward = rw; s.wardBy = dx.me; s.phase = 'done'; return s; }); }
    var a = t.dataset.act;
    if (a === 'exit') return root._close();
    if (a === 'snd') { st.snd = st.snd ? 0 : 1; save(); t.textContent = st.snd ? '🔊' : '🔇'; t.setAttribute('aria-pressed', String(!!st.snd)); return; }
    if (a === 'monsnd') { st.mon = st.mon ? 0 : 1; save(); t.textContent = st.mon ? '🔔' : '🔕'; t.setAttribute('aria-pressed', String(!!st.mon)); return; }
    if (a === 'map') { stopEr(); stopPoll(); er = null; cur = null; return drawMap(); }
    if (a === 'dxsolo') return dxSolo();
    if (a === 'dxcreate') return dxCreate();
    if (a === 'dxjoin') return dxJoin();
    if (a === 'dxleave') return dxLeave();
    if (a === 'dxnew') { var n0 = dx && dx.s ? dx.s.n || 0 : 0; return act(function (s) { return (s.n || 0) !== n0 ? null : freshCase(s); }); }
    if (a === 'testopen') { st.testOpen = st.testOpen ? 0 : 1; save(); return drawMap(); }
    if (a === 'signin') { if (net() && net().signIn) net().signIn(); return; }
    if (a === 'ward') { cur = null; return drawWard(view.ch || lastRoom); }
    if (a === 'give') return give(false);
    if (a === 'lesson') return openLesson(t.dataset.ch, t.dataset.sl, (t.dataset.w || '').split('|').filter(Boolean), t.dataset.les || '');
    if (a === 'sheetclose') return closeSheet();
    if (a === 'lessonfull') { if (opts && opts.go) opts.go('/pharmacotherapy?lesson=' + encodeURIComponent(t.dataset.ch) + '&sec=' + encodeURIComponent(t.dataset.n) + '&from=hosp'); return; }
    if (a === 'dxtreat') return dxTreat();
    if (a === 'dxback') { cur = null; clearTimers(); if (dx) { if (dx.team) startPoll(); return dxDraw(); } return dxHome(); }
    if (a === 'er') return erStart();
    if (a === 'ernext') return erNext();
    if (a === 'ercall' && er) return erCall();
    if (a === 'ersay' && er) return erVoicePlay(er.qs[er.i].id);
    if (a === 'skip') {
      wardPids(view.ch).forEach(function (p) { if (st.fu[p.id] != null && st.fu[p.id] > st.n) st.fu[p.id] = st.n; });
      save(); return drawWard(view.ch);
    }
    if (a === 'newround') {
      var old = st.round[view.ch] || [];
      wardPids(view.ch).forEach(function (p) { delete st.rnd[p.id]; delete st.rnd[p.id + '.fu']; delete st.fu[p.id]; delete st.re[p.id]; delete st.re[p.id + '.fu']; });
      st.round[view.ch] = pickRound(view.ch, old);
      save(); beep('pick'); return drawWard(view.ch);
    }
  }
  /* one level up: patient → ward → map → close */
  function up() {
    if (!view) return false;
    if (closeSheet()) return true;
    if (TX && (view.v === 'tox' || view.v === 'txcase' || view.v === 'txmass')) return TX.up(view.v);
    if (Y5 && (view.v === 'y5' || view.v === 'y5case')) return Y5.up(view);
    if (view.v === 'pt' && view.dx) { if (cur && cur.step === 'lapse') return true; cur = null; clearTimers(); if (dx) dxDraw(); else dxHome(); return true; }
    if (view.v === 'pt') { if (cur && cur.step === 'lapse') return true; cur = null; clearTimers(); drawWard(view.ch); return true; }
    if (view.v === 'ward' || view.v === 'er' || view.v === 'dx') { stopEr(); stopPoll(); er = null; drawMap(); return true; }
    return false;
  }
  function onPop() {
    if (!root || location.hash === '#hosp') return;
    if (up()) history.pushState(null, '', '#hosp'); else root._close();
  }

  function open(o) {
    opts = o || {};
    if (!document.getElementById('hm-css')) { var s = document.createElement('style'); s.id = 'hm-css'; s.textContent = CSS; document.head.appendChild(s); }
    load();
    ensureDay();
    if (root) root.remove();
    root = document.createElement('div');
    root.className = 'hm'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'مستشفى البطة'); root.tabIndex = -1;
    document.body.appendChild(root); document.body.style.overflow = 'hidden';
    root._close = function () { close(); if (opts.onClose) opts.onClose(); };
    root.addEventListener('click', onClick);
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', onMove, { passive: false });
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onUp);
    onKeyFn = function (e) { if (e.key === 'Escape') { if (!up()) root._close(); } };
    window.addEventListener('keydown', onKeyFn);
    window.addEventListener('popstate', onPop);
    if (location.hash !== '#hosp') history.pushState(null, '', '#hosp');
    var want = '';
    try { want = new URLSearchParams(location.search).get('ward') || ''; } catch (e) { /* old browsers: the map */ }
    if (want === 'tox' && TX && isOpenWard('tox')) { lastRoom = want; TX.enter(); }
    else if (Y5 && Y5.has(want) && isOpenWard(want)) { lastRoom = want; Y5.enter(want); }
    else if (want && BY[want] && want !== 'dx' && want !== 'tox' && !(Y5 && Y5.has(want)) && isOpenWard(want)) { lastRoom = want; drawWard(want); }
    else { drawMap(); if (want && BY[want] && want !== 'dx') { toastQ.push('🔒 ' + BY[want].full + ' بيفتح لما يصير معك ' + BY[want].stars + ' ⭐ (معك ' + totalStars() + ')'); flushToasts(); } }
    root.focus({ preventScroll: true });
  }
  function close() {
    if (!root) return;
    ecgs.forEach(function (x) { x.destroy(); }); ecgs = [];
    stopEcg(); stopEr(); stopPoll(); clearTimers();
    window.removeEventListener('keydown', onKeyFn);
    window.removeEventListener('popstate', onPop);
    if (location.hash === '#hosp') history.replaceState(null, '', location.pathname + location.search);
    root.remove(); root = null; er = null; cur = null; view = null;
    document.body.style.overflow = '';
    // leaving: «لوحة الأدمن» gets the new progress (src/lib/leaderboard.js reads pd_hosp)
    try { window.dispatchEvent(new Event('pd:lb-send')); } catch (e) { /* old browsers */ }
  }
  window.pdMini = window.pdMini || {};
  window.pdMini.hospital = { open: open, close: close };
})();
