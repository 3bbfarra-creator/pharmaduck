/* «الغروب» (2026-12-09): the third theme, between light and dark.
 * It is the dark theme with the site's greens turned into sunset colours: deep greens → plum, mint → deep gold (peach-orange until 2026-12-12),
 * lime → rose, pale greens → lavender. The CSS variables are set in index.css (html.pd-dusk); this file does the
 * colours written straight into the stylesheets (index.css, Tailwind, and the <style> every challenge/game adds).
 * It rewrites those declarations in place, so the cascade stays exactly as it was, and puts them back when the theme
 * changes. Right-answer greens (.ok, .right, .good…) stay green, and html.pd-light rules are left alone. */

const SKIP_SEL = /pd-light|pd-tg|\.(ok|right|good|correct|success|win|wins|pass)\b|[-_](ok|good|correct|success)\b|okWhy|okSet|okBefore|\.okN\b/;
const COLOR_RE = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|rgba?\(\s*(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)\s*(?:[,/]\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/gi;

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0; const l = (mx + mn) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s * 100, l * 100];
}
function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
}

// green → sunset; null when the colour is not green
function duskRgb(r, g, b) {
  const [h, s, l] = rgbToHsl(r, g, b);
  if (h < 65 || h > 185 || s < 4) return null;
  let H, S, L = l;
  if (s < 25) { H = 265; S = s; }                                         // greenish greys → lavender greys
  else if (l < 20) { H = 268; S = Math.max(20, Math.min(55, s * 0.8)); L = l * 1.15; } // deep green backgrounds → plum
  else if (l > 82) { H = 262; S = Math.min(s, 70); }                      // pale mint text → lavender white
  else if (h < 120) { H = 338; S = Math.min(100, s + 8); L = Math.min(l + 6, 80); }   // lime → rose
  else { H = 40; S = Math.min(72, Math.max(55, s)); L = Math.min(Math.max(l, 42), 58); } // mint / emerald → deep gold (was peach-orange until 2026-12-12)
  return hslToRgb(H, S, L);
}

export function duskValue(v) {
  if (!v || v.indexOf('var(--') === 0 && v.indexOf('#') < 0 && v.indexOf('rgb') < 0) return v;
  return v.replace(COLOR_RE, (m, hex, r, g, b, a) => {
    let R, G, B, A = '';
    if (hex) {
      let x = hex.length <= 4 ? hex.split('').map((c) => c + c).join('') : hex;
      R = parseInt(x.slice(0, 2), 16); G = parseInt(x.slice(2, 4), 16); B = parseInt(x.slice(4, 6), 16);
      if (x.length === 8) A = String(+(parseInt(x.slice(6, 8), 16) / 255).toFixed(3));
    } else { R = +r; G = +g; B = +b; A = a ? a.trim() : ''; }
    const out = duskRgb(R, G, B);
    if (!out) return m;
    return A ? `rgb(${out[0]} ${out[1]} ${out[2]} / ${A})` : `rgb(${out[0]} ${out[1]} ${out[2]})`;
  });
}

let on = false;
const changed = [];           // [style, prop, oldValue, priority]
const seen = new WeakSet();   // sheets already done while dusk is on

function doRules(rules) {
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];
    if (rule.selectorText && SKIP_SEL.test(rule.selectorText)) continue;
    if (rule.style) {
      const st = rule.style;
      for (let j = 0; j < st.length; j++) {
        const p = st[j];
        const v = st.getPropertyValue(p);
        if (!v || (v.indexOf('#') < 0 && v.indexOf('rgb') < 0)) continue;
        const nv = duskValue(v);
        if (nv !== v) changed.push([st, p, v, st.getPropertyPriority(p), nv]);
      }
    }
    if (rule.cssRules) doRules(rule.cssRules);
  }
}
function doSheet(sheet) {
  if (!sheet || seen.has(sheet)) return;
  let rules;
  try { rules = sheet.cssRules; } catch (e) { return; } // fonts from another site can't be read
  if (!rules) return;
  seen.add(sheet);
  const from = changed.length;
  doRules(rules);
  // write after reading, so a shorthand being rewritten doesn't change the list we're walking
  for (let k = from; k < changed.length; k++) { const c = changed[k]; c[0].setProperty(c[1], c[4], c[3]); }
}
function doAll() { for (const s of Array.from(document.styleSheets)) doSheet(s); }

/* colours written on the elements themselves (style="…" from React or the games, and SVG fill / stroke).
   Each element remembers what it had, and gets it back only if nothing changed it since. */
const ATTRS = ['fill', 'stroke', 'stop-color'];
const elDone = new Set();       // elements we changed
const elOld = new WeakMap();    // el → { name: [old, new] }
function skipEl(el) { return el.closest && el.closest('.pd-tg,.ok,.right,.good,.correct,.pd-keep'); }
function doEl(el) {
  if (!el.getAttribute || skipEl(el)) return;
  let rec = elOld.get(el);
  const st = el.style;
  if (st && st.length) {
    for (let j = 0; j < st.length; j++) {
      const p = st[j], v = st.getPropertyValue(p);
      if (!v || (v.indexOf('#') < 0 && v.indexOf('rgb') < 0)) continue;
      const nv = duskValue(v);
      if (nv === v) continue;
      if (!rec) { rec = {}; elOld.set(el, rec); }
      rec['s:' + p] = [v, nv, st.getPropertyPriority(p)];
      st.setProperty(p, nv, st.getPropertyPriority(p));
      elDone.add(el);
    }
  }
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (!v || (v[0] !== '#' && v.indexOf('rgb') < 0)) continue;
    const nv = duskValue(v);
    if (nv === v) continue;
    if (!rec) { rec = {}; elOld.set(el, rec); }
    rec['a:' + a] = [v, nv];
    el.setAttribute(a, nv);
    elDone.add(el);
  }
  if (elDone.size > 3000) for (const e of elDone) if (!e.isConnected) elDone.delete(e);
}
const EL_SEL = '[style],[fill],[stroke],[stop-color]';
function doTree(root) {
  if (root.nodeType !== 1) return;
  if (root.matches(EL_SEL)) doEl(root);
  root.querySelectorAll(EL_SEL).forEach(doEl);
}
function undoEls() {
  for (const el of elDone) {
    const rec = elOld.get(el);
    if (!rec) continue;
    for (const k in rec) {
      const [v, nv, pr] = rec[k];
      if (k[0] === 's') { const p = k.slice(2); if (el.style.getPropertyValue(p) === nv) el.style.setProperty(p, v, pr); }
      else { const a = k.slice(2); if (el.getAttribute(a) === nv) el.setAttribute(a, v); }
    }
    elOld.delete(el);
  }
  elDone.clear();
}

let mo = null;
function watch() {
  if (mo || typeof MutationObserver === 'undefined') return;
  mo = new MutationObserver((list) => {
    if (!on) return;
    for (const m of list) {
      if (m.type === 'attributes') { doEl(m.target); continue; }
      for (const n of m.addedNodes) {
        if (n.nodeName === 'STYLE') doSheet(n.sheet);
        else if (n.nodeName === 'LINK' && n.rel === 'stylesheet') { if (n.sheet) doSheet(n.sheet); else n.addEventListener('load', () => on && doSheet(n.sheet), { once: true }); }
        else if (n.nodeType === 1) { doTree(n); n.querySelectorAll('style').forEach((s) => doSheet(s.sheet)); }
      }
    }
  });
  mo.observe(document.head, { childList: true });
  const body = () => mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', ...ATTRS] });
  if (document.body) body(); else document.addEventListener('DOMContentLoaded', () => { body(); if (on) doTree(document.body); }, { once: true });
}

export function setDusk(want) {
  if (typeof document === 'undefined' || want === on) return;
  on = want;
  if (want) { doAll(); watch(); if (document.body) doTree(document.body); return; }
  for (let k = changed.length - 1; k >= 0; k--) { const c = changed[k]; try { c[0].setProperty(c[1], c[2], c[3]); } catch (e) { /* sheet gone */ } }
  changed.length = 0;
  for (const s of Array.from(document.styleSheets)) seen.delete(s);
  undoEls();
  if (mo) { mo.disconnect(); mo = null; }
}
