/* «الصيدلية مزحومة» styles (2026-11-19): loaded before rush.js and rush-shop.js. Themes: .t-old, .t-city (Old City arches), .t-mint; pharmacy sign styles .pdr-sb.s-plain / s-wood / s-neon / s-gold; light mode via html.pd-light. */
window.PD_RUSH_CSS = `
.pdr{position:fixed;inset:0;z-index:120;overflow:auto;font-family:'Readex Pro',system-ui,sans-serif;direction:rtl;color:#E8F5EE;background:radial-gradient(900px 500px at 90% -10%,rgba(56,189,248,.16),transparent 60%),#07120D;
 padding:calc(env(safe-area-inset-top) + 12px) 14px calc(env(safe-area-inset-bottom) + 14px);box-sizing:border-box}
html.pd-light .pdr{color:#0B2A1C;background:radial-gradient(900px 500px at 90% -10%,rgba(186,230,253,.7),transparent 60%),#F3FAF6}
.pdr.t-old{background:radial-gradient(700px 400px at 80% 0,rgba(251,191,36,.18),transparent 60%),#1c130b}html.pd-light .pdr.t-old{background:#f6ead6}
.pdr.t-city{background:radial-gradient(circle at 50% 120%,transparent 52px,rgba(214,196,160,.07) 53px,transparent 56px) 0 0/120px 90px,linear-gradient(#17140f,#0d0b08)}
html.pd-light .pdr.t-city{background:radial-gradient(circle at 50% 120%,transparent 52px,rgba(120,90,40,.12) 53px,transparent 56px) 0 0/120px 90px,#efe6d3}
.pdr.t-mint{background:radial-gradient(800px 500px at 10% 0,rgba(52,211,153,.25),transparent 60%),#04140f}html.pd-light .pdr.t-mint{background:#e3fbef}
.pdr *{box-sizing:border-box}.pdr button,.pdr input{font-family:inherit;-webkit-tap-highlight-color:transparent}.pdr button{cursor:pointer}
.pdr-in{max-width:520px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
.pdr-top{display:flex;align-items:center;gap:10px}
.pdr-x{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;display:grid;place-items:center;flex:none}
html.pd-light .pdr-x{border-color:rgba(11,42,28,.12);background:#fff}
.pdr-t{flex:1;font-size:18px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pdr-pill{height:32px;padding:0 12px;border-radius:999px;display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:700;background:rgba(253,230,138,.12);color:#FDE68A;border:1px solid rgba(253,230,138,.25);white-space:nowrap}
html.pd-light .pdr-pill{background:#FEF9C3;color:#854D0E;border-color:#FDE68A}
.pdr-hud{display:flex;gap:6px;flex-wrap:wrap}.pdr-hud .pdr-pill{background:rgba(255,255,255,.06);color:inherit;border-color:rgba(255,255,255,.12)}
html.pd-light .pdr-hud .pdr-pill{background:#fff;border-color:rgba(11,42,28,.1)}
.pdr-card{padding:14px;border-radius:22px;background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.13);display:flex;flex-direction:column;gap:9px}
html.pd-light .pdr-card{background:#fff;border-color:rgba(11,42,28,.09);box-shadow:0 12px 26px -20px rgba(16,90,60,.5)}
.pdr-walk{animation:pdrWalk .4s cubic-bezier(.3,1.3,.4,1)}@keyframes pdrWalk{from{opacity:0;transform:translateX(-50px)}to{opacity:1;transform:none}}
.pdr-pt{display:flex;align-items:center;gap:10px}.pdr-av{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:26px;background:rgba(255,255,255,.08);flex:none}
html.pd-light .pdr-av{background:#ECFDF5}
.pdr-pb{height:7px;border-radius:7px;background:rgba(255,255,255,.1);overflow:hidden}html.pd-light .pdr-pb{background:rgba(11,42,28,.08)}.pdr-pb i{display:block;height:100%;border-radius:7px}
.pdr-rx{direction:ltr;text-align:left;padding:10px 12px;border-radius:14px;background:#fffdf5;color:#2b2410;border:1px dashed #d6c79a;display:flex;flex-direction:column;gap:4px}
.pdr-rx small{font-size:10.5px;font-weight:700;letter-spacing:.12em;color:#a08a4a}
.pdr-rx div{font-size:15px;font-weight:700;display:flex;align-items:center;gap:6px}.pdr-rx div.done{text-decoration:line-through;opacity:.45}
.pdr-dot{width:10px;height:10px;border-radius:50%;flex:none}
.pdr-note{font-size:13.5px;padding:8px 12px;border-radius:12px;background:rgba(251,113,133,.12);color:#fda4af;border:1px solid rgba(251,113,133,.3)}
html.pd-light .pdr-note{background:#FFF1F2;color:#be123c;border-color:#fecdd3}
.pdr-shelf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pdr-box{min-height:58px;border-radius:15px;padding:6px 8px;color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center;
 background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);transition:transform .12s}
html.pd-light .pdr-box{background:#fff;border-color:rgba(11,42,28,.1)}
.pdr-box:active{transform:scale(.95)}.pdr-box b{font-size:13px;direction:ltr}.pdr-box span{font-size:11px;opacity:.6}.pdr-box.used{opacity:.3}
.pdr-box.shake{animation:pdrShake .3s}@keyframes pdrShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.pdr-row{display:flex;gap:8px}
.pdr-rej{flex:1;height:52px;border-radius:16px;font-weight:700;font-size:15px;color:#fda4af;background:rgba(251,113,133,.1);border:1.5px solid rgba(251,113,133,.45)}
html.pd-light .pdr-rej{color:#be123c;background:#FFF1F2}
.pdr-help{height:52px;padding:0 12px;border-radius:16px;font-weight:700;font-size:13px;color:inherit;background:rgba(147,197,253,.12);border:1px solid rgba(147,197,253,.35)}
.pdr-toast{padding:10px 12px;border-radius:14px;font-size:13.5px;line-height:1.6;animation:pdrPop .3s cubic-bezier(.3,1.5,.4,1)}
.pdr-toast.g{background:rgba(34,197,94,.14);color:#86efac;border:1px solid rgba(34,197,94,.4)}.pdr-toast.b{background:rgba(249,115,22,.14);color:#fdba74;border:1px solid rgba(249,115,22,.4)}
.pdr-toast.i{background:rgba(147,197,253,.12);color:#bfdbfe;border:1px solid rgba(147,197,253,.35)}
html.pd-light .pdr-toast.g{color:#15803d;background:#F0FDF4}html.pd-light .pdr-toast.b{color:#c2410c;background:#FFF7ED}html.pd-light .pdr-toast.i{color:#1d4ed8;background:#EFF6FF}
@keyframes pdrPop{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
.pdr-go{height:52px;border:0;border-radius:999px;font-weight:700;font-size:15.5px;color:#03131d;background:linear-gradient(135deg,#38bdf8,#a3e635);box-shadow:0 10px 24px -10px rgba(56,189,248,.8)}
.pdr-gh{height:48px;border-radius:999px;font-weight:600;color:inherit;background:transparent;border:1px solid rgba(255,255,255,.18)}html.pd-light .pdr-gh{border-color:rgba(11,42,28,.15)}
.pdr-big{font-size:44px;font-weight:700;text-align:center;color:#7dd3fc}html.pd-light .pdr-big{color:#0369a1}
.pdr-duck{position:relative;width:96px;height:96px;margin:0 auto;font-size:68px;line-height:96px;text-align:center}
.pdr-duck i{position:absolute;font-style:normal}.pdr-duck .cap{font-size:34px;top:-14px;right:14px}.pdr-duck .gl{font-size:24px;top:26px;right:30px}.pdr-duck .coat{font-size:34px;bottom:-6px;right:34px}
.pdr p{margin:0;font-size:13.5px;line-height:1.7;opacity:.85}
.pdr-m{padding:9px 12px;border-radius:14px;font-size:12.5px;line-height:1.6;background:rgba(251,113,133,.08);border:1px solid rgba(251,113,133,.25)}
html.pd-light .pdr-m{background:#FFF1F2;border-color:#fecdd3}.pdr-m a{color:#93c5fd}html.pd-light .pdr-m a{color:#1d4ed8}
.pdr-sb{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;padding:3px 12px;border-radius:12px}
.pdr-sb.s-plain{padding:0}
.pdr-sb.s-wood{color:#fff7e6;background:linear-gradient(180deg,#a16207,#713f12);border:2px solid #451a03;box-shadow:inset 0 2px 0 rgba(255,255,255,.2)}
.pdr-sb.s-neon{color:#ecfeff;border:2px solid #22d3ee;text-shadow:0 0 6px #22d3ee,0 0 14px #06b6d4;box-shadow:0 0 12px rgba(34,211,238,.5),inset 0 0 10px rgba(34,211,238,.25);animation:pdrNeon 3s infinite}
html.pd-light .pdr-sb.s-neon{color:#0e7490;background:#ecfeff}
@keyframes pdrNeon{0%,92%,100%{opacity:1}94%{opacity:.6}96%{opacity:1}97%{opacity:.7}}
.pdr-sb.s-gold{color:#422006;background:linear-gradient(135deg,#fde68a,#f59e0b 55%,#fde68a);border:1px solid #b45309}
.pdr-card>.pdr-sb{display:block;text-align:center;font-size:20px;font-weight:700;padding:10px}
.pdr-name{height:50px;border-radius:16px;padding:0 14px;font-size:17px;text-align:center;color:inherit;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.18)}
html.pd-light .pdr-name{background:#fff;border-color:rgba(11,42,28,.15)}.pdr-go[disabled]{opacity:.45}`;
