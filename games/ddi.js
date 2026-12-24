/* «تداخل ولا آمن؟» — PharmaDuck swipe game (2026-11-19).
   Two drugs on a card: swipe right (or tap) = they interact, left = safe. 60-second rounds, +10 per right answer, +5 every 5 in a row.
   The end card lists the mistakes with the reason and the source. Data: /games/ddi-data.js + ddi-data-2.js (window.PD_DDI).
   Saves: localStorage pd_ddi (best score, rounds played). Works offline (cached by sw.js).
   2026-11-28: «دليل CYP» button (home + end screen) with a two-drug checker, and a CYP line on mistake cards, from ddi-cyp-data.js. */
(function () {
  'use strict';
  /* 2026-12-03: the layer's class was «pdi», and the site's line icons (src/lib/lineIcons.js, 2026-12-01) use «pdi» too,
     with width/height 1.05em in index.css — so the whole game opened as a tiny square in the corner. Now «pdi-g». */
  var KEY = 'pd_ddi', TIME = 60;
  var css = `
.pdi-g{position:fixed;inset:0;z-index:120;overflow:auto;font-family:'Readex Pro',system-ui,sans-serif;direction:rtl;color:#E8F5EE;
 background:radial-gradient(900px 500px at 90% -10%,rgba(251,146,60,.16),transparent 60%),radial-gradient(700px 420px at -10% 110%,rgba(52,211,153,.12),transparent 60%),#07120D;
 padding:calc(env(safe-area-inset-top) + 14px) 16px calc(env(safe-area-inset-bottom) + 16px);box-sizing:border-box}
html.pd-light .pdi-g{color:#0B2A1C;background:radial-gradient(900px 500px at 90% -10%,rgba(254,215,170,.6),transparent 60%),radial-gradient(700px 420px at -10% 110%,rgba(187,247,208,.6),transparent 60%),#F3FAF6}
.pdi-g *{box-sizing:border-box}.pdi-g button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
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
.pdi-acts{display:flex;gap:10px;direction:ltr}.pdi-acts .pdi-a{direction:rtl}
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
.pdi-g p{margin:0;font-size:14px;line-height:1.7;opacity:.85}
.pdi-cb{height:46px;border-radius:999px;font-weight:700;font-size:14.5px;color:#a5f3fc;background:rgba(34,211,238,.08);border:1.5px solid rgba(34,211,238,.4)}
html.pd-light .pdi-cb{color:#0e7490;background:#ECFEFF;border-color:#a5f3fc}
.pdi-q{width:100%;height:46px;border-radius:14px;padding:0 14px;font:inherit;font-size:15px;color:inherit;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);outline:none}
.pdi-q:focus{border-color:#22d3ee}html.pd-light .pdi-q{background:#fff;border-color:rgba(11,42,28,.14)}
.pdi-chips{display:flex;gap:6px;flex-wrap:wrap}
.pdi-chip{flex:none;height:34px;padding:0 14px;border-radius:999px;font-size:13px;font-weight:700;color:inherit;background:transparent;border:1px solid rgba(255,255,255,.16);direction:ltr}
html.pd-light .pdi-chip{border-color:rgba(11,42,28,.14)}
.pdi-chip.on{color:#07120D;background:#22d3ee;border-color:#22d3ee}
.pdi-rule{padding:10px 12px;border-radius:14px;font-size:13px;line-height:1.7;background:rgba(34,211,238,.06);border:1px solid rgba(34,211,238,.2)}
html.pd-light .pdi-rule{background:#F0FDFF;border-color:#cffafe}
.pdi-sec{display:flex;flex-direction:column;gap:6px}
.pdi-sec h3{margin:6px 0 0;font-size:15px;direction:ltr;text-align:right}
.pdi-sec h4{margin:4px 0 0;font-size:12.5px;font-weight:600;opacity:.65}
.pdi-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);text-align:right;color:inherit;width:100%}
html.pd-light .pdi-row{background:#fff;border-color:rgba(11,42,28,.08)}
.pdi-row b{direction:ltr;font-size:14.5px}.pdi-row small{opacity:.6;font-size:12px}
.pdi-tag{margin-inline-start:auto;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;white-space:nowrap}
.pdi-tag.i{color:#fda4af;background:rgba(251,113,133,.12)}.pdi-tag.n{color:#fcd34d;background:rgba(250,204,21,.12)}.pdi-tag.s{color:#93c5fd;background:rgba(96,165,250,.12)}
html.pd-light .pdi-tag.i{color:#be123c;background:#FFF1F2}html.pd-light .pdi-tag.n{color:#a16207;background:#FEF9C3}html.pd-light .pdi-tag.s{color:#1d4ed8;background:#EFF6FF}
.pdi-tags{display:flex;gap:6px;flex-wrap:wrap;width:100%}.pdi-tags .pdi-tag{margin:0}
.pdi-cy{display:block;margin-top:6px;padding:6px 10px;border-radius:10px;font-size:12.5px;background:rgba(34,211,238,.08);border:1px solid rgba(34,211,238,.22)}
html.pd-light .pdi-cy{background:#ECFEFF;border-color:#cffafe}
.pdi-ck{padding:14px;border-radius:18px;display:flex;flex-direction:column;gap:10px;background:rgba(34,211,238,.06);border:1px solid rgba(34,211,238,.25)}
html.pd-light .pdi-ck{background:#F0FDFF;border-color:#a5f3fc}
.pdi-sel{display:flex;flex-direction:column;gap:6px;align-items:center}.pdi-sel select{width:100%;height:46px;border-radius:14px;padding:0 10px;font:inherit;font-size:14px;color:inherit;background:#0d1f17;border:1px solid rgba(255,255,255,.16)}
html.pd-light .pdi-sel select{background:#fff;border-color:rgba(11,42,28,.14)}
.pdi-sw{width:40px;height:40px;flex:none;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:transparent;color:inherit;font-size:18px}
html.pd-light .pdi-sw{background:#fff;border-color:rgba(11,42,28,.15)}
.pdi-res{display:flex;flex-direction:column;gap:8px}
.pdi-ln{padding:10px 12px;border-radius:14px;font-size:13.5px;line-height:1.7;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}
html.pd-light .pdi-ln{background:#fff;border-color:rgba(11,42,28,.08)}
.pdi-ln .big{font-size:16px;font-weight:700}.pdi-ln .up{color:#fb7185}.pdi-ln .dn{color:#facc15}html.pd-light .pdi-ln .up{color:#be123c}html.pd-light .pdi-ln .dn{color:#a16207}
.pdi-lv{display:flex;gap:20px;align-items:center}.pdi-lv>div{flex:1;min-width:0}.pdi-tube{flex:none;height:128px;width:auto}.pdi-two{direction:ltr;text-align:right;font-size:15px}
.pdi-tube .gl{fill:rgba(255,255,255,.06)}html.pd-light .pdi-tube .gl{fill:#fff}
.pdi-ln small{display:block;opacity:.65;font-size:12px}
.pdi-src{font-size:12px;opacity:.7;line-height:1.7}.pdi-src a{color:#93c5fd}html.pd-light .pdi-src a{color:#1d4ed8}`;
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
    root = el('div', 'pdi-g'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'تداخل ولا آمن؟');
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
    var c = root.querySelector('[data-cyp]'); if (c) c.onclick = function () { clearInterval(tick); cypView('', 'all'); };
  }
  /* «دليل CYP» (2026-11-28): who inhibits, induces or is broken down by each enzyme. Data: ddi-cyp-data.js (FDA table). */
  var LV = { i: ['', 'مثبط ضعيف', 'مثبط متوسط', 'مثبط قوي'], n: ['', 'محفّز ضعيف', 'محفّز متوسط', 'محفّز قوي'], s: ['', '', 'ركيزة متوسطة الحساسية', 'ركيزة حساسة'] };
  function tag(r, withEnz) { return '<span class="pdi-tag ' + r[1] + '">' + LV[r[1]][r[2]] + (withEnz ? ' · <bdi>' + r[0] + '</bdi>' : '') + '</span>'; }
  /* two-drug checker (2026-11-28): pick A and B, see the shared enzyme and which way B's blood level moves.
     Strength words follow the FDA definitions (with a sensitive substrate): inhibitor strong ≥5× AUC, moderate 2–5×, weak 1.25–2×;
     inducer strong ≥80% drop, moderate 50–80%, weak 20–50%. */
  var ckA = 'Clarithromycin', ckB = 'Simvastatin';
  var FX = { i: ['', 'بيرفعه 1.25 لـ 2 ضعف', 'بيرفعه 2 لـ 5 أضعاف', 'بيرفعه 5 أضعاف أو أكثر'], n: ['', 'بينزّله 20–50%', 'بينزّله 50–80%', 'بينزّله 80% أو أكثر'] };
  function drugOpts(sel) {
    var C = D.cyp, all = Object.keys(D.ar).sort(function (a, b) { return a.localeCompare(b); });
    function o(n) { return '<option value="' + esc(n) + '"' + (n === sel ? ' selected' : '') + '>' + esc(n) + ' · ' + esc(D.ar[n]) + '</option>'; }
    return '<optgroup label="بالدليل (CYP)">' + all.filter(function (n) { return C.d[n]; }).map(o).join('') + '</optgroup>'
      + '<optgroup label="باقي أدوية اللعبة">' + all.filter(function (n) { return !C.d[n]; }).map(o).join('') + '</optgroup>';
  }
  function checkerHtml() {
    return '<div class="pdi-ck"><div style="font-weight:700">افحص دواءين</div>'
      + '<div class="pdi-sel"><select data-ca aria-label="الدواء الأول">' + drugOpts(ckA) + '</select>'
      + '<button class="pdi-sw" data-sw aria-label="بدّل">⇅</button>'
      + '<select data-cb aria-label="الدواء التاني">' + drugOpts(ckB) + '</select></div>'
      + '<div class="pdi-res" data-res></div></div>';
  }
  // 2026-12-24: a tube of blood in place of the three squares: the level goes up with an inhibitor and down with an inducer,
  // further for a stronger one, a little past its place and back
  var LO = 86, HI = 34;
  function tube(up, lv) {
    var go = (LO - HI) * [0, 0.5, 0.75, 1][lv], from = up ? LO : HI, y = up ? LO - go : HI + go;
    return '<svg class="pdi-tube" viewBox="0 0 60 130" aria-hidden="true"><clipPath id="pdiT"><path d="M14 8h32v90a16 16 0 0 1-32 0z"/></clipPath>'
      + '<g clip-path="url(#pdiT)"><rect class="gl" width="60" height="130"/><rect data-from="' + (from - y) + '" x="0" y="' + y + '" width="60" height="130" fill="#E5484D"/></g>'
      + '<path d="M14 8h32v90a16 16 0 0 1-32 0zM10 8h40" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
  }
  function pour(box) {
    if (!window.pdAnim) return;
    box.querySelectorAll('[data-from]').forEach(function (g) {
      var d = +g.getAttribute('data-from');
      window.pdSeen(g.ownerSVGElement, function () {
        window.pdAnim(g, [{ transform: 'translateY(' + d + 'px)' }, { transform: 'translateY(' + (d > 0 ? -6 : 6) + 'px)', offset: 0.8 }, { transform: 'none' }], 1300, 150);
      });
    });
  }
  function check(a, b) {
    var C = D.cyp, out = [];
    if (a === b) return '<div class="pdi-ln">اختار دواءين مختلفين.</div>';
    // every "perpetrator → victim" link, both ways
    [[a, b], [b, a]].forEach(function (x) {
      (C.d[x[0]] || []).forEach(function (r) {
        if (r[1] === 's') return;
        (C.d[x[1]] || []).forEach(function (s) {
          if (s[1] !== 's' || s[0] !== r[0]) return;
          var up = r[1] === 'i', dir = up ? 'up' : 'dn';
          out.push('<div class="pdi-ln pdi-lv">' + tube(up, r[2]) + '<div><div class="pdi-two"><b><bdi>' + esc(x[0]) + '</bdi></b><br>+ <bdi>' + esc(x[1]) + '</bdi></div><div class="big ' + dir + '">' + (up ? '⬆' : '⬇') + ' مستوى <bdi>' + esc(x[1]) + '</bdi> بالدم ' + (up ? 'بيرتفع' : 'بينزل') + '</div>'
            + '<bdi>' + esc(x[0]) + '</bdi> ' + LV[r[1]][r[2]] + ' لـ <bdi>CYP' + r[0] + '</bdi>، و<bdi>' + esc(x[1]) + '</bdi> ' + LV.s[s[2]] + ' لـ <bdi>CYP' + s[0] + '</bdi>.'
            + '<small>' + LV[r[1]][r[2]] + ' يعني ' + FX[r[1]][r[2]] + ' للركيزة الحساسة' + (s[2] < 3 ? '، ومع ركيزة متوسطة الحساسية الأثر أقل' : '') + '.' + (up ? '' : ' يعني مفعوله ممكن يضعف.') + '</small>'
            + (C.note && C.note[x[1]] && C.note[x[1]][0] === s[0] && up ? '<small>' + esc(C.note[x[1]][1]) + '</small>' : '') + '</div></div>');
        });
      });
    });
    if (!out.length) {
      var ka = !!C.d[a], kb = !!C.d[b];
      out.push('<div class="pdi-ln">ما في رابط CYP بين هالدواءين بالدليل.<small>'
        + (ka && kb ? 'الاتنين بالدليل بس ما بيشتركوا بإنزيم واحد كمثبط/محفّز وركيزة.' : 'مش كل دواء موجود بجدول FDA، فهاد ما بيعني إنه ما في تداخل من نوع تاني.') + '</small></div>');
    }
    // the game's own verdict for this pair, if it has one
    D.p.forEach(function (p) {
      if (!((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a))) return;
      var g = D.g[p[2]];
      out.push('<div class="pdi-ln"><b>باللعبة: ' + (g[0] ? (g[0] > 1 ? 'تداخل خطير' : 'في تداخل، انتبه') : 'آمنين') + '</b><br>' + esc(g[1]) + ' <a href="' + esc(g[2]) + '" target="_blank" rel="noopener" style="font-size:12px">المرجع</a></div>');
    });
    return out.join('');
  }
  function wireChecker() {
    var sa = root.querySelector('[data-ca]'), sb = root.querySelector('[data-cb]'), res = root.querySelector('[data-res]');
    if (!sa) return;
    function run() { ckA = sa.value; ckB = sb.value; res.innerHTML = check(ckA, ckB); pour(res); }
    sa.onchange = run; sb.onchange = run;
    root.querySelector('[data-sw]').onclick = function () { var t = sa.value; sa.value = sb.value; sb.value = t; run(); };
    run();
  }
  function cypView(q, enz) {
    var C = D.cyp; if (!C) return;
    var h = '<div class="pdi-in">' + top('CYP') + '<div class="pdi-box" style="gap:12px">'
      + '<div style="font-weight:700;font-size:17px">دليل CYP</div>'
      + checkerHtml()
      + '<div class="pdi-rule"><b>مثبط + ركيزة</b> لنفس الإنزيم: الركيزة بتتكسّر أبطأ فبترتفع بالدم.<br><b>محفّز + ركيزة</b>: الركيزة بتتكسّر أسرع فبينزل مستواها ومفعولها بيضعف.</div>'
      + '<input class="pdi-q" type="search" placeholder="دوّر على دواء (عربي أو إنجليزي)" value="' + esc(q) + '" data-q>'
      + '<div class="pdi-chips">' + ['all'].concat(C.e).map(function (e) { return '<button class="pdi-chip' + (e === enz ? ' on' : '') + '" data-e="' + e + '">' + (e === 'all' ? 'الكل' : e) + '</button>'; }).join('') + '</div>'
      + '<div data-list></div>'
      + '<div class="pdi-src">هاي أمثلة من جدول FDA، مش قائمة كاملة: إذا الدواء مش موجود هون ما بيعني إنه آمن. <a href="' + esc(C.src) + '" target="_blank" rel="noopener">المرجع (FDA)</a></div>'
      + '<button class="pdi-gh" data-home>رجوع للعبة</button></div></div>';
    root.innerHTML = h;
    root.querySelector('[data-x]').onclick = function () { close(); if (opts.onClose) opts.onClose(); };
    root.querySelector('[data-home]').onclick = home;
    wireChecker();
    var inp = root.querySelector('[data-q]');
    inp.oninput = function () { q = inp.value; list(); };
    root.querySelectorAll('[data-e]').forEach(function (b) { b.onclick = function () {
      enz = b.getAttribute('data-e'); root.querySelectorAll('[data-e]').forEach(function (x) { x.classList.toggle('on', x === b); }); list();
    }; });
    function list() {
      var box = root.querySelector('[data-list]'), t = q.trim().toLowerCase(), out = '';
      var names = Object.keys(C.d);
      if (t) {
        // search: every matching drug with all its roles
        names = names.filter(function (n) { return n.toLowerCase().indexOf(t) > -1 || (D.ar[n] || '').indexOf(q.trim()) > -1; });
        names.forEach(function (n) {
          var rs = C.d[n].filter(function (r) { return enz === 'all' || r[0] === enz; });
          if (rs.length) out += '<div class="pdi-row"><b>' + esc(n) + '</b><small>' + esc(D.ar[n] || '') + '</small><div class="pdi-tags">' + rs.map(function (r) { return tag(r, true); }).join('') + '</div></div>';
        });
        box.innerHTML = '<div class="pdi-sec">' + (out || '<p style="text-align:center;opacity:.6">ما في دواء بهالاسم بالدليل</p>') + '</div>';
        return;
      }
      // by enzyme: inhibitors, inducers, substrates — strongest first
      (enz === 'all' ? C.e : [enz]).forEach(function (e) {
        var s = '<div class="pdi-sec"><h3>CYP' + e + '</h3>';
        [['i', 'المثبطات'], ['n', 'المحفّزات'], ['s', 'الركائز']].forEach(function (k) {
          var rows = [];
          names.forEach(function (n) { C.d[n].forEach(function (r) { if (r[0] === e && r[1] === k[0]) rows.push([n, r]); }); });
          if (!rows.length) return;
          rows.sort(function (a, b) { return b[1][2] - a[1][2] || a[0].localeCompare(b[0]); });
          s += '<h4>' + k[1] + '</h4>' + rows.map(function (x) {
            return '<button class="pdi-row" data-d="' + esc(x[0]) + '"><b>' + esc(x[0]) + '</b><small>' + esc(D.ar[x[0]] || '') + '</small>' + tag(x[1]) + '</button>';
          }).join('');
        });
        out += s + '</div>';
      });
      box.innerHTML = out;
      // tap a drug = search for it, to see all its enzymes
      box.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () {
        q = b.getAttribute('data-d'); inp.value = q; enz = 'all';
        root.querySelectorAll('[data-e]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-e') === 'all'); });
        list(); root.scrollTop = 0;
      }; });
    }
    list();
  }
  // the CYP link between the two drugs of a pair, if the guide has one (inhibitor/inducer of an enzyme + substrate of the same enzyme)
  function cypLine(p) {
    var C = D.cyp; if (!C) return '';
    var out = [];
    [[p[0], p[1]], [p[1], p[0]]].forEach(function (x) {
      (C.d[x[0]] || []).forEach(function (r) {
        if (r[1] === 's') return;
        (C.d[x[1]] || []).forEach(function (s) {
          // <bdi> keeps the English names in place inside the Arabic line
          if (s[1] === 's' && s[0] === r[0]) out.push('<bdi>' + esc(x[0]) + '</bdi>: ' + LV[r[1]][r[2]] + ' لـ <bdi>CYP' + r[0] + '</bdi><br>↳ <bdi>' + esc(x[1]) + '</bdi>: ' + LV.s[s[2]] + ' لـ <bdi>CYP' + s[0] + '</bdi>');
        });
      });
    });
    return out.length ? '<span class="pdi-cy" dir="rtl">' + out.join('<br>') + '</span>' : '';
  }
  function home() {
    var s = load();
    root.innerHTML = '<div class="pdi-in">' + top('أعلى نتيجة ' + s.best) + '<div class="pdi-box"><div class="pdi-big">⚡ 60 ثانية</div>'
      + '<p>بيطلعلك دواءين على كرت. <b>اسحب يمين</b> إذا في بينهم تداخل، و<b>يسار</b> إذا آمنين مع بعض. أو اضغط الأزرار.</p>'
      + '<p>كل جواب صح +10، وكل 5 ورا بعض +5 زيادة. بالآخر بتشوف أغلاطك مع السبب والمرجع.</p>'
      + '<p style="opacity:.6;font-size:12.5px">' + D.p.length + ' زوج أدوية، كل معلومة من مرجع (StatPearls وغيره).</p>'
      + '<button class="pdi-go" data-go>ابدأ</button>' + (D.cyp ? '<button class="pdi-cb" data-cyp>دليل CYP: مين بيثبط ومين بيحفّز</button>' : '') + '</div></div>';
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
      // the buttons sit like the swipe (owner, 2026-12-12): «آمنين» on the left, «في تداخل» on the right, also in Arabic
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
      + '<button class="pdi-go" data-go>العب كمان</button>' + (D.cyp ? '<button class="pdi-cb" data-cyp>دليل CYP</button>' : '') + '<button class="pdi-gh" data-x>رجوع</button></div>';
    if (mistakes.length) {
      h += '<div style="font-weight:700;margin-top:4px">راجع أغلاطك</div>';
      mistakes.forEach(function (p) {
        var g = D.g[p[2]];
        h += '<div class="pdi-m"><b>' + esc(p[0]) + ' + ' + esc(p[1]) + '</b> · ' + (g[0] ? (g[0] > 1 ? 'تداخل خطير' : 'في تداخل') : 'آمنين') + '<br>' + esc(g[1]) + ' <a href="' + esc(g[2]) + '" target="_blank" rel="noopener">المرجع</a>' + cypLine(p) + '</div>';
      });
    }
    root.innerHTML = h + '</div>';
    wire();
  }
  window.pdMini = window.pdMini || {};
  window.pdMini.ddi = { open: open, close: close };
})();
