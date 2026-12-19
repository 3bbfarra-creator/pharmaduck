/* «الصيدلية مزحومة» — PharmaDuck pharmacy rush (2026-11-19).
   A 5-minute work day. Each patient brings a prescription with 1-3 items: tap them on the shelf (7 s for one, 11 s for two, 15 s for three),
   The first time it opens, the student names the pharmacy («صيدلية …» on top; the sign style is bought in the shop).
   Or press «ارفض» when something is wrong (allergy, pregnancy, a child, an interaction, ACEI + ARB). Money (₪) goes to the shop (rush-shop.js).
   Data: PD_DDI (pairs) + PD_RUSH (rules). Saves: localStorage pd_rush. Works offline (cached by sw.js).
   Expert modes (rush-pro.js): «الصيدلي الجامد» (trade names) and «الصيدلي المتمرس» (master, asks the dose). */
(function () {
  'use strict';
  var KEY = 'pd_rush', DAY = 300;
  var css = window.PD_RUSH_CSS || '';
  var COLORS = ['#f472b6', '#60a5fa', '#facc15', '#34d399'];
  function el(t, c) { var e = document.createElement(t); if (c) e.className = c; return e; }
  function esc(s) { return String(s).replace(/[&<>\"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function load() { var d = { w: 0, day: 1, best: 0, up: {}, own: {}, look: { theme: '' } }; try { var v = JSON.parse(localStorage.getItem(KEY)); if (v) { d = v; d.up = d.up || {}; d.own = d.own || {}; d.look = d.look || {}; } } catch (e) {} return d; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var R, X, S, root, opts, tick, t0, dayLeft, rx, pat, patMax, hearts, earned, served, caught, mistakes, toast, shelf, usedHelp, usedBook, over, mode;
  var P = null, introDone = false;
  var ar = function (n) { return (X.ar[n] || R.ar[n] || ''); };
  var BETA = /cillin|clav|Sulbactam|Tazobactam|Ceph|Cef/i;
  var NOSOLO = /^(Clavulanate|Sulbactam|Tazobactam|Formoterol|Salmeterol)$/;   // only given with their partner (a LABA alone is not for asthma)
  function pool() { if (!pool.c) { var s = {}; X.p.forEach(function (p) { s[p[0]] = 1; s[p[1]] = 1; }); Object.keys(R.ar).forEach(function (k) { s[k] = 1; }); pool.c = Object.keys(s).filter(function (d) { return !NOSOLO.test(d); }); } return pool.c; }
  function maybeSkin(list) { if (list.length < 3 && Math.random() < 0.25) { var s = rnd(R.skin); if (list.indexOf(s) < 0) list.push(s); } return list; }
  // a new prescription: about a third have a mistake
  function newRx() {
    var r = Math.random(), o = { name: rnd(R.names), face: rnd(R.faces), note: '', err: null };
    if (r < 0.33) {
      if (Math.random() < 0.55) { var ru = rnd(R.rules); o.items = maybeSkin([rnd(ru.bad)]); o.note = ru.note; o.err = { why: ru.why, src: ru.src }; }
      else { var bad = X.p.filter(function (p) { return X.g[p[2]][0] > 0; }), p = rnd(bad), g = X.g[p[2]]; o.items = maybeSkin([p[0], p[1]]); o.err = { why: g[1], src: g[2] }; }
    } else if (r < 0.62) {
      var ok = Math.random();
      if (ok < 0.35) { var nk = rnd(Object.keys(R.ok)); o.items = [rnd(R.ok[nk][0])]; o.note = nk; o.okWhy = R.ok[nk][1]; }
      else if (ok < 0.55) { var d; do { d = rnd(pool()); } while (BETA.test(d)); o.items = [d]; o.note = R.rules[0].note; }
      else o.items = maybeSkin([rnd(pool())]);
    } else if (r < 0.88) { var good = X.p.filter(function (p) { return !X.g[p[2]][0]; }), q = rnd(good); o.items = maybeSkin([q[0], q[1]]); o.okWhy = X.g[q[2]][1]; }
    else { var t = rnd(R.triple); o.items = t[0].slice(); o.okWhy = t[1]; }
    if (R.who) R.who(o);   // the face and name fit what the patient says (rush-data.js, 2026-11-28)
    return o;
  }
  function nextPatient() {
    rx = P ? P.newRx() : newRx();
    if (!rx.slots) rx.slots = rx.items.map(function (n) { return [n]; });
    if (!rx.pay) rx.pay = 4;
    rx.got = [];
    if (!rx.t) rx.t = [7, 11, 15][rx.items.length - 1];
    patMax = rx.t + (S.up.chair || 0); pat = patMax;
    if (rx.shelf) shelf = rx.shelf;
    else { var s = rx.items.slice(), all = pool().concat(R.skin); while (s.length < 8) { var d = rnd(all); if (s.indexOf(d) < 0) s.push(d); } shelf = s.sort(function () { return Math.random() - 0.5; }); }
    render(true);
  }
  function open(o) {
    opts = o || {}; X = window.PD_DDI; R = window.PD_RUSH;
    if (!X || !X.p || !R) return;
    if (!document.getElementById('pdr-css')) { var s = el('style'); s.id = 'pdr-css'; s.textContent = css; document.head.appendChild(s); }
    if (root) root.remove();
    S = load();
    P = null; introDone = false;
    root = el('div', 'pdr'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'الصيدلية مزحومة');
    document.body.appendChild(root); document.body.style.overflow = 'hidden';
    if (S.look.sign && !S.look.name) S.look.name = S.look.sign;   // old saves
    if (S.look.name) home(); else nameIt();
  }
  function close() {
    clearInterval(tick); if (!root) return; root.remove(); root = null; document.body.style.overflow = '';
    // leaving (2026-12-12, owner: «تناقض بالوقت»): «لوحة الأدمن» gets the new day and money now, not only when the app goes
    // to the background, so its «لعب قبل…» is when the student stopped playing (src/lib/leaderboard.js reads pd_rush)
    try { window.dispatchEvent(new Event('pd:lb-send')); } catch (e) { /* old browsers */ }
  }
  function title() { return S.look.name ? 'صيدلية ' + S.look.name : 'الصيدلية مزحومة'; }
  function clean(v) { return v.replace(/^\s*صيدلية\s*/, '').trim().slice(0, 18); }
  // first visit: the student names the pharmacy
  function nameIt() {
    root.innerHTML = '<div class="pdr-in">' + top('💰 ' + S.w + ' ₪') + '<div class="pdr-card">' + duck() + '<div style="text-align:center;font-weight:700;font-size:18px">شو اسم صيدليتك؟</div>'
      + '<p style="text-align:center">الاسم بيطلع على اليافطة فوق الصيدلية، وبتقدر تغيّره من المتجر.</p>'
      + '<div class="pdr-sb s-plain" data-prev>صيدلية …</div><input class="pdr-name" data-name maxlength="26" placeholder="مثلاً: الشفاء" autocomplete="off">'
      + '<button class="pdr-go" data-ok disabled>افتح صيدليتي</button></div></div>';
    wire();
    var inp = root.querySelector('[data-name]'), ok = root.querySelector('[data-ok]'), pv = root.querySelector('[data-prev]');
    inp.oninput = function () { var v = clean(inp.value); pv.textContent = 'صيدلية ' + (v || '…'); ok.disabled = v.length < 2; };
    inp.onkeydown = function (e) { if (e.key === 'Enter' && !ok.disabled) ok.click(); };
    ok.onclick = function () { S.look.name = clean(inp.value); save(); home(); };
    setTimeout(function () { inp.focus(); }, 300);
  }
  function duck() { return '<div class="pdr-duck">🦆' + (S.look.cap ? '<i class="cap">🎓</i>' : '') + (S.look.glasses ? '<i class="gl">👓</i>' : '') + (S.look.coat ? '<i class="coat">🥼</i>' : '') + '</div>'; }
  function top(pill) {
    root.className = 'pdr' + (S.look.theme ? ' t-' + S.look.theme : '');
    return '<div class="pdr-top"><button class="pdr-x" data-x aria-label="رجوع"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><span class="pdr-t"><span class="pdr-sb s-' + (S.look.sign2 || 'plain') + '">' + esc(title()) + '</span></span><span class="pdr-pill">' + pill + '</span></div>';
  }
  function target() { return Math.min(200, 40 + S.day * 10); }
  function wire() {
    root.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { if (tick && !over) { end(); return; } close(); if (opts.onClose) opts.onClose(); }; });
    var g = root.querySelector('[data-go]'); if (g) g.onclick = start;
    var sh = root.querySelector('[data-shop]'); if (sh) sh.onclick = function () { if (window.pdRushShop) window.pdRushShop.open(root, S, save, home, top); };
  }
  function home() {
    clearInterval(tick); tick = null;
    root.innerHTML = '<div class="pdr-in">' + top('💰 ' + S.w + ' ₪') + '<div class="pdr-card">' + duck()
      + '<div style="text-align:center;font-weight:700">اليوم ' + S.day + ' · الهدف ' + target() + ' ₪</div>'
      + '<p>المرضى بيوصلوا ورا بعض لمدة 5 دقايق. اضغط الأدوية المكتوبة بالوصفة من الرف قبل ما يخلص صبر المريض.</p>'
      + '<p>إذا في غلط (حساسية، حمل، طفل، تداخل) اضغط <b>«ارفض»</b>. الفلوس بتروح للمتجر.</p>'
      + (S.best ? '<p style="opacity:.6;font-size:12.5px">أحسن يوم: ' + S.best + ' ₪</p>' : '')
      + '<button class="pdr-go" data-go>افتح الصيدلية</button><button class="pdr-gh" data-shop>🛒 المتجر</button></div></div>';
    wire();
    var g = root.querySelector('[data-go]'); if (g) g.onclick = choose;
  }
  function choose() {
    // every mode (normal, «الجامد», «المتمرس») plays the duck's opening clip first; the clip's caption names the day
    var go = function (m) {
      mode = m; P = m !== 'normal' && window.pdRushPro ? window.pdRushPro.init(R, m) : null;
      var day = P ? (P.day || (m === 'master' ? '🎓 يوم «الصيدلي المتمرس»' : '🔥 يوم «الصيدلي الجامد»')) : '';
      if (window.pdRushIntro) { try { window.pdRushIntro.play(root, { title: title(), sign: S.look.sign2 || 'plain', look: S.look, pro: day }, start); return; } catch (e) {} }
      start();
    };
    if (window.pdRushPro) window.pdRushPro.choose(root, top, go, home); else go('normal');
  }
  function start() { beginDay(); }
  function beginDay() {
    hearts = 3 + (S.up.heart || 0); earned = 0; served = 0; caught = 0; mistakes = []; toast = null; usedHelp = false; usedBook = false; over = false;
    dayLeft = DAY; t0 = Date.now();
    if (window.pdRushX) window.pdRushX.day(S);   // shop extras (rush-extra.js): reset today's uses
    clearInterval(tick);
    tick = setInterval(function () {
      var now = Date.now(), dt = (now - t0) / 1000; t0 = now;
      dayLeft -= dt; pat -= dt;
      if (dayLeft <= 0) { end(); return; }
      if (pat <= 0) { miss('المريض زهق وراح 😤 لازم تكون أسرع!'); return; }
      var b = root.querySelector('.pdr-pb i'); if (b) { var f = pat / patMax; b.style.width = f * 100 + '%'; b.style.background = f > 0.6 ? '#34d399' : f > 0.3 ? '#facc15' : '#fb7185'; }
      var c = root.querySelector('[data-clock]'), ct = Math.floor(dayLeft / 60) + ':' + ('0' + Math.floor(dayLeft % 60)).slice(-2);
      if (c && c.textContent !== ct) c.textContent = ct;   // digits only, once a second (the ⏱ stays, so no new emoji image 10 times a second)
    }, 100);
    nextPatient();
  }
  function flash(kind, text) { toast = { k: kind, t: text }; }
  function miss(text, err) {
    var shield = err && window.pdRushX && window.pdRushX.shield();   // 🛡️ تأمين البيع: first wrong sale of the day
    if (!shield) hearts--; if (err) mistakes.push({ items: rx.items, why: err.why, src: err.src });
    flash('b', text + (shield ? ' · 🛡️ التأمين حماك، ما خسرت قلب' : '')); if (navigator.vibrate) navigator.vibrate(80);
    if (hearts <= 0) { end(); return; }
    nextPatient();
  }
  function win(money, text) { earned += money; served++; flash('g', text); nextPatient(); }
  function pick(d, btn) {
    if (over) return;
    if (rx.got.indexOf(d) >= 0) { pat -= 1.5; btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); return; }
    var k = -1;
    for (var i = 0; i < rx.slots.length; i++) { if (!rx.got[i] && rx.slots[i].indexOf(d) >= 0) { k = i; break; } }
    if (k < 0) {
      if (P) { var w = P.why(d, rx); miss('❌ ' + w, { why: w, src: rx.src || '' }); }
      else { pat -= 1.5; btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); }
      return;
    }
    rx.got[k] = d;
    if (rx.got.filter(function (x) { return x; }).length >= rx.slots.length) {
      if (rx.err) { miss('⚠️ صرفت وصفة فيها غلط: ' + rx.err.why, rx.err); return; }
      var m = rx.slots.length * (rx.pay || 4) + Math.ceil(pat / patMax * 4);
      // «الصيدلي المتمرس»: the patient asks for the dose before paying
      if (P && P.askDose && !rx.asked) { rx.asked = 1; pat = Math.max(pat, Math.min(patMax, 10)); if (P.askDose(root, rx, function (ok, w, src) { if (over) return; if (ok) win(m + 5, 'تمام! +' + (m + 5) + ' ₪ · الجرعة صح 🎯'); else miss('❌ ' + w, { why: w, src: src }); })) return; }
      win(m, 'تمام! +' + m + ' ₪' + (rx.okWhy ? ' · ' + rx.okWhy : ''));
    } else render(false);
  }
  function reject() {
    if (over) return;
    if (rx.err) { caught++; win(12, 'برافو! رفضتها صح +12 ₪ · ' + rx.err.why); }
    else miss('الوصفة كانت سليمة، ما كان لازم ترفضها.' + (rx.okWhy ? ' ' + rx.okWhy : ''), { why: 'رفضت وصفة سليمة. ' + (rx.okWhy || ''), src: '' });
  }
  function render(walk) {
    var h = '<div class="pdr-in">' + top((P ? (P.name || '🔥 الصيدلي الجامد') + ' · ' : '') + '💰 ' + earned + ' / ' + target() + ' ₪')
      + '<div class="pdr-hud"><span class="pdr-pill">' + '❤️'.repeat(Math.max(0, hearts)) + '</span><span class="pdr-pill">⏱ <span data-clock></span></span><span class="pdr-pill">👥 ' + served + '</span></div>'
      + '<div class="pdr-card' + (walk ? ' pdr-walk' : '') + '"><div class="pdr-pt"><span class="pdr-av">' + rx.face + '</span><b style="flex:1">' + esc(rx.name) + '</b><span style="font-size:12px;opacity:.6">' + (P ? (rx.say ? '💬 عرض' : (rx.sub ? '🔄 بديل' : rx.items.length + ' دوا')) : (rx.items.length + ' دوا')) + '</span></div>'
      + '<div class="pdr-pb"><i style="width:' + pat / patMax * 100 + '%;background:#34d399"></i></div><div class="pdr-rx"><small>Rx</small>';
    if (P && rx.say) {
      h += '<div class="pdr-note">المريض: «' + esc(rx.say) + '»</div>';
    } else if (P && rx.sub) {
      h += '<div>' + esc(rx.sub) + ' <small style="opacity:.7">مش موجود — دوّر على البديل من نفس المادة</small></div>';
    } else {
      rx.items.forEach(function (d, k) { h += '<div class="' + (rx.got.indexOf(d) >= 0 ? 'done' : '') + '">' + (S.up.shelf ? '<span class="pdr-dot" style="background:' + COLORS[k] + '"></span>' : '') + esc(d) + '</div>'; });
    }
    h += '</div>' + (rx.note && !(P && rx.say) ? '<div class="pdr-note">المريض: «' + esc(rx.note) + '»</div>' : '') + '</div>';
    if (toast) h += '<div class="pdr-toast ' + toast.k + '">' + esc(toast.t) + '</div>';
    h += '<div class="pdr-shelf">';
    shelf.forEach(function (d, k) {
      var c = S.up.shelf && rx.items.indexOf(d) >= 0 ? COLORS[rx.items.indexOf(d)] : '';
      h += '<button class="pdr-box' + (rx.got.indexOf(d) >= 0 ? ' used' : '') + '" data-d="' + k + '"' + (c ? ' style="border-color:' + c + ';box-shadow:inset 0 -4px 0 ' + c + '"' : '') + '><b>' + esc(d) + '</b><span>' + esc(P ? P.flag(d) : ar(d)) + '</span></button>';
    });
    h += '</div><div class="pdr-row"><button class="pdr-rej" data-rej>✋ ارفض الوصفة</button>'
      + (S.up.helper && !usedHelp ? '<button class="pdr-help" data-help>🧑‍⚕️ المساعد</button>' : '')
      + (S.up.book && !usedBook ? '<button class="pdr-help" data-book>📖 الكتيّب</button>' : '') + '</div></div>';
    root.innerHTML = h;
    wire();
    if (window.pdRushX) window.pdRushX.render(root, rx, P);   // 🐈 cat, 🔍 lens, tool pills
    root.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { pick(shelf[+b.getAttribute('data-d')], b); }; });
    root.querySelector('[data-rej]').onclick = reject;
    var hp = root.querySelector('[data-help]'); if (hp) hp.onclick = function () { usedHelp = true; if (rx.err) reject(); else win(rx.slots.length * (rx.pay || 4), 'المساعد خدم المريض 🧑‍⚕️'); };
    var bk = root.querySelector('[data-book]'); if (bk) bk.onclick = function () { usedBook = true; flash('i', rx.err ? '📖 انتبه: ' + rx.err.why : (P && (rx.say || rx.sub) ? '📖 ' + P.hint(rx) : '📖 الوصفة سليمة')); render(false); };
  }
  function end() {
    if (over) return; over = true; clearInterval(tick); tick = null;
    var hit = earned >= target(), rec = earned > S.best;
    S.w += earned + (hit ? 20 : 0); if (rec) S.best = earned; if (hit) S.day++; save();
    if (window.pdRushX) window.pdRushX.end(mistakes);   // 📒 keep today's mistakes
    var h = '<div class="pdr-in">' + top('💰 ' + S.w + ' ₪') + '<div class="pdr-card">' + duck()
      + '<div style="text-align:center;font-weight:700">' + (hearts <= 0 ? 'سكّرت الصيدلية بكير 😅' : 'خلص الدوام 🌙') + '</div>'
      + '<div class="pdr-big">' + earned + ' ₪</div>'
      + '<p style="text-align:center">' + (hit ? 'وصلت الهدف! +20 ₪ مكافأة، وبكرا اليوم ' + S.day : 'الهدف كان ' + target() + ' ₪، جرّب كمان') + (rec ? ' · أحسن يوم 🏆' : '') + '</p>'
      + '<p style="text-align:center">خدمت ' + served + ' مرضى · مسكت ' + caught + ' أغلاط</p>'
      + '<button class="pdr-go" data-go>يوم جديد</button><button class="pdr-gh" data-shop>🛒 المتجر</button></div>';
    if (mistakes.length) {
      h += '<div style="font-weight:700">راجع أغلاطك</div>';
      mistakes.slice(0, 10).forEach(function (m) { h += '<div class="pdr-m"><b dir="ltr">' + esc(m.items.join(' + ')) + '</b><br>' + esc(m.why) + (m.src ? ' <a href="' + esc(m.src) + '" target="_blank" rel="noopener">المرجع</a>' : '') + '</div>'; });
    }
    root.innerHTML = h + '</div>';
    wire();
  }
  window.pdMini = window.pdMini || {};
  window.pdMini.rush = { open: open, close: close };
})();
