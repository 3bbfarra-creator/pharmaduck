// What videos 2 and 3 share: the renderer, soft shadows, canvas textures, the dust and the site's capsules.
import * as THREE from 'three';
import { outline, toon } from './duck.js';
import { clamp, smooth, outCubic, outBack, rng } from './time.js';
export async function makeStage() {
  await Promise.all([document.fonts.load('700 100px "Readex Pro"', 'ملخصات A'), document.fonts.load('600 60px "Readex Pro"', 'a')]);
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(2); renderer.setSize(1080, 1920, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1080 / 1920, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8fb5a2, 1.75));
  const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(-3, 6, 6); scene.add(key);
  const R = rng(21);
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const blob = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(3,14,9,.75)'); r.addColorStop(1, 'rgba(3,14,9,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const shadow = (w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };
  // dust where something lands: call the result with t
  const dust = (n, at, x, y, spread, s = 1) => {
    const ps = Array.from({ length: n }, (_, i) => { const m = outline(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), toon(0xd1fae5)), 0.12); scene.add(m); return { m, at: at + R() * 0.05, a: (i / (n - 1) - 0.5) * 2 * spread, v: 0.9 + R() * 1.1, s: (0.13 + R() * 0.14) * s, up: 0.2 + R() * 0.5, len: 0.4 + R() * 0.25 }; });
    return (t) => ps.forEach((f) => { const u = (t - f.at) / f.len; f.m.visible = u > 0 && u < 1; if (f.m.visible) { const k = outCubic(u); f.m.position.set(x + f.a * k * f.v, y + 0.12 + f.up * k, 0.9); f.m.scale.setScalar(f.s * (u < 0.25 ? u * 4 : 1 - smooth((u - 0.25) / 0.75)) + 0.001); } });
  };
  // the site's two-colour capsules, thrown up from y
  const capGeo = new THREE.CapsuleGeometry(0.5, 1, 6, 20);
  { const pos = capGeo.attributes.position, cols = [], a = new THREE.Color(0x34d399), b = new THREE.Color(0xfbf6ec); for (let i = 0; i < pos.count; i++) { const c = pos.getY(i) > 0 ? a : b; cols.push(c.r, c.g, c.b); } capGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); }
  const capsules = (n, at, y) => {
    const cs = Array.from({ length: n }, (_, i) => { const m = outline(new THREE.Mesh(capGeo, new THREE.MeshToonMaterial({ vertexColors: true })), 0.1); scene.add(m); const s = i % 2 ? 1 : -1; return { m, vx: s * (1.6 + R() * 3.4), vy: 2.5 + R() * 6, r: [R() * 6, R() * 6], w: [R() * 8 - 4, R() * 8 - 4], s: 0.11 + R() * 0.07, z: -1.5 - R() * 1.5 }; });
    return (t) => cs.forEach((c) => { const u = t - at; c.m.visible = u > 0 && u < 2.2; if (c.m.visible) { c.m.position.set(c.vx * u * 1.15, y + c.vy * u - 4.6 * u * u, c.z); c.m.rotation.set(c.r[0] + c.w[0] * u, 0, c.r[1] + c.w[1] * u); c.m.scale.setScalar(c.s * outBack(clamp(u * 6))); } });
  };
  return { renderer, scene, cam, tex, shadow, dust, capsules };
}
