/* «الصيدلية مزحومة» shop (2026-11-19, more on 2026-11-20): upgrades that help in the game, and looks (themes, the pharmacy name and its sign style, the duck's outfit).
   The 2026-11-20 items (🩺 🔍 🛡️ 🐈 📒, themes t-eg / t-heb, 🩺 📛 for the duck, 🏅 certificate) work through rush-extra.js (window.pdRushX).
   Opened from rush.js: window.pdRushShop.open(root, state, save, back, top). Everything is saved in pd_rush. */
(function () {
  'use strict';
  var css = `
.pdr-tabs{display:flex;gap:6px;padding:4px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
html.pd-light .pdr-tabs{background:#fff;border-color:rgba(11,42,28,.1)}
.pdr-tab{flex:1;height:40px;border:0;border-radius:999px;font-weight:700;font-size:14px;color:inherit;background:transparent}
.pdr-tab.on{background:linear-gradient(135deg,#38bdf8,#a3e635);color:#03131d}
.pdr-it{display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12)}
html.pd-light .pdr-it{background:#fff;border-color:rgba(11,42,28,.09)}
.pdr-it .ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:26px;background:rgba(255,255,255,.07);flex:none}
html.pd-light .pdr-it .ic{background:#F1F7F3}
html:not(.pd-light) .pdr-it .ic img{filter:drop-shadow(0 0 5px rgba(255,255,255,.4))}
.pdr-it .tx{flex:1;min-width:0}.pdr-it .tx b{display:block;font-size:14.5px}.pdr-it .tx small{font-size:12px;opacity:.65;line-height:1.5}
.pdr-buy{min-width:84px;height:40px;padding:0 12px;border-radius:999px;border:0;font-weight:700;font-size:13px;color:#03131d;background:#7dd3fc}
.pdr-buy.own{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.2)}html.pd-light .pdr-buy.own{border-color:rgba(11,42,28,.18)}
.pdr-buy.on{background:#a3e635}.pdr-buy[disabled]{opacity:.45}
.pdr-lv{display:inline-flex;gap:3px;margin-top:4px}.pdr-lv i{width:14px;height:5px;border-radius:5px;background:rgba(255,255,255,.15)}.pdr-lv i.f{background:#38bdf8}
html.pd-light .pdr-lv i{background:rgba(11,42,28,.12)}
.pdr-sign{display:flex;gap:8px}.pdr-sign input{flex:1;min-width:0;height:44px;border-radius:14px;padding:0 12px;font-size:15px;color:inherit;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15)}
html.pd-light .pdr-sign input{background:#fff;border-color:rgba(11,42,28,.15)}`;
  var UP = [
    { k: 'chair', ic: '🪑', n: 'كراسي مريحة', d: 'المريض بيستنى ثانية زيادة مع كل مستوى', p: [40, 90, 160] },
    { k: 'shelf', ic: '🎨', n: 'رفوف ملونة', d: 'كل دوا بالوصفة إله لون، ونفس اللون على علبته بالرف', p: [70] },
    { k: 'heart', ic: '❤️', n: 'قلب زيادة', d: 'محاولة زيادة بكل يوم شغل', p: [80, 180] },
    { k: 'book', ic: '📖', n: 'كتيّب الجرعات', d: 'مرة باليوم بيقلك إذا الوصفة فيها غلط وليش', p: [90] },
    { k: 'helper', ic: '<img class="fe" src="https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/1f468-200d-2695-fe0f.webp" alt="👨‍⚕️" width="30" height="30">', n: 'مساعد صيدلي', d: 'مرة باليوم بيخدم مريض عنك', p: [120] },
    { k: 'steth', ic: '🩺', n: 'سماعة المتمرس', d: 'بسؤال الجرعة بـ«المتمرس» بتشيل خيار غلط، مرتين باليوم', p: [120] },
    { k: 'lens', ic: '🔍', n: 'عدسة المادة الفعالة', d: 'بـ«الجامد» و«المتمرس»: اضغط مطوّل على علبة وبيطلعلك اسمها العلمي، 3 مرات باليوم', p: [110] },
    { k: 'shield', ic: '🛡️', n: 'تأمين البيع', d: 'أول بيعة غلط بكل يوم ما بتاخد منك قلب', p: [150] },
    { k: 'cat', ic: '🐈', n: 'قطة الصيدلية', d: 'بتقعد عالرف، اضغط عليها مرة باليوم وبتنط على العلبة الصح 😄', p: [100] },
    { k: 'notes', ic: '📒', n: 'دفتر أخطائي', d: 'بيجمع أخطاءك من كل الأيام مع مراجعها، وفيه بطاقات مراجعة', p: [50] }
  ];
  var THEMES = [{ k: '', ic: '🌙', n: 'ليلي', p: 0 }, { k: 'mint', ic: '🌿', n: 'نعناع', p: 40 }, { k: 'old', ic: '🏺', n: 'صيدلية قديمة', p: 60 }, { k: 'city', ic: '🕌', n: 'البلدة القديمة', p: 90 }, { k: 'eg', ic: '🇪🇬', n: 'صيدلية بشارع مصري', p: 70 }, { k: 'heb', ic: '🇵🇸', n: 'صيدلية بالخليل', p: 70 }];
  var SIGNS = [{ k: 'plain', ic: '🔤', n: 'يافطة عادية', p: 0 }, { k: 'wood', ic: '🪵', n: 'يافطة خشب', p: 40 }, { k: 'neon', ic: '💡', n: 'يافطة نيون', p: 50 }, { k: 'gold', ic: '✨', n: 'يافطة ذهبية', p: 80 }];
  var WEAR = [{ k: 'coat', ic: '🥼', n: 'معطف أبيض للبطة', p: 40 }, { k: 'glasses', ic: '👓', n: 'نظارة', p: 30 }, { k: 'cap', ic: '🎓', n: 'قبعة تخرج', p: 60 }, { k: 'stetho', ic: '🩺', n: 'سماعة طبيب للبطة', p: 50 }, { k: 'badge', ic: '📛', n: 'بادج باسم صيدليتك', p: 40 }];
  var tab = 'up', msg = '';
  function esc(s) { return String(s).replace(/[&<>\"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open(root, S, save, back, top) {
    if (!document.getElementById('pdrs-css')) { var st = document.createElement('style'); st.id = 'pdrs-css'; st.textContent = css; document.head.appendChild(st); }
    function pay(p) { if (S.w < p) { msg = 'ناقصك ' + (p - S.w) + ' ₪ — اشتغل يوم كمان 💪'; return false; } S.w -= p; msg = 'تم الشراء ✓'; return true; }
    function item(ic, n, d, btn, extra, raw) { return '<div class="pdr-it"><span class="ic">' + ic + '</span><div class="tx"><b>' + esc(n) + '</b><small>' + (raw ? d : esc(d)) + '</small>' + (extra || '') + '</div>' + btn + '</div>'; }
    function draw() {
      var h = '<div class="pdr-in">' + top('💰 ' + S.w + ' ₪') + '<div class="pdr-tabs"><button class="pdr-tab' + (tab === 'up' ? ' on' : '') + '" data-tab="up">تطويرات</button><button class="pdr-tab' + (tab === 'look' ? ' on' : '') + '" data-tab="look">الشكل</button></div>';
      if (msg) h += '<div class="pdr-toast i">' + esc(msg) + '</div>';
      if (tab === 'up') {
        UP.forEach(function (u) {
          var lv = S.up[u.k] || 0, max = lv >= u.p.length, bar = '';
          if (u.p.length > 1) { bar = '<div class="pdr-lv">'; for (var i = 0; i < u.p.length; i++) bar += '<i class="' + (i < lv ? 'f' : '') + '"></i>'; bar += '</div>'; }
          h += item(u.ic, u.n, u.d, max ? (u.k === 'notes' && window.pdRushX ? '<button class="pdr-buy on" data-notes>افتح 📒</button>' : '<button class="pdr-buy own" disabled>✓ عندك</button>') : '<button class="pdr-buy" data-up="' + u.k + '">' + u.p[lv] + ' ₪</button>', bar);
        });
      } else {
        h += '<div style="font-weight:700">ثيم الصيدلية</div>';
        THEMES.forEach(function (t) {
          var own = !t.p || S.own['t_' + t.k], on = (S.look.theme || '') === t.k;
          h += item(t.ic, t.n, own ? 'عندك' : 'ثيم جديد للصيدلية', '<button class="pdr-buy' + (on ? ' on' : own ? ' own' : '') + '" data-th="' + t.k + '">' + (on ? 'مستعمل' : own ? 'استعمل' : t.p + ' ₪') + '</button>');
        });
        h += '<div style="font-weight:700">لبس البطة</div>';
        WEAR.forEach(function (w) {
          var own = S.own[w.k], on = S.look[w.k];
          h += item(w.ic, w.n, own ? (on ? 'لابسته' : 'عندك') : 'بيطلع على البطة بالصيدلية', '<button class="pdr-buy' + (on ? ' on' : own ? ' own' : '') + '" data-wr="' + w.k + '">' + (own ? (on ? 'شيله' : 'البس') : w.p + ' ₪') + '</button>');
        });
        var dz = window.pdRushX ? window.pdRushX.doses() : 0, lvc = '<div class="pdr-lv">'; for (var c = 0; c < 10; c++) lvc += '<i class="' + (c < dz / 5 ? 'f' : '') + '"></i>'; lvc += '</div>';
        h += item('🏅', 'شهادة «صيدلي متمرس»', dz >= 50 ? 'متعلقة على حيطة صيدليتك ✓' : 'جاوب 50 جرعة صح بـ«المتمرس» وبتتعلق بصيدليتك · ' + dz + '/50', '<button class="pdr-buy own" disabled>' + (dz >= 50 ? '🏅 عندك' : 'جائزة') + '</button>', dz >= 50 ? '' : lvc);
        h += '<div style="font-weight:700">اسم الصيدلية</div><div class="pdr-sign"><input data-name maxlength="26" value="' + esc(S.look.name || '') + '" placeholder="مثلاً: الشفاء"><button class="pdr-buy" data-save>حفظ</button></div>';
        h += '<div style="font-weight:700">شكل اليافطة</div>';
        SIGNS.forEach(function (g) {
          var own = !g.p || S.own['s_' + g.k], on = (S.look.sign2 || 'plain') === g.k;
          h += item(g.ic, g.n, '<span class="pdr-sb s-' + g.k + '">صيدلية ' + esc(S.look.name || '…') + '</span>', '<button class="pdr-buy' + (on ? ' on' : own ? ' own' : '') + '" data-sg="' + g.k + '">' + (on ? 'مستعملة' : own ? 'استعمل' : g.p + ' ₪') + '</button>', '', 1);
        });
      }
      h += '<button class="pdr-gh" data-back>رجوع للصيدلية</button></div>';
      root.innerHTML = h;
      root.querySelectorAll('[data-x],[data-back]').forEach(function (b) { b.onclick = function () { msg = ''; back(); }; });
      root.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-tab'); msg = ''; draw(); }; });
      root.querySelectorAll('[data-up]').forEach(function (b) { b.onclick = function () { var u = UP.filter(function (x) { return x.k === b.getAttribute('data-up'); })[0], lv = S.up[u.k] || 0; if (pay(u.p[lv])) { S.up[u.k] = lv + 1; save(); } draw(); }; });
      root.querySelectorAll('[data-th]').forEach(function (b) { b.onclick = function () { var t = THEMES.filter(function (x) { return x.k === b.getAttribute('data-th'); })[0]; if (t.p && !S.own['t_' + t.k]) { if (!pay(t.p)) { draw(); return; } S.own['t_' + t.k] = 1; } S.look.theme = t.k; save(); draw(); }; });
      root.querySelectorAll('[data-wr]').forEach(function (b) { b.onclick = function () { var w = WEAR.filter(function (x) { return x.k === b.getAttribute('data-wr'); })[0]; if (!S.own[w.k]) { if (!pay(w.p)) { draw(); return; } S.own[w.k] = 1; S.look[w.k] = 1; } else S.look[w.k] = !S.look[w.k]; save(); draw(); }; });
      root.querySelectorAll('[data-sg]').forEach(function (b) { b.onclick = function () { var g = SIGNS.filter(function (x) { return x.k === b.getAttribute('data-sg'); })[0]; if (g.p && !S.own['s_' + g.k]) { if (!pay(g.p)) { draw(); return; } S.own['s_' + g.k] = 1; } S.look.sign2 = g.k; save(); draw(); }; });
      var nb = root.querySelector('[data-notes]'); if (nb) nb.onclick = function () { msg = ''; window.pdRushX.notes(root, top, draw); };
      var sv = root.querySelector('[data-save]'); if (sv) sv.onclick = function () { var v = root.querySelector('[data-name]').value.replace(/^\s*صيدلية\s*/, '').trim().slice(0, 18); if (v.length < 2) { msg = 'اكتب اسم من حرفين أو أكتر'; draw(); return; } S.look.name = v; save(); msg = 'تم ✓ صارت «صيدلية ' + v + '»'; draw(); };
    }
    msg = ''; draw();
  }
  window.pdRushShop = { open: open };
})();
