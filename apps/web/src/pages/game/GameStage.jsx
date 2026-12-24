import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Pause, Play, Volume2, VolumeX, Trophy, Maximize, Minimize, Map as MapIcon, HelpCircle } from 'lucide-react';
import { Helmet } from 'react-helmet';
import {
  rollUpgrades, WAVE_REWARD_WEIGHTS, boostedUpgradeWeights, getMonster, getBoss, getStage, RARITY_INFO, RARITY_ORDER,
  CAPSULE_DROP_RATES, BOON_NAMES, getCharacter, getWeapon,
  WAVE_CONFIG, STAGES, stageWaves, NORMAL_WAVE_MODIFIER_POOL, BOSS_WAVE_MODIFIER_POOL, getModifier,
  applyBoonEffects, TUBE_CONFIG, stageDamageMultiplier,
} from './data/gameData.js';
import { inventoryService } from '@/services/inventoryService.js';
import { makeRule, combineRules } from './stageRules.js';
import { comboOf, applyCombo } from './data/combos.js';
import { ENDLESS_POOL } from './daily.js';
import { STAGE_FACTS, readOf } from './data/stageFacts.js';
import { isLowPower } from '@/lib/power';
import { drawHero, drawShot, drawFx, hitFx, monsterPose, buryFx, DEAD_T, ring, thread, sparksAt, flyTo } from './motion.js';
import { Announce, FlipCard, Enter, CountUp, Loot } from './motionUi.jsx';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const dist2 = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const MAX_MONSTERS = 10;
const ROAM_TIME = 20; // seconds to collect loot after boss kill
const ELITE_CHANCE = 0.08;
const BOSS_ELITE_CHANCE = 0.08;
// «سبعة»: each shot takes the next of seven effects, then it starts again
const SEVEN_FX = ['aoe_on_hit', 'slow_20', 'freeze_chance', 'poison_stack', 'mark', 'knockback_pierce', 'bounce'];
const SEVEN_ICONS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣'];

// ---- audio ----
function createAudio() {
  let ctx = null;
  const ensure = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } return ctx; };
  const beep = (freq, dur, type = 'square', vol = 0.05) => {
    const c = ensure(); if (!c) return;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  };
  return {
    shoot: () => beep(620, 0.04, 'square', 0.02),
    hit: () => beep(180, 0.03, 'sawtooth', 0.015),
    hurt: () => beep(90, 0.16, 'sawtooth', 0.05),
    level: () => { beep(523, 0.08, 'triangle', 0.04); setTimeout(() => beep(784, 0.1, 'triangle', 0.04), 80); },
    pick: () => beep(880, 0.04, 'sine', 0.025),
    die: () => { beep(200, 0.25, 'sawtooth', 0.06); setTimeout(() => beep(120, 0.35, 'sawtooth', 0.06), 100); },
    boss: () => beep(70, 0.4, 'sawtooth', 0.07),
    win: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.15, 'triangle', 0.05), i * 120)); },
    chest: () => { beep(440, 0.06, 'sine', 0.04); setTimeout(() => beep(660, 0.08, 'sine', 0.04), 60); },
    wave: () => { beep(392, 0.1, 'triangle', 0.05); setTimeout(() => beep(523, 0.12, 'triangle', 0.05), 100); },
    boom: () => beep(60, 0.3, 'sawtooth', 0.08),
    zap: () => beep(950, 0.06, 'square', 0.04),
  };
}

function makePlayer(char, weapon, equippedBoons, buffs, masteryLevel = 0) {
  const s = char.stats;
  const p = {
    x: 0, y: 0, r: 18,
    hp: s.hp, maxHp: s.hp,
    level: 1, xp: 0, xpNext: 5,
    damage: s.dmg, attackSpeed: s.aspeed, projSpeed: s.projSpeed, projCount: s.projCount,
    critChance: s.critChance, critMult: s.critMult, magnet: s.magnet + (weapon.magnetBonus || 0), regen: s.regen,
    speed: s.mspeed ?? s.speed ?? 170,
    fireTimer: 0, invuln: 0, regenAcc: 0,
    dmgTakenMult: buffs.sedative ? 0.80 : 1.0,
    weaponEffect: weapon.effect,
    weaponPierce: weapon.effect === 'slow_pierce' ? 1 : (weapon.effect === 'knockback_pierce' ? 2 : (weapon.effect === 'pierce_slow' ? 999 : 0)),
    attackType: char.attackType,
    abilityId: char.ability.id,
    abilityCd: 0, abilityActive: 0,
    // character identity & passives
    charId: char.id,
    passiveId: char.passiveId || null,
    coinsMult: 1,
    immuneHazards: false,
    vulnerableHazards: false,
    oneHitDeath: false,
    reviveAvailable: false,
    shieldMult: 0, speedMult: 1,
    projCountBonus: 0, aspeedMult: 1, critBonus: 0,
    lifestealActive: 0, breakfastActive: 0,
    derbyActive: false, derbyHitSet: null,
    postAbilityTimer: 0,
    lastMoveTime: 0,
    comboTargetId: null, comboCount: 0, comboTimer: 0,
    cooldownReduction: 0, lifesteal: 0, dodge: 0, pierceBonus: 0, projSizeMult: 1,
  };
  if (buffs.adrenaline) p.damage *= 1.20;
  // Mastery: persistent bonuses per Mastery level for the entire stage
  // +0.4% damage, +0.5% movement speed, +1% armor (damage reduction)
  p.damage *= (1 + masteryLevel * 0.004);
  p.speed *= (1 + masteryLevel * 0.005);
  p.dmgTakenMult *= Math.max(0.1, 1 - masteryLevel * 0.01);
  // weapon stat modifiers (glitter stream, hurricane, meteor staff, block)
  if (weapon.dmgMult) p.damage *= weapon.dmgMult;
  if (weapon.aspeedMult) p.attackSpeed *= weapon.aspeedMult;
  if (weapon.projSpeedMult) p.projSpeed *= weapon.projSpeedMult;
  // character passive flags
  switch (char.passiveId) {
    case 'coin_bonus_20': p.coinsMult = 1.20; break;
    case 'coin_penalty_40': p.coinsMult = 0.60; break;
    case 'hazard_immune': p.immuneHazards = true; p.dmgTakenMult = 1.50; break;
    case 'hazard_vulnerable': p.vulnerableHazards = true; break;
    case 'one_hit_death': p.oneHitDeath = true; break;
    // 2026-11-26 characters
    case 'lucky_crit': p.critChance += 0.10; break;
    case 'knight_armor': p.dmgTakenMult *= 0.85; break;
    case 'small_fast': p.speed *= 1.10; break;
    case 'leak_xp': p.xpMult = 1.15; break;
    // 2026-12-19 characters
    case 'assist': p.coinsMult = 1.15; p.magnet += 20; break;
    case 'kicked': p.speed *= 1.20; break;
    case 'pharaoh': p.maxHp *= 0.85; p.hp = p.maxHp; break;
    case 'stylish': p.coinsMult = 1.50; break;
    case 'dealer': p.coinsMult = 1.30; break;
    case 'grow': p.growMult = 0.8; break;
    case 'jamed': p.damage *= 1.1; p.attackSpeed *= 1.1; p.speed *= 1.1; p.maxHp *= 1.1; p.hp = p.maxHp; p.critChance += 0.01; break;
  }
  if (char.ability.id === 'second_wind') p.reviveAvailable = true;
  // boon effects (rarity-scaled stat modifiers) replace the old flat bonus
  applyBoonEffects(p, equippedBoons);
  return p;
}

function rollCapsuleRarity(source) {
  const rates = CAPSULE_DROP_RATES[source];
  if (!rates) return null;
  const roll = Math.random();
  let acc = 0;
  for (const r of RARITY_ORDER) {
    acc += rates[r] || 0;
    if (roll <= acc) return r;
  }
  return null;
}

function makeBoonFromRarity(rarity) {
  const list = BOON_NAMES[rarity];
  if (!list || !list.length) return null;
  return { name: list[Math.floor(Math.random() * list.length)], rarity };
}

export default function GameStage({ stageId, characterId, weaponId, equippedBoons, activeBuffs, onResult, onExit, masteryLevel = 0, mode = null, twist2 = null, dailyKey = null }) {
  // «بلا نهاية» (2026-12-19): stage 70's place with no rule, waves that never end, a boss every 5th wave
  const endless = mode === 'endless';
  const stage0 = getStage(stageId);
  const stage = endless ? { ...stage0, twist: 'none', name: 'بلا نهاية', desc: 'موجات ما بتخلص، وكل 5 موجات زعيم من مرحلة عشوائية. لحد وين بتوصل؟' } : stage0;
  const TOTAL = endless ? Infinity : stageWaves(stage.id);   // stages 21–70: 7 waves
  const totalTxt = endless ? '∞' : TOTAL;
  const midW = TOTAL >= 10 ? 5 : 4;                          // the mid-stage reward wave
  const isBossW = (w) => (endless ? w % 5 === 0 : w === TOTAL);
  const extraStage = twist2 ? STAGES.find(s => s.twist === twist2) : null;
  const char = getCharacter(characterId);
  const weapon = getWeapon(weaponId);

  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const audioRef = useRef(null);
  const soundOnRef = useRef(true);
  const phaseRef = useRef('playing');
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  const [phase, setPhase] = useState('playing');
  const [announce, setAnnounce] = useState(null);   // the new wave or the boss, shown while the game goes on
  const [ruleIntro, setRuleIntro] = useState(() => (stage?.id > 20 || mode ? 7 : 0));   // stages 21–70, daily, endless: the rule card for the first seconds (❓ shows it again)
  const [fast, setFast] = useState(() => { try { return localStorage.getItem('md_fast_v1') === '1'; } catch { return false; } });
  const fastRef = useRef(fast);
  const toggleFast = () => setFast(v => { const n = !v; fastRef.current = n; try { localStorage.setItem('md_fast_v1', n ? '1' : '0'); } catch { /* private mode */ } return n; });
  useEffect(() => { if (!ruleIntro) return undefined; const t = setTimeout(() => setRuleIntro(0), ruleIntro * 1000); return () => clearTimeout(t); }, [ruleIntro]);
  const [soundOn, setSoundOn] = useState(true);
  const [choices, setChoices] = useState([]);
  const [choiceTitle, setChoiceTitle] = useState(null);   // { title, sub } for the stage 11–20 rewards
  const [hud, setHud] = useState({ hp: 100, maxHp: 100, level: 1, xp: 0, xpNext: 5, time: WAVE_CONFIG.waveDuration, kills: 0, coins: 0, wave: 1, wavePhase: 'combat', abilityCd: 0, abilityActive: 0, bossHp: 0, bossMaxHp: 0, roamTimer: 0, bossSpawned: false, modifier: null });
  const [roundInfo, setRoundInfo] = useState({ upgrades: [], tempEffects: [], capsules: [] });

  const setPhaseBoth = useCallback((p) => { phaseRef.current = p; setPhase(p); }, []);

  // =====================================================================
  // THE ENTIRE GAME ENGINE lives in ONE mount effect — a single closure,
  // no stale callbacks, no cross-render refs. React only renders overlays.
  // =====================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !stage || !char || !weapon) return;
    const ctx = canvas.getContext('2d');

    // Fluent 3D emoji on the canvas too (same images as the rest of the site, 2026-11-19).
    // Any single emoji drawn with fillText becomes its 3D image; until the image has loaded it is drawn as text.
    const feImgs = new Map();
    const feRe = /^\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*$/u;
    const rawFillText = ctx.fillText.bind(ctx);
    ctx.fillText = (text, x, y, maxW) => {
      if (typeof text === 'string' && window.__feSrc && feRe.test(text)) {
        let im = feImgs.get(text);
        if (!im) {
          im = new Image(); im.decoding = 'async';
          // some files keep fe0f in their name (2026-12-19, same retries as App.jsx): try those before giving up
          const u0 = window.__feSrc(text), f0 = u0.slice(u0.lastIndexOf('/') + 1, -5), base = u0.slice(0, u0.lastIndexOf('/') + 1);
          const tries = f0.includes('fe0f') ? [f0] : [f0, f0.replace(/^([0-9a-f]+)/, '$1-fe0f'), f0 + '-fe0f'].filter((x, i, a) => a.indexOf(x) === i);
          let k = 0;
          im.onerror = () => { if (++k < tries.length) im.src = `${base}${tries[k]}.webp`; else im.bad = true; };
          im.src = u0;
          feImgs.set(text, im);
        }
        if (!im.bad && im.complete && im.naturalWidth) {
          const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
          const s = (m ? parseFloat(m[1]) : 20) * 1.15;
          const a = ctx.textAlign, b = ctx.textBaseline;
          const dx = a === 'center' ? -s / 2 : (a === 'right' || a === 'end') ? -s : 0;
          const dy = b === 'middle' ? -s / 2 : (b === 'top' || b === 'hanging') ? 0 : (b === 'bottom' || b === 'ideographic') ? -s : -s * 0.82;
          ctx.drawImage(im, x + dx, y + dy, s, s);
          return;
        }
      }
      if (maxW === undefined) rawFillText(text, x, y); else rawFillText(text, x, y, maxW);
    };
    audioRef.current = createAudio();
    const audio = audioRef.current;
    const snd = () => soundOnRef.current;

    const weaponIcon = weapon?.icon || '🪶';

    // boss artwork (2026-12-19): a boss with `img` is drawn from its picture instead of its emoji; until it loads, the emoji
    const spriteImgs = new Map();
    const spriteImg = (src) => {
      let im = spriteImgs.get(src);
      if (!im) { im = new Image(); im.decoding = 'async'; im.onerror = () => { im.bad = true; }; im.src = src; spriteImgs.set(src, im); }
      return (!im.bad && im.complete && im.naturalWidth) ? im : null;
    };
    { const sb = getBoss(stage.bossId); if (sb?.img) spriteImg(sb.img); }

    // static AI-generated background artwork — one distinct image per stage,
    // loaded once and reused every run (no procedural/per-run generation)
    const stageBgImg = new Image();
    stageBgImg.onerror = () => { stageBgImg.bad = true; };   // missing artwork: the drawn background below
    if (stage.bgImage) stageBgImg.src = stage.bgImage;
    // stages 11–20 have no artwork file: their background is drawn once from the stage colours and theme (2026-11-26)
    let drawnBg = null;
    const drawStageBg = (W, H) => {
      if (drawnBg && drawnBg.width === W && drawnBg.height === H) return drawnBg;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d');
      const [c0, c1, c2] = stage.bg || ['#0b1020', '#0a0a14', '#120a1a'];
      const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, c0); gr.addColorStop(0.5, c1); gr.addColorStop(1, c2);
      x.fillStyle = gr; x.fillRect(0, 0, W, H);
      const acc = stage.accent || '#34d399';
      x.strokeStyle = acc; x.fillStyle = acc;
      let seed = stage.id * 9301;
      const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      const t = stage.theme;
      x.globalAlpha = 0.07;
      if (t === 'exam') {            // notebook lines + red margin
        x.lineWidth = 1; for (let y = 40; y < H; y += 34) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
        x.globalAlpha = 0.12; x.strokeStyle = '#ef4444'; x.lineWidth = 2; x.beginPath(); x.moveTo(W * 0.12, 0); x.lineTo(W * 0.12, H); x.stroke();
      } else if (t === 'library') {   // shelves
        for (let xx = 0; xx < W; xx += 26) { x.globalAlpha = 0.04 + rnd() * 0.06; x.fillRect(xx, 0, 14 + rnd() * 8, H); }
        x.globalAlpha = 0.1; for (let y = 90; y < H; y += 120) x.fillRect(0, y, W, 6);
      } else if (t === 'corridor' || t === 'cafeteria') {   // floor tiles
        const sz = t === 'cafeteria' ? 46 : 70;
        for (let yy = 0; yy < H; yy += sz) for (let xx = 0; xx < W; xx += sz) {
          if (t === 'cafeteria' ? ((xx / sz + yy / sz) % 2 === 0) : true) { x.globalAlpha = t === 'cafeteria' ? 0.06 : 0.035; x.strokeRect(xx + 1, yy + 1, sz - 2, sz - 2); if (t === 'cafeteria') x.fillRect(xx, yy, sz, sz); }
        }
      } else if (t === 'server') {    // circuit lines
        x.lineWidth = 2;
        for (let i = 0; i < 40; i++) { const sx = rnd() * W, sy = rnd() * H, l = 60 + rnd() * 160; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + l, sy); x.lineTo(sx + l, sy + l * 0.5); x.stroke(); x.beginPath(); x.arc(sx + l, sy + l * 0.5, 4, 0, Math.PI * 2); x.fill(); }
      } else if (t === 'analytical') {   // TLC bands
        const cols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
        cols.forEach((col, i) => { x.fillStyle = col; x.globalAlpha = 0.06; x.fillRect(0, H * (0.12 + i * 0.18), W, H * 0.06); });
      } else if (t === 'night_pharmacy') {   // green crosses
        for (let i = 0; i < 26; i++) { const cx = rnd() * W, cy = rnd() * H, k = 8 + rnd() * 10; x.globalAlpha = 0.05 + rnd() * 0.05; x.fillRect(cx - k, cy - k / 3, k * 2, k / 1.5); x.fillRect(cx - k / 3, cy - k, k / 1.5, k * 2); }
      } else if (t === 'group_chat') {   // chat bubbles
        for (let i = 0; i < 18; i++) { const bw = 80 + rnd() * 140, bh = 26 + rnd() * 18, bx = rnd() > 0.5 ? W - bw - 30 - rnd() * 60 : 30 + rnd() * 60, by = rnd() * H; x.globalAlpha = 0.05; x.beginPath(); x.roundRect ? x.roundRect(bx, by, bw, bh, 12) : x.rect(bx, by, bw, bh); x.fill(); }
      } else if (t === 'neuro') {        // neurons: a body and branching dendrites
        x.lineWidth = 2;
        for (let i = 0; i < 16; i++) {
          const nx = rnd() * W, ny = rnd() * H; x.globalAlpha = 0.06 + rnd() * 0.05; x.beginPath(); x.arc(nx, ny, 7, 0, Math.PI * 2); x.fill();
          for (let k = 0; k < 5; k++) { const a = rnd() * Math.PI * 2, l = 30 + rnd() * 70; x.beginPath(); x.moveTo(nx, ny); x.quadraticCurveTo(nx + Math.cos(a + 0.4) * l * 0.6, ny + Math.sin(a + 0.4) * l * 0.6, nx + Math.cos(a) * l, ny + Math.sin(a) * l); x.stroke(); }
        }
      } else if (t === 'cardio') {       // ECG traces
        x.lineWidth = 2; x.globalAlpha = 0.1;
        for (let y = 80; y < H; y += 150) { x.beginPath(); x.moveTo(0, y); for (let xx = 0; xx < W; xx += 120) { x.lineTo(xx + 40, y); x.lineTo(xx + 50, y - 8); x.lineTo(xx + 58, y); x.lineTo(xx + 64, y + 10); x.lineTo(xx + 72, y - 46); x.lineTo(xx + 80, y + 16); x.lineTo(xx + 88, y); x.lineTo(xx + 120, y); } x.stroke(); }
      } else if (t === 'abx') {          // petri dishes with colonies
        x.lineWidth = 2;
        for (let i = 0; i < 9; i++) { const cx = rnd() * W, cy = rnd() * H, r = 50 + rnd() * 50; x.globalAlpha = 0.08; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke(); for (let k = 0; k < 8; k++) { x.globalAlpha = 0.07; x.beginPath(); x.arc(cx + (rnd() - 0.5) * r * 1.3, cy + (rnd() - 0.5) * r * 1.3, 3 + rnd() * 6, 0, Math.PI * 2); x.fill(); } }
      } else if (t === 'antidote') {     // hazard stripes along the edges
        x.globalAlpha = 0.06; for (let xx = -H; xx < W; xx += 60) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx + 30, 0); x.lineTo(xx + 30 + H, H); x.lineTo(xx + H, H); x.closePath(); x.fill(); }
      } else if (t === 'pharmaceutics') {   // tablets and capsules
        for (let i = 0; i < 30; i++) { const cx = rnd() * W, cy = rnd() * H; x.globalAlpha = 0.05 + rnd() * 0.05; x.save(); x.translate(cx, cy); x.rotate(rnd() * Math.PI); if (rnd() > 0.5) { x.beginPath(); x.ellipse(0, 0, 16, 16, 0, 0, Math.PI * 2); x.fill(); } else { x.beginPath(); x.roundRect ? x.roundRect(-22, -9, 44, 18, 9) : x.rect(-22, -9, 44, 18); x.fill(); } x.restore(); }
      } else if (t === 'pharmacog' || t === 'medchem') {   // benzene rings
        x.lineWidth = 2;
        for (let i = 0; i < 22; i++) { const cx = rnd() * W, cy = rnd() * H, r = 14 + rnd() * 12; x.globalAlpha = 0.07; x.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3; x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.stroke(); }
      } else if (t === 'pk') {           // concentration–time curves on a grid
        x.lineWidth = 1; x.globalAlpha = 0.04; for (let xx = 0; xx < W; xx += 50) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, H); x.stroke(); } for (let y = 0; y < H; y += 50) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
        x.lineWidth = 3; x.globalAlpha = 0.1; for (let k = 0; k < 3; k++) { const by = H * (0.35 + k * 0.25); x.beginPath(); for (let xx = 0; xx < W; xx += 6) { const tt = xx / W * 8; x.lineTo(xx, by - 120 * (Math.exp(-0.4 * tt) - Math.exp(-2.2 * tt))); } x.stroke(); }
      } else if (t === 'career') {       // pharmacy shelves full of boxes
        for (let yy = 60; yy < H; yy += 110) { x.globalAlpha = 0.08; x.fillRect(0, yy, W, 5); for (let xx = 10; xx < W; xx += 22 + rnd() * 16) { x.globalAlpha = 0.04 + rnd() * 0.06; x.fillRect(xx, yy - 18 - rnd() * 22, 14 + rnd() * 6, 40); } }
      } else if (t === 'clinical') {     // ward floor and bed outlines
        x.lineWidth = 2;
        for (let i = 0; i < 10; i++) { const bx = rnd() * W, by = rnd() * H; x.globalAlpha = 0.06; x.strokeRect(bx, by, 90, 44); x.fillRect(bx + 4, by + 6, 20, 32); }
        for (let i = 0; i < 14; i++) { const cx = rnd() * W, cy = rnd() * H, k = 9; x.globalAlpha = 0.06; x.fillRect(cx - k, cy - k / 3, k * 2, k / 1.5); x.fillRect(cx - k / 3, cy - k, k / 1.5, k * 2); }
      } else {                           // botany, graduation and anything else: soft dots
        for (let i = 0; i < 70; i++) { x.globalAlpha = 0.03 + rnd() * 0.07; x.beginPath(); x.arc(rnd() * W, rnd() * H, 3 + rnd() * (t === 'graduation' ? 6 : 14), 0, Math.PI * 2); x.fill(); }
      }
      x.globalAlpha = 1;
      const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
      x.fillStyle = vg; x.fillRect(0, 0, W, H);
      drawnBg = c;
      return c;
    };
    let R = null;   // the stage's own rule, stages 21–68 (./stageRules.js)
    const hittable = (e) => !R?.canHit || R.canHit(e);
    const twistNow = () => (stage.twist === 'chaos' ? ['time_up', 'vines', 'darkness', 'food', 'lag'][(Math.max(1, g.wave) - 1) % 5] : (stage.twist || 'none'));
    const TWIST_TEXT = { time_up: 'الوقت انتهى! ⏰', vines: 'عشب بيبطّئ 🌿', darkness: 'الضو قطع 🕯️', food: 'أكل على الأرض 🧆', lag: 'لاغ! 📶' };

    // collected during stage (carries out on win/give-up-roam)
    const collected = { coins: 0, capsules: [], boons: [], tubes: [], pendingTubes: [], killedMonsters: [], killedBoss: null, encounteredModifiers: [], farthestWave: 1, killCounts: {} };

    // ---- helpers ----
    const spawnParticles = (x, y, color, n = 8, spd = 160) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = rand(spd * 0.3, spd);
        g.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.7), max: 0.7, color, r: rand(2, 4) });
      }
    };
    const addText = (x, y, text, color, opts = {}) => { g.texts.push({ x, y, text, color, life: opts.life || 0.85, max: opts.life || 0.85, vy: opts.vy != null ? opts.vy : -60, size: opts.size || 16, glow: opts.glow || false, pop: opts.pop || 0, popMax: opts.pop || 0.2 }); };
    const addDmg = (x, y, amount, color, opts = {}) => addText(x, y, String(amount), color, { size: opts.size || 16, glow: opts.glow || false, pop: opts.pop != null ? opts.pop : 0.2, life: 0.9 });

    // ---- wave stat scaling: +5% all monster stats per wave (wave 1 = 1.0x) ----
    const waveMult = () => 1 + (endless ? g.wave - 1 : (g.wave - 1) * (9 / (TOTAL - 1))) * WAVE_CONFIG.statBoostPerWave;

    const spawnEnemy = (isBoss = false, forceElite = false) => {
      if (g.mod === 'copycat_age' && !isBoss) return; // 1v1 duel wave: no other spawns
      if (!isBoss && g.enemies.length >= MAX_MONSTERS) return;
      const ang = Math.random() * Math.PI * 2;
      const radius = Math.max(g.width, g.height) * 0.62 + 60;
      const px = g.player.x, py = g.player.y;
      let type;
      if (isBoss) {
        type = { ...getBoss((g.endStage || stage).bossId) };
        if (Math.random() < BOSS_ELITE_CHANCE || forceElite) {
          type = { ...type, hp: type.hp * 1.6, dmg: type.dmg * 1.6, r: type.r * 1.3, xp: type.xp * 1.6, elite: true, isBossElite: true };
        }
      } else {
        const base = getMonster(pick((g.endStage || stage).monsters));
        if (!base) return;
        type = { ...base };
        if (Math.random() < ELITE_CHANCE || forceElite) {
          type = { ...type, hp: type.hp * 1.6, dmg: type.dmg * 1.6, speed: type.speed * 1.1, r: type.r * 1.3, xp: type.xp * 1.6, elite: true };
        }
      }
      // monsters gain +5% stats per wave of the stage; resets on new stage/game
      const mult = waveMult();
      const sDmgMult = stageDamageMultiplier(stage.id);
      const at = (!isBoss && R?.spawnPos?.()) || { x: px + Math.cos(ang) * radius, y: py + Math.sin(ang) * radius };
      const ne = {
        ...type,
        x: at.x,
        y: at.y,
        hp: type.hp * mult, maxHp: type.hp * mult,
        speed: type.speed * mult,
        dmg: type.dmg * mult * sDmgMult,
        xp: type.xp * mult,
        hitFlash: 0, slowTimer: 0, frozen: 0, healPulse: 0, abilityTimer: rand(1, 3), isBoss: !!isBoss,
        phaseTimer: 1.6, phased: false, burrowTimer: 3, burrowed: false, cloned: false, activated: false,
      };
      g.enemies.push(ne);
      R?.spawned?.(ne);
      return ne;
    };
    // a single monster of the given id at a place (rules: hallucinations, side products)
    const spawnMonster = (id, x, y) => {
      const base = getMonster(id);
      if (!base || g.enemies.length >= MAX_MONSTERS + 4) return null;
      const mult = waveMult();
      const e = { ...base, x, y, hp: base.hp * mult, maxHp: base.hp * mult, speed: base.speed * mult, dmg: base.dmg * mult * stageDamageMultiplier(stage.id), xp: base.xp * mult,
        hitFlash: 0, slowTimer: 0, frozen: 0, healPulse: 0, abilityTimer: rand(1, 3), isBoss: false, phaseTimer: 1.6, phased: false, burrowTimer: 3, burrowed: false, cloned: false, activated: false };
      g.enemies.push(e);
      return e;
    };

    // ---- copycat (Age of Copycat): mirrors the player's stats & visuals ----
    const spawnCopycat = () => {
      const p = g.player;
      const ang = Math.random() * Math.PI * 2;
      const radius = Math.max(g.width, g.height) * 0.5 + 40;
      const hp = Math.max(120, p.maxHp * 2.2);
      const e = {
        id: 'copycat', name: 'المحاكي', emoji: char.emoji, color: '#fbbf24',
        x: p.x + Math.cos(ang) * radius, y: p.y + Math.sin(ang) * radius,
        hp, maxHp: hp, speed: p.speed * 0.95, dmg: Math.max(6, p.damage * 0.55), r: 20,
        xp: 45, behavior: 'copycat', elite: true, isBoss: false,
        hitFlash: 0, slowTimer: 0, frozen: 0, healPulse: 0, abilityTimer: 1.2, projEmoji: weaponIcon, projColor: '#fbbf24',
      };
      g.enemies.push(e);
      g.copycat = e;
      addText(e.x, e.y - 30, 'المحاكي!', '#fbbf24');
      if (snd()) audio.boss();
    };

    const damagePlayer = (dmg, isHazard = false, src = null) => {
      const p = g.player;
      if (p.invuln > 0 || dmg <= 0) return;
      if (isHazard && p.immuneHazards) return;
      if (!isHazard && !p.oneHitDeath && Math.random() < (p.dodge || 0)) { addDmg(p.x, p.y - p.r, 'تفادي!', '#38bdf8', { size: 18, glow: true, pop: 0.25 }); spawnParticles(p.x, p.y, '#38bdf8', 8, 160); return; }
      // the shepherd's sheep takes one hit every 10 s (2026-12-19)
      if (p.passiveId === 'sheep' && !(p.sheepT > 0)) { p.sheepT = 10; p.invuln = 0.5; addText(p.x, p.y - 40, '🐑 صدّ!', '#f5f5f4'); return; }
      if (R?.hurt) dmg = R.hurt(dmg, src);
      p.hitThisWave = true;
      if (p.passiveId === 'library') p.libBonus = 0;
      if (p.passiveId === 'stylish' && collected.coins > 0) { collected.coins = Math.max(0, collected.coins - 20); addText(p.x + 20, p.y - 20, '−20 🪙', '#fbbf24'); }
      let actual = dmg * p.dmgTakenMult;
      if (isHazard && p.vulnerableHazards) actual *= 1.30;
      if (p.abilityActive > 0 && p.shieldMult > 0) actual *= (1 - p.shieldMult);
      if (p.oneHitDeath) actual = p.hp;
      p.hp -= actual; p.invuln = 0.7; g.shake = Math.max(g.shake, 8);
      addDmg(p.x, p.y - p.r, '-' + Math.round(actual), '#ef4444', { size: 18, glow: true, pop: 0.2 });
      if (snd()) audio.hurt();
    };

    const handleEnemyDeath = (e, idx) => {
      if (R?.spare?.(e)) { e.hp = Math.max(1, e.hp); return; }
      if (e.ghost) { e.dead = true; buryFx(g, e); spawnParticles(e.x, e.y, '#c084fc', 8, 120); if (idx >= 0 && g.enemies[idx] === e) g.enemies.splice(idx, 1); return; }
      g.kills++;
      R?.kill?.(e);
      if (e.isBoss && g.player.weaponEffect === 'man_up') inventoryService.trackAction('mega_manup_boss', 1, true);
      if (g.player.weaponEffect === 'respect') { const pl = g.player; pl.hp = Math.min(pl.maxHp, pl.hp + pl.maxHp * 0.01); }
      if (g.dealT > 0) for (let k = 0; k < 2; k++) g.gems.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), value: rand(2, 5) | 0, r: 8, type: 'coin', emoji: '🪙', color: '#fbbf24' });
      if (!collected.killedMonsters.includes(e.id)) collected.killedMonsters.push(e.id);
      collected.killCounts[e.id] = (collected.killCounts[e.id] || 0) + 1;
      spawnParticles(e.x, e.y, e.color, e.isBoss ? 30 : 14, e.isBoss ? 300 : 220);
      buryFx(g, e);
      g.gems.push({ x: e.x, y: e.y, value: e.xp, r: 9, type: 'xp', emoji: '💎', color: '#38bdf8', seen: isLowPower() ? 0 : g.time + DEAD_T });   // drawn once the monster has faded
      if (Math.random() < (e.elite ? 0.6 : 0.25)) {
        g.gems.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), value: e.elite ? rand(3, 8) | 0 : rand(1, 3) | 0, r: 8, type: 'coin', emoji: '🪙', color: '#fbbf24' });
      }
      const source = e.isBoss ? 'elite' : (e.elite ? 'elite' : 'normal');
      const capRarity = rollCapsuleRarity(source);
      if (capRarity) {
        const boon = makeBoonFromRarity(capRarity);
        if (boon) collected.boons.push(boon);
        collected.capsules.push({ rarity: capRarity });
      }
      // medicine tube drop
      const tubeChance = e.isBossElite ? 1.0 : TUBE_CONFIG.dropChance[e.elite ? 'elite' : 'normal'];
      if (Math.random() < tubeChance) {
        const tR = rollCapsuleRarity(source) || 'common';
        g.gems.push({ x: e.x + rand(-8, 8), y: e.y + rand(-8, 8), r: 11, type: 'tube', life: 30, rarity: tR, emoji: TUBE_CONFIG.icon, color: RARITY_INFO[tR].color });
      }
      if (e.isBossElite) {
        collected.coins += 100;
        collected.capsules.push({ rarity: 'legendary' }, { rarity: 'legendary' });
        collected.boons.push(makeBoonFromRarity('legendary'), makeBoonFromRarity('legendary'));
        const tR = rollCapsuleRarity('elite') || 'rare';
        g.gems.push({ x: e.x, y: e.y, r: 11, type: 'tube', life: 30, rarity: tR, emoji: TUBE_CONFIG.icon, color: RARITY_INFO[tR].color });
      }
      if (e.id === 'copycat') {
        // the mirror duel reward
        collected.coins += 50;
        collected.capsules.push({ rarity: 'rare' });
        collected.boons.push(makeBoonFromRarity('rare'));
        for (let k = 0; k < 6; k++) g.gems.push({ x: e.x + rand(-16, 16), y: e.y + rand(-16, 16), value: rand(2, 6) | 0, r: 8, type: 'coin', emoji: '🪙', color: '#fbbf24' });
      }
      if (e.behavior === 'split' && !e.isBoss) {
        for (let k = 0; k < 2; k++) {
          const a2 = Math.random() * Math.PI * 2;
          g.enemies.push({ ...e, hp: e.maxHp * 0.4, maxHp: e.maxHp * 0.4, r: e.r * 0.7, x: e.x + Math.cos(a2) * 20, y: e.y + Math.sin(a2) * 20, behavior: 'melee', elite: false });
        }
      }
      if (e.isBoss) {
        collected.killedBoss = e.id;
        const pp = g.player;
        // scatter collectible coins broadly across the map for the player to gather
        for (let k = 0; k < 45; k++) {
          const ang = Math.random() * Math.PI * 2;
          const r = rand(90, 750);
          g.gems.push({ x: pp.x + Math.cos(ang) * r, y: pp.y + Math.sin(ang) * r, value: rand(2, 8) | 0, r: 8, type: 'coin', emoji: '🪙', color: '#fbbf24' });
        }
        // cluster of coins around the boss death location
        for (let k = 0; k < 25; k++) {
          g.gems.push({ x: e.x + rand(-70, 70), y: e.y + rand(-70, 70), value: rand(3, 10) | 0, r: 8, type: 'coin', emoji: '🪙', color: '#fbbf24' });
        }
        // at least one medical tube of Rare/Unique/Legendary rarity at the death site
        const tubeRarities = ['rare', 'unique', 'legendary'];
        const tubeCount = 1 + (Math.random() < 0.4 ? 1 : 0);
        for (let k = 0; k < tubeCount; k++) {
          const tR = tubeRarities[Math.floor(Math.random() * tubeRarities.length)];
          g.gems.push({ x: e.x + rand(-50, 50), y: e.y + rand(-50, 50), r: 11, type: 'tube', life: 60, rarity: tR, emoji: TUBE_CONFIG.icon, color: RARITY_INFO[tR].color });
        }
        addText(e.x, e.y - 40, 'الزعيم سقط! غنائم في كل مكان!', '#fbbf24', { size: 22, glow: true });
      }
      e.dead = true;
      if (idx >= 0 && g.enemies[idx] === e) g.enemies.splice(idx, 1);
    };

    const placeChest = (life) => {
      const ang = Math.random() * Math.PI * 2;
      const r = rand(150, 400);
      g.chests.push({ x: g.player.x + Math.cos(ang) * r, y: g.player.y + Math.sin(ang) * r, r: 16, hp: 40, maxHp: 40, hitFlash: 0, life });
    };
    const placeBarrel = () => {
      const ang = Math.random() * Math.PI * 2;
      const r = rand(100, 350);
      g.barrels.push({ x: g.player.x + Math.cos(ang) * r, y: g.player.y + Math.sin(ang) * r, r: 14, life: 25, fuse: 0, blastR: 90 });
    };
    const placeObstacles = () => {
      g.obstacles = [];
      const colors = ['#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];
      const count = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const r = rand(200, 500);
        g.obstacles.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r, r: rand(22, 36), color: colors[Math.floor(Math.random() * colors.length)] });
      }
    };

    const breakChest = (ch) => {
      spawnParticles(ch.x, ch.y, '#fbbf24', 20, 240);
      g.shake = Math.max(g.shake, 6);
      if (snd()) audio.chest();
      const roll = Math.random();
      let loot;
      if (roll < 0.30) {
        loot = { lootType: 'magnet', emoji: '🧲', color: '#38bdf8' };
      } else if (roll < 0.55) {
        loot = { lootType: 'heal', emoji: '❤️', color: '#22c55e' };
      } else if (roll < 0.75) {
        loot = { lootType: 'damage', emoji: '⚔️', color: '#fbbf24' };
      } else if (roll < 0.90) {
        loot = { lootType: 'aoe', emoji: '💥', color: stage.accent };
      } else {
        const capRarity = rollCapsuleRarity('chest');
        if (capRarity) {
          const boon = makeBoonFromRarity(capRarity);
          loot = { lootType: 'capsule', emoji: '🔮', color: RARITY_INFO[capRarity].color, boon, capRarity };
        } else {
          loot = { lootType: 'heal', emoji: '❤️', color: '#22c55e' };
        }
      }
      // drop coins
      const coinCount = 1 + Math.floor(Math.random() * 3);
      for (let k = 0; k < coinCount; k++) {
        g.gems.push({ x: ch.x + rand(-14, 14), y: ch.y + rand(-14, 14), value: rand(1, 4) | 0, r: 8, type: 'coin', emoji: '🪙', color: '#fbbf24' });
      }
      // drop the revealed content as a pickup the player collects
      g.gems.push({ x: ch.x, y: ch.y, r: 13, type: 'loot', life: 30, ...loot });
      // medicine tube drop
      if (Math.random() < TUBE_CONFIG.dropChance.chest) {
        const tR = rollCapsuleRarity('chest') || 'common';
        g.gems.push({ x: ch.x + rand(-10, 10), y: ch.y + rand(-10, 10), r: 11, type: 'tube', life: 30, rarity: tR, emoji: TUBE_CONFIG.icon, color: RARITY_INFO[tR].color });
      }
      const idx = g.chests.indexOf(ch);
      if (idx >= 0) g.chests.splice(idx, 1);
    };

    const explodeChest = (ch) => {
      // Age of Wonder expiry: chests vanish with an explosion visual
      spawnParticles(ch.x, ch.y, '#fbbf24', 16, 260);
      const idx = g.chests.indexOf(ch);
      if (idx >= 0) g.chests.splice(idx, 1);
    };

    // healing from packs and food: the stage rule (dry forest: none) and «دكطورة» (never heals from packs)
    const packHeal = (n) => (g.player.passiveId === 'doctora' ? 0 : (R?.heal ? R.heal(n) : n));
    const applyLoot = (gem) => {
      const p = g.player;
      switch (gem.lootType) {
        case 'magnet':
          for (const gg of g.gems) { if (gg !== gem) gg.magnetized = true; }
          addText(p.x, p.y - 30, 'مغناطيس!', '#38bdf8');
          break;
        case 'heal':
        case 'medkit':
          p.hp = Math.min(p.maxHp, p.hp + packHeal(p.maxHp * (gem.lootType === 'medkit' ? 0.15 : 0.3)));
          addText(p.x, p.y - 30, '+صحة', '#22c55e');
          break;
        case 'damage':
          p.damage *= 1.10;
          addText(p.x, p.y - 30, '+10% ضرر', '#fbbf24');
          break;
        case 'aoe':
          for (const e of g.enemies) { e.hp -= p.damage * 2; e.hitFlash = 0.12; if (e.hp <= 0) { const i = g.enemies.indexOf(e); if (i >= 0) handleEnemyDeath(e, i); } }
          spawnParticles(p.x, p.y, stage.accent, 30, 300);
          addText(p.x, p.y - 30, 'تأثير المرحلة!', stage.accent);
          break;
        case 'food':   // cafeteria: heals, but you are full for a moment
          p.hp = Math.min(p.maxHp, p.hp + packHeal(p.maxHp * 0.15));
          p.foodSlow = 2.5;
          addText(p.x, p.y - 30, '+صحة · شبعان', '#f59e0b');
          break;
        case 'capsule':
          if (gem.boon) collected.boons.push(gem.boon);
          if (gem.capRarity) collected.capsules.push({ rarity: gem.capRarity });
          addText(p.x, p.y - 30, `كبسولة ${RARITY_INFO[gem.capRarity].label}!`, RARITY_INFO[gem.capRarity].color);
          break;
      }
    };

    const explodeBarrel = (br) => {
      const p = g.player;
      spawnParticles(br.x, br.y, stage.accent, 24, 280);
      for (const e of g.enemies) if (dist2(br.x, br.y, e.x, e.y) < br.blastR * br.blastR) { e.hp -= p.damage * 1.5; e.hitFlash = 0.12; if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); } }
      if (p.vulnerableHazards && dist2(br.x, br.y, p.x, p.y) < br.blastR * br.blastR) damagePlayer(15, true);
      g.shake = Math.max(g.shake, 8);
      if (snd()) audio.hit();
    };

    // ---- modifier helpers (all wave-exclusive, cleared on the next wave) ----
    const modActive = (id) => g.mod === id;
    const insideAnyZone = (x, y, zones) => zones.some(z => z.cd <= 0 && dist2(x, y, z.x, z.y) < z.r * z.r);
    const enemySpeedMult = (e) => {
      let m = 1;
      if (g.waveExpired) m *= (1 + WAVE_CONFIG.expiredWaveSpeedBoost);
      if (modActive('agony_age') && g.agonyState.active) m *= 1.20;
      if (modActive('speed_age') || modActive('rapidfire_age')) m *= 1.30;
      if (insideAnyZone(e.x, e.y, g.frostZones)) m *= 0.60; // frozen age: -40%
      if (g.timeUpStacks) m *= 1 + 0.10 * g.timeUpStacks; // exam hall: «الوقت انتهى»
      const p = g.player;
      if (p.passiveId === 'slow_aura_10' && dist2(p.x, p.y, e.x, e.y) < 200 * 200) m *= 0.90;
      if (R?.espeed) m *= R.espeed(e);
      return m;
    };
    const playerSpeedMult = () => (modActive('speed_age') ? 1.50 : 1);
    const enemyDamageMult = (e) => ((modActive('peace_age') && !e.isBoss) ? 0 : 1) * (R?.edmg ? R.edmg(e) : 1); // -1000% => no damage
    const rangedDmgMult = () => modActive('rapidfire_age') ? 11 : 1; // +1000% => x11

    const relocateZone = (z) => {
      const ang = Math.random() * Math.PI * 2;
      const r = rand(150, 650);
      z.x = g.player.x + Math.cos(ang) * r;
      z.y = g.player.y + Math.sin(ang) * r;
      z.r = rand(60, 140);
      z.life = 10; z.cd = 0; z.tick = 0;
    };

    const clearWaveEffects = () => {
      // remove Age of Wonder chests with an explosion
      for (const ch of [...g.chests]) if (ch.life !== undefined) explodeChest(ch);
      g.frostZones = []; g.poisonZones = []; g.meteors = []; g.thunders = []; g.waveExpired = false;
      g.agonyState = { active: false, timer: 5 };
      g.meteorTimer = 0; g.thunderTimer = 0;
      // the copycat is wave-exclusive too
      if (g.copycat) {
        const idx = g.enemies.indexOf(g.copycat);
        if (idx >= 0 && !g.copycat.dead) { spawnParticles(g.copycat.x, g.copycat.y, '#fbbf24', 18, 240); g.enemies.splice(idx, 1); }
        g.copycat = null;
      }
      g.mod = null;
    };

    const rollModifier = (wave) => {
      if (Math.random() > WAVE_CONFIG.modifierChance) return null;
      const pool = isBossW(wave) ? BOSS_WAVE_MODIFIER_POOL : NORMAL_WAVE_MODIFIER_POOL;
      if (!pool.length) return null;
      return pick(pool);
    };

    const startWave = (w) => {
      clearWaveEffects();
      g.wave = w;
      g.wavePhase = 'combat';
      g.waveTime = WAVE_CONFIG.waveDuration;
      g.burstSafety = 0;
      collected.farthestWave = Math.max(collected.farthestWave, w);
      // stage twist (2026-11-26): fresh each wave; the graduation stage takes a different one every wave
      g.twistT = 0;
      if (stage.twist === 'chaos') g.timeUpStacks = 0;
      g.vines = [];
      if (twistNow() === 'vines') {
        for (let i = 0; i < 4; i++) { const a = Math.random() * Math.PI * 2, r = rand(160, 460); g.vines.push({ x: g.player.x + Math.cos(a) * r, y: g.player.y + Math.sin(a) * r, r: rand(70, 100) }); }
      }
      if (endless && (w - 1) % 5 === 0) {   // every 5 waves the monsters and the next boss come from another stage
        g.endStage = pick(ENDLESS_POOL());
        if (w > 1) addText(g.player.x, g.player.y - 80, `🌀 ${g.endStage.name}`, g.endStage.accent || '#fbbf24', { size: 18, life: 2 });
      }
      if (stage.id >= 11 && (w === midW || isBossW(w))) g.pendingReward = w;
      if (stage.twist && stage.twist !== 'none' && (stage.twist === 'chaos' || w === 1)) addText(g.player.x, g.player.y - 60, TWIST_TEXT[twistNow()] || '', stage.accent);
      R?.wave?.(w);
      const pw = g.player;
      if (pw.passiveId === 'grow') pw.growMult = 0.8 + 0.05 * (w - 1);
      if (pw.passiveId === 'china' && w > 1) {   // «كله صيني»: one stat breaks every wave
        const k = pick(['damage', 'attackSpeed', 'speed', 'maxHp', 'critChance']);
        pw[k] *= 0.8; if (k === 'maxHp') pw.hp = Math.min(pw.hp, pw.maxHp); pw.broken = (pw.broken || 0) + 1;
        addText(pw.x, pw.y - 70, 'انكسرت: ' + ({ damage: 'الضرر', attackSpeed: 'سرعة الهجوم', speed: 'السرعة', maxHp: 'الصحة', critChance: 'الحرجة' })[k] + ' 🏮', '#f87171');
      }
      pw.hitThisWave = false;
      g.mod = rollModifier(w);
      if (g.mod) {
        if (!collected.encounteredModifiers.includes(g.mod)) collected.encounteredModifiers.push(g.mod);
        if (g.mod === 'frozen_age') {
          g.frostZones = Array.from({ length: 3 }, () => { const z = {}; relocateZone(z); return z; });
        } else if (g.mod === 'poison_age') {
          g.poisonZones = Array.from({ length: 3 }, () => { const z = {}; relocateZone(z); return z; });
        } else if (g.mod === 'wonder_age') {
          for (let i = 0; i < 8; i++) placeChest(30); // many chests for 30s
        } else if (g.mod === 'copycat_age') {
          // 1v1 duel: clear the field, then the mirror arrives
          for (const e of [...g.enemies]) if (!e.isBoss) spawnParticles(e.x, e.y, e.color, 8, 160);
          g.enemies = g.enemies.filter(e => e.isBoss);
          spawnCopycat();
        }
      }
      setAnnounce(isLowPower() ? null : { n: Math.random(), w, mod: g.mod ? getModifier(g.mod) : null, boss: isBossW(w) ? getBoss((g.endStage || stage).bossId) : null });
      if (snd()) audio.wave();
      // wave 10: the boss arrives with the accumulated wave boosts (+ its own modifier)
      if (isBossW(w)) {
        g.bossSpawned = true;
        g.enemies = g.enemies.filter(e => e.isBoss);
        spawnEnemy(true, modActive('elate_age'));
        const escort = Math.min(4, MAX_MONSTERS - g.enemies.length);
        for (let i = 0; i < escort; i++) spawnEnemy(false, modActive('elate_age'));
        g.bossSpawnTimer = 15;
        g.shake = Math.max(g.shake, 16);
        if (snd()) audio.boss();
      }
    };

    const startPrep = () => {
      // wave completed -> Fun-page achievement tracking
      inventoryService.trackAction('mega_waves_total', 1);
      inventoryService.trackAction('mega_wave_complete', 1, true);
      // seconds to ready up and gather collectables — no spawns
      g.waveExpired = false;
      if (g.copycat && !g.copycat.dead) {
        const idx = g.enemies.indexOf(g.copycat);
        if (idx >= 0) { spawnParticles(g.copycat.x, g.copycat.y, '#fbbf24', 18, 240); g.enemies.splice(idx, 1); }
        g.copycat = null;
      }
      // pharma legend passive: upgrade one random tube per completed wave
      if (g.player.passiveId === 'tube_upgrade_per_wave' && collected.tubes.length) {
        const order = ['common', 'uncommon', 'rare', 'unique', 'legendary'];
        const idx = Math.floor(Math.random() * collected.tubes.length);
        const cur = order.indexOf(collected.tubes[idx]);
        if (cur >= 0 && cur < order.length - 1) {
          collected.tubes[idx] = order[cur + 1];
          addText(g.player.x, g.player.y - 40, 'ترقية أنبوب!', '#fbbf24');
        }
      }
      if (g.player.passiveId === 'library' && !g.player.hitThisWave) { g.player.libBonus = (g.player.libBonus || 0) + 0.02; addText(g.player.x, g.player.y - 50, `📚 +${Math.round(g.player.libBonus * 100)}% ضرر`, '#a78bfa'); }
      g.wavePhase = 'prep';
      g.waveTime = WAVE_CONFIG.prepDuration;
      if (snd()) audio.wave();
      R?.prep?.();
    };

    const spawnBossWave = () => {
      // wave 10 is now spawned inside startWave(10); kept as a no-op alias for safety
      startWave(endless ? g.wave + 1 : TOTAL);
    };

    const finishStage = (cleared) => {
      if (g.finished) return;
      g.finished = true;
      cancelAnimationFrame(rafId);
      if (cleared) {
        R?.clear?.();
        if (g.player.passiveId === 'china' && (g.player.broken || 0) >= 3) inventoryService.trackAction('mega_china_survived', 1, true);
        // boss wave completed -> Fun-page achievement tracking
        inventoryService.trackAction('mega_waves_total', 1);
        inventoryService.trackAction('mega_wave_complete', 1, true);
      }
      onResultRef.current({
        cleared,
        coinsEarned: collected.coins,
        capsules: collected.capsules,
        boons: collected.boons,
        tubes: collected.tubes,
        killedMonsters: collected.killedMonsters,
        killedBoss: collected.killedBoss,
        charId: characterId,
        weaponId,
        stageId,
        mode, dailyKey,
        farthestWave: collected.farthestWave,
        encounteredModifiers: collected.encounteredModifiers,
        gainedUpgrades: g.gainedUpgrades.map(u => u.id),
        masteryGained: g.masteryLevels || 0,
        killCounts: collected.killCounts || {},
      });
    };

    // ---- game state ----
    const g = {
      player: makePlayer(char, weapon, equippedBoons, activeBuffs || {}, masteryLevel),
      enemies: [], projectiles: [], enemyProjectiles: [], gems: [], particles: [], texts: [], zones: [], rings: [], delayedBlasts: [], dead: [],
      chests: [], barrels: [], obstacles: [], webs: [],
      cam: { x: 0, y: 0 },
      gainedUpgrades: [], tempEffects: [],
      time: 0, kills: 0,
      // wave system state
      wave: 1, wavePhase: 'combat', waveTime: WAVE_CONFIG.waveDuration, burstSafety: 0,
      mod: null, frostZones: [], poisonZones: [], meteors: [], thunders: [], waveExpired: false,
      twistT: 0, timeUpStacks: 0, vines: [], glitch: 0, smurfs: null, earlyUsed: false,
      agonyState: { active: false, timer: 5 }, meteorTimer: 0, thunderTimer: 0, copycat: null, coinsAgeTimer: 0,
      zaWarudoTimer: 0, riotBombs: [],
      spawnTimer: 1.2, bossSpawned: false, bossDead: false, roamTimer: 0, bossSpawnTimer: 0,
      shake: 0, width: window.innerWidth, height: window.innerHeight,
      keys: {}, joy: { active: false, baseX: 0, baseY: 0, dx: 0, dy: 0 },
      last: 0, over: false, finished: false, pendingLevel: false, hudTimer: 0,
      masteryXp: 0, masteryLevels: 0,
      chestSpawnTimer: rand(12, 20),
    };
    placeObstacles();
    placeChest(); placeBarrel(); placeBarrel();
    // snap camera to the player so the character is centered from the very first frame
    g.cam.x = g.player.x; g.cam.y = g.player.y;
    g.collected = collected;
    const ruleApi = {
      g, stage, addText, addDmg, particles: spawnParticles, temp: (...a) => addTempEffect(...a),
      kill: (e) => { const i = g.enemies.indexOf(e); if (i >= 0) handleEnemyDeath(e, i); },
      spawnMonster,
      hazard: (n) => { const p = g.player; if (n <= 0 || g.bossDead) return; p.hp -= n; g.hazAcc = (g.hazAcc || 0) + n; if (g.hazAcc >= 3) { addText(p.x, p.y - p.r, '-' + Math.round(g.hazAcc), '#f87171', { size: 14 }); g.hazAcc = 0; } },
      item: (rk, emoji, color, x, y, life = 20, extra = {}) => g.gems.push({ type: 'rule', rk, emoji, color, x, y, r: 13, life, ...extra }),
      near: (a, b) => { const an = Math.random() * Math.PI * 2, r = rand(a, b); return { x: g.player.x + Math.cos(an) * r, y: g.player.y + Math.sin(an) * r }; },
      endWave: () => {
        if (g.bossSpawned || g.wavePhase === 'prep') return;
        for (const e of [...g.enemies]) if (!e.isBoss) spawnParticles(e.x, e.y, e.color, 8, 160);
        g.enemies = g.enemies.filter(e => e.isBoss);
        startPrep();
      },
      ask: (title, sub, options) => { g.pendingAsk = { title, sub, options }; },
      track: (t, n = 1, abs = false) => inventoryService.trackAction(t, n, abs),
    };
    R = makeRule(stage.twist, ruleApi);
    if (twist2) R = combineRules(R, makeRule(twist2, ruleApi));   // «تحدي اليوم»: a second rule on top
    // «تركيبة» (2026-12-19): the character with its own weapon
    const combo = comboOf(characterId, weaponId);
    if (combo) {
      applyCombo(g.player, combo);
      addText(g.player.x, g.player.y - 70, `تركيبة! ${combo.name} (${combo.desc})`, '#fbbf24', { size: 17, life: 3 });
      inventoryService.trackAction('mega_combo_played', 1);
    }
    if (window.__mdTest) window.__mdG = g;   // test hook (scripts only)
    if (activeBuffs?.adrenaline) g.tempEffects.push({ icon: '⚡', name: 'أدرينالين', color: '#ef4444', time: 999, maxTime: 999, permanent: true });
    if (activeBuffs?.sedative) g.tempEffects.push({ icon: '🧊', name: 'مسكّن', color: '#06b6d4', time: 999, maxTime: 999, permanent: true });
    gameRef.current = g;
    startWave(1); // every stage run starts from wave 1

    // ---- resize ----
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth, h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.width = w; g.height = h;
    };
    resize();

    // ---- modifier per-frame update ----
    const updateModifiers = (dt) => {
      const p = g.player;
      // frozen age / poison age zones: live 10s, 1s hidden cooldown, then relocate
      for (const z of g.frostZones) {
        if (z.cd > 0) { z.cd -= dt; if (z.cd <= 0) relocateZone(z); continue; }
        z.life -= dt;
        if (z.life <= 0) { z.cd = 1; continue; }
      }
      for (const z of g.poisonZones) {
        if (z.cd > 0) { z.cd -= dt; if (z.cd <= 0) relocateZone(z); continue; }
        z.life -= dt;
        if (z.life <= 0) { z.cd = 1; continue; }
        z.tick = (z.tick || 0) + dt;
        if (z.tick >= 0.5) {
          z.tick = 0;
          for (const e of g.enemies) {
            if (dist2(z.x, z.y, e.x, e.y) < z.r * z.r) {
              e.hp -= p.damage * 0.25; e.hitFlash = 0.1;
              addDmg(e.x, e.y - e.r, Math.round(p.damage * 0.25), '#84cc16', { size: 15, glow: true });
              if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
            }
          }
          if (p.invuln <= 0 && !p.immuneHazards && dist2(z.x, z.y, p.x, p.y) < z.r * z.r) {
            let pdmg = p.vulnerableHazards ? 2.6 : 2;
            p.hp -= pdmg; addText(p.x, p.y - p.r, '-' + Math.round(pdmg), '#84cc16');
          }
        }
      }
      // fire age: meteors warn 1.5s then explode, every 8s
      if (modActive('fire_age')) {
        g.meteorTimer -= dt;
        if (g.meteorTimer <= 0) {
          g.meteorTimer = 8;
          const count = 1 + (Math.random() < 0.4 ? 1 : 0);
          for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const r = rand(80, 500);
            g.meteors.push({ x: p.x + Math.cos(ang) * r, y: p.y + Math.sin(ang) * r, r: rand(70, 110), warn: 1.5 });
          }
        }
      }
      for (let i = g.meteors.length - 1; i >= 0; i--) {
        const m = g.meteors[i];
        m.warn -= dt;
        if (m.warn <= 0) {
          spawnParticles(m.x, m.y, '#f97316', 26, 300);
          g.shake = Math.max(g.shake, 10);
          if (snd()) audio.boom();
          for (const e of g.enemies) {
            if (dist2(m.x, m.y, e.x, e.y) < m.r * m.r) {
              e.hp -= p.damage * 4; e.hitFlash = 0.15;
              addDmg(e.x, e.y - e.r, Math.round(p.damage * 4), '#f97316', { size: 18, glow: true, pop: 0.2 });
              if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
            }
          }
          if (dist2(m.x, m.y, p.x, p.y) < m.r * m.r) damagePlayer(12, true);
          g.meteors.splice(i, 1);
        }
      }
      // thunder age: multiple strikes, 1s warning, every 4s
      if (modActive('thunder_age')) {
        g.thunderTimer -= dt;
        if (g.thunderTimer <= 0) {
          g.thunderTimer = 4;
          for (let i = 0; i < 3; i++) {
            const ang = Math.random() * Math.PI * 2;
            const r = rand(60, 420);
            g.thunders.push({ x: p.x + Math.cos(ang) * r, y: p.y + Math.sin(ang) * r, r: 60, warn: 1 });
          }
        }
      }
      for (let i = g.thunders.length - 1; i >= 0; i--) {
        const t = g.thunders[i];
        t.warn -= dt;
        if (t.warn <= 0) {
          spawnParticles(t.x, t.y, '#facc15', 16, 320);
          g.shake = Math.max(g.shake, 6);
          if (snd()) audio.zap();
          for (const e of g.enemies) {
            if (dist2(t.x, t.y, e.x, e.y) < t.r * t.r) {
              e.hp -= p.damage * 2; e.hitFlash = 0.15;
              addDmg(e.x, e.y - e.r, Math.round(p.damage * 2), '#facc15', { size: 17, glow: true });
              if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
            }
          }
          if (dist2(t.x, t.y, p.x, p.y) < t.r * t.r) damagePlayer(8, true);
          g.thunders.splice(i, 1);
        }
      }
      // age of agony: +20% monster speed 5s, then 15s cooldown, repeating
      if (modActive('agony_age')) {
        g.agonyState.timer -= dt;
        if (g.agonyState.active && g.agonyState.timer <= 0) {
          g.agonyState.active = false; g.agonyState.timer = 15;
        } else if (!g.agonyState.active && g.agonyState.timer <= 0) {
          g.agonyState.active = true; g.agonyState.timer = 5;
          addText(p.x, p.y - 40, 'عصر الألم! سرعة الوحوش!', '#ef4444');
        }
      }
      // age of coins: coins rain across the map while monsters keep attacking
      if (modActive('coins_age')) {
        g.coinsAgeTimer -= dt;
        if (g.coinsAgeTimer <= 0) {
          g.coinsAgeTimer = 0.45;
          const ang = Math.random() * Math.PI * 2;
          const r = rand(60, 520);
          g.gems.push({ x: p.x + Math.cos(ang) * r, y: p.y + Math.sin(ang) * r, value: rand(1, 4) | 0, r: 8, type: 'coin', emoji: '🪙', color: '#fbbf24' });
        }
      }
    };

    // ---- stage twists (stages 11–20, 2026-11-26) ----
    const updateTwist = (dt) => {
      const tw = twistNow();
      if (g.glitch > 0) g.glitch -= dt;
      if (tw === 'none' || g.wavePhase !== 'combat' || g.bossDead) return;
      const p = g.player;
      g.twistT += dt;
      if (tw === 'time_up' && g.twistT >= 45) {
        g.twistT = 0;
        if (g.timeUpStacks < 4) {
          g.timeUpStacks++;
          addText(p.x, p.y - 60, 'الوقت انتهى! الوحوش أسرع ⏰', '#f59e0b');
          g.shake = Math.max(g.shake, 8);
        }
      } else if (tw === 'vines' && g.twistT >= 15 && g.vines.length) {
        g.twistT = 0;   // one patch grows again near you
        const v = g.vines[Math.floor(Math.random() * g.vines.length)];
        const a = Math.random() * Math.PI * 2, r = rand(140, 380);
        v.x = p.x + Math.cos(a) * r; v.y = p.y + Math.sin(a) * r;
      } else if (tw === 'food' && g.twistT >= 16) {
        g.twistT = 0;
        const a = Math.random() * Math.PI * 2, r = rand(180, 340);
        g.gems.push({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, r: 13, type: 'loot', life: 20, lootType: 'food', emoji: pick(['🍕', '🍩', '🥙', '🧁']), color: '#f59e0b' });
      } else if (tw === 'lag' && g.twistT >= 11) {
        g.twistT = 0;
        for (const e of g.enemies) { if (e.isBoss || e.dead) continue; const a = Math.random() * Math.PI * 2, r = rand(70, 120); e.x += Math.cos(a) * r; e.y += Math.sin(a) * r; }
        g.glitch = 0.4; g.shake = Math.max(g.shake, 8);
        addText(p.x, p.y - 60, 'لاغ! 📶', '#38bdf8');
      }
    };

    // ---- boss moves (bosses 11–20) ----
    const bossSkill = (e, d, dt) => {
      const p = g.player, sk = e.skill;
      if ((sk === 'enrage' || sk === 'all') && !e.enraged && e.hp < e.maxHp * 0.35) {
        e.enraged = true; e.speed *= 1.45; e.dmg *= 1.25;
        addText(e.x, e.y - e.r - 22, e.skillName, e.color);
        spawnParticles(e.x, e.y, e.color, 30, 300);
        g.shake = Math.max(g.shake, 12);
      }
      e.skillTimer = (e.skillTimer === undefined ? 5 : e.skillTimer) - dt;
      if (e.skillTimer > 0) return;
      if (sk === 'queue' || sk === 'gang' || sk === 'all') {
        e.skillTimer = sk === 'gang' ? 9 : 6;
        for (let i = 0; i < 2; i++) spawnEnemy(false, sk === 'gang');
        addText(e.x, e.y - e.r - 22, e.skillName, e.color);
      } else if (sk === 'silence') {
        e.skillTimer = 9;
        if (d < 520) { p.silenced = 4; addText(p.x, p.y - 44, e.skillName + ' 🤐', e.color); addTempEffect('🤐', 'مسكّت', '#a78bfa', 4); }
      } else if (sk === 'kick') {
        e.skillTimer = 8;
        if (d < 420) {
          const a = Math.atan2(p.y - e.y, p.x - e.x);
          p.x += Math.cos(a) * 420; p.y += Math.sin(a) * 420;
          damagePlayer(e.dmg * 0.4);
          addText(p.x, p.y - 44, e.skillName + ' 🚫', e.color);
          g.shake = Math.max(g.shake, 14);
        }
      } else e.skillTimer = 99;
    };

    // ---- update ----
    const update = (dt) => {
      const p = g.player;
      g.time += dt;
      if (g.zaWarudoTimer > 0) g.zaWarudoTimer -= dt;
      // riot suppressor bombs
      for (let i = g.riotBombs.length - 1; i >= 0; i--) {
        const b = g.riotBombs[i];
        b.warn -= dt;
        if (b.warn <= 0) {
          spawnParticles(b.x, b.y, '#ef4444', 28, 300);
          g.shake = Math.max(g.shake, 10);
          if (snd()) audio.boom();
          for (const e of g.enemies) {
            if (dist2(b.x, b.y, e.x, e.y) < b.r * b.r) {
              e.hp -= p.damage * 3; e.hitFlash = 0.15;
              if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
            }
          }
          if (dist2(b.x, b.y, p.x, p.y) < b.r * b.r) damagePlayer(20, false);
          g.riotBombs.splice(i, 1);
        }
      }

      // ===== wave scheduling =====
      if (!g.bossSpawned) {
        if (g.wavePhase === 'combat') {
          g.waveTime -= dt;
          if (g.waveTime <= 0) {
            if (g.enemies.length > 0) g.waveExpired = true;
            if (modActive('copycat_age')) {
              startPrep(); // duel wave: no burst
            } else {
              // unleash a strong wave of monsters, then prep once they fall
              const count = Math.min(
                MAX_MONSTERS - g.enemies.length,
                Math.round(rand(WAVE_CONFIG.strongBurstMin, WAVE_CONFIG.strongBurstMax))
              );
              for (let i = 0; i < count; i++) spawnEnemy(false, modActive('elate_age') || Math.random() < WAVE_CONFIG.strongEliteChance);
              g.wavePhase = 'burst';
              g.burstSafety = 60;
              g.shake = Math.max(g.shake, 10);
              if (snd()) audio.boss();
            }
          }
        } else if (g.wavePhase === 'burst') {
          g.burstSafety -= dt;
          if (g.enemies.length === 0 || g.burstSafety <= 0) {
            // safety: remaining monsters retreat
            for (const e of [...g.enemies]) if (!e.isBoss) spawnParticles(e.x, e.y, e.color, 8, 160);
            g.enemies = g.enemies.filter(e => e.isBoss);
            startPrep();
          }
        } else if (g.wavePhase === 'prep') {
          g.waveTime -= dt;
          if (g.waveTime <= 0) {
            // unclaimed pending tubes are discarded once the next wave begins
            if (collected.pendingTubes.length) collected.pendingTubes = [];
            if (g.wave + 1 > TOTAL) {
              spawnBossWave(); // wave 10: boss with accumulated boosts
            } else {
              startWave(g.wave + 1);
            }
          }
        }
      }
      // copycat duel ended early -> straight to prep
      if (modActive('copycat_age') && g.wavePhase === 'combat' && (!g.copycat || g.copycat.dead)) {
        startPrep();
      }

      // input
      let ix = 0, iy = 0;
      if (g.keys['arrowleft'] || g.keys['a']) ix -= 1;
      if (g.keys['arrowright'] || g.keys['d']) ix += 1;
      if (g.keys['arrowup'] || g.keys['w']) iy -= 1;
      if (g.keys['arrowdown'] || g.keys['s']) iy += 1;
      if (g.joy.active) { ix = g.joy.dx; iy = g.joy.dy; }
      if (R?.input) [ix, iy] = R.input(ix, iy);
      const il = Math.hypot(ix, iy);
      if (il > 1) { ix /= il; iy /= il; }
      if (il > 0.05) p.face = Math.atan2(iy, ix);
      const abilityMult = p.abilityActive > 0 ? (p.speedMult || 1) : 1;
      const frostSlow = insideAnyZone(p.x, p.y, g.frostZones) ? 0.6 : 1; // frozen age: -40%
      const webSlow = (g.webs && g.webs.some(w => dist2(p.x, p.y, w.x, w.y) < w.r * w.r)) ? 0.5 : 1;
      const vineSlow = (g.vines && g.vines.some(v => dist2(p.x, p.y, v.x, v.y) < v.r * v.r)) ? 0.65 : 1; // botany lab grass
      let speedMult = abilityMult * playerSpeedMult() * (p.passiveId === 'jamed' ? 1 : frostSlow * webSlow * vineSlow);
      if (p.foodSlow > 0 && p.passiveId !== 'jamed') speedMult *= 0.75;
      if (R?.pspeed) speedMult *= R.pspeed();
      if (p.passiveId === 'prep_sprint' && g.wavePhase === 'prep') speedMult *= 1.30;
      if (p.passiveId === 'hp_conditional' && p.hp >= p.maxHp * 0.999) speedMult *= 0.80;
      if (p.passiveId === 'ability_speed_penalty' && p.abilityActive > 0) speedMult *= 0.60;
      if (p.postAbilityTimer > 0) speedMult *= 0.60;
      if (!R?.move?.(p, ix, iy, p.speed * speedMult, dt)) {
        p.x += ix * p.speed * speedMult * dt;
        p.y += iy * p.speed * speedMult * dt;
      }
      const moving = il > 0.01 || g.joy.active;
      p.stillT = moving ? 0 : (p.stillT || 0) + dt;
      // drawing only: is it walking, which way, and the push back of its last shot
      p.moving = il > 0.05; if (Math.abs(ix) > 0.15) p.side = ix > 0 ? -1 : 1;
      if (p.recoil > 0) p.recoil = Math.max(0, p.recoil - dt * 8);
      // ztaro: dies if stops moving for 1 second (only during active combat)
      if (p.passiveId === 'no_move_death' && !g.bossDead && g.wavePhase !== 'prep') {
        if (il > 0.01 || g.joy.active) p.lastMoveTime = g.time;
        if (g.time - p.lastMoveTime > 1) { p.hp = 0; }
      }

      // obstacle collision (push out)
      for (const ob of g.obstacles) {
        const dx = p.x - ob.x, dy = p.y - ob.y; const d = Math.hypot(dx, dy) || 1;
        const minD = p.r + ob.r;
        if (d < minD) { p.x = ob.x + dx / d * minD; p.y = ob.y + dy / d * minD; }
      }

      // smooth camera follow — locked/centered on the active character
      const camLerp = Math.min(1, dt * 14);
      g.cam.x += (p.x - g.cam.x) * camLerp;
      g.cam.y += (p.y - g.cam.y) * camLerp;

      // regen
      if (p.regen > 0 && p.hp < p.maxHp && !R?.noRegen) {
        p.regenAcc += p.regen * dt;
        if (p.regenAcc >= 1) { const h = Math.floor(p.regenAcc); p.hp = Math.min(p.maxHp, p.hp + h); p.regenAcc -= h; }
      }
      if (p.invuln > 0) p.invuln -= dt;
      if (p.abilityActive > 0) {
        p.abilityActive -= dt;
        if (p.abilityActive <= 0) {
          p.abilityActive = 0;
          p.speedMult = 1; p.shieldMult = 0;
          p.projCountBonus = 0; p.aspeedMult = 1; p.critBonus = 0;
          if (p.derbyActive) { p.derbyActive = false; p.derbyHitSet = null; }
          if (p.passiveId === 'post_ability_debuff') { p.postAbilityTimer = 10; addTempEffect('🐌', 'إرهاق ما بعد', '#a855f7', 10); }
        }
      }
      if (p.postAbilityTimer > 0) p.postAbilityTimer -= dt;
      if (p.foodSlow > 0) p.foodSlow -= dt;
      if (p.silenced > 0) p.silenced -= dt;
      // lecture sleeper: standing still for 2 s heals 4% a second
      if (p.passiveId === 'nap_regen') {
        if (il > 0.01 || g.joy.active) p.napStill = 0; else p.napStill = (p.napStill || 0) + dt;
        if (p.napStill >= 2 && p.hp < p.maxHp) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.04 * dt); if (Math.random() < dt * 2) addText(p.x, p.y - 34, '💤', '#a5b4fc'); }
      }
      // smurfs: three helpers fire with you
      if (g.smurfs) {
        g.smurfs.t -= dt; g.smurfs.fire -= dt;
        if (g.smurfs.fire <= 0 && g.enemies.length) {
          g.smurfs.fire = 0.45;
          for (let k = 0; k < 3; k++) {
            const a = g.time * 2 + k * (Math.PI * 2 / 3), hx = p.x + Math.cos(a) * 46, hy = p.y + Math.sin(a) * 46;
            let tgt = null, td = 520 * 520;
            for (const e of g.enemies) { if (e.dead || e.phased || e.burrowed) continue; const dd = dist2(hx, hy, e.x, e.y); if (dd < td) { td = dd; tgt = e; } }
            if (!tgt) continue;
            const sa = Math.atan2(tgt.y - hy, tgt.x - hx);
            g.projectiles.push({ x: hx, y: hy, vx: Math.cos(sa) * p.projSpeed, vy: Math.sin(sa) * p.projSpeed, dmg: p.damage * 0.45, crit: false, pierce: 0, life: 1.2, r: 5, travel: 0, weaponEffect: null, attackType: p.attackType, icon: '🫐' });
          }
        }
        if (g.smurfs.t <= 0) g.smurfs = null;
      }
      if (p.breakfastActive > 0) { p.breakfastActive -= dt; p.hp = Math.min(p.maxHp, p.hp + 3 * dt); }
      if (p.lifestealActive > 0) p.lifestealActive -= dt;
      if (p.abilityCd > 0) p.abilityCd -= dt;
      // Ball combo: reset after 2s without attacking the target
      if (p.comboTimer > 0) { p.comboTimer -= dt; if (p.comboTimer <= 0) { p.comboTargetId = null; p.comboCount = 0; } }

      // modifiers
      updateModifiers(dt);
      updateTwist(dt);
      R?.update?.(dt, moving);
      if (p.sheepT > 0) p.sheepT -= dt;
      if (g.dealT > 0) g.dealT -= dt;
      // «صوبة»: a burning aura around the duck
      if (p.weaponEffect === 'heater') {
        g.heatT = (g.heatT || 0) + dt;
        if (g.heatT >= 0.5) {
          g.heatT = 0;
          for (const e of [...g.enemies]) {
            if (e.dead || !hittable(e) || dist2(p.x, p.y, e.x, e.y) > 130 * 130) continue;
            sparksAt(g, e);
            const hd = p.damage * 0.35; e.hp -= hd; e.hitFlash = 0.08; addDmg(e.x, e.y - e.r, Math.round(hd), '#f97316', { size: 13 });
            if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
          }
        }
      }
      // «الواتس الذهبي»: every 10 s a golden message hits everything on screen
      if (p.weaponEffect === 'golden_whats' && g.wavePhase !== 'prep') {
        g.whatsT = (g.whatsT ?? 6) - dt;
        if (g.whatsT <= 0 && g.enemies.length) {
          g.whatsT = 10;
          const hw = g.width / 2 + 40, hh = g.height / 2 + 40;
          for (const e of [...g.enemies]) {
            if (e.dead || !hittable(e) || Math.abs(e.x - p.x) > hw || Math.abs(e.y - p.y) > hh) continue;
            const wd = p.damage * (e.isBoss ? 1.5 : 3); e.hp -= wd; e.hitFlash = 0.15;
            addDmg(e.x, e.y - e.r, '📲' + Math.round(wd), '#facc15', { size: 18, glow: true });
            if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
          }
          ring(g, p.x, p.y, Math.hypot(hw, hh), '#facc15', 0.6);
          g.glow = 0.4; addText(p.x, p.y - 50, 'رسالة ذهبية 📲', '#facc15', { size: 20, glow: true });
          if (snd()) audio.zap();
        }
      }
      if (g.glow > 0) g.glow -= dt;

      // firing
      p.fireTimer -= dt;
      if (p.fireTimer <= 0 && !R?.noFire?.() && (g.enemies.length > 0 || g.chests.length > 0 || g.barrels.length > 0 || R?.extraTarget?.())) fireWeapon();

      // spawning — only during combat (and the boss fight), never in prep
      if (!g.bossSpawned && g.wavePhase === 'combat' && g.mod !== 'copycat_age' && g.zaWarudoTimer <= 0) {
        g.spawnTimer -= dt;
        const spawnInterval = Math.max(0.35, 1.3 - g.time / 55);
        if (g.spawnTimer <= 0) {
          const burst = 1 + Math.floor(g.time / 35);
          for (let i = 0; i < burst; i++) spawnEnemy(false, modActive('elate_age'));
          g.spawnTimer = spawnInterval;
        }
      }

      // projectiles
      for (let i = g.projectiles.length - 1; i >= 0; i--) {
        const pr = g.projectiles[i];
        pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt; pr.travel += dt;
        let removed = pr.life <= 0;
        // Peashooter: split the original shot into two after a delay (no recursive split)
        if (!removed && pr.split && !pr.didSplit) {
          pr.splitDelay -= dt;
          if (pr.splitDelay <= 0) {
            pr.didSplit = true;
            const sa = Math.atan2(pr.vy, pr.vx);
            for (const off of [-0.35, 0.35]) {
              const a = sa + off;
              g.projectiles.push({ x: pr.x, y: pr.y, vx: Math.cos(a) * p.projSpeed, vy: Math.sin(a) * p.projSpeed, dmg: pr.splitDmg, crit: pr.crit, pierce: 0, life: 1.2, r: 6, travel: 0, weaponEffect: 'split_shot', attackType: p.attackType, split: false, didSplit: true });
            }
            removed = true;
          }
        }
        if (!removed && pr.armT > 0) pr.armT -= dt;
        else if (!removed && R?.blockShot?.(pr)) removed = true;
        if (!removed && !(pr.armT > 0)) {
          for (let j = g.enemies.length - 1; j >= 0; j--) {
            const e = g.enemies[j];
            if (e.phased || e.burrowed || e.dead || !hittable(e)) continue;
            if (pr.hitOnce && pr.hitOnce.has(e)) continue;
            if (pr.noHit === e) continue;
            if (dist2(pr.x, pr.y, e.x, e.y) < (e.r + pr.r) * (e.r + pr.r)) {
              // shield-type: frontal arc blocks projectiles from the player's side
              if (e.behavior === 'shield') {
                const dotF = (pr.x - e.x) * (p.x - e.x) + (pr.y - e.y) * (p.y - e.y);
                if (dotF > 0) { spawnParticles(pr.x, pr.y, '#94a3b8', 5, 140); addDmg(e.x, e.y - e.r - 6, 'صد!', '#94a3b8', { size: 13 }); if (pr.pierce > 0) { pr.pierce -= 1; } else { removed = true; } break; }
              }
              // Hurricane: each enemy is hit at most once per projectile pass
              if (pr.weaponEffect === 'pierce_slow') {
                if (!pr.hitEnemies) pr.hitEnemies = new Set();
                if (pr.hitEnemies.has(e)) continue;
                pr.hitEnemies.add(e);
              }
              let dmg = pr.dmg;
              if (pr.attackType === 'chicken_wings') {
                const distRatio = clamp(pr.travel / 1.0, 0, 0.5);
                dmg *= (1 + distRatio);
              }
              // Ball: consecutive hits on the same target stack +5% damage (resets after 2s)
              if (pr.weaponEffect === 'combo_stack') {
                if (p.comboTargetId === e.id && p.comboTimer > 0) {
                  p.comboCount++;
                } else {
                  p.comboTargetId = e.id;
                  p.comboCount = 0;
                }
                p.comboTimer = 2.0;
                dmg *= (1 + 0.05 * p.comboCount);
              }
              if (pr.weaponEffect === 'range_dmg') dmg *= 1 + Math.min(1, pr.travel / 0.9);   // zoom: farther = stronger
              if (e.marked > 0) dmg *= 1.25;                                                  // scanner / leak: marked
              if (p.passiveId === 'front' || p.passiveId === 'back') {   // «اول صف» / «سكان اخر القاعة»
                const ed = Math.hypot(e.x - p.x, e.y - p.y);
                if (p.passiveId === 'front') dmg *= ed < 180 ? 1.3 : 0.85; else if (ed > 300) dmg *= 1.35;
              }
              if (R?.hitMult) dmg *= R.hitMult(e, pr);
              e.hp -= dmg; e.hitFlash = 0.12;
              if (pr.crit) { spawnParticles(pr.x, pr.y, '#fbbf24', 10, 200); g.rings.push({ x: e.x, y: e.y, r: 0, maxR: e.r + 14, life: 0.35, maxLife: 0.35, color: '#fbbf24' }); addDmg(e.x, e.y - e.r, '⚡' + Math.round(dmg), '#fbbf24', { size: 24, glow: true, pop: 0.25 }); }
              else { spawnParticles(pr.x, pr.y, e.color, 4, 120); addDmg(e.x, e.y - e.r, Math.round(dmg), '#ffffff', { size: 16 }); }
              if (snd()) audio.hit();
              if (p.lifestealActive > 0 || p.lifesteal > 0) { p.hp = Math.min(p.maxHp, p.hp + (p.lifestealActive > 0 ? 3 : 0) + dmg * (p.lifesteal || 0)); }
              // weapon effects
              if (pr.weaponEffect === 'aoe_on_hit') {
                for (const e2 of g.enemies) {
                  if (e2 !== e && dist2(pr.x, pr.y, e2.x, e2.y) < 60 * 60) {
                    e2.hp -= dmg * 0.5; e2.hitFlash = 0.1;
                    addDmg(e2.x, e2.y - e2.r, Math.round(dmg * 0.5), '#06b6d4', { size: 15, glow: true });
                  }
                }
                spawnParticles(pr.x, pr.y, '#06b6d4', 10, 160);
                g.rings.push({ x: pr.x, y: pr.y, r: 0, maxR: 60, life: 0.4, maxLife: 0.4, color: '#06b6d4' });
              } else if (pr.weaponEffect === 'slow_pierce') {
                e.slowTimer = 2.0; e.slowMult = 0.70;
              } else if (pr.weaponEffect === 'slow_20') {
                e.slowTimer = 2.0; e.slowMult = 0.80;
              } else if (pr.weaponEffect === 'pierce_slow') {
                e.slowTimer = 2.0; e.slowMult = 0.85;
              } else if (pr.weaponEffect === 'edge_knockback') {
                if (!e.elite && !e.isBoss) {
                  const kdx = e.x - p.x, kdy = e.y - p.y; const kd = Math.hypot(kdx, kdy) || 1;
                  e.x += kdx / kd * 600; e.y += kdy / kd * 600;
                  e.slowTimer = 3.0; e.slowMult = 0.30;
                }
              } else if (pr.weaponEffect === 'bounce') {
                if (!pr.bounced) {
                  let nearest = null, nd = Infinity;
                  for (const e2 of g.enemies) {
                    if (e2 === e || e2.dead) continue;
                    const dd = dist2(pr.x, pr.y, e2.x, e2.y);
                    if (dd < nd && dd < 420 * 420) { nd = dd; nearest = e2; }
                  }
                  if (nearest) {
                    const ba = Math.atan2(nearest.y - pr.y, nearest.x - pr.x);
                    g.projectiles.push({ x: pr.x, y: pr.y, vx: Math.cos(ba) * p.projSpeed, vy: Math.sin(ba) * p.projSpeed, dmg: dmg * 0.3, crit: false, pierce: 0, life: 1.0, r: 6, travel: 0, arc: Math.sqrt(nd) / p.projSpeed, weaponEffect: 'bounce', attackType: p.attackType, split: false, didSplit: true, bounced: true });
                  }
                }
              } else if (pr.weaponEffect === 'zone_dmg') {
                if (!g.zones.find(z => z.targetId === e.id)) {
                  g.zones.push({ x: e.x, y: e.y, r: 50, life: 1.5, max: 1.5, dmg: p.damage * 0.10, tick: 0, targetId: e.id });
                }
              } else if (pr.weaponEffect === 'knockback_pierce') {
                const kdx = e.x - p.x, kdy = e.y - p.y; const kd = Math.hypot(kdx, kdy) || 1;
                e.x += kdx / kd * 40; e.y += kdy / kd * 40;
              } else if (pr.weaponEffect === 'mark') {
                if (!(e.marked > 0)) addDmg(e.x, e.y - e.r - 12, '🎯', '#f43f5e', { size: 14 });
                e.marked = 4;
              } else if (pr.weaponEffect === 'freeze_chance') {
                if (Math.random() < 0.15) { e.frozen = Math.max(e.frozen || 0, e.isBoss ? 0.4 : 1); addDmg(e.x, e.y - e.r - 12, '❄️', '#7dd3fc', { size: 14 }); }
              } else if (pr.weaponEffect === 'poison_stack' || pr.weaponEffect === 'chroma_poison') {
                e.poisonStacks = Math.min(5, (e.poisonStacks || 0) + 1); e.poisonTimer = 3; e.poisonDps = p.damage * 0.08;
              } else if (pr.weaponEffect === 'chroma_burn') {
                e.burnTimer = 2; e.burnDps = p.damage * 0.15;
              } else if (pr.weaponEffect === 'chroma_slow') {
                e.slowTimer = 2.0; e.slowMult = 0.60;
              } else if (pr.weaponEffect === 'vacuum') {
                for (const e2 of g.enemies) {
                  if (e2 === e || e2.isBoss || e2.dead) continue;
                  const vd2 = dist2(pr.x, pr.y, e2.x, e2.y);
                  if (vd2 < 170 * 170) { e2.x += (pr.x - e2.x) * 0.45; e2.y += (pr.y - e2.y) * 0.45; }
                }
                g.rings.push({ x: pr.x, y: pr.y, r: 170, maxR: 20, life: 0.3, maxLife: 0.3, color: '#38bdf8' });
              } else if (pr.weaponEffect === 'chroma') {
                const ba = Math.atan2(pr.vy, pr.vx);
                [['chroma_burn', '🔴', -0.5], ['chroma_slow', '🔵', 0], ['chroma_poison', '🟢', 0.5]].forEach(([fx, ic, off]) => {
                  const a = ba + off;
                  g.projectiles.push({ x: pr.x, y: pr.y, vx: Math.cos(a) * p.projSpeed * 0.8, vy: Math.sin(a) * p.projSpeed * 0.8, dmg: dmg * 0.35, crit: false, pierce: 0, life: 0.7, r: 5, travel: 0, weaponEffect: fx, attackType: p.attackType, icon: ic, noHit: e });
                });
              }
              weaponHit(pr, e, dmg);
              if (!isPiece(pr)) hitFx(g, weaponId, pr, e, p, SEVEN_ICONS.indexOf(pr.icon));
              R?.onHit?.(pr, e, dmg);
              if (pr.pierce > 0) { pr.pierce -= 1; (pr.hitOnce || (pr.hitOnce = new Set())).add(e); } else { removed = true; }
              if (e.hp <= 0 && !e.dead && g.enemies[j] === e) handleEnemyDeath(e, j);
              if (removed) break;
            }
          }
        }
        // the stage's own target (a ribosome, the source of infection…)
        if (!removed && !(pr.armT > 0) && R?.extraTarget) {
          const xt = R.extraTarget();
          if (xt && xt.hp > 0 && dist2(pr.x, pr.y, xt.x, xt.y) < (xt.r + pr.r) * (xt.r + pr.r)) {
            xt.hp -= pr.dmg; xt.hitFlash = 0.12; addDmg(xt.x, xt.y - xt.r, Math.round(pr.dmg), '#fde68a', { size: 15 });
            spawnParticles(pr.x, pr.y, '#fde68a', 4, 120);
            removed = true;
          }
        }
        // chests (breakable — damage until destroyed)
        if (!removed) {
          for (let ci = g.chests.length - 1; ci >= 0; ci--) {
            const ch = g.chests[ci];
            if (dist2(pr.x, pr.y, ch.x, ch.y) < (ch.r + pr.r) * (ch.r + pr.r)) {
              ch.hp -= pr.dmg; ch.hitFlash = 0.12;
              spawnParticles(pr.x, pr.y, '#fbbf24', 4, 120);
              addText(ch.x, ch.y - ch.r, Math.round(pr.dmg), '#fbbf24');
              if (ch.hp <= 0) breakChest(ch);
              if (pr.pierce > 0) { pr.pierce -= 1; } else { removed = true; }
              break;
            }
          }
        }
        // barrels (start 2s fuse, do not explode instantly)
        if (!removed) {
          for (let bi = g.barrels.length - 1; bi >= 0; bi--) {
            const br = g.barrels[bi];
            if (dist2(pr.x, pr.y, br.x, br.y) < (br.r + pr.r) * (br.r + pr.r)) {
              if (br.fuse <= 0) br.fuse = 2.0;
              if (pr.pierce > 0) { pr.pierce -= 1; } else { removed = true; }
              break;
            }
          }
        }
        if (removed) g.projectiles.splice(i, 1);
      }

      // zones (conical flask)
      for (let i = g.zones.length - 1; i >= 0; i--) {
        const z = g.zones[i];
        z.life -= dt; z.tick += dt;
        if (z.tick >= 0.5) {
          z.tick = 0;
          for (const e of g.enemies) if (dist2(z.x, z.y, e.x, e.y) < z.r * z.r) {
            e.hp -= z.dmg; e.hitFlash = 0.1;
            addDmg(e.x, e.y - e.r, Math.round(z.dmg), '#06b6d4', { size: 15 });
            if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
          }
        }
        if (z.life <= 0) g.zones.splice(i, 1);
      }

      // enemy projectiles (ranged monsters)
      for (let i = g.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = g.enemyProjectiles[i];
        ep.x += ep.vx * dt; ep.y += ep.vy * dt; ep.life -= dt;
        let removed = ep.life <= 0;
        if (!removed && p.invuln <= 0 && dist2(ep.x, ep.y, p.x, p.y) < (p.r + ep.r) * (p.r + ep.r)) {
          damagePlayer(ep.dmg, false, { x: ep.x - ep.vx * 0.05, y: ep.y - ep.vy * 0.05, contact: false }); removed = true;
        }
        if (removed) g.enemyProjectiles.splice(i, 1);
      }

      // status effects from the new weapons (2026-11-26): mark, poison stacks, burn
      for (let i = g.enemies.length - 1; i >= 0; i--) {
        const e = g.enemies[i];
        if (e.marked > 0) e.marked -= dt;
        let dot = 0;
        if (e.poisonTimer > 0) { e.poisonTimer -= dt; dot += e.poisonDps * e.poisonStacks; if (e.poisonTimer <= 0) e.poisonStacks = 0; }
        if (e.burnTimer > 0) { e.burnTimer -= dt; dot += e.burnDps; }
        if (dot > 0) {
          e.hp -= dot * dt;
          e.dotShow = (e.dotShow || 0) + dt;
          if (e.dotShow >= 0.5) { e.dotShow = 0; addDmg(e.x, e.y - e.r, Math.round(dot * 0.5), e.burnTimer > 0 ? '#f97316' : '#84cc16', { size: 14 }); }
          if (e.hp <= 0) handleEnemyDeath(e, i);
        }
      }

      // enemies
      for (const e of g.enemies) {
        if (e.dead) continue;
        const dx = p.x - e.x, dy = p.y - e.y; const d = Math.hypot(dx, dy) || 1;
        if (e.spinT > 0) e.spinT -= dt;
        if (e.shushT > 0) { e.shushT -= dt; e.abilityTimer = Math.max(e.abilityTimer || 0, 0.5); }
        if (R?.frozen?.(e)) { if (e.hitFlash > 0) e.hitFlash -= dt; continue; }
        if (e.isBoss && e.skill && !(e.shushT > 0)) bossSkill(e, d, dt);
        let spd = e.speed * enemySpeedMult(e);
        if (e.frozen > 0) { e.frozen -= dt; if (e.hitFlash > 0) e.hitFlash -= dt; continue; }
        if (e.slowTimer > 0) { spd *= (e.slowMult || 0.7); e.slowTimer -= dt; }
        if (e.behavior === 'ranged') {
          if (d < 220) { e.x -= (dx / d) * spd * dt; e.y -= (dy / d) * spd * dt; }
          else if (d > 300) { e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && d < 460) {
            e.abilityTimer = rand(1.8, 3);
            const ang = Math.atan2(dy, dx);
            g.enemyProjectiles.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 220, vy: Math.sin(ang) * 220, dmg: e.dmg * 0.7 * enemyDamageMult(e) * rangedDmgMult(), life: 2.5, r: 6, color: e.projColor || '#f87171', projEmoji: e.projEmoji || (e.id === 'syringe' ? '💉' : (e.id === 'pill' ? '💊' : '🔴')) });
          }
        } else if (e.behavior === 'sniper') {
          if (d < 320) { e.x -= (dx / d) * spd * dt; e.y -= (dy / d) * spd * dt; }
          else if (d > 420) { e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && d < 700) {
            e.abilityTimer = rand(3, 4.5);
            const ang = Math.atan2(dy, dx);
            g.enemyProjectiles.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520, dmg: e.dmg * 1.6 * enemyDamageMult(e) * rangedDmgMult(), life: 1.6, r: 7, color: e.projColor || '#f87171', projEmoji: e.projEmoji || '➶' });
            if (snd()) audio.zap();
          }
        } else if (e.behavior === 'spread') {
          if (d < 260) { e.x -= (dx / d) * spd * dt; e.y -= (dy / d) * spd * dt; }
          else if (d > 360) { e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && d < 480) {
            e.abilityTimer = rand(2.2, 3.4);
            const base = Math.atan2(dy, dx);
            for (const off of [-0.3, -0.15, 0, 0.15, 0.3]) {
              const a = base + off;
              g.enemyProjectiles.push({ x: e.x, y: e.y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, dmg: e.dmg * 0.5 * enemyDamageMult(e) * rangedDmgMult(), life: 2.2, r: 5, color: e.projColor || '#f87171', projEmoji: e.projEmoji || '•' });
            }
          }
        } else if (e.behavior === 'orbit') {
          const tang = Math.atan2(dy, dx) + Math.PI / 2;
          if (d > 260) { e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt; }
          else if (d < 200) { e.x -= (dx / d) * spd * dt; e.y -= (dy / d) * spd * dt; }
          else { e.x += Math.cos(tang) * spd * dt; e.y += Math.sin(tang) * spd * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && d < 500) {
            e.abilityTimer = rand(1.6, 2.6);
            const ang = Math.atan2(dy, dx);
            g.enemyProjectiles.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260, dmg: e.dmg * 0.7 * enemyDamageMult(e) * rangedDmgMult(), life: 2.4, r: 6, color: e.projColor || '#a855f7', projEmoji: e.projEmoji || '🔮' });
          }
        } else if (e.behavior === 'laser') {
          if (d > 380) { e.x += (dx / d) * spd * 0.5 * dt; e.y += (dy / d) * spd * 0.5 * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && d < 700) {
            e.abilityTimer = rand(3.5, 5);
            const ang = Math.atan2(dy, dx);
            g.enemyProjectiles.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 900, vy: Math.sin(ang) * 900, dmg: e.dmg * 1.4 * enemyDamageMult(e) * rangedDmgMult(), life: 1.0, r: 5, color: e.projColor || '#06b6d4', projEmoji: e.projEmoji || '⟶' });
            if (snd()) audio.zap();
          }
        } else if (e.behavior === 'copycat') {
          // mirrors the player: chases and fires the player's own weapon icon
          if (d > 160) { e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt; }
          else if (d < 110) { e.x -= (dx / d) * spd * 0.6 * dt; e.y -= (dy / d) * spd * 0.6 * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && d < 500) {
            e.abilityTimer = rand(1.0, 1.6);
            const ang = Math.atan2(dy, dx);
            g.enemyProjectiles.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320, dmg: e.dmg, life: 2.5, r: 7, color: '#fbbf24', projEmoji: weaponIcon });
          }
        } else if (e.behavior === 'charge') {
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0) { e.abilityTimer = rand(2.5, 4); e.chargeTime = 0.8; }
          if (e.chargeTime > 0) { e.chargeTime -= dt; e.x += (dx / d) * spd * 2.4 * dt; e.y += (dy / d) * spd * 2.4 * dt; }
          else { e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt; }
        } else if (e.behavior === 'heal') {
          // does NOT chase the player — moves toward the nearest other monster to heal it
          let target = null, td = Infinity;
          for (const e2 of g.enemies) {
            if (e2 === e || e2.behavior === 'heal') continue;
            const dd = dist2(e.x, e.y, e2.x, e2.y);
            if (dd < td) { td = dd; target = e2; }
          }
          if (target && td > 90 * 90) {
            const tdx = target.x - e.x, tdy = target.y - e.y, td2 = Math.hypot(tdx, tdy) || 1;
            e.x += (tdx / td2) * spd * 0.7 * dt;
            e.y += (tdy / td2) * spd * 0.7 * dt;
          } else {
            e.x += (Math.random() - 0.5) * spd * 0.3 * dt;
            e.y += (Math.random() - 0.5) * spd * 0.3 * dt;
          }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0) {
            e.abilityTimer = 5; // cooldown
            e.healPulse = 0.7;
            for (const e2 of g.enemies) {
              if (e2 === e) continue;
              if (dist2(e.x, e.y, e2.x, e2.y) < 150 * 150) {
                e2.hp = Math.min(e2.maxHp, e2.hp + e2.maxHp * 0.15);
                spawnParticles(e2.x, e2.y, '#22c55e', 5, 100);
                addDmg(e2.x, e2.y - e2.r, '+', '#22c55e', { size: 14, glow: true });
              }
            }
            spawnParticles(e.x, e.y, '#22c55e', 14, 170);
          }
          if (e.healPulse > 0) e.healPulse -= dt;
        } else if (e.behavior === 'zigzag') {
          const tang = Math.atan2(dy, dx) + Math.PI / 2;
          const osc = Math.sin(g.time * 6 + (e.phase || 0)) * 0.8;
          e.x += ((dx / d) + Math.cos(tang) * osc) * spd * dt;
          e.y += ((dy / d) + Math.sin(tang) * osc) * spd * dt;
        } else if (e.behavior === 'phase') {
          e.phaseTimer = (e.phaseTimer != null ? e.phaseTimer : 0) - dt;
          if (e.phaseTimer <= 0) { e.phased = !e.phased; e.phaseTimer = e.phased ? 2.2 : 1.6; }
          if (!e.phased) { e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt; }
        } else if (e.behavior === 'teleport') {
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && d > 120) {
            e.abilityTimer = rand(2.5, 4);
            spawnParticles(e.x, e.y, e.color, 12, 180);
            const ta = Math.random() * Math.PI * 2;
            e.x = p.x + Math.cos(ta) * 90; e.y = p.y + Math.sin(ta) * 90;
            spawnParticles(e.x, e.y, e.color, 12, 180);
            if (snd()) audio.zap();
          } else { e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt; }
        } else if (e.behavior === 'summon') {
          if (d > 220) { e.x += (dx / d) * spd * 0.7 * dt; e.y += (dy / d) * spd * 0.7 * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && g.enemies.length < MAX_MONSTERS) {
            e.abilityTimer = rand(5, 7);
            const n = Math.min(2, MAX_MONSTERS - g.enemies.length);
            for (let k = 0; k < n; k++) {
              const a2 = Math.random() * Math.PI * 2;
              g.enemies.push({ id: 'minion', name: 'مينيون', emoji: '🐣', color: e.color, x: e.x + Math.cos(a2) * 30, y: e.y + Math.sin(a2) * 30, hp: e.maxHp * 0.18, maxHp: e.maxHp * 0.18, speed: e.speed * 1.2, dmg: e.dmg * 0.5, r: Math.max(10, e.r * 0.6), xp: 2, behavior: 'melee', hitFlash: 0, slowTimer: 0, frozen: 0, phased: false, burrowed: false, cloned: false, activated: false });
            }
            spawnParticles(e.x, e.y, e.color, 14, 160);
          }
        } else if (e.behavior === 'leech' || e.behavior === 'tank') {
          e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt;
        } else if (e.behavior === 'web') {
          if (d > 180) { e.x += (dx / d) * spd * 0.8 * dt; e.y += (dy / d) * spd * 0.8 * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0) { e.abilityTimer = rand(3, 4.5); g.webs.push({ x: e.x, y: e.y, r: 42, life: 8 }); }
        } else if (e.behavior === 'mimic') {
          if (!e.activated) { if (d < 160) { e.activated = true; spawnParticles(e.x, e.y, e.color, 16, 200); if (snd()) audio.boss(); } }
          else { e.x += (dx / d) * spd * 1.3 * dt; e.y += (dy / d) * spd * 1.3 * dt; }
        } else if (e.behavior === 'shield') {
          e.x += (dx / d) * spd * 0.7 * dt; e.y += (dy / d) * spd * 0.7 * dt;
        } else if (e.behavior === 'stomp') {
          if (d > 140) { e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && d < 200) {
            e.abilityTimer = rand(3, 4.5);
            g.rings.push({ x: e.x, y: e.y, r: 0, maxR: 120, life: 0.5, maxLife: 0.5, color: '#f97316' });
            g.shake = Math.max(g.shake, 8); if (snd()) audio.boom();
            if (d < 120) damagePlayer(e.dmg * 0.8);
          }
        } else if (e.behavior === 'pull') {
          if (d > 260) { e.x += (dx / d) * spd * 0.6 * dt; e.y += (dy / d) * spd * 0.6 * dt; }
          e.abilityTimer -= dt;
          if (e.abilityTimer <= 0 && d < 400) {
            e.abilityTimer = rand(3, 4.5);
            const pd = Math.hypot(p.x - e.x, p.y - e.y) || 1;
            p.x += (e.x - p.x) / pd * 60; p.y += (e.y - p.y) / pd * 60;
            spawnParticles(p.x, p.y, e.color, 10, 140);
          }
        } else if (e.behavior === 'clone') {
          e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt;
          if (!e.cloned && e.hp < e.maxHp * 0.5 && !e.isBoss) {
            e.cloned = true;
            for (let k = 0; k < 2; k++) {
              const a2 = Math.random() * Math.PI * 2;
              g.enemies.push({ ...e, hp: e.maxHp * 0.5, maxHp: e.maxHp * 0.5, x: e.x + Math.cos(a2) * 30, y: e.y + Math.sin(a2) * 30, cloned: true, hitFlash: 0, slowTimer: 0, frozen: 0 });
            }
            spawnParticles(e.x, e.y, e.color, 18, 200);
          }
        } else if (e.behavior === 'burrow') {
          e.burrowTimer = (e.burrowTimer != null ? e.burrowTimer : 0) - dt;
          if (e.burrowed) {
            if (e.burrowTimer <= 0) { e.burrowed = false; e.burrowTimer = rand(3, 4.5); const ba = Math.random() * Math.PI * 2; e.x = p.x + Math.cos(ba) * 120; e.y = p.y + Math.sin(ba) * 120; spawnParticles(e.x, e.y, e.color, 16, 220); }
          } else {
            e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt;
            if (e.burrowTimer <= 0) { e.burrowed = true; e.burrowTimer = 1.6; spawnParticles(e.x, e.y, e.color, 12, 160); }
          }
        } else {
          e.x += (dx / d) * spd * dt; e.y += (dy / d) * spd * dt;
        }
        if (e.hitFlash > 0) e.hitFlash -= dt;
        // obstacle collision for enemies
        for (const ob of g.obstacles) {
          const odx = e.x - ob.x, ody = e.y - ob.y; const od = Math.hypot(odx, ody) || 1;
          const minD = e.r + ob.r;
          if (od < minD) { e.x = ob.x + odx / od * minD; e.y = ob.y + ody / od * minD; }
        }
        // derby: deal 30 dmg to touched monsters once per pass
        if (p.derbyActive && d < e.r + p.r + 12) {
          if (!p.derbyHitSet.has(e)) {
            p.derbyHitSet.add(e);
            e.hp -= 30; e.hitFlash = 0.15;
            addDmg(e.x, e.y - e.r, '30', '#fbbf24', { size: 18, glow: true });
            spawnParticles(e.x, e.y, '#fbbf24', 8, 160);
            if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
          }
        }
        // contact damage
        if (!e.burrowed && !e.phased && d < e.r + p.r && p.invuln <= 0) {
          const dmg = e.dmg * enemyDamageMult(e);
          if (e.behavior === 'explode') {
            spawnParticles(e.x, e.y, '#dc2626', 18, 240);
            damagePlayer(dmg, false, { x: e.x, y: e.y, contact: true });
            e.hp = 0;
            handleEnemyDeath(e, g.enemies.indexOf(e));
          } else {
            damagePlayer(dmg, false, { x: e.x, y: e.y, contact: true });
            if (e.behavior === 'leech') { e.hp = Math.min(e.maxHp, e.hp + dmg * 0.5); spawnParticles(e.x, e.y, '#22c55e', 5, 100); addDmg(e.x, e.y - e.r, '+', '#22c55e', { size: 13, glow: true }); }
          }
        }
      }

      // cleanup dead enemies
      g.enemies = g.enemies.filter(e => !e.dead);

      // gems (xp + coins) — sucked in from a close, upgradeable range
      for (let i = g.gems.length - 1; i >= 0; i--) {
        const gem = g.gems[i];
        if (!gem) continue;
        if (R?.gemLife && gem.life === undefined && (gem.type === 'xp' || gem.type === 'coin')) gem.life = R.gemLife;
        if (gem.life !== undefined) { gem.life -= dt; if (gem.life <= 0) { g.gems.splice(i, 1); continue; } }
        const d = Math.hypot(p.x - gem.x, p.y - gem.y);
        if (gem.magnetized) {
          const pull = 620 * dt; const ang = Math.atan2(p.y - gem.y, p.x - gem.x);
          gem.x += Math.cos(ang) * pull; gem.y += Math.sin(ang) * pull;
        } else if (d < p.magnet) {
          const pull = 320 * dt; const ang = Math.atan2(p.y - gem.y, p.x - gem.x);
          gem.x += Math.cos(ang) * pull; gem.y += Math.sin(ang) * pull;
        }
        if (d < p.r + gem.r) {
          if (R?.pickup) R.pickup(gem);
          if (gem.type === 'rule') {
            if (snd()) audio.pick();
            const k = g.gems.indexOf(gem); if (k >= 0) g.gems.splice(k, 1);
            continue;
          }
          if (gem.type === 'xp') {
            p.xp += gem.value * (p.xpMult || 1);
            g.masteryXp += gem.value;
            if (snd()) audio.pick();
            while (p.xp >= p.xpNext) {
              p.xp -= p.xpNext; p.level += 1;
              // after level 5 the XP curve flattens so players gain more levels per stage
              if (p.level > 5) {
                p.xpNext = Math.floor(p.xpNext * 1.25 + 2);
              } else {
                p.xpNext = Math.floor(p.xpNext * 1.5 * 1.7 + 2);
              }
              if (p.passiveId === 'crit_per_level') p.critChance = Math.min(0.95, p.critChance + 0.02);
              if (p.passiveId === 'speed_penalty_per_level') p.speed *= 0.98;
              if (snd()) audio.level();
              g.pendingLevel = true;
              g.masteryLevels += 1; // one Mastery level per in-stage level-up
            }
          } else if (gem.type === 'coin') {
            collected.coins += Math.round(gem.value * (p.coinsMult || 1) * 10);
            if (snd()) audio.pick();
          } else if (gem.type === 'loot') {
            applyLoot(gem);
            if (snd()) audio.pick();
          } else if (gem.type === 'tube') {
            if (collected.tubes.length < TUBE_CONFIG.maxPerStage) {
              collected.tubes.push(gem.rarity);
              addText(p.x, p.y - 30, `أنبوب ${RARITY_INFO[gem.rarity].label}!`, RARITY_INFO[gem.rarity].color);
            } else {
              collected.pendingTubes.push(gem.rarity);
              addText(p.x, p.y - 30, `مخزون ممتلئ! ${RARITY_INFO[gem.rarity].label} معلّق`, '#f87171');
            }
            if (snd()) audio.pick();
          }
          g.gems.splice(i, 1);
        }
      }

      // chests (decay hit flash only — broken via projectiles; wonder chests expire)
      for (const ch of g.chests) { if (ch.hitFlash > 0) ch.hitFlash -= dt; }
      for (let i = g.chests.length - 1; i >= 0; i--) {
        const ch = g.chests[i];
        if (ch.life !== undefined) {
          ch.life -= dt;
          if (ch.life <= 0) { explodeChest(ch); continue; }
        }
      }
      g.chestSpawnTimer -= dt;
      if (g.chestSpawnTimer <= 0 && g.chests.length < 2) {
        g.chestSpawnTimer = rand(18, 30);
        placeChest();
      }

      // barrels (explosive, hurt monsters not player) — 2s fuse warning before blast
      for (let i = g.barrels.length - 1; i >= 0; i--) {
        const br = g.barrels[i];
        br.life -= dt;
        if (br.fuse <= 0 && br.life <= 2) br.fuse = 2.0;
        if (br.fuse > 0) {
          br.fuse -= dt;
          if (br.fuse <= 0) { explodeBarrel(br); g.barrels.splice(i, 1); }
        }
      }

      // Meteor Staff delayed blasts
      for (let i = g.delayedBlasts.length - 1; i >= 0; i--) {
        const b = g.delayedBlasts[i];
        b.delay -= dt;
        if (b.delay <= 0) {
          spawnParticles(b.x, b.y, b.color, 30, 300);
          g.shake = Math.max(g.shake, 10);
          if (snd()) audio.boom();
          for (const e of g.enemies) {
            if (dist2(b.x, b.y, e.x, e.y) < b.r * b.r) {
              e.hp -= b.dmg; e.hitFlash = 0.15;
              addDmg(e.x, e.y - e.r, Math.round(b.dmg), b.color, { size: 18, glow: true, pop: 0.2 });
              if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
            }
          }
          // blast also breaks chests and ignites barrels in range
          for (const ch of [...g.chests]) {
            if (dist2(b.x, b.y, ch.x, ch.y) < b.r * b.r) { ch.hp -= b.dmg; ch.hitFlash = 0.12; if (ch.hp <= 0) breakChest(ch); }
          }
          for (const br of [...g.barrels]) {
            if (dist2(b.x, b.y, br.x, br.y) < b.r * b.r) { if (br.fuse <= 0) br.fuse = 2.0; }
          }
          g.rings.push({ x: b.x, y: b.y, r: 0, maxR: b.r, life: 0.5, maxLife: 0.5, color: b.color });
          ring(g, b.x, b.y, b.r * 1.35, '#fde68a', 0.35);
          g.delayedBlasts.splice(i, 1);
        }
      }

      // webs (monster-laid slowing traps) decay over time
      if (g.webs) { for (let i = g.webs.length - 1; i >= 0; i--) { g.webs[i].life -= dt; if (g.webs[i].life <= 0) g.webs.splice(i, 1); } }
      for (let i = g.dead.length - 1; i >= 0; i--) { g.dead[i].life -= dt; if (g.dead[i].life <= 0) g.dead.splice(i, 1); }
      // particles & texts
      for (let i = g.particles.length - 1; i >= 0; i--) { const pt = g.particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.92; pt.vy *= 0.92; pt.life -= dt; if (pt.life <= 0) g.particles.splice(i, 1); }
      for (let i = g.rings.length - 1; i >= 0; i--) { const r = g.rings[i]; r.life -= dt; r.r = r.maxR * (1 - r.life / r.maxLife); if (r.life <= 0) g.rings.splice(i, 1); }
      if (g.beams) for (let i = g.beams.length - 1; i >= 0; i--) { g.beams[i].life -= dt; if (g.beams[i].life <= 0) g.beams.splice(i, 1); }
      for (let i = g.texts.length - 1; i >= 0; i--) { const t = g.texts[i]; t.y += t.vy * dt; t.vy *= 0.94; t.life -= dt; if (t.pop > 0) t.pop = Math.max(0, t.pop - dt); if (t.life <= 0) g.texts.splice(i, 1); }
      for (let i = g.tempEffects.length - 1; i >= 0; i--) { const te = g.tempEffects[i]; if (te.permanent) continue; te.time -= dt; if (te.time <= 0) g.tempEffects.splice(i, 1); }
      if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 30);

      // stages 11–20: wave 5 and the boss wave open with a choice of 3 high-rarity upgrades (2026-11-26)
      if (g.pendingAsk) {   // a stage rule asks something (SAR lab, the exam hall): same overlay, its own options
        const a = g.pendingAsk; g.pendingAsk = null;
        setChoiceTitle({ title: a.title, sub: a.sub });
        setChoices(a.options.map((o, k) => ({ ...o, id: 'rule' + k, rule: true })));
        setPhaseBoth('levelup');
      } else if (g.pendingReward) {
        const w = g.pendingReward; g.pendingReward = 0;
        setChoiceTitle({ title: isBossW(w) ? 'مكافأة موجة الزعيم!' : `مكافأة الموجة ${w}!`, sub: 'اختر ترقية نادرة' });
        setChoices(rollUpgrades(3, WAVE_REWARD_WEIGHTS));
        setPhaseBoth('levelup');
      } else if (g.pendingLevel) {
        // level up (upgrades persist across all waves of the stage)
        g.pendingLevel = false;
        let weights;
        if (stage.id >= 11 && g.wave >= midW) {   // from the mid wave on, each full bar rolls rarer upgrades
          g.boostStep = (g.boostStep || 0) + 1;
          weights = boostedUpgradeWeights(g.boostStep);
          setChoiceTitle({ title: 'ترقية المستوى!', sub: 'الندرة بتزيد مع كل مستوى ⬆️' + '×' + Math.min(g.boostStep, 5) });
        } else setChoiceTitle(null);
        setChoices(rollUpgrades(3, weights));
        setPhaseBoth('levelup');
      }

      // boss fight: summon a new wave of monsters every 15s (respecting the cap)
      if (g.bossSpawned && !g.bossDead) {
        g.bossSpawnTimer -= dt;
        if (g.bossSpawnTimer <= 0 && g.enemies.length < MAX_MONSTERS) {
          const count = Math.min(3, MAX_MONSTERS - g.enemies.length);
          for (let i = 0; i < count; i++) spawnEnemy(false, modActive('elate_age'));
          g.bossSpawnTimer = 15;
        }
        const boss = g.enemies.find(e => e.isBoss);
        if (!boss && endless) {   // endless: the boss falls, the waves go on
          g.bossSpawned = false;
          collected.coins += 100;
          addText(p.x, p.y - 70, `👑 زعيم الموجة ${g.wave} طاح! +100 🪙`, '#fbbf24', { size: 18, life: 2 });
          if (snd()) audio.win();
          startPrep();
        } else if (!boss) {
          g.bossDead = true; g.roamTimer = ROAM_TIME;
          if (snd()) audio.win();
          setPhaseBoth('victory');
        }
      }
      if (g.bossDead) {
        g.roamTimer -= dt;
        if (g.roamTimer <= 0) finishStage(true);
      }

      // player death
      if (p.hp <= 0 && !g.over) {
        if (p.reviveAvailable) {
          p.reviveAvailable = false;
          p.hp = Math.round(p.maxHp * 0.4);
          p.invuln = 2;
          addText(p.x, p.y - 30, 'نفس ثانٍ!', '#22c55e');
          spawnParticles(p.x, p.y, '#22c55e', 24, 220);
          if (snd()) audio.level();
        } else {
          p.hp = 0; g.over = true; if (snd()) audio.die(); setPhaseBoth('gameover');
        }
      }
    };

    // on-hit effects of the 2026-12-19 weapons (the older ones stay in the projectile loop)
    // a piece thrown by an effect or a helper, not the weapon's own shot
    const isPiece = (pr) => !!pr.icon && !pr.punch && !pr.flagChild && !SEVEN_ICONS.includes(pr.icon);
    const weaponHit = (pr, e, dmg) => {
      const p = g.player, fx = pr.weaponEffect;
      if (!fx) return;
      const nearestTo = (x, y, r, skip) => { let b = null, bd = r * r; for (const e2 of g.enemies) { if (e2.dead || skip.has(e2) || !hittable(e2)) continue; const dd = dist2(x, y, e2.x, e2.y); if (dd < bd) { bd = dd; b = e2; } } return b; };
      const hurt = (t, n, color) => { t.hp -= n; t.hitFlash = 0.1; addDmg(t.x, t.y - t.r, Math.round(n), color, { size: 14 }); if (t.hp <= 0) { const k = g.enemies.indexOf(t); if (k >= 0) handleEnemyDeath(t, k); } };
      if (fx === 'gum') {
        e.slowTimer = 3; e.slowMult = 0.2;
        const o = nearestTo(e.x, e.y, 90, new Set([e]));
        if (o) { thread(g, e, o, '#f9a8d4'); o.slowTimer = 3; o.slowMult = 0.2; o.x += (e.x - o.x) * 0.5; o.y += (e.y - o.y) * 0.5; }
        if (Math.random() < 0.3) addDmg(e.x, e.y - e.r - 10, '🫧', '#f9a8d4', { size: 13 });
      } else if (fx === 'wrong_chat') {
        const seen = new Set([e]); let from = e;
        for (let k = 0; k < 3; k++) {
          const o = nearestTo(from.x, from.y, 180, seen); if (!o) break;
          seen.add(o); g.beams = g.beams || []; g.beams.push({ x1: from.x, y1: from.y, x2: o.x, y2: o.y, life: 0.18 });
          hurt(o, dmg * 0.6, '#60a5fa'); from = o;
        }
      } else if (fx === 'party') {
        if (Math.random() < 0.3 && !pr.confetti) {
          for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.projectiles.push({ x: e.x, y: e.y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, dmg: dmg * 0.4, crit: false, pierce: 0, life: 0.5, r: 5, travel: 0, weaponEffect: null, attackType: p.attackType, icon: ['🎊', '🎈', '✨'][k % 3], noHit: e, confetti: true }); }
          spawnParticles(e.x, e.y, '#f472b6', 10, 180);
        }
      } else if (fx === 'stickers') {
        if (g.zones.filter(z => z.sticker).length < 8) g.zones.push({ x: e.x, y: e.y, r: 55, life: 3, max: 3, dmg: p.damage * 0.25, tick: 0, sticker: true });
      } else if (fx === 'shush') {
        if (!(e.shushT > 0)) addDmg(e.x, e.y - e.r - 10, '🤫', '#a78bfa', { size: 14 });
        e.shushT = e.isBoss ? 1.5 : 3; e.abilityTimer = Math.max(e.abilityTimer || 0, e.shushT);
      } else if (fx === 'new_flag') {
        if (!(e.marked > 0)) addDmg(e.x, e.y - e.r - 12, '🚩', '#f43f5e', { size: 14 });
        e.marked = 4;
        if (!pr.flagChild) {
          const o = nearestTo(e.x, e.y, 420, new Set([e]));
          if (o) { const ba = Math.atan2(o.y - e.y, o.x - e.x); g.projectiles.push({ x: e.x, y: e.y, vx: Math.cos(ba) * p.projSpeed, vy: Math.sin(ba) * p.projSpeed, dmg: dmg * 0.4, crit: false, pierce: 0, life: 1, r: 6, travel: 0, weaponEffect: 'new_flag', attackType: p.attackType, icon: '🚩', noHit: e, flagChild: true }); }
          const ba = Math.atan2(pr.vy, pr.vx);
          [['chroma_burn', '🔴', -0.5], ['chroma_slow', '🔵', 0], ['chroma_poison', '🟢', 0.5]].forEach(([cf, ic, off]) => {
            g.projectiles.push({ x: e.x, y: e.y, vx: Math.cos(ba + off) * p.projSpeed * 0.8, vy: Math.sin(ba + off) * p.projSpeed * 0.8, dmg: dmg * 0.3, crit: false, pierce: 0, life: 0.6, r: 5, travel: 0, weaponEffect: cf, attackType: p.attackType, icon: ic, noHit: e });
          });
        }
      }
    };

    // targeting priority: chests > barrels > bosses > elites > monsters
    // range-limited so nearby threats are engaged instead of far-away objects
    const findTarget = () => {
      const p = g.player;
      const R2 = WAVE_CONFIG.targetRange * WAVE_CONFIG.targetRange;
      const nearest = (arr) => {
        let b = null, d = Infinity;
        for (const o of arr) { const dd = dist2(p.x, p.y, o.x, o.y); if (dd < d && dd <= R2) { d = dd; b = o; } }
        return b;
      };
      // a stage rule can make some monsters bad targets (0 = never, 0.5 = only when nothing better)
      const live = g.enemies.filter(e => !e.dead && !e.ghost && hittable(e));
      const pool = R?.target ? live.filter(e => R.target(e) > 0) : live;
      const top = R?.target ? pool.filter(e => R.target(e) >= 1) : pool;
      // chests and barrels only while no monster is close (2026-12-19: the duck used to shoot a barrel with a monster on it)
      const near = top.some(e => dist2(p.x, p.y, e.x, e.y) < 260 * 260);
      if (!near && g.chests.length) { const t = nearest(g.chests); if (t) return t; }
      if (!near && g.barrels.length) { const t = nearest(g.barrels); if (t) return t; }
      const bosses = top.filter(e => e.isBoss);
      if (bosses.length) { const t = nearest(bosses); if (t) return t; }
      const xt = R?.extraTarget?.();
      if (xt && xt.hp > 0 && dist2(p.x, p.y, xt.x, xt.y) <= R2 * 1.6) return xt;
      const elites = top.filter(e => e.elite);
      if (elites.length) { const t = nearest(elites); if (t) return t; }
      return nearest(top) || nearest(pool) || (g.enemies.some(e => e.ghost) ? nearest(g.enemies) : null);
    };

    const fireWeapon = () => {
      const p = g.player;
      const best = findTarget();
      if (!best) { p.fireTimer = 0.2; return; } // nothing in range: hold fire
      const baseAng = Math.atan2(best.y - p.y, best.x - p.x);
      let aspeedMult = 1;
      if (p.attackType === 'pharma_feathers') {
        let near = 0;
        for (const e of g.enemies) if (dist2(p.x, p.y, e.x, e.y) < 220 * 220) near++;
        aspeedMult = 1 + Math.min(0.8, near * 0.08);
      }
      if (p.abilityActive > 0) aspeedMult *= (p.aspeedMult || 1);
      if (p.postAbilityTimer > 0) aspeedMult *= 1.30;
      if (R?.aspd) aspeedMult *= R.aspd();
      p.fireTimer = (1 / (p.attackSpeed * aspeedMult));
      const knives = p.weaponEffect === 'fan_knives';
      const count = p.projCount + (p.projCountBonus || 0) + (knives ? 4 : 0);
      const spread = knives ? 0.22 : (count > 1 ? 0.18 : 0);
      let critChance = p.critChance + (p.abilityActive > 0 ? (p.critBonus || 0) : 0);
      let dmgMult = 1;
      if (p.passiveId === 'hp_conditional') {
        const hpRatio = p.hp / p.maxHp;
        if (hpRatio < 0.4) dmgMult = 0.60;
        if (hpRatio >= 0.4 && hpRatio <= 0.75) critChance += 0.30;
      }
      if (R?.dmg) dmgMult *= R.dmg();
      if (p.growMult) dmgMult *= p.growMult;
      if (p.libBonus) dmgMult *= 1 + p.libBonus;
      // «خليك زلمي»: stood still 1.5 s → this shot is ×6
      const manUp = p.weaponEffect === 'man_up' && p.stillT >= 1.5;
      if (manUp) { p.stillT = 0; addText(p.x, p.y - 44, 'زلمي! 💪', '#f59e0b', { size: 18 }); }
      for (let i = 0; i < count; i++) {
        const off = count > 1 ? (i - (count - 1) / 2) * spread : 0;
        const ang = baseAng + off;
        const crit = Math.random() < critChance;
        const dmg = p.damage * (crit ? p.critMult : 1) * rangedDmgMult() * dmgMult;
        // Meteor Staff: no bullet — place a delayed blast zone at the target
        if (p.weaponEffect === 'meteor_aoe') {
          if (i === 0) {
            g.delayedBlasts.push({ x: best.x, y: best.y, r: 100, delay: 1.5, dmg, color: '#f97316' });
            spawnParticles(best.x, best.y, '#f97316', 6, 100);
          }
          continue;
        }
        let fx = p.weaponEffect, icon;
        if (fx === 'seven') { g.sevenI = ((g.sevenI || 0) + 1) % 7; fx = SEVEN_FX[g.sevenI]; icon = SEVEN_ICONS[g.sevenI]; }
        const pr = {
          x: p.x, y: p.y, vx: Math.cos(ang) * p.projSpeed, vy: Math.sin(ang) * p.projSpeed,
          dmg: knives ? dmg * 0.55 : dmg, crit, pierce: p.weaponPierce + (p.pierceBonus || 0), life: knives ? 0.5 : 1.6, r: 6 * (p.projSizeMult || 1), travel: 0,
          weaponEffect: fx, attackType: p.attackType, icon,
          split: fx === 'split_shot', splitDelay: 0.4, splitDmg: dmg, didSplit: false,
        };
        if (manUp && i === 0) { pr.dmg *= 6; pr.r *= 2.4; pr.pierce += 2; pr.icon = '💥'; pr.punch = true; }
        R?.shot?.(pr);
        g.projectiles.push(pr);
      }
      p.recoil = 1; p.recoilA = baseAng;
      if (snd()) audio.shoot();
    };

    const addTempEffect = (icon, name, color, duration) => {
      g.tempEffects.push({ icon, name, color, time: duration, maxTime: duration });
    };

    const activateAbility = () => {
      const p = g.player;
      if (p.abilityCd > 0 || p.abilityActive > 0) return;
      const id = p.abilityId;
      const ab = char.ability;
      if (id === 'none' || id === 'second_wind' || ab.passive) return; // passive abilities
      if (p.silenced > 0) { addText(p.x, p.y - 40, 'مسكّت! 🤐', '#a78bfa'); return; }   // the librarian's «بنفع تسكت؟»
      if (id === 'chick_flow') { p.abilityActive = 5; p.abilityCd = ab.cooldown; p.shieldMult = 0.30; p.speedMult = 1.50; addTempEffect('🐥', 'تدفق', '#22d3ee', 5); }
      else if (id === 'otter_shield') { p.abilityActive = 4; p.abilityCd = ab.cooldown; p.shieldMult = 0.80; addTempEffect('🛡️', 'درع الماء', '#38bdf8', 4); }
      else if (id === 'snowman_freeze') {
        p.abilityActive = 0.5; p.abilityCd = ab.cooldown;
        for (const e of g.enemies) if (dist2(p.x, p.y, e.x, e.y) < 300 * 300) e.frozen = 3;
        spawnParticles(p.x, p.y, '#7dd3fc', 24, 240);
        addText(p.x, p.y - 30, 'تجميد!', '#7dd3fc');
        addTempEffect('❄️', 'تجميد', '#7dd3fc', 3);
      }
      // 2026-12-19 characters
      else if (id === 'restock') {
        p.abilityActive = 0.3; p.abilityCd = ab.cooldown;
        for (let k = 0; k < 3; k++) { const a = k * 2.1 + Math.random(), r = rand(70, 130); g.gems.push({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, r: 12, type: 'loot', lootType: 'medkit', emoji: '📦', color: '#22c55e', life: 20 }); }
        addText(p.x, p.y - 40, 'تعبئة الرف! 📦', '#22c55e');
      }
      else if (id === 'raise_hand') { p.abilityActive = 5; p.abilityCd = ab.cooldown; p.critBonus = 0.50; addTempEffect('✋', 'رفع إيده', '#facc15', 5); }
      else if (id === 'hide') { p.abilityActive = 2.5; p.abilityCd = ab.cooldown; p.invuln = 2.5; p.speedMult = 1.4; addTempEffect('🫥', 'اختفاء', '#94a3b8', 2.5); }
      else if (id === 'kickout') {
        p.abilityActive = 0.3; p.abilityCd = ab.cooldown;
        for (const e of g.enemies) {
          const dd = Math.hypot(e.x - p.x, e.y - p.y) || 1;
          if (dd > 260) continue;
          if (!e.isBoss) { e.x += (e.x - p.x) / dd * 380; e.y += (e.y - p.y) / dd * 380; }
          e.frozen = Math.max(e.frozen || 0, e.isBoss ? 0.8 : 2);
        }
        g.rings.push({ x: p.x, y: p.y, r: 0, maxR: 260, life: 0.4, maxLife: 0.4, color: '#f97316' });
        addText(p.x, p.y - 40, 'اطلع برّا! 🚪', '#f97316', { size: 20 });
      }
      else if (id === 'curse') {
        p.abilityActive = 0.3; p.abilityCd = ab.cooldown;
        for (const e of g.enemies) if (dist2(p.x, p.y, e.x, e.y) < 320 * 320) { e.poisonStacks = 5; e.poisonTimer = 4; e.poisonDps = p.damage * 0.1; e.slowTimer = 3; e.slowMult = 0.6; }
        g.rings.push({ x: p.x, y: p.y, r: 0, maxR: 320, life: 0.5, maxLife: 0.5, color: '#eab308' });
        addText(p.x, p.y - 40, 'لعنة الفرعون 🏺', '#eab308', { size: 20 });
      }
      else if (id === 'prescribe') { p.abilityActive = 0.3; p.abilityCd = ab.cooldown; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.35); addText(p.x, p.y - 40, '+35% 📝', '#22c55e', { size: 20 }); }
      else if (id === 'herd') {
        p.abilityActive = 0.3; p.abilityCd = ab.cooldown;
        const fa = p.face ?? 0, hx = p.x + Math.cos(fa) * 140, hy = p.y + Math.sin(fa) * 140;
        for (const e of g.enemies) if (!e.isBoss && dist2(p.x, p.y, e.x, e.y) < 350 * 350) { e.x += (hx - e.x) * 0.8 + rand(-20, 20); e.y += (hy - e.y) * 0.8 + rand(-20, 20); e.slowTimer = 3; e.slowMult = 0.4; }
        spawnParticles(hx, hy, '#f5f5f4', 16, 160); addText(hx, hy - 30, 'لمّ القطيع 🐑', '#f5f5f4');
      }
      else if (id === 'roots') {
        p.abilityActive = 0.3; p.abilityCd = ab.cooldown;
        for (const e of g.enemies) if (dist2(p.x, p.y, e.x, e.y) < 240 * 240) e.frozen = Math.max(e.frozen || 0, e.isBoss ? 1 : 2.5);
        g.rings.push({ x: p.x, y: p.y, r: 0, maxR: 240, life: 0.5, maxLife: 0.5, color: '#22c55e' });
        addText(p.x, p.y - 40, 'جذور 🌱', '#22c55e');
      }
      else if (id === 'pose') {
        p.abilityActive = 4; p.abilityCd = ab.cooldown; p.critBonus = 0.40;
        for (const e of g.enemies) if (dist2(p.x, p.y, e.x, e.y) < 280 * 280) e.frozen = Math.max(e.frozen || 0, e.isBoss ? 0.8 : 2);
        addTempEffect('📸', 'بوز', '#f472b6', 4);
      }
      else if (id === 'quiet') {
        p.abilityActive = 0.3; p.abilityCd = ab.cooldown;
        for (const e of g.enemies) { e.slowTimer = 5; e.slowMult = 0.5; e.shushT = e.isBoss ? 2.5 : 5; }
        addTempEffect('🤫', 'هدوء', '#a78bfa', 5);
      }
      else if (id === 'deal') { p.abilityActive = 8; p.abilityCd = ab.cooldown; g.dealT = 8; addTempEffect('🤝', 'صفقة', '#fbbf24', 8); }
      else if (id === 'copy') { p.abilityActive = 5; p.abilityCd = ab.cooldown; p.projCountBonus = 2; addTempEffect('📠', 'نسخ', '#ef4444', 5); }
      else if (id === 'stone_stare') {
        p.abilityActive = 0.5; p.abilityCd = ab.cooldown;
        for (const e of g.enemies) e.frozen = Math.max(e.frozen || 0, 4);
        spawnParticles(p.x, p.y, '#a8a29e', 26, 260); addText(p.x, p.y - 30, '🗿', '#d6d3d1', { size: 28 });
        addTempEffect('🗿', 'النظرة الجامدة', '#a8a29e', 4);
      }
      else if (id === 'attack_boost') { p.abilityActive = 5; p.abilityCd = ab.cooldown; p.aspeedMult = 1.30; addTempEffect('⚗️', 'تسريع', '#fbbf24', 5); }
      else if (id === 'harsh_reply') { p.abilityActive = 5; p.abilityCd = ab.cooldown; p.critBonus = 0.60; addTempEffect('💢', 'رد قاسٍ', '#ef4444', 5); }
      else if (id === 'multitask') { p.abilityActive = 5; p.abilityCd = ab.cooldown; p.projCountBonus = 3; addTempEffect('🎯', 'تعدد', '#a855f7', 5); }
      else if (id === 'za_warudo') {
        p.abilityActive = 0.5; p.abilityCd = ab.cooldown;
        for (const e of g.enemies) e.frozen = 8;
        g.zaWarudoTimer = 8;
        spawnParticles(p.x, p.y, '#facc15', 30, 280);
        addText(p.x, p.y - 30, 'Za Warudo!', '#facc15');
        addTempEffect('⏸️', 'توقف الزمن', '#facc15', 8);
      }
      else if (id === 'derby') {
        p.abilityActive = 7; p.abilityCd = ab.cooldown; p.shieldMult = 1.0; p.speedMult = 1.40;
        p.derbyActive = true; p.derbyHitSet = new Set();
        addTempEffect('🏇', 'ديربي', '#fbbf24', 7);
      }
      else if (id === 'breakfast') { p.abilityActive = 8; p.abilityCd = ab.cooldown; p.breakfastActive = 8; addTempEffect('🍳', 'فطور', '#22c55e', 8); }
      else if (id === 'lifesteal') { p.abilityActive = 10; p.abilityCd = ab.cooldown; p.lifestealActive = 10; addTempEffect('🩸', 'مص دم', '#dc2626', 10); }
      else if (id === 'total_distraction') {
        p.abilityActive = 0.5; p.abilityCd = ab.cooldown;
        for (const e of [...g.enemies]) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
        spawnParticles(p.x, p.y, '#ef4444', 40, 320);
        addText(p.x, p.y - 30, 'إلهاء كلي!', '#ef4444');
        g.shake = Math.max(g.shake, 16);
      }
      else if (id === 'always_works') {
        p.abilityActive = 0.5; p.abilityCd = ab.cooldown;
        for (const e of [...g.enemies]) if (!e.isBoss) spawnParticles(e.x, e.y, e.color, 8, 160);
        g.enemies = g.enemies.filter(e => e.isBoss);
        if (!g.bossSpawned) {
          const next = g.wave + 1;
          if (next > TOTAL) { spawnBossWave(); }
          else { startWave(next); }
        }
        addText(p.x, p.y - 30, 'ينهي الموجة!', '#fbbf24');
      }
      else if (id === 'riot_suppressor') {
        p.abilityActive = 0.5; p.abilityCd = ab.cooldown;
        const sorted = [...g.enemies].filter(e => !e.dead).sort((a, b) => dist2(p.x, p.y, a.x, a.y) - dist2(p.x, p.y, b.x, b.y)).slice(0, 3);
        for (const t of sorted) { g.riotBombs.push({ x: t.x, y: t.y, r: 90, warn: 1.5 }); }
        addText(p.x, p.y - 30, 'قامع الشغب!', '#ef4444');
      }
      // ---- 2026-11-26 characters ----
      else if (id === 'probability') { p.abilityActive = 5; p.abilityCd = ab.cooldown; p.critBonus = 0.40; addTempEffect('🎲', 'احتمالات', '#38bdf8', 5); }
      else if (id === 'knight_charge') {
        p.abilityActive = 1.5; p.abilityCd = ab.cooldown; p.shieldMult = 1.0;
        let ax = 0, ay = 0;
        if (g.joy.active) { ax = g.joy.dx; ay = g.joy.dy; }
        else { if (g.keys['arrowleft'] || g.keys['a']) ax -= 1; if (g.keys['arrowright'] || g.keys['d']) ax += 1; if (g.keys['arrowup'] || g.keys['w']) ay -= 1; if (g.keys['arrowdown'] || g.keys['s']) ay += 1; }
        if (!ax && !ay) { const t = findTarget(); if (t) { ax = t.x - p.x; ay = t.y - p.y; } else ax = 1; }
        const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
        const sx0 = p.x, sy0 = p.y, len = 260;
        p.x += ax * len; p.y += ay * len;
        for (const e of [...g.enemies]) {
          const t = Math.max(0, Math.min(1, ((e.x - sx0) * ax + (e.y - sy0) * ay) / len));
          const qx = sx0 + ax * len * t, qy = sy0 + ay * len * t;
          if (dist2(qx, qy, e.x, e.y) < (e.r + 30) * (e.r + 30)) {
            e.hp -= p.damage * 3; e.hitFlash = 0.15;
            addDmg(e.x, e.y - e.r, Math.round(p.damage * 3), '#fbbf24', { size: 18, glow: true });
            if (e.hp <= 0) { const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
          }
        }
        g.rings.push({ x: p.x, y: p.y, r: 0, maxR: 70, life: 0.35, maxLife: 0.35, color: '#fbbf24' });
        addTempEffect('🛡️', 'اندفاع', '#fbbf24', 1.5);
      }
      else if (id === 'smurf_call') { p.abilityActive = 8; p.abilityCd = ab.cooldown; g.smurfs = { t: 8, fire: 0 }; addTempEffect('🫐', 'سنافر', '#3b82f6', 8); }
      else if (id === 'leak') {
        p.abilityActive = 6; p.abilityCd = ab.cooldown;
        for (const e of g.enemies) e.marked = 6;
        addText(p.x, p.y - 30, 'تسريب! 📄', '#f43f5e');
        addTempEffect('📄', 'تسريب', '#f43f5e', 6);
      }
      else if (id === 'deep_sleep') {
        p.abilityActive = 3; p.abilityCd = ab.cooldown; p.shieldMult = 1.0;
        p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.25);
        addText(p.x, p.y - 30, 'غفوة 💤', '#a5b4fc');
        addTempEffect('💤', 'غفوة', '#a5b4fc', 3);
      }
      else if (id === 'tiger_rush') { p.abilityActive = 5; p.abilityCd = ab.cooldown; p.speedMult = 1.60; p.aspeedMult = 1.40; addTempEffect('🐾', 'هجمة النمر', '#f97316', 5); }
      else if (id === 'early_finish') {
        if (g.earlyUsed) { addText(p.x, p.y - 40, 'خلّصتها مرة بهالمرحلة', '#94a3b8'); return; }
        g.earlyUsed = true; p.abilityActive = 0.5; p.abilityCd = 9999;
        for (const e of [...g.enemies]) { if (e.isBoss || e.elite) continue; const idx = g.enemies.indexOf(e); if (idx >= 0) handleEnemyDeath(e, idx); }
        spawnParticles(p.x, p.y, '#22c55e', 40, 320);
        addText(p.x, p.y - 30, 'يعني مخلص كل شي!!! ✅', '#22c55e');
        g.shake = Math.max(g.shake, 12);
      }
      else return;
      if (p.abilityCd > 0 && id !== 'early_finish') p.abilityCd *= (1 - (p.cooldownReduction || 0));
      spawnParticles(p.x, p.y, '#fbbf24', 16, 200);
    };

    // ---- render ----
    const render = () => {
      const W = g.width, H = g.height;
      const p = g.player;
      const camX = g.cam.x - W / 2, camY = g.cam.y - H / 2;
      const sx = g.shake ? rand(-g.shake, g.shake) : 0;
      const sy = g.shake ? rand(-g.shake, g.shake) : 0;

      // static AI-generated stage background artwork (one per stage)
      // drawn "cover" style: fills the screen without shrinking/distortion
      if (stageBgImg.complete && stageBgImg.naturalWidth > 0) {
        const iw = stageBgImg.naturalWidth, ih = stageBgImg.naturalHeight;
        const ir = iw / ih, sr = W / H;
        let dw, dh, dx, dy;
        if (ir > sr) { dh = H; dw = H * ir; dx = (W - dw) / 2; dy = 0; }
        else { dw = W; dh = W / ir; dx = 0; dy = (H - dh) / 2; }
        ctx.drawImage(stageBgImg, dx, dy, dw, dh);
      } else if (!stage.bgImage || stageBgImg.bad) {
        ctx.drawImage(drawStageBg(W, H), 0, 0);
      } else {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, W, H);
      }

      ctx.save();
      ctx.translate(-camX + sx, -camY + sy);

      // mist at map edges
      ctx.save();
      ctx.globalAlpha = 0.5;
      const mist = ctx.createRadialGradient(g.cam.x, g.cam.y, Math.min(W, H) * 0.35, g.cam.x, g.cam.y, Math.max(W, H) * 0.8);
      mist.addColorStop(0, 'rgba(0,0,0,0)'); mist.addColorStop(1, `${stage.accent}40`);
      ctx.fillStyle = mist; ctx.fillRect(camX - 100, camY - 100, W + 200, H + 200);
      ctx.restore();

      // obstacles (colorful)
      for (const ob of g.obstacles) {
        ctx.fillStyle = ob.color + 'cc'; ctx.strokeStyle = ob.color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // frozen age zones (slow anything inside by 40%)
      for (const z of g.frostZones) {
        if (z.cd > 0) continue;
        const fade = Math.min(1, z.life / 2);
        ctx.save();
        ctx.globalAlpha = 0.28 * fade;
        ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.8 * fade;
        ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('❄️', z.x, z.y);
        ctx.restore();
      }
      // botany lab grass (slows the duck)
      for (const v of g.vines) {
        ctx.save();
        ctx.globalAlpha = 0.22; ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.7; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2; ctx.setLineDash([4, 8]); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '20px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🌿', v.x - v.r * 0.35, v.y); ctx.fillText('🌿', v.x + v.r * 0.35, v.y - v.r * 0.2);
        ctx.restore();
      }
      // poison age zones (damage over time)
      for (const z of g.poisonZones) {
        if (z.cd > 0) continue;
        const fade = Math.min(1, z.life / 2);
        ctx.save();
        ctx.globalAlpha = 0.26 * fade;
        ctx.fillStyle = '#84cc16'; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.8 * fade;
        ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('☠️', z.x, z.y);
        ctx.restore();
      }
      // webs (monster-laid slowing traps)
      if (g.webs) for (const w of g.webs) {
        ctx.save();
        const wf = Math.min(1, w.life / 2);
        ctx.globalAlpha = 0.3 * wf;
        ctx.fillStyle = '#a3e635'; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.7 * wf;
        ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '18px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🕸️', w.x, w.y);
        ctx.restore();
      }
      // fire age meteor warnings
      for (const m of g.meteors) {
        ctx.save();
        const pulse = 0.15 + 0.12 * Math.sin(Date.now() * 0.02);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('☄️', m.x, m.y - m.r - 14);
        ctx.restore();
      }
      // thunder age strike warnings
      for (const t of g.thunders) {
        ctx.save();
        const pulse = 0.18 + 0.14 * Math.sin(Date.now() * 0.03);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '24px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⚡', t.x, t.y);
        ctx.restore();
      }
      // riot suppressor bombs
      for (const b of g.riotBombs) {
        ctx.save();
        const pulse = 0.2 + 0.15 * Math.sin(Date.now() * 0.02);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '24px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('💣', b.x, b.y);
        ctx.restore();
      }

      // Meteor Staff delayed-blast warnings
      for (const b of g.delayedBlasts) {
        ctx.save();
        const pulse = 0.15 + 0.12 * Math.sin(Date.now() * 0.02);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = b.color; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        // the meteor comes down with the same countdown, and the circle fills up
        const far = isLowPower() ? 0 : Math.max(0, b.delay / 1.5);
        if (far > 0) { ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1 - far), 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        ctx.translate(b.x + far * 120, b.y - far * 300); ctx.scale(1 + (1 - far) * 0.7, 1 + (1 - far) * 0.7); ctx.rotate(far && Math.sin(g.time * 40) * 0.03);
        ctx.fillText('☄️', 0, 0);
        ctx.restore();
      }
      // barrels (show blast radius while fusing)
      for (const br of g.barrels) {
        if (br.fuse > 0) {
          ctx.save();
          const pulse = 0.18 + 0.14 * Math.sin(Date.now() * 0.018);
          ctx.globalAlpha = pulse;
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(br.x, br.y, br.blastR, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.85;
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
          ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.arc(br.x, br.y, br.blastR, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        ctx.save();
        ctx.shadowColor = stage.accent; ctx.shadowBlur = 12;
        ctx.font = '28px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🛢️', br.x, br.y);
        ctx.restore();
      }
      // chests (breakable, show health bar; wonder chests pulse with remaining life)
      for (const ch of g.chests) {
        ctx.save();
        if (ch.hitFlash > 0) { ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 16; }
        else { ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 14; }
        ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🎁', ch.x, ch.y);
        ctx.restore();
        const w = ch.r * 2.4;
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(ch.x - w / 2, ch.y - ch.r - 12, w, 5);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(ch.x - w / 2, ch.y - ch.r - 12, w * Math.max(0, ch.hp / ch.maxHp), 5);
        if (ch.life !== undefined) {
          ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(ch.x - w / 2, ch.y + ch.r + 8, w, 4);
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(ch.x - w / 2, ch.y + ch.r + 8, w * Math.max(0, ch.life / 30), 4);
        }
      }
      // zones (conical flask area damage)
      for (const z of g.zones) {
        ctx.save();
        ctx.globalAlpha = 0.3 * (z.life / z.max);
        ctx.fillStyle = '#06b6d4'; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.7 * (z.life / z.max);
        ctx.strokeStyle = '#06b6d4'; ctx.lineWidth = 2; ctx.stroke();
        if (!isLowPower()) {
          if (z.sticker) {   // stuck to the floor with one stamp
            const k = 1 + Math.max(0, 1 - (z.max - z.life) / 0.15);
            ctx.globalAlpha = Math.min(1, z.life); ctx.font = `${Math.round(24 * k)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏷️', z.x, z.y);
          } else {   // the spilled flask boils
            ctx.fillStyle = '#a5f3fc';
            for (let k = 0; k < 5; k++) { const q = (g.time * 1.6 + k * 0.37) % 1; ctx.globalAlpha = 0.7 * (1 - q); ctx.beginPath(); ctx.arc(z.x + Math.cos(k * 2.4) * z.r * 0.6, z.y + Math.sin(k * 2.4) * z.r * 0.5 - q * 14, 2 + q * 4, 0, Math.PI * 2); ctx.fill(); }
          }
        }
        ctx.restore();
      }
      // one-shot expanding rings (test-tube AoE, meteor blasts)
      for (const r of g.rings) {
        ctx.save();
        const a = r.life / r.maxLife;
        ctx.globalAlpha = 0.6 * a;
        ctx.strokeStyle = r.color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.18 * a;
        ctx.fillStyle = r.color;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      R?.draw?.(ctx);
      // «صوبة»: the heat ring
      if (p.weaponEffect === 'heater') { ctx.save(); ctx.globalAlpha = 0.12 + Math.sin(g.time * 6) * 0.04; ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(p.x, p.y, isLowPower() ? 130 : 130 + Math.sin(g.time * 3) * 6, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      // gems
      for (const gem of g.gems) {
        if (gem.seen > g.time) continue;
        ctx.save();
        const ruleItem = gem.type === 'rule';
        if (ruleItem) { ctx.globalAlpha = 0.25 + Math.sin(g.time * 5) * 0.1; ctx.fillStyle = gem.color || '#fff'; ctx.beginPath(); ctx.arc(gem.x, gem.y, 20, 0, Math.PI * 2); ctx.fill(); }
        ctx.globalAlpha = gem.life !== undefined && gem.life < 3 && Math.floor(gem.life * 6) % 2 ? 0.4 : 0.95; ctx.shadowColor = gem.color; ctx.shadowBlur = gem.type === 'tube' || ruleItem ? 18 : 12;
        ctx.font = (gem.type === 'tube' || ruleItem ? '24px' : '16px') + ' serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(gem.emoji, gem.x, gem.y);
        if (ruleItem && gem.label) { ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.font = 'bold 11px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(gem.label, gem.x, gem.y + 24); ctx.fillStyle = gem.color || '#fff'; ctx.fillText(gem.label, gem.x, gem.y + 24); }
        ctx.restore();
      }
      // the dead: spread and fade in a fifth of a second
      for (const d of g.dead) {
        const q = 1 - Math.max(0, d.life / DEAD_T), art = d.img ? spriteImg(d.img) : null;
        ctx.save(); ctx.globalAlpha = 1 - q; ctx.translate(d.x, d.y); ctx.scale(1 + q * 0.7, 1 - q * 0.35);
        ctx.font = (d.r * 2) + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (art) { const h = d.r * 2.7, w = h * art.naturalWidth / art.naturalHeight; ctx.drawImage(art, -w / 2, -h * 0.58, w, h); } else ctx.fillText(d.emoji, 0, 0);
        ctx.restore();
      }
      // enemies
      for (const e of g.enemies) {
        ctx.save();
        monsterPose(ctx, e);
        if (e.phased) ctx.globalAlpha = 0.35;
        else if (e.burrowed) ctx.globalAlpha = 0.25;
        else if (e.ghost) ctx.globalAlpha = 0.45 + Math.sin(g.time * 8) * 0.15;
        else if (R?.alpha) ctx.globalAlpha = R.alpha(e);
        if (e.hitFlash > 0) { ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 16; }
        else { ctx.shadowColor = e.color; ctx.shadowBlur = 10; }
        ctx.font = (e.r * 2) + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const art = !e.burrowed && e.img ? spriteImg(e.img) : null;
        if (art) {   // picture stands a little taller than the hit circle, feet near its bottom edge
          const h = e.r * 2.7, w = h * art.naturalWidth / art.naturalHeight;
          ctx.drawImage(art, e.x - w / 2, e.y - h * 0.58, w, h);
        } else ctx.fillText(e.burrowed ? '🕳️' : e.emoji, e.x, e.y);
        ctx.restore();
        if (e.hitFlash > 0) {
          ctx.save();
          ctx.globalAlpha = 0.25;
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if (e.shushT > 0) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }   // «بنفع تسكت»: grey
        if (e.elite) {
          ctx.save(); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 4, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        if (e.marked > 0) {   // scanner / leak
          ctx.save(); ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 8, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        if (e.poisonTimer > 0 || e.burnTimer > 0) {
          ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = e.burnTimer > 0 ? '#f97316' : '#84cc16';
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        if (e.behavior === 'shield' && !e.isBoss) {
          ctx.save(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
          const sang = Math.atan2(p.y - e.y, p.x - e.x);
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 6, sang - 1.0, sang + 1.0); ctx.stroke(); ctx.restore();
        }
        if (e.behavior === 'mimic' && !e.activated) {
          ctx.save(); ctx.font = '14px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('❓', e.x, e.y - e.r - 10); ctx.restore();
        }
        if (e.isBoss || e.id === 'copycat') {
          const w = e.r * 2.4;
          ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(e.x - w / 2, e.y - e.r - 14, w, 6);
          ctx.fillStyle = e.id === 'copycat' ? '#fbbf24' : '#ef4444';
          ctx.fillRect(e.x - w / 2, e.y - e.r - 14, w * Math.max(0, e.hp / e.maxHp), 6);
        }
        // frozen overlay (snowman / za warudo)
        if (e.frozen > 0) {
          ctx.save();
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = '#3b82f6';
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 2, 0, Math.PI * 2); ctx.stroke();
          ctx.font = '14px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('❄️', e.x, e.y - e.r - 8);
          ctx.restore();
        }
        // healer pulse visual
        if (e.healPulse > 0) {
          ctx.save();
          const prog = 1 - e.healPulse / 0.7;
          ctx.globalAlpha = 0.5 * (1 - prog);
          ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r + prog * 80, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 0.18 * (1 - prog);
          ctx.fillStyle = '#22c55e';
          ctx.beginPath(); ctx.arc(e.x, e.y, 150, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
      // enemy projectiles (themed icons, no glow for performance)
      for (const ep of g.enemyProjectiles) {
        ctx.font = `${Math.max(12, ep.r * 2.4)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(ep.projEmoji || '🔴', ep.x, ep.y);
      }
      // player projectiles (equipped weapon icon, no glow for performance)
      for (const pr of g.projectiles) {
        drawShot(ctx, weaponId, pr.icon || (weaponId === 'peashooter' && pr.didSplit ? '🟢' : weaponIcon), pr, isPiece(pr));
      }
      // player
      ctx.save();
      const blink = p.invuln > 0 && Math.floor(p.invuln * 20) % 2 === 0;
      ctx.globalAlpha = blink ? 0.4 : 1;
      if (p.abilityActive > 0) { ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 24; }
      else { ctx.shadowColor = '#eab308'; ctx.shadowBlur = 16; }
      drawHero(ctx, char.id, char.emoji, p, g.time);
      ctx.restore();
      // «خليك زلمي»: the fist grows beside the duck until the big shot is ready
      if (p.weaponEffect === 'man_up' && p.stillT > 0.2 && !isLowPower()) {
        const k = Math.min(1, p.stillT / 1.5);
        ctx.save(); ctx.font = `${Math.round(10 + k * 18 + (k === 1 ? Math.sin(g.time * 14) * 2 : 0))}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💪', p.x + 30, p.y - 18); ctx.restore();
      }
      if (p.passiveId === 'sheep' && !(p.sheepT > 0)) { ctx.save(); ctx.font = '18px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🐑', p.x + Math.cos(g.time * 1.5) * 34, p.y + Math.sin(g.time * 1.5) * 34); ctx.restore(); }
      if (g.beams && g.beams.length) {   // «شات غلط»: the message jumping between monsters
        ctx.save(); ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 3;
        for (const b of g.beams) { ctx.globalAlpha = Math.max(0, b.life / 0.18); ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.quadraticCurveTo((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2 - Math.hypot(b.x2 - b.x1, b.y2 - b.y1) * 0.35, b.x2, b.y2); ctx.stroke(); }
        ctx.restore();
      }
      R?.drawTop?.(ctx);
      if (g.smurfs) {   // the three helpers circle the duck
        ctx.save(); ctx.font = '20px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (let k = 0; k < 3; k++) { const a = g.time * 2 + k * (Math.PI * 2 / 3); ctx.fillText('🫐', p.x + Math.cos(a) * 46, p.y + Math.sin(a) * 46); }
        ctx.restore();
      }

      // particles
      for (const pt of g.particles) if (pt.draw) drawFx(ctx, pt);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const pt of g.particles) { if (pt.draw) continue; ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      // texts (fancy damage numbers — sized, glowing, pop-scaled by damage type)
      for (const t of g.texts) {
        ctx.save(); ctx.globalAlpha = Math.max(0, t.life / t.max);
        const scale = t.pop > 0 ? 1 + (t.pop / (t.popMax || 0.2)) * 0.6 : 1;
        const sz = Math.round((t.size || 16) * scale);
        ctx.font = `bold ${sz}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(t.text, t.x, t.y);
        if (t.glow) { ctx.shadowColor = t.color; ctx.shadowBlur = 10; }
        ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); ctx.restore();
      }
      ctx.restore();
      // third floor corridor (and graduation waves): dark, you only see around you
      if (twistNow() === 'darkness') {
        const px = p.x - camX + sx, py = p.y - camY + sy;
        const dk = ctx.createRadialGradient(px, py, 150, px, py, 260);
        dk.addColorStop(0, 'rgba(0,0,0,0)'); dk.addColorStop(1, 'rgba(0,0,0,0.93)');
        ctx.fillStyle = dk; ctx.fillRect(0, 0, W, H);
      }
      if (R?.overlay) R.overlay(ctx, W, H, (wx, wy) => [wx - camX + sx, wy - camY + sy]);
      if (g.glow > 0) { ctx.save(); ctx.globalAlpha = Math.min(0.25, g.glow); ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      // registration server lag
      if (g.glitch > 0) {
        ctx.save(); ctx.globalAlpha = Math.min(0.35, g.glitch);
        for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#22d3ee' : '#f43f5e'; ctx.fillRect(0, Math.random() * H, W, 4 + Math.random() * 14); }
        ctx.restore();
      }
      drawMinimap();
    };

    // ---- radar map (top-right). The stage is endless, so the map is a radar centred on the duck:
    //      obstacles, enemies, the boss, chests and barrels. Things outside the radar show as edge arrows.
    //      mapModeRef: 0 hidden, 1 small, 2 large (button / M key) ----
    const drawMinimap = () => {
      const mode = mapModeRef.current;
      if (!mode) return;
      const p = g.player, W = g.width;
      const R = mode === 2 ? Math.min(120, Math.min(g.width, g.height) * 0.3) : Math.min(58, Math.min(g.width, g.height) * 0.13);
      const range = mode === 2 ? 1800 : 760; // world units from the duck to the radar edge
      const k = R / range;
      const cx = W - R - 12, cy = R + 12;
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8,14,12,0.62)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = (stage.accent || '#34d399') + 'cc'; ctx.stroke();
      ctx.clip();
      // range rings
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      for (const f of [0.5]) { ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, Math.PI * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
      const dot = (wx, wy, r, color, edge) => {
        const dx = (wx - p.x) * k, dy = (wy - p.y) * k, d = Math.hypot(dx, dy);
        if (d <= R - 3) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill(); return; }
        if (!edge) return;
        const a = Math.atan2(dy, dx), ex = cx + Math.cos(a) * (R - 7), ey = cy + Math.sin(a) * (R - 7);
        ctx.fillStyle = color; ctx.beginPath();
        ctx.moveTo(ex + Math.cos(a) * 6, ey + Math.sin(a) * 6);
        ctx.lineTo(ex + Math.cos(a + 2.5) * 5, ey + Math.sin(a + 2.5) * 5);
        ctx.lineTo(ex + Math.cos(a - 2.5) * 5, ey + Math.sin(a - 2.5) * 5);
        ctx.closePath(); ctx.fill();
      };
      for (const ob of g.obstacles) dot(ob.x, ob.y, Math.max(1.5, ob.r * k), 'rgba(160,170,180,0.55)', false);
      for (const b of g.barrels) dot(b.x, b.y, 2.5, '#fb923c', false);
      for (const c of g.chests) dot(c.x, c.y, 3, '#fbbf24', true);
      for (const e of g.enemies) { if (!e.isBoss) dot(e.x, e.y, e.elite ? 2.6 : 1.8, e.elite ? '#f472b6' : '#ef4444', false); }
      for (const e of g.enemies) {
        if (!e.isBoss) continue;
        const pulse = 1 + Math.sin(g.time * 6) * 0.25;
        dot(e.x, e.y, 5 * pulse, '#ef4444', true);
      }
      // the duck: centre dot + facing wedge
      const mvx = p.x - (g.mapPx ?? p.x), mvy = p.y - (g.mapPy ?? p.y);
      if (Math.hypot(mvx, mvy) > 0.5) g.mapFa = Math.atan2(mvy, mvx);
      g.mapPx = p.x; g.mapPy = p.y;
      const fa = g.mapFa ?? -Math.PI / 2;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R * 0.55, fa - 0.45, fa + 0.45); ctx.closePath(); ctx.fill();
      ctx.restore();
    };

    // ---- HUD sync (throttled) ----
    const syncHud = () => {
      const p = g.player;
      const boss = g.enemies.find(e => e.isBoss);
      setHud({
        hp: Math.ceil(p.hp), maxHp: Math.round(p.maxHp), level: p.level, xp: p.xp, xpNext: p.xpNext,
        time: Math.max(0, g.waveTime), kills: g.kills, coins: collected.coins, wave: g.wave,
        wavePhase: g.wavePhase, modifier: g.mod,
        abilityCd: Math.max(0, p.abilityCd), abilityActive: Math.max(0, p.abilityActive),
        bossHp: boss ? Math.ceil(boss.hp) : 0, bossMaxHp: boss ? Math.round(boss.maxHp) : 0,
        roamTimer: Math.max(0, g.roamTimer), bossSpawned: g.bossSpawned,
        rule: R?.bar ? R.bar() : null, ruleBtn: R?.button ? R.button() : null,
      });
      setRoundInfo({
        upgrades: g.gainedUpgrades.slice(),
        tempEffects: g.tempEffects.map(t => ({ icon: t.icon, name: t.name, color: t.color, time: t.time, maxTime: t.maxTime, permanent: t.permanent })),
        capsules: collected.capsules.slice(),
        tubes: collected.tubes.slice(),
        pendingTubes: collected.pendingTubes.slice(),
      });
    };

    // ---- main loop ----
    let rafId = 0;
    const loop = (ts) => {
      if (!g.last) g.last = ts;
      let dt = (ts - g.last) / 1000; g.last = ts;
      if (dt > 0.05) dt = 0.05;
      if (fastRef.current) dt *= 1.5;   // «×1.5» (2026-12-19)
      if ((phaseRef.current === 'playing' || phaseRef.current === 'victory') && !g.over && !g.finished) {
        try { update(dt); } catch (err) { console.error('[MegaDuck] update error:', err); }
      }
      try { render(); } catch (err) { console.error('[MegaDuck] render error:', err); }
      g.hudTimer -= dt;
      if (g.hudTimer <= 0) { g.hudTimer = 0.1; syncHud(); }
      if (!g.finished) rafId = requestAnimationFrame(loop);
    };

    // initial paint so the character is visible immediately
    try { render(); } catch (err) { console.error('[MegaDuck] initial render error:', err); }
    rafId = requestAnimationFrame(loop);

    // ---- input ----
    const kd = (e) => {
      const k = e.key.toLowerCase();
      g.keys[k] = true;
      if (k === 'p' || k === 'escape') togglePauseRef.current?.();
      if (k === ' ' || k === 'space') { e.preventDefault(); activateAbility(); }
      if (k === 'm') toggleSoundRef.current?.();
      if (k === 'n') cycleMapRef.current?.();
      if (k === 'e' && R?.press) R.press();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
    };
    const ku = (e) => { g.keys[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('resize', resize);

    // touch joystick + double tap ability
    // The whole canvas is a movement surface — the bottom-left always reacts,
    // and dragging anywhere reliably moves the player (no left-half lock-in).
    let lastTap = 0;
    let joyTouchId = null;
    const onStart = (e) => {
      const t = e.touches ? e.touches[0] : e;
      const now = Date.now();
      if (now - lastTap < 300) activateAbility();
      lastTap = now;
      // allow movement during the post-boss victory roam too, not just combat
      if (phaseRef.current !== 'playing' && phaseRef.current !== 'victory') return;
      if (e.touches) joyTouchId = t.identifier;
      g.joy.active = true; g.joy.baseX = t.clientX; g.joy.baseY = t.clientY; g.joy.dx = 0; g.joy.dy = 0;
    };
    const onMove = (e) => {
      if (!g.joy.active) return;
      let t;
      if (e.touches) {
        for (const touch of e.touches) { if (touch.identifier === joyTouchId) { t = touch; break; } }
        if (!t) t = e.touches[0];
      } else { t = e; }
      if (!t) return;
      let dx = t.clientX - g.joy.baseX, dy = t.clientY - g.joy.baseY;
      const max = 55; const d = Math.hypot(dx, dy);
      if (d > max) { dx = dx / d * max; dy = dy / d * max; }
      g.joy.dx = dx / max; g.joy.dy = dy / max;
      if (e.cancelable) e.preventDefault();
    };
    const onEnd = (e) => {
      if (e && e.touches) {
        let still = false;
        for (const touch of e.touches) { if (touch.identifier === joyTouchId) { still = true; break; } }
        if (still) return;
      }
      g.joy.active = false; g.joy.dx = 0; g.joy.dy = 0; joyTouchId = null;
    };
    const onMouseDbl = () => activateAbility();
    canvas.addEventListener('touchstart', onStart, { passive: false });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    canvas.addEventListener('touchend', onEnd);
    canvas.addEventListener('touchcancel', onEnd);
    canvas.addEventListener('dblclick', onMouseDbl);

    // mouse click-and-drag movement (mirrors the touch joystick)
    const onMouseStart = (e) => {
      if (phaseRef.current !== 'playing' && phaseRef.current !== 'victory') return;
      g.joy.active = true; g.joy.baseX = e.clientX; g.joy.baseY = e.clientY; g.joy.dx = 0; g.joy.dy = 0;
    };
    const onMouseMoveEvt = (e) => {
      if (!g.joy.active) return;
      let dx = e.clientX - g.joy.baseX, dy = e.clientY - g.joy.baseY;
      const max = 60; const d = Math.hypot(dx, dy);
      if (d > max) { dx = dx / d * max; dy = dy / d * max; }
      g.joy.dx = dx / max; g.joy.dy = dy / max;
    };
    const onMouseEndEvt = () => { g.joy.active = false; g.joy.dx = 0; g.joy.dy = 0; };
    canvas.addEventListener('mousedown', onMouseStart);
    window.addEventListener('mousemove', onMouseMoveEvt);
    window.addEventListener('mouseup', onMouseEndEvt);

    activateAbilityRef.current = activateAbility;
    pressRuleRef.current = () => R?.press?.();
    // ---- cleanup ----
    return () => {
      g.finished = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('touchstart', onStart);
      canvas.removeEventListener('touchmove', onMove);
      canvas.removeEventListener('touchend', onEnd);
      canvas.removeEventListener('touchcancel', onEnd);
      canvas.removeEventListener('dblclick', onMouseDbl);
      canvas.removeEventListener('mousedown', onMouseStart);
      window.removeEventListener('mousemove', onMouseMoveEvt);
      window.removeEventListener('mouseup', onMouseEndEvt);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- overlay controls (React side) ----
  const togglePauseRef = useRef(null);
  const toggleSoundRef = useRef(null);
  const activateAbilityRef = useRef(null);
  const pressRuleRef = useRef(null);
  const togglePause = useCallback(() => {
    setPhase(prev => {
      const next = prev === 'playing' ? 'paused' : (prev === 'paused' ? 'playing' : prev);
      phaseRef.current = next; return next;
    });
  }, []);
  // radar map: 0 hidden, 1 small, 2 large
  const mapModeRef = useRef(1);
  const cycleMapRef = useRef(null);
  const [mapMode, setMapMode] = useState(1);
  const cycleMap = useCallback(() => {
    setMapMode(prev => { const next = (prev + 1) % 3; mapModeRef.current = next; return next; });
  }, []);
  cycleMapRef.current = cycleMap;
  const toggleSound = useCallback(() => {
    setSoundOn(prev => { const next = !prev; soundOnRef.current = next; return next; });
  }, []);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const toggleFullscreen = useCallback(() => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {}
  }, []);
  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  const skipPrep = useCallback(() => {
    const g = gameRef.current;
    if (g && g.wavePhase === 'prep') g.waveTime = 0;
  }, []);
  const removeTube = useCallback((index) => {
    const g = gameRef.current; if (!g || !g.collected) return;
    if (index >= 0 && index < g.collected.tubes.length) {
      g.collected.tubes.splice(index, 1);
      g.hudTimer = 0; // force re-sync
    }
  }, []);
  const claimPendingTube = useCallback((index) => {
    const g = gameRef.current; if (!g || !g.collected) return;
    if (g.collected.tubes.length >= TUBE_CONFIG.maxPerStage) return;
    if (index >= 0 && index < g.collected.pendingTubes.length) {
      const r = g.collected.pendingTubes.splice(index, 1)[0];
      if (r) g.collected.tubes.push(r);
      g.hudTimer = 0;
    }
  }, []);
  const skipRoam = useCallback(() => {
    const g = gameRef.current; if (!g) return;
    g.roamTimer = 0; // ends the victory roam next tick -> finishStage(true)
  }, []);
  togglePauseRef.current = togglePause;
  toggleSoundRef.current = toggleSound;

  const selectUpgrade = useCallback((up) => {
    const g = gameRef.current; if (!g) return;
    if (up.rule) { try { up.pick?.(); } finally { setPhaseBoth('playing'); } return; }
    up.apply(g.player);
    g.gainedUpgrades.push({ id: up.id, icon: up.icon, name: up.name, rarity: up.rarity });
    setPhaseBoth('playing');
  }, [setPhaseBoth]);

  const giveUp = useCallback(() => {
    const g = gameRef.current; if (!g) return;
    // forfeit all loot (codex knowledge of waves/modifiers persists),
    // but Mastery levels earned through gameplay still carry over
    g.finished = true;
    onResultRef.current({
      cleared: false, coinsEarned: 0, capsules: [], boons: [], killedMonsters: [], killedBoss: null,
      charId: characterId, stageId, mode, dailyKey,
      farthestWave: g.collected?.farthestWave || 1,
      encounteredModifiers: g.collected?.encounteredModifiers || [],
      killCounts: g.collected?.killCounts || {},
      masteryGained: g.masteryLevels || 0,
    });
  }, [characterId, stageId, mode, dailyKey]);

  const joy = gameRef.current?.joy;
  const abilityInfo = char?.ability || { name: '—', icon: '🔒' };
  const modInfo = hud.modifier ? getModifier(hud.modifier) : null;

  return (
    <div className="fixed inset-0 z-[200] bg-black overflow-hidden select-none" onContextMenu={(e) => e.preventDefault()} style={{ touchAction: 'none' }}>
      <Helmet>
        <title>{stage?.name || 'Mega Duck'} — Mega Duck</title>
        <meta name="description" content={`${stage?.name || 'مرحلة'} — مرحلة في لعبة Mega Duck`} />
      </Helmet>
      <canvas ref={canvasRef} className="absolute inset-0 block" />

      {/* Fullscreen + Pause + Mute — top-left */}
      <div className="absolute top-2 left-2 z-30 flex flex-col gap-2">
        <div className="flex gap-2">
          <button onClick={toggleFullscreen} className="game-ui-btn bg-card/80 backdrop-blur border border-border rounded-lg p-2 text-foreground hover:bg-primary/20">
            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
          <button onClick={togglePause} className="game-ui-btn bg-card/80 backdrop-blur border border-border rounded-lg p-2 text-foreground hover:bg-primary/20">
            {phase === 'paused' ? <Play size={18} /> : <Pause size={18} />}
          </button>
        </div>
        <button onClick={toggleSound} className="game-ui-btn self-center bg-card/80 backdrop-blur border border-border rounded-lg p-2 text-foreground hover:bg-primary/20">
          {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button onClick={cycleMap} title="الخريطة (N)" aria-label="الخريطة" className={`game-ui-btn self-center bg-card/80 backdrop-blur border border-border rounded-lg p-2 hover:bg-primary/20 ${mapMode ? 'text-primary' : 'text-foreground/60'}`}>
          <MapIcon size={18} />
        </button>
        <button onClick={toggleFast} dir="ltr" title="سرعة اللعب" aria-label="سرعة اللعب ×1.5" className={`game-ui-btn self-center bg-card/80 backdrop-blur border border-border rounded-lg px-1.5 py-2 text-[11px] font-black hover:bg-primary/20 ${fast ? 'text-primary' : 'text-foreground/60'}`}>×1.5</button>
        {(stage.id > 20 || mode) && (
          <button onClick={() => setRuleIntro(r => (r ? 0 : 8))} title="قانون المرحلة" aria-label="قانون المرحلة" className="game-ui-btn self-center bg-card/80 backdrop-blur border border-border rounded-lg p-2 text-foreground hover:bg-primary/20"><HelpCircle size={18} /></button>
        )}
      </div>

      {/* Ability icon (side) with cooldown */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-1">
        <div onClick={() => { if (!abilityInfo.passive) activateAbilityRef.current?.(); }} className={`relative w-14 h-14 rounded-xl bg-card/80 border-2 border-primary/40 flex items-center justify-center text-2xl overflow-hidden ${abilityInfo.passive ? 'opacity-60' : 'cursor-pointer hover:bg-primary/20'}`}>
          <span style={{ opacity: hud.abilityActive > 0 ? 1 : 0.7 }}>{abilityInfo.icon}</span>
          {hud.abilityCd > 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-sm font-bold text-primary">
              {hud.abilityCd > 999 ? '✔' : Math.ceil(hud.abilityCd)}
            </div>
          )}
        </div>
        <span className="text-[9px] text-muted-foreground text-center w-14 leading-tight">{abilityInfo.name}</span>
        {hud.ruleBtn && (
          <button onClick={() => pressRuleRef.current?.()} className="mt-2 w-14 h-14 rounded-xl bg-card/80 border-2 flex items-center justify-center text-2xl font-black" style={{ borderColor: hud.ruleBtn.color, color: hud.ruleBtn.color }} aria-label={hud.ruleBtn.label}>
            {hud.ruleBtn.icon}
          </button>
        )}
        {hud.ruleBtn && <span className="text-[9px] text-muted-foreground text-center w-14 leading-tight">{hud.ruleBtn.label}</span>}
      </div>

      {/* HUD — life, status & obtainable indicators, bottom-center */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 w-[94%] max-w-md" dir="rtl">
        <div className="flex items-center gap-2">
          <div className="bg-black/55 rounded px-2 py-0.5 text-xs font-bold text-white">❤️ {hud.hp}/{hud.maxHp}</div>
          <div className="text-[10px] text-white/80 font-bold">Lv {hud.level} • موجة {hud.wave}/{totalTxt}</div>
        </div>
        <div className="relative w-56 max-w-[80%] h-2.5 bg-black/55 rounded overflow-hidden">
          <div className="pd-md-lag absolute inset-0 bg-red-200" style={{ transform: `scaleX(${Math.max(0, hud.hp / hud.maxHp)})` }} />
          <div className="relative h-full bg-red-500" style={{ width: `${(hud.hp / hud.maxHp) * 100}%` }} />
        </div>
        <div className="w-56 max-w-[80%] h-1.5 bg-black/55 rounded overflow-hidden">
          <div className="h-full bg-sky-400" style={{ width: `${(hud.xp / hud.xpNext) * 100}%` }} />
        </div>
        {roundInfo.upgrades.length > 0 && (
          <div className="flex flex-wrap gap-1 max-w-[260px] mt-0.5 justify-center">
            {roundInfo.upgrades.map((u, i) => {
              const ri = RARITY_INFO[u.rarity];
              return <span key={i} className="text-sm leading-none" style={{ filter: `drop-shadow(0 0 3px ${ri.color})` }} title={`${u.name} (${ri.label})`}>{u.icon}</span>;
            })}
          </div>
        )}
        {roundInfo.tempEffects.length > 0 && (
          <div className="flex flex-wrap gap-1 max-w-[260px] mt-0.5 justify-center">
            {roundInfo.tempEffects.map((t, i) => (
              <span key={i} className="flex items-center gap-0.5 bg-black/60 rounded px-1 py-0.5 text-[10px] font-bold" style={{ color: t.color }}>
                {t.icon}{!t.permanent && <span>{Math.ceil(t.time)}</span>}
              </span>
            ))}
          </div>
        )}
        {roundInfo.capsules.length > 0 && (
          <div className="flex flex-wrap gap-1 max-w-[260px] mt-0.5 justify-center">
            {roundInfo.capsules.map((c, i) => {
              const ri = RARITY_INFO[c.rarity];
              return <span key={i} className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: ri.color, boxShadow: `0 0 4px ${ri.color}` }} title={ri.label} />;
            })}
          </div>
        )}
      </div>

      {phase === 'playing' && hud.hp > 0 && hud.hp < hud.maxHp * 0.25 && <div className="pd-md-edge absolute inset-0 z-10 pointer-events-none" aria-hidden="true" />}
      {announce && phase === 'playing' && <Announce key={announce.n} a={announce} under={ruleIntro > 0} onDone={() => setAnnounce(null)} />}

      {ruleIntro > 0 && phase === 'playing' && (
        <div onClick={() => setRuleIntro(0)} className="absolute top-24 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-sm rounded-2xl border-2 bg-black/75 backdrop-blur p-3 text-center cursor-pointer" style={{ borderColor: stage.accent }} dir="rtl">
          <div className="text-[11px] font-bold opacity-80" style={{ color: stage.accent }}>{endless ? '♾️ بلا نهاية' : mode === 'daily' ? `📅 تحدي اليوم · المرحلة ${stage.id}` : `المرحلة ${stage.id}`}</div>
          <div className="text-base font-black text-white mb-1">{stage.name}</div>
          <div className="text-xs text-white/85 leading-relaxed">{stage.desc}</div>
          {extraStage && (<>
            <div className="text-[11px] font-bold mt-2 text-amber-300">+ قانون «{extraStage.name}» فوقه</div>
            <div className="text-xs text-white/85 leading-relaxed">{extraStage.desc}</div>
          </>)}
        </div>
      )}

      {/* Wave counter + modifier + coins top-center */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-0.5">
        {hud.bossSpawned ? (
          <div className="bg-red-900/70 rounded px-2 sm:px-3 py-1 text-xs sm:text-sm font-black text-red-300 animate-pulse">⚠ موجة {hud.wave} — معركة الزعيم</div>
        ) : hud.wavePhase === 'prep' ? (
          <button onClick={skipPrep} className="bg-sky-900/70 hover:bg-sky-800 rounded px-2 sm:px-3 py-1 text-xs sm:text-sm font-black text-sky-300 transition-colors animate-pulse">
            🛠 استعد! الموجة {Math.min(hud.wave + 1, TOTAL)} خلال {Math.ceil(hud.time)}ث <span className="block sm:inline text-[10px] sm:text-sm font-bold opacity-80">(اضغط للتخطي)</span>
          </button>
        ) : hud.wavePhase === 'burst' ? (
          <div className="bg-red-900/70 rounded px-2 sm:px-3 py-1 text-xs sm:text-sm font-black text-red-300 animate-pulse">⚔ موجة قوية! اقضِ عليها</div>
        ) : (
          <div className="bg-black/50 rounded px-2 sm:px-3 py-1 text-xs sm:text-sm font-black text-primary">
            🌊 موجة {hud.wave}/{totalTxt} — {Math.ceil(hud.time)}ث
          </div>
        )}
        {modInfo && (
          <div className="bg-black/60 rounded px-2 py-0.5 text-[11px] font-bold text-amber-300 flex items-center gap-1" title={modInfo.desc}>
            {modInfo.icon} {modInfo.name}
          </div>
        )}
        {hud.rule && hud.rule.label && (
          <div className="bg-black/60 rounded px-2 py-1 flex flex-col items-center gap-0.5 max-w-[78vw]" dir="rtl">
            <span className="text-[11px] font-bold text-center leading-tight" style={{ color: hud.rule.color || '#fff' }}>{hud.rule.label}</span>
            {hud.rule.v != null && (
              <div className="relative w-40 h-1.5 bg-white/15 rounded overflow-hidden">
                {(hud.rule.lo != null || hud.rule.hi != null) && <div className="absolute inset-y-0 bg-white/20" style={{ left: `${(hud.rule.lo ?? 0) * 100}%`, width: `${((hud.rule.hi ?? 1) - (hud.rule.lo ?? 0)) * 100}%` }} />}
                <div className="absolute inset-y-0 right-0 rounded" style={{ width: `${Math.max(0, Math.min(1, hud.rule.v)) * 100}%`, background: hud.rule.color || '#fff' }} />
              </div>
            )}
          </div>
        )}
        <div className="bg-black/50 rounded px-2 py-0.5 text-xs font-bold text-yellow-400">🪙 {hud.coins}</div>
        {hud.bossMaxHp > 0 && (
          <div className="w-48 h-2 bg-black/60 rounded overflow-hidden mt-1">
            <div className="h-full bg-red-500" style={{ width: `${(hud.bossHp / hud.bossMaxHp) * 100}%` }} />
          </div>
        )}
      </div>

      {/* Medical tube management during prep */}
      {hud.wavePhase === 'prep' && !hud.bossSpawned && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-md" dir="rtl">
          <div className="bg-card/95 backdrop-blur border-2 border-primary/40 rounded-2xl p-3 shadow-[0_0_20px_rgba(234,179,8,0.2)]">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-black text-primary flex items-center gap-1">🧬 أنابيب الدواء</h3>
              <span className="text-[11px] font-bold text-muted-foreground">{(roundInfo.tubes || []).length}/{TUBE_CONFIG.maxPerStage} ممتلئ</span>
            </div>
            {(roundInfo.tubes || []).length === 0 && (roundInfo.pendingTubes || []).length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-1">لم تحصل على أنابيب هذه الموجة.</p>
            ) : (
              <>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {(roundInfo.tubes || []).map((r, i) => {
                    const ri = RARITY_INFO[r];
                    return (
                      <button key={`t${i}`} onClick={() => removeTube(i)} title="اضغط للحذف وإفساح مجال"
                        className="relative w-9 h-9 rounded-lg flex items-center justify-center text-lg hover:scale-110 transition-transform"
                        style={{ border: `2px solid ${ri.color}`, background: `${ri.color}22` }}>
                        {TUBE_CONFIG.icon}
                        <span className="absolute -top-1.5 -right-1.5 text-[10px] bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center leading-none">×</span>
                      </button>
                    );
                  })}
                  {Array.from({ length: TUBE_CONFIG.maxPerStage - (roundInfo.tubes || []).length }).map((_, i) => (
                    <div key={`e${i}`} className="w-9 h-9 rounded-lg border-2 border-dashed border-border/60" />
                  ))}
                </div>
                {(roundInfo.pendingTubes || []).length > 0 && (
                  <div className="border-t border-border pt-2">
                    <p className="text-[11px] font-bold text-amber-300 mb-1.5">⏳ أنابيب معلّقة (المخزون ممتلئ) — احذف واحدة بالأعلى ثم اضغط لجمع:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(roundInfo.pendingTubes || []).map((r, i) => {
                        const ri = RARITY_INFO[r];
                        const full = (roundInfo.tubes || []).length >= TUBE_CONFIG.maxPerStage;
                        return (
                          <button key={`p${i}`} onClick={() => claimPendingTube(i)} disabled={full}
                            className="relative w-9 h-9 rounded-lg flex items-center justify-center text-lg hover:scale-110 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
                            style={{ border: `2px solid ${ri.color}`, background: `${ri.color}22` }}>
                            {TUBE_CONFIG.icon}
                            <span className="absolute -top-1.5 -right-1.5 text-[10px] bg-green-500 text-white rounded-full w-4 h-4 flex items-center justify-center leading-none">+</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* joystick visual */}
      {joy && joy.active && (
        <div className="absolute z-10 pointer-events-none" style={{ left: joy.baseX - 60, top: joy.baseY - 60, width: 120, height: 120 }}>
          <div className="absolute inset-0 rounded-full border-2 border-primary/40 bg-primary/5" />
          <div className="absolute rounded-full bg-primary/60 border border-primary" style={{ width: 48, height: 48, left: 36 + joy.dx * 36, top: 36 + joy.dy * 36 }} />
        </div>
      )}

      {/* Pause overlay */}
      {phase === 'paused' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-6 w-72 max-w-[90%] flex flex-col gap-3">
            <h2 className="text-2xl font-bold text-center text-primary">إيقاف مؤقت</h2>
            <div className="text-center text-xs text-muted-foreground">الموجة {hud.wave}/{totalTxt} {modInfo ? `• ${modInfo.icon} ${modInfo.name}` : ''}</div>
            <button onClick={togglePause} className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold">استئناف</button>
            <button onClick={giveUp} className="w-full py-3 bg-destructive text-destructive-foreground rounded-xl font-bold">استسلام (تفقد كل الغنائم)</button>
            <button onClick={onExit} className="w-full py-3 bg-secondary text-secondary-foreground rounded-xl font-bold">خروج للموقع</button>
          </div>
        </div>
      )}

      {/* Level up */}
      {phase === 'levelup' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl">
            <h2 className={`text-3xl font-black text-center gold-gradient-text ${choiceTitle ? 'mb-1' : 'mb-5'}`}>{choiceTitle ? choiceTitle.title : 'ترقية المستوى!'}</h2>
            {choiceTitle && <p className="text-sm font-bold text-center text-amber-300 mb-4">{choiceTitle.sub}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {choices.map((c, i) => {
                const ri = RARITY_INFO[c.rarity] || { color: '#38bdf8', label: c.tag || 'قرار' };
                return (
                  <FlipCard key={c.id + c.rarity} i={i} rarity={c.rarity} color={ri.color} onClick={(ev) => { flyTo(ev.currentTarget, window.innerWidth / 2, window.innerHeight / 2); selectUpgrade(c); }} className="relative bg-card border-2 rounded-2xl p-5 flex flex-col items-center gap-2 transition-all hover:scale-[1.03]" style={{ borderColor: ri.color }}>
                    <span className="text-4xl">{c.icon}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ color: ri.color, border: `1px solid ${ri.color}`, background: `${ri.color}22` }}>{ri.label}</span>
                    <span className="font-bold text-foreground text-center">{c.name}</span>
                    <span className="text-xs text-muted-foreground text-center">{c.desc}</span>
                  </FlipCard>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Victory roam */}
      {phase === 'victory' && (
        <>
          <div className="absolute inset-0 z-20 flex items-start justify-center pt-20 pointer-events-none">
            <div className="bg-black/60 rounded-2xl px-6 py-4 text-center">
              <Enter kind="drop"><Trophy className="text-yellow-400 mx-auto mb-2" size={40} /></Enter>
              <h2 className="text-2xl font-black gold-gradient-text mb-1">هزمت الزعيم!</h2>
              <p className="text-sm text-muted-foreground">اجمع غنائمك! تنتهي الجولة خلال <span className="text-primary font-black">{Math.ceil(hud.roamTimer)}ث</span></p>
              <div className="text-sm font-bold text-yellow-400 my-1"><CountUp value={hud.coins} /> 🪙</div>
              <Loot c={gameRef.current?.collected} />
              {STAGE_FACTS[stage.id] && !endless && (
                <div className="mt-2 max-w-xs mx-auto text-right rounded-xl bg-white/5 border border-white/10 p-2" dir="rtl">
                  <div className="text-[11px] font-black text-sky-300">💡 شو تعلمت</div>
                  <div className="text-xs text-white/90 leading-relaxed">{STAGE_FACTS[stage.id]}</div>
                </div>
              )}
              <button onClick={skipRoam} className="mt-3 px-4 py-2 bg-primary text-primary-foreground rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors pointer-events-auto">
                تخطّي وإنهاء الجولة
              </button>
            </div>
          </div>

          {/* Medical tube management during victory roam — edit/delete unneeded tubes */}
          <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-md pointer-events-auto" dir="rtl">
            <div className="bg-card/95 backdrop-blur border-2 border-primary/40 rounded-2xl p-3 shadow-[0_0_20px_rgba(234,179,8,0.2)]">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-black text-primary flex items-center gap-1">🧬 أنابيب الدواء</h3>
                <span className="text-[11px] font-bold text-muted-foreground">{(roundInfo.tubes || []).length}/{TUBE_CONFIG.maxPerStage} ممتلئ</span>
              </div>
              {(roundInfo.tubes || []).length === 0 && (roundInfo.pendingTubes || []).length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-1">لم تحصل على أنابيب هذه الجولة.</p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {(roundInfo.tubes || []).map((r, i) => {
                      const ri = RARITY_INFO[r];
                      return (
                        <button key={`vt${i}`} onClick={() => removeTube(i)} title="اضغط للحذف وإفساح مجال"
                          className="relative w-9 h-9 rounded-lg flex items-center justify-center text-lg hover:scale-110 transition-transform"
                          style={{ border: `2px solid ${ri.color}`, background: `${ri.color}22` }}>
                          {TUBE_CONFIG.icon}
                          <span className="absolute -top-1.5 -right-1.5 text-[10px] bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center leading-none">×</span>
                        </button>
                      );
                    })}
                    {Array.from({ length: TUBE_CONFIG.maxPerStage - (roundInfo.tubes || []).length }).map((_, i) => (
                      <div key={`ve${i}`} className="w-9 h-9 rounded-lg border-2 border-dashed border-border/60" />
                    ))}
                  </div>
                  {(roundInfo.pendingTubes || []).length > 0 && (
                    <div className="border-t border-border pt-2">
                      <p className="text-[11px] font-bold text-amber-300 mb-1.5">⏳ أنابيب معلّقة (المخزون ممتلئ) — احذف واحدة بالأعلى ثم اضغط لجمع:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(roundInfo.pendingTubes || []).map((r, i) => {
                          const ri = RARITY_INFO[r];
                          const full = (roundInfo.tubes || []).length >= TUBE_CONFIG.maxPerStage;
                          return (
                            <button key={`vp${i}`} onClick={() => claimPendingTube(i)} disabled={full}
                              className="relative w-9 h-9 rounded-lg flex items-center justify-center text-lg hover:scale-110 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
                              style={{ border: `2px solid ${ri.color}`, background: `${ri.color}22` }}>
                              {TUBE_CONFIG.icon}
                              <span className="absolute -top-1.5 -right-1.5 text-[10px] bg-green-500 text-white rounded-full w-4 h-4 flex items-center justify-center leading-none">+</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* Game over */}
      {phase === 'gameover' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-destructive/40 rounded-2xl p-8 w-80 max-w-[90%] flex flex-col items-center gap-4 text-center">
            <Enter kind="back" off={char.id === 'jamed'} className="text-5xl" style={char.id === 'jamed' ? undefined : { transform: 'rotate(180deg)' }}>{char.emoji}</Enter>
            <h2 className="text-3xl font-black text-destructive">انتهت اللعبة</h2>
            <div className="text-sm text-muted-foreground space-y-1">
              <div>وصلت للموجة: <b className="text-foreground">{hud.wave}/{totalTxt}</b></div>
              <div>المستوى: <b className="text-foreground">{hud.level}</b></div>
              <div>القتلات: <b className="text-foreground">{hud.kills}</b></div>
              <div>العملات المكتسبة: <b className="text-yellow-400"><CountUp value={gameRef.current?.collected?.coins || 0} /> 🪙</b></div>
            </div>
            {STAGE_FACTS[stage.id] && !endless && (
              <div className="w-full text-right rounded-xl bg-muted/40 border border-border p-2" dir="rtl">
                <div className="text-[11px] font-black text-sky-400">💡 فكرة المرحلة</div>
                <div className="text-xs text-foreground/90 leading-relaxed">{STAGE_FACTS[stage.id]}</div>
                {readOf(stage.id) && <a href={readOf(stage.id).to} target="_blank" rel="noreferrer" className="inline-block mt-1 text-xs font-bold text-primary underline">📖 اقرأ عن الموضوع بـ«{readOf(stage.id).name}»</a>}
              </div>
            )}
            <Loot c={gameRef.current?.collected} />
            <button onClick={() => {
              const g = gameRef.current; const c = g?.collected || {};
              g && (g.finished = true);
              onResultRef.current({
                cleared: false, coinsEarned: c.coins || 0, capsules: c.capsules || [], boons: c.boons || [],
                tubes: c.tubes || [],
                killedMonsters: c.killedMonsters || [], killedBoss: c.killedBoss || null,
                charId: characterId, weaponId,
                stageId, mode, dailyKey,
                farthestWave: c.farthestWave || 1,
                encounteredModifiers: c.encounteredModifiers || [],
                gainedUpgrades: (g?.gainedUpgrades || []).map(u => u.id),
                killCounts: c.killCounts || {},
                masteryGained: g?.masteryLevels || 0,
              });
            }} className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold">متابعة</button>
          </div>
        </div>
      )}
    </div>
  );
}
