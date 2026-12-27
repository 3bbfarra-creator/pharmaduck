/* «صفحة من برّا» (owner, 2026-12-14: «سوي صفحة من برا، واربطها بحسابات الطلاب وخلي الموقع يعدل عالتنسيق ليتناسب مع الوان
   وازرار باقي الموقع»): a whole page a developer makes outside the site (YouTube channels, a study tracker, anything new),
   uploaded at /dev/upload/page, checked, saved as a draft in dev_chal (slug «x-…», ch.kind 'xpage'), published by the owner,
   and shown at /c/<slug> by components/XPage.jsx. Its card goes where the developer chose: the site's menu ('pgm'), the games
   page ('pgg') or its link only ('pgl').
   It runs like an outside game (lib/builder/extgame.js buildDoc: sandboxed, no internet) with a few doors more, all through
   the site (postMessage), never from the page itself:
     pd.save(obj) / pd.load() / localStorage  kept in pd_xp_<slug>, which goes with the student's account (lib/account.js syncs
                                              every saved item) and «نقل تقدمي»
     pd.user                                  {name} of the signed-in student, or null
     pd.subjects                              the site's subjects [{k, name, en}] (and the published built challenges)
     pd.achievements / pd.earned / pd.achieve(id)  the page's own achievements, declared in the file (see readAch), kept per
                                              account in pd_xp_ach; the site shows a card when one is earned
     pd.video(url)                            a YouTube video or playlist, played by the site above the page (youtube-nocookie)
     pd.go(path)                              opens a page of the site («/c/…», «/toxicology»…)
     pd.timer.start({sub, mins}) / .stop() / .state / .on(fn)  the study timer for Study Tracker pages (lib/studyTimer.js): kept
                                              on the student's account, so it carries on when they come back; a full hour is an achievement
   «لبّسها شكل الموقع» (always on since 2026-12-19, owner: «خليه تلقائي»; an old ch.skin false is ignored): SKIN_CSS and SKIN_JS turn the page's own colours into the site's
   (backgrounds into --pd-bg / --pd-card, coloured ones into --pd-c, green and red into --pd-ok / --pd-bad, text into
   --pd-text / --pd-muted), and its buttons, fields and font into the site's, following the student's theme. */

export const XP_MAX = 1700000;
// 'pgh' (owner, 2026-12-18: «زر تخليني اختار مكان الصفحة اذا بدي اياها تظهر بالرئيسية»): a button among the home page's buttons
export const XP_GROUPS = [['pgm', 'بالقائمة'], ['pgh', 'بالرئيسية'], ['pgg', 'بصفحة الألعاب'], ['pgl', 'رابط بس']];
export const XP_ACH_MAX = 40;
/* «بالقائمة» and where in the menu: lib/builder/xpPlace.js (small, since the header loads it on every page) */
export { XP_PLACES, isMenuGrp, placeOf } from '@/lib/builder/xpPlace';
export const isXp = (m) => /^x-/.test((m && m.slug) || '');

// the site's own subjects, for pd.subjects (the built challenges published on the site are added by the viewer)
export const SUBJECTS = [
  ['pharma', 'تحدي الفارما', 'Pharmacology'], ['org', 'الكيمياء العضوية', 'Organic Chemistry'], ['med', 'الكيمياء الطبية', 'Medicinal Chemistry'],
  ['bio', 'الكيمياء الحيوية', 'Biochemistry'], ['anat', 'الأناتومي', 'Anatomy'], ['bot', 'الصيدلة النباتية', 'Pharmacognosy'],
  ['res', 'الأساليب والبحث العلمي', 'Research Methodology'], ['mic', 'المايكرو', 'Microbiology'], ['ceu', 'الصيدلانيات', 'Pharmaceutics'],
  ['pat', 'الباثو', 'Pathology'], ['phys', 'فسيولوجية الأمراض', 'Pathophysiology'], ['gen', 'علم الوراثة الجزيئي', 'Molecular Genetics'],
  ['tox', 'علم السموم', 'Toxicology'], ['dd', 'تصميم الدواء', 'Drug Design'], ['rx', 'العلاجيات الدوائية', 'Pharmacotherapy'],
].map(([k, name, en]) => ({ k, name, en }));

/* the achievements a page declares, in its own file:
   <script type="application/json" id="pd-achievements">[{"id":"h1","name":"أول ساعة","d":"ادرس ساعة كاملة","ic":"⏱️"}]</script> */
export function readAch(html) {
  const m = /<script\b[^>]*\bid\s*=\s*["']pd-achievements["'][^>]*>([\s\S]*?)<\/script>/i.exec(String(html || ''));
  if (!m) return { list: [], bad: false, found: false };
  let j;
  try { j = JSON.parse(m[1].trim()); } catch { return { list: [], bad: true, found: true }; }
  if (!Array.isArray(j)) return { list: [], bad: true, found: true };
  const seen = new Set(), list = [];
  j.forEach((a) => {
    if (!a || typeof a !== 'object') return;
    const id = String(a.id || '').trim().slice(0, 40), name = String(a.name || '').trim().slice(0, 60);
    if (!/^[\w-]+$/.test(id) || !name || seen.has(id) || list.length >= XP_ACH_MAX) return;
    seen.add(id);
    list.push({ id, name, d: String(a.d || '').trim().slice(0, 140), ic: String(a.ic || '🏅').trim().slice(0, 8) });
  });
  return { list, bad: false, found: true };
}

/* a YouTube link → what the site's player opens (a video, a playlist, or a video in a playlist); null when it is not YouTube */
export function ytOf(url) {
  const u = String(url || '').trim();
  if (/^[\w-]{11}$/.test(u)) return { v: u };
  if (/^(PL|UU|OL|FL|RD)[\w-]{10,}$/.test(u)) return { list: u };
  let x;
  try { x = new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u); } catch { return null; }
  const h = x.hostname.replace(/^(www\.|m\.|music\.)/, '');
  if (!/^(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(h)) return null;
  const list = (x.searchParams.get('list') || '').match(/^[\w-]{10,}$/) ? x.searchParams.get('list') : '';
  let v = '';
  if (h === 'youtu.be') v = x.pathname.slice(1, 12);
  else if (x.pathname === '/watch') v = x.searchParams.get('v') || '';
  else { const p = x.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{11})/); if (p) v = p[2]; }
  if (!/^[\w-]{11}$/.test(v) || v === 'videoseries') v = '';   // embed/videoseries?list= is a playlist, not a video
  if (!v && !list) return null;
  return { ...(v ? { v } : {}), ...(list ? { list } : {}) };
}
export const ytEmbed = (y) => (y.v
  ? `https://www.youtube-nocookie.com/embed/${y.v}?autoplay=1&rel=0${y.list ? `&list=${y.list}` : ''}`
  : `https://www.youtube-nocookie.com/embed/videoseries?list=${y.list}&autoplay=1&rel=0`);

// the page may show YouTube thumbnails (i.ytimg.com); everything else from outside stays out
export const XP_KEEP = /^https:\/\/(i\d?\.ytimg\.com|img\.youtube\.com)\//i;
export const XP_CSP_IMG = 'img-src data: blob: https://i.ytimg.com https://i1.ytimg.com https://i2.ytimg.com https://i3.ytimg.com https://i4.ytimg.com https://img.youtube.com';

/* the checks before saving: what has to pass (bad), and what the developer should know (warn) */
export function pageChecks(html, statics) {
  const h = String(html || '');
  const st = statics(h.replace(/<script\b[^>]*\bid\s*=\s*["']pd-achievements["'][^>]*>[\s\S]*?<\/script>/i, ''));
  // outside files: YouTube thumbnails are fine, the rest stays out
  let ext = st.ext;
  if (ext[0] === 'bad') {
    const rest = (ext[1] || '').replace(/^من برّا: /, '').split('، ').filter((u) => u && !/ytimg\.com|img\.youtube\.com/i.test(u) && !/^و\d+ كمان$/.test(u));
    ext = rest.length ? ['bad', `من برّا: ${rest.join('، ')}`] : ['ok'];
  }
  const a = readAch(h);
  const ytLinks = /<iframe\b[^>]*youtube/i.test(h);
  return [
    ['file', 'صفحة HTML', st.file],
    ['size', 'الحجم', h.length <= XP_MAX ? ['ok', `${Math.round(h.length / 1000)} KB`] : ['bad', `${Math.round(h.length / 1000)} KB، والحد 1700 KB.`]],
    ['ext', 'كل الملفات جوّا الصفحة', ext],
    ['net', 'ما بتتصل بالنت', st.net],
    ['yt', 'فيديوهات يوتيوب', ytLinks ? ['warn', 'فيها iframe ليوتيوب: ما رح يشتغل. استعمل pd.video(رابط) والموقع بيشغّله.'] : /\bpd\.video\s*\(/.test(h) ? ['ok', 'بتشغّلها عن طريق pd.video'] : ['ok', 'ما فيها فيديوهات']],
    ['ach', 'الإنجازات', a.bad ? ['bad', 'بلوك pd-achievements مش JSON صحيح (لازم قائمة [ … ]).'] : a.list.length ? ['ok', `${a.list.length} إنجاز: ${a.list.slice(0, 4).map((x) => x.name).join('، ')}${a.list.length > 4 ? '…' : ''}`] : /\bpd\.achieve\s*\(/.test(h) ? ['warn', 'بتنادي pd.achieve بس ما في بلوك pd-achievements: ما رح ينعطى ولا إنجاز.'] : ['ok', 'ما فيها إنجازات']],
    ['save', 'الحفظ بحساب الطالب', /\bpd\.(save|load)\s*\(|localStorage/.test(h) ? ['ok', 'بتحفظ، والحفظ بيمشي مع حساب الطالب'] : ['ok', 'ما بتحفظ إشي']],
    ['modal', 'بدون alert و confirm', st.modal],
  ];
}

/* the extra doors (after the games' pd in extgame.js); plain ES5 */
export const XSDK = `(function(){var X=__X__,P=window.parent,pd=window.pd||{},E=X.earned||{};
function post(t,x){try{P.postMessage({pd:1,t:t,x:x},'*')}catch(e){}}
pd.page=true;pd.user=X.user||null;pd.subjects=X.subjects||[];pd.achievements=X.ach||[];pd.earned=E;
pd.achieve=function(id){id=String(id||'');var ok=false;for(var i=0;i<pd.achievements.length;i++)if(pd.achievements[i].id===id)ok=true;if(!ok||E[id])return false;E[id]=Date.now();post('achieve',id);return true};
pd.video=function(u){post('video',String(u||'').slice(0,400))};
pd.go=function(p){post('go',String(p||'').slice(0,200))};
var L=[];pd.timer={state:X.timer||{running:false,total:0,by:{},days:{},hours:0},
start:function(o){o=o&&typeof o==='object'?o:{sub:o};post('timer',{'do':'start',sub:String(o.sub||''),mins:+o.mins||0})},
stop:function(){post('timer',{'do':'stop'})},on:function(f){if(typeof f==='function')L.push(f)}};
var Q={},qn=0,TL=[];
function ask(t,x){return new Promise(function(ok,no){var id=++qn;Q[id]=[ok,no];post('ask',{id:id,t:t,x:x===undefined?null:x});setTimeout(function(){if(Q[id]){delete Q[id];no(new Error('ما وصل رد من الموقع'))}},25000)})}
function vars(t){var r=document.documentElement.style,m={bg:'--pd-bg',text:'--pd-text',muted:'--pd-muted',card:'--pd-card',line:'--pd-line',c:'--pd-c',shine:'--pd-shine',ink:'--pd-shine-ink',edge:'--pd-shine-edge'};for(var k in m)if(t[k])r.setProperty(m[k],t[k]);r.setProperty('color-scheme',t.dark?'dark':'light')}
pd.lang=X.lang||pd.lang||'ar';pd.theme=pd.theme||{};pd.theme.dark=X.dark!==false;pd.onTheme=function(f){if(typeof f==='function')TL.push(f)};
pd.say=function(m){post('say',String(m||'').slice(0,200))};
pd.questions=function(sub){return ask('questions',String(sub||''))};
pd.progress=function(){return ask('progress')};
pd.saves=function(){return ask('saves')};
pd.board={submit:function(n){return ask('score',Math.round(+n||0))},top:function(){return ask('top')}};
pd.remind=function(text,when){var at=when instanceof Date?when.getTime():+when||0;if(at>0&&at<1e11)at=Date.now()+at*60000;return ask('remind',{text:String(text||''),at:at})};
pd.reminders=function(){return ask('reminders')};pd.remind.cancel=function(id){return ask('unremind',id==null?null:String(id))};
pd.drugOfDay=function(){return ask('dod')};
pd.pharmacist=function(){return ask('fun')};
pd.fav={list:function(){return ask('favs')},open:function(){post('favs',1)}};
pd.reward=function(){return ask('reward')};pd.rewardInfo=X.reward||null;
window.addEventListener('message',function(e){if(e.source!==P)return;var d=e.data,i;if(!d)return;
if(d.pdT===1&&d.s){pd.timer.state=d.s;for(i=0;i<L.length;i++){try{L[i](d.s)}catch(x){}}}
else if(d.pdR===1&&Q[d.id]){var q=Q[d.id];delete Q[d.id];if(d.ok)q[0](d.data);else q[1](new Error(String(d.err||'ما زبط')))}
else if(d.pdTh===1&&d.t){for(var k in d.t)pd.theme[k]=d.t[k];pd.lang=d.lang||pd.lang;vars(d.t);for(i=0;i<TL.length;i++){try{TL[i]({dark:pd.theme.dark,lang:pd.lang})}catch(x){}}}});
/* the page's height (owner, 2026-12-19: «بعد ما تفتح عرض المادة، بتبين باقي الصفحة فاضية وطويلة كثير لتحت»): scrollHeight inside a frame
   is never less than the frame itself, so a page could only grow. Measured instead as the lowest bottom of what is drawn, leaving
   out boxes as tall as the frame (a min-height:100vh wrapper) and fixed bars, so it shrinks when a screen gets shorter. */
/* (owner, 2026-12-19: «لسا الفراغ ضايل»): while a screen covers the frame (fixed or absolute, frame-wide and frame-tall: «عرض المادة» over the
   library), the height is that screen's own content, not the page under it, which made it stretch over empty space */
var lastH=0,fq=0;function coverOf(all,vh){var top=null;for(var i=0;i<all.length;i++){var el=all[i];if(!el.children.length)continue;var r=el.getBoundingClientRect();
if(r.height<vh-2||r.width<innerWidth*0.8||r.top>2)continue;var cs=getComputedStyle(el);if((cs.position==='fixed'||cs.position==='absolute')&&cs.display!=='none'&&cs.visibility!=='hidden'&&cs.opacity!=='0')top=el}return top}
function measure(){var b=document.body;if(!b)return 0;var vh=innerHeight,all0=b.getElementsByTagName('*'),ov=coverOf(all0,vh);
if(ov){var o=ov.getBoundingClientRect(),mo=0,in_=ov.getElementsByTagName('*');for(var j=0;j<in_.length;j++){var e=in_[j],tg=e.tagName;if(tg==='SCRIPT'||tg==='STYLE'||tg==='TEMPLATE'||tg==='BR')continue;var q=e.getBoundingClientRect();if(!q.width&&!q.height)continue;
if(q.height>=vh-2&&e.children.length)continue;var ps=getComputedStyle(e).position;if(ps==='fixed'||ps==='sticky'&&q.bottom>=vh-2)continue;var y=q.bottom-o.top+ov.scrollTop+(parseFloat(getComputedStyle(e).marginBottom)||0);if(y>mo)mo=y}
if(mo>0)return Math.ceil(mo+(parseFloat(getComputedStyle(ov).paddingBottom)||0)+2)}
var sy=window.scrollY||0,m=0,all=all0;
for(var i=0;i<all.length;i++){var el=all[i],t=el.tagName;if(t==='SCRIPT'||t==='STYLE'||t==='TEMPLATE'||t==='BR')continue;var r=el.getBoundingClientRect();if(!r.width&&!r.height)continue;
if(r.height>=vh-2&&el.children.length)continue;if(r.bottom>=vh-2){var p=getComputedStyle(el).position;if(p==='fixed'||p==='sticky')continue}if(r.bottom+sy>m)m=r.bottom+sy}
var bs=getComputedStyle(b);return Math.ceil(m+(parseFloat(bs.paddingBottom)||0)+(parseFloat(bs.marginBottom)||0)+2)}
function fit(){fq=0;var h=measure();if(h>0&&Math.abs(h-lastH)>4){lastH=h;post('height',h)}}
function refit(){if(!fq){fq=1;(window.requestAnimationFrame||setTimeout)(fit)}}
window.addEventListener('load',function(){fit();try{var ro=new ResizeObserver(refit);ro.observe(document.body);ro.observe(document.documentElement)}catch(e){}
try{new MutationObserver(refit).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden','open']})}catch(e){}setInterval(refit,2000)});
/* videos (owner, 2026-12-19: «الفيديو ما بيشتغل»): the frame can't open YouTube itself (no new tabs, no outside frames), so a YouTube
   link, window.open of one, and a YouTube <iframe> (its blocked address kept by buildDoc in data-pd-src) open the site's player, pd.video */
var YT=/^(https?:)?\\/\\/([\\w-]+\\.)?(youtube\\.com|youtube-nocookie\\.com|youtu\\.be)\\//i;
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;var h=a.getAttribute('href')||'';if(YT.test(h)){e.preventDefault();e.stopPropagation();pd.video(h)}},true);
var wo=window.open;window.open=function(u){if(YT.test(String(u||''))){pd.video(String(u));return null}try{return wo.apply(window,arguments)}catch(x){return null}};
function ytFrame(f){var u=f.getAttribute('data-pd-src')||f.getAttribute('src')||'';if(!YT.test(u)||f.getAttribute('data-pd-yt'))return;f.setAttribute('data-pd-yt','1');
var id=(/(?:embed\\/|[?&]v=|youtu\\.be\\/|shorts\\/)([\\w-]{11})/.exec(u)||[])[1],cs=getComputedStyle(f),w=f.offsetWidth||parseInt(f.getAttribute('width'),10)||0,hh=f.offsetHeight||parseInt(f.getAttribute('height'),10)||0;
var bt=document.createElement('button');bt.type='button';bt.className='pd-yt';bt.setAttribute('aria-label','شغّل الفيديو');
bt.style.cssText='display:'+(cs.display==='inline'?'inline-block':cs.display||'block')+';width:'+(w?w+'px':'100%')+';max-width:100%;aspect-ratio:16/9;'+(hh&&w?'height:'+hh+'px;':'')+'border:0;border-radius:'+(cs.borderRadius||'12px')+';cursor:pointer;background:#000 center/cover no-repeat'+(id?' url(https://i.ytimg.com/vi/'+id+'/hqdefault.jpg)':'')+';position:relative';
bt.innerHTML='<svg viewBox="0 0 68 48" width="68" height="48" style="position:absolute;inset:0;margin:auto"><path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.3.3 34 .3 34 .3s-21.3 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 12.9.1 24 .1 24s0 11.1 1.4 16.3a8.5 8.5 0 0 0 6 6C12.7 47.7 34 47.7 34 47.7s21.3 0 26.5-1.4a8.5 8.5 0 0 0 6-6c1.4-5.2 1.4-16.3 1.4-16.3s0-11.1-1.4-16.3z" fill="red"/><path d="M45 24 27 14v20z" fill="#fff"/></svg>';
bt.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();pd.video(u)});if(f.parentNode)f.parentNode.replaceChild(bt,f)}
function ytAll(root){if(!root||!root.querySelectorAll)return;if(root.tagName==='IFRAME')ytFrame(root);var l=root.querySelectorAll('iframe');for(var i=0;i<l.length;i++)ytFrame(l[i])}
function ytStart(){ytAll(document.body);try{new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes')ytFrame(m.target);else m.addedNodes.forEach(function(n){if(n.nodeType===1)ytAll(n)})})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']})}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ytStart);else ytStart();
window.pd=pd})();`;

/* «لبّسها شكل الموقع»: the site's font, buttons and fields over the page's own (after its styles, so these win) */
/* (owner, 2026-12-19: «مش مبينة كإنها صفحة أساسية بالموقع… حتى الخط مش زي باقي الموقع»): the page is see-through over the site's own
   background (components/XPage.jsx gives the frame no box), and every text takes the site's font, icon fonts left alone */
export const SKIN_CSS = `html,body{background:transparent!important;color:var(--pd-text)!important}
body,body :not(svg):not(svg *):not(i):not([class*=icon]):not([class*=Icon]):not([class^=fa]):not([class*=" fa"]):not([class*=material]):not([class*=symbol]):not(code):not(pre):not(kbd){font-family:'Readex Pro','Cairo',system-ui,sans-serif!important}
button,[type=button],[type=submit],[role=button]{border-radius:12px!important;font-weight:800!important;min-height:40px;border-width:1px!important;cursor:pointer}
input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{background:var(--pd-card)!important;color:var(--pd-text)!important;border:1px solid var(--pd-line)!important;border-radius:10px!important;min-height:40px}
input[type=checkbox],input[type=radio],input[type=range],progress{accent-color:var(--pd-c)}
a{color:var(--pd-c)}
hr{border-color:var(--pd-line)!important}
::selection{background:color-mix(in srgb,var(--pd-c) 35%,transparent)}
[data-pd-under],[data-pd-under] *{visibility:hidden!important}
[data-pd-layer=on]{overflow:visible!important}
html.pd-fit,html.pd-fit *{scrollbar-width:none!important}
html.pd-fit ::-webkit-scrollbar{display:none!important}`;

/* … and its colours (owner, 2026-12-17: «لما تضغط عرض المادة بتظهر خربان»: a solid background stays solid, so a screen drawn over
   another one hides it: a full-screen layer takes the page colour, any other solid box an opaque card colour; only see-through
   ones take the see-through card) — each element's own colour (not the one it inherits) is matched to the site's by how colourful and how
   light it is; green and red keep their meaning. Runs on load and on every change the page makes.
   (owner, 2026-12-17: «ما بتتلبس الثيم بيضل نفس اللون والكلام ممكن يخرب»: colours in any format are read (hex, rgb, oklch… through a
   canvas), the page's own colour variables are matched too, dark navy is no longer taken for a bright colour, gradient text keeps
   showing, one bad element can't stop the rest, and text that would not read on what is under it takes a colour that reads.)
   (owner, 2026-12-18: «الموقع نفسه ما يقدر يعدل عالخط ليتناسب مع الباقي؟ … ابنيه»: in outside pages only (PD_FIT, set by xpDoc;
   games keep their sizes), each text's size is brought to the site's own: 13 small, 15 any plain text, and for headings and bold
   text 15, 17 card and section titles, 20 headings, 26 and 30 page titles; a line height in px shrinks with it.)
   (owner, 2026-12-18: «لما يكون فيه بطاقة هيك ملونة وشفافة تضلها شفافة مش تصير البطاقة كلها بنفس اللون غامق … خلي التعديل لكل شي من برا»:
   a see-through tinted background (a colour, a gradient or a colour variable, pale ones too) stays see-through and tinted, in the
   site's matching colour, in pages, games and challenges alike.) */
export const SKIN_JS = `(function(){var SET=new WeakMap(),busy=false,q=[],sched=0,SITE=[],BG=null,CC={},cx=null,
FORM={INPUT:1,TEXTAREA:1,SELECT:1,OPTION:1},SKIP={SCRIPT:1,STYLE:1,CANVAS:1,VIDEO:1,IMG:1,IFRAME:1,svg:1,path:1,TEMPLATE:1,NOSCRIPT:1,BR:1,LINK:1,META:1,HEAD:1,TITLE:1};
function col(c){if(!c||c==='transparent'||c==='none')return null;if(CC.hasOwnProperty(c))return CC[c];var m=/^rgba?\\(([^)]+)\\)$/.exec(String(c).trim()),v=null;
var hx=/^#([0-9a-f]{3,8})$/i.exec(String(c).trim());if(hx){var h=hx[1];if(h.length<5)h=h.split('').map(function(x){return x+x}).join('');v={r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16),a:h.length>6?parseInt(h.slice(6,8),16)/255:1}}else if(m){var p=m[1].split(/[\\s,\\/]+/).filter(Boolean).map(function(s){return /%$/.test(s)?parseFloat(s)/100:parseFloat(s)});v={r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
else{try{if(!cx){var cv=document.createElement('canvas');cv.width=cv.height=1;cx=cv.getContext('2d',{willReadFrequently:true})}cx.fillStyle='#010203';cx.fillStyle=c;
if(cx.fillStyle!=='#010203'||/010203/.test(c)){cx.clearRect(0,0,1,1);cx.fillRect(0,0,1,1);var d=cx.getImageData(0,0,1,1).data;v={r:d[0],g:d[1],b:d[2],a:d[3]/255}}}catch(e){}}
CC[c]=v;return v}
function hsl(c){var r=c.r/255,g=c.g/255,b=c.b/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn,s=d?d/(1-Math.abs(2*l-1)):0,h=0;
if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360}return{h:h,s:s,l:l}}
function bright(x){return x.s>0.35&&x.l>0.22&&x.l<0.86}
function tint(x){return x.s>0.25&&x.l>0.1&&x.l<0.97}
function see(x,a,ok){return'color-mix(in srgb,'+tone(x,ok)+' '+Math.max(12,Math.min(35,Math.round(a*100)))+'%,transparent)'}
/* (owner, 2026-12-19: «الازرار ما بتتبع الثيم»): green stays the site's «right» green only where the page says so (ok, correct, success… in a
   class, id or variable name, the element's or up to two above it); any other green is the page's main colour and takes the theme's */
function okish(v){return /(^|[^a-z])(ok|success|correct|right|good|true|done|pass|valid|win)([^a-z]|$)/i.test(String(v||''))}
function mean(el){for(var p=el,i=0;p&&p.nodeType===1&&i<3;p=p.parentElement,i++){var c=p.className;if(okish(c&&c.baseVal!==undefined?c.baseVal:c)||okish(p.id))return true}return false}
function tone(x,ok){if(x.h>=85&&x.h<=165)return ok?'var(--pd-ok)':'var(--pd-c)';if(x.h<=18||x.h>=340)return'var(--pd-bad)';return'var(--pd-c)'}
function lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b)}
function ratio(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
function near(a,b){return a&&b&&Math.abs(a.r-b.r)+Math.abs(a.g-b.g)+Math.abs(a.b-b.b)<10}
function site(c){for(var i=0;i<SITE.length;i++)if(near(c,SITE[i]))return i+1;return 0}
/* (2026-12-19) an element's own inline value is kept (O) and put back on a redo (theme change): removing ours used to drop a colour the
   page wrote inline (style="background:#1a7f5a"), so its buttons lost their colour after the theme changed */
var O=new WeakMap();
function put(el,k,v){var m=SET.get(el);if(!m){m={};SET.set(el,m)}var o=O.get(el);if(!o){o={};O.set(el,o)}if(!(k in o))o[k]=[el.style.getPropertyValue(k),el.style.getPropertyPriority(k)];el.style.setProperty(k,v,'important');m[k]=el.style.getPropertyValue(k)}
function clear(el){var m=SET.get(el);if(!m)return;var o=O.get(el)||{};for(var k in m)if(el.style.getPropertyValue(k)===m[k]){var w=o[k];if(w&&w[0])el.style.setProperty(k,w[0],w[1]);else el.style.removeProperty(k)}SET.delete(el);O.delete(el)}
function cover(el,cs){if(cs.position!=='fixed'&&cs.position!=='absolute')return false;var r=el.getBoundingClientRect();return r.width>=innerWidth*0.8&&r.height>=innerHeight*0.6}
function card(el,cs,a){return a<0.85?'var(--pd-card)':cover(el,cs)?'var(--pd-bg)':'color-mix(in srgb,var(--pd-text) 7%,var(--pd-bg))'}
function readSite(){var cs=getComputedStyle(document.documentElement);SITE=['--pd-bg','--pd-c','--pd-ok','--pd-bad','--pd-text'].map(function(n){return col(cs.getPropertyValue(n).trim())}).filter(Boolean)}
function pageBg(){var st=document.getElementById('pd-skin'),v=null,t=null;try{if(st)st.disabled=true;var b=getComputedStyle(document.body);v=col(b.backgroundColor);t=col(b.color);
if(!v||v.a<0.1)v=col(getComputedStyle(document.documentElement).backgroundColor)}catch(e){}if(st)st.disabled=false;
if(v&&v.a>=0.1)return v;return t&&hsl(t).l>0.6?{r:17,g:17,b:17,a:1}:{r:255,g:255,b:255,a:1}}
function vars(){var bg=hsl(BG),dark=bg.l<0.5,out=[];
function scan(rules){for(var i=0;i<rules.length;i++){var r=rules[i];if(!r.selectorText){if(r.cssRules)try{scan(r.cssRules)}catch(e){}continue}
var sel=r.selectorText,tgt=/(^|,)\\s*(:root|html)(?![\\w-])/.test(sel)?document.documentElement:/(^|,)\\s*body(?![\\w-])/.test(sel)?document.body:null;if(!tgt||!r.style)continue;
for(var j=0;j<r.style.length;j++){var n=r.style[j];if(n.indexOf('--')!==0||n.indexOf('--pd-')===0)continue;var val=r.style.getPropertyValue(n).trim();
if(!val||/var\\(|gradient|url\\(|^\\d/.test(val))continue;var c=col(val);if(!c||c.a<0.04)continue;var x=hsl(c),to;
if(/border|line|divider|stroke|outline|separator/i.test(n)&&!bright(x))to='var(--pd-line)';
else if(c.a<0.6&&tint(x))to=see(x,c.a,okish(n))
else if(!bright(x)&&c.a<0.3)to='var(--pd-card)';else if(bright(x))to=c.a<0.6?'color-mix(in srgb,'+tone(x,okish(n))+' '+Math.max(10,Math.round(c.a*100))+'%,transparent)':tone(x,okish(n));
else if((x.l<0.5)===dark)to=c.a<0.85?'var(--pd-card)':Math.abs(x.l-bg.l)<0.035?'var(--pd-bg)':'color-mix(in srgb,var(--pd-text) 7%,var(--pd-bg))';
else to=x.s<0.3&&x.l>0.3&&x.l<0.75?'var(--pd-muted)':'var(--pd-text)';
out.push([tgt,n,to])}}}
var ss=document.styleSheets;for(var k=0;k<ss.length;k++){var o=ss[k].ownerNode;if(o&&/^pd-/.test(o.id||''))continue;try{scan(ss[k].cssRules)}catch(e){}}
for(var i=0;i<out.length;i++)out[i][0].style.setProperty(out[i][1],out[i][2],'important')}
function under(el){for(var p=el;p&&p.nodeType===1;p=p.parentElement){var c=col(getComputedStyle(p).backgroundColor);if(c&&c.a>0.5)return c}return SITE[0]||{r:255,g:255,b:255,a:1}}
/* a layer drawn over another screen (fixed, absolute or sticky, it or a box above it: «عرض المادة» over the library, a top bar) keeps a solid background, or the screen under it shows through */
function bare(el){for(var p=el.parentElement;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){if(p.getAttribute('data-pd-layer')==='on')return true;var cs=getComputedStyle(p),c=col(cs.backgroundColor);if(c&&c.a>0.5||/fixed|absolute|sticky/.test(cs.position))return false}return true}
/* (owner, 2026-12-19: «فيه فراغ بين بداية الصفحة وبين الشريط… يبداها بعد الشريط عطول»): in outside pages the first thing drawn sits at
   the frame's top: the empty space the page keeps above it (body padding, a hero's padding, a heading's margin) is taken off */
function top0(){if(!window.PD_FIT||!document.body)return;var b=document.body,all=b.querySelectorAll('*'),fx=[],t=1e9;
/* (owner, 2026-12-19: «خربت قص الصفحة التلقائي»): a fixed layer («عرض المادة») doesn't move with the body, so it is left out, and the
   pull is worked out from the body's own top every time (never added to the last one), so it can't keep growing */
var b0=b.getBoundingClientRect().top+scrollY;
for(var i=0;i<all.length&&i<4000;i++){var el=all[i];if(SKIP[el.tagName]&&!/^(IMG|CANVAS|VIDEO|IFRAME|svg)$/.test(el.tagName))continue;if(el.closest('svg')&&el.tagName!=='svg')continue;
var inFx=false;for(var j=0;j<fx.length;j++)if(fx[j].contains(el)){inFx=true;break}if(inFx)continue;
var cs=getComputedStyle(el);if(cs.position==='fixed'){fx.push(el);continue}if(cs.display==='none'||cs.visibility==='hidden')continue;
var drawn=/^(IMG|CANVAS|VIDEO|IFRAME|svg|INPUT|BUTTON|SELECT|TEXTAREA)$/.test(el.tagName)||hasText(el);if(!drawn){var c=col(cs.backgroundColor);drawn=c&&c.a>0.1||parseFloat(cs.borderTopWidth)>0&&cs.borderTopStyle!=='none'||(cs.backgroundImage||'none')!=='none'}
if(!drawn)continue;var r=el.getBoundingClientRect();if(r.width<1||r.height<1)continue;var y=r.top+scrollY-b0;if(y<t)t=y}
var cur=parseFloat(b.style.marginTop)||0;if(t>=1e9){if(cur)b.style.removeProperty('margin-top');return}
var m=-Math.max(0,Math.min(t-4,400));if(Math.abs(m-cur)>1)b.style.setProperty('margin-top',m+'px','important')}
function hasText(el){for(var n=el.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&/\\S/.test(n.nodeValue))return true;return false}
function fix(el){if(!el||el.nodeType!==1||SKIP[el.tagName]||el.closest&&el.closest('svg'))return;
var cs=getComputedStyle(el),root=el===document.body||el===document.documentElement,solid=false,ok=mean(el),img=cs.backgroundImage||'',clip=/text/.test(cs.webkitBackgroundClip||cs.backgroundClip||'');
if(img.indexOf('gradient')>=0){var RX=/(rgba?|color|oklch|oklab|hsla?|lab|lch)\\([^()]*(\\([^()]*\\)[^()]*)*\\)|#[0-9a-f]{3,8}/gi,cols=(img.match(RX)||[]).map(col).filter(Boolean),hot=cols.map(hsl).filter(bright),mA=cols.length?Math.max.apply(null,cols.map(function(c){return c.a})):0,tn=cols.filter(function(c){return c.a>0.04&&tint(hsl(c))}).map(hsl);
/* (owner, 2026-12-21: «زر المكتبة ليه طالع هيك»): a gradient with see-through stops (a highlighter under a title, a fade) is a shape,
   not a box: keep it and only take the site's colours, or it turned into a solid button with the shine */
var part=!clip&&!root&&hot.length&&cols.some(function(c){return c.a<0.04});
if(part){put(el,'background-image',img.replace(RX,function(m){var c=col(m);if(!c||c.a<0.04)return m;var x=hsl(c);return bright(x)?'color-mix(in srgb,'+tone(x,ok)+' '+Math.round(c.a*100)+'%,transparent)':m}))}else{
put(el,'background-image','none');
if(clip){put(el,'-webkit-text-fill-color',hot.length?tone(hot[0],ok):'var(--pd-text)');put(el,'color',hot.length?tone(hot[0],ok):'var(--pd-text)')}
else if(root)put(el,'background-color','transparent');else if(mA<0.6&&tn.length)put(el,'background-color',see(tn[0],mA,ok))
else if(hot.length){put(el,'background-color',tone(hot[0],ok));solid=tone(hot[0],ok)}else put(el,'background-color',card(el,cs,cols.length?Math.max.apply(null,cols.map(function(c){return c.a})):0))}}
else{var bg=col(cs.backgroundColor),si=bg&&bg.a>0.85?site(bg):0;if(si===5)si=0;
/* (owner, 2026-12-19: «لون الخلفية بالصفحة بيضل زي ما هو… خلي الصفحات تصير شفافة»): a box in the page's own background colour (or the
   site's) that sits straight on the page is the page's background: see-through, the site's own shows; a dark box the colour of the
   light theme's text is not a «site colour» and is matched like any other */
/* (owner, 2026-12-19: «الصفحة ما بتبين كإنها مدموجة بالموقع… مبينة كإنه شي معروض جوا الموقع»): in pages, a solid screen over the whole
   frame («عرض المادة») is see-through too, and what is under it is hidden while it is open (layers()), so it sits on the site's background */
var lay=window.PD_FIT&&!root&&!clip&&bg&&bg.a>0.85&&/fixed|absolute/.test(cs.position);if(lay)el.setAttribute('data-pd-layer',cover(el,cs)?'on':'');
if(lay&&cover(el,cs)){put(el,'background-color','transparent');bg=null;si=0}
else if(!root&&!clip&&bg&&bg.a>0.85&&(near(bg,BG)||si===1)&&!/fixed|absolute|sticky/.test(cs.position)&&bare(el)){put(el,'background-color','transparent');bg=null;si=0}if(si>=2&&si<=4&&!root)solid=si===2?'var(--pd-c)':true;
/* the page's green can be the site's «right» green to the digit (#34d399): it is still the main colour unless the page says it means «right» */
if(si===3&&!root&&!ok){put(el,'background-color','var(--pd-c)');solid='var(--pd-c)'}
if(bg&&bg.a>0.04&&!(site(bg)&&site(bg)<5)){var x=hsl(bg);
if(root)put(el,'background-color','transparent');
else if(bg.a<0.6&&tint(x))put(el,'background-color',see(x,bg.a,ok))
else if(bright(x)){if(bg.a<0.5||x.l>0.8)put(el,'background-color','color-mix(in srgb,'+tone(x,ok)+' 16%,transparent)');else{put(el,'background-color',tone(x,ok));solid=tone(x,ok)}}
else put(el,'background-color',card(el,cs,bg.a))}}
var fg=col(cs.color),pc=el.parentElement?getComputedStyle(el.parentElement).color:'';if(!solid&&!clip&&fg&&site(fg)===3&&!ok&&(root||cs.color!==pc))put(el,'color','var(--pd-c)');
/* a solid box in the main colour gets the site's shine, like its buttons (gold in «غروب»); «right»/«wrong» boxes keep their flat colour */
if(solid==='var(--pd-c)'){put(el,'background-image','var(--pd-shine)');put(el,'color','var(--pd-shine-ink)');put(el,'box-shadow','inset 0 1px 0 var(--pd-shine-edge),0 6px 16px -10px rgba(0,0,0,.6)')}
else if(solid)put(el,'color','#06120c');
else if(!clip&&fg&&!site(fg)&&(root||cs.color!==pc)){var y=hsl(fg);
if(bright(y)&&y.s>0.4)put(el,'color',tone(y,ok));else put(el,'color',y.l>0.3&&y.l<0.7&&y.s<0.25?'var(--pd-muted)':'var(--pd-text)')}
if(parseFloat(cs.borderTopWidth)>0&&cs.borderTopStyle!=='none'){var bc=col(cs.borderTopColor);if(bc&&bc.a>0.04&&!site(bc)){var z=hsl(bc);put(el,'border-color',bright(z)?tone(z,ok):'var(--pd-line)')}}
var sh=cs.boxShadow;if(solid!=='var(--pd-c)'&&sh&&sh!=='none'&&/(rgba?|#)/.test(sh)&&!/inset/.test(sh))put(el,'box-shadow','0 6px 20px rgba(0,0,0,.14)');
if(hasText(el)||el===document.body)size(el,cs);
if(!clip&&hasText(el)){var now=col(getComputedStyle(el).color),u=under(el);if(now&&u&&now.a>0.3&&ratio(now,u)<3.2){var tx=SITE[4];
if(tx&&ratio(tx,u)>=4.5)put(el,'color','var(--pd-text)');else put(el,'color',lum(u)>0.35?'#0b1712':'#ffffff')}}}
function size(el,cs){if(!window.PD_FIT||FORM[el.tagName]||/icon|awesome|material|symbol/i.test(cs.fontFamily||''))return;var fs=parseFloat(cs.fontSize);if(!fs)return;
var head=/^H[1-6]$/.test(el.tagName)||parseInt(cs.fontWeight,10)>=600||fs>22,t=fs<=12.5?fs:fs<=13.6?13:!head||fs<=16.6?15:fs<=19.5?17:fs<=24.5?20:fs<=34?26:30;if(Math.abs(t-fs)<0.6)return;put(el,'font-size',t+'px');
var lh=cs.lineHeight;if(/px$/.test(lh))put(el,'line-height',(parseFloat(lh)*t/fs).toFixed(1)+'px')}
function walk(el){try{fix(el)}catch(e){}var k=el.children||[];for(var i=0;i<k.length;i++)walk(k[i])}
function run(){busy=true;try{readSite();var list=q;q=[];for(var i=0;i<list.length;i++)if(list[i].isConnected)walk(list[i]);try{layers()}catch(e){}try{top0()}catch(e){}}finally{busy=false;sched=0;show()}}
var VIS=new WeakMap();function vis(el){var c=getComputedStyle(el);return c.display+'|'+c.visibility+'|'+c.opacity}
function layers(){if(!window.PD_FIT)return;var on=null,ls=document.querySelectorAll('[data-pd-layer]');
for(var i=0;i<ls.length;i++){var el=ls[i],cs=getComputedStyle(el),is=!(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0')&&cover(el,cs);
if(is&&el.getAttribute('data-pd-layer')!=='on'){el.setAttribute('data-pd-layer','on');var dd=el.querySelectorAll('*');for(var j=0;j<dd.length;j++)clear(dd[j]);put(el,'background-color','transparent');walk(el)}VIS.set(el,vis(el));if(is)on=el}
var was=document.querySelectorAll('[data-pd-under]'),keep=[];
if(on)for(var p=on;p&&p!==document.body&&p.parentElement;p=p.parentElement)for(var k=p.parentElement.firstElementChild;k;k=k.nextElementSibling)if(k!==p&&!SKIP[k.tagName])keep.push(k);
for(i=0;i<was.length;i++)if(keep.indexOf(was[i])<0)was[i].removeAttribute('data-pd-under');for(i=0;i<keep.length;i++)if(!keep[i].hasAttribute('data-pd-under'))keep[i].setAttribute('data-pd-under','')}
function show(){var h=document.getElementById('pd-hide');if(h)h.parentNode.removeChild(h)}
function later(el){q.push(el);if(!sched){sched=1;(window.requestAnimationFrame||setTimeout)(run)}}
function redo(){var d=document.querySelectorAll('*');for(var i=0;i<d.length;i++)clear(d[i]);later(document.documentElement)}
function start(){if(window.PD_FIT)document.documentElement.classList.add('pd-fit');try{BG=pageBg();readSite();vars()}catch(e){}later(document.documentElement);try{new MutationObserver(function(ms){if(busy)return;ms.forEach(function(m){
if(m.type==='childList')m.addedNodes.forEach(function(n){if(n.nodeType===1)later(n)});
else if(m.type==='attributes'&&m.target.nodeType===1){if(m.attributeName==='style'){var s=SET.get(m.target);if(s){var same=true;for(var k in s)if(m.target.style.getPropertyValue(k)!==s[k])same=false;if(same){if(!m.target.hasAttribute('data-pd-layer'))return;var vs=vis(m.target);if(VIS.get(m.target)===vs)return;VIS.set(m.target,vs)}}else if(m.target===document.documentElement||m.target===document.body)return}
clear(m.target);var d=m.target.querySelectorAll('*');for(var i=0;i<d.length;i++)clear(d[i]);later(m.target)}})}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','aria-selected','aria-pressed','aria-checked','aria-current','data-state']})}catch(e){}}
window.addEventListener('message',function(e){if(e.data&&e.data.pdTh===1)setTimeout(redo,40)});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.addEventListener('load',function(){later(document.documentElement)})})();`;

// opacity too: with visibility alone the browser still paints the page's own background (the library's dots flashed first)
export const HIDE_JS = "(function(){try{var s=document.createElement('style');s.id='pd-hide';s.textContent='html{visibility:hidden!important;opacity:0!important}';(document.head||document.documentElement).appendChild(s);setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s)},3000)}catch(e){}})();";
/* the page as its frame gets it: the games' page (buildDoc) with these doors, and the site's look over it */
// icons (2026-12-17): the emoji → line icons script (extgame.js iconTail), with the site's look
export function xpDoc(buildDoc, html, { theme, save, user, subjects, ach, earned, timer, lang, reward, skin = true, test, icons = '' } = {}) {
  const x = JSON.stringify({ user: user || null, subjects: subjects || SUBJECTS, ach: ach || [], earned: earned || {}, timer: timer || null,
    lang: lang || 'ar', dark: !theme || theme.dark !== false, reward: reward || null }).replace(/</g, '\\u003c');
  return buildDoc(html, {
    theme, save, test,
    keep: XP_KEEP,
    csp: { img: XP_CSP_IMG },
    // (owner, 2026-12-19: «اول ما افتح الصفحة، شكلها الاصلي بيظهر لمدة ثواني وبعدها بتظهر تلبيسة الموقع»): with the skin on, the page stays
    // hidden from its first line until SKIN_JS has dressed it (show() after the first pass), or 3 s at most if something goes wrong
    extra: (skin ? HIDE_JS : '') + XSDK.replace('__X__', x),
    tail: skin ? `<style id="pd-skin">${SKIN_CSS}</style><script>window.PD_FIT=1</script><script>${SKIN_JS}</script>${icons}` : '',
  });
}

/* what a developer reads on /dev/upload/page */
export const XP_RULES = [
  ['must', 'ملف HTML واحد، أو zip فيه index.html وكل ملفات الصفحة (صور، CSS، JS)، أقل من 1.7 MB.'],
  ['must', 'ما في ملفات من برّا (مكتبات، خطوط، صور) غير صور يوتيوب المصغّرة (i.ytimg.com). اللي من برّا ما بيفتح.'],
  ['must', 'ما في fetch ولا أي اتصال بالنت. الصفحة بتشتغل معزولة، وكل إشي بتحتاجه من الموقع بتطلبه عن طريق pd.'],
  ['must', 'إذا فيها إنجازات: بلوك JSON واحد <script type="application/json" id="pd-achievements"> فيه قائمة [{"id","name","d","ic"}].'],
  ['should', 'على الجوال بعرض 390px، والأزرار 44px أو أكثر، وعربي من اليمين لليسار.'],
  // owner: «بتقدر تحط تعديل الخط بالبرومبت تبع صفحة أول لعبة من برا او حتى تحدي من برا»
  ['should', 'حجم الخط زي الموقع: النص العادي 15px، الصغير 13px، عناوين الكروت والأقسام 17px، العناوين 20px، وعنوان الصفحة 26px. بلاش خطوط أكبر من هيك. الموقع بيقرّب الأحجام لهدول لحاله، بس الأحسن تكون هيك من الأول.'],
  ['should', 'لصفحات الـ Study Tracker استعمل pd.timer مش مؤقت خاص فيك: بينحفظ بحساب الطالب وبيكمّل لما يرجع، وكل ساعة دراسة بياخد إنجاز.'],
  ['info', 'الموقع بيلبّس الصفحة ألوانه وأزراره وخطّه لحاله، وبيتغيّر مع ثيم الطالب. هاد تلقائي لكل صفحة.'],
  ['info', 'الحفظ (pd.save أو localStorage) بيمشي مع حساب الطالب على كل أجهزته، وبنقل تقدمي.'],
  ['info', 'الصفحة جزء من الموقع: بتاخد أسئلته وتقدّم الطالب ولوحة صدارة وتذكيرات ودواء «خمّن الدواء» والمفضلة وجوائز MegaDuck عن طريق pd (شوف القائمة تحت). ما بتشوف بيانات طلاب تانيين، والجوائز بحدود صاحب الموقع.'],
  ['info', 'المطوّر بيحفظ مسودة، وصاحب الموقع بيراجعها وبينشرها.'],
];
export const XP_API = [
  ['pd.save(obj) / pd.load()', 'حفظ بيانات الطالب بهالصفحة، وبتمشي مع حسابه. localStorage كمان بيمشي.'],
  ['pd.user', 'اسم الطالب إذا داخل بحسابه: {name}، أو null.'],
  ['pd.subjects', 'مواد الموقع: [{k, name, en}].'],
  ['pd.achieve(id)', 'أعطي الطالب إنجاز من بلوك pd-achievements. الموقع بيحفظه وبيطلّع كرت.'],
  ['pd.achievements / pd.earned', 'كل إنجازات الصفحة، واللي أخدهم الطالب {id: وقت}.'],
  ['pd.video(رابط)', 'شغّل فيديو أو قائمة تشغيل يوتيوب. الموقع بيفتح المشغّل فوق الصفحة.'],
  ['pd.go("/toxicology")', 'افتح صفحة من الموقع.'],
  ['pd.timer.start({sub, mins})', 'شغّل مؤقت الدراسة (sub من pd.subjects، mins المدة، 0 بدون مدة). بينحفظ بحساب الطالب، فلما يرجع للصفحة بيلاقيه مكمّل.'],
  ['pd.timer.stop()', 'وقّف المؤقت وانحسب الوقت للطالب.'],
  ['pd.timer.state / pd.timer.on(fn)', 'حالة المؤقت: running، name، mins، start، left، total (دقايق)، by (لكل مادة)، days، hours. on بتنادي fn كل ما تتغيّر.'],
  ['pd.theme / pd.lang / pd.onTheme(fn)', 'ألوان الموقع هلّق (bg، text، c، dark = الوضع الغامق) ولغة الطالب (ar أو en). onTheme بتنادي fn لما الطالب يغيّر الثيم أو اللغة، والألوان بتتغيّر بالصفحة لحالها.'],
  ['await pd.questions("tox")', 'أسئلة المادة من بنك أسئلة الموقع وامتحاناته السابقة: [{q, o, a, e, ch, l, kind}]. a رقم الجواب الصح، kind = bank أو past. بتشتغل للمواد اللي إلها بنك (pharma، org، med، tox، gen، phys، rx)، أو لـ slug تحدي منشور.'],
  ['await pd.progress()', 'تقدّم الطالب نفسه بس: xp، answered، right، lessons (لكل مادة: done وstars)، mega، pharmacist، games، study.'],
  ['await pd.board.submit(n) / pd.board.top()', 'لوحة صدارة الصفحة: بتسجّل أحسن نتيجة للطالب، وtop بترجع أول 10 (الاسم والنتيجة) وترتيبه هو.'],
  ['await pd.remind(نص, دقايق أو وقت)', 'تذكير للطالب نفسه (أكثر إشي 5 لكل صفحة، ولأسبوع لقدّام). بيطلع وهو فاتح الموقع، وكإشعار إذا مسموح. pd.reminders() وpd.remind.cancel(id).'],
  ['await pd.saves()', 'حفظات الطالب نفسه بصفحات «من برّا» التانية: { "x-…": اللي بيرجّعه pd.load() هناك }. للصفحة اللي اندمجت فيها صفحتين، عشان تنقل اللي انحفظ بعنوان الصفحة القديمة مرة وحدة.'],
  ['await pd.drugOfDay()', 'دواء لعبة «خمّن الدواء» (كان اسمها «دواء اليوم»)، مش دواء صفحة «دواء اليوم»: today بيوصل بس بعد ما الطالب يخلّص لعبة اليوم (عشان ما تنحرق)، وyesterday دايماً. {name, ar, cls, moa, use, fact}.'],
  ['await pd.pharmacist()', '«أن تكون صيدلياً»: النقرات والنصوص اللي جمعها الطالب.'],
  ['await pd.fav.list() / pd.fav.open()', 'الملفات اللي الطالب عاملها مفضلة، وopen بتفتح نافذة المفضلة.'],
  ['await pd.reward()', 'جائزة MegaDuck (عملات) و«أن تكون صيدلياً» (نقرات). الكمية وكم مرة باليوم بيحددها صاحب الموقع للصفحة، مش الصفحة. pd.rewardInfo بتحكي قديش.'],
  ['pd.say(نص)', 'رسالة صغيرة للطالب فوق الصفحة.'],
];

/* «حمّل القالب»: a small study tracker that uses every door, to start from */
export const XP_TEMPLATE = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>جلسة دراسة</title>
<!-- قالب «صفحة من برّا» تبع PharmaDuck. الموقع بيلبّسها ألوانه وأزراره لحاله.
     pd.subjects مواد الموقع · pd.timer مؤقت الدراسة (محفوظ بحساب الطالب) · pd.save/pd.load بتنحفظ بحساب الطالب
     pd.achieve(id) إنجاز من البلوك تحت · pd.video(رابط) يوتيوب -->
<script type="application/json" id="pd-achievements">[
  {"id": "h10", "name": "عشر ساعات", "d": "مجموع دراستك وصل 10 ساعات", "ic": "🏆"}
]</script>
<style>
  .wrap { max-width: 520px; margin: 0 auto; padding: 16px; display: flex; flex-direction: column; gap: 12px }
  .card { padding: 16px; border-radius: 18px; background: #fff; border: 1px solid #ddd }
  .time { font-size: 48px; font-weight: 900; text-align: center; direction: ltr }
  .row { display: flex; gap: 8px; flex-wrap: wrap }
  .row > * { flex: 1 }
  .go { background: #16a34a; color: #fff; border: 0; padding: 12px }
  .on { background: #16a34a; color: #fff }
  .muted { color: #666; font-size: 14px }
</style>
</head>
<body>
<div class="wrap">
  <h2>جلسة دراسة</h2>
  <div class="card">
    <select id="sub"></select>
    <div class="row" style="margin-top:8px">
      <button data-m="25">25 دقيقة</button><button data-m="50">50 دقيقة</button><button data-m="90">90 دقيقة</button>
    </div>
    <div class="time" id="time">25:00</div>
    <div class="row"><button class="go" id="go">ابدأ</button><button id="stop">إنهاء</button></div>
    <p class="muted">المؤقت محفوظ بحسابك: لو طلعت ورجعت بتلاقيه مكمّل.</p>
  </div>
  <div class="card"><b>دراستك</b><p class="muted" id="sum"></p></div>
  <button id="vid">فيديو عن طريقة الدراسة</button>
</div>
<script>
  // برّا الموقع ما في pd: هاد بيخلي القالب يفتح على جهازك كمان (المؤقت هون بسيط)
  if (!window.pd) {
    var T = { running: false, total: 0, by: {}, hours: 0 }, F = [];
    window.pd = { subjects: [{ k: 'tox', name: 'علم السموم' }], achieve: function () {}, video: function () {},
      timer: { state: T, on: function (f) { F.push(f); },
        start: function (o) { T.running = true; T.start = Date.now(); T.mins = o.mins; T.name = 'علم السموم'; F.forEach(function (f) { f(T); }); },
        stop: function () { T.running = false; F.forEach(function (f) { f(T); }); } } };
  }
  var mins = 25;
  var sub = document.getElementById('sub');
  pd.subjects.forEach(function (s) { var o = document.createElement('option'); o.value = s.k; o.textContent = s.name; sub.appendChild(o); });
  function two(n) { return String(n).padStart(2, '0'); }
  function draw() {
    var t = pd.timer.state, l;
    if (t.running) l = t.mins ? Math.max(0, t.mins * 60 - Math.floor((Date.now() - t.start) / 1000)) : Math.floor((Date.now() - t.start) / 1000);
    else l = mins * 60;
    document.getElementById('time').textContent = two(Math.floor(l / 60)) + ':' + two(l % 60);
    document.getElementById('go').textContent = t.running ? 'شغّال: ' + t.name : 'ابدأ';
    document.getElementById('sum').textContent = 'المجموع: ' + ((t.total || 0) / 60).toFixed(1) + ' ساعة، وأخدت ' + (t.hours || 0) + ' إنجاز ساعة';
    document.querySelectorAll('[data-m]').forEach(function (b) { b.className = +b.dataset.m === mins ? 'on' : ''; });
    if ((t.total || 0) >= 600) pd.achieve('h10');
  }
  document.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { mins = +b.dataset.m; draw(); }; });
  document.getElementById('go').onclick = function () { if (!pd.timer.state.running) pd.timer.start({ sub: sub.value, mins: mins }); };
  document.getElementById('stop').onclick = function () { pd.timer.stop(); };
  document.getElementById('vid').onclick = function () { pd.video('https://www.youtube.com/watch?v=IlU-zDU6aQ0'); };
  pd.timer.on(draw);
  setInterval(draw, 1000); draw();
</script>
</body>
</html>
`;
