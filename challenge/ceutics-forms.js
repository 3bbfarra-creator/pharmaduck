/* PharmaDuck — الصيدلانيات: «المجسمات 3D» (2026-12-04), window.pdForms. Shared by part 1 (ceutics-lab.js) and part 2
   (ceutics2-lab.js); loaded before them.
   - 33 dosage-form models built in code with three.js (r128, served from /vendor/three/, loaded only when the viewer opens).
     The models come from the owner's file «مجسمات الأشكال الدوائية»; reviewed 2026-12-04: liquids now show through the glass
     (glass drawn on its front faces only, lighter tint), softer reflections, the MDI canister sits inverted in its actuator,
     and the ampoule has its constriction and head.
   - Each form belongs to one part and chapter (FORMS below); the viewer in «تدريبات» lists a part's forms by chapter, and
     pdForms.chips(course, chapter) gives the «🧊 شوفه 3D» buttons under a chapter's explanation.
   - API: pdForms.game(part) → a game for the lab list (renders a placeholder); pdForms.attach(host, helpers) mounts the viewer
     into that placeholder after the lab draws (helpers.lesson(ch) opens a chapter's explanation); pdForms.chips(c, ch). */
/* global THREE */   // three.js r128 (/vendor/three/three.min.js), loaded by loadThree() when the viewer opens
(() => {
  if (window.pdForms) return;
  const THREE_SRC = ['/vendor/three/three.min.js?v=r128', '/vendor/three/OrbitControls.js?v=r128'];
  /* [model id, English name, Arabic name, description, part, chapter id ('' = أشكال إضافية)] */
  const FORMS = [
    ['transdermal_patch', 'Transdermal patch', 'لصقة جلدية', 'لصقة متعددة الطبقات: بطانة تحرير شفافة وطبقة خلفية وخزان دوائي مركزي.', 1, 'intro'],
    ['syrup_bottle', 'Syrup', 'شراب', 'زجاجة عنبرية بسائل أحمر وغطاء أمان وكوب معايرة مدرّج.', 1, 'sol'],
    ['oral_solution_bottle', 'Oral solution', 'محلول فموي', 'زجاجة زرقاء بسائل رائق وكوب معايرة مدرّج بالمليلتر.', 1, 'sol'],
    ['oral_drops_bottle', 'Oral drops', 'نقط فموية', 'زجاجة عنبرية بماصة زجاجية مدرجة داخلها وبصلة مطاطية للتقطير.', 1, 'sol'],
    ['suspension_bottle', 'Suspension', 'معلّق', 'عبوة معتمة بغطاء أمان للأطفال وملصق تنبيه الرج قبل الاستخدام.', 1, 'susp'],
    ['powder', 'Powder (sachet)', 'بودرة', 'كيس أحادي الجرعة بحواف لحام مضلعة وملصق مطبوع، وبجانبه كومة مسحوق ناعم.', 1, 'susp'],
    ['emulsion_bottle', 'Emulsion', 'مستحلب', 'زجاجة شفافة بجدار حقيقي وقاعدة مقعرة تحتوي مستحلباً حليبياً وغطاء أخضر.', 1, 'emul'],
    ['cream', 'Cream', 'كريم', 'أنبوب مرن بنهاية مضغوطة مضلعة، كتف معدني وغطاء مضلع وملصق مطبوع.', 1, 'emul'],
    ['ointment', 'Ointment', 'مرهم', 'أنبوب بنهاية مطوية مضلعة وكتف معدني وغطاء مضلع وملصق مطبوع.', 1, 'semi'],
    ['paste', 'Paste', 'معجون', 'أنبوب عريض القطر للتحضيرات الثقيلة بنهاية مطوية وغطاء أحمر.', 1, 'semi'],
    ['gel', 'Gel', 'جل', 'أنبوب نصف شفاف يُظهر الهلام الداخلي مع فقاعات هوائية صغيرة.', 1, 'semi'],
    ['suppository', 'Suppository', 'تحميلة', 'تحميلة بشكل الطوربيد برأس مدبب وقاعدة مستديرة.', 1, 'rect'],
    ['pessary', 'Pessary', 'لبوس مهبلي', 'قرص مهبلي بيضاوي انسيابي بقوام شمعي ناعم.', 1, 'rect'],
    ['metered_dose_inhaler', 'Metered-dose inhaler (MDI)', 'بخاخ استنشاق', 'علبة ألمنيوم مضغوطة مقلوبة داخل حاضنة زرقاء، مع عداد جرعات خلفي وفوهة بغطاء شفاف.', 2, 'resp'],
    ['nebulizer_mask', 'Nebulizer mask', 'قناع النيبولايزر', 'قناع شفاف بحافة مرنة وشريط رأس ومشبك أنف وفتحات زفير وكوب تبخير سفلي.', 2, 'resp'],
    ['ampoule', 'Ampoule', 'أمبولة', 'زجاج شفاف بسائل، عنق ضيق فيه نقطة الكسر، وحلقات ترميز لونية على الرأس.', 2, 'par'],
    ['vial', 'Vial', 'فيال', 'قنينة زجاجية بسدادة مطاطية رمادية وطوق ألمنيوم وغطاء أحمر قابل للنزع.', 2, 'par'],
    ['prefilled_syringe', 'Prefilled syringe', 'سرنجة معبأة', 'محقنة زجاجية مدرّجة بمكبس مطاطي وإبرة فولاذية بغطاء واقٍ وردي.', 2, 'par'],
    ['injection_cartridge', 'Injection cartridge', 'خرطوشة حقن', 'خرطوشة زجاجية بتدريج، مكبس مطاطي بحلقتين وطوق ألمنيوم بحاجز مطاطي.', 2, 'par'],
    ['implant', 'Implant', 'غرسة', 'محقن غرس تحت الجلد بإبرة طويلة ومنزلق، والغرسة الأسطوانية بجانبه.', 2, 'par'],
    ['eye_drops_bottle', 'Eye drops', 'قطرة عين', 'عبوة بلاستيك مرنة بفوهة تقطير دقيقة وحلقة أمان، والغطاء موضوع بجانبها.', 2, 'eye'],
    ['nasal_spray', 'Nasal spray', 'بخاخ أنف', 'زجاجة بمضخة معايرة وأنبوب سحب وأجنحة أصابع ومشبك أمان أزرق.', 2, 'nose'],
    ['tablet', 'Tablet', 'قرص', 'قرص ثنائي التحدب بحافة أسطوانية ونقش Rx محفور وخط كسر.', 2, 'tab'],
    ['caplet', 'Caplet', 'كابلت', 'قرص مستطيل بحواف مستديرة بطبقة كسوة لامعة وخط شطر في المنتصف.', 2, 'tab'],
    ['chewable_tablet', 'Chewable tablet', 'قرص مضغ', 'قرص سميك مشطوف الحواف بملمس حبيبي ونقاط نكهة موزعة.', 2, 'tab'],
    ['effervescent_tablet', 'Effervescent tablet', 'قرص فوّار', 'قرص كبير مسطح بسطح مسامي ونقاط ملونة من المكونات الفوارة.', 2, 'tab'],
    ['sublingual_tablet', 'Sublingual tablet', 'قرص تحت اللسان', 'قرص صغير رقيق ثنائي التحدب مصمم للذوبان السريع تحت اللسان.', 2, 'tab'],
    ['lozenge', 'Lozenge', 'قرص استحلاب', 'قرص استحلاب زجاجي لامع بقلب أغمق وفقاعات سكرية صغيرة.', 2, 'tab'],
    ['granules', 'Granules', 'حبيبات', 'حبيبات متعددة الأوجه بأحجام وألوان متدرجة داخل طبق زجاجي.', 2, 'tabm'],
    ['hard_capsule', 'Hard capsule', 'كبسولة صلبة', 'كبسولة من قطعتين مجوفتين بلونين مع حلقة القفل وطباعة على الجسم.', 2, 'caps'],
    ['softgel_capsule', 'Soft gelatin capsule', 'كبسولة جيلاتينية رخوة', 'كبسولة رخوة شفافة بنواة زيتية عنبرية وخط لحام محيطي.', 2, 'caps'],
    ['oral_film_strip', 'Oral film strip', 'شريط فموي', 'أشرطة رقيقة سريعة الذوبان فوق علبة توزيع شفافة.', 2, ''],
    ['medicated_film', 'Medicated film', 'فيلم دوائي', 'مغلف ألمنيوم محكم الإغلاق يوضع عليه شريط الفيلم الدوائي الشفاف.', 2, '']
  ];
  const byId = Object.fromEntries(FORMS.map((f) => [f[0], f]));
  const COURSE_PART = { ceu: 1, ceu2: 2 };
  const chapters = (part) => (part === 1 ? window.PD_CEU_CHAPTERS : window.PD_CEU2_CHAPTERS) || [];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ======================= the models (from «مجسمات الأشكال الدوائية», with the 2026-12-04 fixes) ======================= */
  const D2R=Math.PI/180, PI=Math.PI;
  let seed=11; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const V2=(x,y)=>new THREE.Vector2(x,y);

  // ---------- Procedural PBR Micro-Surface & Print Textures ----------
  const TEX={};
  function makeNoiseBump(sz,contrast,repeat,porous){
    sz=sz||256;contrast=contrast||36;repeat=repeat||3;
    const k='b'+sz+'_'+contrast+'_'+repeat+'_'+(porous?1:0); if(TEX[k])return TEX[k];
    const c=document.createElement('canvas'); c.width=c.height=sz;
    const ctx=c.getContext('2d'), img=ctx.createImageData(sz,sz);
    for(let y=0;y<sz;y++){
      for(let x=0;x<sz;x++){
        const i=(y*sz+x)*4;
        const fine=(Math.random()-.5)*contrast;
        const wave=Math.sin(x*.19)*Math.cos(y*.19)*(contrast*.28);
        const pit=porous&&Math.random()>.965?-contrast*.95:0;
        const v=Math.max(0,Math.min(255,128+fine+wave+pit));
        img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(repeat,repeat);
    return TEX[k]=t;
  }
  function makeRoughnessMap(sz,base,spread,repeat){
    sz=sz||256;base=base||140;spread=spread||40;repeat=repeat||3;
    const k='rm'+sz+'_'+base+'_'+spread+'_'+repeat; if(TEX[k])return TEX[k];
    const c=document.createElement('canvas'); c.width=c.height=sz;
    const ctx=c.getContext('2d'), img=ctx.createImageData(sz,sz);
    for(let y=0;y<sz;y++){
      for(let x=0;x<sz;x++){
        const i=(y*sz+x)*4;
        const n=(Math.sin(x*.13)*Math.cos(y*.13)+Math.sin((x+y)*.07))*.5;
        const v=Math.max(10,Math.min(250,base+n*spread+(Math.random()-.5)*(spread*.55)));
        img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(repeat,repeat);
    return TEX[k]=t;
  }
  function makeBrushedMetalMap(sz,repeat){
    sz=sz||256;repeat=repeat||2;
    const k='bm'+sz+'_'+repeat; if(TEX[k])return TEX[k];
    const c=document.createElement('canvas'); c.width=c.height=sz;
    const ctx=c.getContext('2d'), img=ctx.createImageData(sz,sz);
    for(let y=0;y<sz;y++){
      const streak=(Math.random()-.5)*46+Math.sin(y*.65)*14;
      for(let x=0;x<sz;x++){
        const i=(y*sz+x)*4;
        const v=Math.max(20,Math.min(240,128+streak+(Math.random()-.5)*12));
        img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(repeat,repeat);
    return TEX[k]=t;
  }
  function makeContactShadowTex(){
    if(TEX.contact)return TEX.contact;
    const c=document.createElement('canvas'); c.width=c.height=256;
    const x=c.getContext('2d');
    const g=x.createRadialGradient(128,128,6,128,128,124);
    g.addColorStop(0,'rgba(8,16,20,0.46)');
    g.addColorStop(0.38,'rgba(8,16,20,0.24)');
    g.addColorStop(0.72,'rgba(8,16,20,0.07)');
    g.addColorStop(1,'rgba(8,16,20,0)');
    x.fillStyle=g; x.fillRect(0,0,256,256);
    return TEX.contact=new THREE.CanvasTexture(c);
  }
  function makeLabelTex(bgHex,acHex,title,sub,badge){
    badge=badge||'Rx';
    const k='l'+bgHex+'_'+acHex+'_'+title+'_'+sub+'_'+badge; if(TEX[k])return TEX[k];
    const c=document.createElement('canvas'); c.width=1024; c.height=512;
    const x=c.getContext('2d');
    const bg='#'+bgHex.toString(16).padStart(6,'0'), ac='#'+acHex.toString(16).padStart(6,'0');
    x.fillStyle=bg; x.fillRect(0,0,1024,512);
    for(let i=0;i<6000;i++){x.fillStyle=i%2?'rgba(0,0,0,0.018)':'rgba(255,255,255,0.03)';x.fillRect(Math.random()*1024,Math.random()*512,3,1);}
    x.strokeStyle='rgba(0,0,0,0.1)'; x.lineWidth=6; x.strokeRect(10,10,1004,492);
    x.fillStyle=ac; x.fillRect(0,0,1024,104); x.fillRect(0,470,1024,42);
    x.fillStyle='#ffffff'; x.fillRect(66,28,14,48); x.fillRect(49,45,48,14);
    x.font='bold 34px sans-serif'; x.fillText('PHARMACEUTICAL • USP/BP',122,64);
    x.fillStyle='rgba(255,255,255,0.22)'; x.fillRect(864,22,116,60);
    x.fillStyle='#ffffff'; x.font='bold 38px serif'; x.fillText(badge,894,65);
    x.fillStyle='#132227'; x.font='bold 64px sans-serif'; x.fillText(title,56,204);
    x.fillStyle='#455a61'; x.font='bold 34px sans-serif'; x.fillText(sub,56,262);
    x.fillStyle='#c4d0d4'; [415,350,390,305].forEach((w,i)=>x.fillRect(56,304+i*28,w,11));
    x.strokeStyle='#9cb0b5'; x.lineWidth=3; x.strokeRect(656,154,316,108);
    x.fillStyle='#32464c'; x.font='bold 25px monospace';
    x.fillText('LOT: 2026-PH89',676,195); x.fillText('EXP: 11 / 2029',676,236);
    x.fillStyle='#132227';
    for(let bx=656;bx<972;bx+=6){ if((bx*11)%5!==0) x.fillRect(bx,290,(bx%12===0)?4.5:2.2,138); }
    const t=new THREE.CanvasTexture(c); t.anisotropy=8;
    return TEX[k]=t;
  }
  function makeScaleTex(maxVal,unit){
    const k='s'+maxVal+'_'+unit; if(TEX[k])return TEX[k];
    const c=document.createElement('canvas'); c.width=256; c.height=1024;
    const x=c.getContext('2d');
    x.fillStyle='rgba(14,32,40,0.94)'; x.font='bold 38px monospace';
    const steps=10;
    for(let i=1;i<steps;i++){
      const y=1024-(i/steps)*860-72, major=i%2===0;
      x.fillRect(24,y,major?80:48,major?7:4.5);
      if(major){const v=i*(maxVal/steps);x.fillText(Number.isInteger(v)?String(v):v.toFixed(1),116,y+13);}
    }
    x.fillText(unit,116,58);
    const t=new THREE.CanvasTexture(c); t.anisotropy=8;
    return TEX[k]=t;
  }
  function makeDebossTex(topTxt,botTxt){
    const k='d'+topTxt+'_'+botTxt; if(TEX[k])return TEX[k];
    const c=document.createElement('canvas'); c.width=c.height=512;
    const x=c.getContext('2d');
    x.fillStyle='#848484'; x.fillRect(0,0,512,512);
    for(let i=0;i<12000;i++){x.fillStyle=Math.random()>.5?'rgba(255,255,255,0.09)':'rgba(0,0,0,0.09)';x.fillRect(Math.random()*512,Math.random()*512,2,2);}
    const grad=x.createLinearGradient(0,238,0,274);
    grad.addColorStop(0,'#848484');grad.addColorStop(.32,'#222222');grad.addColorStop(.5,'#0e0e0e');grad.addColorStop(.68,'#3a3a3a');grad.addColorStop(1,'#848484');
    x.fillStyle=grad; x.fillRect(32,238,448,36);
    x.fillStyle='#343434'; x.font='bold 78px sans-serif'; x.textAlign='center';
    x.fillText(topTxt,256,176); x.fillText(botTxt,256,388);
    const t=new THREE.CanvasTexture(c); t.anisotropy=4;
    return TEX[k]=t;
  }
  function makeCapsuleBandTex(txt){
    const k='cb'+txt; if(TEX[k])return TEX[k];
    const c=document.createElement('canvas'); c.width=1024; c.height=256;
    const x=c.getContext('2d');
    x.fillStyle='rgba(30,20,16,0.84)'; x.font='bold 72px monospace'; x.textAlign='center';
    x.fillText(txt,260,152); x.fillText(txt,772,152);
    const t=new THREE.CanvasTexture(c); t.anisotropy=8;
    return TEX[k]=t;
  }

  // ---------- Physically Based Helpers (100% Alpha-Safe) ----------
  function PM(c,o){
    o=o||{}; const a=o.a===undefined?1:o.a, t=a<1;
    const p={
      color:c,
      roughness:o.r===undefined?.4:o.r,
      metalness:o.m||0,
      clearcoat:o.cc||0,
      clearcoatRoughness:o.ccr||.06,
      ior:o.ior||1.5,
      reflectivity:o.ref===undefined?.75:o.ref,
      envMapIntensity:o.env===undefined?1.0:o.env,
      transparent:t,
      opacity:a,
      depthWrite:!t,
      side:o.side||THREE.DoubleSide
    };
    if(o.bump){p.bumpMap=o.bump;p.bumpScale=o.bs||.015;}
    if(o.rmap){p.roughnessMap=o.rmap;}
    if(o.map)p.map=o.map;
    return new THREE.MeshPhysicalMaterial(p);
  }
  // Optical clear glass with crisp specular highlights, Fresnel reflection & zero black-screen artifacts
  const GL=(c,a)=>PM(c||0xdff0f4,{
    r:.03,cc:1,ccr:.025,ior:1.52,ref:1,env:1.35,a:a||.32,side:THREE.FrontSide
  });
  function M(g,geo,mat,x,y,z,ord){
    const m=new THREE.Mesh(geo,mat); m.position.set(x||0,y||0,z||0);
    if(ord)m.renderOrder=ord;
    m.castShadow=!mat.transparent; m.receiveShadow=true;
    g.add(m); return m;
  }
  const LA=(pts,seg)=>new THREE.LatheGeometry(pts.map(p=>V2(p[0],p[1])),seg||80);
  const CY=(r,h,seg)=>new THREE.CylinderGeometry(r,r,h,seg||64);
  function RR(w,h,r){
    const s=new THREE.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
    s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
    s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
  }
  function EX(shape,depth,bev,flat){
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:10,curveSegments:32});
    g.translate(0,0,-depth/2); if(flat)g.rotateX(-PI/2); return g;
  }
  function ARC(cx,cy,rx,ry,a0,a1,n){const o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*D2R;o.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)]);}return o;}
  const DISC=(r,h,b)=>[[0,0],[r-b,0]].concat(ARC(r-b,b,b,b,-90,0,10),ARC(r-b,h-b,b,b,0,90,10),[[0,h]]);
  function PLAN(geo,r){const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/(2*r)+.5,.5-p.getZ(i)/(2*r));return geo;}
  const TH=(h,r,asp)=>Math.min(5.8,asp*h/r);
  function WRAP(r,h,asp,mat,g,x,y,z,ord){
    const th=TH(h,r,asp);
    return M(g,new THREE.CylinderGeometry(r,r,h,80,1,true,-th/2,th),mat,x,y,z,ord);
  }
  function BICONVEX_PTS(r,bandH,domeH){
    const pts=[[0,0]],n=16;
    for(let i=1;i<=n;i++){const t=i/n;pts.push([r*Math.sin(t*PI/2),domeH*(1-Math.cos(t*PI/2))]);}
    pts.push([r,domeH+bandH]);
    for(let i=n-1;i>=0;i--){const t=i/n;pts.push([r*Math.sin(t*PI/2),domeH+bandH+domeH*(1-Math.cos(t*PI/2))]);}
    return pts;
  }
  function RIB(g,r,h,y,mat,n){
    const geo=new THREE.BoxGeometry(.05,h,.07);
    for(let i=0;i<n;i++){const a=i/n*PI*2,m=M(g,geo,mat,Math.cos(a)*r,y,Math.sin(a)*r);m.rotation.y=-a;}
  }
  function CAP(g,r,h,y,col,opts){
    opts=opts||{}; const mat=PM(col,{r:.32,cc:.42,rmap:makeRoughnessMap(128,150,35,3)});
    if(opts.crc){
      M(g,LA(DISC(r*.94,h*.32,.1),72),mat,0,y+h*.7,0);
      M(g,LA(DISC(r,h*.74,.12),72),mat,0,y+.08,0);
      RIB(g,r,h*.56,y+h*.44,mat,56);
    }else{
      M(g,LA(DISC(r,h,.13),72),mat,0,y,0);
      RIB(g,r,h*.68,y+h*.54,mat,52);
    }
    if(opts.tamper!==false)M(g,new THREE.TorusGeometry(r+.015,.042,10,72).rotateX(PI/2),mat,0,y+.06,0);
  }
  function SPK(g,n,rad,y,col,s){
    const m=PM(col,{r:.45}),gm=new THREE.SphereGeometry(s,10,8);
    for(let i=0;i<n;i++){const a=rnd()*PI*2,d=Math.sqrt(rnd())*rad;M(g,gm,m,Math.cos(a)*d,y,Math.sin(a)*d);}
  }
  const LAY=(g,rz)=>{const w=new THREE.Group();w.add(g);w.rotation.z=rz;return w;};

  // Double-walled bottle profile (outer + inner wall, thick base punt)
  function BOTTLE_WALL(R,H,rn,Hn,sh,wall,punt){
    wall=wall||.14;punt=punt||.28;
    const f=Math.min(.55,R*.22),ys=H-sh;
    const outer=[[0,0]].concat(ARC(R-f,f,f,f,-90,0,10),[[R,ys]],ARC(rn,ys,R-rn,sh,0,90,16),[[rn,H+Hn]]);
    const ri=rn-wall,Ri=R-wall,fi=Math.max(.12,f-wall);
    const inner=[[ri,H+Hn],[ri,H-wall]].concat(ARC(ri,ys,Ri-ri,sh-wall,90,0,14),[[Ri,punt+fi]],ARC(Ri-fi,punt+fi,fi,fi,0,-90,10),[[0,punt]]);
    return outer.concat(inner);
  }
  /* Liquids that move (2026-12-05, owner: «فيزياء للمي، تتحرك بالعلبة»). The liquid is the whole inside of the
     container, cut by one plane in world space (material.clippingPlanes): its back faces, drawn flat in a lighter
     tone, read as the surface. The plane's tilt is a damped spring that follows gravity (level, or the phone's tilt)
     and gets kicked when a turn of the model starts or stops, or by «هزّ». Its height keeps the volume: points sampled
     inside the container, and the plane passes at the same share of them as the liquid filled at rest. */
  let SLOSH = [];
  function INNER(pts,gap){   // a wall's inner profile (top → bottom) as a closed solid, bottom → top, a little inside
    const q=pts.slice().reverse().map(([r,y])=>[Math.max(0,r-gap),y]);
    if(q[0][0]>0)q.unshift([0,q[0][1]]);
    if(q[q.length-1][0]>0)q.push([0,q[q.length-1][1]]);
    q[0][1]+=gap;return q;
  }
  function LIQ(g,prof,fillY,col,a){
    const geo=LA(prof,72),plane=new THREE.Plane(new THREE.Vector3(0,-1,0),fillY);
    const side=PM(col,{r:.06,cc:1,a:a,side:THREE.FrontSide});side.clippingPlanes=[plane];
    const top=PM(new THREE.Color(col).multiplyScalar(.82).getHex(),{r:.12,cc:.6,a:a,side:THREE.BackSide,env:.7});
    top.clippingPlanes=[plane];
    M(g,geo,top,0,0,0,1);const m=M(g,geo,side,0,0,0,1);m.renderOrder=1.5;
    // the meniscus: a thin bright band where the surface meets the glass (kept between the surface and 0.09 below it)
    const lip=new THREE.Plane(new THREE.Vector3(0,1,0),-(fillY-.09));
    const bm=PM(new THREE.Color(col).lerp(new THREE.Color(0xffffff),.35).getHex(),{r:.04,cc:1,a:Math.min(1,a+.22),side:THREE.FrontSide});bm.clippingPlanes=[plane,lip];
    M(g,geo.clone().scale(1.008,1,1.008),bm,0,0,0,1).renderOrder=1.6;
    // radius of the inside at height y (the profile only goes up, apart from flat ends)
    const rAt=(y)=>{let r=0;for(let i=1;i<prof.length;i++){const[r0,y0]=prof[i-1],[r1,y1]=prof[i];if(y1>y0&&y>=y0&&y<=y1)r=Math.max(r,r0+(r1-r0)*(y-y0)/(y1-y0));}return r;};
    const y0=prof[0][1],y1=prof[prof.length-1][1],rm=Math.max(...prof.map(q=>q[0])),N=1400,pts=new Float32Array(N*3);
    let n=0,below=0,guard=0;
    while(n<N&&guard++<N*40){const x=(Math.random()*2-1)*rm,z=(Math.random()*2-1)*rm,y=y0+Math.random()*(y1-y0);if(Math.hypot(x,z)<rAt(y)){pts.set([x,y,z],n*3);if(y<fillY)below++;n++;}}
    SLOSH.push({m,plane,lip,pts:pts.subarray(0,n*3),n,f:below/Math.max(1,n),h:new Float32Array(n),tx:0,tz:0,vx:0,vz:0,nx:9,nz:9,w:null});
  }
  function BOTTLE(o){
    const g=new THREE.Group(),wall=o.wall||.13,punt=o.punt||.28;
    if(o.liq){
      const wp=BOTTLE_WALL(o.R,o.H,o.rn,o.Hn,o.sh,wall,punt),inner=wp.slice(wp.findIndex((q,i)=>i>0&&q[1]===o.H+o.Hn&&q[0]<o.rn));
      LIQ(g,INNER(inner,.02),punt+(o.H-punt)*o.fill,o.liq,o.la||.86);
    }
    const bodyMat=o.opq?PM(o.body,{r:.34,cc:.55,rmap:makeRoughnessMap(128,165,30,4)}):GL(o.body,o.ga||.34);
    M(g,LA(BOTTLE_WALL(o.R,o.H,o.rn,o.Hn,o.sh,wall,punt),88),bodyMat,0,0,0,2);
    M(g,new THREE.TorusGeometry(o.rn+.055,.052,10,64).rotateX(PI/2),bodyMat,0,o.H+.14,0,2);
    for(let t=0;t<2;t++)M(g,new THREE.TorusGeometry(o.rn+.03,.028,8,64).rotateX(PI/2),bodyMat,0,o.H+.32+t*.22,0,2);
    if(o.lab){
      const tex=makeLabelTex(o.lab[0],o.lab[1],o.title||'PHARMA',o.sub||'100 mL • USP',o.badge||'Rx');
      WRAP(o.R+.018,o.lab[2],2,PM(0xffffff,{r:.52,cc:.18,map:tex,bump:makeNoiseBump(128,8,6),bs:.003}),g,0,o.lab[3],0,3);
    }
    if(o.cap!==undefined)CAP(g,o.rn+.32,o.capH,o.H+.06,o.cap,{crc:o.crc});
    return g;
  }
  function CUP(sc){
    const g=new THREE.Group();
    M(g,LA([[0,0],[1.32,0],[1.78,2.6],[1.88,2.66],[1.83,2.56],[1.36,.08],[0,.08]],72),GL(0xe8f3f7,.42),0,0,0,2);
    const th=TH(2.45,1.56,.3);
    M(g,new THREE.CylinderGeometry(1.76,1.34,2.45,64,1,true,-th/2,th),PM(0xffffff,{r:.2,a:.94,map:makeScaleTex(15,'mL')}),0,1.3,0,3);
    g.scale.setScalar(sc||1);return g;
  }
  function makeLoftedTubeGeo(R,yStart,yEnd,segR,segY){
    const geom=new THREE.BufferGeometry(),pos=[],uvs=[],idx=[];
    for(let iy=0;iy<=segY;iy++){
      const v=iy/segY,y=yStart+(yEnd-yStart)*v,pinch=Math.pow(v,1.55),sx=1.03-.03*pinch,sz=.055+.945*pinch;
      for(let ir=0;ir<=segR;ir++){const u=ir/segR,a=u*PI*2;pos.push(Math.cos(a)*R*sx,y,Math.sin(a)*R*sz);uvs.push(u,v);}
    }
    const stride=segR+1;
    for(let iy=0;iy<segY;iy++)for(let ir=0;ir<segR;ir++){const a=iy*stride+ir,b=a+1,c=a+stride,d=c+1;idx.push(a,c,b,b,c,d);}
    geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geom.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geom.setIndex(idx);geom.computeVertexNormals();return geom;
  }
  function TUBE(o){
    const g=new THREE.Group(),R=o.R||1.35,H=o.H||10.4;
    const mat=PM(o.col,{r:.28,cc:.62,a:o.a,bump:makeNoiseBump(128,12,4),bs:.004,rmap:makeRoughnessMap(128,135,30,3)});
    const dm=PM(0xb0b8be,{m:.88,r:.26,bump:makeBrushedMetalMap(128,2),bs:.006});
    M(g,new THREE.BoxGeometry(2.06*R,.96,.13),mat,0,.48,0);
    for(let i=0;i<5;i++)M(g,new THREE.BoxGeometry(2.07*R,.032,.16),dm,0,.14+i*.17,0);
    for(let x=-R*.92;x<=R*.92;x+=.2)M(g,new THREE.BoxGeometry(.028,.86,.15),dm,x,.48,0);
    const y0=2.85,y1=H-.95;
    M(g,makeLoftedTubeGeo(R,.95,y0,72,32),mat);
    M(g,CY(R,y1-y0,72),mat,0,(y0+y1)/2,0);
    if(o.a&&o.a<1){
      M(g,CY(R*.86,(y1-y0)*.84,56),PM(o.band,{r:.06,cc:1,a:.66}),0,(y0+y1)/2+.15,0,1);
      const bm=PM(0xffffff,{r:.03,cc:1,a:.82}),bg=new THREE.SphereGeometry(.055,12,10);
      for(let b=0;b<28;b++){const ba=rnd()*PI*2,br=rnd()*R*.68,by=y0+.8+rnd()*(y1-y0-1.6);M(g,bg,bm,Math.cos(ba)*br,by,Math.sin(ba)*br,2).scale.setScalar(.5+rnd()*.9);}
    }
    const tex=makeLabelTex(0xffffff,o.band,o.title||'TOPICAL',o.sub||'30 g • External Use',o.badge||'Rx');
    const lb=WRAP(R+.014,3.5,2,PM(0xffffff,{r:.45,cc:.18,map:tex}),g,0,y0+3,0,2);
    lb.rotation.z=PI;
    M(g,LA(ARC(.58,0,R-.58,.95,0,90,16),72),PM(0xd8dee4,{m:.9,r:.24,bump:makeBrushedMetalMap(128,3),bs:.006}),0,y1,0);
    M(g,CY(.56,.52,48),PM(0xe4e8ec,{r:.35}),0,y1+1.12,0);
    CAP(g,.82,1.62,y1+1.06,o.cap,{tamper:false});
    g.rotation.z=PI;return g;
  }

  // ---------- The 33 dosage forms ----------
  const F={};

  F.tablet=()=>{
    const g=new THREE.Group(),pts=BICONVEX_PTS(.72,.22,.14);
    const tabBump=makeNoiseBump(256,30,4,true),tabRough=makeRoughnessMap(256,195,35,4);
    M(g,LA(pts.slice(0,16),80),PM(0xf5f1e8,{r:.64,bump:tabBump,bs:.013,rmap:tabRough}));
    M(g,PLAN(LA(pts.slice(15),80),.72),PM(0xf5f1e8,{r:.64,bump:makeDebossTex('Rx','500'),bs:.032,rmap:tabRough}));
    return g;
  };
  F.caplet=()=>{
    const g=new THREE.Group();
    M(g,EX(RR(1.8,.5,.25),.2,.2,true),PM(0x4598d1,{r:.11,cc:1,ccr:.04,env:1.6}));
    M(g,new THREE.BoxGeometry(.05,.03,.46),PM(0x28648e,{r:.32}),0,.3,0);
    return g;
  };
  F.hard_capsule=()=>{
    const g=new THREE.Group(),c1=PM(0xd43828,{r:.09,cc:1,ccr:.025,env:1.7}),c2=PM(0xf8ecd4,{r:.09,cc:1,ccr:.025,env:1.7});
    const cp=(r,l)=>LA([[r,0],[r,l-r]].concat(ARC(0,l-r,r,r,0,90,22)),80);
    M(g,cp(.395,2.02),c2,0,2.02,0).scale.y=-1;
    M(g,cp(.42,1.24),c1,0,1.34,0);
    const dk=PM(0x9e2014,{r:.18,cc:.8});
    M(g,new THREE.TorusGeometry(.423,.014,10,80).rotateX(PI/2),dk,0,1.6,0);
    for(let k=0;k<4;k++){const a=k*PI/2;M(g,new THREE.BoxGeometry(.04,.16,.02),dk,Math.cos(a)*.42,1.45,Math.sin(a)*.42).rotation.y=-a;}
    M(g,new THREE.CylinderGeometry(.402,.402,.52,72,1,true),PM(0xffffff,{r:.15,cc:.8,a:.92,map:makeCapsuleBandTex('AMOX 500')}),0,1.0,0,2);
    return LAY(g,PI/2);
  };
  F.softgel_capsule=()=>{
    const g=new THREE.Group(),s=new THREE.SphereGeometry(1,80,64);
    M(g,s,PM(0xeba334,{r:.04,cc:1,ccr:.02,ior:1.49,ref:1,a:.74,env:1.9}),0,0,0,2).scale.set(.53,1.04,.53);
    M(g,s,PM(0xb55d0c,{r:.18,cc:.7}),0,0,0,1).scale.set(.43,.92,.43);
    M(g,new THREE.TorusGeometry(1,.018,10,96),PM(0xd1801b,{r:.14,cc:.9}),0,0,0).scale.set(.535,1.045,1);
    return LAY(g,PI/2);
  };
  F.chewable_tablet=()=>{
    const g=new THREE.Group();
    M(g,LA(DISC(1.04,.64,.2),80),PM(0xf4a2b6,{r:.72,bump:makeNoiseBump(256,38,4,true),bs:.019,rmap:makeRoughnessMap(256,205,35,4)}));
    M(g,new THREE.BoxGeometry(1.5,.025,.05),PM(0xd4768e,{r:.5}),0,.638,0);
    SPK(g,34,.78,.643,0xc74466,.038);SPK(g,24,.76,.643,0xffe6ee,.03);
    return g;
  };
  F.effervescent_tablet=()=>{
    const g=new THREE.Group();
    M(g,LA(DISC(1.45,.58,.09),80),PM(0xf8f8f4,{r:.86,bump:makeNoiseBump(256,52,5,true),bs:.026,rmap:makeRoughnessMap(256,220,30,5)}));
    SPK(g,72,1.34,.583,0xf2c146,.032);SPK(g,48,1.3,.583,0xffffff,.028);
    return g;
  };
  F.sublingual_tablet=()=>{
    const g=new THREE.Group();
    M(g,LA(BICONVEX_PTS(.48,.14,.07),72),PM(0xfcfcfa,{r:.72,bump:makeNoiseBump(128,22,4,true),bs:.011}));
    return g;
  };
  F.lozenge=()=>{
    const g=new THREE.Group();
    M(g,LA(DISC(1.18,.68,.28),80),PM(0xe08a18,{r:.04,cc:1,ccr:.02,ior:1.53,ref:1,a:.82,env:1.9}),0,0,0,2);
    M(g,LA(DISC(.84,.44,.18),64),PM(0x944e06,{r:.24}),0,.11,0,1);
    M(g,new THREE.TorusGeometry(.66,.03,10,72).rotateX(PI/2),PM(0xeb9e2c,{r:.06,cc:1,a:.75}),0,.67,0,2);
    const bm=PM(0xfff5d6,{r:.03,cc:1,a:.82}),bg=new THREE.SphereGeometry(.03,10,8);
    for(let i=0;i<18;i++){const a=rnd()*PI*2,d=.2+rnd()*.7;M(g,bg,bm,Math.cos(a)*d,.22+rnd()*.28,Math.sin(a)*d,2).scale.setScalar(.5+rnd()*.9);}
    return g;
  };
  F.powder=()=>{
    const g=new THREE.Group(),foilMat=PM(0xe4e8ec,{m:.9,r:.22,bump:makeBrushedMetalMap(128,3),bs:.006});
    M(g,EX(RR(5.2,7.4,.16),.34,.14,true),PM(0xf1f4f6,{r:.32,cc:.48,rmap:makeRoughnessMap(128,145,25,3)}));
    const tex=makeLabelTex(0xffffff,0x2176a6,'ORAL POWDER','5 g Sachet • Dissolve in Water','OTC');
    M(g,new THREE.PlaneGeometry(4.6,2.3).rotateX(-PI/2),PM(0xffffff,{r:.45,cc:.2,map:tex}),0,.317,0);
    [-3.38,3.38].forEach(z=>{for(let i=0;i<4;i++)M(g,new THREE.BoxGeometry(5.2,.034,.07),foilMat,0,.326,z+(z>0?-.18:.18)*(i-1.5)*.75);});
    M(g,LA([[0,1.28],[.32,1.2],[.78,.98],[1.28,.6],[1.85,.25],[2.28,.05],[2.5,0],[0,0]],80),PM(0xfcfaf2,{r:.95,bump:makeNoiseBump(256,64,6,true),bs:.034}),5.4,0,0);
    return g;
  };
  F.granules=()=>{
    const g=new THREE.Group();
    M(g,LA([[0,0],[1.6,.06],[2.45,.32],[2.65,.55],[2.6,.6],[2.38,.38],[1.55,.14],[0,.1]],72),GL(0xdbeaee,.36),0,0,0,2);
    const gm=new THREE.DodecahedronGeometry(1,1),ms=[0xf2e4c2,0xe0cc98,0xfbf4e0].map(c=>PM(c,{r:.68,bump:makeNoiseBump(128,28,3),bs:.01}));
    for(let i=0;i<360;i++){
      const rho=2.15*Math.sqrt(rnd()),a=rnd()*PI*2,hm=Math.max(0,1-Math.pow(rho/2.15,2)),s=.072+rnd()*.062;
      const m=M(g,gm,ms[i%3],Math.cos(a)*rho,.14+s+rnd()*hm*1.12,Math.sin(a)*rho);
      m.scale.set(s*(.8+rnd()*.45),s*(.7+rnd()*.5),s*(.8+rnd()*.45));m.rotation.set(rnd()*PI,rnd()*PI,rnd()*PI);
    }
    return g;
  };
  F.ointment=()=>TUBE({col:0xf0f2f0,band:0x2867ad,cap:0x2867ad,title:'OINTMENT USP',sub:'30 g • Hydrophobic Base',badge:'Rx'});
  F.cream=()=>TUBE({col:0xf9f3ee,band:0xd4608b,cap:0xf6f6f6,title:'DERMAL CREAM',sub:'30 g • O/W Emulsion',badge:'Rx'});
  F.gel=()=>TUBE({col:0xc2e8e8,a:.74,band:0x14929e,cap:0x14929e,title:'TOPICAL GEL',sub:'50 g • Aqueous Clear',badge:'OTC'});
  F.paste=()=>TUBE({col:0xf7f7f7,band:0xbc3434,cap:0xbc3434,R:1.55,H:9.8,title:'MEDICATED PASTE',sub:'40 g • High Solids',badge:'Rx'});
  F.suppository=()=>{
    const g=new THREE.Group();
    M(g,LA([[0,.08],[.28,.04],[.38,.05],[.48,.18],[.52,.55],[.52,1.48],[.47,2.08],[.36,2.68],[.18,3.08],[.04,3.26],[0,3.3]],80),PM(0xf4ead0,{r:.24,cc:.58,rmap:makeRoughnessMap(128,125,25,3)}));
    return LAY(g,PI/2);
  };
  F.pessary=()=>{
    const g=new THREE.Group(),p=[];
    for(let i=0;i<=44;i++){const u=-1+2*i/44,r=1.24*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.35)),1/2.35);p.push([r,2.6+2.6*u]);}
    M(g,LA(p,80),PM(0xf0e7d3,{r:.3,cc:.52,rmap:makeRoughnessMap(128,135,25,3)}));
    return LAY(g,PI/2);
  };
  F.syrup_bottle=()=>{
    const g=BOTTLE({R:3,H:10,rn:1.4,Hn:1,sh:1.8,body:0xb86416,ga:.3,liq:0xb81d2b,la:.88,fill:.75,lab:[0xfbf8f0,0xcf4646,4.2,5],cap:0xf6f6f6,capH:1.75,crc:true,title:'COUGH SYRUP',sub:'120 mL • Sucrose Base',badge:'OTC'});
    const c=CUP(1);c.position.set(5.8,0,0);g.add(c);return g;
  };
  F.oral_solution_bottle=()=>{
    const g=BOTTLE({R:2.6,H:9,rn:1.3,Hn:1,sh:1.6,body:0x27529c,ga:.3,liq:0xcfe8f5,la:.62,fill:.72,lab:[0xffffff,0x27529c,3.6,4.2],cap:0xf6f6f6,capH:1.65,crc:true,title:'ORAL SOLUTION',sub:'100 mL • Clear Liquid',badge:'Rx'});
    const c=CUP(.9);c.position.set(5.2,0,0);g.add(c);return g;
  };
  F.suspension_bottle=()=>BOTTLE({R:3.1,H:10.5,rn:1.5,Hn:.9,sh:2.2,opq:1,body:0xf4f2ed,lab:[0xfef2da,0xe08228,4.5,5],cap:0xe08228,capH:1.85,crc:true,title:'ORAL SUSPENSION',sub:'Shake Well Before Use',badge:'Rx'});
  F.emulsion_bottle=()=>BOTTLE({R:2.8,H:10,rn:1.5,Hn:1,sh:2,body:0xe4efe9,ga:.28,liq:0xf7f2e4,la:.96,fill:.74,lab:[0xf4faf1,0x469656,4,5.2],cap:0x3d8a4d,capH:1.8,title:'ORAL EMULSION',sub:'O/W • Shake Gently',badge:'Rx'});
  F.oral_drops_bottle=()=>{
    const g=BOTTLE({R:1.7,H:5.2,rn:.9,Hn:.5,sh:1,body:0xa45115,ga:.34,liq:0xd99f59,la:.78,fill:.62,lab:[0xfffdf7,0x366bb0,2,2.6],title:'ORAL DROPS',sub:'30 mL • Pediatric',badge:'Rx'});
    M(g,LA([[.07,.35],[.25,1.05],[.25,5.2]],48),GL(0xdfeaee,.48),0,.4,0,3);
    M(g,new THREE.CylinderGeometry(.26,.26,3.2,40,1,true,-.9,1.8),PM(0xffffff,{r:.2,a:.9,map:makeScaleTex(1,'mL')}),0,2.8,0,4);
    M(g,CY(1.02,.84,64),PM(0x1c1c1e,{r:.34,cc:.42}),0,5.6,0);
    RIB(g,1.02,.62,5.6,PM(0x1c1c1e,{r:.38}),44);
    M(g,new THREE.SphereGeometry(1,56,40),PM(0x222224,{r:.54,rmap:makeRoughnessMap(128,180,30,3)}),0,7.08,0).scale.set(.74,1.44,.74);
    return g;
  };
  F.eye_drops_bottle=()=>{
    const g=new THREE.Group();
    M(g,LA(BOTTLE_WALL(1.06,4,.55,.4,1.1,.09,.18),72),PM(0xf3f7f9,{r:.24,cc:.68,a:.92,rmap:makeRoughnessMap(128,140,25,3)}),0,0,0,2).scale.z=.78;
    const tex=makeLabelTex(0xffffff,0x2894ca,'OPHTHALMIC','10 mL Sterile Drops','Rx');
    WRAP(1.08,2.15,2,PM(0xffffff,{r:.45,cc:.18,map:tex}),g,0,1.9,0,3).scale.z=.78;
    M(g,new THREE.TorusGeometry(.58,.06,10,56).rotateX(PI/2),PM(0x2894ca,{r:.32}),0,4.3,0);
    M(g,LA([[.54,0],[.54,.25],[.26,.72],[.11,1.25],[.07,1.42],[0,1.45]],56),PM(0xf6f9fb,{r:.26}),0,4.35,0);
    const capG=new THREE.Group();CAP(capG,.82,2.15,0,0x2894ca,{tamper:false});capG.position.set(2.5,0,0);g.add(capG);
    return g;
  };
  F.nasal_spray=()=>{
    const g=BOTTLE({R:1.55,H:6.2,rn:.8,Hn:.5,sh:1.4,body:0xc7e0ea,ga:.3,liq:0xe8f4f8,la:.58,fill:.72,lab:[0xffffff,0x1a78b5,2.6,3],title:'NASAL SPRAY',sub:'Metered Pump • 15 mL',badge:'OTC'});
    const w=PM(0xf9f9f9,{r:.28,cc:.62});
    M(g,CY(.08,5.8,24),GL(0xffffff,.62),0,3.2,0,1);
    CAP(g,1.02,.92,6.4,0xf9f9f9);
    M(g,CY(.44,1.4,48),w,0,7.6,0);M(g,CY(.54,2.0,48),w,0,8.2,0);
    M(g,EX(RR(3.9,1.14,.54),.38,.07,true),w,0,8.0,0);
    M(g,LA([[.34,0],[.2,.62],[.13,.9],[.04,.96]],56),w,0,9.2,0);
    M(g,CY(.04,.06,20),PM(0x222222),0,10.15,0);
    M(g,new THREE.TorusGeometry(.56,.075,10,40,PI*1.45).rotateX(PI/2),PM(0x1a78b5,{r:.35}),0,7.55,0);
    return g;
  };
  F.ampoule=()=>{
    const g=new THREE.Group(),R=.95,f=.35,w=.065;
    const neck=[[.36,5.32],[.21,5.74],[.21,5.86],[.34,6.3],[.34,6.72]];
    const outer=[[0,0]].concat(ARC(R-f,f,f,f,-90,0,10),[[R,4.0]],ARC(.36,4.0,R-.36,1.2,0,90,16),neck,ARC(0,6.72,.34,.58,0,90,12));
    const inner=ARC(0,6.72,.34-w,.58-w,90,0,12).concat(neck.slice().reverse().map(q=>[q[0]-w,q[1]]),ARC(.36-w,4.0,R-.36,1.2-w,90,0,16),ARC(R-f,f,f-w,f-w,0,-90,10),[[0,w]]);
    LIQ(g,INNER(inner,.02),w+3.4,0xeccb5e,.72);
    M(g,LA(outer.concat(inner),80),GL(0xdcf0f5,.28),0,0,0,2);
    const tex=makeLabelTex(0xffffff,0x1e4c9a,'INJECTION USP','2 mL • IV / IM','Rx');
    WRAP(R+.012,1.8,2,PM(0xffffff,{r:.45,cc:.18,a:.94,map:tex}),g,0,2.0,0,3);
    M(g,new THREE.CylinderGeometry(.352,.352,.13,64,1,true),PM(0x1e4c9a,{r:.36}),0,6.42,0,3);   // colour-code rings on the head
    M(g,new THREE.CylinderGeometry(.352,.352,.09,64,1,true),PM(0xd4352f,{r:.36}),0,6.6,0,3);
    M(g,new THREE.SphereGeometry(.05,20,16),PM(0x1e4c9a,{r:.22,cc:.8}),0,5.8,.22);   // break point on the constriction
    return g;
  };
  F.vial=()=>{
    const g=BOTTLE({R:1.36,H:4.6,rn:.95,Hn:.5,sh:.6,wall:.1,punt:.22,body:0xdfeef2,ga:.28,liq:0xdfeaf2,la:.64,fill:.62,lab:[0xffffff,0x1a78b5,2.2,2.3],title:'STERILE VIAL',sub:'10 mL • Injectable',badge:'Rx'});
    M(g,CY(.86,.64,56),PM(0x666e76,{r:.82,rmap:makeRoughnessMap(128,205,30,3)}),0,4.82,0);
    M(g,LA(DISC(1.22,.78,.1),72),PM(0xd8dee2,{m:.92,r:.2,bump:makeBrushedMetalMap(128,2),bs:.006}),0,4.56,0);
    M(g,LA(DISC(.88,.26,.09),64),PM(0xd6332d,{r:.24,cc:.72}),0,5.35,0);
    return g;
  };
  F.prefilled_syringe=()=>{
    const g=new THREE.Group(),wm=PM(0xf6f6f6,{r:.34,cc:.52});
    M(g,CY(.48,4.1,56),PM(0xf5f1c6,{r:.06,cc:1,a:.78}),0,2.85,0,1);
    M(g,CY(.55,6.2,64),GL(0xe8f3f6,.26),0,3.9,0,2);
    const th=TH(5.2,.56,.3);
    M(g,new THREE.CylinderGeometry(.56,.56,5.2,64,1,true,-th/2,th),PM(0xffffff,{r:.2,a:.95,map:makeScaleTex(5,'mL')}),0,3.8,0,3);
    M(g,LA([[.18,0],[.24,.42],[.55,.85]],56),GL(0xe8f3f6,.32),0,0,0,2);
    M(g,CY(.34,.45,36),wm,0,.22,0);
    M(g,EX(RR(3.2,1.04,.48),.22,.04,true),wm,0,6.92,0);
    M(g,CY(.5,.58,56),PM(0x555d65,{r:.82}),0,5.3,0);
    M(g,new THREE.TorusGeometry(.515,.036,10,56).rotateX(PI/2),PM(0x40474f,{r:.8}),0,5.12,0);
    M(g,new THREE.TorusGeometry(.515,.036,10,56).rotateX(PI/2),PM(0x40474f,{r:.8}),0,5.48,0);
    M(g,new THREE.BoxGeometry(.9,3.9,.08),wm,0,7.4,0);
    M(g,new THREE.BoxGeometry(.08,3.9,.9),wm,0,7.4,0);
    M(g,CY(.94,.18,56),wm,0,9.4,0);
    M(g,CY(.038,2.25,24),PM(0xdde3e7,{m:.96,r:.12}),0,-1.12,0);
    M(g,CY(.26,3.4,48),PM(0xf09eb0,{r:.2,cc:.72,a:.46}),0,-1.25,0,3);
    return LAY(g,PI/2);
  };
  F.injection_cartridge=()=>{
    const g=new THREE.Group();
    M(g,CY(.46,4.3,56),PM(0xeef2c8,{r:.06,cc:1,a:.68}),0,3.05,0,1);
    M(g,LA([[.5,0],[.5,5.0],[.38,5.4],[.38,6.0]],64),GL(0xe8f3f6,.26),0,0,0,2);
    const th=TH(4,.51,.3);
    M(g,new THREE.CylinderGeometry(.51,.51,4.0,56,1,true,-th/2,th),PM(0xffffff,{r:.2,a:.92,map:makeScaleTex(1.8,'mL')}),0,3.0,0,3);
    M(g,CY(.48,.72,56),PM(0x50575e,{r:.82}),0,.52,0);
    M(g,new THREE.TorusGeometry(.495,.03,10,56).rotateX(PI/2),PM(0x3c4248,{r:.8}),0,.32,0);
    M(g,new THREE.TorusGeometry(.495,.03,10,56).rotateX(PI/2),PM(0x3c4248,{r:.8}),0,.72,0);
    M(g,LA(DISC(.43,.6,.05),64),PM(0xd8dee2,{m:.92,r:.2,bump:makeBrushedMetalMap(128,2),bs:.006}),0,5.45,0);
    M(g,CY(.28,.045,48),PM(0xc85848,{r:.7}),0,6.08,0);
    return LAY(g,PI/2);
  };
  F.metered_dose_inhaler=()=>{
    const g=new THREE.Group(),bl=PM(0x1a6cb4,{r:.3,cc:.72,rmap:makeRoughnessMap(128,145,25,3)});
    const can=M(g,LA([[0,0],[1.1,0],[1.15,.2],[1.15,5.0],[1.05,5.7],[.5,6.0],[.3,6.05],[0,6.05]],72),PM(0xe6ebf0,{m:.9,r:.2,bump:makeBrushedMetalMap(128,2),bs:.005}),0,8.25,0);
    can.rotation.x=PI;   // inverted: valve down in the actuator, flat base up
    const tex=makeLabelTex(0xffffff,0x1a78b5,'SALBUTAMOL','100 mcg • 200 Doses','Rx');
    WRAP(1.165,2.45,2,PM(0xffffff,{r:.45,cc:.18,map:tex}),g,0,6.85,0,2);
    M(g,EX(RR(3.14,3.14,.74),6.6,.15,true),bl,0,3.42,0);
    M(g,new THREE.BoxGeometry(1.15,.68,.1),PM(0xffffff,{r:.2}),0,5.2,-1.76);
    M(g,new THREE.BoxGeometry(.88,.42,.1),PM(0x142024,{r:.3}),0,5.2,-1.81);
    M(g,EX(RR(2.64,1.94,.8),3.4,.1),bl,0,1.1,3.25);
    M(g,EX(RR(2.94,2.24,.95),2.4,.08),PM(0x9fd0ea,{r:.06,cc:1,a:.48}),0,1.1,3.95,3);
    return g;
  };
  F.nebulizer_mask=()=>{
    const g=new THREE.Group(),w=PM(0xf5f5f5,{r:.34,cc:.52});
    M(g,new THREE.SphereGeometry(1,72,40,0,PI*2,0,1.25).rotateX(PI/2),GL(0xc2e6f5,.42),0,0,0,2).scale.set(5,4.2,3.6);
    M(g,new THREE.TorusGeometry(1,.065,14,88),PM(0x88bedb,{r:.48,cc:.3}),0,0,1.135).scale.set(4.75,3.99,2.5);
    [-2.6,2.6].forEach(x=>M(g,CY(.5,.3,32).rotateX(PI/2),w,x,1.4,2.85));
    M(g,CY(1.0,1.9,56).rotateX(PI/2),w,0,0,4.5);
    M(g,CY(.9,2.2,56),w,0,0,5.4);
    M(g,CY(1.26,3.15,56),GL(0xdbeaee,.36),0,-2.5,5.4,2);
    M(g,CY(.96,1.45,48),PM(0x2884b8,{r:.22,cc:.8,a:.8}),0,-3.2,5.4,1);
    M(g,new THREE.BoxGeometry(2.4,.12,1.2),PM(0xc8ced4,{m:.9,r:.24}),0,3.9,1.1);
    M(g,new THREE.TorusGeometry(4.8,.075,10,72,PI).rotateX(-PI/2),PM(0xf2f2f2,{r:.8}),0,0,1.2);
    [-4.8,4.8].forEach(x=>M(g,new THREE.BoxGeometry(.52,.36,.52),w,x,0,1.2));
    return g;
  };
  F.transdermal_patch=()=>{
    const g=new THREE.Group();
    M(g,EX(RR(6.2,6.2,1.3),.03,0,true),PM(0xcfd8e0,{r:.18,cc:.9,a:.48}),0,0,0,1);
    M(g,new THREE.BoxGeometry(6.0,.04,.03),PM(0x95a4b0,{r:.4}),0,.02,0);
    M(g,EX(RR(5.4,5.4,1.1),.06,.02,true),PM(0xeac8a2,{r:.48,bump:makeNoiseBump(128,16,4),bs:.008}),0,.07,0);
    M(g,EX(RR(3.3,3.3,.72),.05,.01,true),PM(0xd8a676,{r:.44}),0,.14,0);
    M(g,EX(RR(6.2,1.0,.1),.03,0,true),PM(0xb9c6d0,{r:.32,a:.68}),0,0,-3.5,1);
    return g;
  };
  F.medicated_film=()=>{
    const g=new THREE.Group();
    M(g,EX(RR(5.6,3.6,.15),.2,.02,true),PM(0xdce0e4,{m:.92,r:.18,bump:makeBrushedMetalMap(128,3),bs:.005}),0,0,0);
    M(g,EX(RR(5.0,3.0,.1),.02,0,true),PM(0xc2c8ce,{m:.86,r:.26}),0,.13,0);
    M(g,EX(RR(3.6,2.2,.12),.03,0,true),PM(0xf4e8ad,{r:.12,cc:.85,a:.86}),.2,.28,0,2).rotation.y=.21;
    return g;
  };
  F.oral_film_strip=()=>{
    const g=new THREE.Group();
    [-.28,0,.28].forEach((a,i)=>{M(g,EX(RR(2.7,1.6,.1),.028,0,true),PM(0xa0e2be,{r:.12,cc:.85,a:.86}),0,.05+i*.045,0,2).rotation.y=a;});
    M(g,EX(RR(3.4,6.2,.5),.72,.08,true),PM(0xcfe6f0,{r:.05,cc:1,a:.46}),4.4,0,0,1);
    M(g,new THREE.BoxGeometry(3.3,.06,.12),PM(0x88b6ca,{r:.36}),4.4,.36,1.2);
    return g;
  };
  F.implant=()=>{
    const g=new THREE.Group(),w=PM(0xf6f6f6,{r:.34,cc:.52});
    M(g,CY(.55,8,56),GL(0xe8f3f6,.26),0,4,0,2);
    M(g,CY(.32,5,40),PM(0x2b5d8a,{r:.34}),0,5.5,0,1);
    M(g,new THREE.BoxGeometry(.42,1.25,.26),PM(0x2b5d8a,{r:.32}),0,4.5,.55);
    M(g,CY(.13,4.5,24),PM(0xdde3e7,{m:.96,r:.12}),0,-2.25,0);
    M(g,LA([[.13,0],[.5,.8]],48),w,0,-.4,0);
    M(g,EX(RR(1.9,.9,.3),.3,.04,true),w,0,6.6,0);
    const a=LAY(g,PI/2);a.position.y=.55;
    const r=new THREE.Group();
    M(r,LA(ARC(0,0,.1,.1,-90,0,12).concat([[.1,3.8]],ARC(0,3.8,.1,.1,0,90,12)),32),PM(0xf8f8f8,{r:.28,cc:.62}),0,-.1,0);
    const rw=LAY(r,PI/2);rw.position.set(2.0,.1,2.2);
    const all=new THREE.Group();all.add(a,rw);return all;
  };

  /* ======================= the viewer ======================= */
  const css = `
  .pdf{display:grid;gap:12px}
  .pdf-stage{position:relative;height:clamp(300px,52vh,520px);border-radius:22px;border:1px solid var(--pd-line);overflow:hidden;touch-action:none;outline:none;
    background:radial-gradient(ellipse at 50% 34%,#1e2c30 0%,#0b1113 125%);transition:background .35s}
  html.pd-light .pdf-stage{background:radial-gradient(ellipse at 50% 34%,#ffffff 0%,#d8e2e0 125%)}
  .pdf-stage[data-studio=lab],html.pd-light .pdf-stage[data-studio=lab]{background:radial-gradient(ellipse at 50% 34%,#223036 0%,#090e10 125%)}
  .pdf-stage[data-studio=warm],html.pd-light .pdf-stage[data-studio=warm]{background:radial-gradient(ellipse at 50% 34%,#fff9f0 0%,#e3d6c5 125%)}
  .pdf-stage:focus-visible{box-shadow:inset 0 0 0 2px var(--pd-accent)}
  .pdf-stage canvas{display:block;width:100%;height:100%}
  .pdf-badge,.pdf-hint{position:absolute;padding:4px 11px;border-radius:999px;background:var(--pd-glass);border:1px solid var(--pd-line);font-size:12.5px;pointer-events:none;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
  .pdf-badge{top:10px;font-weight:600}
  .pdf-badge.cnt{inset-inline-start:10px;color:var(--pd-accent)}
  .pdf-badge.lt{inset-inline-end:10px;color:var(--pd-muted)}
  .pdf-hint{bottom:10px;inset-inline-start:10px;color:var(--pd-muted)}
  .pdf-load{position:absolute;inset:0;display:grid;place-items:center;padding:20px;text-align:center;color:var(--pd-muted);font-size:14px}
  .pdf-nm{display:flex;align-items:baseline;justify-content:space-between;gap:6px 12px;flex-wrap:wrap}
  .pdf-nm b{font-size:20px}
  .pdf-nm span{color:var(--pd-muted);font-size:15px}
  .pdf-dm{font-size:13px;color:var(--pd-faint)}
  .pdf-nt{font-size:14.5px;line-height:1.8}
  .pdf-chn{font-size:13px;color:var(--pd-muted);margin:2px 0 10px}
  .pdf-tools{display:flex;flex-wrap:wrap;gap:8px}
  .pdf-tools button{min-height:40px;padding:8px 13px;border-radius:12px;border:1px solid var(--pd-line-2);background:var(--pd-glass);font-size:13.5px;font-weight:600;transition:background .15s,border-color .15s}
  .pdf-tools button:hover{border-color:var(--pd-accent)}
  .pdf-tools button[aria-pressed=true]{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;border-color:transparent}
  .pdf-grp h4{margin:2px 0 8px;font-size:14px;font-weight:600;color:var(--pd-muted)}
  .pdf-grp .pdl-chip[aria-current=true]{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;border-color:transparent;font-weight:600}
  .pdf-lchips{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 4px}
  .pdf-lchips span{font-size:14px;font-weight:600}
  .pdf-lc{min-height:38px;padding:7px 14px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);font-size:14px;direction:ltr;transition:border-color .15s}
  .pdf-lc:hover{border-color:var(--pd-accent)}`;
  const st = document.createElement('style'); st.id = 'pdf-css'; st.textContent = css; document.head.appendChild(st);

  const STUDIOS = [
    { name: 'استوديو', bg: '', exp: 1.0, hs: 0xffffff, hg: 0x6b7d8d, hi: 0.46, kc: 0xfffdf8, ki: 0.88, rc: 0xd4eeff, ri: 0.42 },
    { name: 'مختبر ليلي', bg: 'lab', exp: 1.05, hs: 0xb8d8e8, hg: 0x1b2930, hi: 0.34, kc: 0xeef7ff, ki: 1.05, rc: 0x5fd4e8, ri: 0.68 },
    { name: 'إضاءة دافئة', bg: 'warm', exp: 1.1, hs: 0xfff6ea, hg: 0x7d6d5b, hi: 0.5, kc: 0xffebd2, ki: 0.92, rc: 0xffe2be, ri: 0.38 }
  ];
  const lightUI = () => document.documentElement.classList.contains('pd-light');
  const gridCol = () => { const b = STUDIOS[R.studio].bg; return b === 'lab' ? '#395259' : b === 'warm' ? '#c4b5a3' : lightUI() ? '#b3c2bf' : '#2e4246'; };

  let threeP = null;
  const loadScript = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); });
  function loadThree() {
    if (window.THREE && window.THREE.OrbitControls) return Promise.resolve();
    if (!threeP) threeP = loadScript(THREE_SRC[0]).then(() => loadScript(THREE_SRC[1])).catch((e) => { threeP = null; throw e; });
    return threeP;
  }

  let R = null;   // renderer, scene, lights, controls: made once, the canvas moves to each new viewer
  let V = null;   // the open viewer: { el, part, list, i, helpers }
  function init() {
    if (R) return R;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;   // the liquids' surface (LIQ)
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.1, 1000);
    { // studio dome for reflections: soft key and rim boxes over a graded sky
      const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), c = document.createElement('canvas'); c.width = 1024; c.height = 512;
      const x = c.getContext('2d'), sky = x.createLinearGradient(0, 0, 0, 512);
      [[0, '#ffffff'], [0.28, '#cfdbe0'], [0.54, '#5b6c75'], [0.75, '#354248'], [1, '#87969e']].forEach(([o, col]) => sky.addColorStop(o, col));
      x.fillStyle = sky; x.fillRect(0, 0, 1024, 512);
      const key = x.createRadialGradient(280, 170, 12, 280, 170, 150); key.addColorStop(0, 'rgba(255,252,244,1)'); key.addColorStop(0.55, 'rgba(255,248,236,0.75)'); key.addColorStop(1, 'rgba(255,248,236,0)');
      x.fillStyle = key; x.fillRect(100, 20, 360, 300);
      const rim = x.createRadialGradient(780, 185, 10, 780, 185, 135); rim.addColorStop(0, 'rgba(220,242,255,0.95)'); rim.addColorStop(1, 'rgba(220,242,255,0)');
      x.fillStyle = rim; x.fillRect(620, 40, 320, 290);
      x.fillStyle = 'rgba(14,22,26,0.68)'; x.fillRect(490, 110, 68, 260); x.fillRect(935, 110, 75, 260);
      es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide })));
      [[0, 44, 0, 58, 2, 58, 4.2], [42, 15, 24, 2, 32, 50, 3.2], [-42, 14, -22, 2, 30, 48, 2.2]].forEach((a) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(a[3], a[4], a[5]), new THREE.MeshBasicMaterial({ color: new THREE.Color(a[6], a[6], a[6]) }));
        m.position.set(a[0], a[1], a[2]); es.add(m);
      });
      scene.environment = pm.fromScene(es, 0.028).texture; pm.dispose();
    }
    const hemi = new THREE.HemisphereLight(0xffffff, 0x6b7d8d, 0.46); scene.add(hemi);
    const dl = new THREE.DirectionalLight(0xfffdf8, 0.88); dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024); dl.shadow.bias = -0.0003; dl.shadow.normalBias = 0.012; scene.add(dl);
    const rimL = new THREE.DirectionalLight(0xd4eeff, 0.42); rimL.position.set(-6.5, 4.5, -5.5); scene.add(rimL);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.07; controls.enablePan = false; controls.autoRotate = true; controls.autoRotateSpeed = 1.9;
    R = { renderer, scene, camera, hemi, dl, rim: rimL, controls, holder: new THREE.Group(), camTarget: new THREE.Vector3(), camLerp: 0, wire: false, grid: true, studio: 0, raf: 0, ro: null,
      slosh: [], last: 0, az: null, po: null, waz: 0, wpo: 0, tilt: null };
    controls.addEventListener('start', () => { R.camLerp = 0; });
    return R;
  }

  const out = (k) => V && V.el.querySelector(`[data-pdfo="${k}"]`);
  const setText = (k, t) => { const e = out(k); if (e) e.textContent = t; };
  function applyStudio(idx) {
    R.studio = idx % STUDIOS.length;
    const s = STUDIOS[R.studio];
    R.renderer.toneMappingExposure = s.exp;
    R.hemi.color.setHex(s.hs); R.hemi.groundColor.setHex(s.hg); R.hemi.intensity = s.hi;
    R.dl.color.setHex(s.kc); R.dl.intensity = s.ki; R.rim.color.setHex(s.rc); R.rim.intensity = s.ri;
    const stg = V && V.el.querySelector('.pdf-stage'); if (stg) { if (s.bg) stg.dataset.studio = s.bg; else delete stg.dataset.studio; }
    setText('lt', 'إضاءة: ' + s.name);
    recolourGrid();
  }
  function recolourGrid() { if (R) R.scene.children.filter((o) => o.userData.isGrid).forEach((g) => g.material.color.set(gridCol())); }
  function setWire(w) { R.wire = w; R.holder.traverse((o) => { if (o.isMesh && o.material.isMeshPhysicalMaterial) o.material.wireframe = w; }); press('wire', w); }
  function setGrid(g) { R.grid = g; R.scene.children.filter((o) => o.userData.isGrid).forEach((o) => { o.visible = g; }); press('grid', g); }
  function press(k, on) { const b = V && V.el.querySelector(`[data-pdf="${k}"]`); if (b) b.setAttribute('aria-pressed', String(!!on)); }
  function viewDist() { const sz = new THREE.Box3().setFromObject(R.holder).getSize(new THREE.Vector3()); return Math.max(sz.x, sz.y, sz.z) * 2.55 + 1.45; }
  function resetCamera(instant) {
    const d = viewDist();
    R.camTarget.set(d * 0.74, d * 0.52, d * 0.84);
    if (instant) { R.camera.position.copy(R.camTarget); R.camLerp = 0; } else R.camLerp = 1;
    R.controls.target.set(0, 0, 0); R.controls.minDistance = d * 0.35; R.controls.maxDistance = d * 3.2;
  }
  const disposeTree = (o) => o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.dispose) m.material.dispose(); });
  function build(i) {
    const { scene, dl, camera, controls } = R;
    scene.children.filter((o) => o.userData.tmp).forEach((o) => { scene.remove(o); disposeTree(o); });
    seed = 11; SLOSH = [];
    const id = V.list[i], f = byId[id], form = F[id](), wrap = new THREE.Group();
    wrap.userData.tmp = 1; wrap.add(form); scene.add(wrap); wrap.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(wrap), ctr = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    form.position.sub(ctr); R.holder = wrap; if (R.wire) setWire(true);
    wrap.updateMatrixWorld(true); R.slosh = SLOSH; SLOSH = []; R.az = null;
    R.slosh.forEach((q) => { q.w = q.pts.slice(); for (let k = 0; k < q.n; k++) { const v = new THREE.Vector3(q.w[k * 3], q.w[k * 3 + 1], q.w[k * 3 + 2]).applyMatrix4(q.m.matrixWorld); q.w.set([v.x, v.y, v.z], k * 3); } });
    const sh = V.el.querySelector('[data-pdf="shake"]'); if (sh) sh.hidden = !R.slosh.length;
    const hint = V.el.querySelector('.pdf-hint'); if (hint) hint.textContent = R.slosh.length ? 'اسحب للتدوير · اضغط «هزّ» أو ميّل جوالك' : 'اسحب للتدوير · قرّب بإصبعين';
    const r = Math.max(sz.x, sz.y, sz.z);
    dl.position.set(r * 1.1, r * 2.1, r * 1.5);
    const sc = dl.shadow.camera; sc.left = -r * 1.9; sc.right = r * 1.9; sc.top = r * 1.9; sc.bottom = -r * 1.9; sc.near = 0.1; sc.far = r * 10; sc.updateProjectionMatrix();
    const floorY = -sz.y / 2 - r * 0.008, span = Math.max(sz.x, sz.z) * 2.35;
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(span, span).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: makeContactShadowTex(), transparent: true, depthWrite: false }));
    ao.position.y = floorY + 0.001; ao.userData.tmp = 1; scene.add(ao);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(r * 6, r * 6).rotateX(-PI / 2), new THREE.ShadowMaterial({ opacity: 0.18 }));
    sp.position.y = floorY; sp.receiveShadow = true; sp.userData.tmp = 1; scene.add(sp);
    const grid = new THREE.GridHelper(r * 3, 12, gridCol(), gridCol());
    grid.position.y = floorY - 0.002; grid.material.transparent = true; grid.material.opacity = 0.42;
    grid.userData.tmp = 1; grid.userData.isGrid = 1; grid.visible = R.grid; scene.add(grid);
    const d = viewDist(); camera.near = d / 100; camera.far = d * 22; camera.updateProjectionMatrix();
    resetCamera(true); controls.update();
    const n = (v) => (v < 1 ? v.toFixed(2) : v.toFixed(1)).replace(/\.0+$/, '');
    setText('en', f[1]); setText('ar', f[2]); setText('nt', f[3]);
    setText('dm', `الأبعاد التقريبية: ${n(sz.x)} × ${n(sz.z)} × ${n(sz.y)} سم`);
    setText('cnt', `${i + 1} / ${V.list.length}`);
    const c = f[5] && chapters(V.part).find((x) => x.id === f[5]), chEl = out('ch');
    if (chEl) chEl.innerHTML = c ? `<p class="pdf-chn">من شابتر <span dir="ltr">${esc(c.t)}</span></p>${V.helpers.lesson ? `<button type="button" class="pdq-btn" data-pdf="lesson:${c.id}">📖 افتح شرح الشابتر</button>` : ''}` : '<p class="pdf-chn">شكل إضافي، مش من شرائح المادة</p>';
    V.el.querySelectorAll('[data-pdf^="go:"]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.pdf === 'go:' + id)));
    V.i = i;
  }
  function resize() {
    if (!R || !V) return;
    const stg = V.el.querySelector('.pdf-stage'); if (!stg) return;
    const w = stg.clientWidth, h = stg.clientHeight; if (!w || !h) return;
    R.renderer.setSize(w, h, false); R.camera.aspect = w / h; R.camera.updateProjectionMatrix();
  }
  function stop() { if (R && R.raf) { cancelAnimationFrame(R.raf); R.raf = 0; } if (R && R.ro) { R.ro.disconnect(); R.ro = null; } }
  function start() {
    if (R.raf) return;
    const loop = () => {
      if (!V || !V.el.isConnected) { stop(); if (R) R.scene.children.filter((o) => o.userData.tmp).forEach((o) => { R.scene.remove(o); disposeTree(o); }); return; }
      R.raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      if (R.camLerp > 0) { R.camera.position.lerp(R.camTarget, 0.12); if (R.camera.position.distanceTo(R.camTarget) < 0.02) { R.camera.position.copy(R.camTarget); R.camLerp = 0; } }
      R.controls.update(); slosh(); R.renderer.render(R.scene, R.camera);
    };
    R.raf = requestAnimationFrame(loop);
  }
  /* the liquid's surface: a damped spring (about 1.2 swings a second, settling in 2–3 s) toward the gravity it feels */
  const _n = () => new THREE.Vector3();
  function slosh() {
    if (!R.slosh.length) return;
    const now = performance.now(), dt = Math.min(0.033, R.last ? (now - R.last) / 1000 : 0.016); R.last = now;
    // a turn of the model that starts, speeds up or stops pushes the liquid the other way (it lags behind the glass)
    const az = R.controls.getAzimuthalAngle(), po = R.controls.getPolarAngle();
    let kx = 0, kz = 0;
    if (R.az != null && dt > 0) {
      let da = az - R.az; if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI;
      const waz = da / dt, wpo = (po - R.po) / dt;
      const aa = Math.max(-40, Math.min(40, (waz - R.waz) / dt)), ap = Math.max(-40, Math.min(40, (wpo - R.wpo) / dt));
      kx = Math.cos(az) * aa * 0.05 + Math.sin(az) * ap * 0.05; kz = -Math.sin(az) * aa * 0.05 + Math.cos(az) * ap * 0.05;
      R.waz = waz; R.wpo = wpo;
    }
    R.az = az; R.po = po;
    // gravity: straight down, or tipped by the phone's tilt (relative to how it was held when the model opened)
    let gx = 0, gz = 0;
    if (R.tilt && R.tilt.ok) {
      const c = R.camera, fw = c.getWorldDirection(_n()), rt = _n().crossVectors(fw, c.up).normalize();
      const g = new THREE.Vector3(0, -1, 0).applyAxisAngle(fw, -R.tilt.roll).applyAxisAngle(rt, R.tilt.pitch);
      gx = g.x / -Math.min(-0.25, g.y); gz = g.z / -Math.min(-0.25, g.y);
    }
    R.slosh.forEach((q) => {
      const tx = -gx, tz = -gz, k = 55, c = 3.3;
      q.vx += (k * (tx - q.tx) - c * q.vx) * dt + kx; q.vz += (k * (tz - q.tz) - c * q.vz) * dt + kz;
      q.tx = Math.max(-1.6, Math.min(1.6, q.tx + q.vx * dt)); q.tz = Math.max(-1.6, Math.min(1.6, q.tz + q.vz * dt));
      if (Math.abs(q.tx - q.nx) < 2e-4 && Math.abs(q.tz - q.nz) < 2e-4) return;
      q.nx = q.tx; q.nz = q.tz;
      const n = new THREE.Vector3(q.tx, 1, q.tz).normalize();
      for (let i = 0; i < q.n; i++) q.h[i] = n.x * q.w[i * 3] + n.y * q.w[i * 3 + 1] + n.z * q.w[i * 3 + 2];
      const sorted = q.h.slice().sort();
      const t = sorted[Math.min(q.n - 1, Math.floor(q.f * q.n))];
      q.plane.normal.copy(n).negate(); q.plane.constant = t;
      q.lip.normal.copy(n); q.lip.constant = -(t - 0.09);
    });
  }
  function shake() {
    R.slosh.forEach((q) => { const a = Math.random() * 2 * PI; q.vx += Math.cos(a) * 6; q.vz += Math.sin(a) * 6; });
    if (!R.asked) { R.asked = true; const D = window.DeviceOrientationEvent; if (D && typeof D.requestPermission === 'function') D.requestPermission().catch(() => {}); }
  }
  /* the phone's tilt moves the liquid too: listened to from the start (Android sends it); an iPhone sends it only after
     its question, asked on the first «هزّ» (a tap) */
  function listenTilt() {
    if (R.tilt) return;
    R.tilt = { ok: false, b0: null, g0: null, roll: 0, pitch: 0 };
    addEventListener('deviceorientation', (e) => {
      if (e.beta == null || e.gamma == null || !R || !R.tilt) return;
      const t = R.tilt; if (t.b0 == null) { t.b0 = e.beta; t.g0 = e.gamma; }
      const lim = (v) => Math.max(-1.1, Math.min(1.1, v * D2R));
      t.roll = lim(e.gamma - t.g0); t.pitch = lim(e.beta - t.b0); t.ok = true;
    });
  }
  function shell(v) {
    const groups = chapters(v.part).map((c) => [c.t, v.list.filter((id) => byId[id][5] === c.id)]).filter((g) => g[1].length);
    const extra = v.list.filter((id) => !byId[id][5]); if (extra.length) groups.push(['أشكال إضافية', extra]);
    return `<div class="pdf" dir="rtl">
      <div class="pdf-stage" tabindex="0" role="img" aria-label="مجسم ثلاثي الأبعاد: اسحب للتدوير، والأسهم للشكل التالي">
        <span class="pdf-badge cnt" data-pdfo="cnt"></span><span class="pdf-badge lt" data-pdfo="lt"></span>
        <span class="pdf-hint">اسحب للتدوير · قرّب بإصبعين</span><div class="pdf-load" data-pdfo="load">جاري تحميل المجسمات…</div></div>
      <div class="pdl-card pdf-info" aria-live="polite"><div class="pdf-nm"><b dir="ltr" data-pdfo="en"></b><span data-pdfo="ar"></span></div>
        <p class="pdf-dm" data-pdfo="dm"></p><p class="pdf-nt" data-pdfo="nt"></p><div data-pdfo="ch"></div></div>
      <div class="pdf-tools">
        <button type="button" data-pdf="prev">→ السابق</button><button type="button" data-pdf="next">التالي ←</button>
        <button type="button" data-pdf="rot" aria-pressed="true">دوران تلقائي</button><button type="button" data-pdf="light">💡 الإضاءة</button>
        <button type="button" data-pdf="wire" aria-pressed="false">هيكل شبكي</button><button type="button" data-pdf="grid" aria-pressed="true">شبكة القياس</button>
        <button type="button" data-pdf="reset">إعادة الزاوية</button><button type="button" data-pdf="shake" hidden>🫧 هزّ</button></div>
      ${groups.map(([t, ids]) => `<section class="pdf-grp"><h4 dir="auto">${esc(t)}</h4><div class="pdl-chips">${ids.map((id) => `<button type="button" class="pdl-chip" data-pdf="go:${id}" aria-current="false">${esc(byId[id][1])}</button>`).join('')}</div></section>`).join('')}
    </div>`;
  }
  function onClick(ev) {
    const t = ev.target.closest('[data-pdf]'); if (!t || !V || !V.el.contains(t)) return;
    const [a, b] = t.dataset.pdf.split(/:(.*)/s);
    if (a === 'lesson') { if (V.helpers.lesson) V.helpers.lesson(b); return; }
    if (!R || !R.raf) return;   // three.js still loading
    if (a === 'go') { build(V.list.indexOf(b)); const s = V.el.querySelector('.pdf-stage'); s && s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (a === 'prev' || a === 'next') build((V.i + (a === 'next' ? 1 : -1) + V.list.length) % V.list.length);
    else if (a === 'rot') { R.controls.autoRotate = !R.controls.autoRotate; press('rot', R.controls.autoRotate); }
    else if (a === 'wire') setWire(!R.wire);
    else if (a === 'grid') setGrid(!R.grid);
    else if (a === 'reset') resetCamera(false);
    else if (a === 'light') applyStudio(R.studio + 1);
    else if (a === 'shake') shake();
  }
  function onKey(ev) {   // right-to-left page: ← is the next form
    if (!R || !R.raf || !V) return;
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); build((V.i + 1) % V.list.length); }
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); build((V.i - 1 + V.list.length) % V.list.length); }
  }
  function partList(part) {
    const list = [];
    chapters(part).forEach((c) => FORMS.forEach((f) => { if (f[4] === part && f[5] === c.id) list.push(f[0]); }));
    FORMS.forEach((f) => { if (f[4] === part && (!f[5] || !list.includes(f[0]))) list.push(f[0]); });
    return list;
  }
  function attach(host, helpers) {
    const ph = host && host.querySelector('[data-pdforms]');
    if (!ph) { stop(); V = null; return; }
    if (V && V.el === ph) return;
    const part = +ph.dataset.pdforms, list = partList(part);
    mount(ph, { part, list, i: Math.max(0, list.indexOf(ph.dataset.first)), helpers: helpers || {} }, shell);
  }
  // one form alone, just the stage: under an answer of Quack (components/FormCards.jsx)
  const bare = () => `<div class="pdf" dir="rtl"><div class="pdf-stage" tabindex="0" role="img" aria-label="مجسم ثلاثي الأبعاد: اسحب للتدوير"><span class="pdf-hint"></span><div class="pdf-load" data-pdfo="load">جاري تحميل المجسم…</div></div></div>`;
  function mount(ph, v, draw) {
    stop();
    V = { el: ph, ...v };
    ph.innerHTML = draw(V);
    ph.addEventListener('click', onClick);
    ph.querySelector('.pdf-stage').addEventListener('keydown', onKey);
    const mine = V;
    loadThree().then(() => {
      if (V !== mine || !ph.isConnected) return;
      init();
      const stg = ph.querySelector('.pdf-stage'); stg.appendChild(R.renderer.domElement);
      const l = out('load'); if (l) l.remove();
      applyStudio(R.studio); press('rot', R.controls.autoRotate); press('wire', R.wire); press('grid', R.grid);
      resize(); build(V.i); if (V.still) { setGrid(false); R.controls.autoRotate = false; R.controls.minDistance = 0; R.camera.position.multiplyScalar(0.62); } start();
      if (window.DeviceOrientationEvent) listenTilt();
      if (window.ResizeObserver) { R.ro = new ResizeObserver(resize); R.ro.observe(stg); }
    }).catch(() => { const l = out('load'); if (l) l.textContent = 'ما انحمّلت المجسمات. جرّب مرة تانية لما يكون في إنترنت.'; });
  }
  addEventListener('pd:theme', recolourGrid);

  window.pdForms = {
    count: (part) => FORMS.filter((f) => f[4] === part).length,
    game(part) {
      return {
        id: 'forms', ic: '🧊', t: 'المجسمات 3D', first: '',
        sub: `${this.count(part)} شكل صيدلاني بالـ 3D: لفّه وقرّبه وشوف تفاصيله، وكل شكل مع شابتره.`,
        start(id) { this.first = id || ''; },
        render() { return `<div data-pdforms="${part}" data-first="${esc(this.first || '')}"></div>`; },
        click() { return false; }
      };
    },
    attach,
    // still: for its picture (tools/make-form-pics.mjs), near, with no grid and no turning
    one(el, id, still) { if (byId[id]) mount(el, { part: 0, list: [id], i: 0, helpers: {}, still }, bare); },
    chips(course, ch) {
      const part = COURSE_PART[course]; if (!part) return '';
      const fs = FORMS.filter((f) => f[4] === part && f[5] === ch);
      return fs.length ? `<div class="pdf-lchips"><span>🧊 شوفه 3D:</span>${fs.map((f) => `<button type="button" class="pdf-lc" data-form="${f[0]}">${esc(f[1])}</button>`).join('')}</div>` : '';
    }
  };
})();
