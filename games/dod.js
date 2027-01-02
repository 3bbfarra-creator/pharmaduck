/* «خمّن الدواء» (called «دواء اليوم» until 2026-12-27, and still where the section `daily` is off; the save keys and the address stay) — PharmaDuck daily drug-name puzzle (2026-11-19).
   Same drug for every student each day (day number since PD_DOD.start, local date). 6 tries.
   Green = right letter, right place · yellow = in the name, other place · grey = not in the name.
   After the 3rd wrong try the drug class shows, after the 5th its use. Data: /games/dod-data.js (window.PD_DOD).
   Saves: localStorage pd_dod (today's game) and pd_dod_stats. Works offline (cached by sw.js). */
(function () {
  'use strict';
  var KEY = 'pd_dod', SKEY = 'pd_dod_stats', MAX = 6;
  var D = window.PD_DOD || { start: '2026-11-20', drugs: [] };
  var name = function () { return window.pdDailyOn && window.pdDailyOn() ? 'خمّن الدواء' : 'دواء اليوم'; };
  var css = `
.pdd{position:fixed;inset:0;z-index:120;overflow:auto;-webkit-overflow-scrolling:touch;font-family:'Readex Pro',system-ui,sans-serif;direction:rtl;color:#E8F5EE;
 background:radial-gradient(900px 500px at 90% -10%,rgba(52,211,153,.18),transparent 60%),radial-gradient(700px 420px at -10% 110%,rgba(163,230,53,.12),transparent 60%),#07120D;
 padding:calc(env(safe-area-inset-top) + 14px) 16px calc(env(safe-area-inset-bottom) + 16px);box-sizing:border-box}
html.pd-light .pdd{color:#0B2A1C;background:radial-gradient(900px 500px at 90% -10%,rgba(110,231,183,.35),transparent 60%),radial-gradient(700px 420px at -10% 110%,rgba(217,249,157,.5),transparent 60%),#F3FAF6}
.pdd *{box-sizing:border-box}.pdd button{font-family:inherit;-webkit-tap-highlight-color:transparent;cursor:pointer}
.pdd-in{max-width:520px;margin:0 auto;min-height:100%;display:flex;flex-direction:column;gap:12px}
.pdd-top{display:flex;align-items:center;gap:10px}
.pdd-x{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;display:grid;place-items:center;flex:none}
html.pd-light .pdd-x{border-color:rgba(11,42,28,.12);background:#fff}
.pdd-t{flex:1;min-width:0}.pdd-t b{display:block;font-size:20px;background:linear-gradient(180deg,#fff,#A7F3D0);-webkit-background-clip:text;background-clip:text;color:transparent}
html.pd-light .pdd-t b{background-image:linear-gradient(180deg,#0B3B27,#047857)}
.pdd-t small{font-size:12px;opacity:.65}
.pdd-pill{height:32px;padding:0 12px;border-radius:999px;display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;background:rgba(253,230,138,.12);color:#FDE68A;border:1px solid rgba(253,230,138,.25);white-space:nowrap}
html.pd-light .pdd-pill{background:#FEF9C3;color:#854D0E;border-color:#FDE68A}
.pdd-grid{display:flex;flex-direction:column;gap:6px;align-items:center;direction:ltr;margin-top:6px}
.pdd-row{display:flex;gap:var(--g)}
.pdd-c{width:var(--cs);height:calc(var(--cs) * 1.1);border-radius:10px;display:grid;place-items:center;font-weight:700;font-size:calc(var(--cs) * .5);border:1.5px solid rgba(255,255,255,.14);background:rgba(255,255,255,.03);transition:transform .2s,border-color .2s}
html.pd-light .pdd-c{border-color:rgba(11,42,28,.14);background:#fff}
.pdd-c.typ{border-color:rgba(110,231,183,.75);transform:scale(1.05)}html.pd-light .pdd-c.typ{border-color:#059669}
.pdd-c.ok{background:#22c55e;border-color:#22c55e;color:#04140b}
.pdd-c.near{background:#eab308;border-color:#eab308;color:#1f1600}
.pdd-c.no{background:rgba(255,255,255,.13);border-color:transparent;color:rgba(232,245,238,.75)}
html.pd-light .pdd-c.no{background:#c9d4ce;color:#344b40}
.pdd-c.flip{animation:pddFlip .5s ease both}
@keyframes pddFlip{0%{transform:rotateX(0)}50%{transform:rotateX(90deg)}100%{transform:rotateX(0)}}
.pdd-row.shake{animation:pddShake .4s}
@keyframes pddShake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.pdd-msg{min-height:22px;text-align:center;font-size:13.5px;font-weight:600;color:#FDE68A}html.pd-light .pdd-msg{color:#A16207}
.pdd-hints{display:flex;flex-direction:column;gap:6px}
.pdd-hint{padding:9px 12px;border-radius:14px;font-size:13px;line-height:1.6;background:rgba(147,197,253,.1);border:1px solid rgba(147,197,253,.25);animation:pddIn .4s ease}
html.pd-light .pdd-hint{background:#EFF6FF;border-color:#BFDBFE}
.pdd-hint b{color:#93c5fd}html.pd-light .pdd-hint b{color:#1d4ed8}
@keyframes pddIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pdd-kb{margin-top:auto;display:flex;flex-direction:column;gap:7px;direction:ltr;padding-top:6px}
.pdd-kr{display:flex;justify-content:center;gap:5px}
.pdd-k{flex:1 1 0;max-width:42px;height:52px;border:0;border-radius:9px;font-size:15px;font-weight:700;color:inherit;background:rgba(255,255,255,.1)}
html.pd-light .pdd-k{background:#fff;box-shadow:0 2px 0 rgba(11,42,28,.08)}
.pdd-k.w{max-width:66px;flex-grow:1.6;font-size:12.5px}
.pdd-k.ok{background:#22c55e;color:#04140b}.pdd-k.near{background:#eab308;color:#1f1600}
.pdd-k.no{background:rgba(255,255,255,.04);color:rgba(232,245,238,.32)}html.pd-light .pdd-k.no{background:#dfe7e3;color:#8aa196}
.pdd-card{padding:16px;border-radius:22px;background:linear-gradient(135deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);display:flex;flex-direction:column;gap:10px;animation:pddIn .5s ease}
html.pd-light .pdd-card{background:#fff;border-color:rgba(11,42,28,.09);box-shadow:0 14px 30px -22px rgba(16,90,60,.5)}
.pdd-card h3{margin:0;font-size:18px}
.pdd-name{direction:ltr;text-align:right;font-size:22px;font-weight:700;color:#6EE7B7}html.pd-light .pdd-name{color:#047857}
.pdd-name span{font-size:15px;opacity:.75;margin-right:8px}
.pdd-f{font-size:13.5px;line-height:1.75;opacity:.88}.pdd-f b{opacity:1}
.pdd-src{font-size:11.5px;opacity:.6;color:inherit;text-decoration:underline}
.pdd-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;text-align:center}
.pdd-stats div{padding:8px 4px;border-radius:12px;background:rgba(255,255,255,.05)}html.pd-light .pdd-stats div{background:#F1F7F3}
.pdd-stats b{display:block;font-size:18px}.pdd-stats small{font-size:10.5px;opacity:.7}
.pdd-btns{display:flex;gap:8px;flex-wrap:wrap}
.pdd-go{flex:1;min-width:150px;height:48px;border:0;border-radius:999px;font-weight:700;font-size:14.5px;color:#06110C;background:linear-gradient(135deg,#34d399,#a3e635);box-shadow:0 10px 24px -10px rgba(52,211,153,.8)}
.pdd-gh{height:48px;padding:0 18px;border-radius:999px;font-weight:600;font-size:14px;color:inherit;background:transparent;border:1px solid rgba(255,255,255,.18)}html.pd-light .pdd-gh{border-color:rgba(11,42,28,.15)}
.pdd-next{text-align:center;font-size:12.5px;opacity:.7}
html.pd-light .pdd-c.ok,html.pd-light .pdd-k.ok{background:#22c55e;border-color:#22c55e;color:#04140b}
html.pd-light .pdd-c.near,html.pd-light .pdd-k.near{background:#eab308;border-color:#eab308;color:#1f1600}
html.pd-light .pdd-c.no{background:#c9d4ce;border-color:transparent;color:#344b40}
html.pd-light .pdd-k.no{background:#dfe7e3;color:#8aa196;box-shadow:none}`;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>\"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function dayNo(d) { var s = D.start.split('-'); var a = Date.UTC(+s[0], +s[1] - 1, +s[2]); var b = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((b - a) / 864e5); }
  // the drugs in a fixed mixed order (same for everyone), so classes don't come one after another
  // each batch file is a separate part, mixed on its own and added at the end, so new batches never change the past days
  function order() {
    var parts = D.parts || [D.drugs.length], all = [], from = 0;
    for (var p = 0; p < parts.length; p++) {
      var n = parts[p], idx = []; for (var i = 0; i < n; i++) idx.push(from + i);
      var seed = 20261120 + p; var rnd = function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      for (var j = n - 1; j > 0; j--) { var r = Math.floor(rnd() * (j + 1)); var t = idx[j]; idx[j] = idx[r]; idx[r] = t; }
      all = all.concat(idx); from += n;
    }
    return all;
  }
  function score(g, w) {
    var n = w.length, res = new Array(n).fill('no'), left = {}, i;
    for (i = 0; i < n; i++) { if (g[i] === w[i]) res[i] = 'ok'; else left[w[i]] = (left[w[i]] || 0) + 1; }
    for (i = 0; i < n; i++) if (res[i] !== 'ok' && left[g[i]]) { res[i] = 'near'; left[g[i]]--; }
    return res;
  }
  var root, st, drug, dno, word, cur = '', busy = false, onKey;
  function open(opts) {
    opts = opts || {};
    if (!document.getElementById('pdd-css')) { var s = el('style'); s.id = 'pdd-css'; s.textContent = css; document.head.appendChild(s); }
    if (!D.drugs.length) return;
    dno = Math.max(0, dayNo(new Date()));
    var ord = order(); drug = D.drugs[ord[dno % ord.length]]; word = drug.n.toUpperCase();
    st = load(KEY, null);
    if (!st || st.day !== dno) st = { day: dno, guesses: [], done: false, won: false };
    cur = '';
    if (root) root.remove();
    root = el('div', 'pdd'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', name());
    document.body.appendChild(root); document.body.style.overflow = 'hidden';
    root._close = function () { close(); if (opts.onClose) opts.onClose(); };
    onKey = function (e) {
      if (st.done) return;
      if (e.key === 'Enter') press('ENTER'); else if (e.key === 'Backspace') press('DEL');
      else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKey);
    render(-1);
  }
  function close() { if (!root) return; window.removeEventListener('keydown', onKey); root.remove(); root = null; document.body.style.overflow = ''; }
  function press(k) {
    if (st.done || busy) return;
    if (k === 'DEL') { cur = cur.slice(0, -1); render(-1); return; }
    if (k === 'ENTER') {
      if (cur.length < word.length) { render(-1, 'الاسم ' + word.length + ' حروف', true); return; }
      st.guesses.push(cur); var won = cur === word; cur = '';
      if (won || st.guesses.length >= MAX) { st.done = true; st.won = won; record(won); }
      save(KEY, st); busy = true; render(st.guesses.length - 1, won ? ['برافو يا دكتور! 🎉', 'ممتاز!', 'حلو كتير!', 'شاطر!', 'لحقتها!', 'يا الله، آخر محاولة!'][st.guesses.length - 1] : (st.done ? 'خلصت المحاولات' : ''));
      setTimeout(function () { busy = false; if (st.done) render(-1); }, word.length * 110 + 500);
      return;
    }
    if (cur.length < word.length) { cur += k; render(-1); }
  }
  function record(won) {
    var s = load(SKEY, { played: 0, wins: 0, streak: 0, best: 0, last: -2, dist: [0, 0, 0, 0, 0, 0] });
    s.played++; if (won) { s.wins++; s.dist[st.guesses.length - 1]++; s.streak = s.last === dno - 1 ? s.streak + 1 : 1; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
    s.last = won ? dno : s.last; save(SKEY, s);
  }
  function shareText() {
    var map = { ok: '🟩', near: '🟨', no: '⬛' };
    var lines = st.guesses.map(function (g) { return score(g, word).map(function (x) { return map[x]; }).join(''); });
    return name() + ' #' + (dno + 1) + ' · ' + (st.won ? st.guesses.length : 'X') + '/6\n' + lines.join('\n') + '\n' + location.origin + '/drug-of-the-day';
  }
  function render(flipRow, msg, shakeRow) {
    var n = word.length, W = Math.min(window.innerWidth, 520) - 32, gap = n > 9 ? 4 : 6;
    var cs = Math.max(22, Math.min(46, Math.floor((W - gap * (n - 1)) / n)));
    var h = '<div class="pdd-in"><div class="pdd-top"><button class="pdd-x" data-x aria-label="رجوع"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>'
      + '<div class="pdd-t"><b>' + name() + '</b><small>#' + (dno + 1) + ' · ' + n + ' حروف · نفس الدواء لكل الطلاب</small></div>'
      + '<span class="pdd-pill">' + (st.done ? (st.won ? '✓ ' + st.guesses.length + '/6' : 'X/6') : (MAX - st.guesses.length) + ' محاولات') + '</span></div>';
    h += '<div class="pdd-grid" style="--cs:' + cs + 'px;--g:' + gap + 'px">';
    var keyState = {};
    for (var r = 0; r < MAX; r++) {
      var g = st.guesses[r], cells = '';
      if (g) {
        var sc = score(g, word);
        for (var i = 0; i < n; i++) {
          var k = g[i], v = sc[i];
          if (v === 'ok' || (v === 'near' && keyState[k] !== 'ok') || (v === 'no' && !keyState[k])) keyState[k] = v;
          cells += '<span class="pdd-c ' + v + (r === flipRow ? ' flip' : '') + '"' + (r === flipRow ? ' style="animation-delay:' + (i * 0.11) + 's"' : '') + '>' + k + '</span>';
        }
      } else {
        var typing = r === st.guesses.length && !st.done;
        for (var j = 0; j < n; j++) { var ch = typing ? (cur[j] || '') : ''; cells += '<span class="pdd-c' + (ch ? ' typ' : '') + '">' + ch + '</span>'; }
      }
      h += '<div class="pdd-row' + (shakeRow && r === st.guesses.length ? ' shake' : '') + '">' + cells + '</div>';
    }
    h += '</div><div class="pdd-msg" aria-live="polite">' + esc(msg || '') + '</div>';
    var wrong = st.guesses.length - (st.won ? 1 : 0);
    if (!st.done && wrong >= 3) {
      h += '<div class="pdd-hints"><div class="pdd-hint"><b>تلميح 1 · المجموعة:</b> ' + esc(drug.cls) + '</div>';
      if (wrong >= 5) h += '<div class="pdd-hint"><b>تلميح 2 · بيستعمل لـ:</b> ' + esc(drug.use) + '</div>';
      h += '</div>';
    }
    if (st.done && !busy) {
      var s = load(SKEY, { played: 0, wins: 0, streak: 0, best: 0 });
      h += '<div class="pdd-card"><h3>' + (st.won ? 'حزرتها بـ ' + st.guesses.length + ' محاولات' : 'ما حزرتها اليوم') + '</h3>'
        + '<div class="pdd-name">' + esc(drug.n) + '<span>' + esc(drug.ar) + '</span></div>'
        + '<div class="pdd-f"><b>المجموعة:</b> ' + esc(drug.cls) + '<br><b>كيف بيشتغل:</b> ' + esc(drug.moa) + '<br><b>بيستعمل لـ:</b> ' + esc(drug.use) + '<br><b>انتبه:</b> ' + esc(drug.fact) + '</div>'
        + (drug.src ? '<a class="pdd-src" href="' + esc(drug.src) + '" target="_blank" rel="noopener">المرجع</a>' : '')
        + '<div class="pdd-stats"><div><b>' + s.played + '</b><small>لعبت</small></div><div><b>' + (s.played ? Math.round(s.wins / s.played * 100) : 0) + '%</b><small>فوز</small></div><div><b>' + s.streak + '</b><small>سلسلة</small></div><div><b>' + s.best + '</b><small>أطول سلسلة</small></div></div>'
        + '<div class="pdd-btns"><button class="pdd-go" data-share>شارك النتيجة على واتساب</button><button class="pdd-gh" data-x>رجوع</button></div>'
        + '<div class="pdd-next">دواء جديد بكرا ✨</div></div>';
    }
    if (!st.done) {
      var rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
      h += '<div class="pdd-kb">';
      rows.forEach(function (line, li) {
        h += '<div class="pdd-kr">';
        if (li === 2) h += '<button class="pdd-k w" data-k="ENTER">إدخال</button>';
        line.split('').forEach(function (c) { h += '<button class="pdd-k ' + (keyState[c] || '') + '" data-k="' + c + '">' + c + '</button>'; });
        if (li === 2) h += '<button class="pdd-k w" data-k="DEL" aria-label="مسح">⌫</button>';
        h += '</div>';
      });
      h += '</div>';
    }
    h += '</div>';
    root.innerHTML = h;
    root.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { press(b.getAttribute('data-k')); }); });
    root.querySelectorAll('[data-x]').forEach(function (b) { b.addEventListener('click', function () { root._close(); }); });
    var sh = root.querySelector('[data-share]');
    if (sh) sh.addEventListener('click', function () { window.open('https://wa.me/?text=' + encodeURIComponent(shareText()), '_blank'); });
  }
  window.pdMini = window.pdMini || {};
  window.pdMini.dod = { open: open, close: close };
})();
