import * as THREE from 'three';
import { makeDuck, outline, toon, FLOOR } from '../lib/duck.js';
import { makeStage } from '../lib/stage.js';
import { makeEnd } from '../lib/end.js';
import { makeLine } from '../lib/line.js';
import { clamp, lerp, prog, smooth, outCubic, inCubic, outBack, ring, keys } from '../lib/time.js';
import { DUR, CAP0, T, LINES, CUES } from './timeline.js';

const q = new URLSearchParams(location.search);
if (q.has('safe')) document.getElementById('safe').style.display = 'block';
const { renderer, scene, cam, tex, shadow, dust, capsules } = await makeStage();
const GY = -3.6, MID = -3.0, LOW = -3.78, END_Y = 0.22;    // floors: the ward's, the middle's, beside the phone, on the wordmark
const d = makeDuck(); scene.add(d.duck); const duckSh = shadow(4, 1.9);

// the entrance: a wall with a doorway, two swinging doors, the ward's light behind
const DW = 2.55, DH = 4.95, wall = new THREE.Group(); scene.add(wall);
{
  const s = new THREE.Shape([[-9, -0.01], [-9, 14], [9, 14], [9, -0.01]].map(([x, y]) => new THREE.Vector2(x, y))), h = new THREE.Path([[-DW, 0], [DW, 0], [DW, DH], [-DW, DH]].map(([x, y]) => new THREE.Vector2(x, y))); s.holes.push(h);
  const w = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ map: null, color: 0x125a3e })); w.position.y = GY; wall.add(w);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 13), new THREE.MeshBasicMaterial({ color: 0x0a2c1f })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, GY, 1.5); wall.add(floor);
  const bar = (x, y, ww, hh) => { const m = outline(new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.3), toon(0xd1fae5)), 0.05); m.position.set(x, GY + y, 0.05); wall.add(m); };
  bar(-DW - 0.13, DH / 2, 0.26, DH + 0.1); bar(DW + 0.13, DH / 2, 0.26, DH + 0.1); bar(0, DH + 0.13, DW * 2 + 0.52, 0.26);
}
const doorTex = (flip) => tex(480, 970, (g) => {
  if (flip) { g.translate(480, 0); g.scale(-1, 1); }
  g.fillStyle = '#F3FBF7'; g.fillRect(0, 0, 480, 970); g.fillStyle = '#34D399'; g.fillRect(0, 780, 480, 190); g.fillStyle = '#0E8F66'; g.fillRect(0, 768, 480, 14);
  g.lineWidth = 14; g.strokeStyle = '#1a120c'; g.fillStyle = '#8FE9C4'; g.beginPath(); g.arc(250, 270, 118, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(212, 228, 46, 22, -0.8, 0, 7); g.fill();
  g.fillStyle = '#F87171'; g.beginPath(); g.roundRect(218, 500, 64, 190, 14); g.roundRect(155, 563, 190, 64, 14); g.fill();
  g.fillStyle = '#B7D9CB'; g.beginPath(); g.roundRect(396, 440, 46, 210, 14); g.fill(); g.lineWidth = 8; g.stroke();
});
const doors = [-1, 1].map((side) => {
  const piv = new THREE.Group(); piv.position.set(side * DW, GY, 0.05);
  const face = new THREE.MeshBasicMaterial({ map: doorTex(side > 0) }), edge = toon(0xb7d9cb);
  const m = outline(new THREE.Mesh(new THREE.BoxGeometry(DW - 0.03, DH - 0.06, 0.18), [edge, edge, edge, edge, face, face]), 0.07); m.position.set(-side * DW / 2, DH / 2, 0); piv.add(m); wall.add(piv);
  return { piv, side };
});
const glow = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(512, 512, (g) => { const r = g.createRadialGradient(256, 256, 0, 256, 256, 256); r.addColorStop(0, 'rgba(167,243,208,1)'); r.addColorStop(0.45, 'rgba(52,211,153,.85)'); r.addColorStop(1, 'rgba(27,122,85,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); }) })); glow.position.set(0, -1.4, -7); glow.renderOrder = -2; scene.add(glow);

const bits = [dust(7, T.hop + 0.3, 0, GY, 1.4), dust(7, T.land, 0.42, LOW, 0.7, 0.5), dust(9, T.hop1, 0, MID, 1.9), dust(7, T.hop2, 0, MID, 1.6), capsules(20, T.hop1, -2.4), capsules(22, T.logo, -1.2)];

// the phone: a window that moves over the captured screen. Every frame comes from out/v2/cap.
const taps = await (await fetch('../out/v2/cap/taps.json')).json(), phone = document.getElementById('phone'), g2 = document.getElementById('screen').getContext('2d'), tapEl = document.getElementById('tap');
const SW = 820, SH = 980, CAPN = Math.round((T.drop + 0.6 - CAP0) * 30), cache = new Map();
const frame = (n) => { if (!cache.has(n)) { const i = new Image(); i.src = `../out/v2/cap/${String(n).padStart(3, '0')}.jpg`; cache.set(n, i.decode().then(() => i)); if (cache.size > 40) cache.delete(cache.keys().next().value); } return cache.get(n); };
// [time, centre x, centre y, zoom], in screen widths
const VIEW = [[2.0, 0.5, 0.64, 1], [2.6, 0.5, 0.64, 1], [3.5, 0.5, 0.66, 1.02], [4.1, 0.5, 1.7, 1], [7.0, 0.5, 1.72, 1.02], [7.38, 0.5, 1.32, 1], [9.6, 0.5, 1.34, 1.02], [10.18, 0.5, 1.32, 1], [11.33, 0.5, 1.32, 1.02], [11.78, 0.5, 0.62, 1], [12.88, 0.5, 0.62, 1.03], [13.33, 0.5, 1.28, 1], [14.93, 0.5, 1.3, 1.03]];
const axis = (n) => VIEW.map((k) => [k[0], k[n]]);
async function phonePose(t) {
  const on = t > T.leave && t < T.drop + 0.55; phone.style.visibility = on ? 'visible' : 'hidden'; tapEl.style.opacity = 0; if (!on) return;
  const up = prog(t, T.leave + 0.05, T.phone), fall = inCubic(prog(t, T.drop, T.drop + 0.5));
  const y = 1500 * (1 - outCubic(up)) + 26 * ring(t, T.phone - 0.08, 2.4, 6) + 1700 * fall, hit = [T.drug, T.go, T.dose].reduce((m, a) => m + 0.008 * ring(t, a, 3.4, 9), 0);
  phone.style.transform = `translateY(${y}px) rotate(${(1 - outCubic(up)) * 9 + 1.1 * ring(t, T.phone - 0.1, 2, 5) - fall * 14 - 2 * smooth(prog(t, T.drop - 0.15, T.drop))}deg) scale(${1 - hit})`;
  const img = await frame(clamp(Math.round((t - CAP0) * 30), 0, CAPN - 1)), K = img.width;
  const z = keys(t, axis(3)), w = 1 / z, h = SH / SW / z, x = clamp(keys(t, axis(1)) - w / 2, 0, 1 - w), top = clamp(keys(t, axis(2)) - h / 2, 0, img.height / img.width - h);
  g2.imageSmoothingQuality = 'high'; g2.drawImage(img, x * K, top * K, w * K, h * K, 0, 0, SW, SH);
  [T.drug, T.go, T.dose].forEach((a, i) => {              // the finger: comes, presses beside the words, a ring spreads
    if (t < a - 0.35 || t > a + 0.3) return; const c = smooth(prog(t, a - 0.35, a - 0.1)), press = 1 - 0.28 * smooth(prog(t, a - 0.1, a)) + 0.75 * outCubic(prog(t, a, a + 0.3));
    tapEl.style.opacity = c * (1 - prog(t, a + 0.08, a + 0.3)); tapEl.style.left = 20 + (taps[i][0] - [0.16, 0.2, 0.36][i] - x) * z * SW + 'px'; tapEl.style.top = 20 + (taps[i][1] + [0.04, 0, 0][i] - top) * z * SW + (1 - c) * 120 + 'px'; tapEl.style.transform = `scale(${press})`;
  });
}

const over = document.getElementById('over'), end = makeEnd(document.getElementById('under'), 'جرّبها ببلاش · <bdi>pharmaduck.com</bdi>');
const say = (words, [at, out], o) => makeLine(over, words, { at, out, ...o });
const lines = [say(['عندك', 'مريض.', '|', 'شو', 'بتعطيه؟'], LINES.hook, { hi: 1, from: 0.86, step: 0.09 }),
  say(['سمير', 'عنده', 'ربو', 'وإنفلونزا'], LINES.who, { hi: 3, size: 78 }), say(['شو', 'بتوصي', 'إله؟'], LINES.pick, { hi: 1, size: 92 }), say(['قديش', 'الجرعة؟'], LINES.much, { hi: 1, size: 92 }), say(['والمونيتور', 'بيرجع', 'طبيعي'], LINES.see, { hi: 2, size: 78 }), say(['الحرارة', 'نزلت!'], LINES.ok, { hi: 1 })];

const air = (t, a, b) => smooth(prog(t, a, a + 0.1)) * (1 - smooth(prog(t, b - 0.08, b + 0.04)));
const arc = (t, a, b, h) => { const u = prog(t, a, b); return h * 4 * u * (1 - u); };
const crouch = (t, a, b) => smooth(prog(t, a, b - 0.1)) * (1 - prog(t, b - 0.04, b + 0.06));
function duckPose(t) {
  const p = { breath: t * 2.6, legs: [0, 0], squash: 0, wing: 0, lean: 0, look: 0, swing: 0.03 * Math.sin(t * 2.6 + 1), wide: 0, turn: 0 };
  const hops = [[T.hop, T.hop + 0.3, 0.55], [T.leave, T.land, 1.2], [T.drop + 0.05, T.hop1, 1.5], [T.hop1 + 0.12, T.hop2, 0.8]];
  const to = smooth(prog(t, T.leave, T.land)), back = smooth(prog(t, T.drop + 0.05, T.hop1)), side = to * (1 - back);
  const s = p.s = lerp(lerp(0.97, 0.34, to), 0.97, back);
  const ground = t < T.drop ? lerp(GY, LOW, to) : lerp(LOW, MID, back);
  p.x = 0.42 * side + 0.72 * (1 - to) + 0.74 * to * back; p.z = -1.2 * (1 - to); p.y = ground - FLOOR * s;
  for (const [a, b, h] of hops) {
    p.y += arc(t, a, b, h); const k = air(t, a, b); p.wing += k * (0.6 + 0.5 * Math.sin((t - a) * 38)); p.legs[0] += 0.45 * k; p.legs[1] -= 0.4 * k;
    p.squash += 0.2 * ring(t, b, 2.4, 6) - 0.08 * k; p.swing += 0.22 * ring(t, b, 2.2, 3.6);
  }
  p.squash += 0.12 * crouch(t, T.leave - 0.2, T.leave) + 0.12 * crouch(t, T.drop - 0.25, T.drop + 0.05);
  p.wide = keys(t, [[T.open + 0.1, 0], [T.bang, 1], [1.5, 0.6], [1.8, 0], [T.better, 0], [T.better + 0.2, 0.8], [T.card, 0.8], [T.card + 0.6, 0]]);
  // beside the phone: watches it, pecks at every tap, bounces when the numbers come down
  p.look = side * (0.2 + 0.05 * Math.sin(t * 1.9)); p.turn = side * 0.12 * Math.sin(t * 1.3);
  for (const a of [T.drug, T.go, T.dose]) { const k = smooth(prog(t, a - 0.22, a - 0.02)) * (1 - smooth(prog(t, a + 0.02, a + 0.25))); p.lean += 0.2 * k; p.look -= 0.28 * k; p.swing += 0.14 * ring(t, a, 2.4, 4); }
  p.y += arc(t, T.card, T.card + 0.32, 0.2) + arc(t, T.card + 0.42, T.card + 0.7, 0.12); p.wing += 0.9 * air(t, T.card, T.card + 0.75) * Math.abs(Math.sin((t - T.card) * 16)); p.squash += 0.1 * ring(t, T.card + 0.32, 2.4, 7) + 0.1 * ring(t, T.card + 0.7, 2.4, 7);
  // onto the wordmark
  if (t > T.take) { const u = prog(t, T.take, T.lock), rise = END_Y - MID; p.y = MID - FLOOR * s + (u < 0.62 ? (rise + 1.35) * outCubic(u / 0.62) : rise + 1.35 * (1 - Math.pow((u - 0.62) / 0.38, 2))); }
  p.x -= 0.1 * smooth(prog(t, T.take, T.lock));
  const k = air(t, T.take, T.lock); p.squash += 0.17 * crouch(t, T.gather, T.take) - 0.1 * k + 0.2 * ring(t, T.lock, 2.6, 6);
  p.wing += k * (0.7 + 0.5 * Math.sin((t - T.take) * 36)); p.legs[0] += 0.5 * k; p.legs[1] -= 0.4 * k; p.swing += 0.2 * ring(t, T.lock, 2.2, 3.2);
  p.blink = clamp(1.5 * [1.75, 3.6, 5.2, 7.6, 8.7, 10.5, 14.0, 16.38, 18.5, 18.7].reduce((m, b) => Math.max(m, t > b - 0.06 && t < b + 0.1 ? 1 - Math.abs((t - b - 0.02) / 0.08) : 0), 0));
  p.ground = ground + (t > T.take ? (END_Y - MID) * prog(t, T.take, T.lock) : 0);
  return p;
}
async function seek(t) {
  const shake = 0.06 * ring(t, T.bang, 9, 9) + 0.09 * ring(t, T.hop1, 9, 9) + 0.1 * ring(t, T.logo, 9, 9), flat = smooth(prog(t, T.take, T.lock)), pitch = lerp(0.1, 0.05, flat), dist = keys(t, [[0, 22.4], [T.leave, 21.4], [T.land, 21.6], [T.take, 21.8], [T.lock, 22.8], [DUR, 22.2]]);
  cam.position.set(0, Math.sin(pitch) * dist + shake, Math.cos(pitch) * dist); cam.lookAt(0, shake, 0);
  // doors: a push, hard against the wall, a rebound
  const a = t < T.bang ? 1.85 * inCubic(prog(t, T.open - 0.05, T.bang)) ** 0.7 : 1.85 - 0.5 * Math.abs(ring(t, T.bang, 1.3, 3.2));
  doors.forEach(({ piv, side }) => { piv.rotation.y = -side * -a; });
  const go = inCubic(prog(t, T.leave - 0.25, T.leave + 0.45)); wall.visible = go < 1; wall.position.z = go * 24; wall.position.y = go * 3.4;
  glow.material.opacity = 1 - smooth(prog(t, T.leave, T.leave + 0.5)); glow.visible = glow.material.opacity > 0;
  const p = duckPose(t); d.pose(p); const h = clamp((p.y + FLOOR * p.s - p.ground) / 4);
  duckSh.visible = t < T.take + 0.2; duckSh.position.set(p.x + 0.1, p.ground + 0.02, p.z); duckSh.scale.setScalar(p.s * (1 - 0.45 * h)); duckSh.material.opacity = (1 - h) * 0.95;
  bits.forEach((f) => f(t)); lines.forEach((l) => l(t)); end(t, { at: T.logo, land: T.lock, shine: T.shine });
  await phonePose(t); renderer.render(scene, cam);
}
window.seek = seek; window.DUR = DUR; window.CUES = CUES; window.COVER = 1.5; await seek(+(q.get('t') || 0)); window.ready = true;
