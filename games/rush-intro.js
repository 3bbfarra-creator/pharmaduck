/* «الصيدلية مزحومة» opening clip (2026-11-20): about 3.5 s before each work day. The sun comes up, the duck (in its outfit from the shop)
   walks to the pharmacy, the shutter rolls up and the lights go on. The sign shows the pharmacy name with the sign style bought in the shop.
   Tap anywhere (or «تخطي») to skip. Called from rush.js: window.pdRushIntro.play(root, {title, sign, look, pro}, done). */
(function () {
  'use strict';
  var css = `
.pdr-intro{position:fixed;inset:0;z-index:6;overflow:hidden;direction:rtl;background:linear-gradient(#0b1a33,#1e3a5f 55%,#0b1a12 55%);animation:pdiSky 3.5s forwards}
html.pd-light .pdr-intro{background:linear-gradient(#93c5fd,#e0f2fe 55%,#d1fae5 55%)}
@keyframes pdiSky{to{filter:brightness(1.35) saturate(1.1)}}
.pdr-intro .sun{position:absolute;width:70px;height:70px;border-radius:50%;left:14%;top:46%;background:radial-gradient(circle,#fde68a,#f59e0b);box-shadow:0 0 50px #fbbf24;animation:pdiSun 3.5s ease-out forwards}
@keyframes pdiSun{to{top:12%}}
.pdr-intro .road{position:absolute;left:0;right:0;top:55%;height:14px;background:rgba(255,255,255,.12)}
.pdr-intro .shop{position:absolute;left:50%;bottom:45%;width:min(300px,76vw);height:200px;transform:translateX(-50%);border-radius:16px 16px 4px 4px;background:linear-gradient(#e7e5e4,#d6d3d1);box-shadow:0 20px 40px -20px rgba(0,0,0,.8)}
.pdr-intro .shop .sg{position:absolute;top:-30px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:19px;font-weight:700;padding:8px 16px;border-radius:12px;color:#0b2a1c;background:#fff;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);max-width:94%;overflow:hidden;text-overflow:ellipsis}
.pdr-intro .shop .sg.s-plain{padding:8px 16px}
.pdr-intro .cross{position:absolute;top:30px;right:14px;width:34px;height:34px;animation:pdiBlink .8s steps(2) infinite}
.pdr-intro .cross:before,.pdr-intro .cross:after{content:'';position:absolute;background:#22c55e;border-radius:3px;box-shadow:0 0 12px #22c55e}
.pdr-intro .cross:before{left:12px;top:0;width:10px;height:34px}.pdr-intro .cross:after{top:12px;left:0;width:34px;height:10px}
@keyframes pdiBlink{50%{opacity:.35}}
.pdr-intro .door{position:absolute;left:50%;bottom:0;width:120px;height:120px;transform:translateX(-50%);overflow:hidden;border-radius:6px 6px 0 0;background:radial-gradient(circle at 50% 40%,#fef3c7,#fbbf24 70%);box-shadow:inset 0 0 0 4px #78716c}
.pdr-intro .door .lit{position:absolute;inset:0;background:#1c1917;animation:pdiLit .3s 2.6s forwards}
@keyframes pdiLit{to{opacity:0}}
.pdr-intro .shut{position:absolute;inset:0;background:repeating-linear-gradient(#a8a29e 0 9px,#78716c 9px 11px);animation:pdiUp .7s 1.95s cubic-bezier(.6,0,.4,1) forwards}
@keyframes pdiUp{to{transform:translateY(-100%)}}
.pdr-intro .win{position:absolute;bottom:26px;width:52px;height:52px;border-radius:6px;background:#1c1917;box-shadow:inset 0 0 0 4px #78716c;animation:pdiWin .3s 2.7s forwards}
.pdr-intro .win.a{left:16px}.pdr-intro .win.b{right:16px}
@keyframes pdiWin{to{background:#fde68a;box-shadow:inset 0 0 0 4px #78716c,0 0 24px #fbbf24}}
.pdr-intro .walk{position:absolute;bottom:calc(45% - 6px);left:-90px;animation:pdiWalk 1.9s cubic-bezier(.3,.1,.4,1) forwards}
@keyframes pdiWalk{to{left:calc(50% - 40px)}}
.pdr-intro .walk .pdr-duck{transform:scaleX(-1);animation:pdiBob .32s ease-in-out 6 alternate}
@keyframes pdiBob{from{transform:scaleX(-1) translateY(0) rotate(-5deg)}to{transform:scaleX(-1) translateY(-8px) rotate(5deg)}}
.pdr-intro .key{position:absolute;bottom:calc(45% + 70px);left:calc(50% + 10px);font-size:26px;opacity:0;animation:pdiKey .6s 1.6s forwards}
@keyframes pdiKey{40%{opacity:1;transform:translateY(-10px) rotate(-20deg)}to{opacity:0;transform:translateY(-24px) rotate(20deg)}}
.pdr-intro .msg{position:absolute;left:0;right:0;bottom:16%;text-align:center;color:#fff;font-weight:700;font-size:17px;opacity:0;animation:pdiTx .5s 2.7s forwards;text-shadow:0 2px 8px rgba(0,0,0,.6)}
html.pd-light .pdr-intro .msg{color:#0b2a1c;text-shadow:none}
.pdr-intro .msg small{display:block;font-size:13px;font-weight:500;opacity:.85;margin-top:4px}
@keyframes pdiTx{to{opacity:1}}
.pdr-intro .skip{position:absolute;left:16px;bottom:calc(env(safe-area-inset-bottom) + 16px);height:38px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:#fff;font-family:inherit;font-size:13px}
.pdr-intro.out{animation:pdiOut .35s forwards}@keyframes pdiOut{to{opacity:0}}`;
  function esc(s) { return String(s).replace(/[&<>\"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function play(root, o, done) {
    if (!document.getElementById('pdri-css')) { var st = document.createElement('style'); st.id = 'pdri-css'; st.textContent = css; document.head.appendChild(st); }
    var L = o.look || {}, finished = false;
    var duck = '<div class="pdr-duck">🦆' + (L.cap ? '<i class="cap">🎓</i>' : '') + (L.glasses ? '<i class="gl">👓</i>' : '') + (L.coat ? '<i class="coat">🥼</i>' : '') + '</div>';
    var v = document.createElement('div'); v.className = 'pdr-intro'; v.setAttribute('aria-label', 'البطة بتفتح ' + o.title);
    v.innerHTML = '<span class="sun"></span><span class="road"></span>'
      + '<div class="shop"><div class="sg pdr-sb s-' + esc(o.sign || 'plain') + '">' + esc(o.title) + '</div><span class="cross"></span><span class="win a"></span><span class="win b"></span>'
      + '<div class="door"><span class="lit"></span><span class="shut"></span></div></div>'
      + '<div class="walk">' + duck + '</div><span class="key">🔑</span>'
      + '<div class="msg">صباح الخير يا دكتور ☀️<small>' + (typeof o.pro === 'string' && o.pro ? o.pro : o.pro ? '🔥 يوم «الصيدلي الجامد»' : 'يوم شغل جديد بيبلش') + '</small></div>'
      + '<button class="skip" type="button">تخطي ⏭</button>';
    root.appendChild(v);
    function finish() { if (finished) return; finished = true; v.classList.add('out'); setTimeout(function () { v.remove(); done(); }, 340); }
    v.onclick = finish;
    setTimeout(finish, 3600);
  }
  window.pdRushIntro = { play: play };
})();
