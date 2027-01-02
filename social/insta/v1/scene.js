import * as THREE from 'three';
import { makeDuck, outline, toon, FLOOR, INK } from '../lib/duck.js';
import { makeEnd } from '../lib/end.js';
import { makeLine } from '../lib/line.js';
import { clamp, lerp, prog, smooth, outCubic, inCubic, outBack, ring, keys, rng } from '../lib/time.js';
import { DUR, T, RUN_W, LINES, PAPERS, CUES, arrive } from './timeline.js';
import { CW, CH, sheet, face } from './cards.js';

const q = new URLSearchParams(location.search);
if (q.has('safe')) document.getElementById('safe').style.display = 'block';
await Promise.all([document.fonts.load('700 100px "Readex Pro"', 'ملخصات A'), document.fonts.load('600 60px "Readex Pro"', 'a')]);

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2); renderer.setSize(1080, 1920, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1080 / 1920, 0.1, 200);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8fb5a2, 1.75));
const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(-3, 6, 6); scene.add(key);

const GY = -3.0;                                          // the floor; 1 unit ≈ 168 px around the duck
const d = makeDuck(); scene.add(d.duck);

// soft shadow on the floor
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(3,14,9,.75)'); r.addColorStop(1, 'rgba(3,14,9,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const shadow = (w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };
const duckSh = shadow(4, 1.9);

// papers: bent sheets and thick booklets
const PW = 1.25, PH = 1.66;
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const pages = [0, 1, 2].map((s) => tex(480, 640, (g) => sheet(g, 480, 640, s)));
const COVER = [['#34D399', '#0E8F66'], ['#FBF6EC', '#34D399'], ['#F6B23A', '#B9741A']];
const covers = COVER.map(([a, b]) => tex(480, 640, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 480, 640); g.fillStyle = b; g.fillRect(404, 0, 76, 640);
  g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect(70, 90, 270, 150, 18); g.fill(); g.fillStyle = '#1a120c'; g.beginPath(); g.roundRect(110, 130, 190, 20, 10); g.roundRect(150, 178, 110, 20, 10); g.fill();
}));
const bookGeo = new THREE.BoxGeometry(PW * 1.12, PH * 1.05, 0.26);
const sheetGeo = () => new THREE.PlaneGeometry(PW, PH, 10, 10);
const bend = (geo, k) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / PW; p.setZ(i, k * x * x * 2); } p.needsUpdate = true; };
const papers = PAPERS.map((p) => {
  let m;
  if (p.k === 'b') {
    const page = toon(0xfbf6ec), cov = new THREE.MeshToonMaterial({ map: covers[p.c] });
    m = new THREE.Mesh(bookGeo, [page, new THREE.MeshToonMaterial({ color: COVER[p.c][1] }), page, page, cov, cov]); outline(m, 0.05);
  } else m = new THREE.Mesh(sheetGeo(), new THREE.MeshBasicMaterial({ map: pages[p.i % 3], side: THREE.DoubleSide, transparent: true, alphaTest: 0.4 }));
  m.rotation.order = 'YXZ'; scene.add(m);
  const sh = p.k === 'h' ? null : shadow(1.9, 2.1); if (sh) sh.renderOrder = -1;
  return { p, m, sh };
});

// cards
const cardBack = tex(CW / 2, CH / 2, (g) => sheet(g, CW / 2, CH / 2, 0));
const cards = [0, 1, 2].map((n) => {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const grp = new THREE.Group(), geo = new THREE.PlaneGeometry(CW / 560, CH / 560);
  const mat = (m) => new THREE.MeshBasicMaterial({ map: m, transparent: true, alphaTest: 0.35 });
  const f = new THREE.Mesh(geo, mat(map)), b = new THREE.Mesh(geo, mat(cardBack)); b.rotation.y = Math.PI; f.position.z = 0.01; b.position.z = -0.01; grp.add(f, b); scene.add(grp);
  return { grp, g, map, f, b };
});
// small stuff: dust on the brake and the landings, the site's capsules when the word hits
const R = rng(21);
const puff = (n, at, x, y, spread) => Array.from({ length: n }, (_, i) => { const m = outline(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), toon(0xd1fae5)), 0.12); scene.add(m); return { m, at: at + R() * 0.05, x, y, a: (i / (n - 1) - 0.5) * 2 * spread, v: 0.9 + R() * 1.1, s: 0.13 + R() * 0.14, up: 0.2 + R() * 0.5, len: 0.4 + R() * 0.25 }; });
const puffs = [...[0, 1, 2, 3].flatMap((i) => puff(3, T.skid + 0.05 + i * 0.09, -0.3 - i * 0.14, GY, 0.5)), ...puff(9, T.stomp, 0, GY, 1.9), ...puff(6, T.fall, 2.1, GY, 1.1)];
const capGeo = new THREE.CapsuleGeometry(0.5, 1, 6, 20);
{ const pos = capGeo.attributes.position, cols = [], a = new THREE.Color(0x34d399), b = new THREE.Color(0xfbf6ec); for (let i = 0; i < pos.count; i++) { const c = pos.getY(i) > 0 ? a : b; cols.push(c.r, c.g, c.b); } capGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); }
const caps = Array.from({ length: 22 }, (_, i) => { const m = outline(new THREE.Mesh(capGeo, new THREE.MeshToonMaterial({ vertexColors: true })), 0.1); scene.add(m); const s = i % 2 ? 1 : -1; return { m, vx: s * (1.6 + R() * 3.4), vy: 2.5 + R() * 6, r: [R() * 6, R() * 6], w: [R() * 8 - 4, R() * 8 - 4], s: 0.11 + R() * 0.07, z: -1.5 - R() * 1.5 }; });

const under = document.getElementById('under'), over = document.getElementById('over');
const end = makeEnd(under);
const lines = [makeLine(over, ['مين', 'هاي', 'البطة؟'], { at: LINES.who[0], out: LINES.who[1], hi: 2, from: 0.86, step: 0.12 }), makeLine(over, ['ضايع', 'بين', 'الملازم؟'], { at: LINES.lost[0], out: LINES.lost[1], hi: 2 })];

const G = 30, END_Y = 0.22;                               // END_Y: her feet on the wordmark
const startles = [T.fall + 0.12, 3.05 + 0.1, 3.82 + 0.1];
function duckPose(t) {
  const p = { s: 0.97, y: GY - FLOOR, breath: t * 2.6, legs: [0, 0] };
  // enters running, brakes past the middle, rocks back
  const v = 4.1, x0 = v * T.skid + 0.35, REST = 0.62;
  if (t < T.skid) { p.x = x0 - v * t; p.mv = 1; p.run = t * RUN_W; }
  else {
    const k = prog(t, T.skid, T.stop); p.x = 0.35 + 0.1 * outCubic(k) + (REST - 0.45) * smooth(prog(t, T.stop + 0.1, T.stop + 0.55));
    p.mv = (1 - prog(t, T.skid, T.skid + 0.1)) + (prog(t, T.stop + 0.1, T.stop + 0.2) * (1 - prog(t, T.stop + 0.45, T.stop + 0.55))) * 0.35;
    p.run = T.skid * RUN_W + Math.max(0, Math.min(t, T.stop + 0.55) - T.stop - 0.1) * 14;
  }
  p.lean = keys(t, [[T.skid - 0.12, 0.05], [T.skid + 0.1, -0.3, outCubic], [T.stop - 0.08, -0.26], [T.stop + 0.14, 0.1], [T.stop + 0.32, -0.02], [T.stop + 0.5, 0]]);
  const brace = keys(t, [[T.skid, 0], [T.skid + 0.1, 1], [T.stop, 1], [T.stop + 0.15, 0]]); p.legs = [-0.55 * brace, -0.3 * brace];
  p.swing = 0.05 * Math.sin((p.run || 0) * 2 + 1) * (p.mv || 0) + 0.32 * ring(t, T.skid + 0.04, 1.6, 3.2);
  p.squash = 0.07 * ring(t, T.stop, 2.6, 7);
  p.look = 0; p.wide = 0; p.wing = 0;
  // every heavy booklet makes her jump a little; the first one most
  startles.forEach((s, i) => {
    const a = [1, 0.45, 0.45][i], u = (t - s) / 0.34; if (u > 0 && u < 1) p.y += 0.62 * a * 4 * u * (1 - u);
    p.squash += -0.1 * a * ring(t, s, 2.4, 7); p.wing += (u > 0 && u < 1.5 ? Math.abs(Math.sin(u * 9)) * 0.9 * a * (1 - u / 1.5) : 0); p.swing += 0.16 * a * ring(t, s + 0.05, 2.4, 4);
  });
  p.wide = keys(t, [[T.fall + 0.05, 0], [T.fall + 0.16, 1], [4.9, 0.8], [5.2, 0], [T.stomp, 0]]);
  p.look = keys(t, [[T.stop + 0.6, 0], [T.fall + 0.1, 0], [T.fall + 0.35, -0.08], [2.85, 0.2], [3.0, 0.26], [3.25, 0.1], [3.7, 0.28], [4.3, 0.3], [4.66, 0.3], [4.74, -0.06, outCubic], [5.0, 0.02], [T.stomp, 0]]);
  p.turn = keys(t, [[2.5, 0], [2.7, -0.35], [2.95, -0.35], [3.15, 0.25], [3.6, 0.25], [3.9, -0.25], [4.3, 0], [5, 0]]);
  // sheet on the head: she sinks, waits, shakes
  p.squash += 0.1 * ring(t, 4.72, 2, 6); p.turn += 0.22 * Math.sin((t - 5.0) * 34) * smooth(prog(t, 4.98, 5.08)) * (1 - smooth(prog(t, 5.25, 5.4)));
  // jump 1: crouch, up, hard landing
  const jump = (a, b, h, y0, y1) => { const u = (t - a) / (b - a); return lerp(y0, y1, clamp(u)) + (u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0); };
  p.y += jump(T.take1, T.stomp, 1.5, 0, 0);
  const crouch = (a, b) => smooth(prog(t, a, b - 0.1)) * (1 - prog(t, b - 0.04, b + 0.06));
  p.squash += 0.18 * crouch(T.crouch, T.take1) - 0.12 * smooth(prog(t, T.take1, T.take1 + 0.1)) * (1 - prog(t, T.stomp - 0.12, T.stomp)) + 0.26 * ring(t, T.stomp, 2.3, 6);
  const air = (a, b) => smooth(prog(t, a, a + 0.1)) * (1 - smooth(prog(t, b - 0.08, b + 0.04)));
  p.wing += air(T.take1, T.stomp) * (0.7 + 0.5 * Math.sin((t - T.take1) * 38));
  p.legs[0] += 0.5 * air(T.take1, T.stomp); p.legs[1] += -0.4 * air(T.take1, T.stomp);
  p.swing += 0.26 * ring(t, T.stomp, 2.2, 3.4) + 0.14 * air(T.take1, T.stomp);
  // the cards: she looks up, a small nod at each turn
  p.look += 0.3 * smooth(prog(t, T.stomp + 0.35, T.stomp + 0.7)) * (1 - smooth(prog(t, T.gather, T.gather + 0.2)));
  T.cards.forEach((c) => { p.squash += -0.06 * ring(t, c + 0.15, 2.2, 6); p.wing += 0.5 * Math.abs(Math.sin(prog(t, c + 0.15, c + 0.55) * Math.PI * 3)) * (1 - prog(t, c + 0.15, c + 0.55)); p.swing += 0.08 * ring(t, c + 0.18, 2, 3.5); });
  // jump 2: up, hangs, comes down on the wordmark
  const rise = END_Y - GY;
  if (t > T.take2) {
    const u = prog(t, T.take2, T.land); p.y = GY - FLOOR + (u < 0.62 ? (rise + 1.35) * outCubic(u / 0.62) : rise + 1.35 * (1 - Math.pow((u - 0.62) / 0.38, 2)));
  }
  p.x += 0.02 * smooth(prog(t, T.take2, T.land));
  p.squash += 0.17 * crouch(T.gather, T.take2) - 0.12 * smooth(prog(t, T.take2, T.take2 + 0.1)) * (1 - prog(t, T.land - 0.1, T.land)) + 0.2 * ring(t, T.land, 2.6, 6);
  p.wing += air(T.take2, T.land) * (0.7 + 0.5 * Math.sin((t - T.take2) * 36)); p.legs[0] += 0.5 * air(T.take2, T.land); p.legs[1] += -0.4 * air(T.take2, T.land);
  p.swing += 0.2 * ring(t, T.land, 2.2, 3.2) + 0.03 * Math.sin(t * 2.6 + 1);
  p.blink = [1.95, 5.1, 7.02, 9.5, 11.5, 13.5, 14.9, 15.1].reduce((m, b) => Math.max(m, t > b - 0.06 && t < b + 0.1 ? 1 - Math.abs((t - b - 0.02) / 0.08) : 0), 0);
  p.blink = clamp(p.blink * 1.5);
  return p;
}
const slotPos = (n) => new THREE.Vector3([2.12, 0, -2.12][n], 2.2, 0);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const bez = (a, b, c, e, k) => a.clone().multiplyScalar((1 - k) ** 3).addScaledVector(b, 3 * k * (1 - k) ** 2).addScaledVector(c, 3 * k * k * (1 - k)).addScaledVector(e, k ** 3);
const tmpH = new THREE.Vector3();
function paperPose({ p, m, sh }, t) {
  const from = p.k === 's' ? p.at - 1.5 : p.at - 0.72, gone = arrive(p);
  m.visible = t > from && t < gone; if (sh) sh.visible = false; if (!m.visible) return;
  const restY = GY + (p.k === 'b' ? 0.15 + p.lvl * 0.3 : 0.05 + p.i * 0.006);
  let pos, rx = -Math.PI / 2, ry = 0, rz = p.rot, bendK = 0.03;
  if (p.k === 'h') {                                     // rests on her head until the jump throws it
    const headTop = d.head.localToWorld(tmpH.set(-0.17, 1.02, 0)).clone(); const k = prog(t, from, p.at);
    pos = k < 1 ? v3(lerp(headTop.x - 1.3, headTop.x, k) + Math.sin(k * 8) * 0.45 * (1 - k), lerp(5.6, headTop.y, k), headTop.z + 0.1) : headTop;
    rx = -1.2; rz = 1.25 + Math.sin(k * 8) * 0.4 * (1 - k); bendK = -0.34 - 0.1 * ring(t, p.at, 2.5, 5);
  } else if (t < p.at) {
    const k = prog(t, from, p.at);
    if (p.k === 'b') { pos = v3(p.x, restY + (1 - k * k) * 8.2, p.z); rz = p.rot + (1 - k) * 2.2; rx = -Math.PI / 2 + (1 - k) * 1.5 * (p.i % 2 ? 1 : -1); }
    else { const s = Math.sin(k * 9 + p.ph) * (1 - k * k); pos = v3(p.x + s * p.sway, restY + (1 - k) * 7.4 + Math.abs(s) * 0.25, p.z); rx = -Math.PI / 2 + s * 0.8; ry = s * 0.55; rz = p.rot + (1 - k) * 1.5; bendK = 0.12 + 0.12 * Math.cos(k * 9 + p.ph); }
  } else { pos = v3(p.x, restY, p.z); if (p.k === 'b') { const b = (t - p.at) / 0.18; if (b < 1) pos.y += 0.16 * 4 * b * (1 - b); rx += 0.05 * ring(t, p.at, 4, 9); } }
  const u = (t - T.stomp - p.go * 0.5) / (p.len + p.go * 0.5);
  if (u > 0) {                                            // thrown up, round her, into its pile
    const k = smooth(u), e = slotPos(p.slot), side = pos.x >= 0 ? 1 : -1;
    pos = bez(pos, v3(pos.x + side * 0.9, GY + 4, pos.z + 1.2), v3(side * -2.4, 3.4, 1.6), e, k);
    rx = lerp(rx, 0, smooth(u * 1.25)); ry = lerp(ry, 0, k) + Math.sin(k * Math.PI) * 1.6 * side; rz = lerp(rz, p.rot * 0.15, k) + (1 - k) * k * 5 * side; bendK = lerp(bendK, 0, k) + 0.25 * Math.sin(k * Math.PI);
    m.scale.setScalar(lerp(1, 0.95, k));
  } else m.scale.setScalar(1);
  m.position.copy(pos); m.rotation.set(rx, ry, rz); if (p.k !== 'b') bend(m.geometry, bendK);
  if (sh && p.lvl === 0) { const hgt = clamp((pos.y - GY) / 6); sh.visible = true; sh.position.set(pos.x, GY + 0.01, pos.z); sh.material.opacity = 0.8 * (1 - hgt) ** 2; }
}
function cardPose(n, t) {
  const c = cards[n], C = T.cards, first = Math.min(...PAPERS.filter((p) => p.slot === n).map(arrive));
  c.grp.visible = t > first && t < T.logo; if (!c.grp.visible) return;
  const at = C[n], next = C[n + 1] ?? 99, a = slotPos(n);
  // where it stands: waiting pile → in front → put aside, small, on the right → all three meet
  const main = v3(0, 1.72, 1.4), wait = v3([0, -0.16, 0.14][n], 1.78 + n * 0.05, 1.2 - n * 0.2);   // a deck: what is next waits behind
  let pos = a, s = 0.82;
  const sh = smooth(prog(t, C[0] - 0.12, C[0] + 0.25)); if (n) { pos = a.lerp(wait, sh); s = lerp(0.82, 1.56, sh); }
  const go = prog(t, at - 0.1, at + 0.28), gk = outBack(go, 1.3); if (go > 0) { pos = pos.clone().lerp(main, gk); s = lerp(s, 1.62, gk); }
  const off = smooth(prog(t, next - 0.2, next + 0.16));                                                       // slides out to the right and tucks in at the back
  pos = pos.clone().lerp(v3([0.22, -0.2, 0][n], 1.84, 0.5 - n * 0.2), off); pos.x += 2.5 * Math.sin(off * Math.PI); pos.y += 0.3 * Math.sin(off * Math.PI); if (off > 0.02 && off < 0.5) pos.z = 1.9; s = lerp(s, 1.55, off);
  const turn = smooth(prog(t, at, at + T.flip)); let ry = Math.PI * (1 - turn);
  const bump = PAPERS.filter((p) => p.slot === n).reduce((m, p) => m + 0.05 * ring(t, arrive(p), 4, 12), 0); s *= 1 + bump;
  let rz = 0.03 * Math.sin(t * 1.7 + n * 2) + off * [-0.07, 0.06, 0][n] - 0.16 * Math.sin(off * Math.PI) + (1 - gk) * [-0.05, 0.05, -0.07][n]; pos = pos.clone(); pos.y += 0.05 * Math.sin(t * 2.1 + n);
  const J = prog(t, T.gather + n * 0.05, T.logo);
  if (J > 0) {                                            // a small pull back first, then they slam together
    const back = smooth(prog(J, 0, 0.42)), k = inCubic(prog(J, 0.42, 1));
    const spread = v3([2.0, 0, -2.0][n], 1.3, 0.5 + n * 0.06); pos.lerp(spread, back); s = lerp(s, 0.95, back); pos.lerp(v3([0.5, 0, -0.5][n], -1.35, 0.5 + n * 0.06), k); s = lerp(s, 0.7, k); rz = lerp(rz, [-0.16, 0, 0.16][n] * (1 - k), back);
  }
  c.grp.position.copy(pos); c.grp.scale.setScalar(s); c.grp.rotation.set(0, ry, rz); if (Math.abs(Math.cos(ry)) < 0.06) c.grp.visible = false;   // edge-on it is only a stray line
  const dim = 1 - 0.22 * off * (1 - prog(t, T.gather, T.gather + 0.2)) - 0.16 * (n ? sh * (1 - clamp(go * 3)) : 0); [c.f, c.b].forEach((m) => m.material.color.setScalar(dim));
  face(c.g, n, t - at - T.flip / 2); c.map.needsUpdate = true;
}
function seek(t) {
  const shake = 0.13 * ring(t, T.stomp, 9, 9) + 0.045 * ring(t, T.fall, 9, 10) + 0.1 * ring(t, T.logo, 9, 9);
  const flat = smooth(prog(t, T.take2, T.land)), pitch = lerp(0.2, 0.05, flat), dist = keys(t, [[0, 21.6], [2.2, 20.8], [5.3, 20.2], [T.stomp, 21.2], [7.4, 22], [T.take2, 22], [T.land, 22.8], [DUR, 22.2]]);
  const ty = lerp(-0.35, 0, flat);
  cam.position.set(0, ty + Math.sin(pitch) * dist + shake, Math.cos(pitch) * dist); cam.lookAt(0, ty + shake, 0);
  const p = duckPose(t); d.pose(p); d.duck.updateMatrixWorld(true);
  const h = clamp((p.y - GY + FLOOR) / 4); duckSh.position.set(p.x + 0.1, GY + 0.02, 0); duckSh.scale.setScalar(1 - 0.45 * h); duckSh.material.opacity = (1 - h) * 0.95;
  papers.forEach((x) => paperPose(x, t)); [0, 1, 2].forEach((n) => cardPose(n, t));
  for (const f of puffs) { const u = (t - f.at) / f.len; f.m.visible = u > 0 && u < 1; if (f.m.visible) { const k = outCubic(u); f.m.position.set(f.x + f.a * k * f.v, f.y + 0.12 + f.up * k, 0.9); f.m.scale.setScalar(f.s * (u < 0.25 ? u * 4 : 1 - smooth((u - 0.25) / 0.75)) + 0.001); } }
  for (const c of caps) { const u = t - T.logo; c.m.visible = u > 0 && u < 2.2; if (c.m.visible) { c.m.position.set(c.vx * u * 1.15, -1.2 + c.vy * u - 4.6 * u * u, c.z); c.m.rotation.set(c.r[0] + c.w[0] * u, 0, c.r[1] + c.w[1] * u); c.m.scale.setScalar(c.s * outBack(clamp(u * 6))); } }
  lines.forEach((l) => l(t)); end(t, { at: T.logo, land: T.land, shine: T.shine });
  renderer.render(scene, cam);
}
window.seek = seek; window.DUR = DUR; window.CUES = CUES;
// what the checks read: where the beak's tip and the toast are, and how far the toast is from the body
window.ready = true; seek(+(q.get('t') || 0));
if (q.has('play')) { const s = performance.now(); const f = () => { seek(((performance.now() - s) / 1000) % DUR); requestAnimationFrame(f); }; f(); }
