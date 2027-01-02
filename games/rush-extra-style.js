/* «الصيدلية مزحومة» — look of the shop extras (2026-11-20): themes «شارع مصري» (t-eg) and «صيدلية بالخليل» (t-heb), the cat, the lens tip,
   the stethoscope button, the duck's stethoscope and name badge, the certificate and the notebook. Used by rush-extra.js. */
window.PD_RUSHX_CSS = `
.pdr.t-eg{background:repeating-linear-gradient(45deg,rgba(45,212,191,.07) 0 14px,transparent 14px 28px),radial-gradient(700px 400px at 80% 0,rgba(251,191,36,.2),transparent 60%),#1a140b}
html.pd-light .pdr.t-eg{background:repeating-linear-gradient(45deg,rgba(13,148,136,.08) 0 14px,transparent 14px 28px),#f7ecd6}
.pdr.t-heb{background:linear-gradient(rgba(255,255,255,.05) 2px,transparent 2px) 0 0/100% 36px,linear-gradient(90deg,rgba(255,255,255,.04) 2px,transparent 2px) 0 0/72px 72px,radial-gradient(circle at 50% 120%,transparent 46px,rgba(214,196,160,.07) 47px,transparent 50px) 0 0/110px 80px,#1b1915}
html.pd-light .pdr.t-heb{background:linear-gradient(rgba(120,100,70,.12) 2px,transparent 2px) 0 0/100% 36px,linear-gradient(90deg,rgba(120,100,70,.09) 2px,transparent 2px) 0 0/72px 72px,#ece4d2}
.pdr-shelf{position:relative}.pdr-box{position:relative}
.pdx-cat{position:absolute;top:-30px;left:2px;z-index:2;width:44px;height:44px;border:0;background:none;font-size:32px;line-height:44px;padding:0;transition:transform .55s cubic-bezier(.3,1.4,.5,1)}
.pdx-cat i{position:absolute;top:-2px;right:-4px;font-size:13px;font-style:normal}
.pdx-cat.zz{filter:grayscale(.4);opacity:.75}
.pdx-paw{box-shadow:0 0 0 3px #fbbf24,0 0 22px rgba(251,191,36,.6) !important}
.pdx-paw:after{content:"🐾";position:absolute;top:-10px;left:-6px;font-size:20px}
.pdx-tip{position:absolute;bottom:calc(100% + 6px);right:0;left:0;z-index:3;padding:6px 8px;border-radius:12px;font-size:12px;font-weight:700;line-height:1.5;text-align:center;background:#0f172a;color:#fde68a;box-shadow:0 8px 20px -8px rgba(0,0,0,.6);animation:pdrPop .25s}
.pdx-steth{padding:9px 12px;border-radius:14px;border:1.5px dashed rgba(167,139,250,.6);background:rgba(167,139,250,.12);color:inherit;font:inherit;font-weight:700;font-size:13.5px}
.pdr-opt.pdx-gone{opacity:.25;text-decoration:line-through;pointer-events:none}
.pdr-duck .pdx-w{position:absolute;font-style:normal}
.pdr-duck .pdx-w.st{font-size:.42em;bottom:.06em;left:.12em;line-height:1}
.pdr-duck .pdx-w.bd{font-size:9px;line-height:1.4;bottom:.42em;right:.42em;padding:1px 5px;border-radius:6px;background:#fff;color:#0b2a1c;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap;max-width:70px;overflow:hidden;text-overflow:ellipsis}
.pdr-intro .pdr-duck .pdx-w.bd{transform:scaleX(-1)}
.pdx-cert{position:absolute;top:44px;left:14px;width:46px;padding:4px 2px;border-radius:6px;background:#fffbeb;border:3px solid #b45309;text-align:center;font-size:20px;line-height:1.1;box-shadow:0 4px 10px rgba(0,0,0,.35);animation:pdrPop .5s .6s both}
.pdx-cert small{display:block;font-size:8px;font-weight:800;color:#92400e}
.pdx-toast{position:fixed;left:50%;top:18px;z-index:9;transform:translateX(-50%);padding:10px 16px;border-radius:16px;background:#1e1b4b;color:#fde68a;font-weight:700;font-size:14px;box-shadow:0 12px 30px -10px rgba(0,0,0,.6);animation:pdrPop .35s}
.pdx-note{padding:10px 12px;border-radius:14px;font-size:12.5px;line-height:1.6;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12)}
html.pd-light .pdx-note{background:#fff;border-color:rgba(11,42,28,.1)}
.pdx-note.k{opacity:.45}.pdx-note b{direction:ltr;display:inline-block}.pdx-note a{color:#93c5fd}html.pd-light .pdx-note a{color:#1d4ed8}
.pdx-card{min-height:200px;padding:20px;border-radius:24px;display:flex;flex-direction:column;justify-content:center;gap:10px;text-align:center;cursor:pointer;background:linear-gradient(160deg,rgba(167,139,250,.2),rgba(56,189,248,.08));border:1.5px solid rgba(167,139,250,.45)}
html.pd-light .pdx-card{background:linear-gradient(160deg,#F5F3FF,#fff)}
.pdx-card b{font-size:18px;direction:ltr}.pdx-card p{margin:0;font-size:14px;line-height:1.7}
/* duck outfit placed on the 3D duck (it faces left): cap on the head, glasses on the eye, coat + stethoscope on the chest, badge on the body */
.pdr-duck i.cap,.pdr-duck i.gl,.pdr-duck i.coat,.pdr-duck i.pdx-w{line-height:1;right:auto;bottom:auto}
.pdr-duck i.cap{font-size:34px;left:17px;top:-12px;transform:rotate(-10deg)}
.pdr-duck i.gl{font-size:22px;left:19px;top:13px}
.pdr-duck i.coat{font-size:38px;left:9px;top:40px}
.pdr-duck i.pdx-w.st{right:auto;bottom:auto;font-size:28px;left:15px;top:44px}
.pdr-duck i.pdx-w.bd{right:auto;bottom:auto;font-size:9px;line-height:1.5;left:44px;top:62px;width:max-content;max-width:60px;padding:0 5px}
/* phones: when the pharmacy name and the top pill don't fit on one line, the pill moves to its own line so the full name shows */
.pdr .pdr-top{flex-wrap:wrap;row-gap:8px}
.pdr .pdr-top .pdr-t{flex:1 1 auto}`;
