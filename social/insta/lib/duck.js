// The site's 3D duck, copied from createDuckEngine (apps/web/src/pages/HomePage.jsx). What differs follows the
// Instagram profile picture: softer shading, and the toast faces the viewer and hangs by its corner from the beak.
import * as THREE from 'three';

export const INK = 0x1a120c;
const WHITE = 0xffffff, ORANGE = 0xfbb125, ORANGE_DARK = 0xe38a14, CRUST = 0xd08c38, CRUMB = 0xf3e4a4;
export const gradientMap = new THREE.DataTexture(new Uint8Array([138, 212, 255]), 3, 1, THREE.RedFormat);
gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter; gradientMap.needsUpdate = true;
export const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap });
export const outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
export function outline(mesh, th = 0.06) {
  if (!th) return mesh;
  mesh.geometry.computeBoundingSphere();
  const shell = new THREE.Mesh(mesh.geometry, outlineMat);
  shell.scale.setScalar(1 + th / mesh.geometry.boundingSphere.radius);
  mesh.add(shell); return mesh;
}
const sphereGeo = new THREE.SphereGeometry(1, 64, 48);
function blob(color, pos, scale, rot = [0, 0, 0], th = 0.06) {
  const m = new THREE.Mesh(sphereGeo, toon(color));
  m.position.set(...pos); m.scale.set(...scale); m.rotation.set(...rot);
  return outline(m, th);
}
// bread with two lobes; its origin is the corner the beak holds (the right lobe)
const GRIP = [0.68, 0.5], TS = 1.12;
function breadShape(inset = 0) {
  const s = new THREE.Shape(), w = 0.6 - inset, b = -0.62 + inset, r = 0.14;
  const X = (x) => x - GRIP[0], Y = (y) => y - GRIP[1];
  s.moveTo(X(-w + r), Y(b)); s.lineTo(X(w - r), Y(b)); s.quadraticCurveTo(X(w), Y(b), X(w), Y(b + r));
  s.lineTo(X(w), Y(0.1));
  s.bezierCurveTo(X(w + 0.3), Y(0.24), X(w + 0.2), Y(0.74 - inset), X(0.36), Y(0.74 - inset));
  s.bezierCurveTo(X(0.18), Y(0.74 - inset), X(0.06), Y(0.66 - inset), X(0), Y(0.56 - inset));
  s.bezierCurveTo(X(-0.06), Y(0.66 - inset), X(-0.18), Y(0.74 - inset), X(-0.36), Y(0.74 - inset));
  s.bezierCurveTo(X(-w - 0.2), Y(0.74 - inset), X(-w - 0.3), Y(0.24), X(-w), Y(0.1));
  s.lineTo(X(-w), Y(b + r)); s.quadraticCurveTo(X(-w), Y(b), X(-w + r), Y(b));
  return s;
}
function makeToast() {
  const g = new THREE.Group(), D = 0.16;
  const ext = (sh, depth, z, mat) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 32 }), mat); m.position.z = z; g.add(m); return m; };
  ext(breadShape(), D, -D / 2, new THREE.MeshBasicMaterial({ color: CRUST }));
  ext(breadShape(0.15), D + 0.02, -D / 2 - 0.01, new THREE.MeshBasicMaterial({ color: CRUMB }));
  ext(breadShape(-0.055), D + 0.02, -D / 2 - 0.01, outlineMat);            // the ink edge, seen from behind only
  for (const pts of [[[-0.28, 0.1], [-0.17, 0.26], [-0.07, 0.1], [0.03, 0.26]], [[-0.03, -0.2], [0.08, -0.04], [0.18, -0.2], [0.28, -0.04]]]) {
    const path = new THREE.CurvePath();
    for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(pts[i - 1][0] - GRIP[0], pts[i - 1][1] - GRIP[1], 0), new THREE.Vector3(pts[i][0] - GRIP[0], pts[i][1] - GRIP[1], 0)));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 40, 0.014, 8), new THREE.MeshBasicMaterial({ color: 0xc08a45 }));
    tube.position.z = D / 2 + 0.012; g.add(tube);
  }
  g.scale.setScalar(TS);
  return g;
}
function footShape() {
  const f = new THREE.Shape();
  f.moveTo(0.06, 0.035); f.lineTo(-0.34, 0.2); f.quadraticCurveTo(-0.3, 0.08, -0.45, 0.0);
  f.quadraticCurveTo(-0.3, -0.08, -0.34, -0.2); f.lineTo(0.06, -0.035); f.closePath(); return f;
}

export const FLOOR = -1.18;   // the feet, in the duck's own space
const YAW = 0.3;
export function makeDuck() {
  const duck = new THREE.Group(), rig = new THREE.Group(); duck.add(rig);
  rig.add(blob(WHITE, [0, 0, 0], [1.35, 0.82, 0.88]));
  rig.add(blob(WHITE, [1.18, 0.34, 0], [0.55, 0.3, 0.38], [0, 0, 0.6]));
  const wings = [1, -1].map((side) => {
    const p = new THREE.Group(); p.position.set(-0.15, 0.3, 0.74 * side);
    p.add(blob(WHITE, [0.42, -0.14, 0.06 * side], [0.62, 0.32, 0.13], [0, 0, -0.28]));
    p.userData.side = side; rig.add(p); return p;
  });
  const head = new THREE.Group(); head.position.set(-0.75, 0.45, 0); rig.add(head);
  const H = (x, y, z) => [x + 0.75, y - 0.45, z];
  head.add(blob(WHITE, H(-0.92, 0.78, 0), [0.62, 0.6, 0.58]));
  const eyes = [0.39, -0.39].map((z) => blob(INK, H(-1.31, 1.0, z), [0.065, 0.085, 0.05], [0, 0, 0], 0));
  const glint = blob(0xffffff, H(-1.34, 1.03, 0.43), [0.02, 0.025, 0.015], [0, 0, 0], 0);
  head.add(...eyes, glint);
  head.add(blob(ORANGE, H(-1.54, 0.72, 0), [0.46, 0.15, 0.24], [0, 0, 0.2], 0.05));
  head.add(blob(ORANGE_DARK, H(-1.43, 0.53, 0), [0.24, 0.09, 0.17], [0, 0, 0.1], 0.04));
  const toast = makeToast(); toast.position.set(...H(-1.84, 0.64, -0.36));   // just behind the beak, so the beak's ink stays whole over the corner it holds
  head.add(toast);
  const footGeo = new THREE.ExtrudeGeometry(footShape(), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  footGeo.rotateX(-Math.PI / 2); footGeo.center();
  const legGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.36, 16);
  const legs = [1, -1].map((side) => {
    const hip = new THREE.Group(); hip.position.set(0.05, -0.6, 0.32 * side);
    const leg = outline(new THREE.Mesh(legGeo, toon(ORANGE)), 0.03); leg.position.y = -0.18;
    const foot = outline(new THREE.Mesh(footGeo, toon(ORANGE)), 0.03); foot.position.set(-0.16, -0.37, 0);
    hip.add(leg, foot); hip.userData.phase = side > 0 ? 0 : Math.PI; rig.add(hip); return hip;
  });

  // true when the toast, turned by tz, comes closer to the body or the head than the two ink lines and a gap
  const edge = [[0.6, -0.62], [0.6, -0.4], [0.6, -0.15], [0.6, 0.1], [0.74, 0.25], [0.77, 0.4], [0.3, -0.62], [-0.2, -0.62]].map(([x, y]) => [(x - GRIP[0]) * TS, (y - GRIP[1]) * TS]);
  function near(tz, hz) {
    const c = Math.cos(tz), s = Math.sin(tz), C = Math.cos(hz), S = Math.sin(hz);
    return edge.some(([x, y]) => {
      const hx = toast.position.x + x * c - y * s, hy = toast.position.y + x * s + y * c;
      const rx = head.position.x + hx * C - hy * S, ry = head.position.y + hx * S + hy * C;
      return Math.hypot(rx / 1.49, ry / 0.97) < 1;
    });
  }
  // p: x, y, squash, lean, run (phase), mv (0..1), head, look, wing, blink, wide, swing, legs [l, r], breath
  function pose(p) {
    const mv = p.mv || 0, run = p.run || 0, sq = p.squash || 0;
    duck.position.set(p.x || 0, p.y || 0, p.z || 0);
    duck.rotation.y = YAW + (p.yaw || 0);
    duck.scale.set((p.s || 1) * (1 + sq * 0.45), (p.s || 1) * (1 - sq), (p.s || 1) * (1 + sq * 0.45));
    rig.position.y = Math.abs(Math.sin(run)) * 0.15 * mv;
    rig.rotation.z = (0.07 + Math.sin(run * 2) * 0.025) * mv + (p.lean || 0);
    const br = 1 + 0.012 * Math.sin(p.breath || 0); rig.scale.set(1, br, br);
    legs.forEach((hip, i) => { hip.rotation.z = Math.sin(run + hip.userData.phase) * 0.85 * mv + (p.legs ? p.legs[i] : 0) - (p.lean || 0) * (1 - mv); });
    wings.forEach((w) => { w.rotation.x = w.userData.side * (0.06 + (Math.sin(run * 2) * 0.5 + 0.5) * 0.35 * mv + (p.wing || 0)); });
    head.rotation.z = Math.sin(run * 2 + 0.6) * 0.04 * mv - (p.look || 0);
    head.rotation.y = p.turn || 0;
    const k = (1 - 0.92 * (p.blink || 0)) * (1 + 0.3 * (p.wide || 0));
    eyes.forEach((e) => e.scale.set(0.065 * (1 + 0.3 * (p.wide || 0)), 0.085 * k, 0.05));
    glint.visible = (p.blink || 0) < 0.5;
    let tz = 0.17 - (p.swing || 0); for (let i = 0; i < 200 && near(tz, head.rotation.z); i++) tz -= 0.004;
    // faces the viewer whatever the head does; only swings away from the body, so it never touches it
    toast.rotation.set(0, -(YAW + (p.yaw || 0) + (p.turn || 0)) * 0.9, tz);
  }
  return { duck, rig, head, toast, pose };
}
