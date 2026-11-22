/* «تداخل ولا آمن؟» — PharmaDuck swipe game (2026-11-19).
   Two drugs on a card: swipe right (or tap) = they interact, left = safe. 60-second rounds, +10 per right answer, +5 every 5 in a row.
   The end card lists the mistakes with the reason and the source. Data: /games/ddi-data.js + ddi-data-2.js (window.PD_DDI).
   Saves: localStorage pd_ddi (best score, rounds played). Works offline (cached by sw.js). */
(function () {
  'use strict';
  var KEY = 'pd_ddi', TIME = 60;
  var css = `
.pdi{position:fixed;inset:0;z-index:120;overflow:auto;font-family:'Readex Pro',system-ui,sans-serif;direction:rtl;color:#E8F5EE;
 background:radial-gradient(900px 500px at 90% -10%,rgba(251,146,60,.16),transparent 60%),radial-gradient(700px 420px at -10% 110%,rgba(52,211,153,.12),transparent 60%),#07120D;
 padding:calc(env(safe-area-inset-top) + 14px) 16px calc(env(safe-area-inset-bottom) + 16px);box-sizing:border-box}
html.pd-light .pdi{color:#0B2A1C;background:radial-gradient(900px 500px at 90% -10%,rgba(254,215,170,.6),transparent 60%),radial-gradient(700px 420px at -10% 110%,rgba(187,247,208,.6),transparent 60%),#F3FAF6}
.pdi *{box-sizing:border-box}.pdi button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pdi-in{max-width:520px;margin:0 auto;min-height:100%;display:flex;flex-direction:column;gap:12px}
.pdi-top{display:flex;align-items:center;gap:10px}
.pdi-x{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;display:grid;place-items:center;flex:none}
html.pd-light .pdi-x{border-color:rgba(11,42,28,.12);background:#fff}
.pdi-t{flex:1;font-size:20px;font-weight:700}
.pdi-pill{height:32px;padding:0 12px;border-radius:999px;display:inline-flex;align-items:center;font-size:13px;font-weight:700;background:rgba(253,230,138,.12);color:#FDE68A;border:1px solid rgba(253,230,138,.25)}
html.pd-light .pdi-pill{background:#FEF9C3;color:#854D0E;border-color:#FDE68A}
.pdi-bar{height:8px;border-radius:8px;background:rgba(255,255,255,.1);overflow:hidden}html.pd-light .pdi-bar{background:rgba(11,42,28,.08)}
.pdi-bar i{display:block;height:100%;background:linear-gradient(90deg,#fb923c,#facc15);transition:width .25s linear}
.pdi-zone{position:relative;height:300px;display:grid;place-items:center;touch-action:pan-y}
.pdi-card{position:absolute;width:min(330px,92%);min-height:240px;border-radius:26px;padding:22px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;
 background:linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.16);box-shadow:0 24px 50px -24px rgba(0,0,0,.7);user-select:none;transition:transform .3s,opacity .3s}
html.pd-light .pdi-card{background:#fff;border-color:rgba(11,42,28,.1);box-shadow:0 24px 50px -28px rgba(16,90,60,.55)}
.pdi-card.drag{transition:none}
.pdi-d{direction:ltr;font-size:24px;font-weight:700;line-height:1.2}.pdi-d small{display:block;direction:rtl;font-size:13px;font-weight:500;opacity:.65;margin-top:2px}
.pdi-plus{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:20px;font-weight:700;background:rgba(251,146,60,.18);color:#fdba74}
html.pd-light .pdi-plus{background:#FFEDD5;color:#c2410c}
.pdi-st{position:absolute;top:16px;padding:4px 12px;border-radius:10px;font-weight:700;font-size:15px;border:2px solid;opacity:0}
.pdi-st.r{right:16px;color:#fb7185;transform:rotate(8deg)}.pdi-st.l{left:16px;color:#4ade80;transform:rotate(-8deg)}
.pdi-acts{display:flex;gap:10px}
.pdi-a{flex:1;height:58px;border-radius:18px;font-size:16px;font-weight:700;border:1.5px solid}
.pdi-a.s{color:#86efac;background:rgba(34,197,94,.1);border-color:rgba(34,197,94,.45)}.pdi-a.k{color:#fda4af;background:rgba(251,113,133,.1);border-color:rgba(251,113,133,.45)}
html.pd-light .pdi-a.s{color:#15803d;background:#F0FDF4}html.pd-light .pdi-a.k{color:#be123c;background:#FFF1F2}
.pdi-why{min-height:64px;padding:10px 12px;border-radius:14px;font-size:13.5px;line-height:1.6;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}
html.pd-light .pdi-why{background:#fff;border-color:rgba(11,42,28,.08)}
.pdi-why b.ok{color:#4ade80}.pdi-why b.no{color:#fb7185}html.pd-light .pdi-why b.ok{color:#15803d}html.pd-light .pdi-why b.no{color:#be123c}
.pdi-box{padding:18px;border-radius:22px;background:linear-gradient(135deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);display:flex;flex-direction:column;gap:10px}
html.pd-light .pdi-box{background:#fff;border-color:rgba(11,42,28,.09)}
.pdi-big{font-size:46px;font-weight:700;text-align:center;color:#fdba74}html.pd-light .pdi-big{color:#c2410c}
.pdi-go{height:52px;border:0;border-radius:999px;font-weight:700;font-size:15.5px;color:#1c0d02;background:linear-gradient(135deg,#fb923c,#facc15);box-shadow:0 10px 24px -10px rgba(251,146,60,.8)}
.pdi-gh{height:48px;border-radius:999px;font-weight:600;color:inherit;background:transparent;border:1px solid rgba(255,255,255,.18)}html.pd-light .pdi-gh{border-color:rgba(11,42,28,.15)}
.pdi-m{padding:10px 12px;border-radius:14px;font-size:13px;line-height:1.6;background:rgba(251,113,133,.08);border:1px solid rgba(251,113,133,.25)}
html.pd-light .pdi-m{background:#FFF1F2;border-color:#fecdd3}
.pdi-m a{color:#93c5fd;font-size:12px}html.pd-light .pdi-m a{color:#1d4ed8}
.pdi p{margin:0;font-size:14px;line-height:1.7;opacity:.85}`;
  function el(t, c) { var e = document.createElement(t); if (c) e.className = c; return e; }
  function esc(s) { return String(s).replace(/[&<>\"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { best: 0, plays: 0 }; } catch (e) { return { best: 0, plays: 0 }; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  var D, root, opts, deck, i, score, streak, right, total, left, tick, mistakes, last, busy;
  function shuffle(a) { for (var j = a.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[r]; a[r] = t; } return a; }
  // half interacting, half safe, mixed
  function makeDeck() {
    var bad = [], good = [];
    D.p.forEach(function (p) { (D.g[p[2]][0] ? bad : good).push(p); });
    shuffle(bad); shuffle(good);
    var out = [], n = Math.min(good.length, bad.length);
    for (var k = 0; k < n; k++) { out.push(bad[k], good[k]); }
    return shuffle(out.concat(bad.slice(n)));
  }
  function open(o) {
    opts = o || {}; D = window.PD_DDI;
    if (!D || !D.p) return;
    if (!document.getElementById('pdi-css')) { var s = el('style'); s.id = 'pdi-css'; s.textContent = css; document.head.appendChild(s); }
    if (root) root.remove();
    root = el('div', 'pdi'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'تداخل ولا آمن؟');
    document.body.appendChild(root); document.body.style.overflow = 'hidden';
    home();
  }
  function close() { clearInterval(tick); if (!root) return; root.remove(); root = null; document.body.style.overflow = ''; }
  function top(pill) {
    return '<div class="pdi-top"><button class="pdi-x" data-x aria-label="رجوع"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><span class="pdi-t">تداخل ولا آمن؟</span><span class="pdi-pill">' + pill + '</span></div>';
  }
  function wire() {
    root.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { close(); if (opts.onClose) opts.onClose(); }; });
    var g = root.querySelector('[data-go]'); if (g) g.onclick = start;
  }
  function home() {
    var s = load();
    root.innerHTML = '<div class="pdi-in">' + top('أعلى نتيجة ' + s.best) + '<div class="pdi-box"><div class="pdi-big">⚡ 60 ثانية</div>'
      + '<p>بيطلعلك دواءين على كرت. <b>اسحب يمين</b> إذا في بينهم تداخل، و<b>يسار</b> إذا آمنين مع بعض. أو اضغط الأزرار.</p>'
      + '<p>كل جواب صح +10، وكل 5 ورا بعض +5 زيادة. بالآخر بتشوف أغلاطك مع السبب والمرجع.</p>'
      + '<p style="opacity:.6;font-size:12.5px">' + D.p.length + ' زوج أدوية، كل معلومة من مرجع (StatPearls وغيره).</p>'
      + '<button class="pdi-go" data-go>ابدأ</button></div></div>';
    wire();
  }
  function start() {
    deck = makeDeck(); i = 0; score = 0; streak = 0; right = 0; total = 0; left = TIME; mistakes = []; last = null; busy = false;
    clearInterval(tick);
    tick = setInterval(function () { left--; var b = root && root.querySelector('.pdi-bar i'); if (b) b.style.width = (left / TIME * 100) + '%'; var p = root && root.querySelector('.pdi-pill'); if (p) p.textContent = score + ' نقطة · ' + left + 'ث'; if (left <= 0) end(); }, 1000);
    play();
  }
  function card() { return deck[i % deck.length]; }
  function play() {
    var p = card(), w = '';
    if (last) {
      var g = D.g[last.p[2]];
      w = '<b class="' + (last.ok ? 'ok' : 'no') + '">' + (last.ok ? 'صح! ' : 'غلط: ') + (g[0] ? (g[0] > 1 ? 'تداخل خطير' : 'في تداخل، انتبه') : 'آمنين') + '</b> · ' + esc(last.p[0]) + ' + ' + esc(last.p[1]) + '<br>' + esc(g[1]);
    } else w = 'اسحب الكرت: يمين = في تداخل · يسار = آمنين';
    root.innerHTML = '<div class="pdi-in">' + top(score + ' نقطة · ' + left + 'ث') + '<div class="pdi-bar"><i style="width:' + (left / TIME * 100) + '%"></i></div>'
      + '<div class="pdi-zone"><div class="pdi-card"><span class="pdi-st r">تداخل</span><span class="pdi-st l">آمن</span>'
      + '<div class="pdi-d">' + esc(p[0]) + '<small>' + esc(D.ar[p[0]] || '') + '</small></div><span class="pdi-plus">+</span>'
      + '<div class="pdi-d">' + esc(p[1]) + '<small>' + esc(D.ar[p[1]] || '') + '</small></div></div></div>'
      + '<div class="pdi-acts"><button class="pdi-a s" data-a="0">✓ آمنين</button><button class="pdi-a k" data-a="1">⚠ في تداخل</button></div>'
      + '<div class="pdi-why">' + w + '</div>'
      + '<div style="text-align:center;font-size:12.5px;opacity:.6">' + (streak >= 2 ? '🔥 ' + streak + ' ورا بعض' : '') + '</div></div>';
    wire();
    root.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { answer(b.getAttribute('data-a') === '1'); }; });
    drag(root.querySelector('.pdi-card'));
  }
  // swipe with the finger or the mouse
  function drag(c) {
    var x0 = null, dx = 0, sr = c.querySelector('.r'), sl = c.querySelector('.l');
    c.addEventListener('pointerdown', function (e) { x0 = e.clientX; dx = 0; c.classList.add('drag'); c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', function (e) {
      if (x0 === null) return; dx = e.clientX - x0;
      c.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 18 + 'deg)';
      sr.style.opacity = Math.max(0, dx / 90); sl.style.opacity = Math.max(0, -dx / 90);
    });
    function up() {
      if (x0 === null) return; x0 = null; c.classList.remove('drag');
      if (Math.abs(dx) > 90) answer(dx > 0); else { c.style.transform = ''; sr.style.opacity = 0; sl.style.opacity = 0; }
    }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }
  function answer(saysRisk) {
    if (busy || left <= 0) return; busy = true;
    var p = card(), risk = D.g[p[2]][0] > 0, ok = saysRisk === risk, c = root.querySelector('.pdi-card');
    total++;
    if (ok) { right++; streak++; score += 10 + (streak % 5 === 0 ? 5 : 0); } else { streak = 0; mistakes.push(p); }
    last = { p: p, ok: ok };
    if (navigator.vibrate && !ok) navigator.vibrate(60);
    if (c) { c.style.transform = 'translateX(' + (saysRisk ? 420 : -420) + 'px) rotate(' + (saysRisk ? 18 : -18) + 'deg)'; c.style.opacity = '0'; }
    setTimeout(function () { busy = false; i++; if (root && left > 0) play(); }, 260);
  }
  function end() {
    clearInterval(tick); if (!root) return;
    var s = load(), rec = score > s.best; s.plays++; if (rec) s.best = score; save(s);
    var h = '<div class="pdi-in">' + top('أعلى نتيجة ' + s.best) + '<div class="pdi-box"><div style="text-align:center;font-weight:700">' + (rec ? 'رقم قياسي جديد! 🏆' : 'خلص الوقت ⏱') + '</div>'
      + '<div class="pdi-big">' + score + '</div><p style="text-align:center">' + right + ' صح من ' + total + '</p>'
      + '<button class="pdi-go" data-go>العب كمان</button><button class="pdi-gh" data-x>رجوع</button></div>';
    if (mistakes.length) {
      h += '<div style="font-weight:700;margin-top:4px">راجع أغلاطك</div>';
      mistakes.forEach(function (p) {
        var g = D.g[p[2]];
        h += '<div class="pdi-m"><b>' + esc(p[0]) + ' + ' + esc(p[1]) + '</b> · ' + (g[0] ? (g[0] > 1 ? 'تداخل خطير' : 'في تداخل') : 'آمنين') + '<br>' + esc(g[1]) + ' <a href="' + esc(g[2]) + '" target="_blank" rel="noopener">المرجع</a></div>';
      });
    }
    root.innerHTML = h + '</div>';
    wire();
  }
  window.pdMini = window.pdMini || {};
  window.pdMini.ddi = { open: open, close: close };
})();
