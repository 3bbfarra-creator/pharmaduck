/* The motions of Mega Duck (2026-12-24, owner): how each character walks (pose), how each weapon flies (shot) and what
   its hit looks like. Drawing only: nothing here changes a place, an r, a speed or a damage. Everything is a function of
   the game's own clock, so it stops with the pause, and GameStage skips all of it in low power. */
import { play, EASE } from '@/lib/anim.js';
import { isLowPower } from '@/lib/power';

const KIND = { pharma_duck: 'waddle', pharma_chick: 'hop', pharma_otter: 'swim', pharma_snowman: 'slide', pharma_crybaby: 'tremble', pharmakon: 'jitter', pharma_lady: 'step', chinese_lad: 'quick', ztaro: 'beat', pharma_horse: 'gallop', pharma_meal: 'roll', pharma_vampire: 'glide', pharma_legend: 'dragon', pharma_core: 'hands', z_yuan: 'march', stats_king: 'bars', our_knight: 'lunge', smurfs: 'bounce', leak_king: 'dash', lecture_sleeper: 'sleep', tiger_mouse: 'prowl', early_leaver: 'run', pharmacy_assistant: 'step', front_row: 'wave', back_row: 'ghost', kicked_out: 'door', pharaoh: 'royal', doctora: 'quick', shepherd: 'step', plant_king: 'plant', stylish: 'cool', library_lover: 'books', drug_dealer: 'case', made_in_china: 'lamp', jamed: 'none' };
// the pictures look left: these turn round to walk right; «early_leaver» looks right, the rest look at you and never turn
const SIDE = new Set(['pharma_duck', 'pharma_chick', 'pharma_horse', 'pharma_legend', 'our_knight']);

// the owner's two functions, as written: offsets in picture heights, r in radians, k = shear, a = alpha, top = pivot (0 foot, 1 top)
/* eslint-disable */
function pose(kind,t,on){
 const S=Math.sin,A=Math.abs,o={x:0,y:0,r:0,sx:1,sy:1,k:0,a:1,top:0},w=on?1:.3,b=S(t*2.2)*.02;
 const step=(f,h,r)=>{const q=S(t*f);o.y=-A(q)*h*(on?1:0);o.r=q*r*(on?1:0);if(!on)o.sy=1+b};
 switch(kind){
 case'waddle':step(10,.06,.16);if(!on)o.r=t%3<.35?S(t*45)*.06:0;break;
 case'hop':{const h=A(S(t*(on?11:4)));o.y=-h*.2*w;o.sy=.9+h*.14;o.sx=1.08-h*.1;if(!on)o.r=-h*.12;break}
 case'swim':o.r=S(t*(on?6:2))*.14*(on?1:.6);o.y=-.05+S(t*(on?6:2)+1)*.05;o.k=S(t*(on?6:2)-1)*.12*w;break;
 case'slide':{const p=(t*1.3)%1;o.x=on?-S(p*Math.PI)*.16:0;o.r=on?-S(p*Math.PI)*.16:S(t*1.6)*.05;break}
 case'tremble':step(9,.05,.05);o.x=S(t*62)*.02;if(!on&&t%1.6<.2)o.y=-.05;break;
 case'jitter':step(17,.05,.09);if(t%1.7<.2)o.x=S(t*90)*.04;break;
 case'step':step(8,.06,.06);break;
 case'quick':step(17,.05,.07);if(!on)o.sy=1+S(t*6)*.025;break;
 case'beat':{const q=(t*2.2)%1,h=Math.pow(1-q,3);o.sy=1-h*.12;o.sx=1+h*.08;o.r=(Math.floor(t*2.2)%2?1:-1)*(on?.14:.07)*h;break}
 case'gallop':if(on){o.r=S(t*11)*.17;o.y=-A(S(t*11+.8))*.14}else{o.sy=1+b;o.r=t%2<.5?A(S(t*12))*.07:0}break;
 case'roll':o.r=on?-t*5:S(t*5)*.16*(1-(t%3)/3);o.top=.5;o.y=on?-A(S(t*5))*.04:0;break;
 case'glide':o.y=-.1+S(t*2.4)*.05;o.r=on?-.12+S(t*2.4)*.03:0;o.sx=1+S(t*4.8)*.03;break;
 case'dragon':o.y=-.07+S(t*4)*.08*w;o.r=Math.cos(t*4)*.12*w;o.k=S(t*4+1)*.16*w;o.sx=1+S(t*2)*.04;break;
 case'hands':o.gap=(.5+.5*S(t*(on?5:2)))*.2;o.y=on?-A(S(t*5))*.05:0;break;
 case'march':if(on){const q=S(t*7),z=Math.sign(q)*Math.pow(A(q),.35);o.r=z*.09;o.y=-(1-A(z))*.09}break;
 case'bars':o.sy=1+S(t*(on?9:4))*(on?.16:.04);o.sx=1-S(t*(on?9:4))*.06*w;break;
 case'lunge':{const p=(t*1.4)%1,q=p<.25?p/.25:1-(p-.25)/.75;o.x=on?-q*.28:0;o.r=on?-q*.1:S(t*3)*.04;o.sx=on?1+q*.1:1;break}
 case'bounce':{const h=A(S(t*(on?7:3)));o.y=-h*.24*w;o.r=S(t*3.5)*.3*w;o.sy=.88+h*.16;o.sx=1.1-h*.12;break}
 case'dash':{const p=(t*1.5)%1;if(on){o.x=p<.6?.12:-.22+(p-.6)*.85;o.a=p>.52&&p<.68?.12:1;o.r=-.08}else o.x=S(t*2)*.03;break}
 case'sleep':o.r=S(t*1.5)*(on?.26:.1);o.y=on?-.06+S(t*3)*.03:0;o.sx=1+S(t*2)*.05;o.sy=1+S(t*2)*.06;break;
 case'prowl':{const p=(t*.8)%1;if(on&&p>.72){const q=(p-.72)/.28;o.x=-S(q*Math.PI)*.22;o.y=-S(q*Math.PI)*.2}else{o.sy=.88+S(t*8)*.03;o.r=S(t*8)*.04*w}break}
 case'run':o.r=(on?-.16:-.04)+S(t*18)*.06;o.y=-A(S(t*18))*(on?.13:.05);break;
 case'wave':o.y=-A(S(t*(on?9:6)))*.13*(on?1:.7);o.r=S(t*(on?9:6))*.1;break;
 case'ghost':o.a=on?.3+.7*A(S(t*1.6)):.55+S(t*1.5)*.15;o.y=-.03+S(t*3)*.02;o.x=on?S(t*1.6)*.05:0;break;
 case'door':o.sx=on?.5+.5*A(Math.cos(t*4.5)):1-A(S(t*1.2))*.1;o.y=on?-A(S(t*9))*.05:0;break;
 case'royal':o.y=on?-.02+S(t*2)*.015:0;o.r=on?S(t*2)*.025:0;break;
 case'plant':o.y=on?-A(S(t*8))*.09:0;o.k=S(t*(on?8:2)-.9)*(on?.22:.09);break;
 case'cool':{const p=t%2;o.r=p<1.5?(on?-.07:0):.2;o.x=p<1.5?0:-.03;o.sy=p<1.5?1:1.05;break}
 case'books':{const h=A(S(t*(on?8:2)));o.sy=1-h*.16*w;o.sx=1+h*.1*w;o.k=S(t*4)*.09*w;break}
 case'case':o.r=on?S(t*7)*.22:(t%1.8<.35?S(t*50)*.06:0);o.y=on?-A(S(t*7))*.05:0;break;
 case'lamp':o.top=1;o.r=S(t*(on?6:2))*(on?.3:.1);if(t%2.6<.18){o.a=.35;o.x=S(t*120)*.04}break;
 }
 return o}

function shot(id,t){
 const S=Math.sin,A=Math.abs,o={y:0,r:0,sx:1,sy:1,k:0,a:1,aim:null},Q=Math.PI/4;
 switch(id){
 case'feathers':o.y=S(t*9)*.35;o.r=S(t*9+1)*.55;break;
 case'test_tube':o.r=t*13;break;
 case'book':o.sx=.55+.45*A(Math.cos(t*13));o.r=S(t*13)*.12;break;
 case'conical_flask':o.r=t*7;o.k=S(t*16)*.12;break;
 case'hard_eggs':o.r=t*15;o.y=S(t*15)*.07;break;
 case'butterfly':o.sx=.25+.75*A(Math.cos(t*15));o.y=S(t*10)*.4;o.r=S(t*10+1)*.25;break;
 case'glitter_stream':o.sx=o.sy=.75+.35*S(t*30);o.r=t*3;break;
 case'ball':o.r=t*12;o.y=-A(S(t*9))*.4;break;
 case'fimsh':o.sx=-1;o.k=S(t*20)*.28;o.r=S(t*20+1)*.14;break;
 case'hurricane':o.k=S(t*9)*.3;o.sx=1+S(t*24)*.16;break;
 case'meteor_staff':o.r=S(t*40)*.03;break;
 case'block':{const q=A(S(t*7));o.y=-q*.25;o.sy=.86+Math.min(1,q*3)*.14;break}
 case'peashooter':o.aim=Q;o.r=S(t*50)*.1*Math.min(1,t*4);o.sx=o.sy=1+t*.3;break;
 case'scanner':o.y=S(t*8)*.08;break;
 case'knives':o.aim=-Q;break;
 case'freezer':o.r=t*2.2;break;
 case'toxic_potion':o.r=S(t*8)*.45;break;
 case'zoom':o.aim=Q;o.sx=o.sy=.7+Math.min(1,t/.9)*.7;o.y=S(t*60)*.03;break;
 case'sticker_vacuum':o.aim=-2*Q;o.y=S(t*45)*.05;break;
 case'chromatography':o.r=t*4;break;
 case'coffee_diet':o.r=S(t*22)*.35;break;
 case'fluid':o.aim=-2*Q;o.sy=1.3;o.sx=.8;break;
 case'heater':o.k=S(t*17)*.22;o.sy=1+S(t*23)*.14;break;
 case'gum':o.sx=(.6+Math.min(.6,t))*(1+S(t*13)*.09);o.sy=(.6+Math.min(.6,t))*(1-S(t*13)*.09);break;
 case'wrong_chat':{const h=A(S(t*8));o.y=-h*.35;o.sy=.85+h*.2;break}
 case'respect':o.r=S(t*6)*.12;break;
 case'party':o.aim=Q;o.r=S(t*42)*.1;break;
 case'stickers':o.sx=.35+.65*A(Math.cos(t*8));o.r=S(t*8)*.35;break;
 case'seven':o.sx=Math.max(.12,A(Math.cos(t*8)));break;
 case'shush':o.y=S(t*3)*.12;break;
 case'man_up':o.r=-.1;break;
 case'new_flag':o.k=S(t*15)*.22;o.sx=1+S(t*15+1)*.07;break;
 case'golden_whats':o.r=S(t*55)*.13;break;
 }
 return o}
/* eslint-enable */

const TAU = Math.PI * 2;
const icon = (ctx, em, size, x = 0, y = 0) => { ctx.font = `${size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(em, x, y); };
const dot = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill(); };
const line = (ctx, x0, y0, x1, y1, c, w = 2) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };

/* the hero at p.x, p.y (the caller set alpha and shadow) */
export function drawHero(ctx, id, emoji, p, t) {
  const low = isLowPower(), font = Math.round(36 * p.r / 18), h = font * 1.15;
  const o = pose(low ? 'none' : KIND[id] || 'none', t, !!p.moving);
  const dir = p.side || 1;   // 1 = walking left, -1 = right: the whole pose is mirrored, the picture only for the ones that turn
  const back = low ? 0 : (p.recoil || 0) * (id === 'jamed' ? 0 : 5);
  ctx.translate(p.x - Math.cos(p.recoilA || 0) * back, p.y - Math.sin(p.recoilA || 0) * back);
  ctx.scale(dir, 1);
  ctx.globalAlpha *= o.a;
  const pivot = h / 2 - o.top * h;
  ctx.translate(o.x * h, pivot + o.y * h);
  ctx.rotate(o.r); ctx.transform(1, 0, o.k, 1, 0, 0); ctx.scale(o.sx, o.sy);
  ctx.translate(0, -pivot);
  ctx.scale(SIDE.has(id) ? 1 : id === 'early_leaver' ? -1 : dir, 1);
  if (id === 'pharma_core') { const x = (0.5 + (o.gap ?? 0.1) / 2) * h; icon(ctx, '👉', font, -x); icon(ctx, '👈', font, x); }
  else icon(ctx, emoji, font);
}

/* one projectile; `frag` = a piece thrown by an effect (chroma, confetti, a helper's shot): a light spin only */
const TRAIL = {
  scanner: (ctx, s, t) => { ctx.globalAlpha = 0.35 + Math.sin(t * 40) * 0.15; line(ctx, 0, -s, 0, s, '#67e8f9', 3); line(ctx, -s * 2, 0, -s * 0.5, 0, '#67e8f9', 2); },
  freezer: (ctx, s, t) => { for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.4 - i * 0.1; dot(ctx, -i * s * 0.7, Math.sin(t * 9 + i) * 3, s * 0.32, '#bae6fd'); } },
  toxic_potion: (ctx, s, t) => { for (let i = 1; i < 4; i++) { const q = (t * 4 + i / 3) % 1; ctx.globalAlpha = 0.7 * (1 - q); dot(ctx, -q * s * 2.4, (i - 2) * 4, s * 0.16, '#84cc16'); } },
  chromatography: (ctx, s) => { ['#ef4444', '#3b82f6', '#22c55e'].forEach((c, i) => { ctx.globalAlpha = 0.55; line(ctx, -s * 2.2, (i - 1) * 5, -s * 0.4, (i - 1) * 4, c, 3); }); },
  coffee_diet: (ctx, s, t) => { ctx.globalAlpha = 0.6; dot(ctx, -s * 0.8, Math.sin(t * 30) * 4, 2, '#92400e'); dot(ctx, -s * 1.3, Math.cos(t * 26) * 5, 1.6, '#92400e'); },
  glitter_stream: (ctx, s, t) => { ctx.globalAlpha = 0.5 + Math.sin(t * 40) * 0.4; dot(ctx, -s, Math.sin(t * 22) * 5, 1.8, '#fde047'); },
};
export function drawShot(ctx, id, em, pr, frag) {
  const size = Math.max(14, pr.r * 2.6);
  if (isLowPower()) { icon(ctx, em, size, pr.x, pr.y); return; }
  const t = pr.travel, ang = Math.atan2(pr.vy, pr.vx);
  ctx.save(); ctx.translate(pr.x, pr.y);
  if (frag) { ctx.rotate(t * 5); icon(ctx, em, size); ctx.restore(); return; }
  const o = shot(id, t), h = size * 1.15;
  if (pr.arc) o.y -= Math.sin(Math.min(1, t / pr.arc) * Math.PI) * 2;   // the butterfly turns to the second monster on a curve
  // o.y goes across the path; for a shot flying left, up stays up
  const up = Math.cos(ang) < 0 ? -1 : 1;
  ctx.translate(-Math.sin(ang) * o.y * h * up, Math.cos(ang) * o.y * h * up);
  if (TRAIL[id]) { ctx.save(); ctx.rotate(ang); TRAIL[id](ctx, size, t); ctx.restore(); }
  if (o.aim != null) ctx.rotate(ang + o.aim);
  ctx.rotate(o.r); ctx.transform(1, 0, o.k, 1, 0, 0); ctx.scale(o.sx, o.sy);
  icon(ctx, em, size);
  ctx.restore();
}

/* hits: short drawings that live in g.particles (`draw`, no speed of their own) and rings in g.rings, 60 at most together */
const FX_MAX = 60;
const room = (g) => !isLowPower() && g.particles.filter(x => x.fx).length + g.rings.filter(x => x.fx).length < FX_MAX;
const add = (g, x, y, life, draw, on = null) => { if (room(g)) g.particles.push({ x, y, vx: 0, vy: 0, life, max: life, r: 0, color: '#fff', fx: true, on, draw }); };
export const ring = (g, x, y, maxR, color, life = 0.35) => { if (room(g)) g.rings.push({ x, y, r: 0, maxR, life, maxLife: life, color, fx: true }); };
export function drawFx(ctx, pt) {
  if (pt.on && !pt.on.dead) { pt.x = pt.on.x; pt.y = pt.on.y; }
  ctx.save(); ctx.translate(pt.x, pt.y); pt.draw(ctx, 1 - Math.max(0, pt.life / pt.max)); ctx.restore();
}
const shards = (g, x, y, cs, n = 5, far = 34) => {
  const a0 = Math.random() * TAU;
  add(g, x, y, 0.45, (c, q) => { for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, d = far * (1 - (1 - q) * (1 - q)); c.save(); c.globalAlpha = 1 - q; c.translate(Math.cos(a) * d, Math.sin(a) * d + q * q * 16); c.rotate(a + q * 6); c.fillStyle = cs[i % cs.length]; c.fillRect(-3, -2, 7, 4); c.restore(); } });
};
const bang = (g, x, y, color, r = 22, dir = null) => add(g, x, y, 0.22, (c, q) => {
  c.globalAlpha = 1 - q;
  const n = dir == null ? 7 : 3;
  for (let i = 0; i < n; i++) { const a = dir == null ? i * TAU / n : dir + (i - 1) * 0.35; line(c, Math.cos(a) * r * (0.4 + q * 0.5), Math.sin(a) * r * (0.4 + q * 0.5), Math.cos(a) * r * (0.7 + q), Math.sin(a) * r * (0.7 + q), color, 3); }
});
export const thread = (g, a, b, color) => add(g, 0, 0, 0.45, (c, q) => { c.globalAlpha = 1 - q; c.strokeStyle = color; c.lineWidth = 5 * (1 - q) + 1; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 18, b.x, b.y); c.stroke(); });
export const sparksAt = (g, e) => shards(g, e.x, e.y, ['#f97316', '#fde047'], 4, 26);

const SEVEN_C = ['#38bdf8', '#a78bfa', '#7dd3fc', '#84cc16', '#f43f5e', '#f59e0b', '#ec4899'];
const HIT = {
  feathers: (g, pr) => { const s = Math.random() * 3; add(g, pr.x, pr.y, 0.9, (c, q) => { c.globalAlpha = 1 - q * q; c.translate(Math.sin(q * 7 + s) * 14, q * 34); c.rotate(Math.sin(q * 7 + s) * 0.7); icon(c, '🪶', 14); }); },
  test_tube: (g, pr) => shards(g, pr.x, pr.y, ['#cffafe', '#67e8f9']),
  book: (g, pr) => bang(g, pr.x, pr.y, '#fca5a5'),
  conical_flask: (g, pr) => shards(g, pr.x, pr.y, ['#e0f2fe', '#06b6d4'], 7),
  hard_eggs: (g, pr, e, ang) => bang(g, e.x, e.y, '#fef3c7', e.r + 6, ang),
  butterfly: (g, pr) => bang(g, pr.x, pr.y, '#93c5fd', 14),
  ball: (g, pr, e, ang, p) => ring(g, e.x, e.y, e.r + 8 + Math.min(10, p.comboCount || 0) * 5, '#ffffff', 0.3),
  fimsh: (g, pr, e, ang) => add(g, e.x, e.y, 0.3, (c, q) => { c.globalAlpha = 1 - q * q; c.rotate(ang + 1.4 - q * 2.8); icon(c, '🐟', 24, -e.r, 0); }),
  hurricane: (g, pr, e) => { e.spinT = 0.5; },
  block: (g, pr, e) => { const dx = e.x - pr.x, dy = e.y - pr.y; add(g, pr.x, pr.y, 0.3, (c, q) => { for (let i = 0; i < 3; i++) { const k = Math.min(1, q * 1.6 - i * 0.15); if (k <= 0) continue; c.globalAlpha = (0.55 - i * 0.15) * (1 - q); icon(c, e.emoji, e.r * 2, dx * k, dy * k); } }); bang(g, pr.x, pr.y, '#fdba74', 34); },
  peashooter: (g, pr) => bang(g, pr.x, pr.y, '#86efac', 14),
  scanner: (g, pr, e) => add(g, e.x, e.y, 0.45, (c, q) => { const y = -e.r + q * e.r * 2; c.globalAlpha = 0.9; line(c, -e.r - 4, y, e.r + 4, y, '#67e8f9', 3); c.globalAlpha = 0.18; c.fillStyle = '#67e8f9'; c.fillRect(-e.r, -e.r, e.r * 2, y + e.r); }, e),
  knives: (g, pr, e, ang) => add(g, e.x, e.y, 0.5, (c, q) => { c.globalAlpha = 1 - q * q; c.rotate(ang - Math.PI / 4 + Math.sin(q * 60) * 0.18 * (1 - q)); icon(c, '🔪', 18, -e.r * 0.5, 0); }, e),
  freezer: (g, pr, e) => { if (e.frozen > 0) add(g, e.x, e.y, 0.5, (c, q) => { const k = Math.min(1, q * 2.5), r = e.r * (1.9 - k * 0.75); c.globalAlpha = 0.75 * (1 - Math.max(0, q - 0.6) * 2.5); c.strokeStyle = '#e0f2fe'; c.fillStyle = 'rgba(125,211,252,.35)'; c.lineWidth = 3; c.fillRect(-r, -r, r * 2, r * 2); c.strokeRect(-r, -r, r * 2, r * 2); }, e); },
  toxic_potion: (g, pr, e) => { const n = e.poisonStacks || 1; add(g, e.x, e.y, 0.6, (c, q) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; c.globalAlpha = 0.8 * (1 - q); dot(c, Math.cos(a) * e.r * 0.7, Math.sin(a) * e.r * 0.4 - q * 26, 3 + q * 4, '#a3e635'); } }, e); },
  zoom: (g, pr) => ring(g, pr.x, pr.y, 18 + Math.min(1, pr.travel / 0.9) * 46, '#fb923c', 0.35),
  sticker_vacuum: (g, pr) => add(g, pr.x, pr.y, 0.35, (c, q) => { c.globalAlpha = 0.8 * (1 - q); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = 150 * (1 - q); line(c, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, '#7dd3fc', 2); } }),
  fluid: (g, pr) => shards(g, pr.x, pr.y, ['#38bdf8'], 2, 20),
  gum: (g, pr, e) => ring(g, pr.x, pr.y, e.r + 12, '#f9a8d4', 0.25),
  respect: (g, pr, e, ang, p) => { const x = e.x, y = e.y; add(g, x, y, 0.55, (c, q) => { const k = q * q; c.globalAlpha = 1 - k * 0.6; icon(c, '❤️', 16, (p.x - x) * k, (p.y - y) * k - Math.sin(q * Math.PI) * 26); }); },
  party: (g, pr) => shards(g, pr.x, pr.y, ['#f472b6', '#facc15', '#38bdf8', '#4ade80'], 8, 44),
  seven: (g, pr, e, ang, p, n) => ring(g, pr.x, pr.y, e.r + 12, SEVEN_C[n] || '#fff', 0.3),
  man_up: (g, pr, e, ang) => { if (!pr.punch) { bang(g, pr.x, pr.y, '#fbbf24'); return; } g.shake = Math.max(g.shake, 8); ring(g, e.x, e.y, 80, '#f59e0b', 0.4); add(g, e.x, e.y, 0.4, (c, q) => { c.globalAlpha = 1 - q * q; icon(c, '👊', 34 + q * 40); }); bang(g, e.x, e.y, '#fde68a', 44, ang); },
  new_flag: (g, pr, e) => add(g, e.x, e.y, 0.6, (c, q) => { c.globalAlpha = 1 - q * q; c.translate(0, -e.r * 0.4 - Math.max(0, 1 - q * 5) * 30); c.transform(1, 0, Math.sin(q * 20) * 0.15, 1, 0, 0); icon(c, '🚩', 22, 0, -8); }, e),
};
/* after a shot hit e; pieces thrown by an effect get nothing more */
export function hitFx(g, id, pr, e, p, n) { HIT[id]?.(g, pr, e, Math.atan2(pr.vy, pr.vx), p, n); }

/* monsters: pressed by a hit, turned by the hurricane (called inside save/restore, before drawing at e.x, e.y) */
export function monsterPose(ctx, e) {
  if (isLowPower()) return;
  const f = Math.min(1, Math.max(0, e.hitFlash || 0) / 0.12), sh = e.shushT > 0 ? 0.86 : 1;
  if (!f && sh === 1 && !(e.spinT > 0)) return;
  const foot = e.y + e.r;
  ctx.translate(e.x, foot); ctx.scale((1 + f * 0.2) * sh, (1 - f * 0.24) * sh); ctx.translate(-e.x, -foot);
  if (e.spinT > 0) { ctx.translate(e.x, e.y); ctx.scale(Math.cos((0.5 - e.spinT) * 4 * Math.PI) || 0.01, 1); ctx.translate(-e.x, -e.y); }
}
/* the dead: a list of their own, 20 at most, a fifth of a second each */
export const DEAD_T = 0.2;
export function buryFx(g, e) {
  if (isLowPower()) return;
  if (g.dead.length >= 20) g.dead.shift();
  g.dead.push({ x: e.x, y: e.y, r: e.r, emoji: e.emoji, img: e.img, life: DEAD_T });
}

// ---- outside the canvas ----
/* a copy of `el` flies to a point and shrinks into it; the page goes on meanwhile */
export function flyTo(el, x, y, ms = 420) {
  if (!el || isLowPower()) return;
  const r = el.getBoundingClientRect(), c = el.cloneNode(true);
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText += `;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:2147483000`;
  (el.closest('.fixed') || document.body).appendChild(c);   // inside the game, or its colours follow the site's theme
  const a = c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x - r.left - r.width / 2}px,${y - r.top - r.height / 2}px) scale(.08)`, opacity: 0.2 }], { duration: ms, easing: 'cubic-bezier(.5,0,.8,.6)' });
  a.onfinish = a.oncancel = () => c.remove();
}
const inView = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 60 && r.top < window.innerHeight - 20; };
/* bought: the coins fly to the card, then the picture hops into its place */
export function buyFx(id, button) {
  if (isLowPower()) return;
  const all = [...document.querySelectorAll(`[data-md-item="${id}"]`)], to = all.find(inView), coins = document.querySelector('[data-md-coins]');
  if (!to) return;
  const a = (inView(coins) ? coins : button).getBoundingClientRect(), b = to.getBoundingClientRect();
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
  for (let i = 0; i < 7; i++) {
    const c = document.createElement('i');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `position:fixed;left:${a.left + a.width / 2 - 8}px;top:${a.top + a.height / 2 - 8}px;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef08a,#eab308 60%,#a16207);box-shadow:inset 0 0 0 2px #ca8a04;pointer-events:none;z-index:2147483000`;
    document.body.appendChild(c);
    const m = c.animate([{ transform: 'none', opacity: 0 }, { transform: `translate(${x * 0.4 + (i - 3) * 14}px,${y * 0.4 - 40}px)`, opacity: 1, offset: 0.4 }, { transform: `translate(${x}px,${y}px) scale(.6)`, opacity: 1 }], { duration: 430, delay: i * 35, easing: EASE, fill: 'backwards' });
    m.onfinish = m.oncancel = () => c.remove();
  }
  all.forEach(el => play(el, [{ transform: 'none' }, { transform: 'translateY(-46%) scale(1.15,1.2)' }, { transform: 'translateY(0) scale(1.2,.78)' }, { transform: 'none' }], 480, 430));
}
