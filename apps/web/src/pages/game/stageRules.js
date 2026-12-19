/**
 * Mega Duck — the rule of each stage 21–68 (2026-12-19, owner's doc «مراحل جديدة مقترحة لـ Mega Duck»).
 * `makeRule(twist, api)` returns an object of optional hooks that GameStage calls; each stage has one rule and none
 * repeats. Hooks (all optional):
 *   wave(w) prep() clear() update(dt, moving) spawned(e) kill(e) spare(e)→true keeps a monster alive at 1 hp
 *   hitMult(e, pr)→× on the duck's damage (0 = blocked) canHit(e)→false: shots pass through  target(e)→0|0.5|1
 *   hurt(dmg, src)→dmg  espeed(e) edmg(e) frozen(e) pspeed() aspd() noFire() dmg()  input(ix, iy)→[ix, iy]
 *   move(p, ix, iy, spd, dt)→true when it moved the duck  pickup(gem)→false to drop the default  gemLife
 *   noRegen heal(n)→n  shot(pr) onHit(pr, e, dmg) blockShot(pr)→true when it stopped the shot  extraTarget()
 *   spawnPos() alpha(e) draw(ctx) drawTop(ctx) overlay(ctx, W, H, toScreen) bar()→{label, v, color, lo, hi}
 *   button()→{icon, label} press()
 * `api` is built in GameStage: g, stage, addText, addDmg, particles, temp, kill(e), spawnMonster(id, x, y),
 * hazard(n), item(key, emoji, color, x, y, life, extra), near(r1, r2), endWave(), ask(...), track(type, n, abs), sound(name).
 */
import { EXAM_QUESTIONS } from './examQuestions.js';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const d2 = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

function circle(ctx, x, y, r, fill, alpha = 0.22, stroke = null, dash = null) {
  ctx.save();
  ctx.globalAlpha = alpha; ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  if (stroke) { ctx.globalAlpha = Math.min(1, alpha * 3); ctx.strokeStyle = stroke; ctx.lineWidth = 2; if (dash) ctx.setLineDash(dash); ctx.stroke(); }
  ctx.restore();
}
function emo(ctx, e, x, y, size = 22, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = size + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); ctx.restore();
}
function label(ctx, t, x, y, color = '#fff', size = 12) {
  ctx.save(); ctx.font = `bold ${size}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = color; ctx.fillText(t, x, y); ctx.restore();
}
// an arrow at the screen edge pointing to a far place (a station, a ribosome…)
function edgeArrow(ctx, W, H, toScreen, x, y, color, icon) {
  const [sx, sy] = toScreen(x, y);
  if (sx > 20 && sx < W - 20 && sy > 20 && sy < H - 20) return;
  const cx = W / 2, cy = H / 2, a = Math.atan2(sy - cy, sx - cx);
  const ex = clamp(cx + Math.cos(a) * W, 34, W - 34), ey = clamp(cy + Math.sin(a) * H, 70, H - 120);
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(a);
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill(); ctx.restore();
  emo(ctx, icon, ex - Math.cos(a) * 22, ey - Math.sin(a) * 22, 18);
}
const tint = (ctx, W, H, color, alpha) => { ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const vignette = (ctx, W, H, inner, alpha, color = '0,0,0') => {
  const v = ctx.createRadialGradient(W / 2, H / 2, inner, W / 2, H / 2, Math.max(W, H) * 0.7);
  v.addColorStop(0, `rgba(${color},0)`); v.addColorStop(1, `rgba(${color},${alpha})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
};
const combat = (g) => g.wavePhase !== 'prep' && !g.bossDead;
const healP = (p, f) => { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * f); };

// every few seconds during combat, drop an item near the duck
function every(st, key, sec, fn, g, dt) {
  st[key] = (st[key] ?? sec * 0.4) - dt;
  if (st[key] <= 0) { st[key] = sec; if (combat(g)) fn(); }
}

const POISONS = [
  ['Paracetamol', 'NAC', '🧴'], ['Opioids', 'Naloxone', '👃'], ['Benzodiazepines', 'Flumazenil', '💉'], ['Organophosphates', 'Atropine', '🫐'],
  ['Heparin', 'Protamine', '🧪'], ['Warfarin', 'Vitamin K', '🥬'], ['Methanol', 'Fomepizole', '💊'], ['Iron', 'Deferoxamine', '🔩'],
  ['Cyanide', 'Hydroxocobalamin', '🔴'], ['Digoxin', 'Digoxin Fab', '🧬'], ['Lead', 'EDTA', '⛓️'],
];
const SYM = [['▲', '#f43f5e'], ['●', '#38bdf8'], ['■', '#facc15']];
const ABC = ['A', 'B', 'C'];
const ABX = [['β-lactam', '🟡', '#facc15'], ['Macrolide', '🔵', '#38bdf8'], ['Quinolone', '🟣', '#a855f7']];
const REAGENTS = [['Mayer', 'alk', '#a855f7'], ['Dragendorff', 'alk', '#f97316'], ['Keller-Kiliani', 'gly', '#38bdf8'], ['Borntrager', 'anth', '#ef4444']];
const CLASS_NAME = { alk: 'Alkaloids', gly: 'Glycosides', anth: 'Anthraquinones' };
const RIPE = [['R', 'Rifampicin', '🟠'], ['I', 'Isoniazid', '💊'], ['P', 'Pyrazinamide', '🔷'], ['E', 'Ethambutol', '👁️']];

const RULES = {
  // ===================== World 1: the nervous system =====================
  synapse: (A) => {
    const st = { pud: [] };
    return {
      kill(e) { if (!e.isBoss && st.pud.length < 12) st.pud.push({ x: e.x, y: e.y, r: 70, life: 14 }); },
      espeed(e) { return st.pud.some(q => d2(q.x, q.y, e.x, e.y) < q.r * q.r) ? 1.4 : 1; },
      update(dt) {
        const p = A.g.player;
        for (let i = st.pud.length - 1; i >= 0; i--) {
          const q = st.pud[i]; q.life -= dt;
          if (d2(q.x, q.y, p.x, p.y) < (q.r * 0.6) ** 2) { A.particles(q.x, q.y, '#facc15', 10, 160); A.addText(q.x, q.y - 20, 'تكسّر! ✂️', '#facc15'); st.pud.splice(i, 1); }
          else if (q.life <= 0) st.pud.splice(i, 1);
        }
      },
      draw(ctx) { for (const q of st.pud) { circle(ctx, q.x, q.y, q.r, '#facc15', 0.16 * Math.min(1, q.life / 3), '#fde047', [4, 6]); emo(ctx, '💧', q.x, q.y, 16, 0.8); } },
    };
  },
  dry: (A) => {
    const st = {};
    return {
      noRegen: true, heal: () => 0,
      update(dt) { every(st, 't', 9, () => { const q = A.near(150, 380); A.item('water', '💧', '#38bdf8', q.x, q.y, 14); }, A.g, dt); },
      pickup(gem) { if (gem.rk === 'water') { healP(A.g.player, 0.12); A.addText(gem.x, gem.y - 20, '+مي 💧', '#38bdf8'); } return false; },
    };
  },
  adrenaline: (A) => {
    const st = { heat: 0 };
    return {
      update(dt, moving) { st.heat = clamp(st.heat + (moving ? dt / 3.5 : -dt / 1.5), 0, 1); },
      aspd: () => 1 + 0.9 * st.heat,
      bar: () => ({ label: 'أدرينالين ⚡ اركض لتطلق أسرع', v: st.heat, color: '#ef4444' }),
      drawTop(ctx) { if (st.heat > 0.6) circle(ctx, A.g.player.x, A.g.player.y, 30 + st.heat * 8, '#ef4444', 0.12 * st.heat); },
    };
  },
  anesthesia: (A) => {
    const st = { c: null };
    const inside = (x, y) => st.c && d2(x, y, st.c.x, st.c.y) < st.c.r * st.c.r;
    return {
      wave() { const q = A.near(60, 160); st.c = { x: q.x, y: q.y, r: 90 }; },
      update(dt) {
        if (!st.c || !combat(A.g)) return;
        st.c.r = Math.min(560, st.c.r + 10 * dt);
        every(st, 'v', 11, () => { const a = Math.random() * 6.28, r = st.c.r * rand(0.5, 0.95); A.item('vent', '🌀', '#a5b4fc', st.c.x + Math.cos(a) * r, st.c.y + Math.sin(a) * r, 16); }, A.g, dt);
      },
      pickup(gem) { if (gem.rk === 'vent' && st.c) { st.c.r = Math.max(60, st.c.r * 0.55); A.addText(gem.x, gem.y - 20, 'تهوية! 🌀', '#a5b4fc'); } return false; },
      pspeed: () => (inside(A.g.player.x, A.g.player.y) ? 0.4 : 1),
      espeed: (e) => (inside(e.x, e.y) ? 0.4 : 1),
      draw(ctx) { if (st.c) { circle(ctx, st.c.x, st.c.y, st.c.r, '#c4b5fd', 0.18, '#a78bfa', [10, 8]); emo(ctx, '😶‍🌫️', st.c.x, st.c.y, 28, 0.5); } },
    };
  },
  seizure: (A) => {
    const st = { t: 14, inv: 0, warned: false };
    return {
      update(dt) {
        if (st.inv > 0) st.inv -= dt;
        if (!combat(A.g)) return;
        st.t -= dt;
        if (st.t <= 1 && !st.warned) { st.warned = true; A.addText(A.g.player.x, A.g.player.y - 60, '⚡ نوبة جاية!', '#facc15', { size: 20 }); }
        if (st.t <= 0) { st.inv = 2; st.t = rand(12, 17); st.warned = false; A.g.shake = Math.max(A.g.shake, 12); A.addText(A.g.player.x, A.g.player.y - 60, 'نوبة! الحركة معكوسة 🔄', '#facc15', { size: 18 }); }
      },
      input: (ix, iy) => (st.inv > 0 ? [-ix, -iy] : [ix, iy]),
      overlay(ctx, W, H) { if (st.inv > 0) { A.g.shake = Math.max(A.g.shake, 4); tint(ctx, W, H, '#facc15', 0.08 + 0.06 * Math.sin(Date.now() / 40)); } },
    };
  },
  dopamine: (A) => {
    const st = { v: 0, ghostT: 0 };
    return {
      kill(e) {
        if (e.ghost) return;
        if (e.tag === 'da+') st.v = clamp(st.v + 0.09, -1, 1);
        else if (e.tag === 'da-') st.v = clamp(st.v - 0.09, -1, 1);
      },
      update(dt) {
        const g = A.g, p = g.player;
        st.v *= 1 - 0.02 * dt;
        if (st.v < -0.6) { p.x += rand(-1, 1) * 90 * dt; p.y += rand(-1, 1) * 90 * dt; }   // tremor
        if (st.v > 0.6 && combat(g)) {
          st.ghostT -= dt;
          if (st.ghostT <= 0) {
            st.ghostT = 2.6;
            const q = A.near(160, 320), m = A.spawnMonster(pick(A.stage.monsters), q.x, q.y);
            if (m) { m.ghost = true; m.life = 8; }
          }
        }
        for (const e of g.enemies) if (e.ghost) { e.life -= dt; if (e.life <= 0) e.dead = true; }
      },
      canHit: (e) => !e.ghost, edmg: (e) => (e.ghost ? 0 : 1), alpha: (e) => (e.ghost ? 0.38 : 1),
      pspeed: () => (st.v < -0.6 ? 0.6 : 1),
      drawTop(ctx) { for (const e of A.g.enemies) if (e.tag && !e.ghost) circle(ctx, e.x, e.y - e.r - 8, 4, e.tag === 'da+' ? '#c084fc' : '#38bdf8', 1); },
      bar: () => ({ label: st.v < -0.6 ? 'Parkinson! الحركة ترجف 🐢' : st.v > 0.6 ? 'ذهان! وحوش وهمية 👻' : 'ميزان الدوبامين: 🔵 ⟵ ⟶ 🟣', v: (st.v + 1) / 2, color: '#c084fc', lo: 0.2, hi: 0.8 }),
    };
  },

  // ===================== World 2: heart and blood =====================
  pressure: (A) => {
    const st = { bp: 0 };
    return {
      update(dt) {
        const p = A.g.player;
        const n = A.g.enemies.filter(e => !e.isBoss && d2(p.x, p.y, e.x, e.y) < 170 * 170).length;
        st.bp = clamp(st.bp + (n * 0.05 - 0.07) * dt, 0, 1);
        if (st.bp >= 1) A.hazard(2 * dt);
        every(st, 't', 12, () => { const q = A.near(150, 360); A.item('captopril', '💊', '#f43f5e', q.x, q.y, 16, { label: 'Captopril' }); }, A.g, dt);
      },
      pickup(gem) { if (gem.rk === 'captopril') { st.bp = Math.max(0, st.bp - 0.5); A.addText(gem.x, gem.y - 20, 'Captopril ⬇️', '#f43f5e'); } return false; },
      pspeed: () => 1 - 0.5 * Math.max(0, st.bp - 0.4) / 0.6,
      bar: () => ({ label: 'الضغط 🩺', v: st.bp, color: st.bp > 0.7 ? '#ef4444' : '#f59e0b', hi: 0.4 }),
    };
  },
  stream: (A) => {
    const st = { fx: 1, fy: 0 };
    return {
      wave() { const a = Math.random() * 6.28; st.fx = Math.cos(a); st.fy = Math.sin(a); A.addText(A.g.player.x, A.g.player.y - 70, 'التيار غيّر اتجاهه 🩸', '#dc2626'); },
      update(dt) {
        const p = A.g.player;
        p.x += st.fx * 55 * dt; p.y += st.fy * 55 * dt;
        for (const e of A.g.enemies) if (!e.isBoss) { e.x += st.fx * 30 * dt; e.y += st.fy * 30 * dt; }
      },
      espeed(e) { const p = A.g.player, dx = p.x - e.x, dy = p.y - e.y, l = Math.hypot(dx, dy) || 1; return (dx * st.fx + dy * st.fy) / l > 0.3 ? 1.4 : 1; },
      draw(ctx) {
        const c = A.g.cam, t = A.g.time * 160;
        ctx.save(); ctx.strokeStyle = '#dc2626'; ctx.globalAlpha = 0.25; ctx.lineWidth = 3;
        for (let i = 0; i < 26; i++) {
          const sx = ((i * 137) % 900) - 450, sy = ((i * 251) % 900) - 450;
          const along = ((t + i * 70) % 900) - 450;
          const x = c.x + sx * Math.abs(st.fy) + along * st.fx, y = c.y + sy * Math.abs(st.fx) + along * st.fy;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + st.fx * 40, y + st.fy * 40); ctx.stroke();
        }
        ctx.restore();
      },
    };
  },
  digoxin: (A) => {
    const st = { lvl: 0 };
    return {
      kill(e) { if (!e.isBoss) st.lvl = Math.min(1, st.lvl + 0.07); },
      update(dt) { st.lvl = Math.max(0, st.lvl - 0.045 * dt); if (st.lvl > 0.65) A.hazard(7 * (st.lvl - 0.65) / 0.35 * dt + 1.2 * dt); },
      dmg: () => 1 + st.lvl * 0.8,
      overlay(ctx, W, H) { if (st.lvl > 0.65) tint(ctx, W, H, '#facc15', 0.07 + 0.18 * (st.lvl - 0.65) / 0.35); },   // xanthopsia
      bar: () => ({ label: st.lvl > 0.65 ? 'تسمّم! كل شي أصفر — وقّف قتل شوي' : 'النافذة العلاجية 🌸', v: st.lvl, color: st.lvl > 0.65 ? '#eab308' : '#22c55e', lo: 0.3, hi: 0.65 }),
    };
  },
  beat: (A) => {
    const P = 0.8;
    const st = { t: 0, shown: 0 };
    const onBeat = () => { const ph = st.t % P; return ph < 0.14 || ph > P - 0.1; };
    return {
      update(dt) { st.t += dt; st.shown -= dt; },
      hitMult(e) { if (!onBeat()) return 1; if (st.shown <= 0) { st.shown = 0.6; A.addDmg(e.x, e.y - e.r - 14, '♥×2', '#fb7185', { size: 15 }); } return 2; },
      drawTop(ctx) { const k = 1 - (st.t % P) / P, p = A.g.player; circle(ctx, p.x, p.y, 26 + k * 22, '#fb7185', 0.25 * k * k, '#fb7185'); },
      bar: () => { const k = 1 - (st.t % P) / P; return { label: '♥ اضرب مع النبضة: ×2', v: k * k, color: '#fb7185' }; },
    };
  },
  plaque: (A) => {
    const st = {};
    return {
      kill(e) {
        const n = A.g.obstacles.filter(o => o.plaque).length;
        if (!e.isBoss && n < 14 && Math.random() < 0.45) A.g.obstacles.push({ x: e.x, y: e.y, r: 24, color: '#fbbf24', plaque: true, hp: 70, max: 70 });
      },
      blockShot(pr) {
        for (let i = A.g.obstacles.length - 1; i >= 0; i--) {
          const o = A.g.obstacles[i];
          if (!o.plaque || d2(pr.x, pr.y, o.x, o.y) > (o.r + pr.r) ** 2) continue;
          o.hp -= pr.dmg; A.particles(pr.x, pr.y, '#fbbf24', 3, 100);
          if (o.hp <= 0) { A.particles(o.x, o.y, '#fbbf24', 14, 200); A.g.obstacles.splice(i, 1); }
          return true;
        }
        return false;
      },
      drawTop(ctx) { for (const o of A.g.obstacles) if (o.plaque) { emo(ctx, '🧈', o.x, o.y, 22, 0.9); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(o.x - 18, o.y - o.r - 8, 36, 4); ctx.fillStyle = '#fbbf24'; ctx.fillRect(o.x - 18, o.y - o.r - 8, 36 * o.hp / o.max, 4); } },
      update() { void st; },
    };
  },
  edema: (A) => {
    const st = { lvl: 0 };
    return {
      wave(w) { if (w > 1) st.lvl = Math.min(0.6, st.lvl + 0.08); },
      update(dt) { every(st, 't', 13, () => { const q = A.near(150, 380); A.item('furo', '🚿', '#60a5fa', q.x, q.y, 16, { label: 'Furosemide' }); }, A.g, dt); },
      pickup(gem) { if (gem.rk === 'furo') { const p = A.g.player; st.lvl = Math.max(0, st.lvl - 0.25); p.hp = Math.max(1, p.hp - p.maxHp * 0.05); A.addText(gem.x, gem.y - 20, 'Furosemide: المي نزلت، −5% صحة', '#60a5fa'); } return false; },
      pspeed: () => 1 - st.lvl,
      overlay(ctx, W, H) { if (st.lvl > 0) { const h = H * st.lvl * 0.55; const gr = ctx.createLinearGradient(0, H - h, 0, H); gr.addColorStop(0, 'rgba(96,165,250,0)'); gr.addColorStop(1, 'rgba(96,165,250,0.35)'); ctx.fillStyle = gr; ctx.fillRect(0, H - h, W, h); } },
      bar: () => ({ label: 'Edema 💧 بيبطّئك', v: st.lvl / 0.6, color: '#60a5fa' }),
    };
  },

  // ===================== World 3: antibiotics =====================
  cellwall: (A) => {
    const st = { open: 0, shown: 0 };
    const drop = () => { const q = A.near(140, 340); A.item('clav', '🧪', '#22c55e', q.x, q.y, 18, { label: 'Clavulanate' }); };
    return {
      wave() { drop(); },
      update(dt) { st.open -= dt; st.shown -= dt; every(st, 't', 8, drop, A.g, dt); },
      pickup(gem) { if (gem.rk === 'clav') { st.open = 6; A.addText(gem.x, gem.y - 20, 'الجدار انكشف! 🔓', '#22c55e', { size: 18 }); } return false; },
      hitMult(e) {
        if (st.open > 0) return 1;
        if (e.isBoss) return 0.35;
        if (st.shown <= 0) { st.shown = 0.8; A.addDmg(e.x, e.y - e.r - 10, 'جدار! 🧱', '#86efac', { size: 13 }); }
        return 0;
      },
      drawTop(ctx) { if (st.open <= 0) for (const e of A.g.enemies) if (!e.isBoss) circle(ctx, e.x, e.y, e.r + 5, '#22c55e', 0.08, '#22c55e'); },
      bar: () => ({ label: st.open > 0 ? 'الجدار مكشوف 🔓' : 'جدار خلوي: دوّر على Clavulanate', v: Math.max(0, st.open) / 6, color: '#22c55e' }),
    };
  },
  ribosome: (A) => {
    const st = { rib: null };
    return {
      wave(w) { if (w < 10) { const q = A.near(330, 430), hp = 520 * (1 + (w - 1) * 0.08); st.rib = { x: q.x, y: q.y, r: 42, hp, max: hp }; } else st.rib = null; },
      spawnPos: () => (st.rib ? { x: st.rib.x + rand(-40, 40), y: st.rib.y + rand(-40, 40) } : null),
      extraTarget: () => st.rib,
      blockShot(pr) {
        const r = st.rib;
        if (!r || d2(pr.x, pr.y, r.x, r.y) > (r.r + pr.r) ** 2) return false;
        r.hp -= pr.dmg; A.addDmg(r.x, r.y - r.r, Math.round(pr.dmg), '#5eead4', { size: 14 });
        if (r.hp <= 0) { A.particles(r.x, r.y, '#14b8a6', 40, 320); A.addText(r.x, r.y - 50, 'الريبوسوم انكسر! الموجة خلصت', '#5eead4', { size: 20 }); st.rib = null; A.endWave(); }
        return true;
      },
      draw(ctx) { const r = st.rib; if (!r) return; circle(ctx, r.x, r.y, r.r + 10, '#14b8a6', 0.2, '#5eead4'); emo(ctx, '🧬', r.x, r.y, 46); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(r.x - 40, r.y - r.r - 18, 80, 6); ctx.fillStyle = '#14b8a6'; ctx.fillRect(r.x - 40, r.y - r.r - 18, 80 * r.hp / r.max, 6); },
      overlay(ctx, W, H, toScreen) { if (st.rib) edgeArrow(ctx, W, H, toScreen, st.rib.x, st.rib.y, '#14b8a6', '🧬'); },
    };
  },
  resistance: (A) => {
    const st = { cls: 0, last: -1, res: 0 };
    const drop = () => ABX.forEach((c, i) => { const q = A.near(160, 360); A.item('abx' + i, c[1], c[2], q.x, q.y, 25, { label: c[0], k: i }); });
    return {
      wave(w) {
        if (w > 1) {
          if (st.cls === st.last) { st.res = Math.min(0.6, st.res + 0.12); A.addText(A.g.player.x, A.g.player.y - 70, `الوحوش قاومت ${ABX[st.cls][0]}! بدّل`, '#84cc16', { size: 17 }); }
          else st.res = 0;
        }
        st.last = st.cls; drop();
      },
      pickup(gem) { if (gem.k != null) { st.cls = gem.k; A.addText(gem.x, gem.y - 20, ABX[gem.k][0] + ' ' + ABX[gem.k][1], ABX[gem.k][2]); } return false; },
      hitMult: () => 1 - st.res,
      bar: () => ({ label: `${ABX[st.cls][1]} ${ABX[st.cls][0]} · مقاومة ${Math.round(st.res * 100)}%`, v: st.res / 0.6, color: '#84cc16' }),
    };
  },
  ripe: (A) => {
    const st = { got: {} };
    const dropMissing = () => RIPE.forEach(([k, name, ic]) => {
      if (st.got[k] || A.g.gems.some(gm => gm.k === k)) return;
      const q = A.near(200, 520); A.item('ripe', ic, '#f97316', q.x, q.y, 30, { label: name, k });
    });
    const n = () => Object.keys(st.got).length;
    return {
      wave() { st.got = {}; dropMissing(); },
      update(dt) {
        every(st, 't', 12, dropMissing, A.g, dt);
        if (n() < 4 && combat(A.g)) for (const e of A.g.enemies) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.01 * dt);
      },
      pickup(gem) { if (gem.k) { st.got[gem.k] = 1; A.addText(gem.x, gem.y - 20, `${gem.label} (${n()}/4)`, '#f97316'); if (n() === 4) A.addText(A.g.player.x, A.g.player.y - 60, 'RIPE كامل! ضرر كامل ✅', '#22c55e', { size: 18 }); } return false; },
      hitMult: () => (n() === 4 ? 1 : 0.5),
      bar: () => ({ label: 'RIPE ' + RIPE.map(([k]) => (st.got[k] ? k : '·')).join(' ') + (n() < 4 ? ' — ضررك نص' : ''), v: n() / 4, color: '#f97316' }),
    };
  },
  malaria: (A) => {
    const st = { t: 0, out: false };
    return {
      update(dt) {
        st.t += dt;
        const ph = st.t % 10, out = ph >= 6;
        if (out && !st.out) { A.addText(A.g.player.x, A.g.player.y - 60, '🌡️ نوبة حمّى! اضرب هلأ', '#ef4444', { size: 18 }); A.g.shake = Math.max(A.g.shake, 6); }
        st.out = out;
      },
      canHit: (e) => e.isBoss || st.out,
      target: (e) => (e.isBoss || st.out ? 1 : 0.5),
      edmg: (e) => (e.isBoss || st.out ? 1 : 0.3), espeed: (e) => (e.isBoss || st.out ? 1.15 : 0.5),
      alpha: (e) => (e.isBoss || st.out ? 1 : 0.35),
      drawTop(ctx) { if (!st.out) for (const e of A.g.enemies) if (!e.isBoss) emo(ctx, '🔴', e.x, e.y, e.r * 2, 0.75); },
      bar: () => ({ label: st.out ? 'برّا الكريات! 🌡️' : 'مختبيين بكريات الدم 🔴', v: st.out ? 1 - ((st.t % 10) - 6) / 4 : (st.t % 10) / 6, color: st.out ? '#ef4444' : '#fca5a5' }),
    };
  },
  sepsis: (A) => {
    const st = { src: null, acc: 0, base: 0 };
    return {
      wave(w) { const q = A.near(300, 420), hp = 420 * (1 + (w - 1) * 0.08); st.src = { x: q.x, y: q.y, r: 36, hp, max: hp }; if (!st.base) st.base = A.g.player.maxHp; },
      update(dt) {
        if (!st.src || !combat(A.g)) return;
        st.acc += dt;
        if (st.acc >= 10) {
          st.acc = 0; const p = A.g.player;
          if (p.maxHp > st.base * 0.5) { p.maxHp *= 0.99; p.hp = Math.min(p.hp, p.maxHp); A.addText(p.x, p.y - 40, '−1% صحة قصوى', '#f43f5e'); }
        }
      },
      extraTarget: () => st.src,
      blockShot(pr) {
        const s = st.src;
        if (!s || d2(pr.x, pr.y, s.x, s.y) > (s.r + pr.r) ** 2) return false;
        s.hp -= pr.dmg; A.addDmg(s.x, s.y - s.r, Math.round(pr.dmg), '#fda4af', { size: 14 });
        if (s.hp <= 0) { A.particles(s.x, s.y, '#f43f5e', 30, 260); A.addText(s.x, s.y - 40, 'مصدر العدوى انشال ✅', '#22c55e', { size: 18 }); st.src = null; }
        return true;
      },
      draw(ctx) { const s = st.src; if (!s) return; circle(ctx, s.x, s.y, s.r + 12, '#f43f5e', 0.18 + 0.08 * Math.sin(A.g.time * 5), '#f43f5e'); emo(ctx, '🦠', s.x, s.y, 40); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(s.x - 36, s.y - s.r - 18, 72, 6); ctx.fillStyle = '#f43f5e'; ctx.fillRect(s.x - 36, s.y - s.r - 18, 72 * s.hp / s.max, 6); },
      overlay(ctx, W, H, toScreen) { if (st.src) edgeArrow(ctx, W, H, toScreen, st.src.x, st.src.y, '#f43f5e', '🦠'); },
      bar: () => ({ label: st.src ? 'مصدر العدوى لسا موجود 🦠' : 'المصدر انشال بهالموجة ✅', v: st.src ? st.src.hp / st.src.max : 0, color: '#f43f5e' }),
    };
  },

  // ===================== World 4: antidotes =====================
  napqi: (A) => {
    const st = { v: 0 };
    return {
      update(dt) {
        if (!combat(A.g)) return;
        st.v += dt / 38;
        if (st.v >= 1) { const p = A.g.player; p.maxHp *= 0.9; p.hp = Math.min(p.hp, p.maxHp); st.v = 0.35; A.addText(p.x, p.y - 50, 'NAPQI أذى الكبد! −10% صحة قصوى', '#ef4444', { size: 17 }); A.g.shake = 10; }
        every(st, 't', 8, () => { const q = A.near(140, 360); A.item('nac', '🧴', '#94a3b8', q.x, q.y, 16, { label: 'NAC' }); }, A.g, dt);
      },
      pickup(gem) { if (gem.rk === 'nac') { st.v = Math.max(0, st.v - 0.5); A.addText(gem.x, gem.y - 20, 'NAC ⬇️ NAPQI', '#cbd5e1'); } return false; },
      bar: () => ({ label: 'NAPQI ☠️', v: st.v, color: st.v > 0.75 ? '#ef4444' : '#94a3b8' }),
    };
  },
  slippery: (A) => ({
    move(p, ix, iy, spd, dt) {
      p.vx = p.vx || 0; p.vy = p.vy || 0;
      const k = Math.min(1, 2.2 * dt);
      p.vx += (ix * spd - p.vx) * k; p.vy += (iy * spd - p.vy) * k;
      p.x += p.vx * dt; p.y += p.vy * dt;
      return true;
    },
    draw(ctx) { const p = A.g.player; if (Math.hypot(p.vx || 0, p.vy || 0) > 60) circle(ctx, p.x - (p.vx || 0) * 0.08, p.y - (p.vy || 0) * 0.08, 22, '#a3e635', 0.15); },
  }),
  breath: (A) => {
    const st = { v: 1, still: 0 };
    return {
      update(dt, moving) {
        st.still = moving ? 0 : st.still + dt;
        if (!combat(A.g)) { st.v = Math.min(1, st.v + 0.2 * dt); return; }
        st.v = clamp(st.v + (st.still >= 2 ? 0.35 * dt : -dt / 28), 0, 1);
        if (st.v <= 0) A.hazard(5 * dt);
        every(st, 't', 15, () => { const q = A.near(160, 380); A.item('nalox', '👃', '#a78bfa', q.x, q.y, 16, { label: 'Naloxone' }); }, A.g, dt);
      },
      pickup(gem) { if (gem.rk === 'nalox') { st.v = 1; A.addText(gem.x, gem.y - 20, 'Naloxone! تنفّس 🫁', '#a78bfa'); } return false; },
      overlay(ctx, W, H) { if (st.v < 0.35) vignette(ctx, W, H, Math.min(W, H) * (0.1 + st.v), 0.9 * (1 - st.v / 0.35), '30,10,60'); },
      bar: () => ({ label: st.still >= 2 ? 'عم تتنفّس... 🫁' : 'تنفّس — وقّف ثانيتين ليرجع', v: st.v, color: st.v < 0.3 ? '#ef4444' : '#a78bfa' }),
    };
  },
  chelation: (A) => {
    const st = { edta: null, allow: null };
    return {
      wave() { const q = A.near(260, 420); st.edta = { x: q.x, y: q.y, r: 90 }; },
      spare(e) { if (e.tag === 'metal' && !e.isBoss && st.allow !== e) { if (!e.chained) { e.chained = true; A.addText(e.x, e.y - 30, '⛓️ وصّله لـ EDTA', '#cbd5e1'); } return true; } return false; },
      update(dt) {
        const p = A.g.player, s = st.edta;
        for (const e of A.g.enemies) {
          if (!e.chained || e.dead) continue;
          e.hp = Math.max(1, e.hp);
          if (d2(e.x, e.y, p.x, p.y) < 260 * 260) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; if (d > 50) { e.x += dx / d * 190 * dt; e.y += dy / d * 190 * dt; } }
          if (s && d2(e.x, e.y, s.x, s.y) < s.r * s.r) { st.allow = e; A.addText(e.x, e.y - 30, 'Chelated! ✅', '#22c55e'); A.kill(e); st.allow = null; }
        }
      },
      frozen: (e) => !!e.chained, edmg: (e) => (e.chained ? 0 : 1),
      draw(ctx) { const s = st.edta; if (s) { circle(ctx, s.x, s.y, s.r, '#38bdf8', 0.18, '#7dd3fc', [6, 6]); label(ctx, 'EDTA', s.x, s.y, '#7dd3fc', 16); } },
      drawTop(ctx) { for (const e of A.g.enemies) if (e.chained) emo(ctx, '⛓️', e.x, e.y - e.r - 10, 14); else if (e.tag === 'metal') label(ctx, 'معدن', e.x, e.y - e.r - 10, '#cbd5e1', 10); },
      overlay(ctx, W, H, toScreen) { if (st.edta && A.g.enemies.some(e => e.chained)) edgeArrow(ctx, W, H, toScreen, st.edta.x, st.edta.y, '#38bdf8', '🧪'); },
    };
  },
  venom: (A) => {
    const st = { v: 0, av: null, acc: 0 };
    const place = () => { const a = Math.random() * 6.28, r = rand(620, 780), p = A.g.player; st.av = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r }; };
    return {
      wave() { if (!st.av) place(); },
      hurt(dmg, src) { if (src && src.contact) st.v = Math.min(10, st.v + 1); return dmg; },
      update(dt) {
        const p = A.g.player;
        if (st.v > 0) { st.acc += st.v * 0.6 * dt; if (st.acc >= 1) { const n = Math.floor(st.acc); st.acc -= n; A.hazard(n); } }
        if (st.av && d2(p.x, p.y, st.av.x, st.av.y) < 70 * 70) { st.v = 0; healP(p, 0.2); A.addText(p.x, p.y - 50, 'Antivenom! 🏥 السم راح', '#22c55e', { size: 18 }); place(); }
      },
      draw(ctx) { if (st.av) { circle(ctx, st.av.x, st.av.y, 60, '#22c55e', 0.18, '#22c55e'); emo(ctx, '🏥', st.av.x, st.av.y, 34); } },
      overlay(ctx, W, H, toScreen) { if (st.av && st.v > 0) edgeArrow(ctx, W, H, toScreen, st.av.x, st.av.y, '#22c55e', '🏥'); if (st.v > 5) tint(ctx, W, H, '#16a34a', 0.05 * (st.v - 5)); },
      bar: () => ({ label: st.v ? `سم 🐍 ×${st.v} — روح على 🏥` : 'ما في سم', v: st.v / 10, color: '#16a34a' }),
    };
  },
  antidote: (A) => {
    const st = { cur: null, buff: false };
    return {
      wave() {
        st.cur = pick(POISONS); st.buff = false;
        A.g.gems = A.g.gems.filter(gm => gm.rk !== 'anti');
        const wrong = shuffle(POISONS.filter(x => x !== st.cur)).slice(0, 2);
        shuffle([st.cur, ...wrong]).forEach(x => { const q = A.near(170, 380); A.item('anti', x[2], '#0ea5e9', q.x, q.y, 60, { label: x[1], ok: x === st.cur }); });
        A.addText(A.g.player.x, A.g.player.y - 80, `☎️ تسمّم بـ ${st.cur[0]}! شو الترياق؟`, '#7dd3fc', { size: 18, life: 2.5 });
      },
      pickup(gem) {
        if (gem.rk !== 'anti') return false;
        if (gem.ok) {
          healP(A.g.player, 0.25); st.buff = true; A.g.gems = A.g.gems.filter(gm => gm.rk !== 'anti');
          A.addText(gem.x, gem.y - 20, `✅ ${gem.label} صح! +25% صحة وضرر`, '#22c55e', { size: 17 }); A.track('mega_antidote_right', 1);
        } else A.addText(gem.x, gem.y - 20, `❌ ${gem.label} مش ترياق ${st.cur[0]}`, '#ef4444', { size: 16 });
        return false;
      },
      dmg: () => (st.buff ? 1.25 : 1),
      bar: () => ({ label: st.cur ? `السم: ${st.cur[0]}${st.buff ? ' ✅' : ' — لاقي الترياق'}` : '', v: st.buff ? 1 : 0, color: '#0ea5e9' }),
    };
  },

  // ===================== World 5: pharmaceutics =====================
  press: (A) => {
    const st = { n: 0, tab: 0 };
    return {
      kill(e) { if (!e.isBoss && Math.random() < 0.6) A.item('gran', '💠', '#d4d4d4', e.x + rand(-8, 8), e.y + rand(-8, 8), 15); },
      pickup(gem) { if (gem.rk === 'gran') { st.n++; if (st.n >= 10) { st.n = 0; st.tab++; A.addText(A.g.player.x, A.g.player.y - 50, 'انكبس قرص! ⚪ الضربة الجاية خاصة', '#e5e5e5', { size: 17 }); } } return false; },
      shot(pr) { if (st.tab > 0 && !pr.boom) { st.tab--; pr.dmg *= 5; pr.r *= 2.2; pr.icon = '⚪'; pr.boom = true; pr.pierce = Math.max(pr.pierce, 2); } },
      onHit(pr, e, dmg) {
        if (!pr.boom) return;
        for (const e2 of A.g.enemies) if (e2 !== e && !e2.dead && d2(e.x, e.y, e2.x, e2.y) < 95 * 95) { e2.hp -= dmg * 0.6; e2.hitFlash = 0.12; if (e2.hp <= 0) A.kill(e2); }
        A.g.rings.push({ x: e.x, y: e.y, r: 0, maxR: 95, life: 0.4, maxLife: 0.4, color: '#e5e5e5' });
      },
      bar: () => ({ label: `حبيبات 💠 ${st.n}/10${st.tab ? ` · أقراص جاهزة ⚪×${st.tab}` : ''}`, v: st.n / 10, color: '#d4d4d4' }),
    };
  },
  delayed: () => ({ shot(pr) { pr.armT = 0.22; } }),
  cleanzone: (A) => {
    const st = { z: null, acc: 0 };
    const move = () => { const q = A.near(120, 320); st.z = { x: q.x, y: q.y, r: 220 }; };
    const inside = () => st.z && d2(A.g.player.x, A.g.player.y, st.z.x, st.z.y) < st.z.r * st.z.r;
    return {
      wave() { move(); st.t = 20; },
      update(dt) {
        st.t -= dt; if (st.t <= 0) { st.t = 20; move(); A.addText(A.g.player.x, A.g.player.y - 60, 'المنطقة النظيفة انتقلت ✨', '#67e8f9'); }
        if (!inside() && combat(A.g)) A.hazard(1.6 * dt);
      },
      dmg: () => (inside() ? 1.3 : 1),
      draw(ctx) { const z = st.z; if (z) { circle(ctx, z.x, z.y, z.r, '#e0f2fe', 0.12, '#67e8f9', [12, 8]); emo(ctx, '✨', z.x, z.y, 24, 0.6); } },
      overlay(ctx, W, H, toScreen) { if (st.z && !inside()) { edgeArrow(ctx, W, H, toScreen, st.z.x, st.z.y, '#67e8f9', '✨'); tint(ctx, W, H, '#65a30d', 0.06); } },
      bar: () => ({ label: inside() ? 'منطقة نظيفة: +30% ضرر ✨' : 'برّا المنطقة: تلوّث ☣️', v: inside() ? 1 : 0.2, color: inside() ? '#67e8f9' : '#65a30d' }),
    };
  },
  layers: (A) => {
    const st = { mix: 0 };
    const side = (x) => (x < 0 ? 'oil' : 'water');
    const strong = (e) => st.mix <= 0 && e.tag && e.tag === side(e.x);
    return {
      update(dt) { st.mix -= dt; every(st, 't', 15, () => { const q = A.near(150, 340); A.item('emuls', '🫧', '#fde047', q.x, q.y, 16, { label: 'Emulsifier' }); }, A.g, dt); },
      pickup(gem) { if (gem.rk === 'emuls') { st.mix = 8; A.addText(gem.x, gem.y - 20, 'Emulsifier: اختلطوا! 🫧', '#fde047'); } return false; },
      edmg: (e) => (strong(e) ? 1.4 : 1), espeed: (e) => (strong(e) ? 1.25 : 1), hitMult: (e) => (strong(e) ? 0.7 : 1),
      draw(ctx) {
        const c = A.g.cam, W = A.g.width + 300, H = A.g.height + 300;
        ctx.save(); ctx.globalAlpha = st.mix > 0 ? 0.05 : 0.12;
        ctx.fillStyle = '#facc15'; ctx.fillRect(c.x - W, c.y - H / 2, Math.max(0, Math.min(W * 2, -(c.x - W))), H);
        ctx.fillStyle = '#38bdf8'; const x0 = Math.max(0, c.x - W); ctx.fillRect(x0, c.y - H / 2, Math.max(0, c.x + W - x0), H);
        ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff'; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(0, c.y - H / 2); ctx.lineTo(0, c.y + H / 2); ctx.stroke();
        ctx.restore();
      },
      drawTop(ctx) { for (const e of A.g.enemies) if (e.tag === 'oil' || e.tag === 'water') emo(ctx, e.tag === 'oil' ? '🟡' : '🔵', e.x + e.r * 0.8, e.y - e.r * 0.8, 10); },
      bar: () => ({ label: st.mix > 0 ? 'مختلطين 🫧' : `إنت بطبقة ${side(A.g.player.x) === 'oil' ? 'الزيت 🟡' : 'المي 🔵'}`, v: st.mix > 0 ? st.mix / 8 : 0, color: '#fde047' }),
    };
  },
  patches: (A) => {
    const st = { t: 0, list: [] };
    return {
      aspd: () => 0.6,
      update(dt) {
        const p = A.g.player;
        st.t -= dt;
        if (st.t <= 0 && combat(A.g)) { st.t = 1.1; st.list.push({ x: p.x, y: p.y, r: 46, life: 6, tick: 0 }); if (st.list.length > 8) st.list.shift(); }
        for (let i = st.list.length - 1; i >= 0; i--) {
          const z = st.list[i]; z.life -= dt; z.tick += dt;
          if (z.tick >= 0.5) {
            z.tick = 0;
            for (const e of [...A.g.enemies]) if (!e.dead && d2(z.x, z.y, e.x, e.y) < (z.r + e.r * 0.5) ** 2) { const dm = p.damage * 0.7; e.hp -= dm; e.hitFlash = 0.1; A.addDmg(e.x, e.y - e.r, Math.round(dm), '#fdba74', { size: 13 }); if (e.hp <= 0) A.kill(e); }
          }
          if (z.life <= 0) st.list.splice(i, 1);
        }
      },
      draw(ctx) { for (const z of st.list) { ctx.save(); ctx.globalAlpha = 0.3 * Math.min(1, z.life); ctx.fillStyle = '#fdba74'; ctx.fillRect(z.x - z.r, z.y - z.r * 0.7, z.r * 2, z.r * 1.4); ctx.restore(); emo(ctx, '🩹', z.x, z.y, 22, Math.min(1, z.life)); } },
    };
  },
  gmp: (A) => {
    const st = { t: 10, mark: 0, pen: 0 };
    return {
      update(dt) {
        st.pen -= dt;
        if (st.mark > 0) { st.mark -= dt; if (st.mark <= 0) { healP(A.g.player, 0.05); A.addText(A.g.player.x, A.g.player.y - 50, 'تفتيش ناجح ✅', '#22c55e'); } }
        if (!combat(A.g)) return;
        st.t -= dt;
        if (st.t <= 0) { st.t = 14; st.mark = 5; A.addText(A.g.player.x, A.g.player.y - 60, '🕵️ تفتيش! لا تنضرب 5 ثواني', '#facc15', { size: 18 }); }
      },
      hurt(dmg) { if (st.mark > 0) { st.mark = 0; st.pen = 8; A.addText(A.g.player.x, A.g.player.y - 50, 'Warning Letter! −30% ضرر', '#ef4444', { size: 17 }); } return dmg; },
      dmg: () => (st.pen > 0 ? 0.7 : 1),
      drawTop(ctx) { if (st.mark > 0) { const p = A.g.player; circle(ctx, p.x, p.y, 32, '#facc15', 0.15, '#facc15', [4, 4]); emo(ctx, '🔍', p.x + 22, p.y - 26, 16); } },
      bar: () => ({ label: st.mark > 0 ? 'تحت التفتيش 🔍' : st.pen > 0 ? 'Warning Letter ⚠️ −30%' : 'خط الإنتاج ماشي', v: st.mark > 0 ? st.mark / 5 : Math.max(0, st.pen) / 8, color: st.pen > 0 ? '#ef4444' : '#facc15' }),
    };
  },

  // ===================== World 6: medicinal chemistry and pharmacognosy =====================
  reagent: (A) => {
    const st = {};
    const shown = (e) => e.isBoss || !e.tag || e.rev > 0;
    return {
      wave() { for (let i = 0; i < 2; i++) { const r = pick(REAGENTS), q = A.near(140, 320); A.item('reag', '🧪', r[2], q.x, q.y, 20, { label: r[0], cls: r[1] }); } },
      update(dt) {
        for (const e of A.g.enemies) if (e.rev > 0) e.rev -= dt;
        every(st, 't', 6, () => { const r = pick(REAGENTS), q = A.near(140, 340); A.item('reag', '🧪', r[2], q.x, q.y, 20, { label: r[0], cls: r[1] }); }, A.g, dt);
      },
      pickup(gem) {
        if (gem.rk !== 'reag') return false;
        let n = 0;
        for (const e of A.g.enemies) if (e.tag === gem.cls && d2(e.x, e.y, gem.x, gem.y) < 420 * 420) { e.rev = 7; n++; }
        A.addText(gem.x, gem.y - 20, `${gem.label}: ${CLASS_NAME[gem.cls]} ${n ? 'ظهروا!' : '— ما في هون'}`, '#e9d5ff', { size: 15 });
        return false;
      },
      canHit: shown, target: (e) => (shown(e) ? 1 : 0), alpha: (e) => (shown(e) ? 1 : 0.13),
      drawTop(ctx) { for (const e of A.g.enemies) if (e.tag && e.rev > 0) label(ctx, CLASS_NAME[e.tag], e.x, e.y - e.r - 10, '#e9d5ff', 9); },
      bar: () => ({ label: 'مخفيين: Mayer/Dragendorff ← Alkaloids · Keller-Kiliani ← Glycosides · Borntrager ← Anthraquinones', v: 0, color: '#a855f7' }),
    };
  },
  extract: (A) => {
    const st = { carry: 0, buff: 0, s: { x: 0, y: 0, r: 80 } };
    return {
      kill(e) { if (!e.isBoss && Math.random() < 0.5) A.item('leaf', '🍃', '#16a34a', e.x, e.y, 18); },
      pickup(gem) { if (gem.rk === 'leaf') st.carry = Math.min(15, st.carry + 1); return false; },
      update(dt) {
        const p = A.g.player;
        st.buff = Math.max(0, st.buff - dt);
        if (st.carry && d2(p.x, p.y, st.s.x, st.s.y) < st.s.r * st.s.r) { st.buff = Math.min(30, st.buff + st.carry * 2.5); A.addText(p.x, p.y - 50, `استخلاص! +${Math.round(st.carry * 2.5)}ث قوة ⚗️`, '#4ade80', { size: 17 }); A.particles(st.s.x, st.s.y, '#4ade80', 20, 200); st.carry = 0; }
      },
      dmg: () => (st.buff > 0 ? 1.35 : 1),
      draw(ctx) { circle(ctx, st.s.x, st.s.y, st.s.r, '#16a34a', 0.18, '#4ade80', [6, 6]); emo(ctx, '⚗️', st.s.x, st.s.y, 36); },
      overlay(ctx, W, H, toScreen) { if (st.carry) edgeArrow(ctx, W, H, toScreen, st.s.x, st.s.y, '#4ade80', '⚗️'); },
      bar: () => ({ label: `🍃 معك ${st.carry}${st.buff > 0 ? ` · مستخلص فعّال ${Math.ceil(st.buff)}ث` : ' — وصّلها لـ ⚗️'}`, v: st.buff / 30, color: '#4ade80' }),
    };
  },
  volatile: (A) => ({
    gemLife: 5,
    drawTop(ctx) { for (const gm of A.g.gems) if ((gm.type === 'xp' || gm.type === 'coin') && gm.life < 2) emo(ctx, '♨️', gm.x, gm.y - 12, 10, 0.6); },
  }),
  sar: (A) => {
    const st = { mods: 0 };
    return {
      prep() {
        if (st.mods >= 5) return;
        const p = A.g.player, done = () => { st.mods++; if (st.mods >= 5) { A.track('mega_sar_five', 1, true); A.addText(p.x, p.y - 60, 'Lipinski: خلصت التعديلات الخمسة', '#818cf8', { size: 17 }); } };
        A.ask(`مختبر SAR — عدّل الجزيء (${st.mods}/5)`, 'كل تعديل بيضل للمرحلة كلها', [
          { icon: '⚡', name: 'أسرع', desc: 'سرعة هجوم +15%', pick: () => { p.attackSpeed *= 1.15; done(); } },
          { icon: '💥', name: 'أقوى', desc: 'ضرر +15%', pick: () => { p.damage *= 1.15; done(); } },
          { icon: '🎯', name: 'أبعد', desc: 'سرعة الطلقة ومداها +20%', pick: () => { p.projSpeed *= 1.2; done(); } },
          { icon: '⏭️', name: 'خليه زي ما هو', desc: 'وفّر التعديل لبعدين', pick: () => {} },
        ]);
      },
      bar: () => ({ label: `تعديلات SAR ${st.mods}/5`, v: st.mods / 5, color: '#818cf8' }),
    };
  },
  receptor: (A) => {
    const st = { mine: 0, wrong: 0, flushT: 0, shown: 0 };
    return {
      spawned(e) { if (!e.isBoss) e.sym = Math.floor(Math.random() * 3); },
      update(dt) { st.shown -= dt; st.flushT -= dt; if (st.flushT <= 0 && st.wrong) { A.track('mega_wrong_receptor', st.wrong); st.wrong = 0; st.flushT = 2; } },
      hitMult(e) {
        if (e.sym == null) return 1;
        if (e.sym === st.mine) return 1.25;
        st.wrong++;
        if (st.shown <= 0) { st.shown = 0.7; A.addDmg(e.x, e.y - e.r - 10, 'مش مطابق!', SYM[e.sym][1], { size: 13 }); }
        return 0;
      },
      target: (e) => (e.sym == null || e.sym === st.mine ? 1 : 0.5),
      button: () => ({ icon: SYM[st.mine][0], color: SYM[st.mine][1], label: 'بدّل الرمز (E)' }),
      press() { st.mine = (st.mine + 1) % 3; A.addText(A.g.player.x, A.g.player.y - 44, 'سلاحك: ' + SYM[st.mine][0], SYM[st.mine][1], { size: 20 }); },
      drawTop(ctx) { for (const e of A.g.enemies) if (e.sym != null) label(ctx, SYM[e.sym][0], e.x, e.y - e.r - 10, SYM[e.sym][1], 14); const p = A.g.player; label(ctx, SYM[st.mine][0], p.x, p.y - 32, SYM[st.mine][1], 16); },
      bar: () => ({ label: `مفتاحك ${SYM[st.mine][0]} — بدّله بالزر أو E`, v: 1, color: SYM[st.mine][1] }),
    };
  },
  reaction: (A) => {
    const st = { next: 0, side: 0 };
    return {
      spawned(e) { if (!e.isBoss && e.id !== 'side_product') e.letter = Math.floor(Math.random() * 3); },
      kill(e) {
        if (e.letter == null) return;
        if (e.letter === st.next) {
          st.next++;
          if (st.next === 3) {
            st.next = 0; healP(A.g.player, 0.08);
            A.g.collected.coins += 60; A.addText(e.x, e.y - 40, 'A→B→C ✅ تفاعل كامل! +60 🪙', '#22c55e', { size: 17 });
            A.g.gems.push({ x: e.x, y: e.y, value: 25, r: 10, type: 'xp', emoji: '💎', color: '#38bdf8' });
          }
        } else {
          st.next = 0; st.side++;
          const m = A.spawnMonster('side_product', e.x, e.y);
          if (m) A.addText(e.x, e.y - 30, 'منتج جانبي! 🧫', '#a3a3a3');
          if (st.side === 10) A.track('mega_side_products', 10, true);
        }
      },
      target: (e) => (e.letter == null || e.letter === st.next ? 1 : 0.5),
      drawTop(ctx) { for (const e of A.g.enemies) if (e.letter != null) label(ctx, ABC[e.letter], e.x, e.y - e.r - 10, e.letter === st.next ? '#22c55e' : '#fdba74', e.letter === st.next ? 15 : 12); },
      bar: () => ({ label: `التالي: ${ABC[st.next]} (${ABC.map((x, i) => (i < st.next ? '✓' : x)).join('→')}) · منتجات جانبية ${st.side}`, v: st.next / 3, color: '#f97316' }),
    };
  },

  // ===================== World 7: pharmacokinetics =====================
  ph: (A) => {
    const st = { z: [], t: 0 };
    const place = () => { st.z = [0, 1, 2].map(i => { const q = A.near(80, 420); return { x: q.x, y: q.y, r: rand(130, 170), acid: i < 2 }; }); };
    const zoneAt = (x, y) => st.z.find(z => d2(x, y, z.x, z.y) < z.r * z.r);
    return {
      wave() { place(); st.t = 12; },
      update(dt) { st.t -= dt; if (st.t <= 0) { st.t = 12; place(); } },
      edmg(e) { const z = zoneAt(e.x, e.y); return z && ((z.acid && e.tag === 'acid') || (!z.acid && e.tag === 'base')) ? 1.5 : 1; },
      dmg() { const p = A.g.player, z = zoneAt(p.x, p.y); return !z ? 1 : z.acid ? 0.7 : 1.3; },
      draw(ctx) { for (const z of st.z) { circle(ctx, z.x, z.y, z.r, z.acid ? '#ef4444' : '#3b82f6', 0.15, z.acid ? '#f87171' : '#60a5fa', [8, 6]); label(ctx, z.acid ? 'pH 1.5' : 'pH 8', z.x, z.y, z.acid ? '#fca5a5' : '#93c5fd', 14); } },
      drawTop(ctx) { for (const e of A.g.enemies) if (e.tag) label(ctx, e.tag === 'acid' ? 'H⁺' : 'OH⁻', e.x, e.y - e.r - 9, e.tag === 'acid' ? '#fca5a5' : '#93c5fd', 10); },
      bar() { const p = A.g.player, z = zoneAt(p.x, p.y); return { label: !z ? 'برّا المناطق' : z.acid ? 'حامضي: ضررك −30%، H⁺ أقوى' : 'قلوي: ضررك +30%، OH⁻ أقوى', v: z ? 1 : 0, color: z ? (z.acid ? '#ef4444' : '#3b82f6') : '#94a3b8' }; },
    };
  },
  firstpass: (A) => {
    const st = { sub: 0, lost: false, picked: false, shown: 0 };
    return {
      wave(w) { if (w > 1 && st.picked && !st.lost) A.track('mega_firstpass_clean', 1, true); st.lost = false; st.picked = false; },
      update(dt) { st.sub -= dt; st.shown -= dt; every(st, 't', 16, () => { const q = A.near(150, 360); A.item('subl', '👅', '#fb923c', q.x, q.y, 16, { label: 'تحت اللسان' }); }, A.g, dt); },
      pickup(gem) {
        if (gem.rk === 'subl') { st.sub = 12; A.addText(gem.x, gem.y - 20, 'تحت اللسان: ما في First pass 👅', '#fb923c'); return false; }
        if (gem.type === 'xp' || gem.type === 'coin') {
          if (gem.type === 'coin') st.picked = true;
          if (st.sub <= 0) { gem.value *= 0.5; if (gem.type === 'coin') st.lost = true; if (st.shown <= 0) { st.shown = 1; A.addText(gem.x, gem.y - 14, '½ الكبد أكلها', '#b45309', { size: 12 }); } }
        }
        return true;
      },
      bar: () => ({ label: st.sub > 0 ? `تحت اللسان 👅 ${Math.ceil(st.sub)}ث` : 'First pass: نص اللي بتجمعه بيضيع', v: Math.max(0, st.sub) / 12, color: '#fb923c' }),
    };
  },
  albumin: (A) => ({
    spawned(e) { if (!e.isBoss && Math.random() < 0.7) e.bound = true; },
    update() {
      const g = A.g, free = g.enemies.filter(e => !e.bound && !e.isBoss).length;
      if (free < 2) { const b = g.enemies.find(e => e.bound); if (b) b.bound = false; }
    },
    kill(e) {
      if (e.bound) return;
      let best = null, bd = Infinity;
      for (const o of A.g.enemies) if (o.bound && !o.dead) { const dd = d2(o.x, o.y, e.x, e.y); if (dd < bd) { bd = dd; best = o; } }
      if (best) { best.bound = false; A.addText(best.x, best.y - 30, 'انفكّ! 🔓', '#fde68a'); }
    },
    frozen: (e) => !!e.bound, canHit: (e) => !e.bound, target: (e) => (e.bound ? 0 : 1), edmg: (e) => (e.bound ? 0 : 1), alpha: (e) => (e.bound ? 0.45 : 1),
    drawTop(ctx) { for (const e of A.g.enemies) if (e.bound) emo(ctx, '🥚', e.x + e.r * 0.7, e.y + e.r * 0.5, e.r); },
    bar() { const n = A.g.enemies.filter(e => e.bound).length; return { label: `مرتبطين 🔗 ${n} — اقتل الحرّين لتفكّهم`, v: n / 10, color: '#fde68a' }; },
  }),
  halflife: (A) => {
    const st = { pow: 0, t: 30, picked: false };
    return {
      kill(e) { if (!e.isBoss && Math.random() < 0.15) A.item('pow', '💪', '#0ea5e9', e.x, e.y, 15); },
      pickup(gem) { if (gem.rk === 'pow') { st.pow += 0.25; st.picked = true; A.addText(gem.x, gem.y - 20, '+25% قوة 💪', '#38bdf8'); } return false; },
      update(dt) { st.t -= dt; if (st.t <= 0) { st.t = 30; if (st.pow > 0.01) { st.pow *= 0.5; A.addText(A.g.player.x, A.g.player.y - 60, 'نصف عمر! القوة ½', '#0ea5e9', { size: 17 }); } } },
      dmg: () => 1 + st.pow,
      clear() { if (!st.picked) A.track('mega_excreted', 1, true); },
      bar: () => ({ label: `قوة +${Math.round(st.pow * 100)}% · بتتنصّف بعد ${Math.ceil(st.t)}ث`, v: Math.min(1, st.pow / 1.5), color: '#0ea5e9' }),
    };
  },
  steady: (A) => {
    const st = { lvl: 0, since: 9 };
    return {
      kill(e) { if (e.isBoss) return; st.lvl = Math.min(1, st.lvl + (st.since < 3 ? 0.06 : 0.02)); st.since = 0; },
      update(dt) { st.since += dt; if (st.since > 3) st.lvl = Math.max(0, st.lvl - 0.12 * dt); },
      dmg: () => 1 + st.lvl * 0.7,
      bar: () => ({ label: st.lvl > 0.6 ? 'Steady State! 📊' : st.since > 3 ? 'Trough: التركيز نازل' : 'التركيز طالع', v: st.lvl, color: '#e879f9', lo: 0.6, hi: 1 }),
    };
  },
  interaction: (A) => ({
    update() {
      const es = A.g.enemies.filter(e => !e.isBoss && !e.dead);
      for (const e of es) e.ixn = false;
      for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) if (d2(es[i].x, es[i].y, es[j].x, es[j].y) < 110 * 110) { es[i].ixn = es[j].ixn = true; }
    },
    hitMult: (e) => (e.ixn ? 0.4 : 1), espeed: (e) => (e.ixn ? 1.2 : 1),
    draw(ctx) {
      const es = A.g.enemies.filter(e => e.ixn);
      ctx.save(); ctx.strokeStyle = '#f43f5e'; ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
      for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) if (d2(es[i].x, es[i].y, es[j].x, es[j].y) < 110 * 110) { ctx.beginPath(); ctx.moveTo(es[i].x, es[i].y); ctx.lineTo(es[j].x, es[j].y); ctx.stroke(); }
      ctx.restore();
    },
    bar() { const n = A.g.enemies.filter(e => e.ixn).length; return { label: n ? `تداخل! ${n} وحوش بيقوّوا بعض — فرّقهم` : 'ما في تداخلات', v: n / 10, color: '#f43f5e' }; },
  }),

  // ===================== World 8: clinical pharmacy =====================
  rounds: (A) => ({
    spawned(e) { if (!e.isBoss) { e.rx = Math.random() < 0.35 ? 'ok' : 'bad'; e.rxT = 14; } },
    update(dt) { for (const e of A.g.enemies) if (e.rx === 'ok') { e.rxT -= dt; if (e.rxT <= 0) { e.dead = true; A.particles(e.x, e.y, '#22c55e', 8, 120); } } },
    target: (e) => (e.rx === 'ok' ? 0 : 1), edmg: (e) => (e.rx === 'ok' ? 0 : 1), espeed: (e) => (e.rx === 'ok' ? 0.35 : 1),
    kill(e) {
      if (e.rx === 'ok') {
        const p = A.g.player; p.hp = Math.max(1, p.hp - p.maxHp * 0.05); A.g.collected.coins = Math.max(0, A.g.collected.coins - 30);
        A.addText(e.x, e.y - 30, '❌ كانت الوصفة صح! −5% صحة −30 🪙', '#ef4444', { size: 15 }); A.track('mega_right_rx_killed', 1);
      } else if (e.rx === 'bad') A.g.gems.push({ x: e.x, y: e.y, value: 2, r: 8, type: 'coin', emoji: '🪙', color: '#fbbf24' });
    },
    drawTop(ctx) { for (const e of A.g.enemies) if (e.rx) emo(ctx, e.rx === 'ok' ? '✅' : '❌', e.x, e.y - e.r - 10, 13); },
    bar: () => ({ label: 'اقتل ❌ واترك ✅ (ضربات المساحة بتصيب الكل!)', v: 0, color: '#22c55e' }),
  }),
  weight: (A) => {
    const st = { n: 0 };
    return {
      kill(e) { if (!e.isBoss && Math.random() < 0.12) A.item('milk', '🍼', '#f9a8d4', e.x, e.y, 15); },
      pickup(gem) { if (gem.rk === 'milk' && st.n < 10) { st.n++; A.g.player.r = 18 * (1 + 0.08 * st.n); A.addText(gem.x, gem.y - 20, `+حليب 🍼 (${st.n}/10)`, '#f9a8d4'); } return false; },
      dmg: () => 1 + 0.07 * st.n, pspeed: () => 1 - 0.04 * st.n,
      bar: () => ({ label: `الوزن 🍼 ${st.n}/10 · ضرر +${st.n * 7}% · سرعة −${st.n * 4}%`, v: st.n / 10, color: '#f9a8d4' }),
    };
  },
  baby: (A) => {
    const st = { b: null, inv: 0, hit: false, lost: false };
    return {
      wave() { if (!st.b) { const p = A.g.player; st.b = { x: p.x - 40, y: p.y + 20, hp: 100 }; } },
      update(dt) {
        const g = A.g, p = g.player, b = st.b; if (!b) return;
        const fa = p.face ?? Math.PI / 2, tx = p.x - Math.cos(fa) * 46, ty = p.y - Math.sin(fa) * 46;
        b.x += (tx - b.x) * Math.min(1, dt * 5); b.y += (ty - b.y) * Math.min(1, dt * 5);
        st.inv -= dt; b.hp = Math.min(100, b.hp + 1.5 * dt);
        if (st.inv <= 0 && combat(g)) for (const e of g.enemies) {
          if (e.dead || e.bound || d2(e.x, e.y, b.x, b.y) > (e.r + 12) ** 2) continue;
          b.hp -= Math.min(25, e.dmg * 0.4); st.inv = 0.6; st.hit = true; A.addDmg(b.x, b.y - 18, '💔', '#fda4af', { size: 16 }); break;
        }
        if (b.hp <= 0 && !st.lost) { st.lost = true; A.addText(p.x, p.y - 60, 'الصغير ما نجا 💔', '#fda4af', { size: 22 }); p.reviveAvailable = false; p.hp = 0; }
      },
      clear() { if (!st.hit) A.track('mega_baby_safe', 1, true); },
      drawTop(ctx) { const b = st.b; if (!b) return; emo(ctx, '🐥', b.x, b.y, 22); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(b.x - 16, b.y - 22, 32, 4); ctx.fillStyle = '#fda4af'; ctx.fillRect(b.x - 16, b.y - 22, 32 * Math.max(0, b.hp) / 100, 4); },
      bar: () => ({ label: 'الصغير 🐥 احميه', v: st.b ? Math.max(0, st.b.hp) / 100 : 1, color: '#fda4af' }),
    };
  },
  fall: (A) => {
    const st = { cane: 0 };
    return {
      hurt(dmg, src) {
        const p = A.g.player;
        if (!src || st.cane > 0 || p.fallen > 0) return dmg;
        const fa = p.face ?? -Math.PI / 2, dx = src.x - p.x, dy = src.y - p.y, l = Math.hypot(dx, dy) || 1;
        if ((dx * Math.cos(fa) + dy * Math.sin(fa)) / l < -0.2) { p.fallen = 1; A.addText(p.x, p.y - 50, 'وقعت! انضربت من ورا 🦯', '#a8a29e', { size: 17 }); A.track('mega_falls', 1); }
        return dmg;
      },
      update(dt) {
        const p = A.g.player; st.cane -= dt; if (p.fallen > 0) p.fallen -= dt;
        every(st, 't', 15, () => { const q = A.near(150, 340); A.item('cane', '🦯', '#a8a29e', q.x, q.y, 16, { label: 'عكازة' }); }, A.g, dt);
      },
      pickup(gem) { if (gem.rk === 'cane') { st.cane = 10; A.addText(gem.x, gem.y - 20, 'عكازة: ما بتوقع 10ث 🦯', '#d6d3d1'); } return false; },
      pspeed: () => (A.g.player.fallen > 0 ? 0 : 1), noFire: () => A.g.player.fallen > 0,
      drawTop(ctx) { const p = A.g.player, fa = p.face ?? -Math.PI / 2; if (st.cane > 0) return; ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, 48, fa + Math.PI - 0.9, fa + Math.PI + 0.9); ctx.closePath(); ctx.fill(); ctx.restore(); },
      bar: () => ({ label: st.cane > 0 ? `عكازة 🦯 ${Math.ceil(st.cane)}ث` : 'ضهرك مكشوف (الأحمر): لا تخليهم يضربوك من ورا', v: Math.max(0, st.cane) / 10, color: '#a8a29e' }),
    };
  },
  sugar: (A) => {
    const st = { v: 0.5, t: 0, left: false };
    return {
      kill(e) { if (!e.isBoss) st.v = Math.min(1, st.v + 0.03); },
      update(dt) {
        st.t += dt; st.v = Math.max(0, st.v - 0.006 * dt);
        if (st.t > 5 && (st.v < 0.3 || st.v > 0.7)) st.left = true;
        every(st, 'i', 11, () => { const q = A.near(150, 340); A.item('insulin', '🖊️', '#f59e0b', q.x, q.y, 16, { label: 'Insulin' }); }, A.g, dt);
        if (st.v < 0.3) { const p = A.g.player; p.x += rand(-1, 1) * 50 * dt; p.y += rand(-1, 1) * 50 * dt; }
      },
      pickup(gem) { if (gem.rk === 'insulin') { st.v = Math.max(0, st.v - 0.22); A.addText(gem.x, gem.y - 20, 'Insulin ⬇️ السكر', '#f59e0b'); } return false; },
      pspeed: () => (st.v > 0.7 ? 0.72 : 1),
      overlay(ctx, W, H) { if (st.v < 0.3) vignette(ctx, W, H, Math.min(W, H) * 0.2, 0.75 * (1 - st.v / 0.3)); },
      clear() { if (!st.left) A.track('mega_hba1c', 1, true); },
      bar: () => ({ label: st.v > 0.7 ? 'سكر عالي: بطيء 🐢' : st.v < 0.3 ? 'هبوط سكر! 😵' : 'سكر الدم 🩸', v: st.v, color: st.v > 0.7 || st.v < 0.3 ? '#ef4444' : '#22c55e', lo: 0.3, hi: 0.7 }),
    };
  },
  exam: (A) => {
    const st = { buff: 0, mon: 0, asked: 0, pool: shuffle(EXAM_QUESTIONS), site: [] };
    // every other question comes from the site's own banks (pharmacology, toxicology, pharmacotherapy; 2026-12-19),
    // short ones only so they fit the card; until they load (or offline) the game's own list is used
    import('@/lib/xpDoors.js').then(async ({ questionsFor }) => {
      for (const key of ['pharma', 'tox', 'rx']) {
        const qs = await questionsFor(key).catch(() => []);
        for (const x of qs) if (x.q.length <= 170 && x.o.length >= 3 && x.o.length <= 4 && x.o.every(o => o && o.length <= 70)) st.site.push([x.q, x.o[x.a], ...x.o.filter((_, i) => i !== x.a)]);
      }
      st.site = shuffle(st.site);
    }).catch(() => {});
    return {
      wave() {
        const fromSite = st.asked % 2 === 1 && st.site.length;
        const q = fromSite ? st.site[(st.asked >> 1) % st.site.length] : st.pool[(st.asked >> 1) % st.pool.length], first = st.asked === 0; st.asked++;
        const opts = shuffle(q.slice(1).map((t, i) => ({ t, ok: i === 0 })));
        A.ask(fromSite ? 'سؤال قبل الموجة 📝 (من بنك أسئلة الموقع)' : 'سؤال قبل الموجة 📝', q[0], opts.map(o => ({
          icon: '❔', name: o.t, desc: '',
          pick: () => {
            const p = A.g.player;
            if (o.ok) { st.buff += 0.12; healP(p, 0.1); A.addText(p.x, p.y - 60, 'صح! ✅ +12% ضرر', '#22c55e', { size: 20 }); A.track('mega_exam_correct', 1); }
            else { st.mon += 0.1; A.addText(p.x, p.y - 60, `غلط ❌ الجواب: ${q[1]}`, '#ef4444', { size: 17, life: 2.5 }); if (first) A.track('mega_exam_first_wrong', 1, true); }
          },
        })));
      },
      spawned(e) { if (st.mon) { e.hp *= 1 + st.mon; e.maxHp *= 1 + st.mon; } },
      dmg: () => 1 + st.buff, edmg: () => 1 + st.mon,
      bar: () => ({ label: `علامتك: ضررك +${Math.round(st.buff * 100)}% · الوحوش +${Math.round(st.mon * 100)}%`, v: Math.min(1, st.buff / 1.2), color: '#fde68a' }),
    };
  },
};

// ===================== World 9: the working life (69–70) =====================
// look-alike / sound-alike pairs (LASA): the first is on the prescription, the second is the dispensing error
const LASA = [
  ['Lamictal', 'Lamisil'], ['Celebrex', 'Celexa'], ['Hydroxyzine', 'Hydralazine'], ['Xanax', 'Zantac'], ['Clonidine', 'Klonopin'],
  ['Losec', 'Lasix'], ['Tramadol', 'Trazodone'], ['Novolog', 'Novolin'], ['Prednisone', 'Prednisolone'], ['Metformin', 'Metronidazole'],
];
RULES.lasa = (A) => {
  const st = { pair: null, right: 0, wrong: 0, streak: 0, buff: 0 };
  return {
    wave() {
      const pr = pick(LASA); st.pair = Math.random() < 0.5 ? pr : [pr[1], pr[0]];
      st.streak = 0;
      const p = A.g.player; A.addText(p.x, p.y - 70, `📝 الوصفة: ${st.pair[0]}`, '#38bdf8', { size: 20, life: 2.5 });
      for (const e of A.g.enemies) if (!e.isBoss) e.rxName = Math.random() < 0.5 ? 0 : 1;
    },
    spawned(e) { if (!e.isBoss) { const r = Math.random(); e.rxName = r < 0.45 ? 0 : r < 0.85 ? 1 : null; } },
    kill(e) {
      if (e.rxName == null || !st.pair) return;
      const p = A.g.player;
      if (e.rxName === 0) {
        st.right++; st.streak++; A.track('mega_lasa_right', 1);
        if (st.streak % 6 === 0 && st.buff < 5) { st.buff++; healP(p, 0.05); A.addText(p.x, p.y - 56, `صرف صح ×6 ✅ ضرر +${st.buff * 8}%`, '#22c55e', { size: 17 }); }
      } else {
        st.wrong++; st.streak = 0;
        A.hazard(p.maxHp * 0.05);
        A.addText(e.x, e.y - 34, `خطأ صرف! ${st.pair[1]} مش ${st.pair[0]} ❌`, '#ef4444', { size: 15, life: 1.6 });
      }
    },
    target: (e) => (e.rxName === 1 ? 0.5 : 1),
    dmg: () => 1 + st.buff * 0.08,
    drawTop(ctx) { if (!st.pair) return; for (const e of A.g.enemies) if (e.rxName != null) label(ctx, st.pair[e.rxName], e.x, e.y - e.r - 10, '#e0f2fe', 10); },
    bar: () => ({ label: st.pair ? `📝 الوصفة: ${st.pair[0]} · ✓ ${st.right} · ✗ ${st.wrong}` : 'استنى الوصفة…', v: st.buff / 5, color: '#38bdf8' }),
  };
};
RULES.pharmacy = (A) => {
  const st = { c: null, cust: [], rep: 0.6, served: 0, lost: 0, t: 3 };
  const DRUGS = ['💊', '🧴', '💉', '🩹', '🍼', '🌡️'];
  return {
    wave() { if (!st.c) { const p = A.g.player; st.c = { x: p.x, y: p.y }; } },
    update(dt) {
      const g = A.g, p = g.player, c = st.c; if (!c) return;
      st.t -= dt;
      if (st.t <= 0 && combat(g) && st.cust.length < 3) {
        st.t = 7;
        const a = Math.random() * Math.PI * 2, r = rand(420, 620);
        st.cust.push({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r, hp: 60, inv: 0, ic: pick(DRUGS) });
      }
      for (let i = st.cust.length - 1; i >= 0; i--) {
        const k = st.cust[i], dx = c.x - k.x, dy = c.y - k.y, d = Math.hypot(dx, dy) || 1;
        const sp = d2(p.x, p.y, k.x, k.y) < 80 * 80 ? 75 : 42;   // walking with the pharmacist is faster
        k.x += dx / d * sp * dt; k.y += dy / d * sp * dt; k.inv -= dt;
        if (k.inv <= 0) for (const e of g.enemies) {
          if (e.dead || d2(e.x, e.y, k.x, k.y) > (e.r + 14) ** 2) continue;
          k.hp -= Math.min(20, e.dmg * 0.35); k.inv = 0.6; A.addDmg(k.x, k.y - 20, '😣', '#fca5a5', { size: 14 }); break;
        }
        if (d < 40) {
          st.cust.splice(i, 1); st.served++; st.rep = Math.min(1, st.rep + 0.08);
          g.collected.coins += 40; healP(p, 0.04); A.track('mega_customers_served', 1);
          A.addText(c.x, c.y - 44, `${k.ic} انصرف! +40 🪙 ⭐`, '#fbbf24', { size: 16 });
        } else if (k.hp <= 0) {
          st.cust.splice(i, 1); st.lost++; st.rep = Math.max(0, st.rep - 0.2);
          A.particles(k.x, k.y, '#fca5a5', 10, 140); A.addText(k.x, k.y - 30, 'الزبون راح لصيدلية ثانية 😞', '#fca5a5', { size: 15 });
        }
      }
    },
    clear() { if (!st.lost && st.served >= 5) A.track('mega_no_customer_lost', 1, true); },
    dmg: () => 0.75 + 0.5 * st.rep,
    edmg: () => (st.rep <= 0 ? 1.3 : 1),
    draw(ctx) {
      const c = st.c; if (!c) return;
      circle(ctx, c.x, c.y, 46, '#f59e0b', 0.14, '#f59e0b', [6, 5]);
    },
    drawTop(ctx) {
      const c = st.c; if (!c) return;
      emo(ctx, '🏪', c.x, c.y, 34);
      for (const k of st.cust) {
        emo(ctx, '🧑', k.x, k.y, 24); emo(ctx, k.ic, k.x + 13, k.y - 12, 12);
        ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(k.x - 15, k.y - 24, 30, 4); ctx.fillStyle = '#4ade80'; ctx.fillRect(k.x - 15, k.y - 24, 30 * Math.max(0, k.hp) / 60, 4);
      }
    },
    overlay(ctx, W, H, toScreen) {
      if (st.c) edgeArrow(ctx, W, H, toScreen, st.c.x, st.c.y, '#f59e0b', '🏪');
      for (const k of st.cust) edgeArrow(ctx, W, H, toScreen, k.x, k.y, '#4ade80', '🧑');
    },
    bar: () => ({ label: `سمعة صيدليتك ⭐ ${Math.round(st.rep * 100)}% · خدمت ${st.served} · راح ${st.lost}`, v: st.rep, color: st.rep < 0.3 ? '#ef4444' : '#f59e0b' }),
  };
};

export function makeRule(twist, api) {
  const f = RULES[twist];
  return f ? f(api) : null;
}
export const RULE_IDS = Object.keys(RULES);

// ---- «تحدي اليوم» (2026-12-19): one stage of 21–70 with a second rule on top, the same for everyone that day ----
// The second rule comes from this list: rules with no button, no question and no movement of their own, so the two
// never fight over the same control. Hooks of both run; numbers multiply; the HUD bar takes turns every 4 s.
export const DAILY_EXTRA = ['dry', 'adrenaline', 'anesthesia', 'seizure', 'volatile', 'albumin', 'halflife', 'steady', 'interaction', 'rounds', 'weight', 'beat'];
const ALL = ['wave', 'prep', 'clear', 'update', 'spawned', 'kill', 'shot', 'onHit', 'draw', 'drawTop', 'overlay'];
const MUL = ['hitMult', 'espeed', 'edmg', 'pspeed', 'aspd', 'dmg', 'alpha'];
const ANY = ['spare', 'frozen', 'noFire', 'blockShot'];
export function combineRules(a, b) {
  if (!a) return b; if (!b) return a;
  const o = {};
  for (const k of ALL) if (a[k] || b[k]) o[k] = (...x) => { a[k]?.(...x); b[k]?.(...x); };
  for (const k of MUL) if (a[k] || b[k]) o[k] = (...x) => (a[k] ? a[k](...x) : 1) * (b[k] ? b[k](...x) : 1);
  for (const k of ANY) if (a[k] || b[k]) o[k] = (...x) => !!(a[k]?.(...x) || b[k]?.(...x));
  if (a.canHit || b.canHit) o.canHit = (e) => (!a.canHit || a.canHit(e)) && (!b.canHit || b.canHit(e));
  if (a.target || b.target) o.target = (e) => Math.min(a.target ? a.target(e) : 1, b.target ? b.target(e) : 1);
  if (a.hurt || b.hurt) o.hurt = (d, s) => { const x = a.hurt ? a.hurt(d, s) : d; return b.hurt ? b.hurt(x, s) : x; };
  if (a.heal || b.heal) o.heal = (n) => { const x = a.heal ? a.heal(n) : n; return b.heal ? b.heal(x) : x; };
  if (a.input || b.input) o.input = (ix, iy) => { const x = a.input ? a.input(ix, iy) : [ix, iy]; return b.input ? b.input(x[0], x[1]) : x; };
  if (a.move || b.move) o.move = (...x) => !!(a.move?.(...x) || b.move?.(...x));
  if (a.pickup || b.pickup) o.pickup = (gm) => { const x = a.pickup?.(gm), y = b.pickup?.(gm); return x === false || y === false ? false : (x ?? y); };
  if (a.spawnPos || b.spawnPos) o.spawnPos = () => a.spawnPos?.() || b.spawnPos?.() || null;
  if (a.extraTarget || b.extraTarget) o.extraTarget = () => a.extraTarget?.() || b.extraTarget?.() || null;
  if (a.noRegen || b.noRegen) o.noRegen = true;
  if (a.gemLife || b.gemLife) o.gemLife = Math.min(a.gemLife || 99, b.gemLife || 99);
  if (a.bar || b.bar) o.bar = () => { const both = a.bar && b.bar; return (both ? (Math.floor(Date.now() / 4000) % 2 ? b : a) : (a.bar ? a : b)).bar(); };
  if (a.button || b.button) o.button = () => (a.button || b.button)();
  if (a.press || b.press) o.press = () => (a.press || b.press)();
  return o;
}
