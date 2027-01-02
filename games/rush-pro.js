/* «الصيدلي الجامد» + «الصيدلي المتمرس» — the two expert modes of «الصيدلية مزحومة» (2026-11-20).
   Trade names from Egypt 🇪🇬 and the West Bank 🇵🇸 (PD_PRO). Three kinds of patient: a prescription with trade names, a prescription whose drug
   is out of stock (pick its substitute: same active and strength), and a patient with no prescription who says a complaint.
   A wrong box is a wrong sale: it costs a heart and shows at the end of the day.
   «المتمرس» (master): same day, only drugs with a verified dose (PD_PRO.dose); after the right box the patient asks «كيف بستعمله؟»
   and you pick the right dose of 3 (+5 ₪, or a heart lost and the right dose listed at day end). Also draws the mode picker.
   2026-11-28: three more orders in «الجامد» from the drug guide's trade names (PD_RUSH_GUIDE, rush-guide-data.js), which have no
   strengths, so they only ask what the guide can answer: a generic name → any of its brands, the 🇵🇸 Palestinian-made brand of an
   active, and a syrup/drops for a child. The strength-exact orders above are unchanged. */
(function () {
  'use strict';
  var css = `
.pdr-modes{display:flex;flex-direction:column;gap:10px}
.pdr-mode{display:flex;align-items:center;gap:12px;padding:16px;border-radius:22px;text-align:right;color:inherit;border:1.5px solid rgba(255,255,255,.14);background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.03))}
html.pd-light .pdr-mode{background:#fff;border-color:rgba(11,42,28,.12)}
.pdr-mode .ic{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;font-size:30px;flex:none;background:rgba(56,189,248,.15)}
.pdr-mode.pro{border-color:rgba(251,146,60,.5);background:linear-gradient(160deg,rgba(251,146,60,.18),rgba(239,68,68,.06))}
html.pd-light .pdr-mode.pro{background:linear-gradient(160deg,#FFF7ED,#fff);border-color:#fdba74}
.pdr-mode.pro .ic{background:rgba(251,146,60,.2)}
.pdr-mode.mst{border-color:rgba(167,139,250,.55);background:linear-gradient(160deg,rgba(167,139,250,.2),rgba(56,189,248,.06))}
html.pd-light .pdr-mode.mst{background:linear-gradient(160deg,#F5F3FF,#fff);border-color:#c4b5fd}
.pdr-mode.mst .ic{background:rgba(167,139,250,.22)}
.pdr-mode b{display:block;font-size:16px}.pdr-mode small{display:block;font-size:12.5px;opacity:.7;line-height:1.6;margin-top:2px}
.pdr-modal{position:fixed;inset:0;z-index:5;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.55);backdrop-filter:blur(4px);animation:pdrFade .2s}
.pdr-modal>div{max-width:400px;width:100%;padding:20px;border-radius:24px;background:#0f1d16;border:1px solid rgba(251,146,60,.4);display:flex;flex-direction:column;gap:10px;animation:pdrPop .3s cubic-bezier(.3,1.5,.4,1)}
.pdr-modal.mst>div{border-color:rgba(167,139,250,.5)}
html.pd-light .pdr-modal>div{background:#fff}
.pdr-modal h3{margin:0;font-size:19px;text-align:center}
.pdr-opt{padding:12px 14px;border-radius:16px;text-align:right;color:inherit;font:inherit;font-size:14px;line-height:1.6;border:1.5px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06)}
html.pd-light .pdr-opt{background:#f8fafc;border-color:rgba(11,42,28,.14)}
.pdr-opt.ok{border-color:#34d399;background:rgba(52,211,153,.2)}.pdr-opt.no{border-color:#fb7185;background:rgba(251,113,133,.2)}
@keyframes pdrFade{from{opacity:0}}
.pdr-go.pro{background:linear-gradient(135deg,#fb923c,#ef4444);color:#fff;box-shadow:0 10px 24px -10px rgba(239,68,68,.8)}
.pdr-go.mst{background:linear-gradient(135deg,#8b5cf6,#0ea5e9);color:#fff;box-shadow:0 10px 24px -10px rgba(139,92,246,.8)}`;
  var D, R, M, B, by = {}, grp = {};
  // the drug guide's brands (no strengths): GB[name] = {g: active, c: class, f: [forms], o: origin}; ACT[active] = [names]; CLS[class] = [names]
  var G, GB = {}, ACT = {}, CLS = {}, GEN = [], PSA = [];
  var LIQ = /^(Syrup|Suspension|Oral drops)$/;
  var FORM_AR = { 'Tablet': 'أقراص', 'Capsule': 'كبسولات', 'Syrup': 'شراب', 'Suspension': 'معلّق', 'Oral drops': 'نقط بالفم', 'Suppository': 'تحاميل',
    'Effervescent': 'فوار', 'Sachet/granules': 'ظروف', 'Chewable tablet': 'أقراص مضغ', 'Cream': 'كريم', 'Gel': 'جل', 'Drops': 'نقط' };
  // children's orders: ages within every listed active's labelled children's age (fever: from 3 months; these antihistamines: from 2 years)
  var KIDS = [
    { say: 'ابني عمره 4 سنين وعنده حرارة، بدي إشي يشربه', acts: ['Paracetamol', 'Ibuprofen'], why: 'خافض حرارة بشكل شراب أو نقط للأطفال' },
    { say: 'بنتي عمرها 5 سنين وعندها حساسية وعطس، بدي شراب', acts: ['Loratadine', 'Desloratadine', 'Cetirizine'], why: 'مضاد هيستامين بشكل شراب أو نقط للأطفال' },
  ];
  var ISO = function (t) { return '\u2068' + t + '\u2069'; };   // keeps an English name in place inside an Arabic line
  function guideIndex() {
    G = window.PD_RUSH_GUIDE; if (!G || GEN.length) return;
    G.a.forEach(function (a) {
      a[2].forEach(function (b) {
        if (by[b[0]]) return;   // a PD_PRO name wins (it has its strength)
        GB[b[0]] = { g: a[0], c: a[1], f: b[1] ? b[1].split('|') : [], o: b[2] };
        (ACT[a[0]] = ACT[a[0]] || []).push(b[0]); (CLS[a[1]] = CLS[a[1]] || []).push(b[0]);
      });
    });
    GEN = Object.keys(ACT).filter(function (a) { return ACT[a].length >= 2 && CLS[GB[ACT[a][0]].c].length >= ACT[a].length + 6; });
    PSA = Object.keys(ACT).filter(function (a) {
      var o = ACT[a].map(function (n) { return GB[n].o; });
      return o.some(function (x) { return x && x[0] === 'p'; }) && o.some(function (x) { return x === 'f'; });
    });
    KIDS = KIDS.filter(function (k) {
      k.fit = []; k.trap = [];
      k.acts.forEach(function (a) { (ACT[a] || []).forEach(function (n) { var f = GB[n].f; if (!f.length) return; (f.some(function (x) { return LIQ.test(x); }) ? k.fit : k.trap).push(n); }); });
      return k.fit.length && k.trap.length;
    });
  }
  function formsAr(n) { return GB[n].f.map(function (x) { return FORM_AR[x] || x; }).join('، ') || 'غير مذكور'; }
  // fill a guide shelf to 8 with brands of other actives (same class first): never one of the order's own actives,
  // so nothing added can be secretly right (e.g. a paracetamol brand with no form listed in a syrup order)
  function fillGuide(shelf, right, acts) {
    var cls = CLS[GB[shelf[0]].c] || [], all = Object.keys(GB), tries = 0;
    while (shelf.length < 8 && tries++ < 400) {
      var n = tries < 200 ? rnd(cls) : rnd(all);
      if (shelf.indexOf(n) < 0 && right.indexOf(n) < 0 && acts.indexOf(GB[n].g) < 0) shelf.push(n);
    }
    return mix(shelf);
  }
  function guideRx(o) {
    var r = Math.random();
    if (r < 0.4 && GEN.length) {   // «Omeprazole، أي ماركة»: any brand of that active
      var a = rnd(GEN), fit = ACT[a], sh = [rnd(fit)];
      if (Math.random() < 0.35) { var b2 = rnd(fit); if (sh.indexOf(b2) < 0) sh.push(b2); }
      o.kind = 'gen'; o.act = a; o.say = 'معي وصفة فيها ' + ISO(a) + '، أعطيني أي ماركة متوفرة';
      o.shelf = fillGuide(sh, fit, [a]);
      o.okWhy = o.shelf.filter(function (n) { return fit.indexOf(n) >= 0; }).join(' و') + ' = ' + a;
      o.t = 13; o.pay = 7;
    } else if (r < 0.7 && PSA.length) {   // the Palestinian-made one
      var p = rnd(PSA), ps = ACT[p].filter(function (n) { return GB[n].o[0] === 'p'; }), fo = mix(ACT[p].filter(function (n) { return GB[n].o === 'f'; }));
      var pick = rnd(ps);
      o.kind = 'ps'; o.act = p; o.say = 'بدي ' + ISO(p) + '، بس صناعة فلسطينية 🇵🇸';
      o.shelf = fillGuide([pick].concat(fo.slice(0, 4)), ps, [p]);
      o.okWhy = o.shelf.filter(function (n) { return ps.indexOf(n) >= 0; }).map(function (n) { return n + ' من ' + G.mk[+GB[n].o[1]]; }).join('، ');
      fit = ps; o.t = 14; o.pay = 8;
    } else if (KIDS.length) {   // a child: the brand must come as syrup or drops
      var k = rnd(KIDS), good = rnd(k.fit), tr = mix(k.trap.slice()).slice(0, 3);
      o.kind = 'kid'; o.say = k.say; o.acts = k.acts; fit = k.fit;
      o.shelf = fillGuide([good].concat(tr), k.fit, k.acts);
      o.okWhy = k.why + ': ' + o.shelf.filter(function (n) { return k.fit.indexOf(n) >= 0; }).map(function (n) { return n + ' (' + GB[n].g + ')'; }).join('، ');
      o.t = 14; o.pay = 8;
    } else return false;
    o.items = []; o.slots = [fit]; o.src = '/?tab=drugs';
    return true;
  }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mix(a) { return a.sort(function () { return Math.random() - 0.5; }); }
  function esc(s) { return String(s).replace(/[&<>\"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dosed(k) { return !M || !!(D.dose && D.dose[k]); }
  function init(rush, mode) {
    D = window.PD_PRO; R = rush;
    if (!D) return null;
    M = mode === 'master' && !!D.dose;
    if (!Object.keys(by).length) D.b.forEach(function (b) { by[b[0]] = b; (grp[b[1]] = grp[b[1]] || []).push(b[0]); });
    B = D.b.filter(function (b) { return dosed(b[1]); });
    api.name = M ? '🎓 الصيدلي المتمرس' : '🔥 الصيدلي الجامد';
    api.day = M ? '🎓 يوم «الصيدلي المتمرس»' : '🔥 يوم «الصيدلي الجامد»';
    return api;
  }
  function gen(n) { return D.g[by[n][1]]; }
  // fill the shelf to 8: look-alike names first, never another brand of a group the patient needs
  function fill(shelf, slots, avoid) {
    var bad = {}; slots.forEach(function (a) { a.forEach(function (n) { bad[by[n][1]] = 1; }); });
    var ok = function (n) { return shelf.indexOf(n) < 0 && n !== avoid && !bad[by[n][1]]; };
    D.trap.forEach(function (t) { if (t.some(function (n) { return shelf.indexOf(n) >= 0 || n === avoid; })) t.forEach(function (n) { if (shelf.length < 8 && by[n] && ok(n) && Math.random() < 0.8) shelf.push(n); }); });
    while (shelf.length < 8) { var n = rnd(D.b)[0]; if (ok(n)) shelf.push(n); }
    return mix(shelf);
  }
  function newRx() {
    var r = Math.random(), o = { name: rnd(R.names), face: rnd(R.faces), note: '', err: null };
    // «الجامد» only (the master mode needs doses, the guide has none): about 1 patient in 3 brings one of the guide orders
    if (!M && window.PD_RUSH_GUIDE) { guideIndex(); if (r < 0.32 && guideRx(o)) { if (R.who) R.who(o); return o; } r = Math.random(); }
    var many = Object.keys(grp).filter(function (k) { return grp[k].length > 1 && dosed(k); });
    var sys = D.sy.map(function (s) { var fit = []; s[1].forEach(function (k) { if (dosed(k)) fit = fit.concat(grp[k] || []); }); return [s, fit]; }).filter(function (x) { return x[1].length; });
    if (r < 0.38) {   // a prescription, everything in stock
      var a = rnd(B)[0], b; o.items = [a];
      if (Math.random() < 0.45) { do { b = rnd(B)[0]; } while (by[b][1] === by[a][1]); o.items.push(b); }
      o.slots = o.items.map(function (n) { return [n]; }); o.t = o.items.length > 1 ? 17 : 12; o.pay = 6;
      o.shelf = fill(o.items.slice(), o.slots);
    } else if (r < 0.66 && many.length) {   // out of stock: the substitute is on the shelf
      var g = rnd(many), x = rnd(grp[g]), alt = grp[g].filter(function (n) { return n !== x; });
      o.items = [x]; o.slots = [alt]; o.sub = x; o.t = 15; o.pay = 7;
      o.shelf = fill([rnd(alt)], o.slots, x);
      o.okWhy = x + ' مش موجود، والبديل من نفس المادة (' + D.g[g] + ')';
    } else {   // no prescription: a complaint
      var pk = rnd(sys), s = pk[0], fit = pk[1];
      o.say = s[0]; o.items = []; o.slots = [fit]; o.t = 14; o.pay = 8; o.okWhy = s[2]; o.src = D.src[s[3]];
      var sh = [rnd(fit)]; if (Math.random() < 0.4) { var f2 = rnd(fit); if (sh.indexOf(f2) < 0) sh.push(f2); }
      o.shelf = fill(sh, o.slots);
    }
    if (M) o.t += 4;
    if (R.who) R.who(o);   // the face and name fit what the patient says (rush-data.js)
    return o;
  }
  // what went wrong when a wrong box is tapped
  function why(d, rx) {
    var k = 0; while (rx.got[k]) k++;
    if (rx.kind && GB[d]) {
      if (rx.kind === 'kid' && rx.acts.indexOf(GB[d].g) < 0) return 'بعت ' + d + ' وهو ' + GB[d].g + '، مش من الأدوية المناسبة. المناسب: ' + rx.okWhy;
      if (GB[d].g !== rx.act && rx.kind !== 'kid') return 'بعت ' + d + ' وهو ' + GB[d].g + '، مش ' + rx.act + '. المناسب: ' + rx.okWhy;
      if (rx.kind === 'ps') return d + ' من نفس المادة بس مش صناعة فلسطينية. الفلسطيني: ' + rx.okWhy;
      if (rx.kind === 'kid') return d + ' (' + GB[d].g + ') بالدليل بيجي ' + formsAr(d) + '، مش شراب ولا نقط. المناسب: ' + rx.okWhy;
    }
    if (rx.say) return 'بعت ' + d + ' (' + gen(d) + ') لمريض قال «' + rx.say + '». المناسب: ' + rx.okWhy;
    var want = rx.items[k];
    if (rx.sub) return want + ' مش موجود، وبديله لازم يكون نفس المادة (' + gen(want) + ')، بس ' + d + ' هو ' + gen(d);
    return 'بعت ' + d + ' (' + gen(d) + ') بدل ' + want + ' (' + gen(want) + ')';
  }
  function hint(rx) {
    if (rx.kind) return 'دوّر على: ' + rx.okWhy;
    if (rx.say) return 'دوّر على: ' + rx.okWhy;
    return rx.items.map(function (n) { return n + ' = ' + gen(n); }).join(' · ');
  }
  function flag(n) { return by[n] ? (by[n][2] === 'eg' ? '🇪🇬 مصر' : '🇵🇸 الضفة') : (GB[n] ? '📖 الدليل' : ''); }
  // what the 🔍 lens shows for a guide brand (rush-extra.js)
  function info(n) { return GB[n] ? GB[n].g + ' · ' + formsAr(n) : ''; }
  // «المتمرس»: after the right box, the patient asks how to use one of the drugs. Returns false when there is nothing to ask.
  function askDose(root, rx, cb) {
    if (!M) return false;
    var can = rx.got.filter(function (n) { return n && D.dose[by[n][1]]; });
    if (!can.length) return false;
    var n = rnd(can), dd = D.dose[by[n][1]], seen = {}, opts = [dd[0]];
    seen[dd[0]] = 1;
    var pickFrom = function (list) { mix(list).forEach(function (k) { var e = D.dose[k]; if (opts.length < 3 && !seen[e[0]] && e[2] !== dd[2] && !e[4] && !(dd[5] && dd[5].indexOf(e[2]) >= 0)) { seen[e[0]] = 1; opts.push(e[0]); } }); };
    var keys = Object.keys(D.dose);
    pickFrom(keys.filter(function (k) { return D.dose[k][1] === dd[1]; }));
    if (opts.length < 3) pickFrom(keys.filter(function (k) { return D.dose[k][1] === 'o'; }));
    mix(opts);
    var m = document.createElement('div'); m.className = 'pdr-modal mst';
    m.innerHTML = '<div role="alertdialog" aria-label="الجرعة"><div style="font-size:36px;text-align:center">' + rx.face + '</div>'
      + '<h3>«طيب يا دكتور، كيف بستعمل <span dir="ltr">' + esc(n) + '</span>؟»</h3>'
      + '<p style="text-align:center;opacity:.7;font-size:13px;margin:0">' + esc(gen(n)) + ' · احكيله الجرعة الصح</p>'
      + opts.map(function (t, i) { return '<button class="pdr-opt" data-o="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    root.appendChild(m);
    m.querySelectorAll('[data-o]').forEach(function (b) {
      b.onclick = function () {
        if (m.dataset.done) return; m.dataset.done = 1;
        var ok = opts[+b.getAttribute('data-o')] === dd[0];
        b.classList.add(ok ? 'ok' : 'no');
        if (!ok) m.querySelectorAll('[data-o]').forEach(function (x) { if (opts[+x.getAttribute('data-o')] === dd[0]) x.classList.add('ok'); });
        setTimeout(function () { m.remove(); cb(ok, 'الجرعة الصح لـ ' + n + ' (' + gen(n) + '): ' + dd[0], dd[3]); }, ok ? 500 : 1300);
      };
    });
    return true;
  }
  function modal(root, cls, icon, title, body, btn, go) {
    var m = document.createElement('div'); m.className = 'pdr-modal ' + cls;
    m.innerHTML = '<div role="alertdialog" aria-label="' + title + '"><div style="font-size:40px;text-align:center">' + icon + '</div><h3>' + title + '</h3>' + body
      + '<button class="pdr-go ' + cls + '" data-ok>' + btn + '</button><button class="pdr-gh" data-no>رجوع</button></div>';
    root.appendChild(m);
    m.querySelector('[data-no]').onclick = function () { m.remove(); };
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    m.querySelector('[data-ok]').onclick = function () { m.remove(); go(); };
  }
  // the three modes after «افتح الصيدلية»
  function choose(root, top, go, back) {
    if (!document.getElementById('pdrp-css')) { var st = document.createElement('style'); st.id = 'pdrp-css'; document.head.appendChild(st); }
    document.getElementById('pdrp-css').textContent = css;
    root.innerHTML = '<div class="pdr-in">' + top('اختار نوع اليوم') + '<div class="pdr-modes">'
      + '<button class="pdr-mode" data-m="normal"><span class="ic">💊</span><span><b>الصيدلية العادية</b><small>روشتات بالأسماء العلمية · 7 لـ 15 ثانية لكل مريض</small></span></button>'
      + '<button class="pdr-mode pro" data-m="pro"><span class="ic">🔥</span><span><b>الصيدلي الجامد</b><small>أسماء تجارية من مصر والضفة · روشتات وأعراض وبدائل</small></span></button>'
      + '<button class="pdr-mode mst" data-m="master"><span class="ic">🎓</span><span><b>الصيدلي المتمرس</b><small>زي الجامد، وبعد ما تعطي الدوا بتحكي للمريض الجرعة المناسبة</small></span></button>'
      + '</div><button class="pdr-gh" data-back>رجوع</button></div>';
    root.querySelector('[data-x]').onclick = back; root.querySelector('[data-back]').onclick = back;
    root.querySelector('[data-m="normal"]').onclick = function () { go('normal'); };
    root.querySelector('[data-m="pro"]').onclick = function () {
      modal(root, 'pro', '🔥', 'الصيدلي الجامد', '<p>هاد القسم للي <b>بيعرف الأسماء التجارية</b> للأدوية الموجودة بصيدليات مصر 🇪🇬 والضفة 🇵🇸.</p>'
        + '<p>• روشتات بأسماء تجارية بدل العلمية<br>• مريض بيجي بدون روشتة وبيحكيلك شو فيه<br>• دوا مش موجود؟ دوّر على بديله من نفس المادة</p>'
        + '<p>الوقت أطول شوي، بس البيع الغلط بيكلّفك قلب، وكل أخطاء البيع بتطلعلك آخر اليوم.</p>', 'يلا، أنا قدها 💪', function () { go('pro'); });
    };
    root.querySelector('[data-m="master"]').onclick = function () {
      modal(root, 'mst', '🎓', 'الصيدلي المتمرس', '<p>نفس <b>الصيدلي الجامد</b> (أسماء تجارية، أعراض، بدائل)، وفوقها خطوة كمان:</p>'
        + '<p>• بعد ما تعطي الدوا الصح، المريض بيسألك: <b>«كيف بستعمله؟»</b><br>• بتختار الجرعة الصح من 3 خيارات<br>• الجرعة الصح = +5 ₪، والغلط بيكلّفك قلب</p>'
        + '<p>كل الجرعات من مراجع موثوقة، والغلطات بتطلعلك آخر اليوم مع الجرعة الصح.</p>', 'يلا، أنا متمرس 🎓', function () { go('master'); });
    };
  }
  var api = { newRx: newRx, why: why, hint: hint, flag: flag, info: info, askDose: askDose, name: '', day: '' };
  window.pdRushPro = { init: init, choose: choose };
})();
