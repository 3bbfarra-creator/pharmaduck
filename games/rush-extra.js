/* «الصيدلية مزحومة» — shop extras (2026-11-20). Works next to rush.js / rush-pro.js through small hooks (window.pdRushX):
   🩺 سماعة المتمرس (up.steth): in the dose question, removes a wrong option, 2 a day.
   🔍 عدسة المادة الفعالة (up.lens): long-press a box in «الجامد»/«المتمرس» to see its generic, 3 a day.
   🛡️ تأمين البيع (up.shield): the first wrong sale of the day costs no heart.
   🐈 قطة الصيدلية (up.cat): sits on the shelf; tap her once a day and she jumps on the right box (or on «ارفض»).
   📒 دفتر أخطائي (up.notes): keeps the mistakes of every day (pd_rush_x) with sources + review cards.
   Looks: themes «شارع مصري» (t-eg) and «صيدلية بالخليل» (t-heb), duck stethoscope + name badge, and the «صيدلي متمرس» certificate
   (after 50 right doses) on the pharmacy wall in the opening clip. */
(function () {
  'use strict';
  var css = window.PD_RUSHX_CSS || '';   // in rush-extra-style.js
  var X = {}, S = null, rx = null, P = null, use = {}, by = null;
  try { X = JSON.parse(localStorage.getItem('pd_rush_x')) || {}; } catch (e) {}
  X.doses = X.doses || 0; X.notes = X.notes || [];
  function sx() { try { localStorage.setItem('pd_rush_x', JSON.stringify(X)); } catch (e) {} }
  function st() { if (S) return S; try { return JSON.parse(localStorage.getItem('pd_rush')) || {}; } catch (e) { return {}; } }
  function has(k) { var s = st(); return !!(s.up && s.up[k]); }
  function left(k, max) { return has(k) ? Math.max(0, max - (use[k] || 0)) : 0; }
  function esc(s) { return String(s).replace(/[&<>\"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function addCss() { if (!document.getElementById('pdrx-css')) { var t = document.createElement('style'); t.id = 'pdrx-css'; t.textContent = css; document.head.appendChild(t); } }
  function brand(n) { var D = window.PD_PRO; if (!D) return null; if (!by) { by = {}; D.b.forEach(function (b) { by[b[0]] = b; }); } return by[n]; }
  function toast(t) { var e = document.createElement('div'); e.className = 'pdx-toast'; e.textContent = t; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }
  function tip(box, t) { var o = box.querySelector('.pdx-tip'); if (o) o.remove(); var e = document.createElement('span'); e.className = 'pdx-tip'; e.textContent = t; box.appendChild(e); setTimeout(function () { e.remove(); }, 2200); }
  // ---- hooks called from rush.js ----
  function day(s) { S = s; use = {}; addCss(); }
  function shield() { if (!has('shield') || use.shield) return false; use.shield = 1; return true; }
  function end(list) {
    var d = new Date().toISOString().slice(0, 10);
    (list || []).forEach(function (m) {
      var t = (m.items || []).join(' + ') || ((m.why || '').match(/[A-Za-z][A-Za-z0-9 .&\/+-]*[A-Za-z0-9]/) || [''])[0];
      X.notes.unshift({ t: t, why: m.why, src: m.src || '', d: d });
    });
    X.notes = X.notes.slice(0, 80); sx();
  }
  // each patient name gets a face that fits (man / woman / girl / grandma) instead of a random one
  var WHO = {'أبو محمد': '🧔', 'أم أحمد': '🧕', 'سارة': '👩', 'خالد': '👨', 'ليلى': '🧕', 'يوسف': '👨‍🦱', 'منى': '👩‍🦰', 'حسن': '🧔', 'أبو سامي': '👨‍🦳', 'رهف': '👧',
    'أم علي': '🧕', 'نور': '👩', 'عمر': '👨', 'جدّة فاطمة': '👵', 'تامر': '🧔', 'دينا': '👩‍🦰', 'أبو يزن': '🧔', 'هبة': '🧕', 'كريم': '👨‍🦱', 'أم خليل': '🧕'};
  function render(root, r, p) {
    rx = r; P = p; addCss();
    if (rx && WHO[rx.name]) { rx.face = WHO[rx.name]; var av = root.querySelector('.pdr-av'); if (av) av.textContent = rx.face; }
    var hud = root.querySelector('.pdr-hud');
    if (hud) {
      var tools = '';
      if (has('shield')) tools += '<span class="pdr-pill">🛡️ ' + (use.shield ? '✗' : '1') + '</span>';
      if (P && has('lens')) tools += '<span class="pdr-pill" title="اضغط مطوّل على علبة">🔍 ' + left('lens', 3) + '</span>';
      if (P && P.askDose && has('steth') && /المتمرس/.test(P.name || '')) tools += '<span class="pdr-pill">🩺 ' + left('steth', 2) + '</span>';
      if (tools) hud.insertAdjacentHTML('beforeend', tools);
    }
    var shelf = root.querySelector('.pdr-shelf');
    if (shelf && has('cat')) {
      var c = document.createElement('button'); c.type = 'button'; c.className = 'pdx-cat' + (use.cat ? ' zz' : ''); c.setAttribute('aria-label', 'قطة الصيدلية');
      c.innerHTML = use.cat ? '🐈<i>💤</i>' : '🐈<i>✨</i>';
      c.onclick = function () { cat(root, c); };
      shelf.appendChild(c);
    }
  }
  function cat(root, c) {
    if (use.cat) { tip(c.parentNode.querySelector('.pdr-box') || c, '🐈 القطة نايمة، بترجع بكرا 💤'); return; }
    var target = null;
    if (rx && rx.err) target = root.querySelector('[data-rej]');
    else if (rx) {
      var k = 0; while (rx.got && rx.got[k]) k++;
      var ok = rx.slots && rx.slots[k] || [];
      root.querySelectorAll('.pdr-box').forEach(function (b) { if (!target && !b.classList.contains('used') && ok.indexOf(b.querySelector('b').textContent) >= 0) target = b; });
    }
    if (!target) return;
    use.cat = 1;
    var a = c.getBoundingClientRect(), t = target.getBoundingClientRect();
    c.style.transform = 'translate(' + (t.left + t.width / 2 - a.left - a.width / 2) + 'px,' + (t.top - a.top - 22) + 'px) rotate(-12deg)';
    setTimeout(function () { target.classList.add('pdx-paw'); c.classList.add('zz'); c.innerHTML = '🐈<i>💤</i>'; }, 520);
    setTimeout(function () { c.style.transform = ''; }, 1500);
  }
  // ---- 🔍 long press on a box (trade-name modes) ----
  var lp = 0, lpDone = false, sx0 = 0, sy0 = 0;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.pdr .pdr-box');
    if (!b || !P || !has('lens')) return;
    sx0 = e.clientX; sy0 = e.clientY; clearTimeout(lp);
    lp = setTimeout(function () {
      lpDone = true; if (navigator.vibrate) navigator.vibrate(20);
      var n = b.querySelector('b').textContent, br = brand(n);
      var txt = br ? window.PD_PRO.g[br[1]] : (P.info ? P.info(n) : '');   // 2026-11-28: the drug guide's brands too
      if (!txt) return;
      if (left('lens', 3) <= 0) { tip(b, '🔍 العدسة خلصت لليوم'); return; }
      use.lens = (use.lens || 0) + 1;
      tip(b, '🔍 ' + txt + ' · باقي ' + left('lens', 3));
      var pill = document.querySelector('.pdr-hud [title]'); if (pill) pill.textContent = '🔍 ' + left('lens', 3);
    }, 480);
  }, true);
  ['pointerup', 'pointercancel'].forEach(function (ev) { document.addEventListener(ev, function () { clearTimeout(lp); }, true); });
  document.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - sx0) + Math.abs(e.clientY - sy0) > 12) clearTimeout(lp); }, true);
  document.addEventListener('click', function (e) { if (lpDone) { lpDone = false; if (e.target.closest && e.target.closest('.pdr-box')) { e.stopPropagation(); e.preventDefault(); } } }, true);
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.pdr .pdr-box')) e.preventDefault(); }, true);
  // ---- 🩺 + right-dose counter: wrap the dose question of «المتمرس» ----
  function steth(root) {
    var ms = root.querySelectorAll('.pdr-modal.mst'), m = ms[ms.length - 1];
    if (!m || !m.querySelector('[data-o]') || left('steth', 2) <= 0) return;
    var sp = m.querySelector('h3 span'), br = sp && brand(sp.textContent), D = window.PD_PRO;
    if (!br || !D.dose[br[1]]) return;
    var right = D.dose[br[1]][0], btn = document.createElement('button');
    btn.className = 'pdx-steth'; btn.textContent = '🩺 شيل خيار غلط (باقي ' + left('steth', 2) + ')';
    btn.onclick = function () {
      var wrong = [].filter.call(m.querySelectorAll('.pdr-opt'), function (o) { return o.textContent !== right && !o.classList.contains('pdx-gone'); });
      if (wrong.length) { wrong[Math.floor(Math.random() * wrong.length)].classList.add('pdx-gone'); use.steth = (use.steth || 0) + 1; }
      btn.remove();
    };
    var first = m.querySelector('.pdr-opt'); first.parentNode.insertBefore(btn, first);
  }
  function wrap() {
    var pro = window.pdRushPro;
    if (!pro || pro._x) return;
    var oi = pro.init;
    pro.init = function (r, mode) {
      var a = oi(r, mode);
      if (a && a.askDose && !a._x) {
        var od = a.askDose;
        a.askDose = function (root, r2, cb) {
          var asked = od(root, r2, function (ok, w, src) {
            if (ok) { X.doses++; sx(); if (X.doses === 50) toast('🏅 صرت «صيدلي متمرس»! الشهادة انعلقت بصيدليتك'); }
            cb(ok, w, src);
          });
          if (asked) steth(root);
          return asked;
        };
        a._x = 1;
      }
      return a;
    };
    pro._x = 1;
  }
  wrap();
  // ---- duck outfit (🩺 + 📛) and the certificate in the opening clip ----
  var raf = 0;
  function deco() {
    raf = 0; addCss();
    var s = st(), L = s.look || {}, key = (L.stetho ? 's' : '') + (L.badge ? 'b' + (L.name || '') : '');
    document.querySelectorAll('.pdr .pdr-duck, .pdr-intro .pdr-duck').forEach(function (d) {
      if (d.getAttribute('data-x') === key) return;
      d.setAttribute('data-x', key);
      d.querySelectorAll('.pdx-w').forEach(function (i) { i.remove(); });
      if (L.stetho) d.insertAdjacentHTML('beforeend', '<i class="pdx-w st">🩺</i>');
      if (L.badge && L.name) d.insertAdjacentHTML('beforeend', '<i class="pdx-w bd">' + esc(L.name) + '</i>');
    });
    if (X.doses >= 50) document.querySelectorAll('.pdr-intro .shop:not([data-x])').forEach(function (sh) { sh.setAttribute('data-x', 1); sh.insertAdjacentHTML('beforeend', '<span class="pdx-cert">🏅<small>صيدلي متمرس</small></span>'); });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(deco); }).observe(document.body, { childList: true, subtree: true });
  // ---- 📒 the notebook (opened from the shop) ----
  function notes(root, top, back) {
    addCss();
    var mode = 'list', deck = [], i = 0, flip = false;
    function draw() {
      var h = '<div class="pdr-in">' + top('📒 ' + X.notes.length);
      if (!X.notes.length) h += '<div class="pdr-card" style="text-align:center"><div style="font-size:40px">📒</div><b>الدفتر فاضي</b><p>العب يوم، وكل غلطة بتنكتب هون مع مرجعها.</p></div>';
      else if (mode === 'list') {
        h += '<button class="pdr-go" data-cards>🃏 بطاقات مراجعة (' + X.notes.filter(function (n) { return !n.k; }).length + ')</button>';
        X.notes.forEach(function (n) { h += '<div class="pdx-note' + (n.k ? ' k' : '') + '"><small style="opacity:.6">' + esc(n.d) + (n.k ? ' · عرفتها ✓' : '') + '</small><br><b>' + esc(n.t) + '</b><br>' + esc(n.why) + (n.src ? ' <a href="' + esc(n.src) + '" target="_blank" rel="noopener">المرجع</a>' : '') + '</div>'; });
      } else if (!deck.length || i >= deck.length) {
        h += '<div class="pdr-card" style="text-align:center"><div style="font-size:40px">🎉</div><b>خلصت البطاقات</b><p>رجعتلك ' + deck.length + ' غلطة. برافو!</p></div><button class="pdr-go" data-list>رجوع للدفتر</button>';
      } else {
        var n = deck[i];
        h += '<div style="text-align:center;opacity:.6;font-size:13px">' + (i + 1) + ' / ' + deck.length + '</div><div class="pdx-card" data-flip>'
          + (flip ? '<p>' + esc(n.why) + '</p>' + (n.src ? '<a href="' + esc(n.src) + '" target="_blank" rel="noopener" style="font-size:13px">المرجع</a>' : '') : '<b>' + esc(n.t || '؟') + '</b><p>شو كان الغلط هون؟ اضغط عشان تشوف</p>') + '</div>'
          + (flip ? '<div class="pdr-row"><button class="pdr-go" data-k style="flex:1">عرفتها ✓</button><button class="pdr-gh" data-n style="flex:1">لسا 🔁</button></div>' : '')
          + '<button class="pdr-gh" data-list>رجوع للدفتر</button>';
      }
      h += '<button class="pdr-gh" data-back>رجوع للمتجر</button></div>';
      root.innerHTML = h;
      root.querySelectorAll('[data-x],[data-back]').forEach(function (b) { b.onclick = back; });
      var q = function (s) { return root.querySelector(s); };
      if (q('[data-cards]')) q('[data-cards]').onclick = function () { deck = X.notes.filter(function (n) { return !n.k; }); i = 0; flip = false; mode = 'cards'; draw(); };
      if (q('[data-list]')) q('[data-list]').onclick = function () { mode = 'list'; draw(); };
      if (q('[data-flip]')) q('[data-flip]').onclick = function (e) { if (e.target.tagName === 'A') return; flip = !flip; draw(); };
      if (q('[data-k]')) q('[data-k]').onclick = function () { deck[i].k = 1; sx(); i++; flip = false; draw(); };
      if (q('[data-n]')) q('[data-n]').onclick = function () { i++; flip = false; draw(); };
    }
    draw();
  }
  window.pdRushX = { day: day, shield: shield, end: end, render: render, notes: notes, doses: function () { return X.doses; }, wrap: wrap };
})();
