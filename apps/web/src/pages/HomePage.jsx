import React, { useState, useEffect, useRef, Suspense } from 'react';
import { pauseOffscreen } from '@/lib/power.js';
import { createPortal } from 'react-dom';
import { Helmet } from 'react-helmet';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, RefreshCw, ChevronLeft, ChevronDown, Home, Users, Star, Share2, BookOpen, Calculator, Map as MapIcon, GraduationCap, X } from 'lucide-react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { toast } from 'sonner';
import { sheetsApi } from '@/services/sheetsApi';
import { updateNewFiles, countNew, useNewFiles } from '@/lib/newFiles';
import { useLocalStats } from '@/hooks/useLocalStats';
import { getCustomIcon } from '@/utils/iconMatcher';
import { useLanguage } from '@/hooks/useLanguage';
import { useChickState } from '@/hooks/useChickState';

import SemesterGrid from '@/components/SemesterGrid';
import SubjectGrid from '@/components/SubjectGrid';
import CategoryGrid from '@/components/CategoryGrid';
import FileGrid from '@/components/FileGrid';
import SearchResults from '@/components/SearchResults';
import AnimatedChick from '@/components/AnimatedChick';
import TutorialButton from '@/components/TutorialButton';
import { useFavCount } from '@/components/FileCard';
import EditableText from '@/components/EditableText';
import { useInstall, promptInstall, dismissInstall } from '@/lib/utils';
import PushBell from '@/components/PushBell';
import { readGender, saveGender, drTitle } from '@/lib/gender';
import { findBySlug, slugPath } from '@/lib/shareSlugs';
import { Banner } from '@/components/DevLayer.jsx';
import { Words, BookLogo, ArrowFwd, ArrowBack, DuckSteps } from '@/components/PdUi';
import { accountsShown, currentAccount } from '@/lib/account';
import { useTw, tweakCard, orderList, flagOn, editProps, twEdit, TwIcon, SECTION_DEFAULTS } from '@/lib/tweaks';
// home tabs (2026-11-27): the drug guide and the dose calculator load only when their tab opens
const DrugsPage = React.lazy(() => import('@/pages/DrugsPage.jsx'));
const DoseCalculator = React.lazy(() => import('@/components/DoseCalculator.jsx'));
const HOME_TABS = ['years', 'drugs', 'dose'];

/* ======================= Green Edition: 3D duck, mini duck, journey map ======================= */
/* The 3D toon duck (three.js, loaded from a CDN on demand so the site bundle stays the same size).
   One engine draws the small duck under the top bar and, when the journey map is on screen, the walking
   duck on the map (canvas #jDuck). Ported from the Green Edition prototype. */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
let threePromise = null;
const loadThree = () => (threePromise ||= import(/* @vite-ignore */ THREE_URL));
// the small walking ducks wait until the page has loaded and the browser is idle (the start screen loads at once)
const whenIdle = () => new Promise((resolve) => {
  const go = () => (window.requestIdleCallback ? window.requestIdleCallback(() => resolve(), { timeout: 2500 }) : setTimeout(resolve, 1200));
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
});

// modes: hero = full-screen running duck (start screen), walkerOnly = draws only the duck walking on the journey map
function createDuckEngine(THREE, { canvas, hero, toast = () => {}, text = (k) => k, mode = 'mini', particles = true }) {
  const HERO = mode === 'hero', WALKER_ONLY = mode === 'walker';
  let alive = true, raf = 0;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (e) { return null; }
  const LOW_POWER = matchMedia('(pointer: coarse)').matches || innerWidth < 640;
  let pixelRatio = Math.min(window.devicePixelRatio, LOW_POWER ? 1.5 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.6, 10);

  const gradientMap = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
  gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.needsUpdate = true;
  const INK = 0x1a120c, WHITE = 0xfbf6ec, ORANGE = 0xf6a623, ORANGE_DARK = 0xe38a14, CRUST = 0xd48a3c, CRUMB = 0xf6dca4;
  const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap });
  const outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  function outline(mesh, thickness = 0.06) {
    if (!thickness) return mesh;
    mesh.geometry.computeBoundingSphere();
    const shell = new THREE.Mesh(mesh.geometry, outlineMat);
    shell.scale.setScalar(1 + thickness / mesh.geometry.boundingSphere.radius);
    mesh.add(shell);
    return mesh;
  }
  const sphereGeo = new THREE.SphereGeometry(1, 48, 32);
  function blob(color, pos, scale, rot = [0, 0, 0], th = 0.06) {
    const m = new THREE.Mesh(sphereGeo, toon(color));
    m.position.set(...pos); m.scale.set(...scale); m.rotation.set(...rot);
    return outline(m, th);
  }

  const duck = new THREE.Group(); scene.add(duck);
  const rig = new THREE.Group(); duck.add(rig);
  rig.add(blob(WHITE, [0, 0, 0], [1.35, 0.82, 0.88]));
  rig.add(blob(WHITE, [1.18, 0.34, 0], [0.55, 0.3, 0.38], [0, 0, 0.6]));
  const wings = [];
  for (const side of [1, -1]) {
    const pivot = new THREE.Group();
    pivot.position.set(-0.15, 0.3, 0.74 * side);
    pivot.add(blob(WHITE, [0.42, -0.14, 0.06 * side], [0.62, 0.32, 0.13], [0, 0, -0.28]));
    pivot.userData.side = side;
    rig.add(pivot); wings.push(pivot);
  }
  const head = new THREE.Group(); head.position.set(-0.75, 0.45, 0); rig.add(head);
  const H = (x, y, z) => [x + 0.75, y - 0.45, z];
  head.add(blob(WHITE, H(-0.92, 0.78, 0), [0.62, 0.6, 0.58]));
  const eyeL = blob(INK, H(-1.31, 1.0, 0.39), [0.065, 0.085, 0.05], [0, 0, 0], 0);
  const eyeR = blob(INK, H(-1.31, 1.0, -0.39), [0.065, 0.085, 0.05], [0, 0, 0], 0);
  const glint = blob(0xffffff, H(-1.34, 1.03, 0.43), [0.02, 0.025, 0.015], [0, 0, 0], 0);
  head.add(eyeL, eyeR, glint);
  head.add(blob(ORANGE, H(-1.5, 0.68, 0), [0.36, 0.12, 0.22], [0, 0, -0.12], 0.03));
  head.add(blob(ORANGE_DARK, H(-1.44, 0.55, 0), [0.28, 0.09, 0.18], [0, 0, 0.12], 0.03));
  function toastShape(k = 1) {
    const s = new THREE.Shape(); const w = 0.5 * k, h = 0.42 * k, r = 0.09 * k;
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h * 0.5);
    s.bezierCurveTo(w + 0.14 * k, h * 1.05, w * 0.3, h * 1.38, 0, h * 1.08);
    s.bezierCurveTo(-w * 0.3, h * 1.38, -w - 0.14 * k, h * 1.05, -w, h * 0.5);
    s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    return s;
  }
  const crustGeo = new THREE.ExtrudeGeometry(toastShape(1), { depth: 0.16, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.045, bevelSegments: 3, curveSegments: 28 }); crustGeo.center();
  const crumbGeo = new THREE.ExtrudeGeometry(toastShape(0.8), { depth: 0.262, bevelEnabled: false, curveSegments: 28 }); crumbGeo.center();
  const toastG = new THREE.Group();
  const crumbMeshFace = new THREE.Mesh(crumbGeo, toon(CRUMB)); crumbMeshFace.position.y = -0.02;
  toastG.add(outline(new THREE.Mesh(crustGeo, toon(CRUST)), 0.05), crumbMeshFace);
  const scribbleMat = new THREE.LineBasicMaterial({ color: 0x8a6a45 });
  const scribble = (pts, z) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(([x, y]) => new THREE.Vector3(x, y, z))), scribbleMat);
  for (const z of [0.132, -0.132]) {
    toastG.add(scribble([[-0.22, 0.05], [-0.16, 0.12], [-0.1, 0.02], [-0.04, 0.1], [0.02, 0.03]], z));
    toastG.add(scribble([[-0.05, -0.12], [0.03, -0.06], [0.1, -0.14], [0.18, -0.07]], z));
  }
  toastG.scale.setScalar(1.25); toastG.position.set(...H(-1.95, -0.05, 0)); toastG.rotation.set(0, 0, 0.5);
  head.add(toastG);

  // sleeping cap (night mode and pomodoro breaks)
  const capG = new THREE.Group();
  const capCone = outline(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 32), toon(0x34d399)), 0.04);
  capCone.position.y = 0.48;
  const capBand = outline(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 12, 32), toon(0xf3f7f1)), 0.03);
  capBand.rotation.x = Math.PI / 2;
  const capPom = outline(new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), toon(0xf3f7f1)), 0.03);
  capPom.position.y = 0.98;
  capG.add(capCone, capBand, capPom);
  capG.position.set(...H(-0.82, 1.24, 0)); capG.rotation.set(0, 0, -0.5); capG.scale.setScalar(0.82);
  capG.visible = !!window.pdNight;
  head.add(capG);
  function footShape() {
    const f = new THREE.Shape();
    f.moveTo(0.06, 0.035); f.lineTo(-0.34, 0.2); f.quadraticCurveTo(-0.3, 0.08, -0.45, 0.0);
    f.quadraticCurveTo(-0.3, -0.08, -0.34, -0.2); f.lineTo(0.06, -0.035); f.closePath();
    return f;
  }
  const footGeo = new THREE.ExtrudeGeometry(footShape(), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  footGeo.rotateX(-Math.PI / 2); footGeo.center();
  const legGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.36, 16);
  const legs = [];
  for (const side of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(0.05, -0.6, 0.32 * side);
    const leg = outline(new THREE.Mesh(legGeo, toon(ORANGE)), 0.03); leg.position.y = -0.18;
    const foot = outline(new THREE.Mesh(footGeo, toon(ORANGE)), 0.03); foot.position.set(-0.16, -0.37, 0);
    hip.add(leg, foot); hip.userData.phase = side > 0 ? 0 : Math.PI;
    rig.add(hip); legs.push(hip);
  }
  function radialTexture(inner, outer) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, inner); grad.addColorStop(1, outer); g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: radialTexture('rgba(0,0,0,0.55)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.18; shadow.scale.set(3.4, 1.4, 1); duck.add(shadow);

  scene.add(new THREE.HemisphereLight(0xf4fff8, 0x0f2a1d, 1.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x34d399, 1.25); rim.position.set(4, 2, -5); scene.add(rim);

  const CRUMBS = 55;
  const crumbMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), toon(CRUST), CRUMBS);
  const crumbData = []; const dummy = new THREE.Object3D();
  const rand = (a, b) => a + Math.random() * (b - a);
  function resetCrumb(d, anywhere) {
    d.x = anywhere ? rand(-9, 9) : rand(-11, -9); d.y = rand(-3.2, 3.4); d.z = rand(-7, 0.3);
    d.s = rand(0.035, 0.1); d.v = rand(1.2, 3.2); d.rx = rand(0, 6); d.ry = rand(0, 6); d.vr = rand(0.5, 2.5);
  }
  for (let i = 0; i < CRUMBS; i++) { const d = {}; resetCrumb(d, true); crumbData.push(d); }
  scene.add(crumbMesh); crumbMesh.visible = HERO && particles; // 2026-11-18: the start screen runs without the bread crumbs and pills

  // green-and-white capsules tumbling past with the crumbs
  const capGeo = new THREE.CapsuleGeometry(0.5, 1.0, 6, 16);
  {
    const pos = capGeo.attributes.position, cols = [];
    const top = new THREE.Color(0x34d399), bot = new THREE.Color(0xf3f7f1);
    for (let i = 0; i < pos.count; i++) { const c = pos.getY(i) > 0 ? top : bot; cols.push(c.r, c.g, c.b); }
    capGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  }
  const CAPS = 16;
  const capMesh = new THREE.InstancedMesh(capGeo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap }), CAPS);
  const capData = [];
  function resetCap(d, anywhere) {
    d.x = anywhere ? rand(-9, 9) : rand(-11, -9); d.y = rand(-3.2, 3.4); d.z = rand(-6, 0.2);
    d.s = rand(0.07, 0.14); d.v = rand(0.8, 2.0); d.rx = rand(0, 6); d.rz = rand(0, 6); d.vr = rand(0.4, 1.6);
  }
  for (let i = 0; i < CAPS; i++) { const d = {}; resetCap(d, true); capData.push(d); }
  scene.add(capMesh); capMesh.visible = HERO && particles;
  const lineGeo = new THREE.PlaneGeometry(1, 0.018);
  const lines = [];
  function resetLine(m, anywhere) {
    const u = m.userData; u.len = rand(0.8, 2.4); u.v = rand(7, 12); u.max = rand(0.06, 0.2);
    m.scale.x = u.len; m.position.set(anywhere ? rand(-8, 8) : rand(-12, -8), rand(-2.6, 0.4), rand(-1.5, 0.8));
  }
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.userData = {}; resetLine(m, true); m.visible = HERO; scene.add(m); lines.push(m);
  }

  const pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  const onPointer = (e) => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; };
  addEventListener('pointermove', onPointer);

  const paused = false; // the duck always runs

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }, { threshold: 0.02 }); io.observe(hero);

  // (2026-11-26) battery: when there is nothing to draw the loop stops completely (before, it woke up every frame only
  // to return). It starts again on: coming back to the app, a game closing (pd:power), the duck coming into view, the
  // menu closing or the start screen ending (pd:duck-wake). While only off screen or behind the menu it also looks
  // once a second, in case a change came without an event; in the background and during a game it does not look at all.
  let dozeT = 0;
  function wake() {
    if (!alive || raf) return;
    clearTimeout(dozeT); dozeT = 0;
    clock.getDelta();
    raf = requestAnimationFrame(tick);
  }
  function doze() {
    cancelAnimationFrame(raf); raf = 0;
    clearTimeout(dozeT); dozeT = 0;
    if (!document.hidden && !window.pdPause) dozeT = setTimeout(wake, 1000);
  }
  document.addEventListener('visibilitychange', wake);
  addEventListener('pd:power', wake);
  addEventListener('pd:duck-wake', wake);

  let camZ = 10, portrait = false;
  const DUCK_WIDTH = 5.6;
  const layout = { y: -1.5, s: 0.6, show: true };
  function resize() {
    const w = hero.clientWidth || 180, h = hero.clientHeight || 120;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    portrait = false;
    const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camZ = HERO ? Math.max(10, DUCK_WIDTH / (2 * halfTan * camera.aspect)) : 10;
    camera.updateProjectionMatrix();
    const worldPerPx = (2 * camZ * halfTan) / h;
    layout.show = true;
    layout.s = HERO
      ? Math.min(1, Math.min(w * 0.62, 560, h * 0.42 * (5.6 / 2.7)) * worldPerPx / 5.6)   // big, in the middle of the screen
      : Math.min(w * 0.94 * worldPerPx / 5.6, h * 0.7 * worldPerPx / 2.7);
    const cy = HERO ? h * 0.42 : h * 0.5;
    layout.y = (h / 2 - cy) * worldPerPx + 0.15 * layout.s;
    window.pdOrbitBase = { cx: w / 2, cy, rx: 0, ry: 0, dw: layout.s * 5.6 / worldPerPx, dh: layout.s * 2.7 / worldPerPx };
    window.pdOrbit = Object.assign(window.pdOrbit || {}, window.pdOrbitBase);
    applyGrowOrbit();
  }
  // the duck grows from a chick to full size during the first minute of each visit
  const GROW_SECS = 60;
  let growT = HERO ? GROW_SECS : 0, growStage = HERO ? 3 : 0, popStart = -1, growNow = HERO ? 1 : 0.4;
  let grabbed = HERO, failT = 0;   // the start-screen duck is already grown and running              // the chick keeps failing to pick up the toast until it's big enough
  const floorToast = toastG.clone(true);       // the toast lying on the floor while the chick can't lift it
  floorToast.rotation.set(-1.05, 0, 0.1);
  duck.add(floorToast);
  function applyGrowOrbit() {
    const b = window.pdOrbitBase, o = window.pdOrbit; if (!b || !o) return;
    const gs = growNow, k = 0.75 + 0.25 * gs;
    o.rx = b.rx * k; o.ry = b.ry * k; o.dw = b.dw * gs; o.dh = b.dh * gs;
    o.dcy = b.cy + (1 - gs) * b.dh * (1.18 / 2.7);
  }
  const GROW_MSG = ['', '', text('almost'), text('grown')];
  const dizzyEl = document.createElement('div');
  dizzyEl.className = 'sweat dizzy'; dizzyEl.setAttribute('aria-hidden', 'true'); dizzyEl.innerHTML = '<span>💫</span><span>⭐</span>';
  hero.append(dizzyEl);
  function updateDizzy(k) {
    const o = window.pdOrbit; if (!o) return;
    const on = k > 0.5;
    if (dizzyEl.classList.contains('on') !== on) dizzyEl.classList.toggle('on', on);
    if (on) { dizzyEl.style.left = (o.cx + (o.dw || 200) * 0.05) + 'px'; dizzyEl.style.top = ((o.dcy || o.cy) - (o.dh || 160) * 0.45) + 'px'; }
  }
  const sweatEl = document.createElement('div');
  sweatEl.className = 'sweat'; sweatEl.setAttribute('aria-hidden', 'true'); sweatEl.innerHTML = '<span>💦</span><span>💧</span>';
  hero.append(sweatEl);
  function updateSweat(k) {
    const o = window.pdOrbit; if (!o) return;
    const on = k > 0.35;
    if (sweatEl.classList.contains('on') !== on) sweatEl.classList.toggle('on', on);
    if (on) { sweatEl.style.left = (o.cx + (o.dw || 200) * 0.02) + 'px'; sweatEl.style.top = ((o.dcy || o.cy) - (o.dh || 160) * 0.75) + 'px'; }
  }
  function growSpark() {
    const o = window.pdOrbit; if (!o) return;
    const box = document.createElement('div'); box.className = 'grow-spark';
    box.style.left = o.cx + 'px'; box.style.top = (o.dcy || o.cy) + 'px';
    for (let i = 0; i < 9; i++) {
      const s = document.createElement('i'); s.textContent = i % 3 ? '✨' : '⭐';
      const a = (i / 9) * Math.PI * 2, r = (o.dw || 200) * (0.35 + Math.random() * 0.25);
      s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r * 0.6 - 20 + 'px');
      s.style.animationDelay = (i * 0.03) + 's';
      box.append(s);
    }
    hero.append(box); setTimeout(() => box.remove(), 1300);
  }
  addEventListener('resize', resize);
  const ro = new ResizeObserver(resize); ro.observe(hero);
  resize();
  const rt1 = setTimeout(resize, 600), rt2 = setTimeout(resize, 1600);
  document.fonts && document.fonts.ready.then(() => { if (alive) resize(); });

  const clock = new THREE.Clock();
  let t = 0, tt = 0, sleepK = 0, jumpStart = -1, jumpY = 0;
  window.pdDuck = window.pdDuck || { mode: 'run' };
  window.pdDuck.jump = () => { jumpStart = tt; };
  let frameAcc = 0;
  // welcome screen: if a slow phone cannot keep up with 60 fps, draw at a slightly lower resolution instead of stuttering
  let perfSkip = 40, perfN = 0, perfSum = 0;
  function keepSmooth(rawDt) {
    if (rawDt > 0.25) return;                            // a pause, not a slow frame
    if (perfSkip > 0) { perfSkip--; return; }            // the first frames compile shaders: ignore them
    perfSum += rawDt; perfN++;
    if (perfN < 45) return;
    const avg = perfSum / perfN; perfN = 0; perfSum = 0;
    if (avg > 1 / 52 && pixelRatio > 1) {
      pixelRatio = Math.max(1, pixelRatio - 0.25);
      renderer.setPixelRatio(pixelRatio); resize();
      perfSkip = 10;
    }
  }
  function tick() {
    if (!alive) return;
    raf = requestAnimationFrame(tick);
    const jc = document.getElementById('jDuck');
    const jOn = !HERO && !window.pdSplashOn && !!(jc && window.pdJourney && window.pdJourney.vis);
    const miniOn = !WALKER_ONLY && (HERO || !(window.pdDuckFaded || !visible));
    // while the start screen is up, the map duck is drawn once in the background, so its first real frame after the
    // start screen (shader compile + new renderer) doesn't stall the page right when the ring of light finishes
    if (!HERO && window.pdSplashOn && jc && !jWarm) { jWarm = true; try { journeyDuck(0.016, jc); } catch (e) { /* not ready yet */ } }
    // paused while hidden, during the games, and while the side menu is open (the menu slides in smoothly)
    if (document.hidden || window.pdPause || document.body.classList.contains('menu-open') || (!miniOn && !jOn)) { clock.getDelta(); doze(); return; }
    frameAcc += clock.getDelta();
    // (2026-12-07, owner: «زود فريمات الانميشن، 90 او 120، خصوصاً البطة على خط رحلة السنين») every duck draws on every
    // frame of the screen, phones too (they were held at ~30 fps): 60, 90 or 120 a second, whatever the screen shows.
    // Only the map duck standing still stays at 60 (nothing moves enough to see more). A phone that can't keep up draws
    // the duck at a lower resolution instead of stuttering (keepSmooth / keepSmoothJ).
    if (!miniOn && window.pdJourney && window.pdJourney.mv < 0.05 && frameAcc < 1 / 61) return;
    const rawDt = frameAcc, dt = Math.min(rawDt, 0.05); frameAcc = 0;
    if (miniOn) keepSmooth(rawDt);
    if (jOn) keepSmoothJ(rawDt);
    if (!miniOn) { journeyDuck(dt, jc); return; }       // only the journey duck is on screen
    tt += dt;
    // growth clock (real seconds, even on slow devices)
    if (growT < GROW_SECS) growT = Math.min(GROW_SECS, growT + Math.min(rawDt, 0.5));
    const g = growT / GROW_SECS;
    const sstep = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const moveK = grabbed ? sstep((g - 0.36) / 0.64) : 0;   // 0 = standing still, 1 = full run
    const strK = grabbed ? 1 - sstep((g - 0.34) / 0.32) : 0; // dragging the toast with effort
    sleepK += ((window.pdDuck.mode === 'sleep' ? 1 : 0) - sleepK) * Math.min(1, dt * 3);
    const awake = 1 - sleepK, ws = (1 - sleepK * 0.88) * (0.1 + 0.9 * moveK);
    const st = strK * awake;                     // no struggling while asleep
    // --- stage 1: reach for the toast, tug, fail, fall on its back, get up, repeat ---
    if (!grabbed) failT += dt * awake;
    const FALL = 2.55, CYCLE = 3.8, u = failT % CYCLE;
    let fRot = 0, fHead = 0, fTug = 0, fBack = 0;
    if (u < 0.7) { const e = sstep(u / 0.7); fRot = 0.38 * e; fHead = 0.22 * e; }
    else if (u < 1.7) { const k = (u - 0.7) / 1.0; fRot = 0.38 - 0.5 * sstep(k * 2.2); fHead = 0.22 + 0.12 * sstep(k * 2.2); fTug = 1; }   // beak stays on the toast while the body pulls back
    else if (u < 2.05) { const k = (u - 1.7) / 0.35; fRot = -0.12 - (FALL - 0.12) * k * k; fHead = 0.34 * (1 - k); }   // slips and flips over
    else if (u < 3.0) { fRot = -FALL + Math.sin(tt * 8) * 0.07; fBack = 1; }
    else { const k = (u - 3.0) / 0.8; fRot = -FALL * (1 - sstep(k)); fBack = 1 - sstep(k); }
    if (!grabbed && g >= 1 / 3 && fTug && u > 1.05) {   // big enough now: this pull works
      grabbed = true; popStart = tt; growSpark();
      toast(text('grabbed'));
    }
    const fk = grabbed ? 0 : awake;
    const fall = Math.min(1, Math.max(0, (-fRot - 0.12) / (FALL - 0.12)));
    t += dt * awake * (0.35 + 0.65 * moveK);
    if (jumpStart >= 0) { const p = (tt - jumpStart) / 0.65; if (p >= 1) { jumpStart = -1; jumpY = 0; } else jumpY = Math.sin(Math.PI * p) * 0.9; }
    const run = t * 9;
    const mv = Math.pow(moveK, 0.6) * awake;     // walking/running amount
    const tug = Math.pow(Math.max(0, Math.sin(tt * 3.1)), 2);   // a pull every ~2 s
    const shake = Math.sin(tt * 40) * 0.014 * Math.max(tug * (st > 0 ? 1 : 0), fTug);
    rig.position.y = Math.abs(Math.sin(run)) * 0.13 * mv + sleepK * (Math.sin(tt * 1.8) * 0.02 - 0.05) + jumpY + st * (-0.03 - 0.05 * tug)
      + fk * (-0.52 * Math.sin(Math.min(1, fall) * Math.PI / 2) - 0.04 * fTug);
    rig.position.x = st * 0.14 * tug + fk * (0.12 * fTug * sstep((u - 0.9) / 0.6) + 0.35 * fall);
    rig.rotation.z = (0.07 + Math.sin(run * 2) * 0.025) * mv - sleepK * 0.03 + st * (-0.1 - 0.12 * tug + shake) + fk * (fRot + shake * 1.5);
    legs.forEach((hip) => {
      const brace = hip.userData.phase === 0 ? -0.45 : -0.18;   // feet planted forward
      hip.rotation.z = Math.sin(run + hip.userData.phase) * 0.85 * mv + st * (brace + Math.sin(tt * 9 + hip.userData.phase) * 0.07 * tug)
        + fk * (fTug * brace + fBack * Math.sin(tt * 20 + hip.userData.phase) * 0.7);   // kicking in the air
    });
    wings.forEach((p) => { p.rotation.x = p.userData.side * (0.12 + (Math.sin(run * 2) * 0.5 + 0.5) * 0.35 * mv + st * (0.15 + Math.abs(Math.sin(tt * 17)) * 0.45 * (0.4 + tug))
      + fk * (fTug * 0.4 * Math.abs(Math.sin(tt * 17)) + fBack * 0.7 * Math.abs(Math.sin(tt * 13)))); });
    head.rotation.z = (Math.sin(run * 2 + 0.6) * 0.04 + eased.y * -0.08) * awake + sleepK * 0.22 + st * (-0.05 - 0.16 * tug) + fk * fHead;
    eyeL.scale.y = eyeR.scale.y = 0.085 * (1 - sleepK * 0.85) * (1 - 0.65 * st * tug) * (1 - 0.6 * fk * fTug);   // squints when pulling
    glint.visible = sleepK < 0.5;
    capG.visible = !!window.pdNight || sleepK > 0.3;
    updateSweat(st + fk * fTug);
    updateDizzy(fk * fBack);
    // --- growth (chick -> duck) ---
    const stage = g >= 1 ? 3 : g >= 2 / 3 ? 2 : g >= 1 / 3 ? 1 : 0;
    if (stage > growStage) {
      growStage = stage;
      if (GROW_MSG[stage]) { popStart = tt; growSpark(); toast(GROW_MSG[stage]); }
    }
    let pop = 0;
    if (popStart >= 0) { const p = (tt - popStart) / 0.45; if (p >= 1) popStart = -1; else pop = Math.sin(Math.PI * p) * 0.08; }
    const gs = (0.4 + 0.6 * g) * (1 + pop);
    growNow = gs;
    const hs = 1 + 0.35 * (1 - g);               // baby proportions: bigger head
    head.scale.setScalar(hs);
    wings.forEach((p) => p.scale.setScalar(0.6 + 0.4 * g));
    // the toast keeps its grown-up size on screen, so the chick barely carries it
    const tRig = 1.25 / gs;                     // toast scale in rig space
    toastG.scale.setScalar(tRig / hs);
    const beakX = -0.75, beakY = 0.23;          // beak, in head space
    let cx = beakX + (-0.45) * (tRig / 1.25), cy = beakY + (-0.73) * (tRig / 1.25);
    let rx = head.position.x + hs * cx, ry = head.position.y + hs * cy;
    const beakTip = head.position.x + hs * (-1.11);
    rx = Math.min(rx, beakTip + (0.35 + 0.46 * g) - 0.72 * tRig);   // keep the beak visible on the edge
    ry = Math.max(ry, -1.18 - 0.04 + 0.64 * tRig);             // rest on the ground, never through it
    toastG.position.set((rx - head.position.x) / hs, (ry - head.position.y) / hs, 0);
    toastG.rotation.z = 0.5 + Math.sin(run * 2 + 1.2) * 0.05 * mv + st * Math.sin(tt * 22) * 0.05 * tug;
    toastG.visible = grabbed; floorToast.visible = !grabbed;
    if (!grabbed) {
      const S = 1.25 / gs;                       // same on-screen size as the grown-up toast
      floorToast.scale.setScalar(S);
      floorToast.position.set(-1.5 - 0.5 * S, -1.18 + 0.21 * S, 0.15);
      floorToast.rotation.z = 0.1 + fk * fTug * Math.sin(tt * 22) * 0.03;
      floorToast.rotation.x = -1.05 + fk * fTug * 0.06;   // the near edge lifts a little on each pull
    }
    const sh = 1 - rig.position.y * 1.6;
    shadow.scale.set(3.4 * sh, 1.4 * sh, 1);
    shadow.material.opacity = 0.55 + sh * 0.45;

    eased.x += (pointer.x - eased.x) * 0.05; eased.y += (pointer.y - eased.y) * 0.05;
    duck.rotation.y = 0.32 + eased.x * 0.35;
    head.rotation.y = eased.x * 0.15;
    camera.position.set(eased.x * 0.6, 0.6 - eased.y * 0.3, camZ);
    camera.lookAt(0, 0, 0);

      duck.visible = layout.show;
    duck.position.x = 0.45 * layout.s;
    duck.position.y = layout.y - 1.18 * layout.s * (1 - gs);
    duck.scale.setScalar(layout.s * gs);
    applyGrowOrbit();

    for (let i = 0; i < CRUMBS; i++) {
      const d = crumbData[i];
      if (!paused) { d.x += d.v * dt * ws; d.rx += d.vr * dt * ws; d.ry += d.vr * 0.7 * dt * ws; if (d.x > 10) resetCrumb(d, false); }
      dummy.position.set(d.x, d.y, d.z); dummy.rotation.set(d.rx, d.ry, 0); dummy.scale.setScalar(d.s);
      dummy.updateMatrix(); crumbMesh.setMatrixAt(i, dummy.matrix);
    }
    crumbMesh.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < CAPS; i++) {
      const d = capData[i];
      if (!paused) { d.x += d.v * dt * ws; d.rx += d.vr * dt * ws; d.rz += d.vr * 0.6 * dt * ws; if (d.x > 10) resetCap(d, false); }
      dummy.position.set(d.x, d.y, d.z); dummy.rotation.set(d.rx, 0, d.rz); dummy.scale.setScalar(d.s);
      dummy.updateMatrix(); capMesh.setMatrixAt(i, dummy.matrix);
    }
    capMesh.instanceMatrix.needsUpdate = true;
    for (const m of lines) {
      const u = m.userData;
      if (!paused) { m.position.x += u.v * dt * ws; if (m.position.x > 9) resetLine(m, false); }
      m.material.opacity = u.max * (1 - Math.min(1, Math.abs(m.position.x) / 8)) * awake * moveK;
    }
    renderer.render(scene, camera);
    if (jOn) journeyDuck(dt, jc);
  }
  // ---- the same 3D duck, drawn a second time into the walker on the journey map ----
  let jRenderer = null, jCanvas = null, jW = 0, jH = 0, jRun = 0, jFace = -1, jWarm = false;
  // the map duck: same guard as keepSmooth, on its own renderer (fewer pixels before it ever stutters)
  let jPerfSkip = 40, jPerfN = 0, jPerfSum = 0;
  function keepSmoothJ(rawDt) {
    if (!jRenderer || rawDt > 0.25) return;
    if (jPerfSkip > 0) { jPerfSkip--; return; }
    jPerfSum += rawDt; jPerfN++;
    if (jPerfN < 45) return;
    const avg = jPerfSum / jPerfN, pr = jRenderer.getPixelRatio(); jPerfN = 0; jPerfSum = 0;
    if (avg > 1 / 52 && pr > 1) { jRenderer.setPixelRatio(Math.max(1, pr - 0.25)); jW = jH = 0; jPerfSkip = 10; }
  }
  const jCam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  function journeyDuck(dt, jc) {
    if (jc !== jCanvas) {
      if (jRenderer) jRenderer.dispose();
      try { jRenderer = new THREE.WebGLRenderer({ canvas: jc, antialias: true, alpha: true }); } catch (e) { jRenderer = null; jCanvas = jc; return; }
      jRenderer.setPixelRatio(Math.min(window.devicePixelRatio, LOW_POWER ? 1.5 : 2)); jRenderer.outputColorSpace = THREE.SRGBColorSpace; jCanvas = jc; jW = jH = 0; jPerfSkip = 40;
    }
    if (!jRenderer) return;
    const w = jc.clientWidth, h = jc.clientHeight; if (!w || !h) return;
    if (w !== jW || h !== jH) { jW = w; jH = h; jRenderer.setSize(w, h, false); jCam.aspect = w / h; jCam.updateProjectionMatrix(); }
    const J = window.pdJourney || { p: 0, mv: 0, face: -1 }, p = Math.min(1, Math.max(0, J.p)), mv = J.mv;
    jRun += dt * (0.25 + 0.75 * mv);
    const run = jRun * 9;
    let jy = 0;
    const js = window.pdJourneyJump ? (performance.now() - window.pdJourneyJump) / 650 : 1;
    if (js < 1) jy = Math.sin(Math.PI * js) * 0.75;
    const gs = 0.4 + 0.6 * p, hs = 1 + 0.35 * (1 - p);
    rig.position.set(0, Math.abs(Math.sin(run)) * 0.13 * mv + jy, 0);
    rig.rotation.z = (0.07 + Math.sin(run * 2) * 0.025) * mv;
    legs.forEach((hip) => { hip.rotation.z = Math.sin(run + hip.userData.phase) * 0.85 * mv; });
    wings.forEach((w2) => { w2.rotation.x = w2.userData.side * (0.12 + (Math.sin(run * 2) * 0.5 + 0.5) * 0.35 * mv); w2.scale.setScalar(0.6 + 0.4 * p); });
    head.scale.setScalar(hs); head.rotation.set(0, 0, Math.sin(run * 2 + 0.6) * 0.04 * mv);
    eyeL.scale.y = eyeR.scale.y = 0.085; glint.visible = true; capG.visible = !!window.pdNight;
    const tRig = 1.25 / gs;
    toastG.visible = true; floorToast.visible = false;
    toastG.scale.setScalar(tRig / hs);
    let cx = -0.75 + (-0.45) * (tRig / 1.25), cy = 0.23 + (-0.73) * (tRig / 1.25);
    let rx = head.position.x + hs * cx, ry = head.position.y + hs * cy;
    rx = Math.min(rx, head.position.x + hs * (-1.11) + 0.81 - 0.72 * tRig);
    ry = Math.max(ry, -1.22 + 0.64 * tRig);
    toastG.position.set((rx - head.position.x) / hs, (ry - head.position.y) / hs, 0);
    toastG.rotation.z = 0.5 + Math.sin(run * 2 + 1.2) * 0.05 * mv;
    shadow.scale.set(3.4, 1.4, 1); shadow.material.opacity = 1;
    jFace += ((J.face > 0 ? 1 : -1) - jFace) * Math.min(1, dt * 7);
    const k = 0.68;                                   // fits the grown duck + toast in the walker box
    duck.rotation.y = 0.45 + (Math.PI - 0.9) * (jFace + 1) / 2;   // turns smoothly to face the way it walks
    duck.scale.setScalar(k * gs);
    duck.position.set(-jFace * 0.55 * k * gs, -1.75 + 1.18 * k * gs, 0);
    duck.visible = true;
    jCam.position.set(0, 0.35, 10); jCam.lookAt(0, -0.25, 0);
    const cv = crumbMesh.visible, pv = capMesh.visible, lv = lines.map((m) => m.visible);
    crumbMesh.visible = capMesh.visible = false; lines.forEach((m) => { m.visible = false; });
    jRenderer.render(scene, jCam);
    crumbMesh.visible = cv; capMesh.visible = pv; lines.forEach((m, i) => { m.visible = lv[i]; });
  }

  tick();
  return {
    jump: () => window.pdDuck && window.pdDuck.jump && window.pdDuck.jump(),
    resize,
    // stop drawing at once; the heavier clean-up (destroy) can wait for a quiet moment
    stop() { alive = false; cancelAnimationFrame(raf); clearTimeout(dozeT); },
    destroy() {
      alive = false; cancelAnimationFrame(raf); clearTimeout(dozeT);
      document.removeEventListener('visibilitychange', wake);
      removeEventListener('pd:power', wake); removeEventListener('pd:duck-wake', wake);
      removeEventListener('pointermove', onPointer); removeEventListener('resize', resize);
      io.disconnect(); ro.disconnect(); clearTimeout(rt1); clearTimeout(rt2);
      dizzyEl.remove(); sweatEl.remove();
      try { renderer.dispose(); } catch (e) { /* already gone */ }
      try { if (jRenderer) jRenderer.dispose(); } catch (e) { /* already gone */ }
    }
  };
}

/* Engine for the duck that walks along the journey map (no visible duck of its own). */
const PdWalker = () => {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  useEffect(() => {
    const night = new Date().getHours() < 5 || window.location.hash === '#night';
    window.pdNight = night;
    window.pdDuck = Object.assign(window.pdDuck || {}, { mode: night ? 'sleep' : 'run' });
    let engine = null, cancelled = false;
    whenIdle().then(loadThree).then((THREE) => {
      if (cancelled || !canvasRef.current || !boxRef.current) return;
      engine = createDuckEngine(THREE, { canvas: canvasRef.current, hero: boxRef.current, mode: 'walker' });
    }).catch(() => { /* offline or blocked CDN: no walking duck, nothing else breaks */ });
    return () => { cancelled = true; if (engine) engine.destroy(); };
  }, []);
  return <div ref={boxRef} className="pd-walker-host" aria-hidden="true"><canvas ref={canvasRef} /></div>;
};

/* Start screen → home page (2026-11-18, «دائرة الضو» chosen by Muhammad from three previews):
   a ring of light opens from the «ابدأ الدراسة» button and clears the dark start screen; every headline word flies to
   its place on its own arc; the button opens into the search box; the duck hops into it; and every other part of the
   page (top bar, badges, text, chips, banner, the years map) rises in the moment the ring reaches it.
   Only transforms/opacity and one mask are animated. */
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const EASE = 'cubic-bezier(.65,0,.35,1)';
function mergeIntoHome({ bg, h1, morph, duck, onLanded, onDone }) {
  const tWords = [...document.querySelectorAll('.pd-home2 .pd-h1 .pd-w')];
  const sWords = [...h1.querySelectorAll('.pd-w')];
  const tBox = document.querySelector('.pd-home2 .pd-sbox');
  const W = window.innerWidth, H = window.innerHeight;
  const timers = [];
  const SLOW = window.__pdFxSlow || 1; // only for recording slow-motion previews
  const later = (ms, fn) => timers.push(setTimeout(fn, ms * SLOW));
  const setMask = (v) => { bg.style.webkitMaskImage = v; bg.style.maskImage = v; };

  // the headline words fly in a layer above everything (clones), the real ones hide
  const layer = document.createElement('div');
  layer.className = 'pd-fx-layer';
  document.body.appendChild(layer);
  const pairs = sWords.map((w, i) => ({ w, t: tWords[Math.min(i, tWords.length - 1)] }));
  const clones = pairs.map(({ w }) => {
    const r = w.getBoundingClientRect(), c = w.cloneNode(true);
    Object.assign(c.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, margin: '0', fontSize: getComputedStyle(w).fontSize,
      animation: 'none', opacity: '1', transformOrigin: '0 0', whiteSpace: 'nowrap', fontWeight: getComputedStyle(w).fontWeight, lineHeight: getComputedStyle(w).lineHeight });
    layer.appendChild(c); return { c, r };
  });
  h1.style.visibility = 'hidden';
  const fly = (i, delay, dur) => {
    const { c, r } = clones[i], T = pairs[i].t.getBoundingClientRect();
    const k = parseFloat(getComputedStyle(pairs[i].t).fontSize) / parseFloat(c.style.fontSize);
    const dx = T.left - r.left, dy = T.top - r.top;
    const mid = { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70 - i * 6}px) scale(${(1 + k) / 2}) rotate(${i % 2 ? 5 : -5}deg)`, offset: 0.5 };
    c.animate([{ transform: 'translate(0,0) scale(1)' }, mid, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }],
      { duration: dur * SLOW, delay: delay * SLOW, easing: EASE, fill: 'forwards' });
    return delay + dur;
  };
  // the button opens into the search box
  const openBox = (delay, dur = 700) => {
    const mr = morph.getBoundingClientRect(), br = tBox.getBoundingClientRect();
    Object.assign(morph.style, { position: 'fixed', left: `${mr.left}px`, top: `${mr.top}px`, width: `${mr.width}px`, height: `${mr.height}px`, margin: '0', zIndex: '5', transition: 'none' });
    later(delay, () => {
      morph.classList.add('opening');
      Object.assign(morph.style, { transition: `left ${dur * SLOW}ms ${EASE}, top ${dur * SLOW}ms ${EASE}, width ${dur * SLOW}ms ${EASE}, height ${dur * SLOW}ms ${EASE}, border-radius ${dur * SLOW}ms ease`,
        left: `${br.left}px`, top: `${br.top}px`, width: `${br.width}px`, height: `${br.height}px`, borderRadius: '24px' });
    });
    return delay + dur;
  };
  // a mask driven frame by frame (one element only)
  const run = (dur, frame) => new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => { const t = Math.min(1, (now - t0) / (dur * SLOW)); frame(t); if (t < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });

  let end = 0;
  {
    // a ring of light opens from the button
    const mr = morph.getBoundingClientRect(), cx = mr.left + mr.width / 2, cy = mr.top + mr.height / 2;
    const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 40;
    const ring = document.createElement('i'); ring.className = 'pd-fx-ring';
    Object.assign(ring.style, { left: `${cx - 50}px`, top: `${cy - 50}px` }); layer.appendChild(ring);
    const D = 1000;
    run(D, (t) => {
      const r = R * easeIO(t);
      setMask(`radial-gradient(circle at ${cx}px ${cy}px, transparent ${r}px, #000 ${r + 3}px)`);
      ring.style.transform = `scale(${Math.max(0.01, r / 50)})`;
      ring.style.opacity = String(t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3);
    });
    // every part of the page rises in when the ring reaches it (individual translate/scale, so the map's own
    // transform positions are kept)
    const reach = (dist) => { for (let i = 0; i <= 50; i++) { if (R * easeIO(i / 50) >= dist) return (i / 50) * D; } return D; };
    const parts = document.querySelectorAll('.pd-top-brand, .pd-top-links > *, .pd-top-cta, .pd-top-ic, .pd-home2 .pd-home-top > *, .pd-home2 .pd-lead, .pd-home2 .pd-home-chips > *, .pd-home2 .pd-dua, .pd-home2 .pd-anat, .pd-home2 .pd-h2, #pd-journey .j-st, #pd-journey .j-walker');
    parts.forEach((el, n) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H || !r.width) return;
      const ex = Math.min(Math.max(cx, r.left), r.right), ey = Math.min(Math.max(cy, r.top), r.bottom);
      const d = reach(Math.hypot(ex - cx, ey - cy)) + 40 + (n % 3) * 25;
      el.animate([{ opacity: 0, translate: '0 26px', scale: '.94' }, { opacity: 1, translate: '0 0', scale: '1' }],
        { duration: 650 * SLOW, delay: d * SLOW, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
    // the duck hops into the search box
    const dr = duck.getBoundingClientRect(), br = tBox.getBoundingClientRect();
    const ddx = br.left + br.width * 0.15 - (dr.left + dr.width / 2), ddy = br.top + br.height / 2 - (dr.top + dr.height / 2);
    duck.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${ddx * 0.5}px, ${ddy * 0.5 - 90}px) scale(.6)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${ddx}px, ${ddy}px) scale(.12)`, opacity: 0 }], { duration: 850 * SLOW, delay: 120 * SLOW, easing: EASE, fill: 'forwards' });
    pairs.forEach((p, i) => { end = Math.max(end, fly(i, 140 + i * 70, 820)); });
    end = Math.max(end, openBox(200, 750), D);
  }
  later(end, () => {
    onLanded();
    clones.forEach(({ c }) => c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 * SLOW, fill: 'forwards' }));
    morph.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 * SLOW, fill: 'forwards' });
  });
  later(end + 240, () => { layer.remove(); onDone(); });
}

/* Start screen (redesign 2026-11-18): a smaller 3D duck running (no bread crumbs or pills), the headline rising
   word by word, دكتور/دكتورة and the name (asked once), and the round button that opens into «ابدأ الدراسة».
   Shown once per visit (per browser tab session), only when the visit starts on the home page. */
const getName = () => { try { return (localStorage.getItem('pdx_name') || '').trim(); } catch { return ''; } };
const reducedMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const PdSplash = ({ onDone }) => {
  const { t, language, gender } = useLanguage();
  const [askGender] = useState(() => !readGender()); // asked once; changeable later from the menu
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const h1Ref = useRef(null);
  const morphRef = useRef(null);
  const bgRef = useRef(null);
  const engineRef = useRef(null);
  const [name, setName] = useState(getName);
  const [draft, setDraft] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [pill, setPill] = useState(reducedMotion);
  const known = !!name;
  const navigate = useNavigate();
  // «عندك حساب؟ سجّل دخول» (2026-11-30): someone with an account skips the name and signs in on /account
  const [showAcct] = useState(() => { try { return accountsShown() && !currentAccount(); } catch { return false; } });
  const toAccount = () => {
    try { sessionStorage.setItem('pdx_splash_seen', '1'); } catch { /* storage may be blocked */ }
    onDone();
    navigate('/account?in=1');
  };

  useEffect(() => {
    window.pdSplashOn = true;
    document.body.classList.add('pd-splash-lock');
    let engine = null, cancelled = false;
    loadThree().then((THREE) => {
      if (cancelled || !canvasRef.current || !boxRef.current) return;
      engine = createDuckEngine(THREE, { canvas: canvasRef.current, hero: boxRef.current, mode: 'hero', particles: false });
      engineRef.current = engine;
    }).catch(() => { /* no 3D: the screen still works */ });
    const tm = setTimeout(() => setPill(true), 1500); // the round button opens into the pill
    // دكتور/دكتورة is asked once: if the visitor leaves or reloads without choosing, دكتور is saved, so the buttons don't come back
    const keepGender = () => { if (!readGender()) saveGender('m'); };
    window.addEventListener('pagehide', keepGender);
    return () => {
      keepGender(); window.removeEventListener('pagehide', keepGender);
      cancelled = true; clearTimeout(tm);
      if (engine) { const e2 = engine; e2.stop(); setTimeout(() => e2.destroy(), 1500); } // free the 3D duck after the page has settled
      window.pdSplashOn = false;
      window.dispatchEvent(new Event('pd:duck-wake'));
      document.body.classList.remove('pd-splash-lock');
    };
  }, []);

  // 2026-12-16: on a phone the status bar takes the theme colour (theme-color), but this start screen is darker (or white in the
  // light theme), so a lighter strip showed above it. While the screen is up, the status bar takes the screen's own colour;
  // when it starts to leave (or closes), the theme colour comes back.
  useEffect(() => {
    if (leaving) { restoreThemeColor(); return undefined; }
    const paint = () => {
      const el = bgRef.current; // the dark layer itself: the screen's own box is transparent
      const meta = document.querySelector('meta[name="theme-color"]');
      if (!el || !meta) return;
      const c = getComputedStyle(el).backgroundColor;
      if (c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c)) meta.setAttribute('content', c);
    };
    paint();
    window.addEventListener('pd:theme', paint);
    return () => { window.removeEventListener('pd:theme', paint); restoreThemeColor(); };
  }, [leaving]);

  const start = (e) => {
    if (e) e.preventDefault();
    if (!known) {
      const n = draft.trim().replace(/\s+/g, ' ').slice(0, 24);
      if (n) {
        try { localStorage.setItem('pdx_name', n); } catch { /* storage may be blocked */ }
        setName(n);
        window.dispatchEvent(new CustomEvent('pd:name', { detail: n }));
      }
    }
    if (!readGender()) saveGender('m');
    try { sessionStorage.setItem('pdx_splash_seen', '1'); } catch { /* storage may be blocked */ }
    // 2026-11-18: the start screen turns into the home page (see mergeIntoHome above)
    const ok = !!(document.querySelector('.pd-home2 .pd-h1 .pd-w') && document.querySelector('.pd-home2 .pd-sbox') && h1Ref.current && morphRef.current && bgRef.current && boxRef.current);
    if (reducedMotion() || !ok) {
      setLeaving('fade');
      setTimeout(onDone, 550);
      return;
    }
    document.body.classList.add('pd-merging');
    document.body.classList.remove('pd-splash-lock'); // the page gets its scrollbar now, under the dark screen, not at the end
    setTimeout(() => { if (engineRef.current) engineRef.current.stop(); }, 1000); // the duck has hopped into the search box
    setLeaving('merge');
    mergeIntoHome({ bg: bgRef.current, h1: h1Ref.current, morph: morphRef.current, duck: boxRef.current,
      onLanded: () => document.body.classList.remove('pd-merging'), onDone });
  };

  const dr = drTitle(gender, name, language);
  const heroParts = [{ text: t('home.heroTitle1') }, { text: t('home.heroTitleHighlight'), hl: true }, { text: t('home.heroTitle2') }];
  // drawn on the page body, above the top bar
  return createPortal(
    <div className={`pd pd-splash pd-splash2${leaving === 'fade' ? ' leaving' : leaving === 'merge' ? ' merging' : ''}`} role="dialog" aria-modal="true" aria-label={t('home.mainTitle')}>
      <div ref={bgRef} className="pd-splash-bgfx" aria-hidden="true"><div className="pd-splash-glow"><i className="g1" /><i className="g2" /></div></div>
      <div className="pd-splash-brand2 fd" style={{ animationDelay: '.1s' }}><span className="pd-logo"><BookLogo /></span>{t('home.mainTitle')}</div>
      <div className="pd-splash-col">
        <div ref={boxRef} className="pd-splash-duck" onClick={() => window.pdDuck && window.pdDuck.jump && window.pdDuck.jump()}>
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
        <h1 ref={h1Ref} className="pd-h1 big"><Words parts={heroParts} start={0.35} step={0.14} /></h1>
        {known
          ? <p className="pd-splash-hi2 fd" style={{ animationDelay: '1s' }}>{t('pd.splash.welcome').replace('{dr}', dr)}</p>
          : <p className="pd-lead fd" style={{ animationDelay: '1s' }}>{t('home.heroSubtitle')}</p>}
        <form className="pd-splash-form fd" style={{ animationDelay: '1.15s' }} onSubmit={start}>
          {askGender && (
            <div className="pd-splash-gender" role="radiogroup" aria-label={t('pd.splash.genderLabel')}>
              {['m', 'f'].map((v) => (
                <button key={v} type="button" role="radio" aria-checked={gender === v} className={`pd-gchip${gender === v ? ' on' : ''}`} onClick={() => saveGender(v)}>
                  <span aria-hidden="true">{v === 'm' ? '👨‍' : '👩‍'}</span>{t(v === 'm' ? 'pd.splash.male' : 'pd.splash.female')}
                </button>
              ))}
            </div>
          )}
          {!known && (
            <label className="pd-splash-ask">
              <span>{t('pd.splash.ask')}</span>
              <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('pd.splash.placeholder')}
                maxLength={24} autoComplete="given-name" enterKeyHint="go" />
            </label>
          )}
          <div ref={morphRef} className={`pd-morph${pill ? ' open' : ''}`}>
            <button type="submit" aria-label={t('pd.splash.start')}>
              <span className="pd-morph-ic" aria-hidden="true"><BookLogo /></span>
              {pill && <><span className="pd-morph-tx"><Words parts={[{ text: t('pd.splash.start') }]} start={0.1} step={0.12} /></span><ArrowFwd /></>}
            </button>
          </div>
          {showAcct && (
            <button type="button" className="pd-splash-free pd-splash-acct fd" style={{ animationDelay: '2s' }} onClick={toAccount}>
              {t('pd.splash.haveAcct')} <u>{t('pd.splash.signIn')}</u>
            </button>
          )}
          {!known && <small className="pd-splash-note">{t('pd.splash.note')}</small>}
        </form>
      </div>
    </div>,
    document.body
  );
};

/* Journey map: the years are stations on a winding road. Scrolling fills the road with a green trail and
   the 3D duck walks at its head (a chick at the first station, grown up at graduation). Tapping a station
   opens its semesters and subjects; picking a subject opens it in the normal browser below the map.
   The map is drawn with plain DOM/SVG inside this component (smooth on phones, no React re-renders while scrolling). */

const DESC = { 'Year 1': 'متفائلة', 'Year 2': 'بائسة', 'Year 3': 'يائسة', 'Year 4': 'كئيبة', 'Year 5': 'مكبوتة' };
const ORDINAL = [/اولى|أولى|year 1\b/i, /ثانية|year 2\b/i, /ثالثة|year 3\b/i, /رابعة|year 4\b/i, /خامسة|year 5\b/i];
const SEM_ORD = ['اول', 'أول', 'الأول', 'ثاني', 'الثاني', 'ثالث', 'الثالث'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nameOf = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));

function orderYears(years) {
  const isReq = (y) => /متطلبات|requirement/i.test(nameOf(y.name));
  const isClin = (y) => /تدريب|clinical|training/i.test(nameOf(y.name));
  const rank = (y) => { const i = ORDINAL.findIndex((re) => re.test(nameOf(y.name))); return i < 0 ? 50 : i; };
  const req = years.filter(isReq), clin = years.filter((y) => isClin(y) && !isReq(y));
  const rest = years.filter((y) => !req.includes(y) && !clin.includes(y)).sort((a, b) => rank(a) - rank(b));
  return [...req, ...rest, ...clin];
}
const semRank = (s) => { const i = SEM_ORD.findIndex((w) => nameOf(s.name).includes(w)); return i < 0 ? 99 : i; };
const countFiles = (node) => {
  if (!node) return 0;
  if (Array.isArray(node.files)) return node.files.length;
  const kids = node.semesters || node.subjects || node.categories || [];
  return kids.reduce((a, k) => a + countFiles(k), 0);
};

const PdJourney = ({ years, onSubject, onYear }) => {
  const { t, language, gender } = useLanguage();
  const hostRef = useRef(null);
  const cb = useRef({ onSubject, onYear });
  cb.current = { onSubject, onYear };
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !years || !years.length) return undefined;
    const t = tRef.current;   // the provider hands out a new t() on every render; rebuild only when the language changes
    const ar = language === 'ar';
    const plural = (n, one, two, few, many) => {
      if (!ar) return n === 1 ? one : `${n.toLocaleString('en')} ${many}`;
      if (n === 1) return one; if (n === 2) return two;
      return `${n.toLocaleString('en')} ${n >= 3 && n <= 10 ? few : many}`;
    };
    const pFiles = (n) => plural(n, t('pd.journey.file1'), t('pd.journey.file2'), t('pd.journey.filesPl'), t('pd.journey.files'));
    const pSubs = (n) => plural(n, t('pd.journey.subject1'), t('pd.journey.subject2'), t('pd.journey.subjectsPl'), t('pd.journey.subjects'));
    const semLabel = (s) => {
      const name = nameOf(s);
      const w = (name.match(/فصل\s*(\S+)/) || [])[1] || '';
      if (/ثاني/.test(w) || /semester 2/i.test(name)) return t('pd.journey.sem2');
      if (/ثالث/.test(w) || /semester 3/i.test(name)) return t('pd.journey.sem3');
      if (/اول|أول/.test(w) || /semester 1/i.test(name)) return t('pd.journey.sem1');
      if (/صيفي|summer/i.test(name)) return t('pd.journey.summer');
      return name;
    };
    const split = (full) => {
      const m = nameOf(full).match(/^(.*?)\s*\((.*)\)\s*$/);
      return m ? { title: m[1].trim(), nick: m[2].trim() } : { title: nameOf(full), nick: DESC[nameOf(full)] || '' };
    };

    const st = orderYears(years);
    const wrap = document.createElement('div');
    wrap.className = 'journey';
    wrap.innerHTML = `<svg class="j-defs" aria-hidden="true" width="0" height="0"><defs><linearGradient id="jGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34D399"/><stop offset="1" stop-color="#A3E635"/></linearGradient></defs></svg>
      <div class="j-walker" aria-hidden="true"><canvas id="jDuck"></canvas></div>` +
      st.map((y, i) => {
        const { title, nick } = split(y.name);
        const sems = [...(y.semesters || [])].sort((a, b) => semRank(a) - semRank(b));
        const nSubs = sems.reduce((a, s) => a + (s.subjects || []).length, 0);
        const emoji = y.emoji && !/📚|📖|📝|🎓|🏆|⚠️/.test(y.emoji) ? y.emoji : getCustomIcon(nameOf(y.name), /تدريب|clinical/i.test(nameOf(y.name)) ? '🩺' : '📚');
        const tabs = sems.length > 1 ? `<div class="j-tabs" role="tablist">${sems.map((s, k) =>
          `<button type="button" role="tab" class="j-tab" data-k="${k}" aria-selected="${k === 0}">${esc(semLabel(s.name))}<span>· ${(s.subjects || []).length}</span></button>`).join('')}</div>` : '';
        const lists = sems.map((s, k) => `<div class="j-list" role="tabpanel" data-k="${k}" ${k ? 'hidden' : ''}>${
          (s.subjects || []).map((sub, m) => `<button type="button" class="j-row" data-s="${k}" data-m="${m}">
            <span class="j-ri" aria-hidden="true">${/مختبر|عملي|lab/i.test(nameOf(sub.name)) ? '🧪' : '📘'}</span><span class="j-rn">${esc(sub.name)}</span>
            ${countNew(sub) ? `<span class="j-new">${esc(t('pd.new'))}</span>` : ''}<span class="j-rc">${esc(pFiles(countFiles(sub)))}</span><span class="j-ra" aria-hidden="true">←</span></button>`).join('')}</div>`).join('');
        return `<div class="j-st" data-i="${i}" data-fe-keep>
          <button type="button" class="j-node${countNew(y) ? ' has-new' : ''}" aria-expanded="false" aria-label="${esc(title)}: ${esc(pSubs(nSubs))}${countNew(y) ? ` · ${esc(t('pd.newFiles'))}` : ''}">${emoji}</button>
          <div class="j-label"><b>${esc(title)}</b><small>${nick ? `${esc(nick)} · ` : ''}${esc(pSubs(nSubs))} · ${esc(pFiles(countFiles(y)))}</small></div>
          <div class="j-card" role="region" aria-label="${esc(title)}">${tabs}${lists}<button type="button" class="j-all">${esc(t('pd.journey.allOf'))} ${esc(title)} ←</button></div>
        </div>`;
      }).join('') + `<div class="j-end"><b>${esc(t('pd.journey.endTitle'))}</b>${esc(t('pd.journey.endText'))}</div>`;
    host.replaceChildren(wrap);

    const stEls = [...wrap.querySelectorAll('.j-st')];
    const J = { wrap, st: stEls, segs: [], walker: wrap.querySelector('.j-walker'), face: -1, mv: 0,
      cur: 0, last: performance.now(), open: -1, extra: stEls.map(() => 0), extraT: stEls.map(() => 0), alive: true };

    function layout(light) {
      const W = wrap.clientWidth, mobile = W < 640;
      const gap = mobile ? 230 : 240, top = mobile ? 84 : 104, n = stEls.length;   // phones: 230 (was 300, 2026-11-29); an opened year still pushes the next ones down
      const xs = mobile ? [0.22 * W, 0.78 * W] : [0.3 * W, 0.7 * W];
      const ltr = document.documentElement.dir === 'ltr';
      let push = 0;
      const pts = stEls.map((_, i) => { const p = [xs[(i % 2 ? 0 : 1) ^ (ltr ? 1 : 0)], top + i * gap + push]; push += J.extra[i]; return p; });
      J.gap = gap;
      wrap.style.height = `${top + (n - 1) * gap + push + (mobile ? 200 : 160)}px`;
      if (!J.segs.length) {
        for (let k = 0; k <= n; k++) {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('class', 'j-seg'); svg.setAttribute('aria-hidden', 'true');
          svg.innerHTML = '<path class="j-road"/><path class="j-trail"/>';
          wrap.insertBefore(svg, stEls[0]);
          J.segs.push({ svg, road: svg.firstChild, trail: svg.lastChild, d: '', y: -1, h: -1, w: -1 });
        }
      }
      J.segs.forEach((s, k) => {
        let y0, y1, d;
        if (k === 0) { y0 = 0; y1 = pts[0][1]; d = `M ${pts[0][0]} 0 L ${pts[0][0]} ${pts[0][1]}`; }
        else if (k === n) { y0 = pts[n - 1][1]; y1 = y0 + 70; d = `M ${pts[n - 1][0]} 0 L ${pts[n - 1][0]} 70`; }
        else {
          const [xa, ya] = pts[k - 1], [xb, yb] = pts[k], hh = yb - ya, c = Math.min(hh, gap) * 0.55;
          y0 = ya; y1 = yb; d = `M ${xa} 0 C ${xa} ${c}, ${xb} ${hh - c}, ${xb} ${hh}`;
        }
        const hgt = Math.round(y1 - y0) || 1;
        if (s.w !== W || s.h !== hgt) { s.svg.setAttribute('viewBox', `0 0 ${W} ${hgt}`); s.svg.style.height = `${hgt}px`; s.w = W; s.h = hgt; }
        if (s.d !== d) { s.road.setAttribute('d', d); s.trail.setAttribute('d', d); s.d = d; }
        if (s.y !== y0) { s.svg.style.transform = `translateY(${y0}px)`; s.y = y0; }
        s.y0 = y0;
      });
      stEls.forEach((el, i) => { el.style.transform = `translate(${pts[i][0]}px, ${pts[i][1]}px)`; });
      if (light) return;
      J.samples = []; let acc = 0;
      J.segs.forEach((s) => {
        s.len = s.road.getTotalLength(); s.start = acc;
        for (let m = 0; m <= 40; m++) { const p = s.road.getPointAtLength((m / 40) * s.len); J.samples.push([p.x, p.y + s.y0, acc + (m / 40) * s.len]); }
        s.trail.style.strokeDasharray = `${s.len} ${s.len}`;
        acc += s.len;
      });
      J.len = acc;
      J.stLen = stEls.map((_, i) => J.segs[i].start + J.segs[i].len);
      stEls.forEach((el, i) => {
        const right = pts[i][0] > W / 2; el.classList.toggle('side-r', right); el.classList.toggle('side-l', !right);
        const card = el.querySelector('.j-card');
        const cw = mobile ? W - 32 : Math.min(720, W - 32);
        card.style.width = `${cw}px`; card.style.left = `${(W - cw) / 2 - pts[i][0]}px`;
      });
      J.trailCur = -1;
    }
    const lenAtY = (y) => {
      const S = J.samples; let lo = 0, hi = S.length - 1;
      if (!S.length || y <= S[0][1]) return 0;
      if (y >= S[hi][1]) return J.len;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m][1] < y) lo = m; else hi = m; }
      const f = (y - S[lo][1]) / Math.max(1e-6, S[hi][1] - S[lo][1]);
      return S[lo][2] + (S[hi][2] - S[lo][2]) * f;
    };
    const pointAtLen = (l) => {
      const S = J.samples; if (!S.length) return [0, 0];
      if (l <= 0) return [S[0][0], S[0][1]];
      let lo = 0, hi = S.length - 1;
      if (l >= S[hi][2]) return [S[hi][0], S[hi][1]];
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m][2] < l) lo = m; else hi = m; }
      const f = (l - S[lo][2]) / Math.max(1e-6, S[hi][2] - S[lo][2]);
      return [S[lo][0] + (S[hi][0] - S[lo][0]) * f, S[lo][1] + (S[hi][1] - S[lo][1]) * f];
    };
    const paintTrail = () => {
      if (Math.abs(J.cur - J.trailCur) < 0.5) return;
      J.trailCur = J.cur;
      J.segs.forEach((s) => { if (s.len != null) s.trail.style.strokeDashoffset = String(s.len - Math.min(s.len, Math.max(0, J.cur - s.start))); });
    };
    const needExtra = (i) => {
      const card = stEls[i].querySelector('.j-card'), mobile = wrap.clientWidth < 640;
      return Math.max(0, (mobile ? 42 : 52) + card.offsetHeight + (mobile ? 70 : 80) - J.gap);
    };
    const toggle = (i) => {
      const open = J.open === i ? -1 : i;
      J.open = open;
      stEls.forEach((el, k) => {
        el.classList.toggle('open', k === open);
        el.querySelector('.j-node').setAttribute('aria-expanded', String(k === open));
        J.extraT[k] = k === open ? needExtra(k) : 0;
      });
      J.anim = { from: J.extra.slice(), t0: performance.now(), dur: 260 };
      if (J.wake) J.wake();
    };

    stEls.forEach((el) => {
      const i = +el.dataset.i, y = st[i];
      const sems = [...(y.semesters || [])].sort((a, b) => semRank(a) - semRank(b));
      el.querySelector('.j-node').addEventListener('click', () => toggle(i));
      el.querySelector('.j-all').addEventListener('click', () => cb.current.onYear && cb.current.onYear(y));
      el.querySelectorAll('.j-row').forEach((b) => b.addEventListener('click', () => {
        const sem = sems[+b.dataset.s], sub = sem && (sem.subjects || [])[+b.dataset.m];
        if (sub && cb.current.onSubject) cb.current.onSubject(y, sem, sub);
      }));
      el.querySelectorAll('.j-tab').forEach((tb) => tb.addEventListener('click', () => {
        el.querySelectorAll('.j-tab').forEach((x) => x.setAttribute('aria-selected', String(x === tb)));
        el.querySelectorAll('.j-list').forEach((l) => { l.hidden = l.dataset.k !== tb.dataset.k; });
        if (J.open === i) { J.extraT[i] = needExtra(i); J.anim = { from: J.extra.slice(), t0: performance.now(), dur: 220 }; if (J.wake) J.wake(); }
      }));
    });

    layout();
    // the duck starts a little way down the road, below the Pharma Challenge banner
    J.minL = wrap.clientWidth < 640 ? 40 : 50; J.cur = J.minL;
    // (2026-11-26) battery: the trail loop sleeps when the trail is off screen, when the walker has caught up and
    // nothing moves, in the background and during a game; scrolling, resizing, a click on a year or a game closing wake it
    let raf = 0, wasVis = false;
    const sleepJ = () => { cancelAnimationFrame(raf); raf = 0; };
    J.wake = () => { if (!J.alive || raf || document.hidden || window.pdPause) return; J.last = performance.now(); raf = requestAnimationFrame(frame); };
    const frame = (now) => {
      if (!J.alive) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden || window.pdPause) { sleepJ(); return; }
      const dt = Math.min(0.05, (now - J.last) / 1000); J.last = now;
      if (J.anim) {
        const k = Math.min(1, (now - J.anim.t0) / J.anim.dur), e = 1 - Math.pow(1 - k, 3);
        J.extra = J.anim.from.map((f, i) => f + (J.extraT[i] - f) * e);
        if (k >= 1) { J.anim = null; layout(); } else layout(true);
      }
      const r = wrap.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) { if (window.pdJourney) window.pdJourney.vis = false; wasVis = false; sleepJ(); return; }
      // the trail fills up to a reading line; it reaches the end at the bottom of the page
      const vh = window.innerHeight, sy = window.scrollY;
      const left = document.documentElement.scrollHeight - (sy + vh);
      const endK = Math.min(1, Math.max(0, 1 - left / (vh * 0.6))) * Math.min(1, sy / 300);
      let line = vh * (0.6 + 0.4 * endK) + endK * 400 - r.top;
      const line0 = vh * 0.6 - (r.top + sy);
      if (line0 > 0) line -= line0 * Math.max(0, 1 - sy / line0);
      const target = Math.max(J.minL, lenAtY(line)), prev = J.cur;
      J.cur += (target - J.cur) * Math.min(1, dt * 6);
      paintTrail();
      stEls.forEach((el, i) => el.classList.toggle('done', J.stLen[i] <= J.cur + 6));
      const [x, y] = pointAtLen(J.cur), [px] = pointAtLen(prev);
      J.mv += (Math.min(1, Math.abs(J.cur - prev) / Math.max(dt, 1e-3) / 220) - J.mv) * Math.min(1, dt * 6);
      if (Math.abs(x - px) > 0.15) J.face = x > px ? 1 : -1;
      const near = Math.max(0, ...J.stLen.map((l) => 1 - Math.abs(l - J.cur) / 70));
      const ww = J.walker.offsetWidth, wh = J.walker.offsetHeight;
      J.walker.style.transform = `translate(${(x - ww / 2).toFixed(1)}px, ${(y - wh * 0.86 - near * (window.innerWidth < 640 ? 26 : 32)).toFixed(1)}px)`;
      if (J.stLen.some((l) => (prev < l - 2 && J.cur >= l - 2) || (prev > l + 2 && J.cur <= l + 2))) window.pdJourneyJump = performance.now();
      // where the walker is on screen, worked out from its own numbers (reading its box here forced a layout every frame)
      const wTop = r.top + y - wh * 0.86 - near * (window.innerWidth < 640 ? 26 : 32);
      const settled = !J.anim && Math.abs(target - J.cur) < 0.3 && J.mv < 0.01;
      if (settled) J.mv = 0;
      const vis = wTop + wh > 0 && wTop < vh;
      window.pdJourney = { p: J.len ? J.cur / J.len : 0, mv: J.mv, face: J.face, vis };
      if (vis && !wasVis) window.dispatchEvent(new Event('pd:duck-wake'));   // the 3D duck draws the walker again
      wasVis = vis;
      if (settled) sleepJ();
    };
    raf = requestAnimationFrame(frame);
    const onResize = () => { const p = J.cur / (J.len || 1); if (J.open >= 0) J.extra[J.open] = J.extraT[J.open] = needExtra(J.open); layout(); J.cur = p * J.len; J.wake(); };
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', J.wake, { passive: true });
    const unOff = pauseOffscreen([wrap]);   // the pulsing year nodes stop when the trail is off screen
    window.addEventListener('pd:power', J.wake);
    document.addEventListener('visibilitychange', J.wake);
    return () => {
      J.alive = false; cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', J.wake);
      unOff();
      window.removeEventListener('pd:power', J.wake);
      document.removeEventListener('visibilitychange', J.wake);
      window.pdJourney = null;
      host.replaceChildren();
    };
  }, [years, language, gender]);

  return <div className="pd" id="pd-journey" aria-label={t('pd.journey.title')}><div ref={hostRef} /></div>;
};

/* ======================= Home page ======================= */
/* small "install the app" pill, shown in place of the file count (approved 2026-11-17) */
const INSTALL_TXT = {
  ar: { cta: 'ثبّت التطبيق', sub: 'بيشتغل بدون نت', close: 'إغلاق', iosTitle: 'ثبّت PharmaDuck على الآيفون', iosSub: '3 خطوات من Safari',
    steps: ['اضغط زر المشاركة ⬆️ تحت الشاشة', 'انزل واختار «إضافة إلى الشاشة الرئيسية»', 'اضغط «إضافة»، وبتلاقي البطة على شاشتك'], ok: 'فهمت' },
  en: { cta: 'Install the app', sub: 'works offline', close: 'Close', iosTitle: 'Install PharmaDuck on iPhone', iosSub: '3 steps in Safari',
    steps: ['Tap the Share button ⬆️ at the bottom', 'Scroll and choose “Add to Home Screen”', 'Tap “Add” and the duck is on your screen'], ok: 'Got it' },
};

const PdInstallSteps = ({ tx, onClose }) => createPortal(
  <div onClick={onClose} dir={tx === INSTALL_TXT.en ? 'ltr' : 'rtl'} style={{ position: 'fixed', inset: 0, zIndex: 2147483600, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
    <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 520, background: '#0d1f17', borderTop: '1px solid #1f4a37', borderRadius: '26px 26px 0 0', padding: '18px 18px calc(env(safe-area-inset-bottom) + 24px)', color: '#e8f5ee' }}>
      <div style={{ width: 44, height: 5, borderRadius: 9, background: '#2a4a3b', margin: '0 auto 14px' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <img src="/icons/icon-maskable-192.png" alt="" width="48" height="48" style={{ borderRadius: 13 }} />
        <div><b style={{ fontSize: 17, fontWeight: 900, display: 'block' }}>{tx.iosTitle}</b><small style={{ color: '#9fb8ab' }}>{tx.iosSub}</small></div>
      </div>
      <div style={{ display: 'grid', gap: 9, fontSize: 14.5 }}>
        {tx.steps.map((st, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', background: '#10241b', borderRadius: 14, padding: '10px 12px' }}>
            <span style={{ width: 26, height: 26, flex: 'none', borderRadius: '50%', background: '#34d399', color: '#07120D', fontWeight: 900, display: 'grid', placeItems: 'center' }}>{i + 1}</span>{st}
          </div>
        ))}
      </div>
      <button type="button" onClick={onClose} style={{ width: '100%', marginTop: 14, background: '#34d399', color: '#07120D', fontWeight: 900, border: 0, borderRadius: 14, padding: 11, fontSize: 15, cursor: 'pointer' }}>{tx.ok}</button>
    </div>
  </div>, document.body);

const PdInstallPill = ({ mode }) => {
  const { language } = useLanguage();
  const tx = INSTALL_TXT[language === 'en' ? 'en' : 'ar'];
  const [steps, setSteps] = useState(false);
  const go = () => { if (mode === 'ios') setSteps(true); else promptInstall(); };
  return (
    <>
      <div className="pill glass fade-up pd-install-pill" style={{ animationDelay: '.1s', gap: 8, paddingInlineEnd: 10 }}>
        <button type="button" onClick={go} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}>
          <img src="/icons/icon-maskable-192.png" alt="" width="26" height="26" style={{ width: 26, height: 26, borderRadius: '50%', boxShadow: '0 0 14px rgba(52,211,153,.45)' }} />
          <span className="pd-install-cta">{tx.cta}</span>
          <span style={{ opacity: 0.6, fontSize: 12.5 }}>{tx.sub}</span>
        </button>
        <button type="button" aria-label={tx.close} onClick={dismissInstall} className="pd-install-x"><X size={16} strokeWidth={2.25} aria-hidden="true" /></button>
      </div>
      {steps && <PdInstallSteps tx={tx} onClose={() => setSteps(false)} />}
    </>
  );
};

const HomePage = () => {
  const { tw, editing: twEditing } = useTw();   // «وضع التعديل» (2026-12-13)
  const location = useLocation();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [splash, setSplash] = useState(() => {
    try { const q = new URLSearchParams(window.location.search); return !sessionStorage.getItem('pdx_splash_seen') && window.location.pathname === '/' && !q.get('y') && !q.get('p'); } catch { return false; }
  });
  
  const [data, setData] = useState({ hierarchy: [], flat: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showChick, setShowChick] = useChickState();

  /* Where the student is (year → semester → subject → category) lives in the address (?y=&sm=&s=&c=),
     so the phone's back button goes up one step, a refresh keeps the place, and a subject can be shared.
     The old setters stay: calls made in the same moment are joined into one history step. */
  /* 2026-11-18: the address holds one English word per level (?p=year4.sem1.pathophysiology.slides, see lib/shareSlugs),
     and the share link is pharmaduck.com/year4.sem1.pathophysiology…; old ?y=&sm=&s=&c= links still open. */
  const [params, setParams] = useSearchParams();
  const pendingNav = useRef(null);
  const navReplace = useRef(false); // the semester switch replaces the history step instead of adding one
  const pickByName = (list, name) => (name ? (list || []).find((x) => nameOf(x?.name) === name) || null : null);
  const pathCodes = (params.get('p') || '').split('.').filter(Boolean);
  const pick = (list, i, oldKey) => {
    if (pathCodes.length) return findBySlug(list, i, pathCodes[i]);
    return pickByName(list, params.get(oldKey));
  };
  const selectedYear = pick(data.hierarchy, 0, 'y');
  const selectedSemester = selectedYear ? pick(selectedYear.semesters, 1, 'sm') : null;
  const selectedSubject = selectedSemester ? pick(selectedSemester.subjects, 2, 's') : null;
  const selectedCategory = selectedSubject ? pick(selectedSubject.categories, 3, 'c') : null;
  const queueNav = (key, obj) => {
    if (!pendingNav.current) {
      pendingNav.current = { y: selectedYear && nameOf(selectedYear.name), sm: selectedSemester && nameOf(selectedSemester.name), s: selectedSubject && nameOf(selectedSubject.name), c: selectedCategory && nameOf(selectedCategory.name) };
      queueMicrotask(() => {
        const n = pendingNav.current; pendingNav.current = null;
        const before = new URLSearchParams(window.location.search);
        const next = new URLSearchParams(window.location.search);
        ['y', 'sm', 's', 'c'].forEach((k) => next.delete(k));
        // names → the open items → English words
        const items = []; let list = data.hierarchy;
        const kids = ['semesters', 'subjects', 'categories'];
        ['y', 'sm', 's', 'c'].forEach((k, lv) => {
          const it = n[k] && list ? list.find((x) => nameOf(x?.name) === n[k]) : null;
          items.push(it || null); list = it ? it[kids[lv]] : null;
        });
        const p = slugPath(data.hierarchy, items);
        if (p) next.set('p', p); else next.delete('p');
        const replace = navReplace.current; navReplace.current = false;
        if (next.toString() !== before.toString()) setParams(next, { preventScrollReset: true, replace });
      });
    }
    pendingNav.current[key] = obj ? nameOf(obj.name) : null;
  };
  const setSelectedYear = (v) => queueNav('y', v);
  const setSelectedSemester = (v) => queueNav('sm', v);
  const setSelectedSubject = (v) => queueNav('s', v);
  const setSelectedCategory = (v) => queueNav('c', v);

  // home tabs (2026-11-27): «تصفح السنين» · «دليل الأدوية» · «حساب الجرعات» — the address keeps ?tab so a reload or a shared link reopens it
  const homeTab = HOME_TABS.includes(params.get('tab')) ? params.get('tab') : 'years';
  const homeTabsRef = useRef(null);
  // the fold clips its content while it is closed or moving; once it is fully open nothing is clipped (the search results can spill out)
  const [foldClip, setFoldClip] = useState(() => homeTab !== 'years');
  useEffect(() => { if (homeTab !== 'years') setFoldClip(true); }, [homeTab]);
  // the heavy panel (guide / calculator) mounts after the fold has moved, so mounting it never stutters the animation;
  // back to the years map, and guide ↔ calculator, switch at once
  const [homePanel, setHomePanel] = useState(homeTab);
  useEffect(() => {
    if (homeTab === homePanel) return undefined;
    if (homeTab === 'years' || homePanel !== 'years') { setHomePanel(homeTab); return undefined; }
    const id = setTimeout(() => setHomePanel(homeTab), 600);
    return () => clearTimeout(id);
  }, [homeTab]); // eslint-disable-line react-hooks/exhaustive-deps
  const preloadTab = (k) => { if (k === 'drugs') import('@/pages/DrugsPage.jsx'); else if (k === 'dose') import('@/components/DoseCalculator.jsx'); };
  const pickHomeTab = (k, scroll) => {
    const next = new URLSearchParams(window.location.search);
    if (k === 'years') next.delete('tab'); else next.set('tab', k);
    if (k !== 'drugs') next.delete('q'); // the guide's search word belongs to its tab
    if (next.toString() !== new URLSearchParams(window.location.search).toString()) setParams(next, { replace: true, preventScrollReset: true });
    if (scroll && homeTabsRef.current) requestAnimationFrame(() => homeTabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const { trackFileView, fetchGlobalStats, incrementBrowsingStats } = useLocalStats();
  const lightRef = useRef(null);

  const safeString = (val, fallback = '') => {
    if (typeof val === 'string') return val;
    if (val === null || val === undefined) return fallback;
    try {
      return JSON.stringify(val);
    } catch (e) {
      return fallback;
    }
  };

  const pageTitle = safeString(t('home.title'), 'Home');
  // while «أعضاء الموقع» is off (pharmaduck.com until the owner switches it on) the home keeps «؟» and «المفضلة»
  const memOn = flagOn(tw, 'members', SECTION_DEFAULTS.members);
  const favCount = useFavCount();
  const tutorialCards = [
    { gif: 'https://horizons-cdn.hostinger.com/3fdb4dc5-213f-41ab-aa79-16e2a087466c/36e21a8c2ce20d670d2f3f53ace9c5f7.gif', text: safeString(t('tutorial.homePage.card1')) },
    { gif: 'https://horizons-cdn.hostinger.com/3fdb4dc5-213f-41ab-aa79-16e2a087466c/42e613d7abf0e773c2c7dc90f0d2189f.gif', text: safeString(t('tutorial.homePage.card2')) },
    { gif: 'https://horizons-cdn.hostinger.com/3fdb4dc5-213f-41ab-aa79-16e2a087466c/5d5fddcabf15afcbc73b66309c0c2402.gif', text: safeString(t('tutorial.homePage.card3')) },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let ticking = false;
    const handleLightScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (lightRef.current) {
            const scrollY = window.scrollY;
            const yOffset = scrollY * 0.4;
            lightRef.current.style.transform = `translate3d(0, ${yOffset}px, 0)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    
    window.addEventListener('scroll', handleLightScroll, { passive: true });
    handleLightScroll();
    
    return () => window.removeEventListener('scroll', handleLightScroll);
  }, []);

  // the saved copy shows at once; a failed load only shows an error when there is nothing saved at all
  const fetchData = async (force = false) => {
    if (!force) setIsLoading(true);
    setError(null);
    try {
      const result = await sheetsApi.fetchSheetsData({ force });
      setData(result);
      return true;
    } catch (err) {
      const saved = sheetsApi.getCachedData();
      if (saved) setData((d) => (d.hierarchy.length ? d : saved));
      else setError(safeString(t('common.error'), 'An error occurred'));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchGlobalStats();
  }, [fetchGlobalStats]);

  // every browse step is its own page now (redesign 2026-11-18): a new step starts at the top
  const levelKey = selectedYear ? [selectedYear, selectedSubject, selectedCategory].map((x) => nameOf(x?.name)).join('|') : '';
  const prevLevel = useRef(levelKey);
  useEffect(() => {
    if (prevLevel.current === levelKey) return;
    const wasHome = !prevLevel.current; prevLevel.current = levelKey;
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'auto' }), wasHome ? 0 : 340);
  }, [levelKey]);

  // a background refresh brought a newer list
  useEffect(() => {
    const onUpdate = (e) => { if (e.detail && e.detail.hierarchy) setData(e.detail); };
    window.addEventListener('pd:data-updated', onUpdate);
    return () => window.removeEventListener('pd:data-updated', onUpdate);
  }, []);

  useEffect(() => {
    if (data.hierarchy.length > 0 && location.state?.navigateToFile) {
      handleNavigateToLocation(location.state.navigateToFile);
      navigate('.', { replace: true, state: {} });
    }
  }, [data.hierarchy, location.state, navigate]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const success = await fetchData(true);
    if (success) {
      toast.success(safeString(t('common.refreshSuccess'), 'Refreshed successfully'));
    } else {
      toast.error(safeString(t('common.refreshError'), 'Failed to refresh'));
    }
    setIsRefreshing(false);
  };

  const handleNavigate = (level) => {
    incrementBrowsingStats();
    if (level === 'home') {
      setSelectedYear(null);
      setSelectedSemester(null);
      setSelectedSubject(null);
      setSelectedCategory(null);
    } else if (level === 'year') {
      setSelectedSemester(null);
      setSelectedSubject(null);
      setSelectedCategory(null);
    } else if (level === 'semester') {
      setSelectedSubject(null);
      setSelectedCategory(null);
    } else if (level === 'subject') {
      setSelectedCategory(null);
    }
  };

  useEffect(() => {
    const onHome = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); handleNavigate('home'); };
    window.addEventListener('pd:home', onHome);
    return () => window.removeEventListener('pd:home', onHome);
  });

  // journey map → open a subject (or a whole year) in the browser that replaces the map
  const openSubject = (year, semester, subject) => {
    incrementBrowsingStats();
    setSelectedYear(year); setSelectedSemester(semester); setSelectedSubject(subject); setSelectedCategory(null);
  };
  const openYear = (year) => {
    incrementBrowsingStats();
    setSelectedYear(year); setSelectedSemester(null); setSelectedSubject(null); setSelectedCategory(null);
  };
  const backToMap = () => {
    handleNavigate('home');
    setTimeout(() => { const el = document.getElementById('pd-journey'); if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' }); }, 420);
  };

  // «جديد»: files this device had not seen before (src/lib/newFiles.js); worked out before the map draws
  const newCount = React.useMemo(() => (data.hierarchy.length ? updateNewFiles(data.hierarchy) : 0), [data.hierarchy]);
  useNewFiles();

  const countAll = (node) => (Array.isArray(node?.files) ? node.files.length
    : (node?.semesters || node?.subjects || node?.categories || []).reduce((a, k) => a + countAll(k), 0));
  const totalFiles = data.hierarchy.reduce((a, y) => a + countAll(y), 0);
  const totalSubjects = data.hierarchy.reduce((a, y) => a + (y.semesters || []).reduce((b, sm) => b + (sm.subjects || []).length, 0), 0);
  const [qStats, setQStats] = useState({ q: 653, ch: 32 });
  const [promoOpen, setPromoOpen] = useState(false);
  const installMode = useInstall();
  useEffect(() => {
    // the challenge's real numbers once its bank has been loaded once (they're cached by the browser)
    if (window.PD_QBANK) setQStats({ q: window.PD_QBANK.length, ch: new Set(window.PD_QBANK.map((x) => `${x.c}.${x.ch}`)).size });
  }, []);
  const heroWords = [
    { k: 'home_hero_title1', d: safeString(t('home.heroTitle1')) },
    { k: 'home_hero_titleHighlight', d: safeString(t('home.heroTitleHighlight')), hl: true },
    { k: 'home_hero_title2', d: safeString(t('home.heroTitle2')) },
  ];

  const handleHomeClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleNavigate('home');
  };

  const handleYearSelect = (year) => {
    if (selectedYear?.id === year?.id) {
      handleNavigate('home');
    } else {
      setSelectedYear(year);
      setSelectedSemester(null);
      setSelectedSubject(null);
      setSelectedCategory(null);
      
      setTimeout(() => {
        const displayArea = document.getElementById('display-area');
        if (displayArea) {
          const y = displayArea.getBoundingClientRect().top + window.scrollY - 100;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 150);
    }
  };

  const handleNavigateToLocation = (file) => {
    if (!data.hierarchy.length || !file) return;
    
    const fileYearStr = safeString(file.year);
    const fileSemesterStr = safeString(file.semester);
    const fileSubjectStr = safeString(file.subject);
    const fileCategoryStr = safeString(file.category);

    const yearObj = data.hierarchy.find(y => safeString(y.name) === fileYearStr);
    if (yearObj) {
      setSelectedYear(yearObj);
      const semObj = yearObj.semesters?.find(s => safeString(s.name) === fileSemesterStr);
      if (semObj) {
        setSelectedSemester(semObj);
        const subObj = semObj.subjects?.find(s => safeString(s.name) === fileSubjectStr);
        if (subObj) {
          setSelectedSubject(subObj);
          const catObj = subObj.categories?.find(c => safeString(c.name) === fileCategoryStr);
          if (catObj) {
            setSelectedCategory(catObj);
            setIsSearching(false);
          }
        }
      }
    }
  };

  const handleFileAction = (file) => {
    if (!file) return;
    trackFileView({
      ...file,
      year: safeString(selectedYear?.name) || safeString(file.year),
      semester: safeString(selectedSemester?.name) || safeString(file.semester),
      subject: safeString(selectedSubject?.name) || safeString(file.subject),
      category: safeString(selectedCategory?.name) || safeString(file.category),
    });
  };

  // share the place the student is at (the address now holds it)
  const shareHere = async () => {
    const where = nameOf(selectedSubject?.name || selectedSemester?.name || selectedYear?.name);
    const p = slugPath(data.hierarchy, [selectedYear, selectedSemester, selectedSubject, selectedCategory]);
    const url = `${window.location.origin}/${p}`;
    const text = safeString(t('pd.shareText')).replace('{x}', where);
    try {
      if (navigator.share) { await navigator.share({ title: text, text, url }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast.success(safeString(t('pd.shareCopied'))); } catch (e) { window.prompt('', url); }
  };

  /* ---------- the browse pages (redesign 2026-11-18): year → subject → section, each its own page ---------- */
  const level = !selectedYear ? 'home' : selectedCategory ? 'files' : selectedSubject ? 'subject' : 'year';
  const sortedSems = selectedYear ? [...(selectedYear.semesters || [])].sort((a, b) => semRank(a) - semRank(b)) : [];
  const activeSem = selectedSemester || sortedSems[0] || null;
  const semLabel = (sm) => { const n = nameOf(sm?.name); const i = n.lastIndexOf('فصل'); return i > 0 ? n.slice(i) : n; };
  const pickSemester = (sm) => { navReplace.current = true; setSelectedSemester(sm); };
  const goUp = () => {
    incrementBrowsingStats();
    if (level === 'files') handleNavigate('subject');
    else if (level === 'subject') handleNavigate('semester');
    else backToMap();
  };
  const L = (k) => safeString(t(`pd.r3.${k}`));
  let title = '', subtitle = '', crumbs = [];
  if (level === 'year') {
    title = nameOf(selectedYear.name); subtitle = L('yearSub');
    crumbs = [{ n: safeString(t('common.home'), 'Home'), go: backToMap }];
  } else if (level === 'subject') {
    title = nameOf(selectedSubject.name);
    subtitle = `${selectedSubject.categories?.length || 0} ${L('sections')} · ${countAll(selectedSubject)} ${L('files2')}`;
    crumbs = [{ n: nameOf(selectedYear.name), go: () => handleNavigate('year') }, { n: semLabel(selectedSemester), go: () => handleNavigate('semester') }];
  } else if (level === 'files') {
    title = nameOf(selectedCategory.name); subtitle = nameOf(selectedSubject.name);
    crumbs = [{ n: nameOf(selectedYear.name), go: () => handleNavigate('year') }, { n: nameOf(selectedSubject.name), go: () => handleNavigate('subject') }];
  }

  // the old page fades and lifts away (no blur: blurring a whole page of glass cards stutters on many computers)
  const pageExit = { opacity: 0, y: -16, scale: 0.985, transition: { duration: 0.3, ease: [0.6, 0, 0.3, 1] } };
  const heroParts = heroWords.map((w) => ({ key: w.k, text: w.d, hl: w.hl }));
  let wordAt = 0; // running word count, so the editable parts of the headline keep one rising rhythm

  const renderHome = () => (
    <section className="pd pd-home2">
      <div className="pd-wrap">
        {/* «ثبّت التطبيق» stays on the home page whenever the phone/browser can install it, next to the new-files badge */}
        <div className="pd-home-top">
          {installMode !== 'none' && <PdInstallPill mode={installMode} />}
          {newCount > 0 ? (
            <button type="button" className="pd-badge fd" style={{ animationDelay: '.1s' }} onClick={() => window.dispatchEvent(new Event('pd:newfiles'))}>
              <i aria-hidden="true" />{newCount.toLocaleString('en')} {L('newSince')}
            </button>
          ) : installMode === 'none' && totalFiles > 0 && (
            <span className="pd-badge fd" style={{ animationDelay: '.1s' }}><i aria-hidden="true" />{totalFiles.toLocaleString('en')} {L('files')}</span>
          )}
          <PushBell />
          <ThemeToggle />
        </div>
        <h1 className="pd-h1 home" aria-label={heroParts.map((p) => p.text).join(' ')}>
          {heroParts.map((p) => {
            const at = wordAt; wordAt += String(p.text).split(/\s+/).filter(Boolean).length;
            return (
              <EditableText key={p.key} contentKey={p.key} defaultText={p.text}>
                {(txt) => String(txt).split(/\s+/).filter(Boolean).map((w, i) => (
                  <span key={i} aria-hidden="true" className={`pd-w${p.hl ? ' hl' : ''}`} style={{ animationDelay: `${(0.15 + (at + i) * 0.09).toFixed(2)}s` }}>{w}</span>
                ))}
              </EditableText>
            );
          })}
        </h1>
        <p className="pd-lead fd" style={{ animationDelay: '.6s' }}>
          <EditableText contentKey="home_hero_subtitle" defaultText={safeString(t('home.heroSubtitle'))} />
        </p>
        {/* (2026-11-27) the guide and the dose tabs fold the search, the chips and the du'a away, so the tabs rise under the lead line */}
        <div className={`pd-home-fold${homeTab !== 'years' ? ' folded' : ''}${foldClip ? ' clip' : ''}`} aria-hidden={homeTab !== 'years' || undefined}
          inert={homeTab !== 'years' ? '' : undefined} onTransitionEnd={(e) => { if (e.target === e.currentTarget && homeTab === 'years') setFoldClip(false); }}>
          <div className="pd-home-fold-in">
          <div className="pd-search2">
            <SearchResults
              data={data.flat}
              onClear={() => setIsSearching(false)}
              onFileAction={handleFileAction}
              onNavigateToLocation={handleNavigateToLocation}
            />
          </div>
          <div className="pd-home-chips fd" style={{ animationDelay: '.8s' }}>
            {!memOn && <TutorialButton tutorialCards={tutorialCards} className="pd-chipbtn" />}
            {/* «وضع التعديل» (2026-12-13): each chip's icon, name and hiding (home:<key>), their order (ord:home), and the
                sections' switches (members, grad) */}
            {orderList(tw, 'home', [
              { k: 'refresh', icon: '🔄', Icon: RefreshCw, spin: true, title: safeString(t('common.refresh'), 'Refresh'), go: handleRefresh },
              // «أعضاء الموقع» (owner, 2026-12-13): in place of «المفضلة» (still in the menu and «حسابي»); the «؟» help button was removed the same day
              ...(memOn ? [{ k: 'members', icon: '👥', Icon: Users, title: language === 'en' ? 'Members' : 'أعضاء الموقع', go: () => navigate('/members') }]
                : [{ k: 'favs', icon: '⭐', Icon: Star, fill: favCount > 0, count: favCount, title: t('pd.fav.title'), go: () => window.dispatchEvent(new Event('pd:favs')) }]),
              // «مساعد مشروع التخرج» (2026-12-05, owner's pick)
              ...(flagOn(tw, 'grad', SECTION_DEFAULTS.grad) ? [{ k: 'grad', icon: '🎓', Icon: GraduationCap, title: language === 'en' ? 'Graduation project' : 'مشروع التخرج', go: () => navigate('/grad-project') }] : []),
            ]).map((c) => {
              const v = tweakCard(tw['home:' + c.k], c);
              if (v.hidden && !twEditing) return null;
              return (
                <button key={c.k} type="button" className={`pd-chipbtn${c.k === 'favs' ? ' pd-favbtn' : ''}`} onClick={c.go} disabled={c.spin && isRefreshing} data-tw-off={v.hidden ? '' : undefined}
                  {...editProps(twEditing, { kind: 'card', target: 'home:' + c.k, label: 'زر بالرئيسية: ' + c.title, fields: ['icon', 'title', 'hidden'], orig: { icon: c.icon, title: c.title } })}>
                  {v.icon !== c.icon ? <TwIcon e={v.icon} size={15} /> : <c.Icon size={15} className={c.spin && isRefreshing ? 'animate-spin' : c.fill ? 'fill-current' : ''} aria-hidden="true" />}{v.title}{c.count ? <b>{c.count}</b> : null}
                </button>
              );
            })}
            {twEditing && <button type="button" className="pd-chipbtn" onClick={() => twEdit({ kind: 'order', target: 'ord:home', label: 'أزرار الرئيسية', items: [['refresh', 'تحديث'], memOn ? ['members', 'أعضاء الموقع'] : ['favs', 'المفضلة'], ['grad', 'مشروع التخرج']].map(([key, title]) => ({ key, title })) })}>رتّب الأزرار</button>}
          </div>
          <p className="pd-dua fd" dir="rtl" lang="ar" style={{ animationDelay: '.9s' }}>
            <EditableText contentKey="home_dua" defaultText="ٱللَّٰهُمَّ عَلِّمْنَا مَا يَنفَعُنَا، وَٱنفَعْنَا بِمَا عَلَّمْتَنَا، وَزِدْنَا عِلْمًا" />
          </p>
          {/* the developers' announcement (2026-12-15): the old home bar, under the du'a (components/DevLayer.jsx Banner) */}
          <Banner newLabel={t('pd.new')} />
          </div>
        </div>
        {/* (2026-11-27) three tabs (the banner above them was removed the same day); switching never leaves the home page (?tab=drugs|dose, replaced in place) */}
        <div ref={homeTabsRef} className="pd-seg pd-htabs fd" role="tablist" aria-label={L('tabsLabel')} style={{ animationDelay: '.7s', '--n': 3, '--i': HOME_TABS.indexOf(homeTab) }}>
          <i aria-hidden="true" />
          {HOME_TABS.map((k) => {
            const Ic = k === 'years' ? MapIcon : k === 'drugs' ? BookOpen : Calculator;
            return (
              <button key={k} type="button" role="tab" id={`pd-htab-${k}`} aria-controls={`pd-hpanel-${k}`} aria-selected={homeTab === k} onPointerDown={() => preloadTab(k)} onClick={() => pickHomeTab(k)}>
                <Ic size={16} aria-hidden="true" />{L(`tab_${k}`)}
              </button>
            );
          })}
        </div>
        <h2 className="sr-only">{L(`tab_${homeTab}`)}</h2>
      </div>
      {homePanel === 'years' && (
        <div className="pd-home-map" role="tabpanel" id="pd-hpanel-years" aria-labelledby="pd-htab-years">
          {isLoading && !data.hierarchy.length ? (
            <div className="pd-state"><DuckSteps /><p><EditableText contentKey="home_loading_state" defaultText={safeString(t('common.loading'), 'Loading...')} /></p></div>
          ) : error ? (
            <div className="pd-state">
              <AlertCircle size={40} />
              <p>{error}</p>
              <button type="button" className="gp-go" onClick={() => fetchData(true)}><EditableText contentKey="home_retry_btn" defaultText={safeString(t('common.retry'), 'Retry')} /></button>
            </div>
          ) : (
            <PdJourney years={data.hierarchy} onSubject={openSubject} onYear={openYear} />
          )}
        </div>
      )}
      {homePanel === 'drugs' && (
        <div className="pd-hpanel pd-hpanel-drugs" role="tabpanel" id="pd-hpanel-drugs" aria-labelledby="pd-htab-drugs">
          <Suspense fallback={<div className="pd-state"><DuckSteps label={safeString(t('common.loading'), 'Loading...')} /></div>}><DrugsPage embedded /></Suspense>
        </div>
      )}
      {homePanel === 'dose' && (
        <div className="pd-hpanel pd-hpanel-dose" role="tabpanel" id="pd-hpanel-dose" aria-labelledby="pd-htab-dose">
          <Suspense fallback={<div className="pd-state"><DuckSteps label={safeString(t('common.loading'), 'Loading...')} /></div>}><DoseCalculator /></Suspense>
        </div>
      )}
    </section>
  );

  const renderBrowse = () => (
    <div className="pd pd-page" id="display-area">
      <div className="pd-bar fd" style={{ animationDelay: '.05s' }}>
        <button type="button" className="pd-back" onClick={goUp}><ArrowBack />{L('back')}</button>
        <span className="pd-crumbs2">
          {crumbs.map((c, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span aria-hidden="true"> · </span>}
              <button type="button" onClick={c.go}><bdi>{c.n}</bdi></button>
            </React.Fragment>
          ))}
        </span>
        <span className="pd-bar-sp" />
        <button type="button" className="pd-round" onClick={shareHere} aria-label={L('share')} title={L('share')}><Share2 size={17} /></button>
      </div>
      <h1 className="pd-h1 page"><Words parts={[{ text: title }]} start={0.12} step={0.12} /></h1>
      <p className="pd-sub fd" style={{ animationDelay: '.45s' }}>{subtitle}</p>

      {level === 'year' && sortedSems.length > 1 && (
        <div className="pd-seg fd" role="tablist" aria-label={L('sem')} style={{ animationDelay: '.5s', '--n': sortedSems.length, '--i': Math.max(0, sortedSems.indexOf(activeSem)) }}>
          <i aria-hidden="true" />
          {sortedSems.map((sm) => (
            <button key={nameOf(sm.name)} type="button" role="tab" aria-selected={sm === activeSem} onClick={() => pickSemester(sm)}>{semLabel(sm)}</button>
          ))}
        </div>
      )}

      {level === 'year' && activeSem && (
        <div key={nameOf(activeSem.name)}>
          <SubjectGrid year={selectedYear} semester={activeSem} onSelect={(sub) => { setSelectedSemester(activeSem); setSelectedSubject(sub); }} onBack={backToMap} />
        </div>
      )}
      {level === 'subject' && (
        <CategoryGrid year={selectedYear} semester={selectedSemester} subject={selectedSubject} onSelect={(cat) => { setSelectedCategory(cat); }} onBack={() => handleNavigate('subject')} />
      )}
      {level === 'files' && (
        <FileGrid category={selectedCategory} onFileAction={handleFileAction} />
      )}
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
      </Helmet>

      <div className="min-h-screen flex flex-col relative select-none pd-home-root">
        <PdWalker />
        {splash && <PdSplash onDone={() => setSplash(false)} />}

        <main className="flex-1 w-full relative z-10 pd-home-main">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={level === 'home' ? 'home' : `${level}:${levelKey}`} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={pageExit}>
              {level === 'home' ? renderHome() : renderBrowse()}
            </motion.div>
          </AnimatePresence>
        </main>

        <AnimatedChick isVisible={showChick} />
      </div>
    </>
  );
};

export default HomePage;

/* ===================== light / dark mode (2026-11-18) ===================== */
import { useLanguage as usePdLanguage } from '@/hooks/useLanguage';
import { setDusk } from '@/lib/duskTheme.js';

const PD_THEME_KEY = 'pdx_theme';
const pdThemeMq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
/* «الغروب» (2026-12-09): a third theme between light and dark, and a three-stop switch ☀️ 🌅 🌙 (published 2026-12-09) */
const SHOW_DUSK = true;
const PD_THEMES = SHOW_DUSK ? ['light', 'dusk', 'dark'] : ['light', 'dark'];
const PD_THEME_COLOR = { light: '#F3FAF6', dusk: '#150C22', dark: '#07120D' };

function savedTheme() {
  try { const v = localStorage.getItem(PD_THEME_KEY); return PD_THEMES.includes(v) ? v : null; } catch (e) { return null; }
}
function restoreThemeColor() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', PD_THEME_COLOR[currentTheme()] || PD_THEME_COLOR.dark);
}
function currentTheme() {
  return savedTheme() || (pdThemeMq && pdThemeMq.matches ? 'light' : 'dark');
}
function paintTheme() {
  const t = currentTheme();
  document.documentElement.classList.toggle('pd-light', t === 'light');
  document.documentElement.classList.toggle('pd-dusk', t === 'dusk');
  setDusk(t === 'dusk');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', PD_THEME_COLOR[t]);
  window.dispatchEvent(new Event('pd:theme'));
}
function setTheme(next, x, y) {
  try { localStorage.setItem(PD_THEME_KEY, next); } catch (e) {}
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce || x == null) { paintTheme(); return; }
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(paintTheme);
  vt.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(() => {});
}
if (typeof window !== 'undefined') {
  paintTheme();
  if (pdThemeMq) {
    const follow = () => { if (!savedTheme()) paintTheme(); };
    if (pdThemeMq.addEventListener) pdThemeMq.addEventListener('change', follow); else if (pdThemeMq.addListener) pdThemeMq.addListener(follow);
  }
}

function DayNightToggle() {
  const { language } = usePdLanguage();
  const [theme, setT] = React.useState(currentTheme());
  React.useEffect(() => {
    const on = () => setT(currentTheme());
    window.addEventListener('pd:theme', on);
    return () => window.removeEventListener('pd:theme', on);
  }, []);
  const toLight = theme === 'dark';
  const label = toLight ? (language === 'en' ? 'Light' : 'فاتح') : (language === 'en' ? 'Dark' : 'داكن');
  const click = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTheme(toLight ? 'light' : 'dark', r.left + r.width / 2, r.top + r.height / 2);
  };
  return (
    <button type="button" className="pd-theme fd" style={{ animationDelay: '.15s' }} onClick={click} aria-label={label}>
      <span className="pd-theme-ic" key={theme} aria-hidden="true">
        {toLight ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z" /></svg>
        )}
      </span>
      {label}
    </button>
  );
}

export function ThemeToggle() {
  return SHOW_DUSK ? <MoodToggle /> : <DayNightToggle />;
}

/* the three-stop switch (2026-12-09, from the owner's video): the knob slides to the stop you pick and its icon turns
   into it; the track's colours fade into the mood. Arrow keys move it too (Home / End jump to the ends). No sound. */
const MOOD_IC = {
  light: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2.8v2M12 19.2v2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M2.8 12h2M19.2 12h2M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4" /></svg>,
  dusk: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M7 16.5a5 5 0 0 1 10 0" /><path d="M3 16.5h18M6 20h12M12 6.5v2.2M5.3 9.8l1.5 1.4M18.7 9.8l-1.5 1.4" /></svg>,
  dark: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1Z" /></svg>,
};
const MOOD_KNOB = {
  light: <svg viewBox="0 0 32 32"><defs><radialGradient id="pdTgSun" cx="40%" cy="38%"><stop offset="0" stopColor="#FFE7A3" /><stop offset="1" stopColor="#F59E0B" /></radialGradient></defs><g stroke="#F8A93B" strokeWidth="1.8" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M16 4.6v2.4" transform={`rotate(${a} 16 16)`} />)}</g><circle cx="16" cy="16" r="6.2" fill="url(#pdTgSun)" /></svg>,
  dusk: <svg viewBox="0 0 32 32"><defs><linearGradient id="pdTgSet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFD08A" /><stop offset="1" stopColor="#F2705C" /></linearGradient><clipPath id="pdTgHz"><rect x="0" y="0" width="32" height="18" /></clipPath></defs><circle cx="16" cy="18" r="7.6" fill="url(#pdTgSet)" clipPath="url(#pdTgHz)" /><path d="M6.5 18h19" stroke="#F7B37A" strokeWidth="1.6" strokeLinecap="round" /><path d="M10 21.3h12M13 24h6" stroke="#F7B37A" strokeOpacity=".55" strokeWidth="1.4" strokeLinecap="round" /></svg>,
  dark: <svg viewBox="0 0 32 32"><path d="M21.6 19.4A7.6 7.6 0 0 1 12.2 9a7.6 7.6 0 1 0 9.4 10.4Z" fill="#E9E3FF" /><path d="M22.5 8.2l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" fill="#fff" /><circle cx="25" cy="14" r=".8" fill="#fff" fillOpacity=".8" /></svg>,
};
function MoodToggle() {
  const { language } = usePdLanguage();
  const en = language === 'en';
  const [theme, setT] = React.useState(currentTheme());
  const btns = React.useRef([]);
  React.useEffect(() => {
    const on = () => setT(currentTheme());
    window.addEventListener('pd:theme', on);
    return () => window.removeEventListener('pd:theme', on);
  }, []);
  const names = { light: en ? 'Light' : 'فاتح', dusk: en ? 'Sunset' : 'غروب', dark: en ? 'Dark' : 'داكن' };
  const i = PD_THEMES.indexOf(theme);
  const pick = (t, el) => {
    if (t === theme) return;
    const r = el.getBoundingClientRect();
    setTheme(t, r.left + r.width / 2, r.top + r.height / 2);
  };
  const onKey = (e) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const fwd = rtl ? -1 : 1;
    const n = PD_THEMES.length;
    const next = { ArrowRight: i + fwd, ArrowLeft: i - fwd, ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const k = (next + n) % n;
    const el = btns.current[k];
    if (el) { pick(PD_THEMES[k], el); el.focus(); }
  };
  return (
    <div className="pd-tg fd" data-m={theme} role="radiogroup" aria-label={en ? 'Theme' : 'الثيم'} style={{ animationDelay: '.15s', '--i': i }} onKeyDown={onKey}>
      <span className="pd-tg-bg l" aria-hidden="true" /><span className="pd-tg-bg s" aria-hidden="true" /><span className="pd-tg-bg n" aria-hidden="true" />
      <span className="pd-tg-knob" aria-hidden="true"><span className="pd-tg-kic" key={theme}>{MOOD_KNOB[theme]}</span></span>
      {PD_THEMES.map((t, k) => (
        <button key={t} type="button" role="radio" aria-checked={t === theme} aria-label={names[t]} title={names[t]} tabIndex={t === theme ? 0 : -1}
          ref={(el) => { btns.current[k] = el; }} className={'pd-tg-stop' + (t === theme ? ' on' : '')} onClick={(e) => pick(t, e.currentTarget)}>
          {MOOD_IC[t]}
        </button>
      ))}
    </div>
  );
}
